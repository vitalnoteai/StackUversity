import type { Objective } from "./program.ts";
export type Workfile = {
  name: string;
  title: string;
  instructions: string;
  source: string;
  engine?: "Python" | "JavaScript" | "SQL";
  run?: (source: string) => string;
  cases?: unknown[][];
  check?: (source: string) => string[];
  compare?: string;
};
const pretty = (value: unknown) => JSON.stringify(value, null, 2);
export const brief = (
  units: number,
) => `Use only this synthetic ledger. Count paid orders once by exact text ID, keeping the first paid quantity. Flag later conflicting paid quantities. Ignore voids. Return only JSON with integer units and array conflicts of text IDs in encounter order.
id,state,qty
01,paid,${units}
1,paid,3
01,paid,${units}
02,void,8
01,paid,${units + 1}
02,paid,2`;
export function evaluateLedger(source: string, qty: number) {
  const response = JSON.parse(source);
  const issues = [];
  if (!response || typeof response !== "object" || Array.isArray(response))
    return ["Use a JSON object."];
  if (response.units !== qty + 5)
    issues.push(
      "Expected units " +
        (qty + 5) +
        ", received " +
        JSON.stringify(response.units) +
        ". Count each literal ID once, including paid 02 after its void.",
    );
  if (JSON.stringify(response.conflicts) !== '["01"]')
    issues.push(
      'Expected conflicts ["01"], received ' +
        JSON.stringify(response.conflicts) +
        ". Preserve zero padding.",
    );
  if (Object.keys(response).some((k) => !["units", "conflicts"].includes(k)))
    issues.push("Remove fields outside the output schema.");
  return issues;
}
export const workflow = (key: string) => ({
  name: "Harbor · local route",
  active: false,
  settings: { executionOrder: "v1" },
  nodes: [
    {
      parameters: {},
      type: "n8n-nodes-base.manualTrigger",
      typeVersion: 1,
      id: "start",
      name: "Start",
      position: [0, 0],
    },
    {
      parameters: {
        assignments: {
          assignments: [
            { id: "field", name: "route", value: key, type: "string" },
          ],
        },
        options: {},
      },
      type: "n8n-nodes-base.set",
      typeVersion: 3.4,
      id: "map",
      name: "Map",
      position: [240, 0],
    },
    {
      parameters: {},
      type: "n8n-nodes-base.noOp",
      typeVersion: 1,
      id: "finish",
      name: "Inspect",
      position: [480, 0],
    },
  ],
  connections: {
    Start: { main: [[{ node: "Inspect", type: "main", index: 0 }]] },
    Map: { main: [[{ node: "Inspect", type: "main", index: 0 }]] },
  },
});
export function checkFlow(source: string, key: string) {
  const graph = JSON.parse(source),
    nodes = graph?.nodes;
  if (
    !Array.isArray(nodes) ||
    nodes.length !== 3 ||
    nodes.some(
      (x) => !x || x.credentials || x.disabled || typeof x.name !== "string",
    ) ||
    new Set(nodes.map((x) => x.name)).size !== 3
  )
    return ["Use three enabled, distinctly named nodes without credentials."];
  const [a, b, c] = ["manualTrigger", "set", "noOp"].map((t) =>
    nodes.find((x) => x.type === "n8n-nodes-base." + t),
  );
  if (!a || !b || !c)
    return [
      "Use a Manual Trigger, Edit Fields and No Operation. Check node types.",
    ];
  const links = graph.connections;
  const edge = (from: string, to: string) => {
    const io = links?.[from],
      port = io?.main,
      wire = port?.[0]?.[0];
    return (
      io &&
      Object.keys(io).length === 1 &&
      Array.isArray(port) &&
      port.length === 1 &&
      Array.isArray(port[0]) &&
      port[0].length === 1 &&
      wire?.type === "main" &&
      wire.index === 0 &&
      wire.node === to
    );
  };
  const issues = [];
  if (
    !edge(a.name, b.name) ||
    !edge(b.name, c.name) ||
    Object.entries(links || {}).some(
      ([name, obj]) =>
        name !== a.name && name !== b.name && Object.keys(obj as object).length,
    )
  )
    issues.push(
      "Follow main output 0. Start must feed Map, then Map must feed Inspect exactly once.",
    );
  const fields = b.parameters?.assignments?.assignments;
  if (
    !Array.isArray(fields) ||
    fields.length !== 1 ||
    fields[0]?.name !== "route" ||
    fields[0].type !== "string" ||
    fields[0].value !== key
  )
    issues.push("Set one literal string field named route to " + key + ".");
  return issues;
}
export function checkCitations(source: string) {
  const rows = JSON.parse(source);
  if (!Array.isArray(rows) || rows.length !== 2)
    return ["Merge the duplicate DOI records. Keep both distinct articles."];
  const issues = [];
  for (const [doi, title, year] of [
    ["10.0000/alpha", "Harbor queues", 2022],
    ["10.0000/beta", "Slow arrivals", 2025],
  ] as const) {
    const row = rows.find(
      (r) =>
        String(r?.DOI)
          .toLowerCase()
          .trim()
          .replace(/^https?:\/\/doi.org\//, "") === doi,
    );
    if (!row) issues.push("Restore the article with DOI " + doi + ".");
    else if (
      row.title !== title ||
      row.issued?.["date-parts"]?.[0]?.[0] !== year ||
      row.type !== "article-journal"
    )
      issues.push("Reconcile title, year and article type for " + doi + ".");
  }
  return issues;
}
export function checkMesh(source: string) {
  const lines = source
    .split(/\r?\n/)
    .map((s) => s.split("#")[0].trim().split(/\s+/));
  const points = lines
    .filter((a) => a[0] === "v")
    .map((a) => a.slice(1).map(Number));
  const faces = lines.filter((a) => a[0] === "f");
  if (
    points.length !== 3 ||
    points.some((a) => a.length !== 3 || a.some((v) => !Number.isFinite(v)))
  )
    return ["Supply three vertices with three numeric coordinates each."];
  const face = faces[0]?.slice(1).map((t) => Number(t.split("/")[0]));
  if (
    faces.length !== 1 ||
    face?.length !== 3 ||
    new Set(face).size !== 3 ||
    face.some((i) => ![1, 2, 3].includes(i))
  )
    return ["Reference each valid vertex once in one triangular face."];
  const [a, b, c] = face.map((i) => points[i - 1]);
  if (points.some((x) => x[2] !== 0))
    return ["Apply the transform on the XY plane. Export Z up."];
  const twice = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
  return Math.abs(twice - 4) < 1e-6
    ? []
    : [
        twice < 0
          ? "Reverse the winding for a +Z normal."
          : "Signed area is " +
            twice / 2 +
            ". Adjust the height or base and apply scale.",
      ];
}
export function workfile(o: Objective): Workfile | undefined {
  const p = o.id.split("-")[0],
    j = Number(o.id.slice(-2));
  const qty = 2 + j;
  const jobs = [0, 3, 7];
  const calls = [
    [4, 2, true],
    [0, qty, true],
    [qty, 0, false],
    [13, qty, false],
    [19, qty, true],
  ] as const;
  const actions = [
    ["viewer", "01", "denied", 0],
    ["editor", "01", "saved", 1],
    ["editor", "01", "duplicate", 1],
    ["viewer", "01", "denied", 1],
    ["editor", "1", "saved", 2],
  ];
  if (["t07", "x01"].includes(p) && !["x01-13", "x01-14"].includes(o.id))
    return {
      title: "Compare two responses",
      name: "response.json",
      instructions:
        "Run the same brief through two simulated answers. Both contain mistakes. Edit the answers here. Compare failures, improve the brief and test again.",
      compare: brief(qty),
      cases: ["A", "B"].map((k) => [
        "Response " + k + " to the supplied ledger",
        { units: qty + 5, conflicts: ["01"] },
      ]),
      source: pretty({ units: qty + 3, conflicts: ["01"] }),
      check: (s) => evaluateLedger(s, qty),
    };
  if (o.id === "t09-14") {
    const key = "queue-" + qty;
    return {
      title: "Wire a local workflow",
      name: "workflow.json",
      source: pretty(workflow("wrong")),
      instructions:
        "In this JSON, wire Manual Trigger → Edit Fields → No Operation. Start currently skips Map. Set the single string route to " +
        key +
        ". Import your sanitized export to inspect graph edges and field configuration. Graphs are never executed here.",
      check: (s) => checkFlow(s, key),
    };
  }
  if (o.id === "t13-17")
    return {
      title: "Inspect an exported triangle",
      name: "triangle.obj",
      source: "v 0 0 0\nv 2 0 0\nv 0 1 0\nf 1 2 3",
      instructions:
        "In this editor, make one triangle of area 2 in the XY plane. Apply scale. Export OBJ with +Z up, a positive Z normal and positive indices. A v line gives x y z. A face lists vertex numbers in winding order.",
      check: checkMesh,
    };
  if (["t24-15", "t24-16", "t24-08", "x09-02"].includes(o.id)) {
    const row = (DOI: string, title: string, year: number) => ({
      type: "article-journal",
      DOI,
      title,
      issued: { "date-parts": [[year]] },
    });
    return {
      title: "Clean a CSL-JSON library",
      name: "references.json",
      instructions:
        "The two Harbor queues records describe one article published in 2022. Merge them and retain Slow arrivals (2025). Use only these synthetic records. Edit the CSL-JSON below.",
      source: pretty([
        row("10.0000/alpha", "Harbor queues", 2021),
        row("https://doi.org/10.0000/ALPHA", "Harbor queues", 2022),
        row("10.0000/beta", "Slow arrivals", 2025),
      ]),
      check: checkCitations,
    };
  }
  if (
    ["t04-06", "t12-03", "t12-01", "t12-02", "t12-14", "t12-25"].includes(o.id)
  )
    return {
      title: "Run on SQLite",
      name: "jobs.sql",
      cases: jobs.map((n) => [
        Array.from({ length: n }, (_, i) => [i, i % 2 ? "held" : null]),
        [[n]],
      ]),
      engine: "SQL",
      instructions:
        "Count every job, including those with a NULL label. Write one SELECT on jobs(id, label). Run it against three tables. An empty table should yield one row containing 0.",
      source: "SELECT COUNT(label) FROM jobs;",
      run: (s) => `self.onmessage=async ({data})=>{
 try{
 const SQL=await initSqlJs({wasmBinary:new Uint8Array(data.bytes[0])});
 const text=${JSON.stringify(s)};
 const results=[];
 for(const n of ${JSON.stringify(jobs)}){
 const db=new SQL.Database();
 db.run("CREATE TABLE jobs(id integer, label text)");
 for(let i=0;i<n;i++)db.run("INSERT INTO jobs VALUES (?,?)",[i,i%2?"held":null]);
 db.run("PRAGMA query_only=ON");
 let rows;
 for(const statement of db.iterateStatements(text)){
   if(rows||!statement.getColumnNames().length)throw Error("Return one read-only result set.");
   rows=[];
   while(statement.step())rows.push(statement.get());
 }
 if(!rows)throw Error("No result set. Enter one read-only query.");
 if(JSON.stringify(rows)!==JSON.stringify([[n]])) results.push("For "+n+" jobs, returned "+JSON.stringify(rows).slice(0,160)+". Expected [["+n+"]]. Count rows, including NULLs.");
 db.close();
 }
 self.postMessage(results.join("\\n")||"OK")
 } catch(e){self.postMessage("SQLite · "+e.message)}
}`,
    };
  if (
    ["t08", "x02", "x11"].includes(p) ||
    ["t04-01", "t03-03", "x10-08", "t15-01", "t15-02"].includes(o.id)
  )
    return {
      title: "Repair the handler and its regression",
      engine: "Python",
      name: "handler.py",
      cases: calls.map(([a, b, c]) => [
        "apply(" + a + ", " + b + ", " + (c ? "True" : "False") + ")",
        c ? a : a + b,
      ]),
      instructions:
        "Preserve the function signatures. A retry returns saved even when qty changes. A new request adds qty. Implement regression(fn) so it raises AssertionError on the original defect and accepts a correct function. The runner also tries zero and a changed quantity.",
      source:
        "def apply(saved, qty, seen):\n    return saved + qty\n\ndef regression(fn):\n    assert fn(4, 2, True) >= 4\n",
      run: (s) =>
        s +
        `
def _oracle(a,b,seen):
    return a if seen else a+b
def _repeat(a,b,seen):
    return a+b
for args in [${calls.map(([a, b, c]) => "(" + a + "," + b + "," + (c ? "True" : "False") + ")").join(",")}]:
    result=apply(*args)
    assert result == _oracle(*args), f"{args} expected {_oracle(*args)}, got {result}"
try:
    regression(_oracle)
except AssertionError: raise AssertionError("Your regression rejected a correct retry. Check both the saved amount and seen flag.") from None
try:
    regression(_repeat)
except AssertionError:
    print("OK")
else:
    print("Your regression accepts the duplicate write. Assert the exact saved amount for a retry.")
`,
    };
  if (
    p === "t09" ||
    ["t04-02", "t10-01", "t11-01", "x10-06", "t15-04", "t15-05"].includes(o.id)
  )
    return {
      title: "Replay the role and retry contract",
      name: "save.js",
      cases: actions.map(([role, key, result, size]) => [
        { role, key },
        { result, size },
      ]),
      engine: "JavaScript",
      instructions:
        "Edit save in the local JavaScript action. Return denied before any write for viewers. For editors, return duplicate if the text ID exists. Otherwise add it to the Set and return saved. Replay a timeout without writing twice.",
      source:
        'function save(store, role, id) {\\n  store.add(id)\\n  return "saved"\\n}'.replaceAll(
          "\\n",
          "\n",
        ),
      run: (s) => `self.onmessage=()=>{try{
 ${s}
 const rows=new Set(), trace=[];
 for(const [role,key,result,n] of ${JSON.stringify(actions)}){
 const got=save(rows,role,key)
 if(got!==result||rows.size!==n||(n>0&&!rows.has("01"))||(n===2&&!rows.has("1")))trace.push(role+" "+key+" → "+got+" with "+rows.size+" rows, expected "+result+" with "+n+".")
 }
 self.postMessage(trace.join("\\n")||"OK")
 }catch(e){self.postMessage("Action · "+e.message)}}`,
    };
}
