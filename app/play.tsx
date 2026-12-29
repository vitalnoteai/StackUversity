"use client";
import { answerDifference } from "../course/feedback";
import { Editor } from "./editor";
import { Beginner, EditCheck } from "./primer";
import { Grammar } from "./grammar";
import { Focus } from "./focus";
import { useState, useRef, useEffect } from "react";
import { execute } from "./lab";
import { judge } from "../course/grader";
import { teacherHint, explainMiss } from "./teacher";
import {
  Check,
  CircleAlert,
  BookOpen,
  Clock3,
  Zap,
  FileDown,
  Bot,
  FlaskConical,
  Stethoscope,
  Code2,
  Upload,
  X,
  Lightbulb,
  Map,
  Award,
  RotateCcw,
} from "lucide-react";
import curriculum from "../course/content.json";
import {
  type Node,
  type Log,
  type Lab,
  problem,
  expand,
  check,
  verifyProof,
} from "../course/engine";
import { milestones } from "../course/milestones";
import { command } from "../course/build-start";
import { verifier } from "../course/verifier";
import { Teaching, Journey, Sources } from "./teaching";
import { findProject } from "../course/journey/system";
import samplePrograms from "../course/solutions.json";
import { Snippet } from "./snippet";

export function download(filename: string, content: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([content], {
      type: filename.endsWith(".html")
        ? "text/html"
        : filename.endsWith(".json")
          ? "application/json"
          : "text/plain",
    }),
  );
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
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
export function Play({
  node,
  sub,
  exit,
  log,
  save,
  review,
  next,
}: {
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
  const [pos, setPos] = useState<number>(
    !past && log[draft]?.value?.position < count
      ? log[draft].value.position
      : 0,
  );
  const [typed, edit] = useState<string>(
    !past ? log[draft]?.value?.typed || "" : "",
  );
  const [pause, pauseExam] = useState(false);
  const [fail, miss] = useState(false);
  const [saved, success] = useState(false);
  const guideKey = "draft.guide." + node.id;
  const [part, setPart] = useState<number>(() =>
    !normal
      ? 2
      : past
        ? 0
        : [0, 1, 2].includes(log[guideKey]?.value)
          ? log[guideKey].value
          : pos || typed
            ? 2
            : 0,
  );
  function go(i: number) {
    cancel.current();
    wait(false);
    setPart(i);
    if (!past) save(guideKey, i);
    window.scrollTo(0, 0);
  }
  const pts = isRev ? 25 : node.xp;
  function finish(data: any = true) {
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
  const variant = isRev
    ? [3, 4, 5][review!]
    : normal
      ? pos
      : node.kind === "exam"
        ? 2
        : 6;
  const p = l && problem(l, variant);
  const output = l?.runnable
    ? expand(l.code, variant).split("⇒")[1]
    : undefined;
  const cancel = useRef(() => {});
  const [running, wait] = useState(false);
  const [diagnostic, report] = useState("");
  useEffect(() => () => cancel.current(), []);
  const exercise = l?.application;
  const primer = normal && l?.primer;
  const [submission, keep] = useState<string | undefined>(() =>
    past ? undefined : log[draft]?.value?.program,
  );
  const reviewPatch = exercise?.type === "review";
  const modeLabel = reviewPatch
    ? "Choose the correct result"
    : p?.repair
      ? "Replace the marked code"
      : p?.prediction
        ? output !== undefined
          ? "Produce the output"
          : "Predict the output"
        : "Fill the blank";
  const instruction = reviewPatch
    ? "Trace the supplied input. Choose the correct result, A, B or C."
    : output !== undefined
      ? p.prediction
        ? "Enter the result or write a Python program that prints it."
        : "Fill the gap or submit a complete Python program that produces the required output."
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
      if (output === undefined && /^print\s*\(|^console\.log\(/.test(v))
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
    return l.hint;
  };
  const files =
    exercise?.type === "trace"
      ? findProject(exercise.origin, log)?.files
      : undefined;
  const prior =
    exercise?.type === "trace"
      ? files?.["main.py"] ||
        samplePrograms.find((x) => x.id === exercise.origin)?.source
      : undefined;
  function change(s: string) {
    edit(s);
    report("");
    miss(false);
    success(false);
    if (!past) save(draft, { position: pos, typed: s });
  }
  function submit() {
    if (running) return;
    if (check(typed, p.answer, !!l.primer && p.prediction)) return advance();
    if (output !== undefined && check(typed, output, true)) return advance();
    if (
      output !== undefined &&
      (!p.prediction ||
        /[()=\n]|\b(?:def|import|from|for|while|if|with)\b/.test(typed))
    ) {
      // Accept a complete working program as well as a replacement fragment.
      // Never execute a student's answer in the page.
      const replacement = p.code.replace(/____|⟦[^⟧]+⟧/, () => typed);
      const programs =
        p.prediction || replacement === typed ? [typed] : [typed, replacement];
      wait(true);
      const run = (index: number) => {
        cancel.current = execute(
          "Python",
          judge(programs[index], {
            mode: "warm",
            tests: [[{}, output]],
            hint: l.hint,
          }),
          (message) => {
            if (message.trim() === "PASS") {
              wait(false);
              advance();
            } else if (
              index + 1 < programs.length &&
              !/\bprint\s*\(/.test(typed)
            ) {
              run(index + 1);
            } else {
              wait(false);
              miss(true);
              report(message);
              explainMiss(message, l.hint);
            }
          },
          report,
          (failure) => {
            wait(false);
            report(failure);
          },
        );
      };
      run(0);
      return;
    }
    miss(true);
    teacherHint(formatHint(), answerDifference(p.answer, typed));
  }
  function advance() {
    report("");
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
    if (!past) save(draft, { position: pos + 1, typed: "" });
    requestAnimationFrame(() =>
      document.getElementById("exercise")?.scrollIntoView({ block: "start" }),
    );
  }
  return (
    <main className={"wrap lesson" + (primer ? " intro-lesson" : "")}>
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
              : node.title +
                (normal && !repeat
                  ? " will return for a fresh challenge in two days."
                  : " · All checks passed.")}
          </p>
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
              {normal || isRev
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
            <Focus key={exam ? Math.floor(pos / 3) : 0} />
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
          ) : node.build ? (
            <Project
              node={node}
              finish={finish}
              draft={{ ...(past ? log[pk]?.value : {}), ...log[draft]?.value }}
              revision={past}
              update={(v) => save(draft, v)}
            />
          ) : (
            l && (
              <>
                {normal && <Journey primer={!!primer} part={part} go={go} />}
                {primer && part < 2 ? (
                  <Beginner
                    l={l}
                    id={node.id}
                    part={part}
                    go={go}
                    log={log}
                    save={save}
                  />
                ) : normal && part < 2 ? (
                  <Teaching
                    l={l}
                    id={node.id}
                    log={log}
                    save={save}
                    go={go}
                    part={part}
                    setup={curriculum[node.si].lessons[0]}
                  />
                ) : (
                  <div className={"split workbook " + (normal ? "" : "solo")}>
                    {primer && pos === 1 ? (
                      <EditCheck
                        l={l}
                        code={submission}
                        change={(program) => {
                          keep(program);
                          if (!past)
                            save(draft, { position: 1, typed: "", program });
                        }}
                        finish={finish}
                        tutor={
                          <Guide l={l} task={primer.change} predict={false} />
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
                        <h2>{taskText}</h2>
                        <div className="check-instruction">
                          <b>What’s supplied</b>
                          <div>
                            {reviewPatch
                              ? "One input and three possible results."
                              : "The example below is the input for this check."}
                          </div>
                          <b>How to answer · What to write</b>
                          {instruction}
                          {output !== undefined && !p.prediction && (
                            <div>
                              <b>Required output</b>
                              <pre>{output}</pre>
                            </div>
                          )}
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
                            <p>
                              The call illustrates the interface. A script can
                              read the input and print the same result.
                            </p>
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
                              ? "Correct result · A, B or C"
                              : output !== undefined
                                ? "Your answer or program"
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
                            maxLength={output !== undefined ? 4400 : 220}
                            disabled={running}
                            language={
                              output !== undefined ? "python" : undefined
                            }
                            placeholder={
                              exercise?.type === "review"
                                ? "Case letter"
                                : output !== undefined
                                  ? "Write Python or enter the answer"
                                  : p.prediction
                                    ? "Type the result"
                                    : "Type the missing part"
                            }
                          />
                          {typed &&
                            !p.prediction &&
                            !typed.includes("\n") &&
                            !/\bprint\s*\(/.test(typed) && (
                              <div className="gap-preview">
                                <small>Preview with your edit</small>
                                <pre>
                                  {p.code.split(/____|⟦[^⟧]+⟧/)[0]}
                                  <mark>{typed}</mark>
                                  {p.code.split(/____|⟦[^⟧]+⟧/)[1]}
                                </pre>
                              </div>
                            )}
                          {diagnostic && <pre role="status">{diagnostic}</pre>}
                          {fail && !diagnostic && (
                            <div role="alert" className="warn">
                              <CircleAlert size={20} />
                              <span>
                                {answerDifference(p.answer, typed)}{" "}
                                {formatHint()}
                              </span>
                            </div>
                          )}
                          <button
                            className="primary"
                            disabled={running || !typed.trim()}
                          >
                            {running
                              ? "Running…"
                              : output !== undefined
                                ? "Check answer"
                                : reviewPatch
                                  ? "Check case"
                                  : p.prediction
                                    ? "Check prediction"
                                    : p.repair
                                      ? "Check repair"
                                      : "Check answer"}
                          </button>
                        </form>
                        {normal && node.si === 0 && <Grammar />}
                        {(!exam || fail) && (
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
                    {normal && (
                      <Teaching
                        l={l}
                        id={node.id}
                        log={log}
                        save={save}
                        go={go}
                        part={part}
                        setup={curriculum[node.si].lessons[0]}
                      />
                    )}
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

function Project({
  revision,
  node,
  finish,
  draft,
  update,
}: {
  revision: boolean;
  node: Node;
  finish: (v: any) => void;
  draft: any;
  update: (x: any) => void;
}) {
  const b = node.build!;
  const [form, set] = useState({
      url: "",
      progress: [] as number[],
      notes: "",
      checked: false,
      ...draft,
    }),
    [issue, error] = useState(""),
    [file, accept] = useState<Record<string, string> | null>(null);
  function change(k: string, v: any) {
    const f = { ...form, [k]: v };
    set(f);
    update(f);
  }
  async function checkFile(f?: File) {
    accept(null);
    error("");
    if (!f) return;
    try {
      if (f.size > 32000) throw Error();
      const data = JSON.parse(await f.text());
      if (!verifyProof(node, data)) throw Error();
      accept(
        Object.fromEntries(
          node
            .build!.files.filter((k) => data.files[k])
            .map((k) => [k, data.files[k]]),
        ),
      );
    } catch {
      teacherHint(
        "Run verify.py on the displayed input and import the new report from the same folder.",
      );
      error(
        "This report did not pass. Re-run verify.py for this project and import its stackuversity.json.",
      );
    }
  }
  return (
    <div className="split">
      <section className="card learn">
        <div className="tag">
          <Code2 />
          Build on your computer
        </div>
        {revision && (
          <p className="warn">
            A revised submission replaces the project record. It keeps your XP
            and requires a new independent review.
          </p>
        )}
        <h3>{b.tools}</h3>
        <p>{b.brief}</p>
        <h3>Optional project checklist</h3>
        <p>
          Work in 5–10 minute sessions. Choose one small change or one test at a
          time. Check off each milestone only when its evidence is ready. Your
          checklist saves between sessions.
        </p>
        <div className="milestones">
          {milestones(node).map((step, i) => (
            <label key={i}>
              <input
                type="checkbox"
                checked={form.progress.includes(i)}
                onChange={(e) =>
                  change(
                    "progress",
                    e.target.checked
                      ? [...form.progress, i]
                      : form.progress.filter((v: number) => v !== i),
                  )
                }
              />
              <span>
                <strong>
                  {
                    ["Start locally", "Build and observe", "Test and document"][
                      i
                    ]
                  }
                </strong>
                {step}
              </span>
            </label>
          ))}
        </div>
        <details className="steps">
          <summary>Tools and setup</summary>
          <p>
            Use a new project folder. Open it in your editor and choose
            Terminal, New Terminal. Look up setup steps in the subject
            walkthroughs if a tool is missing.
          </p>
          <small>Official guides and references</small>
          <Sources
            refs={[
              ...new Set(
                curriculum[node.si].lessons.flatMap((t) => [
                  t.refs[0],
                  ...((t as Lab).teaching?.workshop?.refs ?? []),
                ]),
              ),
            ]}
          />
        </details>
        <p>
          These files help a reviewer reproduce your work. Use distinct UTF-8
          files and synthetic records only.
        </p>
        <pre>{b.files.join("\n")}</pre>
        <h3>Acceptance checks</h3>
        <p>
          Read one line from standard input and print only the expected result.
          The verifier grades the single case below. For apps, use a test
          adapter that calls the real implementation.
        </p>
        <table>
          <thead>
            <tr>
              <th>Input</th>
              <th>Output</th>
            </tr>
          </thead>
          <tbody>
            {b.cases.slice(0, 1).map(([k, v]) => (
              <tr key={k}>
                <td>{k}</td>
                <td>{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="card learn">
        <div className="tag">Local verification</div>
        <p>
          Save the checker beside your files. Open a terminal in that folder.
          Run it with Python 3.10+ and replace the command after <code>--</code>{" "}
          with yours.
        </p>
        <button
          className="secondary"
          onClick={() => download("verify.py", verifier(node))}
        >
          <FileDown size={18} />
          Download verify.py
        </button>
        <pre>python verify.py -- {command(node)}</pre>
        <details className="steps">
          <summary>Optional full project checks</summary>
          <p>
            Check all {b.cases.length} examples and review the evidence files.
            This diagnostic does not change existing credit.
          </p>
          <button
            className="link"
            onClick={() => download("verify_all.py", verifier(node, true))}
          >
            Download verify_all.py
          </button>
          <pre>python verify_all.py -- {command(node)}</pre>
        </details>
        <details className="steps">
          <summary>Run a first case by hand</summary>
          <p>
            In your project folder, run <code>{command(node)}</code> and enter{" "}
            <code>{b.cases[0][0]}</code> as one line. Press Enter. Look for{" "}
            <code>{b.cases[0][1]}</code> alone on the output line.
          </p>
          <p>
            Check for extra prompts or a different value. Once the result
            matches, import the report from the same folder.
          </p>
        </details>
        <p>
          Use python3 or py instead of python if needed. The checker compares
          the result and fingerprints project files when present. It cannot
          assess originality or research quality.
        </p>
        <label className="file">
          <Upload />
          {file ? "Report verified" : "Import stackuversity.json"}
          <input
            type="file"
            accept=".json"
            onChange={(e) => checkFile(e.target.files?.[0])}
          />
        </label>
        {issue && <p className="warn">{issue}</p>}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (file) finish({ url: form.url, notes: form.notes, files: file });
          }}
        >
          <label>
            GitHub repository (optional)
            <input
              type="url"
              pattern="https://github\.com/.+"
              maxLength={320}
              value={form.url}
              placeholder="https://github.com/…"
              onChange={(e) => change("url", e.target.value)}
            />
          </label>
          <label>
            What did you build and how did you test it? (optional)
            <textarea
              maxLength={1000}
              value={form.notes}
              onChange={(e) => change("notes", e.target.value)}
              placeholder="Describe the results and one limitation."
            />
          </label>
          <label className="confirm">
            <input
              type="checkbox"
              checked={form.checked}
              onChange={(e) => change("checked", e.target.checked)}
            />{" "}
            I completed the brief, tested the actual implementation and reviewed
            the evidence.
          </label>
          <button disabled={!file} className="primary">
            {revision ? "Save revised project" : "Add to portfolio"}
          </button>
        </form>
      </section>
    </div>
  );
}
