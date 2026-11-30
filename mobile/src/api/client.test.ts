import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { getDemoMuseumMap } from "../../../shared/demoMuseumMap";
import { demoArtifacts } from "../../../shared/demoArtifacts";
import {
  ApiRequestError,
  getArtifact,
  getArtifacts,
  getMuseumMap,
  isDemoMode,
} from "./client";

const originalDemoMode = process.env.EXPO_PUBLIC_DEMO_MODE;
const originalApiUrl = process.env.EXPO_PUBLIC_API_URL;
const originalFetch = globalThis.fetch;

afterEach(() => {
  if (originalDemoMode === undefined) {
    delete process.env.EXPO_PUBLIC_DEMO_MODE;
  } else {
    process.env.EXPO_PUBLIC_DEMO_MODE = originalDemoMode;
  }
  if (originalApiUrl === undefined) {
    delete process.env.EXPO_PUBLIC_API_URL;
  } else {
    process.env.EXPO_PUBLIC_API_URL = originalApiUrl;
  }
  globalThis.fetch = originalFetch;
});

describe("mobile API client", () => {
  it("uses shared demo data without making network requests and opens map artifacts", async () => {
    process.env.EXPO_PUBLIC_DEMO_MODE = "true";
    globalThis.fetch = async () => {
      throw new Error("Demo mode must not call fetch.");
    };

    assert.equal(isDemoMode(), true);
    const map = await getMuseumMap("vi", new AbortController().signal);
    assert.deepEqual(map, getDemoMuseumMap("vi"));
    assert.equal(map.zones.length, 13);
    assert.equal(map.artifacts.length, 25);

    for (const artifact of map.artifacts) {
      const detail = await getArtifact(
        artifact.slug,
        "vi",
        new AbortController().signal,
      );
      assert.equal(detail.slug, artifact.slug);
    }

    assert.equal(
      (await getArtifacts("vi", "", new AbortController().signal)).length,
      demoArtifacts.length,
    );
  });

  it("uses the API when demo mode is disabled", async () => {
    process.env.EXPO_PUBLIC_DEMO_MODE = "false";
    process.env.EXPO_PUBLIC_API_URL = "https://museum.example/";
    const map = getDemoMuseumMap("vi");
    const requests: string[] = [];
    globalThis.fetch = async (input) => {
      requests.push(String(input));
      return new Response(JSON.stringify(map), { status: 200 });
    };

    const result = await getMuseumMap("ja", new AbortController().signal);

    assert.equal(isDemoMode(), false);
    assert.equal(requests[0], "https://museum.example/api/museum/map?lang=ja");
    assert.equal(result.zones.length, map.zones.length);
    assert.equal(result.artifacts.length, map.artifacts.length);
  });

  it("turns network failures into a friendly API error", async () => {
    process.env.EXPO_PUBLIC_DEMO_MODE = "false";
    process.env.EXPO_PUBLIC_API_URL = "https://museum.example";
    globalThis.fetch = async () => {
      throw new TypeError("Network unavailable");
    };

    await assert.rejects(
      getMuseumMap("vi", new AbortController().signal),
      (error: unknown) =>
        error instanceof ApiRequestError &&
        error.status === null &&
        error.message.includes("kiểm tra mạng"),
    );
  });

  it("preserves aborts and rejects malformed map responses", async () => {
    process.env.EXPO_PUBLIC_DEMO_MODE = "false";
    process.env.EXPO_PUBLIC_API_URL = "https://museum.example";
    const aborted = new AbortController();
    aborted.abort();
    globalThis.fetch = async (_input, init) => {
      if (init?.signal?.aborted) {
        throw new DOMException("Aborted", "AbortError");
      }
      return new Response("{}");
    };

    await assert.rejects(getMuseumMap("vi", aborted.signal));

    globalThis.fetch = async () =>
      new Response(JSON.stringify({ zones: [{}], artifacts: [] }), {
        status: 200,
      });
    await assert.rejects(
      getMuseumMap("vi", new AbortController().signal),
      (error: unknown) =>
        error instanceof ApiRequestError &&
        error.message.includes("Dữ liệu khu vực"),
    );
  });
});
