import type { Skill } from "../course/stack";
import fixtures from "./practice-fixtures.json";

// Independent examples for diagnostics, tests and implementations. A few
// finite input spaces need a small variant to leave graded cases untouched.
type Practice = Pick<Skill, "tests" | "wrong" | "demo" | "out"> &
  Partial<Pick<Skill, "task" | "bad">>;
const cases = fixtures as unknown as Record<string, Practice>;
export function practiceSkill(s: Skill): Skill {
  return { ...s, ...cases[s.s + "-" + s.key] };
}
