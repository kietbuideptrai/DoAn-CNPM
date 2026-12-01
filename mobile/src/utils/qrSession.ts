export const QR_SESSION_DURATION_MS = 60 * 1000;

export function getQrSessionExpiry(startedAt: number): number {
  return startedAt + QR_SESSION_DURATION_MS;
}

export function isQrSessionExpired(expiresAt: number, now: number): boolean {
  return expiresAt <= now;
}

export function isArtifactDeepLink(url: string | null | undefined): boolean {
  return Boolean(url && /\/artifacts\/[a-z0-9-]+(?:[/?#]|$)/iu.test(url));
}
