import { useCallback, useEffect, useState } from "react";
import { ApiRequestError } from "@/api/client";
import type { AsyncData } from "@/hooks/apiState";
import { getErrorMessage } from "@/hooks/apiState";

interface ApiRequestOptions<T> {
  key: string;
  request: (signal: AbortSignal) => Promise<T>;
  fallbackMessage: string;
  enabled?: boolean;
  fallback?: AsyncData<T>;
  skipAbortedSuccess?: boolean;
  onSettled?: () => void;
  onRetry?: () => void;
}

export function useApiRequest<T>({
  key,
  request,
  fallbackMessage,
  enabled = true,
  fallback,
  skipAbortedSuccess = false,
  onSettled,
  onRetry,
}: ApiRequestOptions<T>) {
  const [requestState, setRequestState] = useState<{
    key: string;
    state: AsyncData<T>;
  } | null>(null);
  const [version, setVersion] = useState(0);
  const requestKey = `${key}\u0000${version}`;

  useEffect(() => {
    if (!enabled) {
      return;
    }
    const controller = new AbortController();
    request(controller.signal)
      .then((data) => {
        if (skipAbortedSuccess && controller.signal.aborted) {
          return;
        }
        setRequestState({ key: requestKey, state: { status: "success", data } });
        onSettled?.();
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        setRequestState({ key: requestKey, state: { status: "error", error: { message: getErrorMessage(error, fallbackMessage), }, statusCode: error instanceof ApiRequestError ? error.status : null, }, });
        onSettled?.();
      });
    return () => controller.abort();
  }, [enabled, fallbackMessage, key, onSettled, request, requestKey, skipAbortedSuccess]);

  const retry = useCallback(() => {
    onRetry?.();
    setVersion((current) => current + 1);
  }, [onRetry]);

  const state: AsyncData<T> =
    !enabled && fallback
      ? fallback
      : requestState?.key === requestKey
        ? requestState.state
        : { status: "loading" };

  return { state, retry };
}
