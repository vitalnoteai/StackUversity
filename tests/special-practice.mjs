// Only repository-authored fixtures run in this process. Student code uses Lab's sandbox.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { build } from "esbuild";
import { act, createElement } from "react";
import { JSDOM } from "jsdom";
import { buildProgram } from "../course/projects.ts";
import { renderToStaticMarkup } from "react-dom/server";
import { sequence } from "../course/stack.ts";
import { runNative, fieldStarter } from "../course/native.ts";
import { drills } from "../course/flight.ts";
import initSqlJs from "sql.js";
import * as tf from "@tensorflow/tfjs";
import * as Y from "yjs";
import WabtModule from "wabt";

const load = (name) =>
  JSON.parse(readFileSync(new URL("../" + name + ".json", import.meta.url)));
const skills = load("course/studio");
const natives = [...load("course/applied"), ...load("course/advanced")];
const labs = load("app/practice-labs");
const path = sequence(
  load("course/content"),
  skills,
  load("course/warm"),
  load("course/practicals"),
  natives,
  load("course/residency/tickets"),
);
const { outputFiles } = await build({
  stdin: {
    contents: `
  export { LessonContent } from "./app/lesson-content";
  export { practiceSkill } from "./app/practice-cases";
  export { practiceWarm } from "./app/paired-practice";
  export { practiceProject } from "./app/practice-project";`,
    resolveDir: process.cwd(),
  },
  bundle: true,
  platform: "node",
  packages: "external",
  write: false,
  jsx: "automatic",
  format: "cjs",
  logLevel: "silent",
});
const mod = {};
new Function("module", "require", outputFiles[0].text)(
  mod,
  createRequire(import.meta.url),
);
const { LessonContent, practiceSkill, practiceWarm, practiceProject } =
  mod.exports;
const python = String.raw`
import json,sys,pathlib,math,copy,io,contextlib
sys.path.insert(0,str(pathlib.Path("public/ontology.zip").resolve()))
fixtures=json.load(sys.stdin)
def same(a,b):
 if type(a) in (int,float) and type(b) in (int,float):
  return math.isclose(a,b,rel_tol=1e-9,abs_tol=1e-9)
 if type(a)!=type(b):return False
 if type(a)==list:return len(a)==len(b) and all(same(x,y) for x,y in zip(a,b))
 if type(a)==dict:return a.keys()==b.keys() and all(same(a[k],b[k]) for k in a)
 return a==b
def solve(code,x):
 d={}
 exec(code,d)
 return json.loads(json.dumps(d['solve'](copy.deepcopy(x))))
for f in pathlib.Path('course/banks').glob('*.json'):
 for s in json.loads(f.read_text()):
  k=str(s['s'])+'-'+s['key']
  a=fixtures['skills'][k]
  with contextlib.redirect_stdout(io.StringIO()) as buf:
   exec(a['demo'],{})
  assert buf.getvalue().strip()==a['out'],k
  for i,(x,y) in enumerate(a['tests']):
   result = [sum(x)%4,sum(x)//4] if s['key']=='digital-adder' else solve(s['good'],x)
   assert same(result,y),(k,x,result,y)
   faulty=solve(a['bad'],x)
   assert same(faulty,y)==(i not in a['wrong']),(k,i,x,y,faulty)
for code,tests in fixtures['programs']:
 for x,y in tests:
  assert same(solve(code,x),y),(x,y)
`;
const fixtures = { skills: {}, programs: [] };
const distinct = (original, examples, key) => {
  for (const [x] of examples)
    assert(
      !original.some(([v]) => JSON.stringify(v) === JSON.stringify(x)),
      key + " reused an assessed input",
    );
};
for (const s of skills) {
  const a = practiceSkill(s);
  assert.notEqual(a.demo, s.demo, s.key);
  assert.notEqual(a.out, s.out, s.key);
  assert.equal(a.tests.length, 3);
  assert.equal(a.wrong.length, 1);
  assert.equal(new Set(a.tests.map(([x]) => JSON.stringify(x))).size, 3, s.key);
  distinct(s.tests, a.tests, s.key);
  fixtures.skills[s.s + "-" + s.key] = a;
}
for (const w of load("course/warm")) {
  const a = practiceWarm(w);
  assert.notDeepEqual(a.tests, w.tests, w.key);
  if (Object.keys(w.tests[0][0]).length) distinct(w.tests, a.tests, w.key);
  else assert.notEqual(w.task, a.task);
}
const practicals = JSON.parse(
  execFileSync("python", ["course/practical-checks.py"]),
);
for (const p of load("course/practicals")) {
  const tests = labs["p" + p.s];
  distinct(p.tests, tests, "practical " + p.s);
  fixtures.programs.push([practicals[p.s - 1], tests]);
}
const keys = {
  ...JSON.parse(execFileSync("python", ["course/applied.py", "--keys"])),
  ...JSON.parse(execFileSync("node", ["course/advanced.mjs", "--keys"])),
};
const sql = await initSqlJs();
async function test(a, source, tests) {
  const worker = {
    postMessage: (value) => {
      worker.output = value;
    },
  };
  new Function(
    "self",
    "initSqlJs",
    "tf",
    "Y",
    "WabtModule",
    runNative(a, source, tests),
  )(worker, async () => sql, tf, Y, WabtModule);
  await worker.onmessage({ data: { bytes: [new Uint8Array()] } });
  return worker.output;
}
for (const a of natives) {
  const tests = labs[a.key];
  distinct(a.tests, tests, a.key);
  if (a.lang === "Python") fixtures.programs.push([keys[a.key], tests]);
  else {
    assert.equal(await test(a, keys[a.key], tests), "PASS", a.key);
    if (a.advanced)
      assert.notEqual(
        await test(a, fieldStarter(a), tests),
        "PASS",
        a.key + " needs a failing starter",
      );
  }
}
execFileSync("python", ["-c", python], { input: JSON.stringify(fixtures) });
const checks = {
  trace: "Check prediction",
  break: "Find the defect",
  test: "test(candidate)",
  implement: "Implement solve(x)",
  field: "Check with my code",
  warm: "Required display",
  practical: "Run tests",
  native: "Run tests",
  independent: "Define test cases",
  deployment: "Project file",
};
const programs = [];
let total = 0;
for (const n of path.filter(
  (n) => (n.part || n.build) && !n.work && !n.ontology,
)) {
  const html = renderToStaticMarkup(
    createElement(LessonContent, {
      n,
      part: 1,
      log: {},
      save() {
        assert.fail("render wrote progress");
      },
      go() {},
    }),
  );
  assert(html.includes(checks[n.part] ?? "Extend the program"), n.id);
  assert(html.includes("Start challenge"));
  assert(html.includes("Explore the lesson example"));
  if (n.deployment || n.independent || n.build) {
    const { p, cases, goal, start } = practiceProject(n);
    if (p.platform === "Python" && cases.length) {
      programs.push([
        n.id,
        buildProgram(p, "test"),
        buildProgram(p, "test", cases),
      ]);
    }
    assert(start in p.files, n.id);
    assert(goal.length > 30, n.id);
    if (n.deployment) {
      const drill = drills[n.deployment.key];
      assert.notEqual(goal, drill.goal);
      if (drill.cases) distinct(drill.cases, cases, n.id);
    }
    if (n.build)
      distinct(
        load("course/solutions").find((a) => a.id === n.id).cases,
        cases,
        n.id,
      );
  }
  total++;
}
// The supplied files work, but must actually need an extension.
execFileSync(
  "python",
  [
    "-c",
    `
import json, sys, contextlib, io
def result(src):
 with contextlib.redirect_stdout(io.StringIO()) as output: exec(src,{})
 return output.getvalue().strip()
for name,before,after in json.load(sys.stdin):
 assert result(before)=="PASS",(name,result(before))
 assert result(after)!="PASS",name
`,
  ],
  { input: JSON.stringify(programs) },
);

// Exercise an unsuccessful and a successful choice, then reload the draft.
// Neither check may reveal saved assessment work or change a real pass.
const dom = new JSDOM("<main></main>", { url: "https://stack.local/" });
Object.assign(globalThis, {
  window: dom.window,
  document: dom.window.document,
  IS_REACT_ACT_ENVIRONMENT: true,
});
const { createRoot } = await import("react-dom/client");
const root = createRoot(document.querySelector("main"));
const exampleNode = path.find((n) => n.part === "break");
const passed = "pass." + exampleNode.id;
const log = { [passed]: { value: { code: "PRIVATE CODE" } } };
const [bad] = practiceSkill(exampleNode.skill).wrong;
const render = async () =>
  act(() =>
    root.render(
      createElement(LessonContent, {
        n: exampleNode,
        part: 1,
        log,
        go: assert.fail,
        save(k, v) {
          assert.equal(k, "draft.practice." + exampleNode.id);
          log[k] = { value: v };
        },
      }),
    ),
  );
await render();
const choose = async (i) =>
  act(() => document.querySelectorAll(".choices button")[i].click());
await choose((bad + 1) % 3);
assert.match(document.body.textContent, /still works/);
await choose(bad);
assert.match(document.body.textContent, /exposes the fault/);
await act(() => root.render(null));
await render();
assert.match(document.body.textContent, /exposes the fault/);
assert(!document.body.textContent.includes("PRIVATE CODE"));
assert.equal(log[passed].value.code, "PRIVATE CODE");
await act(() => root.unmount());
dom.window.close();
console.log(
  "Validated alternate examples, behavior and Practice controls across " +
    total +
    " specialized lessons.",
);
