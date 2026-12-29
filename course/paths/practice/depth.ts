import {
  lab,
  must,
  num,
  one,
  same,
  round,
  sum,
  type Subject,
} from "./machine.ts";
export function vault(o: Subject, i: number) {
  const selector = o.name === "AWS Secrets Manager" ? "AWSCURRENT" : "active";
  return lab(
    i,
    "Rotate a versioned secret",
    "rotation.plan",
    {
      versions: { v1: "enabled" },
      [selector]: "v1",
      clients: { web: "v1", worker: "v1" },
      requests: [],
      checks: [],
    },
    "Use synthetic version labels only. Creating a version leaves clients on the old value. Test in isolation before promotion. Refresh each client before retirement. A request tests the client's cached version.",
    {
      "create v2": (s, a) => {
        one(a, "v2 v3");
        must(!s.versions[a], "Each version must be new.");
        s.versions[a] = "enabled";
      },
      "test v2": (s, a) => {
        must(s.versions[a] === "enabled", "Test an enabled version.");
        s.checks.push(a);
      },
      "promote v2": (s, a) => {
        must(
          s.checks.includes(a) && s.versions[a] === "enabled",
          "Verify an enabled version first.",
        );
        s.previous = s[selector];
        s[selector] = a;
      },
      "refresh web": (s, a) => {
        s.clients[one(a, "web worker")] = s[selector];
      },
      "request worker": (s, a) => {
        const client = one(a, "web worker"),
          v = s.clients[client];
        s.requests.push([
          client,
          v,
          s.versions[v] === "enabled" ? "ok" : "denied",
        ]);
      },
      "retire v1": (s, a) => {
        must(
          a !== s[selector] && s.versions[a] === "enabled",
          "Keep the active version enabled.",
        );
        must(
          !Object.values(s.clients).includes(a),
          "A client still uses this version. Refresh every affected client before retiring it.",
        );
        s.versions[a] = "retired";
      },
      rollback: (s) => {
        must(
          s.versions[s.previous] === "enabled",
          "Keep the previous version until the cutover is safe.",
        );
        s[selector] = s.previous;
        s.rolledBack = true;
      },
    },
    [
      [
        "Promote v2 and refresh web only. Verify a web request uses the new version.",
        "create v2|test v2|promote v2|refresh web|request web",
        (s) =>
          s[selector] === "v2" &&
          s.clients.worker === "v1" &&
          same(s.requests, [["web", "v2", "ok"]]),
      ],
      [
        "Complete rotation without leaving the worker on a retired value. Retire v1 and demonstrate both requests succeed.",
        "create v2|test v2|promote v2|refresh web|refresh worker|retire v1|request worker|request web",
        (s) =>
          s.versions.v1 === "retired" &&
          s[selector] === "v2" &&
          Object.values(s.clients).every((v) => v === "v2") &&
          ["web", "worker"].every((client) =>
            s.requests.some(
              ([who, v, status]: string[]) =>
                who === client && v === "v2" && status === "ok",
            ),
          ) &&
          s.requests.length === 2,
        "create v2|test v2|promote v2|refresh web|retire v1|request worker|request web",
      ],
      [
        "Canary v3 on web. Keep a successful canary request, roll back, retire v3 and show a fresh v1 request from both clients.",
        "create v3|test v3|promote v3|refresh web|request web|rollback|refresh web|retire v3|request web|request worker",
        (s) =>
          s.rolledBack &&
          s.clients.web === "v1" &&
          s.clients.worker === "v1" &&
          s.versions.v3 === "retired" &&
          s[selector] === "v1" &&
          same(s.requests[0], ["web", "v3", "ok"]) &&
          ["web", "worker"].every((c) =>
            s.requests
              .slice(1)
              .some(
                ([a, v, r]: string[]) => c === a && v === "v1" && r === "ok",
              ),
          ),
      ],
    ],
  );
}
export function invoke(o: Subject, i: number) {
  return lab(
    i,
    "Invoke a function under a burst",
    "events.batch",
    {
      reserved: 3,
      inflight: 0,
      settled: 0,
      retries: 0,
      accepted: [],
      throttled: [],
      effects: [],
      billableMs: 0,
      batches: [],
      bursts: [],
    },
    "A burst takes a starting event ID and a count. Each invocation occupies one slot until finish, which bills the supplied duration per invocation. Automatic retries here are explicit. Deduplicate writes by event ID at the sink.",
    {
      "reserve 4": (s, a) => {
        s.reserved = num(a, s.inflight, 8);
        must(Number.isInteger(s.reserved), "Choose whole slots.");
      },
      "burst 1 3": (s, a, b) => {
        const start = num(a, 1, 20),
          n = num(b, 1, 8);
        must([start, n].every(Number.isInteger), "Use integer IDs and counts.");
        s.bursts.push([start, n, s.reserved]);
        for (let k = 0; k < n; k++) {
          const id = start + k;
          if (s.inflight >= s.reserved) s.throttled.push(id);
          else {
            s.inflight++;
            s.accepted.push(id);
          }
        }
      },
      retry: (s) => {
        must(s.throttled.length, "Throttle at least one invocation.");
        while (s.inflight < s.reserved && s.throttled.length) {
          s.inflight++;
          s.retries++;
          s.accepted.push(s.throttled.shift());
        }
      },
      deduplicate: (s) => {
        s.unique = true;
      },
      "finish 10": (s, a) => {
        must(s.inflight, "Start a burst first.");
        for (const id of s.accepted.slice(s.settled))
          if (!s.unique || !s.effects.includes(id)) s.effects.push(id);
        const ms = num(a, 1, 100);
        s.batches.push({ ids: s.accepted.slice(s.settled), ms });
        s.billableMs += s.inflight * ms;
        s.settled += s.inflight;
        s.inflight = 0;
      },
    },
    [
      [
        "Invoke events 1 through 3. Finish each in 10 ms with no throttling.",
        "burst 1 3|finish 10",
        (s) =>
          !s.inflight &&
          !s.retries &&
          s.settled === 3 &&
          s.batches.every((b: { ms: number }) => b.ms === 10) &&
          s.billableMs === 30 &&
          same(s.effects, [1, 2, 3]) &&
          !s.throttled.length,
      ],
      [
        "Keep the three-slot limit. Invoke 1–5 at once and retry both throttled events after the first batch finishes. Each call lasts 10 ms.",
        "burst 1 5|finish 10|retry|finish 10",
        (s) =>
          !s.inflight &&
          !s.throttled.length &&
          same(s.bursts, [[1, 5, 3]]) &&
          same(s.batches, [
            { ids: [1, 2, 3], ms: 10 },
            { ids: [4, 5], ms: 10 },
          ]) &&
          s.reserved === 3 &&
          s.retries === 2 &&
          same(s.effects, [1, 2, 3, 4, 5]) &&
          s.billableMs === 50,
        "burst 1 5|retry|finish 10",
      ],
      [
        "Set a two-slot limit. Process 7,8,9 in order plus a second delivery of 8. Retry one throttle. Bill 4 calls at 12 ms but produce exactly 3 effects.",
        "reserve 2|deduplicate|burst 7 3|finish 12|retry|burst 8 1|finish 12",
        (s) =>
          !s.inflight &&
          !s.throttled.length &&
          s.settled === 4 &&
          s.bursts.every((a: number[]) => a[2] === 2) &&
          s.batches.every((b: { ms: number }) => b.ms === 12) &&
          s.reserved === 2 &&
          same(s.accepted, [7, 8, 9, 8]) &&
          s.retries === 1 &&
          same(s.effects, [7, 8, 9]) &&
          s.billableMs === 48,
      ],
    ],
  );
}
export function payoff(o: Subject, i: number) {
  return lab(
    i,
    "Construct a two-player payoff matrix",
    "game.matrix",
    { cells: {}, stable: [], regrets: {} },
    "A cell is the row choice followed by the column choice. Each entry records the row and column rewards. solve checks both unilateral deviations for each cell. A pure equilibrium has zero regret for both players.",
    {
      "cell AB 0 3": (s, a, b, c) => {
        s.cells[one(a, "AA AB BA BB")] = [num(b), num(c)];
        s.regrets = {};
        s.stable = [];
      },
      solve: (s) => {
        must(Object.keys(s.cells).length === 4, "Fill all four payoffs.");
        for (const k of ["AA", "AB", "BA", "BB"]) {
          const r = s.cells[(k[0] === "A" ? "B" : "A") + k[1]][0],
            c = s.cells[k[0] + (k[1] === "A" ? "B" : "A")][1];
          s.regrets[k] = [
            Math.max(0, r - s.cells[k][0]),
            Math.max(0, c - s.cells[k][1]),
          ];
          if (s.regrets[k].every((x: number) => !x)) s.stable.push(k);
        }
        s.runs = [...(s.runs || []), s.stable];
      },
    },
    [
      [
        "Complete a coordination game with both players earning 2 when they match and 0 otherwise. Solve it.",
        "cell AA 2 2|cell AB 0 0|cell BA 0 0|cell BB 2 2|solve",
        (s) =>
          same(s.stable, ["AA", "BB"]) &&
          ["AA", "BB", "AB", "BA"].every((k) =>
            s.cells[k].every((x: number) => x === (k[0] === k[1] ? 2 : 0)),
          ),
      ],
      [
        "Make B strictly better for each player. Keep matched rewards of 2 each at AA and 1 each at BB. Give the B player 3 and the A player 0 on mismatches.",
        "cell AA 2 2|cell AB 0 3|cell BA 3 0|cell BB 1 1|solve",
        (s) =>
          same(s.stable, ["BB"]) &&
          same(s.cells.AA, [2, 2]) &&
          same(s.cells.BB, [1, 1]) &&
          same(s.cells.AB, [0, 3]) &&
          same(s.cells.BA, [3, 0]),
        "cell AA 2 2|cell AB 3 0|cell BA 3 0|cell BB 1 1|solve",
      ],
      [
        "Design a game with no pure equilibrium. Solve it. Change one cell and solve again to get exactly one pure equilibrium. Explain the lost incentive to deviate.",
        "cell AA 1 0|cell AB 0 1|cell BA 0 1|cell BB 1 0|solve|cell AA 2 2|solve",
        (s) =>
          s.runs?.length === 2 && !s.runs[0].length && s.stable.length === 1,
      ],
    ],
    {
      checkTrace: (states) => {
        if (i === 2) {
          const start = states.find((x) => x.runs?.length === 1)!,
            end = states.at(-1)!;
          must(
            Object.keys(start.cells).filter(
              (k) => !same(start.cells[k], end.cells[k]),
            ).length === 1,
            "Change exactly one outcome.",
          );
        }
      },
    },
  );
}
export function chain(o: Subject, i: number) {
  return lab(
    i,
    "Fit and challenge a posterior",
    "chains.study",
    {
      heads: 8,
      tails: 2,
      prior: [1, 1],
      proposal: 2,
      warmup: 80,
      runs: [],
      chart: [],
    },
    "A small Metropolis sampler estimates coin bias on a grid of 99 interior points. step controls maximum proposal distance in grid units. sample takes seed, starting percent and retained draws. Compare the chain mean with the continuous beta posterior mean. A finite chain and a coarse grid can both introduce error.",
    {
      "step 12": (s, x) => {
        s.proposal = num(x, 1, 40);
        must(Number.isInteger(s.proposal), "Use a whole grid distance.");
      },
      "prior 2 2": (s, a, b) => {
        s.prior = [num(a, 1, 10), num(b, 1, 10)];
      },
      "sample 17 20 500": (s, a, b, c) => {
        let seed = num(a, 1, 999),
          x = num(b, 1, 99);
        const n = num(c, 100, 3000);
        must(
          [seed, x, n].every(Number.isInteger) && s.runs.length < 6,
          "Use whole parameters and at most six runs.",
        );
        function rnd() {
          seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
          return seed / 4294967296;
        }
        const alpha = s.prior[0] + s.heads,
          beta = s.prior[1] + s.tails,
          score = (v: number) =>
            (alpha - 1) * Math.log(v / 100) + (beta - 1) * Math.log1p(-v / 100);
        let moves = 0,
          total = 0;
        s.chart = [];
        for (let t = 0; t < n + s.warmup; t++) {
          const y = x + Math.floor(rnd() * (2 * s.proposal + 1)) - s.proposal;
          if (
            y > 0 &&
            y < 100 &&
            y !== x &&
            Math.log(rnd()) < score(y) - score(x)
          ) {
            x = y;
            if (t >= s.warmup) moves++;
          }
          if (t >= s.warmup) {
            total += x / 100;
            if ((t - s.warmup) % Math.ceil(n / 45) === 0) s.chart.push(x / 100);
          }
        }
        s.runs.push({
          seed: +a,
          start: +b,
          n,
          step: s.proposal,
          prior: s.prior,
          mean: round(total / n),
          moves: round(moves / n),
          reference: round(alpha / (alpha + beta)),
          error: round(Math.abs(total / n - alpha / (alpha + beta))),
        });
      },
    },
    [
      [
        "Use seed 17, start at 20%, set step to 12 and keep 500 draws. Compare the trace and reference.",
        "step 12|sample 17 20 500",
        (s) =>
          s.runs.some(
            (r: any) =>
              r.step === 12 &&
              r.seed === 17 &&
              r.start === 20 &&
              r.n === 500 &&
              same(r.prior, [1, 1]),
          ),
      ],
      [
        "Retain two runs under the uniform prior. Fix the duplicated seed and poor exploration. Start one below 25 and one above 75. Use at least 1,000 draws each, with each absolute error below 0.04.",
        "step 18|sample 17 20 2000|sample 31 90 2000",
        (s) =>
          s.runs.length === 2 &&
          Math.min(s.runs[0].start, s.runs[1].start) < 25 &&
          Math.max(s.runs[0].start, s.runs[1].start) > 75 &&
          s.runs[0].seed !== s.runs[1].seed &&
          s.runs.every(
            (r: any) => same(r.prior, [1, 1]) && r.n >= 1000 && r.error < 0.04,
          ),
        "step 1|sample 17 20 200|sample 17 90 200",
      ],
      [
        "Test prior sensitivity using the same seed, start, step and at least 1,500 retained draws. Compare uniform against beta(2,8). Show a drop in posterior mean above 0.15 and errors below 0.03.",
        "step 18|sample 23 50 2500|prior 2 8|sample 23 50 2500",
        (s) => {
          const [a, b] = s.runs;
          return (
            s.runs.length === 2 &&
            same(a.prior, [1, 1]) &&
            same(b.prior, [2, 8]) &&
            a.n >= 1500 &&
            ["seed", "start", "step", "n"].every((k) => a[k] === b[k]) &&
            a.mean - b.mean > 0.15 &&
            a.error < 0.03 &&
            b.error < 0.03
          );
        },
      ],
    ],
  );
}
export function bisect(o: Subject, i: number) {
  return lab(
    i,
    "Bisect a regression",
    "bisect.log",
    { revisions: "0 to 15", good: 0, bad: 15, runs: [], first: null },
    "The suite is monotone. test runs a chosen intermediate revision. A passing result advances good. Failure lowers bad. Skip commits that do not build. identify requires adjacent bounds.",
    {
      "test 8": (s, x) => {
        const id = num(x, 1, 14);
        must(
          Number.isInteger(id) && s.good < id && id < s.bad,
          "Pick an untested revision inside the interval.",
        );
        const skip = i === 1 && id === 8;
        s.runs.push([
          id,
          skip ? "cannot build" : id >= [10, 6, 13][i] ? "fail" : "pass",
        ]);
        if (!skip) s[id >= [10, 6, 13][i] ? "bad" : "good"] = id;
      },
      identify: (s) => {
        must(
          s.bad === s.good + 1,
          "Narrow the interval until the bounds are adjacent.",
        );
        s.first = s.bad;
      },
    },
    [
      [
        "Identify the regression by halving the search interval.",
        "test 8|test 12|test 10|test 9|identify",
        (s) => s.first === 10,
      ],
      [
        "Preserve the unbuildable test at revision 8. Find the regression without using that result as a pass or fail.",
        "test 8|test 7|test 4|test 6|test 5|identify",
        (s) => s.first === 6 && s.runs[0]?.[0] === 8,
        "test 8|test 12|identify",
      ],
      [
        "Investigate an unfamiliar history. Prove the first failure using at most four suite runs.",
        "test 8|test 12|test 14|test 13|identify",
        (s) => s.first === 13 && s.runs.length <= 4,
      ],
    ],
  );
}
export function study(o: Subject, i: number) {
  return lab(
    i,
    "Separate a treatment effect from a confounder",
    "protocol.study",
    {
      samples: [
        { site: "A", control: [5, 6, 5], treatment: [6, 8, 7] },
        { site: "B", control: [12, 11, 10], treatment: [13, 12, 13] },
      ],
      comparisons: [],
    },
    "Lock the minimum improvement first. compare takes the treatment site then the control site. A site effect can dominate the treatment. leave removes the same one-based observation from both arms. Decide using the weakest matched comparison.",
    {
      "register 1": (s, a) => {
        must(
          !s.comparisons.length && s.margin === undefined,
          "Register before any observations.",
        );
        s.margin = num(a, 0, 5);
      },
      "leave 2": (s, a) => {
        s.drop = +one(a, "1 2 3");
        delete s.decision;
      },
      "compare A A": (s, a, b) => {
        must(s.margin !== undefined, "Set the decision margin first.");
        const mean = (site: string, arm: string) => {
          const row = s.samples[one(site, "A B") === "A" ? 0 : 1][arm].filter(
            (_: number, j: number) => s.drop !== j + 1,
          );
          return sum(row) / row.length;
        };
        s.comparisons.push({
          pair: a + b,
          omit: s.drop || 0,
          effect: round(mean(a, "treatment") - mean(b, "control")),
          matched: a === b,
        });
        delete s.decision;
      },
      decide: (s) => {
        const rows = s.comparisons.filter((x: any) => x.matched);
        must(rows.length, "Use at least one same-site comparison.");
        s.minimum = Math.min(...rows.map((r: any) => r.effect));
        s.decision = s.minimum > s.margin ? "support" : "withhold";
      },
    },
    [
      [
        "Register a margin of 1. Estimate the effect within A and decide.",
        "register 1|compare A A|decide",
        (s) =>
          s.margin === 1 &&
          s.comparisons[0]?.pair === "AA" &&
          !s.comparisons[0]?.omit &&
          s.decision === "support",
      ],
      [
        "Preserve the confounded B versus A estimate. Add matched comparisons at both sites. Decide at a margin of 2.",
        "register 2|compare B A|compare A A|compare B B|decide",
        (s) =>
          s.decision === "withhold" &&
          s.margin === 2 &&
          s.comparisons[0]?.pair === "BA" &&
          ["AA", "BB"].every((p) =>
            s.comparisons.some((r: any) => !r.omit && r.pair === p),
          ),
        "register 2|compare B A|decide",
      ],
      [
        "Register 1. Compare both sites with full data, then repeat each site omitting each observation in turn. Decide under the strict margin. Explain the observation that changed the decision.",
        "register 1|compare A A|compare B B|leave 1|compare A A|compare B B|leave 2|compare A A|compare B B|leave 3|compare A A|compare B B|decide",
        (s) =>
          s.margin === 1 &&
          !!s.decision &&
          [0, 1, 2, 3].every((k) =>
            ["AA", "BB"].every((p) =>
              s.comparisons.some((r: any) => r.omit === k && r.pair === p),
            ),
          ),
      ],
    ],
  );
}
