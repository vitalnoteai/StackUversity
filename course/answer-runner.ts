import type { Lab } from "./engine.ts";
import { expand } from "./engine.ts";
import { judge } from "./grader.ts";
import { python } from "./journey/cases.ts";
import { javascriptOutput } from "./output.ts";

// Use the result for the displayed example, independently of whether its
// teaching demo can run here (some demos require external tools).
export function answerTarget(lesson: Lab, variant: number) {
  const pair = lesson.application?.example;
  if (pair) return typeof pair[1] === "string" ? pair[1] : python(pair[1]);
  return expand(lesson.code, variant).split("⇒")[1];
}

// All generated programs go to disposable lab workers. Never evaluate an
// answer in the page. A replacement runs in the instructor's original snippet.
export function answerProgram(
  lesson: Lab,
  question: string,
  source: string,
  target: string | undefined,
  inputs: Record<string, unknown> = {},
) {
  // Concept questions have a set of valid terms, not a program output
  // fixture. Capture stdout once and use the same comparison as typed terms.
  const report =
    target === undefined
      ? "self.postMessage(actual);"
      : `
    ${javascriptOutput}
    const expected = ${JSON.stringify(target)};
    self.postMessage(sameOutput(expected, actual) ? "PASS" :
      "Result differs · Actual " + JSON.stringify(actual));
  `;
  if (
    /^\s*(?:SELECT\b(?!\s*[=.])|VALUES\s*\()/i.test(source) ||
    /^\s*WITH\b[\s\S]*?\bAS\s*\(/i.test(source)
  ) {
    return {
      engine: "SQL" as const,
      program: `self.onmessage = async ({data}) => {
        try {
          const sql = await initSqlJs({wasmBinary:new Uint8Array(data.bytes[0])});
          const db = new sql.Database();
          const rows = db.exec(${JSON.stringify(source)}).flatMap(t=>t.values);
          db.close();
          const actual = rows.map(row=>row.join(" ")).join("\\n");
          ${report}
        } catch (error) { self.postMessage("SQL error. " + error.message) }
      }`,
    };
  }
  if (
    /\bconsole\s*\.\s*log\s*\(/.test(source) &&
    !/^\s*(?:print\s*\(|def |from |import )/.test(source)
  ) {
    return {
      engine: "JavaScript" as const,
      program: `self.onmessage = async () => {
        try {
          const lines = [];
          await (async function(console) {
            {
            ${source}
            }
          })({log:(...args)=>lines.push(args.join(" ")),warn(){},error(){}});
          const actual = lines.join("\\n");
          ${report}
        } catch (error) { self.postMessage(error.name + ": " + error.message) }
      }`,
    };
  }
  const match = /^# (\w+\.txt) contains (\d+) lines\b/.exec(question);
  const example = lesson.application?.example;
  return {
    engine: "Python" as const,
    program: judge(
      source,
      {
        mode: example ? "code" : "warm",
        tests: [example ?? [inputs, target ?? ""]],
        hint: lesson.hint,
        ...(match
          ? {
              fixture: {
                name: match[1],
                contents: "line\n".repeat(Number(match[2])),
              },
            }
          : {}),
      },
      target === undefined,
    ),
  };
}
