// Exercise the actual lesson controls with a synthetic learner and no account.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { build } from "esbuild";
import { JSDOM } from "jsdom";
import { act, createElement, useState } from "react";
import { byAnchor, byID, objectives } from "../course/paths/program.ts";
import { preparation, prepKey } from "../course/paths/preparation.ts";
import { incident } from "../course/paths/labs.ts";
import { guide } from "../course/paths/sequence.ts";
import {
  firstRun,
  practiceCases,
  walkthrough,
  warmups,
} from "../course/paths/practice-lesson.ts";
import questions from "../course/paths/practice-questions.json" with { type: "json" };

const { window } = new JSDOM("<div id='root'></div>", {
  url: "https://example.test",
  pretendToBeVisual: true,
});
for (const key of [
  "window",
  "document",
  "HTMLElement",
  "navigator",
  "Event",
  "sessionStorage",
  "requestAnimationFrame",
  "cancelAnimationFrame",
])
  Object.defineProperty(globalThis, key, {
    value: window[key],
    configurable: true,
  });
window.scrollTo = window.HTMLElement.prototype.scrollIntoView = () => {};
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const { createRoot } = await import("react-dom/client");
const bundle = await build({
  entryPoints: ["app/field.tsx"],
  write: false,
  bundle: true,
  packages: "external",
  platform: "node",
  format: "cjs",
  jsx: "automatic",
});
const mod = { exports: {} };
new Function("module", "exports", "require", bundle.outputFiles[0].text)(
  mod,
  mod.exports,
  createRequire(import.meta.url),
);
const { FieldProvider, Linked, matches } = mod.exports;
const root = createRoot(document.querySelector("#root"));
let log,
  resumed,
  visit = 0;
function Fixture({ anchor, keyAtStart }) {
  const entry = { id: anchor, title: "Source lesson" };
  const [active, select] = useState(
    keyAtStart ? { key: keyAtStart, entry, scroll: 0 } : undefined,
  );
  const [items, refresh] = useState(log);
  return createElement(
    FieldProvider,
    {
      account: "",
      owner: false,
      nodes: [entry],
      current: entry,
      log: items,
      active,
      select,
      save(key, value) {
        log = { ...log, [key]: { at: 1, value } };
        refresh(log);
      },
      resume(n) {
        resumed = n.id;
      },
    },
    createElement(Linked, { anchor, label: "Related tools" }),
  );
}
async function open(anchor, keyAtStart, initial = {}) {
  log = initial;
  resumed = undefined;
  await act(async () =>
    root.render(createElement(Fixture, { key: ++visit, anchor, keyAtStart })),
  );
}
const screen = () => document.querySelector("main") ?? document;
const one = (selector) => screen().querySelector(selector);
const all = (selector) => [...screen().querySelectorAll(selector)];
const button = (label) =>
  all("button").find((b) => b.textContent.trim() === label);
async function click(target) {
  const control = typeof target === "string" ? button(target) : target;
  assert(control, "Missing control " + target);
  assert(!control.disabled, "Disabled control " + control.textContent);
  await act(async () => control.click());
}
async function type(value, field = one("form input")) {
  assert(field && !field.disabled);
  await act(async () => {
    Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype,
      "value",
    ).set.call(field, String(value));
    field.dispatchEvent(new Event("input", { bubbles: true }));
  });
}
function step(i) {
  const nav = all('[aria-label="Lesson steps"] button');
  assert.deepEqual(
    nav.map((b) => b.textContent.trim()),
    ["1Learn", "2Practice", "3Challenge"],
  );
  assert.equal(nav[i].getAttribute("aria-current"), "step");
}

// Both the lesson link and the searchable catalog must still reach each tool.
assert.equal(objectives.length, 812);
for (const o of objectives) {
  assert(byAnchor.get(o.anchor)?.includes(o), o.id);
  assert(matches(o, o.id, o.si), o.id);
}
// Check the entire bank, including legacy cases in drafts that can resume.
assert.equal(Object.keys(questions).length, objectives.length);
for (const o of objectives) {
  const walk = walkthrough(o);
  assert(walk.prompt && walk.prompt !== guide(o).example, o.id);
  assert.notEqual(walk.prompt, firstRun(o).prompt, o.id);
  if (o.right) assert.notEqual(walk.prompt, o.task, o.id);
  else assert.notEqual(walk.result, guide(o).steps[1], o.id);
  assert.equal(new Set(walk.options).size, walk.options.length, o.id);
  assert(walk.options.includes(walk.result), o.id);
  assert.equal(walk.options.length, o.right ? 2 : 3, o.id);
  const first = firstRun(o);
  assert(first.prompt && first.prompt !== guide(o).question, o.id);
  assert(first.matches(questions[o.id][1]), o.id);
  assert(!first.matches(guide(o).answer), o.id);
  assert(!first.matches(""), o.id);
  const fixed = [0, 1].flatMap((i) => [
    incident(o, i).input,
    incident(o, i, true).input,
  ]);
  const cases = practiceCases(o);
  assert.equal(cases.length, 2, o.id);
  assert.notEqual(cases[0].input, cases[1].input, o.id);
  assert.notDeepEqual(cases[0].expected, cases[1].expected, o.id);
  for (const [i, sample] of cases.entries()) {
    const target = incident(o, i);
    assert(!fixed.includes(sample.input), o.id);
    assert.equal(sample.title, target.title, o.id);
    assert.equal(sample.rule, target.rule, o.id);
    assert.deepEqual(
      Object.keys(sample.expected),
      Object.keys(target.expected),
      o.id,
    );
  }
}
const sql = byID.get("t04-06");
assert(firstRun(sql).matches("select count(*) as total from visits"));
assert(!firstRun(sql).matches("select count(*) from jobs"));
assert(!firstRun(sql).matches("SELECT COUNT(id) FROM visits"));
await open(sql.anchor);
assert.match(one("summary").textContent, /Related tools/);
await click(one("summary"));
await click(button("Open SQL").closest("details").querySelector("summary"));
await click("Open SQL");
step(0);
assert.equal(one("h1").textContent, sql.name);
assert(one('a[href="' + sql.doc + '"]'));
await click("Open practice");
step(1);
async function tryExamples(o) {
  const walk = walkthrough(o);
  assert.equal(all('[aria-label="Practice examples"] button').length, 4);
  assert(screen().textContent.includes(walk.prompt));
  await click(walk.options.find((v) => v !== walk.result));
  assert.match(one('[role="status"]').textContent, /Try again/);
  await click(walk.result);
  assert.match(one('[role="status"]').textContent, /Correct/);
  await click("Next · First run");
  assert(screen().textContent.includes(firstRun(o).prompt));
  assert(!screen().textContent.includes(guide(o).question));
  await type(guide(o).answer);
  await click("Check practice");
  assert.match(one('[role="status"]').textContent, /Try again/);
  await type(questions[o.id][1]);
  await click("Check practice");
  assert.match(one('[role="status"]').textContent, /Correct/);
  for (const [i, sample] of practiceCases(o).entries()) {
    await click(i ? "Next · Transfer" : "Next · Repair");
    assert.equal(one(".lesson-case").textContent, sample.input);
    const fields = all("form input");
    assert.equal(fields.length, Object.keys(sample.expected).length);
    assert(fields.every((v) => v.value === ""));
    assert(!one(".py-output"));
    for (const field of fields) await type("incorrect", field);
    await click("Check practice");
    assert.match(one('[role="status"]').textContent, /Try again/);
    assert(one(".py-output"));
    for (const [index, value] of Object.values(sample.expected).entries())
      await type(value, fields[index]);
    await click("Check practice");
    assert.match(one('[role="status"]').textContent, /Correct/);
  }
  await click("2. First run");
  assert.equal(one("form input").value, questions[o.id][1]);
  assert.deepEqual(log, {});
}
await tryExamples(sql);
await click("Start challenge");
step(2);
assert.deepEqual(
  all(".lesson-track button").map((b) => b.disabled),
  [false, true, true, true],
);
await click("Review");
assert(button("Finish the four practice steps to submit"));
await click("Finish the four practice steps to submit");
const key = "draft.field." + sql.id;
await click(sql.wrong);
assert.equal(log[key].value.sequence.retries, 1);
await click(sql.right);
await type("SELECT 0");
await click("Check answer");
assert.equal(log[key].value.sequence.done, 1);
assert(!screen().textContent.includes(guide(sql).answer));

// Remount as on a new visit. Ungraded work must not overwrite this answer.
await open(sql.anchor, sql.id, log);
step(2);
assert.equal(one("form input").value, "SELECT 0");
const snapshot = structuredClone(log);
await click(one(".journey button:nth-child(2)"));
await click("Next · First run");
await type(questions[sql.id][1]);
await click("Check practice");
await click("Start challenge");
assert.deepEqual(log, snapshot);
await type(guide(sql).answer);
await click("Check answer");
for (const i of [0, 1]) {
  const task = incident(sql, i);
  assert.equal(one("code.lesson-case").textContent, task.input);
  assert(button("Download case"));
  const fields = all("form input");
  for (const [j, value] of Object.values(task.expected).entries())
    await type(value, fields[j]);
  await click("Run checks");
  assert.equal(log[key].value.sequence.done, 3 + i);
}
await click("Start practical");
assert(button("Run simulation"));
assert(button("Run SQL"));
assert(button("Download assignment and test files"));
await click("Check evidence");
assert.match(screen().textContent, /Finish Apply to submit/);

// These tools have fixed simulator fixtures, so check their practice variants too.
for (const id of ["t04-33", "x01-31", "t05-01", "x01-06"]) {
  const o = byID.get(id);
  await open(o.anchor, o.id);
  await click("Open practice");
  await tryExamples(o);
}

const files = preparation.find((p) => p.id === "files");
await open(files.anchor);
await click(one("summary"));
await click(files.title);
await click("Try placement without help");
step(2);
assert.match(screen().textContent, /Placement/);
await click("Show instruction");
step(0);
await click("Try placement without help");
await type("unfinished");
await open(files.anchor, files.id, log);
step(2);
assert.equal(one("form input").value, "unfinished");
await click("Try placement without help");
await type(files.steps[0][3]);
await click("Check");
await click("Next");
step(2);
assert.match(screen().textContent, /Placement/);
assert.equal(log[prepKey(files.id)].value.step, 1);
assert.equal(one("form input").value, "");

for (const p of preparation) {
  await open(p.anchor, p.id);
  for (const [i, row] of p.steps.entries()) {
    step(0);
    const before = structuredClone(log);
    await click("Open practice");
    step(1);
    const [task, answer] = warmups[p.id][i];
    assert.notEqual(task, row[2]);
    assert.notEqual(answer, row[3]);
    assert.equal(one(".py-pair").textContent, task);
    assert.equal(one("form input").value, "");
    await type(row[3]);
    await click("Check practice");
    assert.match(one('[role="status"]').textContent, /Try again/);
    await type(answer);
    await click("Check practice");
    assert.match(one('[role="status"]').textContent, /Correct/);
    assert.deepEqual(log, before);
    await click("Start challenge");
    step(2);
    await type("incorrect");
    await click("Check");
    assert.equal(log[prepKey(p.id)]?.value.step ?? 0, i);
    await type(row[3]);
    await click("Check");
    assert.equal(log[prepKey(p.id)].value.step, i + 1);
    await click(i === p.steps.length - 1 ? "Continue" : "Next");
  }
  assert(log[prepKey(p.id)].value.done);
  assert.equal(resumed, p.anchor);
}
await act(async () => root.unmount());
window.close();
console.log(
  "PASS 812 parallel tool lessons, typed preparation, fieldwork links, practice isolation, challenge progression, review gates, placement and draft recovery",
);
