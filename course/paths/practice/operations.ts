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

export function resources(o: Subject, i: number) {
  const labels = [
    "Lambda",
    "Function App",
    "Cloud Run",
    "Worker",
    "Deployment",
    "Deploy",
    "Web Service",
    "Service",
    "Machine",
    "Droplet",
    "container",
    "service",
    "pod",
    "Deployment",
    "release",
    "overlay",
    "resource",
    "resource",
    "stack",
    "host",
    "image",
    "pod",
    "pod",
  ];
  const name = o.id.startsWith("t17") ? labels[order(o) - 1] : "sandbox";
  return lab(
    i,
    "Provision and retire " + name,
    "resources.plan",
    {
      kind: name,
      scope: "none",
      desired: 0,
      running: 0,
      ready: 0,
      disk: 0,
      traffic: 0,
      cost: 0,
    },
    "All resources are simulated. Plan a capacity, apply it within the sandbox and mark passing instances ready. Each ready instance serves 10 requests. Destroying compute leaves disks.",
    {
      "scope lab": (s, a) => {
        one(a, "lab");
        s.scope = a;
      },
      "plan 3": (s, a) => {
        s.desired = num(a, 1, 8);
        must(Number.isInteger(s.desired), "Use a whole replica count.");
      },
      apply: (s) => {
        must(
          s.scope === "lab" && s.desired,
          "Select lab and plan capacity first.",
        );
        s.running = s.desired;
        s.disk = s.running;
        s.ready = 0;
      },
      "healthy 2": (s, a) => {
        s.ready = num(a, 0, s.running);
        must(Number.isInteger(s.ready), "Readiness counts whole instances.");
      },
      "route 20": (s, a) => {
        const volume = num(a, 0, 80);
        s.rejected = volume > s.ready * 10;
        s.traffic = s.rejected ? 0 : volume;
        if (volume >= 35 && !s.rejected) s.served = volume;
      },
      destroy: (s) => {
        must(!s.traffic, "Drain traffic with route 0.");
        s.running = s.ready = s.desired = 0;
        s.removed = true;
      },
      purge: (s) => {
        must(!s.running, "Stop compute before deleting disks.");
        s.disk = 0;
      },
    },
    [
      [
        "Provision three instances in lab and mark two healthy.",
        "scope lab|plan 3|apply|healthy 2",
        (s) => s.running === 3 && s.ready === 2,
      ],
      [
        "Route 25 requests without a rejection. Retain exactly three running instances.",
        "scope lab|plan 3|apply|healthy 3|route 25",
        (s) => s.traffic === 25 && s.running === 3 && !s.rejected,
        "scope lab|plan 3|apply|healthy 2|route 25",
      ],
      [
        "Serve at least 35, drain traffic and retire every resource including disks.",
        "scope lab|plan 4|apply|healthy 4|route 35|route 0|destroy|purge",
        (s) =>
          s.served >= 35 && s.removed && !s.disk && !s.running && !s.traffic,
      ],
    ],
  );
}
export function delivery(o: Subject, i: number) {
  return lab(
    i,
    "Promote a verified revision",
    "release.plan",
    { live: "v1", tested: "", budget: 2, rollouts: [] },
    "A deployment requires the same build and successful test revision. A sample above the error budget must roll back. Preserve deployment history.",
    {
      "build v2": (s, a) => {
        s.build = one(a, "v2 v3");
      },
      "test v2": (s, a) => {
        must(a === s.build, "Tests must run against the build under review.");
        s.tested = a;
      },
      deploy: (s) => {
        must(
          s.tested && s.tested === s.build,
          "Run tests on this exact build.",
        );
        s.prior = s.live;
        s.live = s.tested;
        s.rollouts = [...s.rollouts, s.live];
        s.health = "unknown";
      },
      "sample 3": (s, a) => {
        s.health = num(a, 0, 100) > s.budget ? "breach" : "healthy";
      },
      rollback: (s) => {
        must(
          s.health === "breach" && s.prior,
          "Verify the failed deployment before rollback.",
        );
        s.failed = s.live;
        s.live = s.prior;
        s.health = "unknown";
      },
    },
    [
      [
        "Build, test and deploy v2.",
        "build v2|test v2|deploy",
        (s) => s.live === "v2",
      ],
      [
        "Retain the 3% sample. Recover to v1 after the budget breach and verify with a 1% sample.",
        "build v2|test v2|deploy|sample 3|rollback|sample 1",
        (s) => s.failed === "v2" && s.live === "v1" && s.health === "healthy",
        "build v2|test v2|deploy|sample 3",
      ],
      [
        "Deploy a v2 that breaches, roll back, then ship tested v3 and demonstrate healthy traffic.",
        "build v2|test v2|deploy|sample 9|rollback|build v3|test v3|deploy|sample 0",
        (s) => s.live === "v3" && s.failed === "v2" && s.health === "healthy",
      ],
    ],
  );
}
export function metrics(o: Subject, i: number) {
  const latency = [80, 90, 220, 210, 140, 70];
  return lab(
    i,
    "Investigate a service spike",
    "panel.query",
    {
      minutes: [1, 2, 3, 4, 5, 6],
      latency,
      errors: [0, 1, 4, 7, 1, 0],
      selected: "",
      chart: [],
    },
    "Query latency or errors, then select an inclusive window by minute. The alert fires when the selected aggregate exceeds its threshold.",
    {
      "query latency": (s, a) => {
        s.selected = one(a, "latency errors");
        s.chart = s[a];
        s.value = null;
        s.alert = null;
      },
      "window 3 4": (s, a, b) => {
        must(s.selected, "Query a series first.");
        s.chart = s[s.selected].slice(num(a, 1, 6) - 1, num(b, 1, 6));
        must(s.chart.length, "The window must contain data.");
        s.value = null;
        s.alert = null;
      },
      "reduce mean": (s, a) => {
        one(a, "mean sum max");
        must(s.chart.length, "Choose a series.");
        s.aggregate = a;
        s.value =
          a === "max"
            ? Math.max(...s.chart)
            : round(sum(s.chart) / (a === "mean" ? s.chart.length : 1));
        s.alert = null;
      },
      "threshold 200": (s, a) => {
        must(s.value != null, "Aggregate the series before alerting.");
        s.threshold = num(a);
        s.alert = s.value > s.threshold;
      },
      pin: (s) => {
        must(s.value != null, "Compute the value first.");
        s.saved = [...(s.saved || []), s.value];
      },
    },
    [
      [
        "Find the maximum latency.",
        "query latency|reduce max",
        (s) => s.selected === "latency" && s.value === 220,
      ],
      [
        "Alert on mean latency above 200 in minutes 3 through 4.",
        "query latency|window 3 4|reduce mean|threshold 200",
        (s) => s.value === 215 && s.alert && s.threshold === 200,
        "query latency|reduce mean|threshold 200",
      ],
      [
        "Pin total errors in minutes 3–4 and mean latency in 5–6. Confirm latency no longer triggers a 200 threshold.",
        "query errors|window 3 4|reduce sum|pin|query latency|window 5 6|reduce mean|pin|threshold 200",
        (s) =>
          same(s.saved, [11, 105]) && s.threshold === 200 && s.alert === false,
      ],
    ],
  );
}
export function access(o: Subject, i: number) {
  return lab(
    i,
    "Enforce least privilege",
    "access.policy",
    { required: "editor on own team", grants: [], events: [], team: "red" },
    "Rules default to deny. Grant a role either own or all teams. The resource owner is red. Verify the resulting decisions with synthetic identities.",
    {
      "grant editor own": (s, a, b) => {
        one(a, "editor viewer");
        one(b, "all own");
        s.grants = [
          ...s.grants.filter((r: any) => r.role !== a),
          { role: a, scope: b },
        ];
        s.events = [];
      },
      "probe viewer red": (s, a, b) => {
        one(a, "editor viewer");
        one(b, "red blue");
        s.events = [
          ...s.events,
          a +
            " " +
            b +
            " " +
            (s.grants.some(
              (r: any) => r.role === a && (r.scope === "all" || s.team === b),
            )
              ? "allow"
              : "deny"),
        ];
      },
      "transfer blue": (s, a) => {
        s.team = one(a, "blue red");
      },
    },
    [
      [
        "Grant editors own-team access and verify an editor on red.",
        "grant editor own|probe editor red",
        (s) =>
          same(s.grants, [{ role: "editor", scope: "own" }]) &&
          s.events.includes("editor red allow"),
      ],
      [
        "Repair the overly broad grant. Demonstrate blue editor denied, red editor allowed and red viewer denied.",
        "grant editor own|probe editor blue|probe editor red|probe viewer red",
        (s) =>
          same(s.events, [
            "editor blue deny",
            "editor red allow",
            "viewer red deny",
          ]),
        "grant editor all|probe editor blue|probe editor red|probe viewer red",
      ],
      [
        "Show a red editor allowed before transfer. Transfer ownership to blue. Retest both editor teams and a blue viewer in that order.",
        "grant editor own|probe editor red|transfer blue|probe editor red|probe editor blue|probe viewer blue",
        (s) =>
          same(s.events, [
            "editor red allow",
            "editor red deny",
            "editor blue allow",
            "viewer blue deny",
          ]) && s.grants.length === 1,
      ],
    ],
  );
}
export function scan(o: Subject, i: number) {
  return lab(
    i,
    "Remediate a synthetic audit",
    "audit.plan",
    {
      inventory: { api: 1, web: 2, worker: 1 },
      minimum: 2,
      marker: "DEMO_ONLY",
      findings: [],
    },
    "This offline audit uses a toy minimum version and an inert training marker. Recheck after repairs. A report alone cannot certify a release.",
    {
      scan: (s) => {
        s.findings = [
          ...Object.keys(s.inventory).filter((k) => s.inventory[k] < s.minimum),
          ...(s.marker ? ["training marker"] : []),
        ];
        s.scans = (s.scans || 0) + 1;
        s.current = true;
      },
      "upgrade api 2": (s, a, b) => {
        one(a, "api web worker");
        s.inventory = { ...s.inventory, [a]: num(b, 1, 4) };
        s.current = false;
      },
      redact: (s) => {
        s.marker = "";
        s.current = false;
      },
      baseline: (s) => {
        must(s.current, "Scan before preserving the baseline.");
        s.baseline = [...s.findings];
      },
    },
    [
      [
        "Scan the original inventory and retain the baseline.",
        "scan|baseline",
        (s) => s.baseline?.length === 3,
      ],
      [
        "Upgrade the two outdated services and verify only the marker remains.",
        "upgrade api 2|upgrade worker 2|scan",
        (s) => s.current && same(s.findings, ["training marker"]),
        "upgrade web 2|scan",
      ],
      [
        "Preserve all original findings, repair the two dependencies, remove the marker and rescan to zero.",
        "scan|baseline|upgrade worker 2|upgrade api 2|redact|scan",
        (s) => s.current && s.baseline?.length === 3 && !s.findings.length,
      ],
    ],
  );
}
export function transaction(o: Subject, i: number) {
  return lab(
    i,
    "Transaction console",
    "ledger.tx",
    { balance: 12, records: [], active: false, commits: 0 },
    "Begin a transaction. Debit positive units under a text ID. An identical retry is idempotent. Commit preserves changes. Rollback restores balance and IDs.",
    {
      BEGIN: (s) => {
        must(!s.active, "Finish the open transaction.");
        s.active = true;
        s.snapshot = [s.balance, s.records];
      },
      "debit 01 3": (s, a, b) => {
        must(s.active, "BEGIN before writing.");
        const n = num(b, 1, 12),
          existing = s.records.find((x: any) => x.id === a);
        if (existing) {
          s.retry = existing.units === n ? "duplicate" : "conflict";
          return;
        }
        must(n <= s.balance, "Insufficient balance.");
        s.balance -= n;
        s.records = [...s.records, { id: a, units: n }];
      },
      COMMIT: (s) => {
        must(s.active, "No active transaction.");
        s.active = false;
        s.commits++;
        s.snapshot = null;
      },
      ROLLBACK: (s) => {
        must(s.active, "BEGIN before a rollback.");
        s.active = false;
        s.undone = s.records.slice(s.snapshot[1].length);
        [s.balance, s.records] = s.snapshot;
        s.snapshot = null;
        s.rollbacks = (s.rollbacks || 0) + 1;
      },
    },
    [
      [
        "Commit one debit of 3.",
        "BEGIN|debit 01 3|COMMIT",
        (s) =>
          s.commits === 1 &&
          !s.active &&
          s.records.length === 1 &&
          s.balance === 9,
      ],
      [
        "Preserve debit 01 of 3 units. In a second transaction debit 5 units under a different ID and roll that transaction back.",
        "BEGIN|debit 01 3|COMMIT|BEGIN|debit 02 5|ROLLBACK",
        (s) =>
          s.balance === 9 &&
          s.rollbacks === 1 &&
          !s.active &&
          s.undone?.length === 1 &&
          s.undone[0].units === 5 &&
          s.records.length === 1 &&
          s.records[0]?.id === "01" &&
          s.commits === 1,
        "BEGIN|debit 01 3|debit 02 5|ROLLBACK",
      ],
      [
        "Commit 01 for three units. In a new transaction try changing 01, then accept 1 for four units. End at 5 with a recorded conflict.",
        "BEGIN|debit 01 3|COMMIT|BEGIN|debit 01 9|debit 1 4|COMMIT",
        (s) =>
          s.commits === 2 &&
          !s.active &&
          s.balance === 5 &&
          s.retry === "conflict" &&
          same(
            s.records.map((x: any) => x.id),
            ["01", "1"],
          ),
      ],
    ],
    {
      checkTrace(states) {
        if (i === 2)
          must(
            states.some(
              (s) =>
                s.commits === 1 &&
                s.active &&
                s.retry === "conflict" &&
                s.records.length === 1 &&
                s.snapshot[1].length === 1 &&
                s.records[0].units === 3,
            ),
            "Commit 01 for three units, then cause a conflict in the new transaction before accepting the second key.",
          );
        if (i === 1)
          must(
            states.some(
              (s) =>
                s.active &&
                s.commits === 1 &&
                s.records.length === 2 &&
                s.balance === 4,
            ),
            "The second debit must take place after the first commit.",
          );
      },
    },
  );
}
