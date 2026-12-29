import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { executePython } from "../app/python.ts";
import { launcher } from "../app/python-frame.ts";
import metadata from "../app/python-integrity.json" with { type: "json" };

assert.equal(
  metadata.pin,
  "sha256-" + createHash("sha256").update(launcher).digest("base64"),
);
const frames = [],
  messages = [],
  results = [],
  errors = [],
  status = [],
  requests = [],
  timers = new Map();
const cache = new Map();
const wasm = "python/pyodide.asm.wasm";
const window = (globalThis.window = new EventTarget());
const document = (globalThis.document = new EventTarget());
document.createElement = () => ({
  style: {},
  sandbox: {
    add(scope) {
      assert.equal(scope, "allow-scripts");
    },
  },
  setAttribute() {},
  contentWindow: {
    postMessage(message) {
      messages.push(message);
    },
  },
  remove() {
    this.detached = true;
  },
});
document.body = {
  appendChild(frame) {
    assert.ok(frame.srcdoc.includes(metadata.pin));
    assert.ok(frame.srcdoc.includes("connect-src 'none'"));
    frames.push(frame);
  },
};
globalThis.setTimeout = (action, ms) => {
  const callback = () => action();
  timers.set(callback, ms);
  return callback;
};
globalThis.clearTimeout = (action) => timers.delete(action);
const expire = (ms) => {
  const action = [...timers].find(([, duration]) => duration === ms)?.[0];
  assert.ok(action, "missing timer " + ms);
  timers.delete(action);
  action();
};
globalThis.caches = {
  open: async (name) => {
    assert.equal(name, "stack-python-v1");
    return {
      match: async (key) => cache.get(key)?.clone(),
      put: async (key, response) => cache.set(key, response),
      delete: async (key) => cache.delete(key),
    };
  },
};
let mode = "stall";
globalThis.fetch = async (url, options) => {
  const path = url.split("?")[0].slice(1);
  assert.ok(metadata.files.some((f) => f.path === path));
  assert.equal(options.credentials, "omit");
  requests.push({ path, signal: options.signal });
  if (path === wasm && mode === "stall") return new Promise(() => {});
  if (path === wasm && mode === "corrupt") return new Response("bad bytes");
  return new Response(readFileSync("public/" + path));
};
async function until(check) {
  for (let i = 0; i < 400; i++) {
    if (check()) return;
    await delay(5);
  }
  assert.fail("Python startup stalled: " + status.at(-1));
}
const run = () =>
  executePython(
    "print(42)",
    (v) => results.push(v),
    (s) => status.push(s),
    (v) => errors.push(v),
  );
const send = (type, frame = frames.at(-1)) => {
  const e = Object.assign(new Event("message"), {
    source: frame.contentWindow,
    origin: "null",
    data: { type, text: "42" },
  });
  window.dispatchEvent(e);
};
const attempts = () => requests.filter((r) => r.path === wasm);
const dispatches = () => messages.filter((m) => m.type === "run").length;

const stop = run();
await until(() => cache.size === 5);
stop();
assert.ok(attempts()[0].signal.aborted);
mode = "corrupt";
run();
await until(() => errors.length === 1);
assert.match(errors[0], /pyodide.asm.wasm/);
assert.equal(cache.size, 5);
assert.equal(results.length, 0);
mode = "stall";
run();
await until(() => attempts().length === 4);
document.hidden = true;
document.dispatchEvent(new Event("visibilitychange"));
assert.ok(attempts().at(-1).signal.aborted);
document.hidden = false;
document.dispatchEvent(new Event("visibilitychange"));
await until(() => attempts().length === 5);
window.dispatchEvent(new Event("online"));
await until(() => attempts().length === 6);
mode = "normal";
expire(12000);
await until(() => frames.length === 1);
assert.equal(cache.size, 6);
assert.equal(requests.length, 12);
assert.ok(status.some((v) => v.includes("Retrying")));
send("boot");
assert.ok(!("program" in messages[0]));
expire(25000);
await until(() => frames.length === 2);
assert.ok(frames[0].detached);
send("ready", frames[0]);
assert.equal(dispatches(), 0);
send("boot");
send("ready");
send("ready");
window.dispatchEvent(new Event("pagehide"));
window.dispatchEvent(new Event("pageshow"));
window.dispatchEvent(new Event("online"));
assert.equal(dispatches(), 1);
send("result");
send("result");
assert.deepEqual(results, ["42"]);
assert.equal(timers.size, 0);

run();
await until(() => frames.length === 3);
expire(5000);
await until(() => frames.length === 4);
expire(5000);
assert.match(errors.at(-1), /two attempts/);
assert.equal(dispatches(), 1);
run();
await until(() => frames.length === 5);
send("boot");
send("ready");
expire(8000);
send("result");
assert.match(results.at(-1), /infinite loop/);
assert.equal(results.length, 2);
assert.ok(frames.every((f) => f.detached));
assert.equal(timers.size, 0);
assert.equal(requests.length, 12);
console.log(
  "PASS Python interruption, stop, file verification, reconnect, resume, fresh sandbox and single dispatch",
);
// A new module instance represents reopening the app without its memory cache.
async function reopen(label) {
  const { pythonAssets } = await import("../app/python-cache.ts?" + label);
  const bytes = await pythonAssets(
    false,
    new AbortController().signal,
    () => {},
  );
  assert.deepEqual(
    bytes.map((b) => b.byteLength),
    metadata.files.slice(0, 6).map((f) => f.size),
  );
}
await reopen("reload");
assert.equal(requests.length, 12);
const key = [...cache.keys()].find((k) => k.includes(wasm));
const wrong = new Uint8Array(await cache.get(key).arrayBuffer());
wrong[0] ^= 1;
cache.set(key, new Response(wrong));
await reopen("corrupt");
assert.equal(requests.length, 13);
assert.equal(requests.at(-1).path, wasm);
globalThis.caches.open = async () => {
  throw Error("Storage unavailable");
};
await reopen("denied");
assert.equal(requests.length, 19);
assert.equal(timers.size, 0);
console.log(
  "PASS Python reload without downloads, single-file cache repair and storage-denied fallback",
);
