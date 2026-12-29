import {
  lab,
  must,
  num,
  one,
  series,
  round,
  sum,
  order,
  same,
  type Subject,
  type Model,
  type State,
  type Action,
} from "./machine.ts";

export function shell(o: Subject, i: number) {
  const win = ["Windows", "PowerShell", "WinGet"].includes(o.name);
  const cd = win ? "Set-Location" : "cd",
    ls = win ? "Get-ChildItem" : "ls",
    cp = win ? "Copy-Item" : "cp",
    cat = win ? "Get-Content" : "cat";
  const file = i === 2 ? "night.log" : "readme.txt";
  const resolve = (s: State, x: string) => {
    const a: string[] = x.startsWith("/")
      ? []
      : s.cwd.split("/").filter(Boolean);
    for (const v of x.split("/"))
      if (v === "..") a.pop();
      else if (v !== "." && v) a.push(v);
    return "/" + a.join("/");
  };
  const cmds: Record<string, Action> = {
    [ls]: (s) => {
      s.list = Object.keys(s.files)
        .filter((t) => t.startsWith(s.cwd + "/"))
        .map((t) => t.slice(s.cwd.length + 1).split("/")[0]);
    },
    [cd + " data"]: (s, a) => {
      const path = resolve(s, a);
      must(
        ["/lab", "/lab/data", "/lab/out"].includes(path),
        "Stay under /lab. Try /lab/data or ..",
      );
      s.cwd = path;
      s.list = [];
    },
    [cat + " " + file]: (s, a) => {
      const path = resolve(s, a);
      must(
        Object.hasOwn(s.files, path),
        "Check the directory and the full extension with " + ls,
      );
      s.view = s.files[path];
      s.opened = path;
    },
    [cp + " " + file + " ../out/copy.txt"]: (s, a, b) => {
      const from = resolve(s, a),
        to = resolve(s, b);
      must(
        Object.hasOwn(s.files, from) && /^\/lab\/out\/[\w.-]+$/.test(to),
        "Copy an existing file into /lab/out with a filename.",
      );
      s.files = { ...s.files, [to]: s.files[from] };
    },
    "filter ready": (s, a) => {
      must(s.view, "Read a file first.");
      s.matches = s.view.split("\n").filter((x: string) => x.includes(a));
    },
  };
  return lab(
    i,
    "Navigate a scratch filesystem",
    win ? "steps.ps1" : "commands.sh",
    {
      cwd: "/lab",
      files: {
        ["/lab/data/" + file]: "ready 17\nretry 3\nready 8",
        "/lab/readme.txt.txt": "wrong extension",
      },
      view: "",
    },
    "Paths starting with / are absolute. .. goes up one directory. The filter action keeps matching lines. Only this virtual disk changes.",
    cmds,
    [
      [
        "Read /lab/data/readme.txt and display its contents.",
        cd + " data|" + cat + " readme.txt",
        (s) => s.opened === "/lab/data/readme.txt",
      ],
      [
        "Repair the source path. Copy the real readme into /lab/out/copy.txt and open the copy.",
        cp + " data/readme.txt out/copy.txt|" + cat + " out/copy.txt",
        (s) => s.opened === "/lab/out/copy.txt" && s.view.startsWith("ready"),
        cp + " readme.txt.txt out/copy.txt|" + cat + " out/copy.txt",
      ],
      [
        "Back up night.log as /lab/out/safe.log. Read the copy and filter for both ready entries.",
        cp +
          " data/night.log out/safe.log|" +
          cat +
          " out/safe.log|filter ready",
        (s) =>
          s.opened === "/lab/out/safe.log" &&
          same(s.matches, ["ready 17", "ready 8"]),
      ],
    ],
  );
}
export function packages(o: Subject, i: number) {
  const names = [
    "pip",
    "python",
    "uv",
    "poetry",
    "conda",
    "npm",
    "pnpm",
    "yarn",
    "bun",
    "mvn",
    "gradle",
    "cargo",
    "nuget",
    "composer",
    "make",
    "cmake",
    "ninja",
    "bazel",
    "vite",
    "webpack",
    "turbo",
    "nx",
    "nix",
  ];
  const cmd = o.id.startsWith("t06")
    ? names[order(o) - 1]
    : (
        { APT: "apt", Homebrew: "brew", WinGet: "winget" } as Record<
          string,
          string
        >
      )[o.name] || "env";
  const targets = order(o) >= 15 && o.id.startsWith("t06");
  const wanted = i === 2 ? 4 : 3;
  if (targets)
    return lab(
      i,
      "Incremental target graph",
      cmd + ".plan",
      {
        sources: { core: 3, ui: 2 },
        built: { core: 2, ui: 2 },
        app: 2,
        dirty: "core",
        steps: 0,
      },
      "Each source revision invalidates its target. Linking app requires both targets to be current. A clean build discards cached targets. These are local target operations, not a host shell.",
      {
        "edit ui": (s, a) => {
          one(a, "core ui");
          s.sources = { ...s.sources, [a]: s.sources[a] + 1 };
          s.dirty = a;
        },
        "build core": (s, a) => {
          one(a, "core ui app");
          if (a === "app") {
            must(
              s.built.core === s.sources.core && s.built.ui === s.sources.ui,
              "Compile stale dependencies before linking app.",
            );
            s.app = s.built.core + s.built.ui;
            s.dirty = "none";
          } else s.built = { ...s.built, [a]: s.sources[a] };
          s.steps++;
        },
        clean: (s) => {
          s.built = { core: 0, ui: 0 };
          s.app = 0;
          s.cleaned = true;
        },
      },
      [
        [
          "Compile core and link app in exactly two builds.",
          "build core|build app",
          (s) => s.app === 5 && s.steps === 2,
        ],
        [
          "Repair the failed link after a UI change. Include the UI edit.",
          "edit ui|build core|build ui|build app",
          (s) => s.sources.ui === 3 && s.app === 6 && s.dirty === "none",
          "edit ui|build app",
        ],
        [
          "Clean the cache, advance core once and UI twice, then build the entire release from scratch.",
          "clean|edit core|edit ui|edit ui|build core|build ui|build app",
          (s) =>
            s.cleaned &&
            s.sources.ui === 4 &&
            s.sources.core === 4 &&
            s.app === 8 &&
            s.dirty === "none",
        ],
      ],
    );
  return lab(
    i,
    "Resolve and lock a dependency",
    cmd + ".lock",
    { project: cmd, required: wanted, installed: 1, locked: 2, checks: 0 },
    "A clean install reads the lock. An update changes only local state until locked. Use the check action after reinstalling.",
    {
      "install 3": (s, a) => {
        s.installed = num(a, 1, 9);
        s.checked = false;
        s.clean = false;
      },
      lock: (s) => {
        s.locked = s.installed;
        s.clean = false;
      },
      restore: (s) => {
        s.installed = s.locked;
        s.clean = true;
        s.checked = false;
      },
      check: (s) => {
        s.checked = s.installed === s.required;
        s.checks++;
        s.status = s.checked ? "pass" : "version mismatch";
      },
      reset: (s) => {
        s.installed = 0;
        s.clean = false;
        s.checked = false;
        s.discarded = true;
      },
    },
    [
      [
        "Install the required revision and check the project.",
        "install 3|check",
        (s) => s.checked,
      ],
      [
        "Fix the stale lock so a restore and fresh check succeed.",
        "install 3|lock|restore|check",
        (s) => s.clean && s.checked,
        "install 3|restore|check",
      ],
      [
        "Upgrade to the new requirement, lock it, discard the environment, restore and verify.",
        "install 4|lock|reset|restore|check",
        (s) => s.discarded && s.clean && s.checked && s.locked === 4,
      ],
    ],
  );
}
export function debug(o: Subject, i: number) {
  const notebook = [10, 11].includes(order(o)) && o.id.startsWith("t03");
  if (notebook)
    return lab(
      i,
      "Notebook execution order",
      "cells.plan",
      {
        kernel: "old",
        cells: ["x = 5", "y = x * 2", "display(y)"],
        x: 9,
        y: 18,
        output: 18,
      },
      "Cell numbers start at 1. Variables persist until restart. Editing a cell leaves displayed output unchanged until execution.",
      {
        "run 1": (s, a) => {
          one(a, "1 2 3");
          if (a === "1") s.x = Number(s.cells[0].slice(4));
          if (a === "2") {
            must(s.x != null, "Run cell 1 before computing y.");
            s.y = s.x * 2;
          }
          if (a === "3") {
            must(s.y != null, "Run cell 2 first.");
            s.output = s.y;
          }
        },
        "edit 7": (s, a) => {
          s.cells = ["x = " + num(a), ...s.cells.slice(1)];
        },
        restart: (s) => {
          s.kernel = "clean";
          s.x = s.y = s.output = null;
        },
      },
      [
        [
          "Recompute the displayed value from the code in order.",
          "run 1|run 2|run 3",
          (s) => s.output === 10,
        ],
        [
          "Restart and repair the broken execution order.",
          "restart|run 1|run 2|run 3",
          (s) => s.kernel === "clean" && s.output === 10,
          "restart|run 2|run 3",
        ],
        [
          "Edit cell 1 to produce 26 in cell 3. Use a clean kernel.",
          "edit 13|restart|run 1|run 2|run 3",
          (s) => s.kernel === "clean" && s.output === 26,
        ],
      ],
    );
  const m: Model = lab(
    i,
    "Step through a failing calculation",
    "debug.session",
    {
      project: o.name,
      target: "old",
      line: 1,
      code: ["x = 4", "x = x - 3", "return x"],
      x: null,
      output: null,
    },
    "Set the app target. The old binary returns 99. A breakpoint pauses before the selected line. Edit the operator before executing line 2.",
    {
      "target app": (s, a) => {
        s.target = one(a, "app old");
        delete s.captured;
        s.line = 1;
        s.x = null;
        s.output = null;
      },
      "break 2": (s, a) => {
        s.pause = num(a, 1, 3);
      },
      "patch +": (s, a) => {
        if (i === 2)
          must(
            s.captured === 4 && s.line === 2,
            "Pause at line 2 before editing the operator.",
          );
        s.code = [s.code[0], "x = x " + one(a, "+ - *") + " 3", s.code[2]];
      },
      step: (s) => {
        must(s.line <= 3, "Restart the target first.");
        if (s.target === "old") {
          s.output = 99;
          s.line = 4;
          return;
        }
        if (s.line === 1) s.x = 4;
        if (s.line === 2)
          s.x = s.code[1].includes("+")
            ? s.x + 3
            : s.code[1].includes("*")
              ? s.x * 3
              : s.x - 3;
        if (s.line === 3) s.output = s.x;
        s.line++;
      },
      continue: (s) => {
        for (let k = 0; k < 3 && s.line <= 3; k++) {
          if (s.pause === s.line) {
            s.captured = s.x;
            break;
          }
          m.commands.step(s, "", "", "", "");
        }
      },
    },
    [
      [
        "Select app and execute just the first line.",
        "target app|step",
        (s) => s.line === 2 && s.x === 4,
      ],
      [
        "Pause before line 2, capture 4, then step past it to expose the subtraction.",
        "target app|break 2|continue|step",
        (s) => s.line === 3 && s.captured === 4 && s.x === 1,
        "target old|break 2|continue",
      ],
      [
        "Pause at line 2, change the calculation to return 12 and finish the program.",
        "target app|break 2|continue|patch *|step|continue",
        (s) => s.captured === 4 && s.output === 12,
      ],
    ],
  );
  return m;
}
export function git(o: Subject, i: number) {
  return lab(
    i,
    "Recover a branch without losing work",
    "history.plan",
    {
      branches: { main: "A", feature: "B" },
      head: "main",
      index: "A",
      working: "A",
      reflog: ["B", "C", "B"],
      objects: { A: "base", B: "repair", C: "unreachable fix" },
    },
    "checkout switches to a branch. branch names a snapshot by its ID. add stages the working file. commit records just the staged version. Keep main untouched.",
    {
      "checkout feature": (s, a) => {
        must(Object.hasOwn(s.branches, a), "Choose an existing branch.");
        must(
          s.working === s.index && s.index === s.branches[s.head],
          "Save staged and working edits first.",
        );
        s.head = a;
        s.working = s.index = s.branches[a];
      },
      "edit D": (s, a) => {
        s.working = one(a, "D E F");
      },
      add: (s) => {
        s.index = s.working;
      },
      commit: (s) => {
        must(s.index !== s.branches[s.head], "Stage a change first.");
        s.branches = { ...s.branches, [s.head]: s.index };
        s.reflog = [s.index, ...s.reflog].slice(0, 12);
      },
      "branch rescue C": (s, a, b) => {
        one(a, "rescue release");
        must(
          !s.branches[a] && Object.hasOwn(s.objects, b),
          "Use a fresh branch and an object in the history.",
        );
        s.branches = { ...s.branches, [a]: b };
      },
      status: (s) => {
        s.diff = [s.branches[s.head], s.index, s.working];
      },
    },
    [
      [
        "Commit D on feature. Leave main at A.",
        "checkout feature|edit D|add|commit",
        (s) => s.branches.feature === "D" && s.branches.main === "A",
      ],
      [
        "Commit D but leave E unstaged on feature. Show status.",
        "checkout feature|edit D|add|edit E|commit|status",
        (s) =>
          s.head === "feature" &&
          s.branches.main === "A" &&
          s.branches.feature === "D" &&
          s.index === "D" &&
          s.working === "E" &&
          same(s.diff, ["D", "D", "E"]),
        "checkout feature|edit D|edit E|add|commit|status",
      ],
      [
        "Find the unreachable fix in the reflog. Protect it as rescue. Commit F to feature and leave E unstaged. Keep main unchanged.",
        "branch rescue C|checkout feature|edit F|add|commit|edit E",
        (s) =>
          s.branches.rescue === "C" &&
          s.branches.feature === "F" &&
          s.branches.main === "A" &&
          s.working === "E" &&
          s.index === "F",
      ],
    ],
  );
}
