// Run only the trusted policies below. Student programs stay in the browser.
import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { createRequire } from "node:module";
import { build } from "esbuild";
import { JSDOM } from "jsdom";
import {
  replayDecisions,
  rollout,
  rolloutProgram,
  rolloutStarter,
  scenarios,
} from "../course/rollout.ts";
import { runDrill } from "../scripts/rollout-drill.mjs";

function decide(s) {
  if (!s.live) return "rollback";
  if (!s.ready) return s.share || s.windows >= 4 ? "rollback" : "wait";
  if (s.errors / s.requests >= 0.05 || s.p95 > 250) return "rollback";
  return s.share && s.windows < 2 ? "wait" : "advance";
}

function trustedWorker(program) {
  let result;
  const self = {};
  runInNewContext(program, { self, postMessage: (value) => (result = value) });
  self.onmessage();
  assert(result && result.length < 4096);
  return result;
}
const source = decide.toString();
const raw = trustedWorker(rolloutProgram(source, scenarios));
const all = replayDecisions(raw, scenarios);
assert.equal(all.length, 9);
for (const { test, passed, trace } of all) {
  assert(passed, test.name);
  assert.deepEqual(trace, rollout(test, decide).trace);
}
assert.deepEqual(
  all[0].trace.map((s) => s.share),
  [0, 10, 10, 50, 50, 100, 100],
);
assert.deepEqual(
  all[1].trace.slice(0, 4).map((s) => s.action),
  ["wait", "wait", "wait", "advance"],
);
assert.equal(all[2].trace.length, 4);
assert.equal(all[3].trace.length, 1);
assert.equal(all[4].trace.at(-1).ready, false);
assert.equal(all[5].trace.at(-1).errors, 2);
assert.equal(all[6].trace.at(-1).p95, 251);
assert.equal(all[7].trace.at(-1).action, "advance");
assert.equal(all[8].trace.at(-1).share, 100);
assert.equal(all[8].trace.at(-1).errors, 20);
assert.equal(all[8].trace.at(-1).action, "rollback");
for (const [index, rule, replacement] of [
  [3, "!s.live", "false"],
  [4, "!s.ready", "!s.ready && !s.share"],
  [5, ">= 0.05", "> 0.05"],
  [6, "> 250", "> 251"],
  [7, "> 250", ">= 250"],
  [7, ">= 0.05", "> 0"],
  [8, "s.errors / s.requests", "s.share < 100 && s.errors / s.requests"],
]) {
  const tests = [scenarios[index]];
  const wrong = trustedWorker(
    rolloutProgram(source.replace(rule, replacement), tests),
  );
  assert(!replayDecisions(wrong, tests)[0].passed, rule);
}
assert.match(rollout(scenarios[0], () => "wait").hint, /Twelve/);
assert.match(rollout(scenarios[1], () => "advance").hint, /readiness/);
assert.throws(() => replayDecisions("PASS", scenarios), /PASS/);
assert.throws(() => replayDecisions("[]", scenarios), /sequence/);
assert.throws(() => replayDecisions('[["advance"]]', [scenarios[0]]), /Return/);
assert.throws(
  () => replayDecisions('[["rollback","wait"]]', [scenarios[0]]),
  /extra/,
);

// Exercise the minified component and worker transport with the real editor.
const { window } = new JSDOM('<div id="root"></div>', {
  pretendToBeVisual: true,
});
for (const name of [
  "window",
  "document",
  "navigator",
  "HTMLElement",
  "Node",
  "Element",
])
  Object.defineProperty(globalThis, name, {
    value: window[name],
    configurable: true,
  });
// JSDOM does not expose the sandbox DOMTokenList.
Object.defineProperty(window.HTMLIFrameElement.prototype, "sandbox", {
  get() {
    return { add: (token) => this.setAttribute("sandbox", token) };
  },
});
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const require = createRequire(import.meta.url);
const { act, createElement, useState } = require("react");
const { createRoot } = require("react-dom/client");
const bundle = await build({
  entryPoints: ["app/rollout-lab.tsx"],
  bundle: true,
  minify: true,
  write: false,
  packages: "external",
  jsx: "automatic",
  platform: "node",
  format: "cjs",
  target: "es2022",
});
const mod = { exports: {} };
new Function("module", "exports", "require", bundle.outputFiles[0].text)(
  mod,
  mod.exports,
  require,
);
const root = createRoot(document.querySelector("#root"));
const saved = {};
function Host() {
  const [log, update] = useState(saved);
  return createElement(mod.exports.RolloutLab, {
    log,
    save(k, value) {
      saved[k] = { value, at: 1000 };
      update({ ...saved });
    },
  });
}
act(() => root.render(createElement(Host)));
let box = document.querySelector("textarea");
assert.equal(box.value, rolloutStarter);
async function runAll() {
  const button = [...document.querySelectorAll("button")].find((b) =>
    b.textContent.includes("Test all"),
  );
  await act(async () => {
    button.click();
  });
  const frame = document.querySelector("iframe");
  assert.equal(frame.getAttribute("sandbox"), "allow-scripts");
  frame.contentWindow.postMessage = ({ engine, program }) => {
    assert.equal(engine, "JavaScript");
    window.dispatchEvent(
      new window.MessageEvent("message", {
        source: frame.contentWindow,
        data: trustedWorker(program),
      }),
    );
  };
  act(() => frame.onload());
  assert(!document.querySelector("iframe"));
}
function type(text) {
  act(() => {
    Object.getOwnPropertyDescriptor(
      window.HTMLTextAreaElement.prototype,
      "value",
    ).set.call(box, text);
    box.dispatchEvent(new window.Event("input", { bubbles: true }));
  });
}
await runAll();
assert.match(document.body.textContent, /Measure a second window/);
assert(!saved["proof.rollout.v1"]);
type(source);
assert.equal(saved["draft.rollout.policy"].value, source);
await runAll();
assert.match(document.body.textContent, /9 of 9 passed/);
assert.equal(saved["proof.rollout.v1"].value.code, source);
assert.deepEqual(saved["proof.rollout.v1"].value.decisions, JSON.parse(raw));
act(() => root.render(createElement(Host, { key: "reloaded" })));
box = document.querySelector("textarea");
assert.equal(box.value, source);
assert.equal(
  document.querySelectorAll(".rollout-run").length,
  scenarios.length,
);
assert(!document.querySelector("iframe"));
type(rolloutStarter);
assert.match(document.body.textContent, /Previous passing policy/);
assert.doesNotMatch(document.body.textContent, /9 of 9 passed/);
act(() => root.unmount());
window.close();

for (const mode of ["clean", "errors", "readiness"]) {
  const rows = await runDrill(mode);
  assert.equal(rows[0].v2, 0);
  const last = rows.at(-1);
  if (mode === "clean") {
    assert.equal(last.share, 100);
    assert(rows.every((row) => row.errors === 0));
  } else {
    assert.equal(last.share, 0);
    assert.equal(last.v1, 40);
    assert.equal(rows.at(-2).readiness, mode === "errors" ? 200 : 503);
    assert.equal(rows.at(-2).errors, mode === "errors" ? 4 : 20);
  }
}
console.log(
  "PASS rollout policy, fault handling, editor, saved evidence and local HTTP drill",
);
