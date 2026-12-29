import {
  prepare,
  resume,
  priorKey,
  deskKey,
  missing,
  history,
} from "../course/paths/practice/continuity.ts";
import { brief } from "../course/paths/practice/brief.ts";
import { workfile } from "../course/paths/workfile.ts";
const uniqueSpecs = new Set();
import assert from "node:assert/strict";
import { objectives, byID } from "../course/paths/program.ts";
import {
  lesson,
  original,
  certify,
  completed,
  executeModel,
  route,
} from "../course/paths/practice/route.ts";
import { inspect } from "../course/paths/simulator.ts";
const coverage = new Set(),
  models = new Set(),
  solutions = new Set();
let tasks = 0;
for (const o of objectives) {
  const units = route(o),
    plan = [];
  assert(units.length >= 2, o.id);
  assert.equal(units.at(-1).code, "@");
  assert.equal(units.at(-2).code, "!");
  units.forEach((u) => coverage.add(u.code));
  for (let i = 0; i < units.length * 3; i++) {
    const m = lesson(o, i),
      before = JSON.stringify(m.input);
    const key = o.id + " " + m.title + " " + i;
    assert.equal(m.stage, i % 3);
    assert(m.help && m.file && m.task && Object.keys(m.commands).length, key);
    assert(!executeModel(m, "").pass, key);
    assert(!executeModel(m, m.starter).pass, key);
    assert(!executeModel(m, "invalid-action").pass, key);
    const result = executeModel(m, m.example);
    assert(result.pass, key + " " + result.failure);
    assert(result.history.length, key);
    if (m.file.endsWith(".rule")) {
      assert.equal(m.cases.length, result.state.tested, key);
      assert(
        m.cases.every(
          ([x, y]) => Object.keys(x).length > 0 && Number.isFinite(y),
        ),
        key,
      );
      if (m.stage === 1) {
        const bad = executeModel(m, m.starter).state;
        const [given, expected] = m.cases[bad.tested - 1];
        assert.equal(bad.counterexample.expected, expected, key);
        assert(bad.diagnosis.includes(JSON.stringify(given)), key);
      }
    }
    assert.equal(JSON.stringify(m.input), before);
    assert(!executeModel(m, m.example + "\ninvalid-action").pass, key);
    assert.deepEqual(
      executeModel(m, "# independent rerun\n" + m.example).state,
      result.state,
    );
    plan.push(m.example);
    models.add(m.title);
    solutions.add(m.example);
    tasks++;
  }
  const end = lesson(o, plan.length - 4);
  assert.notEqual(end.input.A, end.input.B);
  // Downloaded work from the previous edition must remain verifiable, even for reassigned labs.
  const archived = Array.from(
    { length: original(o).length * 3 },
    (_, idx) => lesson(o, idx, true).example,
  );
  assert.equal(
    inspect(
      o,
      JSON.stringify({
        format: "studio-2",
        lesson: o.id,
        runs: [],
        workshop: {
          format: "workshop-1",
          lesson: o.id,
          tasks: certify(o, archived, true),
        },
      }),
    ),
    archived.length,
  );
  const oldLog = {
    [priorKey(o)]: {
      at: 1,
      value: {
        solutions: archived,
        drafts: archived.slice(),
        tries: archived.map(() => 1),
      },
    },
  };
  const oldSnapshot = JSON.stringify(oldLog);
  assert.equal(history(o, oldLog).passed, true);
  const carried = prepare(o, oldLog);
  assert.deepEqual(carried.solutions.slice(-3), archived.slice(-3));
  assert.equal(JSON.stringify(oldLog), oldSnapshot);
  assert(!resume(o, {}));
  assert(!brief(o).includes("undefined"));
  assert(missing(o, {}));
  const required = workfile(o);
  const evidence = { note: "A documented changed input with a prediction." };
  if (required) assert(missing(o, evidence).includes(required.name));
  assert(!missing(o, { ...evidence, fileCheck: { name: required?.name } }));
  const task = lesson(o, plan.length - 1),
    lines = task.example.split("\n");
  assert.equal(lines.length, 4);
  assert.equal(task.starter, "");
  assert(!executeModel(task, lines.slice(0, 3).join("\n")).pass);
  assert(
    !executeModel(task, lines.slice(0, 3).join("\n") + "\n" + lines[2]).pass,
  );
  assert(
    !executeModel(
      task,
      task.example.replace(/\s=\s[^\n]+$/, " = 11111111111111"),
    ).pass,
  );
  assert(!executeModel(task, task.example.replace(/^rule .+/, "rule 0")).pass);
  assert(
    executeModel(task, task.example.replace(/^rule (.+)/, "rule ($1)+0")).pass,
    o.id,
  );
  uniqueSpecs.add(lines[0]);
  const repair = lesson(o, plan.length - 2);
  assert(!executeModel(repair, plan.at(-3)).pass, o.id);
  assert(
    !executeModel(repair, repair.example.split("\n").slice(0, 2).join("\n"))
      .pass,
    o.id,
  );
  assert(!executeModel(task, repair.example).pass, o.id);
  assert.notEqual(
    executeModel(repair, repair.example).state.regression.before,
    executeModel(repair, repair.example).state.regression.after,
  );
  for (const [k, [low, high]] of Object.entries(task.input.bounds)) {
    const idx = task.input.fields.indexOf(k);
    assert(idx >= 0, o.id + " " + k);
    const attempt = lines[2].split(" = ")[0].slice(6).split(",");
    for (const v of [low - 1, high + 1].filter((n) => n >= 0)) {
      attempt[idx] = String(v);
      const bad = executeModel(
        task,
        lines.slice(0, 2).join("\n") + "\ntrial " + attempt.join(",") + " = 0",
      );
      assert(
        !bad.pass && bad.failure.includes(k + " must be between"),
        o.id + " " + k,
      );
    }
  }
  const packet = {
    format: "studio-2",
    lesson: o.id,
    runs: [],
    workshop: { lesson: o.id, format: "workshop-2", tasks: certify(o, plan) },
  };
  const saved = JSON.stringify(packet);
  assert.equal(inspect(o, saved), plan.length);
  assert.equal(completed(o, plan), plan.length);
  assert.throws(() =>
    inspect(o, JSON.stringify({ ...packet, workshop: undefined })),
  );
  const broken = JSON.parse(saved);
  broken.workshop.tasks[0].effect.changed = true;
  assert.throws(() => inspect(o, JSON.stringify(broken)), /effects differ/);
  broken.workshop.tasks.pop();
  assert.throws(() => inspect(o, JSON.stringify(broken)), /Complete every/);
  plan[1] = "";
  assert.equal(completed(o, plan), 1);
  assert.throws(() => certify(o, plan));
}
function check(id, i, code, pass) {
  const r = executeModel(lesson(byID.get(id), i, true), code);
  assert.equal(r.pass, pass, [id, i, r.failure, code].join(" "));
}
check(
  "t05-01",
  1,
  "checkout feature\nedit D\nadd\ncommit\nedit E\nstatus",
  true,
);
check(
  "t05-01",
  1,
  "checkout feature\nedit D\nadd\ncommit\nedit E\nstatus\nadd",
  false,
);
check("t09-01", 0, "add units\nas editor\nadd name\nsubmit Ada 3", true);
check("t09-01", 4, "preview v2\npeer\nsync", false);
check(
  "t09-14",
  2,
  "filter enabled\nkey text\ndeduplicate\ndeliver 1\ndeliver 2\nack\ndeliver 3\ndeliver 4\nack",
  false,
);
check("t07-01", 1, "scope approved\nask Please give capacity\nanswer", true);
check("t04-01", 2, "print(x * 3 + 1)", false);
check("t04-01", 2, "print(x * 3 - 1)", true);
check("t21-25", 1, "metric cosine\nquery 1,0 2", true);
check("t21-25", 1, "metric dot\nquery 1,0 2", false);
check(
  "x05-16",
  2,
  "crude\nstandardize 80 20\nstandardize 80 20\nreport positive",
  false,
);
check("t14-01", 0, "x".repeat(1001), false);
check("t14-01", 0, "\n".repeat(27), false);
console.log("PASS local challenge replay", {
  objectives: objectives.length,
  tasks,
  engines: coverage.size,
  scenarioTitles: models.size,
  distinctReferenceScripts: solutions.size,
});

check(
  "t10-01",
  2,
  "open help\nfetch B\nreply B ready\nreply A error\npersist\nrotate\nannounce",
  false,
);
check("t12-01", 1, "BEGIN\ndebit 01 3\nCOMMIT\nBEGIN\nROLLBACK", false);
check(
  "t12-01",
  1,
  "BEGIN\ndebit 01 3\nCOMMIT\nBEGIN\ndebit 33 5\nROLLBACK",
  true,
);
check("t14-01", 1, "override 2 blue\nmain gold", false);
check("t14-04", 1, "link A B\ncut C B\nlink B C\nwalk A C", false);
check("t19-01", 4, "case A\nexpect meanAbsoluteError 6.6667\ntest", true);
check(
  "t19-01",
  4,
  "case A\nexpect meanAbsoluteError 6.666666666666667\ntest",
  true,
);
check("t19-01", 4, "case A\nexpect meanAbsoluteError 6.6666\ntest", false);

check("t04-01", 0, "print(x+2)", true);
check("t04-01", 0, "print( x+2 )", true);
check("t04-01", 0, "print(x+3)", false);
check("t04-01", 0, "print(x+2) garbage", false);
check("t09-01", 0, "add units\nadd name\nsubmit Ada 3\nas editor", false);
check(
  "t09-01",
  2,
  "add units\nadd name\npolicy editor\ncheckpoint\nas editor\npolicy open\nsubmit Ada 4\nrollback\nas viewer\nsubmit Bob 3",
  false,
);
check(
  "t12-01",
  2,
  "BEGIN\ndebit 01 3\nCOMMIT\nBEGIN\ndebit 1 4\ndebit 01 9\nCOMMIT",
  false,
);
check(
  "defense",
  2,
  "register 1\nanalyze\nshift 2\nreport withhold\nanalyze",
  false,
);
check(
  "x05-16",
  2,
  "crude\nstandardize 20 80\nreport positive\nstandardize 80 20",
  false,
);

assert.equal(uniqueSpecs.size, objectives.length);
const git = byID.get("t05-01");
const donor = Array.from({ length: 3 }, (_, i) => lesson(git, i).example);
const donorLog = { [deskKey(git)]: { at: 3, value: { solutions: donor } } };
const match = objectives.find(
  (o) =>
    o !== git &&
    route(o)[0].code === "G" &&
    prepare(o, donorLog).reused[0] === git.id,
);
assert(match);
const carried = prepare(match, donorLog);
assert.equal(completed(match, carried.solutions), 3);
assert.equal(
  prepare(match, {
    ...donorLog,
    [deskKey(match)]: { value: { drafts: ["keep my draft"] } },
  }).drafts[0],
  "keep my draft",
);
donor[0] = "invalid";
assert.equal(completed(match, prepare(match, donorLog).solutions), 0);
assert.equal(completed(match, carried.solutions), 3);

for (const [id, i, src] of [
  ["t17-01", 1, "burst 1 5|finish 8|retry|finish 13"],
  [
    "t17-01",
    2,
    "reserve 2|deduplicate|burst 7 3|finish 8|retry|burst 8 1|finish 16",
  ],
  [
    "t16-12",
    1,
    "create v2|test v2|promote v2|refresh web|retire v1|refresh worker|request web|request worker",
  ],
])
  assert(
    !executeModel(lesson(byID.get(id), i), src.replaceAll("|", "\n")).pass,
    id,
  );

for (const [id, op, wrong] of [
  ["t11-16", "<=", "<"],
  ["x01-03", "<=", "<"],
  ["x08-12", ">", ">="],
]) {
  for (const i of [0, 1, 2]) {
    const o = byID.get(id),
      m = lesson(o, (route(o).length - 1) * 3 + i);
    const res = executeModel(m, m.example.replace(op, wrong));
    assert(!res.pass);
    assert(res.state.counterexample);
  }
}

for (const [id, op, wrong] of [
  ["t03-10", ">", ">="],
  ["t03-15", "<=", "<"],
  ["x06-21", ">=", ">"],
]) {
  const o = byID.get(id),
    m = lesson(o, (route(o).length - 1) * 3);
  assert(!executeModel(m, m.example.replace(op, wrong)).pass, id);
}
