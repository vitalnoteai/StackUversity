import { catalog } from "./catalog.ts";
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
assert.equal(keys.size, path.length);
const chapters = syllabi.flatMap((s) => s.units).length;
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
  "PASS all",
  path.length,
  "checkpoints,",
  chapters,
  "teaching chapters, maps, prerequisite order and",
  subs.length,
  "prior-progress gaps",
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
      const lines = item.code.split("\n").slice(-3);
      const trial = lines
        .map((line, i) => {
          const [call, value] = line.slice(5).split(" should return ");
          return (
            "try:\n    if " +
            call +
            " != " +
            value +
            ": print('" +
            "ABC"[i] +
            "')\nexcept Exception:print('" +
            "ABC"[i] +
            "')"
          );
        })
        .join("\n");
      assert.equal(
        run(item.code + "\n" + trial),
        item.answer[0],
        n.id + " " + l.title,
      );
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
assert.equal(trace, catalog.count);
console.log(
  "PASS",
  reviews,
  "applied code reviews and",
  trace,
  "stage questions checked by executing their examples",
);
Object.assign(log, evidence());
// One per chapter with standard workshops, plus each ontology workshop
// and the ontology questions selected for cumulative stage exams.
const workshops = path.filter((n) => n.part === "implement");
const ordinary = workshops.filter((n) => !n.skill.key.startsWith("onto-"));
const reviewedChapters = new Set(
  ordinary.map((n) => n.si + "/" + n.flow.chapter),
);
assert.equal(
  reviews,
  reviewedChapters.size +
    workshops.length -
    ordinary.length +
    catalog.stages.flatMap((s) => s.ontology).length,
);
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
log["pass." + tag(4, catalog.researchRounds[1], 1)].value = {
  data: [
    [20, 4],
    [24, 4],
    [12, 6],
  ],
};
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
  const raw = run(harness(n.id, log, project));
  const passed = report(raw, n.id);
  assert(passed, n.id + " " + raw.slice(0, 220));
  assert.equal(passed.compat.length, 0);
  assert(new TextEncoder().encode(raw).length < 4000);
  if (n.id === catalog.finalCapstone) assert.equal(passed.ontology, 59);
  count += passed.tests;
  if (links.slice(0, j + 1).some((link) => link.key === "gain"))
    assert.equal(passed.study, "14.00");
  const bad = {
    ...project,
    files: {
      ...project.files,
      "connect.py":
        "def connect(state):\n    return " + JSON.stringify(link.cases[0][0]),
    },
  };
  const rejected = run(harness(n.id, log, bad));
  assert(!report(rejected, n.id), link.key + " accepted a constant handoff");
  log[keyFor(n.id)] = { at: j + 1, value: project };
  log["pass." + n.id].value = { harbor: true };
  console.log("PASS", n.id, link.key, passed.tests, "checks");
}
const last = stages.at(-1).id;
assert(report(run(harness(last, log)), last));
const brokenModel = structuredClone(log);
brokenModel["pass.15-graph-model"].value.code = "";
assert.match(run(harness(last, brokenModel)), /ontology.*model.ttl/);
const modified = structuredClone(log);
modified[keyFor(stages[0].id)].value.files["main.py"] =
  "def solve(line):return '1000'";
assert.match(run(harness(last, modified)), /capacity.*main.py/);
const stale = structuredClone(log);
delete stale[keyFor(stages[2].id)];
assert.match(run(harness(last, stale)), /unavailable/);
stale["pass." + stages[2].id].value = true;
assert(report(run(harness(last, stale)), last).compat.includes("coverage"));
const revised = structuredClone(log);
revised["pass." + tag(0, 1, 4)].value.code = "def solve(x): return False";
assert.match(run(harness(last, revised)), /regression/);
assert.equal(provenance(last, log).length, stages.length - 1);
console.log(
  "PASS",
  count,
  "cumulative checks in",
  stages.length,
  "successive builds,",
  stages.length,
  "faulty adapters rejected, broken history and legacy compatibility verified",
);
