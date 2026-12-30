import assert from "node:assert/strict";
import { build } from "esbuild";
import { JSDOM } from "jsdom";
import { createRequire } from "node:module";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import { course } from "../course/practical/index.ts";

const { outputFiles } = await build({
  entryPoints: ["app/practical/lesson.tsx"],
  jsx: "automatic",
  packages: "external",
  bundle: true,
  platform: "node",
  format: "cjs",
  write: false,
});
const mod = { exports: {} };
new Function("module", "exports", "require", outputFiles[0].text)(
  mod,
  mod.exports,
  createRequire(import.meta.url),
);
const { PracticalLesson } = mod.exports;
let checked = 0;
const explanations = new Set();
const dom = new JSDOM("<!doctype html><body></body>");
const { document } = dom.window;
for (const node of course.slice(24)) {
  for (const [part, ready] of [
    [0, false],
    [1, false],
    [2, false],
    [2, true],
  ]) {
    const l = node.lesson;
    const html = render(
      h(PracticalLesson, {
        node,
        save: () => assert.fail("render should not save progress"),
        next: () => {},
        exit: () => {},
        log: {
          ["draft.guide." + node.id]: { at: 1, value: part },
          ["draft.pass." + node.id]: {
            at: 1,
            value: { ready, guess: ready ? l.prediction[2] : "" },
          },
        },
      }),
    );
    const requireText = (...words) => {
      for (const w of words)
        assert(html.includes(w), l.key + " part " + part + " missing " + w);
    };
    requireText(
      'aria-label="Lesson steps"',
      'aria-current="step"><span>' + (part + 1) + "</span>",
      "Learn",
      "Practice",
      "Challenge",
      "Review earlier lessons",
    );
    // Check the first visible teaching block, independently of headings in
    // the comparison panel, notes, answer hints and collapsed examples.
    const doc = document.createElement("div");
    doc.innerHTML = html;
    const intro = doc.querySelector(
      part === 0 ? ".workbook > section.learn" : ".lesson-reminder",
    );
    const goal = intro?.querySelector(
      part === 0
        ? ":scope > .tag:first-child + h2"
        : ":scope > strong:first-child",
    );
    const teaching = goal?.nextElementSibling;
    const key = l.key + " step " + part;
    assert.equal(goal?.textContent, l.goal, key + " goal");
    assert.equal(
      teaching?.tagName,
      "P",
      key + " needs a teaching paragraph right under the goal",
    );
    assert.equal(
      teaching.textContent,
      l.idea.replaceAll("`", ""),
      key + " teaching",
    );
    assert(
      !teaching.closest("details,[hidden],[aria-hidden=true]"),
      key + " must be visible immediately",
    );
    const work = doc.querySelector(
      part === 0 ? ".anatomy" : part === 1 ? ".practical-lab" : "#exercise",
    );
    assert(
      work &&
        Boolean(
          teaching.compareDocumentPosition(work) &
          dom.window.Node.DOCUMENT_POSITION_FOLLOWING,
        ),
      key + " teach before the task",
    );
    if (part === 0) {
      assert(
        l.idea.trim().length >= 100 && l.idea.split("`").length % 2 === 1,
        key + " missing or malformed teaching",
      );
      assert(
        ![l.goal, l.why, l.context, l.tryIt, l.hint, l.change].includes(l.idea),
        key + " explain the concept separately",
      );
      assert(!explanations.has(l.idea), key + " reused the same introduction");
      explanations.add(l.idea);
      requireText(
        'aria-label="Parts of this example"',
        "Show",
        "What appears on screen",
        "Compare the two versions",
        "Why it works",
        "Change one thing",
        "Open the practice",
      );
    }
    if (part === 1)
      requireText(
        "Run it, then change one thing",
        "Original output",
        "Pro tip",
        "Easy to miss",
        "Start challenge",
        "Reset",
        "optional fieldwork",
        "/practice/" + l.tool + ".zip",
        "Download training files and steps",
        l.lab.kind === "workbench" ? "Try it" : "Run code",
      );
    if (part === 2) {
      requireText("Need a hint?", "Review the worked example");
      if (ready)
        requireText(
          "First check passed",
          "2 of 2",
          "What to change",
          "Run tests",
          "Reset",
        );
      else {
        requireText("1 of 2", "Check answer", "Your answer");
        assert(
          !html.includes("Run tests</button>"),
          "Must predict before tests",
        );
      }
    }
    if ((part === 1 || ready) && l.lab.kind === "workbench")
      requireText("Practice environment · simulated");
    checked++;
  }
}
dom.window.close();
assert.equal(explanations.size, course.length - 24);
console.log(
  "PASS",
  explanations.size,
  "unique explanations before worked examples, practice, and both challenge stages",
);
console.log(
  "PASS",
  checked,
  "practical screens covering Learn, Practice, prediction and independent work",
);
