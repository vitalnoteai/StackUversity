import type { Log } from "../course/engine";
import type { Entry } from "../course/stack";
import {
  challengeGoal,
  challengeInput,
  specialInterpret,
} from "../course/special-case";
import { drills } from "../course/flight";
import tickets from "../course/residency/tickets.json";
import projects from "../course/solutions.json";

type Probe = [question: string, correct: string, contrast: string];
const builds: Record<string, Probe> = {
  "1-project-0": [
    "Which observations belong in the range?",
    "The opening balance and every running balance",
    "Only the size of each transaction",
  ],
  "2-project-0": [
    "How should repeated paths contribute?",
    "Count each distinct Python path once",
    "Count each appearance in the input",
  ],
  "3-project-0": [
    "If two vertices share the maximum degree, what matters?",
    "Preserve both in the report",
    "Choose only the first one visited",
  ],
  "4-project-0": [
    "What makes this a route rather than a distance?",
    "It identifies the vertices along the way",
    "It reports only how many edges were used",
  ],
  "4-cap-0": [
    "Which order matters when a slot opens?",
    "The arrival order of the waiting IDs",
    "The alphabetical order of all dispatched IDs",
  ],
  "5-project-0": [
    "Which comparison measures changed bits?",
    "Compare corresponding bit positions",
    "Subtract the two totals of set bits",
  ],
  "6-project-0": [
    "What does the sequence of outcomes describe?",
    "Successive attempts on one request",
    "A batch of unrelated write requests",
  ],
  "7-project-0": [
    "What is the second list for?",
    "It identifies the requested pods",
    "It appends more visits to the database",
  ],
  "8-project-0": [
    "What does the word after SHOW specify?",
    "The status to filter by",
    "Another item to add to the list",
  ],
  "9-project-0": [
    "What does a repeated event identifier represent?",
    "A possible replay of a known request",
    "A new identity on every arrival",
  ],
  "10-project-0": [
    "When can the combined checks permit shipping?",
    "When every suite qualifies",
    "When any single suite qualifies",
  ],
  "11-project-0": [
    "What does the new output need to preserve?",
    "The structure of the parsed expression",
    "Only the final numeric value",
  ],
  "11-cap-0": [
    "What does the identifier after TRACE select?",
    "The bin whose state changes matter",
    "An extra event to process first",
  ],
  "12-project-0": [
    "Which counts describe records still in memory?",
    "The retained decisions",
    "Every historical decision including evictions",
  ],
  "13-project-0": [
    "What is needed to establish recovery?",
    "A later healthy reading after rollback",
    "Any earlier healthy reading",
  ],
  "14-project-0": [
    "Which population defines a majority?",
    "The configured membership",
    "Only the members that sent votes",
  ],
  "15-project-0": [
    "How should unrelated device records be handled?",
    "Validate them without adding them to this device's path",
    "Include their locations in the selected path",
  ],
  "16-project-0": [
    "What distinguishes reaching a tolerance from a fixed run?",
    "A stopping condition on progress",
    "An unconditional number of updates",
  ],
  "17-project-0": [
    "Which errors affect the F1 calculation?",
    "False positives and false negatives",
    "Only false positives",
  ],
  "18-project-0": [
    "How do widths define successive layers?",
    "Each adjacent pair describes one transition",
    "Every width connects directly to the last one",
  ],
  "19-project-0": [
    "What distinguishes a retrieval tie?",
    "Equal match counts",
    "Equal document lengths",
  ],
  "20-project-0": [
    "Which failure matters if several checks fail?",
    "The first in the specified priority order",
    "The last one encountered",
  ],
  "20-cap-0": [
    "What makes a replica majority strict?",
    "More than half of all replicas are live",
    "Exactly half is sufficient",
  ],
  "21-project-0": [
    "Which observations should be compared?",
    "The two times in each matched pair",
    "Arbitrarily sorted times from different pairs",
  ],
  "22-project-0": [
    "How should the omitted fold be treated?",
    "Exclude it from both the successes and total",
    "Keep it in the denominator",
  ],
  "23-project-0": [
    "What does an unsupported claim lack?",
    "A corresponding ID in the evidence set",
    "A second copy in the claims list",
  ],
  "24-project-0": [
    "What information does a manifest audit need?",
    "Which required fields are absent",
    "Only the total number of words",
  ],
  "24-cap-0": [
    "What should the release report preserve?",
    "Every failing stage",
    "Only the earliest blocker",
  ],
};
const deployment: Record<string, Probe> = {
  cli: [
    "How does a reservation affect availability?",
    "It consumes capacity",
    "It creates new capacity",
  ],
  desktop: [
    "When are both warehouses empty?",
    "Neither has positive stock left",
    "Either one has no stock left",
  ],
  static: [
    "What must a keyboard user be able to do?",
    "Reach and operate the filter",
    "Only scroll through the page",
  ],
  pwa: [
    "What should undo change?",
    "The effect of a previous edit",
    "The identity of the device",
  ],
  api: [
    "Why compare quantities on repeated IDs?",
    "Distinguish retries from conflicting requests",
    "Increase the total for every retry",
  ],
  container: [
    "What does a useful image health probe verify?",
    "The service and its required data are usable",
    "The image has a name",
  ],
  compose: [
    "What must a dependent service wait for?",
    "The dependency to become healthy",
    "Only the creation of its container",
  ],
  kubernetes: [
    "What should stay available during a rollout?",
    "Ready replicas that can serve traffic",
    "Only containers that have begun starting",
  ],
  vm: [
    "Why limit restarts?",
    "Bound failures during a persistent fault",
    "Guarantee that requests never repeat",
  ],
  lambda: [
    "How is a duplicate event identified?",
    "By the event identifier",
    "By its position in the array",
  ],
  edge: [
    "Which part of the URL identifies the requested endpoint?",
    "The path",
    "The order of the query parameters",
  ],
  batch: [
    "Should one malformed row discard its neighbors?",
    "Keep results for the valid rows",
    "Discard the whole batch",
  ],
  job: [
    "Which risk does a concurrency policy address?",
    "Overlapping scheduled runs",
    "The speed of a single instruction",
  ],
  queue: [
    "When does a replay require separate handling?",
    "When the same key carries a different payload",
    "When a fresh key arrives",
  ],
  db: [
    "What should happen to rows created before the migration?",
    "Retain their IDs and apply the default",
    "Drop them to make room for the new column",
  ],
  model: [
    "Why preserve the old prediction path?",
    "Existing clients still use it",
    "All clients have already migrated",
  ],
  retrieval: [
    "What does an equal top score tell you?",
    "The evidence does not select one clear winner",
    "The first stored item must be more reliable",
  ],
  pipeline: [
    "Why put packaging after the tests?",
    "So failed checks can block a release",
    "So every attempted build is published",
  ],
};
const ontology: Record<string, Probe> = {
  model: [
    "What belongs in the schema?",
    "Relationships between classes and properties",
    "A list of current room assignments",
  ],
  shapes: [
    "What does a missing required relationship mean for validation?",
    "The record fails the constraint",
    "A room should be guessed from its neighbors",
  ],
  devices: [
    "Why does the query receive a room binding?",
    "To restrict matches to the requested room",
    "To create a new room in the graph",
  ],
  chain: [
    "What is essential to an ordered property chain?",
    "The end of one relationship connects to the next",
    "The property names appear in alphabetical order",
  ],
  teams: [
    "How should multiple supported teams be treated?",
    "Return the distinct candidates",
    "Keep only the first match",
  ],
  guard: [
    "What could make an asserted assignment unsupported?",
    "No matching path for that device and team",
    "Its label contains multiple words",
  ],
  lineage: [
    "What connects a result to its inputs?",
    "The activity that generated the result",
    "The file name alone",
  ],
  audit: [
    "Why bind the selected result?",
    "To exclude inputs from unrelated activities",
    "To make all graph nodes equivalent",
  ],
  release: [
    "What should remain stable across versions?",
    "The identity of the ontology",
    "The identifier of every individual release",
  ],
};
const originals: Record<string, Probe> = {
  "4-invention": [
    "What must a useful boundary test do?",
    "Check the decision exactly where the rule changes",
    "Repeat the easiest ordinary input",
  ],
  "11-invention": [
    "What is an important retry guarantee?",
    "Repeating a request does not duplicate its effect",
    "A second attempt always creates a new record",
  ],
  "20-invention": [
    "Why separate evaluation data?",
    "Measure behavior on examples not used for fitting",
    "Improve scores by tuning to the final test",
  ],
  "24-invention": [
    "What belongs in a falsifiable proposal?",
    "An observation that would count against the claim",
    "Only outcomes supporting the preferred approach",
  ],
};

const work: Probe[][] = [
  [
    [
      "What should settle conflicting requests?",
      "An explicit decision tied to the incident and client needs",
      "Whichever message arrived most recently",
    ],
    [
      "What distinguishes a useful regression test?",
      "It rejects the fault and accepts a repair",
      "It fails on every implementation",
    ],
    [
      "What must a repair satisfy?",
      "The service contract and prior regression",
      "Only the visible example",
    ],
    [
      "What would make a rollback recommendation actionable?",
      "A measurable signal and a response",
      "A general promise to watch the release",
    ],
    [
      "What must the extension protect?",
      "Earlier clients as well as the new request",
      "Only the newest caller",
    ],
  ],
  [
    [
      "What evidence follows a delegated call?",
      "The caller and the implementation it reaches",
      "Two comments mentioning the same name",
    ],
    [
      "Which path matters in this execution trace?",
      "The actual dispatch when hooks are absent",
      "An unrelated hook registration",
    ],
    [
      "What should cross the language boundary unchanged?",
      "The relevant argument values and order",
      "The source filenames",
    ],
    [
      "What would establish a batched access path?",
      "A fetcher handing several indices to one operation",
      "One repeated scalar lookup",
    ],
    [
      "What connects the mode switch to dropout?",
      "A state flag read during execution",
      "The position of a file in the library",
    ],
    [
      "What matters when comparing distributed averages?",
      "Which group supplies the divisor",
      "The number of source files",
    ],
    [
      "Why distinguish a missing gradient from zero?",
      "A missing gradient may skip the update",
      "They always trigger identical updates",
    ],
    [
      "Which normalization path is under investigation?",
      "Ordinary batch normalization",
      "Only the synchronized implementation",
    ],
    [
      "What makes evaluation mode relevant here?",
      "It can change whether stochastic behavior runs",
      "It only changes the printed name",
    ],
    [
      "Where should a reproducibility trace end?",
      "At the operation applying the seed",
      "At a documentation reference",
    ],
  ],
  [
    [
      "How can a queue grow despite successful processing?",
      "Arrivals outpace completion",
      "Completions exceed arrivals",
    ],
    [
      "Which requests should demand estimates include?",
      "Original attempts and retries",
      "Only successful responses",
    ],
    [
      "What comparison isolates a canary issue?",
      "Old and new versions under similar load",
      "Only two periods without traffic",
    ],
    [
      "What must a failover target be able to do?",
      "Serve current data under the transferred load",
      "Only respond to the first health probe",
    ],
    [
      "What evidence would establish sustained recovery?",
      "Stable service through the next demand surge",
      "One improved reading before the surge",
    ],
    [
      "Which measurements belong together?",
      "Queue delay and use of compute capacity",
      "Only the number of models installed",
    ],
    [
      "Why probe a staged release?",
      "Observe behavior before widening traffic",
      "Replace validation with a version label",
    ],
  ],
  [
    [
      "Why check invocation bounds?",
      "The final group may contain unused lanes",
      "Every input exactly fills the last group",
    ],
    [
      "What affects each shard's contribution?",
      "How many observations it represents",
      "Only the worker's identifier",
    ],
    [
      "Why synchronize during a reduction?",
      "A later step reads earlier partial results",
      "The input labels must be sorted",
    ],
    [
      "What must recovery preserve?",
      "Each observation contributes exactly once",
      "Every retry adds another copy",
    ],
  ],
  [
    [
      "When should a useful effect be defined?",
      "Before observing the results",
      "After seeing which method wins",
    ],
    [
      "What makes a comparison fair?",
      "Apply both policies to matched workloads",
      "Choose easier jobs for the candidate",
    ],
    [
      "How can you check a frozen result?",
      "Repeat the original protocol and compare observations",
      "Replace seeds until the average looks similar",
    ],
    [
      "Why evaluate a shifted workload?",
      "Check whether a result holds in another setting",
      "Guarantee a better score",
    ],
    [
      "Which alternative should a defense address?",
      "A plausible competing explanation",
      "A claim unrelated to the measured effect",
    ],
    [
      "What does an independent investigator need?",
      "Inputs, procedure and executable evidence",
      "Only a summary of the conclusion",
    ],
  ],
  [
    [
      "What evidence should accompany the program?",
      "A reproducible check of the required behavior",
      "Only the number of lines written",
    ],
    [
      "What should a handoff enable?",
      "An independent rerun of the work",
      "A guess about the missing setup",
    ],
    [
      "What qualifies a model comparison?",
      "Evidence from appropriate evaluation inputs",
      "Only a training score",
    ],
    [
      "How can a recovery claim be supported?",
      "Measurements taken after the intervention",
      "Only a description of the intended operation",
    ],
    [
      "What makes a technical decision defensible?",
      "A tradeoff grounded in observed evidence",
      "An unsupported preference",
    ],
    [
      "What lets a reviewer challenge an experimental conclusion?",
      "The method, results and limitations",
      "A conclusion with no record of the trial",
    ],
  ],
];

export function interpretation(n: Entry, log: Log) {
  let task: string, input: string, probe: Probe;
  if (n.work) {
    const w = n.work;
    const ticket = tickets.find((t) => t.s === w.s);
    probe = work[w.lane][w.i];
    task = w.goal;
    input =
      w.lane === 0 && ticket
        ? ticket.service + "\n" + (w.i === 4 ? ticket.change : ticket.incident)
        : n.title;
  } else if (n.build) {
    const project = projects.find((p) => p.id === n.id)!;
    probe = builds[n.id];
    task = project.assignment;
    input = project.cases[0][0];
  } else if (n.independent) {
    probe = originals[n.id];
    task = n.independent.goal;
    input = n.independent.files.join(", ");
  } else if (n.deployment) {
    const d = n.deployment,
      drill = drills[d.key];
    probe = deployment[d.key];
    task = drill.goal;
    input = drill.file ?? drill.cases?.[0][0] ?? d.target;
  } else if (n.ontology) {
    probe = ontology[n.ontology.key];
    task = n.ontology.task;
    input = n.ontology.name;
  } else
    return {
      input: challengeInput(n, log),
      task: challengeGoal(n, log),
      ...specialInterpret(n, log),
    };
  const [question, correct, contrast] = probe;
  return { input, task, question, correct, contrast };
}
