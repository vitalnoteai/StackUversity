// Regression for lessons where Practice used the Learn demo instead of
// exercising the operation and answer format in the two challenge checks.
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import { build } from "esbuild";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { check, problem } from "../course/engine.ts";
import { sequence } from "../course/stack.ts";
import { practicePair } from "../course/practice.ts";

const read = (file) => JSON.parse(fs.readFileSync("course/" + file + ".json"));
const path = sequence(
  read("content"),
  read("studio"),
  read("warm"),
  read("practicals"),
  [...read("applied"), ...read("advanced")],
  read("residency/tickets"),
);
const bundle = await build({
  stdin: {
    contents:
      'export {examExample} from "./app/exam-practice"; export {LessonPractice} from "./app/practice-questions";',
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  platform: "node",
  jsx: "automatic",
  packages: "external",
  format: "cjs",
});
const mod = { exports: {} };
new Function("module", "exports", "require", bundle.outputFiles[0].text)(
  mod,
  mod.exports,
  createRequire(import.meta.url),
);
const { examExample } = mod.exports;
const normalise = (s) => s.trim().replace(/\s+/g, " ");
function verify(l, variant, item) {
  const graded = problem(l, variant);
  const why = l.title + " · " + variant;
  assert.equal(
    item.mode,
    l.application?.type === "review"
      ? "review"
      : graded.prediction
        ? "prediction"
        : "gap",
    why,
  );
  assert(item.task && item.code && item.answer, why);
  assert(!/undefined|«|»|⇒|~/.test(item.code + item.answer), why);
  assert.equal(
    item.code.split("____").length - 1,
    item.mode === "gap" ? 1 : 0,
    why,
  );
  assert.notEqual(normalise(item.code), normalise(l.demo), why);
  for (let v = 0; v <= 6; v++)
    assert.notEqual(normalise(item.code), normalise(problem(l, v).code), why);
  assert(check(item.answer.split("¬")[0], item.answer), why);
  assert(!check("", item.answer), why);
}
let total = 0,
  exams = 0;
for (const n of path) {
  if (n.kind === "exam" || n.kind === "final") {
    for (const l of n.tests) {
      const q = examExample(l, {});
      verify(l, n.kind === "exam" ? 2 : 6, q);
      if (l.application?.type === "trace") {
        assert(q.source && q.answer !== l.application.answer);
        const wired = examExample(l, {
          ["proof.studio.submitted.mission-" + l.application.origin]: {
            value: {
              files: {
                "connect.py": "# custom connection",
                "main.py": "# submitted module",
              },
            },
          },
        });
        assert(wired.source.includes("# custom connection"));
        assert(wired.source.includes("# submitted module"));
        assert.notEqual(wired.code, l.code);
        assert.equal(wired.answer, q.answer);
      }
      if (l.application?.type === "review") {
        assert.match(
          q.code,
          /# A\. solve\([\s\S]*# B\. solve\([\s\S]*# C\. solve\(/,
        );
        assert.match(q.answer, /^[ABC]¬[abc]$/);
      }
      exams++;
    }
  } else if (!n.part && !n.build && !n.tests[0].primer) {
    const l = n.tests[0],
      pair = practicePair(l);
    assert.equal(pair?.length, 2, n.id);
    assert.notEqual(pair[0].code, pair[1].code, n.id);
    pair.forEach((q, i) => verify(l, i, q));
    if (n.id === "1-start-2") {
      assert(
        pair.every(
          (q) =>
            q.mode === "gap" &&
            q.code.includes("PowerShell") &&
            !q.code.includes("print("),
        ),
      );
      assert(!pair.some((q) => q.code.includes("--version")));
    }
    total += pair.length;
  }
}
assert.equal(total, 438);
assert.equal(exams, 511);
console.log(
  "PASS",
  total,
  "distinct short practice exercises and",
  exams,
  "exam items aligned with challenge formats",
);

// Exercise the actual Practice editor in both directions with existing graded work.
const { window } = new JSDOM("<main></main>", {
  url: "https://example.test",
  pretendToBeVisual: true,
});
for (const name of [
  "document",
  "window",
  "HTMLElement",
  "navigator",
  "requestAnimationFrame",
  "cancelAnimationFrame",
])
  Object.defineProperty(globalThis, name, {
    value: window[name],
    configurable: true,
  });
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
window.HTMLElement.prototype.scrollIntoView = () => {};
const { createRoot } = await import("react-dom/client");
const root = createRoot(document.querySelector("main"));
const id = "1-start-2",
  l = path.find((n) => n.id === id).tests[0];
const log = {
  ["draft.pass." + id]: {
    at: 1,
    value: { position: 1, typed: "previous answer" },
  },
};
const save = (key, value) => {
  assert(key.startsWith("draft.drill." + id));
  log[key] = { at: 2, value };
};
const show = (key) =>
  act(() =>
    root.render(
      createElement(mod.exports.LessonPractice, { key, id, l, log, save }),
    ),
  );
const field = () => document.getElementById("practice-answer");
function enter(value) {
  act(() => {
    Object.getOwnPropertyDescriptor(
      window.HTMLTextAreaElement.prototype,
      "value",
    ).set.call(field(), value);
    field().dispatchEvent(new window.Event("input", { bubbles: true }));
  });
  act(() => document.querySelector('button[type="submit"]').click());
}
show(0);
assert.equal(field().value, "");
enter("nope");
assert(document.querySelector('[role="alert"]'));
assert(!document.body.textContent.includes("quit()"));
enter("quit");
assert.match(document.querySelector('[role="status"]').textContent, /Correct/);
act(() =>
  [...document.querySelectorAll("button")]
    .find((b) => b.textContent.includes("Next practice"))
    .click(),
);
assert.equal(field().value, "");
enter("-V");
assert.match(document.querySelector('[role="status"]').textContent, /Correct/);
show(1);
assert.equal(field().value, "-V");
act(() =>
  document.querySelector('[aria-label="Practice checks"] button').click(),
);
assert.equal(field().value, "quit");
assert.equal(log["draft.pass." + id].value.typed, "previous answer");
act(() => root.unmount());
window.close();
console.log(
  "PASS Level 27 hint, both terminal questions, draft recovery and challenge isolation",
);
