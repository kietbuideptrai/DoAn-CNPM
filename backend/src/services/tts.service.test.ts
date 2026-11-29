import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildCacheKey,
  buildSsml,
  escapeSsml,
  getTtsLocale,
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

  it("uses a stable cache key including region, language, slug and text", () => {
    const first = buildCacheKey("tank-001", "vi", "Nội dung", "southeastasia");
    const second = buildCacheKey("tank-001", "vi", "Nội dung", "southeastasia");

    assert.equal(first, second);
    assert.notEqual(first, buildCacheKey("tank-001", "en", "Nội dung", "southeastasia"));
    assert.notEqual(first, buildCacheKey("tank-001", "vi", "Khác", "southeastasia"));
  });
});
