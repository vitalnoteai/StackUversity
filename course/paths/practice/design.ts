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
function allowed(id: string, v: Row) {
  switch (id) {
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
    case "x01-20":
      return v.rows >= 2;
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
    if (!allowed(o.id, row)) return false;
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
        return [k, value];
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
      for (const n of binary(key) ? [1, 0] : [2, 5, 0, 1, 8, 11]) {
        const alt = { ...row, [key]: n };
        if (valid(alt) && fn(alt) !== fn(row)) {
          control = row;
          changed = alt;
          break scan;
        }
      }
    }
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
  const visible = [
    decisive,
    pool.find((r) => fn(r) !== fn(decisive!))!,
    pool[Math.floor(pool.length / 2)],
  ].filter((x, i, a) => a.indexOf(x) === i);
  const rows = visible.map((row) => [...keys.map((k) => row[k]), fn(row)]);
  const tests = pool.map((row) => [row, fn(row)] as const);
  return {
    keys,
    formula,
    goal,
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
export function design(o: Subject, stage: number): Model {
  const g = guide(o),
    { keys, formula, goal, rows, tests, faulty, control, changed, fn, valid } =
      setup(o, stage);
  const values = (r: Row) => keys.map((k) => r[k]).join(",");
  const probe = (row: Row) => "trial " + values(row) + " = " + fn(row);
  const script = "rule " + formula + "\nrun";
  const input = {
    fields: keys,
    examples: stage === 2 ? [] : rows,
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
    title: g.steps[1] + " · " + g.steps[2],
    input,
    task:
      goal +
      ". " +
      [
        "Write a rule and run it against the example rows and boundary cases.",
        "Diagnose the faulty rule. Fix it without hard-coding the visible examples.",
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
          s.counterexample = { ...first[0], observed: evaluate(first[0]) };
          s.diagnosis = "Recalculate this row against the stated requirement.";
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
        must(
          keys.every((k) => row[k] <= (binary(k) ? 1 : 10000)) && valid(row),
          "Check flag values, bounds, denominators and the relationships between your inputs.",
        );
        const actual = compile(s.rule, keys)(row);
        must(
          actual === fn(row),
          "A new case broke your rule. Revisit edge cases and operator precedence.",
        );
        must(
          Math.abs(Number(match[2]) - actual) < 0.000051,
          "Your prediction differs. Trace the computation independently.",
        );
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
    starter:
      stage === 1
        ? "rule " + faulty + "\nrun"
        : stage === 0
          ? "rule " + keys[0] + "\nrun"
          : "",
    example:
      script +
      (stage === 2 ? "\n" + probe(control) + "\n" + probe(changed) : ""),
    check: (s) =>
      s.passed === true && (stage !== 2 || s.experiments.length >= 2),
  };
}
