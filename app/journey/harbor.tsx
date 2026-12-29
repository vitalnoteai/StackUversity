"use client";
import { teacherHint } from "../teacher";
import { Cases } from "../checks";
import { integrationChecks } from "../../course/journey/system";
import { replayPlan } from "../../course/journey/originals";
import { GraphFiles } from "./ontology";
import { useEffect, useState, useRef } from "react";
import { Boxes, CheckCircle2, Layers3, Play, ShieldCheck } from "lucide-react";
import { integrate } from "./runner";
import {
  links,
  shifts,
  provenance,
  findProject,
  inputsAt,
  signatureFor,
  type Report,
} from "../../course/journey/system";
import type { Log } from "../../course/engine";
import type { Entry } from "../../course/stack";
import subjects from "../../course/content.json";

const componentTitle = (id: string) => {
  const s = subjects[parseInt(id) - 1];
  return (id.includes("cap-") ? s.capstone : s.project)!.title;
};
function Selector({ i, pick }: { i: number; pick: (n: number) => void }) {
  return (
    <label className="jr-select">
      Dispatch scenario
      <select value={i} onChange={(e) => pick(+e.target.value)}>
        {shifts.map((s, k) => (
          <option key={k} value={k}>
            {s.name}
          </option>
        ))}
      </select>
    </label>
  );
}
function ReplayCases({ id, log }: { id: string; log: Log }) {
  const [visible, show] = useState(false);
  // Supply only the current editing slot. Earlier modules use the same version selection as Run tests.
  const checks = visible
    ? integrationChecks(id, log, { files: {} }, true)
    : undefined;
  return (
    <details onToggle={(e) => show(e.currentTarget.open)}>
      <summary>Every integration test · module inputs and saved checks</summary>
      {checks && (
        <>
          {checks.stages.map((m) => (
            <details key={m.id}>
              <summary>
                {m.key} · {m.cases.length} dispatch cases and{" "}
                {m.contract.length} project cases
              </summary>
              <Cases
                showResult={!!log["pass." + m.id]?.value?.harbor}
                rows={m.cases.map(([line, out], j) => [
                  inputsAt(m.id, j),
                  { line, out },
                ])}
                input="Incoming state"
                target="Expected connect line and solve output"
                open={false}
              />
              <Cases
                showResult={!!log["pass." + m.id]}
                rows={m.contract}
                label="Project regression"
                input="Input line"
                target="Expected return"
                open={false}
              />
            </details>
          ))}
          {checks.replay.map((r) => (
            <div key={r.key}>
              <Cases
                rows={r.cases}
                label={r.key + " · saved implementation"}
                open={false}
              />
              {r.suite && (
                <details>
                  <summary>{r.key} · saved regression</summary>
                  <pre>{r.suite}</pre>
                </details>
              )}
            </div>
          ))}
          {checks.study && (
            <details>
              <summary>
                Saved study · mean of paired differences to two decimals
              </summary>
              <pre>{JSON.stringify(checks.study)}</pre>
            </details>
          )}
          {id.includes("-cap-") &&
            replayPlan(id, log, true).map((r) =>
              r.rows?.length ? (
                <Cases
                  key={r.title}
                  rows={r.rows}
                  label={r.title + " · original release"}
                  open={false}
                />
              ) : null,
            )}
        </>
      )}
    </details>
  );
}
export function Connection({
  node,
  log,
  open,
  result,
}: {
  node: Entry;
  log: Log;
  open: (name: string) => void;
  result?: Report;
}) {
  const [i, pick] = useState(0),
    idx = links.findIndex((l) => l.id === node.id),
    module = links[idx],
    history = provenance(node.id, log);
  const old = history.filter((a) => a.mode !== "submitted");
  const input = inputsAt(node.id, i);
  return (
    <section className="jr-linkbox">
      <div className="jr-over">
        <Boxes size={16} /> Harbor · module {idx + 1} of {links.length}
      </div>
      <h3>Connect {node.title}</h3>
      <p>
        Complete the change in{" "}
        <button className="jr-inline" onClick={() => open("main.py")}>
          main.py
        </button>
        . Then open{" "}
        <button className="jr-inline" onClick={() => open("connect.py")}>
          connect.py
        </button>{" "}
        and write the handoff. Each file has its own job.
      </p>
      <p>
        <code>connect(state)</code> receives a dictionary of text values. Return
        one text line. The runner passes it to <code>solve(line)</code> in this
        module. The result is saved as <code>{module.key}</code> for downstream
        code.
      </p>
      <p>{module.instructions}</p>
      {node.si >= 14 && (
        <>
          <p>
            Harbor checks the accepted ontology files again. It compares your
            inventory count with the SPARQL result
            {node.si >= 22
              ? " and your dissertation audit with the recorded provenance"
              : ""}
            .
          </p>
          <GraphFiles log={log} through={node.si + 1} />
        </>
      )}
      <ReplayCases id={node.id} log={log} />
      <Selector i={i} pick={pick} />
      <div className="jr-sample">
        <small>Incoming state</small>
        <pre>{JSON.stringify(input, null, 2)}</pre>
        {log["pass." + node.id]?.value?.harbor && (
          <>
            <small>Line your connection must return</small>
            <code>{module.cases[i][0]}</code>
            <small>Expected module output</small>
            <code>{module.cases[i][1]}</code>
          </>
        )}
      </div>
      <details>
        <summary>How to read a value</summary>
        <p>
          Square brackets look up a field by name. Text joins with +. Convert
          numeric text with int or float before arithmetic, then use str for the
          outgoing text.
        </p>
        <pre>
          {
            "def connect(state):\n    rooms = int(state['open'])\n    return str(rooms + 1)\n\n# Example only\n# {'open': '4'} gives '5'"
          }
        </pre>
      </details>
      {idx > 0 && (
        <details>
          <summary>Earlier modules · {idx}</summary>
          {history.map((h) => (
            <div className="jr-keyline" key={h.id}>
              <strong>{h.name}</strong>
              <span>
                {h.mode === "submitted"
                  ? "Your code"
                  : h.mode === "adapter"
                    ? "Your code + supplied link"
                    : h.mode === "preview"
                      ? "Practice fixture"
                      : "Previous credit · reference"}
              </span>
            </div>
          ))}
        </details>
      )}
      {!!old.length && (
        <small>
          {old.length} earlier module{old.length === 1 ? " uses" : "s use"}{" "}
          supplied code or input because only a prior credit or a preview is
          available. This earns no extra credit.
        </small>
      )}
      <p>
        Choose the optional full project checks to replay earlier repairs and
        all {shifts.length} dispatch scenarios together. A failed link names the
        module that needs attention.
      </p>
      {node.kind === "cap" && (
        <p>
          This capstone also reruns{" "}
          {node.si === 23
            ? "all four of your accepted independent builds"
            : "your accepted independent build for this stage"}{" "}
          with the tests you wrote. Use the course map to revise and resubmit a
          failed build.
        </p>
      )}
      {result && (
        <div role="status" className="jr-green">
          <CheckCircle2 size={16} />
          {result.tests} combined checks passed
        </div>
      )}
    </section>
  );
}
function History({
  record,
  log,
  through,
}: {
  record: Report;
  log: Log;
  through: number;
}) {
  const [i, pick] = useState(0);
  return (
    <section className="jr-stack">
      <div className="jr-green">
        <ShieldCheck size={17} />
        {record.tests.toLocaleString("en-US")} checks passed on this device
      </div>
      {record.compat.length > 0 && (
        <p>
          Older credits with missing files use supplied inputs for modules or
          skip replay for independent builds. Affected work ·{" "}
          {record.compat.join(", ")}.
        </p>
      )}
      {record.ontology > 0 && (
        <p>
          {record.ontology} checks used your ontology and its saved queries.
        </p>
      )}
      {!!record.originals.length && (
        <p>Replayed independent builds · {record.originals.join(", ")}</p>
      )}
      {record.study != null && (
        <p>
          Your frozen trial replayed with a mean gain of {record.study} weighted
          minutes per shift.
        </p>
      )}
      <Selector i={i} pick={pick} />
      <div className="jr-log">
        {links.slice(0, through + 1).map((link, j) => {
          const p = findProject(link.id, log);
          return (
            <details key={link.id} open={j === through}>
              <summary>
                <small>{String(j + 1).padStart(2, "0")}</small>
                <b>{componentTitle(link.id)}</b>
                <code>{record.rows[i][j]}</code>
              </summary>
              <div className="jr-sample">
                <small>Fields read</small>
                <pre>{JSON.stringify(inputsAt(link.id, i), null, 2)}</pre>
                <small>Input sent to solve</small>
                <code>{link.cases[i][0]}</code>
                <small>Output stored as {link.key}</small>
                <code>{record.rows[i][j]}</code>
              </div>
              {p && (
                <details>
                  <summary>Read the saved source</summary>
                  <pre>{p.files["connect.py"]}</pre>
                  <pre>{p.files["main.py"]}</pre>
                </details>
              )}
            </details>
          );
        })}
      </div>
    </section>
  );
}
export function Harbor({ log }: { log: Log }) {
  let last = links.findIndex((l) => !log["pass." + l.id]) - 1;
  if (last === -2) last = links.length - 1;
  const [running, wait] = useState(false),
    [message, say] = useState(""),
    [record, set] = useState<Report>(),
    cancel = useRef(() => {});
  const current = links[last],
    fingerprint = current
      ? signatureFor(current.id, log) + log["pass." + current.id]?.at
      : "";
  useEffect(() => {
    set(undefined);
    say("");
    wait(false);
    return () => cancel.current();
  }, [fingerprint]);
  const run = () => {
    if (!current) return;
    wait(true);
    set(undefined);
    say("");
    cancel.current = integrate(current.id, log, undefined, (raw, result) => {
      if (result) set(result);
      else {
        teacherHint(
          "Check the first module that disagrees with its expected output.",
          raw,
        );
        say(
          raw.slice(0, 350) ||
            "Reopen the most recent module and check its inputs.",
        );
      }
      wait(false);
    });
  };
  return (
    <div className="jr-stack">
      <p>
        Harbor is the dispatch system you build from the first Python ledger
        through the final release defense. Every project adds a working module.
        A change in capacity can alter a route, affect the queue and change
        whether the team can release an update.
      </p>
      <div
        className="jr-track"
        aria-label={last + 1 + " of 28 modules submitted"}
      >
        {links.map((l, i) => (
          <span
            key={l.id}
            title={componentTitle(l.id)}
            className={
              (i <= last ? "built" : i === last + 1 ? "building" : "") +
              (l.id.includes("cap") ? " cap" : "")
            }
          />
        ))}
      </div>
      <div className="jr-twocol">
        <div>
          <small>{current ? "Latest module" : "First module"}</small>
          <strong>{componentTitle((current || links[0]).id)}</strong>
        </div>
        <div>
          <small>{current ? "Available to replay" : "First handoff"}</small>
          <strong>
            {current ? shifts.length + " scenarios" : "Changes to capacity"}
          </strong>
        </div>
      </div>
      {current ? (
        <button className="secondary" onClick={run} disabled={running}>
          <Play size={15} />
          {running ? "Running your system…" : "Run my saved system"}
        </button>
      ) : (
        <div className="jr-sample">
          <small>Example input · 4 places, one taken, two added</small>
          <code>4,-1,2</code>
          <small>Available places</small>
          <code>5</code>
        </div>
      )}
      <GraphFiles log={log} />
      {message && <p role="alert">{message}</p>}
      {record && <History log={log} through={last} record={record} />}
    </div>
  );
}
export function ProjectDrawer({ log }: { log: Log }) {
  const n = links.filter((l) => log["pass." + l.id]).length;
  return (
    <details className="jr-drawer">
      <summary>
        <Layers3 size={18} />
        <strong>My Harbor build</strong>
        <small>{n} / 28 modules</small>
      </summary>
      <Harbor log={log} />
    </details>
  );
}
