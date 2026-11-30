#!/usr/bin/env node
// Đo API thực: lần đầu (cold, query DB) và các lần sau (warm, cache hit).
//   BASE_URL=http://127.0.0.1:3100 OUT=... node docs/qa/scripts/benchmark-api.mjs
// GET-only; không throttle/mock; không ghi DB.

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const BASE_URL = (process.env.BASE_URL ?? "http://127.0.0.1:3100").replace(/\/$/, "");
const OUT = process.env.OUT ?? "docs/qa/evidence/P9-api-cache-benchmark.json";
const RUNS = Number(process.env.RUNS ?? 20);
const LABEL = process.env.LABEL ?? BASE_URL;

const ENDPOINTS = [
  { id: "artifact-list", path: "/api/artifacts?lang=vi" },
  { id: "artifact-detail", path: "/api/artifacts/a-1-skyraider?lang=vi" },
  { id: "museum-map", path: "/api/museum/map?lang=vi" },
  { id: "zones", path: "/api/museum/zones" },
];

function percentile(values, ratio) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * ratio) - 1)];
}

async function once(endpoint) {
  const started = performance.now();
  const response = await fetch(`${BASE_URL}${endpoint.path}`, {
    signal: AbortSignal.timeout(30_000),
    headers: { Accept: "application/json" },
  });
  await response.arrayBuffer();
  if (!response.ok) throw new Error(`${endpoint.path} HTTP ${response.status}`);
  return Math.round((performance.now() - started) * 100) / 100;
}

const results = [];
for (const endpoint of ENDPOINTS) {
  const coldMs = await once(endpoint); // cache rỗng cho key này
  const warm = [];
  for (let index = 0; index < RUNS; index += 1) warm.push(await once(endpoint));
  results.push({
    endpoint: endpoint.id,
    path: endpoint.path,
    coldMs,
    warmRuns: warm.length,
    warmP50Ms: percentile(warm, 0.5),
    warmP95Ms: percentile(warm, 0.95),
    speedupP50: Math.round((coldMs / percentile(warm, 0.5)) * 100) / 100,
  });
}

const report = {
  generatedAt: new Date().toISOString(),
  label: LABEL,
  baseUrl: BASE_URL,
  note: "cold = lần đầu cho key (truy vấn DB); warm = cache hit trong TTL 2s. Không đo production/thiết bị thật.",
  results,
};
const outPath = path.isAbsolute(OUT) ? OUT : path.resolve(OUT);
await mkdir(path.dirname(outPath), { recursive: true });
await writeFile(outPath, `${JSON.stringify(report, null, 2)}\n`);
console.log(`Đã ghi ${outPath} (${LABEL})`);
for (const item of results) {
  console.log(`${item.endpoint}: cold=${item.coldMs}ms warm p50=${item.warmP50Ms}ms p95=${item.warmP95Ms}ms x${item.speedupP50}`);
}
