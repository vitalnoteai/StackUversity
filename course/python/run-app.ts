import { distName, wheelRuntime, type WheelPlan } from "./wheel.ts";

// Only the installed wheel, the entry and this app's previous small record
// enter the disposable runner. The host keeps the original on any failure.
export const appRecordKey = "draft.studio.my-app-data";
export type AppData = { text?: string; backup?: string; reply?: string };
export function launchApp(
  plan: WheelPlan,
  wheel: string,
  entry: string,
  previous: string | undefined,
  preview: boolean,
) {
  const spec = JSON.stringify(
    JSON.stringify({
      plan: { ...plan, name: distName(plan) },
      wheel,
      entry,
      previous,
      preview,
    }),
  );
  return (
    "# StackUversity package exercise\n" +
    wheelRuntime +
    String.raw`
import tempfile, contextlib, io, json, sys
def _launch(data):
    with tempfile.TemporaryDirectory() as folder, contextlib.chdir(folder):
        original=list(sys.path)
        modules=set(sys.modules)
        try:
            with contextlib.redirect_stdout(io.StringIO()),contextlib.redirect_stderr(io.StringIO()):
                app=_install_wheel(data["plan"],data["wheel"])
                path=Path("saved.json")
                old=data.get("previous")
                if old is not None:path.write_text(old,encoding="utf-8")
                action=app.preview if data["preview"] else app.submit
                reply=action(str(path),data["entry"])
                if not isinstance(reply,str) or not reply.strip() or len(reply)>500:raise ValueError("Use a short text reply.")
                updated=path.read_text(encoding="utf-8") if path.exists() else None
                if data["preview"]:
                    if updated!=old:raise ValueError("Preview tried to change the record.")
                    return {"reply":reply}
                if updated is None or len(updated)>12000:raise ValueError("Keep your saved record under 12,000 characters.")
                record=json.loads(updated)
                if not isinstance(record,dict):raise ValueError("Save a JSON dictionary.")
                text=json.dumps(record,ensure_ascii=False,allow_nan=False)
                if len(text)>12000:raise ValueError("This record is full. Save a copy before starting a new one.")
                return {"reply":reply,"text":text}
        except BaseException as exc:
            return {"error":str(exc)[:250] or type(exc).__name__}
        finally:
            sys.path[:]=original
            for name in set(sys.modules)-modules:
                if str(getattr(sys.modules.get(name),'__file__','')).startswith(folder+'/'):sys.modules.pop(name,None)
print(json.dumps(_launch(json.loads(` +
    spec +
    `)),ensure_ascii=False))`
  );
}
