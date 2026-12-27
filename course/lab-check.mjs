// Use the same Python engine shipped in the app. Exercise only course-authored demos.
import { loadPyodide } from "pyodide";
import fs from "node:fs";
import assert from "node:assert/strict";
const course = JSON.parse(
  fs.readFileSync(new URL("content.json", import.meta.url)),
);
const all = course.flatMap((s) => s.lessons).filter((l) => l.runnable);
const python = await loadPyodide({ jsglobals: {} });
for (const [index, l] of all.entries()) {
  python.globals.set("program", l.demo);
  python.globals.set("folder", "/test" + index);
  const text = python.runPython(`import io, os, contextlib
os.mkdir(folder)
os.chdir(folder)
with contextlib.redirect_stdout(io.StringIO()) as log:
    exec(program, {})
log.getvalue().rstrip()`);
  assert.equal(text, l.teaching.output, l.title);
}
console.log(
  all.length,
  "editable examples match expected results under packaged Pyodide.",
);
