// Server-only exam forms. No student code is evaluated on this server.
type Case = { task: string; inputs: number[][][]; answers: number[] };
export function makeForm(i: number, seed: number, version: 1 | 2 = 2): Case {
  let state = seed;
  const random = (n: number) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor((state * n) / 4294967296);
  };
  const k = 2 + random(6);
  const prompts = [
    "A sequence of [dock, count] updates arrives in order. A negative count retracts that dock. Return the number of docks whose last update was at least " +
      k +
      ". Empty input returns zero.",
    "Each [event ID, version, amount] is a correction. Keep the greatest version per event, with the first arrival winning version ties. Return the sum of retained amounts strictly greater than " +
      k +
      ".",
    "Each row is [prediction score, actual label] for one observation. Predict positive at scores of " +
      k +
      " or higher. Return F1 as integer basis points, rounded down. Return zero for a zero denominator.",
    "Each row [requests, failures] describes one interval. Return the longest consecutive run with strictly more than " +
      k +
      "% failures. Zero requests interrupt a run.",
    "Rows are [proposal, reviewer, vote]. A reviewer's latest vote for a proposal replaces their earlier one. Count proposals with at least two distinct positive reviewers and no negative vote. Zero means abstain. Ignore reviewer " +
      k +
      " due to a conflict.",
    "Rows [site, control, intervention] are repeated paired observations. Count sites for which the mean of control minus intervention is strictly above " +
      k +
      ". Each site can contribute one win, regardless of row count.",
  ];
  const inputs: number[][][] = [],
    answers: number[] = [];
  for (let z = 0; z < 18; z++) {
    const rows: number[][] = [];
    for (let j = 0; j < (z === 0 ? 0 : z + random(6)); j++) {
      const a = random(4),
        b = random(12),
        c = random(14);
      rows.push(
        [
          [a, b - 2],
          [a, b % 3, c - 3],
          [b, c % 2],
          [version === 1 && b ? 100 : 20 * b, b ? c : 0],
          [a, b % 8, c % 4 === 0 ? -1 : c % 4 === 1 ? 0 : 1],
          [a, b + 3, c],
        ][i],
      );
    }
    if (z === 1)
      rows.splice(
        0,
        rows.length,
        ...[
          [
            [1, k],
            [2, k],
            [2, -1],
          ],
          [
            [3, 4, k + 2],
            [3, 4, 0],
            [3, 2, 15],
          ],
          [
            [k, 1],
            [k, 0],
            [k - 1, 1],
          ],
          [
            [100, k + 1],
            [100, k],
            [100, k + 1],
          ],
          [
            [2, 0, 1],
            [2, 1, 1],
            [2, k, -1],
          ],
          [
            [1, k + 1, 1],
            [2, k + 1, 0],
          ],
        ][i],
      );
    if (i === 3 && version === 2) {
      // Every form must distinguish a rate from a count, even if the
      // random cases happen to agree. Keep the exact-threshold case above.
      if (z === 2)
        rows.splice(0, rows.length, [50, k], [200, k], [50, k], [50, k]);
      if (z === 3)
        rows.splice(0, rows.length, [200, 2 * k + 1], [0, 0], [200, 2 * k + 1]);
    }
    inputs.push(rows);
    const ids = [...new Set(rows.map((r) => r[0]))],
      groups = ids.map((id) => rows.filter((r) => r[0] === id));
    let value = 0;
    if (i === 0) value = groups.filter((g) => g.at(-1)![1] >= k).length;
    if (i === 1)
      for (const g of groups) {
        const best = g.reduce((a, b) => (a[1] >= b[1] ? a : b));
        if (best[2] > k) value += best[2];
      }
    if (i === 2) {
      const tp = rows.filter(([a, b]) => a >= k && b).length,
        den =
          rows.filter(([a]) => a >= k).length +
          rows.filter(([, b]) => b === 1).length;
      value = den ? Math.floor((20000 * tp) / den) : 0;
    }
    if (i === 3) {
      let run = 0;
      for (const [n, f] of rows) {
        run = n && 100 * f > k * n ? run + 1 : 0;
        value = Math.max(value, run);
      }
    }
    if (i === 4)
      for (const g of groups) {
        const latest = new Map<number, number>();
        for (const [, id, v] of g) if (id !== k) latest.set(id, v);
        const votes = [...latest.values()];
        if (!votes.includes(-1) && votes.filter((v) => v > 0).length >= 2)
          value++;
      }
    if (i === 5)
      value = groups.filter(
        (g) => g.reduce((a, [, b, c]) => a + b - c, 0) > k * g.length,
      ).length;
    answers.push(value);
  }
  return { task: prompts[i], inputs, answers };
}
export function accepted(expected: number[], outputs: unknown) {
  return (
    Array.isArray(outputs) &&
    outputs.length === expected.length &&
    expected.every((n, i) => n === outputs[i])
  );
}
