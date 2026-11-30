#!/usr/bin/env node
// Chạy toàn bộ kiểm tra dự án và ghi kết quả thành evidence JSON.
//   node docs/qa/scripts/full-check.mjs
// Không tự khởi động server; Browser E2E chạy riêng (xem P8-06).

import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SCRIPT_DIR, "../../..");

const CHECKS = [
  { id: "web-test", cwd: "web", command: ["npm", "test"] },
  { id: "web-build", cwd: "web", command: ["npm", "run", "build"] },
  { id: "backend-test", cwd: "backend", command: ["npm", "test"] },
  { id: "backend-build", cwd: "backend", command: ["npm", "run", "build"] },
  { id: "mobile-typecheck", cwd: "mobile", command: ["npm", "run", "typecheck"] },
  { id: "mobile-lint", cwd: "mobile", command: ["npm", "run", "lint"] },
  { id: "git-diff-check", cwd: ".", command: ["git", "diff", "--check"] },
];

const results = [];
for (const check of CHECKS) {
  const started = performance.now();
  const run = spawnSync(check.command[0], check.command.slice(1), {
    cwd: path.join(REPO_ROOT, check.cwd),
    encoding: "utf8",
    maxBuffer: 32 * 1024 * 1024,
  });
  const lines = `${run.stdout ?? ""}${run.stderr ?? ""}`.trim().split(/\r?\n/).filter(Boolean);
  results.push({
    id: check.id,
    pass: run.status === 0,
    exitCode: run.status,
    durationMs: Math.round(performance.now() - started),
    tail: lines.slice(-8),
  });
  console.log(`${run.status === 0 ? "PASS" : "FAIL"} ${check.id} (${results.at(-1).durationMs} ms)`);
}

const report = {
  generatedAt: new Date().toISOString(),
  summary: {
    total: results.length,
    passed: results.filter((item) => item.pass).length,
    failed: results.filter((item) => !item.pass).length,
  },
  results,
};
const out = process.env.OUT
  ? path.resolve(process.env.OUT)
  : path.join(REPO_ROOT, "docs/qa/evidence/P9-full-check.json");
writeFileSync(out, `${JSON.stringify(report, null, 2)}\n`);
console.log(`Đã ghi ${out}`);
process.exitCode = report.summary.failed ? 1 : 0;
