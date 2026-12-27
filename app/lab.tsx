"use client";
import { useEffect, useRef, useState } from "react";
import { Grammar, errorTip } from "./grammar";
import { FileDown, Play, RotateCcw } from "lucide-react";
let loaded: Promise<ArrayBuffer[]> | undefined;
function runtime() {
  if (!loaded)
    loaded = Promise.all(
      [
        "python/pyodide.js",
        "python/pyodide.asm.js",
        "python-lab.js",
        "python/pyodide.asm.wasm",
        "python/python_stdlib.zip",
        "python/pyodide-lock.json",
      ].map(async (path) => {
        const r = await fetch("/" + path);
        if (!r.ok) throw Error("Missing runtime file");
        return r.arrayBuffer();
      }),
    ).catch((e) => {
      loaded = undefined;
      throw e;
    });
  return loaded;
}
import type { Engine } from "../course/projects";
const bundles: Record<string, string> = {
  "TensorFlow.js": "tf.js",
  Yjs: "yjs.js",
  WebAssembly: "wabt.js",
};
const libraries = new Map<string, ArrayBuffer>();
async function getRuntime(engine: Engine, program: string) {
  if (engine === "SQL") return sqlRuntime();
  if (engine === "JavaScript") return [];
  if (engine === "Python") {
    if (!/\b(?:rdflib|owlrl|pyshacl|pyparsing)\b/.test(program))
      return runtime();
    if (!libraries.has("ontology")) {
      const response = await fetch("/ontology.zip");
      if (!response.ok) throw Error("Missing ontology runtime");
      libraries.set("ontology", await response.arrayBuffer());
    }
    return [...(await runtime()), libraries.get("ontology")!];
  }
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
) {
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
  const timer = setTimeout(
    () => finish("Run stopped. Check the connection and try again."),
    45000,
  );
  (async () => {
    try {
      const assets = await getRuntime(engine, program);
      if (dead) return;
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
}: {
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
  const predict = mode === "prediction";
  const semantic = filename.endsWith(".rq")
    ? "SPARQL"
    : filename.endsWith(".ttl")
      ? "Turtle"
      : "";
  const field = useRef<HTMLTextAreaElement>(null);
  const [program, edit] = useState(draft ?? code),
    [result, display] = useState(""),
    [busy, pending] = useState(false);
  const [visible, see] = useState(false),
    [more, expand] = useState(false);
  const python = engine === "Python" && !predict && !semantic;
  const help = python ? errorTip(result) : "";
  function indentLine(remove = false) {
    const box = field.current;
    if (!box || busy) return;
    const pos = box.selectionStart;
    const start = program.slice(0, pos).lastIndexOf("\n") + 1;
    const count = program.slice(start).match(/^( {1,4}|\t)/)?.[0].length ?? 0;
    const width = remove ? -count : 4;
    if (width + program.length > 4400) return;
    change(
      program.slice(0, start) +
        (remove ? "" : "    ") +
        program.slice(start + (remove ? count : 0)),
    );
    const cursor = Math.max(start, pos + width);
    box.focus();
    requestAnimationFrame(() => box.setSelectionRange(cursor, cursor));
  }
  const dispose = useRef(() => {});
  useEffect(() => () => dispose.current(), []);
  function change(s: string) {
    edit(s);
    write(s);
    display("");
  }
  function insert(char: string) {
    const box = field.current;
    if (
      !box ||
      program.length - (box.selectionEnd - box.selectionStart) + char.length >
        (predict ? 220 : 4400)
    )
      return;
    const i = box.selectionStart;
    change(program.slice(0, i) + char + program.slice(box.selectionEnd));
    box.focus();
    requestAnimationFrame(() =>
      box.setSelectionRange(i + char.length, i + char.length),
    );
  }
  function exportFile() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([program], { type: "text/plain" }));
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  function run() {
    dispose.current();
    pending(true);
    display("Starting " + engine + "…");
    dispose.current = execute(
      engine,
      judge ? judge(program) : program,
      (out) => {
        display(out);
        pending(false);
        onGrade?.(out, program);
      },
    );
  }
  return (
    <div className="lab">
      <label>
        {predict
          ? "Predicted return value"
          : simple
            ? judge
              ? "Your code · Edit here"
              : "Practice editor · Edit here"
            : judge
              ? (semantic || engine) + " editor"
              : "Edit the example and run it"}
        <textarea
          ref={field}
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
          onChange={(e) => change(e.target.value)}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return;
            if (
              e.key === "Tab" &&
              e.shiftKey &&
              python &&
              e.currentTarget.value
                .slice(0, e.currentTarget.selectionStart)
                .split("\n")
                .at(-1)
                ?.startsWith(" ")
            ) {
              e.preventDefault();
              indentLine(true);
              return;
            }
            if (e.key === "Tab" && !e.shiftKey && !predict) {
              e.preventDefault();
              insert("    ");
            }
            if (e.key === "Enter" && !predict) {
              const box = e.currentTarget,
                line = program.slice(0, box.selectionStart).split("\n").at(-1)!;
              const pad = line.match(/^ */)?.[0] || "";
              e.preventDefault();
              insert("\n" + pad + (line.trimEnd().endsWith(":") ? "    " : ""));
            }
          }}
          spellCheck={false}
          autoCorrect="off"
          autoCapitalize="off"
          disabled={busy}
          maxLength={predict ? 220 : 4400}
        />
      </label>
      {python && (
        <>
          <div className="py-tools">
            <button type="button" disabled={busy} onClick={() => indentLine()}>
              Indent
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => indentLine(true)}
            >
              Outdent
            </button>
            <button
              type="button"
              aria-pressed={visible}
              onClick={() => see(!visible)}
            >
              {visible ? "Hide spaces" : "Show spaces"}
            </button>
          </div>
          {visible && (
            <div className="py-inspect">
              <small>· = one space · → = tab · ↵ = new line</small>
              <pre>
                {program
                  .replaceAll(" ", "·")
                  .replaceAll("\t", "→")
                  .replaceAll("\n", "↵\n")}
              </pre>
            </div>
          )}
          {/[“”‘’]/.test(program) && (
            <div className="py-inspect">
              <small>
                Curly quotes cannot open or close a Python string. Keep them
                only as part of the message.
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
        </>
      )}
      <div className="keys" aria-label="Code symbols">
        {(simple && !more
          ? ['"', "'", "(", ")", ",", ":", "="]
          : [
              '"',
              "'",
              "(",
              ")",
              "+",
              "-",
              "*",
              "/",
              "=",
              ":",
              ...(semantic
                ? [";", "@", "#"]
                : [engine === "Python" ? "#" : ";"]),
              "?",
              "&",
              "|",
              "[",
              "]",
              "{",
              "}",
              ".",
              ",",
              "_",
              "<",
              ">",
              "!",
              "    ",
            ]
        ).map((k) => (
          <button
            disabled={busy}
            key={k}
            aria-label={k.trim() ? undefined : "Indent four spaces"}
            title={k.trim() ? undefined : "Indent four spaces"}
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => insert(k)}
          >
            {k.trim() || "⇥"}
          </button>
        ))}
        {simple && (
          <button
            type="button"
            onClick={() => expand(!more)}
            aria-expanded={more}
          >
            {more ? "Less" : "More"}
          </button>
        )}
      </div>
      <div className="between actions">
        <button
          className={judge ? "primary" : "secondary"}
          disabled={busy || !program.trim()}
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
        <button className="link" disabled={busy} onClick={() => change(code)}>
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
      {result && (
        <>
          <h3>{judge ? "Test results" : "Output"}</h3>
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
    </div>
  );
}
