import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import config from "../course/catalog.json" with { type: "json" };
import { catalog, indexCatalog } from "../course/catalog.ts";
import { sequence } from "../course/stack.ts";
import { metrics } from "../course/residency/plan.ts";
import { readFileSync } from "node:fs";

const read = (name) =>
  JSON.parse(
    readFileSync(new URL("../course/" + name + ".json", import.meta.url)),
  );
const subjects = read("content");
const banks = [
  read("studio"),
  read("warm"),
  read("practicals"),
  [...read("applied"), ...read("advanced")],
  read("residency/tickets"),
];
const path = sequence(subjects, ...banks);
assert.deepEqual(
  path.filter((n) => n.build).map((n) => n.id),
  catalog.projects,
);
assert.deepEqual(
  path.filter((n) => n.independent).map((n) => n.id),
  catalog.inventions,
);
for (const [i, s] of subjects.entries()) {
  assert.equal(s.id, i + 1);
  assert.equal(s.stage, catalog.stageFor(s.id));
  assert.equal(
    s.lessons.filter((l) => !l.addition).length,
    catalog.subjects[i].baseLessons,
  );
  assert.equal(!!s.capstone, catalog.ends.includes(s.id));
}

// Compatibility snapshot of 2faa9a7. New subjects may append freely. A change
// inside the issued sequence requires an explicit check of existing credit.
const issued = path.slice(0, 2162);
const lessons = issued.filter((n) => n.flow.phase === "learn");
assert.equal(
  new Set(lessons.map((n) => n.si + "/" + n.flow.chapter)).size,
  145,
);
assert.equal(
  createHash("sha256")
    .update(JSON.stringify(issued.map((n) => [n.id, n.xp])))
    .digest("hex"),
  "1884ff5084077e3b8a2a603d3821faded0f7060a6c33bd7a9b6c9a144c83f936",
  "Previously issued checkpoint IDs, order or XP changed",
);
assert.deepEqual(
  metrics(issued, {}).map(({ possible, core }) => [possible, core]),
  [
    [15, 339],
    [25, 647],
    [20, 514],
    [21, 535],
    [55, 243],
    [17, 248],
  ],
);

// Appending a stage must derive new project IDs and reserve cumulative replay
// for the new final capstone. This fixture never changes the real course.
const next = structuredClone(config);
const id = catalog.count + 1;
next.subjects.push({ id, baseLessons: 5, areas: ["ai", "research"] });
next.stages.push({
  name: "Extension",
  goal: "Test an extension",
  through: id,
  ontology: [],
});
const extended = indexCatalog(next);
assert.equal(extended.stageFor(id), catalog.stages.length);
assert.deepEqual(extended.projects, [
  ...catalog.projects,
  id + "-project-0",
  id + "-cap-0",
]);
assert.deepEqual(extended.replayIds(id + "-project-0"), []);
assert.deepEqual(extended.replayIds(catalog.finalCapstone), [
  catalog.inventions.at(-1),
]);
assert.deepEqual(extended.replayIds(id + "-cap-0"), [
  ...catalog.inventions,
  id + "-invention",
]);
assert.throws(() => catalog.stageFor(id), /Unknown subject/);

const invalid = (change, match) => {
  const broken = structuredClone(config);
  change(broken);
  assert.throws(() => indexCatalog(broken), match);
};
invalid((c) => c.subjects[1].id++, /consecutive subject/);
invalid((c) => c.stages.pop(), /last stage/);
invalid((c) => (c.stages[1].through = c.stages[0].through), /Invalid stage/);
invalid((c) => c.subjects[0].areas.push("missing"), /score areas/);
invalid((c) => (c.areas[0].paper = id), /score area/);
invalid((c) => c.researchRounds.reverse(), /research round/);
assert.throws(
  () => sequence(subjects.toReversed(), ...banks),
  /order in content/,
);
const stale = subjects.slice();
stale[0] = { ...stale[0], stage: 1 };
assert.throws(() => sequence(stale, ...banks), /Stale stage assignment/);
assert.throws(
  () => sequence(subjects, ...banks.slice(0, -1), []),
  /order in tickets/,
);
console.log(
  "PASS catalog, issued credit, scoring, validation and appended stage replay",
);
