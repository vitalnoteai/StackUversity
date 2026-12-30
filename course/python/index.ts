import { basics, introId, introLesson, type Primer } from "../basics.ts";
import { type Log, type Node, targets } from "../engine.ts";
import { changed, lessonId, wanted, type Lesson, type Unit } from "./model.ts";
import { seating } from "./seating.ts";
import { setup } from "./setup.ts";
import { orders } from "./orders.ts";
import { files } from "./files.ts";
import { testing } from "./testing.ts";
import { tools } from "./tools.ts";
import { design } from "./design.ts";
import { interfaces } from "./interfaces.ts";
import { reuse } from "./reuse.ts";
import { windows } from "./windows.ts";
import { performance } from "./performance.ts";
import { waiting } from "./waiting.ts";
import { packages } from "./packages.ts";
import { graduation } from "./graduation.ts";

export const units: Unit[] = [
  seating,
  setup,
  orders,
  files,
  testing,
  tools,
  design,
  interfaces,
  reuse,
  windows,
  performance,
  waiting,
  packages,
  graduation,
];

// The first 24 and every later lesson use the same Primer and player.
// Additional information only describes the work the real Python lab checks.
function primer(l: Lesson, unit: Unit): Primer {
  const [from, to, , why] = l.change;
  const literal = (s: string) => (s.trim() ? "`" + s + "`" : "an empty string");
  return {
    key: lessonId(l),
    title: l.title,
    goal: l.story,
    idea: l.idea,
    why: l.why,
    er: l.everyday,
    parts: l.demo.map(([line, name, meaning], index) => [
      line + (index === l.demo.length - 1 ? "" : "\n"),
      name,
      meaning,
    ]),
    output: l.output,
    compare: [changed(l), l.change[2], why],
    tryIt:
      l.practice ??
      "Run the example. Change " +
        literal(from) +
        " to " +
        literal(to) +
        ". Predict what will change, then run it again and compare.",
    tip: l.tip,
    trap: l.trap ?? why,
    quiz: l.predict[0] + "⇒" + l.predict[1],
    ask: "What does this program display?",
    hint: l.predict[2],
    starter: l.starter,
    change: l.job,
    target: wanted(l.checks[0]),
    refs: [l.reference || unit.reference],
  };
}
export type PythonNode = Node & { ordinal: number; section: number };
export const path: PythonNode[] = basics.map((b, i) => ({
  id: introId(b),
  si: 0,
  section: 0,
  ordinal: i + 1,
  title: b.title,
  kind: "level",
  tests: [introLesson(b)],
  xp: 50,
}));
export const sections = [
  {
    name: "Read and write Python",
    purpose:
      "Follow one instruction at a time, then repair the report for a shift.",
    finish:
      "Fix a broken program and use the same calculation on another shift.",
  },
  ...units,
];
let workspace = false;
for (const [index, unit] of units.entries()) {
  for (const l of unit.lessons) {
    const ordinal = path.length + 1;
    if (
      !l.needs.length ||
      [
        ...l.needs,
        ...(l.carry ? [l.carry] : []),
        ...Object.values(l.from ?? {}),
        ...Object.values(l.context ?? {}),
      ].some((n) => !Number.isInteger(n) || n < 1 || n >= ordinal)
    )
      throw Error("Check earlier lessons for " + l.key);
    if (path.some((n) => n.id === lessonId(l)))
      throw Error("Duplicate Python lesson " + l.key);
    if (l.key === "install-python") workspace = true;
    const b = primer(l, unit);
    path.push({
      id: lessonId(l),
      si: 0,
      kind: "level",
      section: index + 1,
      ordinal,
      title: l.title,
      tests: [{ ...introLesson(b), python: { ...l, workspace } }],
      xp: 50,
    });
  }
}
export const groups = sections.map((u, i) => ({
  ...u,
  steps: path.filter((n) => n.section === i),
}));
export const passed = (log: Log, n: Node) => !!log["pass." + n.id];
export const returnDelay = 7 * 24 * 60 * 60 * 1000;
export function position(log: Log, now = Date.now()) {
  const first = path.find((n) => !passed(log, n));
  const returnAt =
    first?.tests[0].python?.lab === "return"
      ? log["pass.py-app-release"].at + returnDelay
      : undefined;
  const waitingUntil = returnAt && returnAt > now ? returnAt : undefined;
  const current = waitingUntil ? undefined : first;
  const done = path.filter((n) => passed(log, n));
  const xp = done.reduce(
    (sum, n) =>
      sum +
      n.xp +
      25 * [0, 1, 2].filter((i) => log["review." + n.id + "-" + i]).length,
    0,
  );
  return {
    current,
    waitingUntil,
    complete: !first,
    count: done.length,
    xp,
    rank: targets.filter((x) => xp >= x).length - 1,
  };
}
export function previous(l: Lesson, log: Log) {
  if (!l.carry) return;
  const n = path[l.carry - 1];
  const code = log["pass." + n.id]?.value?.code;
  if (typeof code !== "string" || code.length > 4100 || !code.trim()) return;
  if (l.key === "all-shows")
    return code.trimEnd() + "\n\n" + l.starter.split("\n\n")[1];
  return code;
}

export function submittedFiles(n: PythonNode, log: Log) {
  const saved = log["pass." + n.id]?.value;
  const l = n.tests[0].python;
  const data: Record<string, string> = {};
  if (typeof saved?.code !== "string") return data;
  data[l?.file ?? "challenge.py"] = saved.code;
  Object.keys(l?.extras ?? {}).forEach((name, i) => {
    const value = log["proof.files." + n.id + "-" + i]?.value;
    if (typeof value === "string") data[name] = value;
  });
  return data;
}
export function contextFiles(l: Lesson, log: Log) {
  const entries = Object.entries(l.context ?? {}).map(([file, n]) => [
    file,
    submittedFiles(path[n - 1], log)[file],
  ]);
  return Object.fromEntries(
    entries.filter(([, value]) => typeof value === "string"),
  ) as Record<string, string>;
}
export function earlierFile(l: Lesson, file: string, log: Log) {
  const n = l.from?.[file];
  return n ? submittedFiles(path[n - 1], log)[file] : undefined;
}
