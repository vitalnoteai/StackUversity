import { sameOutput } from "../output.ts";
import type { Log } from "../engine.ts";
export const preparation = [
  {
    id: "files",
    title: "Your first workspace",
    anchor: "1-basics-read",
    steps: [
      [
        "Files and folders",
        "Create a folder called Harbor in Documents. On Windows turn on File name extensions in Explorer. On macOS show all extensions in Finder settings. On Linux check the full filename in Properties. A plain text editor saves instructions, a terminal runs commands and the interpreter executes the program.",
        "Your editor saved first.py.txt. Type the corrected filename, keeping the stem first.",
        "first.py",
        "Remove only the .txt suffix. A .py file contains Python source.",
      ],
      [
        "Location",
        "Open the folder in an editor. A terminal starts in a working directory. Use Get-Location in PowerShell or pwd in Bash or Zsh. A relative path starts here and .. means the parent directory.",
        "You are inside Harbor/data. Enter the two characters that name the parent.",
        "..",
        "Use two periods without spaces. One period means this directory.",
      ],
      [
        "Run and inspect",
        "On Windows run py -3 --version in PowerShell. On macOS or Linux run python3 --version. The launcher finds the interpreter via your environment. If it is missing, use Python’s official platform installer and reopen the terminal. On a phone use the course runtime until you have a host.",
        "The interpreter opens, but it cannot find first.py. Which needs checking first, the directory or the Python version? Type directory or version.",
        "directory",
        "Compare the working folder and the actual file path.",
      ],
      [
        "Isolate dependencies",
        "From the project folder run py -3 -m venv .venv on Windows or python3 -m venv .venv on macOS or Linux. Run .venv\\Scripts\\python.exe -m pip --version on Windows or .venv/bin/python -m pip --version elsewhere. This binds the installer to that interpreter. A process inherits environment variables at launch.",
        "Type the name of the private environment directory you just specified, including its leading dot.",
        ".venv",
        "A leading dot is part of the directory name. Keep this environment out of Git.",
      ],
    ],
  },
  {
    id: "shell",
    title: "Reading a shell command",
    anchor: "2-start-1",
    steps: [
      [
        "Arguments",
        'A space separates arguments. Quotes group spaces inside a single path. Run mkdir "North Bay" in a disposable folder.',
        "Change into North Bay.",
        'cd "North Bay"',
        "Quote both words together or escape the space.",
      ],
      [
        "Pipes",
        "In Bash, printf 'A' | wc -c passes output to another process. PowerShell passes objects, as in Get-Process | Select-Object -First 1. Redirection with > can overwrite a file.",
        "Type the symbol that connects two commands in a pipeline.",
        "|",
        "The vertical bar sends the result to another command.",
      ],
      [
        "Variables",
        "In Bash set port=8000 and read it with echo \"$port\". In PowerShell set $env:PORT = '8000' and read $env:PORT. Case and spaces around assignment differ by shell.",
        "Enter the Bash assignment for port 9000.",
        "port=9000",
        "No spaces around the equals sign in this Bash assignment.",
      ],
    ],
  },
  {
    id: "git",
    title: "Read the change before committing",
    anchor: "2-level-5",
    steps: [
      [
        "Command grammar",
        "Git commands follow git, subcommand, options and paths. Run git init in a disposable folder and git status. Save notes.txt. git add stages a snapshot, not future edits.",
        "Stage only notes.txt.",
        "git add notes.txt",
        "Name the file after the add subcommand.",
      ],
      [
        "Edited twice",
        "Edit notes.txt again. git diff compares working and staged content. git diff --staged compares staged content with the current commit.",
        "Enter the command that previews the staged change.",
        "git diff --staged",
        "The double hyphen introduces a long option.",
      ],
      [
        "Branches",
        "git switch -c trial creates a branch after your first commit. Without -c, switch selects an existing branch.",
        "Switch to the existing branch named retry.",
        "git switch retry",
        "Leave out -c when the branch exists.",
      ],
    ],
  },
  {
    id: "sql",
    title: "Read a query",
    anchor: "7-start-1",
    steps: [
      [
        "Names and literals",
        "SELECT chooses columns. FROM names a table. WHERE filters rows. Single quotes surround text values. A semicolon ends a statement.",
        "Complete WHERE state = ... with the quoted text open.",
        "'open'",
        "Use straight single quotes around the value.",
      ],
      [
        "Missing data",
        "COUNT(*) counts rows. COUNT(units) counts known values. A missing value is NULL.",
        "For units 2, NULL, 0 enter COUNT(units).",
        "2",
        "Zero is a known number.",
      ],
      [
        "Predicates",
        "Equality with NULL produces unknown. Use IS NULL to test missingness.",
        "Write the predicate for missing units.",
        "units IS NULL",
        "Use IS NULL after the column name.",
      ],
    ],
  },
  {
    id: "js",
    title: "JavaScript expressions",
    anchor: "8-level-4",
    steps: [
      [
        "Values",
        "const id = '03' binds a string. Square brackets select by zero-based index. A dot accesses a property. Parentheses invoke a function.",
        "For const a = [4, 7], enter the value of a[1].",
        "7",
        "Index zero holds the first element.",
      ],
      [
        "Comparison",
        "= assigns. === compares type and value. A quoted number is text. Braces group a block or object.",
        "Enter true or false for '3' === 3.",
        "false",
        "The text and number have different types.",
      ],
      [
        "Arrow functions",
        "In [2,3].map(x => x + 1), map applies the arrow function to each value.",
        "Enter the resulting array.",
        "[3,4]",
        "Add one to each element.",
      ],
    ],
  },
  {
    id: "ts",
    title: "TypeScript before the build",
    anchor: "8-level-7",
    steps: [
      [
        "Annotations",
        "const units: number = 3 gives units a numeric type. The colon starts the annotation. The equals sign starts the value.",
        "Which type replaces the question mark in const ready: ? = true?",
        "boolean",
        "true and false are boolean values.",
      ],
      [
        "Unions",
        "A vertical bar permits alternatives. An optional property can be undefined. Check which member you have before using a method.",
        "Complete string | ... to allow an explicit null value.",
        "null",
        "Use the lowercase keyword null.",
      ],
      [
        "Runtime checks",
        "TypeScript erases annotations when it emits JavaScript. An assertion does not inspect network data. Validate unknown input first.",
        "Enter yes or no. Does writing as number turn '5' into a number?",
        "no",
        "Use a runtime check or explicit conversion.",
      ],
    ],
  },
];
export const prepKey = (id: string) => "stage.prep." + id;
export function duePrep(id: string, log: Log) {
  // Play, the code editor and the guide retain distinct resumable records.
  if (
    ["pass.", "draft.", "draft.pass.", "draft.lab.", "draft.guide."].some(
      (prefix) => log[prefix + id],
    )
  )
    return;
  return preparation.find(
    (p) => p.anchor === id && !log[prepKey(p.id)]?.value?.done,
  );
}
export function correct(expected: string, input: string) {
  const answer = input.trim().replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
  if (expected === 'cd "North Bay"') {
    // Preserve whitespace inside the quoted directory name.
    return /^(?:cd|Set-Location)\s+(?:--\s+)?(?:"North Bay"|'North Bay'|North\\ Bay)\/?$/.test(
      answer,
    );
  }
  if (sameOutput(expected, answer)) return true;
  switch (expected) {
    case "git diff --staged":
      return /^git\s+diff\s+--(?:cached|staged)(?:\s+--)?$/.test(answer);
    case "git switch retry":
      return /^git\s+(?:switch|checkout)\s+(['"]?)retry\1$/.test(answer);
    case "git add notes.txt":
      return /^git\s+add\s+(?:--\s+)?(['"]?)(?:\.\/)?notes\.txt\1$/.test(
        answer,
      );
    case "port=9000":
      return /^(?:export\s+)?port=(['"]?)9000\1$/.test(answer);
    case "units IS NULL":
      return /^(?:units|"units")\s+(?:is\s+null|isnull)\s*;?$/i.test(answer);
    case "'open'":
      return /^'open'\s*;?$/.test(answer);
    case "directory":
    case "no":
      return answer.toLowerCase() === expected;
    default:
      return false;
  }
}
