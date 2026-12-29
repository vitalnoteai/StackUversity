import { useEffect, useRef, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import type { Log } from "../course/engine";
import type { Entry } from "../course/stack";
import { Editor } from "./editor";
import { execute } from "./lab";
import { usePracticeCoach } from "./teacher";
import { OntologyPractice } from "./ontology-practice";
import { PracticeProject } from "./practice-project";
import { sandboxExample, sandboxProgram } from "./special-examples";

type Props = { n: Entry; log: Log; save: (key: string, value: any) => void };

function Sandbox({ n, log, save }: Props) {
  const key = "draft.practice." + n.id;
  const { source, change, brief, title, engine } = sandboxExample(n);
  const [draft, edit] = useState<Record<string, string>>(log[key]?.value ?? {});
  const code = draft.sandbox ?? source;
  const [output, show] = useState(""),
    [previous, compare] = useState("");
  const [running, wait] = useState(false);
  const coach = usePracticeCoach();
  const stop = useRef(() => {});
  useEffect(() => () => stop.current(), []);
  function write(k: string, text: string) {
    const next = { ...draft, [k]: text };
    edit(next);
    save(key, next);
    if (k === "sandbox" && output) {
      compare(output);
      show("");
    }
  }
  function run() {
    wait(true);
    stop.current();
    show("Running…");
    stop.current = execute(
      engine,
      sandboxProgram(engine, code),
      (value) => {
        wait(false);
        coach.inspect(value, engine, engine !== "Python");
        show(
          (engine === "Python" ? value : value.replace(/^OK\n/, "")) ||
            "Finished without output.",
        );
      },
      show,
    );
  }
  const earlier = ["code", "script", "text", "prediction"].filter(
    (k) => typeof draft[k] === "string" && draft[k].length > 0,
  );
  return (
    <>
      {coach.popup}
      <h2>{title}</h2>
      {brief && <p>{brief}</p>}
      <p>{change}</p>
      <Editor
        label={engine + " · Practice editor"}
        rows={Math.min(18, Math.max(4, code.split("\n").length + 1))}
        value={code}
        maxLength={6000}
        disabled={running}
        write={(text) => write("sandbox", text)}
        language={
          engine === "Python" ? "python" : engine === "SQL" ? "plain" : "braces"
        }
      />
      <div className="between actions">
        <button
          className="primary"
          type="button"
          disabled={running}
          onClick={run}
        >
          <Play size={16} />
          {running ? "Running…" : "Run code"}
        </button>
        <button
          className="link"
          type="button"
          disabled={running}
          onClick={() => write("sandbox", source)}
        >
          <RotateCcw size={16} />
          Reset
        </button>
      </div>
      {output && (
        <div className="py-output" role="status">
          <small>Output</small>
          <pre>{output}</pre>
        </div>
      )}
      {previous && (
        <details>
          <summary>Previous run</summary>
          <pre>{previous}</pre>
        </details>
      )}
      {n.part === "field" && (
        <details>
          <summary>Record your experiment</summary>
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
        </details>
      )}
      {earlier.length > 0 && (
        <details>
          <summary>Earlier practice draft</summary>
          {earlier.map((k) => (
            <div key={k}>
              <small>{k}</small>
              <pre>{draft[k]}</pre>
              {(k === "code" || k === "script") && (
                <button
                  type="button"
                  className="link"
                  disabled={running}
                  onClick={() => write("sandbox", draft[k])}
                >
                  Open in editor
                </button>
              )}
            </div>
          ))}
        </details>
      )}
    </>
  );
}

export function PairedPractice(props: Props) {
  if (props.n.ontology) return <OntologyPractice {...props} />;
  if (props.n.independent || props.n.build || props.n.deployment)
    return <PracticeProject {...props} />;
  return <Sandbox key={props.n.id} {...props} />;
}
