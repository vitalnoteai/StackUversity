import {tools,type Lesson,type Save} from "../../course/practical/model";
import type {Log} from "../../course/engine";
import {Editor} from "../editor";
import {Sources} from "../teaching";

export function Transfer({l,log,save}:{l:Lesson;log:Log;save:Save}){
  const t=tools[l.tool],record="draft.field.practical-"+l.tool;
  const text=log[record]?.value;
  return <details className="steps field-extension">
    <summary>Try it in {t.name} · optional fieldwork</summary>
    <p>Use sample data and an authorized practice workspace. An account or device may be required. Skip any action that would publish, spend money or affect a live service.</p>
    <h3>Real-world task</h3>
    <p>{t.task}</p>
    <h3>How to check your work</h3>
    <p>{t.evidence}</p>
    <Sources refs={[t.doc]}/>
    <Editor label="Private notes · what did you observe?" value={typeof text==="string"?text:""} write={v=>save(record,v)} maxLength={1600} rows={4} language="plain"/>
    <small>Self-recorded fieldwork. Keep credentials and personal data out of notes. This earns no extra credit.</small>
  </details>
}
