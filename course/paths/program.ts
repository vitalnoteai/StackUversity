import { incident } from "./labs.ts";
import { guide } from "./guide.ts";
import { registry } from "./registry.ts";
import raw from "./groups.json" with { type: "json" };
import lessons from "./seminars.json" with { type: "json" };
import ranges from "./volume.json" with { type: "json" };
export const edition = "2026.12.1";
export const groups = raw as [
  string,
  number[],
  number,
  number,
  string,
  string[],
][];
export const seminars = lessons as [string, number, [string, string][]][];
export type Objective = {
  id: string;
  name: string;
  area: number;
  group: string;
  si: number;
  anchor: string;
  doc?: string;
  task: string;
  right?: string;
  wrong?: string;
  range?: string;
  retired?: boolean;
};
const number = (n: number) => String(n + 1).padStart(2, "0");
const homes = [
  2, 1, 2, 5, 2, 2, 19, 20, 8, 8, 9, 7, 5, 14, 10, 12, 13, 13, 17, 18, 19, 19,
  11, 21,
];
const tools: Objective[] = registry.flatMap((rows, i) =>
  rows.map(([name, doc, task, right, wrong], j) => {
    const [group, , , defaultRange, , links] = groups[i];
    const range =
      i === 3 && j < 6 ? 3 : i === 20 && j >= 37 ? 19 : defaultRange;
    const anchor = links[j];
    const subject = [
      "WebSockets",
      "Server-Sent Events",
      "REST",
      "gRPC",
      "curl",
      "SSH",
    ].includes(name)
      ? 6
      : [
            "Binder",
            "Zenodo",
            "Figshare",
            "GitHub Releases",
            "Jupyter Book",
          ].includes(name)
        ? 22
        : Number(anchor.split("-")[0]) || homes[i];
    return {
      id: "t" + number(i) + "-" + number(j),
      area: i + 1,
      group,
      name,
      doc: "https://" + doc,
      task,
      right,
      wrong,
      si: subject - 1,
      anchor: anchor.startsWith(subject + "-")
        ? anchor
        : subject + "-project-0",
      range: ranges[range - 1].join(" · "),
      retired: name === "Roo Code",
    };
  }),
);
const assessments: Objective[] = seminars.flatMap(([group, area, rows], i) =>
  rows.map(([name, task], j) => {
    const subject =
      i === 4 && j < 3
        ? 3
        : i === 6 && j === 0
          ? 4
          : i === 6 && j >= 7 && j <= 9
            ? 14
            : i === 8 && j === 11
              ? 22
              : [19, 20, 2, 14, 16, 18, 11, 24, 23, 10, 20][i];
    return {
      id: "x" + number(i) + "-" + number(j),
      area,
      group,
      name,
      task,
      si: subject - 1,
      anchor: subject + "-project-0",
    };
  }),
);
export const defense: Objective = {
  id: "defense",
  area: 24,
  si: 23,
  name: "Independent replication and oral defense",
  group: "Doctoral exit requirements",
  anchor: "24-cap-0",
  task: "Submit the same research archive to two independent, approved examiners. Each must rerun your central result and challenge the original contribution in a live defense. Include a response to each objection and retain dissent.",
};
export const objectives: Objective[] = [...tools, ...assessments, defense];
export const byID = new Map(objectives.map((o) => [o.id, o]));
export const byAnchor = new Map<string, Objective[]>();
for (const o of objectives) {
  const ids = new Set([o.anchor, o.anchor.replace(/-trace$/, "-field")]);
  for (const id of ids) byAnchor.set(id, [...(byAnchor.get(id) || []), o]);
}
export function related(o: Objective) {
  if (o.id === "defense")
    return assessments.filter((x) => x.id.startsWith("x09-"));
  if (o.doc) return assessments.filter((x) => x.area === o.area);
  return tools.filter((x) => x.area === o.area);
}
export function planning(o: Objective) {
  return o.range
    ? o.range +
        " distinct challenges per tool is a planning range. Here, one application counts once. Repeats, versions and teaching steps never multiply it."
    : "";
}
export const transfer = [
  "Set up a wildlife survey folder on a second OS. Recover a missing command and a path with spaces.",
  "Calculate cinema seats after cancellations. Introduce a quote, spacing or boundary error and explain the diagnostic.",
  "Inspect an unfamiliar library checkout project. Trace an overdue book and refactor its identifier across files.",
  "Port a transit fare rule with free transfers. Test midnight, invalid input and integer rounding.",
  "Recover a museum catalog branch after two contributors edit the same record. Publish a tested local release.",
  "Rebuild a map renderer after a dependency breaks. Compare two clean artifacts and restore the lockfile.",
  "Analyze two contradictory transit timetables. Show which service is unavailable and which facts remain unknown.",
  "Have a peer change the toy repository to library renewals with a renewal cap. Solve the regression without AI assistance after your assisted run.",
  "Build a volunteer shift exchange, deny viewer writes and replay a double booking after a timeout. Move the records to a second implementation.",
  "Build an accessible train board with delayed, cancelled and stale results. Repeat using keyboard navigation.",
  "Run an event registration service. Change an optional field and replay an old client after a timeout.",
  "Restore a plant inventory with competing reservations. Compare totals and recovery time against a fresh baseline.",
  "Build a trail counter or scene. Test signal loss, resume and incorrect units on the target runtime.",
  "Trace a bus route change from rider interview through acceptance, release and observed rider behavior.",
  "Diagnose an unfamiliar ticket dispenser that charges twice on retry. Prove the failure and preserve refund behavior.",
  "Review an owned school library sandbox. Demonstrate least privilege, redacted records and a rollback.",
  "Rebuild an isolated weather station service. Restore a snapshot and prove that resources were removed.",
  "Reconcile redelivered parcel events. Trace an interrupted delivery and revert a bad rollout.",
  "Estimate bicycle demand on a later month. Hold one station out and report uncertainty and subgroup errors.",
  "Move a classifier to a new sensor. Compare an ablation and a simpler baseline at equal compute.",
  "Answer from a changed park handbook. Reject unsupported actions and trace one stale citation to its origin.",
  "Switch from a test scene to a synthetic transport dataset. Measure disagreement with a second rater and recover a previous version.",
  "Model a single shared telescope. Show why two simultaneous reservations fail and verify the repaired invariant.",
  "Reproduce a claim on an unrelated public dataset. Compare prior work and report any change in conclusion.",
];
export const workshops = [
  "Open a new folder and show hidden extensions. Save a two-line text file, change the working directory and try the same relative path. Print the absolute path and explain why one lookup failed. Repeat with a directory containing spaces.",
  "Use the existing ledger example. Circle each literal and identifier. Copy a working line, change exactly one symbol and predict whether parsing, execution or output will change. Restore the original then port the rule to a second syntax.",
  "Open the module folder as a project. Select the runtime, locate solve by symbol and pause on a failing input. Step into the helper, inspect locals, rename it with the editor and rerun the regression. Compare the diff with a plain text replacement.",
  "Read one input from module/inputs.json and implement the conversion in the target language. For markup or hardware, render or signal the corresponding state. Build using the native tools. Capture one syntax error and one behavior error, then check all twelve shifts.",
  "Work from a clean local clone. Commit a deliberately failing test, branch the fix and change one adjacent line in a peer clone. Fetch before merging. Inspect both parents after conflict resolution and rerun the tests from a fresh checkout.",
  "Start with an empty cache. Record the toolchain, dependency graph and artifact digest. Introduce a conflicting version constraint in a scratch branch. Explain the resolver output, repair it and rebuild twice with pinned inputs.",
  "Before asking the assistant, mark each row of orders.csv accepted, duplicate, conflicting, unauthorized or invalid. Provide the rules and ask for a table with reasons and a total. Omit one rule on the next run. An unsupported assumption should be flagged. Compare the two exports to your own labels.",
  "Freeze the supplied verifier outside the checkout and save a teammate change. Ask the agent to investigate the retry bug read-only. Limit edits to the handler and approved tests. Reject an unrelated diff, independently replay failures, revert the patch and restore just the reviewed fix.",
  "Start with a manual trigger or form. Map id as text and units as an integer. Apply role checks before writes. Run the same event twice, lose the first response, then change its quantity. Compare the persisted rows with the contract. Export the schema and run history without credentials.",
  "Connect the local form to the order endpoint, disable duplicate submission while pending and announce status accessibly. Delay the first response so it arrives last. Verify that old state cannot overwrite new state. Repeat with keyboard only.",
  "Start the service and use a separate local client. Save each request, response code and row count. Replay a timeout using the same event key. Add a field without breaking the original client. Verify viewer denial at the server.",
  "Import rows to staging with text identifiers. Inspect conflicting keys before promoting records. Explain a lookup plan before and after indexing. Attempt two simultaneous reservations, restore the backup elsewhere and compare row values.",
  "Choose a supported device or simulator. Install a minimal status view, suspend it mid-update and resume offline. Measure time to usable state and stale data behavior. Clearly identify simulated measurements and retest on target hardware for device claims.",
  "Draw the current path from intake to storage. Label boundaries and ownership. Trace a changed retry requirement through one diagram, issue, decision record and regression. Ask a second person to use the updated documentation.",
  "First reproduce the failing behavior without modifying the implementation. Identify the missing assertion or diagnostic. Run it on the broken and corrected versions, then remove one guard in an isolated copy and confirm detection.",
  "Write a control objective for the viewer role. Map it to a versioned requirement, implementation and test. Compare allowed and denied operations in the isolated fixture. Retain only sanitized evidence and record the residual risk.",
  "Diagram the isolated target, quota, identity, network boundary, data store, logs and backup. Estimate spend before creating resources. Deploy only a hardened build within a confirmed free allowance. Recover a prior revision and verify a zero-resource inventory afterward.",
  "Assign a release ID, trace a synthetic event through deployment and processing, then interrupt it after the write. Reconcile retries against durable state. Roll back the failing release, check latency and write the incident timeline.",
  "Read experiment.csv as paired observations. Define change as manual seconds less assisted seconds. Derive the mean by hand, reproduce it with the package and check whether the fastest workflow also minimizes errors. Report uncertainty on an independent sample.",
  "Freeze an untouched split and random seeds. Start with a tiny CPU baseline. Record training and validation loss, alter one component, save and reload a checkpoint. Compare predictions in a second runtime using a tolerance declared in advance.",
  "Make a tiny synthetic handbook from the retry contract. Ask one supported and one unanswerable question. Record retrieved evidence, model revision, tool arguments, rejected actions and actual usage. Repeat after removing the supporting passage.",
  "Label a small, rights-cleared sample independently before running the tool. Record versioned inputs and outputs. Score failures against labels and adjudicate disagreement. Introduce a changed sample, detect drift and restore the earlier configuration.",
  "Choose an invariant such as one accepted row per key. Express the relevant state or graph in the target system, capture a violating trace or failing instance, then repair it. State which behaviors and input sizes are outside the check.",
  "Choose a narrow research claim and write the closest competing explanation. Freeze search terms and criteria before collecting evidence. Trace citations, pin the environment and give a second person the exact materials needed to rerun the result.",
];
export const cloud = [
  "Use an assigned AWS training account and one region. Scope IAM to the exercise, check AWS Budgets and existing quotas, inventory Lambda, S3, logs and snapshots before closing.",
  "Use a training subscription and dedicated Azure resource group. Limit RBAC and allowed SKUs, check Cost Management, remove the group and check disks and diagnostics.",
  "Use a training project. Inspect billing budgets, service quotas and IAM. Remove Cloud Run revisions, storage objects and retained images.",
  "Use a dedicated Worker in a free account with local development bindings. Check request limits and remove test routes, storage and logs.",
  "Use an isolated Vercel preview with usage controls. Remove preview deployments, integrations and attached storage.",
  "Use a Netlify deploy preview in a training project. Check credits and disable any automatic recharge. Remove builds, published previews and forms.",
  "Use a disposable Render service only when its instance type is confirmed free. Check build minutes, outbound traffic and storage. Delete service and database.",
  "Use an assigned Railway sandbox with a hard limit and no charge path. Remove deployments and retained volumes. Otherwise rehearse locally.",
  "Use Fly.io locally unless a prepaid institutional sandbox guarantees zero spend. Check Machines, persistent volumes, IPs and snapshots separately.",
  "Use a preassigned DigitalOcean lab with no billing exposure or stay local. Inventory Droplets, storage, snapshots and reserved IPs before and after.",
];
export function guard(o: Objective) {
  const i = o.area === 17 ? registry[16].findIndex((x) => x[0] === o.name) : -1;
  return (
    "Everything required runs in StackUversity. Use synthetic data only. Spend limit $0. Never provide secrets or production access. " +
    (i >= 0 && i < 10
      ? "This simulation does not provision infrastructure or use a billing account."
      : "")
  );
}
export const evidence = [
  "Independently followed the instructions on a second OS and recovered a broken path or dependency",
  "Compared two implementations and reproduced each syntax, type or runtime correction",
  "Observed debugger state before and after a cross-file refactor in an unfamiliar workspace",
  "Inspected native build or runtime logs, warnings, tests and performance on changed inputs",
  "Inspected real branch ancestry, conflict resolution, recovered change and reviewed merge",
  "Rebuilt from the dependency graph, reproduced a version conflict and verified rollback",
  "Inspected actual product settings, exported answers, manual and second-product baselines and source discrepancies",
  "Observed a live agent session, bounded approvals, patch history and independently executed regression tests",
  "Inspected versioned export, role tests, retry effects, recovery and migration of logic and data",
  "Retested keyboard and assistive access, stale state and network failure at multiple widths",
  "Reran separate client and service, including contract, authorization, timeout and replay cases",
  "Inspected the engine plan, concurrent writes, schema migration and a verified restore",
  "Checked the target build and measured restart, performance and device or simulator limitations",
  "Traced the changed requirement to an implemented decision, deployment and observed feedback",
  "Verified the prior missed failure, protective regression, negative control and measured improvement",
  "Mapped the versioned control to least privilege, redacted evidence, component inventory and residual risk",
  "Confirmed provider resource IDs, isolated network, quotas, logs, backup restore, zero spend and cleanup",
  "Replayed the incident from telemetry, checked event reconciliation and verified the restored release",
  "Compared the independent derivation and package result on unseen groups with quantified uncertainty",
  "Inspected a real training run, pinned weights, ablation, held-out predictions and export parity",
  "Traced real adapter input and output, sources, rejected actions, recovery, latency and cost",
  "Matched human and automated judgments to permitted inputs, labeled drift and reproduced recovery",
  "Examined the target system or formal model, failing witness, repair, retest and limits of the evidence",
  "Reproduced the research workflow from versioned inputs, sources, provenance and an inspectable output",
];
export const checks = [
  "Confirmed actual use and version from a redacted run or observed demonstration",
  "Matched original and repaired revisions, failed case and change history",
  "Independently reran from clean inputs and reproduced the acceptance result",
  "Observed an unseen transfer in a different domain without hints",
  "Inspected permissions, cost, cleanup and remaining limitations",
];
export const oral = [
  "Verified relevant expertise and independence with no conflicts",
  "Compared the original claim with the closest cited prior work",
  "Challenged the claim orally and assessed the response and revisions",
  ...seminars[8][2].map(([n]) => n),
];
export function criteria(o: Objective, studio = false) {
  const items = [...checks];
  if (studio)
    items[0] =
      "Confirmed the submitted StackUversity exercise, revision and starting inputs";
  if (o.doc)
    items.push(
      studio
        ? "Replayed the local model, checked any work file and verified the stated limits of this exercise."
        : evidence[o.area - 1],
    );
  if (o.doc && o.area === 8) items.push(...seminars[10][2].map(([n]) => n));
  if (o.id === "defense") items.push(...oral);
  return items;
}
export function teaching(o: Objective) {
  const g = guide(o);
  const spec = incident(o);
  const [first, action, result] = [
    "Explore worked inputs · " + spec.title,
    "Run simulation",
    Object.keys(spec.expected).join(", "),
  ];
  const goal =
    "Predict " +
    result +
    " and justify each result using the input. " +
    spec.rule;
  const [, , pre] = groups[o.area - 1];
  const history = o.doc
    ? undefined
    : objectives.filter((v) => v.group === o.group);
  const before = history?.[history.indexOf(o) - 1];
  const scope = o.doc ? groups[o.area - 1][0] : o.group;
  return [
    ["Introduction", g.name + " · " + g.about],
    ["Purpose", goal],
    [
      "Fundamentals",
      before
        ? "Review " +
          before.name +
          " first. Bring the result of this exercise. " +
          incident(before).rule
        : pre && o.doc
          ? "Practice " + groups[pre - 1][0] + " before opening " + first + "."
          : "Start with " + first + " and write one expected outcome.",
    ],
    [
      "Terminology",
      g.steps.join(" → ") +
        ". Name the corresponding input, action and result in the local exercise.",
    ],
    [
      "Setup",
      "Open Apply. Use the supplied starting input here. Optional product references are in the walkthrough.",
    ],
    [
      "Interface",
      "Begin at “" +
        first +
        "”. Locate “" +
        action +
        "”, then identify where “" +
        result +
        "” is visible.",
    ],
    [
      "Grammar",
      g.example ||
        g.hint ||
        "Trace the inputs to “" +
          action +
          "”. Mark the exact names, values and units in the following case. " +
          g.question,
    ],
    ["Demonstration", spec.example],
    ["Guided execution", spec.input + " · " + spec.hints[0]],
    ["Independent execution", "Change an input. " + goal],
    [
      "Modification",
      "Change one condition in the “" +
        action +
        "” step. Predict and observe the new “" +
        result +
        "”.",
    ],
    [
      "Troubleshooting",
      g.hint ||
        (o.wrong
          ? "Demonstrate why “" +
            o.wrong +
            "” fails. Find the first difference at “" +
            action +
            "”."
          : "Recreate “" +
            result +
            "” from a contradictory premise. Locate the first failed assumption."),
    ],
    [
      "Integration",
      "Pass the result of “" +
        action +
        "” to a second person. Give them the minimum input needed to reproduce “" +
        result +
        "”.",
    ],
    [
      "Real-world application",
      goal + " Keep your original result and the changed version.",
    ],
    [
      "Advanced functionality",
      "Find a documented limit of “" +
        action +
        "”. Compare both sides of that boundary in " +
        scope +
        ".",
    ],
    [
      "Optimization",
      "Measure effort or error at “" +
        action +
        "” before and after simplifying it. Verify that “" +
        result +
        "” still meets the requirement.",
    ],
    ["Security", guard(o)],
    [
      "Alternatives",
      "Recreate “" +
        result +
        "” by a second method. Explain what is lost when you replace " +
        o.name +
        ".",
    ],
    [
      "Mastery",
      "Have the reviewer supply a new case for this task. " +
        goal +
        " Defend your reasoning with a trace.",
    ],
    [
      "Innovation",
      "Propose a better approach to “" +
        action +
        "”. State a falsifiable prediction, run a matched comparison and report where it fails.",
    ],
  ];
}
