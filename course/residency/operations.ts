export const faults = [
  [
    "Queue saturation",
    "A depot lane fell behind when a bulk load arrived. Intake jumped, workers are busy and dependencies look green.",
    "More independent consumers increase throughput only until a shared dependency saturates. A backlog of 800 drains in four seconds when service exceeds arrivals by 200 per second.",
    "Open a second intake desk only if the bottleneck is at intake.",
    "Capacity shortfall",
    32,
    3,
  ],
  [
    "Retry amplification",
    "A downstream timeout sent callers back into the queue. Attempt count exceeds the number of new requests even at fixed intake.",
    "An immediate retry adds load when the system can least handle it. For 1,000 arrivals, 40% retried once means 1,400 attempts. Backoff spaces out calls. A circuit breaker temporarily stops work on an unhealthy dependency.",
    "Repeated calls asking about the same transfer can occupy every line.",
    "Retry storm",
    44,
    5,
  ],
  [
    "Version regression",
    "Healthy hosts on one build, wrong destination codes on the new build. Increasing workers did not change the error ratio.",
    "A canary gives a small fraction of requests to new code. A 20% canary with a 10% error rate adds two percentage points of errors overall. Rolling back removes that contribution.",
    "A new shift template can introduce an error confined to the units using it.",
    "Faulty release",
    50,
    6,
  ],
  [
    "Availability zone lost",
    "Half of the requests time out in East. West is ready and has current state. Versions show the same failure rate within East.",
    "Traffic steering can move work to an independent zone. It costs more and requires enough capacity and fresh state. A 50/50 split across one failed and one healthy destination loses half the work.",
    "A closed entrance needs traffic redirected to a functioning entrance with room to receive it.",
    "Zone failure",
    86,
    7,
  ],
  [
    "Fan-out under load",
    "The new version amplifies internal calls. It also retries every late result. A second peak lands in minute four.",
    "A rollback stops the extra calls. Queued retries can still overload the restored service, so control those separately. Check the second peak before calling recovery.",
    "Correcting tomorrow’s schedule leaves today's callback queue to work through.",
    "Fan-out plus retries",
    80,
    8,
  ],
  [
    "Accelerator saturation",
    "A model endpoint receives thousands of tiny requests. Utilization is low, but the device dispatch queue is full. Order must be preserved within each batch.",
    "Batching amortizes launch overhead. A 12 ms launch spread over eight examples adds 1.5 ms per example, but waiting to form a large batch increases tail latency. Monitor both throughput and the slowest requests.",
    "Collect several routine specimens for a single courier while limiting wait time.",
    "Unbatched inference",
    96,
    9,
  ],
] as const;
export type Controls = {
  pool: number;
  rollout: number;
  backoff: boolean;
  west: boolean;
  batch: number;
};
export const initial: Controls = {
  pool: 1,
  rollout: 25,
  backoff: false,
  west: false,
  batch: 1,
};
export type Interval = Controls & {
  t: number;
  rate: number;
  attempts: number;
  lag: number;
  p99: number;
  errors: number;
  cost: number;
  ok: boolean;
  streak: number;
  lost: number;
};
export function simulate(i: number, c: Controls, b?: Interval): Interval {
  const t = (b?.t ?? 0) + 1,
    demand = faults[i][6] * 10000,
    surge = t === 4 || t === 5 ? 1.2 : 1,
    rate = Math.round(demand * surge);
  const retry = !c.backoff && (i === 1 || i === 4) ? 1.65 : 1,
    fan = i === 4 ? 1 + c.rollout / 50 : 1;
  const attempts = Math.ceil(rate * retry * fan),
    factor = i === 5 ? Math.min(1, c.batch / 8) : 1;
  const cap = c.pool * 16000 * factor;
  const lag = Math.max(0, Math.min(rate * 2, (b?.lag ?? 0) + attempts - cap));
  const loss =
    (i === 2 ? c.rollout * 0.12 : 0) +
    (i === 3 && !c.west ? 50 : 0) +
    (i === 4 && c.rollout > 0 ? 2 : 0) +
    ((i === 1 || i === 4) && !c.backoff ? 1 : 0);
  const errors = +Math.min(
    100,
    loss + Math.max(0, 1 - cap / attempts) * 100,
  ).toFixed(2);
  const p99 = Math.round(
    32 + (lag / cap) * 400 + (attempts / cap) * 40 + c.batch * 5,
  );
  const cost = c.pool * 10 + (c.west ? 20 : 0) + (c.batch > 1 ? 6 : 0);
  const ok = errors <= 0.2 && lag === 0 && p99 <= 125 && cost <= faults[i][5];
  return {
    ...c,
    t,
    rate,
    attempts,
    lag,
    p99,
    errors,
    cost,
    ok,
    streak: ok ? 1 + (b?.streak ?? 0) : 0,
    lost: (b?.lost ?? 0) + Math.round(errors * rate * 0.6),
  };
}
export const stable = (b: Interval) => b.t >= 6 && b.streak >= 3;
export type Release = {
  rev: number;
  cut: number;
  share: number;
  phase: number;
  checked: boolean;
};
export const origin: Release = {
  rev: 0,
  cut: 15,
  share: 0,
  phase: 0,
  checked: false,
};
export function probe(r: Release) {
  let mismatches = 0,
    routed = 0;
  const example: number[][] = [];
  for (let id = 0; id < 100; id++) {
    const slack = 10 + (id % 11),
      canary = id < r.share,
      expedited = slack <= (canary ? r.cut : 15);
    if (canary) routed++;
    if (expedited !== slack <= 15) {
      mismatches++;
      if (example.length < 3) example.push([id, slack, +expedited]);
    }
  }
  return { routed, mismatches, example };
}
export function release(r: Release, action: string, cut: number): Release {
  const next = { ...r, rev: r.rev + 1 };
  if (action === "reset") return { ...origin, rev: next.rev };
  if (
    action === "stage" &&
    Number.isInteger(cut) &&
    cut >= 10 &&
    cut <= 20 &&
    r.share === 0
  )
    return { ...next, cut, share: 10, checked: false };
  if (action === "probe") return { ...next, checked: true };
  if (action === "rollback" && r.share > 0)
    return {
      ...origin,
      rev: next.rev,
      phase: r.phase === 1 || (r.checked && probe(r).mismatches > 0) ? 1 : 0,
    };
  if (
    action === "promote" &&
    r.checked &&
    r.phase === 1 &&
    r.share === 10 &&
    !probe(r).mismatches &&
    r.cut === 15
  )
    return { ...next, share: 100, phase: 2, checked: false };
  return r;
}
