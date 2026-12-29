import { lesson, route, stages } from "./practice/route.ts";
import { workfile } from "./workfile.ts";
import { exercise, carry, guide, assignment } from "./sequence.ts";
import type { Log } from "../engine.ts";
import { portability } from "./bridge.ts";
import { zipSync, strToU8 } from "fflate";
import {
  type Objective,
  criteria,
  edition,
  guard,
  teaching,
  transfer,
  seminars,
} from "./program.ts";
const server = String.raw`"""Deliberately incomplete training app. Local fixtures only."""
import json, sqlite3, sys
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path


def reserve(db, role, key, units):
    if role != 'editor':
        return 403
    if not isinstance(key, str) or not key or type(units) is not int or units <= 0:
        return 400
    # The retry contract is broken here. Preserve existing accepted data.
    with db:
        db.execute('insert into orders values (?,?)', (key, units))
    return 201

def database(path):
    db = sqlite3.connect(path)
    db.execute('create table if not exists orders (id text, units integer)')
    return db

class Handler(BaseHTTPRequestHandler):
    def reply(self, status, data):
        self.send_response(status)
        self.send_header("Content-Type","application/json")
        self.end_headers()
        self.wfile.write(json.dumps(data).encode())
    def do_GET(self):
        if self.path == '/':
            self.send_response(200)
            self.send_header('Content-Type','text/html')
            self.end_headers()
            self.wfile.write(Path('index.html').read_bytes())
        elif self.path == '/orders':
            self.reply(200,self.server.db.execute('select * from orders').fetchall())
        else:
            self.reply(404,{})
    def do_POST(self):
        if self.path != '/orders' or self.headers.get('Content-Type') != 'application/json':
            return self.reply(400,{})
        try:
            body=json.loads(self.rfile.read(min(2048,max(0,int(self.headers['Content-Length'])))))
            # Synthetic role for isolated practice. Replace with server identity before any remote use.
            status=reserve(self.server.db,body['role'],body['id'],body['units'])
        except (TypeError,ValueError,KeyError):
            status=400
        self.reply(status,{'status':status})

if __name__=='__main__':
    with HTTPServer(('127.0.0.1',int(sys.argv[1]) if len(sys.argv)>1 else 8000),Handler) as server:
        server.db=database('lab.sqlite')
        server.serve_forever()
`;
const client = String.raw`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Harbor training order</title>
<form><label>Event ID <input name="id" value="A"></label>
<label>Units <input name="units" type="number" value="3"></label>
<label>Simulated role <select name="role"><option>editor</option><option>viewer</option></select></label>
<button>Reserve</button></form><output aria-live="polite"></output>
<script>
document.querySelector('form').onsubmit=async e=>{
 e.preventDefault()
 const payload=Object.fromEntries(new FormData(e.target))
 payload.units=Number(payload.units)
 const out=document.querySelector('output')
 try{
 const res=await fetch('/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
 out.textContent=res.status+' '+await (await fetch('/orders')).text()
 }catch{out.textContent='Connection lost. Retry with the same ID.'}
}
</script></html>`;
const verify = String.raw`import http.client, json, subprocess, sys, tempfile, time, shutil, socket, pathlib

def test():
    with tempfile.TemporaryDirectory() as tmp:
        for f in ('harbor.py','index.html'):
            shutil.copy(f,tmp)
        with socket.socket() as s:
            s.bind(('127.0.0.1',0))
            port=s.getsockname()[1]
        def request(data=None):
            c=http.client.HTTPConnection('127.0.0.1',port,timeout=3)
            try:
                c.request('POST' if data else 'GET','/orders',json.dumps(data) if data else None,{'Content-Type':'application/json'})
                r=c.getresponse()
                return r.status,json.loads(r.read())
            finally:
                c.close()
        for run in range(2):
            p=subprocess.Popen([sys.executable,'harbor.py',str(port)],cwd=tmp)
            try:
                for _ in range(100):
                    if p.poll() is not None: raise RuntimeError('server exited')
                    try: request(); break
                    except ConnectionRefusedError: time.sleep(.04)
                if run==0:
                    actual=[request(dict(role=r,id=i,units=u))[0] for r,i,u in [
                        ('viewer','v',1),('editor','A',3),('editor','A',3),
                        ('editor','A',4),('editor','B',0),('editor','B',2)]]
                    print('observed',actual,'expected',[403,201,200,409,400,201])
                    if actual!=[403,201,200,409,400,201]: raise SystemExit('Repair response contract')
                rows=sorted(request()[1])
                if rows!=[['A',3],['B',2]]: raise SystemExit('Incorrect persisted records')
            finally:
                p.terminate()
                p.wait(timeout=5)
        print('PASS HTTP, retry, conflict, access, validation, persistence and restart')
if __name__=='__main__': test()
`;
const readme = `Harbor • local reference project for the same exercise

Your required assignment is in ASSIGNMENT.txt. Complete it in Apply for free. This reference demonstrates deployment and recovery on a disposable local copy.

Use an empty directory, Python 3.10+ and Git. No packages or secrets required. Read the files before running. Use python3 or py -3 if that is your launcher. Windows users may run each command in PowerShell.

1. Keep a clean copy of verify.py outside the checkout. Run git init, git add ., git commit -m "Record failing baseline" then git switch -c retry. Set a repository-local name and email if Git requests them. Run python verify.py. Preserve the failure.
2. Run python harbor.py and open http://127.0.0.1:8000 on this computer. Submit A,3 twice. Capture Network responses and compare the visible rows with SELECT id, units FROM orders in lab.sqlite. Stop with Ctrl+C. Copy the closed database to a safe scratch folder before changing it.
3. An editor gets 201 on a valid new row, 200 on an identical retry, 409 on different units under an existing key. Never mutate the original on conflict. Refuse viewers with 403 and nonpositive or noninteger quantities with 400. Make storage enforce uniqueness across concurrent writers. Preserve a backup. Explicitly reconcile any historical duplicates before applying a unique index.
4. Show the correct save, retry and conflict states in the browser. Exercise each role using keyboard input. The role selector is a fixture. A hosted version requires server-verified identity, authorization and an isolated training tenant. Never expose the starter server.
5. Re-run the untouched verifier plus tests for two independent writers, changed IDs, browser recovery and a previous database. Inspect the diff. Commit only intended source and tests. Have a peer supply an undisclosed change. Record their result independently.
6. Reproduce the test locally on the exact revision. Save the log. Rehearse a revert in a disposable clone, restore a database copy and reapply the fix.
7. Model a release using local files. Record revision, storage, roles and cleanup. Do not provision any hosted service or add billing details.
8. For AI work use the fixture CSV. A repeated ID with different units is a conflict. A missing policy is unknown. Compare against a manual result. Save settings, original prompt, sanitized responses, changed input, review and costs. Exclude secrets from version control.
9. For a builder, reproduce the same contract with two simulated roles. Export permitted source and sanitized records. For automation, trigger a timeout after persistence, replay the event and show one effect per ID. If export is limited, retain workflow version history and a documented data migration. Test a replacement service.
10. Include before and after diffs, failed and repaired test output, exact commands and environment, known limits and a second-domain result in one private archive. Give the identical archive to a reviewer through your approved channel. The reviewer inspects it first, then reruns in a clean isolated environment. Never run untrusted code in a personal or production workspace.
`;
export function files(o: Objective, log?: Log) {
  const work = workfile(o),
    rubric = criteria(o, true);
  const brief = [
    o.name,
    edition + " / " + o.id,
    o.doc || "",
    guide(o).about,
    guide(o).example,
    guide(o).hint,
    work?.instructions || "",
    work?.compare || "",
    ...exercise(o),
    carry(o),
    guard(o),
    ...teaching(o).map(([n, v]) => n + "\n" + v),
    ...(o.doc
      ? ["Team discussion only · no external setup\n" + transfer[o.area - 1]]
      : []),
    "Review rubric",
    ...rubric,
  ].join("\n\n");
  return {
    ...portability(o, log),
    ...(work ? { ["practice/" + work.name]: work.source } : {}),
    "ASSIGNMENT.txt": brief,
    "practice/CHALLENGES.txt": Array.from(
      { length: route(o).length * 3 },
      (_, i) => {
        const m = lesson(o, i);
        return [
          String(i + 1) + " · " + stages[m.stage] + " · " + m.title,
          m.task,
          m.help,
          ...(m.file.endsWith(".rule")
            ? [
                "Put rule and its expression on one line, run on the next, then one trial per line. Example with different fields",
                "rule base + extra",
                "run",
                "trial 2,3 = 5",
                "trial 2,4 = 6",
                "Use == for equality, != for inequality, && for both, || for either, ! for negation, * for multiplication, / for division, % for remainder. Change one input at a time.",
              ]
            : []),
          "Initial state",
          JSON.stringify(m.input, null, 2),
          "Available actions",
          ...Object.keys(m.commands),
          "Starter · " + m.file,
          m.starter || "(empty)",
        ].join("\n");
      },
    ).join("\n\n"),
    "practice/case-0.json": JSON.stringify(assignment(o, 0), null, 2),
    "practice/case-1.json": JSON.stringify(assignment(o, 1), null, 2),
    "README.txt": readme,
    "harbor.py": server,
    "index.html": client,
    "verify.py": verify,
    ".gitignore": "*.sqlite*\n__pycache__/\n.env*\n*.key\n*.zip\n",
    ".github/workflows/harbor.yml":
      "name: Harbor contract\non: workflow_dispatch\npermissions:\n  contents: read\njobs:\n  test:\n    runs-on: ubuntu-latest\n    timeout-minutes: 3\n    steps:\n      - uses: actions/checkout@d23441a48e516b6c34aea4fa41551a30e30af803\n        with:\n          persist-credentials: false\n      - run: python3 verify.py\n",
    "orders.csv":
      "id,units,role\n001,3,editor\n001,3,editor\n001,5,editor\n002,4,viewer\n003,2,editor\n004,0,editor\n",
    "experiment.csv":
      "pair,manual_seconds,assisted_seconds,manual_errors,assisted_errors\n1,95,62,0,1\n2,83,79,1,0\n3,110,104,0,0\n4,52,67,0,1\n5,126,74,1,1\n6,80,65,0,0\n",
    "protocol.md": [
      "# Preregister before examining results",
      "Claim, closest prior work, competing explanation, design and stopping rule",
      "Primary outcome, uncertainty method, seed, exclusions, rights and costs",
      "The six pairs are synthetic practice data. Independently recompute paired differences, compare speed and errors, then use a fresh sample for any research claim.",
      ...seminars[8][2].map(([n, v]) => "## " + n + "\n" + v),
    ].join("\n\n"),
    "evidence.md": [
      "# " + o.id + " · " + o.name,
      ...rubric.map(
        (n) =>
          "## " +
          n +
          "\nRevision, command, observed result, limitation and retained file",
      ),
      "## Independent rerun\nEnvironment, deviations, unseen case, oral challenge, response and disposition",
    ].join("\n\n"),
  };
}
export function archive(o: Objective, log?: Log) {
  return zipSync(
    Object.fromEntries(
      Object.entries(files(o, log)).map(([name, content]) => [
        name,
        strToU8(content),
      ]),
    ),
  );
}
