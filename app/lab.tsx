"use client";
import { useTeacher, labHints } from "./teacher";
import { Editor } from "./editor";
import { EditorTools, goToLine, useFullEditor } from "./python-focus";
import { useEffect, useRef, useState } from "react";
import { Grammar, errorTip } from "./grammar";
import { FileDown, Play, RotateCcw } from "lucide-react";
import { executePython } from "./python";
import type { Engine } from "../course/projects";
const bundles: Record<string, string> = {
  "TensorFlow.js": "tf.js",
  Yjs: "yjs.js",
  GraphQL: "lesson-graphql.js",
  WebAssembly: "wabt.js",
};
const libraries = new Map<string, ArrayBuffer>();
let postgres: Promise<ArrayBuffer[]> | undefined;
async function getRuntime(engine: Engine | "PostgreSQL" | "GraphQL") {
  if (engine === "PostgreSQL")
    return (postgres ??= Promise.all(
      ["lesson-db.js", "pglite.wasm", "initdb.wasm", "pglite.data"].map(
        async (file) => {
          const res = await fetch("/engines/" + file);
          if (!res.ok) throw Error("Missing PostgreSQL asset");
          return res.arrayBuffer();
        },
      ),
    ).catch((error) => {
      postgres = undefined;
      throw error;
    }));
  if (engine === "SQL") return sqlRuntime();
  if (engine === "JavaScript") return [];
  if (!libraries.has(engine)) {
    const res = await fetch("/engines/" + bundles[engine]);
    if (!res.ok) throw Error("Missing runtime");
    libraries.set(engine, await res.arrayBuffer());
  }
  return [libraries.get(engine)!];
}
let sqlite: Promise<ArrayBuffer[]> | undefined;
function sqlRuntime() {
  if (!sqlite)
    sqlite = Promise.all(
      ["sql-wasm-browser.js", "sql-wasm-browser.wasm"].map(async (file) => {
        const response = await fetch("/sql/" + file);
        if (!response.ok) throw Error();
        return response.arrayBuffer();
      }),
    ).catch((err) => {
      sqlite = undefined;
      throw err;
    });
  return sqlite;
}

export function execute(
  engine: Engine | "PostgreSQL" | "GraphQL",
  program: string,
  done: (v: string) => void,
  progress: (v: string) => void = () => {},
  failed = done,
) {
  if (engine === "Python")
    return executePython(program, done, progress, failed);
  const frame = document.createElement("iframe");
  frame.sandbox.add("allow-scripts");
  frame.hidden = true;
  frame.title = engine + " worker";
  frame.src = "/runner.html";
  let dead = false;
  function stop() {
    dead = true;
    clearTimeout(timer);
    window.removeEventListener("message", listener);
    frame.remove();
  }
  function finish(text: string) {
    if (!dead) {
      stop();
      done(text.slice(0, 4096));
    }
  }
  function listener(e: MessageEvent) {
    if (e.source === frame.contentWindow && typeof e.data === "string")
      finish(e.data);
  }
  let timer = setTimeout(
    () =>
      finish(
        "The lab could not load in time. Check the connection and try again.",
      ),
    45000,
  );
  (async () => {
    try {
      const assets = await getRuntime(engine);
      if (dead) return;
      clearTimeout(timer);
      timer = setTimeout(
        () => finish("The lab stopped responding. Try running it again."),
        16000,
      );
      frame.onload = () => {
        if (!dead)
          frame.contentWindow?.postMessage({ assets, engine, program }, "*");
      };
      window.addEventListener("message", listener);
      document.body.appendChild(frame);
    } catch {
      finish(engine + " could not load. Check your connection and try again.");
    }
  })();
  return stop;
}
export default function Lab({
  code,
  filename,
  draft,
  write,
  judge,
  onGrade,
  mode,
  simple = false,
  engine = "Python",
  workspace,
  lineTools,
  onRunning,
  feedback,
}: {
  feedback?: (raw: string, code: string) => React.ReactNode;
  onRunning?: (value: boolean) => void;
  lineTools?: boolean;
  workspace?: {
    prepare: (code: string) => string;
    show: (output: string) => string;
    limit?: number;
    onBusy?: (v: boolean) => void;
  };
  simple?: boolean;
  engine?: Engine;
  mode?: "prediction";
  code: string;
  filename: string;
  draft?: string;
  write: (v: string) => void;
  judge?: (code: string) => string;
  onGrade?: (result: string, code: string) => void;
}) {
  const teacher = useTeacher();
  const predict = mode === "prediction";
  const semantic = filename.endsWith(".rq")
    ? "SPARQL"
    : filename.endsWith(".ttl")
      ? "Turtle"
      : "";
  const [buffer, edit] = useState(draft ?? code),
    [result, display] = useState(""),
    [busy, pending] = useState(false);
  const python = engine === "Python" && !predict && !semantic;
  const reported =
    feedback &&
    !busy &&
    /^(?:PY_CHECK |Run stopped after \d+ seconds)/.test(result);
  const help = python && !reported ? errorTip(result) : "";
  const dispose = useRef(() => {});
  const lab = useRef<HTMLDivElement>(null);
  const tools = !!(lineTools || workspace);
  const { expanded, expand } = useFullEditor(lab);
  const [reset, confirmReset] = useState(false);
  const fault =
    tools && !busy
      ? result.match(/on line (\d+)(?: in (?!case\b)([\w.\/-]+))?/)
      : null;
  const canJump =
    fault &&
    (!fault[2] || fault[2].replace(/\.$/, "") === filename.split("/").at(-1));
  useEffect(() => {
    if (expanded && result && !busy)
      lab.current
        ?.querySelector("[role=status]")
        ?.scrollIntoView({ block: "nearest" });
  }, [expanded, result, busy]);
  useEffect(() => () => dispose.current(), []);
  useEffect(() => {
    workspace?.onBusy?.(busy);
    onRunning?.(busy);
  }, [busy]);
  const program = workspace && draft !== undefined ? draft : buffer;
  function change(s: string) {
    confirmReset(false);
    edit(s);
    write(s);
    display("");
  }
  function exportFile() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([program], { type: "text/plain" }));
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  function run() {
    confirmReset(false);
    dispose.current();
    pending(true);
    display("Starting " + engine + "…");
    dispose.current = execute(
      engine,
      judge ? judge(program) : workspace ? workspace.prepare(program) : program,
      (raw) => {
        const out = workspace ? workspace.show(raw) : raw;
        display(out);
        pending(false);
        if (!simple) {
          if (
            judge
              ? !/^PASS(?: \d+)?$/.test(out.trim())
              : /(?:Syntax|Name|Type|Indentation|Value|Reference)Error:/.test(
                  out,
                )
          )
            teacher.hint(labHints(out, engine, predict));
          else teacher.clear();
        }
        onGrade?.(out, program);
      },
      display,
      (message) => {
        display(message);
        pending(false);
      },
    );
  }
  const editor = (
    <Editor
      label={
        predict
          ? "Predicted return value"
          : simple
            ? judge
              ? "Your code · Edit here"
              : "Practice editor · Edit here"
            : judge
              ? (semantic || engine) + " editor"
              : "Edit the example and run it"
      }
      rows={
        predict
          ? 2
          : Math.min(
              14,
              Math.max(
                simple ? 3 : judge ? 7 : 4,
                program.split("\n").length + 1,
              ),
            )
      }
      value={program}
      write={change}
      disabled={busy}
      language={
        predict
          ? undefined
          : python
            ? (workspace || lineTools) && !filename.endsWith(".py")
              ? "plain"
              : "python"
            : engine === "SQL" || semantic === "Turtle"
              ? "plain"
              : "braces"
      }
      symbols={simple || predict ? "compact" : "full"}
      lineTools={lineTools || !!workspace}
      maxLength={predict ? 220 : (workspace?.limit ?? 4400)}
    />
  );
  return (
    <div
      className={expanded ? "lab py-full" : "lab"}
      ref={lab}
      role={expanded ? "dialog" : undefined}
      aria-modal={expanded || undefined}
      aria-label={expanded ? "Editor for " + filename : undefined}
    >
      {tools ? (
        <>
          <EditorTools
            lab={lab}
            program={program}
            filename={filename}
            expanded={expanded}
            expand={expand}
            busy={busy}
          />
          {editor}
        </>
      ) : (
        editor
      )}
      {python && /[“”‘’]/.test(program) && (
        <div className="py-inspect">
          <small>
            Curly quotes cannot open or close a Python string. Keep them only as
            part of the message.
          </small>
          <button
            type="button"
            className="link"
            disabled={busy}
            onClick={() =>
              change(program.replace(/[“”]/g, '"').replace(/[‘’]/g, "'"))
            }
          >
            Convert to straight quotes
          </button>
        </div>
      )}
      <div className="between actions">
        <button
          className={judge ? "primary" : "secondary"}
          disabled={busy || (!workspace && !program.trim())}
          onClick={run}
        >
          <Play size={15} fill="currentColor" />
          {busy
            ? "Running…"
            : predict
              ? "Check with my code"
              : judge
                ? "Run tests"
                : "Run code"}
        </button>
        {busy && (
          <button
            type="button"
            className="secondary"
            onClick={() => {
              dispose.current();
              pending(false);
              display("Stopped. Your work is still in the editor.");
            }}
          >
            Stop
          </button>
        )}
        <button
          className="link"
          disabled={busy}
          onClick={() =>
            tools && program !== code ? confirmReset(true) : change(code)
          }
        >
          <RotateCcw size={15} />
          Reset
        </button>
        {!predict && !simple && (
          <button className="link" onClick={exportFile}>
            <FileDown size={15} />
            Save .{filename.split(".").at(-1)}
          </button>
        )}
      </div>
      {reset ? (
        <div className="py-note" role="group" aria-label="Reset this file">
          <b>Restore {filename} to its starting contents?</b>
          <small>Your other files will stay as they are.</small>
          <div className="py-files">
            <button type="button" onClick={() => confirmReset(false)}>
              Keep editing
            </button>
            <button type="button" onClick={() => change(code)}>
              Confirm reset
            </button>
          </div>
        </div>
      ) : (
        result && (
          <>
            <h3>{judge ? "Test results" : "Output"}</h3>
            {reported ? (
              feedback(result, program)
            ) : (
              <pre role="status">{result}</pre>
            )}
            {canJump && (
              <button
                type="button"
                className="link"
                onClick={() => goToLine(lab.current, Number(fault[1]))}
              >
                Go to line {fault[1]}
              </button>
            )}
            {help && (
              <div className="py-note">
                <b>What to check</b>
                <span>{help}</span>
              </div>
            )}
          </>
        )
      )}
      {python && !simple && <Grammar />}
      {simple ? (
        <small>
          Python runs here on your device. The first run downloads the
          interpreter. Reset restores the starting code.
        </small>
      ) : semantic ? (
        <small>
          The isolated Python runtime loads RDFLib, OWL RL and pySHACL on this
          device. Tests include previously accepted files. Use synthetic data
          only.
        </small>
      ) : engine === "SQL" ? (
        <small>
          Each run uses temporary databases on this device.{" "}
          <a href="https://sql.js.org/" target="_blank" rel="noreferrer">
            SQLite via sql.js
          </a>{" "}
          ·{" "}
          <a href="/sql/LICENSE" target="_blank" rel="noreferrer">
            License
          </a>
        </small>
      ) : engine !== "Python" ? (
        <small>
          {engine} runs in a temporary worker with no page or network access.
          Use fictional data only.
        </small>
      ) : (
        <small>
          Runs on this device with Python’s standard library. Use fictional data
          only. Each run starts fresh. The first run loads about 12 MB.{" "}
          <a
            href="https://github.com/pyodide/pyodide/tree/0.28.3"
            target="_blank"
            rel="noreferrer"
          >
            Pyodide 0.28.3
          </a>{" "}
          · MPL 2.0
        </small>
      )}
      {teacher.popup}
    </div>
  );
}
