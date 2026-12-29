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

export function table(o: Subject, i: number) {
  const key = o.name === "MongoDB" ? "find" : "filter";
  return lab(
    i,
    "Transform a dataset",
    "table.plan",
    {
      rows: [
        { id: "03", qty: 4 },
        { id: "03", qty: 4 },
        { id: "11", qty: null },
        { id: "9", qty: 2 },
        { id: "10", qty: 3 },
      ],
      total: null,
    },
    "Each action replaces the current table. unique keeps the first row per literal id. Filter uses a minimum quantity. Group results after filtering and scaling.",
    {
      [key + " 3"]: (s, a) => {
        const lo = num(a);
        s.rows = s.rows.filter((r: any) => r.qty !== null && r.qty >= lo);
        s.total = null;
      },
      unique: (s) => {
        s.rows = s.rows.filter(
          (r: any, k: number) =>
            s.rows.findIndex((t: any) => t.id === r.id) === k,
        );
        s.total = null;
      },
      "fill 0": (s, a) => {
        s.rows = s.rows.map((r: any) => ({ ...r, qty: r.qty ?? num(a) }));
        s.total = null;
      },
      "scale 2": (s, a) => {
        s.rows = s.rows.map((r: any) => ({
          ...r,
          qty: r.qty === null ? null : r.qty * num(a),
        }));
        s.total = null;
      },
      sum: (s) => {
        s.total = sum(s.rows.map((r: any) => r.qty ?? 0));
      },
      sort: (s) => {
        s.rows = [...s.rows].sort((a, b) => a.qty - b.qty);
      },
    },
    [
      [
        "Keep quantities ≥ 3 and compute the total, including duplicates.",
        key + " 3|sum",
        (s) => s.total === 11 && s.rows.length === 3,
      ],
      [
        "Deduplicate first. Count only quantities ≥ 3. Preserve the leading zero.",
        "unique|" + key + " 3|sum",
        (s) =>
          s.total === 7 &&
          same(
            s.rows.map((r: any) => r.id),
            ["03", "10"],
          ),
        key + " 3|sum",
      ],
      [
        "Fill missing quantities with 1, remove repeated IDs, double every quantity and sort ascending. Compute the final sum.",
        "fill 1|unique|scale 2|sort|sum",
        (s) =>
          s.total === 20 &&
          same(
            s.rows.map((r: any) => r.qty),
            [2, 4, 6, 8],
          ),
      ],
    ],
  );
}
export function arrays(o: Subject, i: number) {
  return lab(
    i,
    "Array pipeline",
    "series.plan",
    { chart: [1, 2, 4, 8], history: [] },
    "Set comma-separated values, transform each element and reduce the resulting array. Save intermediate statistics for comparison.",
    {
      "values 1,2,3": (s, a) => {
        s.chart = series(a);
      },
      "multiply 2": (s, a) => {
        s.chart = s.chart.map((x: number) => x * num(a, -10, 10));
      },
      "add 1": (s, a) => {
        s.chart = s.chart.map((x: number) => x + num(a));
      },
      "reduce mean": (s, a) => {
        one(a, "sum mean median max");
        const values = [...s.chart].sort((a, b) => a - b),
          m = (values.length - 1) / 2;
        s.stat =
          a === "median"
            ? (values[Math.floor(m)] + values[Math.ceil(m)]) / 2
            : a === "sum"
              ? sum(values)
              : a === "mean"
                ? round(sum(values) / values.length)
                : values.at(-1);
        s.history = [...s.history, [a, s.stat]];
      },
    },
    [
      [
        "Double all four elements and report the sum.",
        "multiply 2|reduce sum",
        (s) => same(s.chart, [2, 4, 8, 16]) && s.stat === 30,
      ],
      [
        "Center the original sample at zero by subtracting its mean. Recompute the mean.",
        "add -3.75|reduce mean",
        (s) => s.stat === 0 && same(s.chart, [-2.75, -1.75, 0.25, 4.25]),
        "add -4|reduce mean",
      ],
      [
        "Enter the observations 1,2,3,4,90. Compare mean and median in that order. Explain which resists the outlier.",
        "values 1,2,3,4,90|reduce mean|reduce median",
        (s) =>
          same(s.chart, [1, 2, 3, 4, 90]) &&
          same(s.history, [
            ["mean", 20],
            ["median", 3],
          ]),
      ],
    ],
  );
}
export function graph(o: Subject, i: number) {
  return lab(
    i,
    "Construct and query a directed graph",
    "links.plan",
    { nodes: ["A", "B", "C", "D"], edges: [], route: [] },
    "Create directed edges between nodes. walk finds a shortest directed route. Remove a dependency to break a cycle and query again.",
    {
      "link A B": (s, a, b) => {
        must(a !== b, "Connect two different nodes.");
        one(a, "A B C D");
        one(b, "A B C D");
        s.edges = Array.from(new Set([...s.edges, a + b]));
        s.route = [];
      },
      "cut A B": (s, a, b) => {
        must(s.edges.includes(a + b), "Only remove an existing link.");
        if (a + b === "CB") s.reversed = true;
        if (a + b === "BD")
          s.lost = ["AB", "BD", "AC", "CD"].every((key) =>
            s.edges.includes(key),
          );
        s.edges = s.edges.filter((e: string) => e !== a + b);
        s.route = [];
      },
      "walk A C": (s, a, b) => {
        one(a, "A B C D");
        one(b, "A B C D");
        const q = [a],
          seen = new Set();
        s.route = [];
        while (q.length) {
          const path = q.shift()!,
            end = path.at(-1)!;
          if (end === b) {
            s.route = [...path];
            break;
          }
          if (seen.has(end)) continue;
          seen.add(end);
          for (const edge of s.edges)
            if (edge[0] === end) q.push(path + edge[1]);
        }
      },
    },
    [
      [
        "Link A to B and B to C. Find the route from A to C.",
        "link A B|link B C|walk A C",
        (s) => same(s.route, ["A", "B", "C"]),
      ],
      [
        "Remove the reverse edge. Restore the A to C path through B with only two edges.",
        "link A B|link C B|cut C B|link B C|walk A C",
        (s) =>
          s.reversed && s.edges.length === 2 && same(s.route, ["A", "B", "C"]),
        "link A B|link C B|walk A C",
      ],
      [
        "Build the diamond A→B→D and A→C→D. Simulate failure of B→D, then query A to D through C.",
        "link A B|link B D|link A C|link C D|cut B D|walk A D",
        (s) =>
          same(s.route, ["A", "C", "D"]) &&
          s.edges.includes("AB") &&
          !s.edges.includes("BD") &&
          s.lost === true,
      ],
    ],
  );
}
export function ontology(o: Subject, i: number) {
  return lab(
    i,
    "Reason over class membership",
    "types.graph",
    { facts: [], rules: [], disjoint: [], closure: [], conflict: false },
    "A fact assigns item to a class. A rule X Y means all X are Y. disjoint X Y forbids simultaneous membership. infer computes closure and records conflicts.",
    {
      "fact A": (s, a) => {
        s.facts = [...s.facts, one(a, "A B C D")];
        s.current = false;
      },
      "rule A B": (s, a, b) => {
        s.rules = [...s.rules, [one(a, "A B C D"), one(b, "A B C D")]];
        s.current = false;
      },
      "disjoint A D": (s, a, b) => {
        s.disjoint = [...s.disjoint, [one(a, "A B C D"), one(b, "A B C D")]];
        s.current = false;
      },
      infer: (s) => {
        const all = new Set(s.facts);
        for (let i = 0; i < 4; i++)
          for (const [a, b] of s.rules) if (all.has(a)) all.add(b);
        s.closure = Array.from(all).sort();
        s.conflict = s.disjoint.some(
          ([a, b]: string[]) => all.has(a) && all.has(b),
        );
        s.current = true;
      },
    },
    [
      [
        "State only A. Infer B through a rule.",
        "fact A|rule A B|infer",
        (s) => s.current && s.facts.length === 1 && same(s.closure, ["A", "B"]),
      ],
      [
        "Keep A disjoint from D. Correct the rule so A implies B without contradiction.",
        "fact A|rule A B|disjoint A D|infer",
        (s) =>
          s.current &&
          s.disjoint.length &&
          same(s.closure, ["A", "B"]) &&
          !s.conflict,
        "fact A|rule A D|disjoint A D|infer",
      ],
      [
        "Starting only with A, infer B then C. Show why disjoint A C contradicts that chain.",
        "fact A|rule B C|rule A B|disjoint A C|infer",
        (s) =>
          s.current &&
          s.conflict &&
          same(s.facts, ["A"]) &&
          s.rules.some((r: any) => same(r, ["B", "C"])) &&
          same(s.closure, ["A", "B", "C"]),
      ],
    ],
  );
}
export function solver(o: Subject, i: number) {
  return lab(
    i,
    "Search a bounded model",
    "constraints.plan",
    { domain: "integer x,y in [0,8]", models: [], constraints: [] },
    "total enforces x+y. floor enforces a minimum y. cap bounds x. solve enumerates the domain and maximizes x. Inspect the full witnesses.",
    {
      "total 6": (s, a) => {
        s.total = num(a, 0, 20);
        s.current = false;
      },
      "floor 2": (s, a) => {
        s.floor = num(a, 0, 8);
        s.current = false;
      },
      "cap 4": (s, a) => {
        s.cap = num(a, 0, 8);
        s.current = false;
      },
      solve: (s) => {
        must(s.total != null, "Set total first.");
        const models = [];
        for (let x = 0; x <= 8; x++)
          for (let y = 0; y <= 8; y++)
            if (x + y === s.total && x <= (s.cap ?? 8) && y >= (s.floor ?? 0))
              models.push([x, y]);
        s.models = models;
        s.best = models.at(-1) ?? "infeasible";
        s.current = true;
        s.history = [...(s.history || []), s.best];
      },
    },
    [
      [
        "Find x maximum with total 6 and y at least 2.",
        "total 6|floor 2|solve",
        (s) =>
          s.current && s.total === 6 && s.floor === 2 && same(s.best, [4, 2]),
      ],
      [
        "Repair the inconsistent total to 8 while keeping y ≥ 5 and x ≤ 3.",
        "total 8|floor 5|cap 3|solve",
        (s) =>
          s.current &&
          s.total === 8 &&
          s.floor === 5 &&
          s.cap === 3 &&
          same(s.best, [3, 5]),
        "total 4|floor 5|cap 3|solve",
      ],
      [
        "Require total 12, y ≥ 3 and x ≤ 2. Prove infeasibility, then relax only x to the smallest feasible cap.",
        "total 12|floor 3|cap 2|solve|cap 4|solve",
        (s) =>
          s.current &&
          s.total === 12 &&
          s.floor === 3 &&
          s.cap === 4 &&
          same(s.history, ["infeasible", [4, 8]]),
      ],
    ],
  );
}
export function experiment(o: Subject, i: number) {
  return lab(
    i,
    "Challenge a paired experiment",
    "study.plan",
    {
      pairs: [
        [20, 16],
        [12, 11],
        [18, 14],
        [22, 18],
        [25, 23],
        [15, 12],
      ],
      metric: "old minus new, milliseconds",
      reports: [],
    },
    "Register a minimum improvement before analysis. Analyze paired differences using their sample mean and standard error. The lab uses a sensitivity bound of mean minus two standard errors, not a formal confidence guarantee. Shift subtracts overhead from each gain.",
    {
      "register 1": (s, a) => {
        must(
          !s.reports.length && s.margin == null,
          "Set one margin before any analysis.",
        );
        s.margin = num(a, 0, 10);
      },
      "shift 2": (s, a) => {
        s.shift = num(a, 0, 8);
      },
      analyze: (s) => {
        must(s.margin != null, "Register before examining the result.");
        const values = s.pairs.map(
            ([x, y]: number[]) => x - y - (s.shift || 0),
          ),
          mean = sum(values) / values.length,
          se = Math.sqrt(
            sum(values.map((v: number) => (v - mean) ** 2)) /
              (values.length * (values.length - 1)),
          );
        delete s.conclusion;
        s.chart = values;
        s.reports = [
          ...s.reports,
          {
            mean: round(mean),
            se: round(se),
            lower: round(mean - 2 * se),
            margin: s.margin,
            decision: mean - 2 * se > s.margin ? "support" : "withhold",
          },
        ];
      },
      "report support": (s, a) => {
        must(s.reports.length, "Analyze first.");
        s.conclusion = one(a, "support withhold");
      },
    },
    [
      [
        "Preregister a 1 ms margin and estimate the unshifted paired effect.",
        "register 1|analyze",
        (s) => s.margin === 1 && s.reports[0]?.mean === 3,
      ],
      [
        "Use the stated margin of 2.5 ms. Correct the claim by accounting for uncertainty.",
        "register 2.5|analyze|report withhold",
        (s) =>
          s.margin === 2.5 &&
          s.reports[0]?.mean === 3 &&
          s.conclusion === "withhold",
        "register 2.5|analyze|report support",
      ],
      [
        "Register 1 ms. Compare the original and a 2 ms overhead scenario, then report the conservative decision.",
        "register 1|analyze|shift 2|analyze|report withhold",
        (s) =>
          s.margin === 1 &&
          same(
            s.reports.map((r: any) => r.mean),
            [3, 1],
          ) &&
          s.conclusion === "withhold",
      ],
    ],
  );
}
export function defense(o: Subject, i: number) {
  return lab(
    i,
    "Audit an examination record",
    "panel.audit",
    { revision: 1, records: {}, dissent: [] },
    "This rehearsal cannot verify a learner. Each examiner must independently rerun, question, receive an answer and decide. Revising resets active votes but keeps historical dissent.",
    {
      "rerun A": (s, a) => {
        one(a, "A B");
        s.records = { ...s.records, [a]: "ran" };
      },
      "ask A": (s, a) => {
        must(s.records[a] === "ran", "A fresh rerun is required.");
        s.records = { ...s.records, [a]: "asked" };
      },
      "answer A": (s, a) => {
        must(s.records[a] === "asked", "Answer an open objection.");
        s.records = { ...s.records, [a]: "answered" };
      },
      "vote A pass": (s, a, b) => {
        must(s.records[a] === "answered", "Do not vote before a response.");
        s.records = { ...s.records, [a]: one(b, "pass revise") };
        if (b === "revise") s.dissent = [...s.dissent, a + "@" + s.revision];
      },
      revise: (s) => {
        s.revision++;
        s.records = {};
      },
    },
    [
      [
        "Complete the objection cycle for A and record a pass.",
        "rerun A|ask A|answer A|vote A pass",
        (s) => s.records.A === "pass",
      ],
      [
        "Keep A's pass. Obtain and answer B's independent objection before B votes to revise.",
        "rerun A|ask A|answer A|vote A pass|rerun B|ask B|answer B|vote B revise",
        (s) => s.records.A === "pass" && s.records.B === "revise",
        "rerun A|ask A|answer A|vote A pass|vote B revise",
      ],
      [
        "Preserve A’s dissent on revision 1, revise, then earn two new independent passes on revision 2.",
        "rerun A|ask A|answer A|vote A revise|revise|rerun A|ask A|answer A|vote A pass|rerun B|ask B|answer B|vote B pass",
        (s) =>
          s.revision === 2 &&
          s.records.A === "pass" &&
          s.records.B === "pass" &&
          s.dissent.includes("A@1"),
      ],
    ],
  );
}
