import { catalog } from "../catalog.ts";
import type { Log } from "../engine.ts";
import { briefs, readyOriginal, documentation } from "../independent.ts";
import { workshopProgram, finalCases, workshopIssue } from "../invention.ts";
import { type Project } from "../projects.ts";

// A private release can be rolled back. Replay only the exact revision that
// earned the student's stage credit, even if their working copy has changed.
export const originalKey = (id: string) => "proof.studio.accepted." + id;
export function releasedOriginal(id: string, log: Log) {
  const receipt = log["pass." + id]?.value;
  if (!receipt?.version) return;
  return [originalKey(id), "proof.studio.live." + id, "proof.studio.prev." + id]
    .map((k) => log[k]?.value as Project | undefined)
    .find((p) => p?.id === id && p.revision === receipt.version && p.original);
}
export function replayPlan(id: string, log: Log) {
  const ids = catalog.replayIds(id);
  const prior = briefs.filter((b) => ids.includes(b.id));
  return prior.map((b) => {
    const credit = log["pass." + b.id]?.value;
    const p = releasedOriginal(b.id, log);
    if (!p) {
      const error = credit?.pinned
        ? "Sync or resubmit the missing release."
        : "";
      return { title: b.title, legacy: !error, error };
    }
    const error =
      readyOriginal(p) || documentation(p) || (p.study ? workshopIssue(p) : "");
    return {
      title: p.title,
      legacy: false,
      error,
      platform: p.platform,
      version: p.revision,
      count: finalCases(p).length,
      program: !error ? workshopProgram(p) : undefined,
    };
  });
}
