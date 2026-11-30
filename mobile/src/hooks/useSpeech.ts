import { useCallback, useEffect, useRef, useState } from "react";
import { Platform } from "react-native";
import * as Speech from "expo-speech";
import type { Language } from "../../../shared/types";

const speechLocales: Record<Language, string> = {
  vi: "vi-VN",
  en: "en-US",
  zh: "zh-CN",
  ja: "ja-JP",
  ko: "ko-KR",
};

export type SpeechStatus = "idle" | "speaking" | "paused";
export type VoiceAvailability = "checking" | "available" | "unavailable";

export interface UseSpeechResult {
  status: SpeechStatus;
  voiceAvailability: VoiceAvailability;
  error: string | null;
  play: () => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  recheckVoice: () => void;
}

export function useSpeech(text: string, language: Language): UseSpeechResult {
  const [statusState, setStatusState] = useState<{
    key: string;
    status: SpeechStatus;
  }>({ key: "", status: "idle" });
  const [voiceResult, setVoiceResult] = useState<{
    locale: string;
    availability: Exclude<VoiceAvailability, "checking">;
    identifier: string | null;
  } | null>(null);
  const [errorState, setErrorState] = useState<{
    key: string;
    error: string | null;
  } | null>(null);
  const [voiceCheckVersion, setVoiceCheckVersion] = useState(0);
  const sentences = useRef<string[]>([]);
  const currentSentenceIndex = useRef(0);
  const requestId = useRef(0);
  const androidPauseStop = useRef<Promise<void> | null>(null);
  const speakSentenceRef = useRef<(activeRequestId: number) => void>(() => {});
  const locale = speechLocales[language];
  const playbackKey = `${language}\u0000${text}`;
  const playbackKeyRef = useRef(playbackKey);
  const status =
    statusState.key === playbackKey ? statusState.status : "idle";
  const error =
    errorState?.key === playbackKey ? errorState.error : null;
  const voiceAvailability =
    voiceResult?.locale === locale ? voiceResult.availability : "checking";
  const voiceIdentifier =
    voiceResult?.locale === locale ? voiceResult.identifier : null;

  const cancelSpeech = useCallback(() => {
    requestId.current += 1;
    sentences.current = [];
    currentSentenceIndex.current = 0;
    androidPauseStop.current = null;
    return Speech.stop();
  }, []);

  const stop = useCallback(() => {
    const stopRequest = cancelSpeech();
    setStatusState({ key: playbackKeyRef.current, status: "idle" });
    setErrorState({ key: playbackKeyRef.current, error: null });
    void stopRequest.catch(() => {
      setErrorState({
        key: playbackKeyRef.current,
        error: "Không thể dừng thuyết minh trên thiết bị này.",
      });
    });
  }, [cancelSpeech]);

  useEffect(() => {
    let isActive = true;

    Speech.getAvailableVoicesAsync()
      .then((voices) => {
        if (!isActive) {
          return;
        }

        const normalizedLocale = locale.toLowerCase();
        const languagePrefix = normalizedLocale.split("-")[0];
        const selectedVoice =
          voices.find(
            (voice) => voice.language.toLowerCase() === normalizedLocale,
          ) ??
          voices.find((voice) =>
            voice.language.toLowerCase().startsWith(`${normalizedLocale}-`),
          ) ??
          voices.find(
            (voice) => voice.language.toLowerCase().split("-")[0] === languagePrefix,
          );
        // Cả iOS lẫn Android có thể không liệt kê giọng của ngôn ngữ đang chọn
        // (Android hay trả danh sách rỗng) nhưng engine vẫn thử phát được;
        // chỉ báo lỗi khi phát thực sự thất bại qua onError.
        setVoiceResult({
          locale,
          availability: "available",
          identifier: selectedVoice?.identifier ?? null,
        });
      })
      .catch(() => {
        if (isActive) {
          setVoiceResult({
            locale,
            availability: "available",
            identifier: null,
          });
        }
      });

    return () => {
      isActive = false;
    };
  }, [locale, voiceCheckVersion]);

  const recheckVoice = useCallback(() => {
    setVoiceResult(null);
    setVoiceCheckVersion((version) => version + 1);
  }, []);

  useEffect(() => {
    return () => {
      void cancelSpeech().catch((error: unknown) => {
        console.error("Không thể dừng thuyết minh khi rời màn hình.", error);
      });
    };
  }, [text, language, cancelSpeech]);

  useEffect(() => {
    playbackKeyRef.current = playbackKey;
    speakSentenceRef.current = (activeRequestId) => {
      if (activeRequestId !== requestId.current) {
        return;
      }

      const sentence = sentences.current[currentSentenceIndex.current];
      if (!sentence) {
        setStatusState({ key: playbackKey, status: "idle" });
        return;
      }

      Speech.speak(sentence, {
        language: locale,
        ...(voiceIdentifier ? { voice: voiceIdentifier } : {}),
        onDone: () => {
          if (activeRequestId !== requestId.current) {
            return;
          }
          currentSentenceIndex.current += 1;
          speakSentenceRef.current(activeRequestId);
        },
        onError: () => {
          if (activeRequestId === requestId.current) {
            setStatusState({ key: playbackKey, status: "idle" });
            setErrorState({
              key: playbackKey,
              error:
                "Hiện giờ chưa có voice. Thiết bị chưa cài giọng đọc cho ngôn ngữ này — iOS: Cài đặt → Trợ năng → Nội dung được đọc → Giọng; Android: Cài đặt → Chuyển văn bản thành giọng nói (TTS). Tải giọng rồi bấm thử lại.",
            });
          }
        },
      });
    };
  }, [locale, playbackKey, voiceIdentifier]);

  const play = useCallback(() => {
    if (voiceAvailability !== "available") {
      if (voiceAvailability === "unavailable") {
        setErrorState({
          key: playbackKey,
          error: "Hiện giờ chưa có voice",
        });
      }
      return;
    }

    if (sentences.current.length === 0) {
      sentences.current = splitIntoSentences(text);
    }

    if (sentences.current.length === 0) {
      setErrorState({ key: playbackKey, error: "Không có nội dung để đọc." });
      return;
    }

    const activeRequestId = ++requestId.current;
    const stopPreviousSpeech = Speech.stop();
    currentSentenceIndex.current = 0;
    setErrorState({ key: playbackKey, error: null });
    setStatusState({ key: playbackKey, status: "speaking" });
    void stopPreviousSpeech
      .then(() => {
        if (activeRequestId === requestId.current) {
          speakSentenceRef.current(activeRequestId);
        }
      })
      .catch(() => {
        if (activeRequestId === requestId.current) {
          setStatusState({ key: playbackKey, status: "idle" });
          setErrorState({
            key: playbackKey,
            error: "Không thể bắt đầu phát thuyết minh trên thiết bị này.",
          });
        }
      });
  }, [playbackKey, text, voiceAvailability]);

  const pause = useCallback(() => {
    if (status !== "speaking") {
      return;
    }

    if (Platform.OS === "android") {
      requestId.current += 1;
      const stopCurrentSpeech = Speech.stop();
      androidPauseStop.current = stopCurrentSpeech;
      void stopCurrentSpeech.catch(() => {
        setStatusState({ key: playbackKey, status: "speaking" });
        setErrorState({
          key: playbackKey,
          error: "Không thể tạm dừng thuyết minh trên thiết bị này.",
        });
      });
    } else {
      void Speech.pause().catch(() => {
        setStatusState({ key: playbackKey, status: "speaking" });
        setErrorState({
          key: playbackKey,
          error: "Không thể tạm dừng thuyết minh trên thiết bị này.",
        });
      });
    }
    setStatusState({ key: playbackKey, status: "paused" });
  }, [playbackKey, status]);

  const resume = useCallback(() => {
    if (status !== "paused") {
      return;
    }

    if (Platform.OS === "android") {
      const activeRequestId = ++requestId.current;
      const stopCurrentSpeech = androidPauseStop.current ?? Promise.resolve();
      androidPauseStop.current = null;
      setStatusState({ key: playbackKey, status: "speaking" });
      void stopCurrentSpeech
        .then(() => {
          if (activeRequestId === requestId.current) {
            speakSentenceRef.current(activeRequestId);
          }
        })
        .catch(() => {
          if (activeRequestId === requestId.current) {
            setStatusState({ key: playbackKey, status: "idle" });
            setErrorState({
              key: playbackKey,
              error: "Không thể tiếp tục thuyết minh trên thiết bị này.",
            });
          }
        });
      return;
    }

    void Speech.resume().catch(() => {
      setStatusState({ key: playbackKey, status: "idle" });
      setErrorState({
        key: playbackKey,
        error: "Không thể tiếp tục thuyết minh trên thiết bị này.",
      });
    });
    setStatusState({ key: playbackKey, status: "speaking" });
  }, [playbackKey, status]);

  return {
    status,
    voiceAvailability,
    error,
    play,
    pause,
    resume,
    stop,
    recheckVoice,
  };
}

function splitIntoSentences(content: string): string[] {
  return (
    content
      .match(/[^.!?。！？]+[.!?。！？]?/gu)
      ?.map((sentence) => sentence.trim())
      .filter(Boolean) ?? []
  );
}
