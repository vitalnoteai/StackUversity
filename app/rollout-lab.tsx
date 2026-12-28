import { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, Play } from "lucide-react";
import type { Log } from "../course/engine";
import {
  replayDecisions,
  rolloutProgram,
  rolloutStarter,
  scenarios,
} from "../course/rollout";
import { Editor } from "./editor";
import { execute } from "./lab";

type Results = ReturnType<typeof replayDecisions>;
const draftKey = "draft.rollout.policy",
  proofKey = "proof.rollout.v1";

const columns = [
  "Share",
  "Window",
  "Live",
  "Ready",
  "Requests",
  "5xx",
  "p95 (ms)",
  "Decision",
];

function Trace({ result, open }: { result: Results[number]; open: boolean }) {
  const { test, passed, trace, hint } = result;
  const errors = trace.reduce((n, row) => n + row.errors, 0);
  return (
    <details className="rollout-run" open={open}>
      <summary>
        <b>
          {passed ? "Pass" : "Revise"} · {test.name}
        </b>
        <small>
          {trace.length} windows · {errors} failed requests
        </small>
      </summary>
      <p>{hint}</p>
      <div
        className="rollout-scroll"
        tabIndex={0}
        role="region"
        aria-label={test.name + " traffic"}
      >
        <table>
          <caption>{test.volume} requests per window · v2 measurements</caption>
          <thead>
            <tr>
              {columns.map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {trace.map((r, i) => (
              <tr key={i}>
                {[
                  r.share + "%",
                  r.windows,
                  r.live ? "Yes" : "No",
                  r.ready ? "Yes" : "No",
                  r.requests,
                  r.errors,
                  r.p95 || "—",
                  r.action,
                ].map((value, j) => (
                  <td key={columns[j]} data-label={columns[j]}>
                    {value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

export function RolloutLab({
  log,
  save,
}: {
  log: Log;
  save: (key: string, value: unknown) => void;
}) {
  const draft = log[draftKey]?.value,
    proof = log[proofKey]?.value;
  const code = typeof draft === "string" ? draft : rolloutStarter;
  // Rebuild the saved trace from actions. Never execute imported code on load.
  const previous = useMemo(() => {
    if (typeof proof?.code !== "string" || !Array.isArray(proof.decisions))
      return;
    try {
      const results = replayDecisions(
        JSON.stringify(proof.decisions),
        scenarios,
      );
      if (results.every((r) => r.passed)) return results;
    } catch {
      // Ignore incomplete backups or evidence from incompatible versions.
    }
  }, [proof]);
  const current = !!previous && proof.code === code;
  const [selected, choose] = useState(0);
  const [run, display] = useState<{ code: string; results: Results }>();
  const [message, say] = useState("");
  const [busy, wait] = useState(false);
  const stop = useRef(() => {});
  useEffect(() => () => stop.current(), []);
  const results =
    run?.code === code
      ? run.results
      : current && !busy && !message
        ? previous
        : undefined;
  const firstFailure = results?.find((r) => !r.passed);
  function test(all: boolean) {
    const cases = all ? scenarios : [scenarios[selected]];
    stop.current();
    display(undefined);
    say("");
    wait(true);
    stop.current = execute("JavaScript", rolloutProgram(code, cases), (raw) => {
      wait(false);
      try {
        const results = replayDecisions(raw, cases);
        display({ code, results });
        if (all && results.every((r) => r.passed))
          save(proofKey, { code, decisions: JSON.parse(raw) });
      } catch (error) {
        say((error as Error).message);
      }
    });
  }
  return (
    <details className="panel rollout">
      <summary>
        <strong>Canary release lab</strong> · Write a rollback policy
        {current && (
          <small>
            <CheckCircle2 size={16} /> All scenarios passed
          </small>
        )}
      </summary>
      <p>
        Keep Harbor available as you move traffic from v1 to v2. Run the starter
        policy, inspect the first unsafe decision and change the JavaScript.
        Traffic and probes are simulated. Practice saves separately from course
        credit.
      </p>
      <ol>
        <li>
          Start at 0%. If <code>s.live</code> is false, return{" "}
          <code>"rollback"</code>. If <code>s.ready</code> is false, return{" "}
          <code>"wait"</code> during startup. Roll back on the fourth failed
          startup check or any loss of readiness under load.
        </li>
        <li>
          Return <code>"advance"</code> when ready to start serving. At 10%, 50%
          and 100% traffic, observe at least two windows at each share before
          advancing. Advancing at 100% completes the rollout. Finish within 12
          windows.
        </li>
        <li>
          Roll back immediately if at least 5% of v2 requests return server
          errors or if the 95th percentile latency exceeds 250 ms. A rollback
          returns all traffic to v1.
        </li>
      </ol>
      <p>
        <code>s.share</code> is the traffic percentage. <code>s.windows</code>{" "}
        counts checks at this share, starting at 1. <code>s.requests</code>,{" "}
        <code>s.errors</code> and <code>s.p95</code> (ms) describe v2 in the
        latest window. All three are zero at startup.
      </p>
      <div className="lab">
        <Editor
          label="policy.js"
          value={code}
          disabled={busy}
          rows={9}
          maxLength={3500}
          language="braces"
          symbols="compact"
          write={(next) => {
            display(undefined);
            say("");
            save(draftKey, next);
          }}
        />
      </div>
      <div className="st-actions">
        <select
          aria-label="Release scenario"
          disabled={busy}
          value={selected}
          onChange={(e) => choose(Number(e.target.value))}
        >
          {scenarios.map(({ name }, i) => (
            <option key={name} value={i}>
              {name}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="secondary"
          disabled={busy}
          onClick={() => test(false)}
        >
          <Play size={16} /> Try release
        </button>
        <button
          type="button"
          className="primary"
          disabled={busy}
          onClick={() => test(true)}
        >
          Test all {scenarios.length}
        </button>
      </div>
      <p role="status">
        {busy
          ? "Running policy…"
          : message ||
            (results
              ? results.filter((r) => r.passed).length +
                " of " +
                results.length +
                " passed. Open a run to inspect traffic."
              : "Test every scenario together to save a passing policy.")}
      </p>
      {results?.map((result) => (
        <Trace
          key={result.test.name}
          result={result}
          open={result === firstFailure}
        />
      ))}
      {previous && !current && (
        <details>
          <summary>Previous passing policy</summary>
          <pre>{proof.code}</pre>
        </details>
      )}
      <details>
        <summary>Optional fieldwork · Test two real HTTP services</summary>
        <p>
          From a local copy of the repository, use Node 24 to run{" "}
          <code>node scripts/rollout-drill.mjs errors</code>. Repeat with{" "}
          <code>clean</code> and <code>readiness</code>. Compare the probe
          results with the responses at the router. How many requests reached v2
          after rollback? See <code>ROLLOUT.md</code> for the procedure and
          evidence to keep.
        </p>
      </details>
    </details>
  );
}
