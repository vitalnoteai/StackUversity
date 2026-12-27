// 2 inputs, 6 nonlinear hidden units, one output, 25 trainable parameters.
// The worker returns one full-batch gradient and squared loss, never the samples.
export function initialWeights() {
  return Array.from({ length: 25 }, (_, j) => 0.42 * Math.sin((j + 1) * 2.39));
}
export function computePartition(
  seed: number,
  id: number,
  weights: number[],
  width: number,
) {
  let r = (seed + Math.imul(id + 1, 0x9e3779b1)) >>> 0;
  function next() {
    r = (Math.imul(r, 1664525) + 1013904223) >>> 0;
    return r / 4294967296;
  }
  const count = id < 0 ? 8192 : 4096 + id * 1024;
  const delta = Array(25).fill(0),
    hidden = Array(6).fill(0);
  let loss = 0;
  for (let j = 0; j < count; j++) {
    const x = id < 0 ? 2 * next() - 1 : (2 * (id + next())) / width - 1;
    const y = 2 * next() - 1;
    const target =
      0.64 * x - 0.27 * y + 0.39 * Math.sin(3 * x * y) + 0.1 * (next() - 0.5);
    let pred = weights[24];
    for (let a = 0; a < 6; a++) {
      const k = a * 4;
      hidden[a] = Math.tanh(
        x * weights[k] + y * weights[k + 1] + weights[k + 2],
      );
      pred += hidden[a] * weights[k + 3];
    }
    const error = pred - target;
    loss += error * error;
    for (let a = 0; a < 6; a++) {
      const k = 4 * a,
        d = error * weights[k + 3] * (1 - hidden[a] * hidden[a]);
      delta[k] += d * x;
      delta[k + 1] += d * y;
      delta[k + 2] += d;
      delta[k + 3] += error * hidden[a];
    }
    delta[24] += error;
  }
  return { id, count, loss, delta };
}
export type Partition = ReturnType<typeof computePartition>;
export function pool(
  parts: Partition[],
  weights: number[],
  width: number,
  step: number,
) {
  if (
    parts.length !== width ||
    new Set(parts.map((x) => x.id)).size !== width ||
    !parts.every(
      (x) =>
        Number.isInteger(x.id) &&
        x.id >= 0 &&
        x.id < width &&
        x.count === 4096 + x.id * 1024 &&
        x.delta?.length === 25 &&
        x.delta.every(Number.isFinite),
    )
  )
    throw Error("Missing, duplicate or invalid partition.");
  const n = parts.reduce((s, x) => s + x.count, 0);
  const next = weights.map(
    (w, i) => w - (step * parts.reduce((s, x) => s + x.delta[i], 0)) / n,
  );
  if (!next.every((x) => Number.isFinite(x) && Math.abs(x) < 100))
    throw Error("The update diverged. Use a smaller step.");
  return {
    weights: next,
    count: n,
    loss: parts.reduce((s, x) => s + x.loss, 0) / n,
  };
}
export function partitionCode(
  seed: number,
  id: number,
  w: number[],
  width: number,
) {
  return (
    "self.onmessage=()=>postMessage(JSON.stringify((" +
    computePartition.toString() +
    ")(" +
    [seed, id, JSON.stringify(w), width].join(",") +
    ")))"
  );
}
