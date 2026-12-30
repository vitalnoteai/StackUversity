import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { problem } from "../course/engine.ts";
import { path, groups } from "../course/python/index.ts";
import {
  evidence,
  fragments,
  probes,
  relatedPart,
  scripts,
  sourceLines,
  topics,
} from "../course/python/teaching.ts";
import {
  firstDifference,
  matchesDiagnostic,
  readFailure,
} from "../course/python/feedback.ts";
import marks from "../course/python/teaching/marks.json" with { type: "json" };

// Teaching Python 1.0.0 (2026-12-30), pp. 2–7. Snapshot only the public
// course contract at f7061f3506fd33ff330ac5489676029ee6a7694b. A teaching
// edit must not silently change quizzes, starter files or challenge tests.
const baseline = path.map(({ id, ordinal, title, tests: [t] }) => [
  id,
  ordinal,
  title,
  t.primer,
  Array.from({ length: 7 }, (_, i) => problem(t, i)),
  t.python?.checks,
]);
assert.equal(
  createHash("sha256").update(JSON.stringify(baseline)).digest("hex"),
  "98d98d3ef33c0ccbb10febcdbe646e8e0ef00034aa74b9c3e4d9ffbe983b78f8",
);
assert.equal(path.length, 200);
assert.equal(topics.length, 15);
assert.deepEqual(
  groups.map((g) => g.steps[0].ordinal),
  [1, 25, 41, 45, 64, 78, 95, 100, 117, 123, 137, 142, 156, 172, 188],
);
assert.equal(marks.length, 11);
assert.deepEqual(
  Object.keys(scripts),
  path.map((n) => n.id),
);
const totals = {
  fragments: 0,
  steps: 0,
  Display: 0,
  Result: 0,
  Raise: 0,
  Observe: 0,
  extra: 0,
  separate: 0,
};
let page = 7;
const nonempty = (v, where) =>
  assert.ok(typeof v === "string" && v.trim(), where);
for (const {
  id,
  ordinal,
  tests: [l],
} of path) {
  const s = scripts[id],
    b = l.primer;
  assert.equal(s.number, ordinal, id);
  assert.ok(Number.isInteger(s.page) && s.page > page && s.page <= 924, id);
  page = s.page;
  assert.doesNotMatch(
    JSON.stringify(s),
    /ENGINEERING ONLY|REFERENCE SUBMISSION|["'](?:solutions?|fixtures?)["']:/i,
    id,
  );
  for (const key of [
    "topic",
    "when",
    "explain",
    "fault",
    "repair",
    "predictWhy",
    "hint",
    "diagnostic",
    "success",
    "transfer",
    "answer",
  ])
    nonempty(s[key], id + " " + key);
  for (const part of s.before) nonempty(part, id);
  assert.equal(s.before.length, 2);
  assert.equal(s.review.length > 0, ordinal > 1);
  assert.equal(new Set(s.review).size, s.review.length, id);
  for (const n of s.review)
    assert(Number.isInteger(n) && n >= 1 && n < ordinal, id + " review " + n);
  assert.equal(s.reading.length, 2);
  nonempty(s.reading[0], id);
  const url = new URL(s.reading[1]);
  assert.equal(url.protocol, "https:");
  assert(
    [
      "runestone.academy",
      "docs.python.org",
      "inventwithpython.com",
      "third-bit.com",
      "allendowney.github.io",
      "packaging.python.org",
    ].includes(url.hostname),
    id,
  );
  const parts = fragments(b);
  assert.equal(parts.map((p) => p.value).join(""), l.demo, id);
  for (const part of parts) {
    assert(part.value.length > 0);
    nonempty(part.title, id);
    nonempty(part.meaning, id);
    assert.match(part.label, /^Lines? \d+(?:–\d+)?$/);
  }
  totals.fragments += parts.length;
  const lines = l.demo.split("\n");
  assert(s.steps.length > 0, id);
  for (const step of s.steps) {
    assert.equal(step.length, 4);
    for (const value of step) nonempty(value, id);
    const select = sourceLines(step[0]);
    assert(
      select.length && select.some((n) => lines[n - 1]?.trim()),
      id + " " + step[0],
    );
    assert(
      select.every((n) => Number.isInteger(n) && n > 0 && n <= lines.length),
      id + " " + step[0],
    );
    totals.steps++;
  }
  if (s.extra) {
    for (const key of ["title", "code", "prompt", "reason", "output"])
      nonempty(s.extra[key], id + " extra " + key);
    totals.extra++;
  }
  if (s.separate) totals.separate++;
  if (l.python?.uses?.length) nonempty(s.method, id + " technique");
  const checks = probes(l);
  assert.equal(checks.length, s.cases.length, id);
  assert.ok(checks.length);
  for (const [i, probe] of checks.entries()) {
    const note = s.cases[i],
      at = id + " case " + (i + 1);
    const expected = probe.raises
      ? "Raise"
      : probe.observation
        ? "Observe"
        : probe.call
          ? "Result"
          : "Display";
    assert.equal(note.channel, expected, at);
    totals[expected]++;
    nonempty(note.reason, at);
    const { action, code, files, target } = evidence(probe, note);
    assert(action || code || files.length, at);
    nonempty(target, at);
    if (expected === "Raise") {
      assert(target.includes(probe.raises));
      if (probe.message) assert(target.includes(probe.message));
    }
    if (expected === "Display")
      assert.equal(target, probe.want || "(no printed lines)", at);
  }
}

assert.deepEqual(totals, {
  fragments: 749,
  steps: 716,
  Display: 99,
  Result: 521,
  Raise: 47,
  Observe: 32,
  extra: 17,
  separate: 20,
});
assert.equal(relatedPart(path[26].tests[0].primer, "for sold in sales"), 2);
assert.equal(
  relatedPart(path[26].tests[0].primer, "    print(openings(seats, sold))"),
  3,
);
assert.deepEqual(firstDifference("🍎\nRoom 7", "🍎\nRoom7"), {
  index: 6,
  line: 2,
  column: 5,
  expected: "space",
  actual: "7",
});
assert.equal(firstDifference("ok", "ok"), undefined);
assert.equal(firstDifference("x\n", "x").actual, "end of text");
assert.equal(firstDifference("a", "A").actual, "A");
assert.equal(readFailure("PASS", 4), undefined);
assert.equal(readFailure("PY_CHECK {}", 4), undefined);
const issue = {
  index: 0,
  kind: "value",
  message: "Result differs",
  actual: "5\n5",
};
assert.deepEqual(readFailure("PY_CHECK " + JSON.stringify(issue), 4), issue);
assert.equal(
  readFailure("PY_CHECK " + JSON.stringify({ ...issue, index: 4 }), 4),
  undefined,
);
assert(matchesDiagnostic(27, issue, "print(openings(seats,sales[0]))"));
assert(
  !matchesDiagnostic(
    27,
    { index: 0, kind: "error", message: "SyntaxError on line 4" },
    "sales[0]",
  ),
);
// A diagnostic should be specific to the failing case and its symptom.
for (const {
  ordinal,
  tests: [lab],
} of path) {
  assert(
    !matchesDiagnostic(
      ordinal,
      {
        index: 0,
        kind: "error",
        message: "RuntimeError on line 1 in challenge.py. Unrelated problem",
      },
      lab.primer.starter,
    ),
    "unrelated failure in " + ordinal,
  );
}
assert(!matchesDiagnostic(27, issue, "for n in sales:\n    print(5)"));
assert(!matchesDiagnostic(26, { ...issue, index: 1, actual: "17" }, ""));
assert(matchesDiagnostic(48, { ...issue, actual: "True" }, ""));
assert(!matchesDiagnostic(48, { ...issue, index: 1, actual: "True" }, ""));
assert(
  !matchesDiagnostic(
    64,
    { index: 0, kind: "error", message: "OSError in /tmp/other.py" },
    "",
  ),
);
assert(
  !matchesDiagnostic(
    197,
    {
      index: 0,
      kind: "error",
      message: "AssertionError. Use your own title and start the window.",
    },
    "",
  ),
);
console.log(
  "PASS teaching edition · 200 pinned lessons, 749 fragments, 716 steps, 699 explained checks and 17 extra examples",
);
