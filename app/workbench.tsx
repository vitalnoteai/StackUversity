import { useEffect, useRef, useState } from "react";
import { guide, practiceHint } from "../course/paths/sequence";
import { ruleSource } from "../course/paths/practice/worksheet";
import type { Objective } from "../course/paths/program";
import {
  completed,
  executeModel,
  lesson,
  route,
  stages,
} from "../course/paths/practice/route";
import {
  runtimeProgram,
  runtimeResult,
  type Runs,
} from "../course/paths/practice/runtime";
import { execute } from "./lab";
import { explainMiss } from "./teacher";
import { download } from "./play";

import { Experiment } from "./experiment";
import type { Work } from "../course/paths/practice/continuity";
export type { Work };
export const total = (o: Objective) => route(o).length * 3;
// Progress records are replaced on edit. Avoid replaying a whole portfolio on every keystroke.
const progressCache = new WeakMap<Work, { lesson: string; count: number }>();
export function earned(o: Objective, work?: Work) {
  if (!work || typeof work !== "object") return 0;
  const prior = progressCache.get(work);
  if (prior?.lesson === o.id) return prior.count;
  const count = completed(o, work.solutions, work.runs);
  progressCache.set(work, { lesson: o.id, count });
  return count;
}
const palette: Record<string, string> = {
  gold: "#e0a858",
  mint: "#51cfc2",
  blue: "#71aaff",
};
function Preview({ state: s }: { state: Record<string, any> }) {
  let graphic;
  if (s.edges && s.nodes) {
    const map: Record<string, number[]> = {
      A: [25, 46],
      B: [140, 16],
      C: [140, 76],
      D: [255, 46],
    };
    graphic = (
      <>
        {s.edges.map((edge: string) => {
          const [x, y] = map[edge[0]],
            [u, v] = map[edge[1]],
            angle = Math.atan2(v - y, u - x),
            length = Math.hypot(v - y, u - x);
          return (
            <g
              key={edge}
              transform={
                "translate(" +
                x +
                " " +
                y +
                ") rotate(" +
                (angle * 180) / Math.PI +
                ")"
              }
            >
              <path
                d={"M12 0 H" + (length - 18)}
                stroke={palette.mint}
                strokeWidth="2"
              />
              <path
                transform={"translate(" + (length - 12) + " 0)"}
                d="M0 0L-8 -5V5Z"
                fill={palette.mint}
              />
            </g>
          );
        })}
        {Object.entries(map).map(([name, [x, y]]) => (
          <g key={name}>
            <circle
              cx={x}
              cy={y}
              r="12"
              fill={s.route.includes(name) ? palette.gold : palette.blue}
            />
            <text
              x={x}
              y={y + 5}
              textAnchor="middle"
              fontSize="14"
              fill="#121820"
            >
              {name}
            </text>
          </g>
        ))}
      </>
    );
  }
  if (s.keys && s.samples)
    graphic = (
      <polyline
        points={s.keys
          .map(([f, v]: number[]) => [10 + f * 26, 65 - v / 4].join(","))
          .join(" ")}
        strokeWidth="2"
        stroke={palette.mint}
        fill="none"
      />
    );
  if (s.controls && s.writes)
    graphic = (
      <>
        {s.controls.map((name: string, k: number) => (
          <g key={name} transform={"translate(0 " + k * 29 + ")"}>
            <rect width="280" height="25" rx="5" fill="#234862" />
            <text x="8" y="18" fontSize="13" fill="white">
              {name} · {s.writes.at(-1)?.[name] ?? "…"}
            </text>
          </g>
        ))}
        <text x="0" y="80" fontSize="14" fill="currentColor">
          {s.role} · {s.audit.at(-1) ?? "preview"}
        </text>
      </>
    );
  if (s.branches && s.reflog)
    graphic = (
      <>
        {["HEAD", "Index", "Working"].map((name, k) => (
          <g key={name} transform={"translate(" + k * 94 + " 0)"}>
            <text
              x="45"
              y="20"
              fontSize="14"
              textAnchor="middle"
              fill="currentColor"
            >
              {name}
            </text>
            <rect
              x="4"
              y="30"
              rx="7"
              width="80"
              height="44"
              fill={k === 0 ? palette.mint : palette.blue}
            />
            <text x="45" y="58" textAnchor="middle" fill="#0a1823">
              {[s.branches[s.head], s.index, s.working][k]}
            </text>
          </g>
        ))}
      </>
    );
  if (s.bitmap)
    graphic = s.bitmap.map((r: string, y: number) =>
      [...r].map((v, x) => (
        <rect
          key={y + "-" + x}
          x={x * 21 + 78}
          y={y * 21 + 4}
          width="20"
          height="20"
          fill={v === "1" ? palette[s.tone] : "#234862"}
        />
      )),
    );
  if (s.buttons)
    graphic = s.buttons.map((color: string, i: number) => (
      <g key={i} transform={"translate(74 " + (3 + i * 30) + ")"}>
        <rect width={s.width} height={26} rx="6" fill={palette[color]} />
        <text x="5" y="18" fontSize="13" fill="#0c1c26">
          {i + 1} {s.links[i]}
        </text>
      </g>
    ));
  if (s.spoken && s.cue)
    graphic = [s.spoken, s.cue].map(([a, b], i) => (
      <g key={i} transform={"translate(0 " + (10 + i * 34) + ")"}>
        <text x="0" y="19" fill="currentColor" fontSize="14">
          {i ? "Text" : "Voice"}
        </text>
        <rect x="50" y="0" height="24" width="220" fill="#234862" />
        <rect
          x={50 + (220 * a) / s.duration}
          y="0"
          height="24"
          width={(220 * (b - a)) / s.duration}
          fill={i ? palette.gold : palette.mint}
        />
      </g>
    ));
  if (
    Array.isArray(s.vertices) &&
    s.vertices.length === 3 &&
    s.vertices.every(Array.isArray)
  ) {
    const scale = 38 / Math.max(1, ...s.vertices.flat().map(Math.abs));
    graphic = (
      <>
        <path d="M140,0V90 M0,45H280" stroke="#6786a3" />
        <polygon
          points={s.vertices
            .map(([x, y]: number[]) =>
              [140 + x * scale, 45 - y * scale].join(","),
            )
            .join(" ")}
          fill={palette.mint}
          fillOpacity=".35"
          stroke={palette.mint}
        />
      </>
    );
  }
  if (
    Array.isArray(s.chart) &&
    s.chart.length &&
    s.chart.every(Number.isFinite)
  ) {
    const lo = Math.min(0, ...s.chart),
      span = Math.max(1, Math.max(...s.chart) - lo);
    graphic = (
      <polyline
        fill="none"
        strokeWidth="3"
        stroke={palette.mint}
        points={s.chart
          .map((v: number, i: number) =>
            [
              6 + (268 * i) / Math.max(1, s.chart.length - 1),
              84 - (78 * (v - lo)) / span,
            ].join(","),
          )
          .join(" ")}
      />
    );
  }
  return (
    <div className="desk-view">
      {graphic && (
        <svg viewBox="0 0 280 92" aria-hidden="true">
          {graphic}
        </svg>
      )}
      {Object.entries(s).map(([k, v]) => (
        <div key={k}>
          <b>
            {k
              .replace(/[A-Z]/g, (c) => " " + c.toLowerCase())
              .replaceAll("_", " ")}
          </b>{" "}
          <code>
            {typeof v === "string"
              ? v || "∅"
              : JSON.stringify(
                  v,
                  null,
                  typeof v === "object" && JSON.stringify(v).length > 64
                    ? 2
                    : undefined,
                )}
          </code>
        </div>
      ))}
    </div>
  );
}
export function Workbench({
  o,
  work,
  save,
}: {
  o: Objective;
  work: Work;
  save: (v: Work) => void;
}) {
  const count = total(o),
    done = earned(o, work);
  const step = Math.min(
    Number.isInteger(work.step) && work.step! >= 0 ? work.step! : done,
    done,
    count - 1,
  );
  const m = lesson(o, step),
    g = guide(o);
  const heading = useRef<HTMLHeadingElement>(null),
    editor = useRef<HTMLTextAreaElement>(null);
  const drafts = Array.isArray(work.drafts) ? work.drafts.slice(0, count) : [];
  const solutions = Array.isArray(work.solutions)
    ? work.solutions.slice(0, count)
    : [];
  const tries = Array.isArray(work.tries) ? work.tries.slice(0, count) : [];
  const prior = step < done ? solutions[step] : undefined;
  // Keep unsubmitted experiments in memory. Previously saved worksheets can
  // still be opened and edited, including their personal trial rows.
  const [scratch, edit] = useState<Record<number, string>>({});
  const source =
    scratch[step] ??
    (typeof drafts[step] === "string" ? drafts[step] : (prior ?? m.starter));
  const rule = m.file.endsWith(".rule");
  const submission = rule ? ruleSource(source) : source;
  const [run, show] = useState<{
    value: ReturnType<typeof executeModel>;
    until: number;
    full: boolean;
    graded: boolean;
  }>();
  const runs = { ...work.runs };
  const stop = useRef<() => void>(() => {});
  const [busy, wait] = useState(false);
  const [explored, remember] = useState<number>();
  const readyToSubmit = explored === step || prior !== undefined;
  useEffect(() => () => stop.current(), [o.id, step]);
  function cancel() {
    stop.current();
    wait(false);
  }
  const [notice, tell] = useState("");
  const write = (n: number) =>
    save({ step: n, drafts, solutions, tries, runs, reused: work.reused });
  function change(v: string) {
    cancel();
    if (v.length > 1000) {
      tell("Use up to 1,000 characters.");
      return;
    }
    tell("");
    show(undefined);
    edit((current) => ({ ...current, [step]: v }));
  }
  function move(n: number) {
    cancel();
    show(undefined);
    tell("");
    write(n);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: "start" });
    });
  }
  function check(mode: "line" | "preview" | "submit") {
    const part = mode === "line",
      graded = mode === "submit";
    const lines = source.trimEnd().split("\n");
    let until = part ? (run?.until || 0) + 1 : lines.length;
    while (
      until < lines.length &&
      (!lines[until - 1].trim() || lines[until - 1].trim().startsWith("#"))
    )
      until++;
    const full = until >= lines.length;
    function finish(
      value: ReturnType<typeof executeModel>,
      receipt?: Runs[number],
    ) {
      wait(false);
      tell("");
      show({ value, until, full, graded });
      if (full && !graded) remember(step);
      if (graded) {
        drafts[step] = submission;
        tries[step] = (tries[step] || 0) + 1;
        if (full && value.pass) {
          solutions[step] = submission;
          if (receipt) runs[step] = receipt;
          else delete runs[step];
        } else {
          explainMiss(
            value.failure || hint(value),
            m.wholeLine
              ? "Trace the input through the operation and check the value your answer produces."
              : m.help,
          );
        }
        write(step);
      }
    }
    if (m.runtime) {
      wait(true);
      show(undefined);
      tell("Running " + m.runtime.engine + "…");
      stop.current = execute(
        m.runtime.engine,
        runtimeProgram(m, source),
        (raw) => {
          const { value, receipt } = runtimeResult(m, source, raw);
          finish(value, receipt);
        },
        tell,
        (reason) => {
          wait(false);
          tell(reason);
        },
      );
      return;
    }
    finish(
      executeModel(m, full ? submission : lines.slice(0, until).join("\n")),
    );
  }
  const good = run?.graded && run.value.pass;
  const matchesPrior = prior === source || prior === submission;
  const solved = good || (!run && matchesPrior);
  const expression = m.file === "expression.txt";
  const direct = !!m.wholeLine || !!m.normalize;
  // Preserve the full model state for replay. A learner sees only supplied
  // inputs and observations until they have solved this challenge.
  const visibleState = (state: Record<string, any>) => {
    if (rule)
      return {
        output: state.counterexample?.observed ?? state.observed?.[0] ?? "",
      };
    if (expression) return { output: state.output?.[0] ?? "" };
    if (m.wholeLine && m.file.endsWith(".spec")) {
      const { expected, ...supplied } = state;
      return supplied;
    }
    return state;
  };
  function hint(value = run?.value) {
    if (rule)
      return (
        value?.state.diagnosis ||
        "Compare your expression with the supplied values."
      );
    if (expression)
      return (
        "For x = " +
        m.input.input[0] +
        ", your output was " +
        (value?.state.output?.[0] ?? "no output") +
        "."
      );
    const expected = executeModel(m, m.example).state;
    const keys = Object.keys(expected).filter(
      (k) => JSON.stringify(expected[k]) !== JSON.stringify(value?.state[k]),
    );
    const key =
      keys.find(
        (k) => JSON.stringify(expected[k]) !== JSON.stringify(m.input[k]),
      ) || keys[0];
    return key
      ? "The required outcome was not reached. For “" +
          key +
          "” your run produced " +
          (JSON.stringify(value?.state[key]) ?? "no value") +
          ". Check how this value changed during your run."
      : "Check the order of operations against the task.";
  }
  return (
    <div className="st-review desk">
      <h3 ref={heading} tabIndex={-1}>
        {m.title}
      </h3>
      <small>
        {m.runtime?.engine ?? "Free local model"} · {done} of {count} passed ·{" "}
        {g.name}
      </small>
      {Object.entries(work.reused || {}).map(([n, id]) => (
        <small key={n}>
          Exercise {Number(n) / 3 + 1} · Identical work from {id} passed replay
          here. Open it to practice again.
        </small>
      ))}
      <label>
        Exercise {Math.floor(step / 3) + 1} of {count / 3}
        <select
          value={Math.floor(step / 3)}
          onChange={(e) => move(Math.min(done, Number(e.target.value) * 3 + 2))}
        >
          {route(o).map((u, k) => (
            <option value={k} key={k} disabled={k * 3 > done}>
              {k + 1}. {lesson(o, k * 3).title}
            </option>
          ))}
        </select>
      </label>
      <div className="st-actions">
        {Array.from(
          { length: count },
          (_, j) =>
            Math.floor(j / 3) === Math.floor(step / 3) && (
              <button
                key={j}
                className={j === step ? "primary" : "secondary"}
                aria-current={j === step ? "step" : undefined}
                disabled={j > done}
                onClick={() => move(j)}
              >
                {j < done ? "✓ " : ""}
                {j + 1}. {stages[j % 3]}
              </button>
            ),
        )}
      </div>
      <h4>
        Part 1 ·{" "}
        {
          [
            "Explore the input",
            "Investigate the fault",
            "Try the method on this input",
          ][m.stage]
        }
      </h4>
      <p>{m.task}</p>
      <small>
        Try changes privately on this input. Only a submission is saved to
        progress.
      </small>
      {expression ? (
        <p>
          <strong>Input</strong> · x = {m.input.input[0]}
        </p>
      ) : (
        !rule &&
        !m.wholeLine && (
          <details className="steps">
            <summary>Inspect the starting values</summary>
            <small>Starting values · {m.file}</small>
            <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
              {JSON.stringify(m.input, null, 2)}
            </pre>
            {solved && (
              <>
                <small>Expected outcome · one passing example</small>
                <pre
                  style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}
                >
                  {JSON.stringify(
                    Object.fromEntries(
                      Object.entries(executeModel(m, m.example).state).filter(
                        ([k, v]) =>
                          JSON.stringify(m.input[k]) !== JSON.stringify(v),
                      ),
                    ),
                    null,
                    2,
                  )}
                </pre>
              </>
            )}
            <small>
              {m.checkTrace ? "The intermediate steps are also checked. " : ""}
              The task above defines success. You can use your own approach.
            </small>
          </details>
        )
      )}
      <details>
        <summary>Help with this exercise</summary>
        <p>{m.help}</p>
        {!direct && (
          <p>
            Use one model action per line. Select an action to insert it, then
            edit the values.
          </p>
        )}
        <small>
          Each run starts from the same input. Use fictional data only.
        </small>
      </details>
      <details>
        <summary>Where this fits in {o.name}</summary>
        <p>{g.about}</p>
        <ol>
          {g.steps.map((name, i) => (
            <li key={i}>{name}</li>
          ))}
        </ol>
        <p>{g.example}</p>
        <p>{practiceHint(g.hint, [g.answer])}</p>
      </details>
      {rule && (
        <Experiment key={step} model={m} source={source} change={change} />
      )}
      <div className="desk-split">
        <div className="lesson-surface">
          <strong>Starting state</strong>
          {expression ? (
            <code>x = {m.input.input[0]}</code>
          ) : rule ? (
            <Preview
              state={Object.fromEntries(
                m.input.fields.map((name: string, i: number) => [
                  name,
                  m.input.examples[0][i],
                ]),
              )}
            />
          ) : (
            <Preview state={visibleState(m.input)} />
          )}
        </div>
        <div className="lesson-surface" aria-live="polite">
          <strong>
            {run && !direct ? "After line " + run.until : "Output"}
          </strong>
          {run ? (
            <Preview state={visibleState(run.value.state)} />
          ) : (
            <small>Run privately to see the effect of your changes.</small>
          )}
        </div>
      </div>
      {!direct && (
        <div className="st-actions desk-keys">
          {Object.keys(m.commands).map((cmd) => (
            <button
              key={cmd}
              className="secondary"
              onClick={() => {
                change(
                  (source.trimEnd() ? source.trimEnd() + "\n" : "") +
                    cmd.replace(/…$/, ""),
                );
                requestAnimationFrame(() => {
                  const e = editor.current;
                  e?.focus();
                  e?.setSelectionRange(e.value.length, e.value.length);
                });
              }}
            >
              {cmd}
            </button>
          ))}
        </div>
      )}
      <label>
        {m.runtime?.engine ?? m.file} ·{" "}
        {m.runtime
          ? "code"
          : rule
            ? "editable worksheet"
            : direct
              ? "your answer"
              : "editable actions"}
        <textarea
          ref={editor}
          rows={Math.min(11, Math.max(4, source.split("\n").length + 1))}
          maxLength={1000}
          autoComplete="off"
          spellCheck={false}
          autoCorrect="off"
          autoCapitalize="off"
          value={source}
          onChange={(e) => change(e.target.value)}
        />
      </label>
      <div className="st-actions">
        <button
          className={readyToSubmit ? "secondary" : "primary"}
          disabled={busy}
          onClick={() => check("preview")}
        >
          Run privately
        </button>
        {!direct && (
          <button
            className="secondary"
            disabled={run?.full || !!run?.value.failure}
            onClick={() => check("line")}
          >
            Step one line
          </button>
        )}
        <button
          className="link"
          onClick={() =>
            change(source.trimEnd().split("\n").slice(0, -1).join("\n"))
          }
        >
          Remove last line
        </button>
        <button className="link" onClick={() => change(m.starter)}>
          Restore starter
        </button>
        {prior !== undefined && !matchesPrior && (
          <button className="link" onClick={() => change(prior)}>
            Restore passed work
          </button>
        )}
        <button
          className="link"
          onClick={() =>
            download(o.id + "-" + (step + 1) + "-" + m.file + ".txt", source)
          }
        >
          Download draft
        </button>
      </div>
      {run &&
        !direct &&
        run.value.history.map((r) => (
          <div key={r.line} className="desk-trace">
            <code>
              {r.line} · {r.command}
            </code>
            <span>{r.effect}</span>
          </div>
        ))}
      {run && !run.graded && (
        <div role="status" className="jr-note">
          {run.value.failure && !(m.runtime && run.value.state.output?.length)
            ? run.value.failure
            : run.full
              ? "Private run · inspect your output above and revise the editor as needed."
              : "Line applied. Continue stepping or run the entire draft."}
        </div>
      )}
      <h4>Part 2 · Submit your result</h4>
      <p>
        {readyToSubmit
          ? "How does your result compare with the goal? Revise or submit this version on the same input."
          : "Run your draft privately to inspect its result first."}
      </p>
      <button
        className="primary"
        disabled={busy || !readyToSubmit}
        onClick={() => check("submit")}
      >
        Run challenge
      </button>
      {(!run || run.graded) && (
        <div role="status" className="jr-note">
          {notice ||
            (run?.value.failure &&
              [run.value.failure, run.value.state.diagnosis]
                .filter(Boolean)
                .join(" ")) ||
            (good
              ? "Passed · saved for replay."
              : run?.full
                ? hint()
                : prior !== undefined
                  ? matchesPrior
                    ? "Passed · ready to replay."
                    : "Editing a new draft. Your last passing work is retained."
                  : m.stage === 1
                    ? "Try the broken starter privately to see what changes."
                    : "Ready to run.")}
        </div>
      )}
      {m.stage === 0 && solved && (
        <details>
          <summary>Show a guided build</summary>
          <code className="lesson-case">{m.example}</code>
          <small>
            This is one example. Any approach that produces the required result
            can pass.
          </small>
        </details>
      )}
      {step < done && step + 1 < count && (
        <button
          className="primary"
          onClick={() =>
            move(work.reused?.[step + 1] ? Math.min(count - 1, done) : step + 1)
          }
        >
          Next challenge
        </button>
      )}
      {done === count && step === count - 1 && (
        <p>
          All challenges passed. Finish any work file below and select Save run
          record. Your reviewer will test the evidence independently.
        </p>
      )}
    </div>
  );
}
