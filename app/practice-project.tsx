import { useEffect, useRef, useState } from "react";
import type { Entry } from "../course/stack";
import type { Log } from "../course/engine";
import {
  buildProgram,
  studyProject,
  homefile,
  siteDocument,
  type Project,
  type Platform,
} from "../course/projects";
import { startOriginal, inputLabels } from "../course/independent";
import { exampleKit } from "../course/deployments";
import solutions from "../course/solutions.json";
import { Editor } from "./editor";
import { execute } from "./lab";
import { usePracticeCoach } from "./teacher";

type Drill = [goal: string, input: string, result: string];
const extensions: Record<string, Drill> = {
  "1-project-0": [
    "COUNT returns the number of changes, including zero changes.",
    "COUNT 8,-3,0,1",
    "4",
  ],
  "2-project-0": [
    "DOCS counts distinct paths ending in .md.",
    "DOCS api.md,b.py,api.md,ui.md",
    "2",
  ],
  "3-project-0": [
    "DEGREE takes a vertex then a graph and returns its number of distinct neighbors.",
    "DEGREE M M-N,Q-M,N-M",
    "2",
  ],
  "4-project-0": [
    "REACH returns YES if a path exists and NO otherwise.",
    "REACH X-Y,Y-Z X:Z",
    "YES",
  ],
  "4-cap-0": [
    "FREE returns unused slots after all dispatch events.",
    "FREE 3 +L +M -M",
    "2",
  ],
  "5-project-0": [
    "CLEAR counts zero bits in the unsigned byte.",
    "CLEAR 15",
    "4",
  ],
  "6-project-0": [
    "FAMILY returns the hundreds digit followed by xx for a status code.",
    "FAMILY 503",
    "5xx",
  ],
  "7-project-0": [
    "UNIQUE counts distinct pods in a list of visits.",
    "UNIQUE M,N,N,P,M",
    "3",
  ],
  "8-project-0": [
    "HELD counts the items currently on hold.",
    "HELD held,open,held",
    "2",
  ],
  "9-project-0": [
    "REPLAY returns the number of distinct keys repeated at least once.",
    "REPLAY X,X,X,Y,Z,Z",
    "2",
  ],
  "10-project-0": [
    "FAILURES returns the number of tests that did not pass.",
    "FAILURES 11,15",
    "4",
  ],
  "11-project-0": [
    "DOUBLE evaluates the whole expression before doubling its result.",
    "DOUBLE 3+4*2",
    "22",
  ],
  "11-cap-0": [
    "PEAK returns the largest number of bins open at once.",
    "PEAK OPEN:X OPEN:M CLOSE:X",
    "2",
  ],
  "12-project-0": [
    "CHECK takes two requests separated by | and counts how many would be allowed.",
    "CHECK editor write|viewer write",
    "1",
  ],
  "13-project-0": [
    "EXCESS reports how many ready replicas exceed the target, with a minimum of zero.",
    "EXCESS 5 7",
    "2",
  ],
  "14-project-0": [
    "NEED reports additional votes needed for a strict majority, with a minimum of zero.",
    "NEED 8 3",
    "2",
  ],
  "15-project-0": [
    "LOCATE returns the latest room assigned to the final device identifier.",
    "LOCATE X:S X:T M:B X",
    "T",
  ],
  "16-project-0": [
    "LOSS returns the square of the final point, rounded to two decimal places.",
    "LOSS 12 2",
    "9.00",
  ],
  "17-project-0": [
    "ERRORS totals false positives and false negatives in TP FP FN input.",
    "ERRORS 7 3 5",
    "8",
  ],
  "18-project-0": [
    "WEIGHTS counts just the layer weights, excluding biases.",
    "WEIGHTS 6 3",
    "18",
  ],
  "19-project-0": [
    "CITE includes the supplied evidence count after a colon when lookup would answer.",
    "CITE lookup 7",
    "ANSWER:7",
  ],
  "20-project-0": [
    "COUNT returns the number of satisfied flags in the review.",
    "COUNT 101",
    "2",
  ],
  "20-cap-0": [
    "TAG prefixes the original access decision with policy and a space.",
    "TAG 0 3 4",
    "policy DENY",
  ],
  "21-project-0": [
    "BEST reports the largest paired improvement as an integer.",
    "BEST 9:7,12:6,4:9",
    "6",
  ],
  "22-project-0": [
    "PETAL returns only the two petal means in their original order and precision.",
    "PETAL versicolor",
    "4.260 1.326",
  ],
  "23-project-0": [
    "COVERED counts distinct claims shared by both ID lists.",
    "COVERED R1,R2,R3 R2,R3",
    "2",
  ],
  "24-project-0": [
    "COUNT counts distinct manifest fields among owner, problem and evidence.",
    "COUNT problem problem evidence",
    "2",
  ],
  "24-cap-0": [
    "TOTAL returns the number of satisfied release flags.",
    "TOTAL 1 0 1 1",
    "3",
  ],
};
const deployments: Record<string, Drill> = {
  cli: [
    "Accept an optional third comma-separated field for extra spaces. Add them to capacity before subtracting occupied spaces.",
    "12,7,2",
    "7",
  ],
  desktop: [
    "Support a pair of warehouses separated by | and report the larger available stock.",
    "8,5|14,9",
    "5",
  ],
  api: [
    "Accept a batch of id:quantity reservations separated by |. Return the count of distinct IDs.",
    "M:4|N:1|M:4",
    "2",
  ],
  lambda: [
    "For a JSON array of events, return the count of distinct event IDs.",
    '[{"id":"p"},{"id":"p"},{"id":"q"}]',
    "2",
  ],
  edge: [
    "Support a new /ready route with an optional query. Update routing.mjs to match.",
    "/ready?check=1",
    "200",
  ],
  batch: [
    "Accept groups separated by | and return their sums joined with a slash.",
    "5,2|2,7",
    "7/9",
  ],
  queue: [
    "For id:value events, return only the first value for each ID, in arrival order.",
    "X:4,Y:5,X:8",
    "4,5",
  ],
  model: [
    "Add trial,number using center 10, scale 2, weight 4 and bias 1. Display two decimals.",
    "trial,13",
    "trial: 7.00",
  ],
  retrieval: [
    "If two sources tie for the most positive matches, return their IDs in sorted order joined with a slash.",
    "summary report",
    "A/B",
  ],
};
const packageTasks: Record<string, [string, string]> = {
  static: [
    "index.html",
    "Add another case study and a labeled search box. Wire up app.js so typing part of a title hides unrelated entries. Test with only a keyboard.",
  ],
  pwa: [
    "index.html",
    "Add a reset button and an edit counter. Wire them up in app.js. Preview two edits followed by a reset and describe what should happen to offline edits.",
  ],
  db: [
    "query.sql",
    "Add a priority column with default 2, index it and list tasks with priority 2. Add a query in checks.sql that returns 1 only when both initial IDs survive.",
  ],
  container: [
    "Dockerfile",
    "Add a labels.json file with a version field. Copy it into the image and add a health probe for a readable file. Explain how to detect an incomplete image.",
  ],
  compose: [
    "compose.yaml",
    "Add a backup worker with a command that depends on a healthy API. Explain what happens if the API never becomes ready.",
  ],
  kubernetes: [
    "service.yaml",
    "Configure a rolling update for four replicas with at most one unavailable and two extra. Keep the existing readiness probe.",
  ],
  vm: [
    "capacity.service",
    "Configure a restart delay of 12 seconds and limit retries to 4 per minute. Explain what happens during a sustained failure.",
  ],
  pipeline: [
    "ci.yml",
    "After the tests pass, create a tar archive containing cli.py and main.py. Record how to prevent a broken build from producing the archive.",
  ],
  job: [
    "cron.yaml",
    "Schedule a run every half hour, disallow concurrency and limit late starts to 90 seconds. Describe how to detect replay of a finished partition.",
  ],
};
const originals: Record<string, [string, string]> = {
  "4-invention": [
    "Build a restock calculator for a workshop. Parse comma-separated counts and decide whether stock is low. Choose the threshold, reject malformed data and explain the boundary.",
    "8,2,3",
  ],
  "11-invention": [
    "Prototype a versioned checkout service. A repeated request ID must leave the cart unchanged. Define your response, put deduplication in a helper file and simulate a retry.",
    "v1 A:3 A:3 B:1",
  ],
  "20-invention": [
    "Use TensorFlow.js to estimate next-hour demand from recent counts. Compare with the last observation on separate quiet and busy periods. Record a condition for retiring the forecast.",
    "[4,3,7,8]",
  ],
  "24-invention": [
    "Test whether sorting shortest jobs first reduces mean wait on a fixed queue. Compare arrival order on the same inputs. Before running, specify a failure criterion. Record one rival explanation.",
    "9,4,1,7",
  ],
};

const prototypes: Record<
  string,
  { python?: string; js?: string; note: string; expected: number }
> = {
  "4-invention": {
    note: "The example totals the bins. Try a different number of bins, then explore your own restock rule.",
    python: `def solve(line):
    counts = [int(x) for x in line.split(",")]
    return sum(counts)`,
    expected: 13,
  },
  "11-invention": {
    note: "The starting cart counts every event. Remove the second request and compare the totals.",
    python: `def solve(line):
    version, *events = line.split()
    return sum(int(event.split(":")[1]) for event in events)`,
    js: `function solve(line) {
  const [version, ...events] = line.split(" ");
  return events.reduce((sum, e) => sum + Number(e.split(":")[1]), 0);
}`,
    expected: 7,
  },
  "20-invention": {
    note: "The example predicts the mean. Try a sudden spike in the last count and inspect its effect.",
    js: `function solve(line) {
  return tf.tidy(() => {
    const history = tf.tensor1d(JSON.parse(line));
    return history.mean().arraySync();
  });
}`,
    expected: 5.5,
  },
  "24-invention": {
    note: "The example measures mean wait in arrival order. Change the last job’s length and see who has to wait for it.",
    python: `def solve(line):
    jobs = [int(x) for x in line.split(",")]
    time = 0
    waits = []
    for job in jobs:
        waits.append(time)
        time += job
    return sum(waits) / len(waits)`,
    js: `function solve(line) {
  const jobs = line.split(",").map(Number);
  let time = 0, total = 0;
  for (const job of jobs) {
    total += time;
    time += job;
  }
  return total / jobs.length;
}`,
    expected: 9,
  },
};

export function practiceProject(n: Entry, platform?: Platform) {
  let p: Project,
    cases: string[][] = [],
    start: string,
    goal: string;
  if (n.build) {
    const a = solutions.find((x) => x.id === n.id)!;
    p = studyProject(n, a, false);
    const [operation, x, y] = extensions[n.id];
    goal =
      "Extend the worked program. " +
      operation +
      " Follow the new command with one space and its arguments. Keep ordinary calls working and add a regression test in checks.py.";
    cases = [[x, y]];
    p.files["main.py"] +=
      "\noriginal = solve\ndef solve(line):\n    # Add your new command here.\n    return original(line)\n";
    start = "main.py";
  } else if (n.independent) {
    const b = n.independent;
    p = startOriginal(b, platform ?? b.languages[0], "Practice");
    [goal, p.input] = originals[b.id];
    start = homefile(p.platform);
    // A runnable baseline lets the learner compare the change before writing
    // independent tests. Each model uses practice inputs only.
    const python = p.platform === "Python";
    const model = prototypes[b.id];
    p.files[start] = python ? model.python! : model.js!;
    p.files[python ? "checks.py" : "checks.js"] = python
      ? "assert solve(" + JSON.stringify(p.input) + ") == " + model.expected
      : "if ((await solve(" +
        JSON.stringify(p.input) +
        ")) !== " +
        model.expected +
        ") throw Error('Review the baseline on the original input.')";
    goal = model.note + " " + goal;
    if (b.id === "11-invention")
      p.files[p.platform === "Python" ? "requests_local.py" : "requests.js"] =
        "";
  } else {
    const d = n.deployment!;
    p = exampleKit(d);
    if (packageTasks[d.key]) {
      [start, goal] = packageTasks[d.key];
      if (d.key === "container") p.files["labels.json"] = "{}";
    } else {
      const [operation, x, y] = deployments[d.key];
      cases = [[x, y]];
      start = homefile(p.platform);
      goal = operation + " Keep the original behavior and add a test.";
    }
  }
  return { p, cases, start, goal };
}
type Props = { n: Entry; log: Log; save: (key: string, v: any) => void };
export function PracticeProject({ n, log, save }: Props) {
  const key = "draft.practice." + n.id;
  const languages = n.independent?.languages;
  const [platform, select] = useState(languages?.[0]);
  const { p, cases, start, goal } = practiceProject(n, platform);
  const [file, pick] = useState(start);
  const [changes, edit] = useState<Partial<Project>>(
    log[key]?.value?.[p.platform] ?? {},
  );
  const saved = log[key]?.value ?? {};
  const project = { ...p, ...changes, files: { ...p.files, ...changes.files } };
  const [output, show] = useState(""),
    [page, preview] = useState(""),
    [busy, wait] = useState(false);
  const coach = usePracticeCoach();
  const stop = useRef(() => {});
  useEffect(() => () => stop.current(), []);
  function write(delta: Partial<Project>) {
    const next = { ...changes, ...delta };
    edit(next);
    show("");
    preview("");
    save(key, { ...saved, [p.platform]: next });
  }
  function run(test: boolean) {
    stop.current();
    if (p.platform === "Web") {
      preview(siteDocument(project.files));
      return;
    }
    wait(true);
    const checks =
      project.specs?.filter(([x, y]) => x.trim() && y.trim()) ?? cases;
    stop.current = execute(
      p.platform,
      buildProgram(project, test ? "test" : "run", checks),
      (message) => {
        wait(false);
        coach.inspect(message, p.platform, true);
        show(message.replace(/^OK\n/, ""));
      },
      show,
    );
  }
  const web = p.platform === "Web";
  return (
    <>
      {coach.popup}
      <h2>
        {n.independent
          ? "Prototype a small project"
          : n.build
            ? "Extend the program"
            : "Rehearse a deployment"}
      </h2>
      <p>{goal}</p>
      {cases.length > 0 && (
        <p>
          Run the supplied example first. Explore another input, then try the
          extension in this workspace.
        </p>
      )}
      {cases.map(([x, y]) => (
        <div className="st-sample" key={x}>
          <small>Practice input</small>
          <code>{x}</code>
          <small>Expected</small>
          <code>{y}</code>
          <button
            type="button"
            className="link"
            disabled={busy}
            onClick={() => write({ input: x })}
          >
            Use this input
          </button>
        </div>
      ))}
      {languages && languages.length > 1 && (
        <label>
          Runtime
          <select
            value={p.platform}
            disabled={busy}
            onChange={(e) => {
              const lang = e.target.value as Platform;
              select(lang);
              pick(homefile(lang));
              edit(saved[lang] ?? {});
              show("");
            }}
          >
            {languages.map((lang) => (
              <option key={lang}>{lang}</option>
            ))}
          </select>
        </label>
      )}
      <label>
        Project file
        <select
          value={file}
          disabled={busy}
          onChange={(e) => pick(e.target.value)}
        >
          {Object.keys(project.files).map((f) => (
            <option key={f}>{f}</option>
          ))}
        </select>
      </label>
      <Editor
        label={file}
        rows={14}
        value={project.files[file]}
        write={(v) => write({ files: { ...changes.files, [file]: v } })}
        maxLength={24000}
        disabled={busy}
        language={
          file.endsWith(".py")
            ? "python"
            : file.endsWith(".js")
              ? "braces"
              : "plain"
        }
      />
      {!web && p.platform !== "SQL" && (
        <Editor
          label="Input"
          rows={2}
          value={project.input}
          maxLength={800}
          disabled={busy}
          write={(input) => write({ input })}
        />
      )}
      {project.specs && (
        <details>
          <summary>Define test cases</summary>
          <p>
            Each complete input and expected result runs with your checks file.
          </p>
          {project.specs.map((pair, i) => (
            <fieldset key={i}>
              <legend>{inputLabels[i]}</legend>
              {pair.map((v, j) => (
                <label key={j}>
                  {j ? "Expected result" : "Input"}
                  <input
                    value={v}
                    disabled={busy}
                    maxLength={300}
                    onChange={(e) =>
                      write({
                        specs: project.specs!.map((row, k) =>
                          k === i
                            ? row.map((s, l) => (l === j ? e.target.value : s))
                            : row,
                        ),
                      })
                    }
                  />
                </label>
              ))}
            </fieldset>
          ))}
        </details>
      )}
      <div className="actions">
        <button className="primary" disabled={busy} onClick={() => run(false)}>
          {web ? "Preview" : "Run code"}
        </button>
        <button
          className="link"
          type="button"
          disabled={busy}
          onClick={() => {
            edit({});
            pick(start);
            show("");
            preview("");
            coach.clear();
            save(key, { ...saved, [p.platform]: {} });
          }}
        >
          Reset practice
        </button>
        {!web && (
          <button
            className="secondary"
            disabled={busy}
            onClick={() => run(true)}
          >
            Run tests
          </button>
        )}
      </div>
      {output && <pre role="status">{output}</pre>}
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
      {n.deployment && (
        <small>
          Local preview and application tests only. Review deployment settings
          manually. No service is deployed.
        </small>
      )}
      <label>
        Test evidence and remaining risks
        <textarea
          rows={3}
          maxLength={1400}
          value={project.notes}
          onChange={(e) => write({ notes: e.target.value })}
        />
      </label>
    </>
  );
}
