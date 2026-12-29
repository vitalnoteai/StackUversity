import type { Primer } from "./basics.ts";
import { judge } from "./grader.ts";

// Use the same isolated output check as the other Python script exercises.
export function checkEdit(b: Primer, program: string) {
  return judge(program, {
    mode: "warm",
    tests: b.cases ?? [[{}, b.target]],
    hint: b.hint,
  });
}
