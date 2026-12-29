// Exercise the actual lesson controls with a synthetic learner and no account.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { build } from "esbuild";
import { JSDOM } from "jsdom";
import { act, createElement, useState } from "react";
import { byAnchor, byID, objectives } from "../course/paths/program.ts";
import { preparation, prepKey } from "../course/paths/preparation.ts";
import { incident } from "../course/paths/labs.ts";
import {
  guide,
  diagnose,
  assignment,
  readResult,
} from "../course/paths/sequence.ts";
import { experiments } from "../course/paths/practice-prep.ts";
import {
  firstRun,
  practiceCases,
  walkthrough,
  changedExample,
  controlOptions,
  challengeInfo,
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
  const fixed = [0, 1].flatMap((i) => [incident(o, i), incident(o, i, true)]);
  const cases = practiceCases(o);
  const target = fixed[0];
  assert(Object.keys(target.expected).length >= 2, o.id);
  assert(cases.length >= 2, o.id);
  assert(
    ["n", "b", "mode"].some(
      (key) => controlOptions(cases, cases[0], key).length > 1,
    ),
    o.id,
  );
  assert.notDeepEqual(
    changedExample(cases, cases[0]).expected,
    cases[0].expected,
    o.id,
  );
  for (const sample of cases) {
    assert.equal(sample.title, target.title, o.id);
    assert.deepEqual(
      Object.keys(sample.expected),
      Object.keys(target.expected),
      o.id,
    );
    assert(sample.hints.every(Boolean), o.id);
    for (const real of fixed) {
      assert.notEqual(sample.input, real.input, o.id);
      assert.notDeepEqual(sample.expected, real.expected, o.id);
    }
    assert(
      diagnose(o, 0, sample.expected).length,
      o.id + " practice solves the challenge",
    );
  }
  const response = JSON.stringify({
    ...assignment(o, 0),
    answers: target.expected,
  });
  assert.deepEqual(diagnose(o, 0, readResult(o, 0, response)), [], o.id);
}
assert.equal(firstRun(byID.get("t24-01")).matches("Related articles"), true);
assert.equal(challengeInfo({ done: 3, practiceVersion: 2 }).variant, 1);
assert(challengeInfo({ done: 2, repair: {} }).legacy);
assert.equal(challengeInfo({ done: 4 }).step, 2);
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
  const sample = practiceCases(o)[0];
  const before = structuredClone(log);
  assert(!button("Check practice"));
  assert.equal(one(".lesson-case").textContent, sample.input);
  const first = one(".py-output").textContent;
  assert(first.trim());
  const select = one("select");
  assert(select && select.options.length >= 2);
  await act(async () => {
    select.selectedIndex = 1;
    select.dispatchEvent(new Event("change", { bubbles: true }));
  });
  assert.notEqual(one(".lesson-case").textContent, sample.input);
  await click("Reset example");
  assert.equal(one(".lesson-case").textContent, sample.input);
  assert.equal(one(".py-output").textContent, first);
  await click("Change input");
  assert.notEqual(one(".lesson-case").textContent, sample.input);
  assert.notEqual(one(".py-output").textContent, first);
  await click("Reset example");
  assert.equal(one(".py-output").textContent, first);
  assert(!screen().textContent.includes(incident(o).input));
  assert.deepEqual(log, before);
}
async function dismissTeacher() {
  const dialog = one('dialog[aria-label="Teacher hint"]');
  assert(dialog?.open);
  const before = dialog.textContent;
  await click("Another hint");
  assert.notEqual(dialog.textContent, before);
  await click("Try again");
  assert(!one("dialog"));
}
async function perform(task) {
  const fields = all("form input");
  const rest = Object.values(task.expected).slice(1);
  assert.equal(fields.length, rest.length);
  for (const [i, value] of rest.entries()) await type(value, fields[i]);
  await click("Check result");
}
await tryExamples(sql);
await click("Start challenge");
step(2);
assert.deepEqual(
  all('[aria-label="Challenge parts"] button').map((x) => x.textContent.trim()),
  ["1. Interpret", "2. Perform"],
);
await click("Review");
await click("Finish both challenge parts to submit");
const key = "draft.field." + sql.id;
const target = incident(sql);
assert.equal(one(".lesson-case").textContent, target.input);
assert(button("Download case"));
assert(!screen().textContent.includes(incident(sql, 1).input));
await type("999");
await click("Check interpretation");
assert.equal(log[key].value.sequence.retries, 1);
await dismissTeacher();
await type(target.expected.rows);
await click("Check interpretation");
assert.equal(challengeInfo(log[key].value.sequence).step, 1);
assert.equal(one(".lesson-case").textContent, target.input);
await type("unfinished");
await click("Check result");
await dismissTeacher();
assert.notEqual(log[key].value.sequence.done, 4);

// The active part, input and unfinished value survive a remount and Practice.
await open(sql.anchor, sql.id, log);
step(2);
assert.equal(one("form input").value, "unfinished");
await click(one(".journey button:nth-child(2)"));
await tryExamples(sql);
await click("Start challenge");
assert.equal(one("form input").value, "unfinished");
await perform(target);
assert.equal(log[key].value.sequence.done, 4);
assert.deepEqual(
  Object.keys(log[key].value.sequence.repairPassed),
  Object.keys(target.expected),
);
assert(!log[key].value.sequence.transfer);
assert(!screen().textContent.includes(incident(sql, 1).input));
await click("Start practical");
assert(button("Run simulation"));
assert(button("Run SQL"));
assert(button("Download assignment and test files"));
await click("Check evidence");
assert.match(screen().textContent, /Finish Apply to submit/);

// The JSON workflow checks both parts on the same input. A different case
// cannot advance the new challenge or replace the current draft.
await open(sql.anchor, sql.id);
await click(one(".journey button:nth-child(3)"));
async function uploadCase(data) {
  const field = one("input[type=file]");
  Object.defineProperty(field, "files", {
    configurable: true,
    value: [{ size: 500, text: async () => JSON.stringify(data) }],
  });
  await act(async () =>
    field.dispatchEvent(new Event("change", { bubbles: true })),
  );
}
await uploadCase({ ...assignment(sql, 1), answers: incident(sql, 1).expected });
assert(one('[role="alert"]'));
assert.deepEqual(log, {});
await uploadCase({
  ...assignment(sql, 0),
  answers: { ...target.expected, known: "wrong" },
});
await dismissTeacher();
assert.equal(one("form input").value, "wrong");
await uploadCase({ ...assignment(sql, 0), answers: target.expected });
assert.equal(log[key].value.sequence.done, 4);
assert(button("Start practical"));

// A prior typed question remains answerable without redoing unrelated checks.
await open(sql.anchor, sql.id, {
  [key]: {
    at: 1,
    value: { sequence: { done: 1, practiceVersion: 2, answer: "SELECT 0" } },
  },
});
assert.equal(one("form input").value, "SELECT 0");
await click("Check answer");
await dismissTeacher();
await type(guide(sql).answer);
await click("Check answer");
assert.equal(log[key].value.sequence.done, 4);
assert.equal(log[key].value.sequence.passedAnswer, guide(sql).answer);
await open(sql.anchor, sql.id, log);
assert(button("Start practical"));

// A transfer and a pre-versioned repair each keep their own saved input.
for (const [index, legacy] of [
  [1, false],
  [0, true],
]) {
  const task = incident(sql, index, legacy);
  const part = index ? "transfer" : "repair";
  const firstField = Object.keys(task.expected)[0];
  const previous = {
    done: index ? 3 : 2,
    [part]: { [firstField]: "44" },
    ...(legacy ? {} : { practiceVersion: 2 }),
    passedAnswer: "saved query",
  };
  await open(sql.anchor, sql.id, {
    [key]: { at: 1, value: { sequence: previous } },
  });
  assert.equal(one("form input").value, "44");
  assert.equal(one(".lesson-case").textContent, task.input);
  await type(task.expected[firstField]);
  await click("Check interpretation");
  await open(sql.anchor, sql.id, log);
  assert.equal(one(".lesson-case").textContent, task.input);
  await perform(task);
  assert.equal(log[key].value.sequence.done, 4);
  assert.equal(log[key].value.sequence.passedAnswer, "saved query");
}
for (const id of [
  "t04-33",
  "x01-31",
  "t05-01",
  "x01-06",
  "t06-15",
  "t09-05",
  "t16-01",
  "t23-13",
  "t24-01",
  "defense",
]) {
  const o = byID.get(id);
  await open(o.anchor, o.id);
  await click("Open practice");
  await tryExamples(o);
}

// Practice shows the literal path and Challenge still checks capitalization.
const linux = byID.get("t01-03"),
  file = incident(linux);
await open(linux.anchor, linux.id);
await click("Open practice");
assert(one(".py-output").textContent.includes("Archive"));
assert(!one(".py-output").textContent.includes("logs"));
await click("Start challenge");
await type(file.expected.path);
await click("Check interpretation");
await type("LOGS");
await click("Check result");
await dismissTeacher();
assert(!button("Start practical"));
await type(file.expected.parent);
await click("Check result");
assert(button("Start practical"));

// Apply's replay can reach a protected result. Withhold it, including its
// history entry, without deleting the learner's previous saved run.
const make = byID.get("t06-15");
const makeKey = "draft.field." + make.id;
const run = { n: 9, b: 3, mode: 0 };
await open(make.anchor, make.id, {
  [makeKey]: { at: 1, value: { trials: [run], controls: run } },
});
await click("Apply");
assert.equal(
  all(".jr-note").some((n) =>
    n.textContent.includes("available after the challenge"),
  ),
  true,
);
assert(!screen().textContent.includes(JSON.stringify(incident(make).expected)));
assert.equal(log[makeKey].value.trials.length, 1);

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
    const example = experiments[p.id][i];
    const results = example.values.map((v) => example.run(v)[1]);
    assert(!results.includes(row[3]));
    assert(new Set(results).size >= 2);
    assert.equal(one(".py-output").textContent, results[0]);
    if (p.id === "files" && i === 0)
      assert(!screen().textContent.includes("first.py"));
    await click("Change input");
    assert.equal(one(".py-output").textContent, results[1]);
    await click("Reset example");
    assert.equal(one(".py-output").textContent, results[0]);
    assert.deepEqual(log, before);
    await click("Start challenge");
    step(2);
    assert(screen().textContent.includes(example.situation));
    await click(example.choices[1]);
    await dismissTeacher();
    assert.deepEqual(log, before);
    await click(example.choices[0]);
    assert(screen().textContent.includes(example.situation));
    if (i === 0) {
      await open(p.anchor, p.id, log);
      step(2);
      assert(one("form input"));
    }
    await type("incorrect");
    await click("Check");
    await dismissTeacher();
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
  "PASS 812 protected simulators, paired challenges, 19 preparation experiments, fieldwork links, practice isolation, challenge progression, review gates, placement and draft recovery",
);
