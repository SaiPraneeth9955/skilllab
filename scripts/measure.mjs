import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { freemem } from "node:os";
import { writeFileSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";
if (freemem() < 6144 * 1048576) throw Error("Run with 6144 MiB available.");
if (!/^[a-z0-9-]+$/.test(process.argv[2] ?? ""))
  throw Error("Specify a run label.");
const server = spawn(process.execPath, ["build/server/index.js"], {
  stdio: "inherit",
});
const origin = "http://127.0.0.1:4173";
const samples = [],
  errors = [];
let browser;
try {
  await wait(800);
  if (!(await fetch(origin + "/api/v1/health")).ok)
    throw Error("Storage unavailable");
  browser = await chromium.launch({ chromiumSandbox: true });
  const version = browser.version();
  for (let i = 0; i < 8; i++) {
    if (freemem() < 4352 * 1048576) throw Error("Reserve approaching");
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
    });
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    await page.goto(origin + "/");
    await page.getByText("Continue learning →").waitFor();
    const catalog = await page.evaluate(() => ({
      ready: performance.now(),
      js: performance
        .getEntriesByType("resource")
        .filter((r) => r.name.endsWith(".js"))
        .map((r) => r.name.split("/").pop()),
    }));
    await page.getByText("Flexbox spacing").first().click();
    await page.getByText("Practice this lesson →").waitFor();
    const navigation = await page.evaluate(() => performance.now());
    await page.getByText("Practice this lesson →").click();
    await page.locator(".cm-content").waitFor();
    const editor = await page.evaluate(() => performance.now());
    await page.locator(".cm-content").focus();
    await page.keyboard.press("Control+a");
    await page.keyboard.insertText(".toolbar {display:flex;gap:16px}");
    await page.getByText("Run ▶").click();
    await page.frameLocator("iframe").getByText("Save").waitFor();
    await page.getByText("Check solution").click();
    await page.getByText("Attempt saved.").waitFor();
    const data = await page.evaluate(() =>
      performance
        .getEntriesByType("resource")
        .map((r) => ({
          name: r.name.replace(location.origin, ""),
          ms: r.duration,
          bytes: r.encodedBodySize,
        })),
    );
    const ax = await cdp.send("Accessibility.getFullAXTree");
    const roles = ax.nodes
      .filter(
        (n) =>
          !n.ignored &&
          ["textbox", "heading", "main", "navigation", "button"].includes(
            n.role?.value,
          ),
      )
      .map((n) => [n.role.value, n.name?.value]);
    const layout = await page.evaluate(() => ({
      width: innerWidth,
      scroll: document.documentElement.scrollWidth,
      preview: document.querySelector("iframe")?.getBoundingClientRect().width,
    }));
    if (i === 1) {
      writeFileSync(
        "evidence/devtools-" + process.argv[2] + ".json",
        JSON.stringify({ roles, layout, network: data, errors }, null, 2),
      );
      await page.screenshot({
        path: "evidence/workspace-" + process.argv[2] + ".png",
        fullPage: true,
      });
    }
    if (i)
      samples.push({
        catalogMs: catalog.ready,
        lessonMs: navigation - catalog.ready,
        editorMs: editor - navigation,
        js: catalog.js,
        requests: data,
      });
    await page.close();
  }
  const summary = {};
  for (const key of ["catalogMs", "lessonMs", "editorMs"]) {
    const values = samples.map((s) => s[key]).sort((a, b) => a - b);
    summary[key] = { median: values[3], range: [values[0], values.at(-1)] };
  }
  const result = {
    version,
    node: process.version,
    configuration:
      "1440x900, cold contexts, cache disabled, 1 warmup + 7 samples, Playwright action to visible state, local PostgreSQL",
    samples,
    summary,
    errors,
  };
  writeFileSync(
    "evidence/performance-" + process.argv[2] + ".json",
    JSON.stringify(result, null, 2),
  );
  console.log(summary, errors);
} finally {
  await browser?.close();
  server.kill();
}
