import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import { getDatabaseSslOptions } from "./ssl-options";

describe("database SSL options", () => {
  it("uses the supplied CA and keeps certificate and hostname validation enabled", () => {
    const directory = mkdtempSync(join(tmpdir(), "database-ca-"));
    const caPath = join(directory, "supabase-root.pem");
    const ca = "-----BEGIN CERTIFICATE-----\npublic CA certificate\n-----END CERTIFICATE-----";

    try {
      writeFileSync(caPath, ca);
      assert.deepEqual(getDatabaseSslOptions(caPath), {
        ca,
        rejectUnauthorized: true,
      });
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("leaves the connection string SSL settings unchanged when no CA path is set", () => {
    assert.equal(getDatabaseSslOptions(""), undefined);
  });

  it("rejects a file that is not a PEM certificate", () => {
    const directory = mkdtempSync(join(tmpdir(), "database-ca-"));
    const caPath = join(directory, "invalid.pem");

    try {
      writeFileSync(caPath, "not a certificate");
      assert.throws(
        () => getDatabaseSslOptions(caPath),
        /DATABASE_SSL_CA must point to a PEM CA certificate/,
      );
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
});
