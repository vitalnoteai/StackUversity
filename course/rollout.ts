// Traffic and failures are deterministic. Only the learner's policy runs in
// the isolated browser worker. Its decisions are replayed here for feedback.
export const rolloutStarter = `function decide(s) {
  // This policy ships too fast. Run it, then repair the first failed window.
  if (!s.live) return "rollback"
  if (s.share === 0 && !s.ready) return "wait"
  return "advance"
}`;

type Scenario = {
  name: string;
  warm?: number;
  volume: number;
  fault?: "crash" | "unready" | "slow" | "errors" | "noise";
  at?: number;
};
export const scenarios: Scenario[] = [
  { name: "Clean release", volume: 400 },
  { name: "Slow startup", volume: 600, warm: 3 },
  { name: "Stalled startup", volume: 400, warm: 6 },
  { name: "Process exited", volume: 400, fault: "crash", at: 0 },
  { name: "Dependency lost", volume: 200, fault: "unready", at: 50 },
  { name: "5% server errors", volume: 400, fault: "errors", at: 10 },
  { name: "High latency", volume: 600, fault: "slow", at: 50 },
  { name: "Tolerable noise", volume: 1000, fault: "noise", at: 10 },
  { name: "Late regression", volume: 200, fault: "errors", at: 100 },
];

type Sample = {
  share: number;
  windows: number;
  live: boolean;
  ready: boolean;
  requests: number;
  errors: number;
  p95: number;
};
type Row = Sample & { action: string };

// Self-contained because this same model runs inside the existing JS worker.
// Probes are sampled at the end of each window, just before the next decision.
export function rollout(test: Scenario, decide: (s: Sample) => unknown) {
  const trace: Row[] = [];
  const shares = [0, 10, 50, 100];
  let stage = 0;
  let windows = 0;
  const fail = (hint: string) => ({ trace, passed: false, hint });
  while (trace.length < 12) {
    const share = shares[stage];
    windows++;
    const fault =
      test.at === share && windows === (share ? 2 : 1) ? test.fault : undefined;
    const live = fault !== "crash";
    const ready =
      live && fault !== "unready" && (share > 0 || windows > (test.warm ?? 0));
    const requests = (test.volume * share) / 100;
    const errors =
      fault === "errors"
        ? requests / (share === 100 ? 10 : 20)
        : fault === "noise"
          ? requests / 25
          : 0;
    const p95 = !share
      ? 0
      : fault === "slow"
        ? 251
        : fault === "noise"
          ? 250
          : 80 + share;
    const sample = { share, windows, live, ready, requests, errors, p95 };
    const action = decide({ ...sample });
    if (action !== "advance" && action !== "wait" && action !== "rollback")
      throw Error('Return "advance", "wait" or "rollback" from decide(s).');
    trace.push({ ...sample, action });

    const reason = !live
      ? "The process has stopped."
      : !ready && share > 0
        ? "The serving instance lost readiness."
        : !ready && windows >= 4
          ? "Startup exhausted four checks."
          : errors > 0 && errors * 20 >= requests
            ? "At least 5% of candidate requests failed."
            : p95 > 250
              ? "The candidate exceeded 250 ms."
              : "";
    if (reason) {
      if (action !== "rollback")
        return fail(reason + " Return traffic to v1 immediately.");
      return {
        trace,
        passed: true,
        hint: reason + " All traffic returns to v1.",
      };
    }
    if (action === "rollback")
      return fail(
        ready
          ? "No rollback threshold was reached. Check the boundaries."
          : "The process is alive and still has time to warm up.",
      );
    if (action === "wait") continue;
    if (!ready) return fail("Keep traffic on v1 until readiness passes.");
    if (share && windows < 2)
      return fail(
        "Measure a second window before increasing traffic or finishing.",
      );
    if (share === 100)
      return {
        trace,
        passed: true,
        hint: "v2 served the full load and passed observation.",
      };
    stage++;
    windows = 0;
  }
  return fail(
    "Twelve windows elapsed. Advance when the candidate is ready and observed.",
  );
}

export function rolloutProgram(code: string, tests: Scenario[]) {
  return `self.onmessage = () => {
    try {
      const actions = (${JSON.stringify(tests)}).map(test => {
        ${code}
        return (${rollout.toString()})(test, decide).trace.map(row => row.action)
      })
      postMessage(JSON.stringify(actions))
    } catch (e) { postMessage(String(e)) }
  }`;
}

export function replayDecisions(raw: string, tests: Scenario[]) {
  let rows: unknown;
  try {
    rows = JSON.parse(raw);
  } catch {
    throw Error(raw.slice(0, 280) || "The worker returned no decisions.");
  }
  if (!Array.isArray(rows) || rows.length !== tests.length)
    throw Error("Expected one decision sequence per release.");
  return rows.map((actions, i) => {
    if (!Array.isArray(actions) || !actions.length || actions.length > 12)
      throw Error("Expected 1–12 decisions per release.");
    let step = 0;
    const result = rollout(tests[i], () => actions[step++]);
    if (step !== actions.length) throw Error("Unexpected extra decisions.");
    return { ...result, test: tests[i] };
  });
}
