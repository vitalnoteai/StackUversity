import assert from "node:assert/strict";
import fs from "node:fs";
import { basics, introId } from "../course/basics.ts";
import { reviews } from "../course/engine.ts";
import {
  course,
  tracks,
  prerequisites,
  toolIndex,
  status,
  matches,
  compilePath,
} from "../course/practical/index.ts";
import { tools } from "../course/practical/model.ts";
import { personalize, notes } from "../course/practical/handoff.ts";
import { projectFiles } from "../course/practical/portable.ts";
import capstone from "./practical/capstone.json" with { type: "json" };

// Keep the agreed scope independent of the runtime catalog. A label, a
// reference link or use in a final project is insufficient on its own.
const scope = [
  [
    "Python",
    "Visual Studio Code",
    "Terminal",
    "Windows",
    "PowerShell",
    "Linux",
    "Bash",
    "macOS",
    "venv",
    "pip",
    "pytest",
    "Git",
    "GitHub",
  ],
  ["Figma", "HTML", "CSS", "Chrome DevTools", "JavaScript", "Vercel"],
  [
    "Jira",
    "Node.js",
    "npm",
    "TypeScript",
    "React",
    "Tailwind CSS",
    "Vitest",
    "Playwright",
  ],
  [
    "SQL",
    "SQLite",
    "PostgreSQL",
    "REST",
    "FastAPI",
    "Postman",
    "Docker",
    "Docker Compose",
    "Java",
    "C",
    "C++",
  ],
  ["Next.js", "Supabase", "OAuth 2.0", "Redis", "GitHub Actions", "Railway"],
  ["Express", "Jest", "GraphQL", "Stripe"],
  ["WebSockets", "MongoDB", "Firebase", "PWA technologies"],
  [
    "Linear",
    "AWS",
    "Microsoft Azure",
    "Google Cloud",
    "Cloudflare",
    "Kubernetes",
  ],
  [
    "ChatGPT",
    "GitHub Copilot",
    "Cursor",
    "OpenAI Codex",
    "Claude Code",
    "Lovable",
    "Model Context Protocol",
  ],
  [],
];
assert.equal(scope.flat().length, 65);
assert.equal(toolIndex.length, 65);
assert.deepEqual(toolIndex.map((t) => t.name).sort(), scope.flat().sort());
assert.equal(tracks.length, 10);
assert.deepEqual(
  course.slice(0, 24).map((s) => s.id),
  basics.map(introId),
);
assert(course.slice(0, 24).every((n) => !n.lesson && n.tests[0].primer));
assert.equal(course[24].id, "skill-each");
assert.equal(new Set(course.map((n) => n.id)).size, course.length);
assert.deepEqual(
  tracks.flatMap((t) => t.steps),
  course,
);
for (const [i, t] of tracks.entries()) {
  assert(t.title && t.goal && t.brief && t.note);
  assert.equal(t.steps.filter((s) => s.lesson?.project).length, 1);
  const build = t.steps.at(-1);
  assert.equal(build.kind, "project");
  assert.equal(build.xp, 400);
  assert(build.lesson.project && build.lesson.lab.kind !== "workbench");
  assert(prerequisites(build).length >= 3, build.title);
  for (const name of scope[i]) {
    const tool = toolIndex.find((t) => t.name === name);
    const taught = tool.steps.filter((n) => n.si === i);
    assert(
      taught.length >= 2,
      name + " needs two dedicated levels in " + t.title,
    );
    assert(
      taught.every((s) => s.kind === "level" && matches(s, name)),
      name,
    );
    assert.equal(
      new Set(taught.map((s) => s.lesson.change)).size,
      taught.length,
      name,
    );
    assert.equal(new URL(tool.doc).protocol, "https:");
    assert(tool.task && tool.evidence && tool.again);
  }
}
const keys = [];
const stored = fs
  .readdirSync("tests/practical")
  .filter((n) => n.endsWith(".json"))
  .flatMap((n) =>
    Object.keys(JSON.parse(fs.readFileSync("tests/practical/" + n))),
  );
for (const [i, node] of course.entries()) {
  assert.equal(node.ordinal, i + 1);
  if (i < 24) continue;
  const l = node.lesson;
  assert(l, node.title);
  keys.push(l.key);
  assert.equal(node.id, "skill-" + l.key);
  const previous = prerequisites(node);
  assert(
    previous.length && previous.every((n) => n.ordinal < node.ordinal),
    l.key,
  );
  assert.equal(new Set(previous).size, previous.length, l.key);
  assert.equal(node.kind, l.project ? "project" : "level");
  assert(tools[l.tool], node.title);
  assert(l.starter.length <= (l.project ? 11000 : 5500), node.title);
  for (const key of [
    "pass." + node.id,
    "draft.free.pass." + node.id + ".work",
    "draft.again.review." + node.id + "-2.work",
    "draft.guide.recall-2-" + node.id,
    "draft.lab." + node.id,
    "draft.field.practical-" + l.tool,
  ]) {
    assert(
      /^(pass|draft|review)[.a-z0-9-]{1,70}$/i.test(key),
      key + " cannot sync",
    );
  }
}
assert.deepEqual(
  keys.sort(),
  stored.sort(),
  "Every exercise under test must be reachable exactly once",
);
const first = course[24].lesson;
const unit = (lessons) => [[{ chapter: "Test", lessons }]];
assert.throws(() => compilePath(unit([first, first])), /duplicate/);
assert.throws(
  () => compilePath(unit([{ ...first, needs: ["build-product"] }])),
  /earlier/,
);

// A learner moving from the prior path keeps the primer, drafts and reviews.
const past = {
  "pass.1-start-1": { value: true, at: 1 },
  "draft.pass.1-start-1": { value: { position: 2 }, at: 1 },
};
let xp = 0;
for (const [i, n] of course.entries()) {
  const current = status(past);
  assert.equal(current.current, n);
  assert.equal(current.count, i);
  assert.equal(current.xp, xp);
  past["pass." + n.id] = { value: true, at: 2 };
  xp += n.xp;
}
assert.deepEqual(status(past), {
  count: course.length,
  completed: 10,
  practiced: 65,
  xp,
  current: undefined,
});
assert.equal(past["draft.pass.1-start-1"].value.position, 2);
const day = 86400000;
let at = 1;
const review = {
  "pass.skill-each": { value: true, at },
  "pass.skill-daily-report": { value: true, at },
};
for (const [n, delay] of [2, 5, 14].entries()) {
  at += day * delay;
  assert.equal(reviews(course, review, at - 1)[0].ready, false);
  assert.deepEqual(reviews(course, review, at), [
    { node: course[24], tries: n, due: at, ready: true },
  ]);
  review["review.skill-each-" + n] = { at, value: true };
}
assert.equal(reviews(course, review, at + 100 * day).length, 0);
assert.equal(status(review).xp, 50 + 400 + 3 * 25);

// Carry forward the learner's product, first version and test into the handoff.
const log = {};
function pass(key, source = capstone[key]) {
  log["pass.skill-" + key] = { at: 1, value: { source } };
}
const lesson = (key) => course.find((n) => n.lesson?.key === key).lesson;
pass("product-brief");
const start = personalize(lesson("release-one"), log).starter;
assert(
  start.includes("Practice Planner") &&
    start.includes("coaches") &&
    start.includes("drill"),
);
pass(
  "release-one",
  capstone["release-one"].replace("Trail List", "Practice Planner"),
);
pass("finish-test");
pass("maintainer-docs");
assert(notes(log).includes("Coaches can track practice drills."));
const product = personalize(lesson("build-product"), log);
assert.equal(product.starter, log["pass.skill-release-one"].value.source);
const files = projectFiles(
  product,
  capstone["build-product"],
  log,
  "<main>Demo</main>",
);
assert.equal(files["history/version-one.jsx"], product.starter);
assert.equal(
  files["history/duplicate-regression.test.js"],
  capstone["finish-test"],
);
assert(files["README.txt"].includes(notes(log)));
assert(!files["README.txt"].includes("pass.skill-"));
console.log(
  "PASS",
  course.length,
  "ordered checkpoints, 65 skills, 10 practical projects, progress, reviews and handoff",
);
