import { checkVariations } from "./release-fixtures.mjs";
// Curriculum fixtures only. Never send learner inputs to a host process.
import assert from "node:assert/strict";
import fs from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { JSDOM } from "jsdom";
import { execFileSync } from "node:child_process";
import { loadPyodide } from "pyodide";
import initSqlJs from "sql.js";
import { zipSync, unzipSync, strToU8 } from "fflate";
import { makePath, verifyProof } from "./engine.ts";
import { verifier } from "./verifier.ts";
import {
  studyProject,
  buildProgram,
  siteDocument,
  usableName,
} from "./projects.ts";
import { recipes, exampleKit, newProject } from "./deployments.ts";
import { configurationCheck, drills, preflight } from "./flight.ts";
import { workfile } from "./paths/workfile.ts";
import { workedFiles, runNative, nativeCases, demoCases } from "./native.ts";
import * as tf from "@tensorflow/tfjs";
import * as Y from "yjs";
import WabtModule from "wabt";

// The downloaded checker and receipt import must agree on both modes.
const project = {
  id: "local-demo",
  build: {
    files: ["main.py"],
    cases: [
      ["4", "6.00"],
      ["9", "11"],
    ],
  },
};
const cwd = fs.mkdtempSync(join(tmpdir(), "stackuversity-check-"));
try {
  for (const [full, code, pass] of [
    [false, 'print("  6  ")', true],
    [false, "print(7)", false],
    [false, "print(6)\nraise RuntimeError()", false],
    [true, "print(6)", false],
    [true, "print(int(input()) + 2)", true],
  ]) {
    fs.writeFileSync(join(cwd, "main.py"), code);
    fs.writeFileSync(join(cwd, "verify.py"), verifier(project, full));
    const run = () =>
      execFileSync("python3", ["verify.py", "--", "python3", "main.py"], {
        cwd,
        stdio: "pipe",
      });
    if (!pass) {
      assert.throws(run);
      continue;
    }
    run();
    const receipt = JSON.parse(
      fs.readFileSync(join(cwd, "stackuversity.json")),
    );
    assert.equal(receipt.outputs.length, full ? 2 : 1);
    assert(verifyProof(project, receipt));
    receipt.outputs[0] = "wrong";
    assert(!verifyProof(project, receipt));
  }
} finally {
  fs.rmSync(cwd, { recursive: true, force: true });
}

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
// The one displayed challenge has its own verdict. Broken checks files
// and unrelated cases still fail the separate full project test.
for (const [platform, name, script, wrong] of [
  ["Python", "main.py", "print(float(input()) * 2)", "print(5)"],
  ["JavaScript", "main.js", "console.log(2 * Number(input))", "console.log(5)"],
]) {
  const regression = platform === "Python" ? "checks.py" : "checks.js";
  const files = { [name]: script, [regression]: "not valid code !!!" };
  const project = { platform, input: "999", files };
  const displayed = [
    ["2", " 4.00 "],
    ["3", "wrong on purpose"],
  ];
  assert.equal(await run(project, "challenge", displayed), "PASS");
  assert.match(
    await run({ ...project, files: { [name]: wrong } }, "challenge", displayed),
    /Case 1.*Expected.*4\.00.*Actual.*5/,
  );
  files[regression] =
    platform === "Python" ? "assert False" : 'throw Error("regression failed")';
  assert.match(
    await run(project, "test", displayed),
    /Assertion failed|regression failed/,
  );
  files[name] =
    platform === "Python"
      ? 'def solve(line):\n    return {"b":[2,1],"a":True}'
      : "const solve = () => ({ b: [2, 1], a: true });";
  assert.equal(
    await run(project, "challenge", [["", '{"a": true, "b": [2,1]}']]),
    "PASS",
  );
  assert.notEqual(
    await run(project, "challenge", [["", '{"a": 1, "b": [2,1]}']]),
    "PASS",
  );
  assert.notEqual(
    await run(project, "challenge", [["", '{"a": true, "b": [1,2]}']]),
    "PASS",
  );
}
assert.equal(
  await run(
    {
      platform: "Python",
      input: "",
      files: { "main.py": "print({'b': [2,1], 'a': True})" },
    },
    "challenge",
    [["", '{"a": true, "b": [2,1]}']],
  ),
  "PASS",
);
const jsLab = {
  lang: "JavaScript",
  tests: [
    [
      [1, 2],
      [2, 1],
    ],
  ],
  hint: "Reverse the list.",
};
for (const program of [
  "console.log(x.slice().reverse())",
  "const x = 'local'; function solve(input){ return input.reverse() }",
  "console.log(JSON.stringify([...x].reverse()))",
  "const solve = x => new Uint8Array([x[1], x[0]])",
  "async function solve(x){console.log([x[1], x[0]])}",
])
  assert.equal(
    await execute(jsLab.lang, runNative(jsLab, program)),
    "PASS",
    program,
  );
for (const program of [
  "console.log(x)",
  "const solve = () => [2,1,,]",
  "const solve = () => [2,'1']",
  "const solve = () => undefined",
])
  assert.notEqual(
    await execute(jsLab.lang, runNative(jsLab, program)),
    "PASS",
    program,
  );
assert.notEqual(
  await execute("SQL", runNative(countExercise, "DELETE FROM jobs; SELECT 1")),
  "PASS",
);
const migration = {
  ...exampleKit(recipes.find((r) => r.key === "db")),
  variation: true,
};
const migrationCode =
  migration.files["query.sql"] +
  "\nALTER TABLE tasks ADD [location] TEXT DEFAULT ('north');" +
  "\nCREATE INDEX [my index] ON tasks([location] ASC, id);" +
  "\nSELECT id FROM tasks WHERE 'north' = [location] ORDER BY id DESC;";
migration.files["query.sql"] = migrationCode;
assert.equal(preflight(migration), "");
assert.equal(await run(migration, "test"), "PASS");
migration.files["checks.sql"] = "SELECT 0;";
assert.equal(await run(migration, "challenge"), "PASS");
assert.notEqual(await run(migration, "test"), "PASS");
migration.files["query.sql"] = migrationCode.replace(
  "DEFAULT ('north')",
  "DEFAULT 'south'",
);
assert.notEqual(await run(migration, "challenge"), "PASS");
migration.files["query.sql"] =
  migrationCode + "\n SELECT id FROM tasks WHERE id=1;";
assert.notEqual(await run(migration, "challenge"), "PASS");
migration.files["query.sql"] =
  "SELECT id AS task FROM tasks ORDER BY name DESC;";
assert.equal(await run(migration, "challenge"), "PASS");
assert.notEqual(await run(migration, "test"), "PASS");
console.log(
  "PASS single-case output, script and function equivalents, typed results, SQL effects and independent regressions",
);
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
// Parse the Web exercise markup inertly, as the browser does.
const dom = new JSDOM();
globalThis.document = dom.window.document;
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
  const result = configurationCheck(changed);
  if (d.cases || r.key === "db") {
    assert.equal(result, undefined);
    assert.notEqual(await run(changed, "challenge", d.cases), "PASS", r.key);
  } else {
    assert(
      result && result !== "PASS",
      "Starter passed configuration for " + r.key,
    );
  }
  if (d.cases)
    assert.notEqual(await run(changed, "test", d.cases), "PASS", r.title);
  else if (r.key === "db") assert.notEqual(await run(changed, "test"), "PASS");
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
const configuration = (kit, text) =>
  configurationCheck({
    kit,
    variation: true,
    files: { [drills[kit].file]: text },
  });
const compose =
  "services: {report: {command: [python, -V], depends_on: {api: {condition: service_healthy}}}}";
assert.equal(configuration("compose", compose), "PASS");
assert.notEqual(
  configuration(
    "compose",
    compose.replace("service_healthy", "service_started"),
  ),
  "PASS",
);
assert.notEqual(configuration("compose", "# " + compose), "PASS");
assert.notEqual(configuration("compose", compose + "\ninvalid: ["), "PASS");
assert.equal(
  configuration(
    "job",
    'kind: CronJob\nspec: {schedule: "@hourly", startingDeadlineSeconds: 120, concurrencyPolicy: Forbid}',
  ),
  "PASS",
);
assert.equal(
  configuration(
    "vm",
    "[Service]\nRestart = on-failure\nRestartSec = 5000ms\n[Unit]\nStartLimitBurst = 3",
  ),
  "PASS",
);
assert.equal(
  configuration(
    "static",
    "<article>A</article><article>B</article><select aria-label=Status></select>",
  ),
  "PASS",
);
assert.notEqual(
  configuration(
    "static",
    "<!-- <article></article><article></article> --><select aria-label=Status></select>",
  ),
  "PASS",
);
assert.equal(
  configuration(
    "pwa",
    "<button>Add</button><button aria-label=Undo></button><p>Pending 0</p>",
  ),
  "PASS",
);
delete globalThis.document;
dom.window.close();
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
