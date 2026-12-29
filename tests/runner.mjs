import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

// Drive the actual frame script with a simulated clock. Only trusted project
// assets run here. The fake worker never evaluates any course submission.
const run = readFileSync("public/runner.html", "utf8")
  .split("<script>")[1]
  .split("</script>")[0];
function frame(engine, count) {
  let receive,
    worker,
    stopped = 0,
    sent;
  const messages = [],
    timers = new Map();
  const parent = { postMessage: (t) => messages.push(t) };
  const context = {
    Blob,
    URL,
    parent,
    window: { parent },
    self: { origin: "null" },
    addEventListener: (type, callback) => {
      if (type === "message") receive = callback;
    },
    Worker: class {
      constructor() {
        worker = this;
      }
      postMessage(data) {
        sent = data;
      }
      terminate() {
        stopped++;
      }
    },
    clearTimeout: (id) => timers.delete(id),
    setTimeout: (action, ms) => {
      timers.set(action, ms);
      return action;
    },
  };
  runInNewContext(run, context);
  receive({
    source: parent,
    data: { engine, assets: new Array(count).fill(""), program: "" },
  });
  assert.equal(sent.notifyReady, engine === "Python");
  return {
    reply: (data) => worker.onmessage({ data }),
    clock: () => [...timers.values()],
    expire: () => [...timers.keys()][0](),
    result: (pattern) => {
      assert.equal(messages.length, 1);
      assert.match(messages[0], pattern);
      assert.equal(stopped, 1);
      assert.equal(timers.size, 0);
    },
  };
}
for (const [engine, count, ms] of [
  ["Python", 6, 8000],
  ["Python", 7, 28000],
  ["JavaScript", 0, 8000],
  ["SQL", 2, 8000],
]) {
  for (const success of [true, false]) {
    const f = frame(engine, count);
    if (engine === "Python") {
      assert.deepEqual(f.clock(), [35000]);
      f.reply({ pythonReady: true });
    }
    assert.deepEqual(f.clock(), [ms]);
    if (success) f.reply("PASS");
    else f.expire();
    f.reply("late message");
    f.result(success ? /^PASS$/ : /Run stopped/);
  }
}
const slow = frame("Python", 6);
slow.expire();
slow.result(/too long to start/);
const error = frame("Python", 6);
error.reply("Load failed");
error.result(/Load failed/);
const loader = readFileSync("public/python-lab.js", "utf8");
const order = [];
const self = {
  postMessage: (msg) => order.push(msg.pythonReady ? "ready" : msg),
};
runInNewContext(loader, {
  self,
  TextDecoder,
  loadPyodide: async (options) => ({
    runPython: () => {
      order.push("run");
      options.stdout("printed");
    },
  }),
});
await self.onmessage({
  data: { bytes: [null, null, new Uint8Array()], notifyReady: true },
});
assert.deepEqual(order, ["ready", "run", "printed"]);
console.log(
  "PASS separate Python startup and execution clocks, runtime limits, single completion and loader errors",
);
order.length = 0;
const waiting = self.onmessage({
  data: { bytes: [null, null, new Uint8Array()], waitForProgram: true },
});
await new Promise((resolve) => setImmediate(resolve));
assert.deepEqual(order, ["ready"]);
self.onmessage({ data: { program: "print(42)" } });
await waiting;
assert.deepEqual(order, ["ready", "run", "printed"]);
await import("./python-recovery.mjs");
