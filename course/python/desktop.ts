import { installRuntime } from "./install.ts";
import { poolRuntime } from "./pools.ts";
import { windowRuntime } from "./window.ts";

// Only lessons that need a computer opt into these helpers. They run in
// the same disposable, network-free Python worker as all other exercises.
export type DesktopLab =
  | "setup"
  | "console"
  | "script"
  | "debugger"
  | "cli"
  | "child"
  | "threads"
  | "processes"
  | "pools"
  | "venv"
  | "pip"
  | "installed"
  | "tkinter";

export function desktopRuntime(lab?: DesktopLab) {
  if (!lab) return "";
  return (
    String.raw`
@contextlib.contextmanager
def _device():
    with contextlib.ExitStack() as stack:
        state={}
        ${support(lab).replaceAll("\n", "\n        ")}
        yield state
` + (lab === "console" ? promptRuntime : "")
  );
}

function support(lab: DesktopLab) {
  if (lab === "threads" || lab === "processes" || lab === "pools")
    return poolRuntime;
  if (lab === "venv" || lab === "pip" || lab === "installed")
    return installRuntime(lab);
  if (lab === "tkinter") return windowRuntime;
  if (lab === "cli") return cliRuntime;
  if (lab === "child") return childRuntime;
  if (lab === "debugger") return debuggerRuntime;
  return "";
}

const cliRuntime = String.raw`from unittest.mock import patch
stack.enter_context(patch.object(sys,"argv",["practice.py","orders.txt"]))`;

// The debugger runs the two commands a learner would type at (Pdb).
const debuggerRuntime = String.raw`import pdb
from unittest.mock import patch
state["stops"]=[]
class Inspect(pdb.Pdb):
    def do_p(self,expr):
        value=self.curframe.f_locals.get(expr,"unset")
        state["stops"].append(value)
        print("Paused",value)
def pause():
    db=Inspect(nosigint=True,readrc=False,stdin=io.StringIO("p total\ncontinue\n"),stdout=io.StringIO())
    db.set_trace(sys._getframe(1))
stack.enter_context(patch.object(sys,"breakpointhook",pause))`;

// A browser cannot start processes. Run the given local Python helper
// with its own namespace, arguments and streams. Never launch a host command.
const childRuntime = String.raw`from unittest.mock import patch
from pathlib import Path
import subprocess
state["commands"]=[]
def run(argv, *, capture_output=False, text=False, check=False):
    if not capture_output or not text:
        raise ValueError("Capture the reply as text with capture_output=True and text=True.")
    if not isinstance(argv,list) or len(argv)<2 or argv[0]!=sys.executable or not all(isinstance(word,str) for word in argv):
        raise ValueError("Pass a list starting with sys.executable and the name of your helper.")
    script=Path(argv[1])
    if script.name!=argv[1] or script.suffix!=".py" or not script.is_file() or script.name=="practice.py":
        raise ValueError("Choose a Python helper in this practice folder.")
    state["commands"].append((argv.copy(),check))
    out,err,code=io.StringIO(),io.StringIO(),0
    with patch.object(sys,"argv",argv[1:]), contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
        try:
            exec(compile(script.read_text(encoding="utf-8"),script.name,"exec"),{"__name__":"__main__","__file__":script.name})
        except SystemExit as e:
            if isinstance(e.code,int):code=e.code
            elif e.code is not None:
                print(e.code,file=err)
                code=1
        except Exception:
            traceback.print_exc(file=err)
            code=1
    reply=subprocess.CompletedProcess(argv,code,out.getvalue(),err.getvalue())
    if check:reply.check_returncode()
    return reply
stack.enter_context(patch.object(subprocess,"run",run))`;

// CPython's "single" mode performs the same expression display as >>>.
// A fresh namespace belongs to one run, shared by the lines within it.
const promptRuntime = String.raw`
def _prompt(code,ns,name):
    import codeop
    pending=""
    for line in code.splitlines()+[""]:
        pending+=line+"\n"
        block=codeop.compile_command(pending,name,"single")
        if block is not None:
            exec(block,ns)
            pending=""
    if pending.strip():raise SyntaxError("Finish the last console command.")
`;
