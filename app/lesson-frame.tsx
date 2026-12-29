import { Activity, useState, type ReactNode } from "react";
import { Clock3, Map, Zap } from "lucide-react";
import type { Log } from "../course/engine";
import type { Entry } from "../course/stack";
import { title } from "../course/journey/curriculum";
import subjects from "../course/content.json";
import { Focus } from "./focus";
import { Journey } from "./teaching";
import { LessonContent } from "./lesson-content";
import { useLessonStep } from "./lesson-step";
import { beginCase } from "../course/special-case";
import { interpretation } from "./lesson-interpretation";
import { Interpret } from "./interpret";

// Specialized challenges keep their own editors, submissions and scoring.
// Don't start a runner, timer or assessment until the learner opens it.
export function LessonFrame({
  n,
  log,
  save,
  exit,
  resources,
  children,
}: {
  n: Entry;
  log: Log;
  save: (key: string, value: any) => void;
  exit: () => void;
  resources: ReactNode;
  children: ReactNode;
}) {
  const done = !!log["pass." + n.id];
  const draft = n.build
    ? "draft.studio.mission-"
    : n.independent || n.deployment
      ? "draft.studio."
      : n.work
        ? "draft.task."
        : "draft.pass.";
  // Work saved before the interpretation step must still reopen in its editor.
  const marker = "draft.interpret." + n.id;
  const saved = log[draft + n.id]?.value;
  const resume =
    !done &&
    (log[marker]?.value === "ready" || !!(saved && Object.keys(saved).length));
  const [ready, apply] = useState(resume);
  const { part, go } = useLessonStep(n.id, log, save, resume, done);
  const [started, start] = useState(part === 2);
  function select(i: number) {
    if (i === 2 && !started) {
      if (!ready) beginCase(n, log, save);
      start(true);
    }
    go(i);
  }
  function proceed() {
    if (!done) save(marker, "ready");
    apply(true);
  }
  const prompt = part === 2 && !ready ? interpretation(n, log) : undefined;
  const project = !!(n.build || n.independent || n.deployment);
  return (
    <>
      <div
        role={part === 2 && ready ? undefined : "main"}
        className={
          "wrap lesson intro-lesson" + (part === 2 ? " challenge-head" : "")
        }
      >
        <div className="lessonhead">
          <button onClick={exit} className="link">
            <Map size={18} /> Course map
          </button>
          <span className="meta">
            {subjects[n.si].name} · Level {n.ordinal}
          </span>
        </div>
        <h1>{title(n)}</h1>
        <div className="metadata">
          <span>
            <Clock3 />
            {project || n.part === "field" ? "Multiple sessions" : "5–10 min"}
          </span>
          <span>
            <Zap />
            {done ? "Practice" : "+" + n.xp + " XP"}
          </span>
          <Focus />
        </div>
        <Journey part={part} go={select} />
        {prompt && (
          <section className="card learn">
            <div className="tag">Part 1 · Interpret</div>
            <p>{prompt.task}</p>
            <pre>{prompt.input}</pre>
            <Interpret
              question={prompt.question}
              correct={prompt.correct}
              contrast={prompt.contrast}
              proceed={proceed}
            />
          </section>
        )}
        {part === 2 && ready && <div className="tag">Part 2 · Apply</div>}
        {part !== 2 && (
          <LessonContent
            n={n}
            part={part}
            go={select}
            log={log}
            save={save}
            resources={resources}
          />
        )}
      </div>
      {started && ready && (
        <Activity mode={part === 2 ? "visible" : "hidden"}>{children}</Activity>
      )}
    </>
  );
}
