// Package only explicitly listed training files. Do not copy local project
// directories wholesale. They can contain user drafts, installations or keys.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { strToU8, zipSync } from "fflate";
import tools from "../course/practical/tools.json" with { type: "json" };
import field from "../course/practical/field.json" with { type: "json" };

const base = new URL("../examples/practical/", import.meta.url);
const dest = new URL("../public/practice/", import.meta.url);
mkdirSync(dest, { recursive: true });
for (const [key, tool] of Object.entries(tools)) {
  const { files, requires, steps } = field[key];
  const guide = [
    "StackUversity · " + tool.name,
    "",
    tool.task,
    "",
    "What you need",
    requires,
    "",
    "Extract this package to a new folder before you begin.",
    "Use fictional data in a workspace you control. Skip any action that would publish, spend money or affect a live service.",
    "Starter files may include a deliberate mistake. Make a fresh copy to try again.",
    "",
    "Included files",
    ...files,
    "",
    "Try it",
    ...steps.map((s, i) => i + 1 + ". " + s + "\n"),
    "Check your work",
    tool.evidence,
    "",
    "Reference",
    tool.doc,
    "",
    "This optional activity is self-checked. The site grades only your in-app challenges.",
    "",
  ].join("\n");
  const entries = { "README.txt": strToU8(guide) };
  for (const name of files) {
    if (
      !name.split("/").every((part) => /^[\w\[\]][\w. \[\]-]*$/.test(part)) ||
      Object.hasOwn(entries, name)
    )
      throw Error("Invalid practice file " + name);
    entries[name] = strToU8(
      readFileSync(new URL(name, base), "utf8").replace(/\r\n?/g, "\n"),
    );
  }
  const data = zipSync(entries, { level: 6, mtime: new Date(2020, 0, 1) });
  writeFileSync(new URL(key + ".zip", dest), data);
}
console.log(
  "Built " + Object.keys(tools).length + " optional exercise downloads",
);
