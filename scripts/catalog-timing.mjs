import { build } from "vite";
import { chromium } from "playwright";
import { spawn, execFileSync } from "node:child_process";
import { freemem, cpus, release } from "node:os";
import { writeFileSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createHash } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";
const boot = () => {
  if (freemem() < 6144 * 1048576) throw Error("Preflight deferred");
};
const available = () => Math.floor(freemem() / 1048576);
const root = resolve("skilllab-checkout/catalog-control");
const source = execFileSync("git", ["rev-parse", "HEAD"], {
  encoding: "utf8",
}).trim();
const digest = (path) =>
  createHash("sha256").update(readFileSync(path)).digest("hex");
if (process.argv[2] === "control") {
  boot();
  await build({
    build: { outDir: resolve(root, "dist"), emptyOutDir: false },
    plugins: [
      {
        name: "early-link-control",
        enforce: "pre",
        transform(code, id) {
          if (!id.replaceAll("\\", "/").endsWith("/web/Catalog.tsx")) return;
          const control = code.replace("progressReady && next &&", "next &&");
          if (control === code) throw Error("Control did not apply");
          return control;
        },
      },
    ],
  });
} else {
  boot();
  const candidate = spawn(process.execPath, ["build/server/index.js"], {
    stdio: "inherit",
  });
  const control = spawn(process.execPath, [resolve("build/server/index.js")], {
    cwd: root,
    env: { ...process.env, PORT: "4174" },
    stdio: "inherit",
  });
  let browser;
  const timer = setInterval(() => {
    if (available() < 4352) {
      browser?.close();
      candidate.kill();
      control.kill();
    }
  }, 500);
  try {
    await wait(700);
    browser = await chromium.launch({ chromiumSandbox: true });
    const samples = [];
    const errors = [];
    for (let i = 0; i < 14; i++) {
      for (const name of i % 2
        ? ["candidate", "control"]
        : ["control", "candidate"]) {
        if (available() < 4352) throw Error("Reserve approaching");
        const port = name === "candidate" ? 4173 : 4174;
        const context = await browser.newContext({
          viewport: { width: 1440, height: 900 },
        });
        const page = await context.newPage();
        page.on("pageerror", (e) => errors.push(e.message));
        await page.addInitScript(() => {
          const marks = {};
          window.marks = marks;
          const observer = new MutationObserver(() => {
            if (!marks.heading && document.querySelector("h1"))
              marks.heading = performance.now();
            if (!marks.link && document.querySelector(".continue"))
              marks.link = performance.now();
          });
          observer.observe(document, { childList: true, subtree: true });
        });
        await page.goto("http://127.0.0.1:" + port + "/");
        await page.getByText("Continue learning →").waitFor();
        const observed = await page.evaluate(() => performance.now());
        await page.waitForFunction(() =>
          performance
            .getEntriesByType("resource")
            .some((r) => r.name.endsWith("/progress")),
        );
        const marks = await page.evaluate(() => ({
          ...window.marks,
          requests: performance.getEntriesByType("resource").map((r) => ({
            path: r.name.replace(location.origin, ""),
            start: r.startTime,
            end: r.responseEnd,
            bytes: r.encodedBodySize,
          })),
          paint: performance
            .getEntriesByType("paint")
            .map((r) => [r.name, r.startTime]),
        }));
        if (i > 1)
          samples.push({
            pair: i - 1,
            name,
            observed,
            ...marks,
            availableMiB: available(),
          });
        await context.close();
      }
    }
    const summary = {};
    for (const name of ["control", "candidate"]) {
      const group = samples.filter((s) => s.name === name);
      summary[name] = {};
      for (const key of ["heading", "link", "observed"]) {
        const v = group.map((s) => s[key]).sort((a, b) => a - b);
        summary[name][key] = {
          median: (v[5] + v[6]) / 2,
          range: [v[0], v.at(-1)],
        };
      }
    }
    const report = {
      source,
      lock: digest("package-lock.json"),
      browser: browser.version(),
      node: process.version,
      os: release(),
      cpu: cpus()[0].model,
      configuration:
        "12 alternating pairs after 2 warmup pairs. Fresh contexts, 1440x900, loopback, no throttling, new guests. Control removes only progressReady from the link. Heading and link use MutationObserver, observed uses Playwright waitFor. Milliseconds since navigation.",
      errors,
      summary,
      samples,
    };
    writeFileSync(
      "evidence/catalog-timing.json",
      JSON.stringify(report, null, 2),
    );
    console.log(summary, errors);
  } finally {
    clearInterval(timer);
    await browser?.close();
    candidate.kill();
    control.kill();
  }
}
