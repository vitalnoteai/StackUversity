import { useState } from "react";
import {
  ArrowRight,
  Check,
  Code2,
  Stethoscope,
  Lightbulb,
  Play,
  Eye,
  Wrench,
  ChevronRight,
} from "lucide-react";
import type { Lab, Log } from "../course/engine";
import type { Primer } from "../course/basics";
import { checkEdit } from "../course/primer-grader";
import { Rich, Sources } from "./teaching";
import { Grammar } from "./grammar";
import LabEditor from "./lab";
import { PracticeFiles } from "./python-files";
import { PythonEditor, PythonExample } from "./python-editor";

export function Output({
  value,
  label = "Output",
}: {
  value: string;
  label?: string;
}) {
  return (
    <div className="py-output">
      <small>{label}</small>
      <pre>{value}</pre>
    </div>
  );
}

export function Diagram({
  b,
  label = "Read the code",
}: {
  b: Pick<Primer, "parts" | "output">;
  label?: string;
}) {
  const [active, pick] = useState(0),
    [spaces, toggle] = useState(false);
  const part = b.parts[active];
  return (
    <div className="anatomy">
      <div className="between">
        <strong>{label}</strong>
        <button
          className="py-option"
          aria-pressed={spaces}
          onClick={() => toggle(!spaces)}
        >
          {spaces ? "Hide" : "Show"} spaces
        </button>
      </div>
      <pre className="anatomy-line">
        <code>
          {b.parts.map(([text, label], i) => (
            <span key={i} data-active={active === i} onClick={() => pick(i)}>
              {(spaces ? text.replaceAll(" ", "·") : text).replaceAll(
                "\n",
                "↵\n",
              )}
            </span>
          ))}
        </code>
      </pre>
      <small>
        {spaces ? "Each · marks a space. " : ""}
        {b.parts.some(([s]) => s.includes("\n")) ? "↵ marks Enter. " : ""}Tap a
        part below to see its job.
      </small>
      <div
        role="group"
        aria-label="Parts of this example"
        className="grammar-tabs"
      >
        {b.parts.map(([, label], i) => (
          <button
            type="button"
            key={i}
            aria-pressed={active === i}
            onClick={() => pick(i)}
          >
            {i + 1} · {label}
          </button>
        ))}
      </div>
      <div className="py-note" aria-live="polite">
        <div className="between">
          <b>{part[1]}</b>
          <button
            className="py-option"
            onClick={() => pick((active + 1) % b.parts.length)}
          >
            {active === b.parts.length - 1 ? "Start over" : "Next part"}{" "}
            <ChevronRight size={15} />
          </button>
        </div>
        <span>{part[2]}</span>
      </div>
      <Output label="What appears on screen" value={b.output} />
    </div>
  );
}

// Share the exact opening with every later lesson. The concept comes
// before any sample code, input, setup or interactive diagram.
export function LessonIntroduction({
  b,
}: {
  b: Pick<Primer, "goal" | "idea">;
}) {
  return (
    <>
      <h2>{b.goal}</h2>
      <p>
        <Rich s={b.idea} />
      </p>
    </>
  );
}

export function Beginner({
  l,
  id,
  part,
  go,
  log,
  save,
}: {
  l: Lab;
  id: string;
  part: number;
  go: (i: number) => void;
  log: Log;
  save: (k: string, v: any) => void;
}) {
  const b = l.primer!;
  const draft = "draft.lab." + id;
  const [ran, record] = useState(false);
  const [code, write] = useState<string>(log[draft]?.value ?? l.demo);
  const [alter, show] = useState(true);
  const book = (
    <Grammar
      start={
        ["quotes", "apostrophe"].includes(b.key)
          ? 1
          : ["pairs", "comma", "brackets", "mapping", "dot"].includes(b.key)
            ? 2
            : ["case", "keywords", "assign"].includes(b.key)
              ? 3
              : ["types", "group", "arithmetic", "equals"].includes(b.key)
                ? 4
                : ["indent", "else", "colon", "return"].includes(b.key)
                  ? 5
                  : 0
      }
    />
  );
  if (part === 0)
    return (
      <div className="split workbook basics">
        <section className="card learn">
          <div className="tag">
            <Code2 /> Python grammar ·{" "}
            {b.key === "read" ? "Start here" : "Learn"}
          </div>
          <LessonIntroduction b={b} />
          <Diagram b={b} />
          {b.key === "read" && (
            <div className="first-road">
              <strong>How these levels work</strong>
              <ol>
                <li>Read the code and compare the examples.</li>
                <li>
                  Open the editor and run the sample. Practice changes are safe.
                </li>
                <li>
                  Answer one short question, then edit a real program and pass
                  its tests. A hint helps you retry.
                </li>
              </ol>
            </div>
          )}
        </section>
        <section className="card learn">
          <div className="tag">
            <Eye /> Why it works
          </div>
          <p>
            <Rich s={b.why} />
          </p>
          <div className="callout clinical">
            <div className="tag">
              <Stethoscope />
              {l.python ? "In everyday life" : "At the bedside"}
            </div>
            <p>{b.er}</p>
          </div>
          <h3>Compare the two versions</h3>
          <div className="py-switch" role="group" aria-label="Compare examples">
            <button aria-pressed={!alter} onClick={() => show(false)}>
              Original
            </button>
            <button aria-pressed={alter} onClick={() => show(true)}>
              Change one thing
            </button>
          </div>
          <pre className="py-pair">{alter ? b.compare[0] : l.demo}</pre>
          <Output
            value={alter ? b.compare[1] : b.output}
            label={alter ? "What happens" : "Original result"}
          />
          <p>
            <Rich
              s={
                alter
                  ? b.compare[2]
                  : "This is the original. Choose Change one thing to compare the two results."
              }
            />
          </p>
          {book}
          <button className="primary advance" onClick={() => go(1)}>
            <Play size={16} />
            Open the practice editor
          </button>
        </section>
      </div>
    );
  return (
    <div className="split workbook basics">
      <section className="card learn">
        <div className="tag">
          <Code2 />
          Practice · Ungraded
        </div>
        <h2>Run it, then change one thing</h2>
        <p>
          <Rich s={b.tryIt} />
        </p>
        <Output label="Original output" value={b.output} />
        {l.python?.workspace ? (
          <PracticeFiles
            desktop={l.python.desktop}
            id={id}
            initial={l.demo}
            code={code}
            log={log}
            save={save}
            onGrade={() => record(true)}
            write={(v) => {
              write(v);
              save(draft, v);
              record(false);
            }}
          />
        ) : (
          <LabEditor
            key={id}
            lineTools={!!l.python}
            simple
            code={l.demo}
            draft={code}
            write={(v) => {
              write(v);
              save(draft, v);
              record(false);
            }}
            filename="practice.py"
            onGrade={() => record(true)}
          />
        )}
        {ran && (
          <small>
            Compare your result with the original above. You can keep
            experimenting or move on.
          </small>
        )}
      </section>
      <section className="card learn">
        <div className="tag">
          <Lightbulb />
          Pro tip
        </div>
        <p>
          <Rich s={b.tip} />
        </p>
        <div className="callout pitfall">
          <div className="tag">Easy to miss</div>
          <p>
            <Rich s={b.trap} />
          </p>
        </div>
        {book}
        <Sources refs={b.refs} />
        <h3>Up next · Two checks</h3>
        <p>
          First read a fresh example. Then{" "}
          {l.python ? "work on a program" : "fix a short program"} in the
          editor. Your practice changes stay here.
        </p>
        <button className="primary advance" onClick={() => go(2)}>
          Start challenge <ArrowRight size={17} />
        </button>
      </section>
    </div>
  );
}

export function EditCheck({
  l,
  code,
  change,
  finish,
  tutor,
  log,
  save,
}: {
  log?: Log;
  save?: (key: string, value: unknown) => void;
  l: Lab;
  tutor: React.ReactNode;
  code?: string;
  change: (v: string) => void;
  finish: (x: any) => void;
}) {
  const b = l.primer!;
  const input = b.cases?.[0][0];
  return (
    <section className="card learn basics" id="exercise">
      <div className="between">
        <div className="tag">
          <Wrench />
          Edit the program
        </div>
        <strong>2 of 2</strong>
      </div>
      <p className="success">
        <Check size={18} />
        First check passed
      </p>
      <h2>What to change</h2>
      <p>
        <Rich s={b.change} />
      </p>
      {l.python ? (
        <PythonExample lesson={l.python} />
      ) : (
        input && (
          <>
            <h3>Inputs supplied by the lab</h3>
            <pre>
              {Object.entries(input)
                .map(([k, v]) => k + " = " + JSON.stringify(v))
                .join("\n")}
            </pre>
            <small>
              These names are already available. The remaining checks change
              their values.
            </small>
          </>
        )
      )}
      <Output
        value={b.target}
        label={
          l.python?.checks[0].observation ??
          (l.python?.checks[0].raises
            ? "Expected error for this input"
            : l.python?.checks[0].call
              ? "Required return value for the first example"
              : input
                ? "Required output for the first input"
                : "Required output")
        }
      />
      <p>
        Make your edit below. Tap <b>Run tests</b> to check{" "}
        {l.python?.checks[0].observation
          ? "your files"
          : input || l.python
            ? "every input"
            : "the code and its output"}
        .
      </p>
      {l.python && log && save ? (
        <PythonEditor
          lesson={l.python}
          code={code}
          change={change}
          finish={finish}
          log={log}
          save={save}
        />
      ) : (
        <LabEditor
          key={b.key}
          simple
          code={b.starter}
          draft={code}
          write={change}
          filename="challenge.py"
          judge={(v) => checkEdit(b, v)}
          onGrade={(out, src) => {
            if (out.trim() === "PASS")
              finish({ code: src, checks: b.cases?.length ?? 1 });
          }}
        />
      )}
      <details className="steps">
        <summary>Need a hint?</summary>
        <p>{l.python?.hint ?? b.hint}</p>
      </details>
      {tutor}
      <Grammar />
    </section>
  );
}
