import type { Log } from "./engine.ts";
import { python, type Entry, type Warm, type Case } from "./stack.ts";

// A script has one supplied input and one displayed result. The earliest
// scripts have literal inputs in their briefs, so rotate those together.
type Script = [input: string, task: string, output: string, starter?: string];
const scripts: Record<string, Script[]> = {
  lab1: ["Shift started", "Stock ready", "Site open"].map((message) => [
    JSON.stringify(message),
    "Display the supplied message on one line. Do not display the quotation marks.",
    message,
  ]),
  lab3: [
    ["Ready", "Report sent"],
    ["Arrived", "Desk open"],
    ["Checked", "Gate closed"],
  ].map(([a, b]) => [
    JSON.stringify(a) + " then " + JSON.stringify(b),
    "Display the two messages in order, each on its own line.",
    a + "\n" + b,
  ]),
  lab4: [7, 12, 8].map((id) => [
    "Room #" + id,
    "Repair the label. Display the room text followed by an exclamation point on the same line.",
    "Room #" + id + "!",
    'Print("Room #' + id + "!)  # first label",
  ]),
  lab5: [
    [2, 3],
    [4, 2],
    [3, 6],
  ].map(([trays, packs]) => [
    trays + " trays. Each tray has " + packs + " packs and one spare.",
    "Display the total number of packs and spares on the cart.",
    String(trays * (packs + 1)),
  ]),
  lab7: [
    [12, 3],
    [18, 6],
    [14, 2],
  ].map(([a, b]) => [
    'Message "Start" · Divide ' + a + " by " + b,
    "Repair the script. Display the message, then the division result on a separate line as a decimal.",
    "Start\n" + (a / b).toFixed(1),
    'print("Start"\nprint(' + a + " / 0)",
  ]),
  lab8: [
    ["West", 18, 9, 2],
    ["South", 19, 6, 3],
    ["East", 23, 9, 2],
  ].map(([unit, total, occupied, blocked]) => [
    "Unit " +
      unit +
      " · " +
      total +
      " staffed, " +
      occupied +
      " occupied, " +
      blocked +
      " blocked",
    "Display the unit label first, including the word Unit. On the next line display the number of spaces still available.",
    "Unit " +
      unit +
      "\n" +
      (Number(total) - Number(occupied) - Number(blocked)),
  ]),
};

// Keep assessment focused on the visible result. The lesson and the
// optional coaching still teach a particular implementation technique.
const goals: Record<string, string> = {
  lab9: "Two more spaces open, then one closes. Display the resulting room count.",
  lab10:
    "The text raw represents a whole number. Add three to its numeric value and display the result. Leading zeroes are valid.",
  lab11: "Display the word Open, one space and the supplied number.",
  lab12:
    "Display a Python Boolean indicating whether capacity is at least five.",
  lab13: "Display Standby when waiting is zero and Queue when it is positive.",
  lab17:
    "Display the remaining spaces after subtracting used from limit, even if the result is negative.",
  lab18:
    "Display the sum of the strictly positive numbers in changes, once. An empty list has total zero.",
  lab19: "Display the sum of the integers from 1 through n, including n.",
  lab20:
    "Each pass handles up to two pending items. Display how many passes it takes to finish.",
  lab21:
    "Display the number of distinct call IDs that repeat. Count each repeating ID only once.",
  lab22:
    "Read roster.txt and display the number of nonblank lines. Ignore lines containing only whitespace.",
  lab24:
    "If raw represents an integer, display twice its value. Otherwise display REVIEW.",
  lab25:
    "Two units start with counts a and b. Increase only the first count by one and display both counts separated by one space.",
  lab26:
    "A box holds four items. Display the number of boxes needed, including any partly filled box.",
  lab27: "Display the number of items in the supplied labels.",
};
const caseKey = (n: Entry) => "draft.case." + n.id;
function index(n: Entry, log: Log) {
  const i = log[caseKey(n)]?.value;
  return Number.isSafeInteger(i) && i >= 0 ? i : 0;
}
export function beginCase(
  n: Entry,
  log: Log,
  save: (key: string, v: number) => void,
) {
  if (
    !n.warm &&
    !n.native &&
    !n.practical &&
    !(n.skill && (n.part === "break" || n.part === "implement"))
  )
    return;
  if (
    log["draft.pass." + n.id]?.value?.code !== undefined &&
    !log["pass." + n.id]
  )
    return;
  const count = n.warm
    ? (scripts[n.warm.key]?.length ?? n.warm.tests.length)
    : candidateInputs(n).length;
  const next =
    log[caseKey(n)] || log["pass." + n.id] ? (index(n, log) + 1) % count : 0;
  save(caseKey(n), next);
}
export function warmFor(n: Entry, log: Log): Warm {
  const w = n.warm!;
  const i = index(n, log),
    variants = scripts[w.key];
  if (variants) {
    const [, task, answer, starter = ""] = variants[i % variants.length];
    const hint =
      w.key === "lab1"
        ? "Check the capital letter and the space between the words."
        : w.key === "lab5"
          ? "Work out what belongs on one tray before you count all the trays."
          : w.hint;
    return { ...w, task, hint, starter, tests: [[{}, answer]] };
  }
  return {
    ...w,
    task: goals[w.key] ?? w.task,
    hint:
      w.key === "lab27"
        ? "Compare the number of labels with the number of characters in each label. Which count is needed here?"
        : w.hint,
    tests: [w.tests[i % w.tests.length]],
  };
}

// Pick a concrete nonempty demonstration of the contract. For repairs,
// pick a witness to the actual defect, not a case the starter already passes.
function candidateInputs(n: Entry): Case[] {
  const problem = (n.skill ?? n.native ?? n.practical)!;
  const tests = problem.tests;
  if (n.skill) return n.skill.wrong.map((i) => tests[i]);
  if (n.native?.advanced) return n.native.wrong.map((i) => tests[i]);
  const example =
    tests.find(
      ([x, y]) =>
        JSON.stringify(x).length > 5 &&
        y !== null &&
        JSON.stringify(y) !== "[]",
    ) ?? tests[0];
  return [example, ...tests.filter((row) => row !== example)];
}
export function focalCase(n: Entry, log: Log = {}): Case {
  const options = candidateInputs(n);
  // A recording must check the same input as the saved implementation.
  const prior =
    n.part === "field"
      ? log["pass." + n.id.replace(/-field$/, "-implement")]?.value?.variant
      : n.part === "test"
        ? log["pass." + n.id.replace(/-test$/, "-break")]?.value?.variant
        : undefined;
  const position =
    Number.isSafeInteger(prior) && prior >= 0 ? prior : index(n, log);
  return options[position % options.length];
}
export function selectedVariant(n: Entry, log: Log) {
  return index(n, log);
}
export function lessonTests(n: Entry, log: Log): Case[] {
  return [focalCase(n, log)];
}
export function challengeInput(n: Entry, log: Log): string {
  if (n.warm) {
    const w = warmFor(n, log),
      variants = scripts[w.key];
    if (variants) return variants[index(n, log) % variants.length][0];
    return Object.entries(w.tests[0][0])
      .map(
        ([k, v]) =>
          (k === "file_contents" ? "roster.txt contents" : k) +
          " = " +
          python(v),
      )
      .join("\n");
  }
  if (n.skill && n.part === "trace") return n.skill.demo;
  if (n.skill && n.part === "break")
    return n.skill.bad + "\n\nsolve(" + python(focalCase(n, log)[0]) + ")";
  if (n.skill || n.native || n.practical) {
    const [x] = focalCase(n, log);
    if (n.native?.lang === "SQL") return JSON.stringify(x);
    const literal =
      n.native && n.native.lang !== "Python" ? JSON.stringify(x) : python(x);
    return (n.part === "test" ? "candidate" : "solve") + "(" + literal + ")";
  }
  return "";
}
export function challengeGoal(n: Entry, log: Log): string {
  if (n.warm) return warmFor(n, log).task;
  if (n.skill) {
    if (n.part === "trace")
      return "Follow each operation in the program and work out what Python displays.";
    const action =
      n.part === "break"
        ? "Trace the failing call and repair this implementation."
        : n.part === "test"
          ? "Write a test that catches the defect on the supplied input."
          : n.part === "field"
            ? "Check your saved function on this input and record what you observed."
            : "Implement solve(x) for the stated rule.";
    return action + " " + n.skill.task;
  }
  return n.native?.task ?? n.practical?.task ?? "";
}

type Prompt = [question: string, correct: string, contrast: string];
const scriptPrompts: Record<string, Prompt> = {
  lab1: [
    "What job do quotation marks do here?",
    "Mark the beginning and end of the message",
    "Put extra marks around the displayed message",
  ],
  lab3: [
    "What should separate the messages on screen?",
    "A line break",
    "A space on one line",
  ],
  lab4: [
    "How should Python treat the hash mark in the room label?",
    "Keep it as part of the text",
    "Start a comment at that position",
  ],
  lab5: [
    "How often does the spare count toward the total?",
    "Once per tray",
    "Once for the whole cart",
  ],
  lab7: [
    "When can Python start running the first line?",
    "After the entire script parses",
    "Before it reads the next line",
  ],
  lab8: [
    "What do the blocked spaces represent?",
    "Staffed spaces that cannot be used",
    "Extra spaces beyond the staffed total",
  ],
  lab9: [
    "What does rooms contain before the script starts?",
    "The starting count",
    "The count after both changes",
  ],
  lab10: [
    "What kind of addition is needed?",
    "Increase a numeric count",
    "Join two pieces of text",
  ],
  lab11: [
    "What changes when the input changes?",
    "The count in the label",
    "The word introducing the count",
  ],
  lab12: [
    "How should a count exactly at the threshold be treated?",
    "It meets the minimum",
    "It falls short of the minimum",
  ],
  lab13: [
    "What distinguishes the two possible routes?",
    "Whether anyone is waiting",
    "Whether the waiting count is even",
  ],
  lab14: [
    "Which order does the display require?",
    "Last entry before first",
    "First entry before last",
  ],
  lab15: [
    "Which information should the total ignore?",
    "The middle field",
    "The last field",
  ],
  lab16: [
    "What does a stored count of zero mean?",
    "There is an observed count",
    "The key is missing",
  ],
  lab17: [
    "What should another caller receive from remaining?",
    "A numeric return value",
    "A label written to the screen",
  ],
  lab18: [
    "Which entries contribute to the total?",
    "Only positive changes",
    "Every nonzero change",
  ],
  lab19: [
    "What should happen at the upper boundary?",
    "Include the supplied number",
    "Stop before the supplied number",
  ],
  lab20: [
    "How should the final unpaired item be handled?",
    "Count its partial pass",
    "Discard it because it has no partner",
  ],
  lab21: [
    "An ID occurs four times. How should it contribute?",
    "As one repeating ID",
    "As three duplicate arrivals",
  ],
  lab22: [
    "What should happen to a line containing only spaces?",
    "Exclude the line",
    "Count the line as a record",
  ],
  lab23: [
    "What must the final file preserve?",
    "All previous entries in order",
    "Only the latest entry",
  ],
  lab24: [
    "Where should failed conversions be handled?",
    "On a separate error path",
    "As a valid numeric zero",
  ],
  lab25: [
    "Which count should change when the first object is updated?",
    "Only the first object's count",
    "Both counts in the class",
  ],
  lab26: [
    "What if the last box is only partly filled?",
    "Count that box",
    "Drop the remainder",
  ],
  lab27: [
    "What should the function give its caller?",
    "A number of items",
    "The original list of labels",
  ],
};
function tracePrompt(code: string): Prompt {
  if (/\blen\(/.test(code))
    return [
      "What does len measure in this program?",
      "How many items are present",
      "The sum of the items",
    ];
  if (/\.get\(/.test(code))
    return [
      "What can a mapping's get call do when a key is absent?",
      "Supply a fallback value",
      "Insert a permanent entry automatically",
    ];
  if (/\bsorted\(/.test(code))
    return [
      "How does sorted affect the original collection?",
      "It produces a new ordered list",
      "It rearranges the original collection in place",
    ];
  if (/\brange\(/.test(code))
    return [
      "What happens at the stop value of range?",
      "Iteration stops before that value",
      "Iteration includes that value",
    ];
  if (/\bset\(/.test(code))
    return [
      "What does converting a collection to a set do to repeated items?",
      "Keep one copy of each distinct item",
      "Preserve every occurrence",
    ];
  if (/\.split\(/.test(code))
    return [
      "What does splitting a string produce?",
      "A list of text fragments",
      "One concatenated string",
    ];
  if (/\.append\(/.test(code))
    return [
      "Which end of a list does append change?",
      "The end after the last item",
      "The beginning before the first item",
    ];
  if (/\.count\(/.test(code))
    return [
      "Which property does count measure?",
      "The number of matching occurrences",
      "The position of the first occurrence",
    ];
  if (/\bsum\(/.test(code))
    return [
      "What does sum combine?",
      "The values of the supplied items",
      "Their positions in the input",
    ];
  if (/\b(?:any|all)\(/.test(code))
    return [
      "What kind of value does this logical check produce?",
      "A Boolean",
      "A count of every matching item",
    ];
  if (/\/\//.test(code))
    return [
      "What does the double slash compute?",
      "A quotient rounded down",
      "The remainder of division",
    ];
  if (code.includes("%"))
    return [
      "What does the percent operator on two integers compute?",
      "The remainder after division",
      "The whole quotient",
    ];
  if (/\bfor\b/.test(code))
    return [
      "What does the loop variable take on?",
      "Each value from the iterable in turn",
      "The entire iterable on every iteration",
    ];
  if (/==|!=|<=|>=/.test(code))
    return [
      "What is the purpose of the comparison?",
      "Test whether the relation holds",
      "Assign one value to another",
    ];
  const statement = code
    .split("\n")
    .find((line) => /^[a-zA-Z_]\w*\s*=(?!=)/.test(line));
  if (statement)
    return [
      "What does the assignment to " + statement.split("=")[0].trim() + " do?",
      "Bind a name to a value for later use",
      "Automatically display the assigned value",
    ];
  return [
    "What determines the visible output of this script?",
    "The expressions passed to print",
    "Every expression evaluated by Python",
  ];
}
function inputPrompt(x: any, lang: string): Prompt {
  if (lang === "SQL") {
    const first = Object.keys(x)[0];
    return [
      "What does each inner list under " + first + " represent?",
      "One row in schema column order",
      "A whole column across every row",
    ];
  }
  if (Array.isArray(x)) {
    const nested = x.find(Array.isArray);
    if (nested)
      return [
        "How is this input structured?",
        "At least one item contains a collection of its own",
        "Every top-level item is a scalar",
      ];
    if (!x.length)
      return [
        "How should this empty collection be handled?",
        "As a value supplied to the function",
        "As an omitted argument",
      ];
    if (x.some((item) => typeof item === "string"))
      return [
        "How does the text reach the function?",
        "Inside a collection passed as one argument",
        "As a series of separate arguments",
      ];
    if (x.some((item) => typeof item === "boolean"))
      return [
        "What kind of information does the input contain?",
        "Logical flags",
        "Only text labels",
      ];
    return [
      "How many arguments does this call pass?",
      "One collection containing the values",
      "A separate argument for each value",
    ];
  }
  if (x === null)
    return [
      "How should this missing value reach the function?",
      "As an explicit value",
      "By omitting the argument entirely",
    ];
  if (typeof x === "object")
    return [
      "How are the fields in this record identified?",
      "By their keys",
      "By the number of lines in the displayed record",
    ];
  if (typeof x === "string")
    return [
      "How is the argument supplied?",
      "One text value",
      "One argument per character",
    ];
  return [
    "What does the function receive initially?",
    "A numeric argument",
    "A sequence of digit characters",
  ];
}

// The named positions in a contract describe its argument, never its answer.
// Prefer that vocabulary to a generic question about arrays and objects.
function fields(task: string, x: unknown): Prompt | undefined {
  const names = task
    .match(/\bx (?:is|contains|has the form) \[([\w, -]+)\]/i)?.[1]
    .split(",")
    .map((v) => v.trim());
  if (
    !names ||
    names.length < 2 ||
    !Array.isArray(x) ||
    x.length !== names.length ||
    new Set(names).size !== names.length
  )
    return;
  return [
    "Which position in the input represents " + names[0] + "?",
    "The first item",
    "The last item",
  ];
}
function resultForm(x: unknown) {
  return Array.isArray(x)
    ? "a list"
    : x === null
      ? ""
      : typeof x === "boolean"
        ? "a Boolean"
        : typeof x === "number"
          ? "a number"
          : typeof x === "string"
            ? "text"
            : "a dictionary";
}
function skillPrompt(n: Entry, log: Log): Prompt {
  const s = n.skill!;
  const [x] = focalCase(n, log);
  if (n.part === "break") {
    const probe = tracePrompt(s.bad);
    if (!probe[0].includes("visible output")) return probe;
    return (
      fields(s.task, x) ?? [
        "What should you compare on this call to solve?",
        "The value it returns and the stated rule",
        "Only the results of two different calls",
      ]
    );
  }
  if (n.part === "test") {
    const forms = new Set(s.tests.map(([, y]) => resultForm(y)));
    const [kind] = forms;
    if (forms.size === 1 && kind)
      return [
        "Which type of result should your assertion compare for “" +
          s.title +
          "”?",
        kind,
        kind === "text" ? "a list" : "text",
      ];
    return (
      fields(s.task, x) ?? [
        "How should the test behave on this call?",
        "Accept the correct result and reject the faulty result",
        "Reject both implementations whenever their code differs",
      ]
    );
  }
  if (n.part === "field") {
    const prompt = inputPrompt(x, "Python");
    return [
      "For a repeatable comparison, check the supplied call. " + prompt[0],
      prompt[1],
      prompt[2],
    ];
  }
  return fields(s.task, x) ?? inputPrompt(x, "Python");
}
const nativePrompts: Record<string, Prompt> = {
  "sql-lab-filter": [
    "Which jobs need to be considered for the queue?",
    "Entries matching both the status and time criteria",
    "All rows regardless of status",
  ],
  "sql-lab-group": [
    "How does a missing minutes value affect counts?",
    "It can contribute to the row count but not a known-value count",
    "It removes the row entirely",
  ],
  "sql-lab-retain": [
    "What happens to a room without open jobs?",
    "Keep its room record",
    "Drop it from the report",
  ],
  "sql-lab-absence": [
    "Does a job with no room prove any room has work?",
    "No room can be identified from that row",
    "Every room must have a job",
  ],
  "sql-lab-rank": [
    "Which rows compete for a single result?",
    "Jobs assigned to the same room",
    "All jobs in the whole dataset",
  ],
  "sql-lab-window": [
    "What defines the relevant predecessor?",
    "The prior job within that room",
    "The prior job across all rooms",
  ],
  "sql-lab-rollup": [
    "Why can a join inflate a room count?",
    "A room may contribute multiple jobs",
    "The same zone can have different names",
  ],
  "wasm-abi": [
    "What must the compiled function expose?",
    "A callable export with the requested integer behavior",
    "Only the source text of the module",
  ],
  "wasm-vector": [
    "How should the lanes be paired?",
    "By corresponding position",
    "By sorting each vector first",
  ],
  "trace-self": [
    "How should overlapping child time contribute?",
    "Each covered instant counts once",
    "Shared time counts once per child",
  ],
  "lower-ir": [
    "Which part of the expression must evaluation preserve?",
    "Left-to-right association",
    "Descending order of constants",
  ],
  "k8s-spread": [
    "When is the reference minimum measured?",
    "Before adding the proposed pod",
    "After redistributing every workload",
  ],
  "crdt-delta": [
    "What does a state vector describe?",
    "The updates already known at a replica",
    "The order of visible characters alone",
  ],
  "crdt-undo": [
    "Whose changes should undo reverse?",
    "The local collaborator's edit",
    "All collaborators' edits",
  ],
  "joint-consensus": [
    "How should overlapping memberships be evaluated?",
    "Check the majority in each configuration",
    "Count one majority on the union",
  ],
  "stream-corrections": [
    "What determines whether a late correction is accepted?",
    "The watermark relative to the window deadline",
    "Only the position of the event in the list",
  ],
  autodiff: [
    "Which rate of change is being requested?",
    "The change in the first derivative",
    "Only the change in the original objective",
  ],
  optimize: [
    "What should stay comparable across training steps?",
    "The objective used to measure loss",
    "The weight being learned",
  ],
  federated: [
    "Why can two worker updates have different influence?",
    "They may represent different numbers of observations",
    "They must always count equally",
  ],
  "integrated-gradients": [
    "What does completeness compare?",
    "Combined contributions and the change in model output",
    "Just the number of features",
  ],
  "causal-attention": [
    "Which tokens are allowed to contribute?",
    "The current and preceding tokens",
    "All tokens including future ones",
  ],
  "kv-cache": [
    "What should cached decoding reproduce?",
    "The corresponding full-attention results",
    "Only the shape of the cached arrays",
  ],
  rotary: [
    "What should a rotation preserve?",
    "The length of the feature pair",
    "Each coordinate independently",
  ],
  "graph-convolution": [
    "What does a self-loop let a node contribute?",
    "Its own features",
    "Only its neighbors’ features",
  ],
  "lora-train": [
    "What must remain frozen while training the adapter?",
    "The original base weights",
    "All adapter factors",
  ],
  "online-softmax": [
    "What happens to previous contributions when the running maximum rises?",
    "Their scale needs to stay consistent with the new maximum",
    "The earlier values can be ignored",
  ],
  "diffusion-recovery": [
    "What is the target of the recovery step?",
    "The original clean sample",
    "The noise term alone",
  ],
  preference: [
    "What anchors the preference comparison?",
    "The corresponding reference-model scores",
    "The number of input tokens",
  ],
  "retrieval-rank": [
    "What distinguishes cosine similarity from an unscaled dot product?",
    "It accounts for vector lengths",
    "It always favors longer documents",
  ],
  "agent-replay": [
    "What happens to the identity of a completed call?",
    "The ID remains part of the history",
    "The ID becomes available for reuse",
  ],
  "study-leakage": [
    "Which identity matters across sites?",
    "The global identifier",
    "Only the local site number",
  ],
  "replication-synthesis": [
    "Why can independent estimates have different weights?",
    "Their precision can differ",
    "Only their order differs",
  ],
  "ablation-defense": [
    "What would an interaction tell you?",
    "The effect of one component depends on the other",
    "The two components always act independently",
  ],
  "release-review": [
    "What gives meaning to an error count?",
    "The volume of requests it represents",
    "Only the time of the last failure",
  ],
};
export function specialInterpret(n: Entry, log: Log) {
  let prompt: Prompt;
  if (n.warm) prompt = scriptPrompts[n.warm.key];
  else if (n.skill && n.part === "trace")
    prompt = tracePrompt(challengeInput(n, log));
  else if (n.skill) prompt = skillPrompt(n, log);
  else if (n.native || n.practical) {
    const [x] = focalCase(n, log);
    const concrete = n.native && nativePrompts[n.native.key];
    prompt =
      concrete ??
      fields((n.native ?? n.practical)!.task, x) ??
      inputPrompt(x, n.native?.lang ?? "Python");
  } else throw Error("Expected a programming lesson");
  const [question, correct, contrast] = prompt;
  return { question, correct, contrast };
}
