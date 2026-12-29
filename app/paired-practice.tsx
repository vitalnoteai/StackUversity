import { OntologyPractice } from "./ontology-practice";
import { useState } from "react";
import { check, type Log } from "../course/engine";
import {
  type Entry,
  type Case,
  type Skill,
  type Warm,
  python,
} from "../course/stack";
import {
  judge,
  codeSpec,
  testSpec,
  warmSpec,
  observeSpec,
} from "../course/grader";
import { runNative, ext, fieldStarter } from "../course/native";
import Lab from "./lab";
import { Editor } from "./editor";
import { Snippet } from "./snippet";
import { practiceSkill } from "./practice-cases";
import { PracticeProject } from "./practice-project";
import table from "./practice-labs.json";

type Props = { n: Entry; log: Log; save: (key: string, value: any) => void };
const labs = table as unknown as Record<string, Case[]>;
const implementation = "def solve(x):\n    ";
const suite = "def test(candidate):\n    assert ";

// The first scripts have no input variables. Change the task itself so
// students cannot simply copy a printed string into the graded lesson.
const scripts: Record<string, [string, string?]> = {
  lab1: ["Write a script to display Roster open on one line."],
  lab3: [
    "Print Checked on the first line and Shift closed on the next. Run both instructions together.",
  ],
  lab4: [
    "Fix the capitalization and quotation mistakes. Keep the final comment outside the message. Display Bay #3?",
    'Print("Bay #3?)  # second label',
  ],
  lab5: [
    "Three boxes each hold four masks and one spare. Calculate and display the total using parentheses.",
  ],
  lab7: [
    "Repair both faults. Print Launch and then the result of dividing 25 by 5. Keep division in the expression.",
    'print("Launch"\nprint(25 / 0)',
  ],
  lab8: [
    "Show Unit North on line one. Calculate and display how many spaces remain from 21 staffed, 7 occupied and 3 blocked on the next line.",
  ],
};
export function practiceWarm(w: Warm): Warm {
  const [task = w.task, starter = w.starter] = scripts[w.key] ?? [];
  const hint =
    w.key === "lab1"
      ? "Check the capital R, the space between words and the paired quotation marks."
      : w.key === "lab5"
        ? "Calculate the contents of one box before multiplying by the number of boxes."
        : w.hint;
  return { ...w, task, starter, hint, tests: labs[w.key] };
}

function Inputs({
  rows,
  show = python,
  expected = true,
}: {
  rows: Case[];
  show?: (v: any) => string;
  expected?: boolean;
}) {
  return (
    <div className="fixtures">
      {rows.map(([input, want], i) => (
        <div key={i}>
          <small>Practice input</small>
          <code>{show(input)}</code>
          {expected && (
            <>
              <small>Expected result</small>
              <code>{show(want)}</code>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

type Draft = Record<string, string>;
function PracticeSkill({
  s,
  part,
  draft,
  write,
  start,
}: {
  s: Skill;
  part: Entry["part"];
  draft: Draft;
  write: (key: string, text: string) => void;
  start?: string;
}) {
  const [note, feedback] = useState("");
  const indices = s.tests.map((_, i) => i);
  if (part === "trace")
    return (
      <>
        <h2>Predict what Python displays</h2>
        <Snippet text={s.demo} />
        <form
          onSubmit={(e) => {
            e.preventDefault();
            feedback(
              check(draft.text || "", s.out)
                ? "That matches this example."
                : "Trace each assignment again. Check the final value and how Python displays its type.",
            );
          }}
        >
          <label>
            Program output
            <input
              value={draft.text ?? ""}
              maxLength={280}
              onChange={(e) => {
                feedback("");
                write("text", e.target.value);
              }}
            />
          </label>
          <button className="primary" disabled={!draft.text?.trim()}>
            Check prediction
          </button>
        </form>
        {note && <p role="status">{note}</p>}
      </>
    );
  if (part === "break")
    return (
      <>
        <h2>Find the defect</h2>
        <p>{s.task}</p>
        <Snippet text={s.bad} />
        <p>Which call produces a result that disagrees with the requirement?</p>
        <div className="choices">
          {s.tests.map(([x, y], i) => (
            <button
              key={i}
              aria-pressed={draft.answer === String(i)}
              onClick={() => write("answer", String(i))}
            >
              <code>solve({python(x)})</code>
              <small>Expected {python(y)}</small>
            </button>
          ))}
        </div>
        {draft.answer !== undefined && (
          <p role="status">
            {s.wrong.includes(Number(draft.answer))
              ? "Correct. This case exposes the fault."
              : "The code still works on this case. Follow the operations on a different input."}
          </p>
        )}
      </>
    );
  if (part === "implement")
    return (
      <>
        <h2>Implement solve(x)</h2>
        <p>{s.task}</p>
        <Inputs rows={s.tests} />
        <Lab
          filename="practice.py"
          code={implementation}
          draft={draft.code}
          write={(v) => write("code", v)}
          judge={(v) => judge(v, codeSpec(s))}
        />
      </>
    );
  const field = part === "field";
  const source = draft.code ?? start ?? implementation;
  return (
    <>
      <h2>
        {field ? "Verify your implementation" : "Write a regression test"}
      </h2>
      <p>{s.task}</p>
      {field && (
        <>
          <p>
            Use your practice implementation or enter one here. Predict the
            return value as a Python literal before you check it.
          </p>
          <Editor
            label="Practice implementation"
            rows={6}
            maxLength={4400}
            value={source}
            write={(v) => write("code", v)}
            language="python"
          />
          <Snippet text={"solve(" + python(s.tests.at(-1)![0]) + ")"} />
          <Lab
            key={"prediction" + source}
            mode="prediction"
            filename="prediction.py"
            code=""
            draft={draft.prediction}
            write={(v) => write("prediction", v)}
            judge={(v) => judge(v, observeSpec(s, source))}
          />
        </>
      )}
      <details>
        <summary>Inspect the faulty version</summary>
        <Snippet text={s.bad} />
      </details>
      <p>
        Write assertions inside test(candidate). Call candidate with at least
        two of these inputs. Accept the specified behavior
        {field ? " and your working implementation" : ""} and catch the defect.
      </p>
      <Inputs rows={field ? s.tests.slice(0, 2) : s.tests} />
      {field && <Inputs rows={s.tests.slice(2)} expected={false} />}
      <Lab
        key={"suite" + source}
        filename="checks.py"
        code={suite}
        draft={draft.script}
        write={(v) => write("script", v)}
        judge={(v) =>
          judge(v, {
            ...testSpec(s, indices),
            saved: field ? source : undefined,
          })
        }
      />
      {field && (
        <>
          <h3>Record the experiment</h3>
          {[
            "Artifact or file path",
            "Command or action",
            "Observed result before and after the change",
            "Remaining risk",
          ].map((label, i) => (
            <label key={i}>
              {label}
              <textarea
                rows={2}
                maxLength={500}
                value={draft["evidence" + i] ?? ""}
                onChange={(e) => write("evidence" + i, e.target.value)}
              />
            </label>
          ))}
        </>
      )}
    </>
  );
}
export function PairedPractice({ n, log, save }: Props) {
  const key = "draft.practice." + n.id;
  const [draft, edit] = useState<Draft>(log[key]?.value ?? {});
  function write(k: string, v: string) {
    const next = { ...draft, [k]: v };
    edit(next);
    save(key, next);
  }
  if (n.skill)
    return (
      <PracticeSkill
        s={practiceSkill(n.skill)}
        part={n.part}
        draft={draft}
        write={write}
        start={log[key.replace(/-field$/, "-implement")]?.value?.code}
      />
    );
  if (n.warm) {
    const w = practiceWarm(n.warm),
      [input, want] = w.tests[0];
    return (
      <>
        <h2>
          {w.starter ? "Repair the starter code" : "Write a complete program"}
        </h2>
        <p>{w.task}</p>
        {Object.keys(input).length > 0 && (
          <>
            <h3>Provided before your code runs</h3>
            <Snippet
              text={Object.entries(input)
                .map(([k, v]) =>
                  k === "file_contents"
                    ? "# roster.txt contains " + python(v)
                    : k + " = " + python(v),
                )
                .join("\n")}
            />
          </>
        )}
        <div className="py-output">
          <small>Required display</small>
          <pre>{want}</pre>
        </div>
        <Lab
          filename="practice.py"
          code={w.starter}
          draft={draft.code}
          write={(v) => write("code", v)}
          judge={(v) => judge(v, warmSpec(w))}
        />
      </>
    );
  }
  if (n.native) {
    const a = n.native,
      tests = labs[a.key];
    return (
      <>
        <h2>
          {a.lang} · {a.title}
        </h2>
        <p>{a.task}</p>
        {a.schema && <pre>{a.schema}</pre>}
        <p>
          {a.lang === "SQL"
            ? "Write a SELECT or WITH query for the temporary tables."
            : a.advanced
              ? "Repair the supplied function and run it on this practice input."
              : "Write solve(x) and return the result."}
        </p>
        <Inputs
          rows={tests}
          show={a.lang === "Python" ? python : JSON.stringify}
        />
        <Lab
          filename={"practice." + ext(a)}
          engine={a.lang}
          code={fieldStarter(a)}
          draft={draft.code}
          write={(v) => write("code", v)}
          judge={(v) => runNative(a, v, tests)}
        />
      </>
    );
  }
  if (n.practical) {
    const p = { ...n.practical, tests: labs["p" + n.practical.s] };
    return (
      <>
        <h2>{p.title}</h2>
        <p>{p.task}</p>
        <p>Implement solve(x) and return the result for this input.</p>
        <Inputs rows={p.tests} />
        <Lab
          filename="practice.py"
          code={implementation}
          draft={draft.code}
          write={(v) => write("code", v)}
          judge={(v) => judge(v, codeSpec(p))}
        />
      </>
    );
  }
  if (n.ontology) return <OntologyPractice n={n} log={log} save={save} />;
  return <PracticeProject n={n} log={log} save={save} />;
}
