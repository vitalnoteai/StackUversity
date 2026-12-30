import { zipSync, strToU8 } from "fflate";
import { importPractice } from "../course/python/transfer.ts";
import { loadPyodide } from "pyodide";
import assert from "node:assert/strict";
import {
  practiceProgram,
  validName,
  validFolder,
} from "../course/python/folder.ts";
import { isWindow } from "../course/python/window.ts";
import { path } from "../course/python/index.ts";
import { sample, changed } from "../course/python/model.ts";
const runtime = await loadPyodide({ jsglobals: {} });
const run = async (src, files = {}, desktop, clicks = []) => {
  runtime.globals.set("src", practiceProgram(src, files, desktop, clicks));
  return JSON.parse(
    await runtime.runPythonAsync(`
import contextlib,io,ast
out = io.StringIO()
with contextlib.redirect_stdout(out):
    await eval(compile(src,'fn','exec',flags=ast.PyCF_ALLOW_TOP_LEVEL_AWAIT),{})
out.getvalue()`),
  );
};
for (const name of [
  "../main.py",
  "./x.py",
  "/__init__.py",
  "sub/../a.txt",
  "a\\b.csv",
  "a.py.exe",
  "LPT1.txt",
  "__proto__",
])
  assert(!validName(name));
assert(!validFolder({ "practice.py": "lost" }));
assert(!validFolder({ "a.csv": "x", "A.csv": "y" }));
assert(!validFolder({ "a.txt": "x".repeat(4401) }));
const folderZip = (files) =>
  zipSync(
    Object.fromEntries(
      Object.entries(files).map(([name, source]) => [name, strToU8(source)]),
    ),
  );
const backup = {
  "practice.py": "from tools import line\r\nprint(line(1))",
  "tools.py": "def line(n):return n+1",
  "data/orders.txt": "1 café",
};
const imported = await importPractice("work.zip", folderZip(backup), {
  "kept.txt": "original",
});
assert.equal(imported.files["kept.txt"], "original");
assert.equal(imported.files["data/orders.txt"], "1 café");
assert(!imported.main.includes("\r"));
assert.equal((await run(imported.main, imported.files)).output, "2");
for (const problem of [
  { "../outside.py": "x" },
  { "a.txt": "1", "A.txt": "2" },
  { "large.txt": "a".repeat(4401) },
  { "data.bin": "x" },
  { "practice.py": "ok", "practice.py/extra.py": "bad" },
  Object.fromEntries(
    Array.from({ length: 12 }, (_, i) => [`notes${i}.txt`, "n"]),
  ),
])
  await assert.rejects(importPractice("invalid.zip", folderZip(problem), {}));
await assert.rejects(importPractice("fault.txt", new Uint8Array([0xff]), {}));
await assert.rejects(importPractice("oops.txt", strToU8("bad\0data"), {}));
assert.equal(
  (await importPractice("orders.csv", strToU8("n,qty"), {})).files[
    "orders.csv"
  ],
  "n,qty",
);
let files = {
  "tools.py": "def line(n): return f'Cup {n}'",
  "folder/price.txt": "café",
};
const first = await run(
  `from tools import line
from pathlib import Path
Path('orders.txt').write_text(line(3),encoding='utf-8')
print(Path("folder/price.txt").read_text(encoding='utf-8'))`,
  files,
);
assert.equal(first.output, "café");
assert.deepEqual(first.files, { ...files, "orders.txt": "Cup 3" });
const second = await run(
  `from pathlib import Path
from tools import line
print(line(4))
print(Path("orders.txt").read_text(encoding="utf-8"))
Path("orders.txt").rename("day.txt")`,
  { ...first.files, "tools.py": "def line(n): return f'Tea {n}'" },
);
assert.equal(second.output, "Tea 4\nCup 3");
assert.equal(second.files["day.txt"], "Cup 3");
assert(!("orders.txt" in second.files));
const bad = await run(
  "from pathlib import Path\nPath('day.txt').write_text('wrong')\nraise ValueError('bad')",
  second.files,
);
assert.match(bad.error, /ValueError on line 3/);
assert(!bad.files);
assert.equal(second.files["day.txt"], "Cup 3");
const asyncTest = await run(
  "import asyncio\nawait asyncio.sleep(0)\nprint('awake')",
);
assert.equal(asyncTest.output, "awake");
for (const n of path) {
  const l = n.tests[0].python;
  if (!l?.workspace) continue;
  const lesson = n.ordinal + " " + l.title;
  const first = await run(sample(l), {}, l.desktop);
  assert(!first.error, lesson + " " + first.error);
  assert.equal(first.output, l.output, lesson + " practice");
  assert(validFolder(first.files), lesson + " must save");
  if (l.desktop === "tkinter")
    assert(isWindow(first.screen), lesson + " must have visible controls");
  const next = await run(changed(l), first.files, l.desktop);
  assert(!next.error, lesson + " " + next.error);
  assert.equal(
    next.output,
    l.change[2],
    lesson + " compare after running once",
  );
  assert(validFolder(next.files), lesson + " changes must save");
}
console.log(
  "PASS offline practice folders, text, safe names, modules, edits, renaming, failed writes, real async work",
);

// Replay real callbacks on the same temporary files. A failed correction
// must stay in this preview and a new run must start clean.
const windowCode = path.find((n) => n.id === "py-window-error").tests[0].demo;
const initial = await run(windowCode, {}, "tkinter");
const button = initial.screen.widgets.findIndex((w) => w.kind === "button");
const enter = (text) => ({ button, entries: [text] });
const visits = [enter("Jo"), enter("  "), enter(" Lee ")];
for (const [length, reply] of [
  [1, "Ready Jo"],
  [2, "Type a guest"],
  [3, "Ready Lee"],
]) {
  const result = await run(windowCode, {}, "tkinter", visits.slice(0, length));
  assert.equal(
    result.screen.widgets.find((w) => w.kind === "label").text,
    reply,
  );
}
assert.deepEqual((await run(windowCode, {}, "tkinter")).screen, initial.screen);
assert(
  (await run(windowCode, {}, "tkinter", Array(17).fill(enter("Ana")))).error,
);
assert(!isWindow({ title: "x", widgets: [{ kind: "html", text: "<b>" }] }));
assert(
  !isWindow({
    title: "x",
    widgets: Array(17).fill({ kind: "label", text: "" }),
  }),
);

// An offline command check cannot invoke an arbitrary program or install
// an arbitrary package. The wheel and Tk stand-ins end with the exercise.
const command =
  'import subprocess, sys\nsubprocess.run([sys.executable, "-m", "pip", "install", "unlisted"], check=True)';
assert((await run(command, {}, "pip")).error);
assert(
  (
    await run(
      'import subprocess\nsubprocess.run(["other"],capture_output=True,text=True)',
      {},
      "child",
    )
  ).error,
);
assert((await run("import tomli_w")).error);
assert((await run("import tkinter")).error);
assert.equal((await run("count = 3\ncount + 2", {}, "console")).output, "5");
assert.equal((await run("count = 3\ncount + 2")).output, "");
console.log(
  "PASS desktop exercise isolation, console echo, Tkinter controls, retries and fresh previews",
);
