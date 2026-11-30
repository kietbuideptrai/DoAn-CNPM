import { HttpError } from "../middleware/errors";
import { getArtifactBySlug, isLanguage, type Language } from "./artifacts.service";

const LANGUAGE_CODES: Record<Language, { locale: string; google: string }> = {
  vi: { locale: "vi-VN", google: "vi" },
  en: { locale: "en-US", google: "en" },
  zh: { locale: "zh-CN", google: "zh-CN" },
  ja: { locale: "ja-JP", google: "ja" },
  ko: { locale: "ko-KR", google: "ko" },
};
const CACHE_TTL_MS = 60 * 60 * 1000;
const MAX_CACHE_ENTRIES = 100;
const MAX_TEXT_LENGTH = 5_000;
const REQUEST_TIMEOUT_MS = 15_000;
const GOOGLE_CHUNK_LENGTH = 180;
const NOT_CONNECTED_MESSAGE = "Không thể kết nối dịch vụ giọng đọc đám mây.";
const UNAVAILABLE_MESSAGE = "Dịch vụ giọng đọc đám mây không khả dụng.";
const NO_AUDIO_MESSAGE = "Dịch vụ giọng đọc không trả về âm thanh.";

export type TtsProvider = "google" | "azure";
interface AzureConfig { key: string; region: string; }
interface CacheEntry { audio: Buffer; expiresAt: number; }
const audioCache = new Map<string, CacheEntry>();

export function isLanguageCode(value: string): value is Language { return isLanguage(value); }
export function getTtsLocale(language: Language): string { return LANGUAGE_CODES[language].locale; }
export function getGoogleTtsLanguage(language: Language): string { return LANGUAGE_CODES[language].google; }
export function getTtsProvider(): TtsProvider {
  return process.env.TTS_PROVIDER?.trim().toLowerCase() === "azure" ? "azure" : "google";
}
function readAzureConfig(): AzureConfig | null {
  const key = process.env.AZURE_SPEECH_KEY?.trim();
  const region = process.env.AZURE_SPEECH_REGION?.trim().toLowerCase();
  if (!key || !region || !/^[a-z0-9-]+$/u.test(region)) return null;
  return { key, region };
}
export function isCloudTtsConfigured(): boolean {
  return getTtsProvider() === "google" || readAzureConfig() !== null;
}
export function escapeSsml(value: string): string {
  return value.replace(/&/gu, "&amp;").replace(/</gu, "&lt;").replace(/>/gu, "&gt;")
    .replace(/"/gu, "&quot;").replace(/'/gu, "&apos;");
}
export function buildSsml(text: string, language: Language): string {
  const locale = getTtsLocale(language);
  return `<speak version="1.0" xmlns="http://www.w3.org/2001/10/Synthesis" xml:lang="${locale}"><voice xml:lang="${locale}">${escapeSsml(text)}</voice></speak>`;
}
export function buildCacheKey(slug: string, language: Language, text: string, providerKey: string): string {
  return `${providerKey}:${language}:${slug}:${Buffer.from(text).toString("base64url")}`;
}
export function splitTextForGoogleTts(text: string, maxLength = GOOGLE_CHUNK_LENGTH): string[] {
  const sentences = text.split(/(?<=[.!?。！？])\s*|\n+/u).map((sentence) => sentence.trim()).filter(Boolean);
  const chunks: string[] = [];
  let current = "";
  const pushCurrent = () => { if (current) { chunks.push(current); current = ""; } };
  const appendWord = (word: string) => {
    const separator = current ? " " : "";
    if (current.length + separator.length + word.length > maxLength) { pushCurrent(); current = word; return; }
    current += separator + word;
  };
  for (const sentence of sentences) {
    for (const word of sentence.split(/\s+/u).filter(Boolean)) {
      if (word.length <= maxLength) { appendWord(word); continue; }
      // A single token longer than the limit is hard-split without separators.
      pushCurrent();
      const characters = Array.from(word);
      for (let index = 0; index < characters.length; index += maxLength) {
        current = characters.slice(index, index + maxLength).join("");
        pushCurrent();
      }
    }
  }
  pushCurrent();
  return chunks;
}
function readCache(key: string): Buffer | null {
  const entry = audioCache.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) { audioCache.delete(key); return null; }
  return entry.audio;
}
function writeCache(key: string, audio: Buffer): void {
  if (audioCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = audioCache.keys().next().value;
    if (oldestKey !== undefined) audioCache.delete(oldestKey);
  }
  audioCache.set(key, { audio, expiresAt: Date.now() + CACHE_TTL_MS });
}
async function fetchAudio(url: URL | string, init: RequestInit, requireAudioContentType = false): Promise<Buffer> {
  let response: Response;
  try {
    response = await fetch(url, { ...init, signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
  } catch { throw new HttpError(502, NOT_CONNECTED_MESSAGE); }
  const contentType = response.headers.get("content-type") ?? "";
  if (!response.ok || (requireAudioContentType && !contentType.startsWith("audio/"))) {
    throw new HttpError(502, UNAVAILABLE_MESSAGE);
  }
  const audio = Buffer.from(await response.arrayBuffer());
  if (audio.length === 0) throw new HttpError(502, NO_AUDIO_MESSAGE);
  return audio;
}
async function synthesizeWithGoogle(text: string, language: Language): Promise<Buffer> {
  const audioParts: Buffer[] = [];
  for (const chunk of splitTextForGoogleTts(text)) {
    const url = new URL("https://translate.google.com/translate_tts");
    for (const [key, value] of [["ie", "UTF-8"], ["client", "tw-ob"], ["tl", getGoogleTtsLanguage(language)], ["q", chunk]]) {
      url.searchParams.set(key, value);
    }
    audioParts.push(await fetchAudio(url, { headers: { "User-Agent": "artifact-guide-tts" } }, true));
  }
  return Buffer.concat(audioParts);
}
async function synthesizeWithAzure(text: string, language: Language, config: AzureConfig): Promise<Buffer> {
  return fetchAudio(
    `https://${config.region}.tts.speech.microsoft.com/cognitiveservices/v1`,
    {
      method: "POST",
      headers: {
        "Ocp-Apim-Subscription-Key": config.key,
        "Content-Type": "application/ssml+xml",
        "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
        "User-Agent": "artifact-guide-tts",
      },
      body: buildSsml(text, language),
    },
  );
}
export async function synthesizeArtifactNarration(slug: string, language: Language): Promise<Buffer> {
  const provider = getTtsProvider();
  const azureConfig = provider === "azure" ? readAzureConfig() : null;
  if (provider === "azure" && !azureConfig) {
    throw new HttpError(503, "Dịch vụ giọng đọc Azure chưa được cấu hình.");
  }
  const artifact = await getArtifactBySlug(slug, language);
  const content = artifact?.translation?.content?.trim() ?? "";
  if (!content) throw new HttpError(404, "Không có thuyết minh cho ngôn ngữ này.");
  if (content.length > MAX_TEXT_LENGTH) throw new HttpError(413, "Nội dung thuyết minh quá dài để đọc.");
  const providerKey = azureConfig?.region ?? "google";
  const cacheKey = buildCacheKey(slug, language, content, providerKey);
  const cachedAudio = readCache(cacheKey);
  if (cachedAudio) return cachedAudio;
  const audio = provider === "azure" && azureConfig
    ? await synthesizeWithAzure(content, language, azureConfig)
    : await synthesizeWithGoogle(content, language);
  writeCache(cacheKey, audio);
  return audio;
}
