import { ArrowRight, BookOpen, Lightbulb, Play } from "lucide-react";
import { run, inputs, initial } from "../course/paths/simulator";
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
  sequenceNames,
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

// Use the same model as the practical with fresh inputs. A student can
// inspect the effect of a change without opening a graded case or saving a run.
function practiceCases(o: Objective) {
  const fixed = [0, 1].flatMap((i) => [incident(o, i), incident(o, i, true)]);
  const { title, rule } = fixed[0];
  if (title === "Replay a bitwise testbench") {
    return [1, 3].map((b) => ({
      input: "A=11 B=" + b.toString(2).padStart(2, "0"),
      output: {
        and: (3 & b).toString(2).padStart(2, "0"),
        xor: (3 ^ b).toString(2).padStart(2, "0"),
      },
      scenario: title,
      rule,
    }));
  }
  if (title === "Minimize the handoff") {
    return [false, true].map((approved) => ({
      input:
        "Columns category, count and phone. Approval " +
        (approved ? "granted." : "pending."),
      output: { remove: "phone", aggregate: approved ? "send" : "hold" },
      scenario: title,
      rule,
    }));
  }
  const examples = [];
  for (const mode of inputs.mode)
    for (const b of [initial.b, ...inputs.b])
      for (const n of [initial.n, ...inputs.n]) {
        const sample = run(o, { n, b, mode });
        if (fixed.some((v) => v.input === sample.input)) continue;
        if (
          examples.length &&
          JSON.stringify(examples[0].output) === JSON.stringify(sample.output)
        )
          continue;
        examples.push(sample);
        if (examples.length === 2) return examples;
      }
  return examples;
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
  const [choice, pick] = useState(0);
  const [seen, show] = useState<number[]>([]);
  const samples = useMemo(() => practiceCases(o), [o]);
  const [predictions, write] = useState(["", ""]);
  const sample = samples[choice];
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
  return (
    <div className="split workbook basics">
      <section className="card learn">
        <div className="tag">
          <Play /> Practice · Ungraded
        </div>
        <h2>{sample.scenario}</h2>
        <p>{sample.rule}</p>
        <div
          className="py-switch"
          role="group"
          aria-label="Compare practice inputs"
        >
          {samples.map((_, i) => (
            <button key={i} aria-pressed={choice === i} onClick={() => pick(i)}>
              {i ? "Change one thing" : "Original"}
            </button>
          ))}
        </div>
        <Figure input={sample.input} title={sample.scenario} />
        <pre className="py-pair">{sample.input}</pre>
        <div aria-live="polite">
          {seen.includes(choice) ? (
            <div className="py-output">
              {predictions[choice] && (
                <p>Your prediction · {predictions[choice]}</p>
              )}
              <strong>Practice result</strong>
              <pre>
                {Object.entries(sample.output)
                  .map(([name, value]) => name + " = " + value)
                  .join("\n")}
              </pre>
              <button
                className="secondary"
                onClick={() => pick(choice ? 0 : 1)}
              >
                {choice ? "Compare with original" : "Try the changed input"}
              </button>
              <button
                className="link"
                onClick={() => show(seen.filter((i) => i !== choice))}
              >
                Try again
              </button>
            </div>
          ) : (
            <>
              <label className="st-review">
                What do you predict? · Optional
                <input
                  value={predictions[choice]}
                  maxLength={180}
                  onChange={(event) =>
                    write(
                      predictions.map((v, i) =>
                        i === choice ? event.target.value : v,
                      ),
                    )
                  }
                />
              </label>
              <button
                className="primary"
                onClick={() => show([...seen, choice])}
              >
                <Play size={16} /> Run example
              </button>
            </>
          )}
        </div>
      </section>
      <section className="card learn">
        <div className="tag">
          <Lightbulb /> Pro tip
        </div>
        <p>{g.hint}</p>
        <details>
          <summary>Walk through a worked example</summary>
          <p>{incident(o).example}</p>
          <p>{g.steps.join(" → ")}</p>
        </details>
        <h3>Up next</h3>
        <p>
          Check your understanding, repair a result and try a new input. Then
          apply the skill in the practical and collect evidence for review.
        </p>
        <button className="primary advance" onClick={() => go(2)}>
          Start challenge <ArrowRight size={17} />
        </button>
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
  const g = guide(o),
    path = pathway(o),
    heading = useRef<HTMLHeadingElement>(null);
  const progress = d.sequence || {};
  const done: number = Number.isInteger(progress.done)
    ? Math.max(0, Math.min(4, progress.done))
    : 0;
  const [page, show] = useState(done);
  const [feedback, set] = useState<string[]>([]),
    [loading, wait] = useState(false);
  const index = page === 3 ? 1 : 0;
  const legacy =
    !!d.sequence &&
    !progress.practiceVersion &&
    !!(progress.repair || progress.done >= 3);
  const lab = incident(o, index, legacy);
  const key = index ? "transfer" : "repair",
    answers: Result = progress[key] || {};
  const current = useRef({ progress, d, update });
  current.current = { progress, d, update };
  const save = (p: any, extra = {}) =>
    update({
      workspaceEdition: d.sequence ? d.workspaceEdition : 1,
      sequence: { ...progress, practiceVersion: legacy ? undefined : 2, ...p },
      ...extra,
    });
  const move = (n: number) => {
    set([]);
    show(n);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: "start" });
    });
  };
  const pass = (p = {}, extra = {}) => {
    const snapshot =
      page === 1
        ? { passedAnswer: progress.answer }
        : page === 2 || page === 3
          ? { [key + "Passed"]: (p as Record<string, unknown>)[key] }
          : {};
    save({ ...p, ...snapshot, done: Math.max(done, page + 1) }, extra);
    move(page + 1);
  };
  const options = o.right
    ? [o.wrong!, o.right]
    : [g.steps[0], g.steps[2], g.steps[1]];
  if ((o.id.charCodeAt(o.id.length - 1) + o.area) % 2) options.reverse();
  const previous = o.right || g.steps[1];
  const wrong = () => {
    const clue = g.hint.toLowerCase().includes(g.answer.trim().toLowerCase())
      ? "Trace the example in Practice. Which input changed in this question?"
      : g.hint;
    set(["Try again. " + clue]);
    save({ retries: (progress.retries || 0) + 1 });
  };
  const grade = (v: Result) => {
    const misses = diagnose(o, index, v, legacy);
    if (misses.length) {
      set(misses);
      save({ [key]: v, retries: (progress.retries || 0) + 1 });
    } else pass({ [key]: v });
  };
  async function load(file?: File) {
    if (!file) return;
    wait(true);
    try {
      if (file.size > 8000) throw Error("Use just the small case JSON file.");
      const v = readResult(o, index, await file.text(), legacy);
      if (!heading.current) return;
      if (current.current.progress !== progress && current.current.d !== d)
        throw Error(
          "The exercise changed while reading. Select your file again.",
        );
      grade(v);
    } catch (e) {
      set([
        e instanceof SyntaxError
          ? "Use valid JSON. Keep the assignment, scenario and input unchanged."
          : (e as Error).message,
      ]);
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <Path
        o={o}
        select={select}
        completed={completed}
        previousNote={previousNote}
      />
      <div className="lesson-track" aria-label="Practice stages">
        {sequenceNames.map((n, i) => (
          <button
            key={n}
            disabled={loading || i > done}
            aria-pressed={page === i}
            onClick={() => move(i)}
          >
            {i < done ? "✓ " : i + 1 + ". "}
            {n}
          </button>
        ))}
      </div>
      <h2 tabIndex={-1} ref={heading}>
        {sequenceNames[page] || "Practice complete"}
      </h2>
      {page === 0 && (
        <>
          <h3>{o.doc ? "Predict the outcome" : "Trace the method"}</h3>
          <p>
            {o.doc
              ? "Consider this scenario. No outside setup is needed. " + o.task
              : "After “" +
                g.steps[0] +
                "”, which step prepares you for “" +
                g.steps[2] +
                "”?"}
          </p>
          <div className="st-actions">
            {options.map((v, i) => (
              <button
                key={i}
                className="secondary"
                onClick={() => {
                  const attempt = {
                    attempts: (d.attempts || 0) + 1,
                    correct: !!d.correct || v === previous,
                  };
                  if (v === previous) pass({ guided: true }, attempt);
                  else {
                    save({ retries: (progress.retries || 0) + 1 }, attempt);
                    set([
                      "Trace the starting input and the requested result. Which action connects them?",
                    ]);
                  }
                }}
              >
                {v}
              </button>
            ))}
          </div>
        </>
      )}
      {page === 1 && (
        <>
          <div className="jr-note">
            ✓ {previous} · {g.steps.join(" → ")}
          </div>
          <p>{g.question}</p>
          <form
            className="st-review"
            onSubmit={(e) => {
              e.preventDefault();
              correctAnswer(o, progress.answer || "") ? pass() : wrong();
            }}
          >
            <label>
              Your answer
              <input
                type="text"
                autoCorrect="off"
                autoComplete="off"
                spellCheck={false}
                autoCapitalize="off"
                maxLength={180}
                value={progress.answer ?? ""}
                onChange={(e) => {
                  set([]);
                  save({ answer: e.target.value });
                }}
              />
            </label>
            <button disabled={!progress.answer?.trim()} className="primary">
              Check answer
            </button>
          </form>
        </>
      )}
      {(page === 2 || page === 3) && (
        <>
          {page === 2 ? (
            <div className="jr-note">
              ✓ {o.name} · {progress.passedAnswer || progress.answer} ·{" "}
              {g.steps[2]}
            </div>
          ) : (
            <p>
              ✓ First case passed. Repeat with changed inputs and no worked
              solution.
            </p>
          )}
          <small>Pathway challenge · {lab.title}</small>
          <h3>{page === 2 ? "Repair the result" : "New input"}</h3>
          <p>{lab.rule}</p>
          {page === 2 && (
            <details>
              <summary>Review a worked example</summary>
              <p>{lab.example}</p>
            </details>
          )}
          <Figure title={lab.title} input={lab.input} />
          <code className="lesson-case">{lab.input}</code>
          <form
            className="st-review"
            onSubmit={(e) => {
              e.preventDefault();
              grade(answers);
            }}
          >
            {Object.keys(lab.expected).map((k) => (
              <label key={k}>
                {k.replace(/([A-Z])/g, " $1").replace("I D", "ID")}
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
                    set([]);
                    save({ [key]: { ...answers, [k]: e.target.value } });
                  }}
                />
              </label>
            ))}
            <button type="submit" disabled={loading} className="primary">
              Run checks
            </button>
          </form>
          <details>
            <summary>Use the same case in a file</summary>
            <p>
              Fill only the answers in the downloaded file. Keep IDs as strings,
              including leading zeros. File checks run here. Your answer fields
              save with your draft. Leave out private data.
            </p>
            <button
              className="secondary"
              onClick={() =>
                download(
                  o.id + "-case-" + index + ".json",
                  JSON.stringify(assignment(o, index, legacy), null, 2),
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
        </>
      )}
      {feedback.length > 0 && (
        <div className="jr-note" role="alert">
          {feedback.map((m, i) => (
            <div key={i}>{m}</div>
          ))}
        </div>
      )}
      {page === 4 && (
        <>
          <p>
            Both cases passed. These checks cover practice only. Apply the skill
            in the free workspace and save its run record for independent
            review.
          </p>
          <details>
            <summary>Review both runs</summary>
            {[0, 1].map((i) => (
              <div key={i}>
                <code>{incident(o, i, legacy).input}</code>
                <code>
                  {JSON.stringify(
                    i ? progress.transferPassed : progress.repairPassed,
                    null,
                    2,
                  )}
                </code>
              </div>
            ))}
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
      {done > page && (
        <button className="link" onClick={() => move(done)}>
          {done === 4
            ? "View completed practice"
            : "Resume · " + sequenceNames[done]}
        </button>
      )}
      {page < 4 && (
        <details>
          <summary>Free setup and reference</summary>
          <Access o={o} />
        </details>
      )}
    </>
  );
}
