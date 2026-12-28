import { toolUnits } from "../tools.ts";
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
    const originalChapter = entries[0].si === 0 ? ch - 3 : ch - toolUnits(entries[0].si + 1).length;
    const first = entries[(originalChapter + entries[0].si) % entries.length];
    const s = first.skill!;
    const which = examples(s, variant);
    const letter = "ABC"[which.findIndex((i) => s.wrong.includes(i))];
    const comments = which.map((i, j) => {
      const [x, y] = s.tests[i];
      return (
        "# " +
        "ABC"[j] +
        ". solve(" +
        python(x) +
        ") should return " +
        python(y)
      );
    });
    return {
      application: {
        type: "review",
        origin: first.id,
        answer: letter + "¬" + letter.toLowerCase(),
      },
      title: "Chapter " + ch + " · " + s.title,
      refs: s.refs,
      why: s.why,
      er: s.er,
      demo: s.demo,
      task: "Which requirement does this code break? Enter A, B or C. Only one of the three calls disagrees with the stated result.",
      code: s.bad + "\n\n" + comments.join("\n"),
      hint: s.hint,
    };
  });
}
// Each stage assessment traces the learner's submitted modules. Use the
// reference and passed input only for an earlier credit with missing files.
export function traceStage(course: Subject[], stage: number): Lab[] {
  const row = (stage * 5 + 7) % data.shifts.length;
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
        application: { type: "trace", origin: l.id, answer, line },
        title: "Harbor · " + sub.project.title,
        refs: sub.lessons[0].refs,
        task:
          "For “" +
          data.shifts[row].name +
          "”, what value will be stored as " +
          l.key +
          "? Read the module below. Enter the printed result without quotes.",
        code: "state = " + python(state) + "\nprint(solve(connect(state)))",
        why: l.instructions,
        er: "Follow the same record through both handoffs. A correct observation can produce a wrong result if the receiver reads it in a different unit.",
        demo: "line = connect(state)\nresult = solve(line)",
        hint: "Write down the line connect returns first. Pass that exact text to solve, checking delimiters and the order of the fields.",
      };
    });
}
