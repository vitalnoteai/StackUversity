import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { build } from "esbuild";
import { createElement as h, act } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { JSDOM } from "jsdom";
import { loadPyodide } from "pyodide";
import initSqlJs from "sql.js";
import content from "../course/content.json" with { type: "json" };
import {
  playground,
  practiceProgram,
  powerShellProgram,
  terminalLesson,
} from "../course/playground.ts";
import { illustrate } from "../course/illustrations.ts";

const { outputFiles } = await build({
  plugins: [
    {
      name: "practice-test-transport",
      setup(build) {
        // Bridge the actual React controls to the in-process test interpreter.
        build.onLoad({ filter: /[\\/]app[\\/]python\.ts$/ }, () => ({
          contents:
            "export function executePython(value,done){done(globalThis.runPractice(value));return ()=>{};}",
        }));
      },
    },
  ],
  stdin: {
    contents:
      "export {Teaching} from './app/teaching'; export {inspectPython} from './app/practice-playground';",
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  packages: "external",
  jsx: "automatic",
  platform: "node",
  format: "cjs",
  target: "es2022",
});
const mod = { exports: {} };
new Function("module", "exports", "require", outputFiles[0].text)(
  mod,
  mod.exports,
  createRequire(import.meta.url),
);
const { Teaching, inspectPython } = mod.exports;
const labs = content.flatMap((s) =>
  s.lessons
    .filter((l) => l.teaching && !l.primer)
    .map((l) => ({ l, setup: s.lessons[0] })),
);
assert.equal(labs.length, 219);
const SQL = await initSqlJs();
const py = await loadPyodide({ jsglobals: {} });
py.unpackArchive(new Uint8Array(readFileSync("public/ontology.zip")), "zip", {
  extractDir: "/semantic",
});
py.runPython("import sys\nsys.path.insert(0,'/semantic')");
function python(src) {
  py.globals.set("src", src);
  return py.runPython(
    "import io, contextlib\nwith contextlib.redirect_stdout(io.StringIO()) as cap:\n    exec(src, {'__name__':'__main__'})\ncap.getvalue().strip()",
  );
}
// Only authored starters are evaluated in this test. The browser uses
// /runner.html workers and an opaque /preview.html frame for learner edits.
async function run(p, code = p.code) {
  const program = practiceProgram(p, code);
  if (p.engine === "Python") return python(program);
  if (p.engine === "Simulator") return program;
  if (p.engine === "Preview") {
    const { window } = new JSDOM(program, { runScripts: "dangerously" });
    const html = window.document.body.innerHTML;
    window.close();
    return html;
  }
  const worker = {};
  let out;
  worker.postMessage = (text) => (out = text);
  new Function("self", "initSqlJs", program)(worker, async () => SQL);
  await worker.onmessage({ data: { bytes: [new ArrayBuffer(0)] } });
  return out;
}
const counts = {};
for (const [index, { l, setup }] of labs.entries()) {
  const p = playground(l);
  counts[p.engine] = (counts[p.engine] ?? 0) + 1;
  assert(
    p.code?.trim() && !p.code.includes("____") && !p.code.includes("«"),
    p.title,
  );
  assert.notEqual(p.code, l.demo, p.title);
  assert(!p.note.startsWith("Run the example, then change one input"), p.title);
  const props = {
    l,
    setup,
    id: "lesson-" + index,
    log: {},
    save: assert.fail,
    go: assert.fail,
  };
  const learn = renderToStaticMarkup(h(Teaching, { ...props, part: 0 }));
  const practice = renderToStaticMarkup(h(Teaching, { ...props, part: 1 }));
  assert(learn.includes("Read the example"), l.title);
  assert(practice.includes('data-playground="' + p.engine + '"'), l.title);
  assert(
    practice.includes("Device setup and installation") &&
      practice.includes("Reset"),
    l.title,
  );
  assert(!practice.includes("Check practice answer"), l.title);
  try {
    const text = await run(p);
    assert(text?.length, p.title + " returned nothing");
    assert(
      !/^Check your input ·|^SQLite error ·|^Runtime error|(?:^|\n)\w*Error:|Wrong prompt|File not found ·|Unknown option ·/m.test(
        text,
      ),
      p.title + "\n" + text,
    );
    if (l.runnable) python(l.demo);
  } catch (e) {
    console.error(p.title, e.message.slice(-500));
    throw new Error("Failed " + p.title);
  }
}
console.log("All 219 distinct starters executed", counts);
assert.match(python(inspectPython("price = 3 * 4")), /price · int = 12/);
assert.equal(python(powerShellProgram("")), "PS>");
for (const launcher of ["py", "python", "python3"]) {
  for (const flag of ["-V", "--version"]) {
    const cmd = launcher + " " + flag;
    const session = python(
      powerShellProgram(
        [launcher, "x = 14", "x * 2", "quit()", cmd].join("\n"),
      ),
    );
    assert(session.includes(">>> x * 2\n28\n>>> quit()"), session);
    assert(session.includes("PS> " + cmd + "\nPython 3."), session);
    assert(session.endsWith("PS>"));
  }
}
assert.match(python(powerShellProgram("py\npy -V")), /Wrong prompt/);
assert.match(python(powerShellProgram("py\nexit()\npy -v")), /Unknown option/);
assert.match(
  python(powerShellProgram("python .\\labels.py", 'print("ticket")')),
  /\nticket\nPS>/,
);
assert.equal(
  illustrate(
    "HTTP requests",
    "GET /missing HTTP/1.1\nHost: example.test",
  ).split("\n")[1],
  "HTTP/1.1 404 Not Found",
);
assert.match(
  illustrate(
    "Memory & pointers",
    'int x = 9;\nint *p = &x;\n*p += 1;\nprintf("%d",x);',
  ),
  /stdout · 10/,
);
const find = (title) => labs.find((item) => item.l.title === title);
const query = playground(find("Transactions").l);
assert.match(await run(query), /after\n9/);
assert.match(
  await run(query, query.code.replace("ROLLBACK", "COMMIT")),
  /after\n0/,
);
const dom = playground(find("The DOM").l);
assert.match(await run(dom), /id="route">Leaving now/);
assert.match(
  await run(dom, dom.code.replace("#route", "#other")),
  /No matching element/,
);
const events = playground(find("Node event loop").l);
assert.equal(await run(events), "arrived\nend");
console.log(
  "PowerShell, SQLite transactions, DOM and event loop variants passed.",
);
const ui = new JSDOM("<main></main>", {
  url: "https://practice.test/",
  pretendToBeVisual: true,
});
for (const k of [
  "window",
  "document",
  "navigator",
  "localStorage",
  "HTMLElement",
  "requestAnimationFrame",
  "cancelAnimationFrame",
])
  Object.defineProperty(globalThis, k, {
    value: ui.window[k],
    configurable: true,
  });
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.matchMedia = () => ({ matches: false });
globalThis.runPractice = python;
const { createRoot } = await import("react-dom/client");
const root = createRoot(document.querySelector("main"));
const log = {
  "draft.pass.demo": { value: "protected" },
  "draft.lab.demo": { value: 'print("Saved copy")' },
};
let unique = 0;
async function show(title, part = 1, practice) {
  const id = title === terminalLesson ? "demo" : "script";
  const props = {
    ...find(title),
    key: unique++,
    log,
    id,
    practice,
    part,
    go: assert.fail,
    save(k, v) {
      assert.equal(k, "draft.playground." + id);
      log[k] = { value: v };
    },
  };
  await act(() => root.render(h(Teaching, props)));
}
const body = () => document.body.textContent;
async function click(label) {
  const button = [...document.querySelectorAll("button")].find(
    (b) => b.textContent.trim() === label,
  );
  assert(button && !button.disabled, label);
  await act(() => button.click());
}
function enter(field, value) {
  Object.getOwnPropertyDescriptor(
    Object.getPrototypeOf(field),
    "value",
  ).set.call(field, value);
  field.dispatchEvent(new window.Event("input", { bubbles: true }));
}
await show(terminalLesson, 0);
assert(
  body().includes("--version") &&
    body().includes("-V") &&
    body().includes("REPL"),
);
await click(">>> Python");
assert(body().includes(">>> 7 + 8"));
await show(terminalLesson);
assert(body().includes("PowerShell is listening"));
await click("py");
assert(body().includes("Python is listening"));
await click("6 * 7");
assert(body().includes("\n42\n"));
await click("exit()");
assert(body().includes("PowerShell is listening"));
await click("py -V");
await click("py --version");
assert(body().includes("py --version\nPython 3."));
await click("Reset");
assert(!body().includes(">>> 6 * 7"));
await act(() => enter(document.querySelector("input"), "7 + 2"));
await click("Run command");
assert(document.querySelector("dialog"));
await click("Try again");
await click("python");
assert(!document.querySelector("dialog"));
await click("Edit a full session");
const editor = () => document.querySelector("[data-playground] textarea");
await act(() => enter(editor(), "python\n3 + 6\nexit()"));
await click("Run session");
assert(body().includes("\n9\n>>> exit()\nPS>"));
await show(terminalLesson);
assert.equal(editor().value, "python\n3 + 6\nexit()");
assert.equal(log["draft.pass.demo"].value, "protected");
assert.equal(log["draft.lab.demo"].value, 'print("Saved copy")');
await show("Values & variables");
assert(body().includes("Save .py"));
await click("Run code");
await act(() => enter(editor(), "tickets=12\nprint(tickets)"));
await click("Inspect variables on next run");
await click("Run code");
assert(
  body().includes("tickets · int = 12") &&
    body().includes("Compare with the previous run"),
);
await click("Reset");
assert.equal(editor().value, playground(find("Values & variables").l).code);
await show(terminalLesson, 1, h("strong", null, "Separate exam rehearsal"));
assert(
  body().includes("Separate exam rehearsal") &&
    !document.querySelector("[data-playground]"),
);
await act(() => root.unmount());
ui.window.close();
console.log(
  "Interactive prompt, wrong-shell recovery, drafts, Python inspection, reset and exam override passed.",
);
