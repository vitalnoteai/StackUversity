// Each exercise has a reversible experiment and a separate, two-part task.
// Only the task's second part uses the original placement answer.
type Experiment = {
  label: string;
  values: string[];
  run: (value: string) => [string, string];
  method: string;
  situation: string;
  question: string;
  choices: [string, string];
  tip: string;
};
export const experiments: Record<string, Experiment[]> = {
  files: [
    {
      label: "Saved filename",
      values: ["rounds.py.txt", "clock.py.txt", "weather.py.txt"],
      run: (name) => [name, name.slice(0, name.lastIndexOf("."))],
      method:
        "A plain text editor may append its own extension. Remove only the last suffix to recover the Python filename.",
      situation:
        "A plain text editor saved first.py.txt. You need Python source.",
      question: "Which part determines the current extension?",
      choices: [
        "The suffix after the last dot",
        "The letters before the first dot",
      ],
      tip: "Read the name from right to left. Keep the original stem and the suffix for Python source.",
    },
    {
      label: "Current folder",
      values: ["Dock/logs", "Bay/code", "Studio/drafts"],
      run: (path) => [
        path + " → move up one level",
        path.split("/").slice(0, -1).join("/"),
      ],
      method:
        "Start in the current folder. Moving to its parent removes exactly one folder from the end of the path.",
      situation:
        "Your terminal is in Harbor/data. Your script lives one folder above it.",
      question: "Which folder contains the script?",
      choices: ["Harbor", "data"],
      tip: "Use the relative shorthand for one level up. The single-dot shorthand stays in place.",
    },
    {
      label: "Working folder",
      values: ["Harbor", "Harbor/tools", "Harbor/data"],
      run: (folder) => [
        folder + " → python3 clock.py\nFile saved in Harbor/tools",
        folder === "Harbor/tools"
          ? "Clock launched"
          : "File missing from " + folder,
      ],
      method:
        "A relative script path starts in the terminal’s current folder. Compare it to where the file is saved.",
      situation:
        "The Python interpreter opens but reports it cannot find first.py.",
      question: "Which step succeeded?",
      choices: ["Starting Python", "Opening the script"],
      tip: "An interpreter that reports a missing file is already running. Check how it resolves the file path.",
    },
    {
      label: "Environment name",
      values: ["sandbox", "local", "lab"],
      run: (name) => ["python3 -m venv ." + name, "." + name],
      method:
        "The final argument names the environment folder. A leading dot is part of that name.",
      situation:
        "Create a private environment with the name venv and a leading dot.",
      question:
        "Which part of the creation command identifies the private folder?",
      choices: ["The final path", "The interpreter command"],
      tip: "Type only the folder name, including its prefix. Leave out the interpreter and options.",
    },
  ],
  shell: [
    {
      label: "Folder",
      values: ["Red Oak", "East Pier", "Lake View"],
      run: (name) => ['cd "' + name + '"', "/home/demo/" + name],
      method:
        "The command starts in /home/demo. Quotes keep a multiword folder name together as one argument.",
      situation:
        "You are in the folder containing North Bay. You want to work inside North Bay.",
      question: "How many path arguments does the command need?",
      choices: ["One path", "One argument per word"],
      tip: "Keep both words inside one pair of straight double quotes and put a space after the command.",
    },
    {
      label: "Text",
      values: ["Go", "Three", "Signal"],
      run: (text) => [
        "printf '" + text + "' → wc -c",
        String(new TextEncoder().encode(text).length) + " bytes",
      ],
      method:
        "A pipeline sends the first command’s output directly to the next command. Here wc counts bytes without a trailing newline.",
      situation:
        "You want wc to count text from printf in Bash without making a temporary file.",
      question: "Where must the output of printf go?",
      choices: ["Into the next command", "Into a file on disk"],
      tip: "Use a single shell operator between the processes. File redirection has a different symbol.",
    },
    {
      label: "Limit",
      values: ["20", "30", "75"],
      run: (n) => ["limit=" + n + '\necho "$limit"', n],
      method:
        "Assignment in Bash puts the variable name on the left and value on the right with no spaces. Expansion reads the value.",
      situation:
        "A Bash script reads the variable port. It needs the value 9000.",
      question: "What operation prepares the variable?",
      choices: ["Assign a value", "Print the existing value"],
      tip: "Start with the exact variable name. The dollar sign is for reading its value.",
    },
  ],
  git: [
    {
      label: "Changed file",
      values: ["log.txt", "orders.csv", "report.md"],
      run: (name) => ["git add " + name, "Staged snapshot of " + name],
      method:
        "Name just the file you want. Git stages its current contents and leaves other edits alone.",
      situation:
        "You edited notes.txt and menu.txt. Only notes.txt belongs in the next commit.",
      question: "Which file should remain unstaged?",
      choices: ["menu.txt", "notes.txt"],
      tip: "Use the staging subcommand followed by just the selected file.",
    },
    {
      label: "Working value",
      values: ["6", "10", "14"],
      run: (n) => [
        "HEAD 2 · index 4 · working " + n + "\ngit diff",
        "Unstaged change +" + (Number(n) - 4),
      ],
      method:
        "The default diff compares the working copy with the index. Comparing the index to the last commit needs a different option.",
      situation:
        "You staged a change to notes.txt, then edited it again. Review only what will enter a plain commit.",
      question: "Which two versions should you compare?",
      choices: ["The index and last commit", "The working copy and index"],
      tip: "Start with the command for inspecting differences. Use its long option for the index snapshot.",
    },
    {
      label: "Existing branch",
      values: ["demo", "feature", "report"],
      run: (name) => ["git switch " + name, "Active branch · " + name],
      method:
        "Selecting an existing branch takes just its name. The creation flag is for a new branch.",
      situation:
        "A local branch named retry already exists. You need to work there.",
      question: "Is a branch creation flag needed?",
      choices: ["Use the existing branch", "Create another branch"],
      tip: "Pass one existing local name after the branch selection command.",
    },
  ],
  sql: [
    {
      label: "State",
      values: ["ready", "held", "closed"],
      run: (value) => [
        "WHERE state = '" + value + "'",
        ["ready", "closed", "held", "closed", "held", "closed"].filter(
          (v) => v === value,
        ).length + " matching rows",
      ],
      method:
        "The sample has one ready row, two held rows and three closed rows. SQL uses single quotes for a text literal.",
      situation: "Filter the state column to the text value open.",
      question: "How should SQL interpret open?",
      choices: ["A text literal", "A column name"],
      tip: "Use straight single quotes around only the text value. Omit the rest of the predicate.",
    },
    {
      label: "Quantities",
      values: ["NULL, 5, NULL", "9, 0, 3", "NULL, NULL, NULL"],
      run: (values) => [
        "COUNT(qty) for " + values,
        String(values.split(", ").filter((v) => v !== "NULL").length),
      ],
      method:
        "COUNT(column) counts all known values, including zero. It skips missing entries.",
      situation: "The units column contains 2, NULL and 0.",
      question: "What is COUNT(units) counting?",
      choices: ["Known quantities", "Every row regardless of value"],
      tip: "Mark missing entries first. A recorded zero is different from a missing value.",
    },
    {
      label: "Column",
      values: ["cost", "price", "weight"],
      run: (name) => ["Find missing values in " + name, name + " IS NULL"],
      method:
        "Missing data needs a dedicated predicate. Ordinary equality does not match a missing value.",
      situation:
        "Your inventory query must find rows where units was never recorded.",
      question: "Which rows should survive the filter?",
      choices: ["Rows with a missing quantity", "Rows with a recorded zero"],
      tip: "Begin with the column name. Use uppercase keywords for the missing-value test.",
    },
  ],
  js: [
    {
      label: "Index",
      values: ["0", "1", "2"],
      run: (i) => [
        "const ids = [6, 9, 12]\nids[" + i + "]",
        String([6, 9, 12][Number(i)]),
      ],
      method:
        "An array starts at index zero. Moving the index up by one moves to the next element.",
      situation: "For const a = [4, 7], inspect a[1].",
      question: "Which position does the index select?",
      choices: ["The second position", "The first position"],
      tip: "Count from index zero. Enter the value at the requested position, not its index.",
    },
    {
      label: "Left operand",
      values: ["8", "'8'", "9"],
      run: (value) => [
        value + " === 8",
        value === "8"
          ? "Same type and value"
          : value === "9"
            ? "Different values"
            : "Different types",
      ],
      method:
        "Strict equality compares both type and value. Quotes change a number into text.",
      situation: "Compare the expression '3' === 3.",
      question: "What does strict equality compare?",
      choices: ["Type and value", "Printed characters alone"],
      tip: "Identify the type of each operand before deciding whether they are equal.",
    },
    {
      label: "Increase",
      values: ["1", "2", "4"],
      run: (inc) => [
        "[4,8].map(x => x + " + inc + ")",
        JSON.stringify([4, 8].map((x) => x + Number(inc))),
      ],
      method:
        "map applies the same transformation independently to each element, preserving the order.",
      situation: "Evaluate [2,3].map(x => x + 1).",
      question: "Which operation happens for each item?",
      choices: ["Increase it once", "Combine it with the next item"],
      tip: "Apply the arrow function to the first element, then repeat for the second. Keep the array brackets.",
    },
  ],
  ts: [
    {
      label: "Assigned value",
      values: ["3", "'open'", "'03'"],
      run: (value) => [
        "const label: ? = " + value,
        "const label: " +
          (value.startsWith("'") ? "string" : "number") +
          " = " +
          value,
      ],
      method:
        "Look at the value on the right. A text literal and a numeric literal require different primitive types.",
      situation: "Fill in the annotation for const ready: ? = true.",
      question: "What does the question mark represent?",
      choices: ["The declared type", "The assigned value"],
      tip: "Look for the primitive type that represents the two possible truth values.",
    },
    {
      label: "Second allowed type",
      values: ["number", "undefined", "boolean"],
      run: (name) => ["Allow text or " + name, "string | " + name],
      method:
        "Each side of a union names a permitted type. A missing property can produce undefined.",
      situation: "A form field accepts either text or an explicit null value.",
      question: "What kind of annotation accepts alternatives?",
      choices: ["A union", "A single string type"],
      tip: "Supply only the second member of the union. Distinguish an explicit empty value from a missing property.",
    },
    {
      label: "Operation",
      values: ["Number('8')", "'8' as unknown as number", "String(8)"],
      run: (value) => [
        value,
        value === "Number('8')"
          ? "number · 8"
          : value === "String(8)"
            ? "string · '8' after conversion"
            : "string · '8' unchanged",
      ],
      method:
        "A conversion function runs at runtime. The compiler removes a type assertion when producing JavaScript.",
      situation:
        "A network response contains the text '5'. You want a numeric value at runtime.",
      question: "Which operation actually runs during execution?",
      choices: ["A conversion function", "A type assertion"],
      tip: "Trace the emitted JavaScript. Ask whether an operation remains that can change the original value.",
    },
  ],
};
