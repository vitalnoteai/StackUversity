// Training examples consist of a feature, a target and a fixed zero intercept.
// Return exact sufficient statistics for the full-batch squared loss gradient.
export function shard(id: number, count: number) {
  let xx = 0,
    xy = 0,
    yy = 0;
  for (let j = 0; j < count; j++) {
    const x = 1 + ((j * 19 + id * 3) % 9),
      y = x * (2 + id * 0.35) + (((j * 13) % 23) - 11) / 10;
    xx += x * x;
    xy += x * y;
    yy += y * y;
  }
  return { id, count, xx, xy, yy };
}
export const counts = [3072, 4096, 6144, 16384];
export const shardCode = (id: number, fail = false) =>
  fail
    ? "self.onmessage=()=>postMessage('worker lost')"
    : "self.onmessage=()=>postMessage(JSON.stringify((" +
      shard.toString() +
      ")(" +
      id +
      "," +
      counts[id] +
      ")))";
export type Stats = ReturnType<typeof shard>;
export function fit(
  rows: Stats[],
  combine: (r: { id: number; n: number; gradient: number }[]) => number,
) {
  const total = rows.reduce((a, b) => a + b.count, 0);
  let w = 0;
  const history = [];
  for (let k = 0; k < 24; k++) {
    const g = combine(
      rows.map(({ id, count, xx, xy }) => ({
        id,
        n: count,
        gradient: (w * xx - xy) / count,
      })),
    );
    w -= 0.022 * g;
    if (!Number.isFinite(w)) throw Error("Gradient must be finite");
    const loss =
      rows.reduce((s, { xx, xy, yy }) => s + yy - 2 * w * xy + w * w * xx, 0) /
      total;
    history.push([w, loss]);
  }
  return history;
}
export function weighted(r: { id: number; n: number; gradient: number }[]) {
  return (
    r.reduce((s, a) => s + a.n * a.gradient, 0) / r.reduce((s, a) => s + a.n, 0)
  );
}
export function central(rows: Stats[]) {
  const one = rows.reduce((s, a) => ({
    id: 0,
    count: s.count + a.count,
    xx: s.xx + a.xx,
    xy: s.xy + a.xy,
    yy: s.yy + a.yy,
  }));
  return fit([one], weighted);
}
export function trainProgram(rows: Stats[], code: string) {
  return (
    "self.onmessage=()=>{try{\n" +
    code +
    "\nconst fit=(" +
    fit.toString() +
    ");const rows=" +
    JSON.stringify(rows) +
    ";postMessage(JSON.stringify([fit(rows,combine),fit(rows.slice().reverse().slice(1),combine)]))}catch(e){postMessage(e.message)}}"
  );
}
export function matches(result: unknown, rows: Stats[]) {
  const expected = [central(rows), central(rows.slice().reverse().slice(1))];
  return (
    Array.isArray(result) &&
    result.length === 2 &&
    expected.every(
      (h, k) =>
        Array.isArray(result[k]) &&
        result[k].length === 24 &&
        h.every((pair, j) =>
          pair.every(
            (v, i) =>
              typeof result[k][j]?.[i] === "number" &&
              Math.abs(v - result[k][j][i]) < 1e-6,
          ),
        ),
    )
  );
}
export const N = 4099;
export function buffer() {
  return Float32Array.from({ length: N }, (_, i) => (i % 37) - 18);
}
export function reference(reduce: boolean, size: number) {
  const a = buffer();
  if (!reduce) return a.map((x) => 2 * x + 1);
  const out = new Float32Array(Math.ceil(N / size));
  a.forEach((v, i) => {
    out[Math.floor(i / size)] += v;
  });
  return out;
}
export function kernel(
  reduce: boolean,
  size: number,
  operator: string,
  extra: string,
) {
  if (![32, 64, 128].includes(size)) throw Error("Unsupported workgroup size");
  if (
    reduce
      ? !["+", "-", "*"].includes(operator) || !["2", "4", "8"].includes(extra)
      : !["2.0 * a[i] + 1.0", "a[i] + 2.0", "2.0 * (a[i] + 1.0)"].includes(
          operator,
        ) || !["<", "<=", "=="].includes(extra)
  )
    throw Error("Choose a valid expression");
  const block = reduce
    ? "  var x = 0.0;\n  if (i < arrayLength(&a)) { x = a[i]; }\n  tile[t] = x;\n  workgroupBarrier();\n  for (var step = " +
      size / 2 +
      "u; step > 0u; step = step / " +
      extra +
      "u) {\n    if (t < step) { tile[t] = tile[t] " +
      operator +
      " tile[t + step]; }\n    workgroupBarrier();\n  }\n  if (t == 0u) { outData[group.x] = tile[0]; }"
    : "  if (i " +
      extra +
      " arrayLength(&a)) { outData[i] = " +
      operator +
      "; }";
  return (
    "@group(0) @binding(0) var<storage,read> a: array<f32>;\n@group(0) @binding(1) var<storage,read_write> outData: array<f32>;\n" +
    (reduce ? "var<workgroup> tile: array<f32," + size + ">;\n" : "") +
    "@compute @workgroup_size(" +
    size +
    ")\nfn main(@builtin(global_invocation_id) gid: vec3u,\n @builtin(local_invocation_index) t: u32, @builtin(workgroup_id) group: vec3u) {\n  let i = gid.x;\n" +
    block +
    "\n}"
  );
}
export function emulate(
  reduce: boolean,
  size: number,
  operator: string,
  extra: string,
) {
  const a = buffer();
  if (!reduce)
    return a.map((x) =>
      extra === "=="
        ? 0
        : operator.startsWith("a")
          ? x + 2
          : operator.includes("(")
            ? 2 * (x + 1)
            : 2 * x + 1,
    );
  const out = new Float32Array(Math.ceil(N / size));
  for (let j = 0; j < out.length; j++) {
    const b = new Float32Array(size);
    b.set(a.slice(j * size, (j + 1) * size));
    for (let h = size / 2; h >= 1; h = Math.floor(h / Number(extra)))
      for (let i = 0; i < h; i++)
        b[i] =
          operator === "+"
            ? b[i] + b[i + h]
            : operator === "-"
              ? b[i] - b[i + h]
              : b[i] * b[i + h];
    out[j] = b[0];
  }
  return out;
}
