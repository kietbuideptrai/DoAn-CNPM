import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildCacheKey,
  buildSsml,
  escapeSsml,
  getGoogleTtsLanguage,
  getTtsLocale,
  getTtsProvider,
  splitTextForGoogleTts,
} from "./tts.service";

describe("cloud TTS service", () => {
  it("maps every supported language to an Azure locale", () => {
    assert.equal(getTtsLocale("vi"), "vi-VN");
    assert.equal(getTtsLocale("en"), "en-US");
    assert.equal(getTtsLocale("zh"), "zh-CN");
    assert.equal(getTtsLocale("ja"), "ja-JP");
    assert.equal(getTtsLocale("ko"), "ko-KR");
  });

  it("escapes SSML-unsafe characters", () => {
    assert.equal(
      escapeSsml(`A & B < C > D "E" 'F'`),
      "A &amp; B &lt; C &gt; D &quot;E&quot; &apos;F&apos;",
    );
  });

  it("builds SSML with the requested locale and safe text", () => {
    const ssml = buildSsml("Xin chào & tạm biệt", "vi");

    assert.match(ssml, /xml:lang="vi-VN"/u);
    assert.match(ssml, /<voice xml:lang="vi-VN">Xin chào &amp; tạm biệt<\/voice>/u);
  });

  it("uses a stable cache key including provider, language, slug and text", () => {
    const first = buildCacheKey("tank-001", "vi", "Nội dung", "google");
    const second = buildCacheKey("tank-001", "vi", "Nội dung", "google");

    assert.equal(first, second);
    assert.notEqual(first, buildCacheKey("tank-001", "en", "Nội dung", "google"));
    assert.notEqual(first, buildCacheKey("tank-001", "vi", "Khác", "google"));
    assert.notEqual(first, buildCacheKey("tank-001", "vi", "Nội dung", "azure"));
  });

  it("defaults to the no-key Google provider and maps its language codes", () => {
    const previousProvider = process.env.TTS_PROVIDER;
    delete process.env.TTS_PROVIDER;

    assert.equal(getTtsProvider(), "google");
    assert.equal(getGoogleTtsLanguage("vi"), "vi");
    assert.equal(getGoogleTtsLanguage("en"), "en");
    assert.equal(getGoogleTtsLanguage("zh"), "zh-CN");
    assert.equal(getGoogleTtsLanguage("ja"), "ja");
    assert.equal(getGoogleTtsLanguage("ko"), "ko");

    if (previousProvider === undefined) {
      delete process.env.TTS_PROVIDER;
    } else {
      process.env.TTS_PROVIDER = previousProvider;
    }
  });

  it("splits long narration into Google-safe chunks without losing words", () => {
    const longSentence = "A".repeat(250);
    const chunks = splitTextForGoogleTts(
      `Câu một. Câu hai. ${longSentence}`,
      100,
    );

    assert.ok(chunks.length >= 3);
    assert.ok(chunks.every((chunk) => chunk.length <= 100));
    assert.ok(chunks.some((chunk) => chunk.includes("Câu một.")));
    assert.ok(chunks.some((chunk) => chunk.includes("Câu hai.")));
    assert.equal(chunks.join("").includes(longSentence), true);
  });
});
