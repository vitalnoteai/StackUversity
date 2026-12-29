import { teacherHint } from "./teacher";
import { difference } from "../course/feedback";
import { Cases } from "./checks";
import { execute } from "./lab";
import { workfile } from "../course/paths/workfile";
import { useEffect } from "react";
import { Figure } from "./operations";
import { useRef, useState } from "react";
import { type Objective } from "../course/paths/program";
import {
  assignment,
  carry,
  correctAnswer,
  diagnose,
  guide,
  pathway,
  practiceHint,
  readResult,
  resultParts,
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
    practiceHint(g.hint, [o.right || action, g.answer]),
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
const emptyProgress = Object.freeze({});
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
  const progress = d.sequence || emptyProgress;
  const done: number = Number.isInteger(progress.done)
    ? Math.max(0, Math.min(4, progress.done))
    : 0;
  // Existing stage numbers and drafts remain usable. New challenges derive
  // both parts from repair (scenario 0). The transfer is personal practice.
  const [page, show] = useState(done);
  const [guided, guideDone] = useState(!!progress.guided);
  const [answer, answerWith] = useState<string>(progress.answer ?? "");
  const [traced, trace] = useState(!!progress.passedAnswer);
  const [repair, revise] = useState<Result>(
    progress.repair ?? progress.repairPassed ?? {},
  );
  const [transfer, tryTransfer] = useState<Result>(
    progress.transfer ?? progress.transferPassed ?? {},
  );
  const [applied, transferDone] = useState(!!progress.transferPassed);
  const [zone, focus] = useState(0);
  const [feedback, setFeedback] = useState<string[]>([]),
    [loading, wait] = useState(false);
  const set = (messages: string[]) => {
    setFeedback(messages);
    if (messages.length)
      teacherHint(
        page === 0
          ? practiceHint(g.hint, [previous, g.answer])
          : "Check the indicated fields against the supplied rule.",
        messages.join("\n"),
      );
  };
  const index = page === 3 ? 1 : 0;
  const legacy =
    !!d.sequence &&
    !progress.practiceVersion &&
    !!(progress.repair || progress.done >= 3);
  const lab = incident(o, index, legacy);
  const answers = index ? transfer : repair;
  const parts = resultParts(lab.expected);
  const label = (key: string) =>
    ["and", "xor", "iou"].includes(key)
      ? key.toUpperCase()
      : key
          .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
          .replace(/([a-z])([0-9])/g, "$1 $2")
          .replace(/\b([A-Z])(?=[a-z])/g, (c) => c.toLowerCase());
  const fields = page === 1 ? parts[0] : Object.keys(lab.expected);
  const edit = (value: Result) => {
    if (index) {
      tryTransfer(value);
      transferDone(false);
    } else revise(value);
  };
  const current = useRef({ progress, d, update });
  current.current = { progress, d, update };
  const save = (p: Record<string, unknown>) =>
    update({
      workspaceEdition: d.sequence ? d.workspaceEdition : 1,
      sequence: { ...progress, practiceVersion: legacy ? undefined : 2, ...p },
    });
  const move = (n: number) => {
    set([]);
    show(n);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: "start" });
    });
  };
  const begin = () => {
    if (!done) save({ done: 1, guided });
    move(1);
  };
  const finish = () => {
    if (done === 3 && progress.repairPassed) save({ done: 4 });
    move(4);
  };
  const options = o.right
    ? [o.wrong!, o.right]
    : [g.steps[0], g.steps[2], g.steps[1]];
  if ((o.id.charCodeAt(o.id.length - 1) + o.area) % 2) options.reverse();
  const previous = o.right || g.steps[1];
  const checkPractice = (ok: boolean, miss = "") => {
    trace(ok);
    set(ok ? [] : [miss || difference(g.answer, answer)]);
  };
  const stopQuery = useRef(() => {});
  useEffect(() => () => stopQuery.current(), []);
  const query = o.id === "t04-06" ? workfile(o) : undefined;
  const grade = (v: Result) => {
    edit(v);
    const misses = diagnose(o, index, v, legacy);
    if (index) {
      set(misses);
      transferDone(!misses.length);
      return;
    }
    // Both fields may already be supplied by one file or a restored draft.
    // A complete correct result earns credit immediately.
    if (!misses.length) {
      save({ done: 4, repair: v, repairPassed: v, guided });
      move(3);
      return;
    }
    const errors = page === 1 ? diagnose(o, 0, v, legacy, true) : misses;
    if (errors.length) {
      set(errors);
      save({ repair: v, retries: (progress.retries || 0) + 1 });
    } else {
      save({ done: Math.max(done, 2), repair: v, guided });
      move(2);
    }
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
  const finished = path.all.filter(completed).length;
  return (
    <>
      <div className="lesson-path">
        <small>
          {o.group} · {path.index + 1} of {path.all.length} · {finished}{" "}
          practiced
        </small>
        <details>
          <summary>Follow this pathway</summary>
          {path.prior && (
            <button className="link" onClick={() => select(path.prior!.id)}>
              Previous · {path.prior.name}
            </button>
          )}
          {previousNote && (
            <div className="jr-note">
              From your previous lab · {previousNote}
            </div>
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
      <div className="lesson-track" aria-label="Practice stages">
        {sequenceNames.map((n, i) => (
          <button
            key={n}
            disabled={loading || (i > 1 && i > done)}
            aria-pressed={page === i}
            onClick={() => move(i)}
          >
            {(i === 0 ? guided || traced : i === 3 ? applied : i < done)
              ? "✓ "
              : ""}
            {i === 1 || i === 2 ? "Part " + i + " · " + n : n}
          </button>
        ))}
      </div>
      <h2 tabIndex={-1} ref={heading}>
        {sequenceNames[page] || "Practice complete"}
      </h2>
      {page === 0 && (
        <>
          {path.prior && (
            <details>
              <summary>Before this · {path.prior.name}</summary>
              <p>
                Can you explain how “{guide(path.prior).steps[1]}” affects “
                {guide(path.prior).steps[2]}”?
              </p>
              <button className="link" onClick={() => select(path.prior!.id)}>
                Revisit {path.prior.name} {completed(path.prior) ? "✓" : ""}
              </button>
            </details>
          )}
          <Surface o={o} active={zone} focus={focus} />
          <small>
            Try the walkthrough here or go straight to the two-part challenge.
            Practice answers stay on this page.
          </small>
          {g.example && zone !== 1 && (
            <div className="jr-note">
              <strong>Try it first</strong>
              <p>{g.example}</p>
            </div>
          )}
          <details>
            <summary>Free setup and reference</summary>
            <Access o={o} />
          </details>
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
                  guideDone(v === previous);
                  if (v === previous) {
                    focus(1);
                    set([]);
                  } else {
                    focus(2);
                    set([
                      "Review how the action changes the starting state before choosing again.",
                    ]);
                  }
                }}
              >
                {v}
              </button>
            ))}
          </div>
          {guided && <div className="jr-note">✓ {g.steps.join(" → ")}</div>}
          <h3>Try the method</h3>
          <p>{g.question}</p>
          <form
            className="st-review"
            onSubmit={(e) => {
              e.preventDefault();
              if (query?.run) {
                wait(true);
                stopQuery.current = execute(
                  "SQL",
                  query.run(answer),
                  (result) => {
                    wait(false);
                    if (current.current.progress !== progress) return;
                    checkPractice(result === "OK", result);
                  },
                );
              } else checkPractice(correctAnswer(o, answer));
            }}
          >
            {query?.cases && (
              <>
                <p>
                  Supply a SELECT query. Any query that returns the expected
                  count for the supplied jobs(id, label) table passes.
                </p>
                <Cases rows={query.cases} showResult={false} />
              </>
            )}
            <label>
              Your answer
              <input
                type="text"
                autoCorrect="off"
                autoComplete="off"
                spellCheck={false}
                autoCapitalize="off"
                maxLength={180}
                disabled={loading}
                value={answer}
                onChange={(e) => {
                  set([]);
                  answerWith(e.target.value);
                  trace(false);
                }}
              />
            </label>
            <button disabled={loading || !answer.trim()} className="primary">
              Try answer privately
            </button>
          </form>
          {traced && (
            <div className="jr-note">
              ✓ {g.steps[2]} · The answer fits this example.
            </div>
          )}
          <button className="primary" disabled={loading} onClick={begin}>
            Start two-part challenge
          </button>
        </>
      )}
      {page > 0 && page < 4 && (
        <>
          {index ? (
            <>
              <div className="jr-note">
                Both parts passed. Your result is saved.
              </div>
              <p>
                What changes when you apply the same method to a new input? Try
                it here for practice. This exploration does not affect your
                result.
              </p>
              <button className="primary" disabled={loading} onClick={finish}>
                View completed practice
              </button>
            </>
          ) : (
            <small>
              Part {page} of 2 ·{" "}
              {page === 1 ? "One case for both parts" : "Same input as part 1"}
            </small>
          )}
          <h3>{lab.title}</h3>
          <p>{lab.rule}</p>
          <Figure title={lab.title} input={lab.input} />
          <code className="lesson-case">{lab.input}</code>
          {!index && (
            <strong>
              Find the {parts[page - 1].map(label).join(" and ")} for this
              input.
            </strong>
          )}
          <details>
            <summary>Worked example and entry tips</summary>
            <p>{lab.example}</p>
            <small>
              Preserve spelling and leading zeros in identifiers. Use numbers
              without units for numeric fields.
            </small>
          </details>
          <form
            className="st-review"
            onSubmit={(e) => {
              e.preventDefault();
              grade(answers);
            }}
          >
            {fields.map((k) => (
              <label key={k}>
                {page === 2 &&
                  (parts[0].includes(k) ? "Part 1 · " : "Part 2 · ")}
                {label(k)}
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
                    edit({ ...answers, [k]: e.target.value });
                  }}
                />
              </label>
            ))}
            <button type="submit" disabled={loading} className="primary">
              {index
                ? "Check privately"
                : page === 1
                  ? "Check part 1"
                  : "Check both parts"}
            </button>
          </form>
          {index === 1 && applied && (
            <div className="jr-note">
              ✓ The same method worked on this new input.
            </div>
          )}
          <details>
            <summary>Use the same case in a file</summary>
            <p>
              Fill only the answers in the downloaded file. Keep IDs as strings,
              including leading zeros. File checks run here. Leave out private
              data.
              {index === 0 &&
                " The same file holds both parts. You can complete them together."}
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
            Both parts passed. Apply the skill in the free workspace and save
            the run record for independent review.
          </p>
          <details>
            <summary>Review the challenge</summary>
            <code>{incident(o, 0, legacy).input}</code>
            <pre>{JSON.stringify(progress.repairPassed, null, 2)}</pre>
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
      {done === 3 && page !== 3 && progress.repairPassed && (
        <button
          className="primary"
          onClick={() => {
            save({ done: 4 });
            move(4);
          }}
        >
          Finish with saved challenge
        </button>
      )}
      {done > page && page !== 3 && (
        <button className="link" onClick={() => move(done)}>
          {done === 4
            ? "View completed practice"
            : "Resume · " + sequenceNames[done]}
        </button>
      )}
      {page > 0 && page < 4 && (
        <details>
          <summary>Free setup and reference</summary>
          <Access o={o} />
        </details>
      )}
    </>
  );
}
