import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  FlaskConical,
  Lightbulb,
  Play,
} from "lucide-react";
import { Editor } from "./editor";
import { execute } from "./lab";
import { homefile, type Engine, type Project } from "../course/projects";
import { briefs, inputLabels } from "../course/independent";
import {
  type Study,
  type Property,
  type Outcome,
  changeStudy,
  debrief,
  comparisonCases,
  issues,
  outcomes,
  phases,
  properties,
  prototypeProgram,
  score,
  variants,
} from "../course/invention";

const guidance = [
  [
    "Find friction in a real task",
    "Watch a repeated task or reconstruct it with fictional data. Describe what you saw first. Keep the explanation separate until you can test it. Never enter names or sensitive records.",
  ],
  [
    "Study the current method",
    "Trace one input through an existing tool or manual process. Cite its name and version or record the steps. Find an input on which the current method makes a costly mistake.",
  ],
  [
    "Change the mechanism",
    "Solve the same problem three ways. Try a different representation, a different algorithm and a change in the workflow. Pick two to implement and explain why the third can wait.",
  ],
  [
    "Set a fair test",
    "Describe the interface, who owns state and the hardest tradeoff. Record the current method’s outputs before you compare. Each row counts equally. Choose the smallest acceptable number of exact matches.",
  ],
  [
    "Build two small experiments",
    "Give both designs the same string input and return a string or number. Start with the simplest implementation that can distinguish them. Use self-contained code in each editor. The final project below can use more files.",
  ],
  [
    "Compare on equal terms",
    "Each prototype runs in a fresh worker. First compare the original cases against the previous method. Then inspect the generated inputs. A negative result or a tie is useful. Explain the cost of the choice.",
  ],
  [
    "Hunt for a counterexample",
    "Find a new input that exposes an assumption. Try a retry after another event, a missing value or a different population. Predict the correct answer independently. The final checks will deliberately corrupt that answer.",
  ],
  [
    "Change the design",
    "Use your chosen prototype as a starting point in the main editor. Fix a weakness or reduce complexity. Preserve the two prototypes above so you can explain what changed.",
  ],
  [
    "Test through a caller",
    "Build a small consumer of solve in your checks file. Pass the new stress input through it and assert the exact result. Run tests below. The same checks must pass on your code and fail when Studio injects a wrong answer.",
  ],
  [
    "Defend the result",
    "Use the measured differences to justify the change. Name a workload where you would reverse your choice. Invite someone to rerun the ZIP, try a different case and question your assumptions.",
  ],
];
// The same example develops across ten rounds, leaving the learner’s own
// problem, test data, designs and final code entirely under their control.
const example = [
  "A potter scanned three order labels. The printer retried one, so the packing list had four entries. That observation establishes a mismatch. It does not establish which device caused it.",
  "The paper process counts every scan. Two consecutive copies of A count as two orders. Before changing anything, check whether the labels identify orders or individual pieces.",
  "A skips a label if it matches the previous scan. B keeps every order ID in a set. C changes the scanner protocol to use receipts. Testing C requires changing two devices, so test A and B first.",
  "Use A,B → 2, A,A → 1 and A,B,A → 2. The old method returns 2, 2 and 3. Set a target of three matches and choose the repeated-item property. This only makes sense if a label identifies a whole order.",
  "For A, remember the last ID and increment a counter when the next ID changes. For B, add each ID to a set and return the set size. Trace A,B,A on paper before running either version.",
  "The current method scores one of three. A scores two because it forgets the first A. B scores three but keeps more IDs in memory. Count memory use as a tradeoff even though the score only measures answers.",
  "What happens if a scanner inserts an empty field? The order A,,B should count as two if the spec says to skip blanks. First check that the scanner owner agrees.",
  "Revise B to discard empty fields before inserting IDs. Keep the original B for comparison. Revisit the decision if empty fields must instead block the batch.",
  "A packing slip generator calls the counter. Feed it A,,B and check for two lines. A check that the result is a number would miss a perfectly numeric wrong answer.",
  "Recommend B for one batch of unique ticket IDs. It fails if identifiers are reused across days. Test that scenario before using it for monthly reports.",
];
const coaching = [
  [
    "Watch a clerk reconcile a messy list. Can two different events have the same value?",
    "Compare a manual tally to your rule. What happens on an empty record?",
    "Try a scan, an index and a change to the input form.",
    "Test an ordinary input, a boundary and a recoverable error.",
  ],
  [
    "Observe a caller retrying after a lost response. Which effect must happen only once?",
    "Trace a request across a timeout. Where can a duplicate enter?",
    "Compare a receipt log, version checks and a queue that consolidates work.",
    "Specify a version, a retry policy and where state survives a restart.",
  ],
  [
    "Find a prediction that changes a decision. Who pays for an incorrect answer?",
    "Run a simple rule on held-out examples. Avoid labels that leak the future.",
    "Compare a fixed rule, nearest examples and a learned score.",
    "Keep development data separate. Reserve a shifted input and specify when to abstain.",
  ],
  [
    "Start from a published limitation or a result that failed to reproduce.",
    "Identify the closest method and a rival explanation for the claimed gain.",
    "Try an ablation, a different objective and a change to the data representation.",
    "Freeze the independent unit, controls and rejection criterion before looking at the outcomes.",
  ],
];

type Props = {
  p: Project;
  editing: boolean;
  update: (patch: Partial<Project>) => boolean;
  passed: boolean;
};
type Answer =
  | "observation"
  | "source"
  | "gap"
  | "plan"
  | "evidence"
  | "reason"
  | "revision"
  | "caller"
  | "defense"
  | "limits";
function replace<T>(a: T[] | undefined, i: number, value: T, blank: T) {
  const copy = [...(a ?? [])];
  while (copy.length <= i) copy.push(blank);
  copy[i] = value;
  return copy;
}
export function Invention({ p, editing, update, passed }: Props) {
  const s = p.study ?? {},
    rows = p.specs ?? [],
    problems = issues(p);
  const first = problems.findIndex(Boolean);
  const [step, setStep] = useState(first < 0 ? 9 : first);
  const [busy, setBusy] = useState(false),
    [message, say] = useState(""),
    [confirm, ask] = useState(false);
  const stop = useRef(() => {}),
    panel = useRef<HTMLElement>(null);
  // The main editor can change while the two workers run. Discard a stale
  // callback instead of saving an older copy of the learner’s project.
  useEffect(() => {
    setBusy(false);
    say((previous) =>
      previous.startsWith("Running prototype")
        ? "Draft changed. Run the comparison again."
        : previous,
    );
    return () => stop.current();
  }, [p]);
  const file = homefile(p.platform),
    py = p.platform === "Python";
  const stage = briefs.findIndex((b) => b.id === p.id);
  const cases = comparisonCases(p);
  const updateStudy = (patch: Partial<Study>) => {
    const next = changeStudy(s, patch);
    if (!update({ study: next }))
      say("Draft full. Shorten the prototypes or notes to save changes.");
    else
      say(
        s.comparison && !next.comparison
          ? "Trial changed. Compare both prototypes again before release."
          : "",
      );
  };
  const go = (i: number) => {
    setStep(i);
    ask(false);
    say("");
    panel.current?.focus({ preventScroll: true });
    panel.current?.scrollIntoView({ block: "start" });
  };
  const input = (name: Answer, label: string, example: string) => (
    <label>
      {label}
      <textarea
        rows={3}
        value={s[name] ?? ""}
        maxLength={900}
        readOnly={!editing}
        placeholder={example}
        aria-description="Use at least four words and 18 characters."
        onChange={(e) => updateStudy({ [name]: e.target.value })}
      />
    </label>
  );
  const pair = (
    slot: string,
    value: string,
    write: (value: string) => void,
  ) => (
    <label>
      {slot}
      <input
        value={value}
        maxLength={240}
        readOnly={!editing}
        onChange={(e) => write(e.target.value)}
      />
    </label>
  );
  const compare = () => {
    const trial: [Outcome[], Outcome[]] = [[], []];
    setBusy(true);
    function run(i: 0 | 1) {
      const name = i === 0 ? "a" : "b";
      say("Running prototype " + name.toUpperCase() + "…");
      stop.current = execute(
        p.platform as Engine,
        prototypeProgram(p, name),
        (raw) => {
          const results = outcomes(raw, cases.length);
          if (!results) {
            setBusy(false);
            say(
              "Prototype " +
                name.toUpperCase() +
                " could not complete. " +
                raw.slice(-300),
            );
            return;
          }
          trial[i] = results;
          if (i === 0) run(1);
          else {
            setBusy(false);
            updateStudy({ comparison: trial });
          }
        },
      );
    }
    run(0);
  };
  const previous = rows.filter(
    ([, want], i) => s.baseline?.[i] === want,
  ).length;
  const starter = py
    ? "def solve(line):\n    return line"
    : "function solve(line) {\n  return line\n}";
  const checkpoint = problems.slice(0, 5).findIndex(Boolean);
  const left = problems.filter(Boolean).length;
  const jump = (target: string) =>
    document.getElementById(target)?.scrollIntoView();
  return (
    <section
      className="panel invention"
      id="invention"
      ref={panel}
      tabIndex={-1}
      aria-label="Invention workshop"
    >
      <div className="inv-heading">
        <div>
          <div className="tag">
            <Lightbulb size={17} />
            Invention workshop · Stage {stage + 1}
          </div>
          <h2>{guidance[step][0]}</h2>
        </div>
        <span className="inv-progress">{10 - left} of 10 recorded</span>
      </div>
      <div role="group" className="inv-nav" aria-label="Workshop steps">
        {phases.map((phase, i) => (
          <button
            key={phase}
            aria-current={i === step ? "step" : undefined}
            disabled={busy}
            onClick={() => go(i)}
          >
            {!problems[i] ? <Check size={14} aria-label="Recorded" /> : i + 1}{" "}
            {phase}
          </button>
        ))}
      </div>
      <div className="inv-body">
        <div className="inv-coach">
          <p>{guidance[step][1]}</p>
          <details className="inv-example">
            <summary>Worked example · pottery orders</summary>
            <p>{example[step]}</p>
          </details>
          {step < 4 && coaching[stage] && (
            <p>
              <b>Try this</b> {coaching[stage]?.[step]}
            </p>
          )}
          {step === 3 && (
            <small>
              Changing the plan, contract or prototypes clears the comparison.
              Progress saves with the project.
            </small>
          )}
          {step === 4 && (
            <small>
              Define solve(line) in {p.platform}. The prototype runners do not
              load files from your main project.
            </small>
          )}
          {step === 6 && (
            <small>
              Use a new input, including an empty string if you wish. Studio
              will deliberately substitute an incorrect response when it tests
              your assertions.
            </small>
          )}
          {step === 8 && (
            <small>
              Test the real input exactly, including whitespace. The injected
              fault only appears on that call.
            </small>
          )}
          {step === 9 && (
            <small>
              Review the quantitative result together. Code checks establish
              behavior on the cases tested. A design defense needs human
              judgment.
            </small>
          )}
        </div>
        <div className="inv-fields">
          {editing && step !== 4 && (
            <small>
              Write each explanation in at least four words and 18 characters.
              Use synthetic examples.
            </small>
          )}
          {step === 0 &&
            input(
              "observation",
              "Who struggled, what happened and what did it cost?",
              "For example, a repeated request created two reservations in a simulated shift.",
            )}
          {step === 1 && (
            <>
              {input(
                "source",
                "Existing method or source",
                "Describe a reproducible starting point.",
              )}
              {input(
                "gap",
                "Where does it fall short?",
                "Name the triggering conditions and a measurable effect.",
              )}
            </>
          )}
          {step === 2 &&
            [
              "A · First mechanism",
              "B · Alternative mechanism",
              "C · A third approach and why it can wait",
            ].map((label, i) => (
              <label key={label}>
                {label}
                <textarea
                  rows={2}
                  maxLength={500}
                  readOnly={!editing}
                  value={s.ideas?.[i] ?? ""}
                  onChange={(e) =>
                    updateStudy({
                      ideas: replace(s.ideas, i, e.target.value, ""),
                    })
                  }
                />
              </label>
            ))}
          {step === 3 && (
            <>
              {input(
                "plan",
                "Architecture, cost and predicted winner",
                "Which design should win under which conditions? What evidence would surprise you?",
              )}
              <div className="inv-grid">
                <label>
                  Required matches
                  <select
                    disabled={!editing}
                    value={s.target ?? ""}
                    onChange={(e) => updateStudy({ target: +e.target.value })}
                  >
                    <option value="" disabled>
                      Select target
                    </option>
                    {rows.map((_, i) => (
                      <option key={i} value={i + 1}>
                        {i + 1} of {rows.length}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Property to test
                  <select
                    disabled={!editing}
                    value={s.property ?? ""}
                    onChange={(e) =>
                      updateStudy({ property: e.target.value as Property })
                    }
                  >
                    <option value="" disabled>
                      Choose a property
                    </option>
                    {Object.entries(properties).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <small>
                Pick a change that must preserve the answer. If inputs are
                sensitive to formatting and order, use repeat requests. Enter
                exact text without quotation marks.
              </small>
              {rows.map((row, i) => (
                <div key={i} className="inv-contract">
                  <b>{inputLabels[i]}</b>
                  <div className="inv-row">
                    {["Input", "Expected"].map((label, j) => (
                      <div key={label}>
                        {pair(label + " " + (i + 1), row[j], (v) =>
                          update({
                            specs: replace(rows, i, replace(row, j, v, ""), [
                              "",
                              "",
                            ]),
                          }),
                        )}
                      </div>
                    ))}
                    {pair(
                      "Prior result " + (i + 1),
                      s.baseline?.[i] ?? "",
                      (v) =>
                        updateStudy({
                          baseline: replace(s.baseline, i, v, ""),
                        }),
                    )}
                  </div>
                </div>
              ))}
              {s.property && (
                <details>
                  <summary>{variants(p).length} generated checks</summary>
                  <pre>
                    {variants(p)
                      .map(([x, y]) => JSON.stringify(x) + " → " + y)
                      .join("\n")}
                  </pre>
                </details>
              )}
            </>
          )}
          {step === 4 &&
            (["a", "b"] as const).map((id, i) => (
              <div key={id}>
                <p>{s.ideas?.[i]}</p>
                <Editor
                  label={"Prototype " + id.toUpperCase()}
                  value={s[id] ?? ""}
                  write={(v) => updateStudy({ [id]: v })}
                  readOnly={!editing}
                  maxLength={4500}
                  rows={6}
                  language={py ? "python" : "braces"}
                  placeholder={starter}
                />
              </div>
            ))}
          {step === 5 && (
            <>
              {editing && (
                <div className="st-actions">
                  <button
                    className="primary"
                    disabled={busy || checkpoint >= 0}
                    onClick={compare}
                  >
                    <Play size={16} /> Compare prototypes
                  </button>
                  {busy && (
                    <button
                      className="link"
                      onClick={() => {
                        stop.current();
                        setBusy(false);
                        say("Comparison stopped.");
                      }}
                    >
                      Stop
                    </button>
                  )}
                  {checkpoint >= 0 && (
                    <button className="link" onClick={() => go(checkpoint)}>
                      Complete {phases[checkpoint]}
                    </button>
                  )}
                </div>
              )}
              {s.comparison && (
                <>
                  <div className="inv-row">
                    <div className="inv-stat">
                      <small>Current method</small>
                      <b>
                        {previous} / {rows.length}
                      </b>
                    </div>
                    {s.comparison.map((trial, i) => {
                      const original = score(trial.slice(0, rows.length)),
                        extra = trial.slice(rows.length);
                      return (
                        <div className="inv-stat" key={i}>
                          <small>Prototype {i ? "B" : "A"}</small>
                          <b>
                            {original} / {rows.length}
                          </b>
                          <small>
                            {original >= s.target! ? "Meets" : "Below"} target ·{" "}
                            {score(extra)}/{extra.length} generated
                          </small>
                        </div>
                      );
                    })}
                  </div>
                  <p className="inv-feedback">{debrief(p)}</p>
                  <div className="inv-table" tabIndex={0}>
                    <table>
                      <caption>
                        Exact matches · target {s.target} of {rows.length}
                      </caption>
                      <thead>
                        <tr>
                          <th>Input</th>
                          <th>Expected</th>
                          <th>Prior</th>
                          <th>A</th>
                          <th>B</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cases.map(([x, y], i) => (
                          <tr key={i}>
                            <th scope="row">
                              {i >= rows.length && <small>Generated</small>}
                              {JSON.stringify(x)}
                            </th>
                            <td>{y}</td>
                            <td>{s.baseline?.[i] ?? "—"}</td>
                            {s.comparison!.map((r, j) => (
                              <td
                                key={j}
                                className={r[i]?.ok ? "inv-pass" : "inv-fail"}
                              >
                                {r[i]?.ok ? "✓ " : "✕ "}
                                {r[i]?.display}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <label>
                    Design to revise
                    <select
                      disabled={!editing || busy}
                      value={s.choice ?? ""}
                      onChange={(e) =>
                        updateStudy({ choice: e.target.value as "A" | "B" })
                      }
                    >
                      <option value="" disabled>
                        Select a prototype
                      </option>
                      <option>A</option>
                      <option>B</option>
                    </select>
                  </label>
                  {input(
                    "evidence",
                    "What did you measure and why choose this design?",
                    "Compare to the old method. Explain an unexpected result, cost or tie.",
                  )}
                </>
              )}
            </>
          )}
          {step === 6 && (
            <>
              <div className="inv-grid">
                {pair("New stress input", s.fault ?? "", (v) =>
                  updateStudy({ fault: v }),
                )}
                {pair("Expected response", s.expected ?? "", (v) =>
                  updateStudy({ expected: v }),
                )}
              </div>
              {input(
                "reason",
                "What assumption could fail?",
                "Describe the smallest counterexample or a risk discovered through feedback.",
              )}
            </>
          )}
          {step === 7 && (
            <>
              {editing && s.choice && (
                <div className="st-actions">
                  <button
                    className="secondary"
                    onClick={() => {
                      if (!confirm) {
                        ask(true);
                        return;
                      }
                      if (
                        update({
                          files: {
                            ...p.files,
                            [file]: (s.choice === "A" ? s.a : s.b) ?? "",
                          },
                        })
                      )
                        say(
                          "Copied to " +
                            file +
                            ". Edit your revision in the main project.",
                        );
                      ask(false);
                    }}
                  >
                    {confirm
                      ? "Replace " + file + " with prototype " + s.choice
                      : "Copy " + s.choice + " into " + file}
                  </button>
                  {confirm && (
                    <button className="link" onClick={() => ask(false)}>
                      Cancel
                    </button>
                  )}
                </div>
              )}
              {input(
                "revision",
                "Feedback and revision",
                "What changed in the release code after the trial? Which risk remains?",
              )}
              <button className="link" onClick={() => jump("project-source")}>
                Open main editor <ArrowRight size={16} />
              </button>
            </>
          )}
          {step === 8 && (
            <>
              <p>
                Add this regression to {py ? "checks.py" : "checks.js"}. Adjust
                the assertion to your caller’s data type.
              </p>
              <pre>
                {s.expected
                  ? py
                    ? "assert str(solve(" +
                      JSON.stringify(s.fault ?? "") +
                      ")) == " +
                      JSON.stringify(s.expected)
                    : "if (String(await solve(" +
                      JSON.stringify(s.fault ?? "") +
                      ")) !== " +
                      JSON.stringify(s.expected) +
                      ") throw Error('Unexpected response')"
                  : "Record the failure case first."}
              </pre>
              {input(
                "caller",
                "How will another component use this result?",
                "Name the caller and describe what it should do if a request fails.",
              )}
              <button className="link" onClick={() => jump("project-checks")}>
                <FlaskConical size={16} />
                Open test controls
              </button>
            </>
          )}
          {step === 9 && (
            <>
              {input(
                "defense",
                "Claim and supporting evidence",
                "Which result justifies shipping this revision, or withholding it?",
              )}
              {input(
                "limits",
                "Limits and reversal condition",
                "What comparison could change your decision? How would you roll back?",
              )}
              <small>
                Complete the project files and engineering notes below. The ZIP
                includes both prototypes, trial results and your defense.
              </small>
              <button className="link" onClick={() => jump("project-checks")}>
                {passed ? "Review release" : "Run final checks below"}{" "}
                <ArrowRight size={16} />
              </button>
            </>
          )}
        </div>
      </div>
      <div className="inv-footer">
        <small role="status">
          {message || problems[step] || "Recorded · saved with this project"}
        </small>
        <div className="st-actions">
          {step > 0 && (
            <button
              className="link"
              disabled={busy}
              onClick={() => go(step - 1)}
            >
              <ChevronLeft size={16} />
              Back
            </button>
          )}
          {step < 9 ? (
            <button
              className="secondary"
              disabled={busy}
              onClick={() => go(step + 1)}
            >
              {phases[step + 1]} <ArrowRight size={16} />
            </button>
          ) : (
            first >= 0 && (
              <button className="secondary" onClick={() => go(first)}>
                Finish {phases[first]}
              </button>
            )
          )}
        </div>
      </div>
    </section>
  );
}
