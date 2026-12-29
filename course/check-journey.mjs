import { examples } from "./journey/cases.ts";
import { evidence } from "./ontology/fixtures.mjs";
// Run only curated test fixtures. Browser submissions never enter a server or CLI.
import fs from "node:fs";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { loadPyodide } from "pyodide";
import { sequence, python } from "./stack.ts";
import { progress, problem, check } from "./engine.ts";
import { blocks, syllabi, unlocked } from "./journey/curriculum.ts";
import {
  links,
  integrationChecks,
  keyFor,
  harness,
  report,
  shifts,
  inputsAt,
  withWire,
  provenance,
} from "./journey/system.ts";
import { studyProject } from "./projects.ts";
import { tag } from "./residency/plan.ts";
const json = (n) => JSON.parse(fs.readFileSync("course/" + n + ".json"));
const subs = json("content"),
  tickets = json("residency/tickets"),
  path = sequence(
    subs,
    json("studio"),
    json("warm"),
    json("practicals"),
    [...json("applied"), ...json("advanced")],
    tickets,
  );
const log = {},
  keys = new Set();
const py = await loadPyodide({ jsglobals: {} });
py.unpackArchive(
  new Uint8Array(fs.readFileSync("public/ontology.zip")),
  "zip",
  { extractDir: "/semantic" },
);
py.runPython("import sys\nsys.path.insert(0,'/semantic')");
function run(src) {
  py.globals.set("trusted", src);
  return py.runPython(
    "import contextlib,io\nwith contextlib.redirect_stdout(io.StringIO()) as c:\n    exec(trusted,{})\nc.getvalue().strip()",
  );
}
for (const [j, n] of path.entries()) {
  assert.equal(n.flow.previous, path[j - 1]?.id);
  assert.equal(n.flow.next, path[j + 1]?.id);
  assert(!keys.has(n.id));
  assert(n.flow.requires.every((id) => keys.has(id)));
  assert(unlocked(n, n, log));
  if (j) assert(!unlocked(n, n, {}));
  assert(!path[j + 1] || !unlocked(path[j + 1], n, log));
  log["pass." + n.id] = { at: j + 1, value: true };
  keys.add(n.id);
}
assert.equal(keys.size, 2162);
assert.equal(syllabi.flatMap((s) => s.units).length, 145);
for (const [si, sub] of subs.entries()) {
  const own = path.filter((n) => n.si === si);
  const position = (f) => own.findIndex(f);
  assert.deepEqual(blocks(own).flat(), own);
  assert.deepEqual(
    own
      .filter((n) => !n.part && !n.tests[0]?.primer && n.kind === "level")
      .map((n) => n.title),
    sub.lessons.map((l) => l.title),
  );
  assert(
    position((n) => n.work?.i === 4 && n.work.lane === 0) <
      position((n) => !!n.practical),
  );
  assert(position((n) => !!n.practical) < position((n) => n.kind === "exam"));
  assert.equal(own.at(-1).kind, sub.capstone ? "cap" : "project");
  const legacy = { ...log };
  const gap = own[Math.floor(own.length / 2)];
  delete legacy["pass." + gap.id];
  assert.equal(path[progress(path, legacy).index].id, gap.id);
}
console.log(
  "PASS all 2,162 checkpoints, 145 teaching chapters, maps, prerequisite order and 24 prior-progress gaps",
);
let reviews = 0,
  trace = 0;
for (const n of path.filter((n) => ["exam", "final"].includes(n.kind))) {
  const added = n.tests.filter((l) => l.application);
  assert(added.length >= 1, n.id);
  for (const l of added) {
    const item = problem(l, n.kind === "exam" ? 2 : 6),
      a = l.application;
    const origin = path.findIndex((x) => x.id === a.origin);
    assert(origin !== -1 && origin < path.indexOf(n));
    assert(
      item.answer &&
        item.answer.length <= 220 &&
        check(item.answer.split("¬")[0], item.answer) &&
        !check("wrong999", item.answer),
    );
    if (a.type === "review") {
      const skill = path[origin].skill;
      const original = examples(skill, n.kind === "exam" ? 2 : 3);
      const slot = original.findIndex((i) => skill.wrong.includes(i));
      const [input, expected] = skill.tests[original[slot]];
      const [given, ...options] = item.code.split("\n").slice(-4);
      assert.equal(given, "x = " + python(input));
      assert.equal(item.answer[0], "ABC"[slot]);
      assert.equal(
        options[slot],
        "# " + item.answer[0] + ". " + python(expected),
      );
      assert.equal(new Set(options.map((v) => v.slice(5))).size, 3);
      const trial = [
        "try: print(solve(x) != " + python(expected) + ")",
        "except Exception: print(True)",
      ].join("\n");
      assert.equal(run(item.code + "\n" + trial), "True", n.id + " " + l.title);
      reviews++;
    } else {
      const raw = json("solutions").find((a0) => a0.id === a.origin).source;
      assert.equal(
        run(
          raw +
            "\n" +
            json("journey/author-wiring")[
              links.find((l) => l.id === a.origin).key
            ] +
            "\n" +
            item.code,
        ),
        item.answer,
      );
      assert.equal(
        run(raw + "\nprint(solve(" + JSON.stringify(a.line) + "))"),
        item.answer,
      );
      trace++;
    }
  }
}
assert.equal(trace, 24);
console.log(
  "PASS",
  reviews,
  "applied code reviews and",
  trace,
  "stage questions checked by executing their examples",
);
Object.assign(log, evidence());
assert.equal(reviews, 153);
const stages = path.filter((n) => n.build);
assert.deepEqual(
  stages.map((n) => n.id),
  links.map((r) => r.id),
);
const answers = ["a", "b", "c"].flatMap((n) => json("answers/" + n));
const solutions = json("journey/author-wiring");
const author = [1, 2, 3].flatMap((n) => json("residency/authors/resident" + n));
const practical = JSON.parse(
  execFileSync("python", ["course/practical-checks.py"]),
);
for (const [i, t] of tickets.entries()) {
  const s = i + 1;
  log["pass." + s + "-practical"].value = { code: practical[i] };
  log["pass." + tag(0, s, 4)].value = {
    code: author[i].upgrade.replaceAll(
      "dockcache_policy",
      t.service + "_policy",
    ),
  };
  log["pass." + tag(0, s, 1)].value = {
    code:
      "def test(candidate):\n" +
      t.tests
        .slice(0, 2)
        .map(
          ([x, y]) => "    assert candidate(" + python(x) + ") == " + python(y),
        )
        .join("\n"),
  };
}
log["pass." + tag(4, 21, 1)].value = {
  data: [
    [20, 4],
    [24, 4],
    [12, 6],
  ],
};
// Authoring validation still covers every saved release and every shift.
const complete = (id, log, project) => harness(id, log, project, true);
const verified = (raw, id) => report(raw, id, true);
let count = 0;
for (const [j, n] of stages.entries()) {
  const a = answers[j],
    link = links[j],
    project = withWire(studyProject(n, a, true));
  project.files["main.py"] = a.source + "\nold_solve=solve\n" + a.extension;
  project.files["connect.py"] = solutions[link.key];
  for (const [i] of shifts.entries())
    assert(
      Object.values(inputsAt(n.id, i)).every((x) => typeof x === "string"),
    );
  const raw = run(complete(n.id, log, project));
  const passed = verified(raw, n.id);
  assert(passed, n.id + " " + raw.slice(0, 220));
  assert.equal(passed.compat.length, 0);
  assert(new TextEncoder().encode(raw).length < 4000);
  if (j === 27) assert.equal(passed.ontology, 59);
  count += passed.tests;
  if (j >= 23) assert.equal(passed.study, "14.00");
  const bad = {
    ...project,
    files: {
      ...project.files,
      "connect.py":
        "def connect(state):\n    return " + JSON.stringify(link.cases[0][0]),
    },
  };
  const rejected = run(complete(n.id, log, bad));
  assert(!verified(rejected, n.id), link.key + " accepted a constant handoff");
  log[keyFor(n.id)] = { at: j + 1, value: project };
  log["pass." + n.id].value = { harbor: true };
  console.log("PASS", n.id, link.key, passed.tests, "checks");
}
const last = stages.at(-1).id;
assert(verified(run(complete(last, log)), last));
const brokenModel = structuredClone(log);
brokenModel["pass.15-graph-model"].value.code = "";
assert.match(run(complete(last, brokenModel)), /ontology.*model.ttl/);
const modified = structuredClone(log);
modified[keyFor(stages[0].id)].value.files["main.py"] =
  "def solve(line):return '1000'";
assert.match(run(complete(last, modified)), /capacity.*main.py/);
const stale = structuredClone(log);
delete stale[keyFor(stages[2].id)];
assert.match(run(complete(last, stale)), /unavailable/);
stale["pass." + stages[2].id].value = true;
assert(verified(run(complete(last, stale)), last).compat.includes("coverage"));
const revised = structuredClone(log);
revised["pass." + tag(0, 1, 4)].value.code = "def solve(x): return False";
assert.match(run(complete(last, revised)), /regression/);
assert.equal(provenance(last, log).length, 27);
console.log(
  "PASS",
  count,
  "cumulative checks in 28 successive builds, 28 faulty adapters rejected, broken history and legacy compatibility verified",
);

// A single challenge can use a script or a printing function. The full
// authoring suite above continues to reject constants on other shifts.
const first = stages[0].id;
const single = {
  ["pass." + tag(0, 1, 4)]: {
    value: { caseIndex: tickets[0].tests.length, code: "print([0, 0, 0])" },
  },
  ["pass." + tag(0, 1, 1)]: {
    value: { caseIndex: 1, code: "raise AssertionError()" },
  },
  "pass.1-practical": {
    value: {
      caseIndex: 1,
      code: "print(" + python(json("practicals")[0].tests[1][1]) + ")",
    },
  },
};
const checked = integrationChecks(first, single);
assert.equal(checked.shifts.length, 1);
assert.equal(checked.stages[0].cases.length, 1);
assert.equal(checked.stages[0].contract.length, 0);
assert(checked.replay.every((r) => r.cases.length === 1 && !r.suite));
assert(
  integrationChecks(first, single, undefined, true).replay.every(
    (r) => r.cases.length === 1 && !r.suite,
  ),
);
for (const [main, adapter] of [
  ["print(sum(map(int,input().split(','))))", "print(state['changes'])"],
  [
    "def solve(x): print('  5.00  ')",
    "def connect(state): print(state['changes'])",
  ],
  [
    "def solve(): return sum(map(int,input().split(',')))\nprint(solve())",
    "def connect(): return state['changes']\nprint(connect())",
  ],
  [
    "def solve(x): print(5); return 6",
    "def connect(state): print(' ', state['changes']); return 'wrong'",
  ],
  [
    "import sys\ndef solve(x): print('debug',file=sys.stderr); return 5",
    "import json,sys\nprint(json.loads(sys.stdin.buffer.readline())['changes'])",
  ],
]) {
  const project = { files: { "main.py": main, "connect.py": adapter } };
  const raw = run(harness(first, single, project));
  assert.deepEqual(report(raw, first)?.rows, [["5"]], raw);
  assert(!report(raw, first, true));
}
assert.match(
  run(
    harness(first, single, {
      files: { "main.py": "print(6)", "connect.py": "print(state['changes'])" },
    }),
  ),
  /main.py produced '6'/,
);
assert.match(
  run(
    harness(first, single, {
      files: {
        "main.py": "print(5)",
        "connect.py":
          "def connect(state): return state['changes']\nprint('wrong')",
      },
    }),
  ),
  /connect.py produced 'wrong'/,
);
console.log("PASS one-shift Harbor, printed outputs and single-case receipts");
