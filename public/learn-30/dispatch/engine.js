// Pure scoring functions shared by the browser and regression tests.
export const PRIOR = "stackuversity.practice30.2027-01-01.v1";
export const STORE = "stackuversity.dispatch.v1";
export const groups = [
  [1, 2, 3, 4, 5],
  [6, 7, 8, 9, 16],
  [10, 11, 12, 13, 14],
  [15, 17, 18],
];
export const terms = [
  "",
  "variables",
  "strings",
  "reassignment",
  "concatenation",
  "type conversion",
  "precedence",
  "floor division",
  "modulo",
  "true division",
  "comparisons",
  "Boolean expressions",
  "logical operators",
  "branch order",
  "indentation",
  "code tracing",
  "updated counts",
  "load calculations",
  "combined decisions",
];
export const stations = [
  [
    "Radio room",
    "Restore the radio signal",
    "The radio is live. A stranded convoy has sent its location.",
  ],
  [
    "Supply depot",
    "Load the convoy",
    "The trucks are packed. The control tower needs a clear route.",
  ],
  [
    "Control tower",
    "Reopen the roads",
    "The route is clear. Three transmissions stand between the convoy and home.",
  ],
  [
    "Final dispatch",
    "Bring the convoy home",
    "The convoy is home. All four stations are back online.",
  ],
];
export const idOf = (skill, form) => skill + "-" + form;
export const skillOf = (id) => Number(id.split("-")[0]);
export const alt = (id) => idOf(skillOf(id), id.endsWith("-0") ? 1 : 0);
const defaultReview = [4, 5, 7, 9, 16, 13];
const transfer = [1, 3, 6, 8, 10, 12, 14];
export function review(source, keys) {
  const r = {
    checked: 0,
    first: 0,
    confirmed: [],
    latest: 0,
    hints: 0,
    trace: 0,
    steps: 0,
    focus: [],
    strong: [],
    recovered: [],
    missed: [],
    hinted: [],
  };
  const extra = new Set(),
    known = new Set(),
    attempted = new Set();
  keys.forEach((key, i) => {
    const a = source?.answers?.[i];
    if (!Array.isArray(a)) return;
    const answers = a.filter(
      (x) => Number.isInteger(x?.choice) && x.choice >= 0 && x.choice <= 3,
    );
    if (!answers.length) return;
    const first = answers[0],
      last = answers.at(-1),
      k = i + 1;
    attempted.add(k);
    r.checked++;
    if (first.choice === key) r.first++;
    if (last.choice === key) r.latest++;
    else r.missed.push(k);
    if (answers.some((x) => x.hint)) {
      r.hints++;
      r.hinted.push(k);
    }
    if (first.choice !== key && last.choice === key) r.recovered.push(k);
    if (answers.some((x) => x.choice !== key || x.hint)) extra.add(k);
    else {
      known.add(k);
      r.confirmed.push(k);
    }
  });
  // These eight positions correspond to the Day 1 trace. A wrong downstream
  // prediction may follow an earlier mistake, so prioritize the first divergence.
  const order = [5, 16, 7, 8, 10, 13, 14, 15];
  if (Array.isArray(source?.trace)) {
    source.trace.slice(0, 8).forEach((t, i) => {
      if (typeof t?.ok !== "boolean") return;
      r.steps++;
      if (t.ok) r.trace++;
      else if (!r.firstGap) {
        r.firstGap = i + 1;
        extra.add(order[i]);
      }
    });
    if (source.trace[1]?.ok === true) attempted.add(16);
  }
  for (const k of defaultReview) if (!attempted.has(k)) extra.add(k);
  for (const k of transfer) if (!attempted.has(k)) known.add(k);
  r.focus = [...extra];
  r.strong = [...known].filter((k) => !extra.has(k));
  return r;
}
export function newRun(profile, last, day) {
  const recent = new Set(
    (last?.records || []).filter(needsReview).map((t) => skillOf(t.id)),
  );
  const lanes = groups.map((set) => {
    const main = set.map((k) => {
      const prior = last?.lanes.flat().find((id) => skillOf(id) === k);
      if (prior) return alt(prior);
      return idOf(k, Number(profile.strong.includes(k)));
    });
    return [
      ...main,
      ...main
        .filter((id) =>
          last ? recent.has(skillOf(id)) : profile.focus.includes(skillOf(id)),
        )
        .map(alt),
    ];
  });
  return {
    lanes,
    level: 0,
    index: 0,
    records: [],
    phase: "play",
    started: day,
  };
}
export const current = (run) => run.lanes[run.level][run.index];
export const needsReview = (t) => t.hint || t.tries.some((x) => !x.right);
export const done = (t) => !!t?.tries.at(-1)?.right;
export function record(run, day) {
  const id = current(run);
  let t = run.records.find((x) => x.id === id);
  if (!t) {
    t = { id, tries: [], hint: false, day, level: run.level };
    run.records.push(t);
  }
  return t;
}
export function submit(run, bank, choice, day) {
  if (
    !Number.isInteger(choice) ||
    choice < 0 ||
    choice > 3 ||
    run.phase !== "play"
  )
    return;
  const t = record(run, day);
  if (done(t) || t.tries.some((x) => x.choice === choice)) return;
  const right = bank[t.id].key === choice;
  t.tries.push({ choice, right, day, hint: t.hint });
  if (right) {
    const lane = run.lanes[run.level];
    if (needsReview(t) && !lane.includes(alt(t.id))) lane.push(alt(t.id));
  }
}
export function next(run) {
  const t = run.records.find((x) => x.id === current(run));
  if (!done(t) || run.phase !== "play") return;
  if (run.index + 1 < run.lanes[run.level].length) run.index++;
  else run.phase = run.level === 3 ? "done" : "unlock";
}
export function advance(run) {
  if (run.phase !== "unlock") return;
  run.level++;
  run.index = 0;
  run.phase = "play";
}
export function scores(records) {
  let xp = 0,
    streak = 0,
    best = 0,
    checked = 0,
    first = 0,
    unaided = 0,
    hints = 0,
    corrected = 0,
    last = 0;
  for (const t of records) {
    if (!t.tries.length) continue;
    checked++;
    if (t.hint) hints++;
    if (t.tries[0].right) first++;
    if (needsReview(t)) streak = 0;
    last = 0;
    if (done(t)) {
      if (t.tries.length > 1) {
        last = 40;
        corrected++;
      } else if (t.hint) last = 70;
      else {
        streak++;
        unaided++;
        best = Math.max(streak, best);
        last = 100 + (streak % 3 === 0 ? 25 : 0);
      }
      xp += last;
    }
  }
  return { xp, streak, best, checked, first, unaided, hints, corrected, last };
}
