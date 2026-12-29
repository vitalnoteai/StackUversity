import { contracts } from "./contracts.ts";
import { compile, variables } from "./expression.ts";
import { must, same, type Subject, type Model } from "./machine.ts";
import { guide } from "../guide.ts";
type Row = Record<string, number>;
const rules = new Map<
  string,
  { codes: string; goal: string; formula: string }
>();
for (const [board, text] of Object.entries(contracts))
  text
    .trim()
    .split("\n")
    .forEach((line, k) => {
      const j = line.indexOf(" "),
        h = line.indexOf("|");
      must(j > 0 && h > j, "Invalid course rule " + board);
      const id =
        board === "defense"
          ? board
          : board + "-" + String(k + 1).padStart(2, "0");
      rules.set(id, {
        codes: line.slice(0, j),
        goal: line.slice(j + 1, h),
        formula: line.slice(h + 1),
      });
    });
export function contract(o: Subject) {
  const record = rules.get(o.id);
  must(record, "Missing contract " + o.id);
  return record;
}
const binary = (k: string) => /^[A-Z]/.test(k);
// Keep every displayed example, hidden check and learner intervention in the same domain.
type Range = [number, number];
const domains: Record<string, Record<string, Range>> = {};
function bound(id: string, names: string, min = 1, max = 10000) {
  const bounds = (domains[id] ??= {});
  for (const key of names.split(" ")) bounds[key] = [min, max];
}
for (const [id, keys] of Object.entries({
  "t02-19": "width",
  "t04-19": "leftRows rightColumns",
  "t09-02": "port forwarded",
  "t09-06": "frame width",
  "t09-08": "viewport breakpoint",
  "t09-09": "viewport cutoff",
  "t09-20": "port input",
  "t10-09": "width medium",
  "t10-20": "pixels",
  "t12-12": "pageSize",
  "t13-21": "reference",
  "t17-07": "port bound",
  "t19-06": "inches dpi",
  "t19-14": "alpha beta",
  "t19-15": "chains iterations",
  "t20-10": "devices localBatch accumulation",
  "t20-20": "minBatch batch maxBatch",
  "t21-12": "port clientPort",
  "t21-21": "length width stride",
  "t21-27": "size dimension",
  "t22-13": "width height",
  "t22-20": "oldHeight newWidth oldWidth",
  "t22-21": "width",
  "t22-29": "width height ratioWidth ratioHeight",
  "t22-31": "width height factor",
  "t22-34": "fps",
  "t22-36": "fps",
  "t22-39": "workers envs fragment",
  "t22-42": "scenes sensors channels",
  "x06-03": "kernel stride length",
  "x06-07": "heads layers",
  "x06-13": "experts topK",
  "x06-17": "batch length",
}))
  bound(id, keys);
for (const [id, keys] of Object.entries({
  "t18-23": "cutoff",
  "t19-09": "sensitivity specificity",
  "t19-10": "rate",
  "t20-01": "rate",
  "t20-05": "momentum",
  "t20-23": "weight",
  "t21-28": "alpha",
  "t21-36": "confidence minimum",
  "t22-16": "share",
  "t22-21": "percent",
  "t22-22": "confidence minimum",
  "t22-37": "discount",
  "t23-22": "first second",
  "x01-27": "confidence floorValue",
  "x05-08": "p q",
  "x05-11": "step",
  "x05-18": "prob",
  "x06-05": "gate",
  "x06-11": "rate",
  "x06-15": "weight",
  "x06-16": "discount",
  "x06-17": "maskPercent",
  "x06-20": "outer",
  "x06-21": "confidence threshold",
  "x07-16": "chance",
  "x09-06": "lossRate",
}))
  bound(id, keys, 0, 100);
bound("t01-07", "last first", 0, 255);
bound("t11-18", "status declared", 100, 599);
bound("t11-20", "status expected", 100, 599);
bound("t18-23", "bucket", 0, 99);
bound("t22-16", "bucket", 0, 99);
bound("t22-19", "red green blue", 0, 255);
bound("t24-01", "year fromYear toYear", 1500, 2100);
bound("t24-08", "onlineYear reference", 1500, 2100);
bound("t19-12", "prior", 0, 1);
bound("t10-10", "left right offset", 0, 12);
function domain(id: string, k: string): Range {
  return domains[id]?.[k] ?? [0, binary(k) ? 1 : 10000];
}
function allowed(id: string, v: Row) {
  if (
    v.minimum > v.maximum ||
    v.lower > v.upper ||
    v.minBatch > v.maxBatch ||
    v.fromYear > v.toYear
  )
    return false;
  switch (id) {
    case "t19-15":
      return v.warmup < v.iterations;
    case "t19-23":
      return v.groupMin <= v.groupMax;
    case "t21-21":
      return v.stride <= v.width;
    case "t21-35":
      return v.empty <= v.rows * v.columns;
    case "t22-31":
      return v.width >= v.factor && v.height >= v.factor;
    case "t20-20":
      return v.minBatch <= v.maxBatch;
    case "x07-10":
      return v.failed <= v.replicas;
    case "x01-20":
      return v.rows >= 2 && v.total >= v.duplicate;

    case "t02-04":
      return v.length !== 0;
    case "t02-05":
      return v.closed <= v.opened;
    case "t02-10":
      return v.commas >= v.Trailing;
    case "t03-11":
      return v.files >= v.mounted + v.exported;
    case "t04-06":
      return v.rows >= v.nullValues + v.missingKeys;
    case "t04-07":
      return v.endIndex >= v.beginIndex;
    case "t04-20":
      return v.row >= 1 && v.column >= 1 && v.row <= v.rows;
    case "t04-25":
      return v.bound >= v.start;
    case "t05-01":
      return v.changed >= v.staged;
    case "t05-04":
      return v.modified >= v.selected;
    case "t06-10":
      return v.phase >= 1;
    case "t06-20":
      return v.duplicate <= v.vendor;
    case "t06-22":
      return v.common <= Math.min(v.direct, v.transitive);
    case "t08-21":
      return v.fixed <= v.failures;
    case "t10-24":
      return v.elapsed <= v.duration;
    case "t11-10":
      return v.rejected <= v.submitted;
    case "t11-25":
      return v.path >= v.matched;
    case "t12-02":
      return v.matched >= v.unchanged;

    case "t12-03":
      return v.debit <= v.initial;
    case "t13-01":
      return v.completed <= v.items;
    case "t13-17":
      return v.sides >= 3;
    case "t13-21":
      return v.raw <= v.maxCode;
    case "t15-04":
      return v.after >= v.before;
    case "t15-31":
      return v.covered <= v.possible;
    case "t16-19":
      return v.markers >= v.allowlisted;
    case "t18-17":
      return v.duration >= v.firstChild + v.secondChild;
    case "t18-20":
      return v.errors <= v.requests;
    case "t19-03":
      return v.rows >= v.matching;
    case "t19-09":
      return v.sensitivity <= 100 && v.specificity <= 100;
    case "t19-12":
      return v.earlierSum <= v.earlierCount;
    case "t21-06":
      return v.relevantFound <= v.relevantTotal;
    case "t21-31":
      return v.dot <= v.normA * v.normB;
    case "t22-01":
      return v.total > v.skipped && v.passed <= v.total - v.skipped;
    case "t22-04":
      return v.supported <= v.claims;
    case "t22-07":
      return v.parent >= v.child;
    case "t22-09":
      return v.both <= Math.min(v.errors, v.slow);
    case "t22-23":
      return v.overlap <= Math.min(v.first, v.second);
    case "t22-30":
      return v.selected >= v.protectedInside;
    case "t22-40":
      return v.agents * v.cycles >= v.skipped;
    case "t22-44":
      return v.population + v.births >= v.deaths;
    case "t23-09":
      return v.hotSamples <= v.allSamples;
    case "t23-10":
      return v.overlap <= Math.min(v.durationA, v.durationB);
    case "t23-14":
      return v.successors >= v.seen;
    case "t23-23":
      return v.nodes >= 2 && 2 * v.edges <= v.nodes * (v.nodes - 1);
    case "t23-30":
      return v.shared <= Math.min(v.graphA, v.graphB);
    case "t24-02":
      return v.overlap <= Math.min(v.references, v.citations);
    case "t24-13":
      return v.shared <= Math.min(v.first, v.second);
    case "t24-15":
      return v.shared <= Math.min(v.leftFiles, v.rightFiles);
    case "t24-16":
      return v.existing + v.imported >= v.duplicates;
    case "t24-18":
      return v.cited >= v.resolved;
    case "t24-20":
      return v.pages >= v.drafts;
    case "x01-01":
      return v.paidRows >= v.repeatedPaid;
    case "x01-07":
      return v.correct <= v.examples;
    case "x01-12":
      return v.lines > v.blanks;
    case "x01-24":
      return v.grounded <= v.verifiable;
    case "x02-09":
      return v.changed >= v.addedReviewed + v.removedReviewed;
    case "x02-12":
      return v.covered <= v.requirements;
    case "x03-04":
      return v.tipIndex >= v.baseIndex;
    case "x03-10":
      return v.commits >= v.squashed + v.dropped;
    case "x04-14":
      return v.old >= v.newTime;
    case "x05-03":
      return v.both <= Math.min(v.first, v.second);
    case "x05-14":
      return v.degreeSum % 2 === 0;
    case "x06-19":
      return v.allWeights >= v.frozen * v.perLayer;
    case "x08-01":
      return v.before + v.saved >= v.moved;
    case "x09-02":
      return v.searched <= v.planned;
    default:
      return true;
  }
}
function create(o: Subject, stage: number) {
  const { formula, goal } = contract(o),
    keys = variables(formula),
    fn = compile(formula, keys);
  let seed = [...o.id].reduce(
    (x, c) => (x * 31 + c.charCodeAt(0)) >>> 0,
    131 * stage + 1,
  );
  function next() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const pool: Row[] = [];
  const seen = new Set<string>();
  function valid(row: Row) {
    if (
      !allowed(o.id, row) ||
      keys.some((k) => {
        const [low, high] = domain(o.id, k);
        return row[k] < low || row[k] > high;
      })
    )
      return false;
    try {
      fn(row);
      return true;
    } catch {
      return false;
    }
  }
  function add(row: Row) {
    const id = keys.map((k) => row[k]).join(",");
    if (!seen.has(id) && valid(row)) {
      pool.push(row);
      seen.add(id);
    }
  }
  for (let i = 0; i < 180 && pool.length < 54; i++) {
    const n = i < 6 ? i : i % 11;
    const row = Object.fromEntries(
      keys.map((k, j) => {
        const value = binary(k)
          ? i < 6
            ? (i >> j) & 1
            : +(next() > 0.5)
          : i < 6
            ? n
            : i % 4 === 0
              ? n
              : Math.floor(next() * 13);
        const [low, high] = domain(o.id, k);
        if (low === 100)
          return [
            k,
            [200, 201, 204, 400, 404, 500, 401, 403, 409, 422, 429, 502, 503][
              value
            ],
          ];
        if (low === 1500) return [k, 2014 + value];
        if (high === 100 && i > 6 && i % 3 === 0)
          return [k, Math.min(100, value * 10)];
        return [k, Math.min(high, low + value)];
      }),
    );
    add(row);
  }
  if (keys.every(binary))
    for (let i = 0; i < 2 ** keys.length; i++)
      add(Object.fromEntries(keys.map((k, j) => [k, (i >> j) & 1])));
  // Include a matched control and intervention, differing in exactly one input.
  let control: Row | undefined, changed: Row | undefined;
  scan: for (const row of pool.slice().reverse()) {
    for (const key of keys) {
      for (const n of binary(key)
        ? [1, 0]
        : [2, 5, 0, 1, 8, 11, 200, 404, 2014, 2026]) {
        const alt = { ...row, [key]: n };
        if (valid(alt) && fn(alt) !== fn(row)) {
          control = row;
          changed = alt;
          break scan;
        }
      }
    }
  }
  // For gated comparisons, anchor the first exercise at the inclusive or
  // exclusive edge. Keep the flag active while the quantity changes.
  const boundaries: Record<string, [Row, Row]> = {
    "t11-16": [
      { Open: 1, buffered: 7, message: 9, limit: 16 },
      { Open: 1, buffered: 7, message: 9, limit: 15 },
    ],
    "x01-03": [
      { Relevant: 1, passage: 4, history: 11, capacity: 15 },
      { Relevant: 1, passage: 4, history: 11, capacity: 14 },
    ],
    "x08-12": [
      { Novel: 1, AlternativeTested: 1, best: 12, score: 12 },
      { Novel: 1, AlternativeTested: 1, best: 12, score: 13 },
    ],
  };
  const boundary = boundaries[o.id];
  if (boundary) {
    add(boundary[0]);
    add(boundary[1]);
    if (stage === 0) [control, changed] = boundary;
  }
  must(control && changed, "No contrast " + o.id);
  add(control);
  add(changed);
  // Challenge the rule beyond the small worked inputs. Probe both sides of literal thresholds.
  const limits = [
    ...new Set([13, 31, 100, ...(formula.match(/\b\d+\b/g) || []).map(Number)]),
  ].filter((n) => n > 0 && n < 10000);
  for (const key of keys.filter((k) => !binary(k)))
    for (const n of limits) {
      for (const value of [n - 1, n, n + 1]) add({ ...control, [key]: value });
    }
  // Check exact fits alongside both adjacent outcomes, including gated sums.
  if (o.id === "t11-16") {
    for (const Open of [0, 1])
      for (const limit of [15, 16, 17])
        add({ Open, buffered: 7, message: 9, limit });
  }
  const op: Record<string, string> = {
    ">=": ">",
    "<=": "<",
    ">": ">=",
    "<": "<=",
    "==": "!=",
    "!=": "==",
    "&&": "||",
    "||": "&&",
    "*": "+",
    "+": "-",
    "-": "+",
    "/": "*",
    "%": "+",
    min: "max",
    max: "min",
    floor: "ceil",
    ceil: "floor",
    "!": "",
    abs: "trunc",
  };
  let faulty = "",
    decisive: Row | undefined;
  for (const match of formula.matchAll(
    />=|<=|==|!=|&&|\|\||[+*/%<>!-]|\b(?:min|max|floor|ceil|abs)\b/g,
  )) {
    const candidate =
      formula.slice(0, match.index) +
      op[match[0]] +
      formula.slice(match.index! + match[0].length);
    try {
      const wrong = compile(candidate, keys);
      const differs = pool.filter((x) => fn(x) !== wrong(x));
      if (differs.length) {
        faulty = candidate;
        decisive = differs[0];
        break;
      }
    } catch {}
  }
  if (
    !decisive &&
    formula.startsWith("choose(") &&
    formula.split(",").length === 3
  ) {
    const [a, b, c] = formula.slice(7, -1).split(",");
    faulty = "choose(" + [a, c, b].join(",") + ")";
    const bad = compile(faulty, keys);
    decisive = pool.find((x) => bad(x) !== fn(x));
  }
  if (!decisive) {
    faulty = "(" + formula + ") + 1";
    decisive = control;
  }
  // In the guided build, vary only one control. The repair must generalize to
  // every field and preserve a concrete regression case that distinguishes the bug.
  let reference = formula,
    scenario = goal;
  if (stage === 0) {
    const fixed =
      keys.length === 1
        ? keys
        : keys.filter((k) => control![k] === changed![k]);
    reference = formula.replace(/[A-Za-z][A-Za-z0-9_]*/g, (k) =>
      fixed.includes(k) ? String(control![k]) : k,
    );
    scenario =
      goal +
      ". For this first build, fix " +
      fixed.map((k) => k + " = " + control![k]).join(", ") +
      ". " +
      (keys.length === 1
        ? "Calculate this single case"
        : "Keep the remaining field variable");
    for (const name of keys.filter((k) => !fixed.includes(k) && !binary(k))) {
      const [lo, hi] = domain(o.id, name);
      // Sweep interior values and both sides of each fixed operand. An exact
      // fit must differ from a strict inequality even far from either endpoint.
      for (let value = lo; value <= Math.min(hi, lo + 128); value++)
        add({ ...control, [name]: value });
      for (const value of [
        ...fixed.flatMap((k) => [
          control![k] - 1,
          control![k],
          control![k] + 1,
        ]),
        control[name] - 1,
        control[name] + 1,
        changed[name] - 1,
        changed[name] + 1,
        hi,
      ])
        add({ ...control, [name]: value });
    }
    const focused = pool.filter((r) =>
      fixed.every((k) => control![k] === r[k]),
    );
    pool.splice(0, pool.length, ...focused);
    decisive = control;
  }
  const visible = [
    decisive,
    pool.find((r) => fn(r) !== fn(decisive!)) ?? control,
    pool[Math.floor(pool.length / 2)],
  ].filter((x, i, a) => a.indexOf(x) === i);
  const rows = visible.map((row) => [...keys.map((k) => row[k]), fn(row)]);
  const tests = pool.map((row) => [row, fn(row)] as const);
  return {
    keys,
    formula: reference,
    goal: scenario,
    decisive,
    rows,
    tests,
    faulty,
    control,
    changed,
    fn,
    valid,
  };
}
type SetUp = ReturnType<typeof create>;
const cache = new Map<string, SetUp>();
function setup(o: Subject, stage: number) {
  const key = o.id + stage;
  if (!cache.has(key)) {
    if (cache.size >= 140) cache.delete(cache.keys().next().value!);
    cache.set(key, create(o, stage));
  }
  return cache.get(key)!;
}
// Accept a bare expression, including an optional output wrapper, as well
// as the earlier "rule … / run" worksheet. Only the displayed row is graded.
function normalizeRule(text: string) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.split("#")[0].trim())
    .filter(Boolean);
  // Saved worksheets can have predictions after the run. These are notes
  // about other inputs, never part of the displayed calculation.
  const run = lines.indexOf("run");
  if (
    run >= 0 &&
    lines
      .slice(run + 1)
      .every((line) =>
        /^trial\s+\d+(?:\s*,\s*\d+)*\s*=\s*-?(?:\d+\.?\d*|\.\d+)$/.test(line),
      )
  )
    lines.splice(run);
  const expression = lines
    .join(" ")
    .replace(/^rule\b\s*/, "")
    .replace(/;\s*$/, "")
    .replace(/^return\s+/, "")
    .replace(/^print\s*\((.*)\)$/, "$1");
  return "rule " + expression + "\nrun";
}
export function design(o: Subject, stage: number, legacy = false): Model {
  const g = guide(o),
    {
      keys,
      formula,
      goal,
      decisive,
      rows: allRows,
      tests: allTests,
      faulty,
      control,
      changed,
      fn,
      valid,
    } = setup(o, stage);
  const sample = stage === 2 ? changed : decisive;
  const tests = legacy ? allTests : [[sample, fn(sample)] as const];
  const rows = legacy ? allRows : [[...keys.map((k) => sample[k]), fn(sample)]];
  const values = (r: Row) => keys.map((k) => r[k]).join(",");
  const probe = (row: Row) => "trial " + values(row) + " = " + fn(row);
  const script = "rule " + formula + "\nrun";
  const input = {
    fields: keys,
    bounds: domains[o.id] ?? {},
    examples: legacy && stage === 2 ? [] : rows,
    experiments: [],
  };
  const operators = Array.from(
    new Set(
      formula.match(/\b(?:choose|min|max|ceil|floor|abs|pow|log2|trunc)\b/g) ||
        [],
    ),
  );
  const info: Record<string, string> = {
    min: "min(a,b) picks the smaller value",
    max: "max(a,b) picks the larger",
    abs: "abs(x) removes the sign",
    choose: "choose(test,yes,no) selects a value",
    pow: "pow(x,n) raises x to power n",
    log2: "log2(x) counts bits for a uniform alphabet",
    floor: "floor(x) rounds down",
    ceil: "ceil(x) rounds up",
    trunc: "trunc(x) discards the fraction",
  };
  return {
    stage,
    file: o.id + ".rule",
    cases: tests,
    normalize: legacy ? undefined : normalizeRule,
    title: g.steps[1] + " · " + g.steps[2],
    input,
    task: !legacy
      ? goal.split(". For this first build, fix ")[0] +
        ". Calculate the result for this input."
      : goal +
        ". " +
        [
          "Write a rule and run it on the guided input.",
          "All fields may now change. Fix the rule and add one predicted trial that would have failed with the broken starter. The first example exposes the defect.",
          "Develop the rule from scratch. Design two trials changing just one input so the outcome changes. Predict both results before testing.",
        ][stage],
    help:
      "The columns are " +
      keys.join(", ") +
      ". " +
      (keys.some(binary)
        ? "Capitalized fields are flags (1 yes, 0 no). "
        : "") +
      "Use whole, nonnegative inputs. Results can be signed. Round to four decimals. " +
      Object.entries(input.bounds)
        .map(([k, [lo, hi]]) => k + " " + lo + "–" + hi + ". ")
        .join("") +
      operators.map((k) => info[k] + ".").join(" "),
    commands: {
      ["rule " + keys[0] + "…"]: (s, a, b, c, raw) => {
        must(!s.rule, "Keep a single rule. Edit its expression in place.");
        compile(raw, keys);
        s.rule = raw;
      },
      run: (s) => {
        must(s.rule, "Define the rule before running it.");
        const evaluate = compile(s.rule, keys);
        const first = tests.find(([r, v]) => evaluate(r) !== v);
        s.tested = first ? tests.indexOf(first) + 1 : tests.length;
        s.passed = !first;
        if (first) {
          s.counterexample = {
            ...first[0],
            ...(legacy ? { expected: first[1] } : {}),
            observed: evaluate(first[0]),
          };
          s.diagnosis = !legacy
            ? "Your rule returned " +
              s.counterexample.observed +
              ". Trace the expression with the supplied fields and check the order of operations."
            : "Case " +
              s.tested +
              " of " +
              tests.length +
              " failed. For " +
              JSON.stringify(first[0]) +
              " expected " +
              first[1] +
              ", your rule returned " +
              s.counterexample.observed +
              ".";
        } else s.observed = rows.map((r) => r.at(-1));
      },
      ["trial " + keys.map(() => 1).join(",") + " = 0…"]: (s, a, b, c, raw) => {
        must(
          s.passed,
          "Pass the boundary checks before testing a new prediction.",
        );
        const match = /^([\d,\s]+)\s*=\s*(-?(?:\d+\.?\d*|\.\d+))$/.exec(raw);
        must(
          match,
          "Use trial followed by comma-separated inputs, = and a predicted number.",
        );
        const parts = match[1].split(",").map((t) => t.trim());
        must(
          parts.length === keys.length && parts.every((x) => /^\d+$/.test(x)),
          "Give one whole number per field, in column order.",
        );
        const row = Object.fromEntries(
          keys.map((key, k) => [key, Number(parts[k])]),
        );
        for (const k of keys) {
          const [min, max] = domain(o.id, k);
          must(
            row[k] >= min && row[k] <= max,
            k + " must be between " + min + " and " + max + ".",
          );
        }
        must(
          valid(row),
          "Check flag values, bounds, denominators and the relationships between your inputs.",
        );
        const actual = compile(s.rule, keys)(row);
        must(
          actual === fn(row),
          "Trial " +
            JSON.stringify(row) +
            " expected " +
            fn(row) +
            ", your rule returned " +
            actual +
            ". Check edge cases and precedence.",
        );
        must(
          Math.abs(Number(match[2]) - actual) < 0.000051,
          "You predicted " +
            match[2] +
            " for " +
            JSON.stringify(row) +
            ". The rule produced " +
            actual +
            ".",
        );
        if (stage === 1) {
          const before = compile(faulty, keys)(row);
          must(
            before !== actual,
            "This trial also passes on the broken starter. Find an input that exposes the defect.",
          );
          s.regression = { before, after: actual };
        }
        if (s.experiments.length) {
          const prev = s.experiments.at(-1);
          must(
            keys.filter((k) => row[k] !== prev.inputs[k]).length === 1,
            "Change exactly one field between successive trials.",
          );
          must(
            prev.result !== actual,
            "That change did not affect the outcome. Choose a more informative contrast.",
          );
        }
        s.experiments = [...s.experiments, { inputs: row, result: actual }];
      },
    },
    starter: !legacy
      ? stage === 1
        ? faulty
        : ""
      : stage === 1
        ? "rule " + faulty + "\nrun"
        : stage === 0
          ? "rule \nrun"
          : "",
    example: !legacy
      ? formula
      : script +
        (stage === 2
          ? "\n" + probe(control) + "\n" + probe(changed)
          : stage === 1
            ? "\n" + probe(decisive)
            : ""),
    check: (s) =>
      s.passed === true &&
      (!legacy ||
        ((stage !== 1 || !!s.regression) &&
          (stage !== 2 || s.experiments.length >= 2))),
  };
}
