// Only these repository-owned fixtures may run here. Never run learner code on the host.
import assert from "node:assert/strict";
import * as tf from "@tensorflow/tfjs";
import * as Y from "yjs";
import WabtModule from "wabt";
import { catalog } from "../course/catalog.ts";
import { loadPyodide } from "pyodide";
import { briefs, startOriginal } from "../course/independent.ts";
import {
  debrief,
  changeStudy,
  comparisonCases,
  contractProblem,
  finalCases,
  issues,
  outcomes,
  phases,
  propertyProblem,
  prototypeProgram,
  score,
  variants,
  workshopIssue,
  workshopProgram,
} from "../course/invention.ts";
import { originalKey, replayPlan } from "../course/journey/originals.ts";

const py = await loadPyodide({ jsglobals: {} });
async function execute(platform, program) {
  if (platform === "Python") {
    py.globals.set("fixture", program);
    return py.runPython(
      "import io, contextlib\nwith contextlib.redirect_stdout(io.StringIO()) as output:\n    exec(fixture, {})\noutput.getvalue().strip()",
    );
  }
  let result;
  const worker = { postMessage: (s) => (result = s) };
  new Function("self", "tf", "Y", "WabtModule", program)(
    worker,
    tf,
    Y,
    WabtModule,
  );
  await worker.onmessage();
  assert.equal(typeof result, "string");
  return result;
}

function project(platform) {
  const python = platform === "Python";
  const brief = briefs.find(
    (b) => b.id === (python ? "4-invention" : "11-invention"),
  );
  const p = startOriginal(brief, platform, "Unique labels");
  p.brief =
    "Help dispatchers count each unique label once even when a client repeats an item.";
  p.notes =
    "The set handles exact duplicates. Labels are case sensitive, so callers must agree on spelling.";
  for (const name of brief.files) p.files[name] = p.brief + " " + p.notes;
  p.specs = [
    ["red", "1"],
    ["red,red", "1"],
    ["blue,red", "2"],
  ];
  if (!python) p.specs.push(["a,b,c", "3"], ["a,b,c,c", "3"]);
  p.study = {
    observation:
      "A dispatcher counted a repeated label twice and ordered extra stock.",
    source: "The original script counts fields separated by commas.",
    gap: "Duplicate fields inflate the reported count.",
    ideas: [
      "Count all labels directly in one scan.",
      "Store unique labels in a set.",
      "Sort and compare adjacent labels at a higher time cost.",
    ],
    plan: "The set should improve accuracy at the cost of extra storage.",
    property: "duplicate",
    target: p.specs.length,
    baseline: p.specs.map(([x]) => String(x.split(",").length)),
    a: python
      ? 'def solve(line): return len(line.split(","))'
      : 'function solve(line) { return line.split(",").length }',
    b: python
      ? 'def solve(line): return len(set(line.split(",")))'
      : 'async function solve(line) { return new Set(line.split(",")).size }',
    choice: "B",
    evidence: "Only the second design preserves the count across retries.",
    fault: "red,,red",
    expected: "1",
    reason: "Empty fields may be counted as distinct labels.",
    revision: "Remove empty fields before collecting the distinct values.",
    caller:
      "The dispatch client sends a comma separated list and can retry safely.",
    defense: "A single set eliminates duplicate counts without sorting.",
    limits: "Unbounded input would require an external store.",
  };
  if (python) {
    p.files["main.py"] =
      'def solve(line): return len(set(filter(None, line.split(","))))';
    p.files["checks.py"] = 'assert solve("red,,red") == 1';
  } else {
    p.files["labels.js"] =
      'function labels(line) { return line.split(",").filter(Boolean) }';
    p.files["main.js"] =
      "async function solve(line) { return new Set(labels(line)).size }";
    p.files["checks.js"] =
      'if (await solve("red,,red") !== 1) throw Error("Count changed")';
  }
  return p;
}

const spec = (property, specs) => ({ study: { property }, specs });
const pair = [["red,blue", "2"]];
assert.deepEqual(variants(spec("spaces", pair)), [
  [" red,blue", "2"],
  ["red,blue  ", "2"],
  ["\tred,blue ", "2"],
]);
assert.deepEqual(variants(spec("case", pair)), [
  ["RED,BLUE", "2"],
  ["ReD,BlUe", "2"],
]);
assert.deepEqual(variants(spec("reverse", pair)), [["blue,red", "2"]]);
assert.deepEqual(variants(spec("duplicate", pair)), [
  ["red,blue,red,blue", "2"],
  ["red,blue,red", "2"],
]);
const rows = [
  ["one", "1"],
  ["two", "2"],
  ["three", "3"],
];
assert.deepEqual(variants(spec("repeat", rows)), [...rows].reverse());
assert.equal(rows[0][0], "one");
assert(propertyProblem(spec("reverse", rows))); // No input would change.
assert(
  propertyProblem(
    spec("case", [
      ["ABC", "1"],
      ["abc", "2"],
    ]),
  ),
);
assert(propertyProblem(spec("unknown", rows)));
assert(contractProblem({ specs: rows.slice(1) }));
assert(contractProblem({ specs: [...rows, ["one", "1"]] }));
assert(contractProblem({ specs: rows.map(([x]) => [x, "1"]) }));
assert(contractProblem({ specs: [...rows, ["four", " "]] }));
assert.equal(contractProblem({ specs: [...rows, ["", "0"]] }), "");
for (const raw of ["not json", "[]", "[[0,1,2]]", '[[true,"ok"]]'])
  assert.equal(outcomes(raw, 1), undefined);

for (const platform of ["Python", "JavaScript"]) {
  const p = project(platform);
  const python = platform === "Python";
  const run = (program) => execute(platform, program);
  const total = comparisonCases(p).length;
  assert(total > p.specs.length);
  assert.equal(finalCases(p).length, total + 1);
  assert.deepEqual(finalCases(p).at(-1), ["red,,red", "1"]);
  assert.match(workshopIssue(p), /Compare/);
  const compare = async (project, id) =>
    outcomes(await run(prototypeProgram(project, id)), total);
  const a = await compare(p, "a");
  const b = await compare(p, "b");
  assert.deepEqual(a[1], { ok: false, display: "2", error: false });
  assert(score(a) < score(b));
  assert.equal(score(b), total);
  const s = (p.study = changeStudy(p.study, { comparison: [a, b] }));
  assert.equal(workshopIssue(p), "");
  const invalid = (patch) => issues({ ...p, study: { ...s, ...patch } });
  const broken = await compare(
    {
      ...p,
      study: {
        ...s,
        a: python
          ? 'def solve(line): raise ValueError("Bad input")'
          : 'async function solve(line) { throw Error("Bad input") }',
      },
    },
    "a",
  );
  assert(
    broken.every((r) => !r.ok && r.error && r.display.includes("Bad input")),
  );
  assert(invalid({ comparison: [broken, b] })[5]);
  const omissions = [
    { observation: "" },
    { gap: s.source },
    { ideas: s.ideas.slice(0, 2) },
    { baseline: s.baseline.slice(1) },
    { b: s.a },
    { comparison: [a, b.slice(1)] },
    { fault: variants(p)[0][0] },
    { revision: s.plan },
    { caller: "" },
    { limits: s.defense.toUpperCase() },
  ];
  assert.equal(omissions.length, phases.length);
  omissions.forEach((patch, i) => assert(invalid(patch)[i], phases[i]));
  for (const target of [0, 1.5, p.specs.length + 1])
    assert(invalid({ target })[3]);
  assert(invalid({ choice: undefined })[5]);
  for (const patch of [
    { a: s.b },
    { b: s.a },
    { baseline: [] },
    { property: "repeat" },
    { target: 1 },
  ])
    assert.equal(changeStudy(s, patch).comparison, undefined);
  assert.deepEqual(changeStudy(s, { revision: "A new finding." }).comparison, [
    a,
    b,
  ]);

  const main = python ? "main.py" : "main.js";
  const checks = python ? "checks.py" : "checks.js";
  const withFile = (name, text) => ({
    ...p,
    files: { ...p.files, [name]: text },
  });
  const missed = withFile(
    checks,
    python
      ? 'assert solve("red") == 1'
      : 'if (await solve("red") !== 1) throw Error("Wrong result")',
  );
  const weak = withFile(
    checks,
    python
      ? 'assert solve("red,,red") is not None'
      : 'if (await solve("red,,red") == null) throw Error("Missing result")',
  );
  assert.match(debrief(p), /Smallest failing input/);
  const typeOnly = withFile(
    checks,
    python
      ? 'assert isinstance(solve("red,,red"), int)'
      : 'if (typeof await solve("red,,red") !== "number") throw Error("Type changed")',
  );
  const failsOriginal = withFile(main, s.b);
  const failsGenerated = withFile(
    main,
    python
      ? 'def solve(line): return 9 if line == "blue,red,blue" else len(set(filter(None, line.split(","))))'
      : 'async function solve(line) { return line === "blue,red,blue" ? 9 : new Set(labels(line)).size }',
  );
  const before = structuredClone(p);
  assert.equal(await run(workshopProgram(p)), "PASS");
  assert.deepEqual(p, before);
  for (const project of [missed, weak, typeOnly])
    assert.match(
      await run(workshopProgram(project)),
      /missed the injected fault/,
    );
  assert.notEqual(await run(workshopProgram(failsOriginal)), "PASS");
  assert.match(await run(workshopProgram(failsGenerated)), /blue,red,blue/);

  // The capstone must re-run the pinned workshop, even after a bad live edit.
  const id = p.id;
  const cap = id.replace("invention", "cap-0");
  const log = {
    ["pass." + id]: { value: { pinned: true, version: 2 } },
    [originalKey(id)]: { value: { ...p, revision: 2 } },
    ["proof.studio.live." + id]: { value: { ...missed, revision: 3 } },
  };
  const [plan] = replayPlan(cap, log);
  assert.equal(plan.error, "");
  assert.equal(plan.version, 2);
  assert.equal(plan.count, finalCases(p).length);
  assert.equal(await run(plan.program), "PASS");
  log[originalKey(id)].value = { ...missed, revision: 2 };
  assert.match(
    await run(replayPlan(cap, log)[0].program),
    /missed the injected fault/,
  );
  delete log[originalKey(id)];
  assert(replayPlan(cap, log)[0].error);
  console.log(
    "PASS",
    platform,
    "paired prototypes, study validation, generated cases, injected faults and pinned replay",
  );
}

// The final stage supports the same program contract across all JS engines.
// Check the actual runtime initialization and the capstone's new release runner.
for (const [engine, stage, src] of [
  [
    "TensorFlow.js",
    2,
    "function solve(line){return tf.tidy(()=>tf.scalar(new Set(line.split(',').filter(Boolean)).size).arraySync())}",
  ],
  [
    "Yjs",
    3,
    "function solve(line){const doc=new Y.Doc(),m=doc.getMap('ids');for(const item of line.split(',').filter(Boolean))m.set(item,1);return m.size}",
  ],
  [
    "WebAssembly",
    3,
    `async function solve(line) {
   const parsed=wabt.parseWat("test.wat",'(module (func (export "count") (param i32) (result i32) local.get 0))')
   const bytes=parsed.toBinary({}).buffer
   parsed.destroy()
   const {instance}=await WebAssembly.instantiate(bytes)
   return instance.exports.count(new Set(line.split(',').filter(Boolean)).size)
 }`,
  ],
]) {
  const p = project("JavaScript");
  const brief = briefs[stage];
  p.id = brief.id;
  p.platform = engine;
  p.files["main.js"] = p.study.b = src;
  for (const file of brief.files) p.files[file] = p.brief + " " + p.notes;
  const n = comparisonCases(p).length;
  p.study.comparison = await Promise.all(
    ["a", "b"].map(async (which) =>
      outcomes(await execute(engine, prototypeProgram(p, which)), n),
    ),
  );
  assert.equal(p.study.comparison[1].filter((r) => r.ok).length, n);
  assert.equal(workshopIssue(p), "");
  const item = replayPlan(catalog.finalCapstone, {
    ["pass." + p.id]: { value: { version: 3, pinned: true } },
    [originalKey(p.id)]: { value: { ...p, revision: 3 } },
  }).find((row) => row.platform === engine);
  assert.equal(item.error, "");
  assert.equal(await execute(engine, item.program), "PASS");
  console.log("PASS", engine, "prototype and final capstone replay");
}
