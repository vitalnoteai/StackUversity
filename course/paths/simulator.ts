import { inspectBench } from "./practice/route.ts";
import { workfile } from "./workfile.ts";
import { incident } from "./labs.ts";
import type { Objective } from "./program.ts";
import { guide } from "./guide.ts";
export type Controls = { n: number; b: number; mode: number };
export const initial: Controls = { n: 9, b: 3, mode: 0 };
export const inputs = {
  n: [7, 8, 9, 10, 11, 12, 13, 14, 15],
  b: [2, 3, 4, 5, 6],
  mode: [0, 1],
};
export function valid(c: Controls) {
  return (
    c &&
    inputs.n.includes(c.n) &&
    inputs.b.includes(c.b) &&
    inputs.mode.includes(c.mode)
  );
}
export function run(o: Objective, c: Controls) {
  const spec = incident(o, c.mode, false, c);
  return {
    lesson: o.id,
    operation: guide(o).steps[1],
    controls: c,
    scenario: spec.title,
    rule: spec.rule,
    input: spec.input,
    output: spec.expected,
  };
}
export function replay(o: Objective, runs: Controls[]) {
  if (
    !Array.isArray(runs) ||
    runs.length < 2 ||
    runs.length > 8 ||
    !runs.every(valid)
  )
    throw Error("Use two to eight valid runs.");
  const results = runs.map((c) => run(o, c));
  if (new Set(results.map((r) => JSON.stringify(r.output))).size < 2)
    throw Error("Change an input that affects the result and run again.");
  return results;
}
export type WorkCopy = { name: string; source: string; second?: string };
export function checkedFile(o: Objective, record: { file?: WorkCopy }) {
  const f = record.file;
  if (f === undefined) return;
  const spec = workfile(o);
  if (
    !spec ||
    !f ||
    f.name !== spec.name ||
    typeof f.source !== "string" ||
    f.source.length > 32000 ||
    // Only older ledger exports included a second response.
    (f.second !== undefined &&
      (spec.name !== "response.json" ||
        typeof f.second !== "string" ||
        f.second.length > 32000))
  )
    throw Error("This work file does not belong to the current exercise.");
  if (
    spec.check &&
    (spec.check(f.source).length ||
      (f.second !== undefined && spec.check(f.second).length))
  )
    throw Error("The attached file fails the artifact checks.");
  return f;
}
export function inspect(o: Objective, s: string) {
  const packet = JSON.parse(s);
  if (
    packet.lesson !== o.id ||
    !["studio-1", "studio-2"].includes(packet.format) ||
    (packet.format === "studio-2" && !packet.workshop) ||
    !Array.isArray(packet.runs) ||
    packet.runs.length > 8
  )
    throw Error("Choose the run record from this lesson.");
  const tasks =
    packet.workshop === undefined ? 0 : inspectBench(o, packet.workshop);
  const results =
    tasks && !packet.runs.length
      ? []
      : replay(
          o,
          packet.runs.map((r: any) => r.controls),
        );
  if (JSON.stringify(results) !== JSON.stringify(packet.runs))
    throw Error(
      "Replay differs. Check the inputs, outputs and lesson version.",
    );
  checkedFile(o, packet);
  return results.length + tasks;
}
