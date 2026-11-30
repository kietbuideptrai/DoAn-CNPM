import { useCallback, useState } from "react";
import type { Language, MuseumMapData } from "../../../shared/types";
import { getMuseumMap } from "@/api/client";
import type { AsyncData } from "@/hooks/apiState";
import { useApiRequest } from "@/hooks/useApiRequest";

export interface UseMuseumMapResult {
  state: AsyncData<MuseumMapData>;
  isRetrying: boolean;
  retry: () => void;
}

export function useMuseumMap(language: Language): UseMuseumMapResult {
  const [isRetrying, setIsRetrying] = useState(false);
  const request = useCallback(
    (signal: AbortSignal) => getMuseumMap(language, signal),
    [language],
  );
  const onSettled = useCallback(() => setIsRetrying(false), []);
  const onRetry = useCallback(() => setIsRetrying(true), []);
  const { state, retry } = useApiRequest<MuseumMapData>({
    key: language,
    request,
    fallbackMessage: "Đã xảy ra lỗi khi tải bản đồ.",
    skipAbortedSuccess: true,
    onSettled,
    onRetry,
  });

  return { state, isRetrying, retry };
}
