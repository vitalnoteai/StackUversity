import assert from "node:assert/strict";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { groups, path } from "../course/python/index.ts";
const locations = new Map();
for (const file of readdirSync("course/python").filter((n) =>
  n.endsWith(".ts"),
)) {
  const name = "course/python/" + file;
  for (const [i, line] of readFileSync(name, "utf8").split("\n").entries()) {
    const m = line.match(/^\s*"?key"?:\s*"([a-z0-9-]+)",/);
    if (m) locations.set(m[1], name + "#L" + (i + 1));
  }
}
const text = (s) => s.replaceAll("|", "\\|").replaceAll("\n", " ");
const rows = [
  "# Python in StackUversity",
  "",
  "Start with a single line of Python. Finish by giving a person a working app, checking what happens when they make a mistake and returning a week later to improve it. Every lesson uses **Learn → Practice → Challenge**. The two parts of Challenge are a prediction and work in the editor.",
  "",
  "## What counts as graduating",
  "",
  "Pass all 144 lessons. That includes writing programs from an empty file, repairing unfamiliar code, testing failure cases, measuring a change, coordinating asynchronous work and installing real Python packages. Reviews and XP help you keep track. They cannot replace a challenge.",
  "",
  "Choose the job for your own app in lesson 133. The example projects are for practice. The final app has one text input, a reply and a saved record. You choose the subject, the wording, the rules and the expected answers. The site supplies the form. You write the Python that makes it work.",
  "",
  "In lesson 143 your release must work from a clean installation. You can use it under **Projects** while waiting. Lesson 144 opens seven days after that pass. Make a change and keep the original behavior working. The checks establish whether your app meets its examples and the course rules. Read your explanation to another person to check that they understand it.",
  "",
  "## Using the course on a phone",
  "",
  "- Tap each part of a worked example. Run it, change one thing, and explain the result before trying the challenge.",
  "- From lesson 25 use **Expand editor** to work on one file, jump to a line, keep long lines whole, or show spaces. Closing the expanded view returns to the same lesson.",
  "- From lesson 49 **Manage practice files** lets you create, rename, import or download small text files. Run code always starts practice.py. A ZIP import shows the affected files and asks for confirmation. Only run code you trust.",
  "- If files change on another device with a lesson open, compare the copies before continuing. You can save both as a ZIP. Select any earlier files you want to keep, then confirm. For offline edits, keep a backup and let one device finish syncing before switching devices.",
  "- Practice and Challenge keep separate drafts. A later task may open a copy of your passed work. Earlier passes remain available. Choose **Profile and progress** to sync and export a backup.",
  "- Use invented data. Practice and app records sync with your account. A phone needs internet for sign-in, the first download of the Python runtime and account sync. Programs run on the device in a temporary Python environment.",
  "- Private releases use small pure Python wheels and the standard library. Download an installed version or its source ZIP in **Projects**. TestPyPI is optional and requires a separate public project. There is no public upload step in this course.",
  "",
  "## Course map",
  "",
  "Each number links to the lesson definition. The last column points to earlier lessons used in the new work.",
  "",
];
for (const group of groups) {
  const start = group.steps[0].ordinal,
    end = group.steps.at(-1).ordinal;
  rows.push(
    "### " + start + "–" + end + " · " + group.name,
    "",
    group.purpose,
    "",
    "| Lesson | Skill | What you will do | Builds on |",
    "| --- | --- | --- | --- |",
  );
  for (const n of group.steps) {
    const t = n.tests[0],
      l = t.python;
    const file = l ? locations.get(l.key) : "course/basics.ts";
    assert(file, n.id);
    const deps = l
      ? [
          ...new Set([
            ...l.needs,
            ...Object.values(l.context ?? {}),
            ...Object.values(l.from ?? {}),
            ...(l.carry ? [l.carry] : []),
          ]),
        ]
          .sort((a, b) => a - b)
          .join(", ")
      : n.ordinal === 1
        ? "Start here"
        : n.ordinal - 1;
    rows.push(
      "| [" +
        n.ordinal +
        "](" +
        file +
        ") | " +
        text(n.title) +
        " | " +
        text(t.primer.goal) +
        " | " +
        deps +
        " |",
    );
  }
  rows.push("");
}
rows.push(
  "The [earlier multi-tool curriculum](CURRICULUM.md) is available separately in **Profile and progress → Archived courses**.",
  "",
);
const map = rows.join("\n");
if (process.argv.includes("--check"))
  assert.equal(
    readFileSync("PYTHON.md", "utf8").replaceAll("\r\n", "\n"),
    map,
    "Rebuild PYTHON.md with npm run python:map",
  );
else writeFileSync("PYTHON.md", map);
console.log("Python course map matches", path.length, "lessons.");
