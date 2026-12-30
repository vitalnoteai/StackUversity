import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { build } from "esbuild";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { path } from "../course/python/index.ts";
import { appRecordKey } from "../course/python/run-app.ts";
import { wheelKey } from "../course/python/wheel.ts";
import examples from "./python/graduation.json" with { type: "json" };

// Drive the actual project controls while a second device updates a record.
// The package and Python execution tests live in python-lessons.mjs.
const { outputFiles } = await build({
  entryPoints: ["app/python-app.tsx"],
  bundle: true,
  write: false,
  packages: "external",
  platform: "node",
  format: "cjs",
  jsx: "automatic",
  plugins: [
    {
      name: "controlled-run",
      setup(builder) {
        builder.onLoad({ filter: /[\\/]app[\\/]python\.ts$/ }, () => ({
          contents:
            "export function executePython(program,done){return globalThis.runApp(done)}",
        }));
      },
    },
  ],
});
const ui = new JSDOM("<main></main>", { url: "https://test.invalid" });
Object.assign(globalThis, {
  window: ui.window,
  document: ui.window.document,
  IS_REACT_ACT_ENVIRONMENT: true,
});
const mod = { exports: {} };
new Function("module", "exports", "require", outputFiles[0].text)(
  mod,
  mod.exports,
  createRequire(import.meta.url),
);
const { createRoot } = await import("react-dom/client");
const root = createRoot(document.querySelector("main"));
const node = path.at(-1),
  lesson = node.tests[0].python;
const plan = Object.keys(lesson.extras).indexOf("plan.json");
assert(plan >= 0);
const log = {
  ["pass." + node.id]: {
    at: 1,
    value: { code: examples["app-return"].source },
  },
  ["proof.files." + node.id + "-" + plan]: {
    at: 1,
    value: examples["app-idea"],
  },
  [wheelKey(lesson.wheel)]: { at: 1, value: { bytes: "UEsDmock" } },
};
let writes = 0,
  stops = 0,
  finish,
  tick = 1;
globalThis.runApp = (done) => {
  finish = done;
  return () => {
    stops++;
  };
};
const reply = (pages) => ({
  text: JSON.stringify({ pages }),
  reply: pages + " pages",
});
function change(data) {
  log[appRecordKey] = { at: ++tick, value: data };
  show();
}
function save(key, value) {
  assert.equal(key, appRecordKey);
  writes++;
  change(value);
}
function show() {
  root.render(createElement(mod.exports.MyApp, { log: { ...log }, save }));
}
const button = (name) =>
  [...document.querySelectorAll("button")].find(
    (b) => b.textContent.trim() === name,
  );
const click = async (name) => {
  const b = button(name);
  assert(b && !b.disabled, name);
  await act(() => b.click());
};
const status = () => document.querySelector("[role=status]").textContent;
await act(show);
await click("Submit");
await act(() => finish(JSON.stringify(reply(12))));
assert.equal(status(), "Saved · 12 pages");
assert.equal(writes, 1);
const input = document.querySelector("#app-entry");
await act(() => {
  Object.getOwnPropertyDescriptor(
    Object.getPrototypeOf(input),
    "value",
  ).set.call(input, "3");
  input.dispatchEvent(new window.Event("input", { bubbles: true }));
});
await click("Preview");
await act(() => finish(JSON.stringify({ reply: "15 pages" })));
assert.equal(status(), "Preview · 15 pages");
await click("Start a new record");
assert(button("Confirm new record"));
await act(() => change(reply(20)));
assert.equal(status(), "Last saved · 20 pages");
assert.equal(input.value, "3");
assert(!button("Confirm new record"));
await click("Submit");
const old = finish;
await act(() => change(reply(31)));
assert.equal(stops, 1);
assert.match(status(), /Another device/);
assert.equal(input.value, "3");
await act(() => old(JSON.stringify(reply(23))));
assert.equal(writes, 1);
assert.deepEqual(log[appRecordKey].value, reply(31));
await click("Submit");
await act(() => finish(JSON.stringify(reply(34))));
assert.equal(writes, 2);
assert.equal(status(), "Saved · 34 pages");
await click("Undo last change");
assert.equal(log[appRecordKey].value.text, reply(31).text);
await act(() => root.unmount());
ui.window.close();
console.log(
  "PASS cross-device app refresh, pending reset, unsent input, interrupted run, retry and undo",
);
