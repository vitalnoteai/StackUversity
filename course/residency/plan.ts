import type { Log } from "../engine.ts";
import type { Case, Entry } from "../stack.ts";
import { traces } from "./traces.ts";
export type Ticket = {
  s: number;
  service: string;
  title: string;
  incident: string;
  deadline: string;
  client: string;
  peer: string;
  why: string;
  er: string;
  plan: string[];
  decision: string;
  contract: string;
  helper: string;
  starter: string;
  tests: Case[];
  hint: string;
  change: string;
  later: Case[];
  review: string;
  hazard: string;
  refs: string[];
};
export const areas = [
  "Foundations",
  "Software delivery",
  "AI & machine learning",
  "Production operations",
  "Engineering leadership",
  "Independent research",
];
export const papers = [4, 11, 20, 14, 24, 23];
export const lanes = [
  "Team tickets",
  "Source library",
  "On call",
  "Compute",
  "Research",
  "Blind exams",
] as const;
export const steps = ["Decide", "Reproduce", "Repair", "Review", "Maintain"];
export type Work = {
  lane: number;
  s: number;
  i: number;
  goal: string;
  area: number;
};
export const tag = (lane: number, s: number, i: number) =>
  "work-" + lane + "-" + s + "-" + i;
export function schedule(tickets: Ticket[]) {
  const list: Entry[] = [];
  const add = (
    lane: number,
    s: number,
    i: number,
    title: string,
    goal: string,
    area: number,
    at = s,
  ) => {
    list.push({
      id: tag(lane, s, i),
      si: at - 1,
      kind: "level",
      part: "residency",
      title,
      tests: [],
      xp: lane === 5 ? 250 : lane === 0 ? [75, 100, 125, 100, 150][i] : 150,
      work: { lane, s, i, goal, area },
    });
  };
  for (const t of tickets) {
    const s = t.s,
      base =
        s <= 4
          ? 0
          : s <= 11
            ? 1
            : s <= 15
              ? 3
              : s <= 19
                ? 2
                : s === 20 || s === 24
                  ? 4
                  : 5;

    const goals = [
      "Resolve competing requirements and write a decision for the shift lead.",
      "Build a regression test that exposes the defect and accepts correct behavior.",
      "Repair the service and pass its contract and your original regression test.",
      "Review the change, respond to a teammate and define the rollback signal.",
      "Extend the previously accepted code while keeping old clients working.",
    ];
    for (let i = 0; i < 5; i++)
      add(
        0,
        s,
        i,
        steps[i] + " · " + (i === 4 ? t.service : t.title),
        goals[i],
        i === 3 || i === 0 ? 4 : base,
        s,
      );
  }
  traces.forEach((a, i) =>
    add(
      1,
      a.s,
      i,
      a.title,
      a.prompt,
      a.s < 5 ? 0 : a.s <= 10 ? 1 : a.s === 14 ? 3 : a.s === 22 ? 5 : 2,
    ),
  );
  [4, 6, 9, 13, 14, 19].forEach((s, i) =>
    add(
      2,
      s,
      i,
      [
        "The backed-up queue",
        "The retry spiral",
        "A leaking canary",
        "The failed region",
        "The second wave",
        "Inference overload",
      ][i],
      "Take command of a simulated incident and prove a stable recovery within budget.",
      3,
    ),
  );
  add(
    2,
    13,
    6,
    "Roll out a dispatch policy",
    "Stage a real versioned server policy, probe the canary, roll back and promote a corrected release.",
    3,
  );
  [16, 17, 18, 19].forEach((s, i) =>
    add(
      3,
      s,
      i,
      [
        "Write a bounded compute shader",
        "Reconcile unequal training shards",
        "Reduce a tile in parallel",
        "Recover a lost training shard",
      ][i],
      [
        "Map one invocation to each output and verify a non-aligned batch.",
        "Use local workers to fit a model and compare with the centralized fit.",
        "Synchronize shared memory and check a reduction across workgroups.",
        "Recover from a failed worker without losing or duplicating observations.",
      ][i],
      2,
    ),
  );
  [21, 21, 22, 23, 23, 23].forEach((s, i) =>
    add(
      4,
      s,
      i,
      [
        "Design a falsifiable experiment",
        "Write a scheduling policy",
        "Replicate the frozen run",
        "Challenge the result on unseen shifts",
        "Defend a claim under cross-examination",
        "Independent replication packet",
      ][i],
      [
        "Register a hypothesis and a minimum useful effect before observing results.",
        "Code your own rule and estimate its effect against the chosen baseline.",
        "Re-execute the original code and seeds and compare all paired observations.",
        "Inspect a shifted workload and uncertainty in the effect size.",
        "Decide what the evidence supports and answer a competing explanation.",
        "Give a second investigator an anonymous, executable package for independent replication.",
      ][i],
      5,
    ),
  );
  papers.forEach((s, i) =>
    add(
      5,
      s,
      i,
      areas[i] + " · blind practical",
      "Solve a fresh case without hints. Submit code, a rationale and evidence for an oral review.",
      i,
    ),
  );
  return list;
}
export function sufficient(v: unknown, min = 45) {
  return (
    typeof v === "string" &&
    v.trim().length >= min &&
    new Set(v.trim().toLowerCase().split(/\s+/)).size >=
      Math.min(7, Math.ceil(min / 6))
  );
}
export function signed(n: Entry, log: Log) {
  const b = log["pass." + n.id],
    p = log["proof." + n.id]?.value;
  return !!(
    b &&
    p &&
    p.revision === b.at &&
    p.id === n.id &&
    p.independent === true &&
    p.decision === "pass" &&
    p.who?.trim().length >= 3 &&
    p.role?.trim().length >= 3 &&
    Array.isArray(p.notes) &&
    p.notes.length === 3 &&
    p.notes.every((v: string) => sufficient(v, 60)) &&
    new Set(p.notes).size === 3
  );
}
export function metrics(path: Entry[], log: Log) {
  const work = path.filter((n) => !!n.work);
  return areas.map((area, i) => {
    const tasks = work.filter((n) => n.work!.area === i),
      paper = tasks.find((n) => n.work!.lane === 5)!;
    const earned = tasks.filter((n) => log["pass." + n.id]).length;
    const subjects = [
      [1, 2, 3, 4],
      [5, 6, 7, 8, 9, 10, 11],
      [16, 17, 18, 19, 20],
      [6, 9, 12, 13, 14, 15, 19],
      [2, 10, 20, 24],
      [16, 21, 22, 23],
    ][i];
    const core = path.filter((n) => !n.work && subjects.includes(n.si + 1));
    const complete = core.filter((n) => log["pass." + n.id]).length;
    const review = signed(paper, log);
    const total = Math.floor(
      (40 * complete) / core.length +
        (40 * earned) / tasks.length +
        (review ? 20 : 0) +
        1e-9,
    );
    return {
      area,
      paper,
      earned,
      possible: tasks.length,
      review,
      total,
      core: core.length,
      complete,
    };
  });
}
