import { type Module } from "./model.ts";

export const reports: Module[] = [
  {
    chapter: "Work with a list of tasks",
    lessons: [
      {
        key: "each",
        tool: "python",
        title: "Print every task in a list",
        goal: "Repeat a line once for each item, even when the list changes.",
        idea: "A loop repeats an instruction for each item in a list. Read `for task in tasks:` as “take one item from `tasks` and call it `task`.” The indented line runs once with `\"Call\"`, then once with `\"Email\"`. An empty list gives the loop nothing to do.",
        why: "In lesson 20 you selected one position. A loop visits every position for you. Use it when the number of tasks can change.",
        parts: [
          [
            'tasks = ["Call", "Email"]\n',
            "List",
            "The brackets hold two tasks in order. You already know how to pick the first with tasks[0].",
          ],
          [
            "for task in tasks:\n",
            "Loop",
            "for begins the loop. task is a name for the current item. in tasks supplies the list. The colon starts the block.",
          ],
          [
            "    print(task)",
            "One visit",
            "The four spaces put this call inside the loop. First task means Call, then it means Email. There is no visit for an empty list.",
          ],
        ],
        output: "Call\nEmail",
        compare: [
          'tasks = ["Call", "Email"]\nfor task in tasks:\n    print(tasks[0])',
          "Call\nCall",
          "The loop still runs twice. Position zero always selects Call, even during the second visit.",
        ],
        tryIt:
          'Run the loop. Add "Review" after "Email" with a comma between them. Run again, then replace the list with [] and see what happens.',
        tip: "Use a plural name for the list and a singular name for the current item. Read the loop aloud.",
        trap: "Printing the whole list inside the loop repeats the same list for every item.",
        prediction: [
          'jobs = ["Pack", "Ship", "Pack"]\nfor job in jobs:\n    print(job)',
          "What does this display? Keep the same line breaks.",
          "Pack\nShip\nPack",
        ],
        starter: "for item in items:\n    print(items[0])",
        change:
          "The lab supplies items. Keep a for loop. Repair the display line so it shows each item on its own line, including repeated items.",
        hint: "Find the name between for and in. Which value does it hold on the second visit?",
        lab: {
          kind: "python",
          cases: [
            {
              before: 'items = ["Buy", "Cook"]',
              want: "Buy\nCook",
            },
            {
              before: "items = []",
              want: "",
            },
            {
              before: 'items = ["Read"]',
              want: "Read",
            },
            {
              before: 'items = ["Pay", "Pay", "Call"]',
              want: "Pay\nPay\nCall",
            },
            {
              before: 'items = ["Cook", "Buy"]',
              want: "Cook\nBuy",
            },
          ],
          syntax: ["For"],
        },
        needs: ["1-basics-brackets", "1-basics-repair"],
      },
      {
        key: "tally",
        tool: "python",
        title: "Count visits to a loop",
        goal: "Keep a running total and display it once.",
        idea: "A counter is a variable that keeps a running total. Set it to zero before the loop. Each time Python reaches `count = count + 1`, it reads the old value, adds one and saves the new value. A line back at the left edge runs after the loop finishes.",
        why: "A counter is a name holding the total so far. Set it up before the loop. After the loop the counter holds the final total.",
        parts: [
          [
            'tasks = ["Read", "Pay"]\n',
            "Input",
            "One visit per task. The names can repeat.",
          ],
          [
            "count = 0\n",
            "Start",
            "Before the first visit nothing has been counted. Zero is also correct for an empty list.",
          ],
          [
            "for task in tasks:\n",
            "Visit",
            "Each task gives the loop one turn.",
          ],
          [
            "    count = count + 1\n",
            "Update",
            "Python reads the old count on the right, adds one, then saves the new count on the left.",
          ],
          [
            "print(count)",
            "Finish",
            "Return to the left edge. This line runs once after all visits.",
          ],
        ],
        output: "2",
        compare: [
          'tasks = ["Read", "Pay"]\ncount = 0\nfor task in tasks:\n    count = count + 1\n    print(count)',
          "1\n2",
          "Indenting the display puts it inside the loop. You see the running totals instead of just the last one.",
        ],
        tryIt:
          "Add another task. Run with the display at the left edge, then indent that line. Try an empty list in both versions.",
        tip: "Trace the counter on paper before and after each visit.",
        trap: "Resetting the counter inside the loop forgets the earlier visits.",
        prediction: [
          'n = 0\nfor x in ["a", "a", "b"]:\n    n = n + 1\nprint(n)',
          "What does this display? Keep the same line breaks.",
          "3",
        ],
        starter:
          "for job in jobs:\n    count = 0\n    count = count + 1\nprint(count)",
        change:
          "Count every entry in jobs with a for loop. Move the reset so that the program also prints zero when jobs is empty.",
        hint: "Which line belongs before the first visit?",
        lab: {
          kind: "python",
          cases: [
            {
              before: 'jobs = ["Cut","Wrap"]',
              want: "2",
            },
            {
              before: "jobs = []",
              want: "0",
            },
            {
              before: 'jobs = ["A","A","B","C"]',
              want: "4",
            },
          ],
          syntax: ["For"],
        },
        needs: ["each"],
      },
      {
        key: "open-count",
        tool: "python",
        title: "Count only open tasks",
        goal: "Make one decision on each visit.",
        idea: "A loop decides how often to look. An `if` inside it decides which items count. Follow `open`, `done`, `open` in order. The total goes from zero to one, stays at one, then reaches two. The extra indentation puts the addition inside the decision.",
        why: "A loop answers how often to look. An if statement answers whether this particular item should count. Combine the two by indenting the decision inside the loop.",
        parts: [
          [
            'states = ["open", "done", "open"]\n',
            "Values",
            "Only the first and last entries match the word open.",
          ],
          ["n = 0\n", "Counter", "Start with no matches."],
          ["for state in states:\n", "Loop", "Take each status in order."],
          [
            '    if state == "open":\n',
            "Decision",
            "Four spaces put this decision in the loop. The double equals sign compares the current status with the word in quotes.",
          ],
          [
            "        n = n + 1\n",
            "Two indents",
            "Eight spaces put the update inside both the loop and the decision.",
          ],
          [
            "print(n)",
            "Total",
            "After both blocks, show the number of matches.",
          ],
        ],
        output: "2",
        compare: [
          'states = ["open", "done", "open"]\nn = 0\nfor state in states:\n    if state == "done":\n        n = n + 1\nprint(n)',
          "1",
          "Only the middle value is done. The loop still examines all three.",
        ],
        tryIt:
          'Add another "done" entry. Verify the open count stays the same. Change only that new entry to "open" and rerun.',
        tip: "Test one matching value, one nonmatch and an empty list.",
        trap: "An update level with the if line runs outside that decision.",
        prediction: [
          'n = 0\nfor flag in ["yes", "no", "no"]:\n    if flag == "no":\n        n = n + 1\nprint(n)',
          "What does this display? Keep the same line breaks.",
          "2",
        ],
        starter:
          'n = 0\nfor state in statuses:\n    if state == "open":\n        n = n + 1\nprint(n)',
        change:
          'Your inputs are statuses. Use the loop and decision to count only entries equal to "done". Print the count once.',
        hint: "Read the quoted value in the comparison. Which status should add one?",
        lab: {
          kind: "python",
          cases: [
            {
              before: 'statuses = ["open", "open", "done"]',
              want: "1",
            },
            {
              before: "statuses = []",
              want: "0",
            },
            {
              before: 'statuses = ["done", "done"]',
              want: "2",
            },
          ],
          syntax: ["For", "If"],
        },
        needs: ["tally", "1-basics-colon"],
      },
      {
        key: "return-count",
        tool: "python",
        title: "Return after the final visit",
        goal: "Turn the count into a reusable function.",
        idea: "A function can do several pieces of work before giving back one answer. Python leaves the function as soon as it reaches `return`. To count a whole list, let the loop finish first. Line up `return` with `for` so it also runs when the list is empty.",
        why: "A return statement ends the whole function immediately. Its indentation decides whether the caller receives a partial count or a finished answer.",
        parts: [
          [
            "def count_open(states):\n",
            "Function",
            "The caller supplies the list under the local name states.",
          ],
          [
            "    n = 0\n",
            "Local total",
            "This belongs to the function. Every call starts from zero.",
          ],
          [
            "    for state in states:\n",
            "Visit",
            "The loop is one level inside the function.",
          ],
          [
            '        if state == "open":\n',
            "Test",
            "Compare one state at a time.",
          ],
          [
            "            n = n + 1\n",
            "Match",
            "Only a match changes the count.",
          ],
          [
            "    return n\n",
            "Return",
            "Align return with for so that all items have been visited, even for an empty list.",
          ],
          [
            'print(count_open(["done", "open"]))',
            "Caller",
            "The function gives its count to print.",
          ],
        ],
        output: "1",
        compare: [
          'def count_open(states):\n    n = 0\n    for state in states:\n        if state == "open":\n            n = n + 1\n        return n\nprint(count_open(["done", "open"]))',
          "0",
          "The first state is done. The misplaced return ends the function after that first visit.",
        ],
        tryIt:
          "Put an open entry last and move return one level inward. Run both versions and try [] as the input.",
        tip: "Keep printing outside a calculation so the same function can serve a screen and a test.",
        trap: "A return inside a loop might never run if the list is empty.",
        prediction: [
          'def count(xs):\n    n = 0\n    for x in xs:\n        n = n + 1\n        return n\nprint(count(["a","b"]))',
          "What does this display? Keep the same line breaks.",
          "1",
        ],
        starter:
          'def count_open(states):\n    n = 0\n    for state in states:\n        if state == "open":\n            n = n + 1\n        return n',
        change:
          "Fix count_open so it returns the total after the loop. The lab calls it with several lists and prints the returned number.",
        hint: "Compare the left edge of return with the left edge of for.",
        lab: {
          kind: "python",
          cases: [
            {
              before: 'states = ["done", "open", "open"]',
              want: "2",
              after: "print(count_open(states))",
            },
            {
              before: "states = []",
              want: "0",
              after: "print(count_open(states))",
            },
            {
              before: 'states = ["done"]',
              want: "0",
              after: "print(count_open(states))",
            },
          ],
          syntax: ["FunctionDef", "For", "Return"],
        },
        needs: ["open-count", "1-basics-return"],
      },
      {
        key: "records",
        tool: "python",
        title: "Read a field from each record",
        goal: "Use a dictionary key inside a loop.",
        idea: "A record keeps facts about one thing together. Here each task is a dictionary with a `name` and a `state`. When the loop reaches a new dictionary, `task[\"name\"]` reads the name from that particular task. Changing the key lets you read a different fact from the same record.",
        why: "A task has both a title and a status. Keep related fields in one dictionary, then place the dictionaries in a list.",
        parts: [
          [
            'a = {"name": "Call", "state": "open"}\n',
            "First task",
            "The two keys identify the fields of a single task.",
          ],
          [
            'b = {"name": "Pay", "state": "done"}\n',
            "Second task",
            "Reuse the keys with different values.",
          ],
          [
            "for task in [a, b]:\n",
            "List of records",
            "The current item is now a dictionary. First it is a, then b.",
          ],
          [
            '    print(task["name"])',
            "Lookup",
            "Use a quoted key to select one value from the current dictionary.",
          ],
        ],
        output: "Call\nPay",
        compare: [
          'a = {"name": "Call", "state": "open"}\nb = {"name": "Pay", "state": "done"}\nfor task in [a, b]:\n    print(task["state"])',
          "open\ndone",
          "The same two records now supply their status field.",
        ],
        tryIt:
          "Change the field to state. Change the state on the second task and see which line of output changes.",
        tip: "Give every record the same keys.",
        trap: "The list itself has positions. The dictionary at each position has keys.",
        prediction: [
          'tasks = [{"name":"A","state":"done"},{"name":"B","state":"open"}]\nfor task in tasks:\n    print(task["state"])',
          "What does this display? Keep the same line breaks.",
          "done\nopen",
        ],
        starter: 'for row in records:\n    print(row["name"])',
        change:
          "The supplied records have name and state fields. Use a loop to display the state of every record.",
        hint: "Change the key inside the brackets on the current row.",
        lab: {
          kind: "python",
          cases: [
            {
              before:
                'records = [{"name":"Pack","state":"done"},{"name":"Ship","state":"open"}]',
              want: "done\nopen",
            },
            {
              before: "records = []",
              want: "",
            },
            {
              before: 'records = [{"name":"Study","state":"late"}]',
              want: "late",
            },
          ],
          syntax: ["For", "Subscript"],
        },
        needs: ["each", "1-basics-mapping"],
      },
      {
        key: "summary",
        tool: "python",
        title: "Make a short task report",
        goal: "Combine a field lookup, a decision and a count.",
        idea: "A report often needs both detail and a total. Decide whether a row belongs in the report once, then print its name and increase the count inside that same `if` block. Place the total after the loop so it appears just once, even if no rows qualified.",
        why: "A useful report shows the names that need attention and one total. Keep the display and the count inside the same decision so they describe the same set of records.",
        parts: [
          [
            'jobs = [{"name":"A","state":"done"},{"name":"B","state":"open"}]\n',
            "Records",
            "The sample has one finished job and one open job.",
          ],
          ["n = 0\n", "Start", "The total begins at zero."],
          ["for job in jobs:\n", "Visit", "Each job is a dictionary."],
          [
            '    if job["state"] == "done":\n',
            "Select",
            "Check the state field.",
          ],
          [
            '        print(job["name"])\n',
            "Show",
            "Print the name field of a matching job.",
          ],
          [
            "        n = n + 1\n",
            "Count",
            "The same indentation counts only the displayed jobs.",
          ],
          [
            'print("Total", n)',
            "Finish",
            "Print the label once, even if nothing matched.",
          ],
        ],
        output: "A\nTotal 1",
        compare: [
          'jobs = [{"name":"A","state":"done"},{"name":"B","state":"open"}]\nn = 0\nfor job in jobs:\n    if job["state"] == "open":\n        print(job["name"])\n        n = n + 1\nprint("Total", n)',
          "B\nTotal 1",
          "Only B now meets the condition. The count stays one because each group has one job.",
        ],
        tryIt:
          "Add another record. Change the condition and check that the names and total agree.",
        tip: "Design an example where the two groups have different sizes.",
        trap: "A total inside the loop prints too early.",
        prediction: [
          'n = 0\nfor job in [{"name":"Fold","state":"open"}]:\n    if job["state"] == "open":\n        print(job["name"])\n        n = n + 1\nprint("Total", n)',
          "What does this display? Keep the same line breaks.",
          "Fold\nTotal 1",
        ],
        starter:
          'n = 0\nfor task in tasks:\n    if task["state"] == "open":\n        n = n + 1\nprint("Total", n)',
        change:
          "Given tasks, display the names of open tasks in input order, including repeats. End with Total and the count on one line. Use a loop and a decision.",
        hint: "Two actions belong inside the decision. Which one displays the matching name?",
        lab: {
          kind: "python",
          cases: [
            {
              before:
                'tasks = [{"name":"Post","state":"open"},{"name":"Call","state":"done"}]',
              want: "Post\nTotal 1",
            },
            {
              before: "tasks = []",
              want: "Total 0",
            },
            {
              before:
                'tasks = [{"name":"Pay","state":"open"},{"name":"Pay","state":"open"}]',
              want: "Pay\nPay\nTotal 2",
            },
            {
              before: 'tasks = [{"name":"Pay","state":"done"}]',
              want: "Total 0",
            },
          ],
          syntax: ["For", "If"],
        },
        needs: ["records", "return-count"],
      },
    ],
  },
  {
    chapter: "Turn plain text into records",
    lessons: [
      {
        key: "trim",
        tool: "python",
        title: "Clean a status before comparing it",
        goal: "Remove unwanted space around text.",
        idea: "Text copied from a form can contain spaces you barely notice. Python treats `\" open \"` and `\"open\"` as different strings. Calling `.strip()` gives you a new string with whitespace removed at both ends. Spaces between words, like the one in `\"Call Sam\"`, stay in place.",
        why: "A person may enter a space after a status. An exact comparison sees that space. The strip method returns a new string with whitespace removed at the two ends.",
        parts: [
          [
            'value = "  open  "\n',
            "Raw text",
            "The spaces inside the quotes belong to the value.",
          ],
          [
            "clean = value.strip()\n",
            "Clean copy",
            "The dot finds the method. The empty parentheses call it. Assign the returned string to a name.",
          ],
          [
            'print(clean == "open")',
            "Compare",
            "The clean copy matches exactly, so the comparison produces True.",
          ],
        ],
        output: "True",
        compare: [
          'value = "  open  "\nclean = value\nprint(clean == "open")',
          "False",
          "Without the call the extra spaces are still present.",
        ],
        tryIt:
          "Add a space in the middle of open. Run again. Try changing the spaces at either end instead.",
        tip: "Normalize input at the point where your program receives it.",
        trap: "Calling strip without saving or using its result leaves the old name unchanged.",
        prediction: [
          'name = "  Sam Lee "\nprint(name.strip())',
          "What does this display? Keep the same line breaks.",
          "Sam Lee",
        ],
        starter: "title.strip()\nprint(title)",
        change:
          "Clean the supplied title before printing it. Preserve spaces within the title.",
        hint: "Keep the result returned by the method.",
        lab: {
          kind: "python",
          cases: [
            {
              before: 'title = "  Send note  "',
              want: "Send note",
            },
            {
              before: 'title = " Pick  up"',
              want: "Pick  up",
            },
            {
              before: 'title = "Call"',
              want: "Call",
            },
          ],
        },
        needs: ["summary", "1-basics-dot"],
      },
      {
        key: "split",
        tool: "python",
        title: "Separate fields on a line",
        goal: "Split a simple text record into an ordered list.",
        idea: "A separator marks where one field ends and the next begins. In `\"Pack|open\"`, the vertical bar separates the task from its status. Calling `.split(\"|\")` produces a list with two strings. Index `0` selects the task and index `1` selects the status. You can clean either string with `.strip()`.",
        why: "A separator marks the boundary between pieces. Here a vertical bar separates two fields. When a format permits quotes or commas inside fields, use a format reader instead.",
        parts: [
          ['line = "Pack|open"\n', "Record", "The input is one string."],
          [
            'fields = line.split("|")\n',
            "Separator",
            "split cuts at every vertical bar and returns a list without those bars.",
          ],
          [
            "print(fields[0])",
            "Position",
            "Position zero holds the text before the first bar. Position one holds the text after it.",
          ],
        ],
        output: "Pack",
        compare: [
          'line = "Pack|open"\nfields = line.split("|")\nprint(fields[1])',
          "open",
          "The list is the same. The second position selects the status.",
        ],
        tryIt:
          'Replace Pack with Pack lunch. Compare splitting at "|" with splitting at a space.',
        tip: "Inspect the list before you use a position.",
        trap: "If the separator is missing, the result has only one item.",
        prediction: [
          'parts = "Sun|Mon|Tue".split("|")\nprint(parts[1])',
          "What does this display? Keep the same line breaks.",
          "Mon",
        ],
        starter: 'fields = record.split("|")\nprint(fields[0])',
        change:
          "Each record has two fields separated by a vertical bar. Print the second field with its outer spaces removed.",
        hint: "Look up the status position, then use the method from the previous lesson.",
        lab: {
          kind: "python",
          cases: [
            {
              before: 'record = "Train| done "',
              want: "done",
            },
            {
              before: 'record = "Call|open"',
              want: "open",
            },
            {
              before: 'record = "Walk| in progress"',
              want: "in progress",
            },
          ],
        },
        needs: ["trim"],
      },
      {
        key: "collect",
        tool: "python",
        title: "Collect the names that match",
        goal: "Build a list by appending one item at a time.",
        idea: "Use a list when you want to keep the items themselves. Start with `[]` and call `names.append(value)` to add one item at the end. After adding Book and then Walk, both names remain in that order. Put the empty list before the loop so each visit builds on the last.",
        why: "A list can grow. Start with empty brackets. Each append adds the supplied value to the end. A repeated name still gets its own place.",
        parts: [
          [
            "names = []\n",
            "Empty result",
            "Create this once, before the loop.",
          ],
          [
            'for value in ["Book", "Walk"]:\n',
            "Visit",
            "Each name becomes value for one turn.",
          ],
          [
            "    names.append(value)\n",
            "Append",
            "The list itself changes. Leave names on the left of the dot.",
          ],
          [
            "print(names)",
            "Inspect",
            "Python shows brackets, commas and quoted strings when displaying a list.",
          ],
        ],
        output: "['Book', 'Walk']",
        compare: [
          'names = []\nfor value in ["Book", "Walk"]:\n    names.append("Walk")\nprint(names)',
          "['Walk', 'Walk']",
          "A fixed value ignores which name the loop is visiting.",
        ],
        tryIt:
          "Append the same item twice on separate lines inside the loop. Run again and look at the order.",
        tip: "Start the list before the loop to retain earlier items.",
        trap: "append changes the list directly. Assigning its return value replaces the list with None.",
        prediction: [
          'a = []\na.append("Start")\nprint(a[0])',
          "What does this display? Keep the same line breaks.",
          "Start",
        ],
        starter:
          'names = []\nfor row in rows:\n    if row["state"] == "open":\n        names.append(row["state"])\nprint(names)',
        change:
          "Collect the names of open tasks from rows using append. Print the resulting list after all visits.",
        hint: "The decision uses one field, and the list needs the other.",
        lab: {
          kind: "python",
          cases: [
            {
              before:
                'rows = [{"state":"open","name":"A"},{"state":"done","name":"B"}]',
              want: "['A']",
            },
            {
              before: "rows = []",
              want: "[]",
            },
            {
              before: 'rows = [{"name":"Z","state":"open"}] * 2',
              want: "['Z', 'Z']",
            },
          ],
          syntax: ["For", "If"],
        },
        needs: ["summary"],
      },
      {
        key: "lines",
        tool: "python",
        title: "Read one line at a time",
        goal: "Understand a line break inside a string.",
        idea: "A text file can arrive as one long string containing several lines. The characters `\\n` in a Python string represent a line break. Calling `.splitlines()` gives you one string per line. A loop can then read each line and split its fields separately.",
        why: "A backslash followed by n inside quotes represents one line break. The two characters in the source produce a single character in memory. splitlines turns a whole document into records.",
        parts: [
          [
            'text = "Plan\\nPack"\n',
            "Two lines",
            "A backslash starts an escape sequence. Here n marks a new line.",
          ],
          [
            "for line in text.splitlines():\n",
            "Separate",
            "splitlines returns each line without its line break.",
          ],
          [
            '    print("Job", line)',
            "Label",
            "Print one label and one value on each visit.",
          ],
        ],
        output: "Job Plan\nJob Pack",
        compare: [
          'text = "Plan Pack"\nfor line in text.splitlines():\n    print("Job", line)',
          "Job Plan Pack",
          "A plain space keeps the two words on the same line.",
        ],
        tryIt:
          "Add a third line using another backslash and n. Compare the result with a space.",
        tip: "Include a file that has a final line break when you test a text reader.",
        trap: "A forward slash followed by n is ordinary text.",
        prediction: [
          'print("A\\nB")',
          "What does this display? Keep the same line breaks.",
          "A\nB",
        ],
        starter: "for line in text.splitlines():\n    print(line)",
        change:
          "The lab supplies text. Display the first field from each line. Each line contains a title, a vertical bar and a status. Remove spaces around each title.",
        hint: "Split the current line, then select a position and clean the value.",
        lab: {
          kind: "python",
          cases: [
            {
              before: 'text = " Call |open\\nPay|done"',
              want: "Call\nPay",
            },
            {
              before: 'text = ""',
              want: "",
            },
            {
              before: 'text = "Walk|open\\n"',
              want: "Walk",
            },
          ],
          syntax: ["For"],
        },
        needs: ["split", "each"],
      },
      {
        key: "assemble",
        tool: "python",
        title: "Join lines for a report",
        goal: "Combine a list of strings using one separator.",
        idea: "When you have several strings and want one report, choose what belongs between them. In `\"\\n\".join(names)`, the line break is the separator and `names` supplies the pieces. Two names need one separator. A single name comes through unchanged.",
        why: "Writing a report is easier when a single string holds all the lines. The join method is called on the separator. It places the separator between adjacent items.",
        parts: [
          ['names = ["Call", "File"]\n', "Input", "Both entries are text."],
          [
            'report = "\\n".join(names)\n',
            "Join",
            "This separator is a line break. It goes between the entries, never after the last one.",
          ],
          [
            "print(report)",
            "Display",
            "The call displays the complete report.",
          ],
        ],
        output: "Call\nFile",
        compare: [
          'names = ["Call", "File"]\nreport = " + ".join(names)\nprint(report)',
          "Call + File",
          "Only the separator changes.",
        ],
        tryIt:
          "Join the names with a comma and a space. Try a list with only one name.",
        tip: "Collect lines first, then join once after the loop.",
        trap: "Joining a list of numbers raises a type error. Convert a number to text first with str(number).",
        prediction: [
          'print(" / ".join(["Open", "Closed"]))',
          "What does this display? Keep the same line breaks.",
          "Open / Closed",
        ],
        starter: 'print(" ".join(labels))',
        change:
          "Join the supplied labels with a line break and display the result.",
        hint: "Place the line break inside the quotes before the dot.",
        lab: {
          kind: "python",
          cases: [
            {
              before: 'labels = ["One","Two"]',
              want: "One\nTwo",
            },
            {
              before: "labels = []",
              want: "",
            },
            {
              before: 'labels = ["A","B","C"]',
              want: "A\nB\nC",
            },
          ],
        },
        needs: ["lines", "collect"],
      },
      {
        key: "sizes",
        tool: "python",
        title: "Add a count to a heading",
        goal: "Find the length of a list and make a text label.",
        idea: "`len` counts the items in a list. Its answer is a number, so you can use it in calculations. To attach that number to a heading with `+`, turn it into text using `str`. The space after `\"Open\"` has to be part of the heading you build.",
        why: "len counts entries. str turns an integer into text. The plus sign joins two strings directly, so any space in the heading must be intentional.",
        parts: [
          ['names = ["Pay", "File"]\n', "Names", "The list has two entries."],
          [
            "count = len(names)\n",
            "Length",
            "len counts items including duplicates.",
          ],
          [
            'heading = "Open " + str(count)\n',
            "Text",
            "Convert the count first. The final space in Open separates the word and the number.",
          ],
          ["print(heading)", "Show", "Print one complete string."],
        ],
        output: "Open 2",
        compare: [
          'names = []\ncount = len(names)\nheading = "Open " + str(count)\nprint(heading)',
          "Open 0",
          "An empty list has length zero.",
        ],
        tryIt:
          "Try three entries and a repeated entry. Replace str(count) with count, observe the type error and repair the call.",
        tip: "Build the heading once so the file and screen agree.",
        trap: "len on a single string counts its characters.",
        prediction: [
          'print("Count " + str(len(["A","A","B"])))',
          "What does this display? Keep the same line breaks.",
          "Count 3",
        ],
        starter: 'print("Tasks " + str(jobs))',
        change:
          "Print exactly Tasks followed by a space and the number of items in jobs. Use len to count them.",
        hint: "Count the entries before converting to text.",
        lab: {
          kind: "python",
          cases: [
            {
              before: 'jobs = ["Run","Pay"]',
              want: "Tasks 2",
            },
            {
              before: "jobs = []",
              want: "Tasks 0",
            },
            {
              before: 'jobs = ["A"]',
              want: "Tasks 1",
            },
          ],
        },
        needs: ["assemble", "tally"],
      },
    ],
  },
  {
    chapter: "Read, check and save files",
    lessons: [
      {
        key: "read-file",
        tool: "python",
        title: "Open a text file by its path",
        goal: "Read a file in the project folder.",
        idea: "A file name points to something stored on disk. `from pathlib import Path` makes Python’s path tool available. `Path(\"today.txt\")` describes where to look, and `read_text()` opens that file and returns its contents as one string. Reading the file lets the same program work with tomorrow’s list.",
        why: "A path tells Python where a file lives. A short name starts in the working directory. The lab gives each run its own folder. The standard pathlib module comes with Python.",
        parts: [
          [
            "from pathlib import Path\n",
            "Import",
            "from names a module. import makes its Path type available.",
          ],
          [
            'file = Path("today.txt")\n',
            "Locate",
            "Path represents a location. Quotes mark the file name. Creating a Path does not read the contents.",
          ],
          [
            "text = file.read_text()\n",
            "Read",
            "The method opens the file, reads its contents as a string and closes it.",
          ],
          ["print(text)", "Show", "The file contains a line for each task."],
        ],
        output: "Pay\nPlan",
        compare: [
          'from pathlib import Path\nfile = Path("later.txt")\ntext = file.read_text()\nprint(text)',
          "Cook",
          "The same operation reads another file because you changed the path.",
        ],
        tryIt:
          "Run both versions. Try missing.txt and find the file name in the error message.",
        tip: "Check spelling, file extension and working folder when a file is missing.",
        trap: "Reading a name does not create a file. A missing location raises FileNotFoundError.",
        prediction: [
          'from pathlib import Path\nprint(Path("later.txt").read_text())',
          "What does this display? Keep the same line breaks.",
          "Cook",
        ],
        starter:
          'from pathlib import Path\nprint(Path("today.txt").read_text())',
        change:
          "Read the supplied jobs.txt and display its contents. The contents change between runs.",
        hint: "Find the file name inside the Path call.",
        lab: {
          kind: "python",
          cases: [
            {
              before:
                'from pathlib import Path\nPath("jobs.txt").write_text("Email")',
              want: "Email",
            },
            {
              before:
                'from pathlib import Path\nPath("jobs.txt").write_text("B\\nC")',
              want: "B\nC",
            },
          ],
          setup:
            'from pathlib import Path\nPath("today.txt").write_text("Pay\\nPlan")\nPath("later.txt").write_text("Cook")',
          syntax: ["ImportFrom"],
        },
        needs: ["lines"],
      },
      {
        key: "write-file",
        tool: "python",
        title: "Write a new report",
        goal: "Save a string and read the file back.",
        idea: "Printing a message shows it for this run. Saving it to a file lets someone open it later. Pick the destination with `Path`, then give `write_text` the string to store. This replaces any text already there, so check the destination before writing. Read it back to verify the result.",
        why: "write_text stores a string at a path. It replaces an existing file at that path. Our disposable folder lets you compare the saved result with the screen safely.",
        parts: [
          [
            "from pathlib import Path\n",
            "Import",
            "Bring in the same path type used for reading.",
          ],
          [
            'out = Path("report.txt")\n',
            "Destination",
            "Choose an output path distinct from your input.",
          ],
          [
            'out.write_text("Saved")\n',
            "Write",
            "Write the supplied text to the file. This call creates it if needed.",
          ],
          [
            "print(out.read_text())",
            "Reopen",
            "Read the saved file, so the display shows exactly what reached the file.",
          ],
        ],
        output: "Saved",
        compare: [
          'from pathlib import Path\nout = Path("report.txt")\nout.write_text("Ready")\nprint(out.read_text())',
          "Ready",
          "The destination is unchanged. Only its contents differ.",
        ],
        tryIt:
          "Write twice to the same path before reading. Confirm that the second string replaces the first.",
        tip: "Test the output by reopening it in a separate step.",
        trap: "Printing the intended message gives no evidence that the file was saved.",
        prediction: [
          'from pathlib import Path\nf = Path("result.txt")\nf.write_text("Old")\nf.write_text("New")\nprint(f.read_text())',
          "What does this display? Keep the same line breaks.",
          "New",
        ],
        starter:
          'from pathlib import Path\nPath("copy.txt").write_text(message)',
        change:
          "Save the supplied message to result.txt. Leave input.txt untouched. The lab reopens both files and displays their contents for you.",
        hint: "Use the requested destination. The lab will do the printing.",
        lab: {
          kind: "python",
          cases: [
            {
              before:
                'from pathlib import Path\nPath("input.txt").write_text("Keep")\nmessage = "Run"',
              want: "Run\nKeep",
              after:
                'print(Path("result.txt").read_text())\nprint(Path("input.txt").read_text())',
            },
            {
              before:
                'from pathlib import Path\nPath("input.txt").write_text("Safe")\nmessage = "A\\nB"',
              want: "A\nB\nSafe",
              after:
                'print(Path("result.txt").read_text())\nprint(Path("input.txt").read_text())',
            },
          ],
        },
        needs: ["read-file"],
      },
      {
        key: "missing-file",
        tool: "python",
        title: "Recover from a missing file",
        goal: "Catch one expected error and show a helpful message.",
        idea: "A missing file and an empty file need different handling. Reading an empty file returns an empty string. Reading a missing file raises `FileNotFoundError`. Put the read inside `try` and the response to that specific error inside `except`. Only a missing file should trigger that response.",
        why: "A try block groups an operation that might fail. If the named error occurs, Python goes to the matching except block. The script can continue after that block.",
        parts: [
          [
            "from pathlib import Path\n",
            "Import",
            "Use Path for a file in the temporary folder.",
          ],
          ["try:\n", "Attempt", "A colon starts the protected block."],
          [
            '    print(Path("lost.txt").read_text())\n',
            "Read",
            "The file might be absent. The read must be inside try.",
          ],
          [
            "except FileNotFoundError:\n",
            "Catch",
            "Line up except with try. This handler applies only to a missing file.",
          ],
          [
            '    print("Check path")',
            "Fallback",
            "The message appears when the read fails with the named error.",
          ],
        ],
        output: "Check path",
        compare: [
          'from pathlib import Path\ntry:\n    print(Path("found.txt").read_text())\nexcept FileNotFoundError:\n    print("Check path")',
          "Welcome",
          "The read succeeds, so the handler is skipped.",
        ],
        tryIt: "Read found.txt. Change one letter of its name and run again.",
        tip: "Name the error you expect. This lets unrelated mistakes remain visible.",
        trap: "An except block for the wrong error type will never handle a missing file.",
        prediction: [
          'from pathlib import Path\ntry:\n    print(Path("missing.txt").read_text())\nexcept FileNotFoundError:\n    print("No file")',
          "What does this display? Keep the same line breaks.",
          "No file",
        ],
        starter:
          'from pathlib import Path\ntry:\n    print(Path("data.txt").read_text())\nexcept FileNotFoundError:\n    print("Success")',
        change:
          "Read data.txt and display its contents. Display No report when the file is absent. Leave an existing empty file empty.",
        hint: "The read and the recovery message belong in separate blocks.",
        lab: {
          kind: "python",
          cases: [
            {
              before:
                'from pathlib import Path\nPath("data.txt").write_text("Tuesday")',
              want: "Tuesday",
            },
            {
              before: "",
              want: "No report",
            },
            {
              before:
                'from pathlib import Path\nPath("data.txt").write_text("")',
              want: "",
            },
          ],
          setup:
            'from pathlib import Path\nPath("found.txt").write_text("Welcome")',
          syntax: ["Try"],
        },
        needs: ["read-file"],
      },
      {
        key: "csv-rows",
        tool: "python",
        title: "Read names from a CSV file",
        goal: "Use a header row to turn text into dictionaries.",
        idea: "CSV stores rows of data with commas between fields. A name such as `\"Lee, Sam\"` contains its own comma, so splitting at every comma would break the name. Python’s `csv.DictReader` understands the quotes and uses the first row as keys for the fields in each later row.",
        why: "CSV stands for comma-separated values. The first row names the columns. A quoted field can contain a comma. Python’s csv module handles the boundary so a name like Lee, Sam stays together.",
        parts: [
          [
            "import csv\n",
            "Reader",
            "Import the standard module. Use a dot to select one of its tools.",
          ],
          ["from pathlib import Path\n", "File", "Import the path type."],
          [
            'text = Path("jobs.csv").read_text()\n',
            "Input",
            "Each record in this practice file occupies one line.",
          ],
          [
            "rows = csv.DictReader(text.splitlines())\n",
            "Parse",
            "DictReader uses the first line as keys and makes one dictionary for each later line.",
          ],
          [
            "for row in rows:\n",
            "Visit",
            "The header is skipped automatically.",
          ],
          [
            '    print(row["name"])',
            "Select",
            "Use the name from the header as a dictionary key.",
          ],
        ],
        output: "Lee, Sam\nAri",
        compare: [
          'import csv\nfrom pathlib import Path\ntext = Path("jobs.csv").read_text()\nrows = csv.DictReader(text.splitlines())\nfor row in rows:\n    print(row["state"])',
          "open\ndone",
          "You can read another column without changing the file reader.",
        ],
        tryIt:
          "Switch to the state column. Then print the name again and check the comma inside the first name.",
        tip: "Use the csv reader for quoted fields. This exercise uses single-line records.",
        trap: "A header is part of the format. An incorrect key can raise KeyError.",
        prediction: [
          'import csv\nfor row in csv.DictReader(["name,state","Call,done"]):\n    print(row["state"])',
          "What does this display? Keep the same line breaks.",
          "done",
        ],
        starter:
          'import csv\nfrom pathlib import Path\ntext = Path("tasks.csv").read_text()\nfor row in csv.DictReader(text.splitlines()):\n    print(row["name"])',
        change:
          "Read tasks.csv into dictionaries. Display only the names of open tasks, one per line. The first line lists the columns.",
        hint: "Make a decision about the state before displaying the name.",
        lab: {
          kind: "python",
          cases: [
            {
              before:
                "from pathlib import Path\nPath(\"tasks.csv\").write_text('name,state\\nRead,open\\nRun,done')",
              want: "Read",
            },
            {
              before:
                'from pathlib import Path\nPath("tasks.csv").write_text(\'name,state\\n"Call, confirm",open\')',
              want: "Call, confirm",
            },
            {
              before:
                'from pathlib import Path\nPath("tasks.csv").write_text("name,state")',
              want: "",
            },
          ],
          setup:
            'from pathlib import Path\nPath("jobs.csv").write_text(\'name,state\\n"Lee, Sam",open\\nAri,done\')',
          syntax: ["For", "If"],
        },
        needs: ["read-file", "records", "open-count"],
      },
      {
        key: "assertion",
        tool: "python",
        title: "Write a check that can fail",
        goal: "Turn an expectation into a repeatable test.",
        idea: "A test compares what a program actually did with what you expected. Write `assert` followed by a condition. If the condition is true, Python continues. If it is false, Python raises `AssertionError` at that line. Choose a small input whose answer you can work out yourself.",
        why: "assert asks Python to check a statement. If it is true, execution continues. If it is false, an AssertionError identifies a failed expectation.",
        parts: [
          [
            "def count(items):\n",
            "Subject",
            "Here is a small function to check.",
          ],
          [
            "    return len(items)\n",
            "Result",
            "Return the number of elements.",
          ],
          [
            'assert count(["a"]) == 1\n',
            "Example",
            "Check that a one-item input returns one. A successful assertion prints nothing.",
          ],
          [
            'print("Checked")',
            "Confirmation",
            "You reach this line only if the assertion passed.",
          ],
        ],
        output: "Checked",
        compare: [
          'def count(items):\n    return len(items)\nassert count(["a"]) == 1\nprint(count([]))',
          "0",
          "The assertion still passes. The final line now displays the count for a second example.",
        ],
        tryIt:
          "Change the expected value from 1 to 2. Find AssertionError. Repair the comparison, then add an assertion for an empty list.",
        tip: "Pick an input that would expose a realistic mistake.",
        trap: "An equals sign stores a value. A test compares with two equals signs.",
        prediction: [
          'assert len(["a","b"]) == 2\nprint("Passed")',
          "What does this display? Keep the same line breaks.",
          "Passed",
        ],
        starter: 'assert count(["Task"]) == 1',
        change:
          "Write an assertion that calls the supplied count function on an empty list and expects zero. Leave printing to the lab. The lab will also swap in a faulty counter. Your assertion must fail for that version.",
        hint: "Empty brackets describe a list without entries.",
        lab: {
          kind: "python",
          cases: [
            {
              before:
                "seen = []\ndef count(rows):\n    seen.append(rows)\n    return len(rows)",
              want: "[[]]",
              after: "print(seen)",
            },
            {
              before: "def count(rows):\n    return 1",
              after: "",
              want: "Rejected the bad count",
              mustReject: true,
              label: "Detect a counter that returns one for an empty list",
            },
            {
              before: "def count(rows):\n    return -1",
              after: "",
              want: "Rejected the bad count",
              mustReject: true,
              label: "Detect a negative count",
            },
          ],
          syntax: ["Assert", "Call", "Compare"],
        },
        needs: ["sizes"],
      },
      {
        key: "pytest-discovery",
        tool: "pytest",
        title: "Make pytest discover a test",
        goal: "Write a named test with a meaningful assertion.",
        idea: "A test function gives one check a name. Put the setup and the `assert` inside a function whose name starts with `test_`. A test runner such as pytest can find and call it. In this example you can see the call yourself. A useful test catches a wrong answer as well as accepting a correct one.",
        why: "A test runner finds and calls tests for you. In a file such as test_report.py, pytest looks for functions beginning with test_. Write a small input and compare the result with the behavior you want.",
        parts: [
          [
            "def test_single():\n",
            "Name",
            "Begin a test name with test_ and explain the case. Empty parentheses mean the test needs no arguments.",
          ],
          [
            '    assert len(["Read"]) == 1\n',
            "Check",
            "If this expression is false, the test fails.",
          ],
          [
            "test_single()\n",
            "Call",
            "Here Python calls it explicitly. In the terminal, python -m pytest runs discovered tests.",
          ],
          [
            'print("Passed")',
            "Report",
            "Our example displays a marker after a passing check.",
          ],
        ],
        output: "Passed",
        compare: [
          'def test_single():\n    assert len(["Read"]) == 1\ntest_single()\nprint("Single passed")',
          "Single passed",
          "The label changes. Only a successful assertion lets the final line run.",
        ],
        tryIt:
          "Change the expected length and read the failure. Restore it and add a second named test for an empty list.",
        tip: "Place tests in test_report.py next to the report. In the active environment run python -m pytest.",
        trap: "A function named check_single is callable but will normally be skipped by pytest discovery.",
        prediction: [
          'def test_open():\n    assert len([]) == 0\ntest_open()\nprint("OK")',
          "What does this display? Keep the same line breaks.",
          "OK",
        ],
        starter: 'def test_done():\n    assert count_open(["open"]) == 1',
        change:
          'Finish test_done. It must assert that count_open(["done"]) is zero. The lab calls the test twice, once with correct behavior and once with a broken counter. The assertion must expose the bug.',
        hint: "Choose a case where counting every task is wrong.",
        lab: {
          kind: "python",
          cases: [
            {
              before:
                'def count_open(states):\n    return states.count("open")',
              want: "Correct passes",
              after: 'test_done()\nprint("Correct passes")',
            },
            {
              before: "def count_open(states):\n    return len(states)",
              want: "Caught",
              after:
                'try:\n    test_done()\nexcept AssertionError:\n    print("Caught")',
            },
          ],
          syntax: ["Assert", "FunctionDef"],
          support:
            "The Python lab invokes your test directly against two functions. Run pytest on your computer to check file discovery.",
        },
        needs: ["assertion", "return-count"],
      },
    ],
  },
];
