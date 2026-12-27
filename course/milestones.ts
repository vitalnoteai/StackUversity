import type { Node } from "./engine";
import { kickoff } from "./build-start.ts";
const practice: Record<string, [string, string]> = {
  "1": [
    "Run one valid line in the terminal. Trace how the ledger changes after each field. Only write the log after validating the entire line.",
    "Try a good first field followed by a missing one. Check that no partial update reaches the log. Document how to run the program from an empty folder.",
  ],
  "2": [
    "Compare a change list with its reversed order. Confirm duplicates never increase the count. Set a breakpoint before deciding whether a path counts.",
    "Commit your fix on a separate branch. Reopen a fresh shell and reproduce the result. Save the local history and write what a reviewer should inspect.",
  ],
  "3": [
    "Draw one edge in both directions. Encode a canonical representation so the same connection cannot occupy two slots.",
    "Check the edge count and vertex degrees independently. Make the tests cover a repeated link, a self-link and two disconnected components.",
  ],
  "4": [
    "Follow the search queue by hand for one direct link and one two-hop route. Mark each location when adding it to the queue.",
    "Create a cycle and an unreachable destination. Compare the program with the hand trace and document the cost in vertices and edges.",
  ],
  "4c": [
    "Give each action a stable ID. Check capacity, duplicate arrivals and releases after every event. Save a trace of the first failure.",
    "Replay the log and compare final states. Record the benchmark size, elapsed time and worst observed queue. Explain why the capacity invariant survives each transition.",
  ],
  "5": [
    "Trace the least significant bit for 0, 1 and a value with several bits set. Compile with warnings enabled, then test the accepted range.",
    "Try negative, nonnumeric and out-of-range strings. Verify how you detect incomplete conversion. Include the exact compiler command with the evidence.",
  ],
  "6": [
    "Send a request from a local client and record the path, status and decision. Bind only to loopback. Keep classification separate from socket code.",
    "Try a missing path and a temporary failure. Confirm retries are bounded and the server closes cleanly. Explain what your trace does and does not demonstrate.",
  ],
  "7": [
    "Insert two rows sharing one label. Compare a filtered count by hand. Add an index, capture a query plan and explain the chosen scan.",
    "Rehearse a schema change on a disposable database. Restore a backup into another empty database and compare its values with the saved source.",
  ],
  "8": [
    "Write a pure filter and use it in both your page and the command-line adapter. Verify matching, mixed and empty result states.",
    "Navigate every control by keyboard and inspect the accessible names. Record how a user learns the count changed without relying on color.",
  ],
  "9": [
    "Send one synthetic event twice through the test client. Compare stored rows, accepted counts and duplicate counts before adding concurrency.",
    "Simulate a saved request whose response was lost. Retry the same ID and verify it changes the durable state once. Include the database assertion in a test.",
  ],
  "10": [
    "Use a table of passing, partial and empty test suites. Verify your decision function and CLI agree on every row.",
    "Exercise the same rule through the browser. Refactor only after capturing the baseline and record which tests protect the change.",
  ],
  "11": [
    "Print tokens and the parsed tree for an expression with two operators. Compare it to the tree you drew including precedence.",
    "Try missing operands, extra tokens and nested parentheses. Ensure malformed input is rejected before evaluation. Keep test data separate from executable code.",
  ],
  "11c": [
    "Send an event twice through your whole stack. Verify the event history, current count and screen agree after retries and an interrupted worker.",
    "Simulate concurrent submissions and a restore. Re-run a keyboard-only task. Document the first bottleneck and how to reproduce the failure.",
  ],
  "12": [
    "Write an actor × operation table first. Turn each cell into a policy test and add actors with unknown or missing roles.",
    "Review what a denied request writes to logs. Exclude private content, document retention and test the policy without real credentials or records.",
  ],
  "13": [
    "Measure the difference between requested and ready copies during a local rollout. Record how the health check reflects a deliberately unavailable replica.",
    "Restore the previous local image. Document the detection time, recovery time and final count. Inspect the plan and CI configuration without deploying cloud infrastructure.",
  ],
  "14": [
    "Run the same recorded event sequence twice. Compare a majority partition to a minority one while keeping the member count fixed.",
    "Introduce delayed replies, then a lost acknowledgment. Record retries, stale reads and cost per successful operation. State which consensus guarantees your model omits.",
  ],
  "15": [
    "Load two fictional assignments for one device in arrival order. Compare the current row with the relationship in your graph.",
    "Run the same count using SQL and SPARQL. Investigate any discrepancy before accepting results. Include duplicates and a device that moved.",
  ],
  "16": [
    "Calculate one derivative and update by hand. Compare it with a numerical approximation over multiple step sizes in your notebook.",
    "Plot three learning rates with identical starting points. Restart and run the notebook in order. Explain any divergence or oscillation in the report.",
  ],
  "17": [
    "Split on the group identifier before computing feature statistics. Compare train and test IDs for overlap, then fit one simple baseline.",
    "Report errors separately for each held-out group and check all denominator edge cases. Sketch an alternative causal explanation for an apparent association.",
  ],
  "18": [
    "Plot a few synthetic signals and verify labels before training. Compare the model’s parameter count with a hand calculation.",
    "Run three seeds against the same held-out data. Stratify errors by noise and compare with the baseline. Reload saved weights and verify a fixed prediction.",
  ],
  "19": [
    "Start with a fixture and two documents that disagree. Record which text is retrieved and check whether the system cites sufficient evidence or abstains.",
    "Try a prohibited action and a query with no supporting passage. Inspect tool calls and outputs separately. Document a failure that the evaluator still misses.",
  ],
  "20": [
    "Write the requirement and your independent failing test before reading the proposed fix. Capture an isolated change with no access to deployment credentials.",
    "Verify the exact reviewed revision. Change only the revision ID and check that approval no longer applies. Preserve the before and after evidence.",
  ],
  "20c": [
    "Follow one synthetic event through ingestion, retrieval and a read-only tool. Confirm access is checked before any evidence leaves the application.",
    "Compare models on frozen data, stop one simulated replica and restore a backup. Record the fallback behavior and have a reviewer inspect the proposed repair.",
  ],
  "21": [
    "Define the unit of analysis and a matched pair. Compute one effect manually, then check your analysis notebook against that pair.",
    "Restart from a clean environment and re-run recorded seeds. Report uncertainty and retain failed runs. Identify any deviation from your original protocol.",
  ],
  "22": [
    "Transcribe the target cells independently, then recover the measurements and means from the pinned dataset. Keep the original precision until comparing.",
    "Record absolute discrepancies and the largest one. Separately save the five test-fold counts and aggregate them. Ask another person to rerun the scripts from your notes.",
  ],
  "23": [
    "Build the baseline before the candidate. Freeze the study plan and compare both on matched trials. Remove a component to test the proposed explanation.",
    "Connect every major claim to saved evidence. Record failed hypotheses and remaining uncertainty. Arrange an independent defense and document the objections and revisions.",
  ],
  "24": [
    "For each case study identify your contribution, the tested problem and the evidence. Include a reproducible input and a failure boundary.",
    "Have another reader try the quick start. Revise it from their feedback. Save your contribution patch, technical decision and mock interview reflections.",
  ],
  "24c": [
    "Follow one claim from the written study through its code, tests, user interface and released version. Rehearse a failure and demonstrate rollback locally.",
    "Have an independent reviewer reproduce the result and challenge the limits. Capture unresolved risks, a release decision and the changes made after the defense.",
  ],
};
export function milestones(n: Node) {
  const key = String(n.si + 1) + (n.kind === "cap" ? "c" : "");
  return [kickoff(n), ...practice[key]];
}
