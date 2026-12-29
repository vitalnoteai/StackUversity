import { useState } from "react";
import type { Lab, Log, Node } from "../course/engine";
import { type Skill, python } from "../course/stack";
import { gap, predict, practicePair, type Drill } from "../course/practice";
import {
  findProject,
  inputsAt,
  moduleFor,
  shifts,
} from "../course/journey/system";
import samples from "../course/solutions.json";
import studio from "../course/studio.json";
import { practiceSkill } from "./practice-cases";
import { PracticeQuestion } from "./practice-questions";
import { Snippet } from "./snippet";

// Only the subject exam uses these extra questions. The original 24
// grammar lessons keep their own sandbox and exercises.
const grammarReview: Record<string, Drill> = {
  pairs: gap("Close the display call.", 'print("Platform 11"«)»'),
  spaces: predict('print( "Line  12" )⇒Line  12'),
  types: predict('print("12" + "3")⇒123'),
  keywords: predict('line_12 = "for Oak"\nprint(line_12)⇒for Oak'),
  colon: gap(
    "Complete the header for the indented block.",
    'if 14 > 10«:»\n    print("Late")',
  ),
  indent: predict('if False:\n    print("Late")\nprint("Listed")⇒Listed'),
  dot: predict('stop = "Green lane"\nprint(stop.upper())⇒GREEN LANE'),
  return: predict("def double(n):\n    return n * 2\nprint(double(12))⇒24"),
};

const skills = new Map(
  (studio as unknown as Skill[]).map((s) => [
    s.s + "-" + s.key + "-implement",
    s,
  ]),
);

export function examExample(l: Lab, log: Log): Drill & { source?: string } {
  const a = l.application;
  if (!a) return l.primer ? grammarReview[l.primer.key] : practicePair(l)[0];
  if (a.type === "review") {
    const s = practiceSkill(skills.get(a.origin)!);
    const [wrong] = s.wrong;
    const choices = s.tests.map(
      ([x, y], i) =>
        "# " +
        "ABC"[i] +
        ". solve(" +
        python(x) +
        ") should return " +
        python(y),
    );
    const letter = "ABC"[wrong];
    return {
      mode: "review",
      task: "Which call fails its stated requirement? Enter A, B or C.",
      code: s.bad + "\n\n" + choices.join("\n"),
      answer: letter + "¬" + letter.toLowerCase(),
    };
  }

  // Practice a different handoff against the same submitted module. Earlier
  // credits may only have a single file, in which case supply the input line.
  const link = moduleFor(a.origin)!;
  const index = link.cases.findIndex(
    ([line, out]) => line !== a.line && out !== a.answer,
  );
  const [line, answer] = link.cases[index];
  const files = findProject(a.origin, log)?.files;
  const solve =
    files?.["main.py"] || samples.find((s) => s.id === a.origin)!.source;
  const connect = files?.["connect.py"];
  return {
    mode: "prediction",
    task:
      "Trace “" +
      shifts[index].name +
      "”. What does this module print for " +
      link.key +
      "?",
    code: connect
      ? "state = " +
        python(inputsAt(a.origin, index)) +
        "\nprint(solve(connect(state)))"
      : "print(solve(" + python(line) + "))",
    answer,
    source: connect ? connect + "\n\n" + solve : solve,
  };
}

export function ExamPractice({
  node,
  log,
  save,
}: {
  node: Node;
  log: Log;
  save: (key: string, value: any) => void;
}) {
  const key = "draft.drill." + node.id;
  const old = log[key]?.value;
  const [index, set] = useState<number>(
    Number.isInteger(old) && node.tests[old] ? old : 0,
  );
  const lesson = node.tests[index];
  const item = examExample(lesson, log);
  function go(i: number) {
    set(i);
    save(key, i);
  }
  return (
    <>
      <label className="study-topic">
        Practice question {index + 1} of {node.tests.length}
        <select
          value={index}
          onChange={(e) => go(Number(e.currentTarget.value))}
        >
          {node.tests.map((l, i) => (
            <option key={i} value={i}>
              {i + 1} · {l.title}
            </option>
          ))}
        </select>
      </label>
      {item.source && (
        <details className="steps">
          <summary>Read the module</summary>
          <Snippet text={item.source} />
        </details>
      )}
      <PracticeQuestion
        key={index}
        item={item}
        exact={!!lesson.primer}
        id={node.id + "-" + index}
        log={log}
        save={save}
        next={index + 1 < node.tests.length ? () => go(index + 1) : undefined}
      />
    </>
  );
}
