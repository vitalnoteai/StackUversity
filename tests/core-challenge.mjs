import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadPyodide } from "pyodide";
import { JSDOM } from "jsdom";
import { playground } from "../course/playground.ts";
import {
  scenario,
  pythonJudge,
  javascriptJudge,
  browserJudge,
} from "../course/challenges.ts";
import content from "../course/content.json" with { type: "json" };
import tools from "./challenge-tools.json" with { type: "json" };
import scripts from "./challenge-scripts.json" with { type: "json" };

// These are authored fixtures only. User submissions always execute in
// the browser's isolated worker or the sandboxed document.
const py = await loadPyodide({ jsglobals: {} });
py.unpackArchive(new Uint8Array(readFileSync("public/ontology.zip")), "zip", {
  extractDir: "/semantic",
});
py.runPython("import sys\nsys.path.insert(0,'/semantic')");
const examples = { ...scripts, ...tools };
const lessons = content
  .flatMap((x) => x.lessons)
  .filter((l) => l.teaching && !l.primer);
assert.equal(lessons.length, 219);
async function grade(title, source) {
  const item = scenario(title);
  if (item.engine === "JavaScript") {
    return new Promise((resolve, reject) => {
      const worker = { postMessage: resolve, setTimeout, clearTimeout };
      new Function("self", javascriptJudge(item, source))(worker);
      worker.onmessage().catch(reject);
    });
  }
  if (item.engine === "Preview") {
    const { window } = new JSDOM(browserJudge(title, source), {
      runScripts: "dangerously",
      pretendToBeVisual: true,
    });
    // jsdom dispatches a label click but omits the native focus default.
    // Restore just that default, based on the resolved control association.
    window.document.addEventListener("click", (e) => {
      if (e.target instanceof window.HTMLInputElement) e.target.focus();
    });
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        window.close();
        resolve("timed out");
      }, 1700);
      window.addEventListener("message", (e) => {
        clearTimeout(timer);
        window.close();
        resolve(e.data?.pageCheck ? "PASS" : "failed");
      });
    });
  }
  py.globals.set("src", pythonJudge(item, source));
  return py.runPython(
    "import io,contextlib\nwith contextlib.redirect_stdout(io.StringIO()) as cap:\n    exec(src, {})\ncap.getvalue().strip()",
  );
}
const failures = [];
let checked = 0;
for (const l of lessons) {
  const { title } = l,
    item = scenario(title),
    practice = playground(l);
  assert(
    item.input &&
      item.question &&
      item.task &&
      item.target &&
      item.correct &&
      item.contrast,
    title,
  );
  assert.notEqual(item.correct, item.contrast, title);
  assert.notEqual(item.correct, item.target, title);
  assert.notEqual(item.contrast, item.target, title);
  if (["Simulator", "SQL"].includes(item.engine)) continue; // dedicated suites
  assert.equal(
    ["PowerShell", "Log"].includes(item.engine) ? "Python" : item.engine,
    practice.engine,
    title,
  );
  const ref = examples[title];
  assert(ref, title);
  assert.notEqual(practice.code.trim(), ref.trim(), title);
  const alt =
    item.engine === "Preview"
      ? "<!-- independent -->\n" + ref
      : item.engine === "JavaScript"
        ? "const box = " + JSON.stringify(item.target) + ";console.log(box)"
        : item.engine === "PowerShell"
          ? ref
              .replace(/^exit\(\)/, "quit()")
              .replace(/^(?:python|py) /m, "python3 ")
              .replace("--version", "-V")
          : item.engine === "Log"
            ? 'from pathlib import Path\nPath("shift.txt").write_text(' +
              JSON.stringify(item.target) +
              ")"
            : "import sys\nsys.stdout.write(" +
              JSON.stringify(item.target) +
              ")";
  for (const [name, source, pass] of [
    ["reference", ref, true],
    ["alternative", alt, true],
    [
      "incorrect",
      item.engine === "Preview"
        ? "<p>Wrong</p>"
        : item.engine === "JavaScript"
          ? "console.log('PASS')"
          : "print('PASS')",
      false,
    ],
    ["practice", practice.code, false],
    ["starter", item.starter ?? "", false],
  ]) {
    try {
      const result = await grade(title, source);
      if (pass !== (result === "PASS"))
        failures.push([title, name, result.slice(0, 150)]);
    } catch (e) {
      if (pass) failures.push([title, name, String(e).slice(-160)]);
    }
  }
  checked++;
}
assert.equal(
  await grade(
    "Calculate with expressions",
    "import sys\nsys.stdout.buffer.write(b'14')",
  ),
  "PASS",
);
assert.equal(
  await grade("Calculate with expressions", "print(14)\nraise SystemExit(0)"),
  "PASS",
);
assert.equal(checked, 176);
if (failures.length) {
  console.error(failures);
  process.exit(1);
}
console.log(
  "PASS 219 two-part lesson scenarios. 176 Python, terminal, JS and browser checks with reference, alternative, wrong, Practice and starter submissions.",
);
