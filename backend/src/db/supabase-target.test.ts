import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { assertSupabaseNonProductionTarget } from "./supabase-target";

const projectRef = "abcdefghijklmnopqrst";
const directUrl = `postgresql://postgres:secret@db.${projectRef}.supabase.co:5432/postgres?sslmode=require`;
const poolerUrl = `postgresql://postgres.${projectRef}:secret@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?sslmode=require`;

describe("Supabase target validation", () => {
  it("accepts exact direct and pooler hosts for the configured project", () => {
    assert.doesNotThrow(() =>
      assertSupabaseNonProductionTarget(directUrl, projectRef, "development"),
    );
    assert.doesNotThrow(() =>
      assertSupabaseNonProductionTarget(poolerUrl, projectRef, "test"),
    );
  });

  it("rejects production, malformed refs and non-PostgreSQL URLs", () => {
    assert.throws(() =>
      assertSupabaseNonProductionTarget(directUrl, projectRef, "production"),
    );
    assert.throws(() =>
      assertSupabaseNonProductionTarget(directUrl, "short", "development"),
    );
    assert.throws(() =>
      assertSupabaseNonProductionTarget("https://example.test", projectRef, "development"),
    );
  });

  it("rejects lookalike hosts and mismatched usernames", () => {
    assert.throws(() =>
      assertSupabaseNonProductionTarget(
        `postgresql://postgres:secret@db.${projectRef}.supabase.co.example.test:5432/postgres?sslmode=require`,
        projectRef,
        "development",
      ),
    );
    assert.throws(() =>
      assertSupabaseNonProductionTarget(
        `postgresql://postgres.other:secret@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?sslmode=require`,
        projectRef,
        "development",
      ),
    );
  });

  it("requires TLS", () => {
    assert.throws(() =>
      assertSupabaseNonProductionTarget(
        directUrl.replace("sslmode=require", "sslmode=disable"),
        projectRef,
        "development",
      ),
    );
    assert.throws(() =>
      assertSupabaseNonProductionTarget(
        directUrl.replace("?sslmode=require", ""),
        projectRef,
        "development",
      ),
    );
  });
});
