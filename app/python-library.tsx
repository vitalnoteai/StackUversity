import { FileDown, Package } from "lucide-react";
import type { Log } from "../course/engine";
import {
  path,
  submittedFiles,
  contextFiles,
  type PythonNode,
} from "../course/python";
import { distName, getWheel, wheelName } from "../course/python/wheel";
import { saveFolder, saveWheel } from "./python-download";
import { PythonWindow } from "./python-window";
import { download } from "./download";

export function DesktopProject({ log }: { log: Log }) {
  const node = path.find((n) => n.id === "py-personal-window");
  if (!node || !log["pass." + node.id]) return null;
  const lesson = node.tests[0].python!;
  const own = submittedFiles(node, log);
  const source = own["window.py"];
  const files = contextFiles(lesson, log);
  const ready =
    source &&
    Object.keys(lesson.context ?? {}).every(
      (f) => typeof files[f] === "string",
    );
  const guide =
    "Read your project files first. Extract this ZIP into its own folder and open a terminal there. Use Python 3.11 or newer with Tk support.\n\nWindows\npy -3 window.py\n\nmacOS or Linux\npython3 window.py\n\nThe desktop app keeps its own record.json in this folder. It does not share records with your phone. Use invented entries.";
  return (
    <section className="panel padded py-own">
      <div className="eyebrow">Lesson {node.ordinal} · Tkinter</div>
      <h2>My desktop app</h2>
      {ready ? (
        <>
          <p>
            Try the window here or run window.py on a computer. The download
            includes your tested Python files and uses a separate record.
          </p>
          <button
            type="button"
            className="secondary"
            onClick={() =>
              saveFolder(
                { ...files, ...own, "START_HERE.txt": guide },
                "my-desktop-app",
              )
            }
          >
            <FileDown size={16} />
            Save desktop app ZIP
          </button>
          <PythonWindow
            key={JSON.stringify([source, files])}
            code={source}
            files={files}
          />
        </>
      ) : (
        <p>Sync your project files to open the desktop app.</p>
      )}
    </section>
  );
}

export function Program({
  n,
  log,
  sourceOnly = false,
}: {
  n: PythonNode;
  log: Log;
  sourceOnly?: boolean;
}) {
  const files = submittedFiles(n, log),
    entries = Object.entries(files);
  if (!entries.length) return null;
  const expected = 1 + Object.keys(n.tests[0].python?.extras ?? {}).length;
  if (entries.length !== expected)
    return (
      <small>
        Some project files are still missing. Sync progress before downloading.
      </small>
    );
  const name = "lesson-" + n.ordinal;
  return (
    <>
      {entries.length > 1 ? (
        <button className="secondary" onClick={() => saveFolder(files, name)}>
          <FileDown size={16} />
          Save source ZIP
        </button>
      ) : (
        <button
          className="secondary"
          onClick={() =>
            download(
              entries[0][0] === "challenge.py"
                ? name + ".py"
                : entries[0][0].split("/").at(-1)!,
              entries[0][1],
            )
          }
        >
          <FileDown size={16} />
          Save {entries[0][0].endsWith(".py") ? "Python file" : "source"}
        </button>
      )}
      {!sourceOnly && (
        <details className="steps">
          <summary>My passed program</summary>
          {entries.map(([file, text]) => (
            <div key={file}>
              <small>{file}</small>
              <pre>{text}</pre>
            </div>
          ))}
        </details>
      )}
    </>
  );
}

export function Library({ log }: { log: Log }) {
  const releases = path.filter(
    (n) => n.tests[0].python?.wheel?.mode === "publish" && log["pass." + n.id],
  );
  if (!releases.length) return null;
  return (
    <section className="py-releases">
      <h2>
        <Package size={21} /> Private package library
      </h2>
      <p>
        These wheels stay in your StackUversity progress. Each version keeps its
        own installed code. The source ZIP contains the files you edited.
      </p>
      <div className="py-library">
        {releases.map((n) => {
          const plan = n.tests[0].python!.wheel!,
            file = wheelName(plan),
            bytes = getWheel(log, plan);
          const build = plan.promote
            ? path.find((m) => {
                const prev = m.tests[0].python?.wheel;
                return (
                  prev?.mode === "build" &&
                  prev.module === plan.module &&
                  prev.version === plan.version
                );
              })
            : n;
          return (
            <article key={file} className="panel padded">
              <div className="eyebrow">Lesson {n.ordinal} · Private</div>
              <h3>
                {distName(plan)} {plan.version}
              </h3>
              <small>{file}</small>
              {bytes ? (
                <button
                  className="secondary"
                  onClick={() => saveWheel(bytes, file)}
                >
                  <FileDown size={16} />
                  Save wheel
                </button>
              ) : (
                <small>
                  The wheel is missing. Sync progress or replay the release
                  lesson.
                </small>
              )}
              {build && <Program n={build} log={log} sourceOnly />}
            </article>
          );
        })}
      </div>
      <details className="steps">
        <summary>Optional practice outside StackUversity</summary>
        <p>
          Use the wheel in a fresh Python 3.11 or newer environment. From the
          folder where you saved it, replace the filename below with yours.
        </p>
        <pre>python -m pip install --no-index --no-deps ./filename.whl</pre>
        <p>
          TestPyPI is a separate public practice site. Use a new, uniquely named
          project with only code you want to make public. Keep personal data,
          credentials and private class work out of it. You can graduate
          entirely here.
        </p>
        <a
          href="https://packaging.python.org/en/latest/guides/using-testpypi/"
          target="_blank"
          rel="noreferrer"
        >
          Read the optional TestPyPI guide
        </a>
      </details>
    </section>
  );
}
