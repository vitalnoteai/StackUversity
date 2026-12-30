import { panel, type Module } from "./model.ts";

export const tasks: Module[] = [
  {
    chapter: "Plan a task manager",
    lessons: [
      panel({
        key: "jira-story",
        tool: "jira",
        title: "Write a testable ticket",
        goal: "Describe one change and show how someone can verify it.",
        idea: "A ticket describes a change clearly enough for another person to test. Name the task the user wants to perform, identify the action they take and say exactly what they should see afterward. “Add a task” becomes testable when a teammate knows which button to press and how many rows should appear.",
        why: "A Jira issue is a record of work. Give it a summary naming a user action. Acceptance criteria describe observable results. A reviewer should be able to test the issue without guessing what success means.",
        fields: [
          [
            "Summary",
            "Choose one specific action.",
            ["Improve the board", "Add a task", "Complete a task"],
          ],
          [
            "Trigger",
            "What action does the tester take?",
            ["Click Add", "Select Done", "Looks better"],
          ],
          [
            "Visible result",
            "Specify a result that can be checked on the screen.",
            ["One new row", "Open count drops by one", "Easy to use"],
          ],
        ],
        demo: ["Add a task", "Click Add", "One new row"],
        compare: [
          2,
          "Easy to use",
          "A subjective outcome gives two people no common test.",
        ],
        practice:
          "Change the summary to Complete a task. Adjust the action and result until they describe the same behavior.",
        tip: "Split unrelated improvements into separate issues.",
        trap: "Finishing an implementation is different from verifying what a user sees.",
        predict: [
          ["Complete a task", "Select Done", "One new row"],
          "Does the observed result fit the selected task? Enter Clear or Revise.",
          "Revise",
        ],
        change:
          "Prepare a testable ticket for completing a task. Include the action and the effect on the number still open.",
        start: ["Improve the board", "Click Add", "Easy to use"],
        hint: "Match a single task action to its measurable effect.",
        expected: ["Clear · Complete a task"],
        needs: ["build-portfolio"],
        context:
          "This board starts with two open tasks. A new task adds a row. Marking a task Done changes its status while keeping the row.",
        run: ([s, t, r]) =>
          ((s === "Add a task" && t === "Click Add" && r === "One new row") ||
          (s === "Complete a task" &&
            t === "Select Done" &&
            r === "Open count drops by one")
            ? "Clear"
            : "Revise") +
          " · " +
          s,
      }),
      panel({
        key: "jira-sprint",
        tool: "jira",
        title: "Move work through a sprint",
        goal: "Update the issue only as far as the evidence allows.",
        idea: "A sprint is a short period in which a team works toward a goal. Each ticket moves through the team’s board as the work progresses. Before changing a ticket’s column, look at the evidence. Writing code, passing tests and receiving approval are three different milestones.",
        why: "A backlog holds planned work. In a sprint the team chooses a small set for a time period. This board moves an issue from To do to In progress to Review to Done. Our team requires passing checks and a review to mark work Done.",
        fields: [
          [
            "Issue",
            "Choose the item in the sprint.",
            ["Add row", "Complete row"],
          ],
          [
            "Evidence",
            "The latest available work.",
            ["Editing", "Tests green", "Review accepted"],
          ],
          [
            "Move to",
            "Match the team’s rule.",
            ["In progress", "Review", "Done"],
          ],
        ],
        demo: ["Add row", "Tests green", "Review"],
        compare: [2, "Done", "Tests alone do not satisfy the review rule."],
        practice:
          "Move the reviewed item to Done. Try sending an unfinished edit directly to Review.",
        tip: "Explain blockers in the ticket before the next team check-in.",
        trap: "A calendar deadline is not evidence of completion.",
        predict: [
          ["Add row", "Editing", "In progress"],
          "Is the move Allowed or Blocked?",
          "Allowed",
        ],
        change:
          "The Complete row issue has passed tests and awaits its first review. Record that evidence and move it to the right column.",
        start: ["Complete row", "Editing", "Done"],
        hint: "Green tests are ready for review. No reviewer has accepted the work yet.",
        expected: ["Allowed · Complete row · Review"],
        needs: ["jira-story"],
        context:
          "This practice team keeps edits In progress, moves work with passing tests into Review and requires an accepted review before Done.",
        run: ([task, e, s]) =>
          (["Editing", "Tests green", "Review accepted"].indexOf(e) ===
          ["In progress", "Review", "Done"].indexOf(s)
            ? "Allowed"
            : "Blocked") +
          " · " +
          task +
          " · " +
          s,
      }),
    ],
  },
  {
    chapter: "Run scripts and read project settings",
    lessons: [
      panel({
        key: "node-run",
        tool: "node",
        title: "Run JavaScript from a terminal",
        goal: "Run a saved .js file in Node.js.",
        idea: "Node.js runs JavaScript outside the browser. In a terminal, `node welcome.js` starts Node and tells it which file to execute. A short file name is relative to your current folder. Check where the terminal is before you decide there is something wrong with the script.",
        why: "Node.js runs JavaScript without a browser page. In the project folder type node, a space and a file name. In this lab summary.js prints a count and welcome.js prints a greeting. Save edits before rerunning.",
        fields: [
          [
            "Folder",
            "Both files are in tasks. The blank folder is empty.",
            ["tasks", "blank"],
          ],
          ["Command", "Use node followed by the file name including .js."],
        ],
        demo: ["tasks", "node welcome.js"],
        compare: [
          0,
          "blank",
          "The same relative file name does not exist in the other folder.",
        ],
        practice:
          "Switch to summary.js and inspect its result. Try leaving off the file extension in this lab.",
        tip: "When using a terminal, confirm the working directory first.",
        trap: "Node does not supply a browser document by default.",
        predict: [
          ["blank", "node summary.js"],
          "What problem is reported? Enter Missing or Found.",
          "Missing",
        ],
        change: "Run the saved summary.js file from tasks.",
        start: ["blank", "node welcome.js"],
        hint: "Choose the correct folder and pass the saved script to Node.",
        expected: ["Open 3", "Open 4"],
        needs: ["js-values", "terminal-cd"],
        context:
          "The tasks folder has welcome.js and summary.js. The blank folder has no scripts. Run Node from the selected folder.",
        run: ([folder, cmd], k) => {
          const m = /^node\s+(?:\.\/)?(summary|welcome)\.js$/.exec(cmd.trim());
          if (!m) return "Use a .js entry file";
          return folder === "blank"
            ? "Missing script"
            : m[1] === "welcome"
              ? "Welcome"
              : "Open " + (3 + k);
        },
      }),
      panel({
        key: "node-args",
        tool: "node",
        title: "Read a command-line argument",
        goal: "Pass a task title to a Node program as one input.",
        idea: "A command can pass extra values to a Node program. Node collects them in a list called `process.argv`. Positions zero and one hold the program and script paths. The first value you supply follows those two. Put quotes around a multiword title to keep it in one position.",
        why: "Node exposes a list called process.argv. Position zero refers to Node and position one refers to the script. The first argument you supplied after the file is at position two. The shell groups quoted words.",
        fields: [
          [
            "Arguments",
            "Type one title, quoting words that should stay together.",
          ],
          [
            "Log expression",
            "The script prints the selected position.",
            ["process.argv[1]", "process.argv[2]", "process.argv[3]"],
          ],
        ],
        demo: ['"Read notes"', "process.argv[2]"],
        compare: [
          0,
          "Read notes",
          "Without quotes the shell gives the program two separate words. It prints just the first one.",
        ],
        practice:
          "Try Read notes without quotes and inspect position three. Then quote the title again.",
        tip: "Inspect process.argv with test data before relying on a particular position.",
        trap: "A position with no supplied value is undefined.",
        predict: [
          ['"Write report"', "process.argv[2]"],
          "What title does the script print?",
          "Write report",
        ],
        change:
          "Pass the title Ship orders as one argument and display it from the first user argument position.",
        start: ["Ship orders", "process.argv[3]"],
        hint: "The first two positions belong to the runtime. Keep both title words together.",
        expected: ["Ship orders"],
        needs: ["node-run", "bash-path"],
        context:
          "The training folder contains task.js. Enter only what follows node task.js on the command line.",
        run: ([args, index]) => {
          const v = args.trim(),
            parts = /^("[^"]*"|'[^']*')$/.test(v)
              ? [v.slice(1, -1)]
              : v.split(/\s+/);
          return String(["node", "task.js", ...parts][Number(index.at(-2))]);
        },
      }),
      panel({
        key: "npm-script",
        tool: "npm",
        title: "Connect an npm script to a file",
        goal: "Give a repeatable command a short name.",
        idea: "npm can give a frequently used command a short name. In the `scripts` section of `package.json`, put the name on the left and the command it stands for on the right. When you type `npm run hello`, npm looks up `hello` and runs the matching command.",
        why: "npm reads package.json in the project folder. JSON stores key and value pairs between braces, separated by commas. Use double quotes for strings. The scripts object pairs each short name with a command. Run it with npm run followed by the short name.",
        fields: [
          ["Script name", "This becomes the key in the scripts object."],
          [
            "Command",
            "The value is a command you tested directly in Node.",
            ["node welcome.js", "node summary.js"],
          ],
          ["Run", "Enter an npm run command using the key."],
        ],
        demo: ["hello", "node welcome.js", "npm run hello"],
        compare: [
          2,
          "npm run start",
          "The project has a script named hello. Asking for a different name fails.",
        ],
        practice:
          "Name the command status. Run npm run status. Switch the underlying command and run again.",
        tip: "Choose script names that describe a project action.",
        trap: "The file name and npm script name are two different things.",
        predict: [
          ["check", "node summary.js", "npm run check"],
          "Which file is run? Include the extension.",
          "summary.js",
        ],
        change:
          "Create a script called report that runs summary.js. Run it with npm.",
        start: ["report", "node welcome.js", "npm run start"],
        hint: "Use the script name as the argument to npm run.",
        expected: [
          '{"scripts":{"report":"node summary.js"}}\nOpen 2',
          '{"scripts":{"report":"node summary.js"}}\nOpen 3',
        ],
        needs: ["node-run"],
        context:
          "The project has welcome.js and summary.js. Enter one name and one command for the scripts section of package.json, then use the name in your terminal command.",
        run: ([name, cmd, run], k) => {
          if (run.trim() !== "npm run " + name) return "Missing script";
          return (
            JSON.stringify({ scripts: { [name]: cmd } }) +
            "\n" +
            (cmd.includes("summary") ? "Open " + (2 + k) : "Welcome")
          );
        },
      }),
      panel({
        key: "npm-deps",
        tool: "npm",
        title: "Keep a testing tool out of the production install",
        goal: "Separate runtime packages from development packages.",
        idea: "A dependency is a package your project uses. npm records packages the app needs to run under `dependencies`. The `--save-dev` option records development tools under `devDependencies`. A lockfile records the versions chosen. With matching project files, `npm ci` can install that same set from a clean start.",
        why: "npm install saves a project dependency. The --save-dev flag records a tool needed by developers in devDependencies. A lockfile pins the resolved packages. npm ci recreates an installation from a matching lockfile.",
        fields: [
          [
            "Package",
            "React is used by the app. Vitest runs the tests.",
            ["react", "vitest"],
          ],
          [
            "Install",
            "Choose the form of the install command before the package name.",
            ["npm install", "npm install --save-dev"],
          ],
          [
            "Rebuild",
            "Use the committed lockfile to repeat the install.",
            ["No rebuild", "npm ci"],
          ],
        ],
        demo: ["react", "npm install", "npm ci"],
        compare: [
          1,
          "npm install --save-dev",
          "The package moves into the development section. This would omit it from an install that excludes development packages.",
        ],
        practice:
          "Record vitest as a development tool. Compare both package sections.",
        tip: "Review changes to package.json and the lockfile together before committing.",
        trap: "A test runner is normally needed by development and continuous integration even when visitors never load it.",
        predict: [
          ["vitest", "npm install --save-dev", "No rebuild"],
          "Which section contains vitest? Use the JSON key.",
          "devDependencies",
        ],
        change:
          "Add Vitest as a development dependency and perform the clean lockfile install.",
        start: ["react", "npm install", "No rebuild"],
        hint: "Select the test tool, then the development flag and repeatable install.",
        expected: ["devDependencies · vitest\nClean install"],
        needs: ["npm-script"],
        context:
          "The project includes package.json and a matching lockfile. React is used by the app. Vitest runs during development.",
        run: ([pkg, cmd, again]) =>
          (cmd.endsWith("--save-dev") ? "devDependencies" : "dependencies") +
          " · " +
          pkg +
          "\n" +
          (again === "npm ci" ? "Clean install" : "No rebuild"),
      }),
    ],
  },
  {
    chapter: "Represent a task in JavaScript and TypeScript",
    lessons: [
      {
        key: "js-object",
        tool: "js",
        title: "Describe a task as an object",
        goal: "Keep the title and completion status together.",
        idea: "An object keeps related facts about one thing together. Inside braces, each property has a name and a value. A task might have a text `title` and a true-or-false `done` flag. Put a dot after the object’s name to read one property, as in `item.title`.",
        why: "An object holds named properties in braces. Separate a key from its value with a colon. Dot notation reads a property. The Boolean values true and false use lowercase letters and no quotation marks.",
        parts: [
          [
            'const item = { title: "Pay", done: false };\n',
            "Properties",
            "title contains text. done records whether the task has been finished. A comma separates the properties.",
          ],
          [
            "console.log(item.title);",
            "Read",
            "The dot means to read the named property from this object.",
          ],
        ],
        output: "Pay",
        compare: [
          'const item = { title: "Pay", done: false };\nconsole.log(item.done);',
          "false",
          "Reading a different property from the same record returns its Boolean flag.",
        ],
        tryIt:
          "Print both properties on separate lines. Change only the flag and rerun.",
        tip: "Use the same keys for every task so functions can process them consistently.",
        trap: 'The string "false" is text. It is different from the Boolean false.',
        prediction: [
          'const row = {title:"File",done:true};\nconsole.log(row.done);',
          "What does this display? Keep the same line breaks.",
          "true",
        ],
        starter: "function titleOf(task) { return task.done; }",
        change:
          "Write a function that returns the supplied task’s title. The lab calls it on different tasks.",
        hint: "A dot selects a property by its name.",
        lab: {
          kind: "js",
          cases: [
            {
              before: "",
              want: "File",
              after: 'console.log(titleOf({title:"File",done:false}));',
            },
            {
              before: "",
              want: "Mail",
              after: 'console.log(titleOf({title:"Mail",done:true}));',
            },
          ],
        },
        needs: ["js-function", "js-branch"],
      },
      {
        key: "js-array",
        tool: "js",
        title: "Add an item without changing the old list",
        goal: "Use array spread to copy the existing entries.",
        idea: "An array stores several values in order. To add a task while keeping the previous list available, make a new array. In `[...old, \"Call\"]`, the three dots copy the entries of `old` into that array, then the final value takes the next position.",
        why: "An array is an ordered list in JavaScript. Put its elements in square brackets. Three dots before an array copy its elements into a new array. This keeps an earlier view intact when you add a task.",
        parts: [
          [
            'const old = ["Pay", "File"];\n',
            "List",
            "Two strings are stored in order.",
          ],
          [
            'const next = [...old, "Call"];\n',
            "Copy",
            "Spread the previous entries first, then add Call as the final entry.",
          ],
          [
            'console.log(next.join(", "));',
            "Display",
            "In JavaScript the list owns the join method. Its argument is the separator.",
          ],
        ],
        output: "Pay, File, Call",
        compare: [
          'const old = ["Pay", "File"];\nconst next = ["Call", ...old];\nconsole.log(next.join(", "));',
          "Call, Pay, File",
          "Moving the new entry before the spread puts it at the beginning.",
        ],
        tryIt:
          "Add two names after the spread. Print old.length and next.length to compare the sizes.",
        tip: "Make a new array whenever a previous version must remain available.",
        trap: 'Using [old, "Call"] nests the old array as a single item.',
        prediction: [
          'const a = ["One"];\nconsole.log([...a, "Two"].length);',
          "What does this display? Keep the same line breaks.",
          "2",
        ],
        starter: "function add(rows, title) { return [title]; }",
        change:
          "Return a new array ending with title. Preserve the original rows and their order.",
        hint: "Spread rows inside the new brackets before the final value.",
        lab: {
          kind: "js",
          cases: [
            {
              before: "",
              want: "A,B,C 2",
              after:
                'const a=["A","B"];console.log(add(a,"C").join(","),a.length);',
            },
            {
              before: "",
              want: "Go",
              after: 'console.log(add([],"Go").join(","));',
            },
            {
              before: "",
              want: "X,X",
              after: 'console.log(add(["X"],"X").join(","));',
            },
          ],
        },
        needs: ["js-object"],
      },
      {
        key: "js-filter",
        tool: "js",
        title: "Show only open tasks",
        goal: "Filter an array using a small function.",
        idea: "Filtering means keeping the items that pass a test. `filter` asks the same question about each row and returns a new array containing the matches in order. Read `row => row.done === false` as “given one row, is its done flag false?” A true answer keeps that row.",
        why: "An arrow function pairs its parameter with an expression after =>. filter runs that function once per item. Items for which the result is true go into a new array.",
        parts: [
          [
            "const rows = [{done: false}, {done: true}, {done: true}];\n",
            "Rows",
            "There are three items and one is open.",
          ],
          [
            "const open = rows.filter(row => row.done === false);\n",
            "Filter",
            "row names one object. The expression after the arrow tests its done property.",
          ],
          [
            "console.log(open.length);",
            "Count",
            "length is a property holding the number of selected items.",
          ],
        ],
        output: "1",
        compare: [
          "const rows = [{done: false}, {done: true}, {done: true}];\nconst open = rows.filter(row => row.done === true);\nconsole.log(open.length);",
          "2",
          "Two objects have done set to true. Only those remain in the new array.",
        ],
        tryIt:
          "Filter for completed tasks. Then add another open task and compare both counts.",
        tip: "The callback runs once for each row. Double the rows and this linear scan does about twice the work. This is called O(n).",
        trap: "filter returns a new list. Read its result instead of examining the unchanged original list.",
        prediction: [
          "const a = [1, 2, 2];\nconsole.log(a.filter(n => n === 2).length);",
          "What does this display? Keep the same line breaks.",
          "2",
        ],
        starter:
          "function open(rows) { return rows.filter(row => row.done === true); }",
        change:
          "Return just the open task objects in their original order. The lab checks their titles.",
        hint: "Which Boolean value represents an unfinished task?",
        lab: {
          kind: "js",
          cases: [
            {
              before: "",
              want: "Pay",
              after:
                'const items=open([{title:"Pay",done:false},{title:"File",done:true}]);console.log(items[0].title);',
            },
            {
              before: "",
              want: "0",
              after: "console.log(open([{done:true}]).length);",
            },
            {
              before: "",
              want: "2",
              after: "console.log(open([{done:false},{done:false}]).length);",
            },
          ],
        },
        needs: ["js-array", "js-branch"],
      },
      {
        key: "js-map",
        tool: "js",
        title: "Transform each item with map",
        goal: "Create a list of titles from a list of tasks.",
        idea: "Use `map` when you need one new value for every existing item. The function after the opening parenthesis describes how to transform one item. In `tasks.map(task => task.title)`, each object contributes its title. The resulting list has the same length and order as the original.",
        why: "map calls a function on each item. Each returned value fills the corresponding position of a new array. Unlike filter, map preserves the number of items.",
        parts: [
          [
            'const tasks = [{title:"Pay"}, {title:"Read"}];\n',
            "Objects",
            "Every row has a title property.",
          ],
          [
            "const names = tasks.map(task => task.title);\n",
            "Project",
            "The arrow returns the title for this position.",
          ],
          [
            'console.log(names.join(" / "));',
            "Display",
            "Combine the new strings with a visible separator.",
          ],
        ],
        output: "Pay / Read",
        compare: [
          'const tasks = [{title:"Pay"}, {title:"Read"}];\nconst names = tasks.map(task => "Do " + task.title);\nconsole.log(names.join(" / "));',
          "Do Pay / Do Read",
          "The prefix is added for each task because it is inside the arrow function.",
        ],
        tryIt:
          "Try a repeated title. Change the separator and inspect when the prefix is added.",
        tip: "Small functions that return new values without changing their inputs are useful in functional programming.",
        trap: "A function with a block body needs an explicit return.",
        prediction: [
          'console.log([1,2,3].map(n => n + 1).join(","));',
          "What does this display? Keep the same line breaks.",
          "2,3,4",
        ],
        starter: "function labels(tasks){ return tasks.map(t => t.title); }",
        change:
          "Return an array containing each task’s title prefixed with Open and one space.",
        hint: "Change the expression after the arrow.",
        lab: {
          kind: "js",
          cases: [
            {
              before: "",
              want: "Open Go,Open Pay",
              after:
                'console.log(labels([{title:"Go"},{title:"Pay"}]).join(","));',
            },
            {
              before: "",
              want: "0",
              after: "console.log(labels([]).length);",
            },
            {
              before: "",
              want: "Open A",
              after: 'console.log(labels([{title:"A"}])[0]);',
            },
          ],
        },
        needs: ["js-filter", "js-text"],
      },
      {
        key: "js-copy",
        tool: "js",
        title: "Update one task by ID",
        goal: "Use an identifier to change just one matching record.",
        idea: "To update one record, use its ID to find it even when titles repeat. Map over the list and return each untouched row as it was. For the selected row, `{...row, done: true}` copies the old fields and then replaces one. The order matters because a later value wins.",
        why: "An id distinguishes two tasks with the same title. Object spread copies existing properties. A later value overrides the matching key. A block inside map can decide which version to return.",
        parts: [
          [
            "const rows = [{id:1,done:false},{id:2,done:false}];\n",
            "Identity",
            "0 and 1 are list positions. The stable identifiers here are 1 and 2.",
          ],
          [
            "const next = rows.map(row => {\n",
            "Visit",
            "The opening brace starts a block of statements.",
          ],
          [
            "  if (row.id === 2) { return {...row, done:true}; }\n",
            "Replace",
            "Copy all the properties and override done just for matching id 2.",
          ],
          [
            "  return row;\n});\n",
            "Keep",
            "Other rows continue unchanged. Finish both the block and the map call.",
          ],
          [
            "console.log(next[0].done, next[1].done);",
            "Inspect",
            "Two values logged together have a space between them.",
          ],
        ],
        output: "false true",
        compare: [
          "const rows = [{id:1,done:false},{id:2,done:false}];\nconst next = rows.map(row => {\n  if (row.id === 1) { return {...row, done:true}; }\n  return row;\n});\nconsole.log(next[0].done, next[1].done);",
          "true false",
          "The updated task follows the identifier. Neither version replaces both rows.",
        ],
        tryIt:
          "Try an id that does not exist. Check the original array after the update.",
        tip: "Keep the same id when editing a task’s title.",
        trap: "Returning only a new title discards the rest of the task.",
        prediction: [
          'const t = {id:3,title:"Old"};\nconst next={...t,title:"New"};\nconsole.log(next.id,next.title);',
          "What does this display? Keep the same line breaks.",
          "3 New",
        ],
        starter:
          "function rename(rows,id,title){\n  return rows.map(row => {\n    if (row.id === id) { return {title:title}; }\n    return row;\n  });\n}",
        change:
          "Return a new list. Change only the title of the row whose id matches id, and preserve every other field.",
        hint: "Copy the existing row before overriding the title.",
        lab: {
          kind: "js",
          cases: [
            {
              before: "",
              want: "1 Pay 2 Run true",
              after:
                'const a=rename([{id:1,title:"Pay"},{id:2,title:"Pay",done:true}],2,"Run");console.log(a[0].id,a[0].title,a[1].id,a[1].title,a[1].done);',
            },
            {
              before: "",
              want: "One",
              after:
                'console.log(rename([{id:5,title:"One"}],4,"Two")[0].title);',
            },
          ],
        },
        needs: ["js-map"],
      },
      {
        key: "ts-field",
        tool: "ts",
        title: "Give a parameter a type",
        goal: "Use TypeScript to catch a wrong kind of input before a program runs.",
        idea: "TypeScript checks the kinds of values your JavaScript code can use. In `total: number`, the part after the colon tells the compiler that total must be numeric. A second annotation after the parameter list describes the result. That lets the compiler catch an accidental text input before addition runs.",
        why: "TypeScript adds checks to JavaScript. Write a colon and a type after a parameter name. The type after the closing parenthesis describes the result. The compiler checks the source, then emits JavaScript to run.",
        parts: [
          [
            "function next(total: number): number {\n",
            "Contract",
            "total must be a number. The function promises to return a number as well.",
          ],
          [
            "  return total + 1;\n}\n",
            "Operation",
            "Both operands are numbers. Returning quoted digits would violate the promise.",
          ],
          [
            "console.log(next(4));",
            "Call",
            "The numeric input is accepted. A quoted input would be a string.",
          ],
        ],
        output: "5",
        compare: [
          "function next(total: number): number {\n  return total + 1;\n}\nconsole.log(next(9));",
          "10",
          "The compiler accepts both calls because each supplies a number.",
        ],
        tryIt:
          'Try next("4") and read the type error. Repair it. Change the function to add two.',
        tip: "Check your types before running behavior tests.",
        trap: "A type annotation describes a value. It will not convert a string to a number.",
        prediction: [
          "function count(n: number): number { return n + 2; }\nconsole.log(count(3));",
          "What does this display? Keep the same line breaks.",
          "5",
        ],
        starter: "function increase(n: string): number { return n + 1; }",
        change:
          "Fix the types so increase takes a number and returns a number one higher. Keep the arithmetic.",
        hint: "The word after the parameter colon controls the input type.",
        lab: {
          kind: "ts",
          cases: [
            {
              before: "",
              want: "3",
              after: "console.log(increase(2));",
            },
            {
              before: "",
              want: "11",
              after: "console.log(increase(10));",
            },
          ],
        },
        needs: ["js-function"],
      },
      {
        key: "ts-object",
        tool: "ts",
        title: "Type a task object",
        goal: "Give every task a text title and a Boolean completion flag.",
        idea: "A type describes the shape a value must have. A task needs a title people can read and a flag that answers yes or no. Give that shape the name `Task` and use it as the parameter type. Then TypeScript can catch a missing title or a quoted word where a Boolean belongs.",
        why: "A type alias assigns a name to a data shape. The compiler checks the properties supplied to a function against this shape. A Boolean is either true or false. Property names and type names have different jobs.",
        parts: [
          [
            "type Task = { title: string; done: boolean };\n",
            "Shape",
            "Use braces for the property list. A semicolon separates fields. string means text. boolean means a true or false flag.",
          ],
          [
            "function title(t: Task): string {\n",
            "Input",
            "Each call needs a Task, and each result must be text.",
          ],
          [
            "  return t.title;\n}\n",
            "Read",
            "Read the field declared as a string.",
          ],
          [
            'console.log(title({title:"Read",done:false}));',
            "Instance",
            "This object supplies both required properties.",
          ],
        ],
        output: "Read",
        compare: [
          'type Task = { title: string; done: boolean };\nfunction title(t: Task): string {\n  return t.title;\n}\nconsole.log(title({title:"Walk",done:false}));',
          "Walk",
          "The title can change as long as it remains text.",
        ],
        tryIt:
          'Replace false with "false". Try omitting done. Restore both fields before running again.',
        tip: "Write down the minimum fields that every valid task must have.",
        trap: "A string containing the word false is still a string.",
        prediction: [
          'type Task = { title: string; done: boolean };\nconst item: Task = {title:"Test",done:true};\nconsole.log(item.done);',
          "What does this display? Keep the same line breaks.",
          "true",
        ],
        starter:
          'type Task = { title: string; done: string };\nconst sample: Task = {title:"Call",done:false};\nfunction finished(task: Task): boolean { return task.done; }',
        change:
          "Fix the Task shape so the supplied example compiles. Return task.done as a Boolean for any task. Keep both required fields.",
        hint: "Match the type of done to the value in the example and the return type.",
        lab: {
          kind: "ts",
          cases: [
            {
              before: "",
              want: "false",
              after: 'console.log(finished({title:"Study",done:false}));',
            },
            {
              before: "",
              want: "true",
              after: 'console.log(finished({title:"Pay",done:true}));',
            },
          ],
        },
        needs: ["ts-field", "js-object"],
      },
    ],
  },
  {
    chapter: "Build the interface with React",
    lessons: [
      {
        key: "jsx",
        tool: "react",
        title: "Render a React component",
        goal: "Return a heading from a component called App.",
        idea: "A React component is a function that describes what to show on screen. JSX lets you write markup inside that function. In `<h1>{title}</h1>`, the braces tell React to evaluate the JavaScript expression and put its value in the heading. Without braces the word title would appear literally.",
        why: "React builds a page from functions called components. A component starts with a capital letter. JSX lets a JavaScript function describe HTML elements. This lab renders App on the page for you.",
        parts: [
          [
            "function App() {\n",
            "Component",
            "Use a capital A. The lab calls this function to produce the first screen.",
          ],
          [
            '  const title = "Tasks";\n',
            "Data",
            "Declare the value that you want to show.",
          ],
          [
            "  return <h1>{title}</h1>;\n",
            "JSX",
            "The tags describe a heading. Braces inside the tags display a JavaScript value.",
          ],
          ["}", "Finish", "The last brace closes the function."],
        ],
        output: "Tasks",
        compare: [
          'function App() {\n  const title = "Tasks";\n  return <h1>title</h1>;\n}',
          "title",
          "Without braces JSX displays the literal letters of title.",
        ],
        tryIt:
          "Change the constant to Planner and run again. Compare braces with plain text inside the h1.",
        tip: "Keep calculations above the return line when a label becomes hard to follow.",
        trap: "Multiple elements returned together need a shared wrapper such as main.",
        prediction: [
          'function App(){ const value = "Hello"; return <h1>{value}</h1>; }',
          "Which heading does the page display?",
          "Hello",
        ],
        starter:
          'function App(){\n  const title = "My tasks";\n  return <h1>title</h1>;\n}',
        change:
          "Display the supplied title as an h1 inside App. Keep the heading connected to the title variable.",
        hint: "Which marks tell JSX to evaluate a variable?",
        lab: {
          kind: "react",
          cases: [
            {
              before: "",
              want: "My tasks",
              after: 'return text(one("h1"))',
            },
            {
              before: "",
              want: "1",
              after: 'return all("h1").length',
            },
          ],
          observe: 'return text(one("h1"))',
        },
        needs: ["js-function", "headline", "ts-object"],
      },
      {
        key: "props",
        tool: "react",
        title: "Pass data to a reusable component",
        goal: "Show two different rows with the same component.",
        idea: "Props are the inputs a parent component gives a child. In `<Row title=\"Read\" />`, the parent supplies a value with the name `title`. Inside Row, `props.title` reads that value. The parent can use Row again with another title while keeping the layout the same.",
        why: "A parent sends values called props to a child. The child receives an object. Each attribute on the component becomes one property. A self-closing tag ends with />.",
        parts: [
          [
            "function Row(props) {\n",
            "Child",
            "React passes an object to Row when it renders.",
          ],
          [
            "  return <p>{props.title}</p>;\n}\n",
            "Read",
            "Read the title attribute value from the object.",
          ],
          [
            "function App() {\n",
            "Parent",
            "The lab renders this component first.",
          ],
          [
            '  return <main><Row title="Read"/><Row title="Pay"/></main>;\n}',
            "Reuse",
            "Each use of Row gets its own title. The main element groups the two children.",
          ],
        ],
        output: "Read, Pay",
        compare: [
          'function Row(props) {\n  return <p>{props.title}</p>;\n}\nfunction App() {\n  return <main><Row title="Read"/><Row title="Pack"/></main>;\n}',
          "Read, Pack",
          "The second instance receives a new value. The first one is unchanged.",
        ],
        tryIt:
          "Add a third Row inside main. Then add a prefix in the Row function and watch all three update.",
        tip: "Use one component for items with the same structure.",
        trap: "Lowercase row describes a literal tag, not your named component.",
        prediction: [
          'function Card(p){return <p>{p.title}</p>}\nfunction App(){return <Card title="Walk"/>}',
          "What word appears?",
          "Walk",
        ],
        starter:
          'function Row(props){return <p>Task</p>}\nfunction App(){return <main><Row title="Send"/><Row title="Plan"/></main>}',
        change:
          "Make Row display the title supplied by each parent. Keep the existing two component calls.",
        hint: "Read the title on the props object between JSX braces.",
        lab: {
          kind: "react",
          cases: [
            {
              before: "",
              want: "Send, Plan",
              after: 'return all("main p").map(text).join(", ")',
            },
            {
              before: "",
              want: "Wrap",
              after:
                'flushSync(()=>root.render(React.createElement(Row,{title:"Wrap"})));return text(one("p"))',
            },
          ],
          observe: 'return all("p").map(text).join(", ")',
        },
        needs: ["jsx", "js-object"],
      },
      {
        key: "react-state",
        tool: "react",
        title: "Remember a change between clicks",
        goal: "Use state to make a button update its label.",
        idea: "State is a value React remembers between renders. `useState(0)` supplies the initial value and a function for changing it. When a click calls the setter, React runs the component again with the updated value. A button that displays the current state can therefore change after every click.",
        why: "State is a value React remembers on the page. React.useState returns two things. The first is the current value. The second is a function that requests a new value and another render.",
        parts: [
          [
            "function App() {\n",
            "Start",
            "The lab provides React and renders App.",
          ],
          [
            "  const [count, setCount] = React.useState(0);\n",
            "State",
            "The brackets name the value and setter. The zero is the starting count.",
          ],
          [
            "  function add() { setCount(count + 1); }\n",
            "Update",
            "Use the current count to request a value one larger.",
          ],
          [
            "  return <button onClick={add}>{count}</button>;\n}",
            "Connect",
            "onClick receives a function inside braces. The button displays the latest count. The preview clicks once.",
          ],
        ],
        output: "0 → 1",
        compare: [
          "function App() {\n  const [count, setCount] = React.useState(0);\n  function add() { setCount(count + 2); }\n  return <button onClick={add}>{count}</button>;\n}",
          "0 → 2",
          "React remembers each update. The new amount is added every time.",
        ],
        tryIt:
          "Click the rendered button several more times. Change the starting value and run again.",
        tip: "Use the setter to trigger a new render when data changes.",
        trap: "onClick={add()} runs immediately during rendering. Use the function name without a call.",
        prediction: [
          "const [n, setN] = React.useState(3);\nfunction add(){ setN(n + 2); }",
          "After one click and render, what is n?",
          "5",
        ],
        starter:
          "function App(){\n const [n,setN] = React.useState(2);\n function add(){ setN(3); }\n return <button onClick={add}>{n}</button>;\n}",
        change:
          "Make a button that starts at 2 and increases by one on every click. Preserve the handler and state.",
        hint: "The second click should start from the latest value, not always from 2.",
        lab: {
          kind: "react",
          cases: [
            {
              before: "",
              want: "2",
              after: 'return text(one("button"))',
            },
            {
              before: "",
              want: "3",
              after: 'await click(one("button"));return text(one("button"))',
            },
            {
              before: "",
              want: "4",
              after: 'await click(one("button"));return text(one("button"))',
            },
          ],
          observe:
            'const n=text(one("button"));await click(one("button"));return n+" → "+text(one("button"))',
        },
        needs: ["props", "click"],
      },
      {
        key: "toggle",
        tool: "react",
        title: "Toggle a task independently",
        goal: "Keep a separate completion flag for each row.",
        idea: "A toggle switches between two states. The `!` operator reverses a Boolean, so `!false` is true and `!true` is false. When each task row keeps its own completion flag, clicking one button can change that row’s label without affecting the next row.",
        why: "The exclamation mark reverses a Boolean. A conditional expression uses a question mark for the true result and a colon for the false result. Putting state in the child gives each instance its own copy.",
        parts: [
          [
            "function Row(props){\n",
            "Row",
            "Each rendered Row has its own state.",
          ],
          [
            "  const [done, setDone] = React.useState(false);\n",
            "Flag",
            "An unfinished row starts with false.",
          ],
          [
            "  function flip(){ setDone(!done); }\n",
            "Reverse",
            "The exclamation flips false to true and true to false.",
          ],
          [
            '  return <button onClick={flip}>{props.title} {done ? "Done" : "Open"}</button>;\n}\n',
            "Label",
            "Use the title and choose a word using the current flag.",
          ],
          [
            'function App(){return <main><Row title="A"/><Row title="B"/></main>}',
            "Parent",
            "The preview clicks the first button once.",
          ],
        ],
        output: "A Done, B Open",
        compare: [
          'function Row(props){\n  const [done, setDone] = React.useState(false);\n  function flip(){ setDone(done); }\n  return <button onClick={flip}>{props.title} {done ? "Done" : "Open"}</button>;\n}\nfunction App(){return <main><Row title="A"/><Row title="B"/></main>}',
          "A Open, B Open",
          "Asking for the current value leaves the state unchanged.",
        ],
        tryIt:
          "Click the second row and verify the first remains unchanged. Then click the same button twice.",
        tip: "When two controls should behave independently, test them together.",
        trap: "A single shared flag would make both rows change at once.",
        prediction: [
          'const done = false;\nconsole.log(!done ? "Done" : "Open");',
          "Which word is printed?",
          "Done",
        ],
        starter:
          'function Row(p){\n const [done, setDone] = React.useState(false);\n function flip(){setDone(true)}\n return <button onClick={flip}>{p.title} {done ? "Done" : "Open"}</button>;\n}\nfunction App(){return <main><Row title="Read"/><Row title="Plan"/></main>}',
        change:
          "Repair flip for the Read and Plan buttons. Each row can be marked done and then reopened. Clicking Plan must leave Read alone.",
        hint: "Setting true works only the first time. Reverse the current flag.",
        lab: {
          kind: "react",
          cases: [
            {
              before: "",
              want: "Read Open, Plan Open",
              after: 'return all("button").map(text).join(", ")',
            },
            {
              before: "",
              want: "Read Open, Plan Done",
              after:
                'await click(all("button")[1]);return all("button").map(text).join(", ")',
            },
            {
              before: "",
              want: "Read Open, Plan Open",
              after:
                'await click(all("button")[1]);return all("button").map(text).join(", ")',
            },
            {
              before: "",
              want: "Read Done, Plan Open",
              after:
                'await click(one("button"));return all("button").map(text).join(", ")',
            },
          ],
          observe:
            'await click(one("button"));return all("button").map(text).join(", ")',
        },
        needs: ["react-state", "js-branch"],
      },
      {
        key: "controlled",
        tool: "react",
        title: "Keep a text field in sync",
        goal: "Use a controlled input to save the current text.",
        idea: "A controlled input shows a value kept in React state. Each keystroke triggers `onChange`. Read the latest text from `e.target.value` and give it to the setter. React can then show that same text in the input and in another place, such as a live preview.",
        why: "A controlled field takes its visible value from React state. Each edit triggers onChange. React passes an event to the handler and event.target is the field being edited.",
        parts: [
          [
            "function App(){\n",
            "Start",
            "The parent needs the text for its next action.",
          ],
          [
            '  const [title,setTitle] = React.useState("");\n',
            "Initial text",
            "The empty string creates a blank field.",
          ],
          [
            "  function edit(e){ setTitle(e.target.value); }\n",
            "Input event",
            "e is the event object. Its target supplies the field’s latest value.",
          ],
          [
            "  return <main><label>Title<input value={title} onChange={edit}/></label>\n",
            "Control",
            "Nesting the input inside label connects them. JSX uses a self-closing input.",
          ],
          [
            "    <p>{title}</p></main>;\n}",
            "Preview",
            "The paragraph displays the same state. The practice runner enters Read.",
          ],
        ],
        output: "Read",
        compare: [
          'function App(){\n  const [title,setTitle] = React.useState("");\n  function edit(e){ setTitle(e.target.value); }\n  return <main><label>Title<input value={title} onChange={edit}/></label>\n    <p>Task {title}</p></main>;\n}',
          "Task Read",
          "Only the display changes. The typed text is still Read.",
        ],
        tryIt:
          'Type another title. Then add a button with onClick={() => setTitle("")} to clear the field.',
        tip: "Try clearing a field as well as filling it.",
        trap: "Giving an input a value without updating the state makes edits appear to vanish.",
        prediction: [
          "function edit(e){setTitle(e.target.value)}",
          "A student enters Pack. Which text is passed to the setter?",
          "Pack",
        ],
        starter:
          'function App(){\n const [title,setTitle]=React.useState("");\n function edit(e){setTitle("fixed")}\n return <main><label>Title<input value={title} onChange={edit}/></label><p>{title === "" ? "Empty" : title}</p></main>\n}',
        change:
          "Connect the field to its setter so the paragraph matches each new value. An empty field should display Empty in the paragraph.",
        hint: "Use the event target to read the latest text.",
        lab: {
          kind: "react",
          cases: [
            {
              before: "",
              want: "Empty",
              after: 'return text(one("p"))',
            },
            {
              before: "",
              want: "Meet",
              after: 'await fill(one("input"),"Meet");return text(one("p"))',
            },
            {
              before: "",
              want: "Email",
              after: 'await fill(one("input"),"Email");return text(one("p"))',
            },
            {
              before: "",
              want: "Empty",
              after: 'await fill(one("input"),"");return text(one("p"))',
            },
          ],
          observe: 'await fill(one("input"),"Read");return text(one("p"))',
        },
        needs: ["react-state", "form-feedback"],
      },
    ],
  },
  {
    chapter: "Add, edit, remove and find tasks",
    lessons: [
      {
        key: "add-row",
        tool: "react",
        title: "Add a row from a form",
        goal: "Append a title to a stateful list, then clear the field.",
        idea: "A task form has two things to remember, the draft in the field and the rows already saved. On Add, trim the draft and check that some text remains. Make the next list from the previous rows followed by the new task. Clear the draft only after saving a valid entry.",
        why: "React can render an array of JSX elements. map supplies each item. A key helps React match an item when the page changes. Give each task a stable, distinct title in this first exercise. Later you will use a separate id.",
        parts: [
          [
            'function App(){\n  const [title,edit] = React.useState("");\n',
            "Input",
            "Save the current field text.",
          ],
          [
            "  const [tasks,save] = React.useState([]);\n",
            "Array",
            "The second state starts with an empty array.",
          ],
          [
            '  function add(){\n    if(title.trim()===""){return;}\n',
            "Validate",
            "An empty name should add nothing. trim removes extra spaces at the edges.",
          ],
          [
            '    save([...tasks,title.trim()]);\n    edit("");\n  }\n',
            "Append",
            "Keep the old items, add the clean title and clear the field.",
          ],
          [
            "  return <main><input value={title} onChange={e=>edit(e.target.value)}/>\n    <button onClick={add}>Add</button>\n",
            "Capture",
            "The short arrow sends the current value to edit. Practice adds Read and Pay.",
          ],
          [
            "    {tasks.map(t=><p key={t}>{t}</p>)}\n  </main>\n}",
            "Render",
            "Map each title to a paragraph. The key is used internally by React.",
          ],
        ],
        output: "Read, Pay",
        compare: [
          'function App(){\n  const [title,edit] = React.useState("");\n  const [tasks,save] = React.useState([]);\n  function add(){\n    if(title.trim()===""){return;}\n    save([title.trim()]);\n    edit("");\n  }\n  return <main><input value={title} onChange={e=>edit(e.target.value)}/>\n    <button onClick={add}>Add</button>\n    {tasks.map(t=><p key={t}>{t}</p>)}\n  </main>\n}',
          "Pay",
          "A new list with just the latest title loses the previous entry.",
        ],
        tryIt:
          "Enter one more unique title and click Add. Try an empty field. Inspect the list after each submission.",
        tip: "Try two different titles. A broken append often looks correct the first time.",
        trap: 'Calling edit("") before the next render clears the field for the next task.',
        prediction: [
          'const a = ["Read"];\nconsole.log([...a, "Plan"].join(", "));',
          "What titles appear, separated by a comma and space?",
          "Read, Plan",
        ],
        starter:
          'function App(){\n const [value,set]=React.useState("");\n const [rows,save]=React.useState(["Plan"]);\n function add(){if(value.trim()===""){return;} save([value]);}\n return <main><input value={value} onChange={e=>set(e.target.value)}/><button onClick={add}>Add</button>{rows.map(t=><p key={t}>{t}</p>)}</main>\n}',
        change:
          "The board already contains Plan. Repair add to append each nonblank trimmed task after the existing ones and clear the field. Preserve Plan.",
        hint: "Spread the old array. Use the setter for the field after saving.",
        lab: {
          kind: "react",
          cases: [
            {
              before: "",
              want: "Plan,Pay",
              after:
                'await fill(one("input")," Pay ");await click(one("button"));return all("p").map(x=>x.textContent).join(",")',
            },
            {
              before: "",
              want: "empty",
              after: 'return one("input").value||"empty"',
            },
            {
              before: "",
              want: "Plan,Pay,Call",
              after:
                'await fill(one("input"),"Call");await click(one("button"));return all("p").map(text).join(",")',
            },
            {
              before: "",
              want: "3",
              after:
                'await fill(one("input"),"  ");await click(one("button"));return all("p").length',
            },
          ],
          observe:
            'for(const s of ["Read","Pay"]){await fill(one("input"),s);await click(one("button"))}return all("p").map(text).join(", ")',
        },
        needs: ["controlled", "js-copy"],
      },
      {
        key: "remove-row",
        tool: "js",
        title: "Delete by ID",
        goal: "Remove one task even if two rows have the same title.",
        idea: "Removing a row can be expressed as a rule about which rows to keep. `!==` asks whether two values differ. In `rows.filter(r => r.id !== 2)`, every row with a different ID survives in its original position relative to the others. Rows can share a title and still be removed separately.",
        why: "filter keeps a row when its condition is true. The strict inequality operator !== means the values differ. Compare the id to the one selected for removal.",
        parts: [
          [
            "const rows = [{id:1},{id:2},{id:3}];\n",
            "Records",
            "Each row has an id.",
          ],
          [
            "const left = rows.filter(r => r.id !== 2);\n",
            "Remove",
            "Keep the rows that do not match id 2.",
          ],
          [
            'console.log(left.map(r=>r.id).join(","));',
            "Verify",
            "Project the ids and display the ones that remain.",
          ],
        ],
        output: "1,3",
        compare: [
          'const rows = [{id:1},{id:2},{id:3}];\nconst left = rows.filter(r => r.id === 2);\nconsole.log(left.map(r=>r.id).join(","));',
          "2",
          "Testing equality keeps the selected task rather than the others.",
        ],
        tryIt:
          "Remove id 3. Try removing a missing id and check that the original list survives.",
        tip: "Use the row id for both React’s key and the delete action.",
        trap: "A filter on the title can delete several tasks with the same name.",
        prediction: [
          'const rows = [2,4,6];\nconsole.log(rows.filter(x=>x!==4).join(","));',
          "What does this display? Keep the same line breaks.",
          "2,6",
        ],
        starter:
          "function remove(rows,id){return rows.filter(row=>row.id===id);}",
        change:
          "Return all rows except the one matching id. Leave rows in order.",
        hint: "The condition must be true for the rows that survive.",
        lab: {
          kind: "js",
          cases: [
            {
              before: "",
              want: "1,3",
              after:
                'console.log(remove([{id:1},{id:2},{id:3}],2).map(r=>r.id).join(","));',
            },
            {
              before: "",
              want: "2",
              after:
                'console.log(remove([{id:2,title:"Test"},{id:3,title:"Test"}],4).length);',
            },
          ],
        },
        needs: ["js-filter", "js-copy"],
      },
      {
        key: "search-text",
        tool: "js",
        title: "Match part of a task title",
        goal: "Search for a phrase regardless of capitalization.",
        idea: "A search should find a word even when the person types a different mix of capital and lowercase letters. Convert both the title and search term to lowercase for the comparison. `includes` checks whether one string contains the other. Keep the original title for display.",
        why: "A string’s includes method checks whether a smaller string appears inside it. Without normalization, upper and lower case are different. Convert both the title and the query to lowercase for comparison. Return the original title for display.",
        parts: [
          [
            "function matches(title,term){\n",
            "Inputs",
            "The stored text and typed search come from different places.",
          ],
          [
            "  return title.toLowerCase().includes(term.toLowerCase());\n}\n",
            "Compare",
            "Convert both strings before using includes. It returns true or false.",
          ],
          [
            'console.log(matches("Call Pat","PAT"));',
            "Check",
            "A complete word is not required. The letters appear in the same order.",
          ],
        ],
        output: "true",
        compare: [
          'function matches(title,term){\n  return title.toLowerCase().includes(term.toLowerCase());\n}\nconsole.log(matches("Call Pat","TAP"));',
          "false",
          "The same letters in a different order are no longer a matching substring.",
        ],
        tryIt:
          "Try a lowercase fragment, a capitalized fragment and an unrelated title. Try an empty string and inspect the result.",
        tip: "Keep the original capitalization when displaying your matches.",
        trap: "Lowercasing only the title will miss an uppercase search input.",
        prediction: [
          'const title="Read";\nconsole.log(title.toLowerCase().includes("ea"));',
          "What does this display? Keep the same line breaks.",
          "true",
        ],
        starter:
          "function matching(titles,term){\n return titles.filter(t=>t===term);\n}",
        change:
          "Write matching(titles,term). Return the original titles containing the search text, ignoring case. Preserve their current order.",
        hint: "Use filter with the normalized includes result. Do not replace the original labels.",
        lab: {
          kind: "js",
          cases: [
            {
              before: "",
              want: '["Call","PAY","Read"]',
              after:
                'console.log(JSON.stringify(matching(["Call","PAY","Read"],"a")));',
            },
            {
              before: "",
              want: '["Read","Reply"]',
              after:
                'console.log(JSON.stringify(matching(["Read","Reply","Bus"],"RE")));',
            },
            {
              before: "",
              want: "[]",
              after:
                'console.log(JSON.stringify(matching(["Call","PAY","Read"],"x")));',
            },
            {
              before: "",
              want: '["Call","PAY","Read"]',
              after:
                'console.log(JSON.stringify(matching(["Call","PAY","Read"],"")));',
            },
          ],
        },
        needs: ["js-filter", "remove-row"],
      },
      {
        key: "sort-copy",
        tool: "js",
        title: "Sort a copy of a list",
        goal: "Return an ordered list without changing the source array.",
        idea: "Sorting rearranges an array. If the original order matters, first spread its entries into a new array, then call `sort()` on the copy. For the simple text values in this exercise, the default order puts Ask before Call. You can still show the original list when sorting is turned off.",
        why: "The JavaScript sort method rearranges an array in place. Spread into a new array before sorting when other code needs the original order. Default string order compares characters, so in this exercise all starting letters use the same case.",
        parts: [
          [
            'const tasks=["Pay","Ask","Call"];\n',
            "Original list",
            "The starting order can matter, for example when it represents time added.",
          ],
          [
            "const sorted=[...tasks].sort();\n",
            "Copy and sort",
            "The brackets create a fresh array. Spread copies items and sort arranges the copy.",
          ],
          [
            'console.log(sorted.join(","));\nconsole.log(tasks.join(","));',
            "Check",
            "Compare the view with the preserved list.",
          ],
        ],
        output: "Ask,Call,Pay\nPay,Ask,Call",
        compare: [
          'const tasks=["Pay","Ask","Call"];\nconst sorted=tasks.sort();\nconsole.log(sorted.join(","));\nconsole.log(tasks.join(","));',
          "Ask,Call,Pay\nAsk,Call,Pay",
          "Both names now refer to the same reordered array. The original order was lost.",
        ],
        tryIt:
          "Try duplicate titles and a single title. Check both lines after each run.",
        tip: "Create a new sorted view when a visitor switches sorting on or off.",
        trap: "The result of sort can still be the very same array you started with.",
        prediction: [
          'const a=["Z","A"];\nconst b=[...a].sort();\nconsole.log(a[0]);',
          "What does this display? Keep the same line breaks.",
          "Z",
        ],
        starter: "function ordered(titles){\n return titles.sort();\n}",
        change:
          "Write ordered(titles) to return a newly sorted copy. Keep the original order untouched, including for repeated or empty entries.",
        hint: "Place the spread copy in front of .sort(). The test inspects both arrays.",
        lab: {
          kind: "js",
          cases: [
            {
              before: 'const input=["Pay","Add"];',
              want: '[["Add","Pay"],["Pay","Add"],true]',
              after:
                "const out=ordered(input);console.log(JSON.stringify([out,input,out!==input]));",
            },
            {
              before: 'const input=["Z","A","A"];',
              want: '[["A","A","Z"],["Z","A","A"],true]',
              after:
                "const out=ordered(input);console.log(JSON.stringify([out,input,out!==input]));",
            },
            {
              before: "const input=[];",
              want: "[[],[],true]",
              after:
                "const out=ordered(input);console.log(JSON.stringify([out,input,out!==input]));",
            },
          ],
        },
        needs: ["js-array", "search-text"],
      },
      {
        key: "search-sort",
        tool: "js",
        title: "Search and sort titles",
        goal: "Match a phrase and sort the results without reordering the original list.",
        idea: "A search result has two decisions behind it. First decide which titles match, then decide the order in which to show them. `filter` makes a separate array, so you can sort that result safely. Lowercase the values used for matching while keeping each title’s original spelling in the result.",
        why: "toLowerCase returns a lowercase copy of a string. includes reports whether one string contains another. sort changes the array it is called on. Here filter has already created a new array, so sorting it leaves the original unchanged.",
        parts: [
          [
            'const tasks = ["Pay", "Call", "Book"];\n',
            "Input",
            "All three names have the same capitalization pattern.",
          ],
          [
            'const found = tasks.filter(t => t.toLowerCase().includes("a"));\n',
            "Find",
            "Keep a title when the lowercase text contains the search phrase.",
          ],
          [
            'console.log(found.sort().join(", "));',
            "Order",
            "The default string sort puts Call before Pay.",
          ],
        ],
        output: "Call, Pay",
        compare: [
          'const tasks = ["Pay", "Call", "Book"];\nconst found = tasks.filter(t => t.toLowerCase().includes("o"));\nconsole.log(found.sort().join(", "));',
          "Book",
          "A different search phrase finds only Book.",
        ],
        tryIt:
          "Try an empty phrase to see every title. Remove sort() and compare the order.",
        tip: "For a case-insensitive search normalize both the input and the query.",
        trap: "Default sorting compares strings. Numeric quantities need a comparison function.",
        prediction: [
          'console.log(["Pay","Call"].sort().join(","));',
          "What does this display? Keep the same line breaks.",
          "Call,Pay",
        ],
        starter:
          "function search(rows,q){return rows.filter(t=>t.includes(q));}",
        change:
          "Return matching titles sorted in their default string order. Ignore uppercase in both the query and the title. Preserve the input array.",
        hint: "Use toLowerCase on each side. Sort the filtered copy.",
        lab: {
          kind: "js",
          cases: [
            {
              before: "",
              want: "Apple,Apricot",
              after:
                'console.log(search(["Apricot","Pear","Apple"],"ap").join(","));',
            },
            {
              before: "",
              want: "Read",
              after: 'console.log(search(["Read","Pay"],"EA").join(","));',
            },
            {
              before: "",
              want: "A,Z Z,A",
              after:
                'const a=["Z","A"];console.log(search(a,"").join(","),a.join(","));',
            },
          ],
        },
        needs: ["js-filter", "js-map", "sort-copy", "search-text"],
      },
      {
        key: "json-state",
        tool: "js",
        title: "Save and reload a task list",
        goal: "Turn data into JSON text and recover it.",
        idea: "A text store saves strings under names called keys. To save a list of objects, `JSON.stringify` turns it into text. Later, use the same key to look up the saved text and `JSON.parse` to turn it back into an array. Try reading a task’s title after the round trip.",
        why: "Storage such as localStorage saves text. JSON.stringify converts the array into a string. JSON.parse restores its records. This lab gives you an in-memory store with setItem and getItem, so it works without access to personal browser data.",
        parts: [
          [
            'const tasks = [{title:"Plan"}];\n',
            "Record",
            "The same object keys must survive a save.",
          ],
          [
            'store.setItem("tasks",JSON.stringify(tasks));\n',
            "Store",
            "The key is a string. The second argument is the serialized data.",
          ],
          [
            'const restored = JSON.parse(store.getItem("tasks"));\n',
            "Load",
            "Look up the same key. Parse the text to recover an array.",
          ],
          [
            "console.log(restored[0].title);",
            "Check",
            "Read a field after restoring the records.",
          ],
        ],
        output: "Plan",
        compare: [
          'const tasks = [{title:"Study"}];\nstore.setItem("tasks",JSON.stringify(tasks));\nconst restored = JSON.parse(store.getItem("tasks"));\nconsole.log(restored[0].title);',
          "Study",
          "The new saved title is recovered from the same key.",
        ],
        tryIt:
          "Add a second task and display its name after parsing. Then inspect the raw stored string.",
        tip: "Use sample data. Check the result when a key is missing before trying to load real saved work.",
        trap: "Reading a different key returns null in a browser even if the original was saved.",
        prediction: [
          'const text = JSON.stringify(["Call","Read"]);\nconsole.log(JSON.parse(text).length);',
          "What does this display? Keep the same line breaks.",
          "2",
        ],
        starter:
          'function persist(rows){\n store.setItem("tasks", JSON.stringify(rows));\n return store.getItem("tasks");\n}',
        change:
          "Save the received rows under tasks. Return the restored array from the same key. The lab supplies an in-memory store.",
        hint: "Stored text needs to become an array again.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                "const data = {}; const store = {setItem:(k,v)=>{data[k]=String(v)},getItem:k=>data[k]};",
              want: "Plan",
              after: 'console.log(persist([{title:"Plan"}])[0].title);',
            },
            {
              before:
                "const data = {}; const store = {setItem:(k,v)=>{data[k]=String(v)},getItem:k=>data[k]};",
              want: "0 []",
              after: 'console.log(persist([]).length,store.getItem("tasks"));',
            },
            {
              before:
                "const data = {}; const store = {setItem:(k,v)=>{data[k]=String(v)},getItem:k=>data[k]};",
              want: "2",
              after:
                'persist(["A","B"]); console.log(JSON.parse(store.getItem("tasks")).length);',
            },
          ],
          setup:
            "const data = {}; const store = {setItem:(k,v)=>{data[k]=String(v)},getItem:k=>data[k]};",
        },
        needs: ["npm-script", "js-array"],
      },
    ],
  },
  {
    chapter: "Style a reusable board",
    lessons: [
      {
        key: "utility",
        tool: "tailwind",
        title: "Combine Tailwind utilities",
        goal: "Use className to share small style rules.",
        idea: "Tailwind provides small CSS classes called utilities. Each applies a particular style. In React, put the names in `className` with a space between them. For example, `text-center` controls alignment and `underline` adds a line beneath the text. The same element can use both.",
        why: "Tailwind generates a CSS rule for each supported utility. In JSX use className to assign CSS classes. Leave a space between names. The lab includes compiled Tailwind utilities for these examples.",
        parts: [
          [
            "function App(){\n",
            "Start",
            "React renders the result like the other component lessons.",
          ],
          [
            '  return <p className="text-center underline">Today</p>;\n',
            "Utilities",
            "text-center aligns text to the middle. underline draws a line below it. Use text-left for left alignment.",
          ],
          ["}", "End", "The preview reports the computed alignment."],
        ],
        output: "center",
        compare: [
          'function App(){\n  return <p className="text-left underline">Today</p>;\n}',
          "left",
          "Only alignment changes. The underline remains.",
        ],
        tryIt: "Remove underline. Then try it with text-left and text-center.",
        tip: "Select a few consistent utility combinations to reuse across screens.",
        trap: "JSX uses className where regular HTML uses class.",
        prediction: [
          '<p className="text-left underline">Tasks</p>',
          "What is the alignment? Enter left or center.",
          "left",
        ],
        starter: 'function App(){return <h1 className="text-left">Tasks</h1>}',
        change:
          "Center and underline the heading using the two Tailwind utilities.",
        hint: "The two utility names share one quoted className.",
        lab: {
          kind: "react",
          cases: [
            {
              before: "",
              want: "center",
              after: 'return getComputedStyle(one("h1")).textAlign',
            },
            {
              before: "",
              want: "true",
              after:
                'return one("h1").classList.contains("underline")&&one("h1").classList.contains("text-center")',
            },
          ],
          observe: 'return getComputedStyle(one("p")).textAlign',
        },
        needs: ["jsx", "css-class"],
      },
      {
        key: "responsive-utils",
        tool: "tailwind",
        title: "Change the grid by screen size",
        goal: "Use base classes first and a breakpoint prefix for wider screens.",
        idea: "A responsive utility applies a style only when the screen reaches a chosen width. In the lab, `md:` starts at 48rem. Read the class list in two passes. Find the ordinary grid layout first, then look for the column count that takes over at the wider size.",
        why: "grid enables CSS Grid. grid-cols-1 creates one column. An md: prefix applies a utility starting at the medium breakpoint, 48rem in this lab. gap-4 adds the space between items. The example displays the classes as well as the layout.",
        parts: [
          ["function App(){\n", "Start", "Return a parent with two items."],
          [
            '  return <main className="grid grid-cols-1 md:grid-cols-2 gap-4">\n',
            "Layout",
            "The first column count is the base. md:grid-cols-2 means two columns at medium widths and above. Use md:grid-cols-3 for three.",
          ],
          [
            "    <p>Inbox</p><p>Done</p>\n  </main>;\n}",
            "Items",
            "Each child occupies its own grid cell.",
          ],
        ],
        output: "grid grid-cols-1 md:grid-cols-2 gap-4",
        compare: [
          'function App(){\n  return <main className="grid grid-cols-1 md:grid-cols-3 gap-4">\n    <p>Inbox</p><p>Done</p>\n  </main>;\n}',
          "grid grid-cols-1 md:grid-cols-3 gap-4",
          "The wider layout now has a spare third column. A narrow window still gets one.",
        ],
        tryIt:
          "Replace grid-cols-1 with grid-cols-2 to see the narrow layout change. Restore the original base.",
        tip: "Keep the mobile layout usable before adding wider-screen rules.",
        trap: "A missing colon turns a responsive name into a different class.",
        prediction: [
          "grid grid-cols-1 md:grid-cols-3",
          "At 50rem, how many columns are declared?",
          "3",
        ],
        starter:
          'function App(){return <main className="grid grid-cols-2 md:grid-cols-2"><p>A</p><p>B</p><p>C</p></main>}',
        change:
          "Give the main element a one-column grid, three columns from md upward and gap-4. Retain all three items.",
        hint: "Write the unprefixed mobile count first, then the wider count with md:.",
        lab: {
          kind: "react",
          cases: [
            {
              before: "",
              want: "grid",
              after: 'return getComputedStyle(one("main")).display',
            },
            {
              before: "",
              want: "3",
              after: 'return all("main p").length',
            },
            {
              before: "",
              want: "gap-4 grid grid-cols-1 md:grid-cols-3",
              after: 'return [...one("main").classList].sort().join(" ")',
            },
          ],
          observe: 'return one("main").className',
        },
        needs: ["utility", "breakpoint"],
      },
    ],
  },
  {
    chapter: "Test your task board",
    lessons: [
      {
        key: "vitest-test",
        tool: "vitest",
        title: "Run a Vitest expectation",
        goal: "Compare a function’s actual result with an expected value.",
        idea: "A unit test checks a small piece of code in isolation. `test` gives the check a name and a function to run. Inside it, put the actual result inside `expect` and the value you worked out yourself inside `toBe`. If they differ, the test tells you which behavior failed.",
        why: "The supplied remaining function counts tasks whose done flag is false. The test function names an example. Its second argument is an arrow function. expect receives the result. toBe compares it with one expected value.",
        parts: [
          [
            'test("Tasks", () => {\n',
            "Case",
            "Keep the title in quotes. The empty parentheses before the arrow mean this check needs no parameters.",
          ],
          [
            "  expect(remaining([{done:false}])).toBe(1);\n",
            "Expectation",
            "One open task should contribute one to the count. Pass the array into the supplied function.",
          ],
          [
            "});",
            "Finish",
            "Close the arrow body and the test call. The lab prints the result and test name.",
          ],
        ],
        output: "PASS Tasks",
        compare: [
          'test("Tasks", () => {\n  expect(remaining([{done:false}])).toBe(7);\n});',
          "FAIL Tasks",
          "The function is unchanged. A wrong expected result makes this example fail.",
        ],
        tryIt:
          "Run the example. Change the expected value to see the failure, then restore it.",
        tip: "Use one behavior per test so the name tells you where to investigate.",
        trap: "A correct test must also reject a plausible defect.",
        prediction: [
          'test("Check", () => { expect(2 + 2).toBe(5); });',
          "Which status appears before Check?",
          "FAIL",
        ],
        starter:
          'test("Tasks", () => {\n  expect(remaining([{done:false}])).toBe(1);\n});',
        change:
          "Check that remaining returns zero when the only task is done. Keep the test name Tasks. It should pass on the correct function and fail on the flawed one.",
        hint: "Use a case where the number of tasks differs from the number still open.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const remaining = (rows) => rows.filter(r=>r.done===false).length;\nconst test=(name,fn)=>{try{fn();console.log("PASS",name)}catch{console.log("FAIL",name)}};\nconst expect=(v)=>({toBe:x=>{if(v!==x)throw Error("Mismatch")}});',
              want: "PASS Tasks",
            },
            {
              before:
                'const remaining = (rows) => rows.length;\nconst test=(name,fn)=>{try{fn();console.log("PASS",name)}catch{console.log("FAIL",name)}};\nconst expect=(v)=>({toBe:x=>{if(v!==x)throw Error("Mismatch")}});',
              want: "FAIL Tasks",
            },
          ],
          setup:
            'const remaining = (rows) => rows.filter(r=>r.done===false).length;\nconst test=(name,fn)=>{try{fn();console.log("PASS",name)}catch{console.log("FAIL",name)}};\nconst expect=(v)=>({toBe:x=>{if(v!==x)throw Error("Mismatch")}});',
          support:
            "An in-browser test harness runs the shown test and expect operations. In a real Vitest project, import test and expect from vitest, save a .test.js file and run npx vitest run.",
        },
        needs: ["js-filter"],
      },
      {
        key: "vitest-suite",
        tool: "vitest",
        title: "Exercise two different cases",
        goal: "Write a second test that catches a regression.",
        idea: "A test suite is a collection of checks for different situations. A counter that returns the length of the list might pass a test where every task is open. Adding completed tasks exposes the difference between counting all rows and counting only the remaining work. Give each case its own name.",
        why: "A regression is an old bug coming back. One ordinary example can pass even when another case is broken. Keep a passing example and add one where correct behavior differs from the bug.",
        parts: [
          [
            'test("Tasks", () => {\n  expect(remaining([{done:false}])).toBe(1);\n});\n',
            "First check",
            "This checks the ordinary case with one item.",
          ],
          [
            'test("Zero", () => {\n',
            "Boundary",
            "A second, named test is independent of the first.",
          ],
          [
            "  expect(remaining([])).toBe(0);\n",
            "Edge case",
            "An empty list has no unfinished work.",
          ],
          ["});", "End", "Look at both results separately."],
        ],
        output: "PASS Tasks\nPASS Zero",
        compare: [
          'test("Tasks", () => {\n  expect(remaining([{done:false}])).toBe(1);\n});\ntest("Zero", () => {\n  expect(remaining([])).toBe(2);\n});',
          "PASS Tasks\nFAIL Zero",
          "Only the second expectation fails. The first test still gives us information.",
        ],
        tryIt: "Break the first assertion instead, then repair both.",
        tip: "Run the whole suite after a fix to protect earlier cases.",
        trap: "Duplicating the same test with a different name leaves the same gap.",
        prediction: [
          'test("A",()=>{ expect(2).toBe(2); });\ntest("B",()=>{ expect(3).toBe(4); });',
          "Which case fails? Enter its letter.",
          "B",
        ],
        starter:
          'test("Tasks", () => {\n  expect(remaining([{done:false}])).toBe(1);\n});\ntest("Mixed", () => {\n});',
        change:
          "Keep the Tasks test. Add a second named Mixed that checks remaining([{done:true},{done:false}]) returns 1. It must catch the supplied broken implementation.",
        hint: "Put the new assertion inside Mixed. The first example alone cannot expose the defect.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const remaining = (rows) => rows.filter(r=>r.done===false).length;\nconst test=(name,fn)=>{try{fn();console.log("PASS",name)}catch{console.log("FAIL",name)}};\nconst expect=(v)=>({toBe:x=>{if(v!==x)throw Error("Mismatch")}});',
              want: "PASS Tasks\nPASS Mixed",
            },
            {
              before:
                'const remaining = (rows) => rows.length;\nconst test=(name,fn)=>{try{fn();console.log("PASS",name)}catch{console.log("FAIL",name)}};\nconst expect=(v)=>({toBe:x=>{if(v!==x)throw Error("Mismatch")}});',
              want: "PASS Tasks\nFAIL Mixed",
            },
          ],
          setup:
            'const remaining = (rows) => rows.filter(r=>r.done===false).length;\nconst test=(name,fn)=>{try{fn();console.log("PASS",name)}catch{console.log("FAIL",name)}};\nconst expect=(v)=>({toBe:x=>{if(v!==x)throw Error("Mismatch")}});',
          support:
            "An in-browser test harness runs the shown test and expect operations. In a real Vitest project, import test and expect from vitest, save a .test.js file and run npx vitest run.",
        },
        needs: ["vitest-test"],
      },
      {
        key: "playwright-action",
        tool: "playwright",
        title: "Drive the browser like a visitor",
        goal: "Locate a field by label and a button by its accessible name.",
        idea: "A browser test performs the actions a person would take. Playwright finds a field by its label or a button by its role and name. `fill` enters text and `click` activates a control. Put `await` before each action so the next step waits for it to finish.",
        why: "Playwright automates browser actions. An async function can wait for a step using await. A locator is a description of an element. fill replaces its text. click activates the button.",
        parts: [
          [
            "async function add(page) {\n",
            "Test helper",
            "The lab provides the page. async allows await inside this function.",
          ],
          [
            '  await page.getByLabel("Title").fill("Study");\n',
            "Type",
            "Find the input with label Title. Wait until its value is Study.",
          ],
          [
            '  await page.getByRole("button", { name:"Add" }).click();\n',
            "Submit",
            "Find the button whose accessible name is Add and click it.",
          ],
          ["}", "Finish", "The lab calls add and reports the saved title."],
        ],
        output: "Saved Study",
        compare: [
          'async function add(page) {\n  await page.getByLabel("Title").fill("Walk");\n  await page.getByRole("button", { name:"Add" }).click();\n}',
          "Saved Walk",
          "The same field and button receive a new title.",
        ],
        tryIt:
          "Try the title Pay. Change the action name to Send and read the missing-control error. Restore Add.",
        tip: "Use locators based on the same names a person sees.",
        trap: "If the button is clicked before fill, it submits the earlier value.",
        prediction: [
          'await page.getByLabel("Title").fill("Walk");\nawait page.getByRole("button",{name:"Add"}).click();',
          "Which title was submitted?",
          "Walk",
        ],
        starter:
          'async function add(page){\n await page.getByRole("button",{name:"Add"}).click();\n await page.getByLabel("Title").fill("Email");\n}',
        change:
          "Fill Title with Email and click Add, in that order. The lab calls your add function.",
        hint: "Move the action that supplies the new text above the action that submits it.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'let field="",saved="";\nconst page={ getByLabel:label=>({fill:async value=>{if(label!=="Title")throw Error("No Title control");field=value}}),\n getByRole:(role,options)=>({click:async()=>{if(role!=="button"||options.name!=="Add")throw Error("Button missing");saved=field}}),\n getByText:label=>({label})};\nconst expect=locator=>({toBeVisible:async()=>{if(!saved||saved!==locator.label)throw Error("Missing result");console.log("Visible",saved)}});',
              want: "Saved Email",
              after: 'await add(page);console.log("Saved",saved);',
            },
            {
              before:
                'let field="",saved="";\nconst page={ getByLabel:label=>({fill:async value=>{if(label!=="Title")throw Error("No Title control");field=value}}),\n getByRole:(role,options)=>({click:async()=>{if(role!=="button"||options.name!=="Add")throw Error("Button missing");saved=""}}),\n getByText:label=>({label})};\nconst expect=locator=>({toBeVisible:async()=>{if(!saved||saved!==locator.label)throw Error("Missing result");console.log("Visible",saved)}});',
              want: "Saved ",
              after: 'await add(page);console.log("Saved",saved);',
            },
          ],
          setup:
            'let field="",saved="";\nconst page={ getByLabel:label=>({fill:async value=>{if(label!=="Title")throw Error("No Title control");field=value}}),\n getByRole:(role,options)=>({click:async()=>{if(role!=="button"||options.name!=="Add")throw Error("Button missing");saved=field}}),\n getByText:label=>({label})};\nconst expect=locator=>({toBeVisible:async()=>{if(!saved||saved!==locator.label)throw Error("Missing result");console.log("Visible",saved)}});',
          observe: 'await add(page);console.log("Saved",saved);',
          support:
            "The in-app page is a Playwright simulation with a Title field and an Add button. Your function uses the same locator calls as a Playwright test. In a local test, pass the page fixture to your function after opening the board.",
        },
        needs: ["add-row", "vitest-suite"],
      },
      {
        key: "playwright-visible",
        tool: "playwright",
        title: "Verify the new row",
        goal: "Assert what a visitor should see after saving.",
        idea: "A click can succeed even when an app silently loses the task. To test the result, look for the text you just submitted and use `toBeVisible()` to check that a person can see it. Await the assertion so the page has time to finish updating.",
        why: "A click can succeed even if the app never displays the result. getByText locates the expected text. toBeVisible checks whether it appears. Use await for this check too.",
        parts: [
          [
            "async function add(page){\n",
            "Helper",
            "The test receives the page.",
          ],
          [
            '  await page.getByLabel("Title").fill("Plan");\n  await page.getByRole("button",{name:"Add"}).click();\n',
            "Action",
            "Enter Plan and submit it.",
          ],
          [
            '  await expect(page.getByText("Plan")).toBeVisible();\n',
            "Visible result",
            "Ask for the exact new title and check that it is displayed.",
          ],
          [
            "}",
            "End",
            "The exercise reports a missing result when the assertion fails.",
          ],
        ],
        output: "Visible Plan",
        compare: [
          'async function add(page){\n  await page.getByLabel("Title").fill("Plan");\n  await page.getByRole("button",{name:"Add"}).click();\n  await expect(page.getByText("Pay")).toBeVisible();\n}',
          "Missing result",
          "A visible row with the wrong name cannot satisfy the check.",
        ],
        tryIt:
          "Change both the input and its expectation to a new title. Leave one unchanged and try again.",
        tip: "Run the same test against a deliberately broken submission to confirm it catches a missing row.",
        trap: "Checking the Add button alone tells you nothing about the new row.",
        prediction: [
          'await expect(page.getByText("Walk")).toBeVisible();',
          "Which text must become visible?",
          "Walk",
        ],
        starter:
          'async function add(page){\n  await page.getByLabel("Title").fill("Pack");\n  await page.getByRole("button",{name:"Add"}).click();\n  // Verify the row here.\n}',
        change:
          "Add a task named Pack and use a visibility assertion to prove that the new row appears. Detect the broken page that silently drops the submission.",
        hint: "Find the row by the exact title you entered, then await the assertion.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'let field="",saved="";\nconst page={ getByLabel:label=>({fill:async value=>{if(label!=="Title")throw Error("No Title control");field=value}}),\n getByRole:(role,options)=>({click:async()=>{if(role!=="button"||options.name!=="Add")throw Error("Button missing");saved=field}}),\n getByText:label=>({label})};\nconst expect=locator=>({toBeVisible:async()=>{if(!saved||saved!==locator.label)throw Error("Missing result");console.log("Visible",saved)}});',
              want: "Visible Pack",
              after: "try{await add(page)}catch(e){console.log(e.message)}",
            },
            {
              before:
                'let field="",saved="";\nconst page={ getByLabel:label=>({fill:async value=>{if(label!=="Title")throw Error("No Title control");field=value}}),\n getByRole:(role,options)=>({click:async()=>{if(role!=="button"||options.name!=="Add")throw Error("Button missing");saved=""}}),\n getByText:label=>({label})};\nconst expect=locator=>({toBeVisible:async()=>{if(!saved||saved!==locator.label)throw Error("Missing result");console.log("Visible",saved)}});',
              want: "Missing result",
              after: "try{await add(page)}catch(e){console.log(e.message)}",
            },
          ],
          setup:
            'let field="",saved="";\nconst page={ getByLabel:label=>({fill:async value=>{if(label!=="Title")throw Error("No Title control");field=value}}),\n getByRole:(role,options)=>({click:async()=>{if(role!=="button"||options.name!=="Add")throw Error("Button missing");saved=field}}),\n getByText:label=>({label})};\nconst expect=locator=>({toBeVisible:async()=>{if(!saved||saved!==locator.label)throw Error("Missing result");console.log("Visible",saved)}});',
          observe: "try{await add(page)}catch(e){console.log(e.message)}",
          support:
            "The in-app page is a Playwright simulation with a Title field and an Add button. Your function uses the same locator calls as a Playwright test. In a local test, pass the page fixture to your function after opening the board.",
        },
        needs: ["playwright-action"],
      },
    ],
  },
  {
    chapter: "Put the board together",
    lessons: [
      {
        key: "build-tasks",
        tool: "react",
        title: "Build and test a task manager",
        goal: "Repair a board so its tasks survive edits, filters and restoring a saved copy.",
        idea: "A task board keeps one complete list and derives smaller views from it. Give each new row its own ID. Use that ID for edits, completion and deletion. Compute the open count and filtered rows from the full list after each change. Save the full list so reloading can bring back hidden rows too.",
        why: "The ticket asks for a reliable open count. Our board keeps one list of records as the source for the controls. Everything visible is derived from that list. The tests use the same interactions you practiced.",
        parts: [
          [
            'const store = new Map();\nfunction App(){\n  const [rows,save]=React.useState([]);\n  const [id,next]=React.useState(1);\n  const [title,edit]=React.useState("");\n  const [openOnly,filter]=React.useState(false);\n',
            "State",
            "A Map is a temporary collection of named values. Its set and get methods act like the storage methods you practiced. Track rows, the next id, the input and a filter separately.",
          ],
          [
            '  function add(){\n    if(title.trim()===""){return;}\n    save([...rows,{id:id,title:title.trim(),done:false}]);\n    next(id+1);\n    edit("");\n  }\n',
            "Add",
            "Ignore a blank title. Append one record and increase the id after saving.",
          ],
          [
            "  function update(id,changes){\n    save(rows.map(r=>r.id===id ? {...r,...changes} : r));\n  }\n  function remove(id){\n    save(rows.filter(r=>r.id!==id));\n  }\n",
            "Edit or remove",
            "The changes object contains only the new fields. Spread those over the matching row. Filter deletes by id.",
          ],
          [
            "  const open=rows.filter(r=>r.done===false);\n  const shown=openOnly ? open : rows;\n",
            "Filter",
            "Count only unfinished rows. Display either that subset or the full list.",
          ],
          [
            '  function backup(){store.set("tasks",JSON.stringify(rows));}\n  function reload(){\n    const saved=store.get("tasks");\n    if(saved){save(JSON.parse(saved));}\n  }\n',
            "Save and restore",
            "Save a JSON string. If a saved value exists, restore it with the Reload button. This copy lasts only in the current preview.",
          ],
          [
            '  return <main>\n    <h1>My board</h1>\n    <label>Title<input id="new" value={title} onChange={e=>edit(e.target.value)}/></label>\n    <button id="add" onClick={add}>Add</button>\n    <p id="count">Done {rows.length - open.length}</p>\n    <button id="filter" onClick={()=>filter(!openOnly)}>{openOnly?"Show all":"Open only"}</button>\n    <button id="save" onClick={backup}>Save</button>\n    <button id="load" onClick={reload}>Reload</button>\n',
            "Controls",
            "The practice counter measures completed rows. Subtract the unfinished count from the total. The challenge asks for unfinished rows instead.",
          ],
          [
            '    {shown.map(r=><div key={r.id} className="grid grid-cols-1 md:grid-cols-3 gap-2">\n      <label>Task<input className="name" value={r.title} onChange={e=>update(r.id,{title:e.target.value})}/></label>\n      <button className="toggle" onClick={()=>update(r.id,{done:!r.done})}>{r.done?"Done":"Open"}</button>\n      <button className="remove" onClick={()=>remove(r.id)}>Delete</button>\n    </div>)}\n  </main>\n}',
            "Rows",
            "Use a stable id for each key. Changing a title and flipping a Boolean affect the selected row.",
          ],
        ],
        output: "Read,Pay · Done 0",
        compare: [
          'const store = new Map();\nfunction App(){\n  const [rows,save]=React.useState([]);\n  const [id,next]=React.useState(1);\n  const [title,edit]=React.useState("");\n  const [openOnly,filter]=React.useState(false);\n  function add(){\n    if(title.trim()===""){return;}\n    save([...rows,{id:id,title:title.trim(),done:false}]);\n    next(id+1);\n    edit("");\n  }\n  function update(id,changes){\n    save(rows.map(r=>r.id===id ? {...r,...changes} : r));\n  }\n  function remove(id){\n    save(rows.filter(r=>r.id!==id));\n  }\n  const open=rows.filter(r=>r.done===false);\n  const shown=openOnly ? open : rows;\n  function backup(){store.set("tasks",JSON.stringify(rows));}\n  function reload(){\n    const saved=store.get("tasks");\n    if(saved){save(JSON.parse(saved));}\n  }\n  return <main>\n    <h1>My board</h1>\n    <label>Title<input id="new" value={title} onChange={e=>edit(e.target.value)}/></label>\n    <button id="add" onClick={add}>Add</button>\n    <p id="count">Done {rows.length}</p>\n    <button id="filter" onClick={()=>filter(!openOnly)}>{openOnly?"Show all":"Open only"}</button>\n    <button id="save" onClick={backup}>Save</button>\n    <button id="load" onClick={reload}>Reload</button>\n    {shown.map(r=><div key={r.id} className="grid grid-cols-1 md:grid-cols-3 gap-2">\n      <label>Task<input className="name" value={r.title} onChange={e=>update(r.id,{title:e.target.value})}/></label>\n      <button className="toggle" onClick={()=>update(r.id,{done:!r.done})}>{r.done?"Done":"Open"}</button>\n      <button className="remove" onClick={()=>remove(r.id)}>Delete</button>\n    </div>)}\n  </main>\n}',
          "Read,Pay · Done 2",
          "The total now counts every row as finished. Check the done flag before including a task.",
        ],
        tryIt:
          "Practice with the two rows added by the lab. Edit a title, mark one done and show only open rows. Save, remove a row, then click Reload. Change the summary from Done to Open and show the number still unfinished.",
        tip: "When debugging, add two rows with the same title and make sure their IDs keep them independent.",
        trap: "The open count changes with completion or deletion. It should not depend on whether completed rows are visible.",
        prediction: [
          "const rows = [{done:true},{done:false},{done:false}];\nconst open = rows.filter(r => r.done === false);\nconsole.log(open.length);",
          "How many items belong in the open count?",
          "2",
        ],
        starter:
          'const store = new Map();\nfunction App(){\n  const [rows,save]=React.useState([]);\n  const [id,next]=React.useState(1);\n  const [title,edit]=React.useState("");\n  const [openOnly,filter]=React.useState(false);\n  function add(){\n    if(title.trim()===""){return;}\n    save([{id:id,title:title.trim(),done:false}]);\n    next(id+1);\n    edit("");\n  }\n  function update(id,changes){\n    save(rows.map(r=>r.id===id ? changes : r));\n  }\n  function remove(id){\n    save(rows.filter(r=>r.id===id));\n  }\n  const open=rows.filter(r=>r.done===true);\n  const shown=rows;\n  function backup(){store.set("tasks",JSON.stringify(rows));}\n  function reload(){\n    const saved=store.get("tasks");\n    if(saved){save([]);}\n  }\n  return <main>\n    <h1>My board</h1>\n    <label>Title<input id="new" value={title} onChange={e=>edit(e.target.value)}/></label>\n    <button id="add" onClick={add}>Add</button>\n    <p id="count">Open {open.length}</p>\n    <button id="filter" onClick={()=>filter(!openOnly)}>{openOnly?"Show all":"Open only"}</button>\n    <button id="save" onClick={backup}>Save</button>\n    <button id="load" onClick={reload}>Reload</button>\n    {shown.map(r=><div key={r.id} className="grid grid-cols-1 md:grid-cols-3 gap-2">\n      <label>Task<input className="name" value={r.title} onChange={e=>update(r.id,{title:e.target.value})}/></label>\n      <button className="toggle" onClick={()=>update(r.id,{done:!r.done})}>{r.done?"Done":"Open"}</button>\n      <button className="remove" onClick={()=>remove(r.id)}>Delete</button>\n    </div>)}\n  </main>\n}',
        change:
          "Fix the board. Add must preserve earlier rows. An edit or toggle must keep the row id and untouched fields. Count and filter unfinished items. Delete only the selected id. Save and Reload must restore the saved list. Keep the supplied controls and their IDs.",
        hint: "Follow the event from its button to the handler. Check spread, comparison operators, the filtered list and the saved JSON. Run the tests again after each fix. The challenge counter needs Open followed by the number of unfinished tasks.",
        lab: {
          kind: "react",
          cases: [
            {
              before: "",
              want: "Read,Pay · Open 2",
              after:
                'await fill(one("#new"),"Read");await click(one("#add"));await fill(one("#new"),"Pay");await click(one("#add"));return all(".name").map(x=>x.value).join(",")+" · "+text(one("#count"))',
              label: "Add two tasks",
            },
            {
              before: "",
              want: "Read,Mail · Open 2",
              after:
                'await fill(all(".name")[1],"Mail");return all(".name").map(x=>x.value).join(",")+" · "+text(one("#count"))',
              label: "Rename only the second task",
            },
            {
              before: "",
              want: "Read,Mail · Open 1",
              after:
                'await click(one(".toggle"));return all(".name").map(x=>x.value).join(",")+" · "+text(one("#count"))',
              label: "Finish one task",
            },
            {
              before: "",
              want: "Mail · Open 1",
              after:
                'await click(one("#filter"));return all(".name").map(x=>x.value).join(",")+" · "+text(one("#count"))',
              label: "Filter out completed tasks",
            },
            {
              before: "",
              want: "Read · Open 0",
              after:
                'await click(one("#filter"));await click(one("#save"));await click(all(".remove")[1]);return all(".name").map(x=>x.value).join(",")+" · "+text(one("#count"))',
              label: "Save, then delete the second task",
            },
            {
              before: "",
              want: "Read,Mail · Open 1",
              after:
                'await click(one("#load"));return all(".name").map(x=>x.value).join(",")+" · "+text(one("#count"))',
              label: "Restore from the saved copy",
            },
            {
              before: "",
              want: "Read,Mail · Open 1",
              after:
                'await fill(one("#new"),"   ");await click(one("#add"));return all(".name").map(x=>x.value).join(",")+" · "+text(one("#count"))',
              label: "Reject a blank title",
            },
            {
              before: "",
              want: "Read,Mail · Open 2",
              after:
                'await click(one(".toggle"));return all(".name").map(x=>x.value).join(",")+" · "+text(one("#count"))',
              label: "Reopen the edited list",
            },
          ],
          observe:
            'await fill(one("#new"),"Read");await click(one("#add"));await fill(one("#new"),"Pay");await click(one("#add"));return all(".name").map(x=>x.value).join(",")+" · "+text(one("#count"))',
          support:
            "The training page uses a Map so that Save and Reload work inside this protected preview. Running the entire project again resets storage.",
        },
        needs: [
          "jira-sprint",
          "add-row",
          "toggle",
          "remove-row",
          "js-copy",
          "js-filter",
          "json-state",
          "responsive-utils",
          "playwright-visible",
        ],
        project: true,
      },
    ],
  },
];
