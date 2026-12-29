import type { Objective } from "../program.ts";
import { guide } from "../guide.ts";
const checks: Record<string, string> = {
  t01: "Repeat from a clean environment. Identify a path, permission or installation assumption that could reverse the result. Give a recovery step that keeps the original files.",
  t02: "Trace the smallest change that alters the meaning. Mark the first token or value where the two interpretations diverge and show the corrected result.",
  t03: "Start with a fresh workspace. Identify the setting or file that must survive a restart. Show what a different developer would see if it were missing.",
  t04: "Give the smallest native expression or data fragment that distinguishes the cases. State its type and the exact output or diagnostic you would check.",
  t05: "Record the starting and ending revision or review state. Show which work is still private to the author and how to undo the change without discarding someone else’s edits.",
  t06: "Rebuild without a warm cache. Name a version, platform or input you would pin and show how to distinguish a stale artifact from a source error.",
  t07: "Write the shortest prompt and the supporting input. Remove one supporting fact and specify what the assistant should now decline to infer. Check its answer by hand.",
  t08: "Give the permitted files and a failing check before proposing a patch. Identify an out-of-scope edit and the test or diff that would expose it.",
  t09: "Trace a request from the visible control to the stored effect. Repeat it or use the wrong role. Specify which write must be absent and how to prove that.",
  t10: "Describe the first user-visible change. Repeat it with a slow update, keyboard input or a narrow viewport. Define what must remain usable.",
  t11: "Show a minimal request and expected response. Explain the state after a retry and name the observation that distinguishes a failed write from a lost response.",
  t12: "Write the starting rows and the expected final rows. Interleave a second reader or writer. Identify a constraint or transaction boundary that protects the result.",
  t13: "Interrupt the operation with a restart, resize or lost connection. Explain which state survives and what a returning user should see first.",
  t14: "Identify the affected design element and one dependent consumer. Propose a competing design and a small walkthrough that would favor one over the other.",
  t15: "Describe a defect your check catches and a different defect that would survive it. Supply one more input that separates the two.",
  t16: "Use fictional identifiers. Define the allowed action, an action that must be denied and a safe audit entry that records the decision without storing sensitive data.",
  t17: "Estimate the effect of doubling demand or losing one resource. State a capacity or cost limit and a reversible response. Keep the exercise local.",
  t18: "Choose the first signal that would expose the fault. Set a rollback threshold and show how a second signal would confirm recovery.",
  t19: "Keep a comparison group or held-out set separate. Compute the change and explain one source of bias that could survive your check.",
  t20: "Hold initialization and evaluation data fixed. Give a second training condition and predict how a learning curve would distinguish a real change from noise.",
  t21: "Show one grounded input and a failure case with missing evidence, a tool error or a context limit. Identify the boundary where the system should stop or escalate.",
  t22: "Provide a reference output and a controlled perturbation. Explain which quality measure should change and what defect it could still miss.",
  t23: "State the property being tested, construct a minimal counterexample and name the resource bound or model assumption that limits the claim.",
  t24: "Give the source or artifact identifier, revision and reproduction step. State which conclusion must be narrowed if that evidence cannot be reproduced.",
  x01: "Draft a prompt that makes the evidence checkable. Introduce a conflicting fact. Specify the answer change and what uncertainty should remain visible.",
  x02: "Write the smallest work order, verification command and rejection condition. Explain why a superficially passing patch could still violate scope.",
  x03: "Trace the affected commit, index or branch through the operation. Give a recovery sequence and one comparison proving unrelated work survived.",
  x04: "Propose two designs for the same workload. Change a capacity, failure or coordination assumption until the preferred choice changes.",
  x05: "Derive the result independently. Show a boundary or counterexample where a plausible shortcut fails and quantify the error.",
  x06: "Design an ablation with a fixed evaluation set. Describe leakage or instability that could explain the apparent gain and one measurement that would expose it.",
  x07: "Construct a competing approach, name the invariant it must preserve and supply a case that separates its correctness or cost from your first approach.",
  x08: "Give the next engineer an input, artifact and acceptance test. Explain what they can reuse and what they must independently verify before widening scope.",
  x09: "State a falsifiable claim, a rival explanation and a decision threshold. Specify the observation that would make you withdraw the claim.",
  x10: "Take an output from the previous skill as the next input. Change one assumption at the handoff. Specify the downstream failure and how to detect it before release.",
  x11: "Record the authorized action, stop condition and observed effect. Propose an independent rerun that distinguishes a correct result from a lucky guess.",
  defense:
    "State the contribution and its strongest competing explanation. Give contrasting predictions under both, cite a reproducible observation and state the result that would reverse your conclusion. Retain the exact revision for both examiners.",
};
export function brief(o: Objective) {
  const g = guide(o);
  return (
    g.name +
    " · " +
    g.steps[0] +
    " → " +
    g.steps[2] +
    ". " +
    checks[o.id.split("-")[0]]
  );
}
