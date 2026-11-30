import { readFileSync } from "node:fs";
import type { PoolConfig } from "pg";

export function getDatabaseSslOptions(
  caPath = process.env.DATABASE_SSL_CA?.trim(),
): PoolConfig["ssl"] | undefined {
  if (!caPath) {
    return undefined;
  }

  const ca = readFileSync(caPath, "utf8");
  if (!ca.includes("-----BEGIN CERTIFICATE-----")) {
    throw new Error("DATABASE_SSL_CA must point to a PEM CA certificate");
  }

  return {
    ca,
    rejectUnauthorized: true,
  };
}
