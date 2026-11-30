import { useCallback } from "react";
import type { ArtifactListItem, Language } from "../../../shared/types";
import { getArtifacts } from "@/api/client";
import type { AsyncData } from "@/hooks/apiState";
import { useApiRequest } from "@/hooks/useApiRequest";

export interface UseArtifactsResult {
  state: AsyncData<ArtifactListItem[]>;
  retry: () => void;
}

export function useArtifacts(
  language: Language,
  query: string,
): UseArtifactsResult {
  const request = useCallback(
    (signal: AbortSignal) => getArtifacts(language, query, signal),
    [language, query],
  );
  return useApiRequest<ArtifactListItem[]>({
    key: `${language}\u0000${query}`,
    request,
    fallbackMessage: "Đã xảy ra lỗi khi tải danh sách hiện vật.",
  });
}
