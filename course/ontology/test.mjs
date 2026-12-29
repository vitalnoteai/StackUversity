import assert from "node:assert/strict";
import fs from "node:fs";
import { loadPyodide } from "pyodide";
import { sample, faults } from "./fixtures.mjs";
import { files, checkpoint } from "./exercise.ts";
import { assignmentProgram } from "./verify.ts";
const py = await loadPyodide({ jsglobals: {} });
py.unpackArchive(
  new Uint8Array(fs.readFileSync("public/ontology.zip")),
  "zip",
  { extractDir: "/semantic" },
);
py.runPython("import sys\nsys.path.insert(0,'/semantic')");
const log = {};
function test(f, code) {
  py.globals.set("trusted", assignmentProgram(f, code, log));
  return py.runPython(
    "import contextlib,io\nwith contextlib.redirect_stdout(io.StringIO()) as c:\n    exec(trusted,{})\nc.getvalue().strip()",
  );
}
for (const [i, f] of files.entries()) {
  const outcome = test(f, sample[i]);
  assert.match(outcome, /^PASS \d+$/, f.name + " " + outcome);
  if (f.name.endsWith(".rq") && sample[i].includes("SELECT DISTINCT"))
    assert.match(
      test(f, sample[i].replace("SELECT DISTINCT", "SELECT")),
      /^PASS /,
      f.name,
    );
  assert(!test(f, f.starter).startsWith("PASS"), f.name + " accepts starter");
  const bad = sample[i].replace(...faults[i]);
  assert.notEqual(bad, sample[i]);
  assert(!test(f, bad).startsWith("PASS"), f.name + " missed defect");
  assert(
    !test(f, "not valid {").startsWith("PASS"),
    f.name + " accepts invalid syntax",
  );
  log["pass." + checkpoint(f)] = { at: i + 1, value: { code: sample[i] } };
  console.log(f.name, outcome, "starter, syntax and semantic errors rejected");
}

import { graphProject } from "./project.ts";
import { buildProgram } from "../projects.ts";
for (const prior of [undefined, log]) {
  const p = graphProject("Graph", "", prior);
  const testProject = () => {
    py.globals.set("appFixture", buildProgram(p, "test"));
    return py.runPython(
      "import io,contextlib\nwith contextlib.redirect_stdout(io.StringIO()) as c:\n    exec(appFixture,{})\nc.getvalue().strip()",
    );
  };
  assert.equal(testProject(), "PASS");
  p.files["records.ttl"] = "";
  assert.notEqual(testProject(), "PASS");
  console.log(
    "PASS Studio ontology project, including broken record control",
    prior ? "fork" : "worked example",
  );
}
