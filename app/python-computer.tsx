import type { DesktopLab } from "../course/python/desktop";
import type { Files } from "../course/python/model";
import { saveFolder } from "./python-download";

const notice: Record<DesktopLab, string> = {
  setup:
    "This page checks its own interpreter. Use the computer steps to install and verify your own copy.",
  console:
    "Run code starts a fresh interactive Python session and echoes the answers to expressions.",
  script:
    "The lab runs a file. You can also run that file outside StackUversity.",
  debugger:
    "The debugger automatically inspects total and continues. On a computer you control each pause.",
  cli: "Practice starts Python with practice.py and the argument orders.txt.",
  child:
    "The lab runs the helper inside the sandbox. The saved file starts a real child process on a computer.",
  threads:
    "The lab runs jobs one by one. Use a computer to try real threads and measure overlap.",
  processes:
    "The lab runs jobs one by one. A computer can give each process its own interpreter.",
  pools:
    "The lab checks your worker choice in sequence. Only a desktop run can compare actual pool performance.",
  venv: "The lab checks the command. Run it on a computer to create a real environment.",
  pip: "The lab checks the pip command and installs the bundled Tomli-W wheel locally with the classroom installer.",
  installed:
    "The lab starts with the bundled Tomli-W distribution already installed.",
  tkinter:
    "Run code shows a simplified window below the editor. On a computer, Tkinter opens a native window.",
};

export function stepsFor(lab: DesktopLab, windows: boolean) {
  const python = windows ? "py -3" : "python3";
  const env = windows ? ".\\.venv\\Scripts\\python.exe" : ".venv/bin/python";
  const run = python + " practice.py";
  const install = " -m pip install --no-index --find-links . ";
  switch (lab) {
    case "setup":
      return [python + " --version", run];
    case "console":
      return [python];
    case "cli":
      return [run + " orders.txt"];
    case "tkinter":
      return [python + " -m tkinter", run];
    case "venv":
      return [
        run,
        (windows ? ".\\desk_env\\Scripts\\python.exe" : "desk_env/bin/python") +
          ' -c "import sys; print(sys.prefix != sys.base_prefix)"',
      ];
    case "pip":
      return [
        python + " -m venv .venv",
        env + " practice.py",
        env + " -m pip show tomli-w",
      ];
    case "installed":
      return [
        python + " -m venv .venv",
        env + install + "tomli-w==1.2.0",
        env + " practice.py",
        python + " -m venv .check",
        env.replace(".venv", ".check") + install + "-r requirements.txt",
      ];
    default:
      return [run];
  }
}
const tips: Partial<Record<DesktopLab, string>> = {
  setup:
    "Install Python 3.11 or newer for your system. Reopen the terminal afterward. If the version check fails, check the installation before continuing.",
  console:
    "When you see >>>, enter one line from practice.py at a time. Leave out the prompt itself. Type exit() to leave.",
  debugger:
    "At the debugger prompt type p total, then next or continue to move on. Close with quit if you want to stop.",
  child:
    "The example creates its own helper. Each list item stays one argument, including a name with spaces.",
  tkinter:
    "Close the small Tk test window before the next command. If it is missing, add Tk support to the same Python installation.",
  venv: "The unchanged example creates desk_env. The last command should print True. If you renamed the environment, change that folder name in the command too.",
  pip: "The ZIP includes Tomli-W 1.2.0. Install only into the new environment. The last command should show that version.",
  installed:
    "The last two lines build a second environment and use your requirements file to install the same version there.",
};
export function ComputerSteps({
  lab,
  id,
  files,
  busy,
}: {
  lab: DesktopLab;
  id: string;
  files: Files;
  busy: boolean;
}) {
  const tip = tips[lab];
  const header =
    "Extract into a new empty folder. Read the files before running anything. Open a terminal in that folder and use one command at a time for your system.";
  const win = stepsFor(lab, true).join("\n");
  const mac = stepsFor(lab, false).join("\n");
  async function download() {
    const extra: Record<string, Uint8Array> = {};
    if (lab === "pip" || lab === "installed") {
      const { default: wheel } = await import("../course/python/external.json");
      extra[wheel.name] = Uint8Array.from(atob(wheel.bytes), (c) =>
        c.charCodeAt(0),
      );
    }
    const readme = [
      notice[lab],
      header,
      tip,
      "Windows",
      win,
      "macOS or Linux",
      mac,
    ]
      .filter(Boolean)
      .join("\n\n");
    let guide = "START_HERE.txt";
    while (
      Object.keys(files).some(
        (name) => name.toLowerCase() === guide.toLowerCase(),
      )
    )
      guide = "_" + guide;
    await saveFolder({ ...files, [guide]: readme }, id + "-desktop", extra);
  }
  return (
    <>
      <small>{notice[lab]}</small>
      <details className="steps py-computer">
        <summary>Try on a computer</summary>
        {lab === "setup" && (
          <a
            href="https://www.python.org/downloads/"
            target="_blank"
            rel="noreferrer"
          >
            Get Python for your computer
          </a>
        )}
        {tip && <p>{tip}</p>}
        <p>{header}</p>
        <button
          className="secondary"
          type="button"
          disabled={busy}
          onClick={download}
        >
          Save computer ZIP
        </button>
        <h4>Windows</h4>
        <pre>{win}</pre>
        <h4>macOS or Linux</h4>
        <pre>{mac}</pre>
        <small>
          These commands use the original example. The ZIP contains your current
          practice files and a guide. Save ZIP in Manage practice files makes a
          separate backup for importing.
        </small>
      </details>
    </>
  );
}
