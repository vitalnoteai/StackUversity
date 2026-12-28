// Only run trusted curriculum fixtures. Never pass student work here.
import { catalog } from "./catalog.ts";
import { basics } from "./basics.ts";
import { files } from "./ontology/exercise.ts";
import { recipes } from "./deployments.ts";
import { schedule } from "./residency/plan.ts";
import { syllabi } from "./journey/curriculum.ts";
import { reviewForm } from "./reviewer.ts";
import { station, validReport } from "./defenses.ts";
import { loadPyodide } from "pyodide";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { progress, makePath, reviews, check } from "./engine.ts";
import {
  sequence,
  rubric,
  reviewable,
  examples,
  batch,
  python,
} from "./stack.ts";
import {
  judge,
  codeSpec,
  implementationSpec,
  testSpec,
  warmSpec,
  observeSpec,
} from "./grader.ts";
const source = (n) => JSON.parse(fs.readFileSync(new URL(n, import.meta.url)));
const subjects = source("content.json"),
  workshops = source("studio.json"),
  warm = source("warm.json"),
  practicals = source("practicals.json"),
  tickets = source("residency/tickets.json"),
  work = schedule(tickets);
const bank = fs
  .readdirSync(new URL("banks/", import.meta.url))
  .sort()
  .flatMap((n) => source("banks/" + n));
const programs = JSON.parse(
  execFileSync("python", [
    "-c",
    'import runpy,json;print(json.dumps(runpy.run_path("course/first-programs.py")["all_tasks"]))',
  ]),
);
const keys = JSON.parse(execFileSync("python", ["course/practical-checks.py"]));
const native = [...source("applied.json"), ...source("advanced.json")];
const path = sequence(subjects, workshops, warm, practicals, native, tickets);
const py = await loadPyodide({ jsglobals: {} });
py.unpackArchive(
  new Uint8Array(fs.readFileSync("public/ontology.zip")),
  "zip",
  { extractDir: "/semantic" },
);
py.runPython("import sys\nsys.path.insert(0,'/semantic')");
let graded = 0;
function result(src, spec, positive = true) {
  py.globals.set("trusted_source", judge(src, spec));
  const out = py.runPython(
    "import io,contextlib\nwith contextlib.redirect_stdout(io.StringIO()) as cap:\n    exec(trusted_source,{})\ncap.getvalue().strip()",
  );
  assert.equal(
    out === "PASS",
    positive,
    src + "\n" + JSON.stringify(spec.tests[0]) + "\n" + out,
  );
  graded++;
}
const raw = makePath(subjects),
  ids = new Set(path.map((n) => n.id));
assert.equal(ids.size, path.length);
assert.equal(
  path.length,
  raw.length +
    basics.length +
    warm.length +
    workshops.length * 5 +
    practicals.length +
    native.length +
    recipes.length +
    catalog.stages.length +
    work.length +
    files.length,
);
assert.equal(path.filter((n) => n.build).length, catalog.projects.length);
assert.equal(path.filter((n) => n.deployment).length, recipes.length);
assert.equal(path.filter((n) => n.independent).length, catalog.stages.length);
for (const n of path.filter((n) => n.independent))
  assert.equal(path[path.indexOf(n) + 1].kind, "cap");
assert.equal(
  path.filter((n) => n.native?.advanced).length,
  source("advanced.json").length,
);
for (const n of path.filter((n) => n.deployment || n.native?.advanced))
  assert(
    path.indexOf(n) < path.findIndex((t) => t.si === n.si && t.kind === "exam"),
  );
assert.equal(path.filter((n) => n.part === "warm").length, 25);
assert.deepEqual(
  path.filter((n) => raw.some((a) => a.id === n.id)).map((a) => a.id),
  raw.map((a) => a.id),
);
const log = {},
  legacy = Object.fromEntries(
    raw.map((n) => ["pass." + n.id, { at: 1, value: true }]),
  );
assert.equal(progress(path, legacy).xp, progress(raw, legacy).xp);
assert.equal(path[progress(path, legacy).index].id, "1-basics-read");
for (const n of path.filter((n) => n.tests[0]?.primer))
  legacy["pass." + n.id] = { at: 1, value: true };
assert.equal(path[progress(path, legacy).index].part, "warm");
let entries = 0,
  table = [];
for (const [si, subject] of subjects.entries()) {
  const own = path.filter((n) => n.si === si);
  assert.equal(rubric(subjects, path, {}, si).score, 0);
  for (const n of own) {
    assert.equal(progress(path, log).index, entries++);
    assert.match("draft.review." + n.id + "-1", /^draft[.a-z0-9-]{1,70}$/);
    log["pass." + n.id] = { at: 1, value: true };
    if (n.warm) {
      const spec = warmSpec(n.warm);
      result(programs.find((a) => a.key === n.warm.key).solution, spec);
      result("print(937876)", spec, false);
      if (n.warm.key === "lab23")
        result(
          'with open("roster.txt") as f:\n    print(len(f.readlines())+1)',
          spec,
          false,
        );
    }
    const a = n.skill;
    if (a) {
      const solution = bank.find((b) => b.key === a.key && b.s === a.s).good;
      if (n.part === "trace") {
        py.globals.set("demo_src", a.demo);
        const out = py.runPython(
          "import io,contextlib\nwith contextlib.redirect_stdout(io.StringIO()) as cap:\n    exec(demo_src,{})\ncap.getvalue().strip()",
        );
        assert(check(out, a.out) && !check("definitely wrong", a.out));
      }
      if (n.part === "break" || n.part === "test")
        for (let v = 0; v < 2; v++) {
          const indexes = examples(a, v);
          assert.equal(new Set(indexes).size, 3);
          assert.equal(indexes.filter((i) => a.wrong.includes(i)).length, 1);
          if (n.part === "test") {
            const spec = testSpec(a, indexes, v ? 3 : 2);
            const suite = (rows) =>
              "def test(candidate):\n" +
              rows
                .map(
                  ([x, y]) =>
                    "    assert candidate(" + python(x) + ") == " + python(y),
                )
                .join("\n");
            result(suite(spec.tests), spec);
            if (v === 0) {
              result(
                solution,
                implementationSpec(a, indexes, suite(spec.tests)),
              );
              result(
                solution,
                implementationSpec(
                  a,
                  indexes,
                  "def test(candidate):\n    assert False",
                ),
                false,
              );
            }
            if (v === 1) {
              result(suite(spec.tests), { ...spec, saved: solution });
              result(suite(spec.tests), { ...spec, saved: a.bad }, false);
            }
            result(
              suite(
                indexes
                  .filter((i) => !a.wrong.includes(i))
                  .map((i) => a.tests[i]),
              ),
              spec,
              false,
            );
            result("def test(candidate):\n    assert False", spec, false);
          }
        }
      if (n.part === "implement") {
        result(solution, codeSpec(a));
        result(a.bad, codeSpec(a), false);
        const adaptation =
          solution +
          "\noriginal=solve\ndef solve(x):\n    return [original(k) for k in x]";
        const spec = codeSpec({ ...a, tests: batch(a.tests) });
        result(adaptation, spec);
        result("def solve(x):\n    return []", spec, false);
      }
      if (n.part === "field") {
        assert(
          a.field.length >= 3 && a.field.every((f) => f.trim().length > 12),
        );
        result(python(a.tests.at(-1)[1]), observeSpec(a, solution));
        result(
          "92356487226344328990000000000",
          observeSpec(a, solution),
          false,
        );
      }
    }
    if (n.practical) {
      const s = codeSpec(n.practical);
      // Written independently of the generators in practicals.py.
      result(keys[si], s);
      result("def solve(x):\n    return " + python(s.tests[0][1]), s, false);
    }
  }
  table.push(
    "| " +
      [
        subject.id,
        subject.name,
        own.filter((n) => n.kind === "level").length,
        own.filter((n) => n.part === "field").length,
        subject.project.title,
      ].join(" | ") +
      " |",
  );
  console.log(
    "PASS",
    subject.id,
    subject.name,
    own.length,
    "ordered checkpoints",
  );
}
assert.equal(progress(path, log).index, path.length);
const reps = path.filter(reviewable);
assert.equal(reviews(reps, log, 1 + 864e5).filter((r) => r.ready).length, 0);
assert.equal(
  reviews(reps, log, 1 + 2 * 864e5).filter((r) => r.ready).length,
  reps.length,
);
for (const [si] of subjects.entries())
  assert.equal(rubric(subjects, path, log, si).score, 80);
for (const [k, day] of [2, 7, 21].entries()) {
  assert.equal(
    reviews(reps, log, day * 864e5).filter((r) => r.ready).length,
    0,
  );
  assert.equal(
    reviews(reps, log, 1 + day * 864e5).filter((r) => r.ready).length,
    reps.length,
  );
  for (const n of reps)
    log["review." + n.id + "-" + k] = { at: 1 + day * 864e5, value: true };
}
for (const [si] of subjects.entries())
  assert.equal(rubric(subjects, path, log, si).score, 90);
for (const n of path.filter((n) => n.build)) {
  const packet = reviewForm(n, 1);
  const htmlScript = packet.match(/<script>([\s\S]+)<\/script>/)[1];
  assert(packet.includes(n.id) && !packet.includes("https://"));
  assert.doesNotThrow(() => new Function(htmlScript));
  const exercise = station(n);
  assert(exercise.length > 100);
  const report = {
    who: "Review fixture",
    role: "Test author",
    decision: "pass",
    project: n.id,
    revision: 1,
    attest: true,
    findings: [1, 2, 3, 4].map((i) => exercise + " " + i),
  };
  assert(validReport(report, n.id, 1));
  assert(!validReport(report, n.id, 2));
  assert(!validReport(report, n.id + "1", 1));
  assert(!validReport({ ...report, attest: false }, n.id, 1));
  assert(
    !validReport({ ...report, findings: Array(4).fill(exercise) }, n.id, 1),
  );
  assert(!validReport({ ...report, findings: ["no"] }, n.id, 1));
  log["proof." + n.id] = { at: 12, value: report };
}
for (const n of path.filter((n) => n.work?.lane === 5)) {
  assert(rubric(subjects, path, log, n.si).score < 100);
  log["proof." + n.id] = {
    at: 55,
    value: {
      revision: 1,
      id: n.id,
      who: "Test reader",
      role: "Fixture assessor",
      decision: "pass",
      independent: true,
      notes: [1, 2, 3].map(
        (i) =>
          "This independent reviewer examined the evidence from a live case and documented finding " +
          i,
      ),
    },
  };
}
for (const [si] of subjects.entries())
  assert.equal(rubric(subjects, path, log, si).score, 100);
assert.equal(reviews(reps, log, 1 + 80 * 864e5).length, 0);
const count = path.filter((a) => a.kind === "level").length;
const chapters = syllabi.flatMap((s) => s.units).length;
const originalCases = raw.reduce(
  (sum, n) => sum + (n.build?.cases.length || 0),
  0,
);
const transferCases = source("solutions.json").reduce(
  (sum, n) => sum + n.cases.length,
  0,
);
const report = [
  "# StackUversity progress · December 27, 2026",
  "The private production site is online. See [release checks](RELEASE.md) and [operations](OPERATIONS.md). Keep registration closed until the owner authorizes launch.",
  "Editors support multiple lines in challenges, Studio, workshops, assessments and research. Run node tests/editor.mjs and node tests/runner.mjs to check typing, line breaks, selection and startup time limits.",
  "Start with 24 Python grammar lessons in three chapters. Use node tests/basics.mjs to check the programs, comparisons, graded edits, exam forms and delayed reviews. Existing credit and drafts remain attached to their original IDs.",
  "All " +
    catalog.count +
    " subjects have curriculum in sequence. " +
    count +
    " short levels and " +
    (path.length - count) +
    " exams, projects and capstones across " +
    path.length +
    " checkpoints. " +
    reps.length +
    " skills receive three delayed challenges each. Original progress IDs and XP retained.",
  "The program includes " +
    warm.length +
    " Python labs, " +
    workshops.length +
    " workshops of five levels, " +
    native.length +
    " applied coding levels, " +
    recipes.length +
    " deployment checkpoints, " +
    catalog.stages.length +
    " original builds and " +
    practicals.length +
    " independent coding practicals. " +
    graded +
    " positive and negative grading runs in packaged Pyodide. The workshop suite checks authored demonstrations, reference and faulty programs, learner test fixtures and delayed variants. Portfolio criteria require separate human review. Field tasks and professional outcomes were not certified automatically.",
  "The " +
    chapters +
    " teaching chapters group activities by dependency. A learner’s own regression tests run again during implementation in all " +
    workshops.length +
    " workshops. Projects connect to the same Harbor dispatch record. Run node course/check-journey.mjs for " +
    catalog.projects.length +
    " successive builds across 12 synthetic scenarios, progress migrations, exam checks and fault injection.",
  "Ontology engineering spans 27 five-step workshops and nine linked file assignments. Validate RDF, OWL RL, SPARQL, SHACL and PROV-O in the packaged worker. Run node course/ontology/test.mjs before release.",
  "The course includes " +
    work.length +
    " graded work assignments including " +
    tickets.length +
    " five-part tickets, 10 source investigations, 6 simulated incidents, one hosted release, 4 parallel compute labs, 6 linked research rounds and 6 blind coding assessments. An additional " +
    3 * tickets.length +
    " delayed adapter challenges call the learner’s saved releases. Run node course/test-residency.mjs separately. Human assessment, hardware execution and field experience require separate evidence.",
  "Project Studio includes " +
    catalog.projects.length +
    " solved examples tested against " +
    originalCases +
    " original cases and " +
    transferCases +
    " transfer cases. Run node course/check-studio.mjs for runtime checks, worked examples, deployment packages and all original build requirements. A submission must pass the changed requirements. These tests do not establish ownership, a successful infrastructure rollout, research originality or professional competence.",
  "The 27 advanced programs use TensorFlow.js, Yjs, WebAssembly or JavaScript. They are enrolled in the main subject sequence and delayed review queue. The advanced workshops add 120 skills in 24 tracks. See HANDOFF.md for update instructions and limitations.",
  "| Subject | Name | Short levels | Field records | Project |\n| --- | --- | --- | --- | --- |\n" +
    table.join("\n"),
  "Continue future maintenance with HANDOFF.md. Run node course/test-stack.mjs after regenerating course data. The following original foundation and project checks are only a subset of the path.",
  "## Python grammar checks",
  path
    .filter((n) => n.kind === "level" && n.tests[0]?.primer)
    .map((n) => "- [x] " + n.title + " · " + n.id)
    .join("\n"),
  "## Base lesson checks",
].join("\n\n");
const prior = fs.readFileSync("PROGRESS.md", "utf8");
fs.writeFileSync(
  "PROGRESS.md",
  report + "\n\n" + prior.slice(prior.indexOf("## 1. Python")),
);
console.log(
  "PASS",
  graded,
  "lab checks,",
  count,
  "short levels,",
  path.length,
  "checkpoints,",
  3 * reps.length,
  "reviews. Mastery boundaries and legacy records passed.",
);
