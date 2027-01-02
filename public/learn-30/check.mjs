import { probeSpec } from "./research/probes.mjs";
// Validate the course as data. No lesson or quiz code is executed.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const json = (path) => {
  try {
    return JSON.parse(read(path));
  } catch (error) {
    throw new Error(`${path}: ${error.message}`);
  }
};
const text = (value) => typeof value === "string" && value.trim().length > 0;
const fields = (item, names, at) => {
  for (const name of names)
    assert(text(item?.[name]), `${at}: missing or empty ${name}`);
};
const list = (values, at) => {
  assert(
    Array.isArray(values) && values.length > 0,
    `${at}: expected a nonempty list`,
  );
  return values.entries();
};

const course = json("course.json");
fields(course, ["start", "timeZone"], "course.json");
new Intl.DateTimeFormat("en", { timeZone: course.timeZone });
const date = new Date(course.start + "T00:00:00Z");
assert(
  Number.isFinite(date.getTime()) &&
    date.toISOString().startsWith(course.start + "T"),
  "Invalid start date",
);
assert(
  Array.isArray(course.days) && course.days.length === 30,
  "Expected 30 days",
);

let ready = 0,
  questions = 0,
  steps = 0;
const ids = new Set();
for (const [i, day] of course.days.entries()) {
  const number = String(i + 1).padStart(2, "0");
  const dir = "days/" + number;
  assert.equal(
    day?.date,
    date.toISOString().slice(0, 10),
    `${dir}: expected consecutive dates`,
  );
  date.setUTCDate(date.getUTCDate() + 1);
  assert(
    ["ready", "open", "no-evidence"].includes(day.status),
    `${dir}: invalid status`,
  );
  if (day.status !== "ready") continue;
  ready++;
  fields(day, ["title", "focus"], dir);
  assert(
    Number.isSafeInteger(day.revision) && day.revision > 0,
    `${dir}: invalid revision`,
  );
  assert(text(read(dir + "/lesson.md")), `${dir}: empty lesson`);

  const quiz = dir + "/quiz.json";
  for (const [index, q] of list(json(quiz), quiz)) {
    const at = `${quiz} question ${index + 1}`;
    fields(q, ["id", "term", "question", "hint"], at);
    assert(
      q.id.startsWith(number + "-") &&
        /^\d\d-(0[1-9]|[1-9]\d+)$/.test(q.id) &&
        !ids.has(q.id),
      `${at}: invalid or duplicate ID ${q.id}`,
    );
    ids.add(q.id);
    assert(
      typeof q.code === "string",
      `${at}: code must be a string, possibly empty`,
    );
    for (const name of ["choices", "feedback"]) {
      const values = q[name];
      assert(
        Array.isArray(values) && values.length === 4 && values.every(text),
        `${at}: expected four ${name} entries`,
      );
    }
    assert(
      new Set(q.choices.map((s) => s.trim())).size === 4,
      `${at}: duplicate choices`,
    );
    assert(
      Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4,
      `${at}: answer must be 0–3`,
    );
    questions++;
  }

  const path = dir + "/trace.json";
  const trace = json(path);
  fields(trace, ["title", "prompt", "code"], path);
  if (trace.pairs !== undefined) {
    const seen = new Set();
    for (const [j, pair] of list(trace.pairs, path)) {
      probeSpec(pair);
      const at = path + " pair " + (j + 1);
      fields(pair, ["id", "title", "prompt"], at);
      assert(/^D[0-9]{2}-Q[0-9]{2}$/.test(pair.id) && !seen.has(pair.id), at);
      seen.add(pair.id);
      assert(
        Array.isArray(pair.fields) &&
          pair.fields.length &&
          pair.fields.every(text),
        at,
      );
      assert(Array.isArray(pair.cases) && pair.cases.length === 2, at);
      for (const c of pair.cases) {
        fields(c, ["code"], at);
        for (const key of ["answer", "why"])
          assert(
            Array.isArray(c[key]) &&
              c[key].length === pair.fields.length &&
              c[key].every(text),
            at,
          );
        assert(
          c.answer.every((v) => /^[A-Za-z0-9_]{1,16}$/.test(v)),
          at,
        );
        if (pair.supplyCount)
          assert(
            pair.fields.length === 4 &&
              /^packets = [0-9]+\npackets = packets [+-] [0-9]+\nprint\(packets\)/.test(
                c.code,
              ),
            at,
          );
      }
    }
  }
  const lines = trace.code.split("\n");
  for (const [index, step] of list(trace.steps, path)) {
    const at = `${path} step ${index + 1}`;
    fields(step, ["ask", "answer", "why"], at);
    assert(
      Number.isInteger(step.line) && text(lines[step.line - 1]),
      `${at}: expected a nonblank 1-based code line`,
    );
    assert(
      step.answer === step.answer.trim() &&
        step.answer.length <= 100 &&
        !/[\r\n]/.test(step.answer),
      `${at}: answer must fit the single-line, 100-character input`,
    );
    steps++;
  }
}
console.log(
  `Validated 30 dates, ${ready} ready, ${questions} questions, ${steps} trace steps.`,
);

// Rebuild the public record in memory and reject a stale repository summary.
await import("./research/check.mjs");
await import("./research/handoff.mjs");
await import("./research/metrics-check.mjs");
await import("./research/recovery-check.mjs");
await import("./research/receipt-check.mjs");
await import("./days/02/check.mjs");
