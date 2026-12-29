import { replayModel, type Runs } from "./runtime.ts";
import { byID, type Objective } from "../program.ts";
import type { Log } from "../../engine.ts";
import { original, route, lesson, certify, completed } from "./route.ts";
import { workfile } from "../workfile.ts";
export type Work = {
  step?: number;
  drafts?: string[];
  solutions?: string[];
  tries?: number[];
  runs?: Runs;
  reused?: Record<string, string>;
};
const old = "draft.studio.ops-",
  current = "draft.studio.apply-";
export const deskKey = (o: Objective) => current + o.id;
export const priorKey = (o: Objective) => old + o.id;
const cache = new WeakMap<Work, { id: string; work: Work; passed: boolean }>();
export function history(o: Objective, log: Log) {
  const previous: Work = log[priorKey(o)]?.value;
  if (!previous || typeof previous !== "object") return;
  const known = cache.get(previous);
  if (known?.id === o.id) return known;
  const plan = original(o),
    dest = route(o);
  const work: Work = { solutions: [], drafts: [], tries: [] };
  let passed = false;
  dest.forEach(({ code }, k) => {
    const j = plan.findIndex((u) => u.code === code);
    if (j < 0) return;
    for (let t = 0; t < 3; t++) {
      const n = k * 3 + t;
      for (const name of ["solutions", "drafts", "tries"] as const) {
        const v = previous[name]?.[j * 3 + t];
        if (name === "tries" && typeof v === "number") work.tries![n] = v;
        if (name !== "tries" && typeof v === "string") work[name]![n] = v;
      }
    }
  });
  if (previous.solutions?.length === plan.length * 3) {
    try {
      certify(o, previous.solutions, true);
      passed = true;
    } catch {}
  }
  const saved = { id: o.id, work, passed };
  cache.set(previous, saved);
  return saved;
}
export function resume(o: Objective, log: Log): Work | undefined {
  return log[deskKey(o)]?.value ?? history(o, log)?.work;
}
// Reuse a complete, identical exercise only after replay with the receiving rubric.
// Evidence unique to a tool (acceptance, independent experiment) is never borrowed.
export function prepare(o: Objective, log: Log): Work {
  const prior = resume(o, log) || {};
  const goal = route(o);
  const solutions = Array.isArray(prior.solutions)
    ? prior.solutions.slice()
    : [];
  const reused = { ...prior.reused };
  const runs = { ...prior.runs };
  const need = new Set(
    goal.map((x) => x.code).filter((x) => x !== "@" && x !== "!"),
  );
  for (const [key, record] of Object.entries(log)) {
    if (!need.size) break;
    const legacy = key.startsWith(old);
    if (!legacy && !key.startsWith(current)) continue;
    const other = byID.get(key.slice(legacy ? old.length : current.length));
    const donor = record?.value?.solutions;
    if (!other || other.id === o.id || !Array.isArray(donor)) continue;
    const from = legacy ? original(other) : route(other);
    for (const code of need) {
      const target = goal.findIndex((u) => u.code === code) * 3;
      if (
        [0, 1, 2].some(
          (t) => solutions[target + t] || prior.drafts?.[target + t] != null,
        )
      ) {
        need.delete(code);
        continue;
      }
      const j = from.findIndex((u) => u.code === code) * 3;
      if (j < 0) continue;
      const signature = (m: ReturnType<typeof lesson>) =>
        JSON.stringify([m.task, m.input, m.help, m.starter, m.example, m.file]);
      if (
        ![0, 1, 2].every((t) => {
          const a = lesson(o, target + t),
            b = lesson(other, j + t, legacy);
          return (
            typeof donor[j + t] === "string" &&
            signature(a) === signature(b) &&
            replayModel(a, donor[j + t], record?.value?.runs?.[j + t]).pass
          );
        })
      )
        continue;
      for (let t = 0; t < 3; t++) {
        solutions[target + t] = donor[j + t];
        const run = record.value.runs?.[j + t];
        if (run) runs[target + t] = run;
      }
      reused[target] = other.id;
      need.delete(code);
    }
  }
  const done = completed(o, solutions, runs);
  return { ...prior, solutions, runs, reused, step: prior.step ?? done };
}
export function missing(o: Objective, d: any) {
  const f = workfile(o);
  if (f && d.fileCheck?.name !== f.name)
    return "Check " + f.name + " and select Keep check in lesson";
  return "";
}
