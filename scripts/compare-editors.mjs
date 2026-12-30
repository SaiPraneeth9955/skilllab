import { build } from "esbuild";
import { chromium } from "playwright";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import { createServer } from "node:http";
import { freemem } from "node:os";
import { execFileSync } from "node:child_process";

if (freemem() < 6144 * 1048576) throw new Error("Run with 6144 MiB available.");
const base = ".probe";
await mkdir(base, { recursive: true });
const fixture = Array.from(
  { length: 80 },
  (_, i) => ".line" + i + " { display: flex; gap: 16px; }",
).join("\n");
const editors = {
  codemirror: `import {EditorView,basicSetup} from "codemirror";
 import {css} from "@codemirror/lang-css";
 import {html} from "@codemirror/lang-html";
 import {javascript} from "@codemirror/lang-javascript";
 window.create=(parent,doc)=>new EditorView({parent,doc,extensions:[basicSetup,css(),EditorView.contentAttributes.of({"aria-label":"Editor"})]});
 window.languages=[css,html,javascript];`,
  monaco: `import * as monaco from "monaco-editor";
 window.MonacoEnvironment={getWorkerUrl:(_,name)=>name==='css'?'/css.worker.js':'/editor.worker.js'};
 window.create=(parent,value)=>monaco.editor.create(parent,{value,language:'css',ariaLabel:'Editor',automaticLayout:true});`,
};
const results = {
  commit: execFileSync("git", ["rev-parse", "HEAD"], {
    encoding: "utf8",
  }).trim(),
  fixture,
  versions: { codemirror: "6.0.2", monaco: "0.58.0" },
  repetitions: 7,
  warmup: 1,
  editors: {},
};
const server = createServer(async (req, res) => {
  const path = req.url.slice(1);
  if (!/^[a-z.]+$/.test(path)) {
    res.writeHead(404);
    res.end();
    return;
  }
  try {
    res.setHeader(
      "Content-Type",
      path.endsWith(".js")
        ? "text/javascript"
        : path.endsWith(".css")
          ? "text/css"
          : "text/html",
    );
    res.end(await readFile(base + "/" + path));
  } catch {
    res.writeHead(404);
    res.end();
  }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const options = {
  bundle: true,
  minify: true,
  format: "iife",
  loader: { ".ttf": "dataurl" },
  outdir: base,
  metafile: true,
  logLevel: "warning",
};
let browser;
try {
  for (const [name, contents] of Object.entries(editors)) {
    const bundle = await build({
      ...options,
      stdin: { contents, resolveDir: base, sourcefile: name + "-fixture.js" },
      outfile: base + "/" + name + ".js",
      outdir: undefined,
    });
    const outputs = Object.keys(bundle.metafile.outputs);
    if (name === "monaco") {
      const workers = await build({
        ...options,
        entryPoints: {
          "css.worker":
            base +
            "/node_modules/monaco-editor/esm/vs/language/css/css.worker.js",
          "editor.worker":
            base + "/node_modules/monaco-editor/esm/vs/editor/editor.worker.js",
        },
      });
      outputs.push(...Object.keys(workers.metafile.outputs));
    }
    const assets = await Promise.all(
      outputs.map(async (path) => {
        const data = await readFile(path);
        return { path, bytes: data.length, gzip: gzipSync(data).length };
      }),
    );
    await writeFile(
      base + "/" + name + ".html",
      `<!doctype html><meta name="viewport" content="width=device-width"><link href="/${name}.css" rel="stylesheet"><div id="editor" style="height:420px"></div><button>Next</button><script src="/${name}.js"></script>`,
    );
    browser = await chromium.launch({ chromiumSandbox: true });
    results.browser = browser.version();
    const observations = [];
    for (const width of [1200, 375]) {
      const page = await browser.newPage({
        viewport: { width, height: 800 },
        hasTouch: width === 375,
      });
      const samples = [];
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      for (let i = 0; i < 8; i++) {
        if (freemem() < 4352 * 1048576) throw new Error("Reserve approaching.");
        await page.goto(
          "http://127.0.0.1:" + server.address().port + "/" + name + ".html",
        );
        const duration = await page.evaluate(async (source) => {
          const start = performance.now();
          const editor = window.create(
            document.querySelector("#editor"),
            source,
          );
          editor.focus();
          await new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          );
          return performance.now() - start;
        }, fixture);
        if (i) samples.push(duration);
      }
      await page.keyboard.press("Tab");
      const keyboardEscape = await page.evaluate(
        () => document.activeElement?.tagName === "BUTTON",
      );
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      );
      const ordered = [...samples].sort((a, b) => a - b);
      observations.push({
        width,
        samples,
        median: ordered[3],
        range: [ordered[0], ordered.at(-1)],
        keyboardEscape,
        overflow,
        errors,
      });
      await page.close();
    }
    results.editors[name] = { assets, observations };
    await browser.close();
    browser = undefined;
  }
  await writeFile("evidence/editors.json", JSON.stringify(results, null, 2));
} finally {
  await browser?.close();
  server.close();
}
