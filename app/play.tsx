"use client";
import { type ComponentProps, useState } from "react";
import { Code2, FileDown, Upload } from "lucide-react";
import { CoreChallenge } from "./core-challenge";
import { PracticePlayground } from "./practice-playground";
import { ExamPractice } from "./exam-practice";
import curriculum from "../course/content.json";
import { type Node, type Log, type Lab, verifyProof } from "../course/engine";
import { milestones } from "../course/milestones";
import { command } from "../course/build-start";
import { verifier } from "../course/verifier";
import { Teaching, Sources } from "./teaching";
import { findProject } from "../course/journey/system";
import samplePrograms from "../course/solutions.json";
import { download } from "./download";
import { Play as LessonPlayer } from "./lesson-player";
export { Guide } from "./lesson-player";
export { download };

// Keep the old projects, solutions and exam library on the archive route.
export const archive = {
  ExamStudy,
  Project,
  CoreChallenge,
  curriculum,
  findProject,
  samplePrograms,
};
export function Play(
  props: Omit<ComponentProps<typeof LessonPlayer>, "archive">,
) {
  return <LessonPlayer {...props} archive={archive} />;
}

// The topic library and the ungraded parallel exam keep separate bookmarks.
function ExamStudy({
  node,
  log,
  save,
  part,
  go,
}: {
  node: Node;
  log: Log;
  save: (key: string, value: any) => void;
  part: 0 | 1;
  go: (step: number) => void;
}) {
  const courses =
    node.kind === "final"
      ? curriculum.slice(0, node.si + 1)
      : [curriculum[node.si]];
  const topics = courses.flatMap((s) =>
    s.lessons.map((lesson, i) => ({ subject: s, lesson, i })),
  );
  const key = "draft.topic." + node.id;
  const saved = log[key]?.value;
  const index =
    Number.isInteger(saved) && topics[saved] ? saved : topics.length - 1;
  const { subject, lesson, i } = topics[index];
  const id = [node.id, "study", subject.id, i].join("-");
  const topicsMenu = (
    <label className="study-topic">
      Review a topic before the exam
      <select
        value={index}
        onChange={(e) => save(key, Number(e.currentTarget.value))}
      >
        {topics.map((item, k) => (
          <option key={k} value={k}>
            {item.subject.name} · {item.lesson.title}
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <>
      {part === 0 && topicsMenu}
      <Teaching
        key={id}
        practice={
          <>
            {topicsMenu}
            <PracticePlayground
              key={id}
              id={id}
              l={lesson}
              log={log}
              save={save}
            />
            <details className="steps">
              <summary>Optional exam rehearsal</summary>
              <ExamPractice node={node} log={log} save={save} />
            </details>
          </>
        }
        id={id}
        l={lesson}
        log={log}
        save={save}
        part={part}
        go={go}
        setup={subject.lessons[0]}
      />
    </>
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
        Object.fromEntries(node.build!.files.map((k) => [k, data.files[k]])),
      );
    } catch {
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
        <h3>Build in three steps</h3>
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
            Terminal, New Terminal. Open Practice in the subject’s first lesson
            for setup help.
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
          Include these files at the project root with at least 20 bytes of
          content each. Use distinct UTF-8 files and synthetic records only.
          Give each Markdown document at least 20 words. Include working code
          cells in notebooks, headers and data in CSVs, and unified patches in
          diff files.
        </p>
        <pre>{b.files.join("\n")}</pre>
        <h3>Acceptance checks</h3>
        <p>
          Read one line from standard input and print only the expected result.
          The verifier runs {b.cases.length} cases, including these examples.
          For apps, use a test adapter that calls the real implementation.
        </p>
        <table>
          <thead>
            <tr>
              <th>Input</th>
              <th>Output</th>
            </tr>
          </thead>
          <tbody>
            {b.cases.slice(0, node.si === 21 ? 4 : 3).map(([k, v]) => (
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
          <summary>Run a first case by hand</summary>
          <p>
            In your project folder, run <code>{command(node)}</code> and enter{" "}
            <code>{b.cases[0][0]}</code> as one line. Press Enter. Look for{" "}
            <code>{b.cases[0][1]}</code> alone on the output line.
          </p>
          <p>
            The verifier repeats this for every case. A mismatch identifies a
            case to inspect. Check for extra prompts, spaces, rounding and old
            state between runs. After all checks pass, import the new report
            from the same folder.
          </p>
        </details>
        <p>
          Use python3 or py instead of python if needed. The checker compares
          outputs and fingerprints required files. It cannot assess originality
          or research quality.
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
            if (
              file &&
              form.progress.length === 3 &&
              form.checked &&
              form.notes.trim().length >= 30
            )
              finish({ url: form.url, notes: form.notes, files: file });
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
            What did you build and how did you test it?
            <textarea
              minLength={30}
              maxLength={1000}
              required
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
          <button
            disabled={
              !file ||
              form.progress.length < 3 ||
              !form.checked ||
              form.notes.trim().length < 30
            }
            className="primary"
          >
            {revision ? "Save revised project" : "Add to portfolio"}
          </button>
        </form>
      </section>
    </div>
  );
}
