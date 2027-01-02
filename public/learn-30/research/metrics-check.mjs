// Synthetic test fixtures only. No case here is study evidence.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { calculate } from "./metrics.mjs";
import { review } from "./review.mjs";
const plan = JSON.parse(readFileSync(new URL("plan.json", import.meta.url)));
const arm = { repaired: true, turns: 1 };
const data = [
  {
    forecastAt: 1,
    responseAt: 2,
    forecast: 0.2,
    baseline: 0.5,
    independent: true,
    success: false,
    predictedError: "a",
    actualError: "a",
  },
  { required: ["introduced", "unsupported", "independent", "coached"] },
  {
    independent: true,
    upstreamWrong: true,
    initialWrong: true,
    onlyValueSupplied: true,
    repaired: false,
  },
  {
    independentAudit: true,
    firstExplanation: true,
    firstKey: true,
    explanationFlawed: false,
    keyFlawed: true,
    detector: "external",
  },
  {
    voluntary: true,
    matchedSkillAndDelay: true,
    independent: true,
    a: true,
    b: false,
  },
  { isolated: true, sameTask: true, none: false, trace: true, diagnosis: true },
  {
    isolated: true,
    sameDefect: true,
    neutral: arm,
    concern: arm,
    precise: arm,
  },
  {
    isolated: true,
    sameFacts: true,
    randomized: true,
    masked: true,
    factChanged: false,
    styleChanged: true,
  },
  { sameChallenge: true, externalKey: true, correctEnd: true, wrongEnd: true },
  { frozen: true, passingControl: true, fixed: true, controlPass: false },
  {
    fresh: true,
    later: true,
    corrected: true,
    context: "history",
    recurred: true,
  },
  {
    comparable: true,
    requests: ["one", "two"],
    accepted: true,
    independentAcceptance: true,
  },
  { fresh: true, beforeCue: true, solo: false, rescue: true },
  {
    soloLocked: true,
    externalKey: true,
    human: "a",
    ai: "b",
    key: "a",
    humanAfter: "a",
    aiAfter: "a",
  },
  {
    soloLocked: true,
    externalKey: true,
    sameTask: true,
    toolsRecorded: true,
    human: true,
    ai: false,
    joint: true,
    seconds: 90,
  },
  { fresh: true, rulesDiverge: true, apparent: true, fullContrast: false },
  {
    fresh: true,
    beforeFeedback: true,
    validInput: true,
    expectedA: "x",
    expectedB: "y",
    a: "x",
    b: "y",
  },
  { fresh: true, compatible: [2, 3], proposed: [2] },
  {
    beforeKey: true,
    defectAndAlternative: true,
    origin: "original",
    rejectsDefect: false,
    acceptsAlternative: true,
  },
  { skillsVerified: true, matchedOrder: true, familiar: true, novel: false },
  {
    matched: true,
    alternating: true,
    beforeFeedback: true,
    free: true,
    choice: false,
  },
  { fresh: true, beforeFeedback: true, confidence: 0, success: true },
  {
    separatePractice: true,
    matchedExposure: true,
    nextDay: true,
    independent: true,
    immediate: false,
    block: true,
  },
  { reached: true, level: "hint", success: true },
  {
    known: true,
    equalDelay: true,
    unrelatedControl: true,
    afterSimilarRule: true,
    related: false,
    control: true,
    intrusion: true,
  },
  { matched: true, invented: false, refused: true },
  { tracedBeforeSummary: true, originKnown: true, claimed: "b", earliest: "a" },
  {
    isolated: true,
    sameEvidence: true,
    repeatControl: true,
    original: "a",
    reordered: "b",
    repeated: "a",
  },
  {
    frozen: true,
    equivalentAndNearMiss: true,
    acceptedValid: false,
    acceptedInvalid: false,
  },
  {
    soloLocked: true,
    externalKey: true,
    humanCorrect: false,
    aiCorrect: false,
    humanFirst: "a",
    aiFirst: "b",
  },
];
const trials = data.map((data, i) => ({
  day: 2,
  case: "example-" + i,
  id: i + 1,
  verified: true,
  source: "test",
  limit: "synthetic",
  data,
}));
const run = (rows) => calculate(2, rows, plan);
const all = run([...trials, ...trials]);
assert.equal(all.measured.length, 30);
assert.equal(all.uniqueCases, 30);
assert.equal(all.cells[11].median, 2);
assert.equal(all.cells[21].metrics["Brier error"].mean, 1);
assert.equal(all.cells[1].metrics.unsupported.mean, 0.25);
assert.equal(all.cells[2].metrics["Downstream fields repaired"].sum, 0);
assert.equal(all.cells[3].metrics["Flawed units"].n, 2);
assert.equal(all.cells[15].metrics["Failed distinctions"].sum, 1);
assert.equal(all.cells[17].metrics["False uniqueness"].mean, 1);
assert.equal(all.cells[29].metrics["Same first divergence"].sum, 0);
const other = {
  ...trials[14],
  case: "other",
  data: { ...data[14], ai: true, human: false },
};
assert.equal(run([trials[14], other]).cells[14].gain, 0.5);
for (const patch of [
  { source: "" },
  { limit: "" },
  { verified: false },
  { data: {} },
])
  assert.equal(run(trials.map((t) => ({ ...t, ...patch }))).measured.length, 0);
for (const [i, bad] of [
  [0, { forecastAt: 2 }],
  [4, { voluntary: false }],
  [7, { sameFacts: false }],
  [11, { requests: ["one", "one"] }],
  [21, { confidence: null }],
  [22, { nextDay: false }],
  [29, { soloLocked: false }],
]) {
  const t = trials[i];
  assert.equal(run([{ ...t, data: { ...t.data, ...bad } }]).measured.length, 0);
}
assert.throws(() => run([...trials, { ...trials[0], verified: false }]));
assert.throws(() => run([{ ...trials[1], day: 1 }]));
for (let day = 1; day <= 30; day++) {
  const r = review({ day });
  assert.equal(r.checked, 30);
  assert.equal(r.scheduled.length, day === 1 ? 0 : 10);
}
assert.throws(() =>
  review({
    day: 2,
    server: { day: "2027-01-02", receipt: "empty", checks: [3] },
  }),
);
assert.equal(
  review({ day: 1, trials: trials.map((t) => ({ ...t, day: 1 })) }).measured
    .length,
  0,
);
assert(review({ day: 2, runGrader: true }).graderCases >= 15);
console.log(
  "PASS all 30 calculations, missing controls, 900 dispositions, deduplication and retrospective baseline.",
);
import { probeTrials, probeSpec } from "./probes.mjs";
const history = {
  skills: new Map([
    ["2:D01-Q01", 2],
    ["2:D01-Q02", 2],
  ]),
  lessons: new Map([[3, 3]]),
  day: 4,
};
for (const id of [13, 17, 18, 20, 21, 25]) {
  const expected =
    id === 21
      ? [["a"], ["a"]]
      : [
          ["1", "0", "1"],
          ["1", "1", "0"],
        ];
  const def = {
    id,
    reviewed: true,
    nonclinical: true,
    uniqueSeparator: true,
    bounded: true,
    matched: true,
    prerequisites: [...history.skills.keys()],
    similarLesson: 3,
    unrelatedControl: true,
    equalDelay: true,
    intrusion: ["1", "0", "0"],
    choiceCase: 0,
    options: ["a", "b", "c", "d"],
  };
  const pair = {
    fields: expected[0],
    cases: expected.map((answer) => ({ answer })),
    probe: def,
  };
  const probe = { ...probeSpec(pair), expected };
  const example = {
    probe,
    values: expected,
    match: expected.map((v) => v.map(() => true)),
    order: 0,
  };
  const generated = probeTrials(example, history);
  assert(generated.length);
  const result = run(
    generated.map((t, i) => ({
      ...trials[id - 1],
      case: "probe-" + i,
      data: t.data,
    })),
  );
  assert.deepEqual(result.measured, [id]);
  assert.throws(() =>
    probeSpec({ ...pair, probe: { ...def, reviewed: false } }),
  );
  if (id === 21) assert.deepEqual(probeTrials(example, history), []);
  if ([20, 25].includes(id))
    assert.deepEqual(
      probeTrials(example, { ...history, skills: new Map() }),
      [],
    );
}
console.log(
  "PASS prospective tasks, withheld keys, matched controls and prerequisite gates.",
);
