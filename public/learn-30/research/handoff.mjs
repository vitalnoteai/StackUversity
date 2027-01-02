// Regenerate the GitHub view from the same history served to the course.
import { readFileSync, writeFileSync } from "node:fs";
import { buildStudy } from "./study.mjs";
import { existsSync } from "node:fs";
const file = (name) => new URL(name, import.meta.url);
const read = (name) => JSON.parse(readFileSync(file(name), "utf8"));
const { days, topics } = buildStudy(
  read("../course.json"),
  read("categories.json"),
  read("ledger.json"),
);
import { coverage, scheduleText } from "./coverage.mjs";
const counts = coverage(read("plan.json"), read("audits.json"), {
  days,
  topics,
});
const rows = days.filter((d) => d.state !== "upcoming");
const latest = rows.at(-1);
const pad = (n) => String(n).padStart(2, "0");
const tags = (o) => o.categories.map(pad).join(", ");
const cell = (s) => s.replaceAll("|", "&#124;");
const md = [
  "# StackUversity · 30-day intelligence study",
  "",
  "[Live study log](https://stackuversity.vitalnote-ai.com/learn-30/research/index.html) · [Teaching record](../journal.md) · [Update instructions](PROTOCOL.md) · [Daily data](ledger.json)",
  "",
  "This public log follows the teaching decisions and the evidence behind them. A category can have observations without a completed experiment. Scores, individual answers and personal interactions stay private.",
  "",
  "## Next session",
  "",
];
if (latest)
  md.push(
    "**Day " +
      pad(latest.day) +
      " · " +
      latest.date +
      " · " +
      latest.state +
      "**",
    "",
    "" + latest.summary,
    "",
  );
if (latest?.priority) {
  const q = latest.priority;
  md.push(
    "**" + q.id + " · " + q.question + "**",
    "",
    q.test,
    "",
    "**What would resolve it**",
    "",
    q.criterion,
    "",
  );
} else md.push("No pending test has been selected.", "");
md.push(
  "## Measurement audit",
  "",
  "[Design and decision rules](MEASUREMENT.md) · [Public audit](audits.json) · [Measures](plan.json)",
  "",
  counts.observed +
    "/30 topics have related records. " +
    counts.measured +
    "/30 have a verified measurement reference. " +
    counts.repeated +
    "/30 have measurements on multiple dates. " +
    counts.events +
    " unique measurement events.",
  "",
  counts.next ? scheduleText(counts.next) : "All dates reviewed.",
  "",
  "Priority gaps for an additional check · " +
    (counts.extra.map(pad).join(", ") || "None"),
  "",
  "Day 1 is retrospective. A planned test or a related record alone never counts as a measurement.",
  "",
  "| Review | Scheduled measures recorded | Other measured topics | Outstanding scheduled IDs |",
  "| --- | --- | --- | --- |",
  ...counts.dates
    .filter((d) => d.reviewed)
    .map(
      (d) =>
        "| " +
        pad(d.day) +
        " | " +
        (d.due.length ? d.met + "/" + d.due.length : "Baseline") +
        " | " +
        (d.measured - d.met) +
        " | " +
        (d.cells
          .filter((c) => c.gap && c.due)
          .map((c) => pad(c.id) + " " + c.gap)
          .join(", ") || "None") +
        " |",
    ),
  "",
  "## Unresolved questions",
  "",
  "Questions stay open across dates until a later entry links to evidence.",
  "",
);
for (const q of latest?.open || [])
  md.push(
    "- **" + q.id + "** · " + q.question + " (categories " + tags(q) + ")",
  );
if (!latest?.open.length) md.push("None recorded.");
md.push(
  "",
  "## Daily handoffs",
  "",
  "| Day | Review | Findings | Pending | Next priority |",
  "| --- | --- | --- | --- | --- |",
);
for (const d of rows)
  md.push(
    "| [Day " +
      pad(d.day) +
      "](#day-" +
      pad(d.day) +
      ") | " +
      d.state +
      " | " +
      d.events.length +
      " | " +
      d.open.length +
      " | " +
      (d.priority?.id ?? "None") +
      " |",
  );
md.push(
  "",
  "## The 30 research questions",
  "",
  "Items can cite the same observation. Counts show linked records, not independent trials.",
  "",
);
for (const t of topics) {
  if (t.id % 5 === 1)
    md.push(
      "### " + t.group,
      "",
      "| ID | Investigation | Evidence to collect | Records | Measured days | Open |",
      "| --- | --- | --- | --- | --- | --- |",
    );
  md.push(
    "| " +
      pad(t.id) +
      " | " +
      cell(t.title) +
      " | " +
      cell(t.measure) +
      " | " +
      t.events.length +
      " | " +
      (counts.topics[t.id - 1].days.map(pad).join(", ") || "None") +
      " | " +
      t.open.length +
      " |",
  );
  if (t.id % 5 === 0) md.push("");
}
md.push(
  "## Dated evidence",
  "",
  "Most recent first. Later resolutions leave earlier snapshots intact.",
  "",
);
for (const d of rows.slice().reverse()) {
  md.push(
    "### Day " + pad(d.day),
    "",
    d.date + " · " + d.state,
    "",
    d.summary,
    "",
  );
  for (const e of d.events) {
    if (!existsSync(file("../" + e.source)))
      throw Error("Missing source for " + e.id);
    md.push(
      "**" + e.id + " · " + e.kind + " · " + tags(e) + "**",
      "",
      e.finding + " [Source](../" + e.source + ")",
      "",
      "*Limit.* " + e.limit,
      "",
    );
  }
  for (const c of d.close)
    md.push(
      "**Resolved " + c.id + " with " + c.evidence + "** · " + c.outcome,
      "",
    );
  for (const q of d.open.filter((x) => x.id.startsWith("D" + pad(d.day) + "-")))
    md.push(
      "**Opened " + q.id + "** · " + q.question,
      "",
      q.test,
      "",
      q.criterion,
      "",
    );
  md.push(
    "**Carry forward** · " +
      (d.open.map((q) => q.id).join(", ") || "None") +
      " · **Next** · " +
      (d.priority?.id ?? "None"),
    "",
  );
}
const body = md.join("\n");
if (process.argv.includes("--write")) writeFileSync(file("README.md"), body);
else if (readFileSync(file("README.md"), "utf8") !== body)
  throw Error(
    "Regenerate the study handoff with node public/learn-30/research/handoff.mjs --write",
  );
console.log(
  "Checked " +
    topics.length +
    " categories, " +
    rows.length +
    " dated entries, " +
    (latest?.open.length ?? 0) +
    " open questions.",
);
