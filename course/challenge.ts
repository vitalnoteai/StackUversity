import { expand, problem, type Lab } from "./engine.ts";
import { answerTarget } from "./answer-runner.ts";
import observations from "./observations.json" with { type: "json" };
import { primerGoals, editSpec } from "./primer-grader.ts";

type Observation = { question: string; answer: string; goal?: string };
const questions: Record<string, Observation> = {
  ...observations,
  "Save a running log": {
    question: "What is the name of the file receiving this entry?",
    answer: "bay.txt",
  },
  "React components": {
    question: "What text does the caller want the badge to display?",
    answer: "bay",
  },
  "Pipeline dependencies": {
    question: "Which task must finish before publishing can begin?",
    answer: "validate_bay",
  },
  "Knowledge graphs": {
    question:
      "Which device does this query start from? Give its local name without the prefix.",
    answer: "device3",
    goal: "Which variable should connect the two patterns? Use the same name for the room in both patterns.",
  },
};

// Only regular lessons use these paired questions. A review or exam has
// its own scheduled example and must keep its original question bank.
export function lessonPart(l: Lab, part: number) {
  const base = problem(l, 0);
  const entry = questions[l.title];
  if (l.primer) {
    const b = l.primer;
    const { question, result, goal, clue } = primerGoals(b);
    const output = part === 0 ? result : (editSpec(b).tests[0][1] as string);
    return {
      code: b.starter,
      task: part === 0 ? question : goal,
      answer: output,
      prediction: true,
      repair: false,
      output,
      hint: part === 0 ? clue : b.hint,
    };
  }
  if (entry) {
    if (part === 0)
      return {
        ...base,
        prediction: true,
        task: entry.question,
        answer: entry.answer,
        output: entry.answer,
        hint: "Look at the values in the example. Which ones matter to this question before you solve the whole problem?",
      };
    return {
      ...base,
      task: entry.goal ?? base.task,
      output: answerTarget(l, 0),
      hint: l.hint,
    };
  }
  // Command and vocabulary exercises have no computed result. Ask about
  // two parts of the same example without showing the second answer early.
  const src = expand(l.code, 0);
  const slots = [...src.matchAll(/«([^»]+)»/g)].map((m) => m[1]);
  let index = 0;
  const code = src.replace(/«([^»]+)»/g, (_, token) => {
    const i = index++;
    return i === part ? "____" : i === 1 ? "…" : token.split("¬")[0];
  });
  return {
    ...base,
    code,
    answer: slots[part],
    output: undefined,
    hint: l.hint,
  };
}
