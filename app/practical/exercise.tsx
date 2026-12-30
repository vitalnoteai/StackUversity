import { useEffect, useRef, useState } from "react";
import { Check, FileDown, Play, RotateCcw } from "lucide-react";
import {
  type Lesson,
  type Save,
  inspectPanel,
  example,
} from "../../course/practical/model";
import { success } from "../../course/practical/run";
import { Editor } from "../editor";
import { Output } from "../primer";
import { Rich } from "../teaching";
import { languages, runLab } from "./runtime";
import { nativeFile } from "../../course/practical/native-file";
import { download } from "../download";

export function Supplied({ title, value }: { title: string; value: string }) {
  return value.length > 250 || value.split("\n").length > 5 ? (
    <details className="steps">
      <summary>{title}</summary>
      <pre className="py-pair">{value}</pre>
    </details>
  ) : (
    <>
      <h3>{title}</h3>
      <pre className="py-pair">{value}</pre>
    </>
  );
}
export type Work = string | string[];
export const ext = {
  python: "py",
  html: "html",
  react: "jsx",
  js: "js",
  ts: "ts",
  sql: "sql",
  pg: "sql",
  graphql: "graphql",
  inventory: "js",
  workbench: "json",
};
export function exportWork(l: Lesson, source: Work) {
  const native = Array.isArray(source) ? nativeFile(l.key, source) : undefined;
  if (native) return download(native.name, native.source);
  download(
    l.key + "." + ext[l.lab.kind],
    Array.isArray(source)
      ? JSON.stringify(
          Object.fromEntries(l.parts.map((p, i) => [p[1], source[i]])),
          null,
          2,
        )
      : source,
  );
}
export function Preview({
  html,
  receive,
}: {
  html: string;
  receive: (r: string) => void;
}) {
  const ref = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const hear = (e: MessageEvent) => {
      if (
        e.source === ref.current?.contentWindow &&
        e.origin === "null" &&
        e.data?.kind === "practical-page" &&
        typeof e.data.value === "string"
      )
        receive(e.data.value.slice(0, 1500));
    };
    window.addEventListener("message", hear);
    return () => window.removeEventListener("message", hear);
  }, [receive]);
  return (
    <iframe
      title="Your page"
      ref={ref}
      sandbox="allow-scripts"
      className="webframe"
      src="/preview.html"
      onLoad={() => ref.current?.contentWindow?.postMessage(html, "*")}
    />
  );
}
export function Exercise({
  l,
  initial,
  save,
  saveKey,
  pass,
}: {
  l: Lesson;
  initial?: Work;
  save: Save;
  saveKey: string;
  pass?: (value: Work) => void;
}) {
  const lab = l.lab,
    grade = !!pass;
  const starter =
    lab.kind === "workbench"
      ? grade
        ? lab.start
        : lab.initial
      : grade
        ? l.starter
        : example(l);
  const [source, edit] = useState<Work>(() =>
    Array.isArray(starter)
      ? Array.isArray(initial) &&
        initial.length === starter.length &&
        initial.every((v) => typeof v === "string")
        ? initial.map((v, i) =>
            grade && lab.kind === "workbench" && i < lab.supplied
              ? starter[i]
              : v,
          )
        : starter
      : typeof initial === "string"
        ? initial
        : starter,
  );
  const [busy, pending] = useState(false);
  const [output, display] = useState("");
  const [page, preview] = useState<{
    html: string;
    receive: (s: string) => void;
  }>();
  const [fail, miss] = useState(false);
  const stop = useRef(() => {});
  useEffect(() => () => stop.current(), []);
  function write(value: Work) {
    edit(value);
    save(saveKey, value);
    display("");
    miss(false);
    preview(undefined);
  }
  function run() {
    stop.current();
    preview(undefined);
    miss(false);
    if (lab.kind === "workbench" && Array.isArray(source)) {
      const result = inspectPanel(l, source, grade);
      display(result.message);
      if (result.ok) pass?.(source);
      else miss(grade);
    } else if (typeof source === "string") {
      pending(true);
      display("Starting…");
      stop.current = runLab(
        l,
        source,
        grade ? "challenge" : "demo",
        (html, receive) => preview({ html, receive }),
        (result) => {
          pending(false);
          if (grade && result === success) pass?.(source);
          else {
            display(result || "(empty)");
            miss(grade);
          }
        },
        display,
      );
    }
  }
  const panel = lab.kind === "workbench";
  const first = !panel && grade ? lab.cases[0] : undefined;
  return (
    <div className="lab practical-lab">
      {!panel && (
        <small>
          Runs locally in the {languages[lab.kind]} lab. External services and
          accounts use sample data.
        </small>
      )}
      {l.context && (
        <div className="py-note">
          <Rich s={l.context} />
        </div>
      )}
      {grade && first && !panel && (
        <>
          {first.before && (
            <Supplied
              title="First setup supplied by the lab"
              value={first.before}
            />
          )}
          {first.after && lab.kind !== "html" && lab.kind !== "react" && (
            <details className="steps">
              <summary>How the first result is measured</summary>
              <pre>{first.after}</pre>
            </details>
          )}
          <Output
            label={first.label || "Required result for the first check"}
            value={first.want || "(no output)"}
          />
          {lab.cases.length > 1 && (
            <small>
              There are {lab.cases.length} checks. The other checks use the same
              skill with different data or actions.
            </small>
          )}
        </>
      )}
      {!grade && !panel && lab.setup && (
        <Supplied title="Already supplied for practice" value={lab.setup} />
      )}
      {!panel && lab.page && (
        <Supplied title="Controls provided by the lab" value={lab.page} />
      )}
      {!panel && lab.support && (
        <p className="support">
          <Rich s={lab.support} />
        </p>
      )}
      {panel && Array.isArray(source) ? (
        <fieldset className="practical-board">
          <legend>Practice environment · simulated</legend>
          {lab.fields.map(([label, explain, options], i) => {
            function set(v: string) {
              const copy = [...source];
              copy[i] = v;
              write(copy);
            }
            return (
              <div key={label}>
                {options === "lines" ? (
                  <Editor
                    label={label}
                    language="plain"
                    rows={Math.max(3, source[i].split("\n").length + 1)}
                    value={source[i]}
                    write={set}
                    maxLength={2000}
                    symbols="compact"
                  />
                ) : (
                  <label>
                    {label}
                    {options ? (
                      <select
                        value={source[i]}
                        onChange={(e) => set(e.target.value)}
                      >
                        {options.map((v) => (
                          <option key={v} value={v}>
                            {v}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        readOnly={grade && i < lab.supplied}
                        value={source[i]}
                        onChange={(e) => set(e.target.value)}
                        maxLength={400}
                        autoCapitalize="off"
                        autoComplete="off"
                        spellCheck={false}
                      />
                    )}
                  </label>
                )}
                {!grade && <small>{explain}</small>}
                {grade && i < lab.supplied && (
                  <small>
                    Supplied for the first check. Practice lets you change these
                    values.
                  </small>
                )}
              </div>
            );
          })}
        </fieldset>
      ) : (
        !panel &&
        typeof source === "string" && (
          <Editor
            label={
              (grade ? "Your work" : "Practice editor") +
              " · " +
              languages[lab.kind]
            }
            language={
              lab.kind === "python"
                ? "python"
                : lab.kind === "sql"
                  ? "plain"
                  : "braces"
            }
            value={source}
            write={write}
            rows={Math.min(
              l.project ? 28 : 16,
              Math.max(4, source.split("\n").length + 1),
            )}
            disabled={busy}
            symbols="compact"
            maxLength={l.project ? 11000 : 5500}
          />
        )
      )}
      <div className="between actions">
        <button
          className={grade ? "primary" : "secondary"}
          onClick={run}
          disabled={busy || (!panel && !String(source).trim())}
        >
          <Play size={15} />
          {busy
            ? "Running…"
            : grade
              ? "Run tests"
              : panel
                ? "Try it"
                : "Run code"}
        </button>
        {busy && (
          <button
            className="secondary"
            onClick={() => {
              stop.current();
              pending(false);
              preview(undefined);
              display("Stopped. Your changes are still here.");
            }}
          >
            Stop
          </button>
        )}
        <button className="link" disabled={busy} onClick={() => write(starter)}>
          <RotateCcw size={15} />
          Reset
        </button>
        <button className="link" onClick={() => exportWork(l, source)}>
          <FileDown size={16} />
          Save file
        </button>
      </div>
      {page && <Preview {...page} />}
      <div aria-live="polite">
        {output && <pre>{output}</pre>}
        {fail && (
          <div className="callout pitfall">
            <b>Try again</b>
            <p>
              <Rich s={panel ? l.trap : l.hint} />
            </p>
          </div>
        )}
        {!grade && !busy && output && (
          <small>
            <Check size={15} /> Practice is separate. You can change the example
            again without affecting your grade.
          </small>
        )}
      </div>
    </div>
  );
}
