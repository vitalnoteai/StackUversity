import type { Objective } from "./program.ts";
import { guide } from "./guide.ts";
import { incident } from "./labs.ts";
import { inputs } from "./simulator.ts";
import { same, correctAnswer } from "./sequence.ts";
import choices from "./practice-choices.json" with { type: "json" };
import questions from "./practice-questions.json" with { type: "json" };

// Parallel prompts use the same typed response as the placement checks.
// Explanations describe the method so they also work as hints in Learn.
export const warmups: Record<string, [string, string, string][]> = {
  files: [
    [
      "Your editor saved rounds.py.txt. Correct the filename, keeping the stem rounds.",
      "rounds.py",
      "Look at the suffix after the final dot. A text editor can append its own extension.",
    ],
    [
      "You are inside Harbor/logs. Enter the single character that names this directory.",
      ".",
      "Resolve relative paths from the current folder. A single dot refers to that folder.",
    ],
    [
      "The interpreter finds rounds.py but reports Python 2 when the script needs Python 3. Check directory or version first?",
      "version",
      "The version command runs the interpreter without opening a script.",
    ],
    [
      "You ran python3 -m venv .sandbox. Type the private environment directory, including the leading dot.",
      ".sandbox",
      "The directory follows venv. A path to its interpreter specifies which environment runs the module.",
    ],
  ],
  shell: [
    [
      "Change into Red Oak using cd and double quotes.",
      'cd "Red Oak"',
      "Quotes keep the space inside one path.",
    ],
    [
      "Type the single symbol to redirect a command’s output into a file, replacing its contents.",
      ">",
      "Redirection writes to a file. A pipe passes output to another command.",
    ],
    [
      "Enter the Bash assignment for limit 30.",
      "limit=30",
      "Put the variable name on the left of the equals sign with no spaces.",
    ],
  ],
  git: [
    [
      "Stage only log.txt.",
      "git add log.txt",
      "Name just the file you want. Staging takes a snapshot at that point.",
    ],
    [
      "After editing a staged file, enter the Git command that previews only the unstaged edits.",
      "git diff",
      "The default comparison is between the working tree and the index.",
    ],
    [
      "Switch to the existing branch named demo.",
      "git switch demo",
      "Only request branch creation when you need a new name.",
    ],
  ],
  sql: [
    [
      "Complete WHERE state = ... with the quoted text ready, without a semicolon.",
      "'ready'",
      "Single quotes mark a string literal. A bare name can refer to a column.",
    ],
    [
      "For qty NULL, 5, NULL enter COUNT(qty).",
      "1",
      "Missing entries do not contribute to the column count.",
    ],
    [
      "Write the predicate for missing cost using uppercase SQL keywords.",
      "cost IS NULL",
      "A missing value needs a special predicate instead of an equality test.",
    ],
  ],
  js: [
    [
      "For const names = ['Bay', 'Park'], enter the value of names[0] without quotes.",
      "Bay",
      "An array starts at index zero.",
    ],
    [
      "Enter true or false for 8 === 8.",
      "true",
      "Compare the type and value of both operands.",
    ],
    [
      "For [4, 8].map(x => x * 2), enter the resulting array without spaces.",
      "[8,16]",
      "Apply the arrow function to each original value in order.",
    ],
  ],
  ts: [
    [
      "Which type replaces the question mark in const label: ? = 'open'?",
      "string",
      "Look at the value after the equals sign. Quotes make a text value.",
    ],
    [
      "Complete number | ... to allow the value of a missing optional property.",
      "undefined",
      "A union permits either member. Think about reading an absent property.",
    ],
    [
      "Enter yes or no. Does calling Number('8') convert the text to a number at runtime?",
      "yes",
      "Calling a conversion function runs code. A type assertion changes only the compiler’s view.",
    ],
  ],
};

export function firstRun(o: Objective) {
  const [prompt, answer] = (questions as Record<string, string[]>)[o.id];
  function matches(value: string) {
    const raw = value.trim();
    // The SQL lesson accepts aliases and optional statement terminators.
    if (o.id === "t04-06")
      return (
        /\bfrom\s+visits\b/i.test(raw) &&
        correctAnswer(o, raw.replace(/\bfrom\s+visits\b/i, "FROM jobs"))
      );
    if (o.id === "t02-08") return /^int\s+y\s*=\s*8\s*;$/.test(raw);
    if (o.id === "x01-06") {
      try {
        return JSON.stringify(JSON.parse(raw)) === answer;
      } catch {
        return false;
      }
    }
    if (o.id === "t05-08" && raw === "git lfs track '*.png'") return true;
    return same(answer, raw, /^t0[126]-/.test(o.id));
  }
  return { prompt, matches };
}

// Tool cards predict a new result. Method cards use the independent
// assignment as context and trace the final step instead of the middle one.
export function walkthrough(o: Objective) {
  const [prompt, result, other] =
    (choices as Record<string, string[]>)[o.id] || [];
  const steps = guide(o).steps;
  const options = o.right ? [result, other] : [...steps];
  const offset = (o.area + o.id.charCodeAt(o.id.length - 1)) % options.length;
  return {
    prompt: o.right ? prompt : o.task,
    question: o.right ? "" : "Which step finishes this method?",
    options: [...options.slice(offset), ...options.slice(0, offset)],
    result: o.right ? result : steps[2],
  };
}

// Use the challenge's own model, variant, rule and field names. Exclude both
// current and earlier graded inputs, including cases in a resumed draft.
export function practiceCases(o: Objective) {
  const fixed = [0, 1].flatMap((i) => [incident(o, i), incident(o, i, true)]);
  const examples: ReturnType<typeof incident>[] = [];
  for (const mode of inputs.mode) {
    const lab = incident(o, mode);
    // These two models have fixed fixtures independent of simulator controls.
    if (lab.title === "Replay a bitwise testbench") {
      const b = mode ? 3 : 2;
      examples.push({
        ...lab,
        input: "A=11 B=" + b.toString(2).padStart(2, "0"),
        expected: {
          and: (3 & b).toString(2).padStart(2, "0"),
          xor: (3 ^ b).toString(2).padStart(2, "0"),
        },
      });
      continue;
    }
    if (lab.title === "Minimize the handoff") {
      const remove = mode ? "address" : "name";
      examples.push({
        ...lab,
        input:
          "Columns category, count and " +
          remove +
          ". Approval " +
          (mode ? "granted." : "pending."),
        expected: { remove, aggregate: mode ? "send" : "hold" },
      });
      continue;
    }
    const candidates = inputs.b.flatMap((b) =>
      inputs.n.map((n) => incident(o, mode, false, { n, b })),
    );
    const fresh = candidates.filter(
      (c) =>
        !fixed.some((v) => c.input === v.input) &&
        !examples.some(
          (v) =>
            c.input === v.input ||
            JSON.stringify(c.expected) === JSON.stringify(v.expected),
        ),
    );
    // A binary decision can repeat even for a new input. Prefer a fresh
    // outcome whenever the model allows it.
    examples.push(
      fresh.find(
        (c) =>
          !fixed.some(
            (v) => JSON.stringify(c.expected) === JSON.stringify(v.expected),
          ),
      ) ?? fresh[0],
    );
  }
  return examples;
}
