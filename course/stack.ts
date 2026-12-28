import { catalog } from "./catalog.ts";
import { basics, introLesson, introId } from "./basics.ts";
import { files, checkpoint, type Filing } from "./ontology/exercise.ts";
import { compose, type Flow } from "./journey/curriculum.ts";
import {
  schedule,
  signed,
  lanes,
  type Work,
  type Ticket,
} from "./residency/plan.ts";
import { briefs, type Brief } from "./independent.ts";
import {
  recipes,
  deploySubject,
  deployID,
  type Recipe,
} from "./deployments.ts";
import type { Native } from "./native.ts";
import { station, validReport } from "./defenses.ts";
import { makePath, type Node, type Subject, type Log } from "./engine.ts";

export type Case = [any, any];
export type Problem = {
  title: string;
  tests: Case[];
  task: string;
  hint: string;
};
export type Warm = Problem & {
  key: string;
  base: string;
  needs: string[];
  starter: string;
};
export type Practical = Problem & { s: number; refs: string[] };
export type Skill = Practical & {
  key: string;
  why: string;
  er: string;
  demo: string;
  out: string;
  steps: string[];
  bad: string;
  wrong: number[];
  trap: string;
  field: string[];
  track?: string;
  tools?: string[];
  setup?: string;
};
export const phases = ["trace", "break", "test", "implement", "field"] as const;
export type Part =
  | (typeof phases)[number]
  | "ontology"
  | "warm"
  | "practical"
  | "native"
  | "deployment"
  | "residency"
  | "independent";
export type Entry = Node & {
  part?: Part;
  flow?: Flow;
  work?: Work;
  ontology?: Filing;
  skill?: Skill;
  warm?: Warm;
  practical?: Practical;
  native?: Native;
  deployment?: Recipe;
  independent?: Brief;
};
export const labels = {
  residency: "Applied work",
  ontology: "Ontology lab",
  trace: "Trace",
  break: "Debug",
  test: "Test",
  implement: "Build",
  field: "Fieldwork",
  warm: "Python lab",
  practical: "Practical",
  native: "Applied lab",
  deployment: "Deployment",
  independent: "Original",
};
export const group = (n: Entry) =>
  n.flow
    ? n.flow.chapter + " · " + n.flow.unit.title
    : n.work
      ? lanes[n.work.lane]
      : n.independent
        ? "Original build"
        : n.deployment
          ? "Deployment challenges"
          : n.native?.advanced
            ? "Advanced engineering"
            : n.native
              ? "Applied labs"
              : n.skill
                ? n.skill.title
                : n.kind === "level" && !n.practical
                  ? "Core lessons"
                  : "Assessments & project";
export const noun = (n: Entry) =>
  n.part
    ? labels[n.part]
    : {
        level: "Lesson",
        exam: "Exam",
        project: "Project",
        final: "Stage exam",
        cap: "Capstone",
      }[n.kind];
export function sequence(
  course: Subject[],
  skills: Skill[],
  warm: Warm[],
  practicals: Practical[],
  natives: Native[],
  tickets: Ticket[],
) {
  // Several runners index the generated banks by subject. Reject stale
  // authoring artifacts before a saved answer can attach to the wrong task.
  for (const [name, ids] of [
    ["content", course.map((s) => s.id)],
    ["practicals", practicals.map((p) => p.s)],
    ["tickets", tickets.map((t) => t.s)],
  ] as const)
    if (ids.length !== catalog.count || ids.some((id, i) => id !== i + 1))
      throw Error("Check subject order in " + name + " against catalog.json");
  for (const s of course)
    if (
      s.stage !== catalog.stageFor(s.id) ||
      !!s.capstone !== catalog.ends.includes(s.id)
    )
      throw Error("Stale stage assignment for subject " + s.id);
  if (
    briefs.length !== catalog.inventions.length ||
    briefs.some((b, i) => b.id !== catalog.inventions[i])
  )
    throw Error("Expected one original build per stage in catalog order");

  // Registration only. The authored chapter plan is the single source of sequencing.
  const all: Entry[] = [...makePath(course)];
  const lab = (
    s: number,
    id: string,
    title: string,
    xp: number,
    item: Partial<Entry>,
  ) =>
    all.push({ si: s - 1, id, title, xp, kind: "level", tests: [], ...item });
  for (const b of basics)
    lab(1, introId(b), b.title, 50, { tests: [introLesson(b)] });
  for (const f of files)
    lab(f.s, checkpoint(f), f.title, 125, { part: "ontology", ontology: f });
  for (const w of warm)
    lab(1, "1-write-" + w.key, w.title, 75, { part: "warm", warm: w });
  for (const a of natives)
    lab(a.s, a.s + "-native-" + a.key, a.title, a.advanced ? 125 : 100, {
      part: "native",
      native: a,
    });
  for (const skill of skills)
    for (const [i, part] of phases.entries())
      lab(
        skill.s,
        skill.s + "-" + skill.key + "-" + part,
        skill.title,
        [40, 50, 75, 100, 75][i],
        { part, skill },
      );
  for (const kit of recipes)
    lab(
      deploySubject[kit.key],
      deployID(kit),
      kit.target + " · " + kit.title,
      150,
      { part: "deployment", deployment: kit },
    );
  for (const b of briefs)
    lab(Number(b.id.split("-")[0]), b.id, b.title, 500, {
      kind: "project",
      part: "independent",
      independent: b,
    });
  for (const p of practicals)
    lab(p.s, p.s + "-practical", p.title, 200, {
      part: "practical",
      practical: p,
    });
  all.push(...schedule(tickets));
  return compose(all, course);
}
export const reviewable = (n: Entry) =>
  n.kind === "level" &&
  (!n.part ||
    !!n.native ||
    n.part === "implement" ||
    (n.work?.lane === 0 && n.work?.i === 4));
export const isDone = (n: Entry, l: Log) => !!l["pass." + n.id];
export const ratings = [
  "Explain and predict",
  "Find defects and write tests",
  "Write working code",
  "Document fieldwork",
  "Exams and practical",
  "Applied work, project and capstone",
  "Delayed application",
  "Independent review",
];
export const weights = [15, 15, 20, 10, 10, 10, 10, 10];
export function criteria(n: Entry) {
  const final = n.kind === "cap";
  const research = catalog.researchRounds.includes(n.si + 1);
  return [
    "Reproduce the build in a clean environment. Run the real " +
      n.build!.tools +
      " workflow and compare it to the brief. Inspect the source, tests and submitted evidence.",
    (final
      ? "Inspect fieldwork from every subject in this stage. "
      : "Sample two fieldwork artifacts and compare them to their records. ") +
      station(n) +
      (files.some((f) => f.s === n.si + 1)
        ? " Challenge the ontology with a new counterexample. Trace the inferred result to the saved axioms and source records. Ask which claim would fail with a different modeling assumption."
        : ""),
    research
      ? "Challenge the baseline, independence of samples, uncertainty and reproducibility. Ask what observation would overturn the claim."
      : "Introduce a new failure or boundary input. Evaluate diagnosis, regression testing, recovery and the explanation of risk.",
    research
      ? "Conduct a live defense. Evaluate how the result differs from prior work, what the data actually support, and which limitations remain."
      : "Ask the learner to explain a design tradeoff, review another solution, and communicate the remaining limitations to a teammate.",
  ];
}
export function approved(n: Entry, l: Log) {
  const report = l["proof." + n.id]?.value;
  return (
    report?.decision === "pass" &&
    validReport(report, n.id, l["pass." + n.id]?.at)
  );
}
export function rubric(course: Subject[], all: Entry[], l: Log, si: number) {
  const own = all.filter((a) => a.si === si);
  const stage = all.filter((a) => course[a.si].stage === course[si].stage);
  const gates = stage.filter((a) => a.kind === "cap" || a.kind === "final");
  const builds = own
    .filter((a) => a.kind === "project" && !!a.build)
    .concat(gates.filter((a) => a.kind === "cap"));
  const items = [
    own.filter((a) => a.kind === "level" && (!a.part || a.part === "trace")),
    own.filter((a) => a.part === "break" || a.part === "test"),
    own.filter(
      (a) =>
        !!a.ontology ||
        !!a.deployment ||
        !!a.native ||
        a.part === "warm" ||
        a.part === "implement",
    ),
    own.filter((a) => a.part === "field"),
    own
      .filter((a) => a.part === "practical" || a.kind === "exam")
      .concat(gates.filter((a) => a.kind === "final")),
    builds
      .concat(stage.filter((a) => !!a.independent))
      .concat(own.filter((a) => !!a.work)),
  ];
  const results = items.map((nn) => nn.map((n) => isDone(n, l)));
  results.push(
    own
      .filter(reviewable)
      .flatMap((a) => [0, 1, 2].map((r) => !!l["review." + a.id + "-" + r])),
  );
  results.push(
    builds
      .map((b) => approved(b, l))
      .concat(own.filter((n) => n.work?.lane === 5).map((n) => signed(n, l))),
  );
  const breakdown = results.map((a, i) => ({
    label: ratings[i],
    complete: a.filter(Boolean).length,
    total: a.length,
    max: weights[i],
  }));
  return {
    breakdown,
    score: Math.floor(
      1e-8 +
        breakdown.reduce(
          (t, b) => t + (b.max * b.complete) / Math.max(1, b.total),
          0,
        ),
    ),
  };
}
export { examples, python } from "./journey/cases.ts";
export function batch(tests: Case[]): Case[] {
  return [
    [],
    [0],
    [2, 1, 0],
    [1, 2, 1],
    tests.map((_, i) => i).reverse(),
    [tests.length - 1, 0],
  ].map((group) => [
    group.map((i) => tests[i][0]),
    group.map((i) => tests[i][1]),
  ]);
}
