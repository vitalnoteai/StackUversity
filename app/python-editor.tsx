import { useState } from "react";
import { FileCode2 } from "lucide-react";
import type { Log } from "../course/engine";
import {
  getWheel,
  inputWheel,
  wheelKey,
  wheelName,
  wheelOutput,
} from "../course/python/wheel";
import { previous, earlierFile, contextFiles } from "../course/python";
import {
  example,
  lessonId,
  type Lesson,
  type Files,
} from "../course/python/model";
import { checkPython } from "../course/python/grade";
import LabEditor from "./lab";
import { PythonWindow } from "./python-window";

export function PythonExample({ lesson }: { lesson: Lesson }) {
  const item = lesson.checks[0],
    src = example(item);
  return (
    <>
      {item.label && <p>{item.label}</p>}
      {item.files &&
        Object.entries(item.files).map(([name, text]) => (
          <details key={name} className="steps">
            <summary>Example file · {name}</summary>
            <pre>{text}</pre>
          </details>
        ))}
      {src && (
        <>
          <h3>
            {item.call
              ? "First call from the lab"
              : "Inputs supplied by the lab"}
          </h3>
          <pre>{src}</pre>
          {!item.observation && (
            <small>
              {item.call
                ? "Write the function below. The lab runs this example and tries different inputs."
                : "These names already have values. The lab changes them between checks."}
            </small>
          )}
        </>
      )}
    </>
  );
}

function PlanPreview({ text }: { text: string }) {
  try {
    const p = JSON.parse(text);
    return (
      <div>
        <h3>{String(p.title)}</h3>
        <p>{String(p.person)}</p>
        <p>{String(p.purpose)}</p>
        <small>Above the input box</small>
        <p>{String(p.prompt)}</p>
      </div>
    );
  } catch {
    return <pre>{text}</pre>;
  }
}

export function PythonEditor({
  lesson,
  code,
  log,
  save,
  change,
  finish,
  feedback,
}: {
  feedback?: (raw: string, code: string, files: Files) => React.ReactNode;
  lesson: Lesson;
  code?: string;
  log: Log;
  save: (key: string, value: unknown) => void;
  change: (program: string) => void;
  finish: (value: unknown) => void;
}) {
  const id = lessonId(lesson),
    main = lesson.file || "challenge.py";
  const names = Object.keys(lesson.extras ?? {});
  const [file, choose] = useState(main);
  const [running, setRunning] = useState(false);
  const [copied] = useState(() => previous(lesson, log));
  const [pending, review] = useState<{
    code: string;
    checks: number;
    evidence?: string[];
  }>();
  const prior = contextFiles(lesson, log);
  const plan = lesson.wheel;
  const release = plan && getWheel(log, plan);
  const [source, write] = useState(
    () => code ?? copied ?? earlierFile(lesson, main, log) ?? lesson.starter,
  );
  const [files, update] = useState<Files>(() =>
    Object.fromEntries(
      names.map((f, i) => {
        const stored = log["draft.files." + id + "-" + i]?.value;
        return [
          f,
          typeof stored === "string"
            ? stored
            : (earlierFile(lesson, f, log) ?? lesson.extras![f]),
        ];
      }),
    ),
  );
  function edit(text: string) {
    review(undefined);
    if (file === main) {
      write(text);
      change(text);
    } else {
      update({ ...files, [file]: text });
      save("draft.files." + id + "-" + names.indexOf(file), text);
    }
  }
  const read = (text: string) => (file === main ? text : source);
  const rest = (text: string) =>
    file === main ? files : { ...files, [file]: text };
  return (
    <>
      {copied !== undefined && (
        <small>
          Start with your work from lesson {lesson.carry}. Reset opens the
          lesson starter. Your earlier pass is safe.
        </small>
      )}
      {lesson.from && (
        <small>
          These files start with your earlier work. Each lesson keeps a separate
          copy.
        </small>
      )}
      {Object.keys(lesson.context ?? {})
        .filter((name) => !(name in (lesson.extras ?? {})))
        .map((name) => (
          <details key={name} className="steps">
            <summary>From your project · {name}</summary>
            {name in prior ? (
              <pre>{prior[name]}</pre>
            ) : (
              <small>
                Sync the file from lesson {lesson.context![name]} to continue.
              </small>
            )}
          </details>
        ))}
      {pending && (
        <section
          className="py-note py-confirm"
          aria-label="Review your app idea"
        >
          <b>Is this the app you want to build?</b>
          <PlanPreview text={pending.code} />
          <button
            type="button"
            className="primary"
            onClick={() => finish(pending)}
          >
            Confirm my app idea
          </button>
          <button
            type="button"
            className="secondary"
            onClick={() => review(undefined)}
          >
            Keep editing
          </button>
        </section>
      )}
      {plan && (
        <div className="py-note">
          <b>
            {plan.mode === "publish"
              ? "Private release"
              : plan.mode === "build"
                ? "Local build"
                : "Clean installation"}
          </b>
          <span>
            {plan.mode === "install"
              ? release
                ? "Run tests installs your saved wheel in a fresh Python folder."
                : "This wheel hasn’t synced. Check your progress or replay the release lesson."
              : plan.mode === "publish"
                ? release
                  ? "This version is already stored. Replays check your work without replacing the release."
                  : "Passing the checks publishes this version to your private StackUversity library."
                : "Passing the checks saves an unpublished wheel for inspection."}
          </span>
          <small>{wheelName(plan)}</small>
        </div>
      )}
      {!pending && (names.length > 0 || lesson.file) && (
        <div className="py-files" role="group" aria-label="Project files">
          {[main, ...names].map((name) => (
            <button
              type="button"
              key={name}
              aria-pressed={file === name}
              disabled={running}
              onClick={() => choose(name)}
            >
              <FileCode2 size={15} />
              {name}
            </button>
          ))}
          {names.length > 0 && (
            <small>
              Tap a file to edit it. Run tests checks the entire project.
            </small>
          )}
        </div>
      )}
      {!pending && (
        <LabEditor
          key={file}
          lineTools
          simple
          onRunning={setRunning}
          code={
            earlierFile(lesson, file, log) ??
            (file === main ? lesson.starter : lesson.extras![file])
          }
          filename={file}
          draft={file === main ? source : files[file]}
          write={edit}
          judge={(v) =>
            checkPython(
              lesson,
              read(v),
              rest(v),
              prior,
              inputWheel(log, plan),
              !!feedback,
            )
          }
          feedback={
            feedback &&
            ((out, v) => feedback(out, read(v), { ...prior, ...rest(v) }))
          }
          onGrade={(out, v) => {
            const [status, ...evidence] = out.trim().split("\n");
            if (status !== "PASS") return;
            if (plan && plan.mode !== "install") {
              const raw = evidence.shift() ?? "";
              if (!raw.startsWith(wheelOutput)) return;
              const bytes = raw.slice(wheelOutput.length);
              if (!release || plan.mode === "build")
                save(wheelKey(plan), { bytes });
              evidence.unshift(
                plan.mode === "build"
                  ? "Your wheel is ready to inspect."
                  : release
                    ? "Your saved release is unchanged."
                    : "Published privately. Open Projects to download the wheel.",
              );
            } else if (plan)
              evidence.unshift(
                "Installed and checked " +
                  wheelName(plan) +
                  " in a fresh Python folder.",
              );
            if (!log["pass." + id])
              names.forEach((f, i) =>
                save("proof.files." + id + "-" + i, rest(v)[f]),
              );
            const pass = {
              code: read(v),
              checks: lesson.checks.length,
              ...(evidence.length ? { evidence } : {}),
            };
            if (lesson.lab === "studio" && !log["pass." + id]) review(pass);
            else finish(pass);
          }}
        />
      )}
      {lesson.desktop === "tkinter" && !pending && (
        <PythonWindow
          key={JSON.stringify([source, prior, files])}
          code={source}
          files={{ ...prior, ...files }}
        />
      )}
    </>
  );
}
