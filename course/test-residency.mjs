// Only trusted, repository-owned teaching fixtures belong in this test process.
import fs from "node:fs";
import assert from "node:assert/strict";
import { gunzipSync } from "node:zlib";
import { loadPyodide } from "pyodide";
import { sequence, python } from "./stack.ts";
import { signed, metrics, tag } from "./residency/plan.ts";
import { traces } from "./residency/traces.ts";
import {
  diff,
  regression,
  patch,
  examProgram,
  ticketCase,
  followups,
} from "./residency/service.ts";
import {
  simulate,
  initial,
  stable,
  faults,
  origin,
  release,
  probe,
} from "./residency/operations.ts";
import {
  buffer,
  shardCode,
  trainProgram,
  weighted,
  matches,
  emulate,
  kernel,
  reference,
} from "./residency/parallel.ts";
import { experiment, interval, program } from "./residency/study.ts";
import { accepted, makeForm, makeCaseBank } from "../db/practicals.ts";
const read = (p) => JSON.parse(fs.readFileSync("course/" + p + ".json"));
const authored = [1, 2, 3].flatMap((n) =>
  read("residency/authors/resident" + n),
);
const tickets = read("residency/tickets");
const path = sequence(
  read("content"),
  read("studio"),
  read("warm"),
  read("practicals"),
  [...read("applied"), ...read("advanced")],
  tickets,
);
const residency = path.filter((n) => n.work);
assert.equal(residency.length, 153);
assert.deepEqual(
  [0, 1, 2, 3, 4, 5].map(
    (i) => residency.filter((n) => n.work.lane === i).length,
  ),
  [120, 10, 7, 4, 6, 6],
);
const log = Object.fromEntries(
  path.map((n) => ["pass." + n.id, { value: true, at: 100 }]),
);
for (const { area, total, paper } of metrics(path, log)) {
  assert.equal(total, 80, area);
  const record = {
    id: paper.id,
    revision: 100,
    decision: "pass",
    independent: true,
    who: "Fixture",
    role: "Independent reader",
    notes: [1, 2, 3].map(
      (n) =>
        "Measured this outcome from a fresh and independent test with enough detail for record " +
        n,
    ),
  };
  log["proof." + paper.id] = { at: 200, value: record };
  assert(signed(paper, log));
  log["pass." + paper.id].at = 101;
  assert(!signed(paper, log));
  log["pass." + paper.id].at = 100;
}
assert(metrics(path, log).every((a) => a.total === 100));
assert(metrics(path, {}).every((a) => a.total === 0));
const get = (k) =>
  JSON.parse(gunzipSync(fs.readFileSync("public/reading/" + k + ".pack")));
const manifest = get("manifest");
assert.equal(manifest.length, 11639);
assert.equal(
  manifest.reduce((s, a) => s + a[3], 0),
  2134526,
);
const expected = [
  "F.relu(",
  "torch.relu(",
  "module(input)",
  "forward_call(",
  "F.linear(",
  "linear::call(",
  "_dataset_fetcher.fetch(",
  "__getitems__(",
  "self.train(False)",
  "F.dropout(",
  "tensor.div_(",
  "delay_grad_buffer.div_(",
  "p.grad = None",
  "p.grad is not None",
  "F.batch_norm(",
  "torch.batch_norm(",
  "F.multi_head_attention_forward(",
  "dropout_p = 0.0",
  "torch.cuda.manual_seed_all",
  "default_generator.manual_seed",
];
traces
  .flatMap((t) => [t.a, t.b])
  .forEach(([file, n], j) => {
    const [, pack, index] = manifest.find(([p]) => p === file);
    assert(
      get("part-" + pack)
        [index].split("\n")
        [n - 1].includes(expected[j]),
    );
  });
for (let i = 0; i < 157; i++)
  assert(get("part-" + i).every((x) => typeof x === "string" && x.length > 0));
console.log(
  "PASS 153 ordered assignments, score boundaries and revision binding, 157 source packs, 20 exact cross-file citations",
);
for (let i = 0; i < 6; i++) {
  let a = simulate(i, initial),
    b = a;
  assert(!a.ok);
  for (let j = 1; j < 24; j++) {
    a = simulate(i, initial, a);
    assert(!stable(a));
    if (!stable(b))
      b = simulate(
        i,
        {
          pool: [3, 4, 5, 6, 8, 9][i],
          rollout: 0,
          backoff: true,
          west: i === 3,
          batch: i === 5 ? 8 : 1,
        },
        b,
      );
  }
  assert(stable(b), faults[i][0]);
}
let r = release(origin, "stage", 18);
assert.equal(probe(r).mismatches, 3);
assert.equal(release(r, "promote"), r);
r = release(r, "probe");
assert.equal(release(r, "promote"), r);
r = release(r, "rollback");
assert.equal(probe(r).mismatches, 0);
r = release(r, "stage", 15);
r = release(r, "probe");
r = release(r, "promote");
r = release(r, "probe");
assert.equal(r.phase, 2);
assert.equal(probe(r).routed, 100);
assert.equal(probe(r).mismatches, 0);
const trusted = (src) => {
  let result;
  const self = {};
  new Function("self", "postMessage", src)(self, (x) => {
    result = x;
  });
  self.onmessage();
  return result;
};
for (const reduce of [true, false])
  for (const size of [32, 64, 128]) {
    const a = reduce ? "+" : "2.0 * a[i] + 1.0",
      b = reduce ? "2" : "<";
    assert(kernel(reduce, size, a, b).includes("@compute"));
    assert.deepEqual(emulate(reduce, size, a, b), reference(reduce, size));
    assert.notDeepEqual(
      emulate(reduce, size, a, reduce ? "4" : "=="),
      reference(reduce, size),
    );
  }
const rows = [0, 1, 2, 3].map((n) => JSON.parse(trusted(shardCode(n))));
assert.equal(trusted(shardCode(2, true)), "worker lost");
const success = JSON.parse(
  trusted(trainProgram(rows, "const combine=" + weighted.toString())),
);
assert(matches(success, rows));
assert.equal(success.length, 24);
assert(!matches(success.slice(1), rows));
assert(!matches([success, success], rows));
// Both learner activities supply these four shards. Running any additional
// dataset here would reject this valid solution to the displayed case.
const oneRun = JSON.parse(
  trusted(
    trainProgram(
      rows,
      "function combine(r){if(r.length!==4)throw Error('extra case');return r.reduce((s,a)=>s+a.n*a.gradient,0)/29696}",
    ),
  ),
);
assert(matches(oneRun, rows));
const wrongUpdate = structuredClone(oneRun);
wrongUpdate[7][1] += 1;
assert(!matches(wrongUpdate, rows));
// Retain the three-shard variant as a separate curriculum diagnostic.
const reversed = rows.slice().reverse().slice(1);
const diagnostic = JSON.parse(
  trusted(trainProgram(reversed, "const combine=" + weighted.toString())),
);
assert(matches(diagnostic, reversed));
assert(!matches(oneRun, reversed));
assert(
  !matches(
    JSON.parse(
      trusted(
        trainProgram(
          rows,
          "function combine(r){return r.reduce((s,a)=>s+a.gradient,0)/r.length}",
        ),
      ),
    ),
    rows,
  ),
);
assert(buffer().length === 4099);
for (const n of [24, 48, 96])
  for (const baseline of ["FIFO", "EDD"]) {
    const plan = { seed: 317283, n, baseline, threshold: 12 },
      fn = (j) => -j.duration;
    const src = program(plan, "const priority=" + fn.toString(), false);
    const pairs = JSON.parse(trusted(src));
    const later = JSON.parse(
      trusted(program(plan, "const priority=" + fn.toString(), true)),
    );
    assert.deepEqual(pairs, experiment(plan.seed, n, baseline, false, fn));
    assert.equal(trusted(src), trusted(src));
    assert.notDeepEqual(pairs, later);
    assert.deepEqual(interval(later, plan), interval(later, plan));
    assert.equal(
      interval(Array(n).fill([30, 0]), plan).verdict,
      "Supports the target",
    );
    assert.equal(
      interval(Array(n).fill([0, 30]), plan).verdict,
      "Falls short of the target",
    );
    assert.equal(
      interval(
        Array.from({ length: n }, (_, j) => (j % 2 ? [0, 500] : [500, 0])),
        plan,
      ).verdict,
      "Inconclusive",
    );
  }
console.log(
  "PASS recovery and no-action controls for all incidents, staged rollout, failed promotion, rollback, local CPU reference, worker reducers and replay, paired experiments, shifted data and interval verdicts",
);
const py = await loadPyodide({ jsglobals: {} });
let calls = 0;
function grade(src) {
  calls++;
  py.globals.set("trusted_source", src);
  return py.runPython(
    "import contextlib,io\nwith contextlib.redirect_stdout(io.StringIO()) as result:\n    exec(trusted_source,{})\nresult.getvalue().strip()",
  );
}
for (const [j, t] of tickets.entries()) {
  const a = authored[j],
    fix = a.fixed.replaceAll("dockcache_policy", t.service + "_policy"),
    update = a.upgrade.replaceAll("dockcache_policy", t.service + "_policy");
  assert.equal(t.s, j + 1);
  assert(!t.fixed && !t.upgrade);
  const ids = [0, 1, 2, 3, 4].map((k) =>
    path.findIndex((n) => n.id === tag(0, t.s, k)),
  );
  assert(ids.every((v, k) => v >= 0 && (!k || v > ids[k - 1])));
  assert(ids[4] < path.findIndex((n) => n.si === j && n.kind === "exam"));
  const [x, y] = ticketCase(t);
  const check = "assert candidate(" + python(x) + ") == " + python(y);
  const suite = "def test(candidate):\n    " + check;
  assert.match(
    grade(regression(t, suite, true)),
    /rejected the supplied version/,
  );
  assert.equal(grade(patch(t, "print(53721)", false, true)), "53721");
  assert.equal(grade(regression(t, suite)), "PASS", t.service + " checks");
  assert.equal(grade(regression(t, check)), "PASS", t.service + " direct test");
  assert.notEqual(grade(regression(t, "assert True")), "PASS");
  assert.equal(grade(patch(t, fix, false)), "PASS", t.service + " fix");
  assert.notEqual(grade(patch(t, t.starter, false)), "PASS");
  assert.notEqual(grade(patch(t, fix, true)), "PASS");
  assert.equal(grade(patch(t, update, true)), "PASS", t.service + " migration");
  for (const upgrade of [true, false]) {
    const [given, expected] = ticketCase(t, upgrade);
    const script =
      "assert x==" + python(given) + "\nprint(" + python(expected) + ")";
    assert.equal(
      grade(patch(t, script, upgrade)),
      "PASS",
      t.service + " printed result",
    );
  }
  assert(diff(t.starter, fix).includes("+ "));
}
console.log(
  "PASS 24 service regressions and maintenance branches,",
  calls,
  "positive and negative Pyodide runs,",
  "one visible input per ticket step",
);
for (let i = 0; i < 6; i++)
  for (let seed = 0; seed < 100; seed++) {
    const { task, inputs, answers } = makeCaseBank(i, seed);
    const form = makeForm(i, seed);
    assert.deepEqual(form.inputs, inputs.slice(-1));
    assert.deepEqual(form.answers, answers.slice(-1));
    assert.equal(form.inputs.length, 1);
    assert(accepted(form.answers, form.answers));
    assert(!accepted(form.answers, answers));
    const k = Number(task.match(/\d+/)[0]);
    assert.equal(inputs.length, 18);
    assert.equal(answers[0], 0);
    assert(accepted(answers, answers));
    assert(
      !accepted(
        answers,
        answers.map((x) => x + 1),
      ),
    );
    assert(!accepted(answers, answers.slice(1)));
    const oracle = [
      "d=dict(x)\n    return sum(v>=k for v in d.values())",
      "d={}\n    for a,b,c in x:\n        if a not in d or b>d[a][0]:d[a]=(b,c)\n    return sum(c for b,c in d.values() if c>k)",
      "tp=sum(v>=k and y for v,y in x)\n    return 20000*tp//max(1,sum((v>=k)+y for v,y in x))",
      "run=best=0\n    for a,b in x:\n        run=run+1 if a and b*100>k*a else 0\n        best=max(best,run)\n    return best",
      "d={}\n    for a,b,c in x:\n        if b!=k:d.setdefault(a,{})[b]=c\n    return sum(list(m.values()).count(1)>=2 and -1 not in m.values() for m in d.values())",
      "d={}\n    for a,b,c in x:d[a]=d.get(a,0)+b-c-k\n    return sum(v>0 for v in d.values())",
    ][i];
    const out = JSON.parse(
      grade(
        examProgram("def solve(x):\n    k=" + k + "\n    " + oracle, inputs),
      ),
    );
    assert.deepEqual(out, answers);
  }
for (const src of [
  "print(len(x))",
  "def solve(x): print('  2.0 ')",
  "def solve(x): return 2.0",
]) {
  assert.deepEqual(JSON.parse(grade(examProgram(src, [[[1], [2]]]))), [2]);
}
for (const src of ["print(True)", "print(2.5)", "print('2 3')"])
  assert.throws(
    () => grade(examProgram(src, [[[1], [2]]])),
    /Expected one integer/,
  );
console.log(
  "PASS 600 single-case exam forms, 10,800 cases compared with independent Python solutions, partial and incorrect submission controls",
);

import {
  initialWeights,
  computePartition,
  partitionCode,
  pool,
} from "./residency/fleet.ts";
for (const width of [2, 4, 8]) {
  let w = initialWeights();
  const hold = (w) => computePartition(88, -1, w, width).loss / 8192;
  const start = hold(w);
  for (let epoch = 0; epoch < 4; epoch++) {
    const parts = Array.from({ length: width }, (_, id) =>
      JSON.parse(trusted(partitionCode(88, id, w, width))),
    );
    assert.throws(() => pool(parts.slice(1), w, width, 0.35));
    assert.throws(() => pool([...parts.slice(1), parts[1]], w, width, 0.35));
    const g = pool(parts, w, width, 0.35);
    const tiny = 1e-6;
    const changed = w.map((x, j) => (j === 7 ? x + tiny : x));
    const value = pool(
      parts.map((a) => computePartition(88, a.id, changed, width)),
      changed,
      width,
      0.35,
    );
    assert(
      Math.abs(
        (value.loss - g.loss) / (2 * tiny) - (w[7] - g.weights[7]) / 0.35,
      ) < 1e-4,
    );
    w = g.weights;
  }
  assert(hold(w) < start);
  console.log(
    "PASS",
    width,
    "partitions, gradient finite difference, duplicate rejection, held-out MSE",
    start.toFixed(5),
    "to",
    hold(w).toFixed(5),
  );
}
import { followupProgram } from "./residency/service.ts";
const adapters = [
  "def solve(x):\n    return [service(v) for v in x]",
  "def solve(x):\n    return [service(v) for _,v in sorted(x,key=lambda row:row[0])]",
  "def solve(x):\n    out={}\n    for key,rev,payload in x:\n        if key not in out or rev>out[key][0]:out[key]=(rev,payload)\n    return {k:service(p) for k,(_,p) in out.items()}",
];
for (const [i, t] of tickets.entries()) {
  for (const [r, src] of adapters.entries()) {
    assert.equal(followups(t, r).length, 1);
    const old = authored[i].upgrade.replaceAll(
      "dockcache_policy",
      t.service + "_policy",
    );
    assert.equal(
      grade(followupProgram(t, r, old, "print(53721)", old, true)),
      "53721",
    );
    assert.equal(
      grade(followupProgram(t, r, old, src)),
      "PASS",
      t.service + " follow-up " + r,
    );
    const printVersion = (upgrade) =>
      "print(" + python(ticketCase(t, upgrade)[1]) + ")";
    assert.equal(
      grade(
        followupProgram(t, r, printVersion(true), src, printVersion(false)),
      ),
      "PASS",
      t.service + " versions",
    );
    assert.notEqual(
      grade(followupProgram(t, r, old, "def solve(x):\n    return service(x)")),
      "PASS",
    );
  }
}
console.log(
  "PASS 72 delayed changes on top of accepted releases, single-case batches and printed-version replay",
);
