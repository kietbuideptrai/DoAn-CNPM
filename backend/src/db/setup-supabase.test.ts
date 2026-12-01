import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

const script = readFileSync(
  join(process.cwd(), "scripts/setup-supabase.ts"),
  "utf8",
);
const schema = readFileSync(join(process.cwd(), "src/db/schema.sql"), "utf8");
const publishSeed = readFileSync(
  join(process.cwd(), "src/db/seed-publish.sql"),
  "utf8",
);

describe("Supabase demo setup guard", () => {
  it("requires an exact non-production Supabase target and TLS", () => {
    assert.match(script, /assertSupabaseNonProductionTarget/u);
    assert.match(script, /SUPABASE_PROJECT_REF/u);
    assert.match(script, /NODE_ENV/u);
    assert.doesNotMatch(script, /hostname\.toLowerCase\(\)\.includes\("supabase"\)/u);
  });

  it("boots fresh databases in a dependency-safe order and tracks migrations", () => {
    assert.match(script, /runSqlFile\("schema\.sql"\)/u);
    assert.match(script, /schema_migrations/u);
    assert.match(script, /createHash\("sha256"\)/u);
    assert.match(script, /applyPendingMigrations\(\)/u);

    const main = script.slice(script.indexOf("async function main"));
    const order = [
      'runSqlFile("schema.sql")',
      'runSqlFile("seed.sql")',
      'runSqlFile("seed-map.sql")',
      "applyPendingMigrations()",
      'runSqlFile("seed-publish.sql")',
      'runNpmScript("seed:admin")',
      'runNpmScript("seed:analytics")',
    ].map((token) => main.indexOf(token));
    assert.ok(order.every((index) => index >= 0));
    assert.deepEqual(order, [...order].sort((a, b) => a - b));
  });

  it("runs npm through Node on Windows and preserves existing publication state", () => {
    assert.match(script, /npm_execpath/u);
    assert.match(script, /process\.execPath/u);
    assert.match(script, /!existingArtifacts \|\| resetRequested/u);
    assert.match(publishSeed, /is_published = TRUE/u);
    assert.equal(
      (publishSeed.match(/^\s{2}'[a-z0-9-]+',?$/gmu) ?? []).length,
      25,
    );
  });

  it("requires a separate confirmation before destructive reset", () => {
    assert.match(script, /CONFIRM_RESET/u);
    assert.match(script, /supabase-non-production/u);
    assert.match(script, /TRUNCATE TABLE/u);
    assert.match(script, /resetRequested && seedOnly/u);
  });

  it("creates an idempotent migration ledger in the base schema", () => {
    assert.match(schema, /CREATE TABLE IF NOT EXISTS schema_migrations \(/u);
    assert.match(schema, /name\s+TEXT PRIMARY KEY/u);
    assert.match(schema, /checksum\s+TEXT NOT NULL/u);
    assert.match(script, /file !== passwordDeadlineMigration/u);
  });

  it("redacts the connection string, password and project ref from command output", () => {
    assert.match(script, /redact\(/u);
    assert.match(script, /<DATABASE_URL>/u);
    assert.match(script, /<redacted>/u);
    assert.match(script, /<PROJECT_REF>/u);
    assert.doesNotMatch(script, /console\.log\([^)]*databaseUrl/u);
    assert.doesNotMatch(script, /project \$\{projectRef\}/u);
  });
});
