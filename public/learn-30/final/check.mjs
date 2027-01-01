import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import {
  blank,
  grade,
  valid,
  report,
  snapshot,
  submit,
  upgrade,
  followUp,
  rating,
} from "./grading.js";
const json = (p) =>
  JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const items = json("questions.json");
const practice = json("../days/01/quiz.json");
const game = ["signal", "depot", "tower", "final"].flatMap((k) =>
  json("../dispatch/" + k + ".json"),
);
const seen = new Set([...practice, ...game].map((q) => q.code));
const asks = new Set([...practice, ...game].map((q) => q.ask || q.question));
const topics = new Set(items.map((q) => q.topic));
assert.equal(items.length, 30);
assert.equal(topics.size, 5);
for (const topic of topics) {
  const rows = items.filter((q) => q.topic === topic);
  assert.equal(rows.filter((q) => q.kind === "term").length, 2);
  assert.equal(rows.filter((q) => q.kind === "output").length, 4);
}
for (const [i, q] of items.entries()) {
  assert.equal(q.id, i + 1);
  assert(q.skill && q.ask && q.why && q.topic);
  assert(!asks.has(q.ask));
  asks.add(q.ask);
  if (q.kind === "output") assert(q.code.includes("print("));
  if (q.code) {
    assert(!seen.has(q.code));
    seen.add(q.code);
  }
  assert.equal(q.options.length, 4);
  assert.equal(new Set(q.options).size, 4);
  assert(q.options.every((v) => typeof v === "string" && v.trim()));
  assert(Number.isInteger(q.key) && q.options[q.key]);
}
const s = blank(items);
assert(valid(items, s));
assert.throws(() => grade(items, s));
assert.throws(() => report(items, s));
s.dates.fill("2027-01-01");
s.picks = items.map((q) => q.key);
assert.throws(() => grade(items, s));
s.checked.fill(true);
assert.equal(grade(items, s).correct, 30);
s.flags.fill(true);
assert.equal(grade(items, s).correct, 30);
assert.throws(() => report(items, s));
s.submitted = "2027-01-01";
for (const [i, q] of items.entries()) {
  for (let option = 0; option < 4; option++) {
    s.picks[i] = option;
    const g = grade(items, s);
    assert.equal(g.correct, option === q.key ? 30 : 29);
    assert.equal(g.groups.get(q.topic).right, option === q.key ? 6 : 5);
  }
  s.picks[i] = q.key;
}
s.picks = items.map((q) => (q.kind === "output" ? q.key : (q.key + 1) % 4));
const text = report(items, s);
for (const label of [
  "20/30",
  "Terminology · 0/10",
  "Code output · 20/20",
  "Marked unsure",
  "Answers ·",
])
  assert(text.includes(label));
s.picks = items.map((q) => (q.key + 1) % 4);
assert.equal(grade(items, s).correct, 0);
s.picks[0] = null;
assert(!valid(items, s));
const history = snapshot(
  { answers: [[{ ok: false, hint: true }, { ok: true }]] },
  {
    history: [],
    active: {
      records: [
        { id: "1-1", tries: [{ right: true }] },
        { id: "2-0", tries: [{ right: false, hint: false }, { right: true }] },
      ],
    },
  },
);
assert.deepEqual(history[1], { source: "Practice", ok: false, hint: true });
assert.deepEqual(history[2], { source: "Night Shift", ok: false, hint: false });
assert.deepEqual(snapshot(null, null), {});
const date = "2027-01-01";
const old = {
  at: 2,
  picks: items.map((q) => q.key),
  flags: items.map(() => false),
  dates: items.map(() => date),
  submitted: null,
};
const draft = upgrade(items, structuredClone(old));
assert(valid(items, draft) && !draft.checked.some(Boolean));
const oldFinal = upgrade(items, {
  ...structuredClone(old),
  submitted: date,
  correct: 30,
});
assert(valid(items, oldFinal) && oldFinal.checked.every(Boolean));
assert.equal(grade(items, oldFinal).correct, 30);
assert(!submit(items, oldFinal, 0, date, history));
assert(!submit(items, blank(items), 0, date, history));
for (const [i, q] of items.entries()) {
  assert(
    q.start &&
      q.goal &&
      q.clinical &&
      q.bridge &&
      q.related >= 0 &&
      q.related <= 18,
  );
  assert.equal(q.miss.length, 4);
  assert.equal(q.miss[q.key], null);
  assert(
    q.check.why && q.check.code.includes("print(") && !seen.has(q.check.code),
  );
  seen.add(q.check.code);
  assert.equal(q.check.options.length, 4);
  assert.equal(new Set(q.check.options).size, 4);
  assert(q.check.options[q.check.key]);
  for (let choice = 0; choice < 4; choice++) {
    if (choice !== q.key) assert(q.miss[choice]?.trim());
    const first = blank(items);
    assert(!followUp(items, first, i, choice, date));
    first.picks[i] = choice;
    first.dates[i] = date;
    assert.equal(rating(q, first), null);
    assert(submit(items, first, i, date, history));
    assert.equal(rating(q, first).right, choice === q.key);
    assert(!submit(items, first, i, date, {}));
    assert.deepEqual(first.prior, history);
    for (let k = 0; k < 4; k++) {
      const copy = structuredClone(first);
      assert(followUp(items, copy, i, k, date));
      assert(!followUp(items, copy, i, 0, date));
      assert.equal(rating(q, copy).followRight, k === q.check.key);
      assert.equal(copy.picks[i], choice);
      assert(valid(items, copy));
    }
  }
  assert(submit(items, draft, i, date, history));
  assert.equal(!!draft.submitted, i === 29);
}
assert.equal(draft.correct, 30);
assert.deepEqual(
  grade(items, draft)
    .byLevel.slice(1)
    .map((v) => v.right),
  [10, 10, 10],
);
assert(followUp(items, draft, 1, (items[1].check.key + 1) % 4, date));
assert.equal(grade(items, draft).correct, 30);
assert(report(items, draft).includes("Follow-ups missed · 2 "));
console.log(
  "PASS · 30 locked answers, 90 targeted translations, 480 follow-up combinations, Day 1 ratings, old saves and exports",
);
