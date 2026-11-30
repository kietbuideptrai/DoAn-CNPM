#!/usr/bin/env node
// Tổng hợp kích thước bundle web/dist để so sánh trước/sau refactor.
//   node docs/qa/scripts/bundle-size.mjs [--out=<file>]

import { readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SCRIPT_DIR, "../../..");
const assetsDir = process.env.ASSETS_DIR
  ? path.resolve(process.env.ASSETS_DIR)
  : path.join(REPO_ROOT, "web/dist/assets");
const entries = await readdir(assetsDir);
const files = [];
for (const name of entries) {
  const info = await stat(path.join(assetsDir, name));
  if (info.isFile()) files.push({ name, bytes: info.size });
}
const report = {
  generatedAt: new Date().toISOString(),
  assetsDir: path.relative(REPO_ROOT, assetsDir),
  totalBytes: files.reduce((sum, file) => sum + file.bytes, 0),
  files: files.sort((a, b) => b.bytes - a.bytes),
};
const outArg = process.argv.find((arg) => arg.startsWith("--out="));
if (outArg) {
  await writeFile(path.resolve(REPO_ROOT, outArg.slice("--out=".length)), `${JSON.stringify(report, null, 2)}\n`);
}
console.log(`web/dist/assets: ${report.totalBytes} bytes / ${files.length} file`);
