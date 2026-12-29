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

export function schema(o: Subject, i: number) {
  return lab(
    i,
    "Validate an incoming record",
    "schema.rules",
    {
      fields: {},
      records: [
        { id: "01", count: 3 },
        { id: 1, count: 2 },
        { id: "02", count: "4" },
        { id: "03", count: -1 },
        { id: "04", count: 4, debug: true },
      ],
    },
    "Declare required fields. Types are strict. A positive field requires a number greater than zero. closed rejects unknown fields. Row numbers start at 1.",
    {
      "field id text": (s, a, b) => {
        one(a, "id count");
        one(b, "text number positive");
        s.fields = { ...s.fields, [a]: b };
        s.accepted = null;
      },
      closed: (s) => {
        s.closed = true;
        s.accepted = null;
      },
      validate: (s) => {
        s.accepted = s.records.flatMap((r: State, k: number) =>
          Object.entries(s.fields).every(([key, kind]) =>
            kind === "text"
              ? typeof r[key] === "string"
              : typeof r[key] === "number" && (kind === "number" || r[key] > 0),
          ) &&
          (!s.closed || Object.keys(r).every((x) => Object.hasOwn(s.fields, x)))
            ? [k + 1]
            : [],
        );
      },
    },
    [
      [
        "Require text IDs. Run validation without checking quantities.",
        "field id text|validate",
        (s) => same(s.accepted, [1, 3, 4, 5]),
      ],
      [
        "Accept only text IDs with positive numeric counts. Allow additional fields.",
        "field id text|field count positive|validate",
        (s) => same(s.accepted, [1, 5]),
        "field id text|field count number|validate",
      ],
      [
        "Declare both fields, reject negative quantities and reject unexpected fields. Only row 1 should pass.",
        "field id text|field count positive|closed|validate",
        (s) => same(s.accepted, [1]) && s.closed,
      ],
    ],
  );
}
export function merge(o: Subject, i: number) {
  return lab(
    i,
    "Reconcile concurrent changes",
    "merge.plan",
    {
      base: { title: "Draft", qty: 3 },
      mine: { title: "Draft", qty: 3 },
      peer: { title: "Draft", qty: 3 },
      conflicts: [],
    },
    "Edit mine and peer independently. A three-way merge preserves independent edits. A conflict needs an explicit choice before saving.",
    {
      "edit mine qty 4": (s, a, b, c) => {
        one(a, "mine peer");
        one(b, "qty title");
        s[a] = { ...s[a], [b]: b === "qty" ? num(c) : c };
        s.merged = null;
        s.saved = null;
      },
      merge: (s) => {
        s.merged = {};
        s.conflicts = [];
        for (const key of ["title", "qty"]) {
          const x = s.mine[key],
            y = s.peer[key],
            z = s.base[key];
          if (x !== z && y !== z && x !== y) s.conflicts.push(key);
          else s.merged[key] = x === z ? y : x;
        }
        s.wasConflict = s.conflicts.length > 0;
      },
      "resolve qty peer": (s, a, b) => {
        must(
          s.merged && s.conflicts.includes(a),
          "Merge the competing edits first.",
        );
        s.merged = { ...s.merged, [a]: s[one(b, "mine peer")][a] };
        s.conflicts = s.conflicts.filter((x: string) => x !== a);
      },
      save: (s) => {
        must(
          s.merged && !s.conflicts.length,
          "Resolve each conflict before saving.",
        );
        s.saved = s.merged;
      },
    },
    [
      [
        "Set local qty to 4, peer title to Open, then merge and save.",
        "edit mine qty 4|edit peer title Open|merge|save",
        (s) => s.saved?.qty === 4 && s.saved?.title === "Open",
      ],
      [
        "Preserve both competing edits. Resolve the quantity conflict in favor of 6 and save.",
        "edit mine qty 4|edit peer qty 6|merge|resolve qty peer|save",
        (s) => s.wasConflict && s.saved?.qty === 6 && s.mine.qty === 4,
        "edit mine qty 4|edit peer qty 6|merge|save",
      ],
      [
        "Create conflicting quantity and title edits. Save your title Ready and the peer quantity 9.",
        "edit mine title Ready|edit mine qty 1|edit peer title Hold|edit peer qty 9|merge|resolve title mine|resolve qty peer|save",
        (s) =>
          s.saved?.title === "Ready" &&
          s.saved?.qty === 9 &&
          s.peer.title !== "Draft" &&
          s.peer.title !== "Ready" &&
          s.mine.qty !== 3 &&
          s.mine.qty !== 9 &&
          s.wasConflict,
      ],
    ],
  );
}
export function attention(o: Subject, i: number) {
  return lab(
    i,
    "Inspect a masked attention head",
    "head.plan",
    { scores: [0, 0, 0], values: [2, 6, 40], positions: 3, history: [] },
    "The mask retains the first k entries. The softmax divides each exponential by the sum over visible positions. The weighted output uses the displayed values.",
    {
      "mask 2": (s, a) => {
        s.positions = +one(a, "1 2 3");
        s.current = false;
      },
      "logits 0,0,1": (s, a) => {
        const x = series(a);
        must(
          x.length === 3 && x.every((v) => Math.abs(v) <= 10),
          "Enter three scores in the range -10 to 10.",
        );
        s.scores = x;
        s.current = false;
      },
      attend: (s) => {
        const exp = s.scores.map((x: number, k: number) =>
          k < s.positions ? Math.exp(x) : 0,
        );
        s.chart = exp.map((x: number) => round(x / sum(exp)));
        s.output = round(
          sum(exp.map((x: number, k: number) => x * s.values[k])) / sum(exp),
        );
        s.history = [...s.history, s.output];
        s.current = true;
      },
    },
    [
      [
        "Use equal weights over the first two positions. Produce 4.",
        "mask 2|attend",
        (s) => s.current && s.positions === 2 && s.output === 4,
      ],
      [
        "Remove the future-value leak without changing the supplied logits. The result should be 4.",
        "logits 0,0,8|mask 2|attend",
        (s) => s.current && same(s.scores, [0, 0, 8]) && s.output === 4,
        "logits 0,0,8|attend",
      ],
      [
        "Mask the third value. Show the mean first, then favor the second position enough to reach at least 5.8.",
        "mask 2|attend|logits 0,4,0|attend",
        (s) =>
          s.current &&
          s.positions === 2 &&
          s.history[0] === 4 &&
          s.output >= 5.8,
      ],
    ],
  );
}
export function publication(o: Subject, i: number) {
  return lab(
    i,
    "Build a reproducible manuscript",
    "paper.plan",
    {
      references: ["lee24", "river25"],
      cited: [],
      data: "v1",
      release: [],
      errors: [],
    },
    "cite adds a key. build resolves citations against the library and binds the current data revision. archive preserves a successful build. Changing data or references requires rebuilding.",
    {
      "cite lee24": (s, a) => {
        s.cited = Array.from(new Set([...s.cited, a]));
        s.built = false;
      },
      "rev v2": (s, a) => {
        s.data = one(a, "v1 v2");
        s.built = false;
      },
      build: (s) => {
        s.errors = s.cited.filter((x: string) => !s.references.includes(x));
        s.built = s.cited.length && !s.errors.length;
      },
      archive: (s) => {
        must(
          s.built,
          "Build again with at least one valid citation and no unresolved references.",
        );
        s.release = [...s.release, { data: s.data, keys: s.cited }];
      },
    },
    [
      [
        "Cite lee24 and build successfully.",
        "cite lee24|build",
        (s) => !!s.built && same(s.cited, ["lee24"]),
      ],
      [
        "Repair the missing reference, build and archive both papers.",
        "cite lee24|cite river25|build|archive",
        (s) => s.release[0]?.keys.length === 2,
        "cite lee24|cite river24|build|archive",
      ],
      [
        "Archive v1 with only lee24. Then add river25, change data to v2 and produce a new archive. Keep the original intact.",
        "cite lee24|build|archive|rev v2|cite river25|build|archive",
        (s) =>
          same(s.release, [
            { data: "v1", keys: ["lee24"] },
            { data: "v2", keys: ["lee24", "river25"] },
          ]),
      ],
    ],
  );
}
export function queue(o: Subject, i: number) {
  return lab(
    i,
    "Schedule a discrete-event queue",
    "events.plan",
    { servers: [0], log: [], waiting: 0 },
    "Each arrival uses the earliest available server. service time is positive. Use an additional server to reduce waiting. Enter arrivals chronologically.",
    {
      server: (s) => {
        must(
          !s.log.length && s.servers.length < 3,
          "Set up at most three servers before the first arrival.",
        );
        s.servers = [...s.servers, 0];
      },
      "arrive 0 5": (s, a, b) => {
        const t = num(a, 0),
          d = num(b, 1);
        must(t >= (s.log.at(-1)?.t ?? 0), "Enter arrivals in time order.");
        const free = Math.min(...s.servers),
          k = s.servers.indexOf(free),
          start = Math.max(t, free);
        s.waiting += start - t;
        s.servers = s.servers.with(k, start + d);
        s.log = [...s.log, { t, start, finish: start + d }];
      },
    },
    [
      [
        "Run a five-unit job at 0 followed by a two-unit job at 3 on a single server.",
        "arrive 0 5|arrive 3 2",
        (s) => s.waiting === 2 && s.log[1]?.finish === 7,
      ],
      [
        "Keep both arrivals and eliminate the wait by changing server capacity.",
        "server|arrive 0 5|arrive 3 2",
        (s) =>
          s.waiting === 0 &&
          s.servers.length === 2 &&
          same(
            s.log.map((x: any) => x.finish),
            [5, 5],
          ),
        "arrive 0 5|arrive 3 2",
      ],
      [
        "Use two servers. Schedule (arrival, duration) pairs (0,5), (1,3), (2,4), (6,1). Show the resulting wait.",
        "server|arrive 0 5|arrive 1 3|arrive 2 4|arrive 6 1",
        (s) =>
          s.servers.length === 2 &&
          same(
            s.log.map((x: any) => [x.t, x.finish]),
            [
              [0, 5],
              [1, 4],
              [2, 8],
              [6, 7],
            ],
          ),
      ],
    ],
  );
}
export function parallel(o: Subject, i: number) {
  return lab(
    i,
    "Partition a bounded workload",
    "parallel.plan",
    { units: 24, workers: 1, serial: 3, history: [] },
    "Divide 24 tasks into waves of concurrent work, rounding up. Each wave costs one unit. Synchronization costs one unit per worker after the first. Add the serial setup.",
    {
      "workers 4": (s, a) => {
        s.workers = num(a, 1, 16);
        must(Number.isInteger(s.workers), "Workers must be whole.");
      },
      profile: (s) => {
        const n = s.workers;
        s.elapsed = s.serial + Math.ceil(s.units / n) + n - 1;
        s.history = [...s.history, [n, s.elapsed]];
        s.chart = s.history.map((p: number[]) => p[1]);
      },
    },
    [
      [
        "Record elapsed time with four workers.",
        "workers 4|profile",
        (s) => same(s.history, [[4, 12]]),
      ],
      [
        "Keep the 12-worker measurement and find a faster setup.",
        "workers 12|profile|workers 4|profile",
        (s) => {
          const baseline = s.history.find(
            ([workers]: number[]) => workers === 12,
          );
          return (
            !!baseline &&
            s.history.some(([, elapsed]: number[]) => elapsed < baseline[1])
          );
        },
        "workers 12|profile",
      ],
      [
        "Compare one, four and eight workers. Add another distinct worker count that ties the fastest run.",
        "profile|workers 4|profile|workers 8|profile|workers 6|profile",
        (s) =>
          same(s.history.slice(0, 3), [
            [1, 27],
            [4, 12],
            [8, 13],
          ]) &&
          s.history.length === 4 &&
          s.workers !== 4 &&
          s.elapsed === 12,
      ],
    ],
  );
}
