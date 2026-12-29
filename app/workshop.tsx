"use client";
import { PythonChecks, Requirements } from "./checks";
import { Editor } from "./editor";
import { action, labGuides } from "../course/coach";
import { Output } from "./primer";
import { Focus } from "./focus";
import { useState } from "react";
import {
  Map,
  Trophy,
  BookOpen,
  Stethoscope,
  Clock3,
  Zap,
  FlaskConical,
  Laptop,
  FolderOpen,
  Code2,
  FileDown,
} from "lucide-react";
import { type Lab, type Log, check } from "../course/engine";
import {
  labels,
  phases,
  type Entry,
  type Skill,
  python,
  batch,
} from "../course/stack";
import {
  type Spec,
  answerPreview,
  judge,
  codeSpec,
  challenge,
  warmSpec,
  testSpec,
} from "../course/grader";
import { Guide, download } from "./play";
import LabEditor from "./lab";
import { Sources, Steps, Rich } from "./teaching";
import { Snippet } from "./snippet";
import course from "../course/content.json";

function Field({
  skill,
  code,
  caseIndex,
  suite,
  data,
  update,
  finish,
}: {
  skill: Skill;
  code?: string;
  caseIndex: number;
  suite?: string;
  data: any;
  update: (v: any) => void;
  finish: (v: any) => void;
}) {
  const [issue, setIssue] = useState("");
  async function attach(f?: File) {
    if (!f) return;
    setIssue("");
    try {
      if (f.size > 20000000 || !f.size) throw Error();
      const hash = await crypto.subtle.digest("SHA-256", await f.arrayBuffer());
      update({
        ...data,
        file: {
          size: f.size,
          hash: Array.from(new Uint8Array(hash), (b) =>
            b.toString(16).padStart(2, "0"),
          ).join(""),
        },
      });
    } catch {
      setIssue(
        "Choose a nonempty practice file under 20 MB. A short text log works too.",
      );
    }
  }
  const fields = [
    [
      "where",
      "Artifact, relative file path or commit ID",
      "e.g. tests/test_labels.py",
      4,
    ],
    [
      "command",
      "Command or action you ran",
      "Record the exact steps to repeat it",
      5,
    ],
    [
      "result",
      "Observed output and the change you tried",
      "What happened before and after?",
      20,
    ],
    [
      "limit",
      "Remaining risk or limitation",
      "What would require another test?",
      15,
    ],
  ] as const;
  const internal = data.mode === "studio" || (!data.mode && !data.file);
  const spec = { ...testSpec(skill, [caseIndex], 1), saved: code };
  const [given] = skill.tests[caseIndex];
  const valid = internal
    ? data.verified && !!data.script && !!data.file?.hash
    : skill.field.every((_, i) => data["step" + i]) &&
      data.file?.hash &&
      fields.every(([k]) => data[k]?.trim()) &&
      data.done;
  return (
    <>
      <div className="tag">
        <Laptop />
        Practice lab
      </div>
      <h2>Verify your solution</h2>
      <div className="st-actions">
        {[true, false].map((v) => (
          <button
            key={String(v)}
            className="secondary"
            aria-pressed={internal === v}
            onClick={() => {
              if (internal !== v)
                update({
                  ...data,
                  mode: v ? "studio" : "external",
                  file: null,
                  verified: false,
                  done: false,
                  where: "",
                  command: "",
                });
            }}
          >
            {v ? "Inside StackUversity" : "Use my computer"}
          </button>
        ))}
      </div>
      <p>
        {internal
          ? "Compare your saved code with a version that has a known defect. Studio records your check here."
          : "Use a practice folder and synthetic inputs. Setup and longer experiments can span sessions."}
      </p>
      <h3>1. Check your saved solution</h3>
      {internal ? (
        <>
          <p>{skill.task}</p>
          <details>
            <summary>Compare your function and the faulty version</summary>
            <Snippet text={code || ""} />
            <Snippet text={skill.bad} />
          </details>
          <h4>Build a regression check</h4>
          <p>
            Which part of the result would change if the defect came back? Try
            printing the result of <code>candidate(x)</code>. To catch a
            regression automatically, compare it with the value you expect. For
            a function that doubles a number, you could write{" "}
            <code>assert candidate(3) == 6</code>.
          </p>
          {suite && (
            <details>
              <summary>Your saved check</summary>
              <Snippet text={suite} />
            </details>
          )}
          <PythonChecks spec={spec} />
          {code ? (
            <LabEditor
              code={"def test(candidate):\n    "}
              filename="regression.py"
              draft={data.script}
              write={(script) =>
                update({
                  ...data,
                  mode: "studio",
                  verified: false,
                  file: null,
                  script,
                })
              }
              hint={skill.hint}
              preview={(v) => judge(v, spec, true)}
              judge={(v) => judge(v, spec)}
              onGrade={async (out, script) => {
                if (out.trim() !== "PASS") return;
                const bytes = new TextEncoder().encode(script),
                  hash = Array.from(
                    new Uint8Array(
                      await crypto.subtle.digest("SHA-256", bytes),
                    ),
                    (b) => b.toString(16).padStart(2, "0"),
                  ).join("");
                update({
                  ...data,
                  mode: "studio",
                  script,
                  verified: true,
                  where: "regression.py",
                  command: "Studio · saved solution check",
                  file: { hash, size: bytes.length },
                });
              }}
            />
          ) : (
            <small>
              Complete the Build step to save a solution for this check.
            </small>
          )}
          {data.verified && (
            <p className="success">
              Your check passed. Record what you observed.
            </p>
          )}
          <details>
            <summary>Professional follow-up</summary>
            <Steps steps={skill.field} />
          </details>
        </>
      ) : (
        <>
          <Requirements
            supplied={"Input " + python(given)}
            write="Run your saved solution on this input and compare the result."
          />
          <p>
            Check off each step as you finish it. Work in 5–10 minute sessions.
            If the result is a screen or a terminal trace, save a short text log
            or screenshot.
          </p>
          <div className="milestones">
            {skill.field.map((step, i) => (
              <label key={i}>
                <input
                  type="checkbox"
                  checked={!!data["step" + i]}
                  onChange={(e) =>
                    update({ ...data, ["step" + i]: e.target.checked })
                  }
                />
                <span>
                  <Rich s={step} />
                </span>
              </label>
            ))}
          </div>
          {code && (
            <button
              className="secondary"
              onClick={() => download(skill.key + ".py", code)}
            >
              <FileDown size={16} />
              Save your solution
            </button>
          )}
        </>
      )}
      <h3>2. Record the result</h3>
      <p>
        {internal
          ? "Studio saves the passing check. You can add notes for your reviewer about what changed and what remains untested."
          : "Describe the observed change and remaining limitation for your reviewer."}{" "}
        Leave out patient data, secrets and personal file paths. These notes
        sync with your progress.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) finish(data);
        }}
      >
        {fields.slice(internal ? 2 : 0).map(([k, label, placeholder, min]) =>
          k === "command" ? (
            <Editor
              key={k}
              label={label}
              rows={2}
              maxLength={360}
              required={!internal}
              placeholder={placeholder}
              value={data[k] || ""}
              write={(v) => update({ ...data, [k]: v })}
            />
          ) : (
            <label key={k}>
              {label}
              {min > 10 ? (
                <textarea
                  maxLength={1200}
                  required={!internal}
                  placeholder={placeholder}
                  value={data[k] || ""}
                  onChange={(e) => update({ ...data, [k]: e.target.value })}
                />
              ) : (
                <input
                  maxLength={360}
                  required={!internal}
                  placeholder={placeholder}
                  value={data[k] || ""}
                  onChange={(e) => update({ ...data, [k]: e.target.value })}
                />
              )}
            </label>
          ),
        )}
        {!internal && (
          <label className="file">
            <FolderOpen />
            {data.file
              ? "Replace fingerprint"
              : "Fingerprint your evidence file"}
            <input type="file" onChange={(e) => attach(e.target.files?.[0])} />
          </label>
        )}
        <small>
          {data.file
            ? "SHA-256 " + data.file.hash
            : internal
              ? "Your passing check is stored in your portfolio."
              : "Only the file size and fingerprint are stored. The file stays on this device."}
        </small>
        {issue && <p role="alert">{issue}</p>}
        {!internal && (
          <label className="confirm">
            <input
              type="checkbox"
              checked={!!data.done}
              onChange={(e) => update({ ...data, done: e.target.checked })}
            />
            I ran this work myself and can reproduce it for an independent
            reviewer.
          </label>
        )}
        <button className="primary" disabled={!valid}>
          Record fieldwork
        </button>
        {!valid && (
          <small>
            {internal
              ? "Submit a result or regression check for this input."
              : "Finish the checklist, complete the four notes and fingerprint the file and confirm your work."}
          </small>
        )}
        <small>
          This check records your submission. A reviewer assesses the work in
          your portfolio.
        </small>
      </form>
    </>
  );
}
export function Workshop({
  node,
  log,
  save,
  next,
  exit,
  review,
}: {
  node: Entry;
  log: Log;
  save: (k: string, v: any) => void;
  next: () => void;
  exit: () => void;
  review?: number;
}) {
  const { skill: s, warm: w, practical: p } = node;
  const isReview = review !== undefined;
  const phase =
    review === 0
      ? "break"
      : review === 1
        ? "test"
        : review === 2
          ? "implement"
          : node.part!;
  const pk = isReview ? "review." + node.id + "-" + review : "pass." + node.id,
    dk = "draft." + pk;
  const [past] = useState(!!log[pk]),
    [won, win] = useState(false),
    [value, setValue] = useState<any>(() =>
      past
        ? phase === "field" || (phase === "test" && !isReview)
          ? log[pk]?.value || {}
          : {}
        : log[dk]?.value || {},
    ),
    [issue, setIssue] = useState("");
  const pts = isReview ? 25 : node.xp;
  function update(data: any) {
    setValue(data);
    setIssue("");
    if (!past) save(dk, data);
  }
  function finish(data: any = true) {
    if (!past || phase === "field" || (phase === "test" && !isReview)) {
      save(pk, data);
      save(dk, {});
    }
    win(true);
    window.scrollTo(0, 0);
  }
  const sub = course[node.si],
    anchor = (
      w ? sub.lessons.find((l) => l.title === w.base) : sub.lessons[0]
    )! as Lab;
  const a = (s || p || w)!,
    hints = {
      ...anchor,
      ...a,
      teaching: s || p ? undefined : anchor.teaching,
    } as Lab;
  // Choose an input that exposes the real fault. Reuse it in the test,
  // implementation and field review, without gating a fix on an old test file.
  const caseIndex = s ? s.wrong[isReview && s.wrong.length > 1 ? 1 : 0] : 0;
  const prefix = s && !isReview ? "pass." + s.s + "-" + s.key + "-" : "";
  const suite = prefix ? log[prefix + "test"]?.value?.code : undefined;
  const prior = prefix ? log[prefix + "implement"]?.value : undefined;
  const spec: Spec =
    s && phase === "trace"
      ? { mode: "warm", tests: [[{}, s.out]], hint: s.hint }
      : w
        ? challenge(warmSpec(w))
        : s && phase === "test"
          ? testSpec(s, [caseIndex], 1)
          : review === 2
            ? challenge(codeSpec({ ...a, tests: batch(a.tests) }), 2)
            : challenge(codeSpec(a), caseIndex);
  const text =
    review === 2
      ? "The input is one batch. Produce its results in the same order."
      : phase === "trace"
        ? "What does the example display?"
        : phase === "break"
          ? "Enter the correct result or write Python that produces it."
          : phase === "test"
            ? "Compare the result for this input with the rule. How would you detect the defect?"
            : "Use any Python solution that produces the required result.";
  const stageIndex = phases.findIndex((k) => k === phase);
  const title = isReview
    ? [
        "A new failure case",
        "Strengthen your test suite",
        "A change in requirements",
      ][review]
    : node.title;
  const teaching = s ? (
    <>
      <div className="tag">
        <BookOpen />
        Why it works
      </div>
      <p>
        <Rich s={s.why} />
      </p>
      <div className="callout clinical">
        <div className="tag">
          <Stethoscope />
          At the bedside
        </div>
        <p>
          <Rich s={s.er} />
        </p>
      </div>
      {s.setup && (
        <details className="steps">
          <summary>Tool setup · {s.tools?.join(", ")}</summary>
          <p>
            <Rich s={s.setup} />
          </p>
          <small>Optional for the browser exercises.</small>
        </details>
      )}
      {phase !== "trace" && <Snippet text={s.demo} />}
      {phase === "trace" && (
        <div className="mobile-demo">
          <Snippet text={s.demo} />
        </div>
      )}
      <details className="steps">
        <summary>Walk through the example</summary>
        <Steps steps={s.steps} />
        {phase !== "trace" && <pre>{s.out}</pre>}
      </details>
    </>
  ) : w ? (
    <>
      <div className="tag">
        <BookOpen />
        Recall the lesson
      </div>
      <h3>{anchor.title}</h3>
      <p>
        <Rich s={anchor.teaching!.foundation} />
      </p>
      <div className="callout clinical">
        <div className="tag">
          <Stethoscope />
          At the bedside
        </div>
        <p>
          <Rich s={anchor.er} />
        </p>
      </div>
      <details className="steps">
        <summary>Practice the lesson technique</summary>
        <p>
          <Rich s={labGuides[w.key][0]} />
        </p>
      </details>
      <details className="steps">
        <summary>Review the previous example</summary>
        <Snippet text={anchor.demo} />
        <Steps steps={anchor.teaching!.steps} />
      </details>
    </>
  ) : (
    <>
      <div className="tag">
        <BookOpen />
        Independent practical
      </div>
      <h3>{sub.name}</h3>
      <p>
        Start with the input contract. Work one example on paper and identify a
        boundary case. Implement the rule and check your result.
      </p>
      <p>
        A result that passes a sample may still fail when order, size or a
        boundary changes. Treat the sample like an equipment test at the
        beginning of a shift. You still need to check the conditions you might
        actually encounter.
      </p>
      <details className="steps">
        <summary>Python return conventions</summary>
        <p>
          Use True, False and None for true, false and null. Return a list for
          an array. Numeric checks allow a tolerance of one part per billion or
          an absolute difference of 0.000000001.
        </p>
      </details>
    </>
  );
  return (
    <main className="wrap lesson studio">
      <div className="lessonhead">
        <button className="link" onClick={exit}>
          <Map size={18} />
          {isReview ? "Practice" : "Course map"}
        </button>
        <span className="meta">
          {sub.name} · {isReview ? "Review" : "Level " + node.ordinal}
        </span>
      </div>
      {won ? (
        <section className="card celebration">
          <Trophy size={60} color="var(--yellow)" />
          <div className="tag">
            {past ? "Practice complete" : "+" + pts + " XP"}
          </div>
          <h1>
            {phase === "field"
              ? "Fieldwork recorded"
              : phase === "test"
                ? "Defect caught"
                : phase === "break"
                  ? "Failure identified"
                  : phase === "trace"
                    ? "Result correct"
                    : spec.tests.length === 1
                      ? "Check passed"
                      : spec.tests.length + " checks passed"}
          </h1>
          <p>
            {s && phase === "break"
              ? s.trap
              : phase === "field"
                ? "Keep your artifacts for the independent project review."
                : phase === "test"
                  ? "Your check passed on this input. Keep it with your solution."
                  : s && phase === "implement" && !isReview
                    ? "Your code produced the required result. A fresh challenge will be ready in two days."
                    : node.title}
          </p>
          <button className="primary" onClick={isReview || past ? exit : next}>
            {isReview ? "Back to practice" : past ? "Course map" : "Continue"}
          </button>
        </section>
      ) : (
        <>
          <h1>{title}</h1>
          <div className="metadata">
            <span>
              <Clock3 />
              5–10 min{phase === "field" ? " per session" : ""}
            </span>
            <span>
              <Zap />
              {past ? "Practice" : "+" + pts + " XP"}
            </span>
            <Focus />
          </div>
          {s && !isReview && (
            <div className="phasebar" aria-label="Workshop sequence">
              {phases.map((key, i) => (
                <span
                  key={key}
                  className={stageIndex >= i ? "litstep" : ""}
                  aria-current={key === phase ? "step" : undefined}
                >
                  {labels[key]}
                </span>
              ))}
            </div>
          )}
          <div
            className={"split workbook " + (phase === "trace" ? "trace" : "")}
          >
            {phase === "trace" && (
              <section className="card learn">
                {teaching}
                <Sources refs={hints.refs} />
              </section>
            )}
            <section className="card learn">
              {phase === "field" ? (
                <>
                  <p>{action(node)}</p>
                  <Field
                    skill={s!}
                    data={value}
                    update={update}
                    finish={finish}
                    code={prior?.code}
                    caseIndex={
                      s!.wrong.includes(prior?.caseIndex)
                        ? prior.caseIndex
                        : caseIndex
                    }
                    suite={suite}
                  />
                </>
              ) : (
                <>
                  <div className="tag">
                    <FlaskConical />
                    {labels[phase]}
                  </div>
                  {isReview && <h3>{node.title}</h3>}
                  {!w && (
                    <p>
                      <Rich s={!isReview ? action(node) || text : text} />
                    </p>
                  )}
                  {s && phase === "trace" ? (
                    <>
                      <div className="desk-demo">
                        <Snippet text={s.demo} />
                      </div>
                      <Requirements
                        supplied="The complete program above is one test case."
                        write="Enter the output or write a Python program that prints it."
                      />
                      <LabEditor
                        simple
                        code=""
                        filename="trace.py"
                        draft={value.text}
                        hint={s.hint}
                        write={(text) => update({ text })}
                        acceptResult={(v) => check(v, s.out, true)}
                        preview={(v) => answerPreview(v, spec)}
                        judge={(v) => judge(v, spec)}
                        onGrade={(out) => {
                          if (out.trim() === "PASS") finish();
                        }}
                      />
                    </>
                  ) : (
                    <>
                      <h3>
                        {review === 2
                          ? "Original rule"
                          : w
                            ? "Your task"
                            : "Requirement"}
                      </h3>
                      <p>
                        <Rich s={a.task} />
                      </p>
                      {phase === "break" && s ? (
                        <>
                          <Snippet text={s.bad} />
                          <Requirements
                            supplied={"Input " + python(s.tests[caseIndex][0])}
                            write="Enter the correct result, print it using x or return it from solve(x)."
                          />
                          <LabEditor
                            simple
                            code=""
                            filename="repair.py"
                            draft={value.text}
                            hint={s.hint}
                            write={(text) => update({ text })}
                            acceptResult={(v) => {
                              const expected = s.tests[caseIndex][1];
                              return (
                                (typeof expected === "string" &&
                                  check(v, expected, true)) ||
                                check(v, python(expected), true)
                              );
                            }}
                            preview={(v) => answerPreview(v, spec)}
                            judge={(v) => judge(v, spec)}
                            onGrade={(out) => {
                              if (out.trim() === "PASS")
                                finish({ exposed: caseIndex });
                            }}
                          />
                        </>
                      ) : (
                        <>
                          {phase === "test" && s ? (
                            <>
                              {!isReview && s.tests[caseIndex] && (
                                <div className="jr-note">
                                  You found the failure on{" "}
                                  <code>
                                    solve({python(s.tests[caseIndex][0])})
                                  </code>
                                  . Which part of the result distinguishes the
                                  working version from the faulty one?
                                </div>
                              )}
                              <h3>Faulty version</h3>
                              <Snippet text={s.bad} />
                              <details className="steps">
                                <summary>
                                  How to write a regression test
                                </summary>
                                <p>
                                  A regression test is a repeatable check that
                                  catches a defect if it returns. The lab
                                  supplies a function named{" "}
                                  <code>candidate</code>. An <code>assert</code>{" "}
                                  requires a true expression. For a different
                                  task that doubles a number, you could write
                                </p>
                                <Snippet
                                  text={
                                    "def test(candidate):\n    assert candidate(2) == 4"
                                  }
                                />
                                <p>
                                  For decimals, use{" "}
                                  <code>abs(actual - expected) &lt; 1e-8</code>.
                                  Check the single input below.
                                </p>
                              </details>
                            </>
                          ) : (
                            <>
                              <small>
                                Use True, False and None for Boolean values and
                                null. The editor accepts Python’s standard
                                library.
                              </small>
                            </>
                          )}
                          {s && phase === "implement" && suite && (
                            <details className="steps">
                              <summary>Your saved regression check</summary>
                              <p>
                                Compare your solution with the behavior you
                                checked earlier.
                              </p>
                              <Snippet text={suite} />
                            </details>
                          )}
                          <PythonChecks spec={spec} />
                          {w && (
                            <>
                              <details className="work-tip">
                                <summary>Pro tip · What to watch for</summary>
                                <p>{labGuides[w.key][1]}</p>
                              </details>
                            </>
                          )}
                          <div className="between labtitle">
                            <span className="tag">
                              <Code2 />
                              Python 3
                            </span>
                            <small>
                              {spec.tests.length}{" "}
                              {spec.tests.length === 1 ? "case" : "cases"}
                            </small>
                          </div>
                          <LabEditor
                            code={
                              w
                                ? w.starter
                                : phase === "test"
                                  ? "def test(candidate):\n    "
                                  : "def solve(x):\n    "
                            }
                            draft={value.code}
                            write={(code) => update({ code })}
                            filename={node.id + ".py"}
                            hint={spec.hint}
                            preview={(code) => judge(code, spec, true)}
                            judge={(code) => judge(code, spec)}
                            onGrade={(out, code) => {
                              if (out.trim() === "PASS")
                                finish({ code, caseIndex, checks: 1 });
                              else
                                setIssue(
                                  "Revise your program above and try again. Your draft is saved.",
                                );
                            }}
                          />
                        </>
                      )}
                    </>
                  )}
                </>
              )}
              {issue && (
                <p role="alert" className="warn">
                  {issue}
                </p>
              )}
              {(!p || issue) && (
                <Guide
                  l={hints}
                  task={a.task}
                  predict={phase === "trace" || phase === "break"}
                />
              )}
            </section>
            {phase !== "trace" && (
              <aside className="card learn reference">
                {teaching}
                <Sources refs={hints.refs} />
              </aside>
            )}
          </div>
        </>
      )}
    </main>
  );
}
