#!/usr/bin/env node
// So sánh tốc độ các hàm dùng chung trước (HEAD) và sau refactor (working tree).
// Chỉ đo logic thuần trong process, không throttle/mock mạng.
//   node docs/qa/scripts/benchmark-shared.mjs [--out=<file>]

import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SCRIPT_DIR, "../../..");
const ts = createRequire(path.join(REPO_ROOT, "web/package.json"))("typescript");
const ITERATIONS = Number(process.env.ITERATIONS ?? 2000);

function transpile(source) {
  return ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
}

function loadModule(source, dependencies = {}) {
  const moduleObject = { exports: {} };
  vm.runInNewContext(transpile(source), {
    module: moduleObject,
    exports: moduleObject.exports,
    require: (id) => dependencies[id] ?? {},
  });
  return moduleObject.exports;
}

function loadSet(fromHead) {
  const read = (file) =>
    fromHead
      ? execFileSync("git", ["show", `HEAD:${file}`], {
          cwd: REPO_ROOT,
          encoding: "utf8",
        })
      : readFileSync(path.join(REPO_ROOT, file), "utf8");
  const artifacts = loadModule(read("shared/demoArtifacts.ts"));
  const map = loadModule(read("shared/demoMuseumMap.ts"), {
    "./demoArtifacts": artifacts,
  });
  const groups = loadModule(read("shared/mapGroups.ts"));
  return { ...artifacts, ...map, ...groups };
}

function bench(fn) {
  fn(); // warmup
  const started = performance.now();
  for (let index = 0; index < ITERATIONS; index += 1) fn();
  return Math.round(((performance.now() - started) / ITERATIONS) * 1_000_000) / 1000;
}

const before = loadSet(true);
const after = loadSet(false);
const map = after.getDemoMuseumMap("vi");
const cases = [
  ["getDemoArtifacts(vi) + tìm kiếm", (set) => () => set.getDemoArtifacts("vi", "A-1")],
  ["getDemoArtifact(slug) 25 lần", (set) => () => {
    for (const artifact of set.demoArtifacts) set.getDemoArtifact(artifact.slug, "vi");
  }],
  ["getDemoMuseumMap(vi)", (set) => () => set.getDemoMuseumMap("vi")],
  ["groupMapArtifacts(map)", (set) => () => set.groupMapArtifacts(map)],
];

const results = cases.map(([name, make]) => {
  const oldUs = bench(make(before));
  const newUs = bench(make(after));
  return {
    name,
    iterations: ITERATIONS,
    beforeUsPerCall: oldUs,
    afterUsPerCall: newUs,
    ratio: Math.round((oldUs / newUs) * 100) / 100,
  };
});

const report = {
  generatedAt: new Date().toISOString(),
  note: "Micro-benchmark trong cùng process; không đại diện API/mạng/thiết bị thật.",
  results,
};
const outArg = process.argv.find((arg) => arg.startsWith("--out="));
if (outArg) {
  const out = path.resolve(REPO_ROOT, outArg.slice("--out=".length));
  writeFileSync(out, `${JSON.stringify(report, null, 2)}\n`);
  console.log(`Đã ghi ${out}`);
}
for (const result of results) {
  console.log(`${result.name}: ${result.beforeUsPerCall}µs → ${result.afterUsPerCall}µs (x${result.ratio})`);
}
