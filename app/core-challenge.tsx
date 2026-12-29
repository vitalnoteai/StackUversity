import { useEffect, useRef, useState, type ReactNode } from "react";
import { Play, RotateCcw } from "lucide-react";
import {
  browserJudge,
  javascriptJudge,
  pythonJudge,
  scenario,
  type Scenario,
} from "../course/challenges";
import { modelJudge } from "../course/model-judge";
import { sqlJudge } from "../course/sql-judge";
import { Editor } from "./editor";
import LabEditor, { execute } from "./lab";
import { Interpret } from "./interpret";
import { labHints, useTeacher } from "./teacher";

type Submission = {
  title: string;
  item: Scenario;
  draft?: string;
  write: (value: string) => void;
  finish: () => void;
};

function InteractiveCheck({ title, item, draft, write, finish }: Submission) {
  const [code, update] = useState(draft ?? item.starter ?? "");
  const [status, set] = useState("");
  const [running, wait] = useState(false);
  const [page, preview] = useState<string>();
  const frame = useRef<HTMLIFrameElement>(null);
  const stop = useRef(() => {});
  const teacher = useTeacher();
  const web = item.engine === "Preview",
    shell = item.engine === "PowerShell";
  useEffect(() => () => stop.current(), []);
  function edit(s: string) {
    update(s);
    write(s);
    set("");
    preview(undefined);
  }
  function grade(output: string) {
    stop.current();
    wait(false);
    if (output === "PASS") {
      finish();
      return;
    }
    set(output);
    teacher.hint(
      shell
        ? [
            "Read the prompt before each line. Is the shell or Python receiving it?",
            "Check whether the interpreter is waiting for an expression or the shell is waiting for a program name.",
            "Compare the last line of the transcript with the state the terminal should be in when you finish.",
          ]
        : web
          ? [
              "Compare the behavior of the rendered page with the task. Which element should respond?",
              "Check which element the browser actually selects. An earlier match or a missing ID can change the result.",
              "Isolate the element in Practice. Change one property and test the same interaction again.",
            ]
          : labHints(output, item.engine),
    );
  }
  function run() {
    wait(true);
    set("");
    preview(undefined);
    if (shell) {
      stop.current = execute(
        "Python",
        pythonJudge(item, code),
        grade,
        set,
        (s) => {
          set(s);
          wait(false);
        },
      );
    } else if (web) {
      const receive = (event: MessageEvent) => {
        if (
          !frame.current ||
          event.source !== frame.current.contentWindow ||
          event.origin !== "null" ||
          typeof event.data?.pageCheck !== "boolean"
        )
          return;
        grade(
          event.data.pageCheck
            ? "PASS"
            : "The preview did not meet the requested behavior.",
        );
      };
      const timer = setTimeout(
        () =>
          grade(
            "The page did not finish loading. Check the markup and scripts.",
          ),
        8000,
      );
      window.addEventListener("message", receive);
      stop.current = () => {
        window.removeEventListener("message", receive);
        clearTimeout(timer);
      };
      preview(browserJudge(title, code) + "<!--" + Date.now() + "-->");
    } else grade(modelJudge(title, code, item.target));
  }
  return (
    <div className="lab">
      {teacher.popup}
      <Editor
        label={
          web
            ? "HTML editor"
            : shell
              ? "PowerShell simulator · one command per line"
              : title + " · simulation"
        }
        rows={Math.max(4, Math.min(code.split("\n").length + 1, 14))}
        language={web ? "braces" : "plain"}
        disabled={running}
        value={code}
        write={edit}
        maxLength={4400}
      />
      <div className="between actions">
        <button
          className="primary"
          onClick={run}
          disabled={running || !code.trim()}
        >
          <Play size={16} />
          {running
            ? "Running…"
            : web
              ? "Test page"
              : shell
                ? "Run commands"
                : "Run and check"}
        </button>
        <button
          className="link"
          disabled={running}
          onClick={() => edit(item.starter ?? "")}
        >
          <RotateCcw size={16} /> Reset
        </button>
      </div>
      {page && (
        <iframe
          ref={frame}
          key={page}
          className="webframe"
          sandbox="allow-scripts"
          title="Challenge preview"
          src="/preview.html"
          onLoad={() => frame.current?.contentWindow?.postMessage(page, "*")}
        />
      )}
      {status && <pre role="status">{status}</pre>}
    </div>
  );
}

function SubmissionEditor(props: Submission) {
  const { item, draft, write, finish } = props;
  if (["PowerShell", "Preview", "Simulator"].includes(item.engine))
    return <InteractiveCheck {...props} />;
  const engine =
    item.engine === "SQL"
      ? "SQL"
      : item.engine === "JavaScript"
        ? "JavaScript"
        : "Python";
  const judge =
    engine === "SQL"
      ? sqlJudge
      : engine === "JavaScript"
        ? javascriptJudge
        : pythonJudge;
  return (
    <LabEditor
      engine={engine}
      draft={draft}
      write={write}
      code={item.starter ?? ""}
      filename={
        "challenge." + { SQL: "sql", JavaScript: "js", Python: "py" }[engine]
      }
      judge={(source) => judge(item, source)}
      onGrade={(out) => {
        if (out.trim() === "PASS") finish();
      }}
    />
  );
}

export function CoreChallenge({
  title,
  second,
  proceed,
  draft,
  write,
  finish,
  tutor,
  prior,
}: Omit<Submission, "item"> & {
  second: boolean;
  proceed: () => void;
  tutor: ReactNode;
  prior?: string;
}) {
  const item = scenario(title);
  const output =
    ["Python", "Log", "JavaScript"].includes(item.engine) ||
    (item.engine === "PowerShell" && item.target !== "Python version");
  const seeded = ["Python", "Log", "JavaScript"].includes(item.engine);
  return (
    <div className="split workbook basics">
      <section id="exercise" className="card learn">
        <div className="tag">
          {second ? "Part 2 · Apply" : "Part 1 · Interpret"}
        </div>
        <h2>{second ? "Produce the result" : "Read the scenario"}</h2>
        <pre>{item.input}</pre>
        {second ? (
          <>
            <p>{item.task}</p>
            {item.engine === "SQL" && (
              <small>
                The scenario is loaded in a fresh SQLite database for each run.
              </small>
            )}
            {seeded && (
              <small>
                The supplied lines run first. Write your own program below.
              </small>
            )}
            {output && (
              <>
                <h3>
                  {item.engine === "Log"
                    ? "Required file contents"
                    : "Required output"}
                </h3>
                <pre>{item.target}</pre>
              </>
            )}
            <SubmissionEditor {...{ title, item, write, draft, finish }} />
          </>
        ) : (
          <Interpret {...item} proceed={proceed} />
        )}
        {prior && (
          <details className="steps">
            <summary>Earlier draft</summary>
            <pre>{prior}</pre>
          </details>
        )}
        {tutor}
      </section>
    </div>
  );
}
