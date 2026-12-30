import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
import {
  course,
  tracks,
  toolIndex,
  prerequisites,
} from "../course/practical/index.ts";
import { tools } from "../course/practical/model.ts";

const locations = new Map();
for (const file of readdirSync("course/practical").filter((f) =>
  f.endsWith(".ts"),
)) {
  const name = "course/practical/" + file;
  const lines = readFileSync(name, "utf8").split("\n");
  for (const [i, line] of lines.entries()) {
    const key = line.match(/^\s*"?key"?:\s*"([a-z0-9-]+)",/);
    if (key) locations.set(key[1], name + "#L" + (i + 1));
  }
}
const link = (n) => {
  const target = n.lesson ? locations.get(n.lesson.key) : "course/basics.ts";
  assert(target, n.id);
  return "[" + n.ordinal + "](" + target + ")";
};
const txt = (s) =>
  s
    .replaceAll("|", "\\|")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\n", " ");
const rows = [
  "# Archived StackUversity course map",
  "",
  "The active path is [Python](PYTHON.md). This map describes the earlier multi-tool course under **Profile and progress → Archived courses**.",
  "",
  "Lessons [1–24](course/basics.ts) introduce Python. At 25, students turn a single list lookup into a loop. They see each line explained, change the example in practice, predict a different loop’s output, then repair a program that repeats the first item. The tests vary the list, including an empty list and repeated items.",
  "",
  "Every later lesson and project opens with a plain-language explanation under the goal before showing any setup, code or controls. The explanation also appears above practice and both parts of the challenge. Open **Skills** in the app to preview one. Use **Review earlier lessons** for a prerequisite without losing the current draft. The links below open the lesson definitions and their checks.",
  "",
  "## The ten projects",
  "",
  "| Course section | Levels | Build | What students do |",
  "| --- | --- | --- | --- |",
  ...tracks.map(
    (t, i) =>
      "| " +
      (i + 1) +
      ". " +
      t.title +
      " | " +
      t.steps[0].ordinal +
      "–" +
      t.steps.at(-1).ordinal +
      " | " +
      link(t.steps.at(-1)) +
      " | " +
      txt(t.goal) +
      " |",
  ),
  "",
  "## All " + toolIndex.length + " skills",
  "",
  "Each row lists the dedicated post-introduction lessons. A student must pass both checks in each lesson. Project builds are counted separately. Each skill also includes a downloadable exercise and a self-check.",
  "",
  "| Skill | Dedicated levels | What to try outside the lesson |",
  "| --- | --- | --- |",
  ...toolIndex.map(
    (t) =>
      "| [" +
      t.name +
      "](" +
      t.doc +
      ") | " +
      t.steps.map(link).join(", ") +
      " | " +
      txt(t.task) +
      " |",
  ),
  "",
  "## Every checkpoint after 24",
  "",
  "Code runs locally against sample data. Simulations use editable settings, commands or other controls. Hosted services, payment events, accounts and AI responses use training data. A passing result records in-app behavior. Live deployments and external service use require separate verification.",
  "",
];
for (const [i, t] of tracks.entries()) {
  rows.push(
    "### " + (i + 1) + ". " + t.title,
    "",
    t.note,
    "",
    "| Level | Skill | Lesson | Challenge | Earlier levels |",
    "| --- | --- | --- | --- | --- |",
  );
  for (const n of t.steps) {
    const l = n.lesson;
    if (!l) continue;
    rows.push(
      "| " +
        link(n) +
        " | " +
        tools[l.tool].name +
        (l.lab.kind === "workbench" ? " (simulation)" : "") +
        " | " +
        (l.project ? "**Project** · " : "") +
        txt(n.title) +
        " | " +
        txt(l.change) +
        " | " +
        prerequisites(n)
          .map((v) => v.ordinal)
          .join(", ") +
        " |",
    );
  }
  rows.push("");
}
const md = rows.join("\n");
if (process.argv.includes("--check")) {
  assert.equal(
    readFileSync("CURRICULUM.md", "utf8").replaceAll("\r\n", "\n"),
    md,
    "Rebuild CURRICULUM.md with npm run course:map",
  );
} else writeFileSync("CURRICULUM.md", md);
console.log(
  "Course map matches " +
    course.length +
    " levels and " +
    toolIndex.length +
    " skills.",
);
