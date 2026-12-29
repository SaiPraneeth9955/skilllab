import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
const read = (path) => readFileSync(path, "utf8");
const hash = (path) =>
  createHash("sha256").update(readFileSync(path)).digest("hex");
const entries = Object.entries(
  JSON.parse(read("package-lock.json")).packages,
).filter(([path]) => path);
const inventory = entries.map(([path, pkg]) => ({
  path,
  version: pkg.version,
  license: pkg.license,
  dev: !!pkg.dev,
  installed: existsSync(path + "/package.json"),
}));
const licenses = inventory.reduce((acc, item) => {
  const name = item.license ?? "unknown";
  acc[name] = (acc[name] ?? 0) + 1;
  return acc;
}, {});
const tracked = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" })
  .split("\0")
  .filter(Boolean);
const patterns = [
  /-----BEGIN (?:\w+ )?PRIVATE KEY-----/,
  /gh[pousr]_[A-Za-z0-9]{30,}/,
  /(?:AKIA|ASIA)[A-Z0-9]{16}/,
  /sk-[A-Za-z0-9_-]{32,}/,
  /postgres(?:ql)?:\/\/[^\s/:]+:(?!\$\{)[^\s/@]+@/,
];
const suspicious = tracked.filter(
  (path) =>
    !path.startsWith("evidence/") &&
    /\.(?:m?[jt]sx?|json|html|md|yml|sql|ps1|env)$/.test(path) &&
    patterns.some((re) => re.test(read(path))),
);
mkdirSync("evidence", { recursive: true });
const result = {
  commit: execFileSync("git", ["rev-parse", "HEAD"], {
    encoding: "utf8",
  }).trim(),
  lock: hash("package-lock.json"),
  migration: hash("db/001.sql"),
  node: process.version,
  inventory,
  licenses,
  tracked: tracked.length,
  suspicious,
  scope:
    "Tracked text source, documentation and configuration. Signature scan only, excludes history and generated evidence.",
};
writeFileSync("evidence/inventory.json", JSON.stringify(result, null, 2));
console.log(licenses, suspicious);
if (suspicious.length) process.exitCode = 1;
