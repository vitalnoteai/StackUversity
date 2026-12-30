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
import {
  beginCase,
  warmFor,
  challengeInput,
  challengeGoal,
  specialInterpret,
  focalCase,
  lessonTests,
} from "../course/special-case.ts";
import { warmSpec, judge, testSpec, codeSpec } from "../course/grader.ts";
import { sequence, python as literal } from "../course/stack.ts";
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
  export { LessonFrame } from "./app/lesson-frame";
  export { interpretation } from "./app/lesson-interpretation";
  export { practiceSkill } from "./app/practice-cases";
  export { sandboxExample,sandboxProgram } from "./app/special-examples";
  export { Workshop } from "./app/workshop";
  export { NativeLab } from "./app/native-lab";
  export { Assignment } from "./app/residency/workplace";
  export { OntologyLab } from "./app/journey/ontology";
  export { Studio } from "./app/studio";
  export { practiceProject } from "./app/practice-project";`,
    resolveDir: process.cwd(),
  },
  bundle: true,
  plugins: [
    {
      name: "isolated-runner-feedback",
      setup(builder) {
        // Drive the UI's failure callback without a browser worker or network.
        // The grader programs below run separately against real interpreters.
        builder.onLoad({ filter: /[\\/]app[\\/]python\.ts$/ }, () => ({
          contents:
            'export function executePython(src,done){done("Check the result.");return ()=>{}}',
        }));
      },
    },
  ],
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
const {
  LessonFrame,
  interpretation,
  LessonContent,
  practiceSkill,
  sandboxExample,
  sandboxProgram,
  practiceProject,
  Workshop,
  NativeLab,
  Assignment,
  OntologyLab,
  Studio,
} = mod.exports;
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
for code,tests in fixtures['faults']:
 assert any(not same(solve(code,x),y) for x,y in tests),code
`;
const fixtures = { skills: {}, programs: [], faults: [] };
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
const special = path.filter((n) => n.part || n.build);
const context = {
  log: {},
  go() {},
  exit() {},
  save() {
    assert.fail("render must not save progress");
  },
};
function frame(n, values = {}) {
  const log = { ["draft.guide." + n.id]: { value: 2 }, ...values };
  return renderToStaticMarkup(
    createElement(
      LessonFrame,
      { ...context, n, log },
      createElement("div", null, "ACTIVE RUNNER"),
    ),
  );
}
for (const n of special) {
  const { task, input, question, correct, contrast } = interpretation(n, {});
  assert(task && input && question && correct && contrast, n.id);
  assert.notEqual(correct, contrast, n.id);
  const first = frame(n);
  assert(
    first.includes("Part 1 · Interpret") && !first.includes("ACTIVE RUNNER"),
    n.id,
  );
  const second = frame(n, { ["draft.interpret." + n.id]: { value: "ready" } });
  assert(
    second.includes("Part 2 · Apply") && second.includes("ACTIVE RUNNER"),
    n.id,
  );
  if (
    n.part === "warm" ||
    n.part === "practical" ||
    n.part === "native" ||
    n.skill?.key === "normalize-ids"
  ) {
    const body = renderToStaticMarkup(
      createElement(n.native ? NativeLab : Workshop, {
        node: n,
        ...context,
        framed: true,
      }),
    );
    assert(
      !/Expected output|Expected return|<small>EXPECTED|>[0-9]+ checks</.test(
        body,
      ),
      n.id,
    );
    if (n.part === "break")
      assert(body.includes("Run tests") && !body.includes("Check case"), n.id);
    if (n.warm) {
      assert(body.includes("One input"), n.id);
      assert(
        frame(n, {
          ["draft.pass." + n.id]: { value: { code: "in progress" } },
        }).includes("Part 2 · Apply"),
      );
    }
  }
}
const focal = path.filter((n) => n.skill || n.warm || n.practical || n.native);
const gradeRuns = [];
function checkWarm(n, source, pass, log = {}) {
  const task = warmFor(n, log),
    spec = warmSpec(task);
  assert.equal(spec.tests.length, 1);
  gradeRuns.push([n.id, judge(source, spec), pass]);
}
for (const n of focal) {
  const input = challengeInput(n, {});
  const task = challengeGoal(n, {});
  const { question, correct, contrast } = specialInterpret(n, {});
  assert(input && task && question && correct && contrast, n.id);
  assert.notEqual(correct, contrast, n.id);
  if (!n.warm) {
    const active = lessonTests(n, {});
    assert.equal(active.length, 1, n.id);
    assert.equal(active[0], focalCase(n), n.id);
    if (n.part === "implement" || n.native || n.practical) {
      const log = {};
      const store = (key, v) => (log[key] = { value: v });
      beginCase(n, log, store);
      assert.equal(challengeInput(n, log), input, n.id);
      beginCase(n, { ...log, ["pass." + n.id]: { value: {} } }, store);
      const replay = lessonTests(n, log);
      assert.equal(replay.length, 1, n.id);
      const options =
        n.skill?.wrong ??
        (n.native?.advanced ? n.native.wrong : (n.native ?? n.practical).tests);
      if (options.length > 1)
        assert.notEqual(challengeInput(n, log), input, n.id);
      if (n.skill) {
        const field = path.find(
          (a) => a.id === n.id.replace(/-implement$/, "-field"),
        );
        if (field)
          assert.deepEqual(
            lessonTests(field, { ["pass." + n.id]: { value: { variant: 1 } } }),
            replay,
            n.id,
          );
      }
      const a = n.skill ?? n.practical ?? n.native;
      if (!n.native || n.native.lang === "Python") {
        const spec = codeSpec({ ...a, tests: active });
        gradeRuns.push([
          n.id,
          judge("def solve(x): return " + literal(active[0][1]), spec),
          true,
        ]);
        gradeRuns.push([
          n.id,
          judge("def solve(x): return 'not the returned value'", spec),
          false,
        ]);
      }
    }
    continue;
  }
  const draft = "draft.pass." + n.id;
  const log = {};
  const save = (key, v) => {
    log[key] = { value: v };
  };
  const original = warmFor(n, {}).tests[0];
  assert.deepEqual(original, n.warm.tests[0]);
  beginCase(n, log, save);
  assert.equal(challengeInput(n, log), input);
  beginCase(
    n,
    { ...log, [draft]: { value: { code: "work in progress" } } },
    () => assert.fail(n.id + " changed on resume"),
  );
  beginCase(n, { ...log, ["pass." + n.id]: { value: {} } }, save);
  assert.notEqual(challengeInput(n, log), input, n.id);
  assert.equal(warmFor(n, log).tests.length, 1);
  const first = "print(" + JSON.stringify(original[1]) + ")";
  if (n.warm.key !== "lab23") {
    checkWarm(n, first, true);
    checkWarm(n, 'print("wrong result")', false);
    checkWarm(
      n,
      "print(" + JSON.stringify(warmFor(n, log).tests[0][1]) + ")",
      true,
      log,
    );
  } else checkWarm(n, first, false);
}
const warm = (key) => path.find((n) => n.warm?.key === key);
checkWarm(warm("lab5"), "print(sum((4, 4)))", true);
checkWarm(warm("lab5"), "print(3 + 4)", false);
checkWarm(warm("lab5"), 'import sys\nsys.stdout.buffer.write(b"8")', true);
checkWarm(
  warm("lab5"),
  'import sys\nprint("note",file=sys.stderr)\nprint(8)',
  true,
);
checkWarm(warm("lab17"), "print(limit-used)", true);
checkWarm(warm("lab25"), "print(a+1,b)", true);
checkWarm(warm("lab27"), "print(len(labels))", true);
checkWarm(warm("lab10"), "print(int(raw)+3)", true);
checkWarm(
  warm("lab17"),
  "remaining=lambda limit, used: limit-used\nprint(remaining(limit,used))",
  true,
);
checkWarm(warm("lab27"), "size=len\nprint(size(labels))", true);
checkWarm(
  warm("lab25"),
  "from types import SimpleNamespace\nUnit=lambda n:SimpleNamespace(count=n)\nx,y=Unit(a),Unit(b)\nx.count+=1\nprint(x.count, y.count)",
  true,
);
checkWarm(
  warm("lab23"),
  'from pathlib import Path\np=Path("roster.txt")\np.write_text(p.read_text()+"Ready\\n")\nprint(len(p.read_text().splitlines()))',
  true,
);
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
  return runJS(runNative(a, source, tests));
}
async function runJS(program) {
  const worker = {
    postMessage: (value) => {
      worker.output = value;
    },
  };
  new Function("self", "initSqlJs", "tf", "Y", "WabtModule", program)(
    worker,
    async () => sql,
    tf,
    Y,
    WabtModule,
  );
  await worker.onmessage({ data: { bytes: [new Uint8Array()] } });
  return worker.output;
}
for (const a of natives) {
  const tests = labs[a.key];
  const active = lessonTests(
    path.find((n) => n.native?.key === a.key),
    {},
  );
  if (a.lang !== "Python") {
    assert.equal(await test(a, keys[a.key], active), "PASS", a.key);
    if (a.lang !== "SQL")
      assert.equal(
        await test(
          a,
          "const solve=()=>(" + JSON.stringify(active[0][1]) + ")",
          active,
        ),
        "PASS",
        a.key,
      );
    else {
      const query = active[0][1].length
        ? active[0][1]
            .map(
              (row) =>
                "SELECT " +
                row
                  .map((v) =>
                    typeof v === "string"
                      ? "'" + v.replaceAll("'", "''") + "'"
                      : String(v),
                  )
                  .join(","),
            )
            .join(" UNION ALL ")
        : "SELECT 1 WHERE FALSE";
      assert.equal(await test(a, query, active), "PASS", a.key);
    }
  }
  distinct(a.tests, tests, a.key);
  if (a.lang === "Python") {
    fixtures.programs.push([keys[a.key], tests]);
    fixtures.faults.push([a.bad, tests]);
  } else {
    assert.equal(await test(a, keys[a.key], tests), "PASS", a.key);
    if (a.lang === "SQL") {
      assert.equal(
        await test(
          a,
          "-- query notes\n /* selected rooms */  " + keys[a.key],
          tests,
        ),
        "PASS",
        a.key,
      );
      assert.notEqual(
        await test(a, "SELECT 1; DELETE FROM rooms;", tests),
        "PASS",
        a.key,
      );
    }
    assert.notEqual(
      await test(a, a.advanced ? fieldStarter(a) : a.bad, tests),
      "PASS",
      a.key + " needs a failing starter",
    );
  }
}
execFileSync("python", ["-c", python], { input: JSON.stringify(fixtures) });
const demos = [];
for (const n of focal) {
  const demo = sandboxExample(n);
  assert(demo.title && demo.change && demo.source, n.id);
  const program = sandboxProgram(demo.engine, demo.source);
  if (n.skill || n.native)
    assert.notEqual(demo.source, n.skill?.demo ?? n.native.demo, n.id);
  if (demo.engine === "Python") demos.push([n.id, program]);
  else {
    const got = await runJS(program);
    assert(got.startsWith("OK\n") && got.trim().length > 2, n.id + " " + got);
  }
  if (n.part === "break") {
    assert.equal(
      challengeInput(n, {}),
      n.skill.bad + "\n\nsolve(" + literal(focalCase(n)[0]) + ")",
      n.id,
    );
  }
  if (n.part === "test") {
    const [x, y] = focalCase(n);
    const spec = testSpec(n.skill, [n.skill.wrong[0]], 1);
    const row =
      "def test(candidate):\n    assert candidate(" +
      literal(x) +
      ") == " +
      literal(y);
    gradeRuns.push([n.id, judge(row, spec), true]);
  }
}
execFileSync(
  "python",
  [
    "-c",
    String.raw`
import sys,tempfile,json,contextlib,io,pathlib
sys.path.insert(0,str(pathlib.Path("public/ontology.zip").resolve()))
demos, grades=json.load(sys.stdin)
def run(name,src):
 with tempfile.TemporaryDirectory() as folder,contextlib.chdir(folder),contextlib.redirect_stdout(io.StringIO()) as out:
  exec(compile(src,name,"exec"),{})
  return out.getvalue().strip()
for name,src in demos:assert run(name,src),name
for name,src,passes in grades:
 result=run(name,src)
 assert (result=="PASS")==passes,(name,result)
`,
  ],
  { input: JSON.stringify([demos, gradeRuns]) },
);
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
  if (n.skill || n.warm || n.native || n.practical) {
    assert(html.includes("Practice editor") && html.includes("Run code"), n.id);
    assert(
      !/Check prediction|Check case|Required display|Run tests/.test(html),
      n.id,
    );
  } else
    assert(
      html.includes(n.independent ? "Define test cases" : "Project file"),
      n.id,
    );
  assert(html.includes("Start challenge"));

  if (n.deployment || n.independent || n.build) {
    const { p, cases, goal, start } = practiceProject(n);
    assert(html.includes("Reset practice"), n.id);
    for (const lang of n.independent?.languages ?? [p.platform]) {
      const { p: baseline } = practiceProject(n, lang);
      if (lang === "Web") continue;
      const run = buildProgram(baseline, "run");
      const result =
        lang === "Python"
          ? execFileSync("python", ["-c", run], { encoding: "utf8" })
          : await runJS(run);
      assert.match(result, /^OK\r?\n/, n.id + " " + result.slice(-180));
      if (n.independent) {
        const test = buildProgram(baseline, "test");
        const checked =
          lang === "Python"
            ? execFileSync("python", ["-c", test], { encoding: "utf8" }).trim()
            : await runJS(test);
        assert.equal(checked, "PASS", n.id + " on " + lang);
      }
    }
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

// Confirm the editor is a sandbox. Reset a practice draft, remount it and
// verify acquired grades, old answers and challenge drafts remain untouched.
const dom = new JSDOM("<main></main>", { url: "https://stack.local/" });
Object.assign(globalThis, {
  window: dom.window,
  document: dom.window.document,
  IS_REACT_ACT_ENVIRONMENT: true,
});
const { createRoot } = await import("react-dom/client");
const root = createRoot(document.querySelector("main"));
const exampleNode = warm("lab10");
const passed = "pass." + exampleNode.id;
const log = { [passed]: { value: { code: "PRIVATE CODE" } } };
const draft = "draft.practice." + exampleNode.id;
log[draft] = { value: { sandbox: "print(123)", code: "my old practice code" } };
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
const area = () => document.querySelector("textarea");
assert.equal(area().value, "print(123)");
const reset = Array.from(document.querySelectorAll("button")).find(
  (b) => b.textContent === "Reset",
);
await act(() => reset.click());
assert.equal(area().value, sandboxExample(exampleNode).source);
assert.equal(log[draft].value.code, "my old practice code");
await act(() => root.render(null));
await render();
assert.equal(area().value, sandboxExample(exampleNode).source);
assert(!document.body.textContent.includes("PRIVATE CODE"));
assert.equal(log[passed].value.code, "PRIVATE CODE");
// A wrong interpretation must give coaching without starting the real
// runner. After a correct choice, changing tabs or refreshing keeps Part 2.
const node = warm("lab5"),
  state = { ["draft.guide." + node.id]: { value: 2 } };
const showFrame = () =>
  act(() =>
    root.render(
      createElement(
        LessonFrame,
        {
          n: node,
          log: state,
          exit: assert.fail,
          save(k, v) {
            assert(k.startsWith("draft."));
            state[k] = { value: v };
          },
        },
        createElement("main", null, "RUNNING"),
      ),
    ),
  );
const click = (label) =>
  act(() => {
    const button = Array.from(document.querySelectorAll("button")).find(
      (b) => b.textContent === label,
    );
    assert(button, label);
    button.click();
  });
await showFrame();
const ask = interpretation(node, state);
await click(ask.contrast);
assert(document.querySelector("dialog"));
assert(!document.body.textContent.includes("RUNNING"));
await click("Try again");
await click(ask.correct);
assert.equal(state["draft.interpret." + node.id].value, "ready");
assert(document.body.textContent.includes("RUNNING"));
await act(() => root.render(null));
await showFrame();
assert(document.body.textContent.includes("RUNNING"));
// Misses in the specialized project, ontology and assignment editors must
// surface progressive hints and leave the grade untouched.
const team = path.find((n) => n.work?.lane === 0 && n.work.i === 0);
const ticket = load("course/residency/tickets")[team.work.s - 1];
const wrong = {
  option: ticket.plan[1],
  note: "Compare the boundary case with both customer requests before deploying a revision.",
};
const buildNode = path.find((n) => n.build);
const web = path.find((n) => n.deployment?.key === "static");
const ontology = path.find((n) => n.ontology);
Object.assign(globalThis, { DOMParser: dom.window.DOMParser });
for (const [element, action] of [
  [
    createElement(Assignment, {
      ...context,
      node: team,
      path,
      preview: false,
      log: { ["draft.task." + team.id]: { value: wrong } },
    }),
    "Send to the simulated team",
  ],
  [
    createElement(OntologyLab, { ...context, node: ontology, framed: true }),
    "Run tests",
  ],
  ...[buildNode, web].map((n) => [
    createElement(Studio, {
      ...context,
      key: n.id,
      initial: n,
      current: n,
      builds: [buildNode],
      openChallenge: true,
    }),
    n === web ? "Check page" : "Run tests",
  ]),
]) {
  await act(() => root.render(element));
  assert(!document.body.textContent.includes("EXPECTED RESULT"), action);
  await click(action);
  const tip = () => document.querySelector("dialog")?.textContent;
  const first = tip();
  assert(first, action);
  await click("Try again");
  await click(action);
  assert(tip() && tip() !== first, action);
  await click("Try again");
}
await act(() => root.unmount());
dom.window.close();
console.log(
  "Validated alternate examples, behavior and Practice controls across " +
    total +
    " specialized lessons and the two-part flow on " +
    special.length +
    " entries.",
);
