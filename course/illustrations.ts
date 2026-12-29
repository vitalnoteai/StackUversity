// Small, deterministic models of the tools a browser cannot launch. Every run
// starts in a fresh workspace. No learner input reaches a shell or the network.
const missing = (message: string): never => {
  throw new Error(message);
};
function path(base: string, relative: string) {
  const names: string[] = [];
  for (const part of (
    (relative.startsWith("/") ? "" : base + "/") + relative
  ).split("/")) {
    if (part === "..") names.pop();
    else if (part && part !== ".") names.push(part);
  }
  return "/" + names.join("/");
}
// Separate semantic state from the learner-facing transcript. A pasted
// command (or text inside a commit message) cannot act as a result.
function terminal(code: string, observe?: string) {
  let workspace = "",
    environment = "",
    packages = "",
    archive = "",
    change = "",
    container = "",
    plan = "",
    summary = "";
  const committed: string[] = [];
  let cwd = "/home/learner",
    branch = "main";
  const dirs = new Set([
    "/",
    "/home",
    cwd,
    cwd + "/schedules",
    cwd + "/my_app",
    "/opt",
    "/opt/exports",
    "/opt/exports/daily",
    "/opt/exports/archive",
    "/home/demo",
    "/home/demo/logs",
  ]);
  const files = new Map([
    ["notes.txt", "green line open\nlast train late\n"],
    ["visits.txt", "Nina\nAva\nLeo\n"],
    ["launch.sh", "echo ready\n"],
    ["tools.txt", "click==8.1.7\npackaging==24.1\n"],
    ["requirements.txt", "requests==2.32.3\n"],
  ]);
  const modes = new Map<string, number>();
  const changed = new Set(["stops.csv", "report.py", "README.md"]),
    staged = new Set<string>();
  const transcript: string[] = [];
  for (const raw of code.split("\n")) {
    const line = raw
      .replace(/(^|\s+)#.*$/, "")
      .trim()
      .replace(/^wc\s+(-[lw])\s*<\s*([^\s>]+)/, "cat $2 | wc $1");
    if (!line) continue;
    transcript.push("$ " + line);
    const [cmd, a, b, ...rest] = line.split(/\s+/);
    const emit = (value: string) => transcript.push(value);
    if (cmd === "pwd") emit(cwd);
    else if (cmd === "cd" || cmd === "mkdir") {
      if (!a) missing("Supply a directory name.");
      const name = path(cwd, a);
      if (cmd === "mkdir") {
        if (dirs.has(name)) missing(name + " already exists.");
        if (!dirs.has(path(name, "..")))
          missing("Create the parent folder first.");
        dirs.add(name);
      } else {
        if (!dirs.has(name))
          missing(
            "No such folder in this workspace. Use mkdir to create it first.",
          );
        cwd = name;
      }
    } else if (cmd === "ls") {
      emit(
        [...dirs]
          .filter((d) => d !== cwd && path(d, "..") === cwd)
          .map((d) => d.split("/").at(-1) + "/")
          .concat(cwd === "/home/learner" ? Array.from(files.keys()) : [])
          .join("  ") || "(empty directory)",
      );
    } else if (cmd === "code" && a) {
      workspace = path(cwd, a);
      if (!dirs.has(workspace))
        missing("Folder unavailable in the practice workspace.");
      emit("Workspace opened · " + workspace);
    } else if (cmd === "cat") {
      const m = line.match(
        /^cat\s+([^\s|>]+)(?:\s*\|\s*wc\s+-([lw]))?(?:\s*(>>?)\s*(\S+))?$/,
      );
      if (!m)
        return missing(
          "Use cat FILE, optionally followed by | wc -w or | wc -l and > FILE.",
        );
      const data =
        files.get(m[1]) ??
        missing("File not found. Enter ls to see the available files.");
      const out = m[2]
        ? String((data.match(m[2] === "l" ? /\n/g : /\S+/g) || []).length) +
          "\n"
        : data;
      if (m[4]) {
        if (out.length + (files.get(m[4])?.length || 0) > 2048)
          missing("Practice files are limited to 2048 characters.");
        files.set(m[4], (m[3] === ">>" ? files.get(m[4]) || "" : "") + out);
        emit(m[4] + " now contains " + files.get(m[4])!.trimEnd());
      } else emit(out.trimEnd());
    } else if (cmd === "chmod") {
      const m = a?.match(/^([ugo])([+-])([rwx])$/);
      if ((!m && !/^[0-7]{3}$/.test(a)) || !files.has(b))
        return missing(
          "Try a symbolic permission such as u+x followed by a filename from ls.",
        );
      const old = modes.get(b) ?? 0o600;
      const bit = m
        ? 1 << (8 - "ugo".indexOf(m[1]) * 3 - "rwx".indexOf(m[3]))
        : 0;
      const mode = !m ? parseInt(a, 8) : m[2] === "+" ? old | bit : old & ~bit;
      modes.set(b, mode);
      emit(
        b +
          " · " +
          old.toString(8) +
          " → " +
          mode.toString(8) +
          " · " +
          [..."rwxrwxrwx"]
            .map((c, i) => (mode & (1 << (8 - i)) ? c : "-"))
            .join(""),
      );
    } else if (cmd === "git") {
      if (a === "add") {
        const list = b === "." ? [...changed] : [b, ...rest];
        for (const item of list) {
          if (!changed.has(item))
            missing("No change for " + item + ". Run git status.");
          staged.add(item);
        }
        emit("Staged · " + [...staged].join(", "));
      } else if (a === "commit" && b === "-m" && rest.length) {
        if (!staged.size)
          missing("Nothing staged. Add the changed files to the index first.");
        emit(
          "[" +
            branch +
            "] " +
            rest.join(" ") +
            "\nSaved · " +
            [...staged].join(", "),
        );
        committed.push(...staged);
        staged.forEach((item) => changed.delete(item));
        staged.clear();
      } else if (a === "switch" && ["-c", "--create"].includes(b) && rest[0]) {
        branch = rest[0];
        emit("New branch · " + branch);
      } else if (a === "diff" || a === "status") {
        emit("Branch · " + branch);
        for (const file of changed) {
          if (
            a === "diff" &&
            staged.has(file) !== /--cached|--staged/.test(line)
          )
            continue;
          if (a === "diff" && line.includes("--stat") && staged.has(file))
            summary += file + " | 1 +\n";
          emit(
            file +
              (line.includes("--stat")
                ? " | 1 +"
                : staged.has(file)
                  ? " · staged"
                  : " · working tree"),
          );
        }
      } else
        missing(
          "This repository models git status, add, commit -m, switch -c and diff --stat.",
        );
    } else if (cmd === "gh" && a === "pr" && b === "create") {
      const flag = (name: string) => {
        const j = rest.indexOf(name);
        return j >= 0 ? rest[j + 1] : undefined;
      };
      const head = flag("--head") ?? branch,
        base = flag("--base") ?? "main";
      if (head === base) missing("Choose separate source and target branches.");
      change =
        (rest.includes("--draft") ? "Draft" : "Review requested") +
        " · " +
        head +
        " → " +
        base;
      emit(change);
    } else if (/^python3? -m venv \S+$/.test(line)) {
      const folder = rest[0];
      dirs.add(path(cwd, folder));
      emit("Environment folder · " + path(cwd, folder));
    } else if (
      (cmd === "source" || cmd === ".") &&
      a?.endsWith("/bin/activate")
    ) {
      const env = a.slice(0, -13);
      if (!dirs.has(path(cwd, env)))
        missing("Create the environment with python -m venv first.");
      environment = path(cwd, env) + "/bin/python";
      emit("Active interpreter · " + environment);
    } else if (/^python3? -m pip install -r \S+$/.test(line)) {
      packages =
        files.get(rest[2]) ??
        missing("Use tools.txt or requirements.txt in this folder.");
      emit("Would install from the local requirements file\n" + packages);
    } else if (cmd === "docker" && a === "run") {
      const m = line.match(/^docker run\s+(--rm\s+)?(\S+)\s+echo\s+(.+)$/);
      if (!m)
        return missing("This model runs an echo command in a named image.");
      container =
        m[3].replace(/^(["\x27])(.*)\1$/, "$2") +
        "\n" +
        m[2] +
        " · exited · " +
        (m[1] ? "container removed" : "container retained");
      emit(container);
    } else if (cmd === "terraform" && a === "plan") {
      const out = line.match(/-out(?:=|\s+)(\S+)/)?.[1];
      plan = out || "";
      emit(
        "Plan · 1 to add, 0 to change, 0 to destroy\n" +
          (out ? "Review file · " + out : "No plan file saved") +
          "\nApplied changes · 0",
      );
    } else if (cmd === "pg_dump" && a === "-Fc" && rest[0] === ">" && rest[1]) {
      files.set(rest[1], "backup:" + b);
      emit("Custom archive created · " + rest[1]);
    } else if (cmd === "pg_restore" && a === "-d") {
      const source = files.get(rest[0])?.split("backup:")[1];
      if (!source) missing("Create this archive before restoring it.");
      if (source === b) missing("Restore into a separate scratch database.");
      archive = source + " → " + rest[0] + " → " + b;
      emit("Restored " + source + " into " + b + " · 3 sample rows verified");
    } else
      missing(
        "Unknown operation in this local model. Reset to see an example of the supported syntax.",
      );
  }
  if (observe) {
    const measured: Record<string, string> = {
      "Open a terminal and run a command": cwd,
      "Terminal navigation": cwd,
      "Pipes & redirection": files.get("total.txt") ?? "",
      "Linux permissions": (modes.get("notes.txt") ?? 0o600).toString(8),
      "VS Code workspace": workspace,
      "Git staging": committed.sort().join(", "),
      "Git branches": branch,
      "GitHub pull requests": change,
      "Virtual environments": environment,
      "Package managers": packages,
      "Run a disposable container": container,
      "Terraform plans": plan,
      "Tested backups": archive,
      "Open-source contribution": summary,
    };
    return (
      measured[observe]?.trim() || "No result recorded for this operation."
    );
  }
  return transcript.join("\n") + "\nFolder · " + cwd;
}

// A bounded interpreter for the examples' integer operations. Never evaluate
// C or JavaScript from an editor on the application's thread.
function integers(code: string, measure = false) {
  const values = new Map<string, number>(),
    pointers = new Map<string, string>();
  const output: string[] = [];
  const target = (name: string) =>
    name.startsWith("*")
      ? (pointers.get(name.slice(1)) ??
        missing("Initialize the pointer before using it."))
      : name;
  const number = (term: string) =>
    /^-?\d+$/.test(term)
      ? Number(term)
      : (values.get(target(term)) ?? missing("Unknown integer " + term));
  function compute(expr: string): number {
    const match = expr.match(
      /^(\*?\w+|-?\d+)\s*(?:(<<|>>|[-+*/%])\s*(\*?\w+|-?\d+))?$/,
    );
    if (!match) return missing("Use a single integer operation per statement.");
    const x = number(match[1]),
      op = match[2];
    if (!op) return x;
    const y = number(match[3]);
    if (!y && (op === "/" || op === "%"))
      missing("Division by zero is undefined.");
    if ((op === "<<" || op === ">>") && (y < 0 || y >= 32))
      missing("The shift count must fit the 32-bit word.");
    return (
      {
        "+": x + y,
        "-": x - y,
        "*": x * y,
        "/": Math.trunc(x / y),
        "%": x % y,
        "<<": x << y,
        ">>": x >> y,
      } as Record<string, number>
    )[op];
  }
  for (const line of code
    .replace(/\/\/.*$/gm, "")
    .replace(/^[ \t]*#.*$/gm, "")
    .replace(/int\s+main\s*\(\s*(?:void)?\s*\)\s*\{|\}|return\s+0\s*;/g, "")
    .split(";")
    .map((v) => v.trim())
    .filter(Boolean)) {
    const pointer = line.match(/^int\s*\*\s*(\w+)\s*=\s*&\s*(\w+)$/);
    if (pointer) {
      number(pointer[2]);
      pointers.set(pointer[1], pointer[2]);
      output.push(pointer[1] + " → " + pointer[2]);
      continue;
    }
    const print = line.match(/^printf\s*\(\s*"%[diu](?:\\n)?"\s*,\s*(.+)\)$/);
    if (print) {
      output.push(
        "stdout · " + compute(print[1].trim().replace(/^\(([^()]+)\)$/, "$1")),
      );
      continue;
    }
    const m = line.match(
      /^(?:unsigned\s+)?(?:int\s+)?(\*?\w+)\s*(<<|>>|[-+*/%])?=\s*(.+)$/,
    );
    if (!m)
      return missing(
        "Use int declarations, pointer assignments and printf with %d or %u.",
      );
    const name = target(m[1]),
      value = compute((m[2] ? name + " " + m[2] + " " : "") + m[3]);
    if (
      !Number.isSafeInteger(value) ||
      value < -2147483648 ||
      value > 2147483647
    )
      missing("Use small integers within this demonstration’s range.");
    values.set(name, value);
    output.push(name + " = " + value + " · " + (value >>> 0).toString(2) + "₂");
  }
  return (
    measure ? output.filter((x) => x.startsWith("stdout · ")) : output
  ).join("\n");
}

function response(code: string) {
  const [first, ...headers] = code.trim().split(/\r?\n/);
  const m = first.match(
    /^(GET|PUT|POST|DELETE|PATCH|HEAD) (\/\S*) HTTP\/1\.1$/,
  );
  if (!m)
    return missing(
      "Start with a method, a path and HTTP/1.1 separated by spaces.",
    );
  const host = headers
    .find((h) => /^host:/i.test(h))
    ?.slice(5)
    .trim()
    .toLowerCase();
  if (!host) return missing("HTTP/1.1 needs a Host header.");
  const resources = new Map([
    ["/guide.txt", "Platform 1 · westbound"],
    ["/status.txt", "Online"],
    ["/stops/29", "River Road"],
    ["/stops/12", "Town Hall"],
    ["/lines/19", "Blue"],
    ["/lines/7", "Green"],
    ["/stops/44", "Willow Street"],
    ["/fares.txt", "Day pass 4"],
  ]);
  const [, method, url] = m;
  const text = resources.get(url);
  const status = !text
    ? "404 Not Found"
    : method === "GET" || method === "HEAD"
      ? "200 OK"
      : method === "PUT" && url.startsWith("/lines/")
        ? "204 No Content"
        : "405 Method Not Allowed";
  return (
    method +
    " " +
    host +
    url +
    "\nHTTP/1.1 " +
    status +
    (method === "GET" && text ? "\n" + text : "")
  );
}
export function illustrate(title: string, source: string, measure = false) {
  const code = source.trim();
  try {
    if (!code) missing("Enter an instruction to run.");
    if (
      [
        "Compile and run your first C file",
        "CPU instructions",
        "C expressions",
        "Memory & pointers",
      ].includes(title)
    )
      return integers(code, measure);
    if (
      [
        "Watch a request travel to a server",
        "HTTP requests",
        "REST semantics",
      ].includes(title)
    )
      return response(code);
    switch (title) {
      case "MongoDB documents": {
        const m = code.match(
          /^db\.fleet\.find\(\s*\{\s*["']info\.seats["']\s*:\s*\{\s*["']?\$(gte|gt|lte|lt|eq)["']?\s*:\s*(\d+)\s*\}\s*\}\s*\);?$/,
        );
        if (!m)
          return missing(
            "Use fleet.find with info.seats and one of $gt, $gte, $lt, $lte or $eq.",
          );
        const n = Number(m[2]);
        const rows = [12, 18, 26].filter(
          (x) =>
            ({ gt: x > n, gte: x >= n, lt: x < n, lte: x <= n, eq: x === n })[
              m[1] as "gt" | "gte" | "lt" | "lte" | "eq"
            ],
        );
        return JSON.stringify(
          rows.map((seats) => ({ info: { seats } })),
          null,
          2,
        );
      }
      case "Redis expiration": {
        const m = code.match(/^SET\s+(\S+)\s+(\S+)\s+EX\s+(\d+)$/i);
        if (!m || +m[3] < 1 || !Number.isSafeInteger(+m[3]))
          return missing("Give EX a positive duration in seconds.");
        return (
          "OK · " +
          m[1] +
          "\n" +
          [0, 60, 120]
            .map(
              (t) =>
                t +
                " s · " +
                (t >= +m[3]
                  ? "expired"
                  : m[2] + " · " + (+m[3] - t) + " s left"),
            )
            .join("\n")
        );
      }
      case "Neo4j relationships": {
        const m = code.match(
          /^MATCH\s+\(b:Bus\)-\[:(\w+)\]->\(l:Line\)\s+RETURN\s+([bl])\.name;?$/i,
        );
        if (!m)
          return missing(
            "Use a directed Bus to Line pattern and return b.name or l.name.",
          );
        return m[1] === "ON"
          ? m[2] === "b"
            ? "Raven\nWren"
            : "Red\nBlue"
          : "No matching relationships.";
      }
      case "GraphQL selection": {
        const m = code.match(
          /^query\s*\{\s*line\(id:\s*(\d+)\)\s*\{([\w\s,]+)\}\s*\}$/,
        );
        if (!m)
          return missing("Select fields from line(id: 27) inside a query.");
        const line: Record<string, string | number> = {
          id: +m[1],
          code: "M",
          stops: 8,
        };
        const keys = m[2].trim().split(/[\s,]+/);
        if (keys.some((k) => !Object.hasOwn(line, k)))
          missing("Available fields are id, code and stops.");
        return JSON.stringify(
          {
            data: {
              line:
                +m[1] === 27
                  ? Object.fromEntries(keys.map((k) => [k, line[k]]))
                  : null,
            },
          },
          null,
          2,
        );
      }
      case "Docker images": {
        const file = code.match(/^COPY (\S+) (\S+)$/m),
          cmd = code.match(/^CMD (\[.*\])$/m),
          base = code.match(/^FROM (\S+)$/m);
        if (!file || !cmd || !base)
          return missing("Supply FROM, COPY and a JSON array for CMD.");
        const args = JSON.parse(cmd[1]);
        if (args[1] !== file[2])
          missing(
            "The launch path is missing. Compare CMD with the COPY destination.",
          );
        return (
          "Base · " +
          base[1] +
          "\n" +
          file[1] +
          " → " +
          file[2] +
          "\nWould start · " +
          args.join(" ")
        );
      }
      case "Pipeline dependencies": {
        const row = code.split(/\s*(>>|<<)\s*/);
        if (
          row.length < 3 ||
          !row.every((x, j) => (j % 2 ? x === row[1] : /^\w+$/.test(x)))
        )
          missing("Use a single chain of named tasks and consistent arrows.");
        const order = row.filter((x, j) => j % 2 === 0);
        if (new Set(order).size !== order.length)
          missing("A task cannot depend on itself.");
        return (
          "Ready first → last\n" +
          (row[1] === "<<" ? order.reverse() : order).join(" → ")
        );
      }
      case "Continuous delivery": {
        const name = code.match(/jobs:\s+(\w+):/)?.[1],
          needs = code.match(/needs:\s*(\w+)/)?.[1];
        if (!name || !needs)
          return missing("Define a job with one prerequisite using needs.");
        if (name === needs) missing("A job cannot depend on itself.");
        return !["unit_tests", "validate"].includes(needs)
          ? "Unknown prerequisite · " + needs
          : needs +
              " passed → " +
              name +
              " starts\n" +
              needs +
              " failed → " +
              name +
              " skipped";
      }
      case "Agent permissions": {
        const access = code.match(/contents:\s*(\w+)/)?.[1];
        if (!access || !["none", "read", "write"].includes(access))
          return missing("Use none, read or write for contents.");
        return (
          "Read contents · " +
          (access === "none" ? "denied" : "allowed") +
          "\nWrite contents · " +
          (access === "write" ? "allowed" : "denied")
        );
      }
      case "MCP tools": {
        const req = JSON.parse(code);
        if (req.jsonrpc !== "2.0")
          missing("Set jsonrpc to the protocol version string 2.0.");
        const result =
          req.method === "tools/list"
            ? {
                tools: [
                  {
                    name: "read_stop",
                    description: "Read a practice stop by ID",
                  },
                ],
              }
            : req.method === "tools/call" && req.params?.name === "read_stop"
              ? {
                  content: [
                    {
                      type: "text",
                      text:
                        req.params.arguments?.id === 24
                          ? "West station"
                          : req.params.arguments?.id === 38
                            ? "South pier"
                            : "No matching stop",
                    },
                  ],
                }
              : missing(
                  "The local server supports tools/list and a read_stop tool call.",
                );
        return JSON.stringify({ jsonrpc: "2.0", id: req.id, result }, null, 2);
      }
    }
    return terminal(code, measure ? title : undefined);
  } catch (reason) {
    return (
      "Check your input · " +
      (reason instanceof Error ? reason.message : "Invalid command")
    );
  }
}
