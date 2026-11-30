#!/usr/bin/env node
// Kiểm tra khung bản đồ tổng thể ở nhiều viewport: không tràn ngang, đủ 3 mặt
// bằng, 13 khu và 13 nhãn chú thích; tiêu đề song ngữ hiển thị đúng.
//   PLAYWRIGHT_CORE_PATH=... CHROMIUM_PATH=... node docs/qa/scripts/check-map-overview.mjs

import { createRequire } from "node:module";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require(
  process.env.PLAYWRIGHT_CORE_PATH ?? "playwright-core",
);
const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SCRIPT_DIR, "../../..");
const WEB_BASE_URL = (process.env.WEB_BASE_URL ?? "http://127.0.0.1:4173").replace(/\/$/, "");
const OUT = process.env.OUT ?? "docs/qa/evidence/P10-map-overview-layout.json";
const VIEWPORTS = [
  { width: 320, height: 800 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
];

const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ["--no-sandbox"],
});

const results = [];
for (const viewport of VIEWPORTS) {
  const page = await browser.newPage({ viewport });
  try {
    await page.goto(`${WEB_BASE_URL}/map?lang=vi`, { waitUntil: "networkidle" });
    await page.waitForSelector(".museum-map-overview-svg");
    const detail = await page.evaluate(() => {
      const svg = document.querySelector(".museum-map-overview-svg");
      if (!svg) return { error: "Thiếu SVG tổng thể" };
      const text = svg.textContent ?? "";
      const box = svg.getBoundingClientRect();
      const legendLabels = [...svg.querySelectorAll(".overview-legend-label")];
      const outside = legendLabels.filter((node) => {
        const label = node.getBoundingClientRect();
        return label.left < box.left - 1 || label.right > box.right + 1;
      });
      return {
        titleVi: text.includes(
          "LỘ TRÌNH THAM QUAN BẢO TÀNG CHỨNG TÍCH CHIẾN TRANH",
        ),
        titleEn: text.includes("PATH THROUGH THE WAR REMNANTS MUSEUM"),
        panels: svg.querySelectorAll(".overview-panel").length,
        zones: svg.querySelectorAll(".overview-zone-group").length,
        legendLabels: legendLabels.length,
        legendOutside: outside.length,
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      };
    });
    const pass =
      detail.titleVi &&
      detail.titleEn &&
      detail.panels === 3 &&
      detail.zones === 13 &&
      detail.legendLabels === 13 &&
      detail.legendOutside === 0 &&
      detail.scrollWidth <= detail.innerWidth + 1;
    results.push({ viewport, pass, detail });
  } finally {
    await page.close();
  }
}

await browser.close();

const outPath = path.resolve(REPO_ROOT, OUT);
await mkdir(path.dirname(outPath), { recursive: true });
await writeFile(outPath, `${JSON.stringify({ generatedAt: new Date().toISOString(), results }, null, 2)}\n`);
console.log(`Đã ghi ${outPath}`);
for (const item of results) {
  console.log(`${item.pass ? "PASS" : "FAIL"} ${item.viewport.width}px`);
}
process.exitCode = results.every((item) => item.pass) ? 0 : 1;
