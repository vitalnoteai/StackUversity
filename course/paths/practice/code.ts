import { compile } from "./expression.ts";
import {
  lab,
  must,
  num,
  one,
  series,
  round,
  sum,
  order,
  same,
  type Subject,
  type Model,
  type State,
  type Action,
} from "./machine.ts";

const dialects = [
  "print(@)",
  "console.log(@);",
  "console.log(@);",
  "",
  "",
  "",
  "System.out.println(@);",
  'printf("%d", @);',
  "std::cout << @;",
  "Console.WriteLine(@);",
  'println!("{}", @);',
  "fmt.Println(@)",
  "print(@)",
  "println(@)",
  "print(@);",
  "echo @;",
  "puts @",
  "print(@)",
  "println(@)",
  "disp(@);",
  "println(@)",
  "print (@)",
  "IO.inspect(@)",
  'io:format("~p", [@]).',
  "print(@)",
  'std.debug.print("{}", .{@});',
  "",
  "",
  "",
  "(print @)",
  "return @;",
  "assign out = @;",
  "out <= @;",
];
export function language(o: Subject, i: number, legacy = false) {
  const j = o.id.startsWith("t04") ? order(o) : 1,
    pattern = dialects[j - 1] || "print(@)";
  const snippet = (v: string) =>
    pattern.replace(
      "@",
      j === 16 ? v.replace("x", "$x") : j === 24 ? v.replace("x", "X") : v,
    );
  const command = snippet("x + 2");
  const target = legacy
    ? i === 2
      ? [-4, 0, 3, 8]
      : [1, 2, 5]
    : [[1], [5], [-4]][i];
  const expected = target.map((x) =>
    i === 0 ? x + 2 : i === 1 ? x * 2 : x * 3 - 1,
  );
  const engine = j === 1 ? "Python" : j === 2 ? "JavaScript" : undefined;
  // Tokenize only the fixed display wrapper. Let the bounded expression
  // evaluator handle grouping, reordered terms and alternative arithmetic.
  const wrapper = new RegExp(
    "^" +
      (pattern.replace(/;$/, "").match(/"[^"]*"|\w+|<<|::|<=|\S/g) ?? [])
        .map((t) =>
          t === "@" ? "(.+?)" : t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        )
        .join("\\s*") +
      "$",
  );
  const parser: Action = (s, a, b, c, raw) => {
    if (!legacy) must(!s.output, "Give one result per input.");
    const expression = raw.trim().replace(/;$/, "").trim();
    const core = (wrapper.exec(expression)?.[1] ?? expression).trim();
    const code =
      j === 16
        ? core.replace(/\$x\b/g, "x")
        : j === 24
          ? core.replace(/\bX\b/g, "x")
          : core;
    const evaluate = compile(code, ["x"], false);
    s.output = s.input.map((x: number) => evaluate({ x }));
    s.expression = core;
  };
  return lab(
    i,
    legacy ? "Transform a series of test inputs" : "Transform a value",
    "expression.txt",
    { input: target, wrapper: snippet("x + 2") },
    engine
      ? "The runner supplies x. Print the result, define solve(x) or enter arithmetic directly."
      : "Enter an arithmetic expression using x. The example output wrapper is optional. This local model evaluates arithmetic, including parentheses.",
    { [command + "…"]: parser },
    [
      ["Print x plus 2.", command, (s) => same(s.output, expected), ""],
      [
        "Make the output twice the input.",
        snippet("x * 2"),
        (s) => same(s.output, expected),
        snippet("x + 2"),
      ],
      [
        "Triple x and subtract one.",
        snippet("x * 3 - 1"),
        (s) => same(s.output, expected),
      ],
    ],
    {
      wholeLine: true,
      normalize: legacy
        ? undefined
        : (source) =>
            source
              .split(/\r?\n/)
              .filter((row) => !row.trimStart().startsWith("#"))
              .join(" "),
      runtime: engine && !legacy ? { engine, expected } : undefined,
    },
  );
}
export function literacy(o: Subject, i: number, legacy = false) {
  const j = order(o);
  const mode =
    j === 1
      ? "encoding"
      : [2, 7, 18, 20, 21, 22].includes(j)
        ? "indent"
        : [3, 4, 5, 6, 8, 9, 10].includes(j)
          ? "tokens"
          : "value";
  if (mode === "value") return language(o, i, legacy);
  if (mode === "encoding")
    return lab(
      i,
      "Inspect a UTF-8 buffer",
      "strings.txt",
      { text: "", bytes: [], characters: 0 },
      "Type text after write. The preview uses a real UTF-8 encoder. é needs two bytes and ☀ needs three.",
      {
        "write A…": (s, a, b, c, x) => {
          s.text = x;
          s.characters = Array.from(x).length;
          s.bytes = [...new TextEncoder().encode(x)];
        },
        "append é…": (s, a, b, c, x) => {
          s.text += x;
          s.characters = Array.from(s.text).length;
          s.bytes = [...new TextEncoder().encode(s.text)];
        },
      },
      [
        [
          "Write A followed by é.",
          "write Aé",
          (s) => s.text === "Aé" && s.bytes.length === 3,
        ],
        [
          "Keep the accent and fit exactly four bytes with three characters.",
          "write AAé",
          (s) =>
            s.text.includes("é") && s.bytes.length === 4 && s.characters === 3,
          "write AAAé",
        ],
        [
          "Build a three-character, six-byte label containing ☀ and é.",
          "write A|append é|append ☀",
          (s) =>
            s.characters === 3 &&
            s.bytes.length === 6 &&
            s.text.includes("☀") &&
            s.text.includes("é"),
        ],
      ],
    );
  if (mode === "indent" && !legacy) {
    const ready = i !== 1;
    return lab(
      i,
      "Trace a conditional block",
      "block.plan",
      { ready, inside: false, output: [] },
      "if-ready starts a conditional block. dedent ends it. emit writes one word. Only the supplied ready value runs.",
      {
        "if-ready": (s) => {
          s.inside = true;
        },
        dedent: (s) => {
          s.inside = false;
        },
        "emit go": (s, word) => {
          if (!s.inside || s.ready) s.output = [...s.output, word];
        },
      },
      [
        [
          "When ready is true, emit go.",
          "if-ready|emit go",
          (s) => same(s.output, ["go"]),
        ],
        [
          "When ready is false, emit just done.",
          "if-ready|emit go|dedent|emit done",
          (s) => same(s.output, ["done"]),
          "if-ready|emit go|emit done",
        ],
        [
          "When ready is true, emit start, check, send and end in that order.",
          "emit start|if-ready|emit check|emit send|dedent|emit end",
          (s) => same(s.output, ["start", "check", "send", "end"]),
        ],
      ],
    );
  }
  if (mode === "indent")
    return lab(
      i,
      "Trace a conditional block",
      "block.plan",
      { whenTrue: [], whenFalse: [], inside: false },
      "if-ready starts the indented block. dedent returns to the outer scope. emit writes one word. Both runs are evaluated.",
      {
        "if-ready": (s) => {
          s.inside = true;
        },
        dedent: (s) => {
          s.inside = false;
        },
        "emit go": (s, a) => {
          s.whenTrue = [...s.whenTrue, a];
          if (!s.inside) s.whenFalse = [...s.whenFalse, a];
        },
      },
      [
        [
          "Emit go only when ready.",
          "if-ready|emit go",
          (s) => same(s.whenTrue, ["go"]) && !s.whenFalse.length,
        ],
        [
          "Ensure done prints even when not ready. Keep go conditional.",
          "if-ready|emit go|dedent|emit done",
          (s) =>
            same(s.whenTrue, ["go", "done"]) && same(s.whenFalse, ["done"]),
          "if-ready|emit go|emit done",
        ],
        [
          "Always print start and end. Insert check and send between them only when ready.",
          "emit start|if-ready|emit check|emit send|dedent|emit end",
          (s) =>
            same(s.whenTrue, ["start", "check", "send", "end"]) &&
            same(s.whenFalse, ["start", "end"]),
        ],
      ],
    );
  return lab(
    i,
    "Parse a data literal",
    "input.json",
    { value: null },
    "Enter JSON directly or after parse. Double quotes mark strings. Square brackets keep a list in order. Braces contain key and value pairs.",
    {
      'parse ["A",2]…': (s, a, b, c, x) => {
        if (legacy) must(x.length < 240, "Keep this record short.");
        try {
          s.value = JSON.parse(x);
        } catch {
          throw Error("Check closing brackets, double quotes and commas.");
        }
      },
    },
    [
      [
        "Create an array with text A followed by the number 2.",
        'parse ["A",2]',
        (s) => same(s.value, ["A", 2]),
      ],
      [
        "Repair the object. Keep id as text 02 and active as a boolean.",
        'parse {"id":"02","active":true}',
        (s) => s.value?.id === "02" && s.value?.active === true,
        'parse {"id":2,"active":"true"}',
      ],
      [
        "Build a jobs array inside an object. Include two objects with numeric id fields 1 then 2.",
        'parse {"jobs":[{"id":1},{"id":2}]}',
        (s) => same(s.value?.jobs, [{ id: 1 }, { id: 2 }]),
      ],
    ],
    legacy
      ? {}
      : {
          normalize(source) {
            const data = source
              .split(/\r?\n/)
              .filter((line) => !line.trim().startsWith("#"))
              .join(" ")
              .trim();
            return /^parse\s/.test(data) ? data : "parse " + data;
          },
        },
  );
}
export function vm(o: Subject, i: number) {
  return lab(
    i,
    "Step through a register program",
    "main.asm",
    { x: i === 2 ? 7 : 4, register: 0, stack: [], writes: [] },
    "LOAD reads x. PUSH saves a copy. ADD and MUL take an integer. POPADD adds the top saved value and removes it. STORE records a result.",
    {
      LOAD: (s) => {
        s.register = s.x;
      },
      PUSH: (s) => {
        s.used = true;
        s.stack = [...s.stack, s.register];
      },
      "ADD 2": (s, a) => {
        s.register += num(a, -20, 20);
      },
      "MUL 2": (s, a) => {
        s.register *= num(a, -20, 20);
      },
      POPADD: (s) => {
        must(s.stack.length, "Push before consuming a stack value.");
        s.register += s.stack.at(-1);
        s.stack = s.stack.slice(0, -1);
      },
      STORE: (s) => {
        s.writes = [...s.writes, s.register];
      },
    },
    [
      [
        "Load x and store x + 2.",
        "LOAD|ADD 2|STORE",
        (s) => same(s.writes, [6]),
      ],
      [
        "Double x and leave the stack empty.",
        "LOAD|PUSH|POPADD|STORE",
        (s) => same(s.writes, [8]) && !s.stack.length,
        "LOAD|POPADD|STORE",
      ],
      [
        "Store x and then x² + x. Leave the stack empty.",
        "LOAD|STORE|PUSH|MUL 7|POPADD|STORE",
        (s) => same(s.writes, [7, 56]) && !s.stack.length,
      ],
    ],
  );
}
export function test(o: Subject, i: number, legacy = false): Model {
  if (!legacy) {
    const input = [8, 0, 13][i],
      limit = i === 2 ? 12 : 8;
    const expected = input <= limit ? "accept" : "reject";
    return {
      stage: i,
      title: "Check a boundary",
      file: "cases.spec",
      input: { input, limit, expected },
      task: "Return the decision for " + input + " at limit " + limit + ".",
      help: "A valid value lies between zero and the limit, inclusive. Give accept or reject.",
      starter: i === 1 ? "reject" : "",
      example: expected,
      normalize: (text) => {
        const source = text
          .split(/\r?\n/)
          .filter((l) => !l.trim().startsWith("#"))
          .join(" ")
          .trim();
        const line = /^case\s+(\S+)\s+(\S+)$/.exec(source);
        return line && Number(line[1]) === input ? line[2] : source;
      },
      wholeLine: true,
      commands: {
        "decision …": (s, a, b, c, raw) => {
          s.decision = raw;
        },
      },
      check: (s) => s.decision === expected,
    };
  }
  return lab(
    i,
    "Write a discriminating test suite",
    "cases.spec",
    {
      limit: i === 2 ? 12 : 8,
      contract: "accept values from 0 through limit inclusive",
      cases: [],
      killed: [],
    },
    "Each case verifies the specification before testing mutants. Upper rejects equality, lower rejects zero, overflow accepts limit+1 and negative accepts -1.",
    {
      "case 8 accept": (s, a, b) => {
        const x = num(a),
          expected = one(b, "accept reject") === "accept";
        must(
          (x >= 0 && x <= s.limit) === expected,
          "The test contradicts the stated contract.",
        );
        s.cases = [...s.cases, x];
        const tags = [0, s.limit, s.limit + 1, -1]
          .map((n, k) =>
            n === x ? ["lower", "upper", "overflow", "negative"][k] : null,
          )
          .filter(Boolean);
        s.killed = Array.from(new Set([...s.killed, ...tags]));
      },
    },
    [
      [
        "Expose the upper boundary mutant with a passing case.",
        "case 8 accept",
        (s) => s.killed.includes("upper"),
      ],
      [
        "Correct the expected outcome and kill both equality mutants.",
        "case 0 accept|case 8 accept",
        (s) => s.killed.includes("lower") && s.killed.includes("upper"),
        "case 0 reject|case 8 accept",
      ],
      [
        "With the changed limit, kill all four mutants in exactly four tests.",
        "case 0 accept|case 12 accept|case -1 reject|case 13 reject",
        (s) => s.killed.length === 4 && s.cases.length === 4,
      ],
    ],
  );
}
export function staticCheck(o: Subject, i: number) {
  return lab(
    i,
    "Narrow types before access",
    "types.plan",
    { type: "string | null", errors: [], reads: 0 },
    "A guard removes null on the current path. A new input invalidates the guard. Each read records a diagnostic if the value is nullable.",
    {
      "input text": (s, a) => {
        s.type =
          one(a, "text count") === "text" ? "string | null" : "number | null";
        s.newValue = true;
      },
      guard: (s) => {
        s.type = s.type.split(" ")[0];
      },
      length: (s) => {
        if (s.type !== "string")
          s.errors = [...s.errors, "length requires string"];
        else s.reads++;
      },
      increment: (s) => {
        if (s.type !== "number")
          s.errors = [...s.errors, "increment requires number"];
        else s.increments = (s.increments || 0) + 1;
      },
    },
    [
      [
        "Narrow the text and read its length.",
        "guard|length",
        (s) => !s.errors.length && s.reads === 1,
      ],
      [
        "Repair the invalid access after reassignment.",
        "guard|input count|guard|increment",
        (s) => s.increments === 1 && !s.errors.length,
        "guard|input count|length",
      ],
      [
        "Read the original length, increment a count and read fresh text without a diagnostic.",
        "guard|length|input count|guard|increment|input text|guard|length",
        (s) =>
          s.reads === 2 &&
          s.increments === 1 &&
          s.type === "string" &&
          !s.errors.length,
      ],
    ],
  );
}
