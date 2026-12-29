import "./practice.mjs";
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
  practiceHint,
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
      assert.doesNotMatch(
        diagnose(o, i, bad)[0],
        /\bExpected [^·]|correct answer/i,
        o.id + " " + k,
      );
      delete bad[k];
      assert.equal(diagnose(o, i, bad).length, 1);
      assert.doesNotMatch(
        diagnose(o, i, bad)[0],
        /\bExpected [^·]|correct answer/i,
      );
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
import {
  initial,
  valid,
  inputs,
  inspect,
  replay,
  run,
} from "../course/paths/simulator.ts";
import {
  workfile,
  checkMesh,
  checkCitations,
  checkFlow,
  workflow,
  evaluateLedger,
} from "../course/paths/workfile.ts";
let cases = 0,
  files = 0;
for (const o of objectives) {
  const g = guide(o);
  assert(g.example && g.hint, o.id);
  const model = new Map();
  for (const n of inputs.n)
    for (const b of inputs.b)
      for (const mode of inputs.mode) {
        const c = { n, b, mode },
          r = run(o, c);
        assert(valid(c));
        if (model.has(r.input))
          assert.deepEqual(model.get(r.input), r.output, o.id);
        model.set(r.input, r.output);
        assert(!JSON.stringify(r.output).includes("null"));
        cases++;
      }
  const change = [
    { n: 13, b: 5, mode: 1 },
    { ...initial, mode: 1 },
    { ...initial, n: 10 },
    { ...initial, b: 2 },
  ].find(
    (x) =>
      JSON.stringify(run(o, x).output) !==
      JSON.stringify(run(o, initial).output),
  );
  assert(change, o.id);
  const data = {
    format: "studio-1",
    lesson: o.id,
    runs: replay(o, [initial, change]),
  };
  assert.equal(inspect(o, JSON.stringify(data)), 2);
  data.runs[0].output = {};
  assert.throws(() => inspect(o, JSON.stringify(data)));
  assert.throws(() => replay(o, [initial, initial]));
  const f = workfile(o);
  if (f) {
    files++;
    if (f.check) assert(f.check(f.source).length, o.id);
  }
}
const route = [];
for (let step = byID.get("t01-01"); step; step = pathway(step).next) {
  assert(!route.includes(step.id));
  route.push(step.id);
}
assert.equal(route.length, objectives.length);
assert.equal(route[1], "x08-01");
assert.equal(route.at(-1), "defense");
assert(
  correctAnswer(byID.get("t04-06"), "SELECT COUNT(*) AS total FROM jobs AS j;"),
);
assert(correctAnswer(byID.get("t04-06"), "SELECT COUNT(*) FROM jobs j;"));
assert(!correctAnswer(byID.get("t04-06"), "SELECT COUNT(*) FROM jobs JOIN;"));
const flow = workflow("queue-16");
flow.connections.Start.main[0][0].node = "Map";
assert.deepEqual(checkFlow(JSON.stringify(flow), "queue-16"), []);
flow.nodes[1].type = "incorrect";
assert(checkFlow(JSON.stringify(flow), "queue-16").length);
const references = JSON.parse(workfile(byID.get("t24-15")).source);
assert.deepEqual(checkCitations(JSON.stringify(references.slice(1))), []);
assert.deepEqual(checkMesh("v 0 0 0\nv 2 0 0\nv 0 2 0\nf 1 2 3"), []);
assert(checkMesh("v 0 0 0\nv 2 0 0\nv 0 2 0\nf 1 3 2").length);
assert.deepEqual(evaluateLedger('{"units":8,"conflicts":["01"]}', 3), []);
assert(evaluateLedger('{"units":8,"conflicts":[1]}', 3).length);
console.log("PASS free route, controls, export replay, artifact checks", {
  cases,
  files,
});

import { exercise } from "../course/paths/sequence.ts";
for (const o of objectives.filter((x) => x.doc))
  assert(!exercise(o).join(" ").includes(o.task), o.id);
const model = byID.get("t13-17");
const packet = {
  format: "studio-1",
  lesson: model.id,
  runs: replay(model, [initial, { ...initial, n: 11 }]),
  file: { name: "triangle.obj", source: "v 0 0 0\nv 2 0 0\nv 0 2 0\nf 1 2 3" },
};
assert.equal(inspect(model, JSON.stringify(packet)), 2);
packet.file.source = workfile(model).source;
assert.throws(() => inspect(model, JSON.stringify(packet)));
packet.file.name = "unrelated.js";
assert.throws(() => inspect(model, JSON.stringify(packet)));

import { files as kitFiles } from "../course/paths/kit.ts";
import { criteria } from "../course/paths/program.ts";
for (const o of objectives) {
  const pack = kitFiles(o);
  const expected = criteria(o, true);
  assert.deepEqual(
    pack["evidence.md"]
      .split("\n")
      .filter((x) => x.startsWith("## "))
      .slice(0, -1)
      .map((x) => x.slice(3)),
    expected,
    o.id,
  );
  assert(pack["ASSIGNMENT.txt"].endsWith(expected.join("\n\n")), o.id);
}
console.log(
  "PASS common free review rubric across all assignment and evidence files",
);
for (const [id, answer, pass] of [
  ["t01-04", "2", false],
  ["t02-11", "3.00e0", true],
  ["t02-06", "'it\\'s ready'", true],
  ["t02-09", "label . lower ()", true],
  ["t04-06", "SELECT COUNT(1) FROM jobs;", true],
  ["t05-01", "git   diff  --", true],
  ["t06-06", "npm   run    check", true],
  ["t07-09", "31.0", false],
])
  assert.equal(correctAnswer(byID.get(id), answer), pass, id + " " + answer);
{
  const o = byID.get("t02-06");
  for (const value of [
    'r"it\'s ready"',
    '"""it\'s ready"""',
    "'''it's ready'''",
    "'it\\x27s ready'",
  ])
    assert(correctAnswer(o, value), value);
  for (const value of [
    "'it's ready'",
    'r"it\\\'s ready"',
    "it's ready",
    'b"it\'s ready"',
    '"its ready"',
  ])
    assert(!correctAnswer(o, value), value);
  const g = guide(byID.get("t15-02"));
  assert(!practiceHint(g.hint, [g.answer]).includes(g.answer));
  assert(
    !evaluateLedger('{"units":1,"conflicts":[]}', 3).join(" ").includes("8"),
  );
}
