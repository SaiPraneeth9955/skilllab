import { parse, type AnyNode as Node } from "acorn";

function unsupported(): never {
  throw new Error("Use the expression or event pattern shown in the lesson.");
}

function expression(code: string) {
  const tree = parse(code, { ecmaVersion: 2024 });
  const statement = tree.body[0];
  if (tree.body.length !== 1 || statement?.type !== "ExpressionStatement")
    unsupported();
  return statement.expression;
}

function number(value: unknown) {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    Math.abs(value) > 1000000
  )
    unsupported();
  return value;
}

function calculate(node: Node, name: string, input: number, depth = 0): number {
  if (depth > 8) unsupported();
  if (node.type === "Literal") return number(node.value);
  if (node.type === "Identifier" && node.name === name) return input;
  if (node.type !== "BinaryExpression") unsupported();
  const left = calculate(node.left, name, input, depth + 1);
  const right = calculate(node.right, name, input, depth + 1);
  switch (node.operator) {
    case "+":
      return number(left + right);
    case "-":
      return number(left - right);
    case "*":
      return number(left * right);
    case "/":
      return number(left / right);
    default:
      return unsupported();
  }
}

function arrow(node: Node) {
  if (
    node.type !== "ArrowFunctionExpression" ||
    node.async ||
    node.params.length !== 1 ||
    node.params[0]?.type !== "Identifier" ||
    node.body.type === "BlockStatement"
  )
    unsupported();
  return { name: node.params[0].name, body: node.body };
}

function member(node: Node, target: string, property: string) {
  return (
    node.type === "MemberExpression" &&
    !node.computed &&
    !node.optional &&
    node.object.type === "Identifier" &&
    node.object.name === target &&
    node.property.type === "Identifier" &&
    node.property.name === property
  );
}

function filter(code: Node) {
  const { name, body } = arrow(code);
  if (
    body.type !== "CallExpression" ||
    body.optional ||
    !member(body.callee, name, "filter") ||
    body.arguments.length !== 1
  )
    unsupported();
  const predicate = arrow(body.arguments[0]!);
  const test = predicate.body;
  if (test.type !== "BinaryExpression") unsupported();
  return (value: number) => {
    const left = calculate(test.left, predicate.name, value);
    const right = calculate(test.right, predicate.name, value);
    switch (test.operator) {
      case ">":
        return left > right;
      case ">=":
        return left >= right;
      case "<":
        return left < right;
      case "<=":
        return left <= right;
      default:
        return unsupported();
    }
  };
}

function handler(node: Node, target: string) {
  if (
    node.type !== "CallExpression" ||
    node.optional ||
    !member(node.callee, target, "addEventListener") ||
    node.arguments.length !== 2
  )
    unsupported();
  const [event, callback] = node.arguments;
  if (
    event?.type !== "Literal" ||
    event.value !== "click" ||
    callback?.type !== "ArrowFunctionExpression" ||
    callback.async ||
    callback.params.length
  )
    unsupported();
  const body = callback.body;
  if (body.type !== "BlockStatement") return body;
  const statement = body.body[0];
  if (body.body.length !== 1 || statement?.type !== "ExpressionStatement")
    unsupported();
  return statement.expression;
}

function increment(node: Node, integrated: boolean) {
  const assignment = handler(node, integrated ? "add" : "button");
  if (
    !integrated &&
    assignment.type === "UpdateExpression" &&
    assignment.operator === "++" &&
    assignment.argument.type === "Identifier" &&
    assignment.argument.name === "count"
  )
    return 1;
  if (assignment.type !== "AssignmentExpression") unsupported();
  const { left, right, operator } = assignment;
  if (
    !integrated &&
    left.type === "Identifier" &&
    left.name === "count" &&
    operator === "+=" &&
    right.type === "Literal"
  )
    return number(right.value);
  if (
    !integrated ||
    operator !== "=" ||
    !member(left, "total", "textContent") ||
    right.type !== "BinaryExpression" ||
    right.operator !== "+" ||
    right.right.type !== "Literal"
  )
    unsupported();
  const conversion = right.left;
  if (
    conversion.type !== "CallExpression" ||
    conversion.optional ||
    conversion.callee.type !== "Identifier" ||
    conversion.callee.name !== "Number" ||
    conversion.arguments.length !== 1 ||
    !member(conversion.arguments[0]!, "total", "textContent")
  )
    unsupported();
  return number(right.right.value);
}

export function simulate(id: string, code: string, clicks: number) {
  const node = expression(code);
  if (id === "functions") {
    const { name, body } = arrow(node);
    const inputs = [-3, 0, 2, 7, 0.5];
    const values = inputs.map((n) => calculate(body, name, n));
    return {
      ok: values.every((value, i) => value === inputs[i]! * 2),
      text: inputs.map((n, i) => n + " → " + values[i]).join(" · "),
    };
  }
  if (id === "arrays") {
    const predicate = filter(node);
    const values = [-3, 0, 2, 7, 2, 0.5];
    return {
      ok: values.every((n) => predicate(n) === n > 0),
      text: JSON.stringify(values.filter(predicate)),
    };
  }
  if (id === "dom") {
    if (
      node.type !== "AssignmentExpression" ||
      node.operator !== "=" ||
      !member(node.left, "label", "textContent") ||
      node.right.type !== "Literal" ||
      typeof node.right.value !== "string"
    )
      unsupported();
    return { ok: node.right.value === "Ready", text: node.right.value };
  }
  const step = increment(node, id === "counter");
  return { ok: step === 1, text: String(number(step * clicks)) };
}
