import { files, checkpoint } from "../ontology/exercise.ts";
import { reviewChapters, traceStage } from "./assessment.ts";
import { introUnits, basics, introLesson } from "../basics.ts";
import baseOutline from "./outline.json" with { type: "json" };
import layout from "./connections.json" with { type: "json" };
import type { Entry } from "../stack.ts";
import type { Log, Subject } from "../engine.ts";
import { catalog } from "../catalog.ts";
import { tag } from "../residency/plan.ts";

const outline = baseOutline.map((s) =>
  s.s === 1 ? { ...s, units: [...introUnits, ...s.units] } : s,
);
export type Unit = (typeof outline)[number]["units"][number];
export type Flow = {
  chapter: number;
  unit: Unit;
  cursor: number;
  size: number;
  subjectSize: number;
  requires: string[];
  previous?: string;
  next?: string;
  previousTitle?: string;
  nextTitle?: string;
  phase: "learn" | "assess" | "build" | "stage";
};
export const syllabi = outline;
export const title = (n: Entry) =>
  n.skill
    ? (
        {
          trace: "Predict",
          break: "Diagnose",
          test: "Test",
          implement: "Implement",
          field: "Verify",
        } as Record<string, string>
      )[n.part!] +
      " · " +
      n.title
    : n.title;
const handoffs = layout.links;
export const topic = (n: Entry) => n.flow?.unit.title ?? n.title;
export function compose(all: Entry[], course: Subject[]) {
  if (
    outline.length !== catalog.count ||
    outline.some((entry, i) => entry.s !== catalog.subjects[i].id)
  )
    throw Error(
      "Check subject order in journey/outline.json against catalog.json",
    );
  if (
    handoffs.length !== catalog.projects.length ||
    handoffs.some((entry, i) => entry.id !== catalog.projects[i])
  )
    throw Error("Regenerate Harbor modules for this catalog");
  const byId = new Map(all.map((n) => [n.id, n]));
  if (byId.size !== all.length) throw Error("Duplicate checkpoint in catalog");
  const out: Entry[] = [],
    used = new Set<string>();
  function assign(
    n: Entry,
    unit: Unit,
    chapter: number,
    cursor: number,
    size: number,
    phase: Flow["phase"],
  ) {
    const prev = out.at(-1);
    const requires = new Set<string>(prev ? [prev.id] : []);
    const s = n.si + 1;
    if (n.work?.lane === 0 && n.work.i > 0)
      requires.add(tag(0, s, n.work.i - 1));
    if (n.work?.lane === 3 && n.work.i >= 2)
      requires.add(tag(3, s - 2, n.work.i - 2));
    if (n.work?.lane === 4 && n.work.i > 0)
      requires.add(tag(4, catalog.researchRounds[n.work.i - 1], n.work.i - 1));
    if (n.skill && n.part !== "trace")
      requires.add(s + "-" + n.skill.key + "-trace");
    if (n.part === "field") requires.add(s + "-" + n.skill!.key + "-implement");
    if (n.ontology) {
      for (const prior of files.slice(
        0,
        files.findIndex((f) => f.key === n.ontology!.key),
      ))
        requires.add(checkpoint(prior));
    }
    if (n.kind === "exam" || n.build) {
      for (const f of files.filter((f) => f.s <= s))
        requires.add(checkpoint(f));
    }
    if (n.kind === "exam") {
      for (const last of out.filter(
        (x) => x.si === n.si && x.flow?.cursor === x.flow?.size,
      ))
        requires.add(last.id);
      requires.add(tag(0, s, 4));
      requires.add(s + "-practical");
    }
    if (n.kind === "project" && n.build) requires.add(s + "-exam-0");
    if (n.kind === "final" || n.kind === "cap") {
      for (const a of out.filter(
        (x) =>
          !!x.build &&
          x.kind === "project" &&
          course[x.si].stage === course[n.si].stage,
      ))
        requires.add(a.id);
    }
    if (n.build) {
      const link = handoffs.find((h) => h.id === n.id)!;
      for (const key of link.needs) {
        const prior = handoffs.find((h) => h.key === key);
        if (prior) requires.add(prior.id);
      }
    }
    for (const parent of requires)
      if (!used.has(parent))
        throw Error(n.id + " requires " + parent + " first");
    if (used.has(n.id)) throw Error("Repeated step " + n.id);
    n.flow = {
      unit,
      chapter,
      cursor,
      size,
      phase,
      requires: [...requires],
      previous: prev?.id,
      previousTitle: prev && title(prev),
      subjectSize: 0,
    };
    if (prev?.flow) {
      prev.flow.next = n.id;
      prev.flow.nextTitle = title(n);
    }
    used.add(n.id);
    out.push(n);
  }
  for (const section of outline) {
    const si = section.s - 1,
      own = all.filter((n) => n.si === si),
      start = out.length;
    const sub = course[si],
      s = section.s;
    for (const [index, unit] of section.units.entries()) {
      const run: Entry[] = [];
      for (const key of unit.order) {
        const n = byId.get(key);
        if (!n || n.si !== si)
          throw Error("Missing or misplaced assignment " + key + " in " + s);
        if (n.skill) {
          const series = own.filter((x) => x.skill === n.skill);
          if (series.length !== 5 || series[0] !== n)
            throw Error("Workshop phase missing " + n.title);
          run.push(...series);
        } else {
          run.push(n);
          if (s === 1 && !n.part)
            run.push(...own.filter((w) => w.warm?.base === n.title));
        }
      }
      run.forEach((n, j) =>
        assign(n, unit, index + 1, j + 1, run.length, "learn"),
      );
    }
    const close = (
      items: Entry[],
      phase: Flow["phase"],
      chapter: number,
      label: string,
      why: string,
      example: string,
    ) => {
      const unit = {
        title: label,
        why,
        example,
        order: items.map((n) => n.id),
      };
      items.forEach((n, j) =>
        assign(n, unit, chapter, j + 1, items.length, phase),
      );
    };
    const i = section.units.length;
    const exam = own.find((n) => n.kind === "exam")!;
    exam.tests = exam.tests.concat(reviewChapters(out.slice(start)));
    // Add these after all existing questions, keeping saved exam positions intact.
    if (s === 1)
      exam.tests.push(
        ...basics
          .filter((_, i) => [2, 5, 9, 13, 16, 17, 21, 22].includes(i))
          .map(introLesson),
      );
    if (sub.capstone) {
      const final = own.find((n) => n.kind === "final")!;
      const focus = catalog.stages[sub.stage].ontology;
      const reasoning = out.filter(
        (n) =>
          n.part === "implement" &&
          focus.some((k) => n.skill?.key === "onto-" + k),
      );
      final.tests = final.tests.concat(
        traceStage(course, sub.stage),
        reviewChapters(reasoning, 3),
      );
    }
    const exit = own.find((n) => n.practical)!,
      project = own.find((n) => n.kind === "project" && n.build)!;
    const link = handoffs.find((x) => x.id === project.id)!;
    close(
      [
        exit,
        ...own.filter((n) => n.work?.lane === 5),
        own.find((n) => n.kind === "exam")!,
      ],
      "assess",
      i + 1,
      "Check readiness for " + sub.project.title,
      "Apply this subject without a worked solution, then answer questions on its core concepts and decisions. The project uses both skills.",
      "Your independent task is “" +
        exit.title +
        "”. The handoff you need to build comes next.",
    );
    close(
      [project],
      "build",
      i + 2,
      "Ship " + sub.project.title,
      section.goal,
      link.instructions,
    );
    if (sub.capstone) {
      close(
        [
          own.find((n) => n.kind === "final")!,
          own.find((n) => n.independent)!,
          own.find((n) => n.kind === "cap")!,
        ],
        "stage",
        i + 3,
        "Integrate " + sub.capstone.title,
        "Take the cumulative assessment, design an independent build, then run your stage capstone with the earlier modules.",
        handoffs.find((x) => x.id === s + "-cap-0")!.instructions,
      );
    }
    for (const [j, n] of out.slice(start).entries()) {
      n.ordinal = j + 1;
      n.flow!.subjectSize = out.length - start;
    }
  }
  if (all.length !== out.length)
    throw Error(
      "Unplaced work: " +
        all
          .filter((n) => !used.has(n.id))
          .map((n) => n.id)
          .join(", "),
    );
  return out;
}
export function unlocked(n: Entry, current: Entry | undefined, log: Log) {
  return (
    !!log["pass." + n.id] ||
    (n.id === current?.id &&
      (n.flow?.requires ?? []).every((id) => !!log["pass." + id]))
  );
}
export function blocks(nodes: Entry[]) {
  const groups: Entry[][] = [];
  for (const n of nodes) {
    if (groups.at(-1)?.[0]?.flow?.unit === n.flow?.unit && groups.length)
      groups.at(-1)!.push(n);
    else groups.push([n]);
  }
  return groups;
}
