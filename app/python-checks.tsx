import { useState } from "react";
import { Check, Wrench } from "lucide-react";
import type { Lab, Log } from "../course/engine";
import { checkEdit } from "../course/primer-grader";
import {
  evidence,
  probes,
  fragments,
  relatedPart,
  type CheckNote,
  type Script,
} from "../course/python/teaching";
import type { Probe } from "../course/python/model";
import {
  firstDifference,
  matchesDiagnostic,
  readFailure,
} from "../course/python/feedback";
import { Rich } from "./teaching";
import LabEditor from "./lab";
import { PythonEditor } from "./python-editor";

const channel = {
  Display: "Display",
  Result: "Return value",
  Raise: "Expected error",
  Observe: "What the lab checks",
};
function Supplied({ item, note }: { item: Probe; note: CheckNote }) {
  const { action, code, files } = evidence(item, note);
  return (
    <>
      {action && (
        <p>
          <Rich s={action} />
        </p>
      )}
      {files.map(([key, content]) => (
        <div key={key}>
          <small>Supplied file · {key}</small>
          <pre>{content || "(empty file)"}</pre>
        </div>
      ))}
      {code && <pre>{code}</pre>}
    </>
  );
}
function Expected({ item, note }: { item: Probe; note: CheckNote }) {
  const { target } = evidence(item, note);
  return (
    <>
      <small>
        {note.channel === "Observe"
          ? (item.observation ?? channel.Observe)
          : channel[note.channel]}
      </small>
      <pre className="py-target">{target}</pre>
      {note.channel === "Result" && item.want === null && (
        <small>
          None is the value the call hands back. Printing “None” would add a
          line of output.
        </small>
      )}
      {note.channel === "Observe" && (
        <small>
          Show this through the behavior of your work. Leave this description
          out of the program.
        </small>
      )}
    </>
  );
}
function Why({ note }: { note: CheckNote }) {
  return (
    <div className="py-why">
      <small>Why this case matters</small>
      <p>
        <Rich s={note.reason} />
      </p>
    </div>
  );
}
function CheckList({ l, script }: { l: Lab; script: Script }) {
  const checks = probes(l);
  const [expand, show] = useState(false);
  const [reveal, read] = useState(false);
  const channels = new Set(script.cases.map((x) => x.channel));
  const count = checks.length;
  return (
    <section className="card learn py-cases" aria-label="All challenge checks">
      <div className="between">
        <h3>
          {count} visible {count === 1 ? "check" : "checks"}
        </h3>
        {count > 1 && (
          <button
            type="button"
            className="py-option"
            aria-expanded={expand}
            onClick={() => show(!expand)}
          >
            {expand ? "Compact view" : "Expand all"}
          </button>
        )}
      </div>
      {channels.has("Result") && (
        <small>
          The lab calls your code. Quotes in a returned value mark text.
        </small>
      )}
      {channels.has("Display") && (
        <small>
          Keep capital letters, spaces and line breaks. Each line matters.
        </small>
      )}
      <div
        className="py-case-list"
        tabIndex={count > 1 ? 0 : undefined}
        data-open={expand}
        aria-label="Supplied cases"
        role="region"
      >
        {checks.map((item, i) => {
          const note = script.cases[i];
          return (
            <article
              key={i}
              aria-label={"Check " + (i + 1)}
              className="py-case"
            >
              <div className="tag">Check {i + 1} · Supplied data or action</div>
              <Supplied item={item} note={note} />
              <Expected item={item} note={note} />
              <Why note={note} />
            </article>
          );
        })}
      </div>
      {count > 1 && !expand && (
        <small>
          Scroll here to review all {count} cases, or expand the list.
        </small>
      )}
      <details className="steps" onToggle={(e) => read(e.currentTarget.open)}>
        <summary>Need a hint?</summary>
        {reveal && (
          <p>
            <Rich s={script.hint} />
          </p>
        )}
      </details>
    </section>
  );
}

// The prediction has separate feedback. Locate a difference without revealing
// the rest of an answer the learner is still trying to predict.
export function Difference({
  expected,
  actual,
  prediction = false,
  returned = false,
}: {
  expected: string;
  actual: string;
  prediction?: boolean;
  returned?: boolean;
}) {
  const miss = firstDifference(expected, actual);
  if (!miss) return null;
  const part = (s: string, label: string) => {
    const chars = Array.from(s);
    const quote = returned ? '"' : "";
    return (
      <pre>
        {quote}
        {chars.slice(0, miss.index).join("")}
        <mark>
          {["space", "line break", "tab", "end of text"].includes(label)
            ? "[" + label + "]"
            : label}
        </mark>
        {label === "line break" ? "\n" : ""}
        {chars.slice(miss.index + 1).join("")}
        {quote}
      </pre>
    );
  };
  return (
    <div className="py-difference">
      {!prediction && (
        <>
          <small>
            {returned
              ? "Expected return value"
              : !expected
                ? "Expected · no printed lines"
                : "Expected display"}
          </small>
          {part(expected, miss.expected)}
        </>
      )}
      <small>
        {prediction
          ? "Your prediction"
          : returned
            ? "Value handed back"
            : !actual
              ? "Your result · no printed lines"
              : "Your result"}
      </small>
      {part(actual, miss.actual)}
      <b>
        First difference · line {miss.line}, character {miss.column}
      </b>
    </div>
  );
}

function Feedback({
  l,
  script,
  raw,
  code,
  files,
  learn,
}: {
  l: Lab;
  script: Script;
  raw: string;
  code: string;
  files?: Record<string, string>;
  learn: (part: number) => void;
}) {
  if (raw.startsWith("Run stopped after ")) {
    const whileLine = code.split("\n").find((line) => /^\s*while\b/.test(line));
    const hint =
      whileLine &&
      matchesDiagnostic(
        script.number,
        { kind: "error", message: raw, index: 0 },
        code,
      );
    return (
      <div role="status" className="py-feedback">
        <p>{raw}</p>
        {hint && (
          <p className="py-diagnostic">
            <Rich s={script.diagnostic} />
          </p>
        )}
        <button
          type="button"
          className="link"
          onClick={() => learn(relatedPart(l.primer!, whileLine ?? code))}
        >
          Review the example
        </button>
      </div>
    );
  }
  const issue = readFailure(raw, script.cases.length);
  if (!issue)
    return (
      <p role="status">
        The lab couldn’t read that report. Your draft is safe. Run the tests
        again.
      </p>
    );
  const item = probes(l)[issue.index],
    note = script.cases[issue.index];
  const display = note.channel === "Display";
  const diff =
    (issue.kind === "text" || (display && issue.kind === "value")) &&
    typeof item.want === "string" &&
    issue.actual !== undefined &&
    item.want !== issue.actual;
  const errorLine = issue.message.match(
    /on line (\d+)(?: in (?!case\b)([\w./-]+))?/,
  );
  const filename = errorLine?.[2]?.replace(/\.$/, "");
  const main = l.python?.file ?? "challenge.py";
  const source =
    !filename || filename === main || main.endsWith("/" + filename)
      ? code
      : Object.entries(files ?? {}).find(
          ([file]) =>
            file === filename ||
            file.endsWith("/" + filename) ||
            filename.endsWith("/" + file),
        )?.[1];
  const src = errorLine
    ? source?.split("\n")[Number(errorLine[1]) - 1]
    : undefined;
  const reference = relatedPart(
    l.primer!,
    src || (issue.kind === "method" ? issue.message : code.split("\n").at(-1)!),
  );
  const part = fragments(l.primer!)[reference];
  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="py-feedback"
    >
      <b>
        {issue.kind === "method"
          ? "Check the required technique"
          : "Check " + (issue.index + 1) + " of " + script.cases.length}
      </b>
      {issue.kind !== "method" && <Supplied item={item} note={note} />}
      {diff ? (
        <Difference
          returned={issue.kind === "text"}
          expected={String(item.want)}
          actual={issue.actual!}
        />
      ) : (
        <>
          {issue.kind !== "method" && <Expected item={item} note={note} />}
          <p>{issue.message}</p>
          {src !== undefined && <pre>{src}</pre>}
          {issue.actual !== undefined && (
            <>
              <small>
                {issue.kind === "extra"
                  ? "Extra output"
                  : issue.kind === "printed"
                    ? "Value handed back"
                    : "Your result"}
              </small>
              <pre>
                {issue.kind === "text"
                  ? JSON.stringify(issue.actual)
                  : issue.actual || "(no printed lines)"}
              </pre>
            </>
          )}
        </>
      )}
      {issue.kind !== "method" && <Why note={note} />}
      {matchesDiagnostic(script.number, issue, code) && (
        <div className="py-diagnostic">
          <b>Check this next</b>
          <p>
            <Rich s={script.diagnostic} />
          </p>
        </div>
      )}
      <button type="button" className="link" onClick={() => learn(reference)}>
        Review the example · {part.label} · {part.title}
      </button>
    </div>
  );
}

export function Assignment({
  l,
  script,
  code,
  change,
  finish,
  log,
  save,
  learn,
  predicted,
}: {
  l: Lab;
  script: Script;
  code?: string;
  change: (s: string) => void;
  finish: (p: unknown) => void;
  log: Log;
  save: (k: string, v: unknown) => void;
  learn: (part: number) => void;
  predicted: boolean;
}) {
  const b = l.primer!;
  const feedback = (
    raw: string,
    submitted: string,
    files?: Record<string, string>,
  ) => (
    <Feedback
      l={l}
      script={script}
      raw={raw}
      code={submitted}
      files={files}
      learn={learn}
    />
  );
  return (
    <div className="py-script py-task basics workbook" id="exercise">
      <section className="card learn py-brief">
        <div className="between">
          <div className="tag">
            <Wrench />
            Edit the program
          </div>
          <strong>2 of 2</strong>
        </div>
        <p className="success" role="status">
          <Check size={18} />
          First check passed
        </p>
        {predicted && (
          <details className="steps">
            <summary>Why the prediction worked</summary>
            <p>
              <Rich s={script.predictWhy} />
            </p>
          </details>
        )}
        <h2>What to change</h2>
        <p>
          <Rich s={script.assignment ?? b.change} />
        </p>
        <div className="py-note">
          <b>Editor · {l.python?.file || "challenge.py"}</b>
          {script.method && (
            <span>
              Required in your code · <Rich s={script.method} />
            </span>
          )}
          {script.environment && (
            <span>
              <Rich s={script.environment} />
            </span>
          )}
        </div>
      </section>
      <CheckList l={l} script={script} />
      <section className="card learn py-work">
        {l.python ? (
          <PythonEditor
            lesson={l.python}
            code={code}
            change={change}
            finish={finish}
            log={log}
            save={save}
            feedback={feedback}
          />
        ) : (
          <LabEditor
            key={b.key}
            simple
            lineTools
            code={b.starter}
            draft={code}
            write={change}
            filename="challenge.py"
            judge={(v) => checkEdit(b, v, true)}
            feedback={feedback}
            onGrade={(out, src) => {
              if (out.trim() === "PASS")
                finish({ code: src, checks: b.cases?.length ?? 1 });
            }}
          />
        )}
      </section>
    </div>
  );
}

export function Transfer({ script }: { script: Script }) {
  const [answer, write] = useState("");
  const [why, explain] = useState("");
  const [shown, show] = useState(false);
  return (
    <section
      className="py-script py-transfer"
      aria-label="Apply it somewhere else"
    >
      <div className="py-note" role="status">
        <b>
          {script.cases.length === 1
            ? "Check passed"
            : script.cases.length + " checks passed"}{" "}
          · {script.topic}
        </b>
        <span>
          <Rich s={script.success} />
        </span>
      </div>
      <h2>Apply it somewhere else</h2>
      <p>
        <Rich s={script.transfer} />
      </p>
      <label>
        Your answer
        <textarea
          rows={2}
          maxLength={1200}
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          value={answer}
          onChange={(e) => {
            write(e.target.value);
            show(false);
          }}
        />
      </label>
      <label>
        How did you work it out?
        <textarea
          rows={2}
          maxLength={1200}
          value={why}
          onChange={(e) => {
            explain(e.target.value);
            show(false);
          }}
        />
      </label>
      <button
        type="button"
        className="secondary"
        aria-expanded={shown}
        disabled={!answer.trim() || !why.trim()}
        onClick={() => show(!shown)}
      >
        {shown ? "Hide explanation" : "Compare my reasoning"}
      </button>
      {shown && (
        <div className="py-note" role="status">
          <b>One way to reason it through</b>
          <p>
            <Rich s={script.answer} />
          </p>
        </div>
      )}
      <small>
        Your pass is saved. This question is for you to try here and has no
        extra points.
      </small>
    </section>
  );
}
