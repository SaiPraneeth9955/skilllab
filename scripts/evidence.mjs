import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { resolve, dirname } from "node:path";
const read = (path) => readFileSync(path, "utf8");
const json = (path) => JSON.parse(read(path));
const hash = (path) =>
  createHash("sha256")
    .update(
      path.endsWith(".json")
        ? readFileSync(path, "utf8").replaceAll("\r\n", "\n")
        : readFileSync(path),
    )
    .digest("hex");
const inventory = json("evidence/inventory.json");
const baseline = json("evidence/domain-baseline.json");
const tests = json("evidence/strict-units.json");
const api = json("evidence/strict-api.json");
const checkout = json("evidence/checkout-final.json");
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
  "docs/release-review.md",
  "docs/publication.md",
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
for (const path of docs) if (!files.includes(path)) files.push(path);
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
if (
  checkout.lock !== hash("package-lock.json") ||
  inventory.migration !== hash("db/001.sql")
)
  throw new Error("Migration changed.");
const counts = ledger.reduce((result, item) => {
  result[item.status] = (result[item.status] ?? 0) + 1;
  return result;
}, {});
const manifest = {
  source: execFileSync("git", ["rev-parse", "HEAD"], {
    encoding: "utf8",
  }).trim(),
  scope: existsSync("evidence/public-release.json")
    ? "Public release and subsequent evidence records. See evidence/public-release.json for the verified release SHA."
    : "Local production candidate. Public release pending.",
  node: inventory.node,
  lock: hash("package-lock.json"),
  inventoryLock: inventory.lock,
  inventoryMatches: inventory.lock === hash("package-lock.json"),
  runtime: {
    source: checkout.source,
    evidencePackaging: "2b1df0d907de2a13f538f97526452285cf48124f",
    parity: "evidence/closure-check.json",
    build: "evidence/build-accessible.json",
    checkout: "evidence/checkout-final.json",
    database: "evidence/strict-api.json",
    browser: [
      "evidence/keyboard-final.json",
      "evidence/chromium-strict.json",
      "evidence/firefox-strict.json",
      "evidence/webkit-strict.json",
    ],
    classification:
      "Cumulative browser checks. Final semantic change verified with keyboard, axe and clean build.",
    mediaSource: checkout.source,
    mediaStatus:
      "Current capture and briefing. Earlier media retained for comparison.",
  },
  migration: inventory.migration,
  tests: {
    source: "00201acaf96437808bf8663752b69bc86a207deb",
    fixture: "tests/*.test.ts and tests/components.test.tsx",
    command:
      "npm run test:coverage with isolated PostgreSQL, run as separate component/domain and API suites",
    passed: tests.stats.passed + api.stats.passed,
    failed: tests.stats.failed + api.stats.failed,
    skipped: tests.stats.skipped + api.stats.skipped,
    classification:
      "Verified before the final semantic role change. Historical unit records retained.",
  },
  benchmark: {
    source: baseline.commit,
    production: "evidence/performance-strict.json",
    controlled: "evidence/catalog-timing.json",
    configuration: baseline.configuration,
    classification:
      "Historical Node baseline and browser timings before the final semantic role change.",
  },
  audit: {
    source: inventory.commit,
    classification: "Current lockfile, evidence/npm-audit-current.json.",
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
  manifest.tests.passed,
  manifest.tests.skipped,
);
