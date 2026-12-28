import assert from "node:assert/strict";
import { objectives, byID, teaching } from "../course/paths/program.ts";
import {
  guide,
  hasLegacyAccess,
  correctAnswer,
  tracks,
  pathway,
  assignment,
  readResult,
  diagnose,
} from "../course/paths/sequence.ts";
import { incident } from "../course/paths/labs.ts";
const questions = new Set(),
  services = new Set(),
  starts = new Set(),
  types = new Set();
let providers = 0,
  setup = 0;
assert.equal(tracks.length, 36);
for (const o of objectives) {
  const g = guide(o);
  assert.equal(g.name, o.name, o.id);
  assert(
    g.about && g.steps.length === 3 && g.steps.every(Boolean) && g.question,
  );
  assert(correctAnswer(o, g.answer), o.id);
  assert(
    !correctAnswer(o, "") && !correctAnswer(o, "wrong unrelated answer"),
    o.id,
  );
  assert(!questions.has(g.question), g.question);
  questions.add(g.question);
  const path = pathway(o);
  assert.equal(path.all[path.index], o);
  assert(o.id === "defense" ? !path.next : !!path.next, o.id);
  if (g.provider) {
    providers++;
    services.add(g.provider);
  }
  if (g.url) {
    setup++;
    starts.add(g.url);
  }
  if (o.retired) assert.equal(g.provider, "");
  assert.equal(teaching(o).length, 20);
  const first = incident(o, 0),
    second = incident(o, 1);
  types.add(first.title);
  assert.notEqual(first.input, second.input, o.id);
  assert.notDeepEqual(first.expected, second.expected, o.id);
  if (path.next) assert.equal(pathway(path.next).prior?.id, o.id);
  for (const lab of [first, second]) {
    if (lab.title === "Merge two sets") {
      const [a, b, c] = lab.input.match(/\d+/g).map(Number);
      assert(c <= Math.min(a, b));
      assert.equal(lab.expected.union, a + b - c);
    }
  }
  for (const i of [0, 1]) {
    const { expected, hints } = incident(o, i);
    assert.equal(Object.keys(expected).length, hints.length);
    const seed = assignment(o, i);
    assert(diagnose(o, i, seed.answers).length);
    const packet = JSON.stringify({ ...seed, answers: expected });
    assert.deepEqual(diagnose(o, i, readResult(o, i, packet)), [], o.id);
    assert.throws(() => readResult(o, 1 - i, packet));
    assert.throws(() =>
      readResult(o, i, JSON.stringify({ ...seed, assignment: "wrong" })),
    );
    for (const k in expected) {
      const bad = { ...expected, [k]: "incorrect" };
      assert.equal(diagnose(o, i, bad).length, 1);
      delete bad[k];
      assert.equal(diagnose(o, i, bad).length, 1);
    }
  }
}
for (const url of [...services, ...starts]) {
  const parsed = new URL(url);
  assert(
    parsed.protocol === "https:" &&
      !parsed.password &&
      !parsed.username &&
      parsed.hostname.includes("."),
  );
}
for (const [id, x, ok] of [
  ["t02-12", "Class", false],
  ["t04-06", " select count( * ) FROM jobs ", true],
  ["t04-06", "SELECT count(x) FROM jobs;", false],
  ["t07-09", "31", false],
  ["x01-06", '{ "count" : 4 }', true],
  ["x01-06", '{"count":"4"}', false],
  ["t02-08", "int x=2;", true],
  ["x05-08", ".25", true],
])
  assert.equal(correctAnswer(byID.get(id), x), ok, id);
console.log("PASS lesson sequences", {
  questions: questions.size,
  boards: tracks.length,
  providers,
  distinct: services.size,
  setup,
  types: types.size,
});

assert(!correctAnswer(byID.get("t13-03"), "remembersaveable"));

for (const a of ["npm run check", ":wq", "rememberSaveable"]) {
  const o = objectives.find((v) => guide(v).answer === a);
  assert(o);
  assert(!correctAnswer(o, a.toUpperCase()));
}
const prior = { mode: "actual", note: "retained", steps: [1, 2, 3] };
assert(hasLegacyAccess(prior));
assert(hasLegacyAccess({ ...prior, sequence: { done: 1 } }));
assert(
  !hasLegacyAccess({ ...prior, practiceEdition: 1, sequence: { done: 1 } }),
);

assert(
  correctAnswer(byID.get("t04-06"), "SELECT COUNT(*) AS total FROM jobs;"),
);
assert(
  !correctAnswer(byID.get("t04-06"), "SELECT COUNT(*) AS total FROM people;"),
);
assert(
  !correctAnswer(
    byID.get("t04-06"),
    "SELECT COUNT(*) FROM jobs WHERE active = 1;",
  ),
);

for (const sql of [
  "SELECT COUNT(*) total FROM jobs",
  'select count(*) as "Total jobs" from jobs',
])
  assert(correctAnswer(byID.get("t04-06"), sql));
for (const sql of [
  "SELECT COUNT(*) AS FROM FROM jobs",
  "select count(*) as from jobs",
  "select count(*) union from jobs",
])
  assert(!correctAnswer(byID.get("t04-06"), sql));
