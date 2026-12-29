"use client";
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
import {
  runNative,
  nativeCases,
  demoCases,
  ext,
  fieldStarter,
} from "../course/native";
import { Rich, Sources } from "./teaching";
import { type Native, workedFiles } from "../course/native";
import { buildProgram } from "../course/projects";
import { newProject } from "../course/deployments";
import Lab, { execute } from "./lab";
import { Focus } from "./focus";
import { lessonTests } from "../course/special-case";
import { useTeacher } from "./teacher";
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
  framed = false,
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
  framed?: boolean;
  sandbox?: boolean;
}) {
  const a = node.native!,
    again = review !== undefined,
    pk = again ? "review." + node.id + "-" + review : "pass." + node.id,
    dk = "draft." + pk;
  const teacher = useTeacher();
  const [passed, pass] = useState(false),
    [hint, ask] = useState(false),
    [past] = useState(!!log[pk]);
  const sql = a.lang === "SQL",
    suite = again ? nativeCases(a, review) : lessonTests(node, log),
    show = (x: any) => (a.lang === "Python" ? python(x) : JSON.stringify(x));
  const pts = again ? 25 : node.xp;
  function finish(code?: string) {
    teacher.clear();
    if (!past && !sandbox) {
      save(pk, code ? { code } : true);
      save(dk, {});
    }
    pass(true);
    window.scrollTo(0, 0);
  }
  return (
    <main className="wrap studio st-native">
      {teacher.popup}
      {!framed && (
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
      )}
      {passed ? (
        <div className="panel st-create">
          <div className="tag">
            <CheckCircle2 />
            {past || sandbox ? "Practice passed" : "+" + pts + " XP"}
          </div>
          <h1>{review === 0 ? "Defect located" : "Checks passed"}</h1>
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
            {[...new Set([a.lang, ...a.tools])].join(" · ")}
          </div>
          {!framed && <h1>{a.title}</h1>}
          {sandbox && (
            <p>
              This ungraded copy is for exploration. The course map awards XP
              when you reach this level.
            </p>
          )}
          {!framed && (
            <>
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
            </>
          )}
          <details open={!framed && !again}>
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
              ? "Find the counterexample"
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
              <p>
                Which input makes this code disagree with the required result?
              </p>
              <div className="choices">
                {demoCases(a).map((i) => (
                  <button
                    key={i}
                    onClick={() =>
                      a.wrong.includes(i)
                        ? finish()
                        : teacher.hint([
                            "Trace this input through the function and compare it with the rule.",
                            a.hint,
                          ])
                    }
                  >
                    <code>{show(a.tests[i][0])}</code>
                    <small>Expected {show(a.tests[i][1])}</small>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <p>
                {sql
                  ? "Enter one SELECT or WITH query. Each test starts from a fresh database."
                  : a.advanced && review !== 2
                    ? "The starter contains a defect. Edit solve(x) and run the tests."
                    : "Write solve(x) and return the result."}
              </p>
              {suite
                .slice(
                  review === 2 ? -2 : 0,
                  review === 2 ? undefined : again ? 2 : 1,
                )
                .map(([given, want], i) => (
                  <div className="st-sample" key={i}>
                    <small>{sql ? "DATASET" : "INPUT"}</small>
                    <code>{show(given)}</code>
                    {again && (
                      <>
                        <small>EXPECTED</small>
                        <code>{show(want)}</code>
                      </>
                    )}
                  </div>
                ))}
              <div className="warm-brief">
                <b>Pass criteria</b>
                <p>
                  {again
                    ? "Review checks exercise the original contract on multiple inputs."
                    : sql
                      ? "Return the required rows in order for the supplied dataset."
                      : "Return the requested value for the supplied input. This run checks that call only."}
                </p>
              </div>
              <Lab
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
