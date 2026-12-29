import type { Lab } from "./engine.ts";
import { practicePair } from "./practice.ts";
import { siteDocument } from "./projects.ts";
import { illustrate } from "./illustrations.ts";
import { experiments, programs } from "./experiments.ts";

export type Playground = {
  title: string;
  engine: "Python" | "SQL" | "JavaScript" | "Preview" | "Simulator";
  code: string;
  note: string;
  setup?: string;
  after?: string;
  label?: string;
};
export const terminalLesson = "Open Python on your device";
const custom: Record<string, Partial<Playground>> = {};
function demo(
  title: string,
  engine: Playground["engine"],
  fields: Partial<Playground>,
) {
  custom[title] = { engine, ...fields };
}
function py(title: string, code: string, note: string) {
  demo(title, "Python", { code, note });
}
function model(title: string, note: string, code?: string, label?: string) {
  demo(title, "Simulator", { note, ...(code ? { code } : {}), label });
}
demo(terminalLesson, "Python", {
  label: "PowerShell",
  code: "py -V\npy\n6 * 7\nquit()\npy --version",
  note: "Try both version flags. Start Python with py, evaluate an expression, then leave Python before your next shell command. This model uses the browser’s real Python version.",
});
demo("Save and run a Python file", "Python", {
  label: "PowerShell",
  code: "py labels.py",
  setup: 'print("Packing labels")\nprint(4 * 6)',
  note: "This folder contains labels.py. Inspect the file below, then try the launcher with .\\labels.py or change the filename to see what happens when the file is missing.",
});
demo("Technical writing", "Python", {
  label: "PowerShell",
  note: "Edit the text inside the command. Run it to check the output you would include in a README.",
});
py(
  "Read the first error",
  'print("Opening stock")\nprint(30 / 5)\nprint("Done")',
  "Replace 5 with 0. See which messages appear before the traceback, then fix the divisor.",
);
py(
  "Use the interactive prompt",
  "8 * 2\nprint(9 - 1)",
  "A saved script only displays what you ask it to print. Wrap the first expression in print() and compare the two runs.",
);
py(
  "Reading files",
  'with open("stops.txt") as f:\n    print(f.readline().strip())\n    print(len(f.readlines()))',
  "The practice file has 18 lines. Remove the first print and watch how the number of unread lines changes.",
);
custom["Reading files"].setup =
  'with open("stops.txt","w") as f:\n    for i in range(1,19): print("Stop",i,file=f)';
py(
  "Save a running log",
  'with open("trips.log", "a") as log:\n    log.write("ok\\n")\n\nwith open("trips.log") as log:\n    print(log.read())',
  'Change the file mode from "a" to "w". Compare the contents with the starting line.',
);
custom["Save a running log"].setup =
  'with open("trips.log","w") as f: print("started",file=f)';
model(
  "Open a terminal and run a command",
  "Create another directory inside reports and enter it. Run pwd to check the full path.",
);
model(
  "Terminal navigation",
  "Start in daily. Try cd .. before pwd, then navigate to its sibling archive.",
);
model(
  "Pipes & redirection",
  "The file notes.txt has two lines of three words each. Compare wc -w with wc -l. Read the redirected result using cat size.txt.",
  "cat notes.txt\ncat notes.txt | wc -w > size.txt\ncat size.txt",
);
model(
  "Linux permissions",
  "Both files start at mode 600. Try g+r or u+x on launch.sh and inspect the changed permission bits.",
);
model(
  "VS Code workspace",
  "Compare code . from the current directory and from my_app. Check the selected workspace path.",
);
model(
  "Git staging",
  "This working tree has changes to stops.csv, report.py and README.md. Stage a second file before committing. Run git status to see what stayed behind.",
  'git status\ngit add stops.csv\ngit commit -m "Refresh stops"\ngit status',
);
model(
  "Open-source contribution",
  "Stage README.md and compare the working-tree summary with the staged changes.",
  "git diff --stat\ngit add README.md\ngit diff --cached --stat",
);
model(
  "Git branches",
  "Choose a new branch name. Append git status to inspect which branch is active.",
);
model(
  "GitHub pull requests",
  "Swap the target branch for main and add --draft. Check the direction of the proposed merge. No request is sent.",
);
py(
  "Breakpoints",
  'waiting = 19\nwaiting -= 2\nprint("Before", waiting)\nwaiting += 7\nprint("After", waiting)',
  "Use print to inspect the value on either side of an update. Move the first observation above the subtraction.",
);
model(
  "Virtual environments",
  "Replace .sandbox in both commands. Check which interpreter becomes active, then change just one path.",
  "python -m venv .sandbox\nsource .sandbox/bin/activate",
);
model(
  "Package managers",
  "Compare the preview for tools.txt with requirements.txt. No packages are downloaded.",
);
model(
  "Compile and run your first C file",
  "Change the initial job count and trace the value passed to printf. The integer model supports simple arithmetic and one operation per line.",
  '#include <stdio.h>\nint main(void) {\n    int jobs = 24;\n    printf("%d", jobs - 4);\n    return 0;\n}',
  "C integer model",
);
model(
  "CPU instructions",
  "Change the shift count to 2. Compare the register value and its binary representation after each operation.",
  undefined,
  "C integer model",
);
model(
  "C expressions",
  "Change the divisor to 5, then compare integer division with the remainder operator %. Use small positive integers.",
  undefined,
  "C integer model",
);
model(
  "Memory & pointers",
  "Change the subtraction through *p. Follow the arrow to the variable and compare its initial and final values.",
  undefined,
  "C integer model",
);
model(
  "Watch a request travel to a server",
  "The example host offers /guide.txt and /status.txt. Try /missing.txt and compare the status line.",
);
model(
  "HTTP requests",
  "Look up /stops/12 and compare with an unknown stop. Replace GET with HEAD to request headers alone.",
);
model(
  "REST semantics",
  "The local sample supports GET and PUT for /lines/19. Try both, then compare with POST.",
);
py(
  "TLS identity",
  'certificate_names = {"docs.example", "help.example"}\nhost = "help.example"\nprint("Name matches" if host in certificate_names else "Name mismatch")',
  "Compare an exact hostname with a different subdomain. This simplified model illustrates a name check only. Actual TLS clients also validate the certificate chain and other constraints.",
);
demo("Open a database and make a query", "SQL", {
  note: "Change the subtraction to an addition, then rename the result column with AS.",
});
function sql(title: string, setup: string, note: string, code?: string) {
  demo(title, "SQL", { setup, note, ...(code ? { code } : {}) });
}
sql(
  "Selecting rows with SQL",
  "CREATE TABLE routes(stop_id INTEGER, code TEXT);\nINSERT INTO routes VALUES(26,'East'), (12,'West'), (26,'Loop');",
  "Change the stop ID to 12. Select both columns and inspect how many routes serve each stop.",
);
sql(
  "Keys & data modeling",
  "PRAGMA foreign_keys = ON;\nCREATE TABLE stops(id INTEGER PRIMARY KEY);\nINSERT INTO stops VALUES(8),(9);",
  "The parent table contains stops 8 and 9. Try assigning the trip to a stop that does not exist.",
  "CREATE TABLE trips (stop_id INT REFERENCES stops(id));\nINSERT INTO trips VALUES(8);\nSELECT * FROM trips;",
);
sql(
  "Joining tables",
  "CREATE TABLE buses(id INTEGER);\nINSERT INTO buses VALUES(7),(8),(9);\nCREATE TABLE runs(id INTEGER, bus_id INTEGER);\nINSERT INTO runs VALUES(1,7),(2,7),(3,9);",
  "Compare JOIN with LEFT JOIN. Which bus has no runs, and which appears twice?",
  "SELECT b.id AS bus, r.id AS run FROM buses b JOIN runs r ON b.id = r.bus_id;",
);
sql(
  "Aggregating data",
  "CREATE TABLE buses(depot TEXT);\nINSERT INTO buses VALUES('Bay'),('Bay'),('Bay'),('Hill'),('Hill'),('Lake');",
  "Lower the group threshold to 1, then raise it to 3. See which depots qualify.",
  "SELECT depot, COUNT(*) AS total FROM buses\nGROUP BY depot HAVING COUNT(*) >= 2;",
);
sql(
  "Postgres constraints",
  "",
  "SQLite supports these same constraints. Try a negative fare, zero and NULL. Which constraint rejects each invalid entry?",
  "CREATE TABLE trips (fare INT NOT NULL CHECK (fare >= 0));\nINSERT INTO trips VALUES(12);\nSELECT * FROM trips;",
);
sql(
  "Indexes",
  "CREATE TABLE trips(line TEXT,end_at INT);\nINSERT INTO trips VALUES ('Red', 14), ('Blue', 18);",
  "Remove the index creation and rerun the plan. Compare the access paths.",
  "CREATE INDEX ix_trips ON trips(line, end_at);\nEXPLAIN QUERY PLAN SELECT * FROM trips WHERE line = 'Red';",
);
sql(
  "Transactions",
  "CREATE TABLE runs(id INT,seats INT);\nINSERT INTO runs VALUES(17, 9);",
  "Compare the seats inside and after the transaction. Replace ROLLBACK with COMMIT.",
  "BEGIN;\nUPDATE runs SET seats = 0 WHERE id = 17;\nSELECT seats AS during FROM runs;\nROLLBACK;\nSELECT seats AS after FROM runs;",
);
sql(
  "Query tuning",
  "CREATE TABLE buses(id INTEGER PRIMARY KEY,seats INT);\nINSERT INTO buses VALUES(1,14),(2,24);",
  "Compare the plan for seats > 18 with id = 2. SQLite uses EXPLAIN QUERY PLAN for this inspection.",
  "EXPLAIN QUERY PLAN SELECT * FROM buses WHERE seats > 18;",
);
model(
  "MongoDB documents",
  "The fleet has vehicles with 12, 18 and 26 seats. Compare $gte with $gt on the nested field.",
);
model(
  "Redis expiration",
  "Compare a 120-second lifetime with 60 or 180. Inspect the value at each sample time.",
);
model(
  "Neo4j relationships",
  "Bus Raven is on Red and Wren is on Blue. Return b.name instead, then change ON to an unrecorded relationship.",
);
sql(
  "pgvector distance",
  "CREATE TABLE depots(id TEXT,x INT,y INT);\nINSERT INTO depots VALUES('River',5,4),('Park',17,3),('Gate',12,2);",
  "Use squared Euclidean distance in SQLite to reproduce the ordering of pgvector’s <-> operator. Move the target from (16, 2) and compare the closest depots.",
  "SELECT id, (x-16)*(x-16) + (y-2)*(y-2) AS d2\nFROM depots ORDER BY d2 LIMIT 2;",
);
model(
  "Tested backups",
  "Change the archive name consistently. Try a mismatched name to see why a restore check matters.",
  "pg_dump -Fc routes > routes.dump\npg_restore -d scratch routes.dump",
);
sql(
  "Migrations",
  "CREATE TABLE trips(id INTEGER);\nINSERT INTO trips VALUES(7);",
  "Try a DEFAULT of 4 for the new column. Compare the existing row before and after the change.",
  "ALTER TABLE trips ADD COLUMN seats INT;\nSELECT * FROM trips;",
);
sql(
  "Warehouse grain",
  "CREATE TABLE stops(trip_id INT);\nINSERT INTO stops VALUES(1),(1),(2),(2),(3);",
  "Remove DISTINCT. Compare the number of stops with the number of trips.",
);
sql(
  "Data quality",
  "CREATE TABLE boxes(tag TEXT);\nINSERT INTO boxes VALUES('A'),('A'),('B'),('C'),('C'),('C');",
  "Change the minimum duplicate count. Add COUNT(*) to the selected columns to see why each tag appears.",
);
function web(title: string, note: string, code?: string) {
  demo(title, "Preview", { note, ...(code ? { code } : {}) });
}
web(
  "Open a page you made",
  "Change the heading and status. Preview the document to see both elements.",
);
web(
  "Semantic HTML",
  "Add a paragraph under the heading. Move it outside main and inspect which content is inside the main landmark.",
  "<style>main {border:2px solid teal; padding:12px}</style>\n<main><h1>Route map</h1></main>",
);
web(
  "CSS cascade",
  "Both rules target the notice. Remove the ID selector’s rule and compare the displayed color.",
);
web(
  "Flexible layouts",
  "Replace wrap with nowrap and compare where the last badge lands in the narrow container.",
  '<style>\n.badges {display:flex;flex-wrap:wrap;width:175px;gap:6px}\nspan {padding:10px;background:#b2ead9;white-space:nowrap}\n</style>\n<div class="badges"><span>River</span><span>Station</span><span>Harbor</span></div>',
);
web(
  "The DOM",
  "Edit the new text, then change the selector so it no longer matches the paragraph. Observe the fallback message.",
  '<p id="route">Waiting</p>\n<script>\nconst el = document.querySelector("#route");\nif (el) el.textContent = "Leaving now";\nelse document.body.append("No matching element");\n</script>',
);
web(
  "Accessible forms",
  "Click the label to focus the field. Change just the for value, preview again and compare the focus behavior.",
);
web(
  "End-to-end tests",
  "Run a browser interaction against this sample button. Change the expected label or change the button text and inspect the test result.",
  '<button>Leave</button>\n<p id="status">Waiting</p>\n<script>\nconst statusLine = document.querySelector("#status");\nconst button = document.querySelector("button");\nbutton.onclick = () => statusLine.textContent = "Departed";\nif (button.textContent === "Leave") button.click();\ndocument.body.append(statusLine.textContent === "Departed" ? "Click verified" : "Click missing");\n</script>',
);
function js(title: string, note: string, code?: string, setup?: string) {
  demo(title, "JavaScript", { note, setup, ...(code ? { code } : {}) });
}
js(
  "JavaScript transformations",
  "Log the entire array in place of ages[1]. Change the multiplier and compare both results.",
);
js(
  "Asynchronous JavaScript",
  "Await the local response for /trips, then use an unknown path. The sample fetch function keeps the request offline.",
  'async function trips() {\n  const res = await fetch("/trips");\n  return res.status;\n}\nconsole.log(await trips());',
  'const fetch = async path => ({ status: path === "/trips" ? 200 : 404 });',
);
js(
  "TypeScript narrowing",
  "This JavaScript version runs the same runtime guard as the TypeScript example. Compare a number and a numeric string.",
  'function plus(x) {\n  return typeof x === "number" ? x + 1 : 0;\n}\nconsole.log(plus(6), plus("6"));',
);
js(
  "React components",
  "Model a component as a pure JavaScript function. Change the route prop in one call and compare the returned markup.",
  'function Tag({route}) { return "<i>" + route + "</i>"; }\nconsole.log(Tag({route:"North"}));\nconsole.log(Tag({route:"East"}));',
);
js(
  "React state",
  "This small model queues updater functions like React. Change the second increment and compare the initial and committed state.",
  'let fare = 12;\nconst updates = [];\nfunction setFare(update) { updates.push(update); }\nsetFare(n => n + 2);\nsetFare(n => n + 2);\nconsole.log("Before", fare);\nfor (const update of updates) fare = update(fare);\nconsole.log("After", fare);',
);
js(
  "Next.js routes",
  "A file-path model of the App Router. Add a folder before page.tsx and inspect the public URL.",
  'const file = "app/routes/river/page.tsx";\nconst parts = file.split("/");\nconsole.log("/" + parts.slice(1, -1).join("/"));',
);
js(
  "Node event loop",
  "Insert another console.log after the timer. Compare the synchronous messages with the zero-delay callback.",
);
py(
  "Start a service and call it",
  'def line(): return {"id": 12}\nroutes = {("GET", "/line"): line}\nrequest = ("GET", "/line")\nhandler = routes.get(request)\nprint(handler() if handler else "404 Not Found")',
  "Model a route table without opening a port. Change the requested path and compare the responses.",
);
py(
  "FastAPI routes",
  'path = "/trips/16"\ntry:\n    trip = int(path.split("/")[-1])\n    print({"trip": trip})\nexcept ValueError:\n    print("422 Invalid trip identifier")',
  "Try a nonnumeric identifier. This local model demonstrates how a typed path parameter is validated.",
);
model(
  "GraphQL selection",
  "The example line has id, code and stops. Change the fields between the inner braces.",
);
py(
  "Unit tests",
  "def ready(n): return n >= 20\nprint(ready(20))\nassert ready(20)\nassert not ready(19)\nprint('Boundary verified')",
  "Try > instead of >=. Run both checks again and find the failing boundary.",
);
py(
  "Code review",
  'def admit(n): return n > 21\nfor n in [20, 21, 22]:\n    print(n, "required", n >= 21, "observed", admit(n))\n    if admit(n) != (n >= 21):\n        print("First mismatch", n)\n        break',
  "The rule accepts 21 or more. Find the disagreement, correct the condition and rerun all three examples.",
);
js(
  "Authenticated encryption",
  "Use Web Crypto with a fresh temporary key and nonce. Change the message and compare the encrypted length with the recovered text. Use synthetic data only.",
  'const key = await crypto.subtle.generateKey({name:"AES-GCM", length:256}, false, ["encrypt","decrypt"]);\nconst params = {name:"AES-GCM", iv:crypto.getRandomValues(new Uint8Array(12))};\nconst data = new TextEncoder().encode("sample");\nconst sealed = await crypto.subtle.encrypt(params, key, data);\nconsole.log("Encrypted bytes", sealed.byteLength);\nconst opened = await crypto.subtle.decrypt(params, key, sealed);\nconsole.log(new TextDecoder().decode(opened));',
);
py(
  "Secrets management",
  'import os\nzone = os.getenv("TEST_ZONE", "Missing setting")\nprint("Training zone", zone)',
  "A fictional setting is present in the isolated process. Try another setting name and observe the check. Never enter a real secret.",
);
custom["Secrets management"].setup =
  'import os\nos.environ["TEST_ZONE"]="practice"';
model(
  "Run a disposable container",
  "Change the echoed message. Remove --rm and compare the container’s modeled state after exit.",
);
model(
  "Docker images",
  "Compare the COPY destination with the path in CMD. Change just one path, then repair the mismatch.",
);
model(
  "Terraform plans",
  "Try a new filename and compare the result with terraform plan alone. Inspect what would be saved.",
);
model(
  "Continuous delivery",
  "This workflow has one existing job, unit_tests. Rename package and inspect its fate on success or failure.",
);
model(
  "Pipeline dependencies",
  "Reverse both dependency arrows. Check which of the three named tasks can start first.",
);
model(
  "Agent permissions",
  "Compare contents permissions read, write and none. Inspect the allowed actions after each change.",
);
model(
  "MCP tools",
  "The local read_stop tool knows stop 24. Try a different ID. Compare the request ID with the argument ID.",
);
py(
  "Specifications for agents",
  'def accept(n): return 0 <= n <= 30\nprint("Decisions", accept(30), accept(31))\nassert not accept(31)\nprint("Upper bound verified")',
  "The limit is 30 events. Add a positive test for exactly 30 and try a stricter rule.",
);
py(
  "Independent tests",
  'def clamp(x): return max(0, x)\nassert clamp(27) == 27\nassert clamp(-5) == 0\nprint("Checked values", clamp(27), clamp(-5))',
  "Add a check for zero, then change the minimum returned value and inspect the failing assertion.",
);

py(
  "Ontologies",
  'from rdflib import Graph\nfrom owlrl import DeductiveClosure, OWLRL_Semantics\n\ng = Graph().parse(data="""\n@prefix : <urn:boat:> .\n@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .\n:Ferry rdfs:subClassOf :Vessel .\n:ferry12 a :Ferry .\n""", format="turtle")\nDeductiveClosure(OWLRL_Semantics).expand(g)\nfor row in g.query("SELECT ?item WHERE { ?item a <urn:boat:Vessel> }"):\n    print(row.item)',
  "Run the reasoner. Change the instance from Ferry to Dock and check whether a vessel can still be inferred.",
);
py(
  "Knowledge graphs",
  'from rdflib import Graph\n\ng = Graph().parse(data="""\n@prefix : <urn:route:> .\n:trip42 :uses :bus3 .\n:bus3 :drivenBy :Ava .\n:bus4 :drivenBy :Sam .\n""", format="turtle")\nrows = g.query("""\nPREFIX : <urn:route:>\nSELECT ?driver WHERE {\n  :trip42 :uses ?bus .\n  ?bus :drivenBy ?driver .\n}\n""")\nfor row in rows: print(row.driver)',
  "Change the bus on trip42 to bus4. Follow the joined variable and compare the driver returned.",
);
py(
  "Matrix shapes",
  'x = (21, 5)\nw = (5, 3)\nif x[1] == w[0]:\n    print("Product shape", x[0], w[1])\nelse:\n    print("Inner dimensions differ", x[1], w[0])',
  "Represent each matrix by its row and column counts. Change an inner dimension, then repair the mismatch.",
);
py(
  "Fit & predict",
  'from statistics import linear_regression\nx = [1, 2, 3]\ny = [3, 6, 9]\nfit = linear_regression(x, y)\nprint(fit)\nprediction = fit.slope * 12 + fit.intercept\nprint("Nearest integer", round(prediction))',
  "Fit a real least-squares line using Python’s standard library. Raise the last observed value and inspect the slope and prediction.",
);
py(
  "Data leakage",
  'from statistics import mean, pstdev\ntrain = [2, 6]\nheld_out = 28\ncenter = mean(train)\nscale = pstdev(train)\nprint("Center", center, "scale", scale)\nprint("Transformed", (held_out - center) / scale)',
  "Change only the held-out input. Check that neither training statistic moves. This reproduces the scaling calculation directly.",
);
py(
  "Cross-validation",
  'rows = list(range(15))\nk = 3\nprint("Rows per fold, before remainder", len(rows)//k)\nfor fold in range(k):\n    test = rows[fold::k]\n    train = [i for i in rows if i not in test]\n    print("Test", test, "training rows", len(train))',
  "This round-robin splitter holds out each observation once. Try four folds and inspect their unequal sizes.",
);
py(
  "PyTorch tensors",
  'x = [[1] * 4 for _ in range(3)]\nprint("First row total", sum(x[0]))\nprint("Rows", [sum(row) for row in x])\nprint("Columns", [sum(col) for col in zip(*x)])',
  "Compare the two tensor reductions using Python lists. Change the number of columns and inspect both output lengths.",
);
py(
  "Neural layers",
  'inputs, outputs = 14, 3\nbias = False\nweights = inputs * outputs\nprint("Weights", weights)\nprint("Parameters", weights + (outputs if bias else 0))',
  "Model a dense layer’s parameter count. Turn on the bias and compare the two totals.",
);
py(
  "Automatic differentiation",
  '# Carry (value, derivative) through a product.\ndef product(a, b):\n    x, dx = a\n    y, dy = b\n    return x*y, dx*y + x*dy\n\nx = (3.0, 1.0)\nsquared = product(x, x)\nprint("Square", squared)\nprint("Slope", squared[1])\nprint("Cube", product(squared, x))',
  "Carry a derivative through multiplication. Squaring uses the same input twice, so both contributions accumulate at that input. Change the value and compare the slope with twice the input.",
);
py(
  "Training loop",
  'weight, x, target = 0.0, 2.0, 4.0\nrate = 0.1\nfor step in range(4):\n    grad = 0\n    error = weight * x - target\n    grad += 2 * error * x\n    weight -= rate * grad\n    print(step, "loss", round(error**2, 4), "weight", round(weight, 4))',
  "Follow one scalar training loop. Move the gradient reset above the loop to observe what happens when old gradients accumulate.",
);
py(
  "Attention weights",
  'from math import exp\nscores = [0, 0]\nvalues = [12, 24]\nraw = [exp(x - max(scores)) for x in scores]\nw = [x / sum(raw) for x in raw]\nprint("Weights", w)\nprint("Output", sum(a*b for a, b in zip(w, values)))',
  "Raise the second score. Watch the softmax weights shift the weighted output toward the second value.",
);
py(
  "Computer vision",
  'image = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]\nk = 2\nprint("Columns", len(image[0]) - k + 1)\nfor y in range(len(image) - k + 1):\n    row = []\n    for x in range(len(image[0]) - k + 1):\n        row.append(sum(sum(r[x:x+k]) for r in image[y:y+k]))\n    print(row)',
  "Slide a square filter of ones with stride 1 and no padding. Increase k to 3 and inspect the output dimensions.",
);
py(
  "Reproducibility",
  'from random import Random\na = Random(28)\nb = Random(28)\nleft = a.sample(range(50), 5)\nright = b.sample(range(50), 5)\nprint(left, right)\nprint("Same first draw", left[0] == right[0])',
  "Set a different seed for the second Python generator and compare the sequences.",
);
const sample =
  "# Local flower measurements and class labels\nrows = [(5.1, 3.5, 0), (4.9, 3.0, 0), (7.0, 3.2, 1), (6.4, 3.2, 1)]\n";
py(
  "Dataset identity",
  sample +
    'shape = (len(rows), len(rows[0])-1)\ntargets = [r[-1] for r in rows]\nprint("Shape", shape, "labels", targets)\nprint("Aligned", shape[0] == len(targets))',
  "This tiny sample has two measurements and one class label per row. Remove one label after extracting the targets and inspect whether they still align with the measurement rows.",
);
py(
  "Filtering the cohort",
  sample +
    'subset = [r for r in rows if r[-1] == 1]\nprint("Retained", len(subset))\nprint(subset)',
  "Change the class filter and inspect both retained rows and count. These are four sample flowers, not the full dataset.",
);
py(
  "Reconstructing the means",
  sample +
    'from statistics import mean\nsubset = [r[:2] for r in rows if r[-1] == 1]\nfor column in zip(*subset):\n    print(f"{mean(column):.3f}")',
  "Compare the column means for class 1 and class 0 in these four sample rows. Inspect how rounding changes the display.",
);

export function playground(l: Lab): Playground {
  const pair = practicePair(l);
  const drill = pair?.[1];
  const fallback =
    drill?.mode === "gap"
      ? drill.code.replace("____", drill.answer.split("¬")[0])
      : drill?.code;
  return {
    title: l.title,
    engine: "Python",
    code: programs[l.title] ?? fallback ?? l.demo,
    note:
      experiments[l.title] ??
      "Run the example, then change one input and compare the two outputs.",
    ...custom[l.title],
  };
}

// The shell is limited to a few launcher commands. Expressions run only in
// the same disposable Python worker that the ordinary code editor uses.
export function powerShellProgram(
  text: string,
  file?: string,
  filename = "labels.py",
  startInPython = false,
) {
  return (
    `import platform, re, traceback, sys
version = "Python " + platform.python_version()
session = ` +
    (startInPython ? '{"__name__":"__main__"}' : "None") +
    `
files = {` +
    JSON.stringify(filename) +
    `: ` +
    JSON.stringify(file ?? "") +
    `} if ` +
    (file ? "True" : "False") +
    ` else {}
commands = ` +
    JSON.stringify(text) +
    `
for line in commands.splitlines():
    line = line.strip()
    if not line or line.startswith("#"): continue
    prompt = ">>> " if session is not None else "PS> "
    print(prompt + line)
    try:
        if line.startswith((">>>", "PS>")):
            print("Prompt marker · enter only what comes after the prompt.")
        elif session is not None:
            if re.fullmatch(r"(quit|exit)\\s*\\(\\s*\\)",line):
                session = None
            elif line.split()[0] in ("py","python","python3"):
                print("Wrong prompt · Python is listening. Leave the session before using a shell command.")
            else:
                exec(compile(line, "<prompt>", "single"),session)
        else:
            cmd, *args = line.split(maxsplit=1)
            if cmd.lower() not in ("py","python","python3"):
                print("Wrong prompt · PowerShell is listening. Start a Python interpreter to evaluate expressions.")
            elif not args:
                session = {"__name__":"__main__"}
                print(version+" · interactive session")
            elif args[0] in ("-V","--version"):
                print(version)
            elif args[0].startswith("-c "):
                raw = args[0][3:].strip()
                if len(raw) >= 2 and raw[0] == raw[-1] and raw[0] in (chr(34),chr(39)):
                    raw=raw[1:-1]
                exec(compile(raw,"<command>","exec"),{"__name__":"__main__"})
            elif args[0].startswith("-"):
                print("Unknown option · check capitalization and the number of dashes.")
            else:
                name = args[0].removeprefix(".\\\\").removeprefix("./")
                if name not in files:
                    print("File not found · available files: " + (", ".join(files) or "none"))
                else: exec(compile(files[name],name,"exec"),{"__name__":"__main__"})
    except SystemExit:
        session = None
    except Exception as err:
        print(type(err).__name__ + ": " + str(err))
print(">>>" if session is not None else "PS>")`
  );
}

export function practiceProgram(p: Playground, code: string) {
  if (p.label === "PowerShell") return powerShellProgram(code, p.setup);
  if (p.engine === "Simulator") return illustrate(p.title, code);
  if (p.engine === "Preview") return siteDocument({ "index.html": code });
  if (p.engine === "Python")
    return [p.setup, code, p.after].filter(Boolean).join("\n");
  if (p.engine === "SQL")
    return (
      `self.onmessage = async ({data}) => {
 try {
   const SQL=await initSqlJs({wasmBinary:new Uint8Array(data.bytes[0])})
   const db=new SQL.Database()
   try {
     db.run(` +
      JSON.stringify(p.setup || "") +
      `)
     const tables=db.exec(` +
      JSON.stringify(code) +
      `)
     const result=tables.map(({columns,values}) => [columns,...values.slice(0,50)].map(row => row.map(v => v===null?"NULL":v).join("  |  ")).join("\\n")).join("\\n\\n")
     self.postMessage(result||"Statement completed · no rows returned.")
   }finally{db.close()}
 }catch(e){self.postMessage("SQLite error · "+e.message)}
}`
    );
  return (
    `self.onmessage = async () => {
 const out = [];
 const console = { log: (...args) => {
   if(out.length < 120) out.push(args.map(x=>typeof x==="object"?JSON.stringify(x):String(x)).join(" "))
 }};
 try{
   ` +
    (p.setup || "") +
    "\n" +
    code +
    "\n" +
    (p.after || "") +
    `
   await new Promise(resolve=>setTimeout(resolve,20));
   self.postMessage(out.join("\\n")||"Finished. Use console.log() to display a value.")
 }catch(e){self.postMessage(e.name+": "+e.message)}
}`
  );
}
