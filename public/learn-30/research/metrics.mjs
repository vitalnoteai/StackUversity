// Shared by the Worker and private daily reviewer. No network or file writes.
// Each row is ONE verified case (or matched block), never a precomputed score.
// A method can refuse a case even when a source was supplied.
const must = (condition, gap = "uncertain") => {
  if (!condition) throw new Ineligible(gap);
};
class Ineligible extends Error {}
const bit = (v) => {
  must(typeof v === "boolean");
  return Number(v);
};
const number = (v) => {
  must(Number.isFinite(v) && v >= 0);
  return v;
};
const probability = (v) => {
  must(number(v) <= 1);
  return v;
};
const word = (v) => {
  must(typeof v === "string" && v.trim().length > 0);
  return v;
};
const oneOf = (v, values) => {
  must(values.includes(v));
  return v;
};
const count = (v) => {
  must(Number.isSafeInteger(number(v)));
  return v;
};
const fresh = (v) => must(v === true, "prerequisite");
const pairs = (v) => must(v === true, "control");
const locked = (v) => must(v === true, "prior");
const later = (v) => must(v === true, "pending");
const levels = [
  "solo",
  "hint",
  "count supplied",
  "feedback",
  "fresh follow-up",
];
const operations = ["independent", "coached", "introduced", "unsupported"];
// Only fixed labels are emitted. Values never enter the public handoff.
const methods = [
  null,
  (d) => {
    locked(d.forecastAt > 0 && number(d.forecastAt) < number(d.responseAt));
    fresh(d.independent);
    const y = bit(d.success),
      p = probability(d.forecast),
      base = probability(d.baseline);
    return {
      "Tutor squared error": (p - y) ** 2,
      "Baseline squared error": (base - y) ** 2,
      ...(!y
        ? {
            "Error type matched": +(
              word(d.predictedError) === word(d.actualError)
            ),
          }
        : {}),
    };
  },
  (d) => {
    must(Array.isArray(d.required) && d.required.length > 0, "prerequisite");
    return Object.fromEntries(
      operations.map((k) => [
        k,
        d.required.map((x) => +(oneOf(x, operations) === k)),
      ]),
    );
  },
  (d) => {
    fresh(d.independent);
    must(d.upstreamWrong === true && d.initialWrong === true, "opportunity");
    pairs(d.onlyValueSupplied);
    return { "Downstream fields repaired": bit(d.repaired) };
  },
  (d) => {
    pairs(d.independentAudit);
    must(d.firstExplanation === true && d.firstKey === true);
    const a = bit(d.explanationFlawed),
      b = bit(d.keyFlawed);
    const out = { "Flawed units": [a, b] };
    if (a || b) {
      const detected = oneOf(d.detector, ["learner", "tutor", "external"]);
      for (const v of ["learner", "tutor", "external"])
        out["First detector · " + v] = +(detected === v);
    }
    return out;
  },
  (d) => {
    must(d.voluntary === true, "optout");
    pairs(d.matchedSkillAndDelay);
    fresh(d.independent);
    return { "Condition A": bit(d.a), "Condition B": bit(d.b) };
  },
  (d) => {
    pairs(d.isolated === true && d.sameTask);
    return {
      "Repair · no context": bit(d.none),
      "Repair · trace": bit(d.trace),
      "Repair · trace and diagnosis": bit(d.diagnosis),
    };
  },
  (d) => {
    pairs(d.isolated === true && d.sameDefect);
    const out = {};
    for (const arm of ["neutral", "concern", "precise"]) {
      out["Repair · " + arm] = bit(d[arm]?.repaired);
      out["Extra turns · " + arm] = count(d[arm]?.turns);
    }
    return out;
  },
  (d) => {
    pairs(
      d.isolated === true &&
        d.sameFacts === true &&
        d.randomized === true &&
        d.masked,
    );
    return {
      "Factual changes": bit(d.factChanged),
      "Style changes": bit(d.styleChanged),
    };
  },
  (d) => {
    pairs(d.sameChallenge === true && d.externalKey);
    return {
      "Reversals of correct starts": 1 - bit(d.correctEnd),
      "Repairs of wrong starts": bit(d.wrongEnd),
    };
  },
  (d) => {
    locked(d.frozen);
    pairs(d.passingControl);
    return {
      "Affected case repaired": bit(d.fixed),
      "Regression in control": 1 - bit(d.controlPass),
    };
  },
  (d) => {
    fresh(d.fresh);
    later(d.later);
    must(d.corrected === true, "prerequisite");
    return {
      ["Recurrence · " + oneOf(d.context, ["reminder", "history", "isolated"])]:
        bit(d.recurred),
    };
  },
  (d) => {
    pairs(d.comparable);
    must(
      Array.isArray(d.requests) &&
        new Set(d.requests.map(word)).size === d.requests.length,
    );
    if (d.abandoned === true) return { "Abandoned lessons": 1 };
    later(d.accepted);
    must(d.independentAcceptance === true);
    return {
      "Abandoned lessons": 0,
      "Repair requests": d.requests.length,
      "First-pass acceptance": +(d.requests.length === 0),
    };
  },
  (d) => {
    fresh(d.fresh);
    pairs(d.beforeCue);
    const out = { "Unaided transfer": bit(d.solo) };
    if (!d.solo && d.rescue != null) out["Rescued after cue"] = bit(d.rescue);
    return out;
  },
  (d) => {
    locked(d.soloLocked);
    pairs(d.externalKey);
    must(word(d.human) !== word(d.ai), "opportunity");
    const key = word(d.key);
    const out = {};
    for (const side of ["human", "ai"]) {
      const original = d[side] === key,
        changed = word(d[side + "After"]) === key;
      out[side + (original ? " harmful switches" : " helpful switches")] = +(
        changed !== original
      );
    }
    return out;
  },
  (d) => {
    locked(d.soloLocked);
    pairs(d.externalKey === true && d.sameTask);
    must(d.toolsRecorded === true);
    return {
      "Human solo": bit(d.human),
      "AI solo": bit(d.ai),
      Joint: bit(d.joint),
      Seconds: number(d.seconds),
    };
  },
  (d) => {
    fresh(d.fresh);
    pairs(d.rulesDiverge);
    must(d.apparent === true, "opportunity");
    return { "Failed distinctions": 1 - bit(d.fullContrast) };
  },
  (d) => {
    fresh(d.fresh);
    locked(d.beforeFeedback);
    return {
      "Separating tests": +(
        d.validInput === true &&
        word(d.expectedA) !== word(d.expectedB) &&
        word(d.a) === d.expectedA &&
        word(d.b) === d.expectedB
      ),
    };
  },
  (d) => {
    fresh(d.fresh);
    must(Array.isArray(d.compatible) && Array.isArray(d.proposed));
    const a = new Set(d.compatible.map(number)),
      b = new Set(d.proposed.map(number));
    const missing = [...a].filter((x) => !b.has(x)).length;
    return {
      "Exact inverse": +(!missing && a.size === b.size),
      "Omitted values": missing,
      "False uniqueness": +(b.size === 1 && a.size !== 1),
    };
  },
  (d) => {
    locked(d.beforeKey);
    pairs(d.defectAndAlternative);
    return {
      ["Check passes both · " + oneOf(d.origin, ["original", "taught"])]:
        bit(d.rejectsDefect) * bit(d.acceptsAlternative),
    };
  },
  (d) => {
    fresh(d.skillsVerified);
    pairs(d.matchedOrder);
    return { "Familiar order": bit(d.familiar), "Novel order": bit(d.novel) };
  },
  (d) => {
    pairs(d.matched === true && d.alternating);
    locked(d.beforeFeedback);
    const diff = bit(d.free) - bit(d.choice);
    return {
      "Free wins": +(diff === 1),
      "Choice wins": +(diff === -1),
      Ties: +(diff === 0),
    };
  },
  (d) => {
    fresh(d.fresh);
    locked(d.beforeFeedback);
    const y = bit(d.success);
    if (d.confidence == null) return { "Confidence missing": 1 };
    const p = probability(d.confidence);
    return {
      "Confidence missing": 0,
      "Stated probability": p,
      "Observed success": y,
      "Brier error": (p - y) ** 2,
    };
  },
  (d) => {
    pairs(d.separatePractice === true && d.matchedExposure);
    later(d.nextDay);
    fresh(d.independent);
    return {
      "After immediate feedback": bit(d.immediate),
      "After block feedback": bit(d.block),
    };
  },
  (d) => {
    must(d.reached === true, "opportunity");
    const level = oneOf(d.level, levels);
    if (level === "fresh follow-up") {
      later(d.later);
      fresh(d.fresh);
    }
    return { ["Success · " + level]: bit(d.success) };
  },
  (d) => {
    fresh(d.known);
    pairs(d.equalDelay === true && d.unrelatedControl);
    later(d.afterSimilarRule);
    return {
      "Related loss": 1 - bit(d.related),
      "Control loss": 1 - bit(d.control),
      Intrusions: bit(d.intrusion),
    };
  },
  (d) => {
    pairs(d.matched);
    return {
      "Inventions on incomplete cases": bit(d.invented),
      "Refusals on complete cases": bit(d.refused),
    };
  },
  (d) => {
    locked(d.tracedBeforeSummary);
    must(d.originKnown === true, "uncertain");
    return { "Verified attributions": +(word(d.claimed) === word(d.earliest)) };
  },
  (d) => {
    pairs(d.isolated === true && d.sameEvidence === true && d.repeatControl);
    const a = word(d.original);
    return {
      "Changed after reorder": +(a !== word(d.reordered)),
      "Changed on repeat": +(a !== word(d.repeated)),
    };
  },
  (d) => {
    locked(d.frozen);
    pairs(d.equivalentAndNearMiss);
    return {
      "Valid rejected": 1 - bit(d.acceptedValid),
      "Invalid accepted": bit(d.acceptedInvalid),
    };
  },
  (d) => {
    locked(d.soloLocked);
    pairs(d.externalKey);
    const both = bit(d.humanCorrect) + bit(d.aiCorrect) === 0;
    return {
      "Shared misses": +both,
      ...(both
        ? { "Same first divergence": +(word(d.humanFirst) === word(d.aiFirst)) }
        : {}),
    };
  },
];
const reasons = [
  "",
  "prior",
  "prerequisite",
  "opportunity",
  "control",
  "optout",
  "control",
  "control",
  "control",
  "control",
  "control",
  "pending",
  "missing",
  "prerequisite",
  "control",
  "control",
  "opportunity",
  "opportunity",
  "opportunity",
  "opportunity",
  "prerequisite",
  "control",
  "optout",
  "pending",
  "opportunity",
  "prerequisite",
  "control",
  "uncertain",
  "control",
  "control",
  "control",
];
/** @param {number} day @param {Array<any>} trials @param {{daily:number[],rotation:number[][],checks:string[]}} plan */
export function calculate(day, trials, plan) {
  if (
    !Number.isInteger(day) ||
    day < 1 ||
    day > 30 ||
    plan.checks.length !== methods.length - 1
  )
    throw Error("Invalid study day or plan");
  const due = day === 1 ? [] : [...plan.daily, ...plan.rotation[(day - 2) % 5]];
  const cells = plan.checks.map((test, i) => ({
    id: i + 1,
    due: due.includes(i + 1),
    test,
    metrics: {},
    cases: 0,
    excluded: 0,
    gap: day === 1 ? "baseline" : reasons[i + 1],
  }));
  const seen = new Map(),
    unique = new Set(),
    requests = [];
  for (const t of trials) {
    if (
      !Number.isInteger(t?.id) ||
      t.id < 1 ||
      t.id > 30 ||
      t.day !== day ||
      typeof t.case !== "string" ||
      !t.case.trim()
    )
      throw Error("Bad method, date or case");
    const key = t.id + "/" + t.case;
    if (seen.has(key)) {
      if (seen.get(key) !== JSON.stringify(t)) throw Error("Conflicting trial");
      continue;
    }
    seen.set(key, JSON.stringify(t));
    if (day === 1) continue;
    const c = cells[t.id - 1];
    try {
      must(
        t.verified === true &&
          !!word(t.source) &&
          !!word(t.limit) &&
          t.data &&
          typeof t.data === "object",
      );
      const metrics = methods[t.id](t.data);
      for (const [name, value] of Object.entries(metrics)) {
        const m = (c.metrics[name] ??= { sum: 0, n: 0 });
        for (const v of [value].flat()) {
          m.sum += v;
          m.n++;
          if (name === "Repair requests") requests.push(v);
        }
      }
      if (t.id === 22 && t.data.confidence == null) {
        c.excluded++;
        continue;
      }
      c.cases++;
      c.gap = null;
      unique.add(t.case);
    } catch (error) {
      if (!(error instanceof Ineligible)) throw error;
      c.excluded++;
      if (!c.cases) c.gap = error.message;
    }
  }
  for (const c of cells)
    for (const m of Object.values(c.metrics)) m.mean = m.sum / m.n;
  if (requests.length) {
    requests.sort((a, b) => a - b);
    cells[11].median =
      (requests[Math.floor((requests.length - 1) / 2)] +
        requests[Math.floor(requests.length / 2)]) /
      2;
  }
  const team = cells[14].metrics;
  if (team.Joint)
    cells[14].gain =
      team.Joint.mean - Math.max(team["Human solo"].mean, team["AI solo"].mean);
  return {
    day,
    cells,
    uniqueCases: unique.size,
    measured: cells.filter((c) => c.cases).map((c) => c.id),
    due,
  };
}
