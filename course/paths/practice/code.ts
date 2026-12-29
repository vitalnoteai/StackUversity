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
export function language(o: Subject, i: number) {
  const j = o.id.startsWith("t04") ? order(o) : 1,
    pattern = dialects[j - 1] || "print(@)";
  const snippet = (v: string) =>
    pattern.replace(
      "@",
      j === 16 ? v.replace("x", "$x") : j === 24 ? v.replace("x", "X") : v,
    );
  const [left, right] = pattern.split("@");
  const command = snippet("x + 2");

  const target = i === 2 ? [-4, 0, 3, 8] : [1, 2, 5];
  const parser: Action = (s, a, b, c, raw) => {
    const expr = raw.trim();
    must(
      expr.startsWith(left) && expr.endsWith(right),
      "Keep the exact output wrapper for " + o.name + ".",
    );
    const core = expr
      .slice(left.length, right ? -right.length : undefined)
      .trim();
    if (j === 16) must(core.startsWith("$x"), "PHP variables start with $.");
    if (j === 24) must(core.startsWith("X"), "Use the variable X.");
    const match = /^x\s*([+*-])\s*(-?\d+)(?:\s*([+-])\s*(\d+))?$/.exec(
      j === 16
        ? core.replace(/^\$x/, "x")
        : j === 24
          ? core.replace(/^X/, "x")
          : core,
    );
    must(
      match,
      "Use x followed by an arithmetic operator and integer. You can add or subtract a final constant.",
    );
    const [, op, y, sign, z] = match;
    const delta = (sign === "-" ? -1 : 1) * (z ? num(z) : 0);
    s.output = s.input.map(
      (x: number) =>
        (op === "+" ? x + num(y) : op === "-" ? x - num(y) : x * num(y)) +
        delta,
    );
    s.expression = core;
  };
  // The line parser accepts a complete expression, including the native wrapper.
  return lab(
    i,
    "Transform a series of test inputs",
    "expression.txt",
    { input: target, wrapper: snippet("x + 2") },
    "The workspace evaluates a restricted arithmetic expression for every x. Keep the shown wrapper. Use +, - or * with one integer and an optional final offset. This is an expression model, not a full compiler.",
    { [command + "…"]: parser },
    [
      [
        "Print x plus 2 for every input.",
        command,
        (s) => same(s.output, [3, 4, 7]),
        "",
      ],
      [
        "Repair the operator so the output is twice the input.",
        snippet("x * 2"),
        (s) => same(s.output, [2, 4, 10]),
        snippet("x + 2"),
      ],
      [
        "Write an expression that triples x and subtracts one. Include the negative and zero cases.",
        snippet("x * 3 - 1"),
        (s) => same(s.output, [-13, -1, 8, 23]),
      ],
    ],
    { wholeLine: true },
  );
}
export function literacy(o: Subject, i: number) {
  const j = order(o);
  const mode =
    j === 1
      ? "encoding"
      : [2, 7, 18, 20, 21, 22].includes(j)
        ? "indent"
        : [3, 4, 5, 6, 8, 9, 10].includes(j)
          ? "tokens"
          : "value";
  if (mode === "value") return language(o, i);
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
    "Use valid JSON. Double quotes mark strings. Square brackets keep a list in order. Braces contain key and value pairs.",
    {
      'parse ["A",2]…': (s, a, b, c, x) => {
        must(x.length < 240, "Keep this record short.");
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
        "Repair the stack imbalance. Use a saved x to double x.",
        "LOAD|PUSH|POPADD|STORE",
        (s) => same(s.writes, [8]) && !s.stack.length,
        "LOAD|POPADD|STORE",
      ],
      [
        "Store x, then compute x² + x using PUSH and POPADD. Leave the stack empty.",
        "LOAD|STORE|PUSH|MUL 7|POPADD|STORE",
        (s) => same(s.writes, [7, 56]) && !s.stack.length && s.used === true,
      ],
    ],
  );
}
export function test(o: Subject, i: number) {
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
