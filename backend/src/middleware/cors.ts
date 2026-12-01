import type { CorsOptions } from "cors";
import { HttpError } from "./errors";

const localOriginPattern = /^http:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i;
// Khi chạy dev, web có thể được mở bằng IP LAN (ví dụ http://192.168.1.61:5173).
// Cho phép Origin thuộc dải IP nội bộ để không phải khai báo từng IP vào CORS_ORIGINS.
const privateNetworkOriginPattern =
  /^http:\/\/(?:10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})(?::\d+)?$/i;
const configuredOrigins = parseConfiguredOrigins(process.env.CORS_ORIGINS);
const allowedOrigins = new Set(configuredOrigins);

export const corsOptions: CorsOptions = {
  origin(origin, callback) {
    if (!origin || isAllowedOrigin(origin)) {
      callback(null, true);
      return;
    }

    callback(new HttpError(403, "Origin không được phép"));
  },
};

export function isAllowedOrigin(origin: string): boolean {
  if (localOriginPattern.test(origin) || allowedOrigins.has(origin)) {
    return true;
  }

  return isDevelopment() && privateNetworkOriginPattern.test(origin);
}

function isDevelopment(): boolean {
  return (process.env.NODE_ENV ?? "development") !== "production";
}

function parseConfiguredOrigins(value: string | undefined): string[] {
  if (!value?.trim()) {
    return [];
  }

  return value
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
    .map((origin) => {
      const parsedOrigin = new URL(origin);
      if (
        (parsedOrigin.protocol !== "http:" && parsedOrigin.protocol !== "https:") ||
        parsedOrigin.origin !== origin
      ) {
        throw new Error(
          `CORS_ORIGINS entries must be exact HTTP(S) origins without paths: ${origin}`,
        );
      }

      return parsedOrigin.origin;
    });
}
