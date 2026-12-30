"use client";
import { useTeacher, labHints } from "./teacher";
import { Editor } from "./editor";
import { Beginner, EditCheck } from "./primer";
import { Grammar } from "./grammar";
import { Focus } from "./focus";
import { type ReactNode, useRef, useState } from "react";
import type { Script } from "../course/python/teaching";
import { ReadPython } from "./python-reading";
import { PracticePython } from "./python-practice";
import { Assignment, Difference, Transfer } from "./python-checks";
import { useLessonStep } from "./lesson-step";
import {
  Check,
  CircleAlert,
  Clock3,
  Zap,
  Bot,
  FlaskConical,
  Map,
  Award,
} from "lucide-react";
import {
  type Node,
  type Log,
  type Lab,
  problem,
  check,
} from "../course/engine";
import { Teaching, Journey, Sources } from "./teaching";
import { Snippet } from "./snippet";

const training = [
  [
    "why concept meaning confused explain understand definition idea function works rule what mean reasoning process",
    0,
  ],
  [
    "number predict output count value order calculation result return equals change steps run print trace loop",
    1,
  ],
  [
    "code syntax type error format quote bracket method command write blank input token keyword spelling comma punctuation missing string",
    2,
  ],
  [
    "like analogy clinical nurse triage compare example patient emergency hospital er physiology case",
    3,
  ],
  ["stuck start no idea hint help lost next try nothing sure unsure clue", 4],
] as const;
function intent(s: string) {
  const w = (t: string) => t.toLowerCase().match(/[a-z]+/g) || [];
  const vec = new Set(w(s));
  let best = 0.01,
    id = 4;
  for (const [text, n] of training) {
    const keys = w(text);
    const score =
      keys.filter((k) => vec.has(k)).length / Math.sqrt(keys.length * vec.size);
    if (score > best) {
      best = score;
      id = n;
    }
  }
  return id;
}
export function Guide({
  l,
  task,
  predict,
}: {
  l: Lab;
  task: string;
  predict: boolean;
}) {
  const [open, set] = useState(false),
    [text, edit] = useState(""),
    [tip, give] = useState(""),
    [busy, wait] = useState(false);
  async function hint() {
    wait(true);
    const tips = [
      "Which part of this rule changes what happens? " +
        (l.teaching?.foundation || l.why).replaceAll(
          String.fromCharCode(96),
          "",
        ),
      "Draw a line after each operation and write down what changed. " + l.hint,
      (predict
        ? "Read the final expression carefully. Watch the type and printed format. "
        : "Separate the input, the operation and the expected type of the result. ") +
        l.hint,
      "Try mapping one part of this case back to the code. " + l.er,
      l.hint,
    ];
    let answer = tips[intent(text)];
    try {
      const model = (window as any).LanguageModel;
      if (model && (await model.availability()) === "available") {
        const session = await model.create();
        try {
          const id = await session.prompt(
            "Select one coaching strategy for a learner. Return a single digit only. 0 concept, 1 trace, 2 syntax, 3 analogy, 4 hint. Topic " +
              l.title +
              " Task " +
              task +
              " Learner " +
              text,
          );
          if (/^[0-4]$/.test(id.trim())) answer = tips[+id];
        } finally {
          session.destroy();
        }
      }
    } catch {}
    give(answer);
    wait(false);
  }
  return (
    <div className="guide">
      <button className="link" onClick={() => set(!open)} aria-expanded={open}>
        <Bot /> Ask the tutor
      </button>
      {open && (
        <div className="block">
          <strong>
            {predict
              ? "Which line do you expect to change the result, and why?"
              : "What behavior are you trying to produce, and where are you stuck?"}
          </strong>
          <textarea
            value={text}
            maxLength={500}
            placeholder="Describe your thinking…"
            onChange={(e) => {
              edit(e.target.value);
              give("");
            }}
          />
          <button
            className="secondary"
            disabled={busy || !text.trim()}
            onClick={hint}
          >
            {busy ? "Thinking…" : "Get a hint"}
          </button>
          {tip && <p role="status">{tip}</p>}
          <small>
            Private, on-device coaching. Uses a local classifier or your
            browser’s built-in AI when available.
          </small>
        </div>
      )}
    </div>
  );
}
// The same player renders every Python lesson and the earlier course. The
// archive supplies its own data and panels when the learner actually opens it.
export function Play({
  script,
  archive,
  node,
  sub,
  exit,
  log,
  save,
  review,
  next,
  resources,
}: {
  script?: Script;
  archive?: typeof import("./play").archive;
  resources?: ReactNode;
  node: Node;
  sub: string;
  exit: () => void;
  log: Log;
  save: (k: string, v?: any) => void;
  review?: number;
  next: () => void;
}) {
  const isRev = review !== undefined,
    normal = node.kind === "level" && !isRev,
    exam = node.kind === "exam" || node.kind === "final";
  const pk = isRev ? "review." + node.id + "-" + review : "pass." + node.id;
  const draft = "draft." + pk;
  const past = !!log[pk],
    count = normal ? 2 : node.tests.length;
  const [won, win] = useState(false),
    [repeat] = useState(past);
  const awarded = useRef(false);
  // The teaching edition uses the complete example in variant 1. Preserve
  // the earlier variant of any question a learner has already started.
  const [variant] = useState(() => {
    const saved = log[draft]?.value;
    if (!script || script.number > 24) return 0;
    if (
      !past &&
      saved &&
      (saved.typed || saved.position === 1 || saved.variant === 0)
    )
      return saved.variant === 1 ? 1 : 0;
    return 1;
  });
  const quizState = script ? { variant } : {};
  const [pos, setPos] = useState<number>(
    !past && log[draft]?.value?.position < count
      ? log[draft].value.position
      : 0,
  );
  const [typed, edit] = useState<string>(
    !past ? log[draft]?.value?.typed || "" : "",
  );
  const [pause, pauseExam] = useState(false);
  const teacher = useTeacher();
  const [fail, miss] = useState(false);
  const [saved, success] = useState(false);
  const guided = normal || (exam && !isRev);
  const step = useLessonStep(
    node.id,
    log,
    save,
    !!(pos || typed || (exam && log[draft])),
    past,
  );
  const part = guided ? step.part : 2;
  const [reference, lookAt] = useState<number>();
  function go(to: number) {
    lookAt(undefined);
    step.go(to);
  }
  const pts = isRev ? 25 : node.xp;
  function finish(data: any = true) {
    if (awarded.current) return;
    awarded.current = true;
    if (!past || node.build) save(pk, data);
    save(draft, { position: 0, typed: "" });
    win(true);
    window.scrollTo(0, 0);
  }
  const detail = node.build
    ? node.kind === "cap"
      ? "Capstone"
      : "Project"
    : exam
      ? "Exam"
      : isRev
        ? "Review"
        : "Level " + node.ordinal;
  const l = node.tests[normal ? 0 : pos];
  const p =
    l &&
    problem(
      l,
      isRev
        ? [3, 4, 5][review!]
        : normal
          ? pos || variant
          : node.kind === "exam"
            ? 2
            : 6,
    );
  const exercise = l?.application;
  const primer = normal && l?.primer;
  const [submission, keep] = useState<string | undefined>(() =>
    past ? undefined : log[draft]?.value?.program,
  );
  const reviewPatch = exercise?.type === "review";
  const modeLabel = reviewPatch
    ? "Choose the failing case"
    : p?.repair
      ? "Replace the marked code"
      : p?.prediction
        ? "Predict the output"
        : "Fill the blank";
  const instruction = reviewPatch
    ? "Trace each candidate. Type one letter, A, B or C."
    : p?.prediction
      ? "Read the completed example. Type only the requested result in the answer box."
      : p?.repair
        ? "Find the code between ⟦ and ⟧. Type only its replacement, leaving out the marks."
        : "Find ____. In the answer box, type only the code that belongs in that gap.";
  const taskText = p?.task;
  const formatHint = () => {
    const v = typed.trim();
    if (reviewPatch && !/^[abc]$/i.test(v))
      return "Use a single case letter from the list.";
    if (p.prediction && !reviewPatch) {
      if (v.split("\n").length !== p.answer.split("\n").length)
        return p.answer.includes("\n")
          ? "Check the line breaks. Use Return or New line between the printed lines."
          : "This question asks for one line. Check which part of the output it wants.";
      if (/^print\s*\(|^console\.log\(/.test(v))
        return "You entered code. Read what the program would display and enter that result alone.";
      if (/^['"“‘].+['"”’]$/.test(v) && !/^['"]/.test(p.answer))
        return "Check whether the surrounding quotes are actually printed or just mark the string.";
      if (l.primer && check(v, p.answer))
        return "The number has the right value. Check how it prints. Does the output include a decimal point or extra digits?";
      if (v.toLowerCase() === p.answer.toLowerCase())
        return "The letters are right. Check which ones are uppercase.";
      if (v.replace(/\s/g, "") === p.answer.replace(/\s/g, ""))
        return "Check the spaces between characters. Count the ones inside strings and between printed arguments.";
    }
    if (!p.prediction && (/____|⟦|⟧/.test(v) || v.length > p.answer.length + 3))
      return "Use only the part that replaces the marked section. Leave the surrounding code in place.";
    if (script && p.prediction)
      return "Read the inputs in order. Check each line that displays a result.";
    return l.hint;
  };
  const files =
    exercise?.type === "trace"
      ? archive?.findProject(exercise.origin, log)?.files
      : undefined;
  const prior =
    exercise?.type === "trace"
      ? files?.["main.py"] ||
        archive?.samplePrograms.find((x) => x.id === exercise.origin)?.source
      : undefined;
  function change(s: string) {
    edit(s);
    miss(false);
    success(false);
    if (!past) save(draft, { position: pos, typed: s, ...quizState });
  }
  function submit() {
    if (!check(typed, p.answer, !!l.primer && p.prediction)) {
      if (!primer) teacher.hint(labHints("", "assessment", p.prediction));
      miss(true);
      return;
    }
    teacher.clear();
    if (pos + 1 === count) {
      finish();
      return;
    }
    if (exam && (pos + 1) % 3 === 0) {
      pauseExam(true);
      window.scrollTo(0, 0);
    }
    setPos(pos + 1);
    edit("");
    success(true);
    miss(false);
    if (!past) save(draft, { position: pos + 1, typed: "", ...quizState });
    requestAnimationFrame(() =>
      document.getElementById("exercise")?.scrollIntoView({ block: "start" }),
    );
  }
  return (
    <main className={"wrap lesson" + (guided ? " intro-lesson" : "")}>
      <div className="lessonhead">
        <button onClick={exit} className="link">
          <Map size={18} /> {isRev ? "Review" : "Course map"}
        </button>
        <span className="meta">
          {sub} · {detail}
        </span>
      </div>
      {won ? (
        <section className="card celebration">
          <Award color="var(--yellow)" size={68} />
          <div className="tag">
            {repeat ? "Practice complete" : "+" + pts + " XP"}
          </div>
          <h1>
            {node.build
              ? "Project checks passed"
              : isRev
                ? "Review complete"
                : exam
                  ? "Exam passed"
                  : "Level complete"}
          </h1>
          <p>
            {node.build
              ? repeat
                ? "Revision saved. Request a new review for the updated work."
                : node.build.prize +
                  " earned. Your project is in your portfolio."
              : l?.python?.lab === "return" && normal && !repeat
                ? "You’ve graduated Python. Your app and both releases are ready in Projects."
                : l?.python?.lab === "release" && normal && !repeat
                  ? "Your app passed its release checks."
                  : node.title +
                    (normal && !repeat
                      ? " will return for a fresh challenge in two days."
                      : " · All checks passed.")}
          </p>
          {l?.python &&
            Array.isArray(log[pk]?.value?.evidence) &&
            log[pk].value.evidence.map((s: unknown, i: number) => (
              <p key={i}>{String(s)}</p>
            ))}
          {script && <Transfer script={script} />}
          <button className="primary" onClick={isRev || repeat ? exit : next}>
            {isRev
              ? "Back to review"
              : repeat
                ? node.build
                  ? "Portfolio"
                  : "Course map"
                : "Continue"}
          </button>
        </section>
      ) : (
        <>
          <h1>{node.title}</h1>
          <div className="metadata">
            <span>
              <Clock3 />
              {l?.python && !isRev && (node.ordinal! % 12 === 0 || l.python.lab)
                ? "Save and resume"
                : normal || isRev
                  ? "5–10 min"
                  : exam
                    ? "5–10 min per round · " +
                      (Math.floor(pos / 3) + 1) +
                      " of " +
                      Math.ceil(count / 3)
                    : "Computer project · multiple sessions"}
            </span>
            <span>
              <Zap />
              {past ? "Practice" : "+" + pts + " XP"}
            </span>
            <Focus
              includeVisibleLabel={!!script}
              key={exam ? Math.floor(pos / 3) : 0}
            />
          </div>
          {pause ? (
            <section className="card learn">
              <div className="tag">
                <Check />
                Round passed
              </div>
              <h2>
                {pos} of {count} problems complete
              </h2>
              <p>
                {past
                  ? "Keep practicing or return to campus."
                  : "Your place is saved. Continue now or come back for the next short round."}
              </p>
              <div className="between">
                <button className="secondary" onClick={exit}>
                  Course map
                </button>
                <button className="primary" onClick={() => pauseExam(false)}>
                  Next round
                </button>
              </div>
            </section>
          ) : node.build && archive ? (
            <archive.Project
              node={node}
              finish={finish}
              draft={{ ...(past ? log[pk]?.value : {}), ...log[draft]?.value }}
              revision={past}
              update={(v) => save(draft, v)}
            />
          ) : (
            l && (
              <>
                {guided && <Journey part={part} go={go} />}
                {script && primer && part === 0 ? (
                  <ReadPython
                    b={primer}
                    script={script}
                    go={go}
                    initial={reference}
                  />
                ) : script && primer && part === 1 ? (
                  <PracticePython
                    l={l}
                    id={node.id}
                    script={script}
                    log={log}
                    save={save}
                    go={go}
                  />
                ) : script && primer && pos === 1 ? (
                  <Assignment
                    l={l}
                    script={script}
                    code={submission}
                    log={log}
                    save={save}
                    predicted={script.number > 24 || variant === 1}
                    learn={(i) => {
                      lookAt(i);
                      step.go(0);
                    }}
                    change={(program) => {
                      keep(program);
                      if (!past)
                        save(draft, {
                          position: 1,
                          typed: "",
                          program,
                          ...quizState,
                        });
                    }}
                    finish={finish}
                  />
                ) : primer && part < 2 ? (
                  <Beginner
                    l={l}
                    id={node.id}
                    part={part}
                    go={go}
                    log={log}
                    save={save}
                  />
                ) : exam && part !== 2 && archive ? (
                  <archive.ExamStudy
                    node={node}
                    log={log}
                    save={save}
                    part={part}
                    go={go}
                  />
                ) : normal && part < 2 ? (
                  <Teaching
                    resources={resources}
                    l={l}
                    id={node.id}
                    log={log}
                    save={save}
                    go={go}
                    part={part}
                    setup={archive?.curriculum[node.si].lessons[0] ?? l}
                  />
                ) : normal && !primer && archive ? (
                  <archive.CoreChallenge
                    title={l.title}
                    second={pos === 1}
                    draft={submission}
                    prior={typed}
                    proceed={() => {
                      setPos(1);
                      if (!past)
                        save(draft, {
                          position: 1,
                          typed,
                          program: submission,
                        });
                      requestAnimationFrame(() =>
                        document
                          .getElementById("exercise")
                          ?.scrollIntoView({ block: "start" }),
                      );
                    }}
                    write={(program) => {
                      keep(program);
                      if (!past) save(draft, { position: 1, typed, program });
                    }}
                    finish={() => finish()}
                    tutor={
                      <Guide
                        l={{
                          ...l,
                          hint: "Change one input in Practice. Compare the new result with the old one and trace the first difference.",
                        }}
                        task={l.title}
                        predict={pos === 0}
                      />
                    }
                  />
                ) : (
                  <div
                    className={
                      "split workbook " + (normal && !script ? "" : "solo")
                    }
                  >
                    {primer && pos === 1 ? (
                      <EditCheck
                        l={l}
                        log={log}
                        save={save}
                        code={submission}
                        change={(program) => {
                          keep(program);
                          if (!past)
                            save(draft, { position: 1, typed: "", program });
                        }}
                        finish={finish}
                        tutor={
                          <Guide
                            l={l.python ? { ...l, hint: l.python.hint } : l}
                            task={primer.change}
                            predict={false}
                          />
                        }
                      />
                    ) : (
                      <section className="card learn" id="exercise">
                        <div className="between">
                          <div className="tag">
                            <FlaskConical /> {modeLabel}
                          </div>
                          <small>
                            Check {pos + 1} of {count}
                          </small>
                        </div>
                        {saved && (
                          <p className="success" role="status">
                            <Check /> Previous answer correct. Read this new
                            case.
                          </p>
                        )}
                        {exam && <h3>{l.title}</h3>}
                        {script && (
                          <div className="tag">
                            {script.number} · {script.topic}
                          </div>
                        )}
                        <h2>{taskText}</h2>
                        <div className="check-instruction">
                          <b>How to answer</b>
                          {instruction}
                          {normal && node.si === 0 && (
                            <details>
                              <summary>Show a different example</summary>
                              {p.prediction ? (
                                <span>
                                  For <code>print("Go")</code> you would type{" "}
                                  <code>Go</code> without the surrounding
                                  quotation marks.
                                </span>
                              ) : (
                                <span>
                                  For <code>2 ____ 1</code> with the instruction
                                  to add, type only <code>+</code>.
                                </span>
                              )}
                            </details>
                          )}
                        </div>
                        {exercise?.type === "trace" && (
                          <details className="steps" key={exercise.origin} open>
                            <summary>
                              {files?.["connect.py"]
                                ? "Your submitted module"
                                : files?.["main.py"]
                                  ? "Your module with a supplied input"
                                  : "Earlier credit · reference module"}
                            </summary>
                            {files?.["connect.py"] ? (
                              <Snippet text={files["connect.py"]} />
                            ) : (
                              <p>
                                Use the supplied input for solve. The original
                                submission has no saved connection.
                              </p>
                            )}
                            {prior && <Snippet text={prior} />}
                          </details>
                        )}
                        <Snippet
                          text={
                            exercise?.type === "trace" && !files?.["connect.py"]
                              ? "print(solve(" +
                                JSON.stringify(exercise.line) +
                                "))"
                              : p.code
                          }
                        />
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            submit();
                          }}
                        >
                          <label htmlFor="solution">
                            {reviewPatch
                              ? "Failing case · A, B or C"
                              : p.repair
                                ? "Your replacement"
                                : p.prediction
                                  ? "Your prediction · Result only"
                                  : "Your answer · Missing code only"}
                          </label>
                          <Editor
                            key={pos}
                            value={typed}
                            write={change}
                            rows={Math.min(
                              6,
                              Math.max(2, typed.split("\n").length),
                            )}
                            id="solution"
                            maxLength={220}
                            placeholder={
                              exercise?.type === "review"
                                ? "Case letter"
                                : p.prediction
                                  ? "Type the result"
                                  : "Type the missing part"
                            }
                          />
                          {typed && !p.prediction && (
                            <div className="gap-preview">
                              <small>Preview with your edit</small>
                              <pre>
                                {p.code.split(/____|⟦[^⟧]+⟧/)[0]}
                                <mark>{typed}</mark>
                                {p.code.split(/____|⟦[^⟧]+⟧/)[1]}
                              </pre>
                            </div>
                          )}
                          {fail && (
                            <div role="alert" className="warn">
                              <CircleAlert size={20} />
                              <span>{formatHint()}</span>
                            </div>
                          )}
                          {fail && script && p.prediction && (
                            <div className="py-script">
                              <Difference
                                prediction
                                expected={p.answer}
                                actual={typed}
                              />
                            </div>
                          )}
                          <button className="primary" disabled={!typed.trim()}>
                            {reviewPatch
                              ? "Check case"
                              : p.prediction
                                ? "Check prediction"
                                : p.repair
                                  ? "Check repair"
                                  : "Check answer"}
                          </button>
                        </form>
                        {normal && node.si === 0 && !script && <Grammar />}
                        {!script && (!exam || fail) && (
                          <Guide
                            key={pos}
                            l={l}
                            task={p.task}
                            predict={p.prediction}
                          />
                        )}
                        {!normal && <Sources refs={l.refs} />}
                      </section>
                    )}
                    {normal && !script && (
                      <Teaching
                        l={l}
                        id={node.id}
                        log={log}
                        save={save}
                        go={go}
                        part={part}
                        setup={archive?.curriculum[node.si].lessons[0] ?? l}
                      />
                    )}
                    {teacher.popup}
                  </div>
                )}
              </>
            )
          )}
        </>
      )}
    </main>
  );
}
