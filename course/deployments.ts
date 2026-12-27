import {
  type Platform,
  type ProjectFiles,
  type Project,
  startup,
} from "./projects.ts";
export type Recipe = {
  key: string;
  target: string;
  title: string;
  platform: Platform;
  lesson: string;
  exercise: string;
  input: string;
  expected: string;
  files: ProjectFiles;
  steps: string[];
  doc: string;
};
const kit: Recipe[] = [];
function add(
  key: string,
  target: string,
  title: string,
  platform: Platform,
  lesson: string,
  exercise: string,
  input: string,
  expected: string,
  files: ProjectFiles,
  steps: string[],
  doc: string,
) {
  const guide =
    "# " +
    title +
    "\n\n" +
    lesson +
    "\n\n## Example\n\nInput\n\n" +
    (input || "Use the preview") +
    "\n\nExpected\n\n" +
    expected +
    "\n\n## Release guide\n\n" +
    steps.map((v, i) => i + 1 + ". " + v).join("\n") +
    "\n\n## New scenario\n\n" +
    exercise +
    "\n\n" +
    doc;
  kit.push({
    key,
    target,
    title,
    platform,
    lesson,
    exercise,
    input,
    expected,
    files: { ...files, "README.md": guide },
    steps,
    doc,
  });
}
const py = (src: string, checks: string, extra: ProjectFiles = {}) => ({
  "main.py": src,
  "checks.py": checks,
  ...extra,
});
const core = `def solve(line):
    """Report the number of remaining spaces."""
    total, used = map(int, line.split(","))
    if total < 0 or used < 0:
        return "INVALID"
    return str(max(0, total - used))`;
const tests =
  'assert solve("10,4") == "6"\nassert solve("4,5") == "0"\nassert solve("-1,0") == "INVALID"';
const cli = `from main import solve
import sys

if __name__ == "__main__":
    for line in sys.stdin:
        if line.strip():
            print(solve(line.strip()))`;
const server = `# Single-purpose teaching adapter. Use with synthetic input in a private lab.
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from main import solve
import json, os

class Handler(BaseHTTPRequestHandler):
    def reply(self, status, obj):
        body = json.dumps(obj).encode()
        self.send_response(status)
        self.send_header("Content-Type","application/json")
        self.send_header("Content-Length",str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path == "/health":
            self.reply(200, {"ready":True})
        else:
            self.reply(404, {"error":"unknown path"})

    def do_POST(self):
        if self.path != "/run":
            return self.reply(404, {"error":"unknown path"})
        try:
            size = int(self.headers["Content-Length"])
            if not 0 < size <= 8192:
                raise ValueError()
            line = json.loads(self.rfile.read(size))["input"]
            if not isinstance(line,str):
                raise ValueError()
            self.reply(200, {"result":solve(line)})
        except (ValueError, TypeError, KeyError):
            self.reply(400, {"error":"check input"})

if __name__ == "__main__":
    address=(os.getenv("HOST","127.0.0.1"),int(os.getenv("PORT","8000")))
    ThreadingHTTPServer(address, Handler).serve_forever()`;
const container = `FROM python:3.13-slim
WORKDIR /app
COPY main.py server.py ./
ENV HOST=0.0.0.0 PORT=8000
USER 10001
EXPOSE 8000
CMD ["python","server.py"]`;
const apiFiles = { "server.py": server };
const image = { ...apiFiles, Dockerfile: container };
const dockerDocs = "https://docs.docker.com/reference/dockerfile";
const dockerBuild =
  "For a local rehearsal, build with docker build -t capacity:1 . and start with docker run --rm -p 127.0.0.1:8000:8000 capacity:1.";
const health =
  'Visit /health on the local service. POST {"input":"10,4"} to /run and verify the JSON result is "6".';
const apiDocs = "https://docs.python.org/3/library/http.server.html";
add(
  "cli",
  "Command line",
  "Capacity calculator",
  "Python",
  "Start with a function that accepts one line. Split two comma-separated values, convert both to integers and subtract. The command-line adapter reads each line separately, so the core is easy to reuse and test.",
  "Build a tool for a venue with reserved spaces. Add a third input, reject negative reservations and show a useful error for missing data.",
  "10,4",
  "6",
  py(core, tests, { "cli.py": cli }),
  [
    "Run 10,4 in Studio. Try 4,5 and inspect the boundary assertion.",
    "The included cli.py reads standard input. Run python cli.py in a local Python folder if you want the terminal version.",
    "Keep a copy of the prior script. Rerun a known case after restoring it.",
  ],
  "https://docs.python.org/3/library/sys.html#sys.stdin",
);
add(
  "desktop",
  "Desktop app",
  "Stock counter",
  "Python",
  "A desktop window collects text and calls the same function the tests invoke. A button click triggers a callback. Separating display logic from calculation makes it possible to exercise the application core on a phone.",
  "Track two warehouses. Add validation for empty fields and distinguish an exhausted shelf from an invalid entry.",
  "18,12",
  "6",
  py(core, tests, {
    "window.py": `import tkinter as tk
from main import solve

def update():
    try:
        message.set(solve(entry.get())+" remaining")
    except ValueError:
        message.set("Enter total,used")

root = tk.Tk()
root.title("Stock counter")
message = tk.StringVar(value="Enter total,used")
entry = tk.Entry(root)
entry.pack()
tk.Button(root,text="Calculate",command=update).pack()
tk.Label(root,textvariable=message).pack()
root.mainloop()`,
  }),
  [
    "Test the calculation and malformed text in Studio.",
    "The desktop adapter uses Tkinter. On a machine with Tk, python window.py opens the actual window.",
    "Verify the button updates the displayed result. Restore the prior files if the callback fails.",
  ],
  "https://docs.python.org/3/library/tkinter.html",
);
const webStyle = `body{background:#0c1626;color:#e9f4ff;font:17px/1.6 system-ui;margin:0}main{max-width:630px;margin:3rem auto;padding:24px}button,input{font:inherit;border-radius:9px;padding:9px 15px}button{background:#66eadf;color:#07272b;font-weight:700;border:0}output{display:block;margin:1.2rem 0;color:#66eadf;font-size:1.6rem}`;
const html = (name: string, body: string, more = "") =>
  `<!doctype html>
<html lang="en">
<head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>` +
  name +
  `</title>
<link rel="stylesheet" href="styles.css">` +
  more +
  `</head>
<body><main>
<h1>` +
  name +
  `</h1>
` +
  body +
  `
</main><script src="app.js"></script></body>
</html>`;
add(
  "static",
  "Static site",
  "Project showcase",
  "Web",
  "A static site ships files that browsers can display directly. HTML describes the content, CSS sets appearance and a small script switches which section is visible. The browser only needs those three files.",
  "Build a personal project gallery. Add a second case study, keyboard navigation and a filter for completed work. Test it at phone width.",
  "",
  "A project title and a Show results button that reveals the test evidence.",
  {
    "index.html": html(
      "Dispatch log",
      '<p>We replaced duplicate assignments with a shared queue.</p><button aria-expanded="false" aria-controls="result">Show results</button><p id="result" hidden>24 simulated calls. No duplicates.</p>',
    ),
    "styles.css": webStyle,
    "app.js": `const button = document.querySelector("button")
const result = document.querySelector("#result")
button.onclick = () => {
  result.hidden = !result.hidden
  button.setAttribute("aria-expanded", String(!result.hidden))
  button.textContent = result.hidden ? "Show results" : "Hide results"
}`,
  },
  [
    "Preview and toggle the results section. Verify focus stays on the button.",
    "The three static files form the deployment unit. Keep index.html at its root if exporting to a static host.",
    "Check narrow and wide layouts before publishing. Keep the last working snapshot ready to restore.",
  ],
  "https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages",
);
const counter = `const count = document.querySelector("output")
document.querySelector("button").onclick = () => {
  count.textContent = Number(count.textContent)+1
}`;
add(
  "pwa",
  "Mobile web app",
  "Offline event counter",
  "Web",
  "A web app manifest describes how a browser can present an installed application. A service worker can cache the app shell and respond while offline. Studio previews the interactive page. Service workers require a separate secure origin and are deliberately disabled inside previews.",
  "Design an offline inventory counter with undo. Decide how edits should merge after a reconnect and show pending changes.",
  "",
  "A counter starts at zero and increments once per tap.",
  {
    "index.html": html(
      "Event counter",
      '<output aria-live="polite">0</output><button>Log event</button>',
      '<link rel="manifest" href="app.webmanifest">',
    ),
    "styles.css": webStyle,
    "app.js":
      counter +
      '\nif (window.top===window && "serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js")',
    "app.webmanifest": JSON.stringify(
      {
        name: "Event counter",
        short_name: "Counter",
        display: "standalone",
        start_url: "./",
        icons: [{ src: "icon.svg", sizes: "any", type: "image/svg+xml" }],
      },
      null,
      2,
    ),
    "icon.svg":
      '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><rect width="512" height="512" rx="80" fill="#1e5061"/><circle cx="256" cy="256" r="110" fill="#67edcd"/></svg>',
    "sw.js": `const key="events-v1"
self.addEventListener("install", e => e.waitUntil(caches.open(key).then(c=>c.addAll(["./","./index.html","./styles.css","./app.js","./app.webmanifest","./icon.svg"]))))
self.addEventListener("fetch", e => {
 if(e.request.method==="GET") e.respondWith(caches.open(key).then(c=>c.match(e.request)).then(v=>v||fetch(e.request)))
})`,
  },
  [
    "Preview the counter and inspect app.webmanifest.",
    "An actual offline installation requires HTTPS or localhost. Use a clean origin to test sw.js after export.",
    "Bump the cache key when the app shell changes. Test an offline reload after the first installation.",
  ],
  "https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Caching",
);
add(
  "api",
  "HTTP API",
  "Capacity endpoint",
  "Python",
  "A request handler validates a bounded input, calls the pure function and encodes a JSON reply. A separate health endpoint lets an operator check readiness. Studio executes the calculation. server.py wraps it as a real local teaching service.",
  "Build an endpoint for booking requests with idempotent request IDs. Decide how duplicate IDs with different payloads should be reported.",
  "10,4",
  "6",
  py(core, tests, apiFiles),
  [
    "Test valid and invalid counts here first.",
    "The optional local adapter starts with python server.py on loopback port 8000. " +
      health,
    "Stop the process and restore the previous code if checks fail. This teaching server is unsuitable for public traffic.",
  ],
  apiDocs,
);
add(
  "container",
  "Docker container",
  "Containerized API",
  "Python",
  "An image captures a runtime, files and a startup command. A container executes that image. COPY brings only the application and server into this image. A numeric user avoids running the service as root.",
  "Containerize an inventory lookup. Add a health probe for missing input files and predict what should happen during startup.",
  "10,4",
  "6",
  py(core, tests, image),
  [
    dockerBuild,
    health,
    "Use immutable version tags and keep the earlier image until validation succeeds.",
  ],
  dockerDocs,
);
add(
  "compose",
  "Compose stack",
  "Two-service health check",
  "Python",
  "Compose describes how services share a network. A second container reaches the application at its service name, which is different from the address a browser uses. An explicit health check keeps the client from starting too early.",
  "Add a reporting worker to a local booking service. Make it wait for a healthy API and surface any failures.",
  "10,4",
  "6",
  py(core, tests, {
    ...image,
    "compose.yaml": `services:
  api:
    build: .
    ports: ["127.0.0.1:8000:8000"]
    healthcheck:
      test: ["CMD","python","-c","from urllib.request import urlopen; urlopen('http://localhost:8000/health', timeout=2)"]
      interval: 5s
      timeout: 3s
      retries: 5
  probe:
    image: python:3.13-slim
    depends_on:
      api:
        condition: service_healthy
    command: ["python","-c","from urllib.request import urlopen; print(urlopen('http://api:8000/health').read())"]`,
  }),
  [
    "Inspect the service names in compose.yaml and run the calculation.",
    "Optional local drill with Docker Compose uses docker compose up --build and the probe output.",
    "Verify the probe shows ready. Stop this practice stack with docker compose down.",
  ],
  "https://docs.docker.com/compose/how-tos/startup-order/",
);
add(
  "kubernetes",
  "Kubernetes service",
  "Replicated capacity service",
  "Python",
  "A Deployment reconciles a desired replica count. Its selector must match the labels on its pods. A Service routes traffic to matching ready pods. The readiness probe checks the HTTP handler before it receives traffic.",
  "Model a rolling release where a broken readiness endpoint must leave at least one old replica serving. Change the configuration and describe a recovery check.",
  "10,4",
  "6",
  py(core, tests, {
    ...image,
    "service.yaml": `apiVersion: apps/v1
kind: Deployment
metadata:
  name: capacity
spec:
  replicas: 2
  selector:
    matchLabels: {app: capacity}
  template:
    metadata:
      labels: {app: capacity}
    spec:
      containers:
        - name: app
          image: capacity:1
          imagePullPolicy: IfNotPresent
          ports: [{containerPort: 8000}]
          readinessProbe:
            httpGet: {path: /health, port: 8000}
---
apiVersion: v1
kind: Service
metadata: {name: capacity}
spec:
  selector: {app: capacity}
  ports: [{port: 80, targetPort: 8000}]`,
  }),
  [
    "Inspect the two selectors. Run the service logic with a sample payload.",
    "A real drill needs a disposable cluster with the local capacity:1 image loaded. Review service.yaml in a temporary namespace before applying.",
    "Check two ready replicas and the service endpoints. Retain the earlier image for rollout undo.",
  ],
  "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/",
);
add(
  "vm",
  "Virtual machine",
  "Managed Python process",
  "Python",
  "A service manager can restart a failed process. This example specifies the working directory separately from the executable and binds the application to loopback. A service is usable only if the intended account can actually read the files.",
  "Design a restart policy for a local queue consumer. Add a readiness signal and explain how to avoid processing the same event after a crash.",
  "10,4",
  "6",
  py(core, tests, {
    ...apiFiles,
    "capacity.service": `[Unit]
Description=Capacity practice service
After=network.target

[Service]
Type=simple
DynamicUser=yes
WorkingDirectory=/opt/capacity
ExecStart=/usr/bin/python3 /opt/capacity/server.py
Restart=on-failure
NoNewPrivileges=yes

[Install]
WantedBy=multi-user.target`,
  }),
  [
    "Run the calculator and examine capacity.service.",
    "In a disposable Linux VM the adapter expects readable files under /opt/capacity and Python 3 at the declared path. Check the unit with systemd-analyze verify capacity.service.",
    "Review startup logs and health. Revert the unit and application directory together after a failed change.",
  ],
  "https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html",
);

add(
  "lambda",
  "Serverless function",
  "Event-to-response adapter",
  "Python",
  "A managed runtime supplies an event and an invocation context. A handler validates the event before delegating to business logic. Returning plain objects keeps the result serializable. Repeated invocation must be safe when a platform retries a delivery.",
  "Accept a batch of synthetic reservation events. Return per-record errors and ignore duplicate event IDs within each batch.",
  '{"input":"10,4"}',
  '{"result": "6"}',
  py(
    `import json

def handler(event, context):
    total,used = map(int,event["input"].split(","))
    return {"result":str(max(0,total-used))}

def solve(line):
    return json.dumps(handler(json.loads(line),None))`,
    'assert handler({"input":"8,1"},None)=={"result":"7"}\nassert handler({"input":"0,4"},None)=={"result":"0"}',
    { "event.json": '{"input":"10,4"}' },
  ),
  [
    "Inspect the fixture in event.json. Run it here with the local handler.",
    "The handler name for this package is main.handler. Real hosting needs an execution role and an event source. Neither is needed in Studio.",
    "Replay the same event. Check the result for consistency and retain the previous handler revision.",
  ],
  "https://docs.aws.amazon.com/lambda/latest/dg/python-handler.html",
);
add(
  "edge",
  "Edge worker",
  "Routing at the edge",
  "JavaScript",
  "An edge function chooses a response close to the caller. A path is different from the full URL, which can contain query parameters. The adapter separates URL parsing from the routing decision.",
  "Support a second versioned route and a friendly fallback for unknown paths. Verify an exact match when a query string is present.",
  "/status?detail=1",
  "200",
  {
    "main.js": `function solve(line) {
  const path = new URL(line, "https://example.test").pathname
  return path === "/status" ? 200 : 404
}`,
    "checks.js": `if (solve("/status") !== 200 || solve("/status?q=1") !== 200 || solve("/missing") !== 404) throw Error("Routing check failed")`,
    "worker.mjs": `import { solve } from "./routing.mjs"
export default {
  async fetch(request) {
    const status = solve(request.url)
    return new Response(status === 200 ? "ready" : "missing", {status})
  }
}`,
    "routing.mjs": `export function solve(line) {
  return new URL(line,"https://example.test").pathname === "/status" ? 200 : 404
}`,
  },
  [
    "Run /status and /missing in Studio.",
    "The worker adapter imports routing.mjs. Keep its routing function consistent with the example in main.js. Use worker.mjs as the external module entry.",
    "Check a hit, a miss and a URL with a query string before routing traffic.",
  ],
  "https://developers.cloudflare.com/workers/runtime-apis/handlers/fetch/",
);
const batchApp = `def solve(line):
    total = 0
    for field in line.split(","):
        if field.strip():
            total += int(field)
    return str(total)`;
const batchTests =
  'assert solve("3,4,5") == "12"\nassert solve("5,,-1") == "4"';
add(
  "batch",
  "Batch pipeline",
  "Reconcile daily totals",
  "Python",
  "A batch job consumes a bounded input and produces a reproducible output. Use the same pure transformation for every input partition. Distinguish an intentionally empty field from an invalid number and document how each is handled.",
  "Calculate a per-shift total for several lines. Add a quarantine report for invalid rows and test rerunning a day without duplicating records.",
  "3,4,5",
  "12",
  py(batchApp, batchTests, { "cli.py": cli, "sample.csv": "3,4,5\n5,,-1\n" }),
  [
    "Run a row and examine the rules for empty fields.",
    "The export supports python cli.py < sample.csv in a shell with redirection.",
    "Verify each row independently, then archive the input with the code version and compare a rerun.",
  ],
  "https://docs.python.org/3/library/csv.html",
);
add(
  "job",
  "Scheduled job",
  "Periodic reconciliation",
  "Python",
  "A scheduled job creates work at a configured time. A failed run can be retried, so a repeated run should avoid double-counting. A concurrency policy can prevent overlap of jobs from one schedule, but cannot make arbitrary external writes exactly once.",
  "Change the job to run every hour and detect a repeated partition. Decide how to handle missed runs.",
  "3,4,5",
  "12",
  py(batchApp, batchTests, {
    "runner.py": 'from main import solve\nprint(solve("3,4,5"))',
    Dockerfile:
      'FROM python:3.13-slim\nWORKDIR /app\nCOPY main.py runner.py ./\nUSER 10001\nCMD ["python","runner.py"]',
    "cron.yaml": `apiVersion: batch/v1
kind: CronJob
metadata: {name: reconcile}
spec:
  schedule: "0 2 * * *"
  timeZone: "Etc/UTC"
  concurrencyPolicy: Forbid
  jobTemplate:
    spec:
      backoffLimit: 1
      template:
        spec:
          restartPolicy: Never
          containers:
            - name: worker
              image: reconcile:1
              imagePullPolicy: IfNotPresent`,
  }),
  [
    "Run the sample transformation twice.",
    "Read the UTC schedule in cron.yaml. A cluster rehearsal requires a local image built as reconcile:1 in a disposable environment.",
    "Verify the job exits successfully and produces one total. Suspend scheduling before a recovery drill.",
  ],
  "https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/",
);
add(
  "queue",
  "Queue worker",
  "Replay duplicate deliveries",
  "JavaScript",
  "A queue can deliver a message twice when an acknowledgment gets lost. A set records which keys have already produced an effect during this batch. A real multi-worker system needs a durable uniqueness rule shared with the write, because a process can restart.",
  "Detect conflicting payloads for one event ID. Send those to a separate review list and preserve the first accepted value.",
  "A,B,A,C",
  "A,B,C",
  {
    "main.js": `function solve(line) {
  const seen = new Set()
  for (const id of line.split(",")) {
    if (id.trim()) seen.add(id.trim())
  }
  return [...seen].join(",")
}`,
    "checks.js":
      'if(solve("A,A")!=="A" || solve("B,A,B")!=="B,A") throw Error("Replay error")',
    "consumer.cjs": `const readline = require("node:readline")
const seen = new Set()
readline.createInterface({input:process.stdin}).on("line", key => {
  if(key && !seen.has(key)) { seen.add(key); console.log(key) }
})`,
  },
  [
    "Replay a duplicate in Studio. Watch the order of first arrival.",
    "The local consumer.cjs adapter reads one key per line. It keeps state only during its process lifetime.",
    "Simulate restart and identify where a production worker would need durable storage.",
  ],
  "https://www.rabbitmq.com/tutorials/tutorial-two-javascript",
);
add(
  "db",
  "Database migration",
  "Preserve records across a schema change",
  "SQL",
  "A migration changes stored structure while preserving existing rows. A new non-null field needs a value for historical records. Run the migration inside a transaction and check the new default along with the original row count before depending on the new shape.",
  "Introduce a location column and a lookup index. Prove old IDs survive, then test a query by location.",
  "",
  "Two rows with status pending.",
  {
    "schema.sql":
      "CREATE TABLE tasks(id INTEGER PRIMARY KEY, name TEXT NOT NULL);",
    "seed.sql": "INSERT INTO tasks VALUES (1,'A'), (2,'B');",
    "query.sql":
      "BEGIN;\nALTER TABLE tasks ADD COLUMN status TEXT NOT NULL DEFAULT 'pending';\nCREATE INDEX task_state ON tasks(status);\nCOMMIT;\nSELECT * FROM tasks ORDER BY id;",
    "checks.sql": "SELECT count(*)=2 AND sum(status='pending')=2 FROM tasks;",
  },
  [
    "Inspect the table before the change. Each run recreates a clean copy.",
    "Run query.sql and check the row values. In checks.sql, a result of 1 means the assertion passed.",
    "Use a disposable database for external migration drills and rehearse restoration with a backup.",
  ],
  "https://sqlite.org/lang_altertable.html",
);
add(
  "model",
  "Model serving",
  "Ship a versioned predictor",
  "Python",
  "Serving combines a fixed model and its exact preprocessing. These teaching weights were chosen by hand. A standardized feature must use the same center and scale during prediction as during training. The returned version lets a reviewer connect a result to the model used.",
  "Add a second set of weights. Route a small synthetic cohort to the candidate and compare predictions, error rates and version labels before promoting anything.",
  "14",
  "v1: 5.00",
  py(
    `import json
from pathlib import Path
model = json.loads(Path("model.json").read_text())

def solve(line):
    z = (float(line)-model["center"])/model["scale"]
    prediction = z*model["weight"]+model["bias"]
    return f'{model["version"]}: {prediction:.2f}'`,
    'assert solve("10") == "v1: 1.00"\nassert solve("14") == "v1: 5.00"',
    {
      "model.json":
        '{"center":10,"scale":2,"weight":2,"bias":1,"version":"v1"}',
      ...apiFiles,
    },
  ),
  [
    "Read model.json and work through one standardized prediction.",
    "Test the model at its center and away from the center. The server.py adapter accepts the same input string.",
    "Restore preprocessing and weights together when reverting to a prior model.",
  ],
  "https://mlflow.org/docs/latest/ml/model-registry/workflow",
);
add(
  "retrieval",
  "AI retrieval service",
  "Ground an answer in a manual",
  "Python",
  "A small retrieval service can return a passage with an exact source ID. This deterministic example ranks entries by token overlap, then abstains when there is no match. It is an inspectable baseline for a later language model. Word overlap alone cannot establish factual support.",
  "Handle ambiguous matches without choosing arbitrarily. Add a document revision and a set of queries that should produce no answer.",
  "archive",
  "B: archive a report",
  py(
    `import json
from pathlib import Path
docs = json.loads(Path("manual.json").read_text())

def solve(line):
    terms = set(line.lower().split())
    ranked = sorted(docs, key=lambda k: (-len(terms & set(docs[k].split())),k))
    if not ranked or not terms & set(docs[ranked[0]].split()):
        return "ABSTAIN"
    k = ranked[0]
    return k+": "+docs[k]`,
    'assert solve("archive") == "B: archive a report"\nassert solve("unknown") == "ABSTAIN"',
    {
      "manual.json": '{"A":"export a summary","B":"archive a report"}',
      ...apiFiles,
    },
  ),
  [
    "Run a matching query and an unrelated query.",
    "Inspect the returned source before using the answer. The HTTP adapter returns the response as JSON.",
    "Record which source version backed each result. Rerun held-out queries when the manual changes.",
  ],
  "https://scikit-learn.org/stable/modules/feature_extraction.html",
);
add(
  "pipeline",
  "Continuous delivery",
  "Test before releasing",
  "Python",
  "A continuous integration job runs the same checks on each change. A failed assertion makes the process exit unsuccessfully and should block release. Production delivery also needs an explicit target, permissions and a recovery plan.",
  "Introduce a packaging step gated on tests. Add a failing regression against a previously published release and verify the gate rejects it.",
  "10,4",
  "6",
  py(core, tests, {
    "cli.py": cli,
    "ci.yml": `name: capacity-checks
on: [push, pull_request]
permissions:
  contents: read
jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: '3.13'
      - run: python -c "from main import solve; exec(open('checks.py').read())"`,
  }),
  [
    "Run the checks here. In a copy, change one expected value and verify failure.",
    "For a repository the workflow file belongs at .github/workflows/ci.yml. Review third-party actions and pin trusted revisions before use.",
    "Only release an artifact built from the tested revision. Revert to an earlier tested version after a failed rollout.",
  ],
  "https://docs.github.com/en/actions/writing-workflows/quickstart",
);
export const recipes = kit;
export function exampleKit(k: Recipe): Project {
  return {
    id: "kit-" + k.key,
    kind: "example",
    kit: k.key,
    platform: k.platform,
    title: k.title,
    files: { ...k.files },
    input: k.input,
    notes: "",
    brief: k.lesson,
  };
}
export function newProject(
  title: string,
  brief: string,
  platform: Platform,
  base?: Project,
): Project {
  return {
    id: crypto.randomUUID(),
    title: title.trim() || "My project",
    platform,
    kind: "personal",
    files: base ? { ...base.files } : startup(platform),
    input:
      base?.input ??
      (platform === "TensorFlow.js"
        ? "[2,3]"
        : platform === "WebAssembly"
          ? "8"
          : "hello"),
    brief,
    notes: "",
    kit: base?.kit,
    variation: base?.variation,
  };
}

export const deploySubject: Record<string, number> = {
  cli: 1,
  desktop: 8,
  static: 8,
  pwa: 8,
  api: 9,
  container: 13,
  compose: 13,
  kubernetes: 13,
  vm: 13,
  lambda: 13,
  edge: 13,
  batch: 15,
  job: 15,
  queue: 9,
  db: 7,
  model: 19,
  retrieval: 19,
  pipeline: 13,
};
export const deployID = (r: Recipe) =>
  deploySubject[r.key] + "-deploy-" + r.key;
export function scenarioKit(k: Recipe, goal: string): Project {
  const p = newProject(
    k.title + " · Scenario",
    k.exercise + "\n\n" + goal,
    k.platform,
    exampleKit(k),
  );
  return { ...p, id: deployID(k), variation: true };
}
