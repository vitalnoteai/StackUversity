import assert from "node:assert/strict";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { groups, path } from "../course/python/index.ts";
import { scripts, topics } from "../course/python/teaching.ts";
import { mastery } from "../course/python/mastery.ts";
const number = (key) => {
  const n = path.find((n) => n.id === "py-" + key);
  assert(n, "Missing skill or milestone " + key);
  return n.ordinal;
};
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
  `Pass all ${path.length} lessons. Write complete programs, repair and reorganize unfamiliar code, test failures, measure performance, coordinate work and install real Python packages. Each lesson requires its own challenge.`,
  "",
  `Choose the job for your own app in lesson ${number("app-idea")}. You choose the subject, prompt, rules and expected answers. Your app takes a text entry, responds and saves a record. Build the desktop interface in lesson ${number("personal-window")}. The phone also has a built-in form that uses the same Python rules.`,
  "",
  `In lesson ${number("app-release")} your release must work from a clean installation. You can use it under **Projects** while waiting. Lesson ${number("app-return")} opens seven days after that pass. Add a preview without changing saved records. Read your guide to another person to check whether the instructions make sense.`,
  "",
  "## Using the course on a phone",
  "",
  "- In **Learn**, start with a real task. Choose a line or symbol to see its job. The numbered review buttons open earlier examples without leaving your lesson.",
  "- In **Practice**, predict what will change and run the example. Step through the original, try the suggested edit and compare the two runs. Give the repair a try before reading its explanation.",
  "- In **Challenge**, predict the new output. Then write your own code and run the visible checks. Look at the first difference or error and try again. After passing, apply the same idea in a different setting and explain your answer.",
  "- Use **Expand editor** to work on one file, jump to a line, keep long lines whole, or show spaces. Closing the expanded view returns to the same lesson.",
  `- From lesson ${number("install-python")} **Manage practice files** lets you create, rename, import or download small text files. Run code always starts practice.py. A ZIP import shows the affected files and asks for confirmation. Only run code you trust.`,
  "- If files change on another device with a lesson open, compare the copies before continuing. You can save both as a ZIP. Select any earlier files you want to keep, then confirm. For offline edits, keep a backup and let one device finish syncing before switching devices.",
  "- Practice and Challenge keep separate drafts. A later task may open a copy of your passed work. Earlier passes remain available. Choose **Profile and progress** to sync and export a backup.",
  "- Use invented data. Practice and app records sync with your account. A phone needs internet for sign-in, the first download of the Python runtime and account sync. Programs run on the device in a temporary Python environment.",
  "- Private releases use small pure Python wheels and the standard library. Download an installed version or its source ZIP in **Projects**. TestPyPI is optional and requires a separate public project. There is no public upload step in this course.",
  "",
  "## Working on a computer",
  "",
  "Open **Try on a computer** in the relevant Practice lesson. Download the computer ZIP, extract it into a new folder, review the files and follow the included instructions for your system. In Projects, **Save desktop app ZIP** includes your Tkinter window, your rules and the code that saves a separate record on that computer.",
  "",
  "The browser runs Python locally. It checks setup commands and uses a pinned [Tomli-W wheel](https://pypi.org/project/tomli-w/1.2.0/) with an offline installer. It runs helper scripts inside the sandbox, processes pool jobs one at a time and previews the Tkinter controls used in the course. For desktop installation, actual concurrent workers and native windows, run the exercises on a computer. See [Pyodide’s desktop limitations](https://pyodide.org/en/stable/usage/wasm-constraints.html).",
  "",
  "## Where the 35 skills are taught and challenged",
  "",
  "| Skill | Lessons |",
  "| --- | --- |",
  ...mastery.map(
    ([title, keys]) =>
      "| " + title + " | " + keys.map(number).join(", ") + " |",
  ),
  "",
  "## Course map",
  "",
  "Choose a lesson number to see its executable definition. The topic links to the corresponding teaching script. The last column lists earlier skills and work used in the new lesson.",
  "",
];
for (const [part, group] of groups.entries()) {
  const start = group.steps[0].ordinal,
    end = group.steps.at(-1).ordinal;
  rows.push(
    "### " + start + "–" + end + " · " + topics[part],
    "",
    "**" + group.name + "**",
    "",
    group.purpose,
    "",
    "| Lesson | Topic | Title | What you will do | Builds on |",
    "| --- | --- | --- | --- | --- |",
  );
  for (const n of group.steps) {
    const t = n.tests[0],
      l = t.python;
    const script = scripts[n.id];
    const teaching =
      "course/python/teaching/" + String(part + 1).padStart(2, "0") + ".json";
    const line =
      readFileSync(teaching, "utf8")
        .split("\n")
        .findIndex((row) => row.startsWith('  "' + n.id + '":')) + 1;
    assert.ok(line && script, n.id);
    const file = l ? locations.get(l.key) : "course/basics.ts";
    assert(file, n.id);
    const deps = l
      ? [
          ...new Set([
            ...script.review,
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
        : script.review.join(", ");
    rows.push(
      "| [" +
        n.ordinal +
        "](" +
        file +
        ") | " +
        "[" +
        text(script.topic) +
        "](" +
        teaching +
        "#L" +
        line +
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
