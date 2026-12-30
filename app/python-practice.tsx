import { useLayoutEffect, useRef, useState } from "react";
import { Code2, Lightbulb, Wrench } from "lucide-react";
import type { Lab, Log } from "../course/engine";
import { practiceProgram } from "../course/python/folder";
import {
  lineLabel,
  sourceLines,
  type ExtraExample,
  type Script,
} from "../course/python/teaching";
import { Rich, Sources } from "./teaching";
import LabEditor from "./lab";
import { PracticeFiles } from "./python-files";

function Walkthrough({ script, source }: { script: Script; source: string }) {
  const [index, choose] = useState(0);
  const [ranges, title, uses, changes] = script.steps[index];
  const selected = sourceLines(ranges);
  const lines = source.split("\n");
  const view = useRef<HTMLPreElement>(null);
  useLayoutEffect(() => {
    const box = view.current;
    if (!box) return;
    const line = box.querySelector<HTMLElement>(
      '[data-line="' + sourceLines(ranges)[0] + '"]',
    );
    if (!line) return;
    // Scroll only the listing. The learner keeps focus on the selected control.
    box.scrollTop +=
      line.getBoundingClientRect().top -
      box.getBoundingClientRect().top -
      box.clientHeight / 3;
  }, [ranges]);
  return (
    <div className="py-trace">
      <div className="between">
        <h3>Follow the example</h3>
        <small>
          {index + 1} of {script.steps.length}
        </small>
      </div>
      <p>
        <Rich s={script.explain} />
      </p>
      <small>
        This walkthrough follows the original code. Your run appears in the
        editor.
      </small>
      <pre
        ref={view}
        tabIndex={0}
        className="py-lines"
        aria-label="Original code with the relevant lines highlighted"
      >
        {lines.map((line, i) => (
          <span key={i} data-focus={selected.includes(i + 1)} data-line={i + 1}>
            <code>
              {line}
              {i < lines.length - 1 ? "\n" : ""}
            </code>
          </span>
        ))}
      </pre>
      <div
        className="py-note"
        role="region"
        aria-label="Selected step"
        aria-live="polite"
        aria-atomic="true"
      >
        <small>{lineLabel(ranges)}</small>
        <strong>
          {index + 1} · {title}
        </strong>
        <dl className="py-terms">
          <div>
            <dt>What Python uses</dt>
            <dd>{uses}</dd>
          </div>
          <div>
            <dt>What changes</dt>
            <dd>{changes}</dd>
          </div>
        </dl>
      </div>
      <div className="py-pills">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => choose(index - 1)}
        >
          Previous
        </button>
        <button
          type="button"
          onClick={() => choose((index + 1) % script.steps.length)}
        >
          {index === script.steps.length - 1 ? "Start over" : "Next step"}
        </button>
      </div>
      <details className="steps">
        <summary>See all {script.steps.length} steps together</summary>
        <ol className="py-all-steps">
          {script.steps.map(([range, step, input, effect], i) => (
            <li key={i}>
              <button
                type="button"
                className="link"
                aria-pressed={index === i}
                onClick={() => choose(i)}
              >
                {step} · {lineLabel(range)}
              </button>
              <dl className="py-terms">
                <div>
                  <dt>What Python uses</dt>
                  <dd>{input}</dd>
                </div>
                <div>
                  <dt>What changes</dt>
                  <dd>{effect}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ol>
      </details>
    </div>
  );
}

function Fault({ script }: { script: Script }) {
  const [response, write] = useState("");
  const [open, explain] = useState(false);
  return (
    <div className="py-fault">
      <div className="tag">
        <Wrench />
        Find the fault
      </div>
      <p>
        <Rich s={script.fault} />
      </p>
      <label>
        What would you change, and why?
        <textarea
          value={response}
          rows={3}
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          maxLength={1200}
          onChange={(e) => {
            write(e.target.value);
            explain(false);
          }}
        />
      </label>
      <button
        type="button"
        className="secondary"
        disabled={!response.trim()}
        aria-expanded={open}
        onClick={() => explain(!open)}
      >
        {open ? "Hide explanation" : "Compare my repair"}
      </button>
      {open && (
        <div className="py-note" role="status">
          <b>How the repair works</b>
          <span>
            <Rich s={script.repair} />
          </span>
        </div>
      )}
    </div>
  );
}
function Extra({
  demo,
  draft,
  save,
}: {
  demo: ExtraExample;
  draft?: string;
  save: (code: string) => void;
}) {
  const [value, type] = useState(demo.input ?? "");
  const [code, write] = useState(typeof draft === "string" ? draft : demo.code);
  const [ran, run] = useState(false);
  const [busy, work] = useState(false);
  return (
    <details className="steps py-extra">
      <summary>Extra example · {demo.title}</summary>
      <p>
        <Rich s={demo.prompt} />
      </p>
      {demo.input !== undefined && (
        <label>
          Console input
          <input
            type="text"
            disabled={busy}
            maxLength={180}
            autoCapitalize="off"
            autoCorrect="off"
            value={value}
            onChange={(e) => {
              type(e.target.value);
              run(false);
            }}
          />
        </label>
      )}
      <LabEditor
        key={demo.input === undefined ? "extra" : value}
        simple
        lineTools
        code={demo.code}
        filename="extra.py"
        draft={code}
        write={(s) => {
          write(s);
          save(s);
          run(false);
        }}
        onRunning={work}
        workspace={{
          prepare: (s) =>
            practiceProgram(
              s,
              {},
              undefined,
              [],
              demo.input === undefined ? undefined : value,
            ),
          show: (raw) => {
            try {
              const r = JSON.parse(raw);
              return r.error || r.output || "(no printed lines)";
            } catch {
              return raw;
            }
          },
        }}
        onGrade={() => run(true)}
      />
      {ran && (
        <div className="py-note">
          <b>
            Original example
            {demo.input === undefined ? "" : " with input " + demo.input}
          </b>
          <pre>{demo.output}</pre>
          <span>
            <Rich s={demo.reason} />
          </span>
        </div>
      )}
    </details>
  );
}

export function PracticePython({
  l,
  id,
  script,
  log,
  save,
  go,
}: {
  l: Lab;
  id: string;
  script: Script;
  log: Log;
  save: (k: string, v: unknown) => void;
  go: (step: number) => void;
}) {
  const b = l.primer!;
  const draft = "draft.lab." + id;
  const [code, write] = useState<string>(() =>
    typeof log[draft]?.value === "string" ? log[draft].value : l.demo,
  );
  const [first, record] = useState(false);
  const [tried, attempt] = useState(false);
  const [prediction, think] = useState("");
  const [reveal, compare] = useState(false);
  const savePractice = (v: string) => {
    write(v);
    save(draft, v);
  };
  function ran() {
    record(true);
    if (code !== l.demo || (first && script.number === 70)) attempt(true);
  }
  return (
    <div className="split workbook basics py-script">
      <section className="card learn">
        <div className="tag">
          <Code2 />
          Practice · Ungraded
        </div>
        <h2>What will happen first?</h2>
        <p>Which value will change? What will appear?</p>
        <label className="py-think">
          My prediction <small>Optional</small>
          <textarea
            rows={2}
            maxLength={600}
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            aria-label="My practice prediction"
            value={prediction}
            onChange={(e) => think(e.target.value)}
          />
        </label>
        {!first && code !== l.demo && (
          <div className="py-note">
            Your edits are here. Reset practice.py to run the original example
            again.
          </div>
        )}
        {l.python?.workspace ? (
          <PracticeFiles
            desktop={l.python.desktop}
            id={id}
            initial={l.demo}
            code={code}
            log={log}
            save={save}
            onGrade={ran}
            write={savePractice}
          />
        ) : (
          <LabEditor
            key={id}
            lineTools
            simple
            code={l.demo}
            draft={code}
            write={savePractice}
            filename="practice.py"
            onGrade={ran}
          />
        )}
        {first && (
          <>
            {(code !== l.demo || l.python?.workspace) && (
              <details className="steps">
                <summary>Original output</summary>
                <pre>{b.output || "(no printed lines)"}</pre>
              </details>
            )}
            <Walkthrough script={script} source={l.demo} />
            <h3>Why it works</h3>
            <p>
              <Rich s={b.why} />
            </p>
          </>
        )}
      </section>
      <section className="card learn">
        <div className="tag">
          <Lightbulb />
          Try it in the editor
        </div>
        {first ? (
          <>
            <h2>Change one thing</h2>
            <p>
              <Rich s={b.tryIt} />
            </p>
            <button
              type="button"
              className="link"
              onClick={() =>
                document
                  .querySelector<HTMLTextAreaElement>(
                    ".py-script .lab textarea",
                  )
                  ?.focus()
              }
            >
              Back to the editor
            </button>
            <button
              type="button"
              className="secondary advance"
              disabled={!tried}
              aria-expanded={reveal}
              onClick={() => compare(!reveal)}
            >
              {reveal
                ? "Hide comparison"
                : tried
                  ? "Compare the two versions"
                  : "Run your change to compare"}
            </button>
            {reveal && (
              <div className="py-note py-compare">
                {script.edit && (
                  <p>
                    <Rich s={script.edit} />
                  </p>
                )}
                <strong>
                  {script.separate ? "Separate example" : "Changed example"}
                </strong>
                {script.separate && (
                  <small>
                    This shows another way the code can change. Your own edit
                    can have a different result.
                  </small>
                )}
                <details>
                  <summary>Original code</summary>
                  <pre>{l.demo}</pre>
                </details>
                <pre>{b.compare[0]}</pre>
                <b>Result of this version</b>
                <pre>{b.compare[1] || "(no printed lines)"}</pre>
                <span>
                  <Rich s={b.compare[2]} />
                </span>
              </div>
            )}
            <Fault script={script} />
            {script.extra && (
              <Extra
                demo={script.extra}
                draft={log["draft.extra." + id]?.value}
                save={(v) => save("draft.extra." + id, v)}
              />
            )}
            <h3>A useful habit</h3>
            <p>
              <Rich s={script.habit || b.tip} />
            </p>
            {script.watch && (
              <div className="callout pitfall">
                <b>Watch for this</b>
                <p>
                  <Rich s={script.watch} />
                </p>
              </div>
            )}
            <details className="steps">
              <summary>Read more</summary>
              <a href={script.reading[1]} target="_blank" rel="noreferrer">
                {script.reading[0]}
              </a>
              <Sources refs={b.refs} />
            </details>
          </>
        ) : (
          <p>
            Run the example first. Then follow what Python did, make a change
            and compare your results.
          </p>
        )}
        <h3>Up next · Two checks</h3>
        <p>
          Predict a new result. Then work on your own program. Your practice
          file stays here.
        </p>
        <button type="button" className="primary advance" onClick={() => go(2)}>
          Start challenge
        </button>
      </section>
    </div>
  );
}
