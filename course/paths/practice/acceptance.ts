import { sameOutput } from "../../output.ts";
import { incident } from "../labs.ts";
import { lab, must, same, type Subject, type Model } from "./machine.ts";

// Turn the original lesson's calculation into an executable acceptance test.
// Try both variants and each exposed control. Scenarios may ignore some inputs.
const display = (value: string | number) =>
  typeof value === "number" && !Number.isInteger(value)
    ? value.toFixed(4)
    : String(value);
function matches(expected: string | number, v: string) {
  if (typeof expected === "string") return expected === v;
  return (
    /^-?(?:\d+\.?\d*|\.\d+)$/.test(v) &&
    (Number.isInteger(expected)
      ? Number(v) === expected
      : Math.abs(Number(v) - expected) <= 0.0000500000001)
  );
}
function pair(o: Subject, i: number) {
  const seed = [...o.id].reduce((n, c) => n * 5 + c.charCodeAt(0), 0) + i * 23;
  const first = incident(o, i % 2, false, {
    n: 7 + (seed % 9),
    b: 2 + (seed % 5),
  });
  for (let t = 1; t <= 90; t++) {
    const next = incident(o, (i + Math.floor(t / 45)) % 2, false, {
      n: 7 + ((seed + t) % 9),
      b: 2 + ((seed + Math.floor(t / 9)) % 5),
    });
    const keys = Object.keys(first.expected).filter((k) =>
      Object.hasOwn(next.expected, k),
    );
    const key = keys.find(
      (k) => display(first.expected[k]) !== display(next.expected[k]),
    );
    if (key && first.input !== next.input) return { first, next, key };
  }
  throw Error("No distinct case for " + o.id);
}
export function acceptance(o: Subject, i: number, legacy = false): Model {
  const { first, next, key } = pair(o, i);
  const field = Object.keys(first.expected).find((k) => k !== key) ?? key;
  if (!legacy) {
    const sample = i === 2 ? next : first;
    const name = i === 1 ? field : key;
    const expected = sample.expected[name];
    const value = display(expected);
    return {
      stage: i,
      title: "Acceptance test · " + sample.title,
      file: o.id + ".spec",
      input: { input: sample.input, field: name, expected: value },
      task: "Give the result for " + name + ".",
      help: sample.rule + " " + sample.example,
      starter:
        i === 1
          ? Number.isFinite(Number(value))
            ? String(Number(value) + 1)
            : "missing"
          : "",
      example: value,
      normalize: (source) => {
        const text = source
          .split(/\r?\n/)
          .filter((l) => !l.trim().startsWith("#"))
          .join(" ")
          .trim();
        if (sameOutput(value, text)) return text;
        // Keep the earlier single-case worksheet as an optional input form.
        const parts = text.match(
          /^(?:case\s+[AB]\s+)?expect\s+(\S+)\s+(.+?)(?:\s+test)?$/,
        );
        return parts && parts[1] === name ? parts[2] : text;
      },
      wholeLine: true,
      commands: {
        "result …": (s, a, b, c, raw) => {
          s.output = raw;
        },
      },
      check: (s) =>
        typeof s.output === "string" &&
        (sameOutput(value, s.output) ||
          (typeof expected === "number" && matches(expected, s.output))),
    };
  }
  const a = display(first.expected[key]),
    b = display(next.expected[key]),
    c = display(first.expected[field]);
  const test = (n: string, k: string, v: string) =>
    "case " + n + "|expect " + k + " " + v + "|test";
  const runA = test("A", key, a),
    runB = test("B", key, b);
  const record = (k: string, v: string) => ({ field: k, value: v });
  const title = "Acceptance test · " + first.title;
  return lab(
    i,
    title,
    o.id + ".spec",
    {
      A: first.input,
      ...(i === 2 ? { B: next.input } : {}),
      fields: Object.keys(first.expected),
      tests: {},
    },
    first.rule +
      " Select a case, write an expectation for a field, then test it. Round fractional results to four decimals. Include units only if requested. Preserve text identifiers. " +
      first.example +
      (next.rule !== first.rule && i === 2 ? " For B, " + next.rule : ""),
    {
      "case A": (s, n) => {
        must(n === "A" || (i === 2 && n === "B"), "Select a visible case.");
        s.active = n;
        s.prediction = null;
      },
      ["expect " + key + " value…"]: (s, k, v, w, raw) => {
        must(s.active, "Select a case first.");
        must(
          s.fields.includes(k) && raw.length > k.length,
          "Use expect followed by a listed field and its predicted value.",
        );
        s.prediction = record(k, raw.slice(k.length).trim());
      },
      test: (s) => {
        must(s.prediction, "Write an expectation first.");
        const current = s.active === "A" ? first : next;
        const { field: k, value: v } = s.prediction;
        const index = Object.keys(current.expected).indexOf(k);
        must(
          index >= 0 && matches(current.expected[k], v),
          "Case " +
            s.active +
            " · " +
            k +
            " expected " +
            JSON.stringify(current.expected[k]) +
            ", you predicted " +
            JSON.stringify(v) +
            ". " +
            (current.hints[index] || current.rule),
        );
        s.tests = {
          ...s.tests,
          [s.active]: record(k, display(current.expected[k])),
        };
        s.prediction = null;
      },
    },
    [
      [
        "Write and run a passing test for " + key + " in case A.",
        runA,
        (s) => same(s.tests.A, record(key, a)),
      ],
      [
        "The test uses a stale expectation. Repair " +
          field +
          " for case A without changing the input.",
        test("A", field, c),
        (s) => same(s.tests.A, record(field, c)),
        test(
          "A",
          field,
          Number.isFinite(Number(c)) ? String(Number(c) + 1) : "missing",
        ),
      ],
      [
        "Write two passing tests for " +
          key +
          ", one for each case. Explain which difference changes the result.",
        runA + "|" + runB,
        (s) =>
          same(s.tests.A, record(key, a)) && same(s.tests.B, record(key, b)),
      ],
    ],
  );
}
