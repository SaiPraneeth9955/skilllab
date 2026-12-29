import { performance } from "node:perf_hooks";
import { freemem, cpus, platform, release } from "node:os";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { preview, check } from "../domain/exercises.js";

const css = ".toolbar { display: flex; gap: 16px; }";
const tasks = {
  validation: () => check("toolbar", css),
  preview: () => preview("toolbar", css),
};
const measure = (run: () => unknown) => {
  for (let i = 0; i < 10; i++) run();
  const samples = Array.from({ length: 25 }, () => {
    const start = performance.now();
    for (let i = 0; i < 10; i++) run();
    return (performance.now() - start) / 10;
  });
  const ordered = [...samples].sort((a, b) => a - b);
  return { samples, median: ordered[12], range: [ordered[0], ordered.at(-1)] };
};
const hash = (path: string) =>
  createHash("sha256").update(readFileSync(path)).digest("hex");
const result = {
  purpose: "Domain-only toolbar latency, milliseconds per operation",
  configuration: { warmup: 10, batches: 25, operations: 10, css },
  node: process.version,
  os: platform() + " " + release(),
  cpu: cpus()[0]?.model,
  availableMiB: Math.floor(freemem() / 1048576),
  commit: execFileSync("git", ["rev-parse", "HEAD"], {
    encoding: "utf8",
  }).trim(),
  lock: hash("package-lock.json"),
  migration: hash("db/001.sql"),
  validation: measure(tasks.validation),
  preview: measure(tasks.preview),
  limitation:
    "In-process parser and serializer only. Excludes React, browser paint, network and storage.",
};
mkdirSync("evidence", { recursive: true });
writeFileSync("evidence/domain-baseline.json", JSON.stringify(result, null, 2));
console.log(result.validation.median, result.preview.median);
