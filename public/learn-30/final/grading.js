export const key = "stackuversity.final.2027-01-01.v1";
export const letters = "ABCD";
export const day = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Chicago" }).format(
    new Date(),
  );
export function blank(items) {
  return {
    at: 0,
    picks: items.map(() => null),
    flags: items.map(() => false),
    dates: items.map(() => null),
    submitted: null,
  };
}
export function valid(items, s) {
  const sized = (a) => Array.isArray(a) && a.length === items.length;
  return (
    s &&
    Number.isInteger(s.at) &&
    !!items[s.at] &&
    sized(s.picks) &&
    sized(s.dates) &&
    sized(s.flags) &&
    s.flags.every((f) => typeof f === "boolean") &&
    s.picks.every((v, i) =>
      v === null
        ? s.dates[i] === null
        : Number.isInteger(v) &&
          v >= 0 &&
          v < 4 &&
          typeof s.dates[i] === "string",
    ) &&
    (s.submitted === null ||
      (typeof s.submitted === "string" && !s.picks.includes(null)))
  );
}
export function grade(items, s) {
  if (!valid(items, s) || s.picks.includes(null))
    throw Error("Answer every question before grading.");
  const groups = new Map(),
    misses = [],
    unsure = [];
  for (const [i, q] of items.entries()) {
    const right = Number(s.picks[i] === q.key);
    if (!right) misses.push(q.id);
    if (s.flags[i]) unsure.push(q.id);
    for (const category of [
      q.kind === "output" ? "Code output" : "Terminology",
      q.topic,
    ]) {
      if (!groups.has(category)) groups.set(category, { right: 0, n: 0 });
      const score = groups.get(category);
      score.n++;
      score.right += right;
    }
  }
  return { correct: items.length - misses.length, misses, unsure, groups };
}
export function report(items, s) {
  if (!s.submitted) throw Error("Submit before exporting.");
  const { correct, misses, unsure, groups } = grade(items, s);
  const ids = (xs) =>
    xs.map((id) => id + " " + items[id - 1].skill).join(", ") || "None";
  return [
    "StackUversity · Day 1 Python final · v1 · " + s.submitted + " CT",
    "First submission · " + correct + "/" + items.length,
    ...Array.from(groups, ([name, v]) => name + " · " + v.right + "/" + v.n),
    "Missed · " + ids(misses),
    "Marked unsure · " + ids(unsure),
    "Answers · " + s.picks.map((p, i) => i + 1 + letters[p]).join(" "),
  ].join("\n");
}
