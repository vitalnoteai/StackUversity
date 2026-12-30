import { desktopRuntime, type DesktopLab } from "./desktop.ts";
import type { WindowClick } from "./window.ts";
import type { Files } from "./model.ts";
export const rootFile = "practice.py";
const allowed =
  /^(?:[a-z0-9_][\w-]*\/){0,3}[a-z0-9_][\w.-]*\.(?:py|csv|txt|json|toml|md)$/i;
export function validName(name: string) {
  return (
    name.length <= 64 &&
    allowed.test(name) &&
    !name
      .split("/")
      .some((part) => /^(?:con|prn|aux|nul|com\d|lpt\d)(?:\.|$)/i.test(part))
  );
}
export function validFolder(data: unknown): data is Files {
  if (!data || typeof data !== "object" || Array.isArray(data)) return false;
  const entries = Object.entries(data);
  const names = new Set([
    rootFile,
    ...Object.keys(data).map((name) => name.toLowerCase()),
  ]);
  return (
    entries.length <= 10 &&
    entries.every(
      ([name, text]) =>
        validName(name) &&
        name.toLowerCase() !== rootFile &&
        typeof text === "string" &&
        text.length <= 4400,
    ) &&
    names.size === entries.length + 1 &&
    entries.every(([k]) =>
      k
        .toLowerCase()
        .split("/")
        .every((_, i, a) => !i || !names.has(a.slice(0, i).join("/"))),
    ) &&
    JSON.stringify(data).length <= 48000
  );
}
export function practiceProgram(
  code: string,
  files: Files,
  desktop?: DesktopLab,
  clicks: WindowClick[] = [],
  input?: string,
) {
  if (!validFolder(files)) throw Error("Invalid practice folder");
  const payload = JSON.stringify(
    JSON.stringify({ code, files, clicks, input }),
  );
  return (
    "# StackUversity practice folder\n" +
    String.raw`
import sys, json, contextlib, tempfile, pathlib, inspect, ast, io, traceback, importlib
${desktopRuntime(desktop)}
${
  input === undefined
    ? ""
    : String.raw`
@contextlib.contextmanager
def _input_stream(line):
    old=sys.stdin
    try:
        sys.stdin=io.StringIO(line+'\n')
        yield
    finally:
        sys.stdin=old
`
}
async def run_practice(data):
    stream=io.StringIO()
    with tempfile.TemporaryDirectory() as folder, contextlib.chdir(folder)${input === undefined ? "" : ", _input_stream(data['input'])"}${desktop ? ", _device() as _desk" : ""}:
        root=pathlib.Path.cwd()
        old=list(sys.path)
        loaded=set(sys.modules)
        try:
            sys.path.insert(0,folder)
            for name,text in {**data["files"],"practice.py":data["code"]}.items():
                dest=root/name
                dest.parent.mkdir(parents=True,exist_ok=True)
                dest.write_text(text,encoding="utf-8")
            importlib.invalidate_caches()
            program=compile(data["code"],"practice.py","exec",flags=ast.PyCF_ALLOW_TOP_LEVEL_AWAIT)
            with contextlib.redirect_stdout(stream),contextlib.redirect_stderr(stream):
                ns={"__name__":"__main__","__file__":"practice.py"}
                result=${desktop === "console" ? '_prompt(data["code"],ns,"practice.py")' : "eval(program,ns)"}
                if inspect.isawaitable(result):await result
                ${desktop === "tkinter" ? 'screen=_desk["root"].snapshot(data["clicks"]) if "root" in _desk else None' : ""}
            saved={}
            for path in root.rglob("*"):
                if "__pycache__" in path.parts or not path.is_file() or path.name=="practice.py" and path.parent==root:continue
                if not path.resolve().is_relative_to(root) or path.is_symlink() or path.stat().st_size>17600 or len(saved)>=10:
                    raise ValueError("Keep up to 10 small text files in the practice folder.")
                saved[path.relative_to(root).as_posix()]=path.read_text(encoding="utf-8")
            return {"files":saved,"output":stream.getvalue()[:3000].rstrip()${desktop === "tkinter" ? ',"screen":screen' : ""}}
        except BaseException as error:
            frames=[f for f in traceback.extract_tb(error.__traceback__) if f.filename=="practice.py" or f.filename.startswith(folder+"/")]
            where=(" on line "+str(frames[-1].lineno)+" in "+pathlib.Path(frames[-1].filename).name) if frames else ""
            return {"error":type(error).__name__+where+". "+str(error)[:240]}
        finally:
            sys.path[:]=old
            for m in list(set(sys.modules)-loaded):
                if str(getattr(sys.modules.get(m),"__file__","")).startswith(folder+"/"):sys.modules.pop(m,None)
print(json.dumps(await run_practice(json.loads(` +
    payload +
    `)),ensure_ascii=False))`
  );
}
