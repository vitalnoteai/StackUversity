import type { Lesson, Runtime } from "../../course/practical/model";
import {
  workerProgram,
  pageProgram,
  type Mode,
} from "../../course/practical/run";
import { execute } from "../lab";

let ui: Promise<string> | undefined;
export function renderLibrary() {
  return (ui ??= fetch("/engines/lesson-ui.js")
    .then((r) => {
      if (!r.ok)
        throw Error(
          "The component library is unavailable. Reconnect and run again.",
        );
      return r.text();
    })
    .catch((e) => {
      ui = undefined;
      throw e;
    }));
}
let inventory: Promise<string> | undefined;
export function databaseLibrary() {
  return (inventory ??= fetch("/sql/sql-asm.js")
    .then((r) => {
      if (!r.ok)
        throw Error(
          "The inventory database is unavailable. Reconnect and run again.",
        );
      return r.text();
    })
    .catch((e) => {
      inventory = undefined;
      throw e;
    }));
}
export function compileInWorker(
  input: string,
  jsx: boolean,
  onStart: (stop: () => void) => void = () => {},
  challenge?: string,
) {
  return new Promise<string>((resolve, reject) => {
    const worker = new Worker("/engines/lesson-compiler.js");
    const stop = () => {
      clearTimeout(timer);
      worker.terminate();
    };
    const timer = setTimeout(() => {
      stop();
      reject(
        Error("Compilation timed out. Check your connection and try again."),
      );
    }, 20000);
    onStart(stop);
    worker.onmessage = (e) => {
      stop();
      if (e.data.error) reject(Error(e.data.error));
      else resolve(e.data.code);
    };
    worker.onerror = () => {
      stop();
      reject(Error("Compiler unavailable. Reconnect and run again."));
    };
    worker.postMessage({ source: input, jsx, challenge });
  });
}

export const languages: Record<Runtime, string> = {
  python: "Python",
  js: "JavaScript",
  ts: "TypeScript",
  react: "React · JSX",
  html: "Browser",
  sql: "SQLite",
  graphql: "GraphQL",
  pg: "PostgreSQL",
  inventory: "JavaScript + SQLite",
};
export function runLab(
  lesson: Lesson,
  input: string,
  mode: Mode,
  show: (view: string, receive: (result: string) => void) => void,
  done: (text: string) => void,
  status: (text: string) => void,
) {
  const lab = lesson.lab;
  let stopped = false;
  let dispose = () => {};
  const stop = () => {
    stopped = true;
    dispose();
  };
  const finish = (value: string) => {
    if (stopped) return;
    stop();
    done(value);
  };
  async function run() {
    if (lab.kind === "workbench") throw Error("Use the practice controls");
    let code = input;
    if (lab.kind === "react" || lab.kind === "ts") {
      const jsx = lab.kind === "react";
      status("Compiling…");
      code = await compileInWorker(
        input,
        jsx,
        (stop) => {
          dispose = stop;
        },
        mode === "challenge" ? lesson.key : undefined,
      );
    }
    if (stopped) return;
    if (
      lab.kind === "html" ||
      lab.kind === "react" ||
      lab.kind === "inventory"
    ) {
      status("Opening preview…");
      const runtime =
        lab.kind === "react"
          ? await renderLibrary()
          : lab.kind === "inventory"
            ? await databaseLibrary()
            : "";
      if (stopped) return;
      const clock = setTimeout(
        () =>
          finish("Preview timed out. Check tags, component names and syntax."),
        10000,
      );
      dispose = () => clearTimeout(clock);
      show(pageProgram(lab, code, mode, runtime), finish);
    } else {
      const engine =
        lab.kind === "python"
          ? "Python"
          : lab.kind === "sql"
            ? "SQL"
            : lab.kind === "pg"
              ? "PostgreSQL"
              : lab.kind === "graphql"
                ? "GraphQL"
                : "JavaScript";
      dispose = execute(
        engine,
        workerProgram(lesson, code, mode),
        finish,
        status,
        finish,
      );
    }
  }
  run().catch((e) =>
    finish(
      e instanceof Error
        ? e.message
        : "Unable to start. Check your connection and try again.",
    ),
  );
  return stop;
}
