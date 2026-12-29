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
  const { part, go } = useLessonStep(
    n.id,
    log,
    save,
    !!log[draft + n.id]?.value,
    done,
  );
  const [started, start] = useState(part === 2);
  function select(i: number) {
    if (i === 2) start(true);
    go(i);
  }
  const project = !!(n.build || n.independent || n.deployment);
  return (
    <>
      <div
        role={part === 2 ? undefined : "main"}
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
      {started && (
        <Activity mode={part === 2 ? "visible" : "hidden"}>{children}</Activity>
      )}
    </>
  );
}
