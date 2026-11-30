#!/usr/bin/env node
// Đo độ trễ endpoint API thật (không throttle, không mock) cho P8-06.
//   node docs/qa/scripts/measure-api-latency.mjs
//
// Mặc định so sánh backend local nối PostgreSQL local với backend local nối
// project Supabase NON-PRODUCTION qua backend/.env. Script chỉ đọc GET, không
// ghi DB, không ghi connection string/token vào evidence.

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SCRIPT_DIR, "../../..");
const OUT = process.env.EVIDENCE_OUT ?? "docs/qa/evidence/P8-06-network-performance.json";
const RUNS = Number(process.env.RUNS ?? 7);
const WARMUP = 1;

const TARGETS = [
  {
    id: "local-postgres",
    label: "Backend local → PostgreSQL 16 local (loopback)",
    baseUrl: (process.env.LOCAL_API_BASE_URL ?? "http://127.0.0.1:3100").replace(/\/$/, ""),
    production: false,
  },
  {
    id: "supabase-nonprod",
    label: "Backend local → Supabase project non-production qua internet",
    baseUrl: (process.env.SUPABASE_API_BASE_URL ?? "http://127.0.0.1:3101").replace(/\/$/, ""),
    production: false,
  },
];

const ENDPOINTS = [
  { id: "health", path: "/api/health" },
  { id: "artifact-list", path: "/api/artifacts?lang=vi" },
  { id: "artifact-detail", path: "/api/artifacts/a-1-skyraider?lang=vi" },
  { id: "museum-map", path: "/api/museum/map?lang=vi" },
  { id: "zones", path: "/api/museum/zones" },
];

function percentile(sorted, ratio) {
  const index = Math.min(sorted.length - 1, Math.ceil(sorted.length * ratio) - 1);
  return sorted[Math.max(0, index)];
}

function stats(samples) {
  const values = samples.map((sample) => sample.ms).sort((a, b) => a - b);
  return {
    samples: values.length,
    minMs: Math.round(values[0] * 100) / 100,
    p50Ms: Math.round(percentile(values, 0.5) * 100) / 100,
    p95Ms: Math.round(percentile(values, 0.95) * 100) / 100,
    maxMs: Math.round(values[values.length - 1] * 100) / 100,
    avgMs:
      Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 100) / 100,
  };
}

async function measure(baseUrl, endpoint) {
  const samples = [];
  for (let index = 0; index < RUNS + WARMUP; index += 1) {
    const started = performance.now();
    const response = await fetch(`${baseUrl}${endpoint.path}`, {
      signal: AbortSignal.timeout(30_000),
      headers: { Accept: "application/json" },
    });
    const body = await response.arrayBuffer();
    const ms = performance.now() - started;
    samples.push({
      run: index + 1,
      warmup: index < WARMUP,
      status: response.status,
      bytes: body.byteLength,
      ms: Math.round(ms * 100) / 100,
    });
    if (!response.ok) throw new Error(`${endpoint.path} HTTP ${response.status}`);
  }
  const recorded = samples.slice(WARMUP);
  return {
    endpoint: endpoint.id,
    path: endpoint.path,
    stats: stats(recorded),
    statuses: [...new Set(recorded.map((sample) => sample.status))],
    bytes: [...new Set(recorded.map((sample) => sample.bytes))],
  };
}

async function main() {
  const results = [];
  for (const target of TARGETS) {
    const endpoints = [];
    for (const endpoint of ENDPOINTS) {
      try {
        endpoints.push(await measure(target.baseUrl, endpoint));
      } catch (error) {
        endpoints.push({
          endpoint: endpoint.id,
          path: endpoint.path,
          error: error instanceof Error ? error.message : String(error),
        });
      }
    }
    results.push({
      id: target.id,
      label: target.label,
      baseUrl: target.baseUrl,
      production: target.production,
      endpoints,
    });
  }

  const evidence = {
    generatedAt: new Date().toISOString(),
    scope: "P8-06 đo độ trễ API không throttle/mock; GET-only",
    environment: {
      node: process.version,
      runsPerEndpoint: RUNS,
      warmupPerEndpoint: WARMUP,
      note: "Loopback tới backend; phần Supabase đi tiếp qua internet tới project non-production. Không phải production.",
    },
    targets: results,
    limits: [
      "Không đo production, không đo thiết bị/mạng di động thật.",
      "Backend chạy cùng máy nên số liệu local chỉ là baseline, không đại diện người dùng thật.",
      "Không gồm thời gian render trình duyệt; chỉ đo HTTP response đầy đủ.",
    ],
  };

  const outPath = path.isAbsolute(OUT) ? OUT : path.resolve(REPO_ROOT, OUT);
  await mkdir(path.dirname(outPath), { recursive: true });
  await writeFile(outPath, `${JSON.stringify(evidence, null, 2)}\n`, "utf8");
  console.log(`Đã ghi ${outPath}`);
  for (const target of results) {
    for (const endpoint of target.endpoints) {
      if (endpoint.stats) {
        console.log(
          `${target.id} ${endpoint.endpoint}: p50=${endpoint.stats.p50Ms}ms p95=${endpoint.stats.p95Ms}ms`,
        );
      }
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
