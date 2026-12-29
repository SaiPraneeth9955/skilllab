import { describe, it, expect } from "vitest";
import { lessons } from "../domain/content.js";
import { check, preview } from "../domain/exercises.js";

const solutions: Record<string, string> = {
  landmarks: "<main><h1>Field notes</h1></main>",
  lists: "<ol><li>Wash</li><li>Dry</li></ol>",
  labels:
    '<form><label for="mail">Email</label><input type="email" id="mail"></form>',
  buttons: '<button type="button">Save</button>',
  selectors: ".notice {color: #0055aa}",
  toolbar: ".toolbar {gap:16px; display:flex}",
  grid: ".gallery {display:grid; grid-template-columns: repeat(2, 1fr)}",
  responsive: ".panel {width:100%; max-width: 480px}",
  functions: "n => n + n",
  arrays: "items => items.filter(n => n > 0)",
  dom: 'label.textContent = "Ready"',
  events: 'button.addEventListener("click", () => { count += 1 })',
  counter:
    '<button id="add" type="button">Add</button><output id="total">0</output>\n---\n#add { color: #0055aa }\n---\nadd.addEventListener("click", () => total.textContent = Number(total.textContent) + 1)',
};
describe("E08–11: practice rules", () => {
  it.each(lessons)(
    "$id starter fails and a solution passes repeatedly",
    ({ id, starter }) => {
      expect(check(id, starter).passed).toBe(false);
      const result = check(id, solutions[id]!);
      expect(result.passed).toBe(true);
      expect(check(id, solutions[id]!)).toEqual(result);
    },
  );
  it("accepts equivalent syntax and rejects overridden or unrelated declarations", () => {
    expect(
      check("toolbar", ".toolbar{display:flex;gap: 16px 16px}").passed,
    ).toBe(true);
    expect(
      check("toolbar", ".toolbar{display:flex;gap:16px;gap:0}").passed,
    ).toBe(false);
    expect(
      check("toolbar", ".toolbar{display:flex} .other{gap:16px}").passed,
    ).toBe(false);
    expect(
      check("grid", ".gallery{grid-template-columns:1fr 1fr;display:grid}")
        .passed,
    ).toBe(true);
    expect(check("functions", "x => 2 * x").passed).toBe(true);
    expect(check("functions", "n => 4").passed).toBe(false);
    expect(
      check(
        "labels",
        '<form><label for="wrong">Email</label><input type="email" id="mail"></form>',
      ).passed,
    ).toBe(false);
  });
  it("reports partial progress for the toolbar", () => {
    expect(
      check("toolbar", ".toolbar {display:flex;gap:12px}").checks.map(
        (c) => c.ok,
      ),
    ).toEqual([true, false]);
  });
});

describe("E20: constrained execution", () => {
  it.each([
    '<img src="https://example.invalid/">',
    '<a href="/">Go</a>',
    "<script>1</script>",
    '<button onclick="x()">Hi</button>',
    '<form action="/"></form>',
    "<iframe></iframe>",
    "<svg></svg>",
    '<base href="/">',
    '<meta http-equiv="refresh">',
    "<p><b>",
    "<p>".repeat(60),
  ])("rejects unsafe or broken HTML %s", (html) => {
    expect(() => preview("landmarks", html)).toThrow();
    expect(check("landmarks", html).passed).toBe(false);
  });
  it.each([
    '@import "https://example.invalid";',
    ".toolbar{background:url(/)}",
    ".toolbar{color:red}</style>",
    ".toolbar{display:flex!important}",
    ".toolbar{gap:broken}",
    ".toolbar{gap:16px",
    "* {display:none}",
  ])("rejects unsupported CSS %s", (css) => {
    expect(() => preview("toolbar", css)).toThrow();
  });
  it.each([
    "while(true){}",
    "n => fetch(n)",
    "n => n.constructor",
    "n => window",
    "n => n * 2; alert(0)",
    "n => n ** 2",
    "n => n / 0",
    "x".repeat(8193),
  ])("rejects unsupported JS %s", (js) => {
    expect(check("functions", js).passed).toBe(false);
  });
  it("renders escaped text and blocks capabilities", () => {
    const doc = preview("landmarks", "<main><h1>&lt;script&gt;</h1></main>");
    expect(doc).toContain("&lt;script&gt;");
    expect(doc).toContain("default-src 'none'");
    expect(doc).not.toContain("<script>");
  });
  it("simulates event outcomes on a finite state", () => {
    expect(preview("events", solutions.events!, 2)).toContain(">2</output>");
    expect(preview("counter", solutions.counter!, 3)).toContain(">3</output>");
  });
});
describe("Boundary inputs for the practice interpreter", () => {
  it.each([
    ["functions", "x => x - (0 - x)", true],
    ["functions", "x => x / 0.5", true],
    ["functions", "x => x + 1 + 1 + 1 + 1 + 1 + 1 + 1 + 1 + 1", false],
    ["functions", "x => 1000001", false],
    ["arrays", "xs => xs.filter(n => 0 < n)", true],
    ["arrays", "xs => xs.filter(n => 0 <= n)", false],
    ["arrays", "xs => xs.filter(n => n === 0)", false],
    ["arrays", "xs => xs.map(n => n)", false],
    ["arrays", "xs => xs.filter(n => n)", false],
    ["dom", 'label.innerHTML = "Ready"', false],
    ["events", 'button.addEventListener("click",() => count++)', true],
    ["events", 'button.addEventListener("keyup",() => count++)', false],
    [
      "events",
      'button.addEventListener("click",() => {count++;count++;})',
      false,
    ],
    ["events", 'button.addEventListener("click",() => count--)', false],
    ["events", 'button.addEventListener("click",() => count = 1)', false],
    ["counter", solutions.counter!.replace("Number", "String"), false],
    [
      "counter",
      solutions.counter!.replace("total.textContent =", "total.value ="),
      false,
    ],
    ["counter", "<button>Count</button>", false],
  ] as const)("checks %s with %s", (id, source, passed) =>
    expect(check(id, source).passed).toBe(passed),
  );
  it("rejects malformed HTML, duplicate ids, unsupported attributes and excessive elements", () => {
    for (const value of [
      '<input id="a" id="b">',
      '<div id="a"></div><span id="a"></span>',
      '<input type="file">',
      "<br>".repeat(161),
    ])
      expect(() => preview("labels", value)).toThrow();
  });
  it("bounds CSS rules and tracks", () => {
    for (const value of [
      ".gallery {grid-template-columns:repeat(10000,1fr)}",
      ".gallery {grid-template-columns:repeat(7,1fr)}",
      ".gallery {display:grid}".repeat(21),
      ".gallery{color:rgb(0,0,0)}",
    ])
      expect(() => preview("grid", value)).toThrow();
  });
  it("handles unknown ids and bounded clicks", () => {
    expect(() => preview("unknown", "")).toThrow();
    expect(() => preview("events", solutions.events!, 101)).toThrow();
    expect(preview("events", solutions.events!, 100)).toContain(
      ">100</output>",
    );
  });
});
