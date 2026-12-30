import { type Module } from "./model.ts";

export const automation: Module[] = [
  {
    chapter: "Deliver a Python automation tool",
    lessons: [
      {
        key: "daily-report",
        tool: "python",
        title: "Build the daily task report",
        goal: "Turn a CSV file into a reusable text report.",
        idea: "A daily report turns rows in a file into a list someone can act on. Read the header to identify each field, keep the names of rows that match the requested state, then count those names before adding the total line. An existing file with no matches and a missing file need different responses.",
        why: "Use the file reader and dictionary loop you practiced. Keep a list of matching tasks and write the requested lines to an output file. The original input can be reused tomorrow.",
        parts: [
          [
            "import csv\nfrom pathlib import Path\n",
            "Imports",
            "Use the CSV reader and Path for file operations.",
          ],
          [
            'text = Path("tasks.csv").read_text()\n',
            "Load",
            "The first row names the name and state fields.",
          ],
          [
            "names = []\n",
            "Collect",
            "Keep one entry for every matching row, including repeats.",
          ],
          [
            "for row in csv.DictReader(text.splitlines()):\n",
            "Parse",
            "All records in this file fit on one line each.",
          ],
          [
            '    if row["state"] == "done":\n        names.append(row["name"])\n',
            "Choose",
            "This example reports completed tasks.",
          ],
          [
            'names.append("Total " + str(len(names)))\n',
            "Total",
            "Evaluate the length before adding the final line.",
          ],
          [
            'Path("done.txt").write_text("\\n".join(names))\n',
            "Save",
            "Use a separate output name. Each record goes on its own line.",
          ],
          [
            'print(Path("done.txt").read_text())',
            "Verify",
            "Read the new file to see what you saved.",
          ],
        ],
        output: "Run\nTotal 1",
        compare: [
          'import csv\nfrom pathlib import Path\ntext = Path("tasks.csv").read_text()\nnames = []\nfor row in csv.DictReader(text.splitlines()):\n    if row["state"] == "open":\n        names.append(row["name"])\nnames.append("Total " + str(len(names)))\nPath("done.txt").write_text("\\n".join(names))\nprint(Path("done.txt").read_text())',
          "Plan\nPay\nTotal 2",
          "The report includes a different set of rows. The total follows the new selection.",
        ],
        tryIt:
          "Run the example. Report open tasks instead. Try changing the final label and check the saved output.",
        tip: "Keep the original CSV unchanged. Rerunning should generate a fresh report.",
        trap: "Count the selected names before appending the total. Otherwise the summary counts itself.",
        prediction: [
          'names = ["Run", "Pay"]\nnames.append("Total " + str(len(names)))\nprint("\\n".join(names))',
          "What does this display? Keep the same line breaks.",
          "Run\nPay\nTotal 2",
        ],
        starter:
          'import csv\nfrom pathlib import Path\n\n# Read tasks.csv and collect open names here.\nnames = []\nPath("open.txt").write_text("\\n".join(names))',
        change:
          "Read tasks.csv. Save the names of all open tasks in order to open.txt, one name per line, with outer spaces removed. Preserve repeats and quoted commas. End with Total and the count. If the file is missing, save No report instead. Do not print. The lab reads the saved report.",
        hint: "Handle a missing file with try and except. Inside try, add the total after the loop and before you join the names.",
        lab: {
          kind: "python",
          cases: [
            {
              before:
                'from pathlib import Path\nPath("tasks.csv").write_text("name,state\\nPlan,open\\nRun,done\\nPay,open")\noriginal = Path("tasks.csv").read_text()',
              want: "Plan\nPay\nTotal 2",
              after:
                'print(Path("open.txt").read_text())\nassert Path("tasks.csv").read_text() == original',
              label: "Read a mix of open and completed work",
            },
            {
              before:
                'from pathlib import Path\nPath("tasks.csv").write_text(\'name,state\\n" Study, revise ",open\\nRead,open\\nRead,open\')\noriginal = Path("tasks.csv").read_text()',
              want: "Study, revise\nRead\nRead\nTotal 3",
              after:
                'print(Path("open.txt").read_text())\nassert Path("tasks.csv").read_text() == original',
              label: "Keep quoted names, repeated tasks and their order",
            },
            {
              before:
                'from pathlib import Path\nPath("tasks.csv").write_text("name,state")\noriginal = Path("tasks.csv").read_text()',
              want: "Total 0",
              after:
                'print(Path("open.txt").read_text())\nassert Path("tasks.csv").read_text() == original',
              label: "Handle a list without pending work",
            },
            {
              before:
                'from pathlib import Path\nPath("tasks.csv").write_text("")\noriginal = Path("tasks.csv").read_text()',
              want: "Total 0",
              after:
                'print(Path("open.txt").read_text())\nassert Path("tasks.csv").read_text() == original',
              label: "Handle a file with no tasks",
            },
            {
              before: "from pathlib import Path",
              want: "No report",
              after: 'print(Path("open.txt").read_text())',
              label: "Handle a missing file",
            },
          ],
          setup:
            'from pathlib import Path\nPath("tasks.csv").write_text("name,state\\nPlan,open\\nRun,done\\nPay,open")',
          syntax: ["Try", "For", "If"],
          support:
            "Practice files are created in a new folder for each run. A downloaded program uses its current directory. Supply a sample tasks.csv there.",
        },
        needs: [
          "csv-rows",
          "trim",
          "assemble",
          "sizes",
          "collect",
          "write-file",
          "missing-file",
          "github-revise",
          "pytest-discovery",
        ],
        project: true,
      },
    ],
  },
];
