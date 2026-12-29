import type { Primer } from "./basics.ts";
import { judge, type Spec } from "./grader.ts";

// The display and grader must agree, including lessons with no supplied inputs.
export function editSpec(b: Primer): Spec {
  return {
    mode: "warm",
    key: "basics-" + b.key,
    tests: [b.cases?.[0] ?? [{}, b.target]],
    hint: b.hint,
  };
}
export function checkEdit(b: Primer, program: string) {
  return judge(program, editSpec(b));
}
