// Read-only validation of the public record and the day-to-day handoff rules.
import assert from "node:assert/strict";
import { readFileSync, realpathSync, statSync } from "node:fs";
import { sep } from "node:path";
import { buildStudy } from "./study.mjs";

const json = (file) =>
  JSON.parse(readFileSync(new URL(file, import.meta.url), "utf8"));
const course = json("../course.json");
const categories = json("categories.json");
const ledger = json("ledger.json");
const study = buildStudy(course, categories, ledger);
const root = realpathSync(new URL("../", import.meta.url)) + sep;
const ids = (records) => records.map((r) => r.id).sort();

// Check every live source and both views of each investigation. The ledger can
// grow without hard-coding the number of days or questions already recorded.
assert.equal(study.days.length, 30);
assert.equal(study.topics.length, 30);
const events = ledger.flatMap((d) =>
  d.events.map((e) => ({ ...e, day: d.day })),
);
const pending = new Map();
for (const [i, d] of study.days.entries()) {
  assert.equal(d.day, i + 1);
  assert.equal(d.date, course.days[i].date);
  const row = ledger[i];
  if (!row) {
    assert.equal(d.state, "upcoming");
    assert.equal(d.priority, null);
    assert.equal(d.events.length, 0);
    continue;
  }
  assert.equal(d.state, row.state);
  assert.deepEqual(ids(d.events), ids(row.events));
  for (const event of d.events) {
    const file = realpathSync(
      new URL(event.source, new URL("../", import.meta.url)),
    );
    assert(
      file.startsWith(root) && statSync(file).isFile(),
      event.id + " source",
    );
  }
  for (const issue of row.open) pending.set(issue.id, issue);
  for (const closed of row.close) assert(pending.delete(closed.id), closed.id);
  assert.deepEqual(ids(d.open), [...pending.keys()].sort());
  if (pending.size)
    assert(pending.has(d.priority?.id), "Missing active priority");
  else assert.equal(d.priority, null);
}
assert.deepEqual(ids(study.topics), ids(categories));
for (const topic of study.topics) {
  const tagged = (record) => record.categories.includes(topic.id);
  const stamps = (records) => records.map((e) => e.day + "/" + e.id).sort();
  assert.deepEqual(stamps(topic.events), stamps(events.filter(tagged)));
  assert.deepEqual(ids(topic.open), ids([...pending.values()].filter(tagged)));
}

// Synthetic days are kept in memory. Start with two open issues and prioritize
// the second. A gap without evidence must preserve both and their priority.
const id = (n, type, k = 1) =>
  "D" + String(n).padStart(2, "0") + "-" + type + String(k).padStart(2, "0");
function row(n, state = "reviewed") {
  return {
    day: n,
    date: course.days[n - 1].date,
    state,
    summary:
      state === "no-evidence" ? "No evidence." : "Reviewed a new example.",
    events:
      state === "no-evidence"
        ? []
        : [
            {
              id: id(n, "E"),
              categories: [1, 2],
              kind: "observation",
              finding: "The two rules predict different outputs.",
              source: "journal.md",
              limit: "One example cannot establish transfer.",
            },
          ],
    open: [],
    close: [],
    next: null,
  };
}
const issue = (n, k) => ({
  id: id(n, "Q", k),
  categories: [k],
  question: "Which rule applies to example " + n + "." + k + "?",
  test: "Trace the values before the comparison.",
  criterion: "Both predictions match the verified key.",
});
const close = (issueId, n) => ({
  id: issueId,
  evidence: id(n, "E"),
  outcome: "Both values matched on the new example.",
});

const demo = [
  row(1),
  row(2, "no-evidence"),
  row(3),
  row(4),
  row(5),
  row(6, "in-progress"),
];
const [a, b, c] = [issue(1, 1), issue(1, 2), issue(3, 1)];
demo[0].open.push(a, b);
demo[0].next = b.id;
demo[2].open.push(c);
demo[3].close.push(close(b.id, 4));
demo[4].close.push(close(a.id, 5));
demo[5].close.push(close(c.id, 6));

const run = (rows) => buildStudy(course, categories, structuredClone(rows));
const { days } = run(demo);
const expected = [[a, b], [a, b], [a, b, c], [a, c], [c], []];
const priorities = [b, b, b, a, c, null];
for (const [i, issues] of expected.entries()) {
  assert.deepEqual(ids(days[i].open), ids(issues));
  assert.equal(days[i].priority?.id ?? null, priorities[i]?.id ?? null);
  // Later closures must not retroactively alter prior handoffs.
  const prefix = run(demo.slice(0, i + 1));
  assert.deepEqual(ids(prefix.days[i].open), ids(issues));
  assert.deepEqual(
    ids(prefix.topics.find((t) => t.id === 1).open),
    ids(issues.filter((q) => q.categories.includes(1))),
  );
  assert.equal(prefix.days[i + 1].state, "upcoming");
  assert.equal(prefix.days[i + 1].priority, null);
}
const full = [
  demo[0],
  ...Array.from({ length: 29 }, (_, i) => row(i + 2, "no-evidence")),
];
const last = run(full).days[29];
assert.equal(last.date, course.days[29].date);
assert.equal(last.priority.id, b.id);
assert.deepEqual(ids(last.open), ids([a, b]));
const unresolved = structuredClone(demo.slice(0, 4));
unresolved[3].events[0].kind = "inconclusive";
unresolved[3].close = [];
const afterUncertainty = run(unresolved).days[3];
assert.equal(afterUncertainty.priority.id, b.id);
assert.deepEqual(ids(afterUncertainty.open), ids([a, b, c]));

function reject(reason, mutate) {
  const rows = structuredClone(demo);
  const topics = structuredClone(categories);
  mutate(rows, topics);
  assert.throws(() => buildStudy(course, topics, rows), reason);
}
reject("missing day", (rows) => rows.splice(1, 1));
reject("duplicate day", (rows) => rows.splice(1, 0, row(1)));
reject("wrong date", (rows) => {
  rows[1].date = rows[0].date;
});
reject("unfinished earlier day", (rows) => {
  rows[0].state = "in-progress";
});
reject("duplicate category", (_, topics) => {
  topics[1].id = topics[0].id;
});
reject("unknown event category", ([d]) => {
  d.events[0].categories = [31];
});
reject("unknown issue category", ([d]) => {
  d.open[0].categories = [0];
});
reject("duplicate event tags", ([d]) => {
  d.events[0].categories = [1, 1];
});
reject("source outside the curriculum", ([d]) => {
  d.events[0].source = "../unrelated.md";
});
reject("unexpected private field", ([d]) => {
  d.events[0].rawResponse = "Synthetic example";
});
reject("duplicate event", ([d]) => d.events.push(structuredClone(d.events[0])));
reject("duplicate issue", ([d]) => d.open.push(structuredClone(d.open[0])));
reject("priority not yet opened", ([d]) => {
  d.next = c.id;
});
reject("closed priority", (rows) => {
  rows[3].next = b.id;
});
reject("missing closure target", (rows) => {
  rows[3].close[0].id = "D01-Q09";
});
reject("missing evidence", (rows) => {
  rows[3].close[0].evidence = "D04-E09";
});
reject("future evidence", (rows) => {
  rows[3].close[0].evidence = "D05-E01";
});
reject("earlier evidence reused on closing day", (rows) => {
  rows[3].close[0].evidence = "D03-E01";
});
reject("inconclusive finding cannot close a question", (rows) => {
  rows[3].events[0].kind = "inconclusive";
});
reject("closure requires a shared category", (rows) => {
  rows[3].events[0].categories = [1, 3];
});
reject("reviewed date requires evidence", (rows) => {
  rows[1].state = "reviewed";
});
reject("already closed", (rows) => rows[4].close.push(close(b.id, 5)));
reject("evidence on a no-evidence day", (rows) => {
  rows[1].events = row(2).events;
});
reject("closure without evidence", (rows) => {
  rows[1].close.push(close(b.id, 1));
  rows[3].close = [];
});
console.log(
  "Research checks passed for 30 dates, 30 topics, evidence links and handoffs.",
);
await import("./measurement-check.mjs");
