#!/usr/bin/env node
// Kiểm tra mức API cho bộ dữ liệu 25 mục (P8-06). Không cần dependency ngoài:
// chạy bằng Node 18+ với global fetch. Không ghi credential hay token vào evidence.
// Khi đổi bộ dữ liệu chuẩn, cập nhật EXPECTED_SLUGS ở đầu file này.
//
//   API_BASE_URL=http://127.0.0.1:3000 node docs/qa/scripts/verify-25-items.mjs
//   node docs/qa/scripts/verify-25-items.mjs --base-url=https://api.example.test \
//     --out=/tmp/evidence.json --check-tts --strict-count
//
// --check-tts: gọi thử GET /api/tts/:slug (cần internet nếu dùng provider Google).
// --strict-count: coi slug published ngoài danh sách 25 là lỗi thay vì cảnh báo.

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const LANGUAGES = ["vi", "en", "zh", "ja", "ko"];
const EXPECTED_SLUGS = [
  "a-1-skyraider",
  "blu-82",
  "bom-cbu-55",
  "chu-de-che-do-lao-tu",
  "chu-de-dien-bien-phu-cauchetier",
  "chu-de-goro-nakamura",
  "chu-de-hau-qua-da-cam",
  "chu-de-hoi-niem",
  "chu-de-ishikawa-bunyo",
  "chu-de-khat-vong-hoa-binh",
  "chu-de-mien-bac-1965-felix-greene",
  "chu-de-nhung-su-that-lich-su",
  "chu-de-the-gioi-ung-ho",
  "chu-de-toi-ac-chien-tranh",
  "chuong-cop-con-dao",
  "f-5a",
  "huy-hieu-beiheren",
  "huy-hieu-sos",
  "m48-patton",
  "may-bay-a-37b",
  "may-chem",
  "phao-155mm",
  "thu-phan-khac-hy",
  "thu-xuan-thanh",
  "uh-1-huey",
];

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SCRIPT_DIR, "../../..");

function parseArgs(argv) {
  const options = {
    baseUrl: process.env.API_BASE_URL ?? "http://127.0.0.1:3000",
    out: process.env.EVIDENCE_OUT ?? "docs/qa/evidence/P8-06-25-items-api.json",
    checkTts: false,
    strictCount: false,
  };

  for (const arg of argv) {
    if (arg === "--check-tts") options.checkTts = true;
    else if (arg === "--strict-count") options.strictCount = true;
    else if (arg === "--help") {
      console.log("Xem hướng dẫn trong docs/qa/P8-06-e2e-25-items.md");
      process.exit(0);
    } else if (arg.startsWith("--base-url=")) {
      options.baseUrl = arg.slice("--base-url=".length);
    } else if (arg.startsWith("--out=")) {
      options.out = arg.slice("--out=".length);
    } else {
      throw new Error(`Tham số không hỗ trợ: ${arg}`);
    }
  }

  options.baseUrl = options.baseUrl.replace(/\/+$/, "");
  return options;
}

const options = parseArgs(process.argv.slice(2));
const cases = [];
const warnings = [];

function record(name, pass, detail) {
  cases.push({ name, pass, detail });
  return pass;
}

async function getJson(urlPath) {
  const response = await fetch(`${options.baseUrl}${urlPath}`, {
    signal: AbortSignal.timeout(15_000),
    headers: { Accept: "application/json" },
  });
  const body = await response.json();
  return { status: response.status, body };
}

function isNonEmpty(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function setEquals(actual, expected) {
  const a = new Set(actual);
  return a.size === expected.length && expected.every((slug) => a.has(slug));
}

async function main() {
  // 1. Health: xác nhận backend đang nói chuyện được với database.
  try {
    const { status, body } = await getJson("/api/health");
    record(
      "health: backend và database đều sẵn sàng",
      status === 200 &&
        body?.status === "ok" &&
        body?.checks?.backend === "ok" &&
        body?.checks?.database === "ok",
      { status, body },
    );
  } catch (error) {
    record("health: backend và database đều sẵn sàng", false, {
      error: String(error),
    });
  }

  // 2. Danh sách: đủ 25 slug ở mọi ngôn ngữ, không trùng, có tiêu đề/tóm tắt/ảnh.
  for (const language of LANGUAGES) {
    try {
      const { status, body } = await getJson(`/api/artifacts?lang=${language}`);
      const items = Array.isArray(body) ? body : [];
      const slugs = items.map((item) => item.slug);
      const missing = EXPECTED_SLUGS.filter((slug) => !slugs.includes(slug));
      const extra = slugs.filter((slug) => !EXPECTED_SLUGS.includes(slug));
      const duplicates = slugs.filter((slug, index) => slugs.indexOf(slug) !== index);
      const malformed = items.filter(
        (item) =>
          !isNonEmpty(item.slug) ||
          !isNonEmpty(item.title) ||
          !isNonEmpty(item.summary) ||
          !isNonEmpty(item.image_url),
      ).length;
      const pass =
        status === 200 &&
        missing.length === 0 &&
        duplicates.length === 0 &&
        malformed === 0 &&
        (!options.strictCount || extra.length === 0);
      record(`danh sách lang=${language}`, pass, {
        status,
        count: items.length,
        missing,
        extra,
        duplicates,
        malformed,
      });
      if (extra.length > 0 && !options.strictCount) {
        warnings.push(
          `lang=${language}: ${extra.length} slug published ngoài bộ 25 (${extra.join(", ")}). ` +
            "Có thể là dữ liệu cũ của database local; dùng --strict-count để coi là lỗi.",
        );
      }
    } catch (error) {
      record(`danh sách lang=${language}`, false, { error: String(error) });
    }
  }

  // 3. Ma trận chi tiết: 25 slug × 5 ngôn ngữ = 125 request.
  for (const slug of EXPECTED_SLUGS) {
    const languages = {};
    let ok = true;
    for (const language of LANGUAGES) {
      try {
        const { status, body } = await getJson(
          `/api/artifacts/${encodeURIComponent(slug)}?lang=${language}`,
        );
        const translation = body?.translation;
        const available = Array.isArray(body?.available_languages)
          ? body.available_languages
          : [];
        const problems = [];
        if (status !== 200) problems.push(`HTTP ${status}`);
        if (body?.slug !== slug) problems.push("slug không khớp");
        if (!translation) problems.push("thiếu bản dịch");
        else {
          if (translation.language_code !== language)
            problems.push("language_code sai");
          for (const field of ["title", "summary", "content"]) {
            if (!isNonEmpty(translation[field])) problems.push(`${field} rỗng`);
          }
        }
        if (!LANGUAGES.every((lang) => available.includes(lang)))
          problems.push(" available_languages thiếu");
        if (String(body?.image_url ?? "").includes("placehold.co"))
          problems.push("ảnh vẫn là placeholder");
        languages[language] = problems.length === 0 ? "ok" : problems.join("; ");
        if (problems.length > 0) ok = false;
      } catch (error) {
        languages[language] = String(error);
        ok = false;
      }
    }
    record(`chi tiết ${slug} (5 ngôn ngữ)`, ok, languages);
  }

  // 4. Bản đồ public: cấu trúc 3 tầng, 13 khu, 25 ghim, không mục chưa có vị trí.
  try {
    const { status, body } = await getJson("/api/museum/map?lang=vi");
    const map = body ?? {};
    const floors = Array.isArray(map.floors) ? map.floors : [];
    const entrances = Array.isArray(map.entrances) ? map.entrances : [];
    const facilities = Array.isArray(map.facilities) ? map.facilities : [];
    const zones = Array.isArray(map.zones) ? map.zones : [];
    const artifacts = Array.isArray(map.artifacts) ? map.artifacts : [];
    const unplaced = Array.isArray(map.unplaced_artifacts)
      ? map.unplaced_artifacts
      : [];
    const floorIds = floors.map((floor) => floor.id);
    const zoneIds = zones.map((zone) => zone.id);
    const zoneNumbers = zones.map((zone) => Number(zone.zone_number)).sort((a, b) => a - b);
    const badCoordinates = artifacts.filter(
      (item) =>
        !zoneIds.includes(item.zone_id) ||
        !(Number(item.x) >= 0 && Number(item.x) <= 1000) ||
        !(Number(item.y) >= 0 && Number(item.y) <= 600),
    );
    const badFacilities = facilities.filter((item) => !floorIds.includes(item.floor_id));

    record(
      "map: 3 tầng, 2 cổng, 9 tiện ích, 13 khu",
      status === 200 &&
        floors.length === 3 &&
        entrances.length === 2 &&
        facilities.length === 9 &&
        zones.length === 13 &&
        badFacilities.length === 0 &&
        JSON.stringify(zoneNumbers) === JSON.stringify([1,2,3,4,5,6,7,8,9,10,11,12,13]),
      {
        status,
        floors: floors.map((floor) => floor.id),
        entrances: entrances.map((entrance) => entrance.id),
        facilities: facilities.length,
        zones: zoneIds,
        zoneNumbers,
        badFacilities: badFacilities.map((item) => item.id),
      },
    );
    record(
      "map: 25 ghim có tọa độ, slug khớp danh sách",
      status === 200 &&
        artifacts.length === EXPECTED_SLUGS.length &&
        setEquals(
          artifacts.map((item) => item.slug),
          EXPECTED_SLUGS,
        ) &&
        unplaced.length === 0 &&
        badCoordinates.length === 0,
      {
        status,
        placed: artifacts.length,
        unplaced: unplaced.map((item) => item.slug),
        unexpectedZoneOrCoordinates: badCoordinates.map((item) => item.slug),
      },
    );
  } catch (error) {
    record("map: 3 tầng, 2 cổng, 9 tiện ích, 13 khu", false, { error: String(error) });
    record("map: 25 ghim có tọa độ, slug khớp danh sách", false, {
      error: String(error),
    });
  }

  // 5. /zones phải cùng floor_id với /map.
  try {
    const { status, body } = await getJson("/api/museum/zones");
    const zones = Array.isArray(body?.zones) ? body.zones : [];
    record(
      "zones: 13 khu có floor_id",
      status === 200 &&
        zones.length === 13 &&
        zones.every(
          (zone) =>
            isNonEmpty(zone.floor_id) && Number.isInteger(Number(zone.zone_number)),
        ),
      { status, count: zones.length },
    );
  } catch (error) {
    record("zones: 13 khu có floor_id", false, { error: String(error) });
  }

  // 6. Tìm kiếm không phụ thuộc ngôn ngữ giao diện (regression từ P3-01 case 16).
  try {
    const vi = await getJson("/api/artifacts?lang=vi&q=A-1");
    const ja = await getJson("/api/artifacts?lang=ja&q=A-1");
    const found = (body) =>
      Array.isArray(body) && body.some((item) => item.slug === "a-1-skyraider");
    record(
      "tìm kiếm 'A-1' trả cùng slug khi đổi ngôn ngữ",
      vi.status === 200 && ja.status === 200 && found(vi.body) && found(ja.body),
      {
        vi: vi.status,
        ja: ja.status,
        viSlugs: Array.isArray(vi.body) ? vi.body.map((item) => item.slug) : [],
        jaSlugs: Array.isArray(ja.body) ? ja.body.map((item) => item.slug) : [],
      },
    );
  } catch (error) {
    record("tìm kiếm 'A-1' trả cùng slug khi đổi ngôn ngữ", false, {
      error: String(error),
    });
  }

  // 7. TTS: tùy chọn vì provider mặc định cần internet.
  if (options.checkTts) {
    try {
      const response = await fetch(
        `${options.baseUrl}/api/tts/a-1-skyraider?lang=vi`,
        { signal: AbortSignal.timeout(30_000) },
      );
      const audio = await response.arrayBuffer();
      record(
        "tts: /api/tts trả audio/mpeg",
        response.status === 200 &&
          (response.headers.get("content-type") ?? "").includes("audio/mpeg") &&
          audio.byteLength > 1000,
        {
          status: response.status,
          contentType: response.headers.get("content-type"),
          bytes: audio.byteLength,
        },
      );
    } catch (error) {
      record("tts: /api/tts trả audio/mpeg", false, { error: String(error) });
    }
  } else {
    cases.push({
      name: "tts: /api/tts trả audio/mpeg",
      pass: null,
      detail: { skipped: "chạy với --check-tts để gọi dịch vụ audio" },
    });
  }

  const failed = cases.filter((item) => item.pass === false);
  const passed = cases.filter((item) => item.pass === true).length;
  const evidence = {
    generatedAt: new Date().toISOString(),
    baseUrl: options.baseUrl,
    scope: "P8-06 API-level check cho bộ dữ liệu 25 mục",
    expected: { slugs: EXPECTED_SLUGS.length, languages: LANGUAGES.length, detailRequests: 125 },
    summary: {
      total: cases.length,
      passed,
      failed: failed.length,
      skipped: cases.length - passed - failed.length,
      warnings: warnings.length,
    },
    warnings,
    cases,
  };

  const outPath = path.isAbsolute(options.out)
    ? options.out
    : path.resolve(REPO_ROOT, options.out);
  await mkdir(path.dirname(outPath), { recursive: true });
  await writeFile(outPath, `${JSON.stringify(evidence, null, 2)}\n`, "utf8");

  console.log(
    `P8-06: ${passed}/${cases.length - evidence.summary.skipped} case đạt, ` +
      `${failed.length} lỗi, ${warnings.length} cảnh báo. Evidence: ${outPath}`,
  );
  for (const item of failed) console.error(`FAIL ${item.name}: ${JSON.stringify(item.detail)}`);
  process.exitCode = failed.length === 0 ? 0 : 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
