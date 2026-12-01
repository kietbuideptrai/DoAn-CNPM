import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import type { Language } from "../../../shared/types";

interface ArtifactQrCodeProps {
  slug: string;
  title: string;
  language: Language;
}
function isLoopbackHost(hostname: string): boolean {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]";
}

export function ArtifactQrCode({ slug, title, language }: ArtifactQrCodeProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const artifactUrl = useMemo(() => {
    // QR mở thẳng app Expo (Expo Go / dev client) khi được cấu hình,
    // ví dụ exp://<IP-LAN>:8082/-- — quét xong vào app, không qua web.
    const appBase = import.meta.env.VITE_QR_APP_BASE?.trim();
    if (appBase) {
      const url = new URL(appBase);
      const basePath = url.pathname.replace(/\/+$/u, "");
      url.pathname = `${basePath}/artifacts/${encodeURIComponent(slug)}`;
      url.searchParams.set("lang", language);
      return url.toString();
    }
    const configuredBase = import.meta.env.VITE_PUBLIC_URL?.trim();
    const currentUrl = new URL(window.location.origin);
    const configuredUrl = configuredBase ? new URL(configuredBase) : null;
    const useCurrentOrigin = !configuredUrl ||
      (isLoopbackHost(configuredUrl.hostname) && !isLoopbackHost(currentUrl.hostname));
    const baseUrl = useCurrentOrigin ? currentUrl.origin : configuredUrl!.origin;
    const url = new URL(`/artifacts/${encodeURIComponent(slug)}`, baseUrl);
    url.searchParams.set("lang", language);
    return url.toString();
  }, [language, slug]);

  useEffect(() => {
    if (!isOpen) return;
    let isCancelled = false;
    setQrDataUrl(null);
    setError(null);
    QRCode.toDataURL(artifactUrl, {
      errorCorrectionLevel: "H", margin: 2, width: 224,
    })
      .then((dataUrl) => { if (!isCancelled) setQrDataUrl(dataUrl); })
      .catch(() => {
        if (!isCancelled) setError("Không thể tạo mã QR. Vui lòng thử lại.");
      });
    return () => { isCancelled = true; };
  }, [artifactUrl, isOpen]);

  const qrUrl = new URL(artifactUrl);
  const isAppLink =
    qrUrl.protocol === "exp:" ||
    qrUrl.protocol === "exps:" ||
    qrUrl.protocol === "artifact-guide:";
  const requiresPublicHttps =
    !isAppLink && (qrUrl.protocol !== "https:" || isLoopbackHost(qrUrl.hostname));

  return (
    <div className="artifact-qr-control">
      <button aria-expanded={isOpen} className="button button-qr"
        onClick={() => setIsOpen((open) => !open)} type="button">
        {isOpen ? "Ẩn mã QR" : "Hiện QR để quét"}
      </button>
      {isOpen ? (
        <div className="artifact-qr-panel">
          <p>Quét mã để mở “{title}” trên điện thoại.</p>
          {qrDataUrl ? (
            <img alt={`Mã QR mở hiện vật ${title}`} src={qrDataUrl} />
          ) : error ? (
            <p role="alert">{error}</p>
          ) : (
            <p role="status">Đang tạo mã QR...</p>
          )}
          <a href={artifactUrl}>{artifactUrl}</a>
          {isAppLink ? (
            <p className="artifact-qr-hint" role="note">
              Quét bằng camera điện thoại đã cài Expo Go (hoặc app Expo) để mở
              thẳng hiện vật trong app; điện thoại cần cùng Wi-Fi với máy tính.
            </p>
          ) : null}
          {requiresPublicHttps ? (
            <p className="artifact-qr-hint" role="note">
              QR hiện chưa dùng domain HTTPS công khai. Không dùng mã này cho
              khách hoặc để in. Hãy đặt VITE_PUBLIC_URL thành domain HTTPS
              công khai; khi thử trong cùng Wi-Fi, dùng địa chỉ IP LAN của máy
              tính.
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
