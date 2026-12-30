import { useEffect, useState } from "react";
import {
  ArrowRight,
  Check,
  Clock3,
  Code2,
  Eye,
  Lightbulb,
  Map,
  Play,
  Wrench,
  Zap,
} from "lucide-react";
import type { Log } from "../../course/engine";
import {
  correct,
  example,
  tools,
  projects,
  type Step,
  type Save,
  type Lesson,
} from "../../course/practical/model";
import { Journey, Rich, Sources } from "../teaching";
import { Diagram, LessonIntroduction, Output } from "../primer";
import { useLessonStep } from "../lesson-step";
import { Editor } from "../editor";
import { Focus } from "../focus";
import { Supplied, Exercise, exportWork, type Work } from "./exercise";
import { personalize, notes } from "../../course/practical/handoff";
import { ProjectActions } from "./project";
import { Transfer } from "./transfer";
import { prerequisites } from "../../course/practical/index";

type Props = {
  node: Step;
  log: Log;
  save: Save;
  exit: () => void;
  next: () => void;
  review?: number;
  preview?: boolean;
};
function EarlierLessons({ node }: { node: Step }) {
  const steps = prerequisites(node);
  const [expanded, select] = useState("");
  return (
    <details className="steps earlier">
      <summary>Review earlier lessons</summary>
      <p>Open an example here without leaving your work.</p>
      {steps.map((step) => {
        const b = step.lesson ?? step.tests[0].primer!;
        const open = expanded === step.id;
        return (
          <div key={step.id}>
            <button
              className="link"
              type="button"
              aria-expanded={open}
              onClick={() => select(open ? "" : step.id)}
            >
              {step.ordinal} · {step.title}
            </button>
            {open && (
              <div className="basics">
                <LessonIntroduction b={b} />
                {step.lesson?.context && (
                  <p>
                    <Rich s={step.lesson.context} />
                  </p>
                )}
                {step.lesson &&
                  step.lesson.lab.kind !== "workbench" &&
                  step.lesson.lab.setup && (
                    <Supplied
                      title="Supplied input"
                      value={step.lesson.lab.setup}
                    />
                  )}
                <Diagram
                  b={b}
                  label={
                    step.lesson?.lab.kind === "workbench"
                      ? "Read the controls"
                      : "Read the code"
                  }
                />
                <h3>Why it works</h3>
                <p>
                  <Rich s={b.why} />
                </p>
                <button className="link" onClick={() => select("")}>
                  Close example
                </button>
              </div>
            )}
          </div>
        );
      })}
    </details>
  );
}
function Learn({
  l,
  go,
  node,
}: {
  l: Lesson;
  go: (n: number) => void;
  node: Step;
}) {
  const [alter, show] = useState(true);
  const panel = l.lab.kind === "workbench";
  return (
    <div className="split workbook basics">
      <section className="card learn">
        <div className="tag">
          <Code2 />
          {tools[l.tool].name} · Learn
        </div>
        <LessonIntroduction b={l} />
        {l.context && (
          <p>
            <Rich s={l.context} />
          </p>
        )}
        {l.lab.kind !== "workbench" && l.lab.setup && (
          <Supplied title="Already supplied" value={l.lab.setup} />
        )}
        <Diagram b={l} label={panel ? "Read the controls" : "Read the code"} />
      </section>
      <section className="card learn">
        <div className="tag">
          <Eye />
          Why it works
        </div>
        <p>
          <Rich s={l.why} />
        </p>
        <h3>Compare the two versions</h3>
        <div className="py-switch" role="group" aria-label="Compare examples">
          <button aria-pressed={!alter} onClick={() => show(false)}>
            Original
          </button>
          <button aria-pressed={alter} onClick={() => show(true)}>
            Change one thing
          </button>
        </div>
        <pre className="py-pair">{alter ? l.compare[0] : example(l)}</pre>
        <Output
          label={alter ? "What happens" : "Original result"}
          value={alter ? l.compare[1] : l.output}
        />
        <p>
          <Rich
            s={
              alter
                ? l.compare[2]
                : "Choose Change one thing to compare the results."
            }
          />
        </p>
        <div className="callout clinical">
          <b>Where you’ll use it</b>
          <p>{tools[l.tool].again}</p>
        </div>
        <EarlierLessons node={node} />
        <button className="primary advance" onClick={() => go(1)}>
          <Play size={16} />
          Open the practice {panel ? "workspace" : "editor"}
        </button>
      </section>
    </div>
  );
}
export function PracticalLesson({
  node,
  log,
  save,
  exit,
  next,
  review,
  preview,
}: Props) {
  const l = personalize(node.lesson!, log),
    tool = tools[l.tool],
    project = projects[node.si];
  const recall = review !== undefined;
  const record = recall
    ? "review." + node.id + "-" + review
    : "pass." + node.id;
  const past = !!log[record];
  const [replay] = useState(past);
  const prefix = preview ? "free." : replay ? "again." : "";
  const key = prefix + record;
  const draft = "draft." + key;
  const practice = "draft.lab." + node.id;
  const data = log[draft]?.value;
  const [second, advance] = useState(!replay && !!data?.ready);
  const [guess, type] = useState<string>(() =>
    !replay && typeof data?.guess === "string" ? data.guess : "",
  );
  const [wrong, miss] = useState(false);
  const [completed, done] = useState<Work>();
  const step = useLessonStep(
    (preview ? "free-" : recall ? "recall-" + review + "-" : "") + node.id,
    log,
    save,
    !!(second || guess || recall),
    replay,
  );
  const go = step.go;
  const part = step.part;
  const points = recall ? 25 : node.xp;
  const panel = l.lab.kind === "workbench";
  const [question, ask] = l.prediction;
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [second, completed]);
  function submit() {
    if (!correct(l.prediction, guess)) {
      miss(true);
      return;
    }
    advance(true);
    miss(false);
    save(draft, { ready: true, guess });
  }
  function pass(source: Work) {
    if (!past && !preview) {
      const checks =
        l.lab.kind === "workbench" ? l.lab.expected.length : l.lab.cases.length;
      save(record, {
        version: 1,
        tool: l.tool,
        checks,
        ...(!recall ? { source } : {}),
        kind: l.lab.kind,
      });
    }
    done(source);
  }
  return (
    <main className="wrap lesson intro-lesson practical-page">
      <div className="lessonhead">
        <button className="link" onClick={exit}>
          <Map size={18} />
          {recall ? "Review" : "Course map"}
        </button>
        <span className="meta">
          {project.title} ·{" "}
          {recall
            ? "Review"
            : l.project
              ? "Project " + (node.si + 1)
              : "Level " + node.ordinal}
        </span>
      </div>
      {completed !== undefined ? (
        <section className="card celebration">
          <div className="tag">
            <Check />
            {replay || preview ? "Practice complete" : "+" + points + " XP"}
          </div>
          <h1>
            {l.project
              ? "Project checks passed"
              : recall
                ? "Review complete"
                : "Level complete"}
          </h1>
          <p>{node.title} · Both checks passed.</p>
          {panel && (
            <p>
              You completed a simulation. Work on an external account or device
              is recorded separately.
            </p>
          )}
          {l.project && <p>{project.brief}</p>}
          <button
            className="primary"
            onClick={recall || replay || preview ? exit : next}
          >
            {recall || replay || preview ? "Back" : "Continue"}
            <ArrowRight size={16} />
          </button>
          <button className="link" onClick={() => exportWork(l, completed)}>
            Download my work
          </button>
          {l.project && typeof completed === "string" && (
            <ProjectActions l={l} source={completed} log={log} />
          )}
          <Transfer l={l} log={log} save={save} />
        </section>
      ) : (
        <>
          <h1>{node.title}</h1>
          <div className="metadata">
            <span>
              <Clock3 />
              {l.project ? "Project · multiple sessions" : "5–10 min"}
            </span>
            <span>
              <Zap />
              {preview || replay ? "Practice" : "+" + points + " XP"}
            </span>
            <Focus />
          </div>
          {preview && (
            <p className="py-note">
              Preview only. This activity earns credit when reached in the
              course.
            </p>
          )}
          {node.si === 9 && notes(log) && (
            <details className="steps">
              <summary>My product brief and handoff</summary>
              <pre>{notes(log)}</pre>
            </details>
          )}
          <Journey part={part} go={go} />
          {part !== 0 && (
            <div className="py-note lesson-reminder">
              <strong>{l.goal}</strong>
              <p>
                <Rich s={l.idea} />
              </p>
              <EarlierLessons node={node} />
            </div>
          )}
          {part === 0 ? (
            <Learn l={l} go={go} node={node} />
          ) : part === 1 ? (
            <div className="split workbook basics">
              <section className="card learn">
                <div className="tag">
                  <Play />
                  Practice · Ungraded
                </div>
                <h2>Run it, then change one thing</h2>
                <p>
                  <Rich s={l.tryIt} />
                </p>
                <Output label="Original output" value={l.output} />
                <Exercise
                  key={practice}
                  l={l}
                  initial={log[practice]?.value}
                  saveKey={practice}
                  save={save}
                />
              </section>
              <section className="card learn">
                <div className="tag">
                  <Lightbulb />
                  Pro tip
                </div>
                <p>
                  <Rich s={l.tip} />
                </p>
                <div className="callout pitfall">
                  <div className="tag">Easy to miss</div>
                  <p>
                    <Rich s={l.trap} />
                  </p>
                </div>
                <Sources refs={[tool.doc]} />
                <h3>Up next · Two checks</h3>
                <p>
                  Predict a result from a fresh example, then make a change and
                  test it. Your practice changes stay here.
                </p>
                <button className="primary advance" onClick={() => go(2)}>
                  Start challenge <ArrowRight size={16} />
                </button>
                <Transfer l={l} log={log} save={save} />
              </section>
            </div>
          ) : (
            <div className="split workbook basics">
              <section className="card learn" id="exercise">
                {!second ? (
                  <>
                    <div className="between">
                      <div className="tag">
                        <Eye />
                        Predict the result
                      </div>
                      <strong>1 of 2</strong>
                    </div>
                    <h2>{ask}</h2>
                    {l.context && (
                      <p>
                        <Rich s={l.context} />
                      </p>
                    )}
                    <pre className="py-pair">{question}</pre>
                    <Editor
                      label="Your answer"
                      rows={3}
                      symbols="compact"
                      value={guess}
                      maxLength={1400}
                      write={(s) => {
                        type(s);
                        save(draft, { ready: false, guess: s });
                        miss(false);
                      }}
                    />
                    <button
                      className="primary"
                      onClick={submit}
                      disabled={!guess.trim()}
                    >
                      Check answer
                    </button>
                    {wrong && (
                      <div className="callout pitfall" role="alert">
                        <p>
                          Try again.{" "}
                          {guess.trim().toLowerCase() ===
                          l.prediction[2].toLowerCase()
                            ? "Check capitalization."
                            : guess.trim().replace(/\s/g, "") ===
                                l.prediction[2].replace(/\s/g, "")
                              ? "Check spaces and line breaks."
                              : l.compare[2]}
                        </p>
                        <button className="link" onClick={() => go(1)}>
                          Try it in practice
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div className="between">
                      <div className="tag">
                        <Wrench />
                        {l.project
                          ? "Build and test"
                          : panel
                            ? "Make the change"
                            : "Edit the program"}
                      </div>
                      <strong>2 of 2</strong>
                    </div>
                    <p className="success">
                      <Check size={18} />
                      First check passed
                    </p>
                    <h2>What to change</h2>
                    <p>
                      <Rich s={l.change} />
                    </p>
                    <Exercise
                      key={draft}
                      l={l}
                      initial={log[draft + ".work"]?.value}
                      saveKey={draft + ".work"}
                      save={save}
                      pass={pass}
                    />
                  </>
                )}
                <details className="steps">
                  <summary>Need a hint?</summary>
                  <p>
                    <Rich s={second ? l.hint : l.trap} />
                  </p>
                </details>
              </section>
              <aside className="card learn">
                <div className="tag">
                  <Lightbulb />
                  {tool.name}
                </div>
                <h3>{l.goal}</h3>
                <p>{project.goal}</p>
                <details className="steps">
                  <summary>Review the worked example</summary>
                  <Diagram
                    b={l}
                    label={panel ? "Read the controls" : "Read the code"}
                  />
                </details>
                <button className="link" onClick={() => go(1)}>
                  Back to practice
                </button>
                <Sources refs={[tool.doc]} />
              </aside>
            </div>
          )}
        </>
      )}
    </main>
  );
}
