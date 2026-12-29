import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ArrowRight,
  ChevronRight,
  Code2,
  Eye,
  Play,
  RotateCcw,
  Stethoscope,
} from "lucide-react";
import type { Entry } from "../course/stack";
import type { Log } from "../course/engine";
import subjects from "../course/content.json";
import tickets from "../course/residency/tickets.json";
import { traces } from "../course/residency/traces";
import { exampleKit } from "../course/deployments";
import {
  buildProgram,
  homefile,
  siteDocument,
  type Project,
} from "../course/projects";
import { Editor } from "./editor";
import { execute } from "./lab";
import { usePracticeCoach } from "./teacher";
import { ExampleInspector, Rich } from "./learning-example";
import { WorkPractice } from "./residency/work-practice";
import { PairedPractice } from "./paired-practice";
import { exampleSource } from "../course/native";

type Sample = [code: string, change: string];
type Example = {
  goal: string;
  why: string;
  context: string;
  notes: string[];
  code: string;
  change: string;
  project?: Project;
  original?: string;
};

// Small, ungraded experiments for each subject. These are separate from
// the graded fixtures, project acceptance cases and reference implementations.
const examples: Sample[] = [
  [
    "balance = 8\nfor change in [-3, 5, -1]:\n    balance += change\n    print(balance)",
    "Reorder the changes. Does the same final total imply the same history?",
  ],
  [
    'changed = {"ui", "docs"}\nfor name in ["api", "ui"]:\n    print(name, name in changed)',
    "Add api to the change set. Which check should now run?",
  ],
  [
    'a = {"A", "B"}\nb = {"B", "C"}\nprint(a & b)\nprint(sorted(a | b))',
    "Remove B from one set. Compare shared and combined membership.",
  ],
  [
    'queue = ["A", "B"]\nqueue.append("C")\nprint(queue.pop(0), queue)',
    "Remove from the other end. Which request now waits longer?",
  ],
  [
    "counter = 14\nfor tick in range(4):\n    counter = (counter + 1) % 16\n    print(counter, bin(counter))",
    "Use a modulus of 8. At what point does the counter wrap?",
  ],
  [
    'response = "HTTP/1.1 204 No Content"\nfields = response.split(" ", 2)\nprint(fields[1], fields[2])',
    "Try a 503 response with a two-word reason. Which field remains machine-readable?",
  ],
  [
    'rows = [("A", 2), ("B", None), ("A", 4)]\nfor key, value in rows:\n    print(key, value is None)',
    "Replace None with zero. Is a recorded zero the same as a missing reading?",
  ],
  [
    'tabs = ["Queue", "History", "Settings"]\nselected = "History"\ntabs.reverse()\nprint(tabs.index(selected), selected)',
    "Insert an item before History. Track the selection by label and then by position.",
  ],
  [
    'events = [("X", 2), ("X", 2), ("Y", 3)]\nprint(len(events), len(dict(events)))',
    "Change only the second amount. What information is lost when a dictionary overwrites the first value?",
  ],
  [
    'versions = {"api": 3, "ui": 2}\nfor service, release in versions.items():\n    print(service, release >= 3)',
    "Add a service at exactly the boundary. Compare > with >=.",
  ],
  [
    'source = "move ( a )"\nfor token in source.split():\n    print(token, token.isalpha())',
    "Remove the spaces around the parentheses. Where does this simple tokenizer lose structure?",
  ],
  [
    'permissions = {"viewer": {"read"}, "editor": {"read", "write"}}\nprint(sorted(permissions.get("guest", set())))',
    "Switch guest to viewer. Which operation stays unavailable?",
  ],
  [
    "errors = [1, 2, 6, 1]\nfor minute, value in enumerate(errors):\n    print(minute, value > 3)",
    "Make two successive minutes exceed the threshold. How would you distinguish a spike from a sustained fault?",
  ],
  [
    'replicas = {"A": 8, "B": 7, "C": 8}\nprint(sorted(set(replicas.values())))',
    "Change B to the latest revision, then take one replica out. Can agreement prove availability?",
  ],
  [
    'events = [(4,"B"), (1,"A"), (3,"C")]\nprint(events)\nprint(sorted(events))',
    "Add a late report with an earlier timestamp. Compare arrival order with event order.",
  ],
  [
    "def loss(x):\n    return (x - 3)**2\nfor x in [1.9, 2, 2.1]:\n    print(x, round(loss(x), 3))",
    "Move the three probes to the other side of 3. Which direction reduces loss now?",
  ],
  [
    'train = {"A", "B", "C"}\ntest = {"C", "D"}\nprint(sorted(train.intersection(test)))',
    "Replace the overlap with a fresh identifier. Why could related records still leak information?",
  ],
  [
    "signal = [2, 4, 8, 1]\nfor i in range(len(signal)-1):\n    print(signal[i:i+2])",
    "Use a window of three. Check the last window for missing samples.",
  ],
  [
    'docs = {"A": "north queue", "B": "south queue"}\nterm = "north"\nprint([k for k,v in docs.items() if term in v.split()])',
    "Try queue and then east. When is there more than one source or no evidence?",
  ],
  [
    'before = {"app": 1, "tests": 2}\nafter = {"app": 2, "tests": 2}\nprint([k for k in before if before[k] != after[k]])',
    "Add a new file only to after. Why does this audit miss it?",
  ],
  [
    "pairs = [(7,5), (8,6), (4,7)]\nfor old, new in pairs:\n    print(old - new)",
    "Reverse the order within each pair. Does the meaning of an improvement reverse too?",
  ],
  [
    "from random import Random\nfor seed in [7, 7, 8]:\n    rng = Random(seed)\n    print([rng.randrange(100) for _ in range(3)])",
    "Repeat the run. Add a single draw before generating the list. What else besides the seed matters?",
  ],
  [
    "scores = [3, 2, -7, 4]\nprint(sum(scores)/len(scores), min(scores))",
    "Remove the worst observation, then put it back. Which conclusion depends on that one observation?",
  ],
  [
    'issues = [("docs", 2), ("crash", 5), ("typo", 1)]\nprint(sorted(issues, key=lambda row: -row[1]))',
    "Give two issues the same priority. What rule decides their order now?",
  ],
];

const phases = {
  trace: [
    "Trace how the example transforms its inputs.",
    "Which operation determines the type of the last value?",
  ],
  break: [
    "Find a small change that exposes a defect.",
    "Compare the original behavior with a change to one operator or input.",
  ],
  test: [
    "Turn an observation into a repeatable test.",
    "After running the example, add an assertion about one intermediate value. Change an input so the assertion catches a difference.",
  ],
  implement: [
    "Build the transformation in small steps.",
    "Move the calculation into a function. Call it twice with different values and compare the results.",
  ],
  field: [
    "Make a result someone else can reproduce.",
    "Run the example twice. Label the inputs and outputs in your print statements so a colleague can repeat the comparison.",
  ],
};

// A trace challenge asks for the output of the authored demo. Its practice
// copy measures types instead of printing the answer.
function typeProbe(source: string) {
  return (
    "def observe(*values, **options):\n    for value in values:\n        print(type(value).__name__)\n\n" +
    source.replace(/\bprint\(/g, "observe(")
  );
}

const studies: Sample[] = [
  [
    "threshold = 2\nfor gain in [1, 2, 3]:\n    print(gain, gain >= threshold)",
    "Choose a minimum improvement before running. Which observation is on the boundary?",
  ],
  [
    "jobs = [(4,1), (2,2), (3,1)]\nprint(sorted(jobs, key=lambda job: job[0]))",
    "Order by the second field instead. What happens to jobs tied on that field?",
  ],
  examples[21],
  [
    "for group in [[4,3,5], [-4,-2,0]]:\n    print(sum(group)/len(group))",
    "Pool the two workloads. Which risk is harder to see in the aggregate?",
  ],
  examples[22],
  [
    'import json\nrecord = {"seed": 8, "inputs": [3, 1], "version": 2}\nprint(json.dumps(record, sort_keys=True))',
    "Include a unit of measurement and an environment version. What else would a second investigator need?",
  ],
];
const compute: Sample[] = [
  [
    "length, width = 13, 4\nfor lane in range(16):\n    print(lane // width, lane, lane < length)",
    "Use a length divisible by the workgroup width. Which lanes still require a guard?",
  ],
  [
    "shards = [[2], [4,6,8]]\nfor rows in shards:\n    print(len(rows), sum(rows)/len(rows))",
    "Move a value between workers. Compare the two local means with the mean of all observations.",
  ],
  [
    "tile = [2, 4, 1, 5]\nprint(tile)\nprint([tile[i]+tile[i+1] for i in (0,2)])",
    "Change one lane and follow its contribution. When can the next round safely read both partial sums?",
  ],
  [
    'received = ["B", "A", "B"]\nprint(len(received), sorted(set(received)))',
    "Add a delayed C reply. Why is the number of replies insufficient to prove that every shard was recovered?",
  ],
];
// Rehearse a call into the ticket's supplied policy library. No proposed
// solution, regression suite or hidden service data enters the notebook.
const policyExamples = [
  "read_count(9)",
  'status([" M", "labels.py"])',
  'distinct_requests(["P", "P", "Q"])',
  'outgoing([("A", "B", 8), ("B", "D", 4)])',
  "period(5)",
  "backoff(429, 12)",
  'booking_index([("X", "b1", "active")])',
  'move(["A","B"], "A", "End")',
  "validation_action(True)",
  "charge(42)",
  'bits("0|1")',
  'visible_fields("planner")',
  "probe([3, 180])",
  "dominates([1,2], [1,1])",
  'revision_key(["A", 3, 7, 1, 4])',
  "mean([4,8,9])",
  "rate(5, 7)",
  "attend([1,2], [3,5], [0,1])",
  'order({"X":2, "Y":3})',
  'verdict(["X"], [("X","killed")])',
  "distribution([2,3])",
  "coefficients([[2,1],[4,2],[5,3]])",
  'interaction(["site", 1, 2, 3, 6])',
  "allowance(3900)",
];

function workplace(n: Entry): Example {
  const w = n.work!;
  let why = w.goal,
    context = n.flow!.unit.why;
  let notes: string[] = [];
  let sample = examples[n.si];
  if (w.lane === 0) {
    const ticket = tickets.find((t) => t.s === w.s)!;
    const call = policyExamples[w.s - 1];
    const probe = [
      "Try another input. What promise can you safely make about this helper?",
      "Write an assertion about the result. Can you make it fail by changing one input?",
      "Print the value just before the return. Which branch does the call exercise?",
      "Try a boundary value. What evidence would convince a reviewer?",
      "Keep this call and add a second one. How could you tell if an extension broke the first caller?",
    ][w.i];
    sample = [ticket.helper + "\nprint(" + call + ")", probe];
    why = ticket.why;
    context = ticket.er;
    notes = [ticket.incident, ticket.client, ticket.peer];
    if (w.i === 1)
      notes.push(
        "A regression test should distinguish the broken behavior from a valid repair.",
      );
    if (w.i === 4) notes.push(ticket.change);
  } else if (w.lane === 1) {
    const trace = traces[w.i];
    why = trace.why;
    context = trace.analogy;
    notes = [
      "Find the caller, then the definition. Track one argument across that boundary.",
      "Change only the callee and repeat the observation.",
    ];
    sample = [
      "def scale(value):\n    return value * 2\n\ndef pipeline(value):\n    return scale(value + 1)\n\nprint(pipeline(4))",
      "Put a print inside scale to inspect what the caller passed. Move the addition outside the call and compare.",
    ];
  } else if (w.lane === 2) {
    sample = [
      "queue, arrivals, capacity = 8, 6, 5\nfor minute in range(6):\n    queue = max(0, queue + arrivals - capacity)\n    print(minute, queue)",
      "Raise capacity to match arrivals, then exceed arrivals. Which change drains the backlog?",
    ];
    why =
      "Containment can stop a backlog growing while leaving users waiting. Track demand, throughput and accumulated work separately.";
    notes = [
      "Measure the trend before intervening.",
      "Keep the same demand and compare the queue after each intervention.",
      "Check whether recovery holds after the initial improvement.",
    ];
  } else if (w.lane === 3) {
    sample = compute[w.i];
    notes = [
      "This small Python model runs sequentially so you can inspect each contribution.",
      "Before moving to workers or a shader, decide which values must be ready at the same time.",
    ];
  } else if (w.lane === 4) {
    sample = studies[w.i];
    notes = [
      "Identify the unit of observation and the comparison you can repeat.",
      "Describe a result that would weaken the claim before looking at the outcome.",
    ];
  } else {
    notes = [
      "Practice on this separate example before opening the blind exercise.",
      "Explain what you would observe, what might fail and how you would verify the result.",
    ];
  }
  return {
    goal: w.goal,
    why,
    context,
    notes,
    code: sample[0],
    change: sample[1],
  };
}

// All graph exercises use a disposable graph and the same RDFLib installation
// as the challenge. No previously completed files or challenge fixtures enter it.
function graphExample(f: NonNullable<Entry["ontology"]>): Sample {
  const query = f.name.endsWith(".rq");
  const fixtures: Record<string, string> = {
    devices: "h:a a h:Cart . h:a h:assignedTo h:red . h:b a h:Cart .",
    teams: "h:a h:reportsTo h:sky . h:b h:reportsTo h:bay .",
    guard: "h:a h:owner h:jo . h:a h:contract h:c . h:c h:party h:jo .",
    audit: "h:r prov:wasGeneratedBy h:j . h:j prov:used h:one, h:two .",
    chain: "h:x h:belongsTo h:y . h:y h:managedBy h:z .",
    model: "h:x a h:Pump .",
    shapes: "h:x a h:Cart . h:t a h:Team . h:x h:owner h:t .",
  };
  const action: Record<string, string> = {
    model:
      "Change Pump to another class on x. Does it still count as Equipment?",
    devices: "Give cart b a team and inspect the returned identifiers.",
    teams: "Make both workers report to sky. Count the distinct managers.",
    guard:
      "Change only the party on the contract. Does the assertion still have support?",
    audit: "Remove one file from the activity and check the evidence list.",
    chain:
      "Break the link between y and z. Is the derived relationship still present?",
    shapes: "Remove the owner of x and inspect the validation result.",
    lineage: "Add a third input to the analysis and find the new triple.",
    release: "Change the version IRI. Which identifier stays stable?",
  };
  const code =
    `from rdflib import Graph, Namespace
h = Namespace("urn:practice:")
prefixes = """
@prefix h: <urn:practice:> .
@prefix owl: <http://www.w3.org/2002/07/owl#> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
@prefix sh: <http://www.w3.org/ns/shacl#> .
@prefix prov: <http://www.w3.org/ns/prov#> .
@prefix dct: <http://purl.org/dc/terms/> .
"""
data = """${fixtures[f.key] ?? ""}"""
example = """
${f.demo}
"""
g = Graph().parse(data=prefixes + data, format="turtle")
` +
    (query
      ? `result = g.query(example)
if result.type == "ASK":
    print(bool(result))
else:
    print(sorted(str(row[0]) for row in result))`
      : f.key === "shapes"
        ? `from pyshacl import validate
shape = Graph().parse(data=prefixes + example, format="turtle")
print(validate(g, shacl_graph=shape)[2])`
        : `g.parse(data=prefixes + example, format="turtle")
` +
          (f.key === "chain" || f.key === "model"
            ? `from owlrl import DeductiveClosure, OWLRL_Semantics
DeductiveClosure(OWLRL_Semantics).expand(g)
` +
              (f.key === "chain"
                ? "print((h.x, h.operatedBy, h.z) in g)"
                : "from rdflib import RDF\nprint((h.x, RDF.type, h.Equipment) in g)")
            : "for triple in sorted(g):\n    print(*triple)"));
  return [code, action[f.key]];
}

function example(n: Entry): Example {
  const unit = n.flow!.unit;
  if (n.work) return workplace(n);
  if (n.skill) {
    const s = n.skill;
    const [goal, explore] = phases[n.part as keyof typeof phases];
    const trace = n.part === "trace";
    return {
      goal,
      why: s.why,
      context: s.er,
      notes: [...s.steps, s.trap],
      code: trace ? typeProbe(s.demo) : s.demo,
      change: trace
        ? "This copy reports the type of each value instead of displaying it. Change one input. Does the type change too? Trace the value separately on paper."
        : explore,
      original: trace ? undefined : s.out,
    };
  }
  if (n.warm) {
    const l = subjects[0].lessons.find((l) => l.title === n.warm!.base)!;
    const teach = l.teaching!;
    return {
      goal: n.warm.base,
      why: l.why,
      context: l.er,
      notes: [...teach.steps, teach.trap],
      code: l.demo,
      original: teach.output,
      change:
        teach.question + " Try a small change in the editor to investigate.",
    };
  }
  if (n.ontology) {
    const f = n.ontology,
      [code, change] = graphExample(f);
    return {
      goal: f.title,
      why: f.why,
      context: f.er,
      notes: [
        "Follow the names shared by two statements. Where does the same object appear again?",
        change,
        f.checks,
      ],
      code,
      change,
    };
  }
  if (n.native) {
    const a = n.native;
    const sql = a.lang === "SQL";
    const code = a.advanced
      ? exampleSource(a)
      : a.demo.startsWith("Promise.")
        ? "await " + a.demo
        : a.demo;
    const project: Project = {
      id: n.id,
      kind: "example",
      title: n.title,
      platform: a.lang,
      brief: a.why,
      files: {},
      input: a.advanced ? JSON.stringify(a.sample) : "",
      notes: "",
    };
    const change = a.advanced
      ? "Edit one value in the JSON input. Keep its shape and compare the two runs."
      : sql
        ? "Change one row in VALUES. Compare the row count and the order and contents of the returned rows."
        : "Change one value in this example. Which operation first behaves differently? Add a second print or log to find it.";
    return {
      goal: a.title,
      why: a.why,
      context: a.er,
      notes: [
        a.advanced
          ? "Follow the JSON input through the example function. Identify the first operation on each value."
          : sql
            ? "The VALUES clause supplies a temporary table. Find where the query reads those rows."
            : "Identify the values the example creates and the operation that displays the result.",
        change,
        a.hint,
      ],
      code,
      project,
      original: a.out,
      change,
    };
  }
  if (n.deployment) {
    const d = n.deployment,
      project = exampleKit(d);
    const change =
      d.platform === "Web"
        ? "Change a visible label in the page. Preview your edit and check that the controls still work."
        : d.platform === "SQL"
          ? "Change the selected columns. Check the rows before and after the edit."
          : "Try a second input. Check which behavior belongs to the program and which depends on the host.";
    return {
      goal: d.title,
      why: d.lesson,
      context: unit.why,
      notes: d.steps,
      code: d.files[homefile(d.platform)],
      project,
      change,
    };
  }
  const [code, change] = examples[n.si];
  if (n.independent) {
    const b = n.independent;
    return {
      goal: n.title,
      why: b.goal,
      context: b.analogy,
      notes: b.prompts,
      code,
      change,
    };
  }
  if (n.build) {
    const b = n.build;
    return {
      goal: b.title,
      why: b.brief,
      context: unit.why,
      notes: [
        unit.example,
        "Which part of the brief would you test first with fictional inputs?",
        "Plan where the evidence belongs in " +
          b.files.join(", ") +
          ". What would let a second person reproduce the result?",
      ],
      code,
      change,
    };
  }
  const p = n.practical!;
  return {
    goal: p.title,
    why: p.task,
    context: unit.why,
    notes: [
      unit.example,
      p.hint,
      "Choose a boundary where two plausible implementations would behave differently.",
    ],
    code,
    change,
  };
}

function Notebook({
  sample,
  id,
  log,
  save,
}: {
  sample: Example;
  id: string;
  log: Log;
  save: (k: string, v: any) => void;
}) {
  const key = "draft.rehearse." + id;
  const p = sample.project;
  const platform = p?.platform ?? "Python";
  const saved = log[key]?.value;
  const [text, edit] = useState<string>(
    typeof saved?.text === "string" ? saved.text : sample.code,
  );
  const [input, update] = useState<string>(
    typeof saved?.input === "string" ? saved.input : (p?.input ?? ""),
  );
  const [output, show] = useState(""),
    [prior, compare] = useState("");
  const [busy, wait] = useState(false),
    [page, preview] = useState("");
  const coach = usePracticeCoach();
  const stop = useRef(() => {});
  useEffect(() => () => stop.current(), []);
  function change(next: string, line: string) {
    edit(next);
    update(line);
    if (output) compare(output);
    show("");
    preview("");
    save(key, { text: next, input: line });
  }
  function run() {
    const files = { ...p?.files, [homefile(platform)]: text };
    if (platform === "Web") {
      preview(siteDocument(files));
      return;
    }
    const source = p ? buildProgram({ ...p, files, input }, "run") : text;
    stop.current();
    wait(true);
    show("Running…");
    stop.current = execute(
      platform,
      source,
      (v) => {
        wait(false);
        coach.inspect(v, platform, !!p);
        show((p ? v.replace(/^OK\n/, "") : v) || "Finished without output.");
      },
      show,
    );
  }
  return (
    <>
      {coach.popup}
      {p?.input && (
        <Editor
          label="Example input"
          rows={3}
          maxLength={800}
          value={input}
          write={(v) => change(text, v)}
          disabled={busy}
        />
      )}
      <Editor
        label={platform + " · Practice editor"}
        value={text}
        write={(v) => change(v, input)}
        disabled={busy}
        maxLength={6000}
        rows={Math.min(16, Math.max(4, text.split("\n").length + 1))}
        language={
          platform === "Python"
            ? "python"
            : platform === "SQL"
              ? "plain"
              : "braces"
        }
      />
      <div className="between actions">
        <button className="primary" disabled={busy} onClick={run}>
          <Play size={16} />
          {busy ? "Running…" : platform === "Web" ? "Preview" : "Run code"}
        </button>
        <button
          className="link"
          disabled={busy}
          onClick={() => change(sample.code, p?.input ?? "")}
        >
          <RotateCcw size={16} />
          Reset
        </button>
      </div>
      {prior && (
        <div className="py-output">
          <small>Previous run</small>
          <pre>{prior}</pre>
        </div>
      )}
      {output && (
        <div className="py-output" role="status">
          <small>Output</small>
          <pre>{output}</pre>
        </div>
      )}
      {page && (
        <iframe
          title="Practice preview"
          key={page}
          sandbox="allow-scripts"
          src="/preview.html"
          referrerPolicy="no-referrer"
          className="webframe"
          onLoad={(e) => e.currentTarget.contentWindow?.postMessage(page, "*")}
        />
      )}
    </>
  );
}

type Props = {
  n: Entry;
  part: 0 | 1;
  log: Log;
  save: (k: string, v: any) => void;
  go: (part: number) => void;
  resources?: ReactNode;
};
export function LessonContent({ n, part, log, save, go, resources }: Props) {
  const sample = useMemo(() => example(n), [n]);
  const [focus, select] = useState(0);
  const active = focus % sample.notes.length;
  const platform = sample.project?.platform ?? "Python";
  const lesson = useMemo(
    () => ({
      demo: n.ontology?.demo ?? sample.code,
      runnable: platform === "Python" && !n.ontology,
      teaching: { steps: sample.notes, output: sample.original },
    }),
    [n, sample, platform],
  );
  if (part === 0)
    return (
      <div className="split workbook basics">
        <section className="card learn">
          <div className="tag">
            <Code2 />
            {n.ontology ? "Knowledge graph" : platform} · Learn
          </div>
          <h2>{sample.goal}</h2>
          <p>
            <Rich s={sample.why} />
          </p>
          {sample.project?.input && (
            <div className="py-output">
              <small>Example input</small>
              <pre>{sample.project.input}</pre>
            </div>
          )}
          <ExampleInspector key={n.id} l={lesson} />
        </section>
        <section className="card learn">
          <div className="tag">
            <Eye /> Why it works
          </div>
          <div
            className="py-switch"
            role="group"
            aria-label="Walk through the example"
          >
            {sample.notes.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-pressed={i === active}
                onClick={() => select(i)}
              >
                {i + 1} ·{" "}
                {i === 0
                  ? "Start"
                  : i === sample.notes.length - 1
                    ? "Check"
                    : "Explore"}
              </button>
            ))}
          </div>
          <div className="py-note" aria-live="polite">
            <div className="between">
              <b>
                Step {active + 1} of {sample.notes.length}
              </b>
              <button
                className="py-option"
                onClick={() => select((active + 1) % sample.notes.length)}
              >
                {active === sample.notes.length - 1
                  ? "Start over"
                  : "Next step"}{" "}
                <ChevronRight size={15} />
              </button>
            </div>
            <span>
              <Rich s={sample.notes[active]} />
            </span>
          </div>
          <div className="callout clinical">
            <div className="tag">
              <Stethoscope />
              In context
            </div>
            <p>
              <Rich s={sample.context} />
            </p>
          </div>
          <h3>Change one thing</h3>
          <p>
            <Rich s={sample.change} />
          </p>
          <button className="primary advance" onClick={() => go(1)}>
            <Play size={16} />
            Open the practice editor
          </button>
        </section>
      </div>
    );
  const notebookFirst = !!(n.work || n.ontology);
  const notebook = (
    <>
      <p>
        <Rich s={sample.change} />
      </p>
      <Notebook key={n.id} sample={sample} id={n.id} log={log} save={save} />
    </>
  );
  const activity = n.work ? (
    <WorkPractice key={n.id} n={n} log={log} save={save} />
  ) : (
    <PairedPractice key={n.id} n={n} log={log} save={save} />
  );
  return (
    <div className="split workbook basics">
      <section className="card learn">
        <div className="tag">
          <Code2 />
          Practice · Ungraded
        </div>
        {notebookFirst ? (
          <>
            <h2>
              {n.ontology
                ? "Explore a working graph"
                : "Run a small experiment"}
            </h2>
            {notebook}
            <details className="steps">
              <summary>
                {n.ontology
                  ? "Try another graph in the ontology editor"
                  : "Open the practice workspace"}
              </summary>
              {activity}
            </details>
          </>
        ) : (
          activity
        )}
        <small>
          Your practice draft saves separately. Use fictional data only.
        </small>
      </section>
      <section className="card learn">
        <div className="tag">
          <Eye />
          Compare your results
        </div>
        <p>
          <Rich s={sample.notes.at(-1)!} />
        </p>
        {!notebookFirst && (
          <details>
            <summary>Explore the lesson example</summary>
            {notebook}
          </details>
        )}
        {resources}
        <button className="primary advance" onClick={() => go(2)}>
          Start challenge <ArrowRight size={17} />
        </button>
      </section>
    </div>
  );
}
