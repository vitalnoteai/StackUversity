import type { Skill } from "../stack.ts";
export function examples(skill: Skill, variant = 0) {
  const misses = skill.wrong,
    good = skill.tests.map((_, i) => i).filter((i) => !misses.includes(i));
  const pass = [good[variant % good.length], good[(variant + 1) % good.length]];
  const miss = misses[variant % misses.length];
  pass.splice(
    (Array.from(skill.key).reduce((s, c) => s + c.charCodeAt(0), 0) + variant) %
      3,
    0,
    miss,
  );
  return pass;
}
export const python = (v: any): string =>
  Array.isArray(v)
    ? "[" + v.map(python).join(", ") + "]"
    : v === null
      ? "None"
      : v === true
        ? "True"
        : v === false
          ? "False"
          : typeof v === "object"
            ? "{" +
              Object.entries(v)
                .map(([k, x]) => JSON.stringify(k) + ": " + python(x))
                .join(", ") +
              "}"
            : JSON.stringify(v);
