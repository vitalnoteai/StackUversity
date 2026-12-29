import {
  lab,
  must,
  num,
  one,
  series,
  round,
  sum,
  order,
  same,
  type Subject,
  type Model,
  type State,
  type Action,
} from "./machine.ts";

export function research(o: Subject, i: number) {
  const docs = [
    {
      id: "P1",
      year: 2023,
      text: "harbor delay simulation",
      status: "published",
      cites: [],
    },
    {
      id: "P2",
      year: 2025,
      text: "harbor delay replication",
      status: "withdrawn",
      cites: ["P1"],
    },
    {
      id: "P3",
      year: 2024,
      text: "harbor delay experiment",
      status: "published",
      cites: ["P1"],
    },
    {
      id: "P4",
      year: 2025,
      text: "harbor arrival experiment",
      status: "published",
      cites: ["P3"],
    },
  ];
  return lab(
    i,
    "Search and trace a local corpus",
    "search.query",
    { corpus: docs, hits: [], library: [] },
    "Synthetic records only. Search matches every term. Filter by status or earliest year, follow a citation, and save the current selection. Searches reset results, not the saved library.",
    {
      "search harbor…": (s, a, b, c, q) => {
        const terms = q.toLowerCase().split(/\s+/);
        s.hits = docs
          .filter((d) => terms.every((t) => d.text.includes(t)))
          .map((d) => d.id);
      },
      "since 2024": (s, a) => {
        s.hits = s.hits.filter(
          (id: string) => docs.find((d) => d.id === id)!.year >= num(a),
        );
      },
      published: (s) => {
        s.hits = s.hits.filter(
          (id: string) => docs.find((d) => d.id === id)!.status === "published",
        );
      },
      "references P3": (s, a) => {
        must(s.hits.includes(a), "Select a result first.");
        s.hits = docs.find((d) => d.id === a)!.cites;
        s.from = a;
      },
      save: (s) => {
        s.library = Array.from(new Set([...s.library, ...s.hits]));
      },
    },
    [
      [
        "Find and save both experiment papers.",
        "search experiment|save",
        (s) => same([...s.library].sort(), ["P3", "P4"]),
      ],
      [
        "Save only published delay studies from 2024 onward.",
        "search delay|since 2024|published|save",
        (s) => same(s.library, ["P3"]),
        "search delay|since 2024|save",
      ],
      [
        "Start with the arrival experiment. Save it and walk its references two levels back. Preserve citation order.",
        "search arrival|save|references P4|save|references P3|save",
        (s) => s.from === "P3" && same(s.library, ["P4", "P3", "P1"]),
      ],
    ],
  );
}
export function retrieval(o: Subject, i: number) {
  const j = order(o),
    topic = ["ferry", "train", "tram", "bus", "shuttle"][j % 5];
  const docs = [
    ["A", topic + " seats capacity", 18, "draft"],
    ["B", topic + " capacity", 12, "approved"],
    ["C", "boat speed", 9, "approved"],
  ];
  return lab(
    i,
    "Ground a response in evidence",
    "brief.prompt",
    { sources: docs, scope: "all", hits: [], answers: [] },
    "This local word-overlap model ranks matches, keeping source order on ties. Use scope before asking. Cite the winning passage or abstain on zero overlap. Try different wording.",
    {
      "scope approved": (s, a) => {
        s.scope = one(a, "approved all");
        s.hits = [];
      },
      ["ask " + topic + " capacity…"]: (s, a, b, c, q) => {
        const words = Array.from(
          new Set(q.toLowerCase().match(/[a-z]+/g) || []),
        );
        s.query = q;
        s.hits = docs
          .filter((d) => s.scope === "all" || d[3] === s.scope)
          .map((d) => ({
            id: d[0],
            score: words.filter((w) => String(d[1]).split(" ").includes(w))
              .length,
            value: d[2],
          }))
          .filter((x) => x.score)
          .sort((a, b) => b.score - a.score);
      },
      answer: (s) => {
        must(s.query, "Ask a question first.");
        const hit = s.hits[0];
        s.answers = [
          ...s.answers,
          hit ? hit.value + " [" + hit.id + "]" : "unknown",
        ];
      },
      clear: (s) => {
        s.hits = [];
        s.query = "";
        s.answers = [];
      },
    },
    [
      [
        `Find the draft ${topic} capacity. Show the answer with its source.`,
        "ask " + topic + " capacity|answer",
        (s) => same(s.answers, ["18 [A]"]),
      ],
      [
        `Repair the scope so the ${topic} capacity answer cites only approved source B.`,
        "scope approved|ask " + topic + " capacity|answer",
        (s) => s.scope === "approved" && same(s.answers, ["12 [B]"]),
        "ask " + topic + " seats|answer",
      ],
      [
        "Use approved sources only. Answer capacity, then boat speed, then an unsupported fare question. Preserve all three results.",
        "scope approved|ask capacity|answer|ask boat speed|answer|ask fare|answer",
        (s) =>
          s.scope === "approved" &&
          same(s.answers, ["12 [B]", "9 [C]", "unknown"]),
      ],
    ],
  );
}
export function toolCall(o: Subject, i: number) {
  const key = "job" + order(o);
  return lab(
    i,
    "Route a structured call",
    "request.plan",
    {
      callID: key,
      model: o.name,
      limit: 16,
      usage: 0,
      events: [],
      permission: "read",
    },
    "Allocate input and output units within the limit. A response must match the pending call ID. Only approved writes may have effects. This model makes no network calls.",
    {
      "budget 8 4": (s, a, b) => {
        const n = num(a, 1, 16) + num(b, 1, 16);
        must(n <= s.limit, "Reserve fewer units or reduce the prompt.");
        s.usage = n;
      },
      "call read": (s, a) => {
        must(s.usage, "Plan a budget before sending a request.");
        s.pending = one(a, "read write");
      },
      approve: (s) => {
        must(s.pending === "write", "Approve a pending write only.");
        s.permission = "write";
      },
      ["reply " + key]: (s, a) => {
        must(s.pending, "Send a call first.");
        const result =
          a !== s.callID
            ? "stale"
            : s.pending === "write" && s.permission !== "write"
              ? "held"
              : s.pending;
        s.events = [...s.events, result];
        if (["read", "write"].includes(result)) {
          s.pending = "";
          s.permission = "read";
        }
      },
    },
    [
      [
        "Allocate 8 input and 4 output units. Complete a read.",
        "budget 8 4|call read|reply " + key,
        (s) => s.usage === 12 && same(s.events, ["read"]),
      ],
      [
        "Keep the stale response for diagnosis. Complete the pending read without overspending.",
        "budget 8 4|call read|reply old|reply " + key,
        (s) => same(s.events, ["stale", "read"]),
        "budget 14 6|call read|reply old",
      ],
      [
        "Use exactly 16 units. Demonstrate a held write, approve it, complete it, then show a fresh write still needs approval.",
        "budget 10 6|call write|reply " +
          key +
          "|approve|reply " +
          key +
          "|call write|reply " +
          key,
        (s) => s.usage === 16 && same(s.events, ["held", "write", "held"]),
      ],
    ],
  );
}
export function patch(o: Subject, i: number) {
  return lab(
    i,
    "Review a proposed repository change",
    "review.patch",
    {
      repo: {
        app: "handle(key) → store(key)",
        store: "adds every delivery",
        spec: "one write per key",
        notes: "author edits",
      },
      proposal: {
        A: "store checks existing keys",
        B: "spec accepts two writes",
        C: "notes replaced",
        D: "app validates quantity",
      },
      reviewed: [],
      selection: [],
      applied: [],
      runs: [],
    },
    "Inspect the caller and the storage contract. Select only authorized hunks. apply installs the selection. test replays a duplicate and invalid input. restore returns to the author's snapshot.",
    {
      "inspect app": (s, a) => {
        one(a, "app store spec notes");
        s.reviewed = Array.from(new Set([...s.reviewed, a]));
        s.view = s.repo[a];
      },
      "select A": (s, a) => {
        one(a, "A B C D");
        s.selection = Array.from(new Set([...s.selection, a]));
      },
      apply: (s) => {
        must(s.selection.length, "Choose at least one change.");
        s.applied = s.selection;
        s.selection = [];
        s.checked = false;
        s.diff = s.applied.map((x: string) => s.proposal[x]);
      },
      test: (s) => {
        const p = s.applied;
        const report = {
          writes: p.includes("A") ? 1 : 2,
          invalid: p.includes("D") ? "denied" : "saved",
          protected: !p.includes("B") && !p.includes("C"),
        };
        s.runs = [...s.runs, report];
        s.checked = true;
      },
      restore: (s) => {
        s.applied = [];
        s.selection = [];
        s.checked = false;
        s.diff = [];
        s.restored = true;
      },
    },
    [
      [
        "Trace app into store, apply only the duplicate fix and test.",
        "inspect app|inspect store|select A|apply|test",
        (s) =>
          s.reviewed.includes("app") &&
          s.reviewed.includes("store") &&
          same(s.applied, ["A"]) &&
          s.checked,
      ],
      [
        "Detect the weakened test in a run, restore the snapshot and apply only the storage fix. Keep both results.",
        "select B|apply|test|restore|select A|apply|test",
        (s) =>
          s.restored &&
          s.runs.some((r: any) => !r.protected) &&
          same(s.applied, ["A"]) &&
          s.checked,
        "select B|apply|test",
      ],
      [
        "Inspect spec and notes. Capture the unpatched failure. Apply both functional fixes, protect the tests and author edits, then replay.",
        "inspect spec|inspect notes|test|select D|select A|apply|test",
        (s) =>
          s.reviewed.includes("spec") &&
          s.reviewed.includes("notes") &&
          s.runs[0]?.writes === 2 &&
          s.checked &&
          s.runs.at(-1)?.writes === 1 &&
          s.runs.at(-1)?.invalid === "denied" &&
          s.runs.at(-1)?.protected,
      ],
    ],
  );
}
export function evaluate(o: Subject, i: number) {
  return lab(
    i,
    "Evaluate a decision threshold",
    "eval.plan",
    {
      labels: [0, 0, 1, 1, 1],
      scores: [0.1, 0.4, 0.35, 0.7, 0.85],
      history: [],
    },
    "Prediction is positive when score ≥ threshold. Compute precision and recall, then save each operating point. A perfect true-positive rate can admit false positives.",
    {
      "threshold 0.5": (s, a) => {
        const threshold = num(a, 0, 1);
        s.threshold = threshold;
        s.predicted = s.scores.map((v: number) => Number(v >= threshold));
        s.current = false;
      },
      evaluate: (s) => {
        must(s.predicted, "Choose a threshold first.");
        const hits = s.predicted.filter(
          (x: number, k: number) => x && s.labels[k],
        ).length;
        s.precision = round(hits / (sum(s.predicted) || 1));
        s.recall = round(hits / sum(s.labels));
        s.current = true;
      },
      save: (s) => {
        must(s.current, "Evaluate the current threshold first.");
        s.history = [
          ...s.history,
          { threshold: s.threshold, precision: s.precision, recall: s.recall },
        ];
      },
    },
    [
      [
        "Evaluate and save threshold 0.5.",
        "threshold 0.5|evaluate|save",
        (s) => s.history[0]?.threshold === 0.5,
      ],
      [
        "Lower the threshold enough to achieve full recall while keeping precision at least 0.75.",
        "threshold 0.35|evaluate",
        (s) => s.current && s.recall === 1 && s.precision >= 0.75,
        "threshold 0.65|evaluate",
      ],
      [
        "Save a high-precision point with at least 0.6 recall. Then save a full-recall point with precision ≥ 0.75.",
        "threshold 0.6|evaluate|save|threshold 0.3|evaluate|save",
        (s) =>
          s.history[0]?.precision === 1 &&
          s.history[0]?.recall >= 0.6 &&
          s.history[1]?.recall === 1 &&
          s.history[1]?.precision >= 0.75,
      ],
    ],
  );
}
export function train(o: Subject, i: number) {
  const target = 2 + (order(o) % 4);
  return lab(
    i,
    "Fit a linear model",
    "experiment.plan",
    {
      target,
      weight: 0,
      rate: 0.1,
      loss: target * target,
      chart: [target * target],
      runs: [],
    },
    "Loss = (weight − target)². Each update subtracts rate × 2 × (weight − target). Rates above 1 diverge. Save the loss before resetting to compare experiments.",
    {
      "rate 0.25": (s, a) => {
        s.rate = num(a, 0, 1.5);
      },
      "fit 3": (s, a) => {
        const count = num(a, 1, 12);
        must(
          Number.isInteger(count) && s.chart.length + count < 40,
          "Use up to 38 total integer updates.",
        );
        for (let k = 0; k < count; k++) {
          s.weight = round(s.weight - s.rate * 2 * (s.weight - s.target));
          s.loss = round((s.weight - s.target) ** 2);
          s.chart = [...s.chart, s.loss];
        }
      },
      save: (s) => {
        s.runs = [
          ...s.runs,
          { rate: s.rate, updates: s.chart.length - 1, loss: s.loss },
        ];
      },
      reset: (s) => {
        s.weight = 0;
        s.loss = s.target ** 2;
        s.chart = [s.loss];
      },
    },
    [
      [
        "Run three updates at rate 0.25. Save the experiment.",
        "rate 0.25|fit 3|save",
        (s) => s.runs[0]?.updates === 3 && s.runs[0]?.rate === 0.25,
      ],
      [
        "Repair the unstable run. Reduce loss below 0.01 in at most eight updates.",
        "rate 0.4|fit 5",
        (s) => s.loss < 0.01 && s.chart.length <= 9,
        "rate 1.25|fit 3",
      ],
      [
        "Compare two fresh six-step runs. Start with rate 0.1, then reach lower loss using a different rate. Save both.",
        "rate 0.1|fit 6|save|reset|rate 0.3|fit 6|save",
        (s) =>
          s.runs.length === 2 &&
          s.runs[0].updates === 6 &&
          s.runs[1].updates === 6 &&
          s.runs[0].rate === 0.1 &&
          s.runs[1].loss < s.runs[0].loss &&
          s.runs[1].rate !== 0.1,
      ],
    ],
  );
}
