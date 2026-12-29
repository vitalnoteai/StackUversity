"use client";
import { useState, useEffect, useRef, useMemo } from "react";
import { FileDown, Play, RotateCcw } from "lucide-react";
import type { Lab, Log } from "../course/engine";
import {
  playground,
  practiceProgram,
  terminalLesson,
  type Playground,
} from "../course/playground";
import { Editor } from "./editor";
import { Grammar, errorTip } from "./grammar";
import { execute } from "./lab";
import { labHints, useTeacher } from "./teacher";

type Props = {
  l: Lab;
  id: string;
  log: Log;
  save: (k: string, v: any) => void;
};
type Result = { code: string; output: string };
function label(p: Playground) {
  if (p.label === "PowerShell") return "PowerShell simulator";
  if (p.engine === "Simulator") return (p.label || p.title) + " · simulation";
  if (p.engine === "Preview") return "HTML · browser preview";
  if (p.engine === "SQL") return "SQLite";
  return p.engine;
}
function saveFile(p: Playground, code: string) {
  const a = document.createElement("a");
  const ext =
    p.label === "PowerShell" || p.engine === "Simulator"
      ? "txt"
      : p.engine === "Preview"
        ? "html"
        : p.engine === "JavaScript"
          ? "js"
          : p.engine === "SQL"
            ? "sql"
            : "py";
  a.download = "practice." + ext;
  a.href = URL.createObjectURL(new Blob([code], { type: "text/plain" }));
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}
function compare(before: string, after: string) {
  if (before === after) return "Both runs displayed the same result.";
  const a = before.split("\n"),
    b = after.split("\n");
  let index = 0;
  while (a[index] === b[index]) index++;
  return "First output change on line " + (index + 1) + ".";
}

// Observe variables after regular code completes. Run the source as a script
// in a separate scope so the inspector doesn't alter its globals or line numbers.
export function inspectPython(program: string) {
  return (
    "import reprlib, types\n_scope = {'__name__':'__main__'}\nexec(compile(" +
    JSON.stringify(program) +
    ",'practice.py','exec'), _scope)\n" +
    "print('\\nVariables after the run')\n_seen = False\nfor _k, _v in tuple(_scope.items()):\n    if not _k.startswith('_') and not callable(_v) and not isinstance(_v, types.ModuleType):\n        _seen = True\n        print(_k, '·', type(_v).__name__, '=', reprlib.repr(_v))\nif not _seen: print('No named values in this script.')"
  );
}
const errors =
  /^Check your input ·|^SQLite error ·|^Runtime error|(?:^|\n)\w*Error:|^Run stopped|^Unknown option ·|^Wrong prompt ·|^File not found ·|^Prompt marker ·/m;
export function PracticePlayground({ l, id, log, save }: Props) {
  const p = useMemo(() => playground(l), [l]);
  const shell = p.title === terminalLesson;
  const python = p.engine === "Python" && p.label !== "PowerShell";
  const key = "draft.playground." + id;
  const prior = log[key]?.value;
  const [code, setCode] = useState<string>(() =>
    typeof prior === "string" ? prior : p.code,
  );
  const [busy, wait] = useState(false),
    [status, report] = useState("");
  const [variables, inspect] = useState(false);
  const [runs, record] = useState<Result[]>([]);
  const [page, preview] = useState("");
  const [prompt, select] = useState(shell && !prior);
  const [line, input] = useState("");
  const [history, setHistory] = useState("");
  const dispose = useRef<() => void>(() => {});
  const { hint, clear, popup } = useTeacher();
  useEffect(() => () => dispose.current(), []);
  const [result, previous] = runs;
  const repl = !!result?.output.trimEnd().endsWith(">>>");
  function write(value: string) {
    setCode(value);
    save(key, value);
    preview("");
    report("");
  }
  function reset() {
    clear();
    report("");
    record([]);
    preview("");
    setHistory("");
    input("");
    if (!prompt) write(p.code);
  }
  function start(source: string) {
    const program = practiceProgram(p, source);
    const finish = (output: string) => {
      wait(false);
      report("");
      // Replaying a prompt session also replays old errors. Hint only for
      // the line that was just submitted.
      const recent = prompt ? output.split(/^(?:PS>|>>>) /m).at(-1)! : output;
      if (errors.test(recent))
        hint([
          ...(shell
            ? [
                "Read the prompt immediately before the command. Which program is listening at that point?",
              ]
            : []),
          ...(python && errorTip(output) ? [errorTip(output)] : []),
          ...labHints(recent, p.engine),
        ]);
      else clear();
      record((rows) => [{ code: source, output }, ...rows.slice(0, 1)]);
      if (prompt) {
        setHistory(source);
        input("");
      }
    };
    if (p.engine === "Preview") {
      preview(program);
      return;
    }
    if (p.engine === "Simulator") {
      finish(program);
      return;
    }
    wait(true);
    report("Starting " + p.engine + "…");
    dispose.current = execute(
      p.engine,
      python && variables ? inspectPython(program) : program,
      finish,
      report,
      (v) => {
        report(v);
        wait(false);
      },
    );
  }
  function send(text: string) {
    if (busy || !text.trim()) return;
    const next = [history, text.trim()].filter(Boolean).join("\n");
    if (next.length > 2000) {
      report("Reset the prompt before starting a longer session.");
      return;
    }
    start(next);
  }
  function switchMode(value: boolean) {
    if (value === prompt) return;
    select(value);
    record([]);
    setHistory("");
    input("");
    report("");
    clear();
  }
  const run = () => {
    if (prompt) send(line);
    else start(code);
  };
  const earlier = previous && previous.code !== result.code && !prompt;
  const edited = !prompt && result && result.code !== code;
  return (
    <div className="lab" data-playground={p.engine}>
      {popup}
      <h3>{label(p)}</h3>
      <p>{p.note}</p>
      {p.engine === "Simulator" && (
        <small>
          This model understands the operations in the example. Every run starts
          fresh and stays on this device.
        </small>
      )}
      {shell && (
        <div role="group" className="py-switch" aria-label="Terminal mode">
          <button
            aria-pressed={prompt}
            disabled={busy}
            onClick={() => switchMode(true)}
          >
            One command at a time
          </button>
          <button
            aria-pressed={!prompt}
            disabled={busy}
            onClick={() => switchMode(false)}
          >
            Edit a full session
          </button>
        </div>
      )}
      {p.setup && (
        <details className="steps" open={p.label === "PowerShell"}>
          <summary>
            {p.label === "PowerShell"
              ? "Saved file · labels.py"
              : p.engine === "SQL"
                ? "Starting tables and data"
                : "Starting environment"}
          </summary>
          <pre>{p.setup}</pre>
        </details>
      )}
      {prompt ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run();
          }}
        >
          <div className="py-output">
            <small>
              {repl ? "Python is listening" : "PowerShell is listening"}
            </small>
            <pre role="status">{result?.output || "PS>"}</pre>
          </div>
          <label className="wr-field">
            {repl ? "Python expression" : "PowerShell command"}
            <input
              value={line}
              disabled={busy}
              maxLength={240}
              placeholder={repl ? "Try 6 * 7" : "Try py -V"}
              spellCheck={false}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              onChange={(e) => input(e.target.value)}
            />
          </label>
          <small>
            Type a line and press Enter, or tap a command to run it. Each step
            replays this session in a fresh browser worker.
          </small>
          <div className="grammar-tabs" role="group" aria-label="Try a command">
            {(repl
              ? ["6 * 7", 'print("Ready")', "exit()", "quit()"]
              : ["py -V", "py --version", "py", "python", "python3"]
            ).map((s) => (
              <button
                key={s}
                type="button"
                disabled={busy}
                onClick={() => send(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </form>
      ) : (
        <>
          {shell && (
            <small>
              Enter just the commands, one per line. The simulator supplies the
              prompts.
            </small>
          )}
          <Editor
            label={label(p) + " editor"}
            value={code}
            write={write}
            maxLength={4400}
            language={
              python
                ? "python"
                : p.engine === "JavaScript" || p.engine === "Preview"
                  ? "braces"
                  : "plain"
            }
            rows={Math.max(4, Math.min(14, code.split("\n").length + 1))}
            disabled={busy}
            symbols="full"
          />
          {python && /[“”‘’]/.test(code) && (
            <button
              className="link"
              disabled={busy}
              onClick={() =>
                write(code.replace(/[“”]/g, '"').replace(/[‘’]/g, "'"))
              }
            >
              Convert to straight quotes
            </button>
          )}
          {python && (
            <button
              className="py-option"
              disabled={busy}
              aria-pressed={variables}
              onClick={() => inspect(!variables)}
            >
              {variables
                ? "Hide variables on next run"
                : "Inspect variables on next run"}
            </button>
          )}
        </>
      )}
      <div className="between actions">
        <button
          type="button"
          className="primary"
          disabled={busy || !(prompt ? line : code).trim()}
          onClick={run}
        >
          <Play size={15} />
          {busy
            ? "Running…"
            : prompt
              ? "Run command"
              : p.engine === "Preview"
                ? "Preview page"
                : p.engine === "SQL"
                  ? "Run SQL"
                  : p.engine === "Simulator"
                    ? "Run simulation"
                    : shell
                      ? "Run session"
                      : "Run code"}
        </button>
        {busy && (
          <button
            className="secondary"
            onClick={() => {
              dispose.current();
              wait(false);
              report("Stopped. Your edits are still here.");
            }}
          >
            Stop
          </button>
        )}
        <button className="link" type="button" disabled={busy} onClick={reset}>
          <RotateCcw size={15} /> Reset
        </button>
        {!prompt && (
          <button
            type="button"
            className="link"
            disabled={busy}
            onClick={() => saveFile(p, code)}
          >
            <FileDown size={15} />
            {python ? "Save .py" : "Save file"}
          </button>
        )}
      </div>
      {status && <p role="status">{status}</p>}
      {!prompt && result && (
        <div className="py-output">
          <small>
            {edited ? "Last run · run again to see your edits" : "Output"}
          </small>
          <pre role="status">{result.output}</pre>
          {earlier && (
            <>
              <small>{compare(previous.output, result.output)}</small>
              <details className="steps">
                <summary>Compare with the previous run</summary>
                <small>Previous code</small>
                <pre>{previous.code}</pre>
                <small>Previous output</small>
                <pre>{previous.output}</pre>
              </details>
            </>
          )}
        </div>
      )}
      {page && (
        <iframe
          title="Practice preview"
          key={page}
          sandbox="allow-scripts"
          src="/preview.html"
          referrerPolicy="no-referrer"
          className="webframe"
          onLoad={(e) => e.currentTarget.contentWindow?.postMessage(page, "*")}
        />
      )}
      {python && <Grammar />}
    </div>
  );
}
