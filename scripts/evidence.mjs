import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { resolve, dirname } from "node:path";
const read = (path) => readFileSync(path, "utf8");
const json = (path) => JSON.parse(read(path));
const hash = (path) =>
  createHash("sha256").update(readFileSync(path)).digest("hex");
const inventory = json("evidence/inventory.json");
const baseline = json("evidence/domain-baseline.json");
const tests = json("evidence/units.json");
const ledger = json("docs/acceptance.json");
const jd = json("docs/jd.json");
const files = [
  "README.md",
  "package-lock.json",
  "db/001.sql",
  "design/A.png",
  "design/B.png",
  "design/C.png",
  "docs/acceptance.json",
  "docs/jd.json",
  "evidence/units.json",
  "evidence/coverage.json",
  "evidence/npm-audit.json",
  "evidence/domain-baseline.json",
  "evidence/inventory.json",
];
for (const name of readdirSync("evidence")) {
  const path = "evidence/" + name;
  if (!files.includes(path) && name !== "manifest.json") files.push(path);
}
const docs = [
  "docs/runtime-resume.md",
  "README.md",
  "docs/decisions.md",
  "docs/handover.md",
  "docs/status.md",
  "docs/interview.md",
  "docs/resume.md",
  "docs/operations.md",
  "docs/verification.md",
  "docs/parity.md",
  "docs/jd.md",
];
const missing = [];
for (const path of docs) {
  const content = read(path);
  for (const [, href] of content.matchAll(/\]\(([^)]+)\)/g)) {
    if (
      href.startsWith("https://") ||
      href.startsWith("http://") ||
      href.startsWith("#") ||
      href.endsWith("manifest.json")
    )
      continue;
    if (!existsSync(resolve(dirname(path), href.split("#")[0])))
      missing.push(href);
  }
}
for (const item of [...ledger, ...jd])
  for (const path of item.evidence)
    if (path !== "evidence/manifest.json" && !existsSync(path))
      missing.push(path);
if (missing.length)
  throw new Error("Missing references: " + missing.join(", "));
if (inventory.migration !== hash("db/001.sql"))
  throw new Error("Migration changed.");
const counts = ledger.reduce((result, item) => {
  result[item.status] = (result[item.status] ?? 0) + 1;
  return result;
}, {});
const manifest = {
  source: execFileSync("git", ["rev-parse", "HEAD"], {
    encoding: "utf8",
  }).trim(),
  scope: "Local evidence only. No final production runtime verified.",
  node: inventory.node,
  lock: hash("package-lock.json"),
  inventoryLock: inventory.lock,
  inventoryMatches: inventory.lock === hash("package-lock.json"),
  runtime: {
    build: "evidence/build-split.json",
    database: "evidence/postgres-utc.json",
    browser: [
      "evidence/chromium-split.json",
      "evidence/firefox-split.json",
      "evidence/webkit-split.json",
    ],
    classification:
      "Historical split build. Resume and editor changes require verification.",
  },
  migration: inventory.migration,
  tests: {
    source: "3428be2520c25c0a431e7daddbd8e800725c3847",
    fixture: "tests/*.test.ts and tests/components.test.tsx",
    command:
      "node --max-old-space-size=320 node_modules/vitest/vitest.mjs run --maxWorkers=1 --coverage --reporter=default --reporter=json --outputFile.json=evidence/units.json",
    passed: tests.numPassedTests,
    failed: tests.numFailedTests,
    skipped: tests.numPendingTests,
    classification:
      "Historically valid for unchanged application inputs. Local paths normalized.",
  },
  benchmark: {
    source: baseline.commit,
    configuration: baseline.configuration,
    classification:
      "Historical Node baseline. Requires production measurement.",
  },
  audit: {
    source: "93e1806",
    classification:
      "Historical audit. Recheck the current lockfile before release.",
  },
  inventory: {
    source: inventory.commit,
    classification:
      "Requires targeted re-verification after documentation changes.",
  },
  files: Object.fromEntries(files.map((path) => [path, hash(path)])),
  counts,
  gates: Object.fromEntries(ledger.map((item) => [item.id, item.evidence])),
};
writeFileSync(
  "evidence/manifest.json",
  JSON.stringify(manifest, null, 2) + "\n",
);
console.log(
  counts,
  ledger.length,
  jd.length,
  tests.numPassedTests,
  tests.numPendingTests,
);
