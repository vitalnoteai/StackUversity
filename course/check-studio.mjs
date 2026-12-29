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
      // The browser worker collects both streams into its final message.
      "import io,contextlib\nwith contextlib.redirect_stdout(io.StringIO()) as cap, contextlib.redirect_stderr(cap):\n    exec(fixture,{})\ncap.getvalue().strip()",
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
// Exploring shows the actual result for the displayed input, including misses.
// A dry run cannot return a passing verdict for any answer.
for (const [id, program, want] of [
  ["t04-06", "SELECT COUNT(label) FROM jobs", "[[3]]"],
  ["t04-06", alternative, "[[7]]"],
  ["t04-01", "print(saved + qty)", "6"],
  ["t04-01", "def apply(saved, qty, seen):return saved", "4"],
  ["t04-02", "console.log(id)", "01"],
  ["t04-02", 'function save(){return "duplicate"}', "duplicate"],
]) {
  const lab = workfile({ id });
  assert.equal(await execute(lab.engine, lab.run(program, true)), want, id);
}
const countMiss = await execute("SQL", countLab.run(countLab.source));
assert.match(countMiss, /returned/i);
assert.doesNotMatch(countMiss, /Expected|\[\[7\]\]/);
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
assert.equal(
  await execute(
    "SQL",
    runNative(countExercise, alternative, countExercise.tests, true),
  ),
  "[[7]]",
);
for (const [lang, program] of [
  ["Python", "print(x+1)"],
  ["JavaScript", "console.log(x+1)"],
]) {
  const lab = {
    lang,
    hint: "Review the calculation.",
    tests: [
      [5, 91731],
      [123456, "unused"],
    ],
  };
  const preview = runNative(lab, program, lab.tests, true);
  assert.doesNotMatch(preview, /91731|123456/);
  assert.equal(await execute(lang, preview), "6");
}
const sqlMiss = await execute("SQL", runNative(countExercise, countLab.source));
assert.match(sqlMiss, /Actual/);
assert.doesNotMatch(sqlMiss, /Expected|\[\[7\]\]|should be 7/);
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
  assert.match(report, /Case 2.*Actual.*b/);
  assert.match(report, /Case 3.*Actual.*c/);
  assert.doesNotMatch(report, /Expected|["'][BC]["']/);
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
  assert.match(
    await run({ ...project, input: displayed[0][0] }, "run"),
    /^OK\n4(?:\.0)?$/,
  );
  assert.equal(await run(project, "challenge", displayed), "PASS");
  const miss = await run(
    { ...project, files: { [name]: wrong } },
    "challenge",
    displayed,
  );
  assert.match(miss, /Case 1.*Actual.*5/);
  assert.doesNotMatch(miss, /Expected|4\.00|wrong on purpose/);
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
// A script can call its own helper named solve. A correct print must not
// trigger a second invocation or get overwritten by an unrelated return.
for (const [platform, code] of [
  [
    "Python",
    "def solve():\n    total,used,reserved=map(int,input().split(','))\n    return total-used-reserved\nprint(solve())",
  ],
  [
    "Python",
    "import sys, warnings\nwarnings.warn('note')\nsys.stderr.buffer.write(b'log')\nprint(int(sys.stdin.buffer.read().split(b',')[0])-7)",
  ],
  [
    "Python",
    "import sys\ndef solve(line):\n    sys.stdout.buffer.write(b'5')\n    return 4",
  ],
  ["Python", "def solve(line):\n    return 5"],
  [
    "JavaScript",
    "function solve(){throw Error('called twice')} console.log(5);",
  ],
  [
    "JavaScript",
    "console.warn('note'); console.error('log'); function solve(){console.log(5);return 4}",
  ],
  ["JavaScript", "function solve(){return 5}"],
]) {
  const name = platform === "Python" ? "main.py" : "main.js";
  const p = { platform, input: "12,4,3", files: { [name]: code } };
  assert.equal(await run(p, "challenge", drills.cli.cases), "PASS", code);
}
const edge = exampleKit(recipes.find((r) => r.key === "edge"));
edge.files["main.js"] += "\nconsole.log(solve(input.replace('/v2/', '/')))";
assert.equal(await run(edge, "challenge", drills.edge.cases), "PASS");
for (const [platform, name, code] of [
  ["Python", "main.py", "import sys\nprint(5, file=sys.stderr)\nprint(4)"],
  ["JavaScript", "main.js", "console.error(5); console.log(4)"],
  ["Python", "main.py", "def solve(line):\n    print(4)\n    return 5"],
  ["Python", "main.py", "def solve(line):return 5\nprint(4)"],
  ["JavaScript", "main.js", "function solve(){console.log(4);return 5}"],
  ["JavaScript", "main.js", "function solve(){return 5} console.log(4)"],
  ["Python", "main.py", "print(5)\nraise ValueError()"],
  ["JavaScript", "main.js", "console.log(5); throw Error()"],
]) {
  const p = { platform, input: "", files: { [name]: code } };
  assert.notEqual(await run(p, "challenge", drills.cli.cases), "PASS", code);
}
const nativeMiss = await execute(
  "JavaScript",
  runNative(
    {
      lang: "JavaScript",
      tests: [["query", 91731]],
      hint: "Revisit the input.",
    },
    "console.log(9)",
  ),
);
assert.match(nativeMiss, /Actual 9/);
assert.doesNotMatch(nativeMiss, /91731|Expected/);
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
  "function solve(){throw Error('called twice')} console.log([...x].reverse())",
  "function solve(x){console.warn('note'); console.error('log'); console.log([2,1]); return x}",
  "function solve(x){return [2,1]}",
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
  "console.error([2,1]); console.log(x)",
  "function solve(x){console.log(x); return [2,1]}",
  "function solve(x){return [2,1]} console.log(x)",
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
// console.log has no return value. Do not grade the sink's internal push count.
assert.notEqual(
  await run(
    {
      platform: "JavaScript",
      files: { "main.js": "const solve = () => console.log(9)" },
    },
    "challenge",
    [["", "1"]],
  ),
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
const configuration = (kit, text, files = {}) =>
  configurationCheck({
    kit,
    variation: true,
    files: { [drills[kit].file]: text, ...files },
  });
for (const [key, files, valid, before, invalid] of [
  [
    "job",
    {},
    'kind: CronJob\nspec: {schedule: "0 0-23 * * *", startingDeadlineSeconds: 120, concurrencyPolicy: Forbid}',
    "0 0-23 * * *",
    "0 0-22 * * *",
  ],
  [
    "vm",
    {},
    "[Service]\nRestart=on-failure\nRestartSec=5000000us\n[Unit]\nStartLimitBurst=3",
    "5000000us",
    "5000001us",
  ],
  [
    "container",
    { "inventory.json": "{}" },
    "COPY . ./\nHEALTHCHECK CMD test -f inventory.json && curl localhost/health",
    "COPY . ./",
    "COPY server.py ./",
  ],
  [
    "pipeline",
    {},
    "jobs:\n  package:\n    steps:\n      - run: python checks.py\n      - run: python -m zipfile -c app.zip *.py",
    "*.py",
    "main.py",
  ],
]) {
  assert.equal(configuration(key, valid, files), "PASS", key);
  assert.notEqual(
    configuration(key, valid.replace(before, invalid), files),
    "PASS",
    key,
  );
}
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
