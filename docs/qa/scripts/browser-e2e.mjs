#!/usr/bin/env node
// Browser E2E cho P8-06: 13 case WEB-25-01..13 bằng Chromium thật (headless).
// Không dùng demo mode. Cần:
//   npm install --prefix /tmp/qa-harness playwright-core
//   PLAYWRIGHT_CORE_PATH=/tmp/qa-harness/node_modules/playwright-core \
//   CHROMIUM_PATH=/path/to/chrome node docs/qa/scripts/browser-e2e.mjs
//
// Mặc định evidence ghi vào docs/qa/evidence/P8-06-browser.json.
// Script chỉ ghi dữ liệu vào database local qua case admin WEB-25-10 và luôn
// xóa hiện vật tạm ở cuối. Không ghi email/mật khẩu vào evidence.

import { createRequire } from "node:module";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const playwrightModule = process.env.PLAYWRIGHT_CORE_PATH ?? "playwright-core";
const { chromium } = require(playwrightModule);

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SCRIPT_DIR, "../../..");
const WEB_BASE_URL = (process.env.WEB_BASE_URL ?? "http://127.0.0.1:4173").replace(/\/$/, "");
const API_BASE_URL = (process.env.API_BASE_URL ?? "http://127.0.0.1:3100").replace(/\/$/, "");
const OUT = process.env.EVIDENCE_OUT ?? "docs/qa/evidence/P8-06-browser.json";
const SCREENSHOT_DIR =
  process.env.SCREENSHOT_DIR ?? "docs/qa/evidence/P8-06";
const CHROMIUM_PATH = process.env.CHROMIUM_PATH;
const LANGUAGES = ["vi", "en", "zh", "ja", "ko"];
const DETAIL_SLUGS = [
  "a-1-skyraider",
  "chu-de-hoi-niem",
  "chu-de-mien-bac-1965-felix-greene",
];
const VIEWPORTS = [320, 375, 390, 768, 1440];

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function readEnvValue(text, key) {
  const line = text
    .split(/\r?\n/)
    .find((item) => item.trim().startsWith(`${key}=`));
  return line ? line.slice(line.indexOf("=") + 1).trim() : "";
}

async function getJson(urlPath) {
  const response = await fetch(`${API_BASE_URL}${urlPath}`, {
    signal: AbortSignal.timeout(15_000),
    headers: { Accept: "application/json" },
  });
  const body = await response.json();
  assert(response.ok, `${urlPath} trả HTTP ${response.status}`);
  return body;
}

async function waitCount(page, selector, expected, timeout = 15_000) {
  await page.waitForFunction(
    ([sel, count]) => document.querySelectorAll(sel).length === count,
    [selector, expected],
    { timeout },
  );
  return expected;
}

async function tabUntil(page, selector, max = 60) {
  for (let index = 0; index < max; index += 1) {
    await page.keyboard.press("Tab");
    const found = await page.evaluate(
      (sel) => Boolean(document.activeElement?.matches(sel)),
      selector,
    );
    if (found) return index + 1;
  }
  throw new Error(`Không tab tới ${selector} sau ${max} lần`);
}

async function main() {
  const backendEnv = await readFile(path.join(REPO_ROOT, "backend/.env"), "utf8");
  const adminEmail = readEnvValue(backendEnv, "ADMIN_EMAIL");
  const adminPassword = readEnvValue(backendEnv, "ADMIN_PASSWORD");
  assert(adminEmail && adminPassword, "Thiếu ADMIN_EMAIL/ADMIN_PASSWORD trong backend/.env");

  const outPath = path.isAbsolute(OUT) ? OUT : path.resolve(REPO_ROOT, OUT);
  const screenshotPath = path.isAbsolute(SCREENSHOT_DIR)
    ? SCREENSHOT_DIR
    : path.resolve(REPO_ROOT, SCREENSHOT_DIR);
  await mkdir(path.dirname(outPath), { recursive: true });
  await mkdir(screenshotPath, { recursive: true });

  const browser = await chromium.launch({
    headless: true,
    executablePath: CHROMIUM_PATH || undefined,
    args: [
      "--no-sandbox",
      "--autoplay-policy=no-user-gesture-required",
      "--mute-audio",
    ],
  });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const cases = [];
  const pageErrors = [];

  async function check(id, name, run) {
    const page = await context.newPage();
    page.on("pageerror", (error) => {
      pageErrors.push({ case: id, message: error.message });
    });
    const startedAt = new Date().toISOString();
    try {
      const detail = await run(page);
      cases.push({ id, name, pass: true, startedAt, detail });
      await page.screenshot({ path: path.join(screenshotPath, `${id}.png`) });
      console.log(`PASS ${id} ${name}`);
    } catch (error) {
      cases.push({
        id,
        name,
        pass: false,
        startedAt,
        detail: { error: error instanceof Error ? error.message : String(error) },
      });
      try {
        await page.screenshot({ path: path.join(screenshotPath, `${id}.png`) });
      } catch {
        // Trang có thể đã đóng do lỗi điều hướng; vẫn giữ log lỗi.
      }
      console.error(`FAIL ${id} ${name}: ${error instanceof Error ? error.message : error}`);
    } finally {
      await page.close().catch(() => {});
    }
  }

  async function login(page) {
    await page.goto(`${WEB_BASE_URL}/admin/login`);
    // Trùng context nên nhiều case có thể đã đăng nhập từ case trước.
    await page.waitForTimeout(150);
    if ((await page.locator("#admin-email").count()) === 0) return;
    await page.fill("#admin-email", adminEmail);
    await page.fill("#admin-password", adminPassword);
    await Promise.all([
      page.waitForURL(/\/admin$/),
      page.click(".admin-login-submit"),
    ]);
  }

  await check("WEB-25-01", "Danh sách 25 mục tiếng Việt, ảnh thật", async (page) => {
    await page.goto(`${WEB_BASE_URL}/artifacts?lang=vi`);
    await page.waitForSelector(".results-count");
    const count = await waitCount(page, ".artifact-card", 25);
    const summary = (await page.locator(".results-count").innerText()).trim();
    const images = await page.locator("img.artifact-image").evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute("src") ?? ""),
    );
    const placeholders = images.filter((src) => src.includes("placehold.co"));
    const fallbackCount = await page.locator(".image-placeholder").count();
    assert(summary === "25 hiện vật", `results-count sai: ${summary}`);
    assert(placeholders.length === 0, `Còn ${placeholders.length} ảnh placeholder`);
    assert(fallbackCount === 0, `Có ${fallbackCount} ảnh fallback`);
    return { count, summary, images: images.length, placeholders, path: "/artifacts?lang=vi" };
  });

  await check("WEB-25-02", "Đổi 5 ngôn ngữ vẫn giữ 25 mục", async (page) => {
    await page.goto(`${WEB_BASE_URL}/artifacts?lang=vi`);
    await waitCount(page, ".artifact-card", 25);
    const titlesByLanguage = {};
    for (const language of LANGUAGES) {
      if (language !== "vi") {
        await page.selectOption("#language-select", language);
        await page.waitForURL((url) => url.searchParams.get("lang") === language);
      }
      await waitCount(page, ".artifact-card", 25);
      titlesByLanguage[language] = await page
        .locator(".artifact-card h2")
        .first()
        .innerText();
      assert(titlesByLanguage[language].length > 0, `${language}: tiêu đề rỗng`);
    }
    assert(
      new Set(Object.values(titlesByLanguage)).size >= 4,
      "Tiêu đề không đổi đủ giữa các ngôn ngữ",
    );
    return { counts: Object.fromEntries(LANGUAGES.map((l) => [l, 25])), titlesByLanguage };
  });

  await check("WEB-25-03", "Chi tiết 3 slug mẫu × 5 ngôn ngữ", async (page) => {
    const checked = [];
    for (const slug of DETAIL_SLUGS) {
      for (const language of LANGUAGES) {
        await page.goto(`${WEB_BASE_URL}/artifacts/${slug}?lang=${language}`);
        await page.waitForSelector(".detail-content");
        const contentLang = await page.locator(".detail-content").getAttribute("lang");
        const title = (await page.locator(".artifact-detail h1").innerText()).trim();
        const paragraphs = await page.locator(".detail-content p").count();
        const imageSrc = await page.locator("img.detail-image").getAttribute("src");
        assert(contentLang === language, `${slug}/${language}: lang=${contentLang}`);
        assert(title.length > 0, `${slug}/${language}: tiêu đề rỗng`);
        assert(paragraphs > 0, `${slug}/${language}: nội dung rỗng`);
        assert(!String(imageSrc).includes("placehold.co"), `${slug}/${language}: ảnh placeholder`);
        checked.push(`${slug}/${language}`);
      }
    }
    return { checked, requests: checked.length };
  });

  await check("WEB-25-04", "Tìm kiếm 'A-1' không phụ thuộc ngôn ngữ", async (page) => {
    await page.goto(`${WEB_BASE_URL}/artifacts?lang=ko`);
    await waitCount(page, ".artifact-card", 25);
    await page.fill("#artifact-search", "A-1");
    await page.waitForFunction(
      () => document.querySelectorAll(".artifact-card").length === 1,
      undefined,
      { timeout: 15_000 },
    );
    const href = await page.locator(".artifact-card-link").first().getAttribute("href");
    assert(href?.includes("a-1-skyraider"), `Kết quả sai: ${href}`);
    return { language: "ko", query: "A-1", count: 1, href };
  });

  await check("WEB-25-05", "Map 3 tầng/13 khu/25 ghim/9 tiện ích", async (page) => {
    await page.goto(`${WEB_BASE_URL}/map?lang=vi`);
    await page.waitForSelector(".map-floor-tab");
    const tabs = page.locator(".map-floor-tab");
    const floorCount = await tabs.count();
    assert(floorCount === 3, `Số tầng=${floorCount}`);
    let zones = 0;
    let pins = 0;
    let facilities = 0;
    const pinSlugs = new Set();
    for (let index = 0; index < floorCount; index += 1) {
      await tabs.nth(index).click();
      await page.waitForTimeout(150);
      zones += await page.locator(".museum-map-svg .map-zone").count();
      facilities += await page
        .locator('section[aria-labelledby="map-facilities-title"] li')
        .count();
      const hrefs = await page.locator(".map-pin").evaluateAll((nodes) =>
        nodes.map((node) => node.getAttribute("href") ?? ""),
      );
      pins += hrefs.length;
      for (const href of hrefs) {
        const slug = new URL(href, WEB_BASE_URL).pathname.split("/").pop();
        pinSlugs.add(slug);
      }
    }
    const entrances = await page
      .locator('section[aria-labelledby="map-entrances-title"] li')
      .count();
    const unplaced = await page.locator(".map-unplaced-note").count();
    assert(zones === 13, `Tổng khu=${zones}`);
    assert(pins === 25 && pinSlugs.size === 25, `Ghim=${pins}, slug duy nhất=${pinSlugs.size}`);
    assert(facilities === 9, `Tiện ích=${facilities}`);
    assert(entrances === 2, `Lối vào=${entrances}`);
    assert(unplaced === 0, `Có ${unplaced} thông báo chưa đặt vị trí`);
    return { floors: floorCount, zones, pins, uniqueSlugs: pinSlugs.size, facilities, entrances };
  });

  await check("WEB-25-06", "Ghim map khớp tọa độ API và mở đúng slug", async (page) => {
    const map = await getJson("/api/museum/map?lang=vi");
    const floors = [...map.floors].sort((a, b) => a.sort_order - b.sort_order);
    const floorIndexByZone = new Map(
      map.zones.map((zone) => [zone.id, floors.findIndex((floor) => floor.id === zone.floor_id)]),
    );
    const checked = [];
    for (const slug of DETAIL_SLUGS) {
      const pin = map.artifacts.find((item) => item.slug === slug);
      assert(pin, `API map thiếu ${slug}`);
      const floorIndex = floorIndexByZone.get(pin.zone_id);
      assert(floorIndex >= 0, `Không xác định được tầng của ${slug}`);
      await page.goto(`${WEB_BASE_URL}/map?lang=vi`);
      await page.waitForSelector(".map-floor-tab");
      await page.locator(".map-floor-tab").nth(floorIndex).click();
      await page.waitForTimeout(150);
      const link = page.locator(`.map-pin[href*="${slug}"]`);
      assert((await link.count()) === 1, `Không thấy ghim ${slug} trên tầng ${floorIndex}`);
      const style = await link.getAttribute("style");
      const left = Number(style?.match(/left:\s*([\d.]+)%/)?.[1]);
      const top = Number(style?.match(/top:\s*([\d.]+)%/)?.[1]);
      const expectedLeft = (Number(pin.x) / 1000) * 100;
      const expectedTop = (Number(pin.y) / 600) * 100;
      assert(Math.abs(left - expectedLeft) < 0.2, `${slug}: left ${left} ≠ ${expectedLeft}`);
      assert(Math.abs(top - expectedTop) < 0.2, `${slug}: top ${top} ≠ ${expectedTop}`);
      await link.click();
      await page.waitForSelector(".detail-content");
      const pathname = new URL(page.url()).pathname;
      assert(pathname === `/artifacts/${slug}`, `Điều hướng sai: ${pathname}`);
      checked.push({ slug, floorIndex, x: pin.x, y: pin.y, left, top });
    }
    return { checked };
  });

  await check("WEB-25-07", "TTS giọng thiết bị (mô phỏng SpeechSynthesis)", async (page) => {
    await page.addInitScript(() => {
      window.__speechCancelCount = 0;
      class FakeUtterance {
        constructor(text) {
          this.text = text;
          this.lang = "";
          this.onstart = null;
          this.onend = null;
          this.onerror = null;
        }
      }
      class FakeSynthesis extends EventTarget {
        getVoices() {
          return [{ lang: "vi-VN", name: "Fake VI", default: true, localService: true }];
        }
        speak(utterance) {
          window.__currentUtterance = utterance;
          window.setTimeout(() => utterance.onstart?.(), 30);
        }
        cancel() {
          window.__speechCancelCount += 1;
          window.__currentUtterance = null;
        }
        pause() {}
        resume() {}
      }
      Object.defineProperty(window, "speechSynthesis", {
        value: new FakeSynthesis(),
        configurable: true,
      });
      Object.defineProperty(window, "SpeechSynthesisUtterance", {
        value: FakeUtterance,
        configurable: true,
      });
    });
    await page.goto(`${WEB_BASE_URL}/artifacts/a-1-skyraider?lang=vi`);
    await page.waitForSelector(".button-listen");
    await page.click(".button-listen");
    await page.waitForFunction(
      () => document.querySelector(".button-listen")?.textContent?.includes("Tạm dừng"),
      undefined,
      { timeout: 10_000 },
    );
    const states = ["playing"];
    await page.click(".button-listen");
    await page.waitForFunction(
      () => document.querySelector(".button-listen")?.textContent?.includes("Tiếp tục"),
      undefined,
      { timeout: 5_000 },
    );
    states.push("paused");
    await page.click(".button-listen");
    await page.waitForFunction(
      () => document.querySelector(".button-listen")?.textContent?.includes("Tạm dừng"),
      undefined,
      { timeout: 5_000 },
    );
    states.push("playing");
    const before = await page.evaluate(() => window.__speechCancelCount);
    await page.selectOption("#language-select", "en");
    await page.waitForURL((url) => url.searchParams.get("lang") === "en");
    await page.waitForFunction(
      (previous) => window.__speechCancelCount > previous,
      before,
      { timeout: 5_000 },
    );
    const after = await page.evaluate(() => window.__speechCancelCount);
    return {
      states,
      cancelBefore: before,
      cancelAfter: after,
      note: "SpeechSynthesis được mô phỏng trong Chromium; không phải bằng chứng TTS thiết bị thật.",
    };
  });

  await check("WEB-25-08", "TTS cloud fallback khi xóa SpeechSynthesis", async (page) => {
    const responses = [];
    page.on("response", (response) => {
      if (response.url().includes("/api/tts/")) {
        responses.push({
          status: response.status(),
          contentType: response.headers()["content-type"] ?? "",
          url: new URL(response.url()).pathname + new URL(response.url()).search,
        });
      }
    });
    await page.addInitScript(() => {
      delete window.speechSynthesis;
      delete window.SpeechSynthesisUtterance;
    });
    await page.goto(`${WEB_BASE_URL}/artifacts/a-1-skyraider?lang=vi`);
    await page.waitForSelector(".button-listen");
    await page.click(".button-listen");
    await page.waitForFunction(
      () => document.querySelector(".button-listen")?.textContent?.includes("Tạm dừng"),
      undefined,
      { timeout: 30_000 },
    );
    assert(responses.length > 0, "Không thấy request /api/tts");
    assert(
      responses.some((item) => item.status === 200 && item.contentType.includes("audio/mpeg")),
      `TTS response sai: ${JSON.stringify(responses)}`,
    );
    return { responses, note: "Fallback chạy trong Chromium có audio thật từ backend local." };
  });

  await check("WEB-25-09", "Lỗi chi tiết có Thử lại", async (page) => {
    let first = true;
    const match = (url) => url.href.startsWith(`${API_BASE_URL}/api/artifacts/a-1-skyraider`);
    const handler = (route) => {
      if (first) {
        first = false;
        return route.abort("failed");
      }
      return route.continue();
    };
    await page.route(match, handler);
    await page.goto(`${WEB_BASE_URL}/artifacts/a-1-skyraider?lang=vi`);
    await page.waitForSelector('[role="alert"] button');
    const errorHeading = await page.locator('[role="alert"] h1').innerText();
    assert(errorHeading.includes("Không thể tải"), `Tiêu đề lỗi sai: ${errorHeading}`);
    await page.unroute(match, handler);
    await page.click('[role="alert"] button');
    await page.waitForSelector(".detail-content", { timeout: 15_000 });
    return { errorHeading, retrySucceeded: true };
  });

  await check("WEB-25-10", "Admin tạo, xuất bản, xóa hiện vật tạm", async (page) => {
    const suffix = Date.now();
    const slug = `e2e-tam-${suffix}`;
    const name = `E2E tạm ${suffix}`;
    let createdId = "";
    let cleanup = { deleted: false, error: null };
    try {
      await login(page);
      await page.goto(`${WEB_BASE_URL}/admin/artifacts/new`);
      await page.fill("#artifact-name", name);
      await page.fill("#artifact-slug", slug);
      await page.fill("#artifact-category", "Kiểm thử E2E");
      await page.fill(
        "#artifact-image-url",
        `${WEB_BASE_URL}/images/artifacts/a-1-skyraider.jpg`,
      );
      await page.selectOption("#artifact-zone", { index: 1 });
      await page.click(".admin-map-center-button");
      await page.fill("#translation-title-vi", `Tiêu đề ${slug}`);
      await page.fill("#translation-summary-vi", `Tóm tắt ${slug}`);
      await page.fill("#translation-content-vi", `Nội dung thuyết minh ${slug}.`);
      await page.click("#translation-tab-en");
      await page.fill("#translation-title-en", `Test ${slug}`);
      await page.fill("#translation-summary-en", `Summary ${slug}`);
      await page.fill("#translation-content-en", `Narration for ${slug}.`);
      await page.click(".admin-save-button");
      await page.waitForURL(/\/admin\/artifacts\/[^/]+\/edit$/, { timeout: 20_000 });
      createdId = new URL(page.url()).pathname.split("/")[3];
      assert(createdId, "Không lấy được id hiện vật vừa tạo");

      await page.goto(`${WEB_BASE_URL}/admin`);
      await page.waitForSelector(".admin-artifact-table tbody tr");
      const row = () => page.locator(".admin-artifact-table tbody tr", { hasText: slug });
      assert((await row().count()) === 1, `Không thấy hàng ${slug} trong admin`);
      const waitStatus = (status) =>
        page.waitForFunction(
          ([needle, expected]) => {
            const current = [...document.querySelectorAll(".admin-artifact-table tbody tr")].find(
              (item) => item.textContent?.includes(needle),
            );
            return current?.textContent?.includes(expected);
          },
          [slug, status],
          { timeout: 15_000 },
        );

      // artifacts.is_published mặc định TRUE. Tập both chiều để chắc nút publish
      // hoạt động, rồi để hiện vật ở trạng thái hiện trước khi kiểm tra API.
      if ((await row().innerText()).includes("Đang hiện")) {
        page.once("dialog", (dialog) => dialog.accept());
        await row().locator(".admin-visibility-button").click();
        await waitStatus("Đang ẩn");
      }
      page.once("dialog", (dialog) => dialog.accept());
      await row().locator(".admin-visibility-button").click();
      await waitStatus("Đang hiện");

      const list = await getJson("/api/artifacts?lang=vi");
      const map = await getJson("/api/museum/map?lang=vi");
      const inList = list.some((item) => item.slug === slug);
      const inMap = map.artifacts.some((item) => item.slug === slug);
      assert(inList, "Hiện vật tạm không xuất hiện trong /api/artifacts");
      assert(inMap, "Hiện vật tạm không có ghim trên /api/museum/map");
      return { slug, createdId, published: true, inList, inMap };
    } finally {
      if (createdId) {
        try {
          await page.goto(`${WEB_BASE_URL}/admin/artifacts/${createdId}/edit`);
          await page.waitForSelector(".admin-delete-button");
          page.once("dialog", (dialog) => dialog.accept());
          await page.click(".admin-delete-button");
          await page.waitForURL(/\/admin$/, { timeout: 15_000 });
          const after = await getJson("/api/artifacts?lang=vi");
          assert(!after.some((item) => item.slug === slug), "Hiện vật tạm vẫn còn sau khi xóa");
          cleanup = { deleted: true, error: null };
        } catch (error) {
          cleanup = {
            deleted: false,
            error: error instanceof Error ? error.message : String(error),
          };
        }
      }
      if (!cleanup.deleted) {
        throw new Error(`Cleanup hiện vật tạm thất bại: ${cleanup.error}`);
      }
    }
  });

  await check("WEB-25-11", "Analytics đổi 30/7 ngày", async (page) => {
    await login(page);
    await page.goto(`${WEB_BASE_URL}/admin/analytics`);
    await page.waitForSelector(".visitor-chart-bar");
    const count30 = await page.locator(".visitor-chart-bar").count();
    assert(count30 === 30, `30 ngày: ${count30} cột`);
    await page.check('input[name="analytics-days"][value="7"]');
    await page.waitForFunction(
      () => document.querySelectorAll(".visitor-chart-bar").length === 7,
      undefined,
      { timeout: 15_000 },
    );
    const count7 = await page.locator(".visitor-chart-bar").count();
    const note = await page.locator(".analytics-seed-note").innerText();
    assert(note.includes("dữ liệu demo"), `Thiếu ghi chú seed: ${note}`);
    return { count30, count7, note };
  });

  await check("WEB-25-12", "Responsive 5 viewport × 3 trang", async (page) => {
    const routes = [
      "/",
      "/artifacts/a-1-skyraider?lang=vi",
      "/map?lang=vi",
    ];
    const results = [];
    for (const width of VIEWPORTS) {
      await page.setViewportSize({ width, height: 900 });
      for (const route of routes) {
        await page.goto(`${WEB_BASE_URL}${route}`);
        await page.waitForSelector("#main-content");
        await page.waitForTimeout(100);
        const metrics = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        }));
        results.push({ width, route, ...metrics });
        assert(
          metrics.scrollWidth <= metrics.innerWidth + 1,
          `${width}px ${route}: scrollWidth=${metrics.scrollWidth} > ${metrics.innerWidth}`,
        );
      }
    }
    return { checked: results.length, results };
  });

  await check("WEB-25-13", "Bàn phím tới list/ghim/nút nghe", async (page) => {
    const focused = [];
    const casesToCheck = [
      {
        url: "/artifacts?lang=vi",
        selector: ".artifact-card-link",
        label: "Xem hiện vật",
      },
      { url: "/map?lang=vi", selector: ".map-pin", label: "Ghim " },
      {
        url: "/artifacts/a-1-skyraider?lang=vi",
        selector: ".button-listen",
        label: "Nghe thuyết minh",
      },
    ];
    for (const item of casesToCheck) {
      await page.goto(`${WEB_BASE_URL}${item.url}`);
      await page.waitForSelector(item.selector);
      await page.locator("body").click({ position: { x: 5, y: 5 } });
      const steps = await tabUntil(page, item.selector);
      const state = await page.evaluate(() => {
        const element = document.activeElement;
        const style = getComputedStyle(element);
        return {
          ariaLabel: element.getAttribute("aria-label") ?? "",
          focusVisible: element.matches(":focus-visible"),
          outlineStyle: style.outlineStyle,
          outlineWidth: style.outlineWidth,
          boxShadow: style.boxShadow,
        };
      });
      const hasIndicator =
        (state.outlineStyle !== "none" && parseFloat(state.outlineWidth) > 0) ||
        (state.boxShadow !== "none" && state.boxShadow.length > 0);
      assert(state.ariaLabel.includes(item.label), `${item.url}: nhãn sai ${state.ariaLabel}`);
      assert(state.focusVisible, `${item.url}: không có focus-visible`);
      assert(hasIndicator, `${item.url}: không có viền focus (outline/box-shadow)`);
      focused.push({ url: item.url, tabSteps: steps, ...state });
    }
    return {
      focused,
      note: "Chỉ kiểm tra bàn phím/focus trong Chromium; chưa phải screen reader thật.",
    };
  });

  const passed = cases.filter((item) => item.pass).length;
  const failed = cases.length - passed;
  const evidence = {
    generatedAt: new Date().toISOString(),
    scope: "P8-06 browser E2E trên web production build, demo mode TẮT",
    environment: {
      browser: `Chromium ${browser.version()} (headless)`,
      webUrl: WEB_BASE_URL,
      apiBaseUrl: API_BASE_URL,
      demoMode: false,
      dataset: "25 mục / 125 bản dịch / 3 tầng / 13 khu (PostgreSQL local)",
      playwrightModule,
    },
    summary: { total: cases.length, passed, failed, pageErrors: pageErrors.length },
    pageErrors,
    cases,
    limits: [
      "Không phải Supabase live/production.",
      "WEB-25-07 mô phỏng SpeechSynthesis; TTS cloud WEB-25-08 dùng backend local.",
      "Không có thiết bị thật/camera QR/VoiceOver/TalkBack/NVDA/Orca.",
      "WEB-25-13 là bàn phím trong Chromium, không thay screen reader thật.",
    ],
  };
  await writeFile(outPath, `${JSON.stringify(evidence, null, 2)}\n`, "utf8");
  await browser.close();
  console.log(`P8-06 browser: ${passed}/${cases.length} case đạt. Evidence: ${outPath}`);
  process.exitCode = failed === 0 ? 0 : 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
