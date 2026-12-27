// Exercise the real controlled editor with and without hardware keydown events.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { build } from "esbuild";
import { JSDOM } from "jsdom";
import { shiftLines, languageFor, padding } from "../app/editing.ts";

const dom = new JSDOM('<form id="root"></form>', { pretendToBeVisual: true });
const { window } = dom;
for (const name of [
  "window",
  "document",
  "navigator",
  "Node",
  "Element",
  "HTMLElement",
  "HTMLTextAreaElement",
  "Event",
  "InputEvent",
  "KeyboardEvent",
  "MutationObserver",
]) {
  Object.defineProperty(globalThis, name, {
    value: window[name],
    configurable: true,
  });
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const require = createRequire(import.meta.url);
const { act, createElement, useState } = require("react");
const { createRoot } = require("react-dom/client");
const js = await build({
  entryPoints: ["app/editor.tsx"],
  write: false,
  packages: "external",
  bundle: true,
  jsx: "automatic",
  platform: "node",
  format: "cjs",
});
const mod = { exports: {} };
new Function("module", "exports", "require", js.outputFiles[0].text)(
  mod,
  mod.exports,
  require,
);
const { Editor } = mod.exports;
const form = document.querySelector("form");
let submits = 0,
  saved;
form.addEventListener("submit", (e) => {
  e.preventDefault();
  submits++;
});
const root = createRoot(form);
const setValue = Object.getOwnPropertyDescriptor(
  window.HTMLTextAreaElement.prototype,
  "value",
).set;
function Controlled({ initial, ...props }) {
  const [value, set] = useState(initial);
  return createElement(Editor, {
    label: "Exercise",
    value,
    write: (text) => {
      saved = text;
      set(text);
    },
    ...props,
  });
}
let n = 0;
function start(initial, props = {}) {
  saved = initial;
  act(() =>
    root.render(createElement(Controlled, { key: ++n, initial, ...props })),
  );
  const box = form.querySelector("textarea");
  assert.equal(box.getAttribute("enterkeyhint"), "enter");
  assert.equal(form.querySelector("label").control, box);
  box.focus();
  box.setSelectionRange(initial.length, initial.length);
  return box;
}
const button = (label) =>
  [...form.querySelectorAll("button")].find((b) => b.textContent === label);
function tap(label) {
  const el = button(label);
  assert.equal(el.type, "button");
  act(() => el.click());
}
function type(box, text, inputType = "insertText", isComposing = false) {
  act(() => {
    const pos = box.selectionStart;
    setValue.call(
      box,
      box.value.slice(0, pos) + text + box.value.slice(box.selectionEnd),
    );
    box.setSelectionRange(pos + text.length, pos + text.length);
    box.dispatchEvent(
      new InputEvent("input", {
        bubbles: true,
        inputType,
        isComposing,
        data: text,
      }),
    );
  });
}
function key(box, key, extra = {}) {
  const event = new KeyboardEvent("keydown", {
    bubbles: true,
    cancelable: true,
    key,
    ...extra,
  });
  act(() => {
    box.dispatchEvent(event);
  });
  return event.defaultPrevented;
}
function expect(box, text) {
  assert.equal(box.value, text);
  assert.equal(saved, text);
}
for (const language of [undefined, "python", "braces", "plain"]) {
  const b = start("alphaomega", { language, symbols: "compact" });
  b.setSelectionRange(5, 5);
  assert(!key(b, "Enter"));
  type(b, "\n", "insertLineBreak");
  type(b, "x");
  expect(b, "alpha\nxomega");
  assert.equal(b.selectionStart, 7);
  b.setSelectionRange(5, 7);
  tap("New line");
  expect(b, "alpha\nomega");
  assert.equal(b.selectionStart, 6);
  assert.equal(document.activeElement, b);
  tap("(");
  type(b, "y");
  tap(")");
  expect(b, "alpha\n(y)omega");
  b.select();
  type(b, "first\n  second\nthird", "insertFromPaste");
  expect(b, "first\n  second\nthird");
  assert(!key(b, "Enter", { isComposing: true }));
  assert(!key(b, "Tab", { isComposing: true }));
  assert(!key(b, "Tab", { ctrlKey: true }));
  key(b, "Escape");
  assert(!key(b, "Tab"));
}
for (const method of ["button", "insertLineBreak", "insertParagraph"]) {
  const b = start("if ready:pass", { language: "python" });
  b.setSelectionRange(9, 9);
  if (method === "button") tap("New line");
  else type(b, "\n", method);
  type(b, "x");
  expect(b, "if ready:\n    xpass");
  assert.equal(b.selectionStart, 15);
  tap("Outdent");
  expect(b, "if ready:\nxpass");
  assert.equal(b.selectionStart, 11);
}
let b = start("if x:", { language: "python" });
type(b, "\n", "insertLineBreak", true);
expect(b, "if x:\n");
b = start("a\nb\nc", { language: "python" });
b.setSelectionRange(0, 4);
assert(key(b, "Tab"));
expect(b, "    a\n    b\nc");
assert(key(b, "Tab", { shiftKey: true }));
expect(b, "a\nb\nc");
b = start("1234", { language: "python", maxLength: 4 });
tap("New line");
expect(b, "1234");
assert(form.querySelector('[role="status"]'));
b.setSelectionRange(1, 2);
tap("New line");
expect(b, "1\n34");
b = start("x", { disabled: true, language: "plain" });
assert(button("New line").disabled);
b = start("x", { readOnly: true, language: "python" });
assert(!button("New line"));
assert(!key(b, "Tab"));
assert.equal(submits, 0);
assert.equal(shiftLines("x\n\titem", 2, 7, true, "    ").text, "item");
assert.equal(padding("def call(x):  # header", "", "python"), "    ");
assert.equal(padding("if ready:", "    pass", "python"), "");
assert.equal(padding("note:", "", "python"), "");
assert.equal(padding("function call() {", "", "braces"), "  ");
assert.equal(padding("SELECT x:", "", "plain"), "");
assert.equal(languageFor("app.py"), "python");
assert.equal(languageFor("model.ttl"), "plain");
assert.equal(languageFor("find.rq"), "braces");
act(() => root.unmount());
dom.window.close();
console.log(
  "PASS native Return, touch New line, form safety, selection, IME, multiline paste, indentation, limits and keyboard navigation",
);
