import type { Node } from "./engine.ts";
// A reviewer changes the inputs, timing or constraints and observes the learner respond.
const stations: Record<string, string> = {
  "1": "Ask the learner to accept whitespace around signed changes while rejecting an empty item. Add an input containing one bad value after several good ones. Restart the program and verify no partial log entry was written.",
  "2": "Introduce a rename, a path containing spaces and a second copy of an existing path. Ask for a regression test, the smallest reviewable change and a demonstration in a clean checkout with a new environment.",
  "3": "Change the graph specification to include isolated vertices in a separate roster. Ask for a proof that the new counts survive endpoint reversal and repeated edges. Challenge the claim with a self-loop.",
  "4": "Close a previously important link while two shortest routes tie. Ask for a deterministic tie breaker, a disconnected-case test and the effect on time and memory. Compare with an independent hand trace.",
  "4c": "Reduce capacity during a burst, duplicate an arrival and replay a departure after recovery. Have the learner define the invariant for queued and active IDs, reproduce a violation and prove the repair survives a restart.",
  "5": "Extend the counter from a byte to an unsigned 16-bit input. Probe both ends, a negative number, trailing junk and an out-of-range value. Inspect compiler warnings and ask the learner to justify the chosen representation.",
  "6": "Use a local stub that delays a response beyond the deadline and another that sends a temporary unavailable status. Require a bounded retry plan, a trace and an explanation of which requests are safe to replay.",
  "7": "Repeat one import during a failed migration on a disposable copy. Ask for a constraint or transaction that prevents partial duplicates. Compare the execution plan on realistic synthetic volume and restore a backup to a clean database.",
  "8": "Hand the learner a filter state with no results and then add a live update. Observe the board at a narrow width with keyboard alone. Require focus recovery, an announced result and an integration test that catches a stale count.",
  "9": "Simulate a committed write followed by a lost response. Repeat the same event concurrently, then reuse its key with a different payload. Inspect the durable rows and worker effects after restart.",
  "10": "Add a required check that occasionally times out. Have the learner clarify the requirement, write a failing acceptance test and refactor the shared release policy. Verify the UI and decision function agree on unknown results.",
  "11": "Add left-associative subtraction. Ask for a grammar change and tree diagrams for two expressions that differ only in parentheses. Reject trailing input with a useful location and test deeply nested expressions within a stated limit.",
  "11c":
    "Drop the client connection after the database commit and retry from a second client. Require exactly one observable action, a consistent accessible history and an integration test spanning the UI, API, worker and database.",
  "12": "Revoke an editor role during a session in the synthetic app. Confirm the next write is denied and the audit trail explains the decision without storing sensitive input. Ask which layer owns enforcement and which risks remain.",
  "13": "On an isolated local cluster, make the new version fail readiness. Have the learner locate the symptom in telemetry, stop the rollout, recover the previous healthy release and show the monitoring signal returning to baseline.",
  "14": "In the simulator, delay the leader and lose an acknowledgment during a partition. Ask the learner to predict visible results, reconcile a replay and quantify the effect of an extra replica on cost, latency and consistency.",
  "15": "Deliver a late event and a duplicate with conflicting room assignments. Ask for an explicit event-time policy, provenance and reconciliation between the warehouse query and graph traversal after replay.",
  "16": "Rescale the objective by a factor supplied at review time. Predict how the stable learning rate changes, confirm with finite differences, and show a run that diverges. Require an explanation of sensitivity to numerical precision.",
  "17": "Reveal that two nominal units refer to the same source. Ask the learner to rebuild the split without leakage, refit preprocessing, compare against a baseline and report uncertainty for the smallest held-out subgroup.",
  "18": "Change signal amplitude and noise at evaluation time. Ask the learner to predict where the model fails, rerun a fixed-seed baseline and isolate a single architectural choice with a controlled ablation. Check that the held-out split remains untouched.",
  "19": "Withdraw the document supporting an answer and introduce two conflicting synthetic sources. Demonstrate abstention or an explicit conflict report. Evaluate citations, retrieval recall, response time and side-effect boundaries on new queries.",
  "20": "Give a local patch that meets the visible example while silently changing a second requirement. Require an independent failing test, a precise review comment, a narrowed change request and a clean rerun with the original behavior preserved.",
  "20c":
    "Replay a duplicate event after an index update and withdraw a cited source. Trace provenance through the pipeline, graph, model and answer. Report uncertainty, resource use and a rollback decision against a baseline.",
  "21": "Introduce a second hardware block with an unfavorable result. Ask for the estimand and a paired analysis preserving dependence. Have the learner separate preregistered analysis from exploration and explain what changes the conclusion.",
  "22": "Use a different seeded row order and compare the raw dataset with the archived table. Have the learner independently reproduce a disputed cell, localize any discrepancy and report its effect without rewriting the success criterion.",
  "23": "Choose the strongest claim in the dissertation. Ask for a competing explanation, a discriminating experiment and a live rerun of one central figure from raw inputs. Require a defensible novelty statement and a response to a negative result.",
  "24": "Have another engineer follow one portfolio quick start and file a realistic maintenance issue. Observe technical triage, a small change, test evidence, reviewer response and an explanation for a nontechnical stakeholder.",
  "24c":
    "Change a user constraint after a clean installation and remove one upstream data source. Trace one research claim to code, accessible UI and deployed behavior. Require a recovery demonstration, evidence-based release decision and live defense of what remains unproven.",
};
export const station = (n: Node) =>
  stations[String(n.si + 1) + (n.kind === "cap" ? "c" : "")];
export function validReport(v: any, project: string, revision: number) {
  const valid = (s: any, min: number, max: number) =>
    typeof s === "string" && s.trim().length >= min && s.length <= max;
  return (
    v?.project === project &&
    v.revision === revision &&
    Number.isSafeInteger(revision) &&
    ["pass", "revise"].includes(v.decision) &&
    valid(v.who, 2, 90) &&
    valid(v.role, 3, 140) &&
    v.attest === true &&
    Array.isArray(v.findings) &&
    v.findings.length === 4 &&
    new Set(
      v.findings.map((s: any) =>
        typeof s === "string" ? s.trim().toLowerCase() : "",
      ),
    ).size === 4 &&
    v.findings.every((s: any) => valid(s, 40, 1250))
  );
}
