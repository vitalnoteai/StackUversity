import type { Lab, Subject } from "../engine.ts";
import type { Entry } from "../stack.ts";
import { examples, python } from "./cases.ts";
import data from "./connections.json" with { type: "json" };

// Preserve the positions of in-progress foundation questions. Append one
// applied review per chapter containing a programming workshop.
export function reviewChapters(own: Entry[], variant = 2): Lab[] {
  const groups = new Map<number, Entry[]>();
  const ontology: [number, Entry[]][] = [];
  for (const entry of own) {
    if (entry.part !== "implement") continue;
    const ch = entry.flow!.chapter;
    if (entry.skill?.key.startsWith("onto-")) {
      ontology.push([ch, [entry]]);
      continue;
    }
    if (!groups.has(ch)) groups.set(ch, []);
    groups.get(ch)!.push(entry);
  }
  return [...groups, ...ontology].map(([ch, entries]) => {
    const originalChapter = entries[0].si === 0 ? ch - 3 : ch;
    const first = entries[(originalChapter + entries[0].si) % entries.length];
    const s = first.skill!;
    const which = examples(s, variant);
    // Reuse the original answer position so an in-progress review retains
    // its letter. All three options now refer to one input.
    const slot = which.findIndex((i) => s.wrong.includes(i));
    const letter = "ABC"[slot];
    const [input, expected] = s.tests[which[slot]];
    const correct = python(expected);
    const alternatives = new Set([
      ...which.map((i) => python(s.tests[i][1])),
      ...s.tests.map(([, result]) => python(result)),
      "None",
    ]);
    alternatives.delete(correct);
    const choices = Array.from(alternatives).slice(0, 2);
    choices.splice(slot, 0, correct);
    const comments = choices.map((value, i) => "# " + "ABC"[i] + ". " + value);
    return {
      application: {
        type: "review",
        origin: first.id,
        answer: letter + "¬" + letter.toLowerCase(),
        example: [input, expected],
      },
      title: "Chapter " + ch + " · " + s.title,
      refs: s.refs,
      why: s.why,
      er: s.er,
      demo: s.demo,
      task:
        s.task +
        " The implementation below has a bug. Which result should a corrected solve(x) produce for the supplied input? Enter A, B or C.",
      code: s.bad + "\n\nx = " + python(input) + "\n" + comments.join("\n"),
      hint: s.hint,
    };
  });
}
// Each stage assessment traces the learner's submitted modules. Use the
// reference and passed input only for an earlier credit with missing files.
export function traceStage(course: Subject[], stage: number): Lab[] {
  const row = 0;
  return course
    .filter((s) => s.stage === stage)
    .map((sub) => {
      const l = data.links.find((a) => a.id === sub.id + "-project-0")!;
      const state = Object.fromEntries(
        l.needs.map((k) => [
          k,
          data.links.find((v) => v.key === k)?.cases[row]?.[1] ??
            (data.shifts[row].state as Record<string, string>)[k],
        ]),
      );
      const [line, answer] = l.cases[row];
      return {
        application: {
          type: "trace",
          origin: l.id,
          answer,
          line,
          example: [line, answer],
        },
        title: "Harbor · " + sub.project.title,
        refs: sub.lessons[0].refs,
        task:
          "For “" +
          data.shifts[row].name +
          "”, what value will be stored as " +
          l.key +
          "? Trace the reference call below. A program can also print its result directly.",
        code: "state = " + python(state) + "\nprint(solve(connect(state)))",
        why: l.instructions,
        er: "Follow the same record through both handoffs. A correct observation can produce a wrong result if the receiver reads it in a different unit.",
        demo: "line = connect(state)\nresult = solve(line)",
        hint: "Trace the handoff first, then follow that input through the main program.",
      };
    });
}
