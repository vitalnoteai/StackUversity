import { catalog } from "../catalog.ts";
export type Plan = {
  seed: number;
  n: number;
  baseline: string;
  threshold: number;
  note: string;
  confound: string;
};
export type Job = {
  id: number;
  duration: number;
  deadline: number;
  weight: number;
};
export function experiment(
  seed: number,
  n: number,
  baseline: string,
  shift: boolean,
  priority: (job: Job) => number,
) {
  let state = seed;
  const rand = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const records: number[][] = [];
  for (let i = 0; i < n; i++) {
    const jobs = Array.from({ length: 18 }, (_, id) => ({
      id,
      duration: 1 + Math.floor(rand() * (shift ? 14 : 7)),
      deadline: 5 + Math.floor(rand() * 68),
      weight: 1 + Math.floor(rand() * (shift ? 9 : 4)),
    }));
    const loss = (score: (v: Job) => number) => {
      const q = jobs.map((job) => ({ job, p: score({ ...job }) }));
      if (!q.every((r) => Number.isFinite(r.p)))
        throw Error("Return one finite number for every job.");
      q.sort((a, b) => b.p - a.p || a.job.id - b.job.id);
      let elapsed = 0,
        cost = 0;
      for (const { job } of q) {
        elapsed += job.duration;
        cost += job.weight * Math.max(0, elapsed - job.deadline);
      }
      return cost;
    };
    const ref = loss((j) => (baseline === "FIFO" ? -j.id : -j.deadline));
    records.push([ref, loss(priority)]);
  }
  return records;
}
export function program(plan: Plan, src: string, shift: boolean) {
  const seed = shift ? (plan.seed ^ 0xa37280c) >>> 0 : plan.seed;
  return (
    "self.onmessage=()=>{try{\n" +
    src +
    "\nconst experiment=(" +
    experiment.toString() +
    ");postMessage(JSON.stringify(experiment(" +
    [seed, plan.n, JSON.stringify(plan.baseline), shift, "priority"].join(",") +
    ")))}catch(e){postMessage(String(e))}}"
  );
}
export function interval(data: number[][], plan: Plan) {
  if (
    !Array.isArray(data) ||
    data.length !== plan.n ||
    data.some(
      (row) =>
        !Array.isArray(row) ||
        row.length !== 2 ||
        row.some((v) => !Number.isSafeInteger(v) || v < 0 || v > 100000),
    )
  )
    throw Error("Expected one finite pair per shift.");
  const diff = data.map(([b, y]) => b - y);
  const mean = diff.reduce((a, b) => a + b, 0) / diff.length;
  let state = 121;
  const resample = Array.from({ length: 2000 }, () => {
    let total = 0;
    for (let j = 0; j < diff.length; j++) {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      total += diff[Math.floor((state / 4294967296) * diff.length)];
    }
    return total / diff.length;
  }).sort((a, b) => a - b);
  const low = resample[49],
    high = resample[1949];
  const verdict =
    low > plan.threshold
      ? "Supports the target"
      : high <= plan.threshold
        ? "Falls short of the target"
        : "Inconclusive";
  return { mean, low, high, verdict };
}
export const verdicts = [
  "Supports the target",
  "Falls short of the target",
  "Inconclusive",
];
export const schedule = catalog.researchRounds;
