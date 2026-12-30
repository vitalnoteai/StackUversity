import type { Log } from "../engine.ts";
import type { Lesson } from "./model.ts";

function submitted(log: Log, key: string): unknown {
  return log["pass.skill-" + key]?.value?.source;
}

function record(log: Log, key: string) {
  const source = submitted(log, key);
  return Array.isArray(source) && source.every((x) => typeof x === "string")
    ? (source as string[])
    : [];
}

export function personalize(lesson: Lesson, log: Log) {
  if (!["release-one", "build-product"].includes(lesson.key)) return lesson;
  const original = submitted(log, "release-one");
  if (
    lesson.key === "build-product" &&
    typeof original === "string" &&
    original.trim() &&
    original.length <= 11000
  ) {
    return { ...lesson, starter: original };
  }
  const [name, audience, entity] = record(log, "product-brief");
  if (!name || !audience || !entity) return lesson;
  // The brief is plain user data. Insert escaped literals only in the sandbox editor.
  const product = JSON.stringify({ name, audience, record: entity }).replaceAll(
    "<",
    "\\u003c",
  );
  return {
    ...lesson,
    starter: lesson.starter.replace(
      /^const product = .*$/m,
      () => "const product = " + product + ";",
    ),
  };
}

export function notes(log: Log) {
  const [name, audience, recordName, one, two, check] = record(
    log,
    "product-brief",
  );
  const [goal, launch, steps, expected, limit] = record(log, "maintainer-docs");
  return [
    ...(name
      ? [
          "Product — " + name,
          "For — " + audience,
          "One record — " + recordName,
          "Examples — " + one + " and " + two,
          "Check — " + check,
        ]
      : []),
    ...(goal
      ? [
          "Purpose — " + goal,
          "Launch — " + launch,
          "To reproduce — " + steps,
          "Expected — " + expected,
          "Limitation — " + limit,
        ]
      : []),
  ].join("\n");
}

export function projectReadme(l: Lesson, log: Log) {
  if (l.lab.kind === "workbench") throw Error("A project must be runnable");
  const python = l.lab.kind === "python";
  const personal = l.key === "build-product" ? notes(log) : "";
  return [
    l.title,
    "",
    l.goal,
    "",
    "Run your project",
    python
      ? "Use Python 3 in this folder. Run python daily-report.py and open open.txt. Change the sample tasks.csv and run again. Back up any earlier open.txt you want to keep."
      : "Extract this folder and open index.html in a modern browser. The page runs locally with no account. Your original source is included. The demo is a snapshot of this submission. Editing the separate source does not rebuild the snapshot.",
    ...(python || l.lab.kind === "html"
      ? []
      : [
          "The demo stores its data in memory. Refreshing the page starts a new session. External services, purchases and identities use test data.",
        ]),
    "",
    l.change,
    "",
    ...(personal ? ["Project brief and handoff", personal, ""] : []),
    "Behavior checked in the lab",
    ...l.lab.cases.map(
      (c, i) =>
        i + 1 + ". " + (c.label || "Expected " + (c.want || "empty result")),
    ),
    "",
    "These checks cover the local project. A live deployment, external accounts and production readiness require separate verification.",
    "",
  ].join("\n");
}
