"use client";
import { type ReactNode, useEffect, useState } from "react";
import {
  ArrowRight,
  Eye,
  Play,
  Stethoscope,
  Monitor,
  Smartphone,
  BookOpen,
  Code2,
  MessagesSquare,
  Check,
  Copy,
} from "lucide-react";
import type { Lab, Log } from "../course/engine";
import { PracticePlayground } from "./practice-playground";
import LabEditor from "./lab";
import { Snippet } from "./snippet";
import {
  Comparison,
  ExampleInspector,
  OriginalOutput,
  RunExample,
  PracticePad,
  Rich,
} from "./learning-example";
export { Rich };

export function Steps({ steps }: { steps: string[] }) {
  return (
    <ol className="insteps">
      {steps.map((s, i) => (
        <li key={i}>
          <Rich s={s} />
        </li>
      ))}
    </ol>
  );
}
const names: Record<string, string> = {
  "python.org/downloads": "Python downloads",
  "python.org/downloads/windows": "Python for Windows",
  "code.visualstudio.com/download": "Get VS Code",
  "git-scm.com/install": "Get Git",
  "postgresql.org/download/windows": "PostgreSQL installer",
  "python.org/about": "About Python",
  "python.org/about/apps": "Python applications",
  "pytorch.org/get-started/locally": "Install PyTorch",
  "docs.ollama.com/quickstart": "Start Ollama",
  "docs.python.org/3/using/windows.html": "Python on Windows",
  "docs.python.org/3/tutorial/interpreter.html": "Open the interpreter",
  "docs.python.org/3/library/functions.html": "Built-in functions",
  "docs.python.org/3/reference/lexical_analysis.html": "Names and punctuation",
  "docs.python.org/3/reference/expressions.html": "Python expressions",
  "docs.python.org/3/tutorial/introduction.html": "Numbers and strings",
  "docs.python.org/3/tutorial/errors.html": "Reading errors",
  "docs.python.org/3/tutorial/controlflow.html": "Decisions and functions",
  "docs.python.org/3/tutorial/datastructures.html": "Lists and dictionaries",
  "peps.python.org/pep-0008": "Python style guide",
  "code.visualstudio.com/docs/python/python-tutorial": "Python in VS Code",
};
export function Sources({ refs }: { refs: string[] }) {
  return (
    <div className="sources">
      {[...new Set(refs)].map((s) => {
        const u = new URL(s),
          domain = u.hostname.replace(/^www\./, ""),
          path = u.pathname.replace(/\/$/, "");
        const label =
          names[domain + path] ||
          domain +
            (refs.filter((i) => new URL(i).hostname === u.hostname).length > 1
              ? " · " +
                (u.hash.slice(1) ||
                  path
                    .split("/")
                    .pop()
                    ?.replace(/\.html?$/, "")
                    .replace(/[-_]/g, " ") ||
                  "Home")
              : "");
        return (
          <a key={s} href={s} title={s} target="_blank" rel="noreferrer">
            <BookOpen size={15} />
            {label}
          </a>
        );
      })}
    </div>
  );
}
export function Journey({
  part,
  go,
}: {
  primer?: boolean;
  part: number;
  go: (n: number) => void;
}) {
  return (
    <div role="group" className="journey" aria-label="Lesson steps">
      {["Learn", "Practice", "Challenge"].map((s, i) => (
        <button
          key={s}
          onClick={() => go(i)}
          aria-current={part === i ? "step" : undefined}
        >
          <span>{i + 1}</span>
          {s}
        </button>
      ))}
    </div>
  );
}
export function CopyExample({ text }: { text: string }) {
  const [state, set] = useState("Copy");
  return (
    <button
      className="link copycode"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          set("Copied");
        } catch {
          set("Select code to copy");
        }
        setTimeout(() => set("Copy"), 2500);
      }}
    >
      {state === "Copied" ? <Check size={15} /> : <Copy size={15} />}
      {state}
    </button>
  );
}
// Some authored device guides name the former tab. Preserve the commands.
const deviceText = (s: string) =>
  s
    .replace(/\bWalkthrough\b/g, "Practice")
    .replace(/\bwalkthrough\b/g, "practice example");
export function Teaching({
  l,
  log,
  id,
  save,
  part,
  go,
  setup,
  resources,
  practice,
  topics,
}: {
  l: Lab;
  log: Log;
  id: string;
  save: (k: string, v: any) => void;
  part: number;
  go: (n: number) => void;
  setup: Lab;
  resources?: ReactNode;
  practice?: ReactNode;
  topics?: ReactNode;
}) {
  const t = l.teaching!,
    d = t.phone?.length ? t : setup.teaching!;
  const [device, switchTo] = useState<"phone" | "desktop">("desktop");
  useEffect(() => {
    const pref = localStorage.getItem("peak.device");
    switchTo(
      pref === "phone" || (!pref && matchMedia("(max-width: 760px)").matches)
        ? "phone"
        : "desktop",
    );
  }, []);
  const draft = "draft.lab." + id;
  const [code, edit] = useState<string>(() => log[draft]?.value ?? l.demo);
  const [ran, record] = useState(false);
  function write(v: string) {
    edit(v);
    save(draft, v);
    record(false);
  }
  const setupBox = (
    <details className="steps toolkit">
      <summary>Device setup and installation</summary>
      <div className="setupbox">
        <div className="devices">
          {(["phone", "desktop"] as const).map((v) => (
            <button
              key={v}
              aria-pressed={device === v}
              onClick={() => {
                switchTo(v);
                localStorage.setItem("peak.device", v);
              }}
            >
              {v === "phone" ? <Smartphone size={17} /> : <Monitor size={17} />}
              {v === "phone" ? "Phone" : "Computer"}
            </button>
          ))}
        </div>
        <Steps steps={(d[device] || []).map(deviceText)} />
        {t !== d && <Sources refs={setup.refs} />}
      </div>
    </details>
  );
  const workshop = t.workshop && (
    <details className="steps toolkit">
      <summary>{t.workshop.label}</summary>
      <Steps steps={t.workshop.steps.map(deviceText)} />
      <Sources refs={t.workshop.refs} />
    </details>
  );
  const common = (
    <div className="callout clinical">
      <div className="tag">
        <Stethoscope /> {l.python ? "In everyday life" : "At the bedside"}
      </div>
      <p>
        <Rich s={l.er} />
      </p>
    </div>
  );
  const notes = (
    <details className="steps">
      <summary>Example notes</summary>
      {t.steps.map((s, i) => (
        <p key={i}>
          <Rich s={deviceText(s)} />
        </p>
      ))}
    </details>
  );
  const references = (
    <>
      {workshop}
      {part === 1 && setupBox}
      <Sources refs={l.refs} />
    </>
  );
  if (part === 0)
    return (
      <div className="split workbook basics">
        <section className="card learn">
          <div className="tag">
            <Code2 /> Learn
          </div>
          {t.objective && <h2>{t.objective}</h2>}
          <p>
            <Rich s={t.foundation} />
          </p>
          <ExampleInspector key={id} l={l} />
          <RunExample key={"run-" + id} l={l} />
          {notes}
        </section>
        <section className="card learn">
          <div className="tag">
            <Eye /> Why it works
          </div>
          <p>
            <Rich s={l.why} />
          </p>
          {common}
          <Comparison l={l} key={id} />
          <div className="callout pitfall">
            <div className="tag">Easy to miss</div>
            <p>
              <Rich s={t.trap} />
            </p>
          </div>
          {references}
          <button className="primary advance" onClick={() => go(1)}>
            <Play size={16} /> Open the practice editor
          </button>
        </section>
      </div>
    );
  if (part === 1)
    return (
      <div className="split workbook basics">
        <section className="card learn">
          <div className="between">
            <div className="tag">
              <Code2 /> Practice · Ungraded
            </div>
          </div>
          {practice ?? (
            <PracticePlayground key={id} id={id} l={l} log={log} save={save} />
          )}
          {!practice &&
            [0, 1].some((i) => log["draft.drill." + id + "-" + i]?.value) && (
              <details className="steps">
                <summary>Previous practice notes</summary>
                {[0, 1].map((i) => {
                  const value = log["draft.drill." + id + "-" + i]?.value;
                  return typeof value === "string" && value ? (
                    <pre key={i}>{value}</pre>
                  ) : null;
                })}
              </details>
            )}
          <details className="steps extra-editor">
            <summary>Explore the lesson example</summary>
            {topics}
            {!l.runnable && <CopyExample text={code} />}
            {l.runnable ? (
              <>
                <p>
                  Run the example from Learn or use this editor to try your own
                  Python code.
                </p>
                <OriginalOutput l={l} />
                <LabEditor
                  key={id}
                  code={l.demo}
                  draft={code}
                  write={write}
                  onGrade={() => record(true)}
                  filename={
                    l.title === "Save and run a Python file"
                      ? "handoff.py"
                      : l.title === "Build a handoff display"
                        ? "availability.py"
                        : "practice.py"
                  }
                />
                {ran && (
                  <small>
                    Compare your result with the original above. You can keep
                    experimenting or move on.
                  </small>
                )}
              </>
            ) : (
              <>
                <h2>Change one thing</h2>
                <p>
                  Try a different value, name or option. Compare the two
                  versions and predict the effect. This editor shows your edits
                  without running external tools.
                </p>
                <OriginalOutput l={l} />
                <PracticePad original={l.demo} value={code} write={write} />
              </>
            )}
            {notes}
            <div className="tag">
              <MessagesSquare /> Think it through
            </div>
            <p>
              <Rich s={t.question} />
            </p>
            <details className="steps">
              <summary>See the reasoning</summary>
              <p>
                <Rich s={t.explanation} />
              </p>
            </details>
          </details>
        </section>
        <section className="card learn">
          <h3>Lesson tools</h3>
          {references}
          {resources}
          <button className="primary advance" onClick={() => go(2)}>
            Start challenge <ArrowRight size={17} />
          </button>
        </section>
      </div>
    );
  return (
    <aside className="card learn reference">
      <div className="tag">
        <BookOpen /> Lesson notes
      </div>
      <details className="steps">
        <summary>Review the example</summary>
        <Snippet text={l.demo} />
        {t.steps.map((s, i) => (
          <p key={i}>
            <Rich s={deviceText(s)} />
          </p>
        ))}
      </details>
      <details className="steps">
        <summary>Explain the rule again</summary>
        <p>
          <Rich s={t.foundation} />
        </p>
        <p>
          <Rich s={l.why} />
        </p>
        {common}
      </details>
      {references}
    </aside>
  );
}
