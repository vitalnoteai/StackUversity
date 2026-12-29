import {
  lab,
  must,
  num,
  one,
  series,
  sum,
  round,
  order,
  same,
  type Subject,
} from "./machine.ts";
export function serving(o: Subject, i: number) {
  const port =
    [11434, 1234, 8080, 8000, 30000, 4000, 3000][order(o) - 11] ?? 8080;
  return lab(
    i,
    "Load a model and serve requests",
    "server.plan",
    {
      catalog: { mini: 3, large: 9 },
      capacity: 8,
      loaded: "",
      port,
      connections: [],
      requests: [],
    },
    "Model sizes are simulated GB. Load a model that fits, start the service and connect a client to the advertised port. Requests must match the active model. An unloaded model stops serving. No downloads or network traffic.",
    {
      "load mini": (s, n) => {
        one(n, "mini large");
        if (s.catalog[n] > s.capacity) {
          s.refused = n;
          return;
        }
        s.loaded = n;
      },
      start: (s) => {
        must(s.loaded, "Load a compatible model.");
        s.online = true;
      },
      ["connect " + port]: (s, n) => {
        s.connected = s.online && num(n, 1, 65535) === s.port;
        s.connections = [...s.connections, s.connected ? "ready" : "offline"];
      },
      "request mini": (s, n) => {
        one(n, "mini large");
        s.requests = [
          ...s.requests,
          !s.connected ? "offline" : s.loaded === n ? "served" : "unavailable",
        ];
      },
      unload: (s) => {
        s.loaded = "";
        s.connected = false;
        s.online = false;
      },
    },
    [
      [
        "Load mini, start and connect. Serve one mini request.",
        `load mini|start|connect ${port}|request mini`,
        (s) => same(s.requests, ["served"]),
      ],
      [
        "Retain one failed connection, correct the port and request the active model.",
        `load mini|start|connect 99|connect ${port}|request mini`,
        (s) =>
          same(s.connections, ["offline", "ready"]) &&
          same(s.requests, ["served"]),
        "load mini|start|connect 99|request large",
      ],
      [
        "Attempt to load large, then serve mini. Show the difference between an unavailable model, a successful mini call and a request after unloading.",
        `load large|load mini|start|connect ${port}|request large|request mini|unload|request mini`,
        (s) =>
          s.refused === "large" &&
          same(s.requests, ["unavailable", "served", "offline"]),
      ],
    ],
  );
}
export function vector(o: Subject, i: number) {
  const add =
    o.name === "FAISS" ? "add" : o.name === "pgvector" ? "insert" : "upsert";
  return lab(
    i,
    "Index and search embeddings",
    "vectors.plan",
    {
      index: { A: [1, 0], B: [2, 3], C: [0, 1] },
      metric: "dot",
      queries: [],
      hits: [],
    },
    "Enter two comma-separated coordinates. Dot product rewards length. Cosine divides by both lengths. Ties use ID order. Query takes a vector and result count. Compare rankings before and after changing the index.",
    {
      [add + " D 1,1"]: (s, a, v) => {
        one(a, "A B C D");
        const vec = series(v);
        must(
          vec.length === 2 && Math.hypot(...vec),
          "Index a nonzero two-dimensional vector.",
        );
        s.index = { ...s.index, [a]: vec };
        s.hits = [];
      },
      "metric cosine": (s, a) => {
        s.metric = one(a, "dot cosine");
        s.hits = [];
      },
      "query 1,0 2": (s, a, b) => {
        const q = series(a);
        must(
          q.length === 2 && Math.hypot(...q) && Number.isInteger(num(b, 1, 4)),
          "Query with a nonzero pair and a whole count.",
        );
        s.hits = Object.keys(s.index)
          .sort()
          .map((id) => {
            const v = s.index[id];
            return {
              id,
              score: round(
                (v[0] * q[0] + v[1] * q[1]) /
                  (s.metric === "dot"
                    ? 1
                    : Math.hypot(...q) * Math.hypot(...v)),
              ),
            };
          })
          .sort((a, b) => b.score - a.score)
          .slice(0, +b);
        s.queries = [
          ...s.queries,
          { metric: s.metric, q, ids: s.hits.map((v: any) => v.id) },
        ];
      },
    },
    [
      [
        "Find the top two dot product matches to 1,0. Observe why B wins.",
        "query 1,0 2",
        (s) => same(s.queries, [{ metric: "dot", q: [1, 0], ids: ["B", "A"] }]),
      ],
      [
        "Fix the metric so the closest direction to 1,0 ranks first. Keep two results.",
        "metric cosine|query 1,0 2",
        (s) =>
          same(s.queries, [{ metric: "cosine", q: [1, 0], ids: ["A", "B"] }]),
        "metric dot|query 1,0 2",
      ],
      [
        "Compare the top cosine result for 1,1 before and after inserting D at 2,2. Preserve both searches.",
        "metric cosine|query 1,1 1|" + add + " D 2,2|query 1,1 1",
        (s) =>
          same(s.index.D, [2, 2]) &&
          same(s.queries, [
            { metric: "cosine", q: [1, 1], ids: ["B"] },
            { metric: "cosine", q: [1, 1], ids: ["D"] },
          ]),
      ],
    ],
  );
}
export function entropy(o: Subject, i: number) {
  return lab(
    i,
    "Measure symbol uncertainty",
    "source.plan",
    { counts: [1, 1, 1, 1], draws: 1, history: [] },
    "Enter nonnegative frequencies. estimate normalizes them and computes the weighted average of −log₂(p) for observed symbols. Independent draws add information. A zero-frequency term contributes zero.",
    {
      "counts 1,1,1,1": (s, a) => {
        const values = series(a);
        must(
          values.every((x) => x >= 0) && sum(values) > 0,
          "Include a positive count and no negative counts.",
        );
        s.counts = values;
        s.bits = null;
      },
      "draws 3": (s, a) => {
        s.draws = num(a, 1, 30);
        must(Number.isInteger(s.draws), "Use a whole number.");
        s.bits = null;
      },
      estimate: (s) => {
        s.p = s.counts.map((v: number) => v / sum(s.counts));
        s.bits = round(
          sum(s.p.map((v: number) => (v ? -v * Math.log2(v) : 0))) * s.draws,
        );
        s.history = [...s.history, s.bits];
      },
    },
    [
      [
        "Estimate the entropy in bits of the uniform source.",
        "estimate",
        (s) => s.bits === 2 && same(s.counts, [1, 1, 1, 1]),
      ],
      [
        "Repair the counts to 2,1,1,0. Include the unseen symbol and estimate the entropy.",
        "counts 2,1,1,0|estimate",
        (s) => s.bits === 1.5 && same(s.counts, [2, 1, 1, 0]),
        "counts 2,1,1,1|estimate",
      ],
      [
        "Compare three independent draws from the original source and from a deterministic source. Keep both estimates.",
        "draws 3|estimate|counts 1,0,0,0|estimate",
        (s) => same(s.history, [6, 0]) && s.draws === 3 && s.bits === 0,
      ],
    ],
  );
}
export function causal(o: Subject, i: number) {
  return lab(
    i,
    "Standardize a treatment comparison",
    "cohorts.plan",
    {
      strata: ["easy", "hard"],
      A: [
        [90, 100],
        [240, 400],
      ],
      B: [
        [320, 400],
        [50, 100],
      ],
      history: [],
    },
    "Each pair gives successes and trials. crude pools counts separately. standardize uses the same two percentage weights for both treatments. Report the sign of A minus B. A reversal alone does not establish causality.",
    {
      crude: (s) => {
        const pooled = ([[x, n], [y, m]]: number[][]) => (x + y) / (n + m);
        s.delta = round(pooled(s.A) - pooled(s.B));
        delete s.claim;
        s.history = [...s.history, s.delta];
      },
      "standardize 50 50": (s, a, b) => {
        must(
          num(a, 0, 100) + num(b, 0, 100) === 100,
          "The common population weights must add to 100.",
        );
        const weighted = ([[x, n], [y, m]]: number[][]) =>
          ((+a * x) / n + (+b * y) / m) / 100;
        s.weights = [+a, +b];
        s.populations = [...(s.populations || []), s.weights];
        s.delta = round(weighted(s.A) - weighted(s.B));
        delete s.claim;
        s.history = [...s.history, s.delta];
      },
      "report positive": (s, a) => {
        must(
          s.delta !== undefined &&
            one(a, "positive negative") ===
              (s.delta > 0 ? "positive" : "negative"),
          "Check the sign of the latest estimate.",
        );
        s.claim = a;
      },
    },
    [
      [
        "Pool the raw data and report the direction.",
        "crude|report negative",
        (s) => s.delta === -0.08 && s.claim === "negative",
      ],
      [
        "Give both strata equal weight and correct the conclusion.",
        "standardize 50 50|report positive",
        (s) =>
          s.delta === 0.1 &&
          same(s.weights, [50, 50]) &&
          s.claim === "positive",
        "standardize 80 20|report negative",
      ],
      [
        "Reproduce the pooled estimate. Standardize to 20% easy, then 80% easy. Report the last sign and explain the reversal.",
        "crude|standardize 20 80|standardize 80 20|report positive",
        (s) =>
          same(s.history, [-0.08, 0.1, 0.1]) &&
          same(s.populations, [
            [20, 80],
            [80, 20],
          ]) &&
          s.claim === "positive",
      ],
    ],
  );
}
export function timeline(o: Subject, i: number) {
  return lab(
    i,
    "Control motion with keyframes",
    "motion.plan",
    {
      keys: [
        [0, 0],
        [10, 100],
      ],
      curve: "linear",
      samples: [],
    },
    "Keys are frame, position pairs. Set an interior key or replace the endpoint. sample interpolates between the two surrounding keys. ease squares the local fraction, slowing the start.",
    {
      "key 5 20": (s, a, b) => {
        const f = num(a, 0, 10);
        s.keys = [
          ...s.keys.filter((p: number[]) => p[0] !== f),
          [f, num(b, -100, 200)],
        ].sort((a, b) => a[0] - b[0]);
      },
      "curve ease": (s, a) => {
        s.curve = one(a, "linear ease");
      },
      "sample 5": (s, a) => {
        const x = num(a, 0, 10),
          r = Math.max(
            1,
            s.keys.findIndex((v: number[]) => v[0] >= x),
          ),
          [f, v] = s.keys[r - 1],
          [t, w] = s.keys[r];
        s.position = round(
          v + (w - v) * ((x - f) / (t - f)) ** (s.curve === "ease" ? 2 : 1),
        );
        s.samples = [...s.samples, [x, s.position]];
      },
    },
    [
      [
        "Sample the midpoint of the linear move.",
        "sample 5",
        (s) => same(s.samples, [[5, 50]]),
      ],
      [
        "Keep both endpoints. Adjust easing so the midpoint reaches only 25.",
        "curve ease|sample 5",
        (s) =>
          s.curve === "ease" &&
          same(s.samples, [[5, 25]]) &&
          s.keys.length === 2,
        "curve linear|sample 5",
      ],
      [
        "Create a linear overshoot at frame 6 of 120. Verify frames 3, 6, 8 and 10.",
        "key 6 120|sample 3|sample 6|sample 8|sample 10",
        (s) =>
          same(s.samples, [
            [3, 60],
            [6, 120],
            [8, 110],
            [10, 100],
          ]),
      ],
    ],
  );
}
export function syncProject(o: Subject, i: number) {
  return lab(
    i,
    "Synchronize preview and source",
    "project.plan",
    {
      remote: 1,
      base: 1,
      preview: { form: "v1", policy: "open" },
      repo: { form: "v1", policy: "open" },
      events: [],
    },
    "Change the form in Preview. A collaborator can update policy in the source repository. Sync rejects an out-of-date base. Refresh merges a policy-only change. Check that the form survived before publishing.",
    {
      "preview v2": (s, a) => {
        s.preview = { ...s.preview, form: one(a, "v1 v2 v3") };
        s.events = [...s.events, "edited"];
      },
      peer: (s) => {
        s.repo = { ...s.repo, policy: "editor" };
        s.remote++;
        s.events = [...s.events, "peer"];
      },
      refresh: (s) => {
        s.base = s.remote;
        s.preview = { ...s.preview, policy: s.repo.policy };
        s.events = [...s.events, "merged"];
      },
      sync: (s) => {
        if (s.remote !== s.base) {
          s.events = [...s.events, "rejected"];
          return;
        }
        s.repo = { ...s.preview };
        s.remote++;
        s.base = s.remote;
        s.events = [...s.events, "pushed"];
      },
      publish: (s) => {
        must(
          s.repo.policy === "editor" &&
            same(s.repo, s.preview) &&
            s.remote === s.base,
          "Sync an editor-only revision before publishing.",
        );
        s.live = { ...s.repo };
        s.events = [...s.events, "published"];
      },
    },
    [
      [
        "Change the preview form to v2 and push it.",
        "preview v2|sync",
        (s) => s.repo.form === "v2" && s.remote === 2,
      ],
      [
        "Keep the rejected push. Merge the collaborator’s policy without dropping v2, then push.",
        "preview v2|peer|sync|refresh|sync",
        (s) =>
          same(s.events, ["edited", "peer", "rejected", "merged", "pushed"]) &&
          s.repo.form === "v2",
        "preview v2|peer|sync",
      ],
      [
        "Publish v3 after a collaborator changes policy. Keep the editor restriction in the live revision.",
        "preview v3|peer|refresh|sync|publish",
        (s) =>
          s.live?.policy === "editor" &&
          s.live?.form === "v3" &&
          same(s.live, s.repo),
      ],
    ],
  );
}
export function uiTest(o: Subject, i: number) {
  const unit =
    o.name === "Cypress"
      ? "get"
      : o.name === "Playwright"
        ? "getByRole"
        : "find";
  return lab(
    i,
    "Drive an asynchronous interface",
    "browser.spec",
    {
      route: "/",
      tick: 0,
      readyAt: 3,
      clicks: 0,
      visible: "loading",
      events: [],
    },
    "Find the button by its accessible name Save. A click requires the ready state. wait advances virtual time to a condition. tick advances a fixed interval. A slow connection changes the delay. Check the final status text.",
    {
      [unit + " Save"]: (s, a) => {
        s.locator = a;
        s.events = [...s.events, "find " + a];
      },
      slow: (s) => {
        must(!s.tick, "Set the network before advancing time.");
        s.readyAt = 8;
      },
      "tick 3": (s, a) => {
        s.tick += num(a, 1, 10);
        if (s.tick >= s.readyAt) s.visible = "ready";
      },
      "wait ready": (s, a) => {
        one(a, "ready");
        must(s.locator === "Save", "Find the Save button.");
        s.tick = Math.max(s.tick, s.readyAt);
        s.visible = "ready";
        s.waited = true;
      },
      click: (s) => {
        must(
          s.locator === "Save" && s.visible === "ready",
          "Find Save, then wait for readiness.",
        );
        s.clicks++;
        s.visible = "saved";
      },
      "assert saved": (s, a) => {
        must(
          a === s.visible,
          "Compare the expected text to the rendered status.",
        );
        s.last = a;
      },
    },
    [
      [
        "Find Save, advance three ticks, click once and assert saved.",
        unit + " Save|tick 3|click|assert saved",
        (s) => s.tick === 3 && s.last === "saved" && s.clicks === 1,
      ],
      [
        "Repair the selector and wait for readiness before clicking once. Assert saved.",
        unit + " Save|wait ready|click|assert saved",
        (s) => s.waited && s.last === "saved" && s.clicks === 1,
        unit + " Submit|click|assert saved",
      ],
      [
        "Simulate a slow connection. Reach readiness with a condition, then save once and verify the status at the earliest possible tick.",
        "slow|" + unit + " Save|wait ready|click|assert saved",
        (s) =>
          s.readyAt === 8 &&
          s.waited &&
          s.tick === 8 &&
          s.clicks === 1 &&
          s.last === "saved" &&
          s.visible === "saved",
      ],
    ],
  );
}
