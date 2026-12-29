import { parseFragment, serialize, type DefaultTreeAdapterTypes } from "parse5";
import { parse, generate, lexer } from "css-tree";
import { source } from "./progress.js";

type Element = DefaultTreeAdapterTypes.Element;
const tags = new Set([
  "main",
  "section",
  "article",
  "header",
  "footer",
  "h1",
  "h2",
  "h3",
  "div",
  "p",
  "span",
  "strong",
  "em",
  "ul",
  "ol",
  "li",
  "label",
  "input",
  "form",
  "button",
  "output",
  "br",
]);
const attributes = new Set([
  "class",
  "id",
  "for",
  "type",
  "placeholder",
  "name",
  "value",
]);
const allowedProperties = new Set([
  "display",
  "gap",
  "align-items",
  "justify-content",
  "grid-template-columns",
  "max-width",
  "width",
  "color",
  "background-color",
  "padding",
  "border-radius",
  "font-size",
  "font-weight",
  "text-align",
  "flex-direction",
]);

export function markup(html: string) {
  const tree = parseFragment(source.parse(html), {
    sourceCodeLocationInfo: true,
    onParseError() {
      throw new Error("Check the HTML syntax.");
    },
  });
  const elements: Element[] = [];
  const ids = new Set<string>();
  function visit(node: DefaultTreeAdapterTypes.ChildNode, depth: number) {
    if (depth > 24 || elements.length >= 160)
      throw new Error("Use a smaller example.");
    if (!("tagName" in node)) return;
    if (
      !tags.has(node.tagName) ||
      node.namespaceURI !== "http://www.w3.org/1999/xhtml"
    )
      throw new Error("Use only supported HTML elements.");
    if (
      !["input", "br"].includes(node.tagName) &&
      !node.sourceCodeLocation?.endTag
    )
      throw new Error("Close each element explicitly.");
    for (const { name, value } of node.attrs) {
      if (
        !attributes.has(name) ||
        value.length > 100 ||
        (name === "type" &&
          !["button", "text", "email", "submit"].includes(value))
      )
        throw new Error("Unsupported HTML attribute or type.");
      if (name === "id") {
        if (!value || ids.has(value))
          throw new Error("Use a unique id on each element.");
        ids.add(value);
      }
    }
    elements.push(node);
    node.childNodes.forEach((child) => visit(child, depth + 1));
  }
  tree.childNodes.forEach((child) => visit(child, 0));
  return { tree, elements, html: serialize(tree) };
}
export const attr = (element: Element | undefined, key: string) =>
  element?.attrs.find((a) => a.name === key)?.value;
export function textContent(element: Element): string {
  return element.childNodes
    .map((node) =>
      "value" in node ? node.value : "tagName" in node ? textContent(node) : "",
    )
    .join("")
    .trim();
}

export function stylesheet(css: string) {
  const error = () => {
    throw new Error("Use a simple class or id rule with supported CSS values.");
  };
  if (/[<>\\]/.test(css) || !css.trim().endsWith("}")) error();
  const ast = parse(source.parse(css), { onParseError: error });
  if (ast.type !== "StyleSheet" || ast.children.size > 20) return error();
  const declarations = new Map<string, Map<string, string>>();
  for (const rule of ast.children) {
    if (rule.type !== "Rule" || rule.prelude.type !== "SelectorList")
      return error();
    const selector = generate(rule.prelude);
    if (
      !/^[.#][a-zA-Z][a-zA-Z0-9_-]*$/.test(selector) ||
      rule.block.children.size > 20
    )
      error();
    const props = declarations.get(selector) ?? new Map<string, string>();
    for (const item of rule.block.children) {
      if (
        item.type !== "Declaration" ||
        item.important ||
        !allowedProperties.has(item.property)
      )
        return error();
      const value = generate(item.value);
      if (
        !/^[a-zA-Z0-9#.% ,()-]+$/.test(value) ||
        /\b(?!repeat\()[a-zA-Z]+\(/.test(value) ||
        /\d{5,}/.test(value)
      )
        error();
      if (!lexer.matchProperty(item.property, item.value).matched) error();
      if (
        item.property === "grid-template-columns" &&
        !/^(?:1fr(?: 1fr){0,5}|repeat\([1-6],\s*1fr\))$/.test(value)
      )
        error();
      props.set(item.property, value);
    }
    declarations.set(selector, props);
  }
  return {
    css: generate(ast),
    get: (selector: string, key: string) =>
      declarations.get(selector)?.get(key),
  };
}
