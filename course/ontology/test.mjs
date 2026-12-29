import assert from "node:assert/strict";
import fs from "node:fs";
import { loadPyodide } from "pyodide";
import { sample, faults } from "./fixtures.mjs";
import { files, checkpoint } from "./exercise.ts";
import { graphCases } from "./checks.ts";
import { assignmentProgram } from "./verify.ts";
const py = await loadPyodide({ jsglobals: {} });
py.unpackArchive(
  new Uint8Array(fs.readFileSync("public/ontology.zip")),
  "zip",
  { extractDir: "/semantic" },
);
py.runPython("import sys\nsys.path.insert(0,'/semantic')");
const log = {};
function test(f, code, full = false, preview = false) {
  py.globals.set(
    "trusted",
    assignmentProgram(f, code, full ? log : {}, full, preview),
  );
  return py.runPython(
    "import contextlib,io\nwith contextlib.redirect_stdout(io.StringIO()) as c:\n    exec(trusted,{})\nc.getvalue().strip()",
  );
}
for (const [i, f] of files.entries()) {
  const preview = test(f, sample[i], false, true);
  assert(
    preview && !preview.startsWith("PASS") && !preview.startsWith(f.name),
    f.name + " " + preview,
  );
  const outcome = test(f, sample[i]);
  assert.equal(graphCases[f.name].length, 1);
  assert.equal(outcome, "PASS 1", f.name + " " + outcome);
  assert.match(test(f, sample[i], true), /^PASS \d+$/, f.name);
  if (f.name === "model.ttl") {
    assert.match(preview, /'box': \['urn:harbor:Device'\]/);
    assert.match(test(f, f.starter, false, true), /'box': \[\]/);
  }
  if (f.name === "shapes.ttl")
    assert.equal(test(f, sample[i].replace("a sh:NodeShape ; ", "")), "PASS 1");
  if (f.name === "devices.rq") {
    assert.equal(
      test(
        f,
        "SELECT ?device WHERE { VALUES ?device { <urn:mine> } }",
        false,
        true,
      ),
      "['urn:mine']",
    );
    assert.match(
      test(
        f,
        "SELECT ?device FROM <urn:outside> WHERE { ?device ?p ?o }",
        false,
        true,
      ),
      /supplied local graph/,
    );
    assert.equal(
      test(f, "# FROM this graph, list devices in service\n" + sample[i]),
      "PASS 1",
    );
    for (const clause of [
      "SELECT ?device FROM <urn:outside> WHERE { ?device ?p ?o }",
      "SELECT ?device WHERE { GRAPH ?g { ?device ?p ?o } }",
      "SELECT ?device WHERE { OPTIONAL { SERVICE <urn:outside> { ?device ?p ?o } } }",
    ])
      assert.match(test(f, clause), /supplied local graph/);
  }
  if (f.name.endsWith(".rq") && sample[i].includes("SELECT DISTINCT"))
    assert.match(
      test(f, sample[i].replace("SELECT DISTINCT", "SELECT")),
      /^PASS /,
      f.name,
    );
  assert(!test(f, f.starter).startsWith("PASS"), f.name + " accepts starter");
  const bad = sample[i].replace(...faults[i]);
  assert.notEqual(bad, sample[i]);
  assert(
    !test(f, bad, true).startsWith("PASS"),
    f.name + " missed defect in full diagnostics",
  );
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
