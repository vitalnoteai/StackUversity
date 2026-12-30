// A disposable two-file working tree. Record staged contents separately from
// live edits so changing a file after add never silently changes the commit.
export function repository([session, actions]: string[], variant: number) {
  const work = new Map([
    ["report.py", "v2"],
    ["notes.md", "draft"],
  ]);
  if (variant) work.set("scratch.txt", "extra");
  const index = new Map<string, string>();
  const history: string[] = [];
  let branch = "main";
  if (session === "Staged report") index.set("report.py", "v2");
  let output = "";
  const list = (files: Map<string, string>) =>
    [...files]
      .map(([f, v]) => f + "@" + v)
      .sort()
      .join(", ") || "none";
  for (const input of actions.trim().split("\n")) {
    const cmd = input.trim().replace(/\s+/g, " ");
    const [, path] = /^git add (.+)$/.exec(cmd) ?? [];
    const [, name] = /^git switch -c ([a-z][a-z0-9-]*)$/.exec(cmd) ?? [];
    const [, message] = /^git commit -m ["']([^"']+)["']$/.exec(cmd) ?? [];
    if (path === ".")
      for (const [file, content] of work) index.set(file, content);
    else if (path && work.has(path)) index.set(path, work.get(path)!);
    else if (cmd === "git restore --staged notes.md") index.delete("notes.md");
    else if (cmd === "git status" || cmd === "git status --short")
      output = "Status\n";
    else if (cmd === "git diff --staged") output = "Staged comparison\n";
    else if (name && name !== branch) branch = name;
    else if (message?.trim()) {
      if (!index.size)
        return "Nothing staged. Choose a file before committing.";
      history.push(branch + " · " + list(index));
      for (const [file, content] of index)
        if (work.get(file) === content) work.delete(file);
      index.clear();
    } else
      return (
        "Check the command, file and arguments on this line: " +
        cmd.slice(0, 100)
      );
  }
  const other = new Map([...work].filter(([k, v]) => index.get(k) !== v));
  return (
    output +
    "Branch " +
    branch +
    "\nCommit " +
    (history.join(" / ") || "none") +
    "\nStaged " +
    list(index) +
    "\nUnstaged " +
    list(other)
  );
}
