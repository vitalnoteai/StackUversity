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
  x10: "x08",
  x09: "defense",
  x08: "x09",
};
export function pathway(o: Objective) {
  const key = line(o),
    all = paths.get(key)!,
    index = all.indexOf(o);
  const next = paths.get(bridge[key])?.[0],
    previous = paths
      .get(Object.keys(bridge).find((k) => bridge[k] === key) || "")
      ?.at(-1);
  return {
    all,
    index,
    prior: all[index - 1] || previous,
    next: all[index + 1] || next,
    advance: next,
  };
}
export function same(expected: string | number, raw: unknown, strict = false) {
  if (typeof raw !== "string" && typeof raw !== "number") return false;
  const a = String(raw).trim(),
    b = String(expected);
  if (!a) return false;
  if (typeof expected === "number") {
    return (
      /^-?(?:\d+\.?\d*|\.\d+)$/.test(a) &&
      Math.abs(Number(a) - expected) < 0.000051
    );
  }
  if (strict) return b === a;
  if (/^-?(?:0|[1-9]\d*)\.\d+$/.test(b) && !b.endsWith(".0"))
    return same(Number(b), a);
  return a.replace(/\s+/g, " ").toLowerCase() === b.toLowerCase();
}
export function correctAnswer(o: Objective, value: string) {
  const a = guide(o).answer,
    clean = value.trim();
  if (o.id === "t04-06") {
    // This prompt requests a single aggregate on the named table.
    // Handle explicit and implicit column aliases, with or without SQL quotes.
    const hit =
      /^select\s+count\s*\(\s*\*\s*\)(?:\s+(?:as\s+)?("[^"]+"|[a-z_][a-z0-9_]*))?\s+from\s+jobs\s*;?$/i.exec(
        clean,
      );
    if (!hit) return false;
    return (
      !hit[1] ||
      !/^(?:as|select|from|where|by|order|group|limit|and|or|not|table|into|insert|delete|update|create|drop|join|union|on|when|then|else|case|distinct|is|null|in|having|all|values|default|primary|unique|check|between|foreign|constraint|index|returning|except|intersect|exists|to|set|references)$/i.test(
        hit[1],
      )
    );
  }
  if (o.id === "t02-08") return /^int\s+x\s*=\s*2\s*;$/.test(clean);
  if (o.id === "x01-06") {
    try {
      return JSON.stringify(JSON.parse(clean)) === a;
    } catch {
      return false;
    }
  }
  if (o.id === "t05-08" && clean === "git lfs track '*.wav'") return true;
  if (a === "git diff" && clean === "git diff --") return true;
  if (
    a === "python -m pip show requests" &&
    clean === "python3 -m pip show requests"
  )
    return true;
  if (a === "COMMIT;") return /^commit\s*;?$/i.test(clean);
  if (a === "[Title]") return /^\[(title|ti)\]$/i.test(clean);
  if (a === "&x") return /^&\s*x$/.test(clean);
  if (a === "label.lower()") return /^label\.lower\(\s*\)$/.test(clean);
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
export type Result = Record<string, string | number>;
export function diagnose(o: Objective, variant: number, submitted: Result) {
  const lab = incident(o, variant);
  const mistakes = Object.keys(lab.expected).flatMap((key, i) => {
    const value = lab.expected[key];
    if (!Object.hasOwn(submitted, key) || String(submitted[key]).trim() === "")
      return [key + " · missing value"];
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
      ].includes(key),
    )
      ? []
      : [key + " · " + lab.hints[i]];
  });
  for (const key of Object.keys(submitted))
    if (!Object.hasOwn(lab.expected, key))
      mistakes.push("Unexpected field · " + key.slice(0, 60));
  return mistakes;
}
export function assignment(o: Objective, variant: number) {
  const lab = incident(o, variant);
  return {
    assignment: o.id,
    scenario: variant,
    title: lab.title,
    rule: lab.rule,
    input: lab.input,
    answers: Object.fromEntries(Object.keys(lab.expected).map((k) => [k, ""])),
  };
}
export function readResult(o: Objective, variant: number, raw: string): Result {
  const x = JSON.parse(raw),
    task = assignment(o, variant);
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
  const g = guide(o);
  const [first, action, result] = g.steps;
  const prompt = o.doc
    ? [
        "Open " +
          first +
          " in a clean practice workspace. Use synthetic data. Record the exact control or command if your version labels it differently.",
        "Use " + action + ". " + o.task,
        "Inspect " +
          result +
          ". Preserve the starting input and the observed result. Explain how you ruled out “" +
          o.wrong +
          "”.",
        "Recreate this second case without the guide. " + g.question,
        "Change a single input so the result should differ. Predict the effect, run it, then restore the original and repeat. Save both results and a failing example for your reviewer.",
      ]
    : [
        "Start with " + first + ". " + g.about + ".",
        "Work through " + action + ". " + o.task,
        "Show " + result + ". " + g.question,
        "Keep the derivation or artifact. Change one assumption and name the first point where your reasoning no longer holds. Reproduce the revised result without the guide.",
      ];
  return prompt;
}
export function carry(o: Objective) {
  const { next } = pathway(o);
  if (!next)
    return "Leave the archive unchanged between both reruns. Preserve each objection, response and dissent alongside the final decision.";
  const g = guide(o),
    h = guide(next);
  return (
    "Save the evidence from “" +
    g.steps[2] +
    "”. When starting " +
    next.name +
    ", locate “" +
    h.steps[0] +
    "” and decide which input or verification step you can reuse. Record any incompatibility before continuing."
  );
}

export function hasLegacyAccess(d: {
  mode?: string;
  practiceEdition?: number;
}) {
  // Original records have no practice edition. Opening a new walkthrough must
  // never take the learner's original work out of the review queue.
  return !!d.mode && !d.practiceEdition;
}
