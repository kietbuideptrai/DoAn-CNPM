import { HttpError } from "../middleware/errors";
import {
  getArtifactBySlug,
  isLanguage,
  type Language,
} from "./artifacts.service";

const languageLocales: Record<Language, string> = {
  vi: "vi-VN",
  en: "en-US",
  zh: "zh-CN",
  ja: "ja-JP",
  ko: "ko-KR",
};

const CACHE_TTL_MS = 60 * 60 * 1000;
const MAX_CACHE_ENTRIES = 100;
const MAX_TEXT_LENGTH = 5_000;
const REQUEST_TIMEOUT_MS = 15_000;

interface TtsConfig {
  key: string;
  region: string;
}

interface CacheEntry {
  audio: Buffer;
  expiresAt: number;
}

const audioCache = new Map<string, CacheEntry>();

export function isLanguageCode(value: string): value is Language {
  return isLanguage(value);
}

export function getTtsLocale(language: Language): string {
  return languageLocales[language];
}

function readConfig(): TtsConfig | null {
  const key = process.env.AZURE_SPEECH_KEY?.trim();
  const region = process.env.AZURE_SPEECH_REGION?.trim().toLowerCase();
  if (!key || !region || !/^[a-z0-9-]+$/u.test(region)) {
    return null;
  }
  return { key, region };
}

export function isCloudTtsConfigured(): boolean {
  return readConfig() !== null;
}

export function escapeSsml(value: string): string {
  return value
    .replace(/&/gu, "&amp;")
    .replace(/</gu, "&lt;")
    .replace(/>/gu, "&gt;")
    .replace(/"/gu, "&quot;")
    .replace(/'/gu, "&apos;");
}

export function buildSsml(text: string, language: Language): string {
  const locale = getTtsLocale(language);
  return (
    `<speak version="1.0" xmlns="http://www.w3.org/2001/10/Synthesis" xml:lang="${locale}">` +
    `<voice xml:lang="${locale}">${escapeSsml(text)}</voice>` +
    `</speak>`
  );
}

export function buildCacheKey(
  slug: string,
  language: Language,
  text: string,
  region: string,
): string {
  return `${region}:${language}:${slug}:${Buffer.from(text).toString("base64url")}`;
}

function readCache(key: string): Buffer | null {
  const entry = audioCache.get(key);
  if (!entry) {
    return null;
  }
  if (entry.expiresAt <= Date.now()) {
    audioCache.delete(key);
    return null;
  }
  return entry.audio;
}

function writeCache(key: string, audio: Buffer): void {
  if (audioCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = audioCache.keys().next().value;
    if (oldestKey !== undefined) {
      audioCache.delete(oldestKey);
    }
  }
  audioCache.set(key, { audio, expiresAt: Date.now() + CACHE_TTL_MS });
}

export async function synthesizeArtifactNarration(
  slug: string,
  language: Language,
): Promise<Buffer> {
  const config = readConfig();
  if (!config) {
    throw new HttpError(
      503,
      "Dịch vụ giọng đọc đám mây chưa được cấu hình.",
    );
  }

  const artifact = await getArtifactBySlug(slug, language);
  const content = artifact?.translation?.content?.trim() ?? "";
  if (!content) {
    throw new HttpError(404, "Không có thuyết minh cho ngôn ngữ này.");
  }
  if (content.length > MAX_TEXT_LENGTH) {
    throw new HttpError(413, "Nội dung thuyết minh quá dài để đọc.");
  }

  const cacheKey = buildCacheKey(slug, language, content, config.region);
  const cachedAudio = readCache(cacheKey);
  if (cachedAudio) {
    return cachedAudio;
  }

  let response: Response;
  try {
    response = await fetch(
      `https://${config.region}.tts.speech.microsoft.com/cognitiveservices/v1`,
      {
        method: "POST",
        headers: {
          "Ocp-Apim-Subscription-Key": config.key,
          "Content-Type": "application/ssml+xml",
          "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
          "User-Agent": "artifact-guide-tts",
        },
        body: buildSsml(content, language),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      },
    );
  } catch {
    throw new HttpError(502, "Không thể kết nối dịch vụ giọng đọc đám mây.");
  }

  if (!response.ok) {
    throw new HttpError(502, "Dịch vụ giọng đọc đám mây không khả dụng.");
  }

  const audio = Buffer.from(await response.arrayBuffer());
  if (audio.length === 0) {
    throw new HttpError(502, "Dịch vụ giọng đọc không trả về âm thanh.");
  }

  writeCache(cacheKey, audio);
  return audio;
}
