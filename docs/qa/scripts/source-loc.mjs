#!/usr/bin/env node
// Đếm dòng nguồn TS/TSX, loại test, để đo hiệu quả refactor P9.
// Chạy: node docs/qa/scripts/source-loc.mjs
// Có thể truyền --out=<file> để lưu JSON.

import { readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SCRIPT_DIR, "../../..");
const DIRS = ["web/src", "backend/src", "mobile/src", "shared"];

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else if (/\.tsx?$/.test(entry.name) && !/\.(test|d)\.tsx?$/.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

const groups = [];
const { readFile } = await import("node:fs/promises");
for (const dir of DIRS) {
  const files = await walk(path.join(REPO_ROOT, dir));
  let lines = 0;
  for (const file of files) {
    lines += (await readFile(file, "utf8")).split("\n").length - 1;
  }
  groups.push({ dir, files: files.length, lines });
}

const total = groups.reduce((sum, group) => sum + group.lines, 0);
const report = { generatedAt: new Date().toISOString(), total, groups };
const outArg = process.argv.find((arg) => arg.startsWith("--out="));
if (outArg) {
  const out = path.resolve(REPO_ROOT, outArg.slice("--out=".length));
  await writeFile(out, `${JSON.stringify(report, null, 2)}\n`, "utf8");
  console.log(`Đã ghi ${out}`);
}
console.log(`Tổng nguồn TS/TSX (trừ test): ${total} dòng`);
for (const group of groups) {
  console.log(`  ${group.dir.padEnd(12)} ${String(group.lines).padStart(6)} dòng / ${group.files} file`);
}
