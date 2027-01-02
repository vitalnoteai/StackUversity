import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { coverage } from "./coverage.mjs";
import { analyze } from "./paired.mjs";
import { buildStudy } from "./study.mjs";
const read = (name) =>
  JSON.parse(readFileSync(new URL(name, import.meta.url), "utf8"));
const plan = read("plan.json"),
  audits = read("audits.json");
const live = buildStudy(
  read("../course.json"),
  read("categories.json"),
  read("ledger.json"),
);
const current = coverage(plan, audits, live);
assert.deepEqual(plan.order, [
  "FA",
  "FA",
  "FA",
  "AF",
  "FA",
  "FA",
  "FA",
  "AF",
  "FA",
  "AF",
]);
assert(current.topics.every((t) => t.scheduled.length >= 5));
assert.equal(new Set(current.dates.slice(1, 6).flatMap((d) => d.due)).size, 30);
assert(current.dates.slice(1).every((d) => d.due.length === 10));
const copy = structuredClone(live);
for (const d of copy.days.slice(1)) {
  d.state = "no-evidence";
  d.events = [];
}
const rows = current.dates.map((d) => ({
  day: d.day,
  checks: Object.fromEntries(d.due.map((id) => [id, "missing"])),
}));
const empty = coverage(plan, rows, copy);
assert.equal(empty.measured, 0);
assert.equal(empty.next, undefined);
assert.throws(() => coverage(plan, rows.slice(0, -1), copy));
const bad = structuredClone(rows);
delete bad[1].checks[1];
assert.throws(() => coverage(plan, bad, copy));
bad[1].checks[1] = "D01-E01";
assert.throws(() => coverage(plan, bad, copy));
bad[1].checks[1] = "untested with details";
assert.throws(() => coverage(plan, bad, copy));
for (const n of [2, 7]) {
  const day = copy.days[n - 1];
  day.state = "reviewed";
  const id = "D0" + n + "-E01";
  day.events = [{ id, categories: [3, 16], kind: "observation" }];
  rows[n - 1].checks[3] = id;
  rows[n - 1].checks[16] = id;
}
const example = coverage(plan, rows, copy);
assert.equal(example.events, 2);
assert.equal(example.measured, 2);
assert.equal(example.repeated, 2);
copy.days[1].events[0].kind = "inconclusive";
assert.throws(() => coverage(plan, rows, copy));
const verified = {
  asAssigned: true,
  noInterferenceDefensible: true,
  lockedBeforeInstruction: true,
  independentScoring: true,
};
const all = plan.order.map((o) => (o === "AF" ? "10" : "01"));
assert.equal(analyze(plan.order, all, verified).exactTwoSided, 2 / 1024);
assert.equal(analyze(plan.order, all, {}).exactTwoSided, null);
const tied = Array(10).fill("11");
assert.equal(analyze(plan.order, tied, verified).exactTwoSided, 1);
const incomplete = analyze(plan.order, Array(10).fill("??"), verified);
assert.equal(incomplete.difference, null);
assert.deepEqual(incomplete.conservativeRange, [-1, 1]);
assert.equal(incomplete.exactTwoSided, null);
const mixed = analyze(
  plan.order,
  [...all.slice(0, 7), "01", "11", "00"],
  verified,
);
assert.equal(mixed.difference, 0.6);
assert.equal(mixed.exactTwoSided, 18 / 256);
assert.throws(() => analyze(plan.order, ["11"], verified));
console.log(
  "Measurement checks passed for all 30 IDs, scheduled gaps and 10 paired comparisons.",
);
