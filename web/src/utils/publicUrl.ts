export function isLoopbackHost(hostname: string): boolean {
  const normalized = hostname.toLowerCase();
  return normalized === "localhost" || normalized === "127.0.0.1" ||
    normalized === "[::1]" || normalized === "::1";
}

export function isPrivateNetworkHost(hostname: string): boolean {
  const match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/u.exec(hostname);
  if (!match) return false;
  const octets = match.slice(1).map(Number);
  if (octets.some((octet) => octet > 255)) return false;
  const [first, second] = octets;
  return first === 10 || (first === 192 && second === 168) ||
    (first === 172 && second >= 16 && second <= 31);
}

export type PublicUrlSource = "configured" | "lan" | "current";

export interface PublicBaseUrl {
  origin: string;
  source: PublicUrlSource;
}

// Trả về origin dùng cho link/QR công khai. Khi web đang được mở bằng IP LAN
// nhưng VITE_PUBLIC_URL vẫn là localhost (mặc định khi dev), dùng luôn origin
// hiện tại để điện thoại quét QR mở được thay vì trỏ vào chính nó.
export function resolvePublicBaseUrl(
  configuredBase: string | undefined,
  currentOrigin: string,
): PublicBaseUrl {
  const currentUrl = new URL(currentOrigin);
  const trimmedBase = configuredBase?.trim();
  if (trimmedBase) {
    let configuredUrl: URL | undefined;
    try {
      configuredUrl = new URL(trimmedBase);
    } catch {
      configuredUrl = undefined;
    }
    if (configuredUrl && !(isLoopbackHost(configuredUrl.hostname) &&
        !isLoopbackHost(currentUrl.hostname))) {
      return { origin: configuredUrl.origin, source: "configured" };
    }
  }

  if (isLoopbackHost(currentUrl.hostname)) {
    return { origin: currentUrl.origin, source: "current" };
  }
  return {
    origin: currentUrl.origin,
    source: isPrivateNetworkHost(currentUrl.hostname) ? "lan" : "current",
  };
}
