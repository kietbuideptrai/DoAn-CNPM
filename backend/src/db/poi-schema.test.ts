import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

const schema = readFileSync(join(process.cwd(), "src/db/schema.sql"), "utf8");
const migration = readFileSync(
  join(process.cwd(), "src/db/migrate-2026-12-01-pois.sql"),
  "utf8",
);
const setupScript = readFileSync(
  join(process.cwd(), "scripts/setup-supabase.ts"),
  "utf8",
);

const EXPECTED_DECLARATIONS = [
  "id UUID PRIMARY KEY DEFAULT gen_random_uuid()",
  "name TEXT NOT NULL",
  "latitude DOUBLE PRECISION NOT NULL CHECK (latitude BETWEEN -90 AND 90)",
  "longitude DOUBLE PRECISION NOT NULL CHECK (longitude BETWEEN -180 AND 180)",
  "radius_meters DOUBLE PRECISION NOT NULL DEFAULT 1000",
  "created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()",
];

describe("POI database schema", () => {
  it("declares the pois table and its geo index in schema.sql", () => {
    assert.match(schema, /CREATE TABLE IF NOT EXISTS pois \(/u);
    for (const declaration of EXPECTED_DECLARATIONS) {
      assert.ok(schema.includes(declaration), `Thiếu cột: ${declaration}`);
    }
    assert.match(
      schema,
      /CREATE INDEX IF NOT EXISTS pois_latitude_longitude_idx ON pois \(latitude, longitude\)/u,
    );
  });

  it("ships an idempotent migration for existing databases", () => {
    assert.match(migration, /CREATE TABLE IF NOT EXISTS pois \(/u);
    assert.match(
      migration,
      /CREATE INDEX IF NOT EXISTS pois_latitude_longitude_idx ON pois \(latitude, longitude\)/u,
    );
  });

  it("includes pois when resetting the Supabase demo", () => {
    assert.match(
      setupScript,
      /TRUNCATE TABLE page_views, pois, artifact_translations/u,
    );
  });
});
