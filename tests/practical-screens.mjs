import assert from "node:assert/strict";
import { build } from "esbuild";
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
    if (part === 0)
      requireText(
        'aria-label="Parts of this example"',
        "Show",
        "What appears on screen",
        "Compare the two versions",
        "Why it works",
        "Change one thing",
        "Open the practice",
      );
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
console.log(
  "PASS",
  checked,
  "practical screens covering Learn, Practice, prediction and independent work",
);
