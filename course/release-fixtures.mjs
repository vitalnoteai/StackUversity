import { catalog } from "./catalog.ts";
import { originalKey, replayPlan } from "./journey/originals.ts";
// Author-side variations used to validate that all 18 new requirements are reachable.
import {
  briefs,
  startOriginal,
  readyOriginal,
  documentation,
} from "./independent.ts";
import { recipes, scenarioKit } from "./deployments.ts";
import { preflight, drills } from "./flight.ts";
import assert from "node:assert/strict";
const py = {
  cli: `try:
    a=list(map(int,line.split(",")))
    if len(a) not in (2,3) or min(a)<0:return "INVALID"
    return str(max(0,a[0]-sum(a[1:])))
except ValueError:return "INVALID"`,
  desktop: `if "|" not in line:return original(line)
try:
    total=sum(int(original(row)) for row in line.split("|"))
    return str(total) if total else "EMPTY"
except ValueError:return "INVALID"`,
  api: `if ":" not in line:return original(line)
seen={}
for pair in line.split("|"):
    k,n=pair.split(":")
    if k in seen and seen[k]!=int(n):return "CONFLICT"
    seen[k]=int(n)
return str(sum(seen.values()))`,
  lambda: `rows=json.loads(line)
if isinstance(rows,dict):return original(line)
seen=set()
out=[]
for event in rows:
    if event["id"] in seen:continue
    seen.add(event["id"])
    try:out.append(int(handler(event,None)["result"]))
    except (KeyError,ValueError):out.append(None)
return json.dumps(out,separators=(",",":"))`,
  batch: `out=[]
for row in line.split("|"):
    try:out.append(original(row))
    except ValueError:out.append("BAD")
return ",".join(out)`,
  model: `if not line.startswith("v2,"):return original(line)
value=(float(line[3:])-10)/2*3
return f"v2: {value:.2f}"`,
  retrieval: `scores=[len(set(line.split())&set(v.split())) for v in docs.values()]
if max(scores)>0 and scores.count(max(scores))>1:return "AMBIGUOUS"
return original(line)`,
};
export async function checkVariations(run, validateZip) {
  for (const r of recipes) {
    const key = r.key,
      d = drills[key];
    const p = scenarioKit(r, d.goal);
    const f = p.files;
    if (py[key])
      f["main.py"] +=
        "\noriginal=solve\ndef solve(line):\n    " +
        py[key].replaceAll("\n", "\n    ");
    if (key === "static") {
      f["index.html"] = f["index.html"].replace(
        "</main>",
        "<label>Status<select><option>All</option><option>Done</option></select></label><article>One</article><article>Two</article></main>",
      );
      f["app.js"] +=
        '\ndocument.querySelector("select").onchange=e=>document.querySelectorAll("article")[1].hidden=e.target.value==="Done"';
    }
    if (key === "pwa") {
      f["index.html"] = f["index.html"].replace(
        "</main>",
        '<button id="undo">Undo</button><p>Pending total above</p></main>',
      );
      f["app.js"] +=
        '\ndocument.querySelector("#undo").onclick=()=>count.textContent=Math.max(0,Number(count.textContent)-1)';
    }
    if (key === "container") {
      f["inventory.json"] = "{}";
      f.Dockerfile += `\nCOPY inventory.json ./\nHEALTHCHECK CMD python -c "from urllib.request import urlopen; open('inventory.json'); urlopen('http://localhost:8000/health')"`;
    }
    if (key === "compose")
      f["compose.yaml"] +=
        "\n  report:\n    image: python:3.13-slim\n    depends_on:\n      api:\n        condition: service_healthy\n    command: [python, -V]";
    if (key === "kubernetes")
      f["service.yaml"] = f["service.yaml"].replace(
        "  replicas: 2",
        "  replicas: 2\n  strategy:\n    type: RollingUpdate\n    rollingUpdate:\n      maxUnavailable: 0\n      maxSurge: 1",
      );
    if (key === "vm")
      f["capacity.service"] = f["capacity.service"]
        .replace("[Unit]", "[Unit]\nStartLimitBurst=3")
        .replace("[Service]", "[Service]\nRestartSec=5s");
    if (key === "edge")
      for (const filename of ["main.js", "routing.mjs"])
        f[filename] = f[filename].replace(
          '"/status" ?',
          '"/status" || new URL(line,"https://example.test").pathname==="/v2/status" ?',
        );
    if (key === "job")
      f["cron.yaml"] = f["cron.yaml"]
        .replace("0 2", "0 *")
        .replace("timeZone:", "startingDeadlineSeconds: 120\n  timeZone:");
    if (key === "db")
      f["query.sql"] +=
        "\nALTER TABLE tasks ADD COLUMN location TEXT DEFAULT 'north';CREATE INDEX places ON tasks(location);SELECT id FROM tasks WHERE location='north';";
    if (key === "queue")
      f["main.js"] = f["main.js"].replace(
        "const seen = new Set()",
        `if(line.includes(":")){
 const first=new Map(),conflicts=new Set()
 for(const row of line.split(",")){
 const [id,value]=row.split(":")
 if(first.has(id)&&first.get(id)!==value)conflicts.add(id)
 if(!first.has(id))first.set(id,value)
 }
 return [...first].map(r=>r.join(":")).join(",")+"|"+[...conflicts].join(",")
 }
 const seen=new Set()`,
      );
    if (key === "pipeline")
      f["ci.yml"] +=
        "\n      - run: python -m zipfile -c app.zip main.py cli.py";
    validateZip(p);
    assert.equal(preflight(p), "", r.title);
    if (p.platform !== "Web")
      assert.equal(await run(p, "test", d.cases || []), "PASS", key);
  }
  const accepted = {};
  for (const b of briefs) {
    const p = startOriginal(b, b.languages[0], "Verified");
    assert(readyOriginal(p));
    assert(documentation(p));
    const python = p.platform === "Python";
    p.specs = p.specs.map((v, i) => [String(i), String(i * 2)]);
    if (python) {
      p.files["main.py"] = "def solve(line):\n    return str(int(line)*2)";
      p.files["checks.py"] = 'assert solve("12")=="24"';
    } else {
      p.files["helpers.js"] = "function twice(v){return v+v}";
      p.files["main.js"] =
        p.platform === "TensorFlow.js"
          ? "function solve(line){return tf.scalar(Number(line)).mul(2).arraySync()}"
          : "function solve(line){return twice(Number(line))}";
      p.files["checks.js"] = 'if(solve("12")!==24) throw Error("Bad result.")';
    }
    p.notes = p.brief = b.goal;
    for (const k of b.files) p.files[k] = b.goal + b.analogy;
    assert.equal(documentation(p), "", b.title);
    assert.equal(readyOriginal(p), "", b.title);
    validateZip(p);
    assert.equal(await run(p, "test", p.specs), "PASS", b.title);
    const cap = parseInt(b.id) + "-cap-0";
    accepted["pass." + b.id] = { at: 1, value: { version: 3, pinned: true } };
    const missing = replayPlan(cap, accepted);
    assert.match(missing.at(-1).error, /resubmit/);
    accepted[originalKey(b.id)] = {
      at: 1,
      value: { ...structuredClone(p), revision: 3 },
    };
    accepted["proof.studio.live." + b.id] = {
      at: 2,
      value: { ...p, revision: 4 },
    };
    const replay = replayPlan(cap, accepted);
    assert.equal(replay.length, cap === catalog.finalCapstone ? briefs.length : 1);
    assert.equal(replay.at(-1).version, 3);
    assert.equal(replay.at(-1).error, "");
    p.specs[0][1] = "wrong";
    assert.notEqual(await run(p, "test", p.specs), "PASS");
    assert.equal(
      replayPlan(cap, accepted).at(-1).program,
      replay.at(-1).program,
    );
    assert.equal(
      await run(
        accepted[originalKey(b.id)].value,
        "test",
        accepted[originalKey(b.id)].value.specs,
      ),
      "PASS",
    );
    assert.equal(replayPlan(cap, {}).at(-1).legacy, true);
  }
  console.log(
    "PASS",
    recipes.length,
    "corrected scenarios and",
    briefs.length,
    "original build workflows",
  );
}
