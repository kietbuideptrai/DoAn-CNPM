import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import { AppState } from "react-native";
import * as Linking from "expo-linking";
import {
  getQrSessionExpiry,
  isArtifactDeepLink,
  isQrSessionExpired,
} from "@/utils/qrSession";

const QR_SESSION_KEY = "artifact-guide.qr-session-expires-at";

interface QrSessionContextValue {
  isReady: boolean;
  isLocked: boolean;
  error: string | null;
  beginSession: () => Promise<void>;
}

const QrSessionContext = createContext<QrSessionContextValue | null>(null);

export function QrSessionProvider({ children }: { children: ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const expiryRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const lockSession = useCallback(() => {
    clearTimer();
    setIsLocked(true);
    router.replace("/scan");
  }, [clearTimer]);

  const scheduleExpiry = useCallback((expiresAt: number) => {
    clearTimer();
    expiryRef.current = expiresAt;
    const remaining = expiresAt - Date.now();
    if (remaining <= 0) {
      lockSession();
      return;
    }
    timerRef.current = setTimeout(lockSession, remaining);
  }, [clearTimer, lockSession]);

  const beginSession = useCallback(async () => {
    const expiresAt = getQrSessionExpiry(Date.now());
    try {
      await AsyncStorage.setItem(QR_SESSION_KEY, String(expiresAt));
      setError(null);
      setIsLocked(false);
      scheduleExpiry(expiresAt);
    } catch {
      setError("Không thể lưu phiên quét QR. Vui lòng thử lại.");
      throw new Error("Unable to save QR session expiration.");
    }
  }, [scheduleExpiry]);

  useEffect(() => {
    let isMounted = true;

    async function initializeSession(url?: string | null) {
      try {
        if (isArtifactDeepLink(url)) {
          await beginSession();
          return;
        }

        const storedExpiry = await AsyncStorage.getItem(QR_SESSION_KEY);
        const expiresAt = storedExpiry ? Number(storedExpiry) : null;
        if (expiresAt !== null && Number.isFinite(expiresAt)) {
          if (isQrSessionExpired(expiresAt, Date.now())) {
            expiryRef.current = expiresAt;
            if (isMounted) {
              setIsLocked(true);
              router.replace("/scan");
            }
          } else {
            scheduleExpiry(expiresAt);
          }
        } else if (storedExpiry !== null) {
          await AsyncStorage.removeItem(QR_SESSION_KEY);
        }
      } catch {
        if (isMounted) {
          setError("Không thể khôi phục phiên QR. Hãy quét lại mã hiện vật.");
          setIsLocked(true);
          router.replace("/scan");
        }
      } finally {
        if (isMounted) setIsReady(true);
      }
    }

    void Linking.getInitialURL().then((url) => initializeSession(url));
    const subscription = Linking.addEventListener("url", ({ url }) => {
      if (isArtifactDeepLink(url)) {
        void beginSession().catch(() => {
          setIsLocked(true);
          router.replace("/scan");
        });
      }
    });

    return () => {
      isMounted = false;
      subscription.remove();
      clearTimer();
    };
  }, [beginSession, clearTimer, scheduleExpiry]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active" && expiryRef.current !== null &&
          isQrSessionExpired(expiryRef.current, Date.now())) {
        lockSession();
      }
    });
    return () => subscription.remove();
  }, [lockSession]);

  const value = useMemo(
    () => ({ isReady, isLocked, error, beginSession }),
    [beginSession, error, isLocked, isReady],
  );

  return (
    <QrSessionContext.Provider value={value}>
      {children}
    </QrSessionContext.Provider>
  );
}

export function useQrSession(): QrSessionContextValue {
  const context = useContext(QrSessionContext);
  if (!context) {
    throw new Error("useQrSession must be used within a QrSessionProvider");
  }
  return context;
}
