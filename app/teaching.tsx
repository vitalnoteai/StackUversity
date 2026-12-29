"use client";
import { useEffect, useState } from "react";
import {
  Lightbulb,
  Stethoscope,
  FlaskConical,
  Monitor,
  Smartphone,
  BookOpen,
  Code2,
  TriangleAlert,
  MessagesSquare,
  Footprints,
  Check,
  Copy,
} from "lucide-react";
import type { Lab, Log } from "../course/engine";
import LabEditor from "./lab";
import { Snippet } from "./snippet";

export function Rich({ s }: { s: string }) {
  return (
    <>
      {s
        .split(String.fromCharCode(96))
        .map((a, i) => (i % 2 ? <code key={i}>{a}</code> : a))}
    </>
  );
}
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
  primer = false,
  part,
  go,
}: {
  primer?: boolean;
  part: number;
  go: (n: number) => void;
}) {
  return (
    <div role="group" className="journey" aria-label="Lesson steps">
      {(primer
        ? ["Learn", "Practice", "Challenge"]
        : ["Lesson", "Walkthrough", "Challenge"]
      ).map((s, i) => (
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
function CopyExample({ text }: { text: string }) {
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
export function Teaching({
  l,
  log,
  id,
  save,
  part,
  go,
  setup,
}: {
  l: Lab;
  log: Log;
  id: string;
  save: (k: string, v: any) => void;
  part: number;
  go: (n: number) => void;
  setup: Lab;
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
  const setupBox = (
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
      <Steps steps={d[device] || []} />
      <Sources refs={t === d ? l.refs : setup.refs} />
    </div>
  );
  const workshop = t.workshop && (
    <details className="steps toolkit">
      <summary>{t.workshop.label}</summary>
      <Steps steps={t.workshop.steps} />
      <Sources refs={t.workshop.refs} />
    </details>
  );
  const common = (
    <div className="callout clinical">
      <div className="tag">
        <Stethoscope /> At the bedside
      </div>
      <p>
        <Rich s={l.er} />
      </p>
    </div>
  );
  const next = (
    <button className="primary advance" onClick={() => go(part + 1)}>
      {part === 0 ? "Open walkthrough" : "Try the challenge"}
      {part === 0 ? <BookOpen size={18} /> : <FlaskConical size={18} />}
    </button>
  );
  if (part === 0)
    return (
      <div className="split workbook">
        <section className="card learn">
          <div className="tag">
            <Lightbulb /> Start here
          </div>
          {t.objective && <h2>{t.objective}</h2>}
          <p>
            <Rich s={t.foundation} />
          </p>
          <h3>Why it works</h3>
          <p>
            <Rich s={l.why} />
          </p>
          {common}
        </section>
        <section className="card learn">
          {d === t ? (
            <>
              <div className="tag">
                <Footprints /> Get set up
              </div>
              {setupBox}
            </>
          ) : (
            <>
              <div className="tag">
                <Code2 /> First look
              </div>
              <Snippet text={l.demo} />
              <p>
                <Rich s={t.steps[0]} />
              </p>
              {workshop || (
                <details className="steps toolkit">
                  <summary>How to start this subject</summary>
                  {setupBox}
                </details>
              )}
              <Sources refs={l.refs} />
            </>
          )}
          {next}
        </section>
      </div>
    );
  if (part === 1)
    return (
      <div className="split workbook">
        <section className="card learn">
          <div className="between">
            <div className="tag">
              <Code2 />
              {l.runnable ? "Python lab" : "Worked example"}
            </div>
            {!l.runnable && <CopyExample text={l.demo} />}
          </div>
          {l.runnable ? (
            <LabEditor
              code={l.demo}
              draft={log["draft.lab." + id]?.value}
              write={(v) => save("draft.lab." + id, v)}
              filename={
                l.title === "Save and run a Python file"
                  ? "handoff.py"
                  : l.title === "Build a handoff display"
                    ? "availability.py"
                    : "practice.py"
              }
            />
          ) : (
            <Snippet text={l.demo} />
          )}
          {t.output && (
            <>
              <h3>
                {l.runnable ? "Original example output" : "What to expect"}
              </h3>
              <pre className="expected">{t.output}</pre>
            </>
          )}
          {workshop}
          <Sources refs={l.refs} />
        </section>
        <section className="card learn">
          <div className="thought">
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
          </div>
          <details className="steps">
            <summary>Walk through the example</summary>
            <Steps steps={t.steps} />
          </details>
          <div className="callout pitfall">
            <div className="tag">
              <TriangleAlert /> Common mistake
            </div>
            <p>
              <Rich s={t.trap} />
            </p>
          </div>
          {next}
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
        <Steps steps={t.steps} />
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
      <Sources refs={l.refs} />
    </aside>
  );
}
