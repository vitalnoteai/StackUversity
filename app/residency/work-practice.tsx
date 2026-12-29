import { useRef, useState } from "react";
import type { Entry, Case } from "../../course/stack";
import { python } from "../../course/stack";
import type { Log } from "../../course/engine";
import {
  areas,
  sufficient,
  tag,
  type Ticket,
} from "../../course/residency/plan";
import {
  experiment,
  interval,
  type Plan,
  type Job,
} from "../../course/residency/study";
import type { Trace } from "../../course/residency/traces";
import { judge } from "../../course/grader";
import { Team } from "./team";
import { Reader } from "./source";
import { Dispatch, Operations } from "./ops";
import { Shader, Training } from "./compute";
import { Research } from "./research";
import { Note, type Props } from "./shared";
import Lab from "../lab";

// Separate mini-services. The full ticket's source, tests, saved fixes and
// review decisions never enter this rehearsal.
type Mini = [string, string, string, string, ...[number[], number][]];
const services: Mini[] = [
  [
    "Library returns",
    "Total only the positive returns. A negative scan is a cancellation.",
    "sum(v)",
    "sum(n for n in v if n > 0)",
    [[2, 3], 5],
    [[4, -2, 1], 5],
    [[], 0],
  ],
  [
    "Staged edits",
    "Count distinct positive file IDs. Repeated edits still ship a single file.",
    "len(v)",
    "len({n for n in v if n > 0})",
    [[1, 2], 2],
    [[3, 3, 2, 0], 2],
    [[], 0],
  ],
  [
    "Course eligibility",
    "Count distinct positive IDs that have no matching negative withdrawal.",
    "len(set(v))",
    "sum(n > 0 and -n not in v for n in set(v))",
    [[1, 2], 2],
    [[1, 2, -1], 1],
    [[], 0],
  ],
  [
    "Route options",
    "Return the shortest nonnegative trip time. Report -1 if no route is open.",
    "min(v, default=-1)",
    "min((n for n in v if n >= 0), default=-1)",
    [[3, 7], 3],
    [[-1, 6, 2], 2],
    [[], -1],
  ],
  [
    "Meter rollover",
    "For two consecutive readings on a ten-position dial, report forward distance with at most one wrap.",
    "v[1] - v[0]",
    "(v[1]-v[0]) % 10",
    [[2, 6], 4],
    [[8, 1], 3],
    [[0, 0], 0],
  ],
  [
    "Retry offers",
    "Count positive delay offers that fit within a four-second budget, including the boundary.",
    "sum(0 < n < 4 for n in v)",
    "sum(0 < n <= 4 for n in v)",
    [[1, 5], 1],
    [[4, 4, 0], 2],
    [[], 0],
  ],
  [
    "Quiet branches",
    "Count branches with no loans. A negative value indicates a missing report.",
    "sum(n <= 0 for n in v)",
    "v.count(0)",
    [[1, 0], 1],
    [[-1, 0, 0], 2],
    [[], 0],
  ],
  [
    "Carousel focus",
    "Start at index zero. Apply the signed moves and report the final index on a five-item circular carousel.",
    "sum(v)",
    "sum(v) % 5",
    [[1, 2], 3],
    [[-1], 4],
    [[], 0],
  ],
  [
    "Cache age",
    "Count entries younger than eight minutes. Age eight is stale.",
    "sum(n <= 8 for n in v)",
    "sum(n < 8 for n in v)",
    [[2, 9], 1],
    [[8, 3], 1],
    [[], 0],
  ],
  [
    "Locker charges",
    "Bill a full unit for each started ten-minute block, separately per visit.",
    "sum(n // 10 for n in v)",
    "sum((n+9)//10 for n in v)",
    [[10, 20], 3],
    [[1, 12], 3],
    [[], 0],
  ],
  [
    "Logic switches",
    "Three binary switches encode a OR b AND c. Return the bit with AND taking precedence.",
    "(v[0]|v[1]) & v[2]",
    "v[0] | (v[1]&v[2])",
    [[0, 1, 1], 1],
    [[1, 1, 0], 1],
    [[0, 1, 0], 0],
  ],
  [
    "Floor permissions",
    "The first number is the authorized floor. Count only later records from that floor.",
    "int(v[0] in v[1:])",
    "v[1:].count(v[0])",
    [[1, 1, 2], 1],
    [[4, 3, 4, 4], 2],
    [[7], 0],
  ],
  [
    "Signal gaps",
    "Count reliable minutes with at least ten samples. Gaps are negative.",
    "sum(n > 10 for n in v)",
    "sum(n >= 10 for n in v)",
    [[11, 8], 1],
    [[10, -1, 10], 2],
    [[], 0],
  ],
  [
    "Concurrent drafts",
    "Count all writers tied at the largest revision. Empty histories have no writers.",
    "int(bool(v))",
    "v.count(max(v)) if v else 0",
    [[2, 1], 1],
    [[4, 2, 4], 2],
    [[], 0],
  ],
  [
    "Archive cutoff",
    "Return the latest nonnegative timestamp at or before hour 12. No eligible entry gives -1.",
    "max(v, default=-1)",
    "max((n for n in v if 0 <= n <= 12), default=-1)",
    [[5, 0], 5],
    [[3, 12, 15], 12],
    [[], -1],
  ],
  [
    "Calibration errors",
    "Return the sum of squared measurement errors, including negative deviations.",
    "sum(abs(n) for n in v)",
    "sum(n*n for n in v)",
    [[1, -1], 2],
    [[-3, 2], 13],
    [[], 0],
  ],
  [
    "Missed alerts",
    "For [hits, false alarms, misses], return hits plus misses, the number of actual events.",
    "v[0]+v[1]",
    "v[0]+v[2]",
    [[3, 2, 2], 5],
    [[4, 5, 1], 5],
    [[0, 0, 0], 0],
  ],
  [
    "Rolling context",
    "Sum only the last three context weights. Shorter histories use all available weights.",
    "sum(v[:3])",
    "sum(v[-3:])",
    [[3, 2], 5],
    [[8, 1, 2, 3], 6],
    [[], 0],
  ],
  [
    "Search coverage",
    "Count unique document IDs among the first three hits, retaining the ranking cutoff.",
    "len(v[:3])",
    "len(set(v[:3]))",
    [[1, 2], 2],
    [[3, 3, 4, 5], 2],
    [[], 0],
  ],
  [
    "Patch evidence",
    "A test ID greater than zero caught a defect. Count distinct caught defects, ignoring nonpositive entries.",
    "len(set(v))",
    "len({n for n in v if n>0})",
    [[1, 2], 2],
    [[0, 1, 1, -2], 1],
    [[], 0],
  ],
  [
    "Matched shifts",
    "Count strictly positive paired time savings. A tie is neutral.",
    "sum(n>=0 for n in v)",
    "sum(n>0 for n in v)",
    [[2, -1], 1],
    [[0, 1, 0], 1],
    [[], 0],
  ],
  [
    "Benchmark subset",
    "Use the supplied one-based row numbers to sum values from the table [4,7,2,9].",
    "sum([4,7,2,9][n] for n in v)",
    "sum([4,7,2,9][n-1] for n in v)",
    [[], 0],
    [[1, 2], 11],
    [[3], 2],
  ],
  [
    "Treatment interaction",
    "Rows contain four values [control,A,B,both]. Report both minus A minus B plus control.",
    "v[3]-v[1]-v[2]",
    "v[3]-v[1]-v[2]+v[0]",
    [[0, 2, 1, 4], 1],
    [[4, 6, 7, 10], 1],
    [[2, 4, 3, 4], -1],
  ],
  [
    "Release budget",
    "The first number is a budget. Subtract all later incident costs, retaining negative balances.",
    "max(0,v[0]-sum(v[1:]))",
    "v[0]-sum(v[1:])",
    [[8, 2], 6],
    [[4, 3, 3], -2],
    [[2], 2],
  ],
];

export function practiceTicket(s: number) {
  const [title, rule, broken, correct, ...tests] = services[s - 1];
  const service = "rehearsal_" + s;
  const implementation = (expr: string) =>
    "from " +
    service +
    "_policy import unpack\n\ndef solve(x):\n    v = unpack(x)\n    return " +
    expr;
  const ticket: Ticket = {
    s,
    service,
    title,
    incident:
      "A second client reports inconsistent totals in a small pilot. The published behavior must stay compatible.",
    client:
      "I need the contract to hold on every valid report, including boundaries.",
    peer: "The ordinary example passes. Can we defer changing the service?",
    deadline: "Before the next pilot",
    why: "The shared unpack function returns the original sequence. Trace the calculation on an input that separates the two proposals.",
    er: "Check a new intake rule on an ordinary arrival and an exception before changing every desk.",
    plan: [
      "Reproduce the discrepancy and repair the calculation while keeping the old input format.",
      "Ignore outliers so the pilot can ship immediately.",
      "Require all existing clients to migrate to a new input format.",
    ],
    decision:
      "The repair must preserve valid customers and protect against recurrence.",
    contract: "Input x is a list of integers. " + rule,
    helper: "def unpack(x):\n    return list(x)",
    starter: implementation(broken),
    tests,
    hint: "Compare each published result with the starter. Which input exposes a difference?",
    change:
      'Also accept {"samples": [...], "adjust": number}. Apply the same rule to samples and add the signed adjustment to its result.',
    later: tests.map(
      ([samples, y], i) => [{ samples, adjust: i - 1 }, y + i - 1] as Case,
    ),
    review: "Check the boundary in the published contract.",
    hazard:
      "A fix for one report can still break a client using the earlier format.",
    refs: ["https://docs.python.org/3/tutorial/datastructures.html"],
  };
  const suite =
    "def test(candidate):\n" +
    tests
      .slice(0, 2)
      .map(([x, y]) => "    assert candidate(" + python(x) + ") == " + y)
      .join("\n");
  return { ticket, suite, repair: implementation(correct) };
}

// Practice leads point into the same versioned source packs as the reader.
// Each pair is different from the graded investigation.
type Lead = [string, number, string];
const leads: [string, Lead, Lead, string, string, string][] = [
  [
    "Trace ELU through its module and ordinary functional branch.",
    [
      "nn/modules/activation.py",
      623,
      "Find the call forwarding alpha and inplace to F.elu.",
    ],
    ["nn/functional.py", 1926, "Find the non-mutating ELU assignment."],
    "The ordinary branch passes alpha into the backend.",
    "The ordinary branch discards alpha.",
    "The module always chooses the in-place implementation.",
  ],
  [
    "Trace how Sequential appends and stores a module.",
    [
      "nn/modules/container.py",
      280,
      "Find append’s call that constructs a name from the current length.",
    ],
    [
      "nn/modules/module.py",
      668,
      "Find where add_module writes to the internal mapping.",
    ],
    "The new entry uses the previous length as its string key.",
    "Append silently replaces entry zero.",
    "Registration stores only a class name.",
  ],
  [
    "Follow a bilinear transformation across the Python and C++ boundary.",
    [
      "nn/modules/linear.py",
      247,
      "Find the return passing both input tensors.",
    ],
    [
      "include/ATen/ops/bilinear.h",
      28,
      "Find the C++ return dispatching bilinear.",
    ],
    "Both paths preserve the order of the input tensors.",
    "C++ reverses the inputs.",
    "Python discards the bias.",
  ],
  [
    "Locate the iterator’s index request and the map fetcher’s final collation.",
    [
      "utils/data/dataloader.py",
      783,
      "Find the index assignment in the single-process iterator.",
    ],
    [
      "utils/data/_utils/fetch.py",
      57,
      "Find the final return of the map-style fetcher.",
    ],
    "An index is requested before fetched data is collated.",
    "The fetcher always returns only the index.",
    "Collation chooses the index first.",
  ],
  [
    "Track training mode into the two-dimensional dropout layer.",
    [
      "nn/modules/module.py",
      2916,
      "Find where train stores the requested mode.",
    ],
    ["nn/modules/dropout.py", 176, "Locate the dropout2d call."],
    "The layer forwards the stored training flag.",
    "Dropout2d always requests training.",
    "The flag is read only by the optimizer.",
  ],
  [
    "Trace process group selection and the divisor in the compressed communication hook.",
    [
      "nn/parallel/distributed.py",
      870,
      "Find the assignment of an explicitly supplied process group.",
    ],
    [
      "distributed/algorithms/ddp_comm_hooks/default_hooks.py",
      71,
      "Find where the compressed buffer is divided.",
    ],
    "The hook scales the converted buffer by world size.",
    "The divisor is the number of layers.",
    "The buffer is multiplied by world size.",
  ],
  [
    "Trace explicit gradient clearing and the gradient list used for an update.",
    [
      "optim/optimizer.py",
      1154,
      "Find the branch using the in-place zeroing method.",
    ],
    [
      "optim/sgd.py",
      98,
      "Locate the operation adding the parameter gradient to the list.",
    ],
    "A cleared gradient can still be represented by a tensor.",
    "Zeroing always deletes the parameter.",
    "The list receives only the parameter name.",
  ],
  [
    "Follow LayerNorm into the tensor implementation.",
    [
      "nn/modules/normalization.py",
      228,
      "Find the functional layer_norm call.",
    ],
    ["nn/functional.py", 3040, "Locate the delegation to torch.layer_norm."],
    "The module goes through the functional interface.",
    "The module bypasses functional normalization.",
    "The functional route always calls BatchNorm.",
  ],
  [
    "Track the attention module’s configured probability to the attention-weight operation.",
    [
      "nn/modules/activation.py",
      1193,
      "Find where the configured dropout value is stored.",
    ],
    [
      "nn/functional.py",
      7198,
      "Find the line applying dropout to attention output weights.",
    ],
    "The functional call takes a probability and attention weights.",
    "Dropout is applied to the IDs of tokens.",
    "The layer always uses a hardcoded probability of one.",
  ],
  [
    "Audit how the host and CUDA report the initial seed.",
    ["random.py", 155, "Find the initial_seed return in the host module."],
    ["cuda/random.py", 181, "Find the corresponding CUDA return."],
    "Each path queries a generator for its initial seed.",
    "Reading a seed resets every generator.",
    "Both paths return the entire random state.",
  ],
];
export function practiceTrace(i: number, s: number): Trace {
  const [prompt, a, b, claim, ...alternatives] = leads[i];
  return {
    s,
    title: prompt,
    why: "Follow the two leads in the library. Pin one statement in each file before choosing a claim.",
    analogy:
      "Trace a request from the ordering desk to the team that carries it out.",
    prompt,
    a,
    b,
    claim,
    alternatives,
  };
}

// Rehearsal data are generated from a fixed, unrelated study. No real
// protocol, submitted code or examiner record is visible in this activity.
export function practiceStudy() {
  const plan: Plan = {
    baseline: "EDD",
    seed: 48319,
    n: 24,
    threshold: 18,
    note: "A print shop wants to reduce weighted minutes late by prioritizing short, high-value orders.",
    confound: "Larger batches may change which orders benefit.",
  };
  const priority = (job: Job) => job.weight / job.duration;
  const code = "function priority(job) { return job.weight / job.duration; }";
  const base = experiment(plan.seed, plan.n, plan.baseline, false, priority);
  const shifted = experiment(
    (plan.seed ^ 0xa37280c) >>> 0,
    plan.n,
    plan.baseline,
    true,
    priority,
  );
  return [
    plan,
    { code, data: base },
    { reproduced: plan.n },
    { data: shifted },
    { decision: interval(shifted, plan).verdict },
  ];
}

// Local practice forms use integer rows and one integer result like the
// assessment. Never fetch an exam, import its key or submit an attempt.
export function practiceForm(i: number, variant: number) {
  const k = 8 + (variant % 5);
  const entries: [string, ...Case[]][] = [
    [
      "Each [room, stock] replaces that room’s previous reading. Count rooms whose final reading is below " +
        k +
        ".",
      [
        [
          [1, k],
          [2, 1],
          [2, k],
        ],
        0,
      ],
      [
        [
          [1, k],
          [2, k - 1],
          [1, 0],
        ],
        2,
      ],
      [
        [
          [1, k - 1],
          [2, k + 1],
        ],
        1,
      ],
    ],
    [
      "Each [job, version, cost] is a revision. Keep the smallest version per job, retaining the first arrival on ties. Sum its costs of at least " +
        k +
        ".",
      [
        [
          [1, 2, k],
          [1, 1, 2],
        ],
        0,
      ],
      [
        [
          [1, 1, k],
          [1, 1, 0],
          [2, 2, k + 1],
        ],
        2 * k + 1,
      ],
      [
        [
          [1, 0, k - 1],
          [2, 1, k],
        ],
        k,
      ],
    ],
    [
      "Each [score, label] is an observation. Scores at least " +
        k +
        " predict a positive. Return precision in basis points, rounded down. A label of 1 is positive. With no predicted positives return zero.",
      [
        [
          [k, 1],
          [k + 1, 0],
          [k - 1, 1],
        ],
        5000,
      ],
      [[[k - 1, 1]], 0],
      [
        [
          [k, 1],
          [k, 0],
          [k, 0],
        ],
        3333,
      ],
    ],
    [
      "Each [requests, errors] is a minute. Return the longest consecutive run with at most " +
        k +
        "% errors. A minute with no requests breaks the run.",
      [
        [
          [100, k],
          [100, k - 1],
          [0, 0],
          [100, 0],
        ],
        2,
      ],
      [[[100, k + 1]], 0],
      [
        [
          [50, 0],
          [100, k + 1],
          [100, k],
        ],
        1,
      ],
    ],
    [
      "Each [proposal, reviewer, vote] replaces the reviewer’s previous vote on that proposal. Count proposals with at least one current negative vote, excluding reviewer " +
        k +
        ".",
      [
        [
          [1, 0, -1],
          [1, 0, 1],
          [2, k, -1],
        ],
        0,
      ],
      [
        [
          [2, 1, -1],
          [2, 2, -1],
        ],
        1,
      ],
      [
        [
          [1, 1, -1],
          [2, 1, -1],
        ],
        2,
      ],
    ],
    [
      "Each [site, before, after] is one trial. Count sites where the average increase (after minus before) is at least " +
        k +
        ". Count a site once.",
      [
        [
          [1, 0, k],
          [1, 2, k + 2],
        ],
        1,
      ],
      [
        [
          [1, 2, k + 3],
          [1, 2, k],
        ],
        0,
      ],
      [
        [
          [1, 1, k + 1],
          [2, 2, k + 4],
        ],
        2,
      ],
    ],
  ];
  const [task, ...cases] = entries[i];
  return { task, tests: [...cases, [[], 0] as Case] };
}

function PracticeExam({ work, draft: d, update, finish }: Props) {
  const variant = d.form ?? 0;
  const { task, tests } = practiceForm(work.i, variant);
  const draw = () =>
    update({ form: variant + 1, note: "", code: undefined, tested: false });
  if (!variant)
    return (
      <>
        <h3>{areas[work.i]} · local practical</h3>
        <p>
          Draw a separate problem with the same input and return format. No exam
          attempt is created.
        </p>
        <button className="secondary" onClick={draw}>
          Draw practice form
        </button>
      </>
    );
  return (
    <>
      <h3>
        {areas[work.i]} · practice form {variant}
      </h3>
      <p>{task} Empty input returns zero.</p>
      <p>
        Implement solve(x). Input x is a list of integer rows. Return one
        integer.
      </p>
      <pre>Sample input · {python(tests[0][0])}</pre>
      <Lab
        key={variant}
        code={"def solve(x):\n    "}
        draft={d.code}
        write={(code) => update({ code, tested: false })}
        filename="answer.py"
        judge={(code) =>
          judge(code, {
            mode: "code",
            tests,
            hint: "Check the boundary, a repeated observation and an empty list.",
          })
        }
        onGrade={(out) => update({ tested: out.trim() === "PASS" })}
      />
      <Note
        label="Justify your method, its cost and the hardest edge case."
        v={d.note}
        min={60}
        change={(note) => update({ note })}
      />
      <div className="wr-row">
        <button
          className="secondary"
          disabled={!d.tested || !sufficient(d.note, 60)}
          onClick={() => finish({})}
        >
          Check practice submission
        </button>
        <button className="link" onClick={draw}>
          Discard &amp; draw another
        </button>
      </div>
    </>
  );
}

type PracticeProps = { n: Entry; log: Log; save: (k: string, v: any) => void };
export function WorkPractice(props: PracticeProps) {
  return <Drill key={props.n.id} {...props} />;
}
function Drill({ n, log, save }: PracticeProps) {
  const work = n.work!;
  const { s, i, lane } = work;
  const key = "draft.practice." + n.id;
  const [draft, set] = useState(
    () =>
      log[key]?.value || (lane === 3 && i === 3 ? { recovery: "drop" } : {}),
  );
  const current = useRef(draft);
  const [feedback, show] = useState("");
  const [example] = useState(() => practiceTicket(s));
  const [study] = useState(() => (lane === 4 ? practiceStudy() : []));
  const update = (patch: Record<string, unknown>) => {
    current.current = { ...current.current, ...patch };
    set(current.current);
    save(key, current.current);
    show("");
  };
  const props: Props = {
    work,
    entry: n,
    draft,
    practice: true,
    t: example.ticket,
    log: {},
    save: () => {},
    update,
    jump: () => {},
    read: (kind, subject, step) => {
      if (kind === 3)
        return log["draft.practice." + tag(kind, subject, step)]?.value;
      if (kind === 4) return study[step];
      if (kind !== 0) return;
      if (step === 1) return { code: example.suite };
      if (step === 2)
        return {
          code: example.repair,
          summary: "Correct the pilot calculation",
        };
      if (step === 3)
        return {
          code: example.repair,
          note: "Retain the original list contract.",
        };
    },
    finish: () =>
      show(
        "Practice check complete. Your draft stays here. No challenge progress or score changed.",
      ),
  };
  const exercise = () => {
    switch (lane) {
      case 0:
        // Give practice tickets their own reference numbers and choice order.
        return <Team {...props} work={{ ...work, s: 100 + s }} />;
      case 1:
        return <Reader {...props} practiceTrace={practiceTrace(i, s)} />;
      case 2: {
        if (i === 6) return <Dispatch {...props} localDrill />;
        const [page, report] = [
          [
            "Concert ticket rush",
            "Ticket sales have a second peak coming. The payment gateway is healthy. Can the current pool absorb the next surge?",
          ],
          [
            "Delayed print orders",
            "A print shop has more requests than new orders. The gateway times out and clients call again immediately.",
          ],
          [
            "Misdirected returns",
            "Only returns processed by the new address lookup get the wrong warehouse code.",
          ],
          [
            "Warehouse connection outage",
            "Label requests fail in East, including on older builds. The West replica has a current inventory.",
          ],
          [
            "Search preview overload",
            "The new search page issues extra preview lookups. Timeouts are retried immediately. A promotion starts at minute four.",
          ],
          [
            "Transcription backlog",
            "Short audio clips overwhelm the inference queue despite low device utilization. Preserve the order of results.",
          ],
        ][i];
        const handoff = {
          page,
          report,
          pool: [2, 3, 4, 4, 5, 5][i],
          rollout: [50, 75, 60, 0, 45, 50][i],
          batch: i === 5 ? 4 : 1,
          west: false,
          backoff: false,
        };
        return (
          <>
            <p>
              Night shift handoff. The previous operator left {handoff.pool}{" "}
              workers and {handoff.rollout}% of traffic on the canary. Reassess
              the metrics before changing the controls.
            </p>
            <Operations {...props} handoff={handoff} />
          </>
        );
      }
      case 3:
        return i % 2 === 0 ? (
          <Shader {...props} drill />
        ) : (
          <Training {...props} drill />
        );
      case 4:
        return (
          <>
            <p>
              Use a print shop’s order queue for this rehearsal. Each round
              starts from an independent practice record.
            </p>
            <Research {...props} rehearsal />
          </>
        );
      case 5:
        return <PracticeExam {...props} />;
    }
  };
  return (
    <div className="wr">
      <small>
        Practice only · Work on a separate example. Your answers here never
        count toward the challenge.
      </small>
      {exercise()}
      {feedback && (
        <p className="success" role="status">
          {feedback}
        </p>
      )}
    </div>
  );
}
