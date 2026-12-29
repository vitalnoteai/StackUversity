import { checkVariations } from "./release-fixtures.mjs";
// Curriculum fixtures only. Never send learner inputs to a host process.
import assert from "node:assert/strict";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { loadPyodide } from "pyodide";
import initSqlJs from "sql.js";
import { zipSync, unzipSync, strToU8 } from "fflate";
import { makePath } from "./engine.ts";
import {
  studyProject,
  buildProgram,
  siteDocument,
  usableName,
} from "./projects.ts";
import { recipes, exampleKit, newProject } from "./deployments.ts";
import { drills, preflight } from "./flight.ts";
import { workfile } from "./paths/workfile.ts";
import { workedFiles, runNative, nativeCases, demoCases } from "./native.ts";
import * as tf from "@tensorflow/tfjs";
import * as Y from "yjs";
import WabtModule from "wabt";
const src = (n) => JSON.parse(fs.readFileSync(new URL(n, import.meta.url)));
const paths = makePath(src("content.json")).filter((n) => n.build);
const all = ["a", "b", "c"].flatMap((k) => src("answers/" + k + ".json"));
assert.deepEqual(
  all.map((a) => a.id),
  paths.map((n) => n.id),
);
const py = await loadPyodide({ jsglobals: {} }),
  SQL = await initSqlJs();
let checks = 0,
  original = 0,
  extended = 0;
async function execute(lang, program) {
  checks++;
  if (lang === "Python") {
    py.globals.set("fixture", program);
    return py.runPython(
      "import io,contextlib\nwith contextlib.redirect_stdout(io.StringIO()) as cap:\n    exec(fixture,{})\ncap.getvalue().strip()",
    );
  }
  let out;
  const worker = {
    postMessage: (v) => {
      out = v;
    },
  };
  new Function("self", "initSqlJs", "tf", "Y", "WabtModule", program)(
    worker,
    async () => SQL,
    tf,
    Y,
    WabtModule,
  );
  await worker.onmessage({ data: { bytes: [new Uint8Array()] } });
  assert.equal(typeof out, "string");
  return out;
}
const countLab = workfile({ id: "t04-06" });
const alternative =
  "/* count each row */ WITH j AS (SELECT id FROM jobs) SELECT COUNT(1) FROM j";
assert.equal(await execute("SQL", countLab.run(alternative)), "OK");
assert.match(await execute("SQL", countLab.run(countLab.source)), /Expected/);
const countExercise = {
  lang: "SQL",
  schema: "CREATE TABLE jobs(id integer, label text)",
  tests: countLab.cases.map(([jobs, y]) => [{ jobs }, y]),
  hint: "Count all rows.",
};
assert.equal(
  await execute("SQL", runNative(countExercise, alternative)),
  "PASS",
);
assert.match(
  await execute("SQL", runNative(countExercise, countLab.source)),
  /Expected.*Actual/,
);
assert.notEqual(await execute("SQL", runNative(countExercise, "")), "PASS");
const run = (p, cmd, cases) => execute(p.platform, buildProgram(p, cmd, cases));
for (const [platform, files] of [
  [
    "JavaScript",
    {
      "main.js": "function solve(x){return x}",
      "checks.js": "if(solve('a')!=='a')throw Error()",
    },
  ],
  [
    "Python",
    {
      "main.py": "def solve(x):return x",
      "checks.py": "assert solve('a')=='a'",
    },
  ],
]) {
  const report = await run({ platform, files, input: "a" }, "test", [
    ["a", "a"],
    ["b", "B"],
    ["c", "C"],
  ]);
  assert.match(report, /Case 2.*Expected.*B.*Actual.*b/);
  assert.match(report, /Case 3.*Expected.*C.*Actual.*c/);
}
function validateZip(p) {
  const files = Object.keys(p.files);
  assert(files.every(usableName));
  const buf = zipSync(
    Object.fromEntries(
      Object.entries(p.files).map(([key, body]) => [key, strToU8(body)]),
    ),
  );
  assert.deepEqual(Object.keys(unzipSync(buf)), files);
  assert(JSON.stringify(p).length < 58000);
}
const output = [];
for (const [i, n] of paths.entries()) {
  const { extension, ...a } = all[i];
  assert(
    a.source.length > 99 &&
      a.walk.length >= 3 &&
      a.checks.length > 60 &&
      a.cases.length >= 5,
  );
  assert(a.refs.every((l) => new URL(l).protocol === "https:"));
  const example = studyProject(n, a, false),
    mission = studyProject(n, a, true);
  validateZip(example);
  validateZip(mission);
  const cases = n.build.cases.concat(a.cases);
  assert.equal(await run(example, "run"), "OK\n" + n.build.cases[0][1], n.id);
  assert.equal(await run(example, "test", n.build.cases), "PASS", n.id);
  assert.notEqual(await run(mission, "test", cases), "PASS", n.id);
  mission.files["main.py"] = a.source + "\nold_solve=solve\n" + extension;
  assert.equal(await run(mission, "test", cases), "PASS", n.id);
  assert.equal(await run(mission, "run"), "OK\n" + a.cases[0][1], n.id);
  mission.files["main.py"] = "def solve(line):return 'unexpected'";
  assert.notEqual(await run(mission, "test", cases), "PASS", n.id);
  output.push(a);
  original += n.build.cases.length;
  extended += a.cases.length;
  console.log("PASS", n.id, n.title);
}
fs.writeFileSync("course/solutions.json", JSON.stringify(output) + "\n");
console.log(original, "original and", extended, "new cases");
for (const r of recipes) {
  const p = exampleKit(r);
  validateZip(p);
  assert.equal(preflight(p), "");
  const d = drills[r.key];
  assert(d);
  if (p.platform === "Web") {
    const page = siteDocument(p.files);
    assert(
      page.includes("<main>") &&
        page.includes("<style>") &&
        page.includes("<script>"),
    );
    new Function(p.files["app.js"]);
  } else {
    assert.equal(await run(p, "test"), "PASS", r.title);
    const result = await run(p, "run");
    if (p.platform === "SQL") assert.equal(result.match(/pending/g).length, 2);
    else assert.equal(result, "OK\n" + r.expected, r.title);
  }
  const changed = { ...p, variation: true };
  if (d.cases)
    assert.notEqual(await run(changed, "test", d.cases), "PASS", r.title);
  else assert(preflight(changed), r.title);
  console.log("PASS", r.target);
}
for (const l of [
  "JavaScript",
  "SQL",
  "Python",
  "Web",
  "TensorFlow.js",
  "Yjs",
  "WebAssembly",
]) {
  const p = newProject("Start", "Brief", l);
  validateZip(p);
  if (l === "Web") assert(siteDocument(p.files).includes("My app"));
  else assert.equal(await run(p, "test"), "PASS", l);
}
await checkVariations(run, validateZip);
if (!process.argv.includes("--projects")) {
  const items = [...src("applied.json"), ...src("advanced.json")],
    codes = {
      ...JSON.parse(execFileSync("python", ["course/applied.py", "--keys"])),
      ...JSON.parse(execFileSync("node", ["course/advanced.mjs", "--keys"])),
    };
  for (const n of items) {
    if (n.advanced) {
      const project = {
        ...newProject(n.title, n.task, n.lang),
        files: workedFiles(n),
        input: JSON.stringify(n.sample),
      };
      validateZip(project);
      assert.equal(await run(project, "test"), "PASS", n.key);
      assert.equal(await run(project, "run"), "OK\n" + n.out, n.key);
    }
    assert.equal(demoCases(n).filter((i) => n.wrong.includes(i)).length, 1);
    for (const phase of [undefined, 1, 2]) {
      const suite = nativeCases(n, phase);
      assert.equal(
        await execute(n.lang, runNative(n, codes[n.key], suite)),
        "PASS",
        n.key,
      );
      assert.notEqual(
        await execute(n.lang, runNative(n, n.bad, suite)),
        "PASS",
        n.key,
      );
    }
  }
  console.log("PASS", items.length, "applied lessons");
}
console.log(
  "PASS",
  checks,
  "runtime checks",
  recipes.length,
  "deployment templates",
  paths.length,
  "worked examples and variations",
);
