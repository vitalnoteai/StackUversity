import { sameOutput } from "../output.ts";
import { difference } from "../feedback.ts";
import { brief } from "./practice/brief.ts";
import { lesson, route as practiceRoute } from "./practice/route.ts";
import { workfile } from "./workfile.ts";
import { guide } from "./guide.ts";
export { guide, sequenceNames } from "./guide.ts";
import { objectives, type Objective } from "./program.ts";
import { incident } from "./labs.ts";
export const line = (o: Objective) => o.id.split("-")[0];
const paths = new Map<string, Objective[]>();
for (const o of objectives) {
  const key = line(o);
  if (!paths.has(key)) paths.set(key, []);
  paths.get(key)!.push(o);
}
export const tracks = [...paths].map(([id, list]) => ({
  id,
  name: id === "defense" ? list[0].name : list[0].group,
  count: list.length,
  first: list[0],
}));
const bridge: Record<string, string> = {
  t01: "t02",
  t02: "t03",
  t03: "t04",
  t04: "t05",
  t05: "x03",
  x03: "t06",
  t06: "x01",
  x01: "t07",
  t07: "x02",
  x02: "t08",
  t08: "x11",
  x11: "t09",
  t09: "t10",
  t10: "t11",
  t11: "t12",
  t12: "t13",
  t13: "t14",
  t14: "x04",
  x04: "t15",
  t15: "t16",
  t16: "t17",
  t17: "t18",
  t18: "x05",
  x05: "t19",
  t19: "x06",
  x06: "t20",
  t20: "t21",
  t21: "t22",
  t22: "x07",
  x07: "t23",
  t23: "t24",
  t24: "x10",
  x10: "x09",
  x09: "defense",
  x08: "x09",
};

// A continuous study route. Keep the indexed boards and their stable IDs intact.
const route: Objective[] = [];
const milestones = [
  "t01-01",
  "t02-22",
  "t05-15",
  "t09-22",
  "x04-18",
  "t18-24",
  "t21-54",
  "x07-28",
  "t23-33",
  "t24-25",
  "x10-12",
  "x09-15",
];
for (let board = "t01"; board; board = bridge[board]) {
  for (const obj of paths.get(board)!) {
    route.push(obj);
    const i = milestones.indexOf(obj.id);
    if (i >= 0) route.push(paths.get("x08")![i]);
  }
}
export function pathway(o: Objective) {
  const key = line(o),
    all = paths.get(key)!,
    index = all.indexOf(o),
    i = route.indexOf(o);
  const prior = route[i - 1];
  return {
    all,
    index,
    prior,
    next: route[i + 1],
    advance: paths.get(bridge[key])?.[0],
  };
}
export function same(expected: string | number, raw: unknown, strict = false) {
  if (typeof raw !== "string" && typeof raw !== "number") return false;
  const a = String(raw).trim(),
    b = String(expected);
  if (!a) return false;
  if (typeof expected === "number") {
    return (
      /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(a) &&
      Math.abs(Number(a) - expected) < 0.000051
    );
  }
  if (strict) return b === a.replace(/\s+/g, " ");
  if (sameOutput(b, a)) return true;
  if (/^-?(?:0|[1-9]\d*)\.\d+$/.test(b) && !b.endsWith(".0"))
    return same(Number(b), a);
  return a.replace(/\s+/g, " ").toLowerCase() === b.toLowerCase();
}
export function correctAnswer(o: Objective, value: string) {
  const a = guide(o).answer,
    clean = value.trim();
  if (o.id === "t01-04") return clean === a; // version string
  if (o.id === "t04-06") {
    // This prompt requests a single aggregate on the named table.
    // Handle explicit and implicit column aliases, with or without SQL quotes.
    const hit =
      /^select\s+count\s*\(\s*(?:\*|[+-]?\d+)\s*\)(?:\s+(?:as\s+)?("[^"]+"|[a-z_][a-z0-9_]*))?\s+from\s+jobs(?:\s+(?:as\s+)?("[^"]+"|[a-z_][a-z0-9_]*))?\s*;?$/i.exec(
        clean,
      );
    if (!hit) return false;
    return hit
      .slice(1)
      .every(
        (name) =>
          !name ||
          !/^(?:as|select|from|where|by|order|group|limit|and|or|not|table|into|insert|delete|update|create|drop|join|union|on|when|then|else|case|distinct|is|null|in|having|all|values|default|primary|unique|check|between|foreign|constraint|index|returning|except|intersect|exists|to|set|references)$/i.test(
            name,
          ),
      );
  }
  if (o.id === "t02-08") return /^int\s+x\s*=\s*2\s*;$/.test(clean);
  if (o.id === "t02-06") {
    // Recognize the requested literal without evaluating submitted Python.
    const match = /^(r|u|f|fr|rf)?("""|'''|"|')(.*)\2$/i.exec(clean);
    if (!match) return false;
    const [, prefix = "", quote, body] = match;
    if (quote === "'" && /(^|[^\\])'/.test(body)) return false;
    const text = /r/i.test(prefix)
      ? body
      : body.replace(/\\(?:'|x27|u0027|U00000027|047)/g, "'");
    return sameOutput(a.slice(1, -1), text);
  }
  if (o.id === "x01-06") {
    try {
      return JSON.stringify(JSON.parse(clean)) === a;
    } catch {
      return false;
    }
  }
  if (o.id === "t05-08" && /^git\s+lfs\s+track\s+(['"])\*\.wav\1$/.test(clean))
    return true;
  if (a === "git diff" && /^git\s+diff\s+--$/.test(clean)) return true;
  if (
    a === "python -m pip show requests" &&
    /^python3\s+-m\s+pip\s+show\s+requests$/.test(clean)
  )
    return true;
  if (a === "COMMIT;") return /^commit\s*;?$/i.test(clean);
  if (a === "[Title]") return /^\[(title|ti)\]$/i.test(clean);
  if (a === "&x") return /^&\s*x$/.test(clean);
  if (a === "label.lower()")
    return /^label\s*\.\s*lower\s*\(\s*\)$/.test(clean);
  if (/^-?(?:0|[1-9]\d*)$/.test(a) && sameOutput(a, clean)) return true;
  const literal =
    /^t0[126]-/.test(o.id) ||
    /^(:wq|npm |pio |php |npx |uv |yarn |ruff |make |cargo |tofu |packer |podman |docker |ollama |mkdocs |frame variable |print |exact |minikube |file:|is:|src$)/.test(
      a,
    ) ||
    /[.](py|o|html|qmd|yaml|json|txt|dvc|md|toml|lock)$/.test(a) ||
    [
      "rememberSaveable",
      "androidMain",
      "APP_URL",
      "Logcat",
      "class",
      "Jenkinsfile",
      "OutOfSync",
      "EXPECT_EQ",
      "Cargo.lock",
      "H",
      "Q",
      "--write",
      "ABCD",
      "ACB",
    ].includes(a) ||
    /^(git |gh |python |.* --|\/|https:|\.|@)/.test(a);
  return same(a, clean, literal);
}
// Some older hints name a correct value directly. Keep a process hint
// instead when the student still needs to derive that answer.
export function practiceHint(hint: string, answers: (string | number)[]) {
  const text = hint.toLowerCase().replace(/\s+/g, " ");
  return !text || answers.some((v) => text.includes(String(v).toLowerCase()))
    ? "Trace the supplied input one step at a time. Check which operation changes the result."
    : hint;
}
export type Result = Record<string, string | number>;
// Each guided incident has two or three related outputs. Keep paired
// measurements together when the last field is a conclusion (e.g. winner).
export function resultParts(expected: Result) {
  const keys = Object.keys(expected);
  const cut = ["target", "keepHunk", "input", "expectedID"].includes(keys[0])
    ? 1
    : keys.length - 1;
  return [keys.slice(0, cut), keys.slice(cut)];
}
export function diagnose(
  o: Objective,
  variant: number,
  submitted: Result,
  legacy = false,
  firstPartOnly = false,
) {
  const lab = incident(o, variant, legacy);
  const fields = firstPartOnly
    ? resultParts(lab.expected)[0]
    : Object.keys(lab.expected);
  const mistakes = fields.flatMap((key, i) => {
    const value = lab.expected[key];
    const hint = practiceHint(
      lab.hints[i] || lab.rule,
      Object.values(lab.expected),
    );
    if (!Object.hasOwn(submitted, key) || String(submitted[key]).trim() === "")
      return [key + " · missing value. " + hint];
    return same(
      value,
      submitted[key],
      [
        "path",
        "parent",
        "conflictingID",
        "argument",
        "function",
        "correctKey",
        "filename",
        "line1",
        "literal",
        "commit",
        "tag",
        "parameter",
      ].includes(key),
    )
      ? []
      : [key + " · " + difference(value, submitted[key]) + " " + hint];
  });
  for (const key of Object.keys(submitted))
    if (!Object.hasOwn(lab.expected, key))
      mistakes.push("Unexpected field · " + key.slice(0, 60));
  return mistakes;
}
export function assignment(o: Objective, variant: number, legacy = false) {
  const lab = incident(o, variant, legacy);
  return {
    assignment: o.id,
    scenario: variant,
    title: lab.title,
    rule: lab.rule,
    input: lab.input,
    answers: Object.fromEntries(Object.keys(lab.expected).map((k) => [k, ""])),
  };
}
export function readResult(
  o: Objective,
  variant: number,
  raw: string,
  legacy = false,
): Result {
  const x = JSON.parse(raw),
    task = assignment(o, variant, legacy);
  if (
    x?.assignment !== o.id ||
    x?.scenario !== variant ||
    x.input !== task.input ||
    !x.answers ||
    typeof x.answers !== "object" ||
    Array.isArray(x.answers)
  )
    throw Error(
      "Use the original case file for this lesson and run. Edit only answers.",
    );
  if (
    Object.entries(x.answers).some(
      ([k, v]) =>
        !Object.hasOwn(task.answers, k) ||
        (typeof v !== "number" && (typeof v !== "string" || v.length > 120)),
    )
  )
    throw Error(
      "Only use the listed answer fields with short text or numbers.",
    );
  return x.answers;
}

export function exercise(o: Objective) {
  const model = incident(o);
  if (o.id === "defense")
    return [
      o.task,
      brief(o),
      "Use the simulation to audit eligibility and preserve dissent. The simulated votes cannot replace a live oral examination.",
      "Package your claim, baseline, reproducible work, evidence and limits in one revision. Respond to both examiners under Review.",
    ];
  return [
    "In Apply, build, repair and transfer in order. " +
      practiceRoute(o)
        .map((_, j) => {
          const m = lesson(o, j * 3);
          return m.title + " (" + m.file + ") · " + m.task;
        })
        .join(" "),
    "Select Run challenge to check the displayed input and required output.",
    "For optional practice, open Explore worked inputs · " +
      model.title +
      ". Inspect " +
      Object.keys(model.expected).join(", ") +
      " in the simulation.",
    ...(workfile(o)
      ? [
          "Test the broken example in " +
            workfile(o)!.name +
            ", repair it and run the checks again. Use Keep check in lesson. Attach the checked file to the download or share it separately for review.",
        ]
      : []),
    brief(o),
    "Save the run record. Lab notes are optional. For review, describe how you reached the outcome and one limitation of the model.",
  ];
}
export function carry(o: Objective) {
  const next = pathway(o).next;
  return next
    ? "Keep the result from “" +
        incident(o).title +
        "”. In " +
        next.name +
        ", compare it with “" +
        incident(next).title +
        "”. Which check still applies?"
    : "Keep the archive unchanged between both reruns. Preserve each objection, response and dissent alongside the final decision.";
}
export function hasLegacyAccess(d: {
  mode?: string;
  practiceEdition?: number;
}) {
  // Original records have no practice edition. Opening a new walkthrough must
  // never take the learner's original work out of the review queue.
  return !!d.mode && !d.practiceEdition;
}
