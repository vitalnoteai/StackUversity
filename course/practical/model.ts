import tools from "./tools.json" with { type: "json" };
import projects from "./projects.json" with { type: "json" };
import type { Node } from "../engine.ts";
import type { Primer } from "../basics.ts";

export { tools, projects };
export type Tool = keyof typeof tools;
export type Runtime =
  | "python"
  | "js"
  | "ts"
  | "sql"
  | "pg"
  | "html"
  | "react"
  | "inventory"
  | "graphql";
export type Case = {
  // Authored setup and observations are run only in the disposable lab.
  before?: string;
  after?: string;
  want: string;
  label?: string;
  mustReject?: boolean; // Python regression case expects an AssertionError.
};
export type Code = {
  kind: Runtime;
  cases: Case[];
  // Optional environment such as a preloaded table or a provided page.
  setup?: string;
  observe?: string;
  syntax?: string[];
  support?: string;
  page?: string;
};
export type Field = [
  label: string,
  explanation: string,
  options?: string[] | "lines",
];
export type Workbench = {
  kind: "workbench";
  supplied: number;
  fields: Field[];
  initial: string[];
  changed: string[];
  question: string[];
  start: string[];
  run: (values: string[], variation: number) => string;
  expected: string[];
};
export type Question = [
  example: string,
  ask: string,
  answer: string,
  ...alternative: string[],
];
export type Lesson = Pick<
  Primer,
  | "title"
  | "goal"
  | "idea"
  | "why"
  | "parts"
  | "output"
  | "compare"
  | "tryIt"
  | "tip"
  | "trap"
  | "starter"
  | "change"
  | "hint"
> & {
  key: string;
  tool: Tool;
  needs: string[];
  // One skill per lesson. Each skill checked by a cumulative build is a prior key.
  prediction: Question;
  lab: Code | Workbench;
  project?: boolean;
  context?: string;
};
export type Step = Node & { lesson?: Lesson; chapter: string; ordinal: number };
export type Module = { chapter: string; lessons: Lesson[] };
export type Save = (key: string, value?: unknown) => void;
export function example(l: Lesson) {
  return l.parts.map((p) => p[0]).join("");
}
export function fieldsText(fields: Field[], values: string[]) {
  return fields.map(([name], i) => name + " = " + values[i]).join("\n");
}
export function correct(q: Question, s: string) {
  const normalize = (v: string) =>
    v
      .trim()
      .replace(/\r\n?/g, "\n")
      .replace(/[“”]/g, '"')
      .replace(/[‘’]/g, "'");
  return !!s.trim() && q.slice(2).some((v) => normalize(s) === normalize(v));
}
export function inspectPanel(l: Lesson, values: string[], grading: boolean) {
  const lab = l.lab;
  if (lab.kind !== "workbench") throw Error("This lesson uses an editor");
  if (
    values.length !== lab.fields.length ||
    values.some(
      (v, i) =>
        typeof v !== "string" ||
        v.length > 4000 ||
        (Array.isArray(lab.fields[i][2]) &&
          !(lab.fields[i][2] as string[]).includes(v)),
    )
  )
    return {
      ok: false,
      message: "Reset this workspace to restore the available controls.",
    };
  if (
    grading &&
    values
      .slice(0, lab.supplied)
      .some((v, i) => v.replace(/\s/g, "") !== lab.start[i].replace(/\s/g, ""))
  ) {
    return {
      ok: false,
      message:
        "Keep the supplied inputs for the first check. Reset this workspace to restore them.",
    };
  }
  try {
    const result = lab.run(values, 0);
    if (!grading) return { ok: false, message: result };
    const index = lab.expected.findIndex(
      (want, i) => lab.run(values, i) !== want,
    );
    return index < 0
      ? { ok: true, message: result }
      : {
          ok: false,
          message:
            result +
            "\n\n" +
            (index
              ? "The first result works, but a second example behaved differently. "
              : "The result differs from the requested change. ") +
            l.hint,
        };
  } catch (e) {
    return {
      ok: false,
      message:
        (e instanceof Error ? e.message : "Check your input.") + "\n" + l.hint,
    };
  }
}

export type PanelSpec = {
  key: string;
  tool: Tool;
  title: string;
  goal: string;
  idea: string;
  why: string;
  fields: Field[];
  demo: string[];
  compare: [index: number, value: string, why: string];
  practice: string;
  tip: string;
  trap: string;
  predict: [
    input: string[],
    ask: string,
    answer: string,
    ...alternatives: string[],
  ];
  start: string[];
  change: string;
  hint: string;
  run: Workbench["run"];
  expected: string[];
  needs?: string[];
  context?: string;
  supplied?: number;
};
export function panel(s: PanelSpec): Lesson {
  const {
    key,
    tool,
    title,
    goal,
    idea,
    why,
    fields,
    demo,
    compare,
    practice,
    tip,
    trap,
    predict,
    start,
    change,
    hint,
    run,
    expected,
    needs = [],
    context,
  } = s;
  const [index, edit, explanation] = compare;
  const changed = demo.map((v, i) => (i === index ? edit : v));
  const [question, ask, answer, ...alts] = predict;
  const fmt = (v: string[]) => fieldsText(fields, v);
  return {
    key,
    tool,
    title,
    goal,
    idea,
    why,
    needs,
    context,
    parts: fields.map(([label, reason], i) => [
      (i ? "\n" : "") + label + " = " + demo[i],
      label,
      reason,
    ]),
    output: run(demo, 0),
    compare: [fmt(changed), run(changed, 0), explanation],
    tryIt: practice,
    tip,
    trap,
    prediction: [fmt(question), ask, answer, ...alts],
    starter: fmt(start),
    change,
    hint,
    lab: {
      kind: "workbench",
      supplied: s.supplied ?? 0,
      fields,
      initial: demo,
      changed,
      question,
      start,
      run,
      expected,
    },
  };
}
export function chapter(chapter: string, ...lessons: Lesson[]): Module {
  return { chapter, lessons };
}
