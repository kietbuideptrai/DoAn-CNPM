import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";
import { isAllowedOrigin } from "./cors";

const originalNodeEnv = process.env.NODE_ENV;

beforeEach(() => {
  process.env.NODE_ENV = "development";
});

afterEach(() => {
  if (originalNodeEnv === undefined) {
    delete process.env.NODE_ENV;
    return;
  }
  process.env.NODE_ENV = originalNodeEnv;
});

describe("isAllowedOrigin", () => {
  it("allows localhost origins in every environment", () => {
    process.env.NODE_ENV = "production";
    assert.equal(isAllowedOrigin("http://localhost:5173"), true);
    assert.equal(isAllowedOrigin("http://127.0.0.1:5173"), true);
    assert.equal(isAllowedOrigin("http://[::1]:5173"), true);
  });

  it("allows private network origins while developing", () => {
    assert.equal(isAllowedOrigin("http://192.168.1.61:5173"), true);
    assert.equal(isAllowedOrigin("http://10.0.0.12:5173"), true);
    assert.equal(isAllowedOrigin("http://172.20.10.2:5173"), true);
  });

  it("rejects private network origins in production", () => {
    process.env.NODE_ENV = "production";
    assert.equal(isAllowedOrigin("http://192.168.1.61:5173"), false);
  });

  it("rejects origins outside the local and private ranges", () => {
    assert.equal(isAllowedOrigin("https://example.com"), false);
    assert.equal(isAllowedOrigin("http://172.40.0.1:5173"), false);
    assert.equal(isAllowedOrigin("http://192.168.1.61.evil.test"), false);
  });
});
