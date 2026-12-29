"use client";
import { Editor } from "./editor";
import { action, labGuides } from "../course/coach";
import {
  challengeInput,
  selectedVariant,
  lessonTests,
  warmFor,
} from "../course/special-case";
import { useTeacher } from "./teacher";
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
  CheckCircle2,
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
  type Case,
  examples,
  python,
  batch,
} from "../course/stack";
import {
  judge,
  codeSpec,
  warmSpec,
  testSpec,
  observeSpec,
} from "../course/grader";
import { Guide, download } from "./play";
import LabEditor from "./lab";
import { Sources, Steps, Rich } from "./teaching";
import { Snippet } from "./snippet";
import course from "../course/content.json";

function Examples({ rows, fn = "solve" }: { rows: Case[]; fn?: string }) {
  return (
    <div className="fixtures">
      {rows.map(([v, y], i) => (
        <div key={i}>
          <code>
            {fn}({python(v)})
          </code>
          <small>Expected return</small>
          <code>{python(y)}</code>
        </div>
      ))}
    </div>
  );
}
function Field({
  skill,
  focus,
  code,
  legacy,
  data,
  update,
  finish,
}: {
  skill: Skill;
  focus: number;
  code?: string;
  legacy: boolean;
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
  // Old saved three-call suites remain usable alongside a single new check.
  const fixture = legacy
    ? [...new Set([focus, ...examples(skill, 1)])]
    : [focus];
  const input = skill.tests[focus];
  const valid =
    (internal
      ? data.verified && !!data.script
      : skill.field.every((_, i) => data["step" + i])) &&
    data.file?.hash &&
    fields.every(([k, , , min]) => (data[k] || "").trim().length >= min) &&
    new Set(fields.map(([k]) => data[k]?.trim())).size === 4 &&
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
          ? "Run an experiment on your saved code and on a version with a known defect. Studio records the test file here."
          : "Use a practice folder and synthetic inputs. Setup and longer experiments can span sessions."}
      </p>
      <h3>Test input</h3>
      <Snippet text={"solve(" + python(input[0]) + ")"} />
      <details>
        <summary>Optional prediction with your saved function</summary>
        <p>
          Predict the result from your implementation. The lab runs your saved
          code against this case. Use a Python value, including quotes around
          text.
        </p>

        {data.checked ? (
          <p className="success">
            <CheckCircle2 size={17} />
            Prediction and saved code agree.
          </p>
        ) : code ? (
          <LabEditor
            code=""
            filename="prediction.txt"
            mode="prediction"
            draft={data.prediction}
            write={(v) => update({ ...data, prediction: v.slice(0, 220) })}
            judge={(v) =>
              judge(v, observeSpec({ ...skill, tests: [input] }, code))
            }
            onGrade={(out) => {
              if (out.trim() === "PASS") update({ ...data, checked: true });
            }}
          />
        ) : (
          <p>
            Return to the course map and complete the Build step on this
            account.
          </p>
        )}
      </details>
      {internal ? (
        <>
          <h3>Build a regression test</h3>
          <p>{skill.task}</p>
          <details>
            <summary>Compare your function and the faulty version</summary>
            <Snippet text={code || ""} />
            <Snippet text={skill.bad} />
          </details>
          <p>
            Use test(candidate) with this input. Accept the required result on
            your saved function and raise an AssertionError on the faulty
            version.
          </p>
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
              judge={(v) =>
                judge(v, { ...testSpec(skill, fixture, 1), saved: code })
              }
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
                  command:
                    "Studio · reference, saved solution and defect replay",
                  file: { hash, size: bytes.length },
                });
              }}
            />
          ) : (
            <small>
              Complete the Build lesson to test your saved function.
            </small>
          )}
          {data.verified && (
            <p className="success">
              Saved implementation accepted. Known defect caught.
            </p>
          )}
          <details>
            <summary>Professional follow-up</summary>
            <Steps steps={skill.field} />
          </details>
        </>
      ) : (
        <>
          <h3>Run the experiment</h3>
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
      <h3>Save your evidence</h3>
      <p>
        Describe the observed change and remaining limitation for your reviewer.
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
              required
              minLength={min}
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
                  required
                  minLength={min}
                  placeholder={placeholder}
                  value={data[k] || ""}
                  onChange={(e) => update({ ...data, [k]: e.target.value })}
                />
              ) : (
                <input
                  maxLength={360}
                  required
                  minLength={min}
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
              ? "Your passing suite is stored in your portfolio."
              : "Only the file size and fingerprint are stored. The file stays on this device."}
        </small>
        {issue && <p role="alert">{issue}</p>}
        <label className="confirm">
          <input
            type="checkbox"
            checked={!!data.done}
            onChange={(e) => update({ ...data, done: e.target.checked })}
          />
          I ran this work myself and can reproduce it for an independent
          reviewer.
        </label>
        <button className="primary" disabled={!valid}>
          Record fieldwork
        </button>
        {!valid && (
          <small>
            {internal
              ? "Run the regression test and record your observations."
              : "Finish the checklist, complete the four notes and fingerprint the file."}{" "}
            Use at least 20 characters for results and 15 for limitations.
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
  framed = false,
}: {
  framed?: boolean;
  node: Entry;
  log: Log;
  save: (k: string, v: any) => void;
  next: () => void;
  exit: () => void;
  review?: number;
}) {
  const { skill: s, practical: p } = node;
  const w = node.warm ? warmFor(node, log) : undefined;
  const teacher = useTeacher();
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
    teacher.clear();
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
  const tests =
    review === 2
      ? batch(a.tests)
      : isReview || w
        ? a.tests
        : lessonTests(node, log);
  const focus = tests[0];
  const prefix = s && !isReview ? "pass." + s.s + "-" + s.key + "-" : "";
  const broken = prefix ? log[prefix + "break"]?.value : undefined;
  const implementation = prefix ? log[prefix + "implement"]?.value : undefined;
  const defect = broken?.exposed;
  // Only older drafts and reviews can include a table of three calls.
  const indices = !s
    ? []
    : isReview
      ? examples(s, 1)
      : broken && broken.variant === undefined
        ? examples(s, 0)
        : [s.tests.indexOf(focus)];
  const spec = w
    ? warmSpec(w)
    : s && phase === "test"
      ? {
          ...testSpec(s, indices, isReview ? 3 : 1),
          // A saved implementation belongs to its own selected input.
          saved:
            implementation?.variant === undefined ||
            implementation.variant === (broken?.variant ?? 0)
              ? implementation?.code
              : undefined,
        }
      : codeSpec({ ...a, tests });
  const text =
    review === 2
      ? "Adapt the function for a batch. The new x is a list of the inputs below. Return a list of their results in the same order, including repeats. An empty batch returns an empty list."
      : phase === "test"
        ? isReview
          ? "Test all three inputs. Accept correct results and catch the fault."
          : "Write test(candidate) for this call. It must accept a correct result and catch the defect by raising an AssertionError."
        : phase === "break" && !isReview
          ? "Repair solve(x) for the failing call below. Only this call is checked."
          : phase === "implement" || p
            ? "Write solve(x) and return the requested result for this input. Only this call is checked."
            : action(node) || "Find the call that exposes the defect.";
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
      <h3>Walk through the example</h3>
      {phase === "trace" && (
        <div className="mobile-demo">
          <Snippet text={s.demo} />
        </div>
      )}
      <Steps steps={s.steps} />
      {phase !== "trace" && <pre>{s.out}</pre>}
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
        boundary case. Implement the rule, then check the supplied call.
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
      {teacher.popup}
      {!framed && (
        <div className="lessonhead">
          <button className="link" onClick={exit}>
            <Map size={18} />
            {isReview ? "Practice" : "Course map"}
          </button>
          <span className="meta">
            {sub.name} · {isReview ? "Review" : "Level " + node.ordinal}
          </span>
        </div>
      )}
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
                  ? isReview
                    ? "Failure identified"
                    : "Function repaired"
                  : phase === "trace"
                    ? "Prediction correct"
                    : "Check passed"}
          </h1>
          <p>
            {s && phase === "break"
              ? s.trap
              : phase === "field"
                ? "Keep your artifacts for the independent project review."
                : phase === "test"
                  ? "Your suite accepts the correct behavior and rejects the broken implementation."
                  : s && phase === "implement" && !isReview
                    ? "Your function returned the requested result. A review will be ready in two days."
                    : node.title}
          </p>
          <button className="primary" onClick={isReview || past ? exit : next}>
            {isReview ? "Back to practice" : past ? "Course map" : "Continue"}
          </button>
        </section>
      ) : (
        <>
          {!framed && (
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
            </>
          )}
          <div className="split workbook">
            <section className="card learn">
              {phase === "field" ? (
                <>
                  <p>
                    Run a test on your saved code and record what the result
                    tells you.
                  </p>
                  <Field
                    skill={s!}
                    focus={s!.tests.indexOf(focus)}
                    data={value}
                    update={update}
                    finish={finish}
                    code={implementation?.code}
                    legacy={
                      !!implementation && implementation.variant === undefined
                    }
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
                      <Rich s={text} />
                    </p>
                  )}
                  {s && phase === "trace" ? (
                    <>
                      <div className="desk-demo">
                        <Snippet text={s.demo} />
                      </div>
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (check(value.text || "", s.out)) finish();
                          else
                            teacher.hint([
                              "Follow the first assignment and record each change up to the print call.",
                              "Check whether Python prints text, a number or a collection. Compare punctuation, spaces and letter case.",
                              s.hint,
                            ]);
                        }}
                      >
                        <Editor
                          label="Printed output"
                          rows={2}
                          maxLength={200}
                          value={value.text || ""}
                          write={(text) => update({ text })}
                        />
                        <button
                          className="primary"
                          disabled={!value.text?.trim()}
                        >
                          Check prediction
                        </button>
                      </form>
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
                      {phase === "break" && s && !isReview ? (
                        <>
                          <Snippet text={"solve(" + python(focus![0]) + ")"} />
                          <LabEditor
                            filename={node.id + ".py"}
                            code={s.bad}
                            draft={value.code}
                            write={(code) => update({ code })}
                            judge={(code) => judge(code, spec)}
                            onGrade={(out, code) => {
                              if (out.trim() === "PASS")
                                finish({
                                  code,
                                  exposed: s.tests.indexOf(focus),
                                  variant: selectedVariant(node, log),
                                });
                            }}
                          />
                        </>
                      ) : phase === "break" && s ? (
                        <>
                          <Snippet text={s.bad} />
                          <div className="choices">
                            {indices.map((i) => (
                              <button
                                key={i}
                                onClick={() => update({ answer: i })}
                                aria-pressed={value.answer === i}
                              >
                                <code>solve({python(s.tests[i][0])})</code>
                                <small>Expected {python(s.tests[i][1])}</small>
                              </button>
                            ))}
                          </div>
                          <button
                            className="primary wide"
                            disabled={value.answer === undefined}
                            onClick={() =>
                              s.wrong.includes(value.answer)
                                ? finish({ exposed: value.answer })
                                : teacher.hint([
                                    "Trace one call at a time. Follow the values through the faulty function.",
                                    "Compare the value it returns with the rule, including edge cases and types.",
                                    s.hint,
                                  ])
                            }
                          >
                            Check case
                          </button>
                        </>
                      ) : (
                        <>
                          {phase === "test" && s ? (
                            <>
                              {!isReview && s.tests[defect] && (
                                <div className="jr-note">
                                  Make the failure you found repeatable. Compare
                                  a correct implementation with the faulty one.
                                </div>
                              )}
                              <h3>Faulty version</h3>
                              <Snippet text={s.bad} />
                              <details
                                className="steps"
                                open={node.si === 0 && !isReview}
                              >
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
                                    "def test(candidate):\n    assert candidate(2) == 4\n    assert candidate(-1) == -2"
                                  }
                                />
                                <p>
                                  For decimals, use{" "}
                                  <code>abs(actual - expected) &lt; 1e-8</code>.
                                  Use the supplied input. Your check must fail
                                  when the fault occurs.
                                </p>
                              </details>
                              {isReview ? (
                                <Examples
                                  rows={indices.map((i) => s.tests[i])}
                                  fn="candidate"
                                />
                              ) : (
                                <Snippet text={challengeInput(node, log)} />
                              )}
                            </>
                          ) : w ? (
                            <>
                              <small>Supplied input</small>
                              <Snippet text={challengeInput(node, log)} />
                            </>
                          ) : (
                            <>
                              {isReview ? (
                                <Examples rows={tests.slice(0, 2)} />
                              ) : (
                                <Snippet text={challengeInput(node, log)} />
                              )}
                              <small>
                                Use True, False and None for Boolean values and
                                null. The editor accepts Python’s standard
                                library.
                              </small>
                            </>
                          )}
                          {w && (
                            <>
                              <p>
                                {w.starter
                                  ? "Repair the starter or replace it."
                                  : "Write a Python script."}{" "}
                                Run it to check this input. You can use any
                                approach that produces the requested result.
                              </p>
                              <details className="work-tip">
                                <summary>Pro tip · What to watch for</summary>
                                <p>{labGuides[w.key][0]}</p>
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
                              {phase === "test"
                                ? "2 implementations"
                                : w
                                  ? "One input"
                                  : isReview
                                    ? "Review checks"
                                    : "One call"}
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
                            judge={(code) => judge(code, spec)}
                            onGrade={(out, code) => {
                              if (out.trim() === "PASS")
                                finish({
                                  code,
                                  ...(s && phase === "implement" && !isReview
                                    ? { variant: selectedVariant(node, log) }
                                    : {}),
                                });
                              else
                                setIssue(
                                  "Edit the same program above and run the checks again. Your draft is saved.",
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
                  predict={phase === "trace" || (isReview && phase === "break")}
                />
              )}
            </section>
            <aside className="card learn reference">
              <details className="steps" open={!framed}>
                <summary>Lesson notes</summary>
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
                {teaching}
              </details>
              <Sources refs={hints.refs} />
            </aside>
          </div>
        </>
      )}
    </main>
  );
}
