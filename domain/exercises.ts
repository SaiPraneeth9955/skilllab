import { serialize } from "parse5";
import { lessonById, separator } from "./content.js";
import { attr, markup, stylesheet, textContent } from "./markup.js";
import { simulate } from "./program.js";
import { source } from "./progress.js";

const examples: Record<string, string> = {
  selectors:
    '<p class="notice">Registration closes Friday.</p><p>Open to all learners.</p>',
  toolbar:
    '<div class="toolbar"><button type="button">Save</button><button type="button">Cancel</button></div>',
  grid: '<div class="gallery"><p>North</p><p>South</p><p>East</p><p>West</p></div>',
  responsive:
    '<div class="panel">Resize the preview to see the panel width change.</div>',
};
type Result = { ok: boolean; message: string };
function htmlChecks(id: string, parsed: ReturnType<typeof markup>): Result[] {
  const all = parsed.elements;
  const find = (tag: string) => all.find((el) => el.tagName === tag);
  const button = find("button");
  switch (id) {
    case "landmarks":
      return [
        {
          ok: all.some(
            (el) =>
              el.tagName === "h1" &&
              el.parentNode === find("main") &&
              textContent(el) === "Field notes",
          ),
          message: "Put the Field notes heading directly inside main.",
        },
      ];
    case "lists": {
      const items = all.filter(
        (el) => el.tagName === "li" && el.parentNode === find("ol"),
      );
      return [
        {
          ok:
            items.length === 2 &&
            textContent(items[0]!) === "Wash" &&
            textContent(items[1]!) === "Dry",
          message: "Use an ordered list with Wash followed by Dry.",
        },
      ];
    }
    case "labels": {
      const input = find("input");
      const label = find("label");
      return [
        {
          ok:
            !!input &&
            !!label &&
            !!find("form") &&
            input.parentNode === find("form") &&
            label.parentNode === find("form") &&
            attr(input, "type") === "email" &&
            textContent(label) === "Email" &&
            !!attr(input, "id") &&
            attr(input, "id") === attr(label, "for"),
          message: "Link the Email label to the email input inside the form.",
        },
      ];
    }
    case "buttons":
      return [
        {
          ok:
            !!button &&
            textContent(button) === "Save" &&
            attr(button, "type") === "button",
          message: "Give the Save button an explicit button type.",
        },
      ];
    default: {
      const output = find("output");
      return [
        {
          ok:
            !!button &&
            attr(button, "id") === "add" &&
            attr(button, "type") === "button" &&
            !!textContent(button),
          message: "Name the Add button and give it id add and type button.",
        },
        {
          ok:
            !!output &&
            attr(output, "id") === "total" &&
            textContent(output) === "0",
          message: "Start the output with id total at zero.",
        },
      ];
    }
  }
}

function cssChecks(id: string, style: ReturnType<typeof stylesheet>): Result[] {
  const selector =
    id === "counter"
      ? "#add"
      : "." +
        id
          .replace("selectors", "notice")
          .replace("grid", "gallery")
          .replace("responsive", "panel");
  const get = (key: string) => style.get(selector, key);
  switch (id) {
    case "toolbar":
      return [
        {
          ok:
            get("display") === "flex" &&
            ["row", undefined].includes(get("flex-direction")),
          message: "Use a flex row on .toolbar.",
        },
        {
          ok: /^16px( 16px)?$/.test(get("gap") ?? ""),
          message: "Set the toolbar gap to 16px.",
        },
      ];
    case "grid":
      return [
        { ok: get("display") === "grid", message: "Use grid on .gallery." },
        {
          ok: /^(1fr 1fr|repeat\(2,\s*1fr\))$/.test(
            get("grid-template-columns") ?? "",
          ),
          message: "Define two equal 1fr columns.",
        },
      ];
    case "responsive":
      return [
        { ok: get("width") === "100%", message: "Set .panel width to 100%." },
        {
          ok: get("max-width") === "480px",
          message: "Cap the panel width at 480px.",
        },
      ];
    default:
      return [
        {
          ok: get("color")?.toLowerCase() === "#0055aa",
          message: "Set " + selector + " color to #0055aa.",
        },
      ];
  }
}
function evaluate(id: string, code: string, clicks: number) {
  const lesson = lessonById(id);
  if (!lesson) throw new Error("Exercise unavailable.");
  source.parse(code);
  if (!Number.isInteger(clicks) || clicks < 0 || clicks > 100)
    throw new Error("Reset the click counter.");
  if (lesson.path === "html") {
    const parsed = markup(code);
    return { html: parsed.html, css: "", checks: htmlChecks(id, parsed) };
  }
  if (lesson.path === "css") {
    const style = stylesheet(code);
    return {
      html: examples[id]!,
      css: style.css,
      checks: cssChecks(id, style),
    };
  }
  if (id === "counter") {
    const parts = code.split(separator);
    if (parts.length !== 3) throw new Error("Keep all three files.");
    const parsed = markup(parts[0]!);
    const style = stylesheet(parts[1]!);
    const result = simulate(id, parts[2]!, clicks);
    const checks = [
      ...htmlChecks(id, parsed),
      ...cssChecks(id, style),
      { ok: result.ok, message: "Add one to the numeric total on each click." },
    ];
    const output = parsed.elements.find(
      (el) => attr(el, "id") === "total" && el.tagName === "output",
    );
    if (output)
      output.childNodes = [
        { nodeName: "#text", value: result.text, parentNode: output },
      ];
    return { html: serialize(parsed.tree), css: style.css, checks };
  }
  const result = simulate(id, code, clicks);
  const html = markup("<output></output>");
  html.elements[0]!.childNodes = [
    { nodeName: "#text", value: result.text, parentNode: html.elements[0]! },
  ];
  return {
    html: serialize(html.tree),
    css: "",
    checks: [{ ok: result.ok, message: lesson.task }],
  };
}

export function check(id: string, code: string) {
  try {
    const { checks } = evaluate(id, code, 0);
    return { passed: checks.every((item) => item.ok), checks };
  } catch (error) {
    return {
      passed: false,
      checks: [
        {
          ok: false,
          message: error instanceof Error ? error.message : "Review your code.",
        },
      ],
    };
  }
}

export function preview(id: string, code: string, clicks = 0) {
  const { html, css } = evaluate(id, code, clicks);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><style>
 *{box-sizing:border-box}body{margin:0;padding:24px;font:16px system-ui;color:#192a32;overflow-wrap:anywhere}
 button{background:#293a42;color:white;border:0;padding:12px 18px;font:inherit}button+button{background:#dce3e6;color:#293a42}
 .panel,.gallery p{background:#e5edee;padding:16px}input{max-width:100%}
 ${css}</style></head><body>${html}</body></html>`;
}
