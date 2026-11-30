import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Language } from "../../../shared/types";
import { getArtifactNarrationUrl } from "../api/client";

const ttsLocales: Record<Language, string> = {
  vi: "vi-VN",
  en: "en-US",
  zh: "zh-CN",
  ja: "ja-JP",
  ko: "ko-KR",
};

const VOICE_LOAD_TIMEOUT_MS = 2_000;
const SPEECH_START_TIMEOUT_MS = 5_000;

export function getTtsLocale(language: Language): string {
  return ttsLocales[language];
}

export type SpeechStatus = "idle" | "starting" | "playing" | "paused";
export type VoiceStatus =
  | "loading"
  | "available"
  | "unavailable"
  | "unknown";

export interface UseSpeechResult {
  status: SpeechStatus;
  voiceStatus: VoiceStatus;
  error: string | null;
  play: () => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
}

export function getVoiceStatus(
  ttsLang: string,
): Exclude<VoiceStatus, "unknown"> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return "unavailable";
  }

  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) {
    return "loading";
  }

  return voices.some((voice) => matchesVoiceLanguage(voice.lang, ttsLang))
    ? "available"
    : "unavailable";
}

function matchesVoiceLanguage(voiceLanguage: string, requestedLanguage: string) {
  const normalizedVoice = voiceLanguage.toLowerCase();
  const normalizedRequested = requestedLanguage.toLowerCase();
  const baseLanguage = normalizedRequested.split("-")[0];
  return (
    normalizedVoice === normalizedRequested ||
    normalizedVoice.startsWith(`${normalizedRequested}-`) ||
    normalizedVoice === baseLanguage ||
    normalizedVoice.startsWith(`${baseLanguage}-`)
  );
}

function getSpeechErrorMessage(error: string): string {
  switch (error) {
    case "not-allowed":
    case "service-not-allowed":
      return "Trình duyệt hoặc hệ điều hành đang chặn giọng đọc. Hãy cho phép âm thanh, rồi bấm phát lại.";
    case "language-unavailable":
    case "voice-unavailable":
      return "Thiết bị chưa có giọng đọc cho ngôn ngữ này. Hãy cài voice trong cài đặt hệ điều hành.";
    case "network":
      return "Không thể tải dịch vụ giọng đọc. Hãy kiểm tra kết nối mạng rồi thử lại.";
    case "audio-busy":
    case "audio-hardware":
      return "Thiết bị âm thanh đang bận hoặc không khả dụng. Hãy kiểm tra âm lượng và thử lại.";
    case "synthesis-unavailable":
      return "Dịch vụ đọc văn bản hiện không khả dụng trên thiết bị này.";
    case "synthesis-failed":
      return "Trình đọc giọng nói gặp lỗi. Hãy thử lại hoặc chọn voice khác trong cài đặt thiết bị.";
    default:
      return "Không thể phát thuyết minh trên thiết bị này.";
  }
}

export function useSpeech(
  text: string,
  language: Language,
  slug?: string,
): UseSpeechResult {
  const [status, setStatus] = useState<SpeechStatus>("idle");
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatus>("loading");
  const [error, setError] = useState<string | null>(null);
  const utteranceQueue = useRef<string[]>([]);
  const currentIndex = useRef(0);
  const requestId = useRef(0);
  const activeRequest = useRef<number | null>(null);
  const startTimeout = useRef<number | undefined>(undefined);
  const speechStarted = useRef(false);
  const fallbackAudio = useRef<HTMLAudioElement | null>(null);
  const usingFallback = useRef(false);
  const locale = getTtsLocale(language);

  const sentences = useMemo(() => splitSentences(text), [text]);

  const clearStartTimeout = useCallback(() => {
    if (
      startTimeout.current !== undefined &&
      typeof window !== "undefined"
    ) {
      window.clearTimeout(startTimeout.current);
    }
    startTimeout.current = undefined;
  }, []);

  const stopFallbackAudio = useCallback(() => {
    const audio = fallbackAudio.current;
    fallbackAudio.current = null;
    usingFallback.current = false;
    if (!audio) {
      return;
    }

    audio.onplaying = null;
    audio.onpause = null;
    audio.onended = null;
    audio.onerror = null;
    audio.pause();
    audio.removeAttribute("src");
    audio.load?.();
  }, []);

  const startCloudFallback = useCallback(
    (activeRequestId: number) => {
      if (
        activeRequestId !== requestId.current ||
        activeRequest.current !== activeRequestId
      ) {
        return;
      }

      const url = slug ? getArtifactNarrationUrl(slug, language) : null;
      if (!url) {
        activeRequest.current = null;
        setStatus("idle");
        setVoiceStatus("unavailable");
        setError("Hiện giờ chưa có voice.");
        return;
      }

      clearStartTimeout();
      stopFallbackAudio();
      speechStarted.current = true;
      usingFallback.current = true;
      utteranceQueue.current = [];
      currentIndex.current = 0;
      setVoiceStatus("available");
      setError(null);
      setStatus("starting");

      const audio = new Audio(url);
      fallbackAudio.current = audio;
      audio.onplaying = () => {
        if (
          activeRequestId === requestId.current &&
          activeRequest.current === activeRequestId
        ) {
          setStatus("playing");
        }
      };
      audio.onpause = () => {
        if (
          audio.ended ||
          activeRequestId !== requestId.current ||
          activeRequest.current !== activeRequestId
        ) {
          return;
        }
        setStatus("paused");
      };
      audio.onended = () => {
        if (
          activeRequestId !== requestId.current ||
          activeRequest.current !== activeRequestId
        ) {
          return;
        }
        activeRequest.current = null;
        usingFallback.current = false;
        fallbackAudio.current = null;
        setStatus("idle");
      };
      audio.onerror = () => {
        if (
          activeRequestId !== requestId.current ||
          activeRequest.current !== activeRequestId
        ) {
          return;
        }
        activeRequest.current = null;
        usingFallback.current = false;
        fallbackAudio.current = null;
        setStatus("idle");
        setVoiceStatus("unavailable");
        setError("Không thể phát thuyết minh từ dịch vụ giọng đọc đám mây.");
      };

      void audio.play().catch(() => {
        if (
          activeRequestId !== requestId.current ||
          activeRequest.current !== activeRequestId
        ) {
          return;
        }
        activeRequest.current = null;
        usingFallback.current = false;
        fallbackAudio.current = null;
        setStatus("idle");
        setVoiceStatus("unavailable");
        setError("Không thể phát thuyết minh từ dịch vụ giọng đọc đám mây.");
      });
    },
    [clearStartTimeout, language, slug, stopFallbackAudio],
  );

  const cancelCurrentRequest = useCallback(
    (resetState: boolean) => {
      clearStartTimeout();
      requestId.current += 1;
      activeRequest.current = null;
      utteranceQueue.current = [];
      currentIndex.current = 0;
      stopFallbackAudio();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      if (resetState) {
        setStatus("idle");
        setError(null);
      }
    },
    [clearStartTimeout, stopFallbackAudio],
  );

  const stop = useCallback(() => {
    cancelCurrentRequest(true);
  }, [cancelCurrentRequest]);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !("speechSynthesis" in window) ||
      !("SpeechSynthesisUtterance" in window)
    ) {
      setVoiceStatus("unavailable");
      return;
    }

    const speechSynthesis = window.speechSynthesis;
    let voicesLoadTimeout: number | undefined;
    let voicesLoadTimedOut = false;

    function updateVoiceAvailability() {
      const nextStatus = getVoiceStatus(locale);
      if (nextStatus === "loading") {
        if (voicesLoadTimedOut) {
          setVoiceStatus("unknown");
        } else {
          setVoiceStatus("loading");
        }
        return;
      }

      if (voicesLoadTimeout !== undefined) {
        window.clearTimeout(voicesLoadTimeout);
      }
      setVoiceStatus(nextStatus);
    }

    speechSynthesis.addEventListener("voiceschanged", updateVoiceAvailability);
    speechSynthesis.onvoiceschanged = updateVoiceAvailability;
    const initialStatus = getVoiceStatus(locale);
    setVoiceStatus(initialStatus);
    if (initialStatus === "loading") {
      voicesLoadTimeout = window.setTimeout(() => {
        voicesLoadTimedOut = true;
        updateVoiceAvailability();
      }, VOICE_LOAD_TIMEOUT_MS);
    }

    return () => {
      speechSynthesis.removeEventListener(
        "voiceschanged",
        updateVoiceAvailability,
      );
      if (speechSynthesis.onvoiceschanged === updateVoiceAvailability) {
        speechSynthesis.onvoiceschanged = null;
      }
      if (voicesLoadTimeout !== undefined) {
        window.clearTimeout(voicesLoadTimeout);
      }
    };
  }, [locale]);

  useEffect(() => {
    cancelCurrentRequest(true);
    return () => cancelCurrentRequest(false);
  }, [text, language, slug, cancelCurrentRequest]);

  const armStartTimeout = useCallback(
    (activeRequestId: number) => {
      clearStartTimeout();
      startTimeout.current = window.setTimeout(() => {
        if (
          activeRequestId !== requestId.current ||
          activeRequest.current !== activeRequestId ||
          speechStarted.current
        ) {
          return;
        }

        if (slug) {
          startCloudFallback(activeRequestId);
          return;
        }

        activeRequest.current = null;
        utteranceQueue.current = [];
        currentIndex.current = 0;
        setStatus("idle");
        setVoiceStatus("unavailable");
        setError(
          "Hiện giờ chưa có voice. Trình duyệt không bắt đầu được thuyết minh; hãy kiểm tra giọng đọc rồi thử lại.",
        );
        window.speechSynthesis.cancel();
      }, SPEECH_START_TIMEOUT_MS);
    },
    [clearStartTimeout, slug, startCloudFallback],
  );

  const startCloudRequest = useCallback(() => {
    clearStartTimeout();
    speechStarted.current = false;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    requestId.current += 1;
    const requestForSpeech = requestId.current;
    activeRequest.current = requestForSpeech;
    setError(null);
    setStatus("starting");
    startCloudFallback(requestForSpeech);
  }, [clearStartTimeout, startCloudFallback]);

  const speakNextSentence = useCallback(
    (activeRequestId: number) => {
      if (
        activeRequestId !== requestId.current ||
        activeRequest.current !== activeRequestId ||
        currentIndex.current >= utteranceQueue.current.length
      ) {
        if (
          activeRequestId === requestId.current &&
          activeRequest.current === activeRequestId
        ) {
          activeRequest.current = null;
          setStatus("idle");
        }
        return;
      }

      try {
        const utterance = new SpeechSynthesisUtterance(
          utteranceQueue.current[currentIndex.current],
        );
        utterance.lang = locale;
        const voices = window.speechSynthesis.getVoices();
        const voice =
          voices.find((candidate) => candidate.lang.toLowerCase() === locale.toLowerCase()) ??
          voices.find((candidate) => matchesVoiceLanguage(candidate.lang, locale));
        if (voice) {
          utterance.voice = voice;
        }
        utterance.onstart = () => {
          speechStarted.current = true;
          clearStartTimeout();
          if (
            activeRequestId === requestId.current &&
            activeRequest.current === activeRequestId
          ) {
            setStatus("playing");
          }
        };
        utterance.onend = () => {
          clearStartTimeout();
          if (
            activeRequestId !== requestId.current ||
            activeRequest.current !== activeRequestId
          ) {
            return;
          }
          currentIndex.current += 1;
          window.setTimeout(() => speakNextSentence(activeRequestId), 0);
        };
        utterance.onerror = (event) => {
          clearStartTimeout();
          if (
            activeRequestId !== requestId.current ||
            activeRequest.current !== activeRequestId ||
            event.error === "canceled"
          ) {
            return;
          }

          if (slug) {
            startCloudFallback(activeRequestId);
            return;
          }

          activeRequest.current = null;
          utteranceQueue.current = [];
          currentIndex.current = 0;
          setStatus("idle");
          if (event.error === "voice-unavailable" || event.error === "language-unavailable") {
            setVoiceStatus("unavailable");
          }
          setError(getSpeechErrorMessage(event.error));
        };

        window.speechSynthesis.speak(utterance);
      } catch {
        clearStartTimeout();
        if (
          activeRequestId !== requestId.current ||
          activeRequest.current !== activeRequestId
        ) {
          return;
        }

        if (slug) {
          startCloudFallback(activeRequestId);
          return;
        }

        activeRequest.current = null;
        utteranceQueue.current = [];
        currentIndex.current = 0;
        setStatus("idle");
        setError("Không thể phát thuyết minh trên thiết bị này.");
      }
    },
    [clearStartTimeout, locale, slug, startCloudFallback],
  );

  const play = useCallback(() => {
    if (
      !("speechSynthesis" in window) ||
      !("SpeechSynthesisUtterance" in window)
    ) {
      if (slug) {
        startCloudRequest();
        return;
      }
      setVoiceStatus("unavailable");
      setError("Hiện giờ chưa có voice");
      return;
    }

    if (activeRequest.current !== null) {
      return;
    }

    if (sentences.length === 0) {
      setError("Không có nội dung để đọc.");
      return;
    }

    // Một số trình duyệt chỉ nạp danh sách voice sau khi người dùng bấm phát.
    // Khi đó vẫn thử speak() với locale đúng trước khi dùng fallback đám mây.
    const voices = window.speechSynthesis.getVoices();
    const currentVoiceStatus =
      voices.length === 0 ? "unknown" : getVoiceStatus(locale);
    setVoiceStatus(currentVoiceStatus);
    if (currentVoiceStatus === "unavailable") {
      if (slug) {
        startCloudRequest();
        return;
      }
      setError(getSpeechErrorMessage("language-unavailable"));
      return;
    }

    clearStartTimeout();
    speechStarted.current = false;
    window.speechSynthesis.cancel();
    requestId.current += 1;
    const requestForSpeech = requestId.current;
    activeRequest.current = requestForSpeech;
    utteranceQueue.current = sentences;
    currentIndex.current = 0;
    setError(null);
    setStatus("starting");
    armStartTimeout(requestForSpeech);
    speakNextSentence(requestForSpeech);
  }, [
    armStartTimeout,
    clearStartTimeout,
    locale,
    sentences,
    slug,
    speakNextSentence,
    startCloudRequest,
  ]);

  const pause = useCallback(() => {
    if (status !== "playing") {
      return;
    }

    if (usingFallback.current && fallbackAudio.current) {
      fallbackAudio.current.pause();
      setStatus("paused");
      return;
    }

    window.speechSynthesis.pause();
    setStatus("paused");
  }, [status]);

  const resume = useCallback(() => {
    if (status !== "paused") {
      return;
    }

    if (usingFallback.current && fallbackAudio.current) {
      const audio = fallbackAudio.current;
      void audio
        .play()
        .then(() => {
          if (usingFallback.current && fallbackAudio.current === audio) {
            setStatus("playing");
          }
        })
        .catch(() => {
          if (!usingFallback.current || fallbackAudio.current !== audio) {
            return;
          }
          setStatus("paused");
          setError(
            "Không thể tiếp tục thuyết minh từ dịch vụ giọng đọc đám mây.",
          );
        });
      return;
    }

    window.speechSynthesis.resume();
    setStatus("playing");
  }, [status]);

  return { status, voiceStatus, error, play, pause, resume, stop };
}

export function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?。！？])\s*/u)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
}
