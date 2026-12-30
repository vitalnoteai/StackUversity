import { panel, type Module } from "./model.ts";
import { repository } from "./repository.ts";

export const desktop: Module[] = [
  {
    chapter: "Find, edit and run the right file",
    lessons: [
      panel({
        key: "windows-name",
        tool: "windows",
        title: "Reveal the complete file name",
        goal: "Use the last extension to tell scripts and text documents apart.",
        idea: "The last part of a file name, such as `.txt` or `.py`, is its extension. File Explorer can hide that part. A file that looks like `report.py` might have the full name `report.py.txt`. Turn on file name extensions before you decide which file to edit or run.",
        why: "In Windows File Explorer, turn on File name extensions under View. The extension after the final dot is part of a file’s name. It is easy to save a script with an extra .txt when extensions are hidden.",
        fields: [
          [
            "File",
            "Select an entry from the practice folder.",
            ["report.py.txt", "plan.txt", "run.py"],
          ],
          [
            "File name extensions",
            "Showing extensions reveals the entire name.",
            ["Hidden", "Shown"],
          ],
        ],
        demo: ["report.py.txt", "Hidden"],
        compare: [
          1,
          "Shown",
          "Revealing the last extension shows why the file looked like a Python script.",
        ],
        practice:
          "Toggle the view. Try the same setting for run.py and observe the change.",
        tip: "Check file names before deciding which editor to use.",
        trap: "Changing the view leaves the file’s contents and its real name unchanged.",
        predict: [
          ["plan.txt", "Hidden"],
          "What name is visible with the final extension hidden?",
          "plan",
        ],
        change: "Select run.py and make its full name visible.",
        start: ["plan.txt", "Hidden"],
        hint: "The name shown should end in .py.",
        expected: ["run.py"],
        needs: ["read-file"],
        context:
          "This simulated Explorer folder contains report.py.txt, plan.txt and run.py. File name extensions controls whether the final suffix appears.",
        run: ([name, view]) =>
          view === "Shown" ? name : name.slice(0, name.lastIndexOf(".")),
      }),
      panel({
        key: "windows-rename",
        tool: "windows",
        title: "Rename the script without losing it",
        goal: "Correct an accidental .txt extension on an existing Python file.",
        idea: "A rename changes the label on an existing file while keeping its contents. First select the file that already contains your code. Choose Rename and replace the whole name, including its last extension. If the old `.txt` remains at the end, Windows still sees a text file.",
        why: "Choose the file and Rename. Type the entire new name and confirm it. Renaming an existing script fixes its name, but cannot turn arbitrary text into Python.",
        fields: [
          [
            "Selected file",
            "The folder also contains a note. Choose which file to rename.",
            ["daily.py.txt", "ideas.txt"],
          ],
          [
            "New name",
            "Enter the final name including the intended extension.",
          ],
        ],
        demo: ["daily.py.txt", "tasks.py"],
        compare: [
          1,
          "tasks.py.txt",
          "Leaving .txt on the end keeps a text extension.",
        ],
        practice:
          "Rename the script to summary.py, then change the selected file. Notice which original name remains.",
        tip: "Work in a practice folder so accidental changes cannot affect important documents.",
        trap: "If an extra extension is hidden, typing another extension can produce a double suffix.",
        predict: [
          ["daily.py.txt", "run.py"],
          "Which name now holds the script?",
          "run.py",
        ],
        change:
          "Rename the supplied script to weekly.py. Keep ideas.txt exactly where it is.",
        start: ["ideas.txt", "weekly.txt"],
        hint: "Check both the selected source and the destination extension.",
        expected: ["Script · weekly.py\nNote · ideas.txt"],
        needs: ["windows-name"],
        context:
          "In this training folder daily.py.txt contains Python code. The other file, ideas.txt, contains a note.",
        run: ([name, to]) =>
          !to.trim() || to.includes("/")
            ? "Choose a file name"
            : "Script · " +
              (name === "daily.py.txt" ? to : "daily.py.txt") +
              "\nNote · " +
              (name === "ideas.txt" ? to : "ideas.txt"),
      }),
      panel({
        key: "mac-path",
        tool: "mac",
        title: "Locate a folder in Finder",
        goal: "Match a Finder selection with a complete path.",
        idea: "A path describes the folders you pass through to reach a file or folder. On a Mac, `/` separates the steps. In `/Users/Ari/Documents/reports`, start in Users, open Ari’s home folder, then Documents, then reports. Two people can have folders called reports in different places.",
        why: "Finder displays the contents of a folder. Show the path bar from the View menu to see its enclosing folders. Starting with a slash gives a path from the top of the file system.",
        fields: [
          [
            "Home folder",
            "A Mac home folder lives below /Users.",
            ["Ari", "Sam"],
          ],
          [
            "Location",
            "The next folder separates work from downloads.",
            ["Documents", "Downloads"],
          ],
          [
            "Project",
            "The last name identifies the selected folder.",
            ["reports", "practice"],
          ],
        ],
        demo: ["Ari", "Documents", "reports"],
        compare: [
          1,
          "Downloads",
          "The same project name in a different parent folder points somewhere else.",
        ],
        practice:
          "Change one folder at a time and read the path from left to right.",
        tip: "Two folders can have the same name. Compare the full paths.",
        trap: "Selecting a file inside a folder adds one more name to the location.",
        predict: [
          ["Sam", "Documents", "practice"],
          "What is the complete path?",
          "/Users/Sam/Documents/practice",
        ],
        change: "Select the reports folder inside Sam’s Downloads.",
        start: ["Ari", "Documents", "practice"],
        hint: "Choose the user, parent and project in order.",
        expected: ["/Users/Sam/Downloads/reports"],
        needs: ["read-file"],
        context:
          "Build a full Finder path starting at /Users. Pick the account, its parent folder and the project in that order.",
        run: (v) => "/Users/" + v.join("/"),
      }),
      panel({
        key: "mac-terminal",
        tool: "mac",
        title: "Open Terminal at a project",
        goal: "Check that Terminal opens in the same directory selected in Finder.",
        idea: "A Terminal window has a working directory, the folder where commands start looking for files. Opening Terminal at a Finder selection sets that starting point. Opening it at home can take you somewhere else. Type `pwd` to print the current folder’s full path before running a script.",
        why: "On a Mac, use the folder’s New Terminal at Folder service when available. Run pwd, short for print working directory. It reports where commands will start.",
        fields: [
          [
            "Finder selection",
            "Choose a folder. Both contain a script called report.py.",
            ["/Users/Ari/demo", "/Users/Ari/work"],
          ],
          [
            "Open",
            "A new window in this training session starts at the home folder. Opening at the selection uses the named folder.",
            ["At selection", "At home"],
          ],
          ["Command", "Type pwd to print the current folder."],
        ],
        demo: ["/Users/Ari/demo", "At selection", "pwd"],
        compare: [
          1,
          "At home",
          "Opening at home leaves the terminal one level above the project.",
        ],
        practice: "Open the work folder both ways and run pwd.",
        tip: "Confirm the folder before running a command that creates files.",
        trap: "An unrelated terminal window does not track Finder navigation automatically.",
        predict: [
          ["/Users/Ari/work", "At home", "pwd"],
          "Which folder does pwd display?",
          "/Users/Ari",
        ],
        change:
          "Open Terminal at the work folder and display the exact working path.",
        start: ["/Users/Ari/demo", "At home", ""],
        hint: "Use the selected location and request the working directory.",
        expected: ["/Users/Ari/work"],
        needs: ["mac-path"],
        context:
          "Ari’s home folder is /Users/Ari. The selected folder may be deeper inside it. Each attempt opens a fresh Terminal window.",
        run: ([folder, how, cmd]) =>
          cmd.trim() === "pwd"
            ? how === "At home"
              ? "/Users/Ari"
              : folder
            : "Enter a directory command.",
      }),
      panel({
        key: "terminal-ls",
        tool: "terminal",
        title: "List a project folder",
        goal: "Find your current directory and see its contents.",
        idea: "A terminal lets you type instructions and read the result. The command `pwd` tells you where you are. The command `ls` lists the names inside that folder. If you see a folder named report, you may need to enter it before you can see the script it contains.",
        why: "A terminal is a place to type instructions to a shell. Press Enter after each command. This exercise uses a Unix-style shell. pwd prints the current directory. ls lists the names inside it.",
        fields: [
          [
            "Working folder",
            "The shell starts here.",
            ["/work", "/work/report", "/work/test"],
          ],
          [
            "Command",
            "Use pwd for a location or ls for its contents. Enter only the command.",
          ],
        ],
        demo: ["/work/report", "ls"],
        compare: [
          1,
          "pwd",
          "The folder is unchanged. The command asks for a location instead of a file listing.",
        ],
        practice:
          "List /work. Change the working folder to /work/test and list it too.",
        tip: "Compare your location with your editor’s project folder.",
        trap: "A command typed at a shell prompt is different from a statement inside Python.",
        predict: [
          ["/work/test", "pwd"],
          "What location appears?",
          "/work/test",
        ],
        change:
          "List the files inside /work/test. Check that test_report.py appears.",
        start: ["/work", "pwd"],
        hint: "Choose the target folder first. Which command asks what is inside?",
        expected: ["test_report.py", "cases.txt  test_report.py"],
        needs: ["read-file"],
        context:
          "The practice computer has two folders inside /work. The report folder holds a script. The test folder holds its tests.",
        run: ([path, cmd], k) =>
          cmd.trim() === "pwd"
            ? path
            : cmd.trim() === "ls"
              ? path === "/work"
                ? "report  test"
                : path === "/work/report"
                  ? "report.py"
                  : (k ? "cases.txt  " : "") + "test_report.py"
              : "Use a command from the example.",
      }),
      panel({
        key: "terminal-cd",
        tool: "terminal",
        title: "Navigate before running a command",
        goal: "Move from a parent folder into a project and inspect it.",
        idea: "The command `cd` changes your working directory. In `cd reports`, the space separates the command from the folder name. Starting in `/work` makes that short name mean `/work/reports`. The next command runs there, so `ls` now lists the files inside reports.",
        why: "Use cd followed by a space and a child folder name. The next command runs in that folder. Here each attempt starts in /work, which has reports and drafts folders.",
        fields: [
          [
            "Change folder",
            "cd reports moves to the reports child. cd drafts moves to the other one.",
          ],
          [
            "Inspect",
            "Run pwd to display the new location or ls to list files there.",
          ],
        ],
        demo: ["cd reports", "ls"],
        compare: [
          1,
          "pwd",
          "pwd shows the result of changing folders. ls would show the files.",
        ],
        practice: "Move to drafts and inspect the path, then list its files.",
        tip: "Run pwd after moving when you are unsure of the result.",
        trap: "cd changes the active folder, so a later relative path starts in a different place.",
        predict: [
          ["cd drafts", "pwd"],
          "Which folder is now active?",
          "/work/drafts",
        ],
        change: "Move into drafts from /work and list the files there.",
        start: ["cd reports", "pwd"],
        hint: "The first line changes the directory. The second asks for the file names.",
        expected: ["weekly.py", "notes.txt  weekly.py"],
        needs: ["terminal-ls"],
        context:
          "Each run starts in /work. The child folders are reports and drafts. Run the two commands in order.",
        run: ([move, cmd], k) => {
          const dir = move.trim().split(/\s+/);
          if (
            dir.length !== 2 ||
            dir[0] !== "cd" ||
            !["reports", "drafts"].includes(dir[1])
          )
            return "Folder not found";
          return cmd.trim() === "pwd"
            ? "/work/" + dir[1]
            : cmd.trim() === "ls"
              ? dir[1] === "reports"
                ? "daily.py"
                : k
                  ? "notes.txt  weekly.py"
                  : "weekly.py"
              : "Unknown inspection command";
        },
      }),
      panel({
        key: "vscode-save",
        tool: "vscode",
        title: "Edit the file that runs",
        goal: "Use the active tab and save the correct Python script.",
        idea: "VS Code can open several files at once. The active tab tells you which file your typing changes. Save writes that tab’s current text to disk. If you discard an edit, reopening the file brings back its last saved version. Check both the tab name and the text before saving.",
        why: "In Visual Studio Code, open the project folder and choose a file in Explorer. Its tab identifies the active file. A dot on the tab means an unsaved change. Save with Ctrl+S or Command+S on a Mac.",
        fields: [
          [
            "Active tab",
            "Select which file receives the edit.",
            ["demo.py", "report.py"],
          ],
          ["Heading", "The string inside the print call is editable."],
          [
            "Action",
            "Save writes the edit to that file. Discard restores the saved text.",
            ["Save", "Discard"],
          ],
        ],
        demo: ["demo.py", "Monday", "Save"],
        compare: [
          2,
          "Discard",
          "The original heading reappears when the edit is discarded.",
        ],
        practice:
          "Change the active tab and the heading. Save, then compare the two files after reopening.",
        tip: "Run a known message first to confirm which script starts.",
        trap: "Clicking another tab changes the file you are editing.",
        predict: [
          ["report.py", "Friday", "Save"],
          "Which heading is in report.py after reopening?",
          "Friday",
        ],
        change:
          "Save the heading Weekly in report.py. Leave the sample in demo.py unchanged.",
        start: ["demo.py", "Weekly", "Discard"],
        hint: "Check the active tab and whether the edit reaches disk.",
        expected: [
          "demo.py · Demo\nreport.py · Weekly",
          "demo.py · Sample\nreport.py · Weekly",
        ],
        needs: ["windows-rename", "terminal-ls"],
        context:
          "The editor has two tabs. The current report is in report.py and the sample is in demo.py. The lab closes and reopens them after your action.",
        run: ([file, heading, action], k) =>
          ["demo.py", "report.py"]
            .map(
              (n, i) =>
                n +
                " · " +
                (n === file && action === "Save"
                  ? heading
                  : i
                    ? "Report"
                    : k
                      ? "Sample"
                      : "Demo"),
            )
            .join("\n"),
      }),
      panel({
        key: "vscode-debug",
        tool: "vscode",
        title: "Pause before a line runs",
        goal: "Use a breakpoint and step over an assignment.",
        idea: "A debugger lets you pause a running program to inspect its values. Set a breakpoint by the line you want to study. When that line is highlighted, it is about to run. Read the value, choose Step Over, then read it again to see what the line changed.",
        why: "Open the Python file, click beside a line number, and start debugging. A breakpoint pauses before executing that line. Step Over executes the current line. Watch the value of count in Variables.",
        fields: [
          [
            "Input",
            "The script starts with this number assigned to count.",
            ["0", "2", "5"],
          ],
          [
            "Breakpoint",
            "Line 2 adds one to count. Line 3 prints it.",
            ["2", "3"],
          ],
          [
            "Debug action",
            "Inspect the current state or execute the highlighted line and inspect again.",
            ["Inspect", "Step Over"],
          ],
        ],
        demo: ["2", "2", "Inspect"],
        compare: [
          2,
          "Step Over",
          "Stepping over line 2 performs the addition before the next pause.",
        ],
        practice:
          "Pause on line 3 and inspect count. Compare it with line 2 before and after Step Over.",
        tip: "Put a breakpoint before the first suspicious update.",
        trap: "The highlighted line has not run yet.",
        predict: [
          ["5", "2", "Inspect"],
          "What is the value of count at this pause?",
          "5",
        ],
        change:
          "Start at 0, pause just before the addition on line 2 and step over it.",
        start: ["2", "3", "Inspect"],
        hint: "Look for both the breakpoint location and the value after one step.",
        expected: [
          "Paused at 2 · Step Over\ncount = 1",
          "Paused at 2 · Step Over\ncount = 2",
        ],
        needs: ["vscode-save", "tally"],
        context:
          "1   count = input value   ·   2   count = count + 1   ·   3   print(count)",
        run: ([n, line, action], k) =>
          "Paused at " +
          line +
          " · " +
          action +
          "\ncount = " +
          (+n + (line === "3" || action === "Step Over" ? 1 + k : 0)),
      }),
    ],
  },
  {
    chapter: "Read files from the command line",
    lessons: [
      panel({
        key: "linux-permissions",
        tool: "linux",
        title: "Read a Linux permission listing",
        goal: "Read the three rights that belong to a file owner.",
        idea: "Linux records who can read, change or run each file. Use `ls -l` followed by a file name for a long listing. After the first character, read the permission letters in groups of three for the owner, group and everyone else. The letters `r`, `w` and `x` mean read, write and execute.",
        why: "ls -l prints a long listing. In -rw-r----- the first character identifies a regular file. The next three characters are the owner’s rights. The second and third groups apply to the group and everyone else.",
        fields: [
          [
            "File",
            "Choose a sample regular file whose owner is ari.",
            ["tasks.txt", "run.sh", "draft.txt"],
          ],
          [
            "Command",
            "Enter ls -l followed by a space and the file name. r is read, w is write, x is execute and a dash means missing.",
          ],
        ],
        demo: ["tasks.txt", "ls -l tasks.txt"],
        compare: [
          1,
          "ls tasks.txt",
          "Without the long option, only the file name appears.",
        ],
        practice:
          "Inspect run.sh using its full listing. Read the owner’s group of three letters.",
        tip: "Read permissions in groups of three after the file type.",
        trap: "The first dash is the file type, so begin counting rights after it.",
        predict: [
          ["draft.txt", "ls -l draft.txt"],
          "Which three characters describe the owner rights on the read-only draft?",
          "r--",
        ],
        change:
          "Choose run.sh and request its long listing to see which rights are set.",
        start: ["tasks.txt", "ls tasks.txt"],
        hint: "Use the long option and the same file name you selected.",
        expected: ["-rwxr-x--- ari run.sh", "-rwx------ ari run.sh"],
        needs: ["terminal-ls"],
        context:
          "The training files have different owners’ rights. tasks.txt permits reading and writing, run.sh also permits execution and draft.txt is read-only for the owner. A dash means a right is missing.",
        run: ([name, cmd], k) => {
          const s = cmd.trim().replace(/\s+/g, " ");
          return s === "ls " + name
            ? name
            : s === "ls -l " + name
              ? (name === "draft.txt"
                  ? "-r--------"
                  : name === "tasks.txt"
                    ? "-rw-r-----"
                    : k
                      ? "-rwx------"
                      : "-rwxr-x---") +
                " ari " +
                name
              : "Check the file and the ls options.";
        },
      }),
      panel({
        key: "linux-mode",
        tool: "linux",
        title: "Grant one execute permission",
        goal: "Give only the file owner permission to run a script.",
        idea: "A script needs execute permission before you can run it directly. `chmod` changes a file’s permissions. In `u+x`, `u` means the owner, `+` means add and `x` means execute. Check the listing before and after so you can see exactly which permission changed.",
        why: "chmod changes file permissions. u selects the owner. A plus adds a right, and x is the execute right. The command leaves all unmentioned permissions alone.",
        fields: [
          [
            "File",
            "The owner can read and write each sample. The group can read.",
            ["report.sh", "check.sh"],
          ],
          [
            "Command",
            "Use chmod u+x followed by a space and the name. The form u-x removes that right.",
          ],
        ],
        demo: ["report.sh", "chmod u+x report.sh"],
        compare: [
          1,
          "chmod u-x report.sh",
          "Removing execute leaves the original owner rights rw-.",
        ],
        practice:
          "Apply the owner change to check.sh and read each set of rights.",
        tip: "Change only the permission that is required.",
        trap: "The permission to read a file does not automatically allow running it.",
        predict: [
          ["check.sh", "chmod u-x check.sh"],
          "After removing only the owner’s execute permission, what are the three owner characters?",
          "rw-",
        ],
        change:
          "Make check.sh executable for its owner. Preserve all other rights.",
        start: ["report.sh", "chmod u-x report.sh"],
        hint: "Focus on the owner, the plus sign and the script name.",
        expected: ["-rwxr----- check.sh", "-rwx------ check.sh"],
        needs: ["linux-permissions"],
        context:
          "The owner begins with read and write permissions on both files. Neither is executable.",
        run: ([name, cmd], k) => {
          const [a, b, c, d] = cmd.trim().split(/\s+/);
          if (a !== "chmod" || !["u+x", "u-x"].includes(b) || c !== name || d)
            return "Check the chmod operation and file.";
          return (
            "-rw" +
            (b === "u+x" ? "x" : "-") +
            (k ? "------" : "r-----") +
            " " +
            name
          );
        },
      }),
      panel({
        key: "bash-path",
        tool: "bash",
        title: "Quote a path in Bash",
        goal: "Keep a file name with spaces together.",
        idea: "Bash is the program that reads your command line. It normally treats spaces as boundaries between arguments. Quotes tell Bash to keep the words in a file name together. In `cat \"daily note.txt\"`, `cat` receives a single name and displays the contents of that file.",
        why: "Bash is a shell. It splits words at unquoted spaces. cat followed by a quoted file name displays the text of that one file. The quotes are part of the command syntax.",
        fields: [
          [
            "Command",
            "cat reads the file and sends its text to the terminal.",
            ["cat", "ls"],
          ],
          [
            "Argument",
            "Include straight double quotes around the full file name. Available files are daily note.txt and weekly plan.txt.",
          ],
        ],
        demo: ["cat", '"daily note.txt"'],
        compare: [
          1,
          "daily note.txt",
          "Without quotes Bash tries two file names, neither of which exists here.",
        ],
        practice:
          "Compare ls and cat with the same quoted argument. Then try weekly plan.txt.",
        tip: "Quote the path itself. Keep the command outside those quotes.",
        trap: "In a file name, a space is a character that matters.",
        predict: [
          ["ls", '"daily note.txt"'],
          "Which single name does ls list?",
          "daily note.txt",
        ],
        change:
          "Display the contents of weekly plan.txt using one quoted argument.",
        start: ["ls", "weekly plan.txt"],
        hint: "Choose the command that reads contents and quote the complete name.",
        expected: ["Study", "Pay"],
        needs: ["terminal-cd"],
        context:
          "The sample folder contains daily note.txt and weekly plan.txt. Each space belongs to the name.",
        run: ([op, x], k) => {
          let n = x.trim();
          if (!/^("[^"]+"|'[^']+')$/.test(n))
            return "Expected one quoted file argument";
          n = n.slice(1, -1);
          if (!["daily note.txt", "weekly plan.txt"].includes(n))
            return "No such file";
          return op === "ls"
            ? n
            : n === "daily note.txt"
              ? "Read"
              : k
                ? "Pay"
                : "Study";
        },
      }),
      panel({
        key: "bash-pipe",
        tool: "bash",
        title: "Pass text to a second command",
        goal: "Count complete lines from a file with a pipeline.",
        idea: "A pipe, written `|`, sends the output of one command into the next. Read the pipeline from left to right. `cat` reads a file and `wc -l` counts the newline characters it receives. A final line without a newline can make that number smaller than you expect.",
        why: "The pipe character sends the output on its left to the command on its right. wc -l counts line breaks. These practice files end every line with a line break.",
        fields: [
          [
            "Read",
            "Read the two-line first.txt or the three-line next.txt.",
            ["cat first.txt", "cat next.txt"],
          ],
          [
            "Pipeline",
            "The vertical bar passes the text to wc. -l counts lines. -w counts words.",
            ["| wc -l", "| wc -w"],
          ],
        ],
        demo: ["cat first.txt", "| wc -l"],
        compare: [
          1,
          "| wc -w",
          "First contains two lines with three words in total, so the count changes.",
        ],
        practice:
          "Switch files. Compare the line count and the word count for next.txt.",
        tip: "Use a known small file to check the unit being counted.",
        trap: "The lowercase l in -l can look like a one.",
        predict: [
          ["cat next.txt", "| wc -w"],
          "How many words does this report?",
          "4",
        ],
        change: "Count the complete lines in next.txt.",
        start: ["cat first.txt", "| wc -w"],
        hint: "The left side supplies the file, the right side chooses the unit.",
        expected: ["3", "4"],
        needs: ["bash-path"],
        context:
          "first.txt contains “Read notes” and “Pay” on separate lines. next.txt contains “Start now”, “Plan” and “Go” on separate lines.",
        run: ([file, op], k) => {
          const s = file.endsWith("first.txt")
            ? "Read notes\nPay\n"
            : "Start now\nPlan\nGo\n" + (k ? "More\n" : "");
          return String(
            op.endsWith("-l")
              ? s.split("\n").length - 1
              : s.trim().split(/\s+/).length,
          );
        },
      }),
      panel({
        key: "ps-read",
        tool: "powershell",
        title: "Inspect a text file in PowerShell",
        goal: "Choose a file and read its lines.",
        idea: "PowerShell commands often pair an action with the thing it acts on. `Get-Item` gives you information about a file. `Get-Content` reads what is inside it, one line at a time. Follow the command with a space and enclose a path containing spaces in quotes.",
        why: "PowerShell commands often have a verb and noun separated by a hyphen. Get-Content reads lines from a file. Wrap a file name containing spaces in quotes.",
        fields: [
          [
            "Command",
            "Get-Content reads a file. Get-Item in this lab shows its name.",
            ["Get-Content", "Get-Item"],
          ],
          [
            "Path",
            "Choose a relative path in our working folder.",
            ['"task list.txt"', '"open list.txt"'],
          ],
        ],
        demo: ["Get-Content", '"task list.txt"'],
        compare: [
          0,
          "Get-Item",
          "Reading the item’s name and reading its contents give different results.",
        ],
        practice:
          "Read open list.txt. Switch commands without changing the path.",
        tip: "Use one line per task to make counting straightforward.",
        trap: "A quoted path appears after the command.",
        predict: [
          ["Get-Item", '"open list.txt"'],
          "Which file name appears without the surrounding quotes?",
          "open list.txt",
        ],
        change: "Read the contents of open list.txt.",
        start: ["Get-Item", '"task list.txt"'],
        hint: "Choose the verb and noun that ask for contents.",
        expected: ["Read\nWrite", "Send"],
        needs: ["windows-name", "terminal-ls"],
        context:
          "The training folder contains task list.txt and open list.txt. Select a command and give it one quoted path.",
        run: ([op, f], k) =>
          op === "Get-Item"
            ? f.slice(1, -1)
            : f.includes("open")
              ? k
                ? "Send"
                : "Read\nWrite"
              : "Read\nPay\nWrite",
      }),
      panel({
        key: "ps-lines",
        tool: "powershell",
        title: "Count lines in PowerShell",
        goal: "Send a list of lines to Measure-Object.",
        idea: "PowerShell can pass the results of one command to another through `|`. `Get-Content` supplies the lines of a file. `Measure-Object -Line` counts the lines it receives. To check a second report the same way, change the input file and keep the measurement stage.",
        why: "A pipeline uses the vertical bar to pass results between commands. Measure-Object -Line counts lines. Read the Lines value in the result. In this lab each line has text.",
        fields: [
          [
            "Input command",
            "Read a file using the command you just learned.",
            ["Get-Content jobs.txt", "Get-Content notes.txt"],
          ],
          [
            "Next command",
            "Choose which total to measure.",
            ["| Measure-Object -Line", "| Measure-Object -Word"],
          ],
        ],
        demo: ["Get-Content jobs.txt", "| Measure-Object -Line"],
        compare: [
          1,
          "| Measure-Object -Word",
          "Jobs has two lines but three words.",
        ],
        practice: "Switch to notes.txt and compare word and line totals.",
        tip: "Check a few rows before trusting the count for a large file.",
        trap: "Measure-Object without the same option can report a different unit.",
        predict: [
          ["Get-Content notes.txt", "| Measure-Object -Word"],
          "What is the numeric word count?",
          "4",
        ],
        change: "Count the lines in notes.txt with a two-command pipeline.",
        start: ["Get-Content jobs.txt", "| Measure-Object -Word"],
        hint: "Read the named file first, then select the line option.",
        expected: ["Lines · 3", "Lines · 4"],
        needs: ["ps-read"],
        context:
          "jobs.txt has two lines, “Read notes” and “Pay”. notes.txt has three, “Call”, “File copy” and “Run”.",
        run: ([read, measure], k) => {
          const s = read.includes("jobs")
            ? "Read notes\nPay"
            : "Call\nFile copy\nRun" + (k ? "\nCheck" : "");
          return measure.endsWith("Line")
            ? "Lines · " + s.split("\n").length
            : "Words · " + s.split(/\s+/).length;
        },
      }),
    ],
  },
  {
    chapter: "Isolate dependencies and run tests",
    lessons: [
      panel({
        key: "venv-create",
        tool: "venv",
        title: "Create a Python environment",
        goal: "Give one project its own interpreter and packages.",
        idea: "A virtual environment gives a Python project a separate place to install its packages. In `python -m venv .venv`, `-m` runs the module named `venv` and the last word names the new folder. Your current directory determines where Python creates it.",
        why: "A virtual environment is a folder of tools for a project. In a terminal opened in the project, python -m runs an installed module. The standard venv module creates the folder you name. Here python is already installed.",
        fields: [
          [
            "Project folder",
            "Commands run in the selected project.",
            ["report", "shop"],
          ],
          [
            "Command",
            "Type python -m venv and a simple folder name, separated by spaces. A leading dot is allowed.",
          ],
        ],
        demo: ["report", "python -m venv .venv"],
        compare: [
          0,
          "shop",
          "The same relative folder name is created within the other project.",
        ],
        practice:
          "Change .venv to testenv. Watch which path changes and which folder remains the parent.",
        tip: "Use a separate virtual environment for each project.",
        trap: "Creating an environment does not select it for the current shell.",
        predict: [
          ["shop", "python -m venv local"],
          "What is the new folder path in the lab?",
          "shop/local",
        ],
        change: "Create an environment called weekly inside the report folder.",
        start: ["shop", "python -m venv .venv"],
        hint: "Keep the module name. Change the destination argument.",
        expected: ["Created report/weekly\nActive · system"],
        needs: ["terminal-cd", "vscode-save"],
        context:
          "The training computer has a system Python and two independent project folders, report and shop. Start in one folder.",
        run: ([folder, cmd]) => {
          const m = /^python\s+-m\s+venv\s+(\.?[a-z][\w-]*)$/.exec(cmd.trim());
          return m
            ? "Created " + folder + "/" + m[1] + "\nActive · system"
            : "Check the module switch and destination";
        },
      }),
      panel({
        key: "venv-use",
        tool: "venv",
        title: "Select the project interpreter",
        goal: "Check which Python a command will run.",
        idea: "Activating an environment changes which Python program your current shell finds first. Bash and PowerShell use different activation scripts. After activation, Python’s `sys.executable` shows the actual interpreter path. Look for your project’s environment folder in that path before you install anything.",
        why: 'Activation puts the environment’s interpreter first for this shell. In Bash use source .venv/bin/activate. In PowerShell use .\\\\.venv\\\\Scripts\\\\Activate.ps1. The command python -c "import sys; print(sys.executable)" displays the selected Python path.',
        fields: [
          [
            "Terminal",
            "Choose the shell running the command.",
            ["Bash", "PowerShell"],
          ],
          [
            "Activate",
            "Choose the script appropriate for the shell.",
            [
              "source .venv/bin/activate",
              ".\\.venv\\Scripts\\Activate.ps1",
              "No activation",
            ],
          ],
          [
            "Check",
            "The lab displays the result of the interpreter check.",
            ["sys.executable", "Working directory"],
          ],
        ],
        demo: ["Bash", "source .venv/bin/activate", "sys.executable"],
        compare: [
          1,
          "No activation",
          "Without activation, the system Python is still first.",
        ],
        practice:
          "Switch to PowerShell and select its activation script. Then display the working directory.",
        tip: "In VS Code, choose Python: Select Interpreter from the Command Palette and compare paths.",
        trap: "Opening a fresh terminal may start with a different interpreter.",
        predict: [
          ["Bash", "source .venv/bin/activate", "Working directory"],
          "What project folder is displayed?",
          "report",
        ],
        change:
          "Activate .venv from PowerShell in report and check which executable will run.",
        start: ["PowerShell", "No activation", "Working directory"],
        hint: "Match the script folder to the shell first.",
        expected: [
          "report\\.venv\\Scripts\\python.exe",
          "weekly\\.venv\\Scripts\\python.exe",
        ],
        needs: ["venv-create", "bash-path", "ps-read"],
        context: "Both shells start in report, where .venv already exists.",
        run: ([shell, activate, check], k) => {
          const win = shell === "PowerShell";
          if (
            activate !== "No activation" &&
            win === activate.startsWith("source")
          )
            return "Wrong script for this shell";
          if (check === "Working directory") return "report";
          return activate === "No activation"
            ? "system"
            : (k ? "weekly" : "report") +
                (win ? "\\.venv\\Scripts\\python.exe" : "/.venv/bin/python");
        },
      }),
      panel({
        key: "pip-add",
        tool: "pip",
        title: "Install a package in one environment",
        goal: "Use the selected interpreter to run pip.",
        idea: "A package is a collection of code you can install and reuse. `pip` is Python’s package installer. In `python -m pip install labels`, the selected Python runs its own installer and `labels` names the package. Selecting the right environment keeps a change to one project from affecting another.",
        why: "A package supplies reusable code. pip installs Python packages. Use python -m pip to run pip through the chosen Python. This offline lab offers two synthetic packages so nothing is downloaded.",
        fields: [
          [
            "Environment",
            "Choose the interpreter receiving the package.",
            ["report", "shop"],
          ],
          ["Command", "Use python -m pip install and either labels or totals."],
        ],
        demo: ["report", "python -m pip install labels"],
        compare: [
          0,
          "shop",
          "This installs labels in shop, leaving report alone.",
        ],
        practice: "Install totals into report, then repeat in shop.",
        tip: "Inspect the interpreter path before installing. For real work install packages from a source you trust.",
        trap: "The interpreter that runs your program must have access to its dependencies.",
        predict: [
          ["shop", "python -m pip install totals"],
          "Which environment receives totals?",
          "shop",
        ],
        change: "Install the totals package into report only.",
        start: ["shop", "python -m pip install labels"],
        hint: "Keep the module and command. Check the destination and final argument.",
        expected: [
          "report · totals 2.0\nshop · unchanged",
          "report · totals 2.1\nshop · unchanged",
        ],
        needs: ["venv-use"],
        context:
          "Each project has its own active environment. The practice package index offers labels and totals with versions that may change.",
        run: ([env, cmd], k) => {
          const m = /^python\s+-m\s+pip\s+install\s+(labels|totals)$/.exec(
            cmd.trim(),
          );
          if (!m) return "No matching package or command";
          return (
            env +
            " · " +
            m[1] +
            " " +
            (k ? "2.1" : "2.0") +
            "\n" +
            (env === "shop" ? "report" : "shop") +
            " · unchanged"
          );
        },
      }),
      panel({
        key: "pip-show",
        tool: "pip",
        title: "Inspect the installed version",
        goal: "Read the package name, version and location together.",
        idea: "To find out what a project already has, ask its Python interpreter. `python -m pip show labels` looks up the installed copy of a package and reports details such as its version and location. The same package name can refer to different versions in two environments.",
        why: "python -m pip show followed by the package name asks the active environment what is already installed. It changes nothing. Two projects can carry different versions.",
        fields: [
          [
            "Environment",
            "Each training environment has its own copy.",
            ["report", "shop"],
          ],
          ["Command", "Enter python -m pip show followed by labels or totals."],
        ],
        demo: ["report", "python -m pip show labels"],
        compare: [0, "shop", "Shop uses an earlier version of labels."],
        practice:
          "Query totals in both environments. Check Location as well as Version.",
        tip: "Record the exact package versions that passed your tests.",
        trap: "The same package name in another environment can refer to an older release.",
        predict: [
          ["shop", "python -m pip show totals"],
          "Which version of totals does shop report?",
          "1.0",
        ],
        change:
          "Inspect the installed totals package in report. The version may change.",
        start: ["shop", "python -m pip show labels"],
        hint: "Choose the report interpreter and request information about totals.",
        expected: [
          "Name totals\nVersion 2.0\nLocation report/.venv",
          "Name totals\nVersion 2.1\nLocation report/.venv",
        ],
        needs: ["pip-add"],
        context:
          "The training project report has labels 1.4 and totals 2.0. The shop environment uses version 1.0 of each package.",
        run: ([env, cmd], k) => {
          const m = /^python\s+-m\s+pip\s+show\s+(labels|totals)$/.exec(
            cmd.trim(),
          );
          return m
            ? "Name " +
                m[1] +
                "\nVersion " +
                (env === "shop"
                  ? "1.0"
                  : m[1] === "labels"
                    ? "1.4"
                    : k
                      ? "2.1"
                      : "2.0") +
                "\nLocation " +
                env +
                "/.venv"
            : "Use the inspection command.";
        },
      }),
      panel({
        key: "pytest-command",
        tool: "pytest",
        title: "Run one test file",
        goal: "Run only the checks you are investigating.",
        idea: "Running a test file means asking a test runner to find and call the tests inside it. In `python -m pytest test_daily.py`, the last argument limits the run to that file. Read the file name and the result separately. Finding a failing test can mean you ran exactly the right check.",
        why: "A test runner finds test functions in a named file. python -m pytest runs pytest through the active Python. Add a file name after pytest to narrow the run. The last line summarizes pass and failure counts. If the folder has no tests, our practice runner reports No tests collected.",
        fields: [
          [
            "Working directory",
            "This practice project contains two test files.",
            ["report", "empty"],
          ],
          [
            "Command",
            "Run python -m pytest with test_daily.py or test_weekly.py. Leave off the file to run both.",
          ],
        ],
        demo: ["report", "python -m pytest test_daily.py"],
        compare: [
          1,
          "python -m pytest",
          "The full suite includes a broken weekly test. The daily result alone was incomplete.",
        ],
        practice:
          "Run the weekly file in isolation. Compare it with the whole suite.",
        tip: "Rerun the full suite after a focused repair.",
        trap: "No tests collected means there is no passing evidence.",
        predict: [
          ["empty", "python -m pytest"],
          "The current folder contains no tests. Enter the message the runner shows.",
          "No tests collected",
        ],
        change:
          "Run just the weekly test file from report. A correctly targeted run can reveal a failing test.",
        start: ["report", "python -m pytest test_daily.py"],
        hint: "Replace the file argument with the test file for the reported problem.",
        expected: ["1 passed, 1 failed", "2 passed, 0 failed"],
        needs: ["pip-add", "pytest-discovery"],
        context:
          "The report folder has two passing daily tests and two weekly tests, one passing and one failing. The empty folder contains no tests.",
        run: ([folder, cmd], k) => {
          const m =
            /^python\s+-m\s+pytest(?:\s+test_(daily|weekly)\.py)?$/.exec(
              cmd.trim(),
            );
          if (!m) return "Check invocation";
          if (folder !== "report") return "No tests collected";
          const daily = m[1] !== "weekly" ? 2 : 0,
            weekly = m[1] !== "daily";
          return (
            daily +
            (weekly ? 1 + k : 0) +
            " passed, " +
            (weekly && !k ? 1 : 0) +
            " failed"
          );
        },
      }),
    ],
  },
  {
    chapter: "Commit and review a change",
    lessons: [
      panel({
        key: "git-stage",
        tool: "git",
        title: "Stage exactly one change",
        goal: "Choose what the next commit should contain.",
        idea: "Git tracks changes to files in a project. Before saving a piece of work in history, you choose which edits belong together. This is called staging. `git add notes.md` stages the current contents of one file. `git status` shows what is staged and what is still only in your working folder.",
        why: "Git tracks changes in a repository. The working tree holds edits. The staging area holds the versions you chose for the next snapshot. git add copies one file there. git status summarizes the result.",
        fields: [
          [
            "Starting point",
            "The lab has changed report.py and notes.md. A staged report is ready for a commit.",
            ["No files staged", "Staged report"],
          ],
          [
            "Commands",
            "Enter one command per line. Each run starts with a fresh copy.",
            "lines",
          ],
        ],
        demo: ["No files staged", "git add notes.md\ngit status"],
        compare: [
          1,
          "git add .\ngit status",
          "The dot stages all current changes. The second file is now included too. Use a single filename when a change needs to stay separate.",
        ],
        practice:
          "Change the first command to git add . to stage every edit. Compare with staging a single file.",
        tip: "Use git diff --staged to review what will enter the commit. The lab marks file versions after @.",
        trap: "Staging and committing are separate steps. An unselected edit stays local.",
        predict: [
          ["No files staged", "git status"],
          "With no add operation, what appears after Staged? Enter a file name or none.",
          "none",
        ],
        change:
          "Stage only report.py from a fresh starting point. Run git status. Leave any other changes unstaged.",
        start: ["No files staged", "git add .\ngit status"],
        hint: "Name the file explicitly. A dot selects other edits too.",
        expected: [
          "Status\nBranch main\nCommit none\nStaged report.py@v2\nUnstaged notes.md@draft",
          "Status\nBranch main\nCommit none\nStaged report.py@v2\nUnstaged notes.md@draft, scratch.txt@extra",
        ],
        needs: ["terminal-ls", "vscode-save"],
        context:
          "Fresh sessions start with two unstaged changes, notes.md and report.py. The summary prints none for empty sections. In this lab git add . selects all changed files.",
        run: (v, k) =>
          v[0] !== "No files staged"
            ? "Choose the fresh starting point for this task."
            : repository(v, k),
      }),
      panel({
        key: "git-commit",
        tool: "git",
        title: "Commit one reviewed change",
        goal: "Record the staged version and leave other edits alone.",
        idea: "A commit is a saved snapshot in Git’s history. Git builds it from what you staged. In `git commit -m \"Update notes\"`, `-m` introduces a short message explaining the change. Check the staged files first, then look at `git status` afterward to see which edits remain.",
        why: "git commit makes a local snapshot. The -m option supplies its message. Put a short description in quotes. A normal commit uses the staged files. git status reports what still needs attention.",
        fields: [
          [
            "Starting point",
            "The lab has changed report.py and notes.md. A staged report is ready for a commit.",
            ["No files staged", "Staged report"],
          ],
          [
            "Commands",
            "Enter one command per line. Each run starts with a fresh copy.",
            "lines",
          ],
        ],
        demo: [
          "No files staged",
          'git add notes.md\ngit commit -m "Update notes"\ngit status',
        ],
        compare: [
          1,
          "git add notes.md\ngit status",
          "Removing the commit leaves the note staged instead of recording it.",
        ],
        practice:
          "Repeat with report.py. Check the Commit and Unstaged lines after running git status.",
        tip: "Choose a message explaining the reason for the change.",
        trap: "A successful local commit does not send anything to GitHub.",
        predict: [
          [
            "No files staged",
            'git add report.py\ngit commit -m "Fix report"\ngit add notes.md\ngit status',
          ],
          "Which file is staged for the next commit? Enter its name.",
          "notes.md",
        ],
        change:
          "Start with no files staged. Stage the report, make one commit with a nonempty message and run git status. All other edits must remain local.",
        start: [
          "No files staged",
          'git add .\ngit commit -m "Fix report"\ngit status',
        ],
        hint: "Inspect which files your first line adds. Keep only the report in the commit.",
        expected: [
          "Status\nBranch main\nCommit main · report.py@v2\nStaged none\nUnstaged notes.md@draft",
          "Status\nBranch main\nCommit main · report.py@v2\nStaged none\nUnstaged notes.md@draft, scratch.txt@extra",
        ],
        needs: ["git-stage"],
        context:
          "On main, report.py and notes.md have local changes. Stage files for the next commit. The test repeats with an extra unrelated edit.",
        run: (v, k) =>
          v[0] !== "No files staged"
            ? "Choose the fresh starting point for this task."
            : repository(v, k),
      }),
      panel({
        key: "git-branch",
        tool: "git",
        title: "Work on a branch",
        goal: "Put a new commit on a named branch.",
        idea: "A branch gives a line of work its own name. Two branches can start at the same commit and then move forward separately. `git switch -c report-fix` creates and selects a new branch. When you commit, the selected branch moves forward while `main` keeps pointing to the earlier version.",
        why: "A branch points to a line of work. git switch -c creates a branch and moves to it. A later commit advances the selected branch. main stays at its previous version.",
        fields: [
          [
            "Starting point",
            "The lab has changed report.py and notes.md. A staged report is ready for a commit.",
            ["No files staged", "Staged report"],
          ],
          [
            "Commands",
            "Enter one command per line. Each run starts with a fresh copy.",
            "lines",
          ],
        ],
        demo: [
          "Staged report",
          'git switch -c report-fix\ngit commit -m "Fix report"',
        ],
        compare: [
          1,
          'git commit -m "Fix report"',
          "Without a switch the commit belongs to main.",
        ],
        practice:
          "Create review-copy, commit and inspect the resulting branch.",
        tip: "Name the branch for a focused change.",
        trap: "Changing branches after a commit does not move the commit off its original branch.",
        predict: [
          ["Staged report", 'git switch -c fix-label\ngit commit -m "Label"'],
          "Which branch received the commit?",
          "fix-label",
        ],
        change:
          "Create a branch named weekly-fix and commit the already staged report there. No other file belongs in the commit.",
        start: ["Staged report", 'git commit -m "Update weekly count"'],
        hint: "Create and select the new branch before committing.",
        expected: [
          "Branch weekly-fix\nCommit weekly-fix · report.py@v2\nStaged none\nUnstaged notes.md@draft",
          "Branch weekly-fix\nCommit weekly-fix · report.py@v2\nStaged none\nUnstaged notes.md@draft, scratch.txt@extra",
        ],
        needs: ["git-commit"],
        context:
          "The repository starts on main. report.py and notes.md are edited. A staged report means only report.py is ready to commit.",
        run: repository,
      }),
      panel({
        key: "github-pr",
        tool: "github",
        title: "Open a pull request",
        goal: "Compare a feature branch with the right destination.",
        idea: "A pull request on GitHub lets someone review a proposed change. The head branch holds the work you want to bring in. The base branch is where it would go. Read the comparison as “bring these changes from head into base.” Opening the request leaves the base unchanged until a merge.",
        why: "Push a practice branch to the remote repository with git push -u origin and the branch name. On GitHub choose New pull request. The base receives a later merge. Compare is the branch with proposed work. Opening the request starts a review.",
        fields: [
          [
            "Base",
            "The destination to update if the change is accepted.",
            ["main", "preview"],
          ],
          [
            "Compare",
            "Both practice branches have been pushed. Each contains a different change.",
            ["docs-fix", "weekly-fix"],
          ],
          [
            "Action",
            "Create starts a review. Compare only previews the difference.",
            ["Compare only", "Create pull request"],
          ],
        ],
        demo: ["main", "docs-fix", "Create pull request"],
        compare: [
          0,
          "preview",
          "Changing the base redirects the proposed merge, even though the source is unchanged.",
        ],
        practice:
          "Preview the weekly-fix branch against main. Create the practice request and inspect the changed file.",
        tip: "Review Files changed before asking someone to review the patch.",
        trap: "The base is the destination, even though the edit is on the other branch.",
        predict: [
          ["preview", "docs-fix", "Compare only"],
          "Which branch is the proposed destination?",
          "preview",
        ],
        change:
          "Open a practice pull request from weekly-fix into main. The base should remain unchanged pending review.",
        start: ["preview", "docs-fix", "Compare only"],
        hint: "Read the direction as compare into base.",
        expected: [
          "Open · weekly-fix into main\nFiles · report.py\nBase unchanged",
          "Open · weekly-fix into main\nFiles · report.py, test_report.py\nBase unchanged",
        ],
        needs: ["git-branch"],
        context:
          "The practice repository already has two pushed branches. docs-fix changes a note and weekly-fix changes the report.",
        run: ([base, branch, action], k) =>
          (action === "Compare only" ? "Preview" : "Open") +
          " · " +
          branch +
          " into " +
          base +
          "\nFiles · " +
          (branch === "docs-fix"
            ? "notes.md"
            : k
              ? "report.py, test_report.py"
              : "report.py") +
          "\nBase unchanged",
      }),
      panel({
        key: "github-revise",
        tool: "github",
        title: "Address a review on the same branch",
        goal: "Respond to a request for changes and rerun a check.",
        idea: "A pull request follows its head branch as new commits arrive. When a reviewer asks for a missing test, add the test on that same branch and push the update. Check the new run before relying on an earlier result, since the earlier run covered different code.",
        why: "A pull request follows its source branch. Commit a fix locally and push the updated branch. Verify the new revision’s tests before resolving the review thread. A reply alone cannot fix a failing test.",
        fields: [
          [
            "Push to",
            "The open pull request follows weekly-fix.",
            ["weekly-fix", "unrelated"],
          ],
          [
            "Revision",
            "The reviewer wants an empty-input regression test.",
            ["Message only", "Add empty-input test"],
          ],
          [
            "Validation",
            "Check the newest commit before resolving the discussion.",
            ["Run checks", "Skip checks"],
          ],
        ],
        demo: ["weekly-fix", "Add empty-input test", "Skip checks"],
        compare: [
          0,
          "unrelated",
          "Changing the wrong branch leaves the original pull request unchanged. Even on the correct branch the untested work still needs checks.",
        ],
        practice:
          "Add the requested test on the active branch and run checks. Compare the result after changing only the branch.",
        tip: "Link the exact test to the comment when explaining the revision.",
        trap: "A green check on a different commit gives no evidence about this one.",
        predict: [
          ["unrelated", "Add empty-input test", "Run checks"],
          "What is the open request’s status? Enter Unchanged or Updated.",
          "Unchanged",
        ],
        change:
          "Update the existing weekly-fix request with an empty-input test and validate the new revision.",
        start: ["unrelated", "Message only", "Skip checks"],
        hint: "Use the original source branch and run the check on the requested test.",
        expected: ["Updated · 3 passed", "Updated · 4 passed"],
        needs: ["github-pr", "pytest-command"],
        context:
          "An open pull request tracks the weekly-fix branch. A reviewer asks you to cover an empty input file.",
        run: ([branch, edit, check], k) =>
          branch !== "weekly-fix"
            ? "Unchanged"
            : "Updated · " +
              (check !== "Run checks"
                ? "untested"
                : edit === "Message only"
                  ? "missing test"
                  : 3 + k + " passed"),
      }),
    ],
  },
];
