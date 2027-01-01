// Run with Node 24. Question snippets are always treated as data.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  PRIOR,
  STORE,
  groups,
  terms,
  stations,
  idOf,
  skillOf,
  alt,
  review,
  newRun,
  current,
  record,
  submit,
  done,
  next,
  advance,
  scores,
} from "./engine.js";

const read = (file) =>
  JSON.parse(readFileSync(new URL(file, import.meta.url), "utf8"));
const copy = (value) => JSON.parse(JSON.stringify(value));
const date = "2027-01-01";
const text = (s) => typeof s === "string" && s.trim().length > 0;
const bank = {};
const tags = new Set();
const files = ["signal", "depot", "tower", "final"];
assert.equal(stations.length, files.length);
assert.equal(new Set(groups.flat()).size, 18);
assert.notEqual(PRIOR, STORE);
for (const [level, file] of files.entries()) {
  const questions = read(file + ".json");
  const lane = groups[level];
  assert.deepEqual(
    questions.map((q) => q.skill),
    lane.flatMap((k) => [k, k]),
  );
  for (const [index, q] of questions.entries()) {
    const id = idOf(q.skill, index % 2);
    assert(!bank[id] && text(terms[q.skill]), id);
    assert.equal(skillOf(id), q.skill);
    assert.equal(alt(alt(id)), id);
    for (const field of ["tag", "ask", "code", "hint"])
      assert(text(q[field]), id + " " + field);
    assert(!tags.has(q.tag), q.tag);
    tags.add(q.tag);
    for (const values of [q.options, q.why]) {
      assert(
        Array.isArray(values) && values.length === 4 && values.every(text),
        id,
      );
      assert.equal(new Set(values.map((s) => s.trim())).size, 4, id);
    }
    assert(Number.isInteger(q.key) && q.key >= 0 && q.key < 4, id);
    if (index % 2) assert.notEqual(q.code, bank[alt(id)].code);
    bank[id] = q;
  }
}
assert.equal(Object.keys(bank).length, 36);

// Use the shipped Day 1 key and synthetic attempts. Never read a learner's storage.
const quiz = read("../days/01/quiz.json");
const keys = quiz.map((q) => q.answer);
const trace = read("../days/01/trace.json").steps.map(() => ({ ok: true }));
assert.equal(keys.length, 15);
assert.equal(trace.length, 8);
const prior = {
  answers: keys.map((choice) => [{ choice, hint: false }]),
  trace,
};
const clean = review(prior, keys);
assert.deepEqual(
  clean.strong,
  keys.map((_, i) => i + 1),
);
assert.deepEqual(clean.focus, []);
const fallback = review(null, keys);
assert.equal(fallback.checked, 0);
assert.deepEqual(fallback.focus, [4, 5, 7, 9, 16, 13]);
assert.deepEqual(
  review({ answers: [[null, { choice: 7 }, { choice: "2" }]] }, keys),
  fallback,
);

const mixed = copy(prior);
mixed.answers[3].unshift({ choice: (keys[3] + 1) % 4 }); // Corrected later
mixed.answers[6][0].hint = true;
mixed.answers[8][0].choice = (keys[8] + 1) % 4;
mixed.trace[1].ok = mixed.trace[2].ok = mixed.trace[3].ok = false;
const profile = review(mixed, keys);
assert.deepEqual(
  [profile.checked, profile.first, profile.latest, profile.hints],
  [15, 13, 14, 1],
);
assert.deepEqual(
  [profile.missed, profile.recovered, profile.hinted],
  [[9], [4], [7]],
);
assert.deepEqual([profile.steps, profile.trace, profile.firstGap], [8, 5, 2]);
assert.deepEqual(profile.focus, [4, 7, 9, 16]);
assert(profile.strong.includes(8)); // A later carry-through error alone adds no extra task.
for (const [i, skill] of [5, 16, 7, 8, 10, 13, 14, 15].entries()) {
  const p = copy(prior);
  p.trace[i].ok = false;
  const r = review(p, keys);
  assert.deepEqual(r.focus, [skill]);
  assert(!r.strong.includes(skill));
}

function unique(run) {
  const ids = run.lanes.flat();
  assert(ids.every((id) => bank[id]));
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(new Set(run.records.map((t) => t.id)).size, run.records.length);
  run.lanes.forEach((lane, level) => {
    assert.deepEqual(
      lane.slice(0, groups[level].length).map(skillOf),
      groups[level],
    );
    assert(lane.every((id) => groups[level].includes(skillOf(id))));
  });
}
for (const [r, length] of [
  [clean, 18],
  [profile, 22],
  [fallback, 24],
]) {
  const run = newRun(r, null, date);
  unique(run);
  assert.equal(run.lanes.flat().length, length);
  for (const skill of groups.flat()) {
    const ids = run.lanes.flat().filter((id) => skillOf(id) === skill);
    assert.equal(ids[0], idOf(skill, Number(r.strong.includes(skill))));
    assert.equal(ids.length, r.focus.includes(skill) ? 2 : 1);
  }
}

// Every distractor, each correct answer, and duplicate taps before and after reload.
for (const [id, q] of Object.entries(bank)) {
  for (let choice = 0; choice < 4; choice++) {
    let run = newRun(clean, null, date);
    run.lanes[0] = [id];
    for (const invalid of [-1, 4, 0.5, null, "1"])
      submit(run, bank, invalid, date);
    assert.equal(run.records.length, 0);
    submit(run, bank, choice, date);
    const right = choice === q.key;
    assert.equal(done(run.records[0]), right);
    assert.equal(scores(run.records).xp, right ? 100 : 0);
    const saved = copy(run);
    run = copy(saved);
    submit(run, bank, choice, date);
    assert.deepEqual(run, saved);
    if (!right) {
      next(run);
      assert.equal(current(run), id);
      assert.equal(run.phase, "play");
      submit(run, bank, q.key, date);
    }
    const solved = copy(run);
    for (let c = 0; c < 4; c++) submit(run, bank, c, date);
    assert.deepEqual(run, solved);
    assert.deepEqual(run.lanes[0], right ? [id] : [id, alt(id)]);
    assert.equal(scores(run.records).xp, right ? 100 : 40);
  }
}

function play(run, mode) {
  const visited = [];
  const unlocks = [];
  while (run.phase !== "done") {
    if (run.phase === "unlock") {
      unlocks.push(run.level);
      const saved = copy(run);
      next(run);
      submit(run, bank, 0, date);
      assert.deepEqual(run, saved);
      advance(run);
      assert.equal(run.level, saved.level + 1);
      assert.equal(run.index, 0);
      continue;
    }
    assert.equal(run.phase, "play");
    const id = current(run);
    assert(!visited.includes(id) && bank[id], id);
    visited.push(id);
    const key = bank[id].key;
    const before = scores(run.records).xp;
    next(run);
    advance(run);
    assert.equal(current(run), id);
    if (mode === "hint" || mode === "both") {
      record(run, date).hint = true;
      run = copy(run);
      record(run, date).hint = true;
      assert.equal(scores(run.records).checked, visited.length - 1);
      assert.equal(scores(run.records).xp, before);
    }
    if (mode === "retry" || mode === "both") {
      for (let j = 1; j <= 3; j++) {
        const choice = (key + j) % 4;
        submit(run, bank, choice, date);
        run = copy(run);
        submit(run, bank, choice, date);
        next(run);
        assert.equal(current(run), id);
        assert.equal(scores(run.records).xp, before);
        assert.equal(run.records.at(-1).tries.length, j);
      }
    }
    submit(run, bank, key, date);
    run = copy(run);
    submit(run, bank, key, date);
    unique(run);
    const t = run.records.at(-1);
    assert.equal(t.id, id);
    assert.equal(t.day, date);
    assert.equal(t.level, run.level);
    assert(done(t));
    assert(t.tries.every((a) => a.day === date && a.hint === t.hint));
    assert.equal(scores(run.records).checked, visited.length);
    next(run);
  }
  assert.deepEqual(unlocks, [0, 1, 2]);
  assert.deepEqual(visited, run.lanes.flat());
  const saved = copy(run);
  advance(run);
  next(run);
  submit(run, bank, 0, date);
  assert.deepEqual(run, saved);
  return run;
}

for (const [mode, n, xp, first, unaided, hints, corrected, last] of [
  ["clean", 18, 1950, 18, 18, 0, 0, 125],
  ["hint", 36, 2520, 36, 0, 36, 0, 70],
  ["retry", 36, 1440, 0, 0, 0, 36, 40],
  ["both", 36, 1440, 0, 0, 36, 36, 40],
]) {
  const run = play(newRun(clean, null, date), mode);
  assert.deepEqual(scores(run.records), {
    xp,
    streak: unaided,
    best: unaided,
    checked: n,
    first,
    unaided,
    hints,
    corrected,
    last,
  });
  const replay = newRun(clean, run, date);
  unique(replay);
  assert.equal(replay.records.length, 0);
  assert.equal(replay.lanes.flat().length, n);
  assert.equal(current(replay), alt(run.lanes[0][0]));
}
const baseline = play(newRun(fallback, null, date), "clean");
assert.equal(scores(baseline.records).xp, 2600);
const targeted = play(newRun(profile, null, date), "both");
assert.equal(targeted.records.length, 36);
assert.equal(scores(targeted.records).xp, 1440);

// A single miss should reset the streak, preserve the prior best and add
// one fresh variant, even if corrected on the next calendar day.
const run = newRun(clean, null, date);
for (let i = 0; i < 3; i++) {
  submit(run, bank, bank[current(run)].key, date);
  next(run);
}
const missed = current(run);
const answer = bank[missed].key;
submit(run, bank, (answer + 1) % 4, date);
assert.deepEqual(scores(run.records), {
  xp: 325,
  streak: 0,
  best: 3,
  checked: 4,
  first: 3,
  unaided: 3,
  hints: 0,
  corrected: 0,
  last: 0,
});
const resumed = copy(run);
submit(resumed, bank, answer, "2027-01-02");
assert.equal(resumed.records.at(-1).day, date);
assert.equal(resumed.records.at(-1).tries.at(-1).day, "2027-01-02");
assert.equal(resumed.lanes[0].at(-1), alt(missed));
next(resumed);
submit(resumed, bank, bank[current(resumed)].key, "2027-01-02");
assert.deepEqual(scores(resumed.records), {
  xp: 465,
  streak: 1,
  best: 3,
  checked: 5,
  first: 4,
  unaided: 4,
  hints: 0,
  corrected: 1,
  last: 100,
});
console.log(
  "PASS · 36 missions, 144 options, Day 1 adaptation, retries, reloads, four stages, replay and XP",
);
