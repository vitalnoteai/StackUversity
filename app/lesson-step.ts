import { useState } from "react";
import type { Log } from "../course/engine";

// Reuse the primer's existing resume key. A saved challenge from before the
// three-step layout must still open at the learner's work on the first visit.
export function useLessonStep(
  id: string,
  log: Log,
  save: (key: string, value: number) => void,
  resumeChallenge: boolean,
  replay = false,
) {
  const key = "draft.guide." + id;
  const [part, setPart] = useState<0 | 1 | 2>(() => {
    if (replay) return 0;
    const saved = log[key]?.value;
    if (saved === 0 || saved === 1 || saved === 2) return saved;
    return resumeChallenge ? 2 : 0;
  });
  function go(step: number) {
    if (step !== 0 && step !== 1 && step !== 2) return;
    setPart(step);
    if (!replay) save(key, step);
    window.scrollTo(0, 0);
  }
  return { part, go };
}
