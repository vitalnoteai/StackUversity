// Expression exercises deliberately implement only the integer syntax taught here.
// No eval, subprocess or network. The generated files use the student's actual
// expression in a complete program for local compilation.
type Values = Record<string, number>;
const priority: Record<string, number> = {
  "==": 1,
  "!=": 1,
  "<": 2,
  ">": 2,
  "<=": 2,
  ">=": 2,
  "+": 3,
  "-": 3,
  "*": 4,
};
export function calculate(
  expression: string,
  values: Values,
  items?: number[],
) {
  if (!expression.trim() || expression.length > 160)
    throw Error("Use one short expression.");
  const tokens = expression.match(
    /(?:this\.)?[a-zA-Z_]\w*|\d+|<=|>=|==|!=|\S/g,
  )!;
  let i = 0;
  function read(expected: string) {
    if (tokens[i++] !== expected) throw Error("Expected " + expected);
  }
  function atom(): number {
    const name = tokens[i++];
    if (name === "(") {
      const v = parse(1);
      read(")");
      return v;
    }
    if (name === "-") return -atom();
    if (name === "counts" && items) {
      if (tokens[i] === ".") {
        read(".");
        read("size");
        read("(");
        read(")");
        return items.length;
      }
      read("[");
      const ix = parse(1);
      read("]");
      if (!Number.isInteger(ix) || ix < 0 || ix >= items.length)
        throw Error(
          "Index " +
            ix +
            " is outside the " +
            items.length +
            " available elements.",
        );
      return items[ix];
    }
    if (/^(0|[1-9]\d*)$/.test(name)) return Number(name);
    if (Object.hasOwn(values, name)) return values[name];
    throw Error(
      name ? "Check this name or operator — " + name : "Finish the expression.",
    );
  }
  function parse(min: number): number {
    let a = atom();
    while (Object.hasOwn(priority, tokens[i]) && priority[tokens[i]] >= min) {
      const op = tokens[i++],
        b = parse(priority[op] + 1);
      switch (op) {
        case "+":
          a += b;
          break;
        case "-":
          a -= b;
          break;
        case "*":
          a *= b;
          break;
        case "<":
          a = Number(a < b);
          break;
        case ">":
          a = Number(a > b);
          break;
        case "<=":
          a = Number(a <= b);
          break;
        case ">=":
          a = Number(a >= b);
          break;
        case "==":
          a = Number(a === b);
          break;
        case "!=":
          a = Number(a !== b);
          break;
      }
    }
    return a;
  }
  const result = parse(1);
  if (
    i !== tokens.length ||
    !Number.isSafeInteger(result) ||
    Math.abs(result) > 1e6
  )
    throw Error(
      "Use the small integers and operators shown. Leave off the semicolon.",
    );
  return result;
}
export function integers(raw: string) {
  if (!raw.trim()) return [];
  if (!/^\s*\d{1,3}(\s*,\s*\d{1,3})*\s*$/.test(raw) || raw.length > 100)
    throw Error("Enter small whole counts separated by commas.");
  return raw.split(",").map(Number);
}
export function scan(
  raw: string,
  test: string,
  increment: string,
  cpp = false,
) {
  const a = integers(raw);
  if (!cpp && /\.|\bcounts\b/.test(test))
    throw Error("Test i against the supplied length.");
  if (!cpp && increment.includes("."))
    throw Error("C receives the array and its length separately.");
  let total = 0;
  for (
    let i = 0;
    calculate(test, cpp ? { i } : { i, length: a.length }, cpp ? a : undefined);
    i++
  ) {
    if (i >= a.length)
      throw Error(
        "Index " + i + " is outside the " + a.length + " available elements.",
      );
    total += calculate(increment, { i }, a);
  }
  return String(total);
}
export function countWhere(raw: string, test: string, step: string) {
  let total = 0;
  for (const count of integers(raw)) {
    if (calculate(test, { count })) total += calculate(step, { count });
  }
  return String(total);
}
export function deliver(start: string, amounts: string, expression: string) {
  const rows = integers(start),
    changes = integers(amounts);
  if (rows.length !== 2 || changes.length < 2)
    throw Error("Supply two starting counts and at least two deliveries.");
  for (const [i, amount] of changes.entries()) {
    const n = i % 2;
    rows[n] = calculate(expression, {
      amount,
      stock: rows[n],
      "this.stock": rows[n],
    });
  }
  return rows.join(", ");
}
