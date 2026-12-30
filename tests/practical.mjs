// Only the repository's authored fixtures are run here. Never import submissions.
import assert from "node:assert/strict";
import fs from "node:fs";
import { JSDOM, VirtualConsole } from "jsdom";
import { loadPyodide } from "pyodide";
import * as graphModule from "graphql";
import initSqlJs from "sql.js";
import * as dbModule from "@electric-sql/pglite";
import { compile } from "../course/practical/compiler.ts";
import {
  correct,
  example,
  inspectPanel,
  tools,
} from "../course/practical/model.ts";
import {
  success,
  workerProgram,
  pageProgram,
} from "../course/practical/run.ts";

const read = (path) => fs.readFileSync(path, "utf8");
const selected = process.argv.slice(2);
const names = selected.length
  ? selected
  : fs
      .readdirSync("tests/practical")
      .filter((n) => n.endsWith(".json"))
      .map((n) => n.slice(0, -5));
let python, sql;
let n = 0,
  checks = 0,
  errors = 0;
const library = read("node_modules/typescript/lib/lib.es5.d.ts");
const runtime = read("public/engines/lesson-ui.js");
async function run(l, source, mode) {
  const { lab } = l;
  if (lab.kind === "workbench") {
    const { ok, message } = inspectPanel(l, source, mode === "challenge");
    return ok ? success : message;
  }
  if (lab.kind === "ts" || lab.kind === "react")
    source = compile(
      source,
      lab.kind === "react",
      library,
      mode === "challenge" ? l.key : undefined,
    );
  if (["html", "react", "inventory"].includes(lab.kind)) {
    const html = pageProgram(
      lab,
      source,
      mode,
      lab.kind === "inventory" ? read("public/sql/sql-asm.js") : runtime,
    );
    let finish;
    const outcome = new Promise((resolve) => {
      finish = resolve;
    });
    const dom = new JSDOM(html, {
      url: "https://example.test",
      runScripts: "dangerously",
      pretendToBeVisual: true,
      virtualConsole: new VirtualConsole(),
      beforeParse(w) {
        w.postMessage = (data) => {
          if (data?.kind === "practical-page") finish(data.value);
        };
      },
    });
    const timer = setTimeout(() => finish("Preview timed out."), 3000);
    try {
      return await outcome;
    } finally {
      clearTimeout(timer);
      dom.window.close();
    }
  }
  const sourceCode = workerProgram(l, source, mode);
  if (lab.kind === "python") {
    python ??= await loadPyodide({ jsglobals: {} });
    python.globals.set("source", sourceCode);
    return python.runPython(
      "import contextlib,io\nwith contextlib.redirect_stdout(io.StringIO()) as result:\n    exec(source,{})\nresult.getvalue().removesuffix('\\n')",
    );
  }
  if (lab.kind === "sql") sql ??= await initSqlJs();
  let value;
  const self = {
    postMessage: (s) => {
      value = s;
    },
  };
  new Function("self", "initSqlJs", "LessonPG", "LessonGraph", sourceCode)(
    self,
    () => sql,
    dbModule,
    graphModule,
  );
  await self.onmessage({
    data: { bytes: lab.kind === "pg" ? [] : [new ArrayBuffer(0)] },
  });
  return value;
}
for (const name of names) {
  const units = (await import("../course/practical/" + name + ".ts"))[name];
  const lessons = units.flatMap((m) => m.lessons);
  const solutions = JSON.parse(read("tests/practical/" + name + ".json"));
  assert.deepEqual(
    Object.keys(solutions).sort(),
    lessons.map((l) => l.key).sort(),
  );
  for (const l of lessons) {
    const lab = l.lab,
      board = lab.kind === "workbench";
    const check = async (part, input, want, mode = "demo") => {
      checks++;
      let out;
      try {
        out = await run(l, input, mode);
      } catch (e) {
        out = "Error · " + e.message;
      }
      if (want === undefined ? out === success || !out : out !== want) {
        console.error(
          l.key +
            " " +
            part +
            " expected " +
            JSON.stringify(want) +
            " got " +
            JSON.stringify(out),
        );
        errors++;
      }
    };
    assert(tools[l.tool], l.key);
    for (const prop of [
      "title",
      "goal",
      "why",
      "tryIt",
      "tip",
      "trap",
      "starter",
      "change",
      "hint",
      "output",
    ])
      assert(l[prop]?.trim(), l.key + " " + prop);
    assert(
      l.parts.length >= 2 &&
        l.parts.every((x) => x.length === 3 && x.every((v) => v.trim())),
      l.key,
    );
    assert(
      l.compare.every((v) => v.trim()) && l.compare[0] !== example(l),
      l.key,
    );
    assert.notEqual(l.compare[1], l.output, l.key + " unchanged result");
    assert(
      l.prediction.every((v) => v.trim()) &&
        ![example(l), l.compare[0]].includes(l.prediction[0]),
      l.key + " prediction must be fresh",
    );
    assert(
      correct(l.prediction, l.prediction[2]) &&
        !correct(l.prediction, "") &&
        !correct(l.prediction, "!not the result!"),
      l.key,
    );
    if (board) {
      assert(l.context, l.key + " needs the starting conditions");
      if (lab.supplied) {
        assert.deepEqual(
          solutions[l.key].slice(0, lab.supplied),
          lab.start.slice(0, lab.supplied),
        );
        const changed = solutions[l.key].slice();
        changed[0] = "2";
        await check(
          "substituted initial data",
          changed,
          undefined,
          "challenge",
        );
      }
      for (const input of [
        lab.initial,
        lab.changed,
        lab.question,
        lab.start,
        solutions[l.key],
      ]) {
        assert.equal(input.length, lab.fields.length, l.key);
        for (const [i, field] of lab.fields.entries())
          if (Array.isArray(field[2]))
            assert(
              field[2].includes(input[i]),
              l.key + " " + field[0] + " = " + input[i],
            );
      }
      assert(
        lab.expected.length > 0 &&
          lab.expected.every((v) => typeof v === "string" && v),
        l.key,
      );
      assert.notEqual(
        lab.run(lab.initial, 0),
        lab.run(lab.changed, 0),
        l.key + " comparison does not demonstrate an effect",
      );
      const prediction = lab.run(lab.question, 0);
      assert(
        l.prediction
          .slice(2)
          .some((a) => prediction.toLowerCase().includes(a.toLowerCase())),
        l.key + " prediction: " + prediction,
      );
    } else
      assert(lab.cases.length >= 2, l.key + " requires multiple test cases");
    await check("example", board ? lab.initial : example(l), l.output);
    await check("comparison", board ? lab.changed : l.compare[0], l.compare[1]);
    await check("solution", solutions[l.key], success, "challenge");
    await check(
      "copied example",
      board ? lab.initial : example(l),
      undefined,
      "challenge",
    );
    await check(
      "copied comparison",
      board ? lab.changed : l.compare[0],
      undefined,
      "challenge",
    );
    await check(
      "copied prediction",
      board ? lab.question : l.prediction[0],
      undefined,
      "challenge",
    );
    await check(
      "unchanged starter",
      board ? lab.start : l.starter,
      undefined,
      "challenge",
    );
    if (!board)
      await check(
        "constant",
        lab.kind === "python"
          ? "print(" + JSON.stringify(lab.cases[0].want) + ")"
          : "console.log(" + JSON.stringify(lab.cases[0].want) + ")",
        undefined,
        "challenge",
      );
    if (lab.kind === "ts") {
      const invalid = {
        "ts-field": "function increase(n:any):any{return n+1}",
        "ts-object":
          "type Task={done:boolean};function finished(t:Task){return t.done}",
        "record-fields":
          "type Entry={id:any,label:string,done:boolean};function create(id:number,label:string):Entry{return {id,label:label.trim(),done:false}}",
      };
      assert(invalid[l.key], l.key + " missing a type regression test");
      await check("wrong signature", invalid[l.key], undefined, "challenge");
    }
    if (!board && l.prediction[1].startsWith("What does this display?"))
      await check("prediction", l.prediction[0], l.prediction[2]);
    n++;
  }
}
if (errors) throw Error(errors + " of " + checks + " checks failed");
console.log(
  "PASS",
  n,
  "practical lessons and projects ·",
  checks,
  "example, comparison, prediction, changed-input and submission checks",
);
