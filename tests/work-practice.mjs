import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { createRequire } from "node:module";
import { build } from "esbuild";
import { createElement as h, act } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { JSDOM } from "jsdom";
import { loadPyodide } from "pyodide";
import { schedule } from "../course/residency/plan.ts";
import { traces } from "../course/residency/traces.ts";
import { regression, patch } from "../course/residency/service.ts";
import { program } from "../course/residency/study.ts";
import { files, checkpoint } from "../course/ontology/exercise.ts";
import { judge } from "../course/grader.ts";
const output = await build({
  stdin: {
    contents:
      "export * from './app/ontology-practice'; export * from './app/residency/work-practice'; export {Assignment} from './app/residency/workplace'; export {default as tickets} from './course/residency/tickets.json';",
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  packages: "external",
  jsx: "automatic",
  platform: "node",
  format: "cjs",
  target: "es2022",
});
const mod = { exports: {} };
new Function("module", "exports", "require", output.outputFiles[0].text)(
  mod,
  mod.exports,
  createRequire(import.meta.url),
);
const {
  WorkPractice,
  Assignment,
  practiceTicket,
  practiceTrace,
  practiceStudy,
  practiceForm,
  tickets,
} = mod.exports;
const nodes = schedule(tickets);
assert.equal(nodes.length, 153);
const original = JSON.parse(readFileSync("course/residency/tickets.json"));
const log = {};
for (const n of nodes)
  for (const prefix of ["pass.", "draft.task.", "draft.sim.", "draft.try."])
    log[prefix + n.id] = {
      value: { code: "DO_NOT_EXPOSE", note: "DO_NOT_EXPOSE" },
    };
const saved = structuredClone(log);
const labels = [
  "Which plan",
  "Save regression",
  "Commit revision 1",
  "Record review",
  "Commit revision 2",
];
for (const n of nodes) {
  const { lane, i, s } = n.work;
  const page = renderToStaticMarkup(
    h(WorkPractice, { n, log, save: assert.fail }),
  );
  assert(page.includes("Practice only"), n.id);
  assert(
    !/DO_NOT_EXPOSE|This round uses your saved|This round builds on a saved/.test(
      page,
    ),
    n.id,
  );
  const control = [
    labels[i],
    "Search paths",
    i === 6 ? "Stage 10%" : "Advance 1 minute",
    i % 2 ? "Train &amp; compare" : "Run kernel",
    "print shop",
    "Draw practice form",
  ][lane];
  assert(page.includes(control), n.id + " " + control);
  const real = renderToStaticMarkup(
    h(Assignment, {
      node: n,
      log: {},
      path: nodes,
      preview: false,
      exit: assert.fail,
      launch: assert.fail,
      next: assert.fail,
      save: assert.fail,
    }),
  );
  assert(!real.includes("rehearsal_") && !real.includes("Practice only"), n.id);
  if (lane === 0) {
    const t = original[s - 1];
    assert(page.includes("rehearsal_" + s) && !page.includes(t.service), n.id);
    assert(real.includes(t.service), n.id);
    const test = practiceTicket(s).ticket;
    for (const key of [
      "title",
      "contract",
      "starter",
      "tests",
      "later",
      "change",
    ])
      assert.notDeepEqual(test[key], t[key], n.id + " " + key);
  }
  if (lane === 2 && i === 6) {
    assert(page.includes("slack ≤ 19 minutes"));
    assert(real.includes("slack ≤ 15 minutes"));
  }
}
assert.deepEqual(log, saved);
assert.deepEqual(tickets, original);
function packed(name) {
  const b = readFileSync("public/reading/" + name + ".pack");
  return JSON.parse(b[0] === 31 ? gunzipSync(b) : b);
}
const manifest = packed("manifest");
const pins = [
  "F.elu(",
  "_nn.elu(",
  "self.add_module(str(len",
  "self._modules[name]",
  "F.bilinear",
  "bilinear::call",
  "_next_index()",
  "return self.collate_fn",
  "self.training = mode",
  "F.dropout2d",
  "self.process_group = process_group",
  "div_(world_size)",
  "p.grad.zero_",
  "grads.append",
  "F.layer_norm",
  "torch.layer_norm",
  "self.dropout =",
  "dropout(attn_output_weights",
  "initial_seed()",
  "initial_seed()",
];
for (const [i, t] of traces.entries()) {
  const other = practiceTrace(i, t.s);
  assert.notEqual(other.claim, t.claim);
  for (const side of ["a", "b"]) {
    const [file, line] = other[side];
    assert.notDeepEqual([file, line], t[side].slice(0, 2));
    const [, k, j] = manifest.find(([p]) => p === file);
    const statement = packed("part-" + k)[j].split("\n")[line - 1];
    assert(
      statement.includes(pins.shift()),
      file + ":" + line + " " + statement,
    );
  }
}
const [plan, base, , shift] = practiceStudy();
for (const shifted of [false, true]) {
  let answer;
  const worker = {};
  new Function("self", "postMessage", program(plan, base.code, shifted))(
    worker,
    (x) => (answer = JSON.parse(x)),
  );
  worker.onmessage();
  assert.deepEqual(answer, shifted ? shift.data : base.data);
}
const py = await loadPyodide({ jsglobals: {} });
function run(src) {
  py.globals.set("src", src);
  return py.runPython(
    "import io,contextlib\nwith contextlib.redirect_stdout(io.StringIO()) as cap:\n    exec(src,{})\ncap.getvalue().strip()",
  );
}
for (const { s } of tickets) {
  const { ticket, suite, repair } = practiceTicket(s);
  assert.equal(run(regression(ticket, suite)), "PASS", ticket.title);
  assert.equal(run(patch(ticket, repair, suite, false)), "PASS", ticket.title);
  assert.notEqual(
    run(patch(ticket, ticket.starter, suite, false)),
    "PASS",
    ticket.title,
  );
  const upgraded = repair.replace(
    "def solve(x):",
    "def solve(x):\n    if isinstance(x, dict): return solve(x['samples']) + x['adjust']",
  );
  assert.equal(run(patch(ticket, upgraded, suite, true)), "PASS", ticket.title);
}
const answers = [
  "return sum(n<k for n in dict(x).values())",
  "jobs={}\n    for j,v,c in x:\n        if j not in jobs or v<jobs[j][0]: jobs[j]=v,c\n    return sum(c for v,c in jobs.values() if c>=k)",
  "a=[l for s,l in x if s>=k]\n    return 10000*sum(a)//max(len(a),1)",
  "run=best=0\n    for r,e in x:\n        run=run+1 if r and 100*e<=k*r else 0\n        best=max(best,run)\n    return best",
  "votes={(p,r):v for p,r,v in x if r!=k}\n    return len({p for (p,r),v in votes.items() if v<0})",
  "return sum(sum(b-a-k for i,a,b in x if i==s)>=0 for s in {i for i,a,b in x})",
];
for (const [i, answer] of answers.entries()) {
  for (const v of [1, 2]) {
    const { tests } = practiceForm(i, v);
    const code = "def solve(x):\n    k=" + (8 + v) + "\n    " + answer;
    assert.equal(
      run(judge(code, { mode: "code", tests, hint: "practice" })),
      "PASS",
      "form " + i,
    );
  }
}
// Complete a local rollout and both compute tasks with the actual controls.
// No hosted release or exam API should be needed for any of these drills.
const dom = new JSDOM("<main></main>", { url: "https://stack.local/" });
Object.assign(globalThis, {
  window: dom.window,
  document: dom.window.document,
  IS_REACT_ACT_ENVIRONMENT: true,
});
const { createRoot } = await import("react-dom/client");
const root = createRoot(document.querySelector("main"));
let requests = 0;
const oldFetch = globalThis.fetch;
globalThis.fetch = () => {
  requests++;
  throw Error("unexpected request");
};
const show = async (lane, i) => {
  const n = nodes.find((n) => n.work.lane === lane && n.work.i === i);
  await act(() =>
    root.render(
      h(WorkPractice, {
        n,
        log,
        save: (k, v) => {
          assert.equal(k, "draft.practice." + n.id);
          log[k] = { value: v };
        },
      }),
    ),
  );
};
const click = async (label) => {
  const b = [...document.querySelectorAll("button")].find(
    (b) => b.textContent.trim() === label,
  );
  assert(b && !b.disabled, label);
  await act(() => b.click());
};
await show(2, 6);
await click("Stage 10%");
await click("Run probe");
assert(document.body.textContent.includes("3 mismatches"));
await click("Roll back");
const slider = document.querySelector("input[type=range]");
await act(() => {
  Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype,
    "value",
  ).set.call(slider, "19");
  slider.dispatchEvent(new window.Event("input", { bubbles: true }));
});
await click("Stage 10%");
await click("Run probe");
await click("Promote");
await click("Run probe");
assert(
  document.body.textContent.includes("100 candidate orders · 0 mismatches"),
);
for (const i of [0, 2]) {
  await show(3, i);
  const choices = i ? ["+", "2"] : ["2.0 * (a[i] + 1.0)", "<"];
  for (const select of document.querySelectorAll("select")) {
    await act(() => {
      select.value = choices.shift();
      select.dispatchEvent(new window.Event("change", { bubbles: true }));
    });
  }
  await click("Run kernel");
  assert(
    document.body.textContent.includes(
      "outputs agree with the serial reference",
    ),
    "kernel " + i,
  );
}
await show(5, 0);
await click("Draw practice form");
assert(document.body.textContent.includes("Implement solve(x)"));
await act(() => root.unmount());
globalThis.fetch = oldFetch;
assert.equal(requests, 0);
for (const [k, v] of Object.entries(saved)) assert.deepEqual(log[k], v, k);
assert.deepEqual(tickets, original);
console.log(
  "153 isolated work rehearsals, 24 executable tickets, source pins, study, practicals, local release and kernels passed.",
);

// Independent RDF tasks use the same browser packages and local graph policy.
const { garden, gardenProgram, OntologyPractice } = mod.exports;
const good = {
  model:
    "g:Tree a owl:Class ; rdfs:subClassOf g:Plant . g:Plant owl:disjointWith g:Bed . g:rootedIn a owl:ObjectProperty ; rdfs:domain g:Plant ; rdfs:range g:Bed .",
  shapes:
    "g:PlantRule sh:property [ sh:path g:rootedIn ; sh:class g:Bed ; sh:minCount 1 ; sh:maxCount 1 ] .",
  devices: "?plant a g:Plant ; g:rootedIn ?bed .",
  chain:
    "g:caredForBy a owl:ObjectProperty ; owl:propertyChainAxiom (g:rootedIn g:tendedBy) .",
  teams: "?plant g:caredForBy ?crew .",
  guard: "FILTER NOT EXISTS { ?plant g:rootedIn/g:tendedBy ?crew }",
  lineage:
    "g:forecast prov:wasGeneratedBy g:analysis . g:analysis prov:used g:weather,g:calendar,g:survey .",
  audit: "?forecast prov:wasGeneratedBy/prov:used ?input .",
  release:
    "g:garden owl:versionIRI g:gardenV3 . g:plantedAt owl:deprecated true ; dct:isReplacedBy g:rootedIn .",
};
py.unpackArchive(new Uint8Array(readFileSync("public/ontology.zip")), "zip", {
  extractDir: "/semantic",
});
py.runPython("import sys\nsys.path.insert(0,'/semantic')");
assert.equal(files.length, Object.keys(garden).length);
for (const f of files) {
  const id = checkpoint(f);
  const records = {
    ["pass." + id]: { value: { code: "DO_NOT_EXPOSE" } },
    ["draft.pass." + id]: { value: { code: "DO_NOT_EXPOSE" } },
  };
  const page = renderToStaticMarkup(
    h(OntologyPractice, {
      n: { id, ontology: f },
      log: records,
      save: assert.fail,
    }),
  );
  assert(
    page.includes("Botanical garden") &&
      !/DO_NOT_EXPOSE|urn:harbor:/.test(page),
  );
  const { starter } = garden[f.key];
  assert.notEqual(starter, f.starter);
  const query = f.name.endsWith(".rq");
  const src = query
    ? starter.replace("}", good[f.key] + " }")
    : starter + good[f.key];
  const test = (code) => run(gardenProgram(f.key, code));
  assert.equal(test(src), "PASS", id);
  assert.notEqual(test(starter), "PASS", id);
  if (query)
    assert.notEqual(
      test(src.replace("{", "{ SERVICE <urn:remote> {}")),
      "PASS",
      id,
    );
}
console.log(
  "Nine independent ontology drills passed with local Turtle, OWL, SHACL and SPARQL checks.",
);
