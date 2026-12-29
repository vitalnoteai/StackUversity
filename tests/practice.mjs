import {
  editRule,
  ruleSource,
  ruleText,
  trials,
} from "../course/paths/practice/worksheet.ts";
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
  lesson as currentLesson,
  original,
  certify as currentCertify,
  completed,
  executeModel,
  route,
} from "../course/paths/practice/route.ts";
import { inspect } from "../course/paths/simulator.ts";
// Replay the full earlier curriculum to protect already-earned work.
const lesson = (o, step, prior = false) => currentLesson(o, step, prior, true);
const certify = (o, solutions, prior = false) =>
  currentCertify(o, solutions, prior, undefined, true);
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
  const live = Array.from({ length: plan.length }, (_, step) => {
    const m = currentLesson(o, step);
    const key = o.id + " " + step + " " + m.file;
    const result = executeModel(m, m.example);
    assert(result.pass, key + " " + result.failure);
    assert(!executeModel(m, m.starter).pass, key + " starter");
    assert(
      !executeModel(m, m.example + "\ninvalid-action").pass,
      key + " extra",
    );
    if (m.cases) {
      assert.equal(m.cases.length, 1, key);
      const [[, expected]] = m.cases;
      assert.equal(m.input.examples.length, 1);
      assert(executeModel(m, String(expected)).pass, key);
      assert(executeModel(m, "print((" + m.example + "))").pass, key);
      assert(!executeModel(m, String(expected + 1)).pass, key);
    }
    if (m.file === "expression.txt") {
      assert.equal(m.input.input.length, 1, key);
      assert(executeModel(m, String(result.state.output[0])).pass, key);
      assert(
        executeModel(m, ["(2 + x)", "x+x", "x + x + x - 1"][m.stage]).pass,
        key,
      );
      assert(!executeModel(m, String(result.state.output[0] + 1)).pass, key);
    }
    if (m.wholeLine && m.file.endsWith(".spec")) {
      assert(!("A" in m.input || "B" in m.input));
      assert(executeModel(m, "   " + m.input.expected + "   ").pass, key);
    }
    return m.example;
  });
  assert.equal(completed(o, live), live.length);
  assert.equal(
    inspect(
      o,
      JSON.stringify({
        lesson: o.id,
        format: "studio-2",
        runs: [],
        workshop: {
          lesson: o.id,
          format: "workshop-3",
          tasks: currentCertify(o, live),
        },
      }),
    ),
    live.length,
  );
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
  const required = workfile(o);
  const evidence = {};
  if (required) {
    assert(missing(o, evidence).includes(required.name));
    if (required.cases) assert.equal(required.cases.length, 1);
  }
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

// Only trusted fixtures are evaluated here. The app runs these programs in isolated workers.
import { loadPyodide } from "pyodide";
import { readFileSync } from "node:fs";
import initSqlJs from "sql.js";
import {
  runtimeProgram,
  runtimeResult,
} from "../course/paths/practice/runtime.ts";
let printed = [];
const py = await loadPyodide({ stdout: (line) => printed.push(line) });
const python = (source) => {
  printed = [];
  py.runPython(source);
  return printed.join("\n");
};
async function worker(source) {
  let text;
  const self = {
    postMessage: (value) => {
      text = value;
    },
  };
  new Function("self", "initSqlJs", source)(self, initSqlJs);
  await self.onmessage({
    data: { bytes: [readFileSync("node_modules/sql.js/dist/sql-wasm.wasm")] },
  });
  return text;
}
for (const [id, sources, bad] of [
  [
    "t04-01",
    [
      "nums = [x, 1, 1]\nprint(sum(nums), end='  ')",
      "def solve(n):\n    return 2.0*n",
      "print((lambda z: 3*z - 1)(int(input())))",
    ],
    [
      "print(x+1)",
      "print(3)\nprint('extra')",
      "print('OK')",
      "__import__('sys').stdout.write('bad')",
      "def solve(x):\n    print(9)\n    return 3",
      "import sys\nsys.stderr.buffer.write(b'3')",
      "print(3)\nraise ValueError()",
    ],
  ],
  [
    "t04-02",
    [
      "const vals = [2, x]; console.log(vals.reduce((a,b)=>a+b));",
      "const solve = n => n << 1;",
      "console.log('  -13  ');",
    ],
    [
      "console.log(x+1)",
      "console.log(3); console.log(4)",
      "console.log('OK')",
      "function solve(){console.log(9);return 3}",
      "Math.abs(x+3)",
    ],
  ],
]) {
  const o = byID.get(id);
  const run = async (step, source) => {
    const model = currentLesson(o, step);
    const program = runtimeProgram(model, source);
    const text =
      model.runtime.engine === "Python"
        ? python(program)
        : await worker(program);
    return runtimeResult(model, source, text);
  };
  const alternatives =
    id === "t04-01"
      ? [
          "__import__('sys').stdout.write(str(x+2))",
          "__import__('sys').stdout.buffer.write(b'3')",
          "import sys\nprint('details', file=sys.stderr)\nsys.stdout.buffer.write(str(int(sys.stdin.buffer.readline())+2).encode())",
          "def solve(x):\n    print(3)\n    return 0",
        ]
      : [
          "const x = 1; console.log(x+2);",
          "Math.abs(x+2)",
          "(x +\n 2)",
          "(x << 1) + 1",
          "3e0",
          "console.log('%d', 3)",
          "function solve(n){console.log(3);return 0}",
        ];
  for (const source of alternatives) {
    const { value, receipt } = await run(0, source);
    assert(value.pass && receipt, source + " " + value.failure);
    assert.deepEqual(receipt.outputs, ["3"]);
  }
  for (const source of bad) {
    const { value, receipt } = await run(0, source);
    assert(!value.pass && value.failure && !receipt, source);
    assert.doesNotMatch(value.failure, /expected 3|correct answer/i);
  }
  const runs = {};
  for (const [step, source] of sources.entries()) {
    const { value, receipt } = await run(step, source);
    assert(value.pass, value.failure + " " + source);
    runs[step] = receipt;
  }
  const solutions = Array.from(
    { length: route(o).length * 3 },
    (_, i) => sources[i] ?? currentLesson(o, i).example,
  );
  assert.equal(completed(o, solutions, runs), solutions.length);
  const archive = {
    format: "studio-2",
    lesson: id,
    runs: [],
    workshop: {
      lesson: id,
      format: "workshop-3",
      tasks: currentCertify(o, solutions, false, runs),
    },
  };
  assert.equal(inspect(o, JSON.stringify(archive)), solutions.length);
  for (const changed of [
    { version: 2 },
    { source: "print(0)" },
    { stage: 2 },
    { inputs: [2] },
    { outputs: ["4"] },
    { outputs: ["3", "3"] },
    { outputs: [3] },
    { engine: "other" },
  ]) {
    const copy = structuredClone(archive);
    Object.assign(copy.workshop.tasks[0].run, changed);
    assert.throws(() => inspect(o, JSON.stringify(copy)), /Replay failed/);
  }
  assert.equal(completed(o, ["print(2)"], runs), 0);
}
for (const [id, pass, fail] of [
  [
    "t04-01",
    [
      "print(4.0)",
      "def apply(saved,qty,seen):\n    return saved",
      "print(' ',saved,' ')",
      "import sys\nsys.stderr.write('diagnostic')\nsys.stdout.buffer.write(sys.stdin.buffer.readline())",
      "def apply(saved, qty, seen):\n    print(saved)\n    return 6",
    ],
    [
      "print(6)",
      "print('OK')",
      "print(4)\nprint(5)",
      "def apply(a,b,c):\n    return __import__('sys').stdout.write('oops')",
    ],
  ],
  [
    "t04-02",
    [
      'console.log(" duplicate ")',
      'function save(s,r,k){return s.has(k)?"duplicate":"saved"}',
      'const id = "01"; console.log(store.has(id) ? "duplicate" : "saved")',
      'function save(){console.log("duplicate");return "saved"}',
    ],
    [
      'console.log("saved")',
      'console.log("OK")',
      'function save(){console.log("saved");return "duplicate"}',
    ],
  ],
  [
    "t04-06",
    [
      "SELECT count(1) FROM jobs;",
      "WITH x AS (select 1 FROM jobs) select sum(1) from x;",
    ],
    [
      "SELECT count(label) FROM jobs;",
      "select 7,7;",
      "DELETE FROM jobs; SELECT 7;",
    ],
  ],
]) {
  const file = workfile(byID.get(id));
  assert.equal(file.cases.length, 1);
  for (const source of [...pass, ...fail, file.source]) {
    const program = file.run(source);
    const result =
      file.engine === "Python" ? python(program) : await worker(program);
    assert.doesNotMatch(result, /expected (4|duplicate|\[\[7\]\])/i);
    assert.equal(
      result === "OK",
      pass.includes(source),
      [id, source, result].join(" / "),
    );
  }
}
console.log(
  "PASS one-case practice, Pyodide, JS, SQLite and bound output replay",
);

function liveCheck(id, stage, source, expected) {
  const m = currentLesson(byID.get(id), stage);
  const result = executeModel(m, source);
  assert.equal(
    result.pass,
    expected,
    [id, m.file, source, result.failure].join(" / "),
  );
}
liveCheck("t02-03", 1, '{\n  "active": true,\n  "id": "02"\n}', true);
liveCheck("t02-03", 1, '{"id":2,"active":true}', false);
liveCheck("t02-02", 1, "emit done", true);
liveCheck("t02-02", 1, "emit go\nemit done", false);
liveCheck("t04-01", 4, "accept", true);
liveCheck("t04-01", 5, "reject", true);
liveCheck("t04-01", 5, "accept", false);
liveCheck("t04-07", 0, "System . out . println (\n ( 2 + x )\n ) ;", true);
liveCheck("t04-07", 0, "System.out.println (3.00001);", false);
liveCheck("t04-07", 0, "System.out.println (3e0);", true);

// These simulations check the requested effects. Unspecified order and
// alternative measurements should not force a match to the reference script.
liveCheck("t10-23", 1, "workers 12\nprofile\nworkers 8\nprofile", true);
liveCheck("t10-23", 1, "workers 12\nprofile\nworkers 1\nprofile", false);
liveCheck("t10-23", 1, "workers 8\nprofile", false);
liveCheck(
  "t07-04",
  0,
  "search arrival\nsave\nsearch delay experiment\nsave",
  true,
);
liveCheck("t07-04", 0, "search arrival\nsave", false);
liveCheck("t07-04", 0, "search harbor\nsave", false);
liveCheck("t19-14", 1, "step 18\nsample 31 90 2000\nsample 17 20 2000", true);
liveCheck("t19-14", 1, "step 18\nsample 31 90 2000\nsample 31 20 2000", false);
liveCheck("t19-14", 1, "step 18\nsample 31 90 2000\nsample 17 80 2000", false);

// Worksheets saved before the one-input change can still be run directly
// and verified, with the new or old stored effect.
{
  const o = byID.get("t04-01");
  const step = route(o).length * 3 - 1;
  const current = currentLesson(o, step);
  const past = lesson(o, step);
  const source = past.example;
  const fixed = executeModel(current, source);
  assert(fixed.pass && fixed.state.tested === 1);
  assert(executeModel(current, source.replace(/ = [^\n]+$/, " = 999")).pass);
  const miss = executeModel(current, source.replace(/^rule .+/, "rule 999"));
  assert(!miss.pass && !("expected" in miss.state.counterexample));
  assert.doesNotMatch(miss.state.diagnosis, /expected/i);
  assert(!executeModel(current, source + "\ninvalid-action").pass);
  const solutions = Array.from({ length: step + 1 }, (_, i) =>
    i === step ? source : currentLesson(o, i).example,
  );
  const tasks = currentCertify(o, solutions);
  const data = {
    format: "studio-2",
    lesson: o.id,
    runs: [],
    workshop: { lesson: o.id, format: "workshop-3", tasks },
  };
  assert.equal(inspect(o, JSON.stringify(data)), tasks.length);
  tasks[step].effect = executeModel(past, source).state;
  assert.equal(inspect(o, JSON.stringify(data)), tasks.length);
  tasks[step].effect.changed = true;
  assert.throws(() => inspect(o, JSON.stringify(data)), /effects differ/);
}

// A learner can vary inputs before passing, compare their own outputs and
// predictions, edit old worksheets, or submit directly without any trials.
{
  const o = byID.get("t04-01");
  const step = route(o).length * 3 - 2;
  const repair = currentLesson(o, step);
  const code = "rule floor((a-b)/stride)\nrun";
  const sheet = code + "\ntrial 8,7,3 = 0\ntrial 11,7,3 = 0\ntrial 11,7,4";
  const [a, b, c] = trials(repair, sheet);
  assert.equal(a.before, 1);
  assert.equal(a.output, 0);
  assert(a.matched);
  assert.deepEqual(b.changed, ["a"]);
  assert(b.difference && !b.matched);
  assert.equal(b.output, 1);
  assert.deepEqual(c.changed, ["stride"]);
  assert(!c.difference);
  assert.equal(c.prediction, undefined);
  assert.equal(ruleSource(sheet), code);
  assert.equal(ruleText(sheet), repair.example);
  assert.equal(ruleText("print((a\n + b))"), "(a + b)");
  const earlier = lesson(o, step).example;
  assert.equal(editRule(earlier, repair.example), earlier);
  const wrong = editRule(sheet, "100");
  assert.equal(trials(repair, wrong)[0].output, 100);
  assert(!executeModel(repair, wrong).pass);
  assert(executeModel(repair, sheet).pass);
  assert(executeModel(repair, ruleSource(sheet)).pass);
  assert(executeModel(repair, repair.example).pass);
  for (const trial of [
    "trial 11,7",
    "trial 11,7,0",
    "trial 11,7,3 =",
    "trial 11,7,3 = bad",
  ]) {
    const draft = sheet + "\n" + trial;
    assert(trials(repair, draft).at(-1).error, trial);
    assert(executeModel(repair, draft).pass, trial);
    assert.equal(ruleSource(draft), code);
  }
  const flags = byID.get("t01-01");
  const flagModel = currentLesson(flags, route(flags).length * 3 - 1);
  assert.match(trials(flagModel, "1\ntrial 1,2,1")[0].error, /Double/);
  assert(!executeModel(repair, sheet + "\ninvalid-action").pass);
}
