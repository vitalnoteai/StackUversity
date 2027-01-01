export const key = "stackuversity.final.2027-01-01.v1";
export const letters = "ABCD";
export const day = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Chicago" }).format(
    new Date(),
  );
export const levels = ["", "Recognize", "Apply", "Combine"];
export function blank(items) {
  return upgrade(items, {
    at: 0,
    picks: items.map(() => null),
    flags: items.map(() => false),
    dates: items.map(() => null),
    submitted: null,
  });
}
// Old finals had editable drafts and a single all-at-once submission.
// Preserve every choice, date and flag. Never grade a legacy draft on load.
export function upgrade(items, s) {
  if (!s.checked) {
    s.checked = items.map(() => !!s.submitted);
    s.follow = items.map(() => null);
    if (s.submitted) s.prior = {};
  }
  return s;
}
const option = (v) => Number.isInteger(v) && v >= 0 && v < 4;
export function valid(items, s) {
  const sized = (a) => Array.isArray(a) && a.length === items.length;
  return (
    s &&
    Number.isInteger(s.at) &&
    !!items[s.at] &&
    sized(s.picks) &&
    sized(s.dates) &&
    sized(s.flags) &&
    sized(s.checked) &&
    sized(s.follow) &&
    s.flags.every((f) => typeof f === "boolean") &&
    s.picks.every((v, i) =>
      v === null
        ? s.dates[i] === null
        : option(v) && typeof s.dates[i] === "string",
    ) &&
    s.checked.every(
      (b, i) => typeof b === "boolean" && (!b || s.picks[i] !== null),
    ) &&
    s.follow.every(
      (a, i) =>
        a === null ||
        (s.checked[i] && option(a?.choice) && typeof a.date === "string"),
    ) &&
    (s.submitted === null ||
      (typeof s.submitted === "string" && s.checked.every(Boolean)))
  );
}
// Prefer the matching practice quiz item. Use a matching Night Shift first
// answer when the original practice question has no record in this browser.
export function snapshot(quiz, game) {
  const prior = {};
  function add(id, source, ok, hint) {
    if (!prior[id] && typeof ok === "boolean")
      prior[id] = { source, ok, hint: !!hint };
  }
  for (let id = 1; id <= 15; id++) {
    const row = quiz?.answers?.[id - 1]?.[0];
    if (row) add(id, "Practice", row.ok, row.hint);
  }
  const runs = Array.isArray(game?.history) ? [...game.history] : [];
  runs.push(game?.active);
  for (const run of runs) {
    if (!Array.isArray(run?.records)) continue;
    for (const row of run.records) {
      const first = row?.tries?.[0],
        id = Number(String(row?.id).split("-")[0]);
      if (first && id >= 1 && id <= 18)
        add(id, "Night Shift", first.right, first.hint);
    }
  }
  return prior;
}
export function submit(items, s, i, date, prior) {
  if (!items[i] || s.submitted || s.checked[i] || !option(s.picks[i]))
    return false;
  s.prior ??= prior || {};
  s.checked[i] = true;
  s.dates[i] = date;
  if (s.checked.every(Boolean)) {
    s.correct = grade(items, s).correct;
    s.submitted = date;
  }
  return true;
}
export function followUp(items, s, i, choice, date) {
  if (!items[i] || !s.checked[i] || s.follow[i] || !option(choice))
    return false;
  s.follow[i] = { choice, date };
  return true;
}
export function rating(q, s) {
  const i = q.id - 1;
  if (!s.checked[i]) return null;
  const right = s.picks[i] === q.key;
  const unsure = s.flags[i];
  const extra = s.follow[i];
  const followRight = extra ? extra.choice === q.check.key : null;
  const primary = right
    ? unsure
      ? "Correct · marked unsure"
      : "Demonstrated"
    : "Needs practice";
  let message = primary;
  const prior = s.prior?.[q.related];
  if (prior && right && !unsure && !prior.ok)
    message = "Correct after a related practice miss";
  if (prior && right && !unsure && prior.ok && prior.hint)
    message = "Correct here without a hint";
  if (prior && !right && prior.ok) message = "Revisit this application";
  if (followRight === true)
    message = right ? "Correct again" : "Correct after coaching";
  if (followRight === false)
    message = right ? "Mixed results" : "Needs more practice";
  return { right, unsure, followRight, primary, message, level: q.level };
}
export function grade(items, s) {
  if (!valid(items, s) || !s.checked.every(Boolean))
    throw Error("Submit every question before grading.");
  const groups = new Map(),
    byLevel = levels.map(() => ({ right: 0, n: 0, unsure: 0 })),
    misses = [],
    unsure = [],
    followRight = [],
    followMiss = [];
  for (const [i, q] of items.entries()) {
    const r = rating(q, s);
    const right = Number(r.right);
    if (!right) misses.push(q.id);
    if (s.flags[i]) unsure.push(q.id);
    if (r.followRight !== null)
      (r.followRight ? followRight : followMiss).push(q.id);
    const level = byLevel[q.level];
    level.n++;
    level.right += right;
    level.unsure += Number(r.unsure);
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
  return {
    correct: items.length - misses.length,
    misses,
    unsure,
    groups,
    byLevel,
    followRight,
    followMiss,
  };
}
// Day 1 began with a changing census. Compare three harder applications
// of that same distinction without inferring a baseline percentage.
export function startingPoint(items, s) {
  const ids = [1, 26, 28];
  const hits = ids.filter((id) => s.picks[id - 1] === items[id - 1].key).length;
  const marked = ids.filter((id) => s.flags[id - 1]).length;
  return (
    "Day 1 started with a changing census. You distinguished a saved value from a live update on " +
    hits +
    " of 3 questions (1, 26 and 28)." +
    (marked ? " You marked " + marked + " unsure." : "")
  );
}
export function report(items, s) {
  if (!s.submitted) throw Error("Submit before exporting.");
  const { correct, misses, unsure, groups, byLevel, followRight, followMiss } =
    grade(items, s);
  const ids = (xs) =>
    xs.map((id) => id + " " + items[id - 1].skill).join(", ") || "None";
  return [
    "StackUversity · Day 1 Python final · v1 · " + s.submitted + " CT",
    "First submission · " + correct + "/" + items.length,
    ...Array.from(groups, ([name, v]) => name + " · " + v.right + "/" + v.n),
    ...levels
      .slice(1)
      .map(
        (name, i) =>
          "Level " +
          (i + 1) +
          " " +
          name +
          " · " +
          byLevel[i + 1].right +
          "/" +
          byLevel[i + 1].n,
      ),
    startingPoint(items, s),
    "Missed · " + ids(misses),
    "Marked unsure · " + ids(unsure),
    "Answers · " + s.picks.map((p, i) => i + 1 + letters[p]).join(" "),
    "Follow-ups correct · " + ids(followRight),
    "Follow-ups missed · " + ids(followMiss),
  ].join("\n");
}
