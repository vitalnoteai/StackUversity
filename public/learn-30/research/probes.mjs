// Reviewed, prospective experiment descriptions come only from a course revision.
// Never copy a browser-supplied method tag into the research record.
export function probeSpec(pair) {
  const t = pair.probe;
  if (t == null) return null;
  const ok = (v) => {
    if (!v) throw Error("Invalid prediction probe " + pair.id);
  };
  ok(
    [13, 17, 18, 20, 21, 25].includes(t.id) &&
      t.reviewed === true &&
      !pair.supplyCount,
  );
  const [a, b] = pair.cases;
  const booleanKeys = () =>
    [a, b].every((c) => c.answer.every((v) => ["0", "1"].includes(v)));
  if (t.id === 13) ok(t.nonclinical === true);
  if (t.id === 17) {
    // Each code asks for a distinguishing input in a bounded domain with
    // exactly one separator, then the two predicted outputs.
    ok(
      t.uniqueSeparator === true &&
        pair.fields.length === 3 &&
        [a, b].every((c) => c.answer[1] !== c.answer[2]),
    );
  }
  if (t.id === 18) ok(t.bounded === true && booleanKeys());
  if (t.id === 20 || t.id === 25) {
    ok(
      t.matched === true &&
        Array.isArray(t.prerequisites) &&
        t.prerequisites.length >= 2 &&
        new Set(t.prerequisites).size === t.prerequisites.length &&
        t.prerequisites.every((v) => /^\d+:D\d\d-Q\d\d$/.test(v)),
    );
    if (t.id === 25)
      ok(
        t.equalDelay === true &&
          t.unrelatedControl === true &&
          typeof t.similarLesson === "number" &&
          Array.isArray(t.intrusion) &&
          t.intrusion.length === pair.fields.length &&
          t.intrusion.every((v) => typeof v === "string") &&
          t.intrusion.some((v, i) => v !== a.answer[i]),
      );
  }
  if (t.id === 21) {
    ok(
      t.matched === true &&
        [0, 1].includes(t.choiceCase) &&
        pair.fields.length === 1,
    );
    const choices = t.options;
    ok(
      Array.isArray(choices) &&
        choices.length === 4 &&
        new Set(choices).size === 4 &&
        choices.includes(pair.cases[t.choiceCase].answer[0]) &&
        choices.every((v) => /^[A-Za-z0-9_]{1,16}$/.test(v)),
    );
  }
  return t;
}
// Eligibility is checked again in the Worker. A quiz mark never establishes
// the prior free-prediction skill required for composition or interference.
export function probeTrials(e, history) {
  const t = e.probe;
  if (
    !t ||
    e.match?.length !== 2 ||
    e.match.flat().some((b) => typeof b !== "boolean")
  )
    return [];
  const [a, b] = e.match.map((row) => row.every(Boolean));
  if (t.id === 13)
    return e.order === 0
      ? [{ id: 13, data: { fresh: true, beforeCue: true, solo: a && b } }]
      : [];
  if (t.id === 17)
    return e.values.map((v, i) => ({
      id: 17,
      unit: "-run" + i,
      data: {
        fresh: true,
        beforeFeedback: true,
        expectedA: t.expected[i][1],
        expectedB: t.expected[i][2],
        a: v[1],
        b: v[2],
        validInput: v[0] === t.expected[i][0],
      },
    }));
  if (t.id === 18) {
    const positions = (v) => v.flatMap((bit, i) => (bit === "1" ? [i] : []));
    return e.values.flatMap((v, i) =>
      v.every((bit) => ["0", "1"].includes(bit))
        ? [
            {
              id: 18,
              unit: "-run" + i,
              data: {
                fresh: true,
                compatible: positions(t.expected[i]),
                proposed: positions(v),
              },
            },
          ]
        : [],
    );
  }
  if (t.id === 21) {
    if (history.lastChoice === t.choiceCase) return [];
    history.lastChoice = t.choiceCase;
    return [
      {
        id: 21,
        data: {
          matched: true,
          alternating: true,
          beforeFeedback: true,
          free: t.choiceCase ? a : b,
          choice: t.choiceCase ? b : a,
        },
      },
    ];
  }
  const prior = t.prerequisites.map((k) => history.skills.get(k));
  if (!prior.every((n) => n && n < history.day)) return [];
  if (t.id === 20)
    return [
      {
        id: 20,
        data: {
          skillsVerified: true,
          matchedOrder: true,
          familiar: a,
          novel: b,
        },
      },
    ];
  if (t.id === 25) {
    const learned = history.lessons.get(t.similarLesson);
    if (
      !learned ||
      learned >= history.day ||
      !prior.every((n) => n === prior[0] && n < learned)
    )
      return [];
    return [
      {
        id: 25,
        data: {
          known: true,
          equalDelay: true,
          unrelatedControl: true,
          afterSimilarRule: true,
          related: a,
          control: b,
          intrusion: t.intrusion.every((v, i) => v === e.values[0][i]),
        },
      },
    ];
  }
  return [];
}
