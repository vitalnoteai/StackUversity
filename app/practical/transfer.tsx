import { FileArchive } from "lucide-react";
import {
  tools,
  type Tool,
  type Lesson,
  type Save,
} from "../../course/practical/model";
import field from "../../course/practical/field.json";
import type { Log } from "../../course/engine";
import { Editor } from "../editor";
import { Sources } from "../teaching";

export function Fieldwork({
  id,
  log,
  save,
}: {
  id: Tool;
  log: Log;
  save: Save;
}) {
  const t = tools[id],
    record = "draft.field.practical-" + id;
  const { requires, files, steps } = field[id];
  const text = log[record]?.value;
  return (
    <details className="steps field-extension">
      <summary>Try it in {t.name} · optional fieldwork</summary>
      <p>{t.task}</p>
      <h3>What you need</h3>
      <p>{requires}</p>
      <a
        className="link kit-download"
        href={"/practice/" + id + ".zip"}
        download={"stacku-" + id + ".zip"}
      >
        <FileArchive size={17} />
        Download training files and steps
      </a>
      <small>
        Extract the ZIP in a new folder. Open README.txt for the full exercise.
        Some files have mistakes for you to repair.
      </small>
      <details className="steps">
        <summary>Included files</summary>
        <ul>
          {files.map((f) => (
            <li key={f}>
              <code>{f}</code>
            </li>
          ))}
        </ul>
      </details>
      <p>
        Use sample data in a workspace you control. Skip any action that would
        publish, spend money or affect a live service.
      </p>
      <ol>
        {steps.map((step, i) => (
          <li key={i}>{step}</li>
        ))}
      </ol>
      <h3>How to check your work</h3>
      <p>{t.evidence}</p>
      <Sources refs={[t.doc]} />
      <Editor
        label="Private notes · what did you observe?"
        value={typeof text === "string" ? text : ""}
        write={(v) => save(record, v)}
        maxLength={1600}
        rows={4}
        language="plain"
      />
      <small>
        These notes are shared across your {t.name} lessons. Keep credentials
        and personal data out of notes. This self-check earns no extra credit.
      </small>
    </details>
  );
}
export function Transfer({
  l,
  log,
  save,
}: {
  l: Lesson;
  log: Log;
  save: Save;
}) {
  return <Fieldwork id={l.tool} log={log} save={save} />;
}
