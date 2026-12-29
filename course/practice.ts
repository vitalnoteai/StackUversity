import type { Lab } from "./engine.ts";

// These examples are deliberately separate from the numbered challenge,
// exam and recall variants. Only the selected prompt reaches the editor.
export type Drill = {
  task: string;
  code: string;
  answer: string;
  mode: "gap" | "prediction" | "review";
  hint?: string;
};
const output = "What does this code display?";
export function predict(source: string, task = output): Drill {
  const [code, answer] = source.split("⇒");
  return { task, code, answer, mode: "prediction" };
}
export function gap(task: string, source: string, hint?: string): Drill {
  const [, answer] = source.match(/«([^»]+)»/)!;
  return {
    task,
    code: source.replace("«" + answer + "»", "____"),
    answer,
    mode: "gap",
    hint,
  };
}
type Pair = [Drill, Drill];
function fill(task: string, first: string, second: string, next = task): Pair {
  return [gap(task, first), gap(next, second)];
}
function mix(task: string, first: string, second: string, next = output): Pair {
  return [gap(task, first), predict(second, next)];
}
function trace(source: string, task = output): Pair {
  const at = (i: number) =>
    predict(
      source.replace(/~([^~]+)~/g, (_, options) => options.split(";")[i]),
      task,
    );
  return [at(0), at(1)];
}

export function practicePair(l: Lab): Pair {
  return pairs[l.title];
}

const pairs: Record<string, Pair> = {
  // Python
  "Your first Python program": mix(
    "Call the built-in function that displays the sign.",
    '«print»("Gate clear")',
    'print("Route 12")⇒Route 12',
  ),
  "Open Python on your device": [
    gap(
      "Fill in the function name to end this Python session and return to PowerShell.",
      "# PowerShell\nPS> py\n>>> 6 * 7\n42\n>>> «quit¬exit»()\nPS>",
      "The parentheses are already there. Enter the name of a Python function that closes the interactive session.",
    ),
    gap(
      "You are back in PowerShell. Use the Windows launcher’s short, single-letter flag to display the Python version.",
      "# Python session closed, back in PowerShell\nPS> py «-V»",
      "The launcher takes a short option. Use a single dash and one capital letter.",
    ),
  ],
  "Use the interactive prompt": trace(
    "~6;8~ * 2\nprint(~4;9~ - 1)⇒~3;8~",
    "What is the only number displayed when you run these two lines as a script?",
  ),
  "Read Python’s basic rules": trace(
    'print("~Stop;Gate~ #12")  # sign⇒~Stop;Gate~ #12',
  ),
  "Calculate with expressions": trace("print(~12;18~ - 3 * 2)⇒~6;12~"),
  "Save and run a Python file": fill(
    "Launch the saved report with the two-letter Windows launcher.",
    "# PowerShell\n«py» report.py",
    "# Saved in this folder as labels.py\npy «labels.py¬.\\labels.py»",
    "Run the saved script from its folder. Supply its filename with the extension.",
  ),
  "Read the first error": mix(
    "A zero divisor caused the error. Divide the stock equally among four vans.",
    "print(32 / «4¬4.0»)",
    "print(30 / 5)⇒6.0",
  ),
  "Build a handoff display": mix(
    "Print the number of badges left after handing out five.",
    'print("Badges", 19 «-» 5)',
    'print("Badges", 24 - (6 + 3))⇒Badges 15',
  ),
  "Values & variables": mix(
    "Decrease the count by two.",
    "labels = 20\nlabels = labels «-» 2\nprint(labels)",
    "tickets = 15\ntickets = tickets + 2\nprint(tickets)⇒17",
  ),
  "Numbers & text": mix(
    "Convert the string to a whole number before subtracting.",
    'print(«int»("15") - 1)',
    'n = "20"\nprint(int(n) - 3)⇒17',
  ),
  "Format a useful report": mix(
    "Supply the string prefix for an interpolated label.",
    'gate = 12\nprint(«f¬F»"Gate {gate}")',
    'total = 16\nprint(f"{total} packed")⇒16 packed',
  ),
  Booleans: trace("in_use = ~11;12~\nprint(in_use >= 12)⇒~False;True~"),
  Branching: trace(
    'seats = 15 - ~14;15~\nif seats > 0:\n    print("board")\nelse:\n    print("full")⇒~board;full~',
  ),
  "Lists & positions": trace(
    'stops = ["Elm", "Oak", "Pine"]\nprint(stops[~1;-1~])⇒~Oak;Pine~',
  ),
  "Read and split an input line": mix(
    "Separate each station at the slash.",
    'parts = "N/S/E".«split»("/")',
    'line = "A//B/C"\nprint(len(line.split("/")))⇒4',
  ),
  Dictionaries: mix(
    "Read the count with a fallback of 1 without modifying the dictionary.",
    'bins = {"red": 9}\nprint(bins.«get»("blue", 1))',
    'bins = {"red": 11}\nprint(bins.get("red", 1))⇒11',
  ),
  "Reusable functions": mix(
    "Send the combined count back to the caller.",
    "def combine(a, b):\n    «return» a + b",
    "def combine(x, y):\n    return x + y\nprint(combine(8, 9))⇒17",
  ),
  "For loops": trace(
    "total = 2\nfor box in [4, ~6;9~, 3]:\n    total += box\nprint(total)⇒~15;18~",
  ),
  "Repeat a known number of times": mix(
    "Use the built-in integer sequence for six passes.",
    "for i in «range»(6):\n    print(i)",
    "print(len(range(3, 15)))⇒12",
  ),
  "While loops": trace(
    "stock = ~10;13~\ntrips = 0\nwhile stock > 0:\n    stock -= 3\n    trips += 1\nprint(trips)⇒~4;5~",
  ),
  "Tuples & sets": mix(
    "Convert these tags to a collection of unique elements.",
    'tags = ("a", "a", "b")\nprint(len(«set»(tags)))',
    "labels = (11, 12, 13, 11, 14)\nprint(len(set(labels)))⇒4",
  ),
  "Reading files": mix(
    "Select read-only text mode.",
    'with open("index.csv", "«r¬rt»") as rows:\n    print(rows.readline())',
    '# stops.txt contains 18 lines\nwith open("stops.txt", "r") as f:\n    print(sum(1 for row in f))⇒18',
  ),
  "Save a running log": fill(
    "Choose the single-letter mode that appends a new entry.",
    'with open("rides.log", "«a»") as log:\n    log.write("done\\n")',
    'with open("trips.log", "at") as log:\n    log.«write»("ok\\n")',
    "Call the file method that writes one string to the open log.",
  ),
  "Handling errors": mix(
    "Catch the specific error from converting this text to an integer.",
    'try:\n    int("north")\nexcept «ValueError»:\n    print("skip")',
    'try:\n    print(int("A3"))\nexcept ValueError:\n    print("unknown")⇒unknown',
  ),
  "Classes & instances": mix(
    "Store the supplied name on this instance.",
    "class Stop:\n    def __init__(self, name):\n        «self».label = name",
    'class Stop:\n    def __init__(self, name):\n        self.label = name\nx = Stop("Ash")\ny = Stop("Elm")\nprint(y.label)⇒Elm',
  ),
  Modules: mix(
    "Call ceil using the import alias.",
    "import math as calc\nprint(«calc».ceil(8.2))",
    "import math as ops\nprint(ops.floor(12.9))⇒12",
  ),
  "Type hints": mix(
    "Annotate the whole-number return type.",
    "def size(s: str) -> «int»:\n    return len(s)",
    'def size(s: str) -> int:\n    return len(s)\nprint(size("North station"))⇒13',
  ),

  // Developer tools
  "Open a terminal and run a command": fill(
    "Create the alerts directory in a POSIX shell.",
    "«mkdir» alerts",
    "mkdir reports\n«cd» reports\npwd",
    "Move into the new directory before printing your location.",
  ),
  "Terminal navigation": trace(
    "cd /opt/~alerts;exports~/daily\ncd ../archive\npwd⇒/opt/~alerts;exports~/archive",
  ),
  "Pipes & redirection": fill(
    "Send the matching lines into the counter.",
    "grep ok events.log «|» wc -l",
    "cat notes.txt | wc -w «>» size.txt",
    "Overwrite size.txt with the word count.",
  ),
  "Linux permissions": fill(
    "Supply the command that edits file modes.",
    "«chmod» u+r report.txt",
    "chmod «g+x» launch.sh",
    "Use symbolic mode to add execute permission for the group only.",
  ),
  "VS Code workspace": fill(
    "Open the current project in VS Code using its CLI.",
    "cd transit\n«code» .",
    "cd schedules\ncode «.»",
    "Use the one-character path for the current directory.",
  ),
  "Git staging": fill(
    "Stage just the changed file.",
    "git «add» labels.ts",
    'git add stops.csv\ngit «commit» -m "Refresh stops"',
    "Record the staged changes with the supplied message.",
  ),
  "Git branches": fill(
    "Use Git’s branch switching command to visit an existing branch.",
    "git «switch¬checkout» release",
    "git switch «-c¬--create» fix/labels",
    "Create and switch to the new branch in one command.",
  ),
  "GitHub pull requests": fill(
    "Use the long flag for the source branch.",
    "gh pr create «--head» fix/schedule --base stable",
    "gh pr create --head fix/time «--base» release",
    "Use the long flag for the branch receiving the change.",
  ),
  Breakpoints: trace(
    "waiting = ~11;19~\nwaiting -= 2\nwaiting += 7  # breakpoint\nprint(waiting)⇒~9;17~",
    "What is waiting just before the marked line executes?",
  ),
  "Virtual environments": fill(
    "Create an isolated environment using the standard Python module.",
    "python3 -m «venv» .sandbox",
    "«source¬.» .sandbox/bin/activate",
    "Activate the existing environment in the current Bash shell.",
  ),
  "Package managers": fill(
    "Use Python’s package installer module.",
    "python3 -m «pip» install rich",
    "python3 -m pip install «-r¬--requirement» tools.txt",
    "Tell pip that tools.txt lists the requirements.",
  ),

  // Discrete math
  "Turn a statement into a test": mix(
    "There must be strictly more seats than riders.",
    "seats, riders = 12, 8\nprint(seats «>» riders)",
    "seats, riders = 14, 14\nprint(seats - riders > 0)⇒False",
  ),
  "Logic gates": trace("n = ~15;20~\nprint(n >= 12 and n < 20)⇒~True;False~"),
  "Logical implication": trace(
    "late = True\ncalled = ~False;True~\nprint(not late or called)⇒~False;True~",
  ),
  "Set operations": mix(
    "Keep only stops on both routes. Supply the operator.",
    "print({1, 6} «&» {6, 9})",
    "print(len({11, 14, 15} & {10, 14, 15}))⇒2",
  ),
  Counterexamples: trace(
    "loads = [12, ~0;5~, 14]\nprint(all(n > 0 for n in loads))⇒~False;True~",
  ),
  "Inductive proof": mix(
    "Extend the sum through n to the next integer.",
    "n = 11\ns = n*(n+1)//2\nprint(s + n + «1»)",
    "n = 12\ns = n*(n+1)//2\nprint(s + n + 1)⇒91",
  ),
  "Counting choices": mix(
    "Select unordered pairs without replacement.",
    "from itertools import «combinations»\npairs = combinations('ABCD', 2)",
    "from itertools import combinations\nprint(len(list(combinations(range(11), 2))))⇒55",
  ),
  "Graph degree": trace(
    'edges = [("start", j) for j in range(~11;14~)]\nprint(2 * len(edges))⇒~22;28~',
  ),

  // Algorithms
  "Trace a search by hand": mix(
    "Stop the loop at the first match.",
    "for tag in [12, 14, 19]:\n    if tag == 14:\n        «break»",
    "checks = 0\nfor tag in [16, 28, 31, 33]:\n    checks += 1\n    if tag == 33: break\nprint(checks)⇒4",
  ),
  "Big O": trace(
    "count = 0\nfor i in range(~11;12~):\n    for j in range(~11;12~):\n        count += 1\nprint(count)⇒~121;144~",
  ),
  Arrays: trace(
    'from array import array\na = array("i", [17, 22])\na.insert(0, 30)\nprint(a[~0;2~])⇒~30;22~',
  ),
  "Hash tables": trace(
    'counts = {"van": 11, "bus": 14}\ncounts["~van;rail~"] = 21\nprint(len(counts))⇒~2;3~',
  ),
  "Stacks & queues": mix(
    "Remove and return the first arrival.",
    "from collections import deque\nq = deque([18, 19])\nprint(q.«popleft»())",
    "from collections import deque\nq = deque([15, 19, 21])\nq.popleft()\nprint(q.popleft())⇒19",
  ),
  "Binary search": mix(
    "The midpoint failed and is too small. Exclude it with the smallest step.",
    "mid = 9\nlo = mid + «1»",
    "mid = 16\nlo = mid + 1\nprint(lo)⇒17",
  ),
  "Tree lookup": trace(
    'key = ~22;11~\nprint("left" if key < 18 else "right")⇒~right;left~',
  ),
  "Graph traversal": mix(
    "Take the next node in breadth-first order.",
    'from collections import deque\nq = deque(["A", "B"])\nprint(q.«popleft»())',
    'from collections import deque\nq = deque(["A", "B"])\nq.popleft()\nq.extend(["C", "D"])\nprint(q.popleft())⇒B',
  ),
  "Stable sorting": trace(
    'rows = [(~8;9~, "X"), (8, "Y")]\nprint(sorted(rows, key=lambda x:x[0])[0][1])⇒~X;Y~',
  ),
  Recursion: trace(
    "def depth(n):\n    if n == 0: return 1\n    return 1 + depth(n-1)\nprint(depth(~12;15~))⇒~13;16~",
  ),
  "Dynamic programming": trace(
    "ways = [1, 1]\nfor i in range(2, ~11;12~):\n    ways.append(ways[-1] + ways[-2])\nprint(ways[-1])⇒~89;144~",
  ),

  // Systems and networking
  "Compile and run your first C file": mix(
    "Print the signed count inside main using formatted output.",
    'int jobs = 18;\n«printf»("%d", jobs - 1);',
    'int jobs = 24;\nprintf("%d", jobs - 4);⇒20',
  ),
  "Binary representation": trace('print(int("~1101;10110~", 2))⇒~13;22~'),
  "CPU instructions": trace(
    'unsigned flags = ~13;19~;\nflags <<= 1;\nprintf("%u", flags);⇒~26;38~',
  ),
  "C expressions": trace(
    'int seats = ~15;24~;\nprintf("%d", seats / 2);⇒~7;12~',
  ),
  "Memory & pointers": mix(
    "Take the address of the stock variable.",
    "int stock = 18;\nint *p = «&»stock;",
    'int stock = 18;\nint *p = &stock;\n*p -= 3;\nprintf("%d", stock);⇒15',
  ),
  "Processes & isolation": trace(
    'source = {"n": ~14;22~}\ncopy = source.copy()\ncopy["n"] = 8\nprint(source["n"])⇒~14;22~',
  ),
  "Race conditions": trace(
    "balance = ~10;14~\nfirst = balance\nsecond = balance\nbalance = first + 2\nbalance = second + 3\nprint(balance)⇒~13;17~",
  ),
  "Watch a request travel to a server": fill(
    "Supply the method to read this file.",
    "«GET» /manual.pdf HTTP/1.1\nHost: docs.example",
    "GET /guide.txt HTTP/1.1\n«Host¬host»: help.example",
    "Supply the HTTP/1.1 destination header.",
  ),
  "IP addresses": trace(
    'from ipaddress import ip_address, ip_network\nlan = ip_network("192.0.2.32/28")\nprint(ip_address("192.0.2.~43;48~") in lan)⇒~True;False~',
  ),
  "TCP streams": trace(
    'parts = [b"A|B", b"~|C|;C~"]\nprint(b"".join(parts).count(b"|"))⇒~3;1~',
  ),
  "DNS resolution": trace(
    "ttl = 60\nage = ~59;60~\nprint(age < ttl)⇒~True;False~",
  ),
  "HTTP requests": fill(
    "Request the contents of this read-only resource.",
    "«GET» /routes/17 HTTP/1.1\nHost: routes.example",
    "GET /stops/29 HTTP/1.1\n«Host¬host»: transit.example",
    "Name the required host header.",
  ),
  "TLS identity": mix(
    "Construct the standard secure Python client context.",
    "import ssl\nclient = ssl.«create_default_context»()",
    "import ssl\nclient = ssl.create_default_context()\nprint(client.check_hostname is True)⇒True",
  ),
  Timeouts: trace("elapsed = ~13;21~\nprint(max(0, 20 - elapsed))⇒~7;0~"),

  // Databases
  "Open a database and make a query": mix(
    "Return the expression as a single column.",
    "«SELECT» 21 - 6 AS free_seats;",
    "SELECT 31 - 7 AS remaining;⇒24",
    "What single value does this query return?",
  ),
  "Selecting rows with SQL": fill(
    "Return the route code for stop 16.",
    "«SELECT» code FROM routes WHERE stop_id = 16;",
    "SELECT code «FROM» routes WHERE stop_id = 26;",
    "Introduce the source table.",
  ),
  "Keys & data modeling": fill(
    "Declare the unique, non-null primary identifier.",
    "CREATE TABLE stops (id int «PRIMARY KEY»);",
    "CREATE TABLE trips (stop_id int «REFERENCES» stops(id));",
    "Link stop_id to the existing stop identifier.",
  ),
  "Joining tables": fill(
    "Match rows using an inner join.",
    "SELECT s.id FROM stops s «JOIN¬INNER JOIN» trips t ON s.id = t.stop_id;",
    "SELECT b.id FROM buses b JOIN runs r ON b.«id» = r.bus_id;",
    "Match the buses primary key named id to the run’s reference.",
  ),
  "Aggregating data": fill(
    "Count records for each line.",
    "SELECT line, «COUNT»(*) FROM stops GROUP BY line;",
    "SELECT depot, COUNT(*) FROM buses «GROUP BY» depot HAVING COUNT(*) >= 12;",
    "Group the records by depot before filtering the counts.",
  ),
  "Postgres constraints": fill(
    "Require a value for seats.",
    "CREATE TABLE buses (seats int «NOT NULL»);",
    "CREATE TABLE trips (fare int NOT NULL «CHECK» (fare >= 0));",
    "Use a constraint to reject a negative fare.",
  ),
  Indexes: fill(
    "Introduce an ordinary PostgreSQL index.",
    "«CREATE INDEX» ix_start ON rides(route, start_at);",
    "CREATE INDEX ix_trips ON trips(«line», end_at);",
    "Index trips for equality on line and a range on end_at.",
  ),
  Transactions: fill(
    "Start a transaction using a single keyword.",
    "«BEGIN»;\nUPDATE runs SET seats = 4 WHERE id = 11;\nROLLBACK;",
    "BEGIN;\nUPDATE runs SET seats = 0 WHERE id = 17;\n«ROLLBACK»;",
    "Discard the changes from this rehearsal.",
  ),
  "Query tuning": fill(
    "Ask PostgreSQL to display the measured plan.",
    "«EXPLAIN» ANALYZE SELECT id FROM trips WHERE line = 11;",
    "EXPLAIN «ANALYZE» SELECT * FROM buses WHERE seats > 18;",
    "Use the option that runs the read-only query and reports actual measurements.",
  ),
  "MongoDB documents": fill(
    "Find all matching vehicles.",
    'db.fleet.«find»({"info.seats": {$gte: 24}})',
    'db.fleet.find({"info.seats": {«$gte»: 18}})',
    "Use one operator for at least 18 seats.",
  ),
  "Redis expiration": fill(
    "Store the supplied status and expire it in 60 seconds.",
    "«SET» fleet:12 idle EX 60",
    "SET route:17 active «EX» 120",
    "Specify a lifetime of 120 seconds.",
  ),
  "Neo4j relationships": fill(
    "Match the line that serves this stop.",
    "«MATCH» (l:Line)-[:SERVES]->(:Stop {id:12}) RETURN l.name",
    "MATCH (b:Bus)-[:ON]->(l:Line) «RETURN» l.name",
    "Return the line name.",
  ),
  "pgvector distance": fill(
    "Sort stops by increasing distance.",
    "SELECT id FROM stops «ORDER BY» loc <-> '[12,2]' LIMIT 3;",
    "SELECT id FROM depots ORDER BY loc «<->» '[16,2]' LIMIT 4;",
    "Supply the pgvector operator for Euclidean distance.",
  ),
  "Tested backups": fill(
    "Export the trips database as a PostgreSQL custom archive.",
    "«pg_dump» -Fc trips > trips.dump",
    "pg_dump «-Fc¬-F c¬--format=custom» routes > routes.dump",
    "Choose the custom archive format.",
  ),
  Migrations: fill(
    "Modify the existing table in place.",
    "«ALTER TABLE» runs ADD COLUMN stops integer;",
    "ALTER TABLE trips «ADD COLUMN¬ADD» seats int;",
    "Add a nullable integer column.",
  ),

  // Web and services
  "Open a page you made": fill(
    "Use the highest-level heading.",
    "<main><«h1»>Line 12</h1></main>",
    "<main><h1>Fleet</h1><«p»>On time</p></main>",
    "Use a paragraph for the status.",
  ),
  "Semantic HTML": fill(
    "Use the landmark for the main content.",
    "<«main»><h1>Stop list</h1></main>",
    "<main><«h1»>Route map</h1></main>",
    "Use a level-one heading for the title.",
  ),
  "CSS cascade": trace(
    '<style>\n#notice { color: ~orange;purple~ }\n.note { color: gray }\n</style>\n<p id="notice" class="note">Delayed</p>⇒~orange;purple~',
    "What color name wins the cascade?",
  ),
  "Flexible layouts": fill(
    "Enable flex layout.",
    ".times { display: «flex»; gap: 8px; }",
    ".badges { display: flex; flex-wrap: «wrap»; }",
    "Allow extra items to wrap onto the next row.",
  ),
  "JavaScript transformations": mix(
    "Produce a new array by applying the callback to every item.",
    "const result = [6, 9].«map»(n => n + 1);",
    "const ages = [11, 15].map(x => x * 2);\nconsole.log(ages[1]);⇒30",
  ),
  "The DOM": fill(
    "Find the first element matching this selector.",
    'const stop = document.«querySelector»("#stop");',
    'const el = document.querySelector("«#»route");',
    "Supply the selector prefix for an id.",
  ),
  "Asynchronous JavaScript": fill(
    "Mark this function so it can await a fetch.",
    '«async» function stops() {\n  return await fetch("/stops");\n}',
    'async function trips() {\n  const res = «await» fetch("/trips");\n  return res.status;\n}',
    "Wait for the response before accessing its status.",
  ),
  "TypeScript narrowing": fill(
    "Narrow the value to a string using the type operator.",
    'function size(x: number | string) {\n  return «typeof» x === "string" ? x.length : 0;\n}',
    'function plus(x: number | string) {\n  return typeof x === "«number»" ? x + 1 : 0;\n}',
    "Check for a numeric argument before adding one.",
  ),
  "React components": fill(
    "Destructure the prop supplied by the caller.",
    'function Sign({«stop»}) { return <b>{stop}</b> }\n<Sign stop="Oak" />',
    'function Tag({route}) { return <i>{«route»}</i> }\n<Tag route="A" />',
    "Render the route prop.",
  ),
  "React state": fill(
    "Initialize component state with the React hook.",
    "const [seats, setSeats] = «useState»(18);",
    "const [fare, setFare] = useState(12);\nfunction raise() { «setFare»(n => n + 2); }",
    "Call the setter with a queued update.",
  ),
  "Next.js routes": trace(
    "// app/routes/~oak;river~/page.tsx\nexport default function Sign(){return <p>Stop</p>}⇒/routes/~oak;river~",
    "What URL path displays this page? Include the leading slash.",
  ),
  "Accessible forms": fill(
    "Associate the label with the matching input in HTML.",
    '<label «for»="station">Station</label>\n<input id="station">',
    '<label for="«fare»">Fare</label>\n<input id="fare">',
    "Supply the input identifier in the label.",
  ),
  "Start a service and call it": fill(
    "Register a read-only endpoint using the FastAPI method.",
    '@app.«get»("/bus")\ndef bus():\n    return {"id": 19}',
    '@app.get("/line")\ndef line():\n    «return» {"id": 12}',
    "Send the value back to the framework.",
  ),
  "Node event loop": trace(
    'setTimeout(() => console.log("end"), 0);\nconsole.log("~boarding;arrived~");⇒~boarding;arrived~',
    "What is the first word printed by Node?",
  ),
  "FastAPI routes": fill(
    "Register a read-only route.",
    '@app.«get»("/seats/{bus}")\ndef seats(bus: int):\n    return bus',
    '@app.get("/trips/{trip}")\ndef trip_info(«trip»: int):\n    return trip',
    "Match the route placeholder with a typed parameter.",
  ),
  "REST semantics": fill(
    "Replace this resource at its known URL with the idempotent replacement method.",
    "«PUT» /buses/28 HTTP/1.1\nHost: fleet.example",
    "PUT /lines/19 «HTTP/1.1»\nHost: lines.example",
    "Supply the protocol and version for HTTP 1.1.",
  ),
  "GraphQL selection": fill(
    "Request name followed by seats.",
    "query { bus(id: 42) { «name» seats } }",
    "query { line(id: 27) { code «stops» } }",
    "Request code followed by stops.",
  ),
  Authentication: trace(
    "signed_in = ~True;False~\nprint(200 if signed_in else 401)⇒~200;401~",
  ),
  "Reliable queues": mix(
    "Record a completed id in a set.",
    'seen = set()\nseen.«add»("trip-20")',
    "seen = set()\nfor job in [12, 14, 12, 15]:\n    seen.add(job)\nprint(len(seen))⇒3",
  ),
  "Cache freshness": trace("age = ~15;14~\nprint(age < 15)⇒~False;True~"),

  // Software engineering and theory
  "Make a requirement executable": mix(
    "Use a strict comparison so a full bus rejects a rider.",
    "def board(riders, seats):\n    return riders «<» seats",
    "def board(n, limit):\n    return n < limit\nprint(board(14, 15))⇒True",
  ),
  "Testable requirements": mix(
    "Express at most 12 seconds using one operator.",
    "def on_time(s):\n    return s «<=» 12",
    "def on_time(s):\n    return s <= 16\nprint(on_time(16))⇒True",
  ),
  "Readable code": mix(
    "Convert minutes to seconds using the parameter.",
    "def seconds(minutes):\n    return «minutes» * 60",
    "def seconds(minutes):\n    return minutes * 60\nprint(seconds(11))⇒660",
  ),
  "Design patterns": trace(
    "events = []\nobservers = [events.append] * ~11;15~\nfor send in observers:\n    send('ok')\nprint(len(events))⇒~11;15~",
  ),
  "Architecture boundaries": mix(
    "Call the injected function to read the load.",
    "def seats(fetch):\n    return 25 - «fetch»()",
    "def seats(load):\n    return 28 - load()\nprint(seats(lambda: 12))⇒16",
  ),
  "Unit tests": fill(
    "Use the keyword that checks a condition during a test.",
    "def late(n): return n >= 14\n«assert» late(14)",
    "def ready(n): return n >= 20\nassert ready(«20»)",
    "Test the smallest accepted whole number.",
  ),
  "End-to-end tests": fill(
    "Select a button by its role and accessible name.",
    'await page.«getByRole»("button", {name: "Enroll"}).click();',
    'await page.getByRole("button", {name: "Leave"}).«click»();',
    "Perform a single click on the located button.",
  ),
  "Code review": trace(
    "# Requirement: accept n >= ~18;21~\ndef admit(n): return n > ~18;21~⇒~18;21~",
    "What is the smallest nonnegative number that exposes the bug?",
  ),
  "Safe refactoring": mix(
    "Keep the replacement equivalent for every number.",
    "def old(x): return x+x+x\ndef new(x): return x * «3»",
    "def new(x): return x * 3\nprint(new(12))⇒36",
  ),
  "Build a tiny language recognizer": mix(
    "Compare the last letter to Z.",
    'for letter in "XZ":\n    found = letter «==» "Z"',
    'found = False\nfor letter in "ZZX":\n    found = letter == "Z"\nprint(found)⇒False',
  ),
  "Finite automata": trace(
    "accept = False\nfor _ in range(~12;15~):\n    accept = not accept\nprint(accept)⇒~False;True~",
  ),
  Computability: trace(
    'remaining = ~12;6~\nfor _ in range(8):\n    if remaining: remaining -= 1\nprint("done" if remaining == 0 else "unknown")⇒~unknown;done~',
  ),
  "Search complexity": trace(
    "from itertools import product\nprint(sum(1 for _ in product([0,1,2], repeat=~3;4~)))⇒~27;81~",
  ),
  "Scope in programming languages": trace(
    "level = ~13;19~\ndef change():\n    level = 40\n    return level\nchange()\nprint(level)⇒~13;19~",
  ),
  "Compiler front ends": trace(
    'tokens = "SUB ~41;32~ 11".split()\nprint(tokens[1])⇒~41;32~',
  ),
  "Expression trees": trace(
    'import ast\ntree = ast.parse("~11 + 4 * 3;(11 + 4) * 3~", mode="eval")\nprint(type(tree.body.op).__name__)⇒~Add;Mult~',
  ),

  // Privacy, cloud and distributed systems
  "Test a permission rule safely": mix(
    "Require a signed-in user who owns the test record.",
    'user, owner = "Sam", "Lee"\nprint(user is not None «and» user == owner)',
    'user, owner = "Ari", "Ari"\nprint(user is not None and user == owner)⇒True',
  ),
  "Threat modeling": trace(
    'zones = ["app", "store", "~store;api~"]\nprint(sum(a != b for a,b in zip(zones,zones[1:])))⇒~1;2~',
  ),
  "OWASP access control": trace(
    'allowed = {"viewer": {17, 22}}\nprint(~18;22~ in allowed.get("viewer", set()))⇒~False;True~',
  ),
  "Authenticated encryption": mix(
    "Use the initialized Fernet instance to protect the sample message.",
    'token = box.«encrypt»(b"notice")',
    'message = box.encrypt(b"sample")\nprint(box.decrypt(message).decode())⇒sample',
    "Assume box is an initialized Fernet instance. What does the round trip print?",
  ),
  "Secrets management": fill(
    "Use the environment mapping to read this fictional setting.",
    'import os\nregion = os.«environ»["APP_REGION"]',
    '# Required setting is TEST_ZONE\nimport os\nvalue = os.environ["«TEST_ZONE»"]',
    "Insert the required key without the surrounding quotes.",
  ),
  "Privacy by design": mix(
    "Retain only the count in the aggregate.",
    'row = {"n":12, "tag":"M"}\nsummary = {"n":row["«n»"]}',
    'row = {"count":19, "tag":"N"}\nprint({"count":row["count"]}["count"])⇒19',
  ),
  "HIPAA safeguards": trace(
    'entries = [{}] * ~4;6~ + [{"actor":"tester"}]\nprint(sum("actor" not in r for r in entries))⇒~4;6~',
  ),
  "Run a disposable container": fill(
    "Create and start this temporary container.",
    "docker «run» --rm alpine echo hello",
    "docker run «--rm» alpine echo ready",
    "Request automatic cleanup when the container exits.",
  ),
  "Docker images": fill(
    "Declare the base image.",
    "«FROM» python:3.13-slim\nCOPY routes.py /app.py",
    'FROM python:3.13-slim\n«COPY» stops.py /stops.py\nCMD ["python", "/stops.py"]',
    "Copy this local script into the image using the dedicated copy instruction.",
  ),
  "Kubernetes reconciliation": trace(
    "wanted, online = ~14;9~, 11\nprint(max(0, wanted - online))⇒~3;0~",
  ),
  "Terraform plans": fill(
    "Preview changes to this training project without applying them.",
    "terraform «plan» -out=demo.tfplan",
    "terraform plan «-out»=routes.tfplan",
    "Name the flag that writes a plan file for review.",
  ),
  "AWS identity": trace(
    'allowed = {"s3:ListBucket"}\nprint("s3:~ListBucket;GetObject~" in allowed)⇒~True;False~',
  ),
  "Continuous delivery": fill(
    "Run the docs job only after lint succeeds.",
    "jobs:\n  docs:\n    «needs»: lint\n    runs-on: ubuntu-latest",
    "# Existing job id is unit_tests\njobs:\n  package:\n    needs: «unit_tests»",
    "Use the exact identifier of the prerequisite job.",
  ),
  "Monitoring signals": trace(
    "errors = ~6;14~\nrequests = 200\nprint(100 * errors / requests)⇒~3;7~.0",
  ),
  "Incident response": trace(
    "start, mitigation, recovery = 12, 16, ~23;29~\nprint(recovery - start)⇒~11;17~",
  ),
  "Model a request that arrives twice": mix(
    "Count each event id once.",
    'queue = ["a","a","b"]\nprint(len(«set»(queue)))',
    'events = ["x", "x", "y", "z", "z"]\nprint(len(set(events)))⇒3',
  ),
  "Scaling capacity": mix(
    "Round up to enough workers for all jobs.",
    "from math import ceil\nprint(«ceil»(29 / 5))",
    "from math import ceil\nprint(ceil(33 / 5))⇒7",
  ),
  "Replication lag": trace(
    "latest, current = 75, ~61;63~\nprint(latest - current)⇒~14;12~",
  ),
  "Consensus quorums": trace("nodes = ~19;22~\nprint(nodes // 2 + 1)⇒~10;12~"),
  "Reliability budgets": trace(
    "allowed = 2400 // 100\nused = ~8;11~\nprint(allowed - used)⇒~16;13~",
  ),
  "Retries & backoff": trace(
    "retry = ~4;6~\nprint(min(20, 2 ** retry))⇒~16;20~",
  ),
  "Cost per outcome": trace(
    "cost, deliveries = ~44;72~, 4\nprint(cost // deliveries)⇒~11;18~",
  ),

  // Data and math
  "Import a table and check its shape": mix(
    "Read the header as column names.",
    'import csv\nrows = csv.«DictReader»(["line,n","A,12"])',
    'import csv\nrows = list(csv.DictReader(["line,n","Green,21"]))\nprint(rows[0]["line"])⇒Green',
  ),
  "Pipeline dependencies": fill(
    "In Airflow, require load to finish before audit.",
    "load «>>» audit",
    "ship «<<» verify << collect",
    "Use Airflow dependency syntax so verify runs before ship.",
  ),
  "Warehouse grain": fill(
    "Count unique orders even if each has several items.",
    "SELECT «COUNT»(DISTINCT order_id) FROM items;",
    "SELECT COUNT(«DISTINCT» trip_id) FROM stops;",
    "Count each trip only once.",
  ),
  "Streaming windows": trace(
    "event, arrived = ~44;52~, 60\nprint(event // 5)⇒~8;10~",
  ),
  "Data quality": fill(
    "Group repeated transaction ids for counting.",
    "SELECT txn FROM sales WHERE txn IS NOT NULL\n«GROUP BY» txn HAVING COUNT(*) > 1;",
    "SELECT tag FROM boxes GROUP BY tag\n«HAVING» COUNT(*) > 1;",
    "Filter the groups to repeated tags.",
  ),
  Ontologies: fill(
    "Declare Bus as a subclass of Vehicle using RDFS.",
    ":Bus rdfs:«subClassOf» :Vehicle .",
    ":ferry12 rdf:«type» :Ferry .",
    "Declare this ferry as an instance of Ferry using RDF.",
  ),
  "Knowledge graphs": fill(
    "Join the two patterns through the route variable.",
    "SELECT ?stop WHERE {\n  :bus12 :follows «?route» .\n  ?route :serves ?stop .\n}",
    "SELECT ?driver WHERE {\n  :trip42 :uses ?bus .\n  «?bus» :drivenBy ?driver .\n}",
    "Connect the driver to the same bus used for the trip.",
  ),
  "Turn observations into a matrix": mix(
    "Read the first row’s second measurement.",
    "x = [[12,13],[16,17]]\nprint(x[«0»][1])",
    "x = [[23,24],[25,26]]\nprint(x[1][0])⇒25",
  ),
  "Vectors & dot products": trace(
    "a, b = [~12;15~, 4], [2, 3]\nprint(sum(x*y for x,y in zip(a,b)))⇒~36;42~",
  ),
  "Matrix shapes": trace(
    "import numpy as np\nx = np.zeros((~13;21~, 5))\nw = np.zeros((5, 3))\nprint((x @ w).shape[0])⇒~13;21~",
  ),
  Derivatives: mix(
    "Supply the coefficient of x in the derivative of 3x².",
    "def slope(x): return «6» * x",
    "def slope(x): return 6 * x\nprint(slope(11))⇒66",
  ),
  "Conditional probability": trace(
    "confirmed, flagged = ~7;11~, 20\nprint(100 * confirmed // flagged)⇒~35;55~",
  ),
  "Sampling variability": trace(
    "from math import sqrt\nsd = ~12;24~\nprint(sd / sqrt(9))⇒~4;8~.0",
  ),
  "Gradient descent": mix(
    "Take a descent step against the gradient.",
    "x, gradient = 22, 44\nx = x «-» 0.1 * gradient",
    "x = 32\ngrad = 2*x\nprint(x - 0.25 * grad)⇒16.0",
  ),

  // Machine learning
  "Build the simplest prediction first": mix(
    "Find the magnitude of the prediction error.",
    "train = [14, 18]\npred = sum(train) / len(train)\nprint(«abs»(12 - pred))",
    "train = [21, 23]\npred = sum(train) / len(train)\nprint(abs(14 - pred))⇒8.0",
  ),
  "Fit & predict": mix(
    "Train the line on the supplied examples.",
    "from sklearn.linear_model import LinearRegression\nmodel = LinearRegression().«fit»([[1],[2]], [3,6])",
    "from sklearn.linear_model import LinearRegression\nm = LinearRegression().fit([[1],[2]], [3,6])\nprint(round(float(m.predict([[12]])[0])))⇒36",
  ),
  "Feature engineering": trace(
    "x, center, scale = ~41;53~, 5, 3\nprint((x - center) / scale)⇒~12;16~.0",
  ),
  "Data leakage": mix(
    "Apply the training statistics to a held-out row without refitting.",
    "from sklearn.preprocessing import StandardScaler\ns = StandardScaler().fit([[2],[6]])\nprint(s.«transform»([[10]]))",
    "from sklearn.preprocessing import StandardScaler\ns = StandardScaler().fit([[2],[6]])\nprint(int(s.transform([[28]])[0,0]))⇒12",
  ),
  "Cross-validation": trace(
    "from sklearn.model_selection import KFold\ntrain, test = next(KFold(3).split(range(~36;45~)))\nprint(len(test))⇒~12;15~",
  ),
  "Precision & recall": trace(
    "tp, fn, fp = ~9;13~, ~11;7~, 4\nprint(100 * tp // (tp + fn))⇒~45;65~",
  ),
  "Causal inference": trace(
    "effects = [10, ~14;20~]\nprint(sum(effects) / len(effects))⇒~12;15~.0",
  ),
  "Run a tiny neural computation": mix(
    "Keep the larger of the activation and zero.",
    "score = -9\nprint(«max»(0, score))",
    "score = 28 - 12\nprint(max(0, score))⇒16",
  ),
  "PyTorch tensors": trace(
    "import torch\nx = torch.ones(3, ~12;14~)\nprint(int(x.sum(dim=1)[1]))⇒~12;14~",
  ),
  "Neural layers": trace(
    "from torch import nn\nlayer = nn.Linear(~11;14~, 3, bias=False)\nprint(layer.weight.numel())⇒~33;42~",
  ),
  "Automatic differentiation": mix(
    "Propagate the derivative of the scalar loss back to x.",
    "import torch\nx = torch.tensor(12., requires_grad=True)\n(x*x).«backward»()",
    "import torch\nx = torch.tensor(15., requires_grad=True)\n(x*x).backward()\nprint(x.grad.item())⇒30.0",
  ),
  "Training loop": fill(
    "Clear the optimizer’s accumulated gradients.",
    "optimizer.«zero_grad»()\nloss = criterion(net(images), labels)\nloss.backward()\noptimizer.step()",
    "optimizer.zero_grad()\nerror = criterion(net(features), targets)\nerror.«backward»()\noptimizer.step()",
    "Accumulate this loss’s gradients before updating the model.",
  ),
  "Attention weights": trace(
    "import torch\nw = torch.softmax(torch.zeros(2), dim=0)\nv = torch.tensor([12., ~16;24~.])\nprint(int(w @ v))⇒~14;18~",
  ),
  "Causal transformers": mix(
    "Allow the current token and all earlier keys.",
    "i = 8\nvisible = [k for k in range(20) if k «<=» i]",
    "i = 14\nprint(len([k for k in range(20) if k <= i]))⇒15",
  ),
  "Computer vision": trace(
    "import torch\nlayer = torch.nn.Conv2d(1, 3, kernel_size=3)\nx = torch.zeros(1, 1, 16, ~18;21~)\nprint(layer(x).shape[-1])⇒~16;19~",
  ),
  "Reinforcement learning": trace(
    "reward, gamma, future = 3, 0.5, ~22;30~\nprint(reward + gamma * future)⇒~14;18~.0",
  ),

  // AI applications and directed work
  "Inspect a model call before sending it": mix(
    "Supply the nested key for the text of this reply.",
    'r = {"message":{"role":"assistant","content":"route A"}}\nprint(r["message"]["«content»"])',
    'r = {"message":{"content":"Board here"}}\nprint(r["message"]["content"])⇒Board here',
  ),
  "Local LLM APIs": mix(
    "Access the object that holds the response text.",
    'result = {"message":{"content":"done"}}\nprint(result["«message»"]["content"])',
    'result = {"message":{"content":"Map ready"}}\nprint(result["message"]["content"])⇒Map ready',
  ),
  "Prompt contracts": trace(
    'reply = "~WAIT;go~"\nprint(reply in {"GO", "WAIT"})⇒~True;False~',
  ),
  "Retrieval ranking": mix(
    "Select the key with the highest score.",
    'scores = {"a":0.4, "b":0.7}\nprint(«max»(scores, key=scores.get))',
    'rank = {"docs":0.9, "faq":0.3}\nprint(max(rank, key=rank.get))⇒docs',
  ),
  "Grounded responses": mix(
    "Check that the cited set is contained in the retrieved set.",
    "refs, found = {12}, {12, 15}\nprint(refs.«issubset»(found))",
    "refs, found = {13, 17}, {13, 15}\nprint(refs.issubset(found))⇒False",
  ),
  "Fine-tuning": trace(
    "inputs, outputs, rank = ~12;16~, 6, 3\nprint(inputs*rank + rank*outputs)⇒~54;66~",
  ),
  "Agent control loops": trace(
    "budget, jobs = ~11;18~, 14\ncalls = 0\nwhile budget and jobs:\n    calls += 1\n    jobs -= 1\n    budget -= 1\nprint(calls)⇒~11;14~",
  ),
  "MCP tools": fill(
    "Supply the MCP method for calling an available tool.",
    '{"jsonrpc":"2.0","id":18,"method":"«tools/call»","params":{"name":"list_routes","arguments":{}}}',
    '{"jsonrpc":"2.0","id":21,"method":"tools/call","params":{"name":"read_stop","«arguments»":{"id":24}}}',
    "Name the field containing the tool’s input object.",
  ),
  "Evaluation suites": trace(
    "pred = [1, ~0;1~, 1, 0]\ngold = [1, 0, 1, 0]\nprint(sum(p == g for p,g in zip(pred,gold)))⇒~4;3~",
  ),
  Guardrails: trace(
    'permitted = {"list_trips"}\nprint("~edit_trip;list_trips~" in permitted)⇒~False;True~',
  ),
  "Model deployment": trace(
    'sample = ~12;19~\nprint("trial" if sample < 15 else "standard")⇒~trial;standard~',
  ),
  "Inference monitoring": mix(
    "Measure delay until the first token arrives.",
    "start, token, end = 8, 21, 39\nprint(«token» - start)",
    "start, first, end = 16, 33, 71\nprint(first - start)⇒17",
  ),
  "Inspect a proposed code change": mix(
    "Accept loads up to and including 14.",
    "load = 13\nprint(load «<=» 14)",
    "limit = 21\nprint(21 <= limit)⇒True",
  ),
  "Specifications for agents": fill(
    "Test the largest accepted integer.",
    "# At most 24 events\nassert accept(«24»)",
    "# At most 30 events\nassert not accept(«31»)",
    "Test the first rejected integer above the limit.",
  ),
  "Reviewing an agent diff": trace(
    "n = 21\nold = n <= 21\nnew = n ~<;==~ 21\nprint(old == new)⇒~False;True~",
  ),
  "Independent tests": fill(
    "Provide the clamped output for a negative input.",
    "assert clamp(-15) == «0»",
    "assert clamp(27) == «27»",
    "Supply the unchanged positive result when clamping only negatives to zero.",
  ),
  "Agent permissions": fill(
    "Give this job read-only access to repository contents.",
    "jobs:\n  docs:\n    permissions:\n      «contents»: read",
    "jobs:\n  check:\n    permissions:\n      contents: «read»",
    "Grant only read access to repository contents.",
  ),
  "Evidence before merge": trace(
    'tested = "build-19"\nproposed = "build-~19;20~"\npassed = True\nprint(passed and tested == proposed)⇒~True;False~',
  ),

  // Research, reproduction and professional practice
  "Extract a claim you can test": mix(
    "Compute the time saved in milliseconds.",
    "before, after = 48, 35\nprint(before «-» after)",
    "old, new = 82, 61\nprint(old - new)⇒21",
  ),
  "Reading a paper": mix(
    "Find the reduction in percentage points using the original result.",
    'errors = {"old":24, "new":19}\nprint(errors["«old»"] - errors["new"])',
    'rates = {"prior":31, "now":17}\nprint(rates["prior"] - rates["now"])⇒14',
  ),
  "Experimental controls": trace(
    'blocks = range(~12;18~)\nruns = [(b,m) for b in blocks for m in ("A","B")]\nprint(len(runs))⇒~24;36~',
  ),
  "Paired estimates": trace(
    "from statistics import mean\na, b = [26, ~18;22~], [12, 8]\nprint(mean(x-y for x,y in zip(a,b)))⇒~12;14~",
  ),
  "Bootstrap uncertainty": trace(
    "sample = [11, 5, 8]\ndraw = [~1;2~, 2, 2]\nprint(sum(sample[i] for i in draw))⇒~21;24~",
  ),
  Reproducibility: mix(
    "Create a fresh NumPy generator with the fixed seed.",
    "import numpy as np\nstream = np.random.«default_rng»(41)",
    "import numpy as np\na = np.random.default_rng(28)\nb = np.random.default_rng(28)\nprint(bool(a.integers(50) == b.integers(50)))⇒True",
  ),
  Preregistration: trace(
    "target = 12\nobserved = ~12;11~\nprint(observed >= target)⇒~True;False~",
  ),
  "Prepare a clean reproduction folder": mix(
    "Divide the sum by the number of observations.",
    "times = [16, 21, 17]\nprint(sum(times) / «len»(times))",
    "times = [14, 15, 16]\nprint(sum(times) / len(times))⇒15.0",
  ),
  "Define the target": trace(
    'names = ["depth", "height", "width"]\nprint(names[~0;-1~])⇒~depth;width~',
  ),
  "Dataset identity": mix(
    "Access the label vector in the Iris dataset.",
    "from sklearn.datasets import load_iris\niris = load_iris()\nprint(iris.«target».shape[0])",
    "from sklearn.datasets import load_iris\niris = load_iris()\nprint(iris.data.shape[0] - 21)⇒129",
  ),
  "Filtering the cohort": mix(
    "Keep only observations with label 2.",
    "from sklearn.datasets import load_iris\nx,y = load_iris(return_X_y=True)\nsubset = x[y «==» 2]",
    "from sklearn.datasets import load_iris\nx,y = load_iris(return_X_y=True)\nprint(len(x[y == 2][:16]))⇒16",
  ),
  "Reconstructing the means": mix(
    "Compute a mean per column across observations.",
    "from sklearn.datasets import load_iris\nx,y = load_iris(return_X_y=True)\nprint(x[y == 1].mean(axis=«0»))",
    'from sklearn.datasets import load_iris\nx,y = load_iris(return_X_y=True)\nprint(f"{x[y == 1].mean(axis=0)[0]:.3f}")⇒5.936',
    "The 50 rows with label 1 total 296.8 in column zero. What does the formatted result display?",
  ),
  "Quantifying agreement": trace(
    "gap = ~11;9~ / 1000\nprint(abs(gap) <= 0.010)⇒~False;True~",
  ),
  "Independent rerun": trace(
    "folds = [17, 18, 19, 20]\nprint(sum(folds[:~2;3~]))⇒~35;54~",
  ),
  "Design a study that can fail": mix(
    "Require enough time saved and all runs completed.",
    "gain, runs = 14, 20\nprint(gain >= 10 «and» runs == 20)",
    "gain, runs = 12, 19\nprint(gain >= 10 and runs == 20)⇒False",
  ),
  "A falsifiable proposal": mix(
    "Require a saving of at least 11 milliseconds.",
    "before, after = 64, 52\nprint(before - after «>=» 11)",
    "before, after = 61, 49\nprint(before - after >= 12)⇒True",
  ),
  "Research prototype": mix(
    "Invoke the supplied function on the record.",
    "def trial(fn, record):\n    return «fn»(record)",
    "def trial(fn, record):\n    return fn(record)\nprint(trial(lambda x: x*2, 15))⇒30",
  ),
  "Experiment tracking": trace(
    "ok = [True] * ~12;14~\nfailed = [False] * 3\nprint(len(ok + failed))⇒~15;17~",
  ),
  "Ablation studies": mix(
    "Measure the points gained from adding the component.",
    "complete, reduced = 94, 83\nprint(«complete» - reduced)",
    "full, partial = 87, 71\nprint(full - partial)⇒16",
  ),
  "Writing the dissertation": mix(
    "Keep claims without evidence. Use a set operator.",
    'claims, linked = {"a","b"}, {"a"}\nprint(claims «-» linked)',
    "claims = set(range(21))\nlinked = {1,3,5,7}\nprint(len(claims - linked))⇒17",
  ),
  "Defending limitations": trace(
    'tested = {"east", "south"}\nclaim = {"~north;east~"}\nprint(claim <= tested)⇒~False;True~',
  ),
  "Make a project another engineer can run": mix(
    "Check the result before reporting success.",
    'def double(n): return n*2\n«assert» double(12) == 24\nprint("checked")',
    'def double(n): return n*2\nassert double(17) == 34\nprint("verified routes")⇒verified routes',
  ),
  "Portfolio evidence": mix(
    "Use the original latency as the baseline for percent reduction.",
    "original, updated = 120, 96\nprint(100 * (original-updated) // «original»)",
    "start, end = 80, 68\nprint(100 * (start-end) // start)⇒15",
  ),
  "Open-source contribution": fill(
    "Create a branch while switching to it.",
    "git switch «-c¬--create» docs/stops",
    "git «diff» --stat",
    "Summarize unstaged changes.",
  ),
  "Technical writing": trace(
    "python -c \"print('~depart;arrive~'.upper())\"⇒~DEPART;ARRIVE~",
    "What does this terminal command print?",
  ),
  "Technical interviews": trace(
    'seen = set()\nfor x in [12, 16, 20, ~16;24~]:\n    if x in seen:\n        print(x)\n        break\n    seen.add(x)\nelse:\n    print("none")⇒~16;none~',
  ),
  "Technical leadership": trace(
    'lead = "River"\nreviewed = ~False;True~\nprint(bool(lead) and reviewed)⇒~False;True~',
  ),
};
