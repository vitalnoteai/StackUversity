// A bounded numeric language. The learner supplies expressions, never host code.
import { must, round } from "./machine.ts";
type Context = Record<string, number>;
type Eval = (v: Context) => number;
const functions: Record<string, [number, (...x: number[]) => number]> = {
  min: [2, Math.min],
  max: [2, Math.max],
  abs: [1, Math.abs],
  ceil: [1, Math.ceil],
  floor: [1, Math.floor],
  trunc: [1, Math.trunc],
  log2: [1, Math.log2],
  pow: [2, Math.pow],
  choose: [3, (p, x, y) => (p ? x : y)],
};
const priority: Record<string, number> = {
  "||": 1,
  "&&": 2,
  "==": 3,
  "!=": 3,
  "<": 4,
  ">": 4,
  ">=": 4,
  "<=": 4,
  "+": 5,
  "-": 5,
  "*": 6,
  "/": 6,
  "%": 6,
};
function binary(op: string, x: number, y: number) {
  switch (op) {
    case "||":
      return +(!!x || !!y);
    case "&&":
      return +(!!x && !!y);
    case "==":
      return +(x === y);
    case "!=":
      return +(x !== y);
    case ">":
      return +(x > y);
    case "<":
      return +(x < y);
    case ">=":
      return +(x >= y);
    case "<=":
      return +(x <= y);
    case "+":
      return x + y;
    case "-":
      return x - y;
    case "*":
      return x * y;
    case "/":
      return x / y;
    case "%":
      return x % y;
    default:
      throw Error("Unknown operator.");
  }
}
const lexer =
  /[A-Za-z][A-Za-z0-9_]*|(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?|==|!=|<=|>=|&&|\|\||\S/g;
export function variables(code: string) {
  return Array.from(
    new Set(
      (code.match(lexer) || []).filter(
        (w) => /^[A-Za-z]/.test(w) && !Object.hasOwn(functions, w),
      ),
    ),
  );
}
export function compile(source: string, keys: string[], rounded = true): Eval {
  const words = source.match(lexer) || [];
  must(words.length <= 120, "Keep the rule under 120 tokens.");
  let i = 0;
  const finite = (v: number) => {
    must(
      Number.isFinite(v) && Math.abs(v) < 1e12,
      "Check the domain. Avoid division by zero and unbounded results.",
    );
    return v;
  };
  function term(): Eval {
    const t = words[i++];
    must(t, "Finish the expression with a field or a number.");
    if (t === "(") {
      const sub = expr(1);
      must(words[i++] === ")", "Close the group with ).");
      return sub;
    }
    if (t === "!" || t === "-" || t === "+") {
      const f = term();
      return (r) => (t === "!" ? Number(!f(r)) : t === "-" ? -f(r) : f(r));
    }
    if (/^[.0-9]/.test(t)) {
      const v = finite(Number(t));
      return () => v;
    }
    if (keys.includes(t)) return (r) => r[t];
    if (!Object.hasOwn(functions, t))
      throw Error(
        "Check “" + t + "”. Fields are case-sensitive. Use == for equality.",
      );
    const [arity, fn] = functions[t];
    must(words[i++] === "(", "Open " + t + " with (.");
    const values: Eval[] = [];
    for (let j = 0; j < arity; j++) {
      if (j)
        must(
          words[i++] === ",",
          t + " needs " + arity + " comma-separated inputs.",
        );
      values.push(expr(1));
    }
    must(words[i++] === ")", "Close " + t + " after " + arity + " inputs.");
    return (r) => finite(fn(...values.map((f) => f(r))));
  }
  function expr(min: number): Eval {
    let result = term();
    while (
      i < words.length &&
      Object.hasOwn(priority, words[i]) &&
      priority[words[i]] >= min
    ) {
      const op = words[i++],
        a: Eval = result,
        b = expr(priority[op] + 1);
      result = (r) => finite(binary(op, a(r), b(r)));
    }
    return result;
  }
  const f = expr(1);
  must(
    i === words.length,
    "Unexpected " + words[i] + ". Check parentheses and operators.",
  );
  return rounded ? (r) => round(f(r)) : f;
}
