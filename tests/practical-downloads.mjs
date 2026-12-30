import assert from "node:assert/strict";
import fs from "node:fs";
import { unzipSync, strFromU8 } from "fflate";
import catalog from "../course/practical/tools.json" with { type: "json" };
import field from "../course/practical/field.json" with { type: "json" };

const keys = Object.keys(catalog);
assert.deepEqual(Object.keys(field).sort(), keys.sort());
const sources = new Set();
for (const key of keys) {
  const spec = field[key],
    t = catalog[key];
  assert(spec.requires && spec.files.length && spec.steps.length >= 3, key);
  assert.equal(new Set(spec.steps).size, spec.steps.length, key);
  const data = unzipSync(fs.readFileSync("public/practice/" + key + ".zip"));
  assert.deepEqual(
    Object.keys(data).sort(),
    ["README.txt", ...spec.files].sort(),
    key,
  );
  const guide = strFromU8(data["README.txt"]);
  for (const s of [t.task, spec.requires, ...spec.steps, t.evidence, t.doc])
    assert(guide.includes(s) && s.trim(), key + " guide missing " + s);
  for (const name of spec.files) {
    sources.add(name);
    assert(
      !name.includes("..") && !name.startsWith("/") && !name.startsWith("."),
      name,
    );
    const s = strFromU8(data[name]);
    assert(s.trim(), name);
    assert.equal(
      s,
      fs
        .readFileSync("examples/practical/" + name, "utf8")
        .replace(/\r\n?/g, "\n"),
      name,
    );
    if (name.endsWith(".json")) JSON.parse(s);
  }
}
console.log(
  "PASS",
  keys.length,
  "skill downloads with step-by-step guides and",
  sources.size,
  "training files",
);
