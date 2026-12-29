import { Editor } from "../editor";
import { courseRequest } from "../client";
import { useState, useRef, useEffect } from "react";
import { ShieldCheck } from "lucide-react";
import { execute } from "../lab";
import { Note, Confirm, type Props } from "./shared";
import { areas, sufficient, signed } from "../../course/residency/plan";
import { examProgram } from "../../course/residency/service";
import type { Entry } from "../../course/stack";
import type { Log } from "../../course/engine";
const standards = [
  "Ask the candidate to solve a different boundary case aloud. Verify complexity, data representation and a newly written failing test.",
  "Give the candidate an unfamiliar change request in a mature system. Inspect a multi-file fix and ask them to defend compatibility with existing callers.",
  "Inspect measured accelerator execution and multi-worker training on actual separate machines. Verify sample counts, loss curves, failure recovery and a test on a different dataset.",
  "Witness a staged release and rollback under representative service traffic. Request time-stamped operational evidence, a real incident timeline, impact reconciliation and a cost decision.",
  "Bring in a second stakeholder with a conflicting priority. Observe a live review, delegated work, a negotiated decision and a change driven by peer feedback.",
  "Compare the contribution with the closest published work. Independently reproduce the key result, challenge alternative explanations and conduct an oral defense. Document what appears original and where the claim fails.",
];
async function request(data: any): Promise<any> {
  const r = await courseRequest("/api/assessment", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!r.ok) throw Error("Exam service unavailable.");
  return r.json();
}
export function Blind({ work, draft: d, update: u, finish }: Props) {
  const i = work.i;
  const [marks, mark] = useState<{ actual: unknown; expected: number }[]>([]);
  const [status, say] = useState(""),
    [busy, wait] = useState(false);
  const stop = useRef(() => {});
  useEffect(() => () => stop.current(), []);
  async function fresh() {
    mark([]);
    wait(true);
    say("");
    try {
      const form = await request({ i });
      u({ form, code: "def solve(x):\n    ", note: "" });
    } catch {
      say("The exam service is unavailable. Reconnect and try again.");
    } finally {
      wait(false);
    }
  }
  function test() {
    mark([]);
    wait(true);
    say("Running 18 cases on your device…");
    stop.current = execute(
      "Python",
      examProgram(d.code, d.form.inputs),
      async (value) => {
        try {
          let outputs;
          try {
            outputs = JSON.parse(value);
          } catch {
            say("No complete submission. " + value.slice(-1200));
            return;
          }
          if (
            !Array.isArray(outputs) ||
            outputs.length !== d.form.inputs.length
          ) {
            say(
              "Return exactly one integer per case. Received an incomplete set of results.",
            );
            return;
          }
          const { ok, mismatches } = await request({
            i,
            seed: d.form.seed,
            outputs,
          });
          if (ok)
            finish({
              code: d.code,
              note: d.note,
              form: d.form.seed,
              task: d.form.task,
              tests: 18,
              attempts: (d.attempts || 0) + 1,
            });
          else {
            if (!Array.isArray(mismatches)) {
              say("The grader could not compare this submission. Try again.");
              return;
            }
            mark(
              outputs.map((actual, index) => ({
                actual,
                expected:
                  mismatches.find((m: any) => m.index === index)?.expected ??
                  actual,
              })),
            );
            say(
              mismatches.length +
                " of " +
                outputs.length +
                " cases failed. Compare the marked rows with your rule.",
            );
            u({ attempts: (d.attempts || 0) + 1 });
          }
        } catch {
          say("Assessment interrupted. Retry when connected.");
        } finally {
          wait(false);
        }
      },
    );
  }
  return (
    <>
      <div className="wr-label">
        <ShieldCheck size={16} />
        Individual examination · {areas[i]}
      </div>
      <p>
        Work unaided. All inputs are shown below. After a complete attempt,
        failed rows show the expected and actual results. Your submitted work is
        saved privately for a separate oral examination.
      </p>
      {d.form ? (
        <>
          <div className="wr-box">
            <b>Form {d.form.seed} · no hints</b>
            <p>{d.form.task}</p>
            <p>
              Implement solve(x). Input x is a list of integer rows. Return one
              integer.
            </p>
          </div>
          <details key={marks.length} open={marks.length > 0}>
            <summary>
              Supplied inputs · {d.form.inputs.length} cases in run order
            </summary>
            {d.form.inputs.map((rows: unknown, j: number) => {
              const m = marks[j];
              return (
                <div key={j} className="st-sample">
                  <small>Case {j + 1} · solve(x)</small>
                  <code
                    style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}
                  >
                    {JSON.stringify(rows)}
                  </code>
                  {m && (
                    <span>
                      {m.actual === m.expected
                        ? "Passed · " + m.expected
                        : "Failed · Expected " +
                          m.expected +
                          ", returned " +
                          JSON.stringify(m.actual) +
                          (Number.isInteger(m.actual)
                            ? ". Recheck how the rule applies to these rows."
                            : ". Return an integer.")}
                    </span>
                  )}
                </div>
              );
            })}
          </details>
          <div className="wr-field">
            <Editor
              label="answer.py"
              language="python"
              symbols="compact"
              className="wr-editor"
              rows={11}
              maxLength={4000}
              value={d.code ?? ""}
              disabled={busy}
              write={(code) => {
                mark([]);
                say("");
                u({ code });
              }}
            />
          </div>
          <Note
            label="Justify your method, its cost and the hardest edge case."
            v={d.note}
            change={(note) => u({ note })}
            min={60}
          />
          <div className="wr-row">
            <Confirm
              label="Submit blind exam"
              yes={!busy && sufficient(d.note, 60) && d.code.trim().length > 14}
              submit={test}
            />
            <button
              disabled={busy}
              className="link"
              onClick={() => {
                if (confirm("Replace the current question and draft?"))
                  void fresh();
              }}
            >
              Discard & draw another
            </button>
          </div>
        </>
      ) : (
        <button className="primary" disabled={busy} onClick={fresh}>
          Draw exam form
        </button>
      )}
      {status && (
        <p role="status" className="wr-alert">
          {status}
        </p>
      )}
      <details>
        <summary>How the human review works</summary>
        <p>
          After the automated exam, invite an experienced reviewer to use the
          author-hidden assessment on this device. The reviewer must record what
          they personally observed. You can study further while the review is
          pending.
        </p>
      </details>
    </>
  );
}
export function Panel({
  entry,
  log,
  save,
  close,
}: {
  entry: Entry;
  log: Log;
  save: Props["save"];
  close: () => void;
}) {
  const id = entry.id,
    i = entry.work!.i,
    p = log["pass." + id],
    k = "draft.panel." + id;
  const d =
    log[k]?.value?.revision === p.at
      ? log[k].value
      : { revision: p.at, id, notes: ["", "", ""] };
  function u(obj: any) {
    save(k, { ...d, ...obj });
  }
  const ok = signed(entry, {
    ...log,
    ["proof." + id]: { at: 1, value: { ...d, decision: "pass" } },
  });
  const deliver = (decision: string) => {
    save("proof." + id, { ...d, decision });
    close();
  };
  return (
    <main className="wrap wr-task wr wr-blind">
      <button className="link" onClick={close}>
        Return without a decision
      </button>
      <section className="panel wr-sheet">
        <div className="wr-label">Examiner only · Candidate {p.value.form}</div>
        <h1>{areas[i]}</h1>
        <p>
          Review this submission before viewing the candidate’s other work. The
          name and course score are hidden in this view. The reviewer must be
          someone other than the learner. Identity and experience are
          self-reported.
        </p>
        <h3>Problem</h3>
        <p>{p.value.task}</p>
        <pre>{p.value.code}</pre>
        <p>{p.value.note}</p>
        <div className="wr-box">
          <b>Required field evidence</b>
          <p>{standards[i]}</p>
          <p>
            Choose revisions if the required work is missing or you only saw a
            simulation. Use fictional or redacted examples. Omit sensitive
            details.
          </p>
        </div>
        {[
          "Identify the strongest and weakest parts of the solution. Cite a specific line or behavior.",
          "Introduce an unseen change live. Record the question and how the learner responded.",
          "Document the independent evidence you examined, how you verified it, and any unresolved limitation.",
        ].map((label, j) => (
          <Note
            key={j}
            label={label}
            v={d.notes[j]}
            min={60}
            change={(v) =>
              u({
                notes: d.notes.map((a: string, x: number) => (x === j ? v : a)),
              })
            }
          />
        ))}
        <div className="wr-team">
          {["who", "role"].map((x) => (
            <label className="wr-field" key={x}>
              {x === "who"
                ? "Examiner name or alias"
                : "Professional experience"}
              <input
                maxLength={120}
                value={d[x] || ""}
                onChange={(e) => u({ [x]: e.target.value })}
              />
            </label>
          ))}
        </div>
        <label>
          <input
            type="checkbox"
            checked={!!d.independent}
            onChange={(e) => u({ independent: e.target.checked })}
          />{" "}
          I am a separate assessor. These observations are my own. I will only
          approve independently demonstrated work.
        </label>
        <div className="wr-row">
          <button
            className="secondary"
            disabled={!ok}
            onClick={() => deliver("revise")}
          >
            Request revisions
          </button>
          <Confirm
            label="Approve evidence"
            yes={ok}
            submit={() => deliver("pass")}
          />
        </div>
      </section>
    </main>
  );
}
