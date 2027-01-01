import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { blank, grade, valid, report } from "./grading.js";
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
console.log(
  "Day 1 final · 30 unique items, 120 choices, flags, scoring, and report checks passed.",
);
