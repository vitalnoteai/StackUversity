import { javascriptBody, javascriptConsole } from "./practice/runtime.ts";
import { pythonOutput } from "../output.ts";
import type { Objective } from "./program.ts";
export type Workfile = {
  name: string;
  title: string;
  instructions: string;
  source: string;
  engine?: "Python" | "JavaScript" | "SQL";
  run?: (source: string, preview?: boolean) => string;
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
      "Check the units. Count each paid ID once, even if it first appeared as void.",
    );
  if (JSON.stringify(response.conflicts) !== '["01"]')
    issues.push(
      "Check the conflict list. Compare later paid quantities with the first paid amount for each exact text ID.",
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
      "Trace the main output of each node. Check for a skipped step or an extra connection.",
    );
  const fields = b.parameters?.assignments?.assignments;
  if (
    !Array.isArray(fields) ||
    fields.length !== 1 ||
    fields[0]?.name !== "route" ||
    fields[0].type !== "string" ||
    fields[0].value !== key
  )
    issues.push(
      "Check the route field against the supplied key and data type.",
    );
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
  const jobs = [7];
  if (["t07", "x01"].includes(p) && !["x01-13", "x01-14"].includes(o.id))
    return {
      title: "Correct a ledger response",
      name: "response.json",
      instructions: brief(qty),
      cases: [["Ledger", { units: qty + 5, conflicts: ["01"] }]],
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
        "Count every job, including those with a NULL label. Return the count in one cell from this read-only jobs(id, label) table.",
      source: "SELECT COUNT(label) FROM jobs;",
      run: (s, preview = false) => `self.onmessage=async ({data})=>{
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
 db.close();
 if(${preview})return self.postMessage(JSON.stringify(rows));
 if(JSON.stringify(rows)!==JSON.stringify([[n]])) results.push("Your query returned "+JSON.stringify(rows).slice(0,160)+". Check how the aggregate handles missing labels.");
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
      title: "Handle a retry",
      engine: "Python",
      name: "handler.py",
      cases: [["apply(4, 2, True)", 4]],
      instructions:
        "The request was already processed. Return the saved amount on retry. The runner gives you saved = 4, qty = 2 and seen = True. Print the result or return it from apply(saved, qty, seen).",
      source: "def apply(saved, qty, seen):\n    return saved + qty\n",
      run: (s, preview = false) =>
        pythonOutput +
        `
import contextlib, sys
env = dict(__name__="__main__", __file__="handler.py", saved=4, qty=2, seen=True)
result = None
original_stdin = sys.stdin
try:
    sys.stdin = capture_input([env["saved"], env["qty"], env["seen"]])
    with contextlib.redirect_stdout(capture_output()) as output, contextlib.redirect_stderr(capture_output()):
        try:
            exec(compile(${JSON.stringify(s)}, "handler.py", "exec"), env)
            if callable(env.get("apply")) and not output.getvalue().strip():
                result = env["apply"](4, 2, True)
        except SystemExit as stop:
            if stop.code not in (None,0): raise ValueError("Exited with status " + str(stop.code))
finally:
    sys.stdin = original_stdin
actual = output.getvalue()
if result is not None and not actual.strip():
    actual = str(result)
print(actual if ${preview ? "True" : "False"} else "OK" if same_output("4", actual) else "Check whether the request has already been processed. Your result was " + repr(actual.strip())[:160])
`,
    };
  if (
    p === "t09" ||
    ["t04-02", "t10-01", "t11-01", "x10-06", "t15-04", "t15-05"].includes(o.id)
  )
    return {
      title: "Handle a duplicate save",
      name: "save.js",
      cases: [[{ store: ["01"], role: "editor", id: "01" }, "duplicate"]],
      engine: "JavaScript",
      instructions:
        'The supplied store is a Set containing "01". The editor tries to save "01" again. Log the result or return it from save(store, role, id).',
      source:
        'function save(store, role, id) {\n  store.add(id)\n  return "saved"\n}',
      run: (s, preview = false) => `self.onmessage=async()=>{try{
 const lines=[];
 const value=await (async function(store,role,id,console){
   {
     ${javascriptBody(s)}
     if(typeof save==="function" && !lines.length) return save(store,role,id)
   }
 })(new Set(["01"]),"editor","01",${javascriptConsole})
 const printed=lines.join("\\n").trim()
 const actual=printed || (value===undefined ? "" : String(value).trim())
 self.postMessage(${preview} ? actual : actual==="duplicate" ? "OK" : "Check whether the supplied ID is already stored. Your result was "+JSON.stringify(actual).slice(0,160))
 }catch(e){self.postMessage("Action · "+e.message)}}`,
    };
}
