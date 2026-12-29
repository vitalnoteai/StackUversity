import { ArrowRight, BookOpen, Lightbulb, Play } from "lucide-react";
import {
  firstRun,
  challengeInfo,
  challengeParts,
  changedExample,
  controlOptions,
  practiceCases,
  walkthrough,
} from "../course/paths/practice-lesson";
import { useTeacher } from "./teacher";
import { Figure } from "./operations";
import { useMemo, useRef, useState } from "react";
import { type Objective } from "../course/paths/program";
import {
  assignment,
  carry,
  correctAnswer,
  diagnose,
  guide,
  pathway,
  readResult,
  type Result,
} from "../course/paths/sequence";
import { incident } from "../course/paths/labs";
import { download } from "./play";
type Props = {
  o: Objective;
  d: any;
  update: (data: Record<string, unknown>) => void;
  select: (id: string) => void;
  apply: () => void;
  completed: (o: Objective) => boolean;
  previousNote?: string;
};
export function Access({ o }: { o: Objective }) {
  const g = guide(o);
  const jump = (href: string, label: string) => (
    <a
      key={href}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      referrerPolicy="no-referrer"
    >
      {label} ↗
    </a>
  );
  if (!o.doc)
    return (
      <small>
        Free practice · no external account needed. Use synthetic examples or
        paper for your first attempt.
      </small>
    );
  const fallback =
    /substitute|alternative|migration|migrate|Rebuild in|equivalent|instead|compare in/i.test(
      g.note,
    );
  return (
    <div className="lesson-access">
      <strong>Included in StackUversity</strong>
      <span>
        Run this lesson and its practical here for free. No subscription, API
        key or outside account required.
      </span>
      <details>
        <summary>Optional references and provider access</summary>
        {g.url &&
          jump(
            g.url,
            (fallback
              ? "Free alternative"
              : g.url.includes("pypi.org")
                ? "Local package"
                : ["t08-18", "t23-17"].includes(o.id) ||
                    g.url.match(
                      /play|fiddle|snack|editor|\.live|\.new|godbolt|dartpad|swish|remix|shell\.duckdb/,
                    )
                  ? "Browser workspace"
                  : "Download or setup") +
              " · " +
              new URL(g.url).hostname,
          )}
        {g.note && <span>{g.note}</span>}
        {g.provider &&
          g.provider !== g.url &&
          jump(
            g.provider,
            g.legacy
              ? "Existing workspace only"
              : g.local
                ? "Optional · " + o.name + " site or account"
                : "Open " + o.name + " · use your own access",
          )}
        {g.provider && (
          <small>
            {g.local
              ? "For installed tools, sign in inside the app if needed. "
              : "Sign in on the provider’s site if needed. "}
            Check plan limits first. Skip billing, trials and upgrades. Return
            here to check your work. StackUversity never needs your provider
            credentials.
          </small>
        )}
        {jump(o.doc, o.name + " reference")}
      </details>
    </div>
  );
}
function Surface({
  o,
  active,
  focus,
}: {
  o: Objective;
  active: number;
  focus: (n: number) => void;
}) {
  const g = guide(o),
    [start, action, result] = g.steps;
  const style = !o.doc
    ? "paper"
    : o.area === 7
      ? "chat"
      : o.area === 9 || o.area === 14
        ? "canvas"
        : [3, 8, 10, 13].includes(o.area)
          ? "editor"
          : [1, 2, 4, 5, 6, 11, 12, 17, 18].includes(o.area)
            ? "terminal"
            : "paper";
  const text = [
    g.about,
    g.example || o.task,
    g.hint ||
      "Look for “" +
        result +
        "” after “" +
        action +
        "”. Work out the example before changing its inputs.",
  ];
  return (
    <div className={"lesson-surface " + style}>
      <small>
        {o.name} · {o.doc ? "interactive diagram" : "worked method"} · practice
        only
      </small>
      <div className="lesson-zones">
        {g.steps.map((s, i) => (
          <button key={i} aria-pressed={i === active} onClick={() => focus(i)}>
            <small>
              {i + 1} {["Start", "Action", "Result"][i]}
            </small>
            {style === "terminal" && i === 1 ? "$  " : ""}
            {s}
          </button>
        ))}
      </div>
      <div className="lesson-pane" aria-live="polite">
        <strong>{[start, action, result][active]}</strong>
        <div>{text[active]}</div>
        {style === "chat" && active === 1 && (
          <code>Brief → response → check against original</code>
        )}
      </div>
    </div>
  );
}
type RouteProps = Pick<Props, "o" | "select" | "completed" | "previousNote">;
function Path({ o, select, completed, previousNote }: RouteProps) {
  const path = pathway(o);
  const finished = path.all.filter(completed).length;
  return (
    <div className="lesson-path">
      <small>
        {o.group} · {path.index + 1} of {path.all.length} · {finished} practiced
      </small>
      <details>
        <summary>Follow this pathway</summary>
        {path.prior && (
          <>
            <button className="link" onClick={() => select(path.prior!.id)}>
              Previous · {path.prior.name} {completed(path.prior) ? "✓" : ""}
            </button>
            <p>
              Can you explain how “{guide(path.prior).steps[1]}” affects “
              {guide(path.prior).steps[2]}”?
            </p>
          </>
        )}
        {previousNote && (
          <div className="jr-note">From your previous lab · {previousNote}</div>
        )}
        <label>
          Go to a lesson
          <select value={o.id} onChange={(e) => select(e.target.value)}>
            {path.all.map((v, i) => (
              <option key={v.id} value={v.id}>
                {i + 1}. {v.name}
                {completed(v) ? " ✓" : ""}
              </option>
            ))}
          </select>
        </label>
        {path.advance && (
          <button className="link" onClick={() => select(path.advance!.id)}>
            Continue to {path.advance.group}
            {path.advance.id === "defense" ? " · defense" : ""}
          </button>
        )}
        <p>
          {o.doc
            ? "Choose the tools relevant to your project. Compare alternatives in any order."
            : "Work through this sequence in order or revisit an earlier method."}{" "}
          Your existing course progress stays separate.
        </p>
      </details>
    </div>
  );
}

export function ToolGuide({
  practice,
  go,
  ...props
}: RouteProps & {
  practice: boolean;
  go: (part: number) => void;
}) {
  const { o } = props;
  const g = guide(o);
  const [zone, focus] = useState(0);
  if (!practice)
    return (
      <div className="split workbook basics">
        <section className="card learn">
          <div className="tag">
            <BookOpen /> Learn
          </div>
          <h2>{g.about}</h2>
          <p>
            Explore the starting point, the action and the result. Select each
            step to see how it works.
          </p>
          <Surface o={o} active={zone} focus={focus} />
        </section>
        <section className="card learn">
          <div className="tag">
            <Lightbulb /> Worked example
          </div>
          <h2>{g.steps[1]}</h2>
          <p>{g.example || incident(o).example}</p>
          <div className="callout clinical">
            <div className="tag">What to look for</div>
            <p>{g.hint}</p>
          </div>
          <Path {...props} />
          <details>
            <summary>Setup and references</summary>
            <Access o={o} />
          </details>
          <button className="primary advance" onClick={() => go(1)}>
            <Play size={16} /> Open practice
          </button>
        </section>
      </div>
    );
  return <Practice key={o.id} o={o} go={go} />;
}

function fieldName(k: string) {
  return k.replace(/([A-Z])/g, " $1").replace("I D", "ID");
}

// Extra tool-specific exercises are available without leaving the sandbox.
// They never gate the challenge or write into a saved task.
function ToolDrills({ o }: { o: Objective }) {
  const walk = walkthrough(o),
    first = firstRun(o);
  const [choice, pick] = useState("");
  const [value, edit] = useState("");
  const [checked, check] = useState(false);
  const teacher = useTeacher();
  return (
    <details>
      <summary>Optional · More with {o.name}</summary>
      <p>{walk.prompt}</p>
      {walk.question && <h3>{walk.question}</h3>}
      <div className="st-actions">
        {walk.options.map((item) => (
          <button
            className="secondary"
            aria-pressed={choice === item}
            key={item}
            onClick={() => {
              pick(item);
              if (item !== walk.result)
                teacher.hint([
                  "Identify the starting state and what changed.",
                  "Follow the operation once. Which option describes its effect?",
                ]);
              else teacher.clear();
            }}
          >
            {item}
          </button>
        ))}
      </div>
      {choice === walk.result && <p>Correct.</p>}
      <form
        className="st-review"
        onSubmit={(e) => {
          e.preventDefault();
          check(true);
          if (!first.matches(value))
            teacher.hint([
              "Check the wording and the form of the requested result.",
              "Compare the names, values and punctuation to the input. Preserve capitalization in identifiers.",
            ]);
          else teacher.clear();
        }}
      >
        <label>
          {first.prompt}
          <input
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            value={value}
            maxLength={180}
            onChange={(e) => {
              edit(e.target.value);
              check(false);
            }}
          />
        </label>
        <button className="secondary" disabled={!value.trim()}>
          Check extra exercise
        </button>
        {checked && first.matches(value) && <p>Correct.</p>}
      </form>
      {teacher.popup}
    </details>
  );
}

function Practice({ o, go }: { o: Objective; go: (part: number) => void }) {
  const cases = useMemo(() => practiceCases(o), [o]);
  const [sample, setSample] = useState(cases[0]);
  const [previous, compare] = useState<typeof sample>();
  function change(next: typeof sample) {
    compare(sample);
    setSample(next);
  }
  return (
    <div className="split workbook basics">
      <section className="card learn">
        <div className="tag">
          <Play /> Practice · Ungraded
        </div>
        <h2>{sample.title}</h2>
        <p>{sample.rule}</p>
        <div className="st-review">
          <div className="st-actions">
            {(["n", "b", "mode"] as const).map((key, i) => {
              const options = controlOptions(cases, sample, key);
              if (options.length < 2) return null;
              return (
                <label key={key}>
                  {key === "mode"
                    ? "Test condition"
                    : sample.labels[i] || "Input " + (i + 1)}
                  <select
                    value={sample.controls[key]}
                    onChange={(e) =>
                      change(
                        options.find(
                          (v) => v.controls[key] === Number(e.target.value),
                        )!,
                      )
                    }
                  >
                    {options.map((v) => (
                      <option key={v.controls[key]} value={v.controls[key]}>
                        {key === "mode"
                          ? v.controls.mode
                            ? "Changed"
                            : "Baseline"
                          : v.controls[key]}
                      </option>
                    ))}
                  </select>
                </label>
              );
            })}
          </div>
          <Figure input={sample.input} title={sample.title} />
          <code className="lesson-case">{sample.input}</code>
          <div className="st-actions">
            <button
              className="secondary"
              onClick={() => change(changedExample(cases, sample))}
            >
              Change input
            </button>
            <button
              className="link"
              onClick={() => {
                setSample(cases[0]);
                compare(undefined);
              }}
            >
              Reset example
            </button>
          </div>
        </div>
      </section>
      <section className="card learn">
        <div className="tag">
          <Lightbulb /> Worked result
        </div>
        <div className="py-output" aria-live="polite">
          {Object.entries(sample.expected).map(([field, value], i) => (
            <div key={field}>
              <strong>
                {fieldName(field)} · {value}
              </strong>
              {previous && previous.expected[field] !== value && (
                <small> Previously {previous.expected[field]}</small>
              )}
              <p>{sample.hints[i]}</p>
            </div>
          ))}
        </div>
        <p>
          Change an input to see how it affects the result. Nothing here changes
          your saved work.
        </p>
        <button className="primary advance" onClick={() => go(2)}>
          Start challenge <ArrowRight size={17} />
        </button>
        <ToolDrills o={o} />
      </section>
    </div>
  );
}

export function ToolLesson({
  o,
  d,
  update,
  select,
  apply,
  completed,
  previousNote,
}: Props) {
  const progress = d.sequence || {};
  const {
    variant,
    legacy,
    key,
    step,
    firstRun: resume,
  } = challengeInfo(progress);
  const lab = incident(o, variant, legacy);
  const fields = Object.keys(lab.expected);
  const answers: Result = progress[key] || {};
  const [loading, wait] = useState(false);
  const [error, report] = useState("");
  const teacher = useTeacher();
  const current = useRef(d);
  current.current = d;
  const heading = useRef<HTMLHeadingElement>(null);
  const path = pathway(o);
  const completedCase = step === 2;
  const savedShortAnswer =
    resume || (completedCase && progress.finishedShortAnswer);
  function save(p: Record<string, unknown>, extra = {}) {
    update({
      workspaceEdition: d.sequence ? d.workspaceEdition : 1,
      sequence: {
        ...progress,
        ...(resume ? {} : { practiceVersion: 3, variant, legacy }),
        ...p,
      },
      ...extra,
    });
  }
  function advance() {
    teacher.clear();
    report("");
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: "start" });
    });
  }
  function check(values: Result, fromFile = false) {
    const mistakes = diagnose(o, variant, values, legacy);
    const firstMiss = mistakes.find((m) => m.startsWith(fields[0] + " · "));
    // One exercise has two parts. The learner can also supply both in one file.
    const finish = fromFile || step === 1;
    const miss = finish ? mistakes[0] : firstMiss;
    const submitted = { [key]: values };
    const meta = { attempts: (d.attempts || 0) + 1 };
    if (miss) {
      const k = fields.findIndex((name) => miss.startsWith(name + " · "));
      teacher.hint([
        k === 0 && lab.title.endsWith("rebuild the target graph")
          ? "Trace the requested chain from its oldest dependency toward the target. Look for the first outdated output."
          : lab.hints[k] || "Compare the submitted fields with the input.",
        "Trace the rule on the same input from the beginning. Check " +
          fieldName(fields[k] || fields[0]) +
          " before moving on.",
        "Check the requested units and keep identifiers, path names and leading zeros exactly as written.",
      ]);
      save(
        {
          ...submitted,
          retries: (progress.retries || 0) + 1,
          interpreted: !firstMiss,
          ...(!firstMiss ? { done: Math.max(progress.done || 0, 2) } : {}),
        },
        meta,
      );
      return;
    }
    save(
      {
        ...submitted,
        guided: true,
        interpreted: true,
        done: finish ? 4 : Math.max(progress.done || 0, 2),
        ...(finish ? { [key + "Passed"]: values } : {}),
      },
      { ...meta, correct: true },
    );
    advance();
  }
  async function load(file?: File) {
    if (!file) return;
    wait(true);
    try {
      if (file.size > 8000) throw Error("Use just the small case JSON file.");
      const v = readResult(o, variant, await file.text(), legacy);
      if (!heading.current) return;
      if (current.current !== d)
        throw Error(
          "The exercise changed while reading. Select your file again.",
        );
      report("");
      check(v, true);
    } catch (e) {
      report(
        e instanceof SyntaxError
          ? "Use valid JSON. Keep the assignment, scenario and input unchanged."
          : (e as Error).message,
      );
    } finally {
      wait(false);
    }
  }
  const g = guide(o);
  return (
    <>
      <Path
        o={o}
        select={select}
        completed={completed}
        previousNote={previousNote}
      />
      <h2 tabIndex={-1} ref={heading}>
        {completedCase
          ? "Challenge complete"
          : savedShortAnswer
            ? "Resume your saved answer"
            : lab.title}
      </h2>
      {savedShortAnswer && !completedCase && (
        <>
          <p>
            You already completed the first part in an earlier lesson. Finish
            the question you started.
          </p>
          <form
            className="st-review"
            onSubmit={(e) => {
              e.preventDefault();
              if (correctAnswer(o, progress.answer || "")) {
                save({
                  passedAnswer: progress.answer,
                  finishedShortAnswer: true,
                  done: 4,
                });
                advance();
              } else {
                teacher.hint([
                  "Identify the input in your saved question. Which operation does it request?",
                  "Check the format and casing of your response. Keep only the requested value.",
                ]);
                save({ retries: (progress.retries || 0) + 1 });
              }
            }}
          >
            <label>
              {g.question}
              <input
                type="text"
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                maxLength={180}
                value={progress.answer ?? ""}
                onChange={(e) => save({ answer: e.target.value })}
              />
            </label>
            <button className="primary" disabled={!progress.answer?.trim()}>
              Check answer
            </button>
          </form>
        </>
      )}
      {!savedShortAnswer && !completedCase && (
        <>
          <p>{lab.rule}</p>
          <Figure title={lab.title} input={lab.input} />
          <code className="lesson-case">{lab.input}</code>
          <div className="lesson-track" aria-label="Challenge parts">
            {challengeParts.map((part, i) => (
              <button
                key={part}
                aria-pressed={i === step}
                disabled={loading || i >= step}
                onClick={() => {
                  save({ interpreted: false });
                  advance();
                }}
              >
                {i < step ? "✓ " : i + 1 + ". "}
                {part}
              </button>
            ))}
          </div>
          {step === 1 && (
            <p>
              ✓ {fieldName(fields[0])} · {answers[fields[0]]}
            </p>
          )}
          <p>
            {step === 0
              ? "Read the input and work out the first value."
              : "Use the same input to finish the result."}
          </p>
          <form
            className="st-review"
            onSubmit={(e) => {
              e.preventDefault();
              check(answers);
            }}
          >
            {(step === 0 ? fields.slice(0, 1) : fields.slice(1)).map((k) => (
              <label key={k}>
                {fieldName(k)}
                <input
                  type="text"
                  autoComplete="off"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  maxLength={120}
                  value={answers[k] ?? ""}
                  disabled={loading}
                  onChange={(e) => {
                    report("");
                    save({ [key]: { ...answers, [k]: e.target.value } });
                  }}
                />
              </label>
            ))}
            <button className="primary" disabled={loading}>
              {step === 0 ? "Check interpretation" : "Check result"}
            </button>
          </form>
          <details>
            <summary>Use the same case in a file</summary>
            <p>
              Enter both parts in the downloaded file. Keep IDs as strings,
              including leading zeros. Only your answers are saved.
            </p>
            <button
              className="secondary"
              onClick={() =>
                download(
                  o.id + "-case-" + variant + ".json",
                  JSON.stringify(assignment(o, variant, legacy), null, 2),
                )
              }
            >
              Download case
            </button>
            <label>
              Check returned case
              <input
                type="file"
                accept=".json"
                disabled={loading}
                onChange={(e) => {
                  load(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
          </details>
          {error && (
            <div className="jr-note" role="alert">
              {error}
            </div>
          )}
        </>
      )}
      {completedCase && (
        <>
          <p>
            Your challenge is complete. Apply the skill in the free workspace
            and save evidence for independent review.
          </p>
          <details>
            <summary>Review your work</summary>
            {progress.passedAnswer && (
              <>
                <p>{g.question}</p>
                <code>{progress.passedAnswer}</code>
              </>
            )}
            {(["repair", "transfer"] as const).map((name, i) => {
              const result = progress[name + "Passed"] || progress[name];
              if (!result) return null;
              return (
                <div key={name}>
                  <code className="lesson-case">
                    {incident(o, i, legacy).input}
                  </code>
                  <pre>{JSON.stringify(result, null, 2)}</pre>
                </div>
              );
            })}
          </details>
          <p>{carry(o)}</p>
          <div className="st-actions">
            <button className="primary" onClick={apply}>
              Start practical
            </button>
            {path.next && completed(o) && (
              <button
                className="secondary"
                onClick={() => select(path.next!.id)}
              >
                Next · {path.next.name}
              </button>
            )}
          </div>
        </>
      )}
      {!completedCase && (
        <details>
          <summary>Free setup and reference</summary>
          <Access o={o} />
        </details>
      )}
      {teacher.popup}
    </>
  );
}
