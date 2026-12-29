"use client";
import { Cases, Requirements } from "./checks";
import { sameOutput } from "../course/output";
import { teacherHint } from "./teacher";
import { Editor } from "./editor";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  FlaskConical,
  Stethoscope,
  Lightbulb,
} from "lucide-react";
import type { Log } from "../course/engine";
import { type Entry, python } from "../course/stack";
import { runNative, nativeCases, ext, fieldStarter } from "../course/native";
import { Rich, Sources } from "./teaching";
import { type Native, workedFiles } from "../course/native";
import { buildProgram } from "../course/projects";
import { newProject } from "../course/deployments";
import Lab, { execute } from "./lab";
import { Focus } from "./focus";
function Demonstration({
  a,
  copy,
}: {
  a: Native;
  copy?: (id: string, p: any) => void;
}) {
  const [line, set] = useState(JSON.stringify(a.sample)),
    [answer, display] = useState(""),
    [busy, wait] = useState(false);
  const stop = useRef(() => {});
  useEffect(() => () => stop.current(), []);
  function project() {
    return {
      ...newProject(a.title, a.task, a.lang),
      files: workedFiles(a),
      input: line,
    };
  }
  function run() {
    wait(true);
    display("");
    stop.current = execute(
      a.lang,
      buildProgram(project(), "run"),
      (v) => {
        wait(false);
        display(v.startsWith("OK\n") ? v.slice(3) : v);
      },
      display,
    );
  }
  return (
    <>
      <pre>{a.demo}</pre>
      <Editor
        label="Example input · JSON"
        rows={3}
        value={line}
        maxLength={500}
        write={(value) => {
          set(value);
          display("");
        }}
        disabled={busy}
      />
      <div className="st-actions" style={{ marginTop: 16 }}>
        <button className="secondary" disabled={busy} onClick={run}>
          {busy ? "Running…" : "Run worked example"}
        </button>
        <button
          className="link"
          onClick={() => {
            set(JSON.stringify(a.sample));
            display("");
          }}
        >
          Reset input
        </button>
        {copy && (
          <button
            className="link"
            onClick={() => {
              const p = project();
              copy(p.id, p);
            }}
          >
            Copy into Studio
          </button>
        )}
      </div>
      {answer && <pre role="status">{answer}</pre>}
      <small>Expected for the original input</small>
      <pre>{a.out}</pre>
    </>
  );
}
export function NativeLab({
  node,
  log,
  review,
  exit,
  next,
  save,
  sandbox = false,
  copy,
}: {
  copy?: (id: string, p: any) => void;
  node: Entry;
  log: Log;
  review?: number;
  exit: () => void;
  next: () => void;
  save: (k: string, v: any) => void;
  sandbox?: boolean;
}) {
  const a = node.native!,
    again = review !== undefined,
    pk = again ? "review." + node.id + "-" + review : "pass." + node.id,
    dk = "draft." + pk;
  const [passed, pass] = useState(false),
    [issue, setIssue] = useState(""),
    [hint, ask] = useState(false),
    [past] = useState(!!log[pk]);
  function say(note: string) {
    setIssue(note);
    teacherHint(a.hint, note);
  }
  const sql = a.lang === "SQL",
    pool = nativeCases(a, review),
    suite = [
      pool.find((row) => a.wrong.includes(a.tests.indexOf(row))) ?? pool[0],
    ],
    show = (x: any) => (a.lang === "Python" ? python(x) : JSON.stringify(x));
  const [response, answer] = useState("");
  const [checking, setChecking] = useState(false);
  const cancelReview = useRef(() => {});
  useEffect(() => () => cancelReview.current(), []);
  const pts = again ? 25 : node.xp;
  function finish(code?: string) {
    if (!past && !sandbox) {
      save(
        pk,
        code ? { code, caseIndex: a.tests.indexOf(suite[0]), checks: 1 } : true,
      );
      save(dk, {});
    }
    pass(true);
    window.scrollTo(0, 0);
  }
  return (
    <main className="wrap studio st-native">
      <div className="st-bar">
        <button className="link" onClick={exit}>
          <ArrowLeft size={16} />
          Back
        </button>
        <span>
          {sandbox
            ? "Open practice"
            : again
              ? "Recall " + (review! + 1)
              : "Applied lab"}{" "}
          · 5–10 min
        </span>
        <Focus />
      </div>
      {passed ? (
        <div className="panel st-create">
          <div className="tag">
            <CheckCircle2 />
            {past || sandbox ? "Practice passed" : "+" + pts + " XP"}
          </div>
          <h1>{review === 0 ? "Defect located" : "Challenge passed"}</h1>
          <p>{node.title}</p>
          <button
            className="primary"
            onClick={again || sandbox || past ? exit : next}
          >
            {again || sandbox || past ? "Return" : "Continue"}
          </button>
        </div>
      ) : (
        <section className="panel">
          <div className="tag">
            <FlaskConical />
            {a.lang} · {a.tools.join(" · ")}
          </div>
          <h1>{a.title}</h1>
          {sandbox && (
            <p>
              This ungraded copy is for exploration. The course map awards XP
              when you reach this level.
            </p>
          )}
          <p>
            <Rich s={a.why} />
          </p>
          <div className="callout clinical">
            <div className="tag">
              <Stethoscope />
              At the bedside
            </div>
            <p>
              <Rich s={a.er} />
            </p>
          </div>
          <details open={!again}>
            <summary>Worked example</summary>
            {a.advanced ? (
              <Demonstration a={a} copy={copy} />
            ) : (
              <>
                <pre>{a.demo}</pre>
                <small>Output</small>
                <pre>{a.out}</pre>
              </>
            )}
          </details>
          {sql && (
            <>
              <h3>SQLite tables</h3>
              <pre>{a.schema}</pre>
              <p>
                Each dataset lists rows in column order. Tables omitted from a
                dataset start empty.
              </p>
            </>
          )}
          <h2>
            {review === 0
              ? "Correct the faulty result"
              : review === 1
                ? "Repair the implementation"
                : review === 2
                  ? "Rebuild from the specification"
                  : sql
                    ? "Write and test a query"
                    : a.advanced
                      ? "Fix the starter code"
                      : "Build the function"}
          </h2>
          <p>{a.task}</p>
          {review === 0 ? (
            <>
              <pre>{a.bad}</pre>
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  const expected = suite[0][1];
                  if (
                    sameOutput(show(expected), response) ||
                    (typeof expected === "string" &&
                      sameOutput(expected, response))
                  )
                    return finish();
                  if (checking) return;
                  setChecking(true);
                  cancelReview.current = execute(
                    a.lang,
                    runNative(a, response, suite),
                    (result) => {
                      setChecking(false);
                      if (result.trim() === "PASS") finish(response);
                      else
                        say(
                          "That result does not match. Trace the input through the rule in the task.",
                        );
                    },
                    setIssue,
                    (message) => {
                      setChecking(false);
                      setIssue(message);
                    },
                  );
                }}
              >
                <p>
                  What result should this input produce after the bug is fixed?
                </p>
                <pre>{show(suite[0][0])}</pre>
                <Editor
                  label="Correct result or code"
                  disabled={checking}
                  value={response}
                  rows={3}
                  maxLength={4400}
                  write={(value) => {
                    answer(value);
                    setIssue("");
                  }}
                />
                <button
                  className="primary"
                  disabled={checking || !response.trim()}
                >
                  {checking ? "Checking…" : "Check result"}
                </button>
              </form>
              {issue && <p role="status">{issue}</p>}
            </>
          ) : (
            <>
              <Requirements
                supplied={
                  sql
                    ? "The schema above and a fresh database with the listed rows for each case."
                    : "The runner passes each input to solve(x). It supplies the " +
                      a.lang +
                      " runtime."
                }
                write={
                  sql
                    ? "Write one SELECT or WITH query. Match every row, column and row order."
                    : (a.advanced && review !== 2
                        ? "Repair the starter. "
                        : "") +
                      "Produce the result described in the task for this input. You can use solve(x)."
                }
              />
              <Cases
                showResult={false}
                rows={suite}
                input={sql ? "Rows by table" : "Argument x"}
                target={sql ? "Expected rows in order" : "Expected return"}
                format={show}
              />
              <Lab
                hint={a.hint}
                engine={a.lang}
                filename={a.key + "." + ext(a)}
                code={
                  review === 1
                    ? a.bad
                    : review === 2 && a.advanced
                      ? "async function solve(x) {\n  \n}"
                      : fieldStarter(a)
                }
                draft={past || sandbox ? undefined : log[dk]?.value?.code}
                write={(code) => {
                  if (!past && !sandbox) save(dk, { code });
                }}
                judge={(v) => runNative(a, v, suite)}
                onGrade={(msg, code) => {
                  if (msg.trim() === "PASS") finish(code);
                }}
              />
            </>
          )}
          <button className="link" onClick={() => ask(!hint)}>
            <Lightbulb size={16} />
            Think it through
          </button>
          {hint && (
            <details>
              <summary>
                Which assumption in the example can a new input break?
              </summary>
              <p>{a.hint}</p>
            </details>
          )}
          <Sources refs={a.refs} />
        </section>
      )}
    </main>
  );
}
