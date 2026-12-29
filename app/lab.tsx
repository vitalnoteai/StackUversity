"use client";
import { explainMiss } from "./teacher";
import { Editor } from "./editor";
import { useEffect, useRef, useState } from "react";
import { Grammar, errorTip } from "./grammar";
import { FileDown, Play, RotateCcw } from "lucide-react";
import { executePython } from "./python";
import type { Engine } from "../course/projects";
const bundles: Record<string, string> = {
  "TensorFlow.js": "tf.js",
  Yjs: "yjs.js",
  WebAssembly: "wabt.js",
};
const libraries = new Map<string, ArrayBuffer>();
async function getRuntime(engine: Engine) {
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
  engine: Engine,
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
  function finish(text: string, callback = done) {
    if (!dead) {
      stop();
      callback(text.slice(0, 4096));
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
        failed,
      ),
    45000,
  );
  (async () => {
    try {
      const assets = await getRuntime(engine);
      if (dead) return;
      clearTimeout(timer);
      timer = setTimeout(
        () =>
          finish("The lab stopped responding. Try running it again.", failed),
        16000,
      );
      frame.onload = () => {
        if (!dead)
          frame.contentWindow?.postMessage({ assets, engine, program }, "*");
      };
      window.addEventListener("message", listener);
      document.body.appendChild(frame);
    } catch {
      finish(
        engine + " could not load. Check your connection and try again.",
        failed,
      );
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
  preview,
  onGrade,
  acceptResult,
  hint,
  simple = false,
  engine = "Python",
}: {
  hint?: string;
  simple?: boolean;
  engine?: Engine;
  acceptResult?: (text: string) => boolean;
  code: string;
  filename: string;
  draft?: string;
  write: (v: string) => void;
  judge?: (code: string) => string;
  // For standalone challenges, run the same case privately before submitting.
  // A lab embedded in part two (e.g. a primer repair) only needs judge.
  preview?: (code: string) => string;
  onGrade?: (result: string, code: string) => void;
}) {
  const semantic = filename.endsWith(".rq")
    ? "SPARQL"
    : filename.endsWith(".ttl")
      ? "Turtle"
      : "";
  const [program, edit] = useState(draft ?? code),
    [result, display] = useState(""),
    [busy, pending] = useState(false);
  const [explored, observe] = useState(false);
  const [submitted, mark] = useState(false);
  const python = engine === "Python" && !semantic;
  const help = python ? errorTip(result) : "";
  const dispose = useRef(() => {});
  useEffect(() => () => dispose.current(), []);
  function change(s: string) {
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
  function run(trial = false) {
    dispose.current();
    mark(!trial && !!judge);
    if (!trial && acceptResult?.(program)) {
      display("PASS");
      onGrade?.("PASS", program);
      return;
    }
    pending(true);
    display("Starting " + engine + "…");
    dispose.current = execute(
      engine,
      trial && preview ? preview(program) : judge ? judge(program) : program,
      (out) => {
        display(trial && !out ? "No output." : out);
        pending(false);
        if (trial) {
          observe(true);
          return;
        }
        if (judge && !/^PASS(?: \d+)?$/.test(out.trim()))
          explainMiss(out, hint);
        else if (
          !judge &&
          python &&
          /(?:Error|Exception):/.test(out) &&
          errorTip(out)
        )
          explainMiss(out);
        onGrade?.(out, program);
      },
      display,
      (message) => {
        display(message);
        pending(false);
      },
    );
  }
  return (
    <div className="lab">
      {preview && (
        <div aria-live="polite">
          <strong>
            {explored
              ? "Part 2 of 2 · Solve the case"
              : "Part 1 of 2 · Explore the case"}
          </strong>
          <p>
            {explored
              ? "How does your result compare with the goal? Try another idea or submit this version on the same input."
              : "Run your own idea on the supplied input. What does the result tell you? Practice runs do not affect your grade."}
          </p>
        </div>
      )}
      <Editor
        label={
          acceptResult
            ? "Your answer or " + engine + " program"
            : simple
              ? judge
                ? "Your code · Edit here"
                : "Practice editor · Edit here"
              : judge
                ? (semantic || engine) + " editor"
                : "Edit the example and run it"
        }
        rows={Math.min(
          14,
          Math.max(simple ? 3 : judge ? 7 : 4, program.split("\n").length + 1),
        )}
        value={program}
        write={change}
        disabled={busy}
        language={
          python
            ? "python"
            : engine === "SQL" || semantic === "Turtle"
              ? "plain"
              : "braces"
        }
        symbols={simple ? "compact" : "full"}
        maxLength={4400}
      />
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
          className={judge && !(preview && explored) ? "primary" : "secondary"}
          disabled={busy || !program.trim()}
          onClick={() => run(!!preview)}
        >
          <Play size={15} fill="currentColor" />
          {busy
            ? "Running…"
            : preview
              ? "Run code"
              : acceptResult
                ? "Check answer"
                : judge
                  ? "Run tests"
                  : "Run code"}
        </button>
        {preview && explored && (
          <button
            className="primary"
            type="button"
            disabled={busy || !program.trim()}
            onClick={() => run()}
          >
            Submit solution
          </button>
        )}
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
        <button className="link" disabled={busy} onClick={() => change(code)}>
          <RotateCcw size={15} />
          Reset
        </button>
        {!simple && (
          <button className="link" onClick={exportFile}>
            <FileDown size={15} />
            Save .{filename.split(".").at(-1)}
          </button>
        )}
      </div>
      {result && (
        <>
          <h3>{submitted ? "Test results" : "Output"}</h3>
          <pre role="status">{result}</pre>
          {help && (
            <div className="py-note">
              <b>What to check</b>
              <span>{help}</span>
            </div>
          )}
        </>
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
          device. This check uses the supplied graph. Use synthetic data only.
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
    </div>
  );
}
