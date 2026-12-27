// Build and differentially test trusted worked programs before shipping the new briefs.
import fs from "node:fs";
import assert from "node:assert/strict";
import * as tf from "@tensorflow/tfjs";
import * as Y from "yjs";
import WabtModule from "wabt";
await tf.setBackend("cpu");
await tf.ready();
const wabt = await WabtModule();
const tasks = [],
  answers = {};
const refs = {
  wat: "https://developer.mozilla.org/en-US/docs/WebAssembly/Guides/Understanding_the_text_format",
  wabt: "https://github.com/WebAssembly/wabt",
  simd: "https://developer.mozilla.org/en-US/docs/WebAssembly/Reference/SIMD",
  sync: "https://docs.yjs.dev/api/document-updates",
  undo: "https://docs.yjs.dev/api/undo-manager",
  map: "https://docs.yjs.dev/api/shared-types/y.map",
  tf: "https://js.tensorflow.org/api/latest/",
  train: "https://www.tensorflow.org/js/guide/train_models",
  beam: "https://beam.apache.org/documentation/programming-guide/",
  raft: "https://raft.github.io/raft.pdf",
  k8s: "https://kubernetes.io/docs/concepts/scheduling-eviction/topology-spread-constraints/",
  otel: "https://opentelemetry.io/docs/concepts/signals/traces/",
  mcp: "https://modelcontextprotocol.io/specification/latest/server/tools",
  meta: "https://www.statsmodels.org/dev/examples/notebooks/generated/metaanalysis1.html",
  canary: "https://sre.google/workbook/canarying-releases/",
  fed: "https://www.tensorflow.org/federated/tutorials/federated_learning_for_image_classification",
  attribution:
    "https://www.tensorflow.org/tutorials/interpretability/integrated_gradients",
  inference: "https://scikit-learn.org/stable/modules/cross_validation.html",
};
const run = async (src, arg) =>
  new Function("tf", "Y", "wabt", "x", src + "\nreturn solve(x)")(
    tf,
    Y,
    wabt,
    structuredClone(arg),
  );
const j = JSON.stringify;
const same = (a, b) => j(a) === j(b);
const source = (body, extra = "") =>
  (extra ? extra + "\n" : "") +
  "async function solve(x) {\n  " +
  body.replaceAll("\n", "\n  ") +
  "\n}";
const asCode = (a) => (typeof a === "string" ? source(a) : source(a[0], a[1]));
const eligible = process.argv.includes("--keys");
async function add(
  s,
  lang,
  key,
  title,
  tools,
  links,
  why,
  er,
  demo,
  sample,
  task,
  hint,
  vs,
  correct,
  faulty,
) {
  const good = asCode(correct),
    bad = asCode(faulty),
    worked = asCode(demo),
    out = j(await run(worked, sample));
  const tests = [],
    wrong = [];
  for (const [i, x] of vs.entries()) {
    const y = await run(good, x),
      z = await run(bad, x);
    assert(!/NaN|Infinity/.test(j(y)));
    if (!same(y, z)) wrong.push(i);
    tests.push([x, y]);
  }
  assert(new Set(vs.map((t) => j(t))).size === vs.length);
  assert(
    wrong.length >= 2 &&
      wrong.length <= vs.length - 2 &&
      wrong[0] < vs.length - 2,
    key + " " + j(wrong) + " " + j(tests),
  );
  assert(!answers[key] && new Set(tests.map((t) => j(t[1]))).size >= 2);
  answers[key] = good;
  const urls = links
    .split(" ")
    .map((t) => refs[t] || "https://arxiv.org/abs/" + t);
  tasks.push({
    s,
    lang,
    track: "systems",
    advanced: true,
    key,
    title,
    tools: tools.split("|"),
    refs: urls,
    why,
    er,
    demo: worked,
    sample,
    out,
    task,
    hint,
    starter: bad,
    bad,
    tests,
    wrong,
  });
  if (!eligible) console.log("PASS", s, key, vs.length);
}
const wasm = "WebAssembly",
  js = "JavaScript",
  yjs = "Yjs",
  tensor = "TensorFlow.js";
const compile = `async function compile(body) {
  const mod=wabt.parseWat("kernel.wat",body,{simd:true})
  mod.validate()
  const {buffer}=mod.toBinary({})
  mod.destroy()
  return (await WebAssembly.instantiate(buffer)).instance.exports
}`;
const arithmetic = (op) => [
  `const exports=await compile('(module (func (export "value") (param i32 i32) (result i32) local.get 0 local.get 1 ` +
    op +
    `))')
return exports.value(x[0],x[1])`,
  compile,
];
await add(
  5,
  wasm,
  "wasm-abi",
  "Compile a signed WebAssembly kernel",
  "WebAssembly|WABT|i32",
  "wat wabt",
  "WebAssembly is a typed virtual instruction set. JavaScript passes two 32-bit values through a function boundary. Inside the module, local.get pushes an operand on a stack and the next instruction consumes it. The suffix on a comparison decides how to interpret the high bit. This is a real compilation and instantiation on your device. The supplied compile helper validates the text and releases the compiler object.",
  "A signed fluid balance and an unsigned equipment count can share the same display width. Their interpretation changes which values are below zero.",
  arithmetic("i32.sub"),
  [4, 9],
  "The new kernel returns 1 when the first signed i32 is less than the second, otherwise 0. Fix the comparison inside the WebAssembly function. Keep the exported ABI and compile path.",
  "Inspect a negative value as a 32-bit bit pattern. Which comparison interprets that bit pattern as signed?",
  [
    [1, 2],
    [-1, 2],
    [0, 0],
    [3, -8],
    [-4, -5],
    [2147483647, -2147483648],
    [-2147483648, 0],
    [5, 6],
  ],
  arithmetic("i32.lt_s"),
  arithmetic("i32.lt_u"),
);
const lanes = (op) => [
  `const mod=await compile('(module (memory (export "mem") 1) (func (export "pair") i32.const 32 i32.const 0 v128.load i32.const 16 v128.load i32x4.` +
    op +
    ` v128.store))')
const buffer=new Int32Array(mod.mem.buffer)
buffer.set(x[0],0)
buffer.set(x[1],4)
mod.pair()
return [...buffer.slice(8,12)]`,
  compile,
];
const pairs = [
  [
    [1, 2, 3, 4],
    [2, 3, 4, 5],
  ],
  [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  [
    [1, 1, 1, 1],
    [1, 1, 1, 1],
  ],
  [
    [2, 2, 2, 2],
    [2, 2, 2, 2],
  ],
  [
    [4, 1, -3, 0],
    [0, 2, 2, 0],
  ],
  [
    [-3, -2, 0, 5],
    [1, -2, -4, 3],
  ],
  [
    [0, 0, 0, 0],
    [0, 0, 0, 1],
  ],
  [
    [0, 0, 0, 0],
    [4, 1, 3, 1],
  ],
];
await add(
  5,
  wasm,
  "wasm-vector",
  "Run a 128-bit SIMD memory kernel",
  "SIMD|Linear memory|WebAssembly",
  "simd wat wabt",
  "One 128-bit vector holds four 32-bit integer lanes. A typed array indexes integers, while a WebAssembly load takes a byte address. That's why the second vector begins at offset 16 in the kernel and index 4 in JavaScript. A store consumes the destination address and the computed vector. Your browser must support WebAssembly SIMD.",
  "A four-channel monitor processes four synchronized samples at one timestamp. Each output must still refer to the matching channel.",
  lanes("add"),
  pairs[0],
  "Implement signed lane-wise maximum across two four-element vectors. Keep the compiled load, compute and store path. Input contains two integer arrays. Return four maxima in the original lane order.",
  "What happens to negative lanes under unsigned comparison? Distinguish a vector instruction from a scalar one.",
  pairs,
  lanes("max_s"),
  lanes("max_u"),
);
const fold = (op) => [
  `const numbers=x.map(n=>"i32.const "+n)
const code=numbers.reduce((a,b)=>a+" "+b+" ` +
    op +
    `")
const program='(module (func (export "run") (result i32) '+code+'))'
const compiled=await compile(program)
return compiled.run()`,
  compile,
];
await add(
  11,
  wasm,
  "lower-ir",
  "Lower expression trees into stack instructions",
  "Compiler back ends|WebAssembly",
  "wat wabt",
  "A compiler back end must preserve the original expression’s meaning while changing representation. A left fold compiles the first constant, then emits each next constant and the operator. This is postorder traversal of a left-associated tree. Commutative operations can hide mistakes in operand order. Observe actual i32 wraparound when a result leaves the representable range.",
  "A running inventory changes each time a cart leaves the department. Reversing the order of the two sides of a subtraction changes the balance.",
  fold("i32.mul"),
  [2, 3, 4],
  "Generate and run a WebAssembly module for left-associative subtraction of a nonempty list of signed i32 constants. The result of [10,3,2] is (10−3)−2. Preserve 32-bit wraparound.",
  "Which operands are already on the stack when each instruction is emitted?",
  [
    [8],
    [3, 0],
    [5, 2],
    [9, 8, 1],
    [0, 0, 0],
    [4, -3],
    [-2147483648, 1],
    [7, 2, 0, -3],
  ],
  fold("i32.sub"),
  fold("i32.add"),
);
const spans = [
  [],
  [[0, 9]],
  [
    [0, 10],
    [2, 8],
  ],
  [
    [1, 8],
    [2, 10],
  ],
  [
    [2, 8],
    [8, 9],
  ],
  [
    [1, 4],
    [10, 14],
  ],
  [
    [7, 15],
    [3, 7],
  ],
  [
    [8, 9],
    [1, 8],
    [2, 7],
  ],
];
const busy = `let covered=0,end=0
for(const [a,b] of [...x].sort((u,v)=>u[0]-v[0])) {
  covered+=Math.max(0,b-Math.max(a,end))
  end=Math.max(end,b)
}
return covered`;
await add(
  9,
  js,
  "trace-self",
  "Attribute exclusive latency in a distributed trace",
  "OpenTelemetry|Span analysis",
  "otel",
  "A span captures a timed operation. Child spans can overlap during parallel fan-out, so subtracting their durations independently double counts shared time. First clip intervals to the parent span, then merge the union and subtract it once. Exclusive wall time still includes waiting. It cannot identify CPU usage without a separate measurement.",
  "Two parallel calls can occupy the same minute of a transfer timeline. Neither makes the minute twice as long.",
  busy,
  [
    [0, 5],
    [2, 6],
  ],
  "The parent spans [0,10). Each pair in x is a child [start,end). Return the parent time not covered by any child. Clip children at 10. A child may begin after the parent ends.",
  "Which endpoints should you clamp before measuring overlapping spans?",
  spans,
  busy
    .replace("of [...x]", "of x.map(([a,b])=>[a,Math.min(b,10)])")
    .replace("return covered", "return 10-covered"),
  busy.replace("return covered", "return 10-covered"),
);
const topology = [
  [2, 2],
  [3, 1],
  [0, 0, 0],
  [1, 2, 1],
  [1, 0, 1],
  [3, 3, 5],
  [3, 2, 2],
  [1, 1, 3],
  [0, 1, 0],
];
await add(
  13,
  js,
  "k8s-spread",
  "Evaluate a topology-aware scheduling decision",
  "Kubernetes|Placement policies",
  "k8s",
  "A topology domain represents a failure boundary such as a zone. Under a hard spread rule a scheduler compares a candidate domain’s new count to the global minimum before placement. Include eligible empty zones. This reduced scheduler assumes one constraint, all domains eligible, no resource pressure and a minimum-domain requirement already satisfied. It runs the decision rule without a cluster.",
  "A unit with an empty backup station may be a valid destination. Omitting it can make the rest of a staffing plan appear better balanced.",
  "return x.map(n=>n-Math.min(...x))",
  [3, 2, 2],
  "Every entry is an eligible zone's count of matching pods. Return all zero-based indices where adding one matching pod passes maxSkew=2. Compare with the pre-placement global minimum.",
  "Work out the prospective count rather than the current count. Which domains are still eligible at exactly two?",
  topology,
  "const min=Math.min(...x)\nreturn x.flatMap((n,i)=>n+1-min<=2?[i]:[])",
  "const min=Math.min(...x)\nreturn x.flatMap((n,i)=>n-min<=2?[i]:[])",
);
const sync = `const a=new Y.Doc(), b=new Y.Doc()
a.getMap("tasks").set("north",x[0])
b.getMap("tasks").set("south",x[1])
const u=Y.encodeStateAsUpdate(a)
const v=Y.encodeStateAsUpdate(b)
Y.applyUpdate(a,v)
Y.applyUpdate(b,u)
Y.applyUpdate(b,u)
return [a,b].map(doc=>doc.getMap("tasks").size)`;
const patch = `const first=new Y.Doc(),second=new Y.Doc()
const a=first.getArray("queue")
a.push(x[0])
Y.applyUpdate(second,Y.encodeStateAsUpdate(first))
const checkpoint=Y.encodeStateVector(second)
if(x[1].length) a.push(x[1])
const delta=Y.encodeStateAsUpdate(first,checkpoint)
Y.applyUpdate(second,delta)
Y.applyUpdate(second,delta)
return second.getArray("queue").toArray()`;
const streams = [
  [[1], [2]],
  [[], []],
  [[1, 2], []],
  [[], [5, 6]],
  [[0], [0, 1]],
  [[9, 4], []],
  [[2], [2, 2, 2]],
  [[3, 1], [6]],
];
await add(
  14,
  yjs,
  "crdt-delta",
  "Replicate a state-vector delta with Yjs",
  "Yjs|CRDTs|State vectors",
  "sync map",
  "A conflict-free replicated data type carries causal identity for updates. Yjs assigns logical clocks per client. A state vector describes the updates already integrated at a replica. Sending only missing changes saves bandwidth. Replaying the very same update is idempotent, whereas two intentional insertions of identical text create two distinct elements. These replicas exchange actual binary messages in memory.",
  "A duplicate transmission of a transport ticket should not create new work. Two separately ordered trips to the same destination still represent two trips.",
  sync,
  [3, 7],
  "In x, the first array was already synchronized and the second is a later append. Fix the checkpoint so applying the delta twice reproduces the concatenation, including intentional repeats. Use the receiver’s known state.",
  "If a receiver asks for the changes after the sender’s latest clock, which changes will be sent?",
  streams,
  patch,
  patch.replace("first,checkpoint", "first,Y.encodeStateVector(first)"),
);
const undo = `const a=new Y.Doc(), b=new Y.Doc()
const text=a.getText("shift")
const history=new Y.UndoManager(text,{trackedOrigins:new Set(["local"])})
if(x[0]) a.transact(()=>text.insert(0,x[0]),"local")
if(x[1]) b.getText("shift").insert(0,x[1])
Y.applyUpdate(a,Y.encodeStateAsUpdate(b),"peer")
history.undo()
return text.toString()`;
await add(
  14,
  yjs,
  "crdt-undo",
  "Undo only a local collaborator’s edit",
  "Yjs|Transactions|UndoManager",
  "undo sync",
  "An inverse operation on a shared document must preserve other people’s changes. An UndoManager records operations scoped to a shared type and selected transaction origins. Label the local transaction separately from the network delivery. A whole-document snapshot restore could erase the peer’s contribution.",
  "You can retract your own handoff note without erasing a colleague’s later addendum.",
  patch,
  [
    [1, 2],
    [3, 3],
  ],
  "Given [localText, peerText], exchange concurrent edits using real Yjs updates. Undo the local contribution only. Return the remaining text, including the case where one author typed nothing.",
  "Which origin is allowed into the undo stack? Does a remote delivery belong there?",
  [
    ["a", "b"],
    ["", "b"],
    ["a", ""],
    ["", ""],
    ["hello", "team"],
    ["x", "y"],
    ["", "z"],
    ["a", "a"],
  ],
  undo,
  undo.replace('new Set(["local"])', "new Set([])"),
);

const quorum = `const [oldSet,newSet,ack]=x
function majority(ids) {
  return ids.filter(id=>ack.includes(id)).length>ids.length/2
}
return majority(oldSet)&&majority(newSet)`;
const old = [1, 2, 3],
  later = [3, 4, 5];
await add(
  14,
  js,
  "joint-consensus",
  "Check a Raft membership transition",
  "Raft|Joint consensus",
  "raft",
  "During joint consensus an entry must be supported by majorities of both the old and the new configurations. One majority of their union can be concentrated in the departing configuration. Counting members rather than acknowledgments prevents duplicate replies from creating votes. This function checks the quorum condition, leaving log matching, current-term and leadership rules to a full implementation.",
  "When two teams overlap at shift change, each team must meet its own handoff requirement. Repeating an acknowledgment from one person cannot fill a second slot.",
  "return x[0].filter(id=>x[1].includes(id)).length > x[0].length/2",
  [
    [1, 2, 3],
    [1, 2, 2],
  ],
  "Input is [old voter IDs, new voter IDs, acknowledgments]. Assume a current-term entry with matching logs. Return true only if distinct voters form a strict majority in each configuration.",
  "Can three acknowledgments all come from the old group? How many count toward the incoming group?",
  [
    [1],
    [1, 2],
    [1, 2, 3],
    [3, 4, 5],
    [3, 4, 1],
    [2, 2, 2],
    [1, 2, 4, 5],
    [1, 2, 3, 4, 5],
  ].map((v) => [old, later, v]),
  quorum,
  quorum.replace(
    "majority(oldSet)&&majority(newSet)",
    "majority([...new Set([...oldSet,...newSet])])",
  ),
);
const late = `const pending=new Map()
let watermark=0
for(const [op,t] of x) {
  if(op==="wm"){watermark=Math.max(watermark,t);continue}
  const end=10*Math.floor(t/10)+10
  if(watermark>=end+3) continue
  pending.set(end,(pending.get(end)||0)+1)
}
return [...pending].sort((a,b)=>a[0]-b[0])`;
const flow = [
  [],
  [0],
  [0, "10", 4],
  [13, "12", 2],
  ["13", 2],
  [3, "13", 5, 11],
  ["21", 11, 3],
  ["24", 18, 20, 22],
].map((v) => v.map((t) => (typeof t === "number" ? ["event", t] : ["wm", +t])));
await add(
  15,
  js,
  "stream-corrections",
  "Apply a late-event correction policy",
  "Apache Beam semantics|Event time",
  "beam",
  "Event time describes when something happened. A watermark estimates how far the source has progressed. A window can emit a preliminary count and still accept corrections until its allowed lateness expires. Our deterministic model uses nondecreasing watermarks, fixed ten-unit windows and a precise cutoff. An external runner must additionally handle retries, checkpoints and discarded state.",
  "A transfer logged after the end of the shift can still belong to that shift. The reporting cutoff determines whether the published count can be corrected.",
  late.replace("end+3", "end"),
  flow[2],
  "Events arrive as [event,t] or [wm,t]. Return [windowEnd,count] pairs ordered by end, omitting windows with no accepted events. Use windows [0,10), [10,20) and so on. Accept an event only if the watermark is strictly below its window end plus 3. Start at watermark 0.",
  "Which window contains event time 10? At watermark 11, what can still be corrected?",
  flow,
  late,
  late.replace("end+3", "end"),
);
const tensorCode = (body) =>
  "return tf.tidy(()=>{\n  " + body.replaceAll("\n", "\n  ") + "\n})";
const scalars = [0, 1, -1, 2, -2, 3, 0.5, 4];
const grad = (expression) =>
  tensorCode(
    `const f=z=>` +
      expression +
      `
const g=tf.grad(f)
return g(tf.scalar(x)).arraySync()`,
  );
await add(
  16,
  tensor,
  "autodiff",
  "Differentiate a composed objective twice",
  "TensorFlow.js|Automatic differentiation",
  "tf train",
  "Automatic differentiation traces elementary tensor operations and applies their derivative rules in reverse. A gradient is itself a computation. Differentiating it yields curvature, which matters when the same step size behaves differently across a surface. tf.tidy releases intermediate tensors after a synchronous calculation. Here the input is a single scalar, so the Hessian has one entry.",
  "One rate describes a changing monitor value. A second rate describes how quickly the rate itself changes. A flat reading at one instant need not imply flat curvature.",
  grad("z.square().mul(z)"),
  2,
  "The objective is 0.25 times x to the fourth power. The supplied code returns its first derivative. Use nested tf.grad calls to return the second derivative as a number. Check behavior at negative inputs.",
  "Which function is already the first derivative? What can be passed as the argument to another gradient operator?",
  scalars,
  grad("z.square().square().mul(0.25)").replace(
    "g(tf.scalar",
    "tf.grad(g)(tf.scalar",
  ),
  grad("z.square().square().mul(0.25)"),
);
const sgd = (rate, loss) =>
  `const w=tf.variable(tf.scalar(0))
const features=tf.tensor1d([1,2])
const labels=features.mul(x[0])
const optimizer=tf.train.sgd(` +
  rate +
  `)
const objective=()=>features.mul(w).sub(labels).square().` +
  loss +
  `()
const before=objective().arraySync()
for(let step=0;step<x[1];step++)optimizer.minimize(objective,false,[w])
const after=objective().arraySync()
const result=[before,after,w.arraySync()].map(z=>Number(z.toFixed(4)))
optimizer.dispose()
w.dispose()
return result`;
const rounds = [
  [1, 0],
  [2, 1],
  [0, 5],
  [4, 2],
  [-2, 1],
  [1, 3],
  [8, 4],
  [0.5, 2],
];
await add(
  17,
  tensor,
  "optimize",
  "Train a model and audit the loss curve",
  "TensorFlow.js|Gradient descent",
  "train tf",
  "A trainable weight is stateful. Each optimizer step computes gradients of the current objective and updates the variable. A sum and a mean have the same minimum for a fixed batch, but their gradients have different scales. When batch size changes, the same learning rate can behave differently. This runs actual optimization on a synthetic two-point dataset.",
  "Total waiting minutes rise with census even when the average stays constant. Optimizing against totals can change a response purely because more observations arrived.",
  sgd("0.05", "mean"),
  [3, 5],
  "Given [target slope, steps], train y=w·x on features 1 and 2 using mean squared error, w initially zero and SGD rate 0.1. Return [initial MSE, final MSE, learned w] rounded to four decimals. Fix the objective used for all three measurements.",
  "Find the reduction at the end of the loss expression. What factor separates the two gradients?",
  rounds,
  sgd("0.1", "mean"),
  sgd("0.1", "sum")
    .replace(
      "const before=objective().arraySync()",
      "const before=objective().arraySync()/2",
    )
    .replace(
      "const after=objective().arraySync()",
      "const after=objective().arraySync()/2",
    ),
);
const fed = `const changes=tf.tensor1d(x.map(row=>row[0]))
const sizes=tf.tensor1d(x.map(row=>row[1]))
const average=changes.mul(sizes).sum().div(sizes.sum())
return Number(average.arraySync().toFixed(4))`;
await add(
  17,
  tensor,
  "federated",
  "Aggregate federated model updates",
  "Federated learning|Weighted mean",
  "fed tf",
  "Federated averaging combines locally computed parameter changes. A sample-weighted average gives each example equivalent influence in this simplified one-step setting. Equal client weights answer a different question. Real systems must address unreliable participants, confidentiality and distribution differences. This experiment runs the server reduction locally on synthetic updates.",
  "A pooled mean across departments should account for their observation counts. Averaging the department means directly gives a small unit the weight of a large one.",
  tensorCode("const deltas=tf.tensor1d(x)\nreturn deltas.mean().arraySync()"),
  [1, 3],
  "Each row is [one-dimensional update, positive sample count]. Use tensor operations to return the sample-weighted mean update rounded to four decimal places.",
  "What denominator preserves the weight of an individual sample when a client is split in two?",
  [
    [[3, 1]],
    [
      [0, 1],
      [2, 3],
    ],
    [
      [1, 2],
      [3, 2],
    ],
    [
      [1, 6],
      [-1, 2],
    ],
    [
      [2, 1],
      [2, 5],
    ],
    [
      [0, 4],
      [4, 2],
      [5, 1],
    ],
    [
      [0, 1],
      [3, 5],
    ],
    [
      [-2, 1],
      [2, 1],
    ],
  ],
  tensorCode(fed),
  tensorCode(
    fed.replace("changes.mul(sizes).sum().div(sizes.sum())", "changes.mean()"),
  ),
);
const ig = `const [baseline,end]=x
const slope=tf.grad(z=>z.square())
let sum=0
for(let k=0;k<8;k++){
  const z=baseline+(end-baseline)*(k+0.5)/8
  sum+=slope(tf.scalar(z)).arraySync()
}
return Number(((end-baseline)*sum/8).toFixed(5))`;
await add(
  17,
  tensor,
  "integrated-gradients",
  "Audit an attribution for completeness",
  "Integrated gradients|Model interpretation",
  "attribution tf",
  "A local derivative measures sensitivity at a point. Integrated gradients sample the derivatives along a path from a baseline and multiply their average by the total input change. For a scalar quadratic, midpoint quadrature is exact up to numerical error. The sum of contributions should equal the prediction difference, although this alone cannot establish a causal explanation.",
  "A rate at the end of transport does not establish the total change during transport. The whole interval matters.",
  grad("z.square()"),
  3,
  "For x=[baseline,end], estimate the attribution for f(z)=z² using eight equally spaced midpoints. Return the signed attribution rounded to five decimals. Check it against f(end)−f(baseline).",
  "If start and end are identical, can there be any change to attribute?",
  [
    [1, 2],
    [0, 4],
    [-1, 0],
    [3, 3],
    [2, 1],
    [-2, 2],
    [0, 0],
    [4, -1],
  ],
  tensorCode(ig),
  tensorCode(ig.replace("(end-baseline)*sum/8", "sum/8")),
);
const attn = (mask) =>
  tensorCode(
    `const values=tf.tensor2d(x)
const n=x.length
const scores=values.matMul(values.transpose()).div(Math.sqrt(x[0].length))
const mask=tf.tensor2d(x.map((_,i)=>x.map((_,j)=>` +
      mask +
      ` ? -1e9 : 0)))
const weights=tf.softmax(scores.add(mask),-1)
return weights.matMul(values).arraySync().map(row=>row.map(v=>Number(v.toFixed(4))))`,
  );
const tokens = [
  [[1, 0]],
  [
    [1, 0],
    [0, 1],
  ],
  [
    [0, 0],
    [0, 0],
  ],
  [
    [1, 2],
    [3, 1],
    [1, 1],
  ],
  [
    [1, 1],
    [1, 1],
  ],
  [
    [1, -1],
    [-1, 1],
  ],
  [
    [1, 0],
    [0, 1],
    [0, 2],
  ],
  [[0, 1]],
];
await add(
  18,
  tensor,
  "causal-attention",
  "Implement causal scaled dot-product attention",
  "Transformer|Q, K, V|TensorFlow.js",
  "1706.03762 tf",
  "Each token has a query, key and value. Here the same input supplies all three. Pairwise dot products measure compatibility and division by the square root of the key dimension controls scale. Softmax normalizes over keys. A causal decoder must hide future keys before normalization, because probabilities already influenced by future tokens leak information even if their values are removed later.",
  "To reconstruct a decision made at 09:00, hide every note entered after 09:00 before weighting the available information.",
  attn("false"),
  tokens[1],
  "The rows of x are two-dimensional token vectors. Keep each token and all its predecessors visible, mask later columns with −1e9 before softmax, and return all attended vectors rounded to four decimals.",
  "Which index represents the query time? Check the very first row of a two-token sequence.",
  tokens,
  attn("j>i"),
  attn("j<i"),
);
const cache = `let keys=[], values=[]
const output=[]
for(const token of x){
  keys.push(token)
  values.push(token)
  const query=tf.tensor2d([token])
  const score=query.matMul(tf.tensor2d(keys),false,true).div(Math.sqrt(token.length))
  const context=tf.softmax(score).matMul(tf.tensor2d(values))
  output.push(context.arraySync()[0].map(v=>Number(v.toFixed(4))))
}
return output`;
await add(
  18,
  tensor,
  "kv-cache",
  "Reconcile cached decoding with full attention",
  "Transformer|KV cache|Incremental inference",
  "1706.03762 2309.06180 tf",
  "Autoregressive decoding appends a key and value for each token. A new query can read those saved vectors without recomputing old projections. With identical parameters and no dropout, an unlimited cache should match ordinary causal attention. A sliding window changes the visible context. Here the cache holds the unprojected vectors and lives only for the current sequence.",
  "The latest handoff uses a growing timeline of prior notes. Keeping only the most recent entry can change what the next reviewer concludes.",
  attn("j>i"),
  tokens[3],
  "Repair the incremental decoder so it retains every prior key and value plus the current token. Return each attended vector rounded to four decimals. Match full causal attention using the same input for all three projections.",
  "Find the lines that silently convert the cache to a one-token window. Keep keys and values aligned.",
  tokens,
  tensorCode(cache),
  tensorCode(
    cache
      .replace("keys.push(token)", "keys=[token]")
      .replace("values.push(token)", "values=[token]"),
  ),
);
const rope = `const [a,b,t]=x
const c=tf.cos(tf.scalar(t)),s=tf.sin(tf.scalar(t))
const first=c.mul(a).sub(s.mul(b))
const second=s.mul(a).add(c.mul(b))
return [first,second].map(v=>Number(v.arraySync().toFixed(4)))`;
await add(
  18,
  tensor,
  "rotary",
  "Inject rotary position into a query pair",
  "RoPE|Positional encoding",
  "2104.09864 tf",
  "Rotary embeddings rotate pairs of channels by position-dependent angles. A two-dimensional rotation preserves vector length. Rotating both query and key makes their dot product depend on relative angle. Here one pair uses unit angular frequency. Longer vectors assign different frequencies to successive pairs.",
  "Changing the orientation of an observation axis changes its measured components while the underlying vector length stays fixed.",
  tensorCode("const [a,b]=x\nreturn tf.tensor1d([a,b]).norm().arraySync()"),
  [3, 4],
  "Input is [a,b,angle in radians]. Return the counterclockwise rotation [a cos(t)−b sin(t), a sin(t)+b cos(t)] rounded to four decimal places. Check the zero-angle case and length preservation.",
  "If the first axis rotates toward the second at positive angles, where must the old second component point?",
  [
    [1, 0, 0],
    [0, 1, 1],
    [3, 4, 0],
    [2, 3, 1],
    [1, 0, 2],
    [0, 2, -1],
    [-1, -2, 2],
    [0, 0, 1],
  ],
  tensorCode(rope),
  tensorCode(rope.replace(".sub(s.mul(b))", ".add(s.mul(b))")),
);

const adj = `const [edges,features]=x
const n=features.length
const A=tf.tensor2d(edges).add(tf.eye(n))
const d=A.sum(1).rsqrt()
const norm=A.mul(d.expandDims(1)).mul(d.expandDims(0))
return norm.matMul(tf.tensor2d(features,[n,1])).flatten().arraySync().map(t=>Number(t.toFixed(4)))`;
const line = [
    [0, 1, 0],
    [1, 0, 1],
    [0, 1, 0],
  ],
  link = [
    [0, 1],
    [1, 0],
  ],
  tri = [
    [0, 1, 1],
    [1, 0, 1],
    [1, 1, 0],
  ];
await add(
  18,
  tensor,
  "graph-convolution",
  "Normalize a graph convolution",
  "GNN|Graph convolution",
  "1609.02907 tf",
  "Graph convolutions move features along edges. Adding self-loops retains the receiving node's own information. Symmetric normalization multiplies an edge by the inverse square roots of both endpoint degrees, limiting the influence of high-degree hubs. Row averaging gives a different propagation rule when degrees differ. We isolate propagation with one feature and unit weight.",
  "A central desk sends information to several departments. Repeating its update down several paths does not create independent observations.",
  tensorCode(
    "const [edges,features]=x\nreturn tf.tensor2d(edges).matMul(tf.tensor2d(features,[features.length,1])).arraySync()",
  ),
  [link, [2, 6]],
  "Given [undirected adjacency matrix, scalar features], compute one layer D^(-1/2) (A+I) D^(-1/2) X, where D counts rows after self-loops. Return a flat vector rounded to four decimals.",
  "Does broadcasting your degree vector twice rescale one axis twice, or one factor on each axis?",
  [
    [link, [1, 2]],
    [line, [1, 2, 3]],
    [tri, [3, 2, 1]],
    [[[0]], [5]],
    [line, [1, 0, 0]],
    [line, [0, 1, 0]],
    [link, [3, 3]],
    [line, [9, -1, 2]],
  ],
  tensorCode(adj),
  tensorCode(adj.replace("d.expandDims(0)", "d.expandDims(1)")),
);
const lora = `const [target,steps]=x
const W=tf.eye(2)
const A=tf.variable(tf.tensor2d([[1],[0]]))
const B=tf.variable(tf.zeros([1,2]))
const step=tf.train.sgd(0.1)
const loss=()=>W.add(A.matMul(B)).sub(tf.tensor2d([[1,target],[0,1]])).square().sum()
for(let i=0;i<steps;i++) step.minimize(loss,false,[A,B])
const updated=W.add(A.matMul(B))
const y=[loss().arraySync(),updated.arraySync()[0][1],W.arraySync()[0][1]]
step.dispose()
A.dispose()
B.dispose()
return y.map(v=>Number(v.toFixed(4)))`;
const lowRank = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, 3],
  [-1, 4],
  [2, 2],
  [0.5, 3],
  [2, 0],
];
await add(
  19,
  tensor,
  "lora-train",
  "Train and merge a rank-one model adapter",
  "LoRA|Parameter-efficient fine-tuning",
  "2106.09685 tf train",
  "Freeze the original matrix W and learn a low-rank update A times B. Using a nonzero A and zero B starts from the unchanged model while letting a gradient reach B. If both factors start at zero, each factor blocks the other's gradient. This two-by-two model exposes the mechanism. Savings appear only at larger dimensions and small ranks.",
  "A temporary workflow change can leave the standing protocol intact. You can compare outcomes with the change enabled, then remove it without reconstructing the original.",
  lora.replace("0.1", "0.05"),
  [1, 6],
  "Fit an off-diagonal target with SGD rate 0.1 and squared-error sum. Keep W=I fixed. Initialize A to the column [1,0], B to the row [0,0]. Train both factors for the given steps. Return [final loss, adapted upper-right coefficient, base upper-right coefficient], rounded to four decimals.",
  "Inspect both gradients on the first step. Which factor must already carry a signal?",
  lowRank,
  lora,
  lora.replace("[[1],[0]]", "[[0],[0]]"),
);
const stream = `let m=-Infinity,total=0,numerator=0
for(const [s,v] of x) {
  const next=Math.max(m,s)
  const prior=Math.exp(m-next)
  const weight=Math.exp(s-next)
  numerator=numerator*prior+weight*v
  total=total*prior+weight
  m=next
}
return Number((numerator/total).toFixed(5))`;
const scaleds = [
  [[0, 1]],
  [
    [0, 2],
    [1, 8],
  ],
  [
    [5, 2],
    [3, 5],
  ],
  [
    [1, 9],
    [3, 2],
    [4, 7],
  ],
  [
    [900, 2],
    [901, 4],
  ],
  [
    [0, 1],
    [0, 2],
  ],
  [
    [-1000, 4],
    [-999, 1],
  ],
  [
    [4, 3],
    [3, 4],
    [2, 7],
  ],
];
await add(
  19,
  js,
  "online-softmax",
  "Stream exact attention without a score matrix",
  "FlashAttention|Online softmax",
  "2205.14135 1706.03762",
  "Softmax is unchanged by subtracting the largest logit. In a stream, a larger maximum may appear after earlier blocks have already contributed. Rescale the old denominator and weighted numerator into the new coordinate system before adding the next value. This constant-state scalar kernel demonstrates the numerical recurrence used in tiled attention. It does not benchmark GPU memory traffic.",
  "Two shift summaries use different reporting scales. Combining them requires converting both the weighted totals and their denominators to the same scale first.",
  "const m=Math.max(...x.map(a=>a[0]))\nconst w=x.map(a=>Math.exp(a[0]-m))\nreturn x.reduce((s,a,i)=>s+a[1]*w[i],0)/w.reduce((a,b)=>a+b,0)",
  scaleds[1],
  "Repair the one-pass recurrence for [logit,value] pairs. Do not materialize all weights. Return the softmax-weighted scalar rounded to five decimals, including scores around 1,000.",
  "Does each accumulated quantity refer to the old maximum or the new one?",
  scaleds,
  stream,
  stream.replace("numerator*prior", "numerator"),
);
const diffusion = `const [z,noise,alphaBar]=x
const a=tf.scalar(alphaBar)
const signal=tf.scalar(z).sub(tf.scalar(noise).mul(tf.scalar(1).sub(a).sqrt()))
return Number(signal.div(a.sqrt()).arraySync().toFixed(4))`;
await add(
  19,
  tensor,
  "diffusion-recovery",
  "Recover the clean sample in a diffusion step",
  "DDPM|Denoising",
  "2006.11239 tf",
  "At a chosen noise level the observation is a weighted sum of the clean sample and noise. The cumulative product ᾱ controls retained signal power. Recover the predicted clean sample by subtracting the predicted noise component and undoing the attenuation. Dividing by a small remaining signal amplifies prediction errors. This is one reconstruction, before any stochastic reverse step.",
  "Reconstructing a trace after attenuation requires undoing the gain as well as subtracting an estimate of the noise.",
  tensorCode(
    "const [clean,noise,a]=x\nreturn tf.scalar(clean).mul(Math.sqrt(a)).add(tf.scalar(noise).mul(Math.sqrt(1-a))).arraySync()",
  ),
  [2, 1, 0.25],
  "Input is [noisy sample, predicted noise, cumulative alpha] with 0<alpha≤1. Recover the predicted clean scalar using square-root weights. Round to four decimals.",
  "Alpha describes power rather than amplitude. Which coefficients turn power fractions into amplitudes?",
  [
    [2, 1, 1],
    [1, 2, 0.5],
    [2, 0, 0.25],
    [0, 0, 0.5],
    [3, -1, 0.75],
    [4, 0, 1],
    [-1, 1, 0.1],
    [0, 2, 0.125],
  ],
  tensorCode(diffusion),
  tensorCode(diffusion.replace("a.sqrt()", "a")),
);
const dpo = `const [preferred,rejected,refPreferred,refRejected]=x
const gap=tf.scalar(preferred-rejected)
const correction=tf.scalar(refPreferred-refRejected)
const logit=gap.sub(correction).mul(0.5)
return Number(tf.softplus(logit.neg()).arraySync().toFixed(5))`;
await add(
  19,
  tensor,
  "preference",
  "Evaluate a reference-relative preference loss",
  "Direct preference optimization|Alignment",
  "2305.18290 tf",
  "A preference pair supplies a chosen and a rejected completion. Direct preference optimization compares their log-probability gap under a policy to the same gap under a reference. The negative log-sigmoid becomes softplus of the negative scaled difference. This scalar loss is stable for very large gaps. Low loss on preferences does not establish factual correctness.",
  "A new ranking can look favorable simply because the baseline already preferred the same option. Measure what changed relative to that baseline.",
  tensorCode("const [a,b]=x\nreturn tf.softplus(tf.scalar(b-a)).arraySync()"),
  [-1, -3],
  "Given [policy chosen, policy rejected, reference chosen, reference rejected] as log probabilities, return softplus(−0.5 × (policy gap − reference gap)), rounded to five decimals.",
  "If policy and reference are identical, should a strong preference in both still change the loss?",
  [
    [-1, -2, -1, -1],
    [-1, -3, -1, -3],
    [-3, -1, -1, -2],
    [-2, -2, -2, -2],
    [-1, -5, -1, -2],
    [-1, -8, -3, -3],
    [-2, -1, -4, -1],
    [-3, -4, -3, -1],
  ],
  tensorCode(dpo),
  tensorCode(dpo.replace("gap.sub(correction)", "gap.add(correction)")),
);
const retrieval = `const [docs,q]=x
const unit=row=>row.div(row.norm("euclidean",1,true).maximum(1e-9))
const ranks=unit(tf.tensor2d(docs)).matMul(unit(tf.tensor2d([q])),false,true).flatten().arraySync()
return ranks.map((v,i)=>i).sort((a,b)=>ranks[b]-ranks[a]||a-b)`;
await add(
  19,
  tensor,
  "retrieval-rank",
  "Audit a dense retrieval index against exact search",
  "RAG|Embedding similarity|Evaluation",
  "2005.11401 1603.09320 tf",
  "Approximate nearest-neighbor search needs an exact baseline to measure recall. Cosine similarity is a dot product of normalized vectors. Without normalization a long vector can outrank a better direction. Compute a full matrix product for this small oracle, then compare the order to a proposed index. A correct nearest neighbor can still contain unrelated or outdated information.",
  "Two monitor patterns can have similar shapes at different amplitudes. Ranking by raw signal size can select the strongest trace rather than the closest shape.",
  tensorCode(
    "const [docs,q]=x\nreturn tf.tensor2d(docs).matMul(tf.tensor2d([q]),false,true).flatten().arraySync()",
  ),
  [
    [
      [1, 0],
      [4, 4],
    ],
    [1, 0],
  ],
  "Given [document vectors, query vector], rank every row by descending cosine similarity. Return zero-based indices, lower index first on exact ties. Use nonzero vectors. Keep the matrix calculation.",
  "Are you comparing direction or rewarding absolute magnitude? Check whether scaling one document changes the order.",
  [
    [
      [
        [1, 0],
        [0, 1],
      ],
      [1, 0],
    ],
    [
      [
        [1, 0],
        [4, 4],
      ],
      [1, 0],
    ],
    [
      [
        [1, 0],
        [1, 0],
      ],
      [1, 0],
    ],
    [
      [
        [2, 1],
        [0, 1],
        [1, 0],
      ],
      [0, 1],
    ],
    [
      [
        [5, 6],
        [0, 1],
        [3, 4],
      ],
      [0, 1],
    ],
    [[[1, 1]], [2, 2]],
    [
      [
        [1, 0],
        [2, 0],
      ],
      [2, 0],
    ],
    [
      [
        [0, 1],
        [3, 2],
      ],
      [0, 3],
    ],
  ],
  tensorCode(retrieval),
  tensorCode(retrieval.replace("unit(tf.tensor2d(docs))", "tf.tensor2d(docs)")),
);
const mcp = `const outstanding=new Set()
const seen=new Set()
for(const [op,id] of x){
  if(op==="call"){
    if(seen.has(id)) return "DUPLICATE"
    outstanding.add(id)
    seen.add(id)
  }
  if(op==="result"&&!outstanding.delete(id)) return "ORPHAN"
}
return outstanding.size?"INCOMPLETE":"OK"`;
const logs = [
  [],
  [["call", 1]],
  [
    ["call", 1],
    ["result", 1],
  ],
  [
    ["call", 1],
    ["call", 1],
  ],
  [["result", 1]],
  [
    ["call", 2],
    ["result", 2],
    ["call", 2],
  ],
  [
    ["call", 1],
    ["call", 2],
    ["result", 2],
    ["result", 1],
  ],
  [
    ["call", 1],
    ["result", 1],
    ["call", 1],
    ["result", 1],
  ],
];
await add(
  20,
  js,
  "agent-replay",
  "Verify a concurrent tool-call transcript",
  "MCP|JSON-RPC|Agent orchestration",
  "mcp",
  "A tool client can have several outstanding requests. Pair each result by ID rather than by arrival position. Maintain one set for pending operations and one for identifiers already consumed in this run. This lab imposes a strict run-wide uniqueness policy on a simplified transcript. It validates local traces without contacting real tools or authorizing actions.",
  "A result can come back before an earlier request. Reusing a closed ticket number can attach a late answer to the wrong job.",
  "const pending=new Set()\nfor(const [op,id] of x) { if(op==='call')pending.add(id);else pending.delete(id) }\nreturn [...pending]",
  logs[1],
  "Read ordered [operation,ID] pairs. A reused call ID returns DUPLICATE immediately, even after completion. A result without a matching pending call returns ORPHAN. Otherwise return INCOMPLETE for pending calls or OK. Preserve numeric and string identities.",
  "When the result arrives, which history can you discard and which must survive?",
  logs,
  mcp,
  mcp.replace("if(seen.has(id))", "if(outstanding.has(id))"),
);
const group = `const seen=new Map(),hits=new Set()
for(const [site,person,fold] of x) {
  const key=person
  if(seen.has(key)&&seen.get(key)!==fold)hits.add(person)
  seen.set(key,fold)
}
return [...hits].sort()`;
await add(
  21,
  js,
  "study-leakage",
  "Detect cross-site leakage before fitting a model",
  "Group validation|Study design",
  "inference",
  "A model can learn the identity of an observation source and appear to generalize when another record from the same source appears in evaluation. A group key must represent the independent unit in the claim. Here identities are synthetic global IDs. A site-plus-ID key accidentally splits the same individual across sites. Perform this check before any preprocessing is fitted.",
  "A transfer can generate two records at two units while still describing one visit. Splitting those records does not produce two independent cases.",
  "return new Set(x.map(row=>row[1])).size",
  [
    [1, "A", 0],
    [2, "A", 1],
  ],
  "Given rows [site,globalID,fold], return each global ID present in multiple folds exactly once, sorted lexicographically. Ignore a site change within a single fold.",
  "Which part of the proposed grouping key changes during a transfer?",
  [
    [],
    [[1, "A", 0]],
    [
      [1, "A", 0],
      [2, "A", 1],
    ],
    [
      [1, "A", 1],
      [1, "A", 1],
    ],
    [
      [1, "B", 1],
      [1, "B", 0],
    ],
    [
      [1, "Z", 0],
      [2, "Z", 1],
      [3, "Z", 0],
    ],
    [
      [1, "A", 0],
      [2, "B", 1],
    ],
    [
      [1, "X", 2],
      [2, "X", 1],
    ],
  ],
  group,
  group.replace("key=person", "key=site+'-'+person"),
);
const meta = `const weights=x.map(([effect,se])=>1/(se*se))
const sum=weights.reduce((a,b)=>a+b,0)
const beta=x.reduce((a,[b],i)=>a+b*weights[i],0)/sum
const Q=x.reduce((a,[b],i)=>a+weights[i]*(b-beta)**2,0)
return [beta,Q].map(v=>Number(v.toFixed(5)))`;
const studies = [
  [[2, 1]],
  [
    [2, 1],
    [4, 2],
  ],
  [
    [1, 1],
    [2, 1],
  ],
  [
    [0, 2],
    [1, 4],
  ],
  [
    [5, 1],
    [5, 1],
  ],
  [
    [1, 3],
    [3, 2],
    [-1, 1],
  ],
  [
    [4, 2],
    [2, 1],
  ],
  [
    [1, 1],
    [-2, 1],
  ],
];
await add(
  22,
  js,
  "replication-synthesis",
  "Synthesize independent replication estimates",
  "Fixed-effect meta-analysis|Cochran Q",
  "meta",
  "An estimate with a smaller standard error carries more precision. Inverse-variance weights produce a fixed-effect mean under a common-effect assumption and independent sampling. Cochran’s Q adds the weighted squared deviations from that mean. A large discrepancy should trigger an investigation of incompatible designs. Pooling does not erase it.",
  "Two departments may report the same operational metric with very different measurement precision. Equal weighting loses that information.",
  "return x.reduce((sum,row)=>sum+row[0],0)/x.length",
  studies[1],
  "Given [effect, positive standard error] rows, return the inverse-variance weighted effect and Cochran’s Q as a pair rounded to five decimals.",
  "Does the input supply a variance or its square root? Inspect the weight for a standard error of two.",
  studies,
  meta,
  meta.replace("1/(se*se)", "1/se"),
);
const causal = `const [base,a,b,both]=x
const effectA=a-base
const effectB=b-base
const expected=base+effectA+effectB
return both-expected`;
await add(
  23,
  js,
  "ablation-defense",
  "Defend a factorial ablation against a rival claim",
  "Ablation|Research defense",
  "1810.03993 inference",
  "A combined model may outperform its baseline without demonstrating synergy. For a two-by-two experiment on an additive measurement scale, compare the observed joint improvement with the sum of the individual improvements. An interaction can depend on the chosen scale. Use matched runs and report uncertainty before making a claim.",
  "A faster registration desk and a second discharge lane may relieve the same queue. Adding their separate effects can overstate the combined improvement.",
  "const [base,a,b,both]=x\nreturn [a-base,b-base,both-base]",
  [65, 70, 69, 77],
  "The four matched measurements are [baseline,A,B,both] with larger values better. Return the signed additive interaction. A negative value means less improvement than the separate gains predict.",
  "How many times does the baseline appear when you add the two individual improvements?",
  [
    [0, 2, 4, 7],
    [10, 12, 13, 15],
    [0, 1, 2, 3],
    [8, 9, 9, 9],
    [3, 3, 3, 3],
    [1, 0, 0, 1],
    [0, 1, 1, 1],
    [5, 4, 3, 2],
  ],
  causal,
  causal.replace("expected=base+", "expected="),
);
const rollout = `for(const [failed,n,oldFailed,oldN] of x){
  if(n<100||oldN<100)return "HOLD"
}
for(const [failed,n,oldFailed,oldN] of x){
  if(failed*oldN-oldFailed*n>0.02*n*oldN)return "ROLLBACK"
}
return "PROMOTE"`;
await add(
  24,
  js,
  "release-review",
  "Lead an evidence-based canary decision",
  "SRE|Release governance|Engineering leadership",
  "canary 1810.03993",
  "An aggregate error rate can conceal a regression in a small cohort. A release owner should set the comparison group, decision threshold and minimum evidence before viewing outcomes. Check whether the evidence is sufficient before declaring a pass. This synthetic gate implements a declared policy, without estimating confidence intervals or allocating real traffic.",
  "One high-volume unit can hide deterioration on a smaller unit. A missing shift report is an unresolved gap in the release decision.",
  "const [failures,n]=x\nreturn failures/n",
  [4, 200],
  "Rows contain [candidate failures, candidate requests, baseline failures, baseline requests]. First HOLD if any sample is below 100. Otherwise ROLLBACK if any candidate error rate is more than two percentage points above its baseline. PROMOTE otherwise.",
  "Is an increase from 1% to 3% above the limit or exactly at it? Check when the evidence requirement is evaluated.",
  [
    [[0, 100, 0, 100]],
    [[2, 100, 0, 100]],
    [[1, 30, 0, 100]],
    [[4, 100, 1, 100]],
    [[4, 200, 0, 100]],
    [
      [8, 100, 1, 100],
      [0, 99, 0, 100],
    ],
    [[10, 1000, 1, 500]],
    [
      [4, 100, 2, 100],
      [1, 100, 1, 200],
    ],
  ],
  rollout,
  rollout.replace(">0.02", ">=0.02"),
);
tasks.sort((a, b) => a.s - b.s);
if (eligible) console.log(JSON.stringify(answers));
else {
  fs.writeFileSync("course/advanced.json", JSON.stringify(tasks) + "\n");
  console.log(
    tasks.length,
    "advanced programs",
    tasks.reduce((n, x) => n + x.tests.length, 0),
    "cases",
  );
}
