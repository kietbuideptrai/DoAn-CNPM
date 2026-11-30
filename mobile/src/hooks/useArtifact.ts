import { useCallback } from "react";
import type { ArtifactDetail, Language } from "../../../shared/types";
import { getArtifact } from "@/api/client";
import type { AsyncData } from "@/hooks/apiState";
import { useApiRequest } from "@/hooks/useApiRequest";

export interface UseArtifactResult {
  state: AsyncData<ArtifactDetail>;
  isNotFound: boolean;
  retry: () => void;
}

export function useArtifact(
  slug: string | undefined,
  language: Language,
): UseArtifactResult {
  const request = useCallback(
    (signal: AbortSignal) => getArtifact(slug!, language, signal),
    [slug, language],
  );
  const { state, retry } = useApiRequest<ArtifactDetail>({
    key: `${slug ?? ""}\u0000${language}`,
    request,
    fallbackMessage: "Đã xảy ra lỗi khi tải hiện vật.",
    enabled: Boolean(slug),
    fallback: { status: "error", error: { message: "Không tìm thấy hiện vật" }, statusCode: 404, },
  });

  return { state, isNotFound: state.status === "error" && state.statusCode === 404, retry };
}
