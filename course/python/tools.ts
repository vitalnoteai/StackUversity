import type { Unit } from "./model.ts";

export const tools: Unit = {
  "name": "Run a job from the terminal",
  "purpose": "Send choices to a script, ask another Python program for help and handle a failure.",
  "finish": "Write a complete command-line report from a blank file and run it with different inputs.",
  "reference": "https://docs.python.org/3/library/argparse.html",
  "lessons": [
    {
      "key": "arguments",
      "title": "Pass a choice when you start a script",
      "needs": [
        20,
        42,
        44,
        90
      ],
      "story": "Choose a different input file at launch without changing the program.",
      "idea": "Yesterday’s report read one file. Today’s needs another. A command-line argument is a value you type after a program’s name to give it a different job each time you start it.",
      "why": "Run `python3 practice.py orders.txt` or `py -3 practice.py orders.txt`. Python puts the script name at position zero in `sys.argv`. The next word, orders.txt, is at position one. The lab supplies that same command for Practice.",
      "everyday": "Write the destination after the driver’s name on a delivery slip. A new destination changes the trip without changing how the driver works.",
      "tip": "Arguments arrive as text, even when you type digits. Put a file name with spaces inside quotes in the terminal so it arrives as one value.",
      "demo": [
        [
          "import sys",
          "Read the launch details",
          "Python keeps the launch arguments in the sys module."
        ],
        [
          "words = sys.argv",
          "Use the list",
          "The first entry identifies the script. Later entries are the choices supplied by the person running it."
        ],
        [
          "print(words[1])",
          "Take the first choice",
          "One skips the program name and reaches orders.txt in this run."
        ]
      ],
      "output": "orders.txt",
      "change": [
        "words[1]",
        "words[0]",
        "practice.py",
        "The first entry in the practice command is the file that Python ran."
      ],
      "predict": [
        "words = [\"desk.py\", \"late shift.txt\", \"3\"]\nprint(words[1])",
        "late shift.txt",
        "Read one complete list item. The space inside the text stays in that item."
      ],
      "job": "Complete `source()` to return the first argument after the program name from `sys.argv`. Return `orders.txt` when that argument is missing. Ignore any later choices.",
      "starter": "import sys\n\ndef source():\n    return sys.argv[0]",
      "hint": "Check len(sys.argv) before reading position one. A list with only the script name has length one.",
      "checks": [
        {
          "call": "source()",
          "want": "late shift.txt",
          "label": "The lab supplies sys.argv as [\"desk.py\",\"late shift.txt\"].",
          "before": "import sys\nsys.argv=[\"desk.py\",\"late shift.txt\"]"
        },
        {
          "call": "source()",
          "want": "orders.txt",
          "label": "The lab supplies sys.argv as [\"morning.py\"].",
          "before": "import sys\nsys.argv=[\"morning.py\"]"
        },
        {
          "call": "source()",
          "want": "new.csv",
          "label": "The lab supplies sys.argv as [\"run.py\",\"new.csv\",\"2\"].",
          "before": "import sys\nsys.argv=[\"run.py\",\"new.csv\",\"2\"]"
        }
      ],
      "reference": "https://docs.python.org/3/library/sys.html#sys.argv",
      "desktop": "cli",
      "uses": [
        "Subscript"
      ],
      "trap": "Asking for a position that is missing raises IndexError. Check how many words you have before reaching for the next one."
    },
    {
      "key": "flags",
      "title": "Give a command named options",
      "needs": [
        52,
        64,
        90,
        95
      ],
      "story": "Let someone choose a file and an optional numeric limit, then supply a default for them.",
      "idea": "Someone running a report may want two copies today and just one tomorrow. `argparse` reads the words of a command according to rules you describe. It can convert numbers, supply defaults and explain how to use the program.",
      "why": "An argument named `item` is read by position. A name starting with `--` is an option. `type=int` asks Python to turn text into a number. `default=1` supplies a value when the option is absent.",
      "everyday": "A restaurant order needs a dish. The number of portions can be left blank if the kitchen knows that means one.",
      "tip": "Use `parse_args()` with empty parentheses to read the terminal. Pass a list of words in the parentheses to try a particular command without restarting Python.",
      "demo": [
        [
          "import argparse\nparser = argparse.ArgumentParser()",
          "Start a reader",
          "This reader will know how to interpret the words after the program name."
        ],
        [
          "parser.add_argument(\"item\")\nparser.add_argument(\"--copies\", type=int, default=1)",
          "Describe the choices",
          "Read one required item. Allow a number after --copies. Without that option use one."
        ],
        [
          "args = parser.parse_args([\"tea\", \"--copies\", \"2\"])\nprint(args.item, args.copies + 1)",
          "Try a command",
          "The reader turns the text 2 into a number. Add one spare copy before displaying the count."
        ]
      ],
      "output": "tea 3",
      "change": [
        ", \"--copies\", \"2\"",
        "",
        "tea 2",
        "With no option the default is one. Adding the same spare makes two."
      ],
      "predict": [
        "import argparse\np = argparse.ArgumentParser()\np.add_argument(\"--count\", type=int, default=3)\nprint(p.parse_args([]).count)",
        "3",
        "The empty list gives no options. Look at the default."
      ],
      "job": "Use `argparse` in `options(words)`. Read a required `file` and an optional `--limit` as a whole number, defaulting to 10. Return a list containing the file name and the numeric limit. The given words omit the script name.",
      "starter": "import argparse\n\ndef options(words):\n    reader = argparse.ArgumentParser()\n    reader.add_argument(\"file\")\n    args = reader.parse_args(words)\n    return [args.file, 10]",
      "hint": "Add the named option before calling parse_args. Then read both values from the result.",
      "checks": [
        {
          "call": "options([\"day.txt\"])",
          "want": [
            "day.txt",
            10
          ]
        },
        {
          "call": "options([\"late shift.txt\", \"--limit\", \"2\"])",
          "want": [
            "late shift.txt",
            2
          ]
        },
        {
          "call": "options([\"--limit\",\"0\",\"in.csv\"])",
          "want": [
            "in.csv",
            0
          ]
        }
      ],
      "reference": "https://docs.python.org/3/library/argparse.html",
      "desktop": "cli",
      "uses": [
        "call:ArgumentParser",
        "call:add_argument",
        "call:parse_args"
      ],
      "trap": "The double dashes belong in the option you type. Use args.limit without the dashes to get the number inside Python."
    },
    {
      "key": "helper-program",
      "title": "Start a helper program and read its reply",
      "needs": [
        41,
        44,
        66,
        90,
        95
      ],
      "story": "Start another Python program with one complete name and read back the badge it prints.",
      "idea": "Another team already has a script that prints a shipping label. A process is a running program. `subprocess.run` can start that script, wait for it and hand its printed reply back to yours.",
      "why": "Each item in the command list is a separate word. `sys.executable` selects the same Python you are using. `capture_output=True` keeps the reply and `text=True` makes it readable text. `check=True` raises an error if the helper reports failure.",
      "everyday": "Send a complete order to the label desk. Wait for its slip and copy the printed line into your own report.",
      "tip": "On this page the helper runs inside the Python lab. Download the files and run practice.py to start a real second process on a computer. Keep each argument in its own list slot.",
      "demo": [
        [
          "import subprocess\nimport sys\nfrom pathlib import Path",
          "Pick the tools",
          "Use the running Python, the module for starting programs and a path for the small helper."
        ],
        [
          "Path(\"label.py\").write_text('import sys\\nprint(sys.argv[1].upper())', encoding=\"utf-8\")",
          "Save another program",
          "The backslash and n write a new line into label.py. This helper prints its first argument in capitals."
        ],
        [
          "command = [sys.executable, \"label.py\", \"front desk\"]\nreply = subprocess.run(command, capture_output=True, text=True, check=True)",
          "Send a request",
          "Use this Python to start that file. Front desk stays together because it is one list item."
        ],
        [
          "print(reply.stdout.strip())",
          "Read the answer",
          "stdout holds the helper’s ordinary printed output. Remove the ending line break."
        ]
      ],
      "output": "FRONT DESK",
      "change": [
        "\"front desk\"",
        "\"side door\"",
        "SIDE DOOR",
        "The same helper receives a different complete label and prints it in capitals."
      ],
      "predict": [
        "command = [\"python\", \"label.py\", \"North Hall\"]\nprint(len(command), command[2])",
        "3 North Hall",
        "Count items in the list. Spaces inside one item stay together."
      ],
      "job": "Use `subprocess.run` in `badge(name)` to run the supplied `badge.py` with this Python and the entire name as one argument. Capture text, use `check=True` and return the printed reply without the final line break. The lab runs the helper inside the sandbox.",
      "starter": "import subprocess\nimport sys\n\ndef badge(name):\n    command = [sys.executable, \"badge.py\", name]\n    return name",
      "hint": "Use the list as the first input to run. Ask for captured text, check for failure and read .stdout from the result.",
      "checks": [
        {
          "call": "badge(\"Jo Park\")",
          "want": "Pass Jo Park",
          "verify": "assert _desk[\"commands\"]==[([sys.executable,\"badge.py\",\"Jo Park\"],True)], \"Run badge.py once with check=True and the complete name.\""
        },
        {
          "call": "badge(\"Éva\")",
          "want": "Pass Éva",
          "verify": "assert _desk[\"commands\"]==[([sys.executable,\"badge.py\",\"Éva\"],True)], \"Run badge.py once with check=True and the complete name.\""
        },
        {
          "call": "badge(\"R&D 2\")",
          "want": "Pass R&D 2",
          "verify": "assert _desk[\"commands\"]==[([sys.executable,\"badge.py\",\"R&D 2\"],True)], \"Run badge.py once with check=True and the complete name.\""
        }
      ],
      "reference": "https://docs.python.org/3/library/subprocess.html#subprocess.run",
      "desktop": "child",
      "file": "desk.py",
      "extras": {
        "badge.py": "import sys\nprint(\"Pass\", sys.argv[1])"
      },
      "uses": [
        "call:run"
      ],
      "trap": "The lab supports a Python helper in this folder. Keep the command as a list and leave the shell off so punctuation in a person’s name stays text."
    },
    {
      "key": "helper-failure",
      "title": "Tell a helper’s failure from a reply",
      "needs": [
        70,
        84,
        85,
        95,
        97
      ],
      "story": "Check the exit code and use the error message when a helper cannot finish.",
      "idea": "A helper that cannot do its job might print no normal reply at all. Its exit code tells you whether it finished successfully. Its error channel can explain why. Check both before you report success.",
      "why": "`returncode` is usually zero for success. A program can use `sys.exit` to signal a problem. With `check=False`, you can read the code yourself and decide whether to use `stdout` for the result or `stderr` for the explanation.",
      "everyday": "A courier can leave a package or a missed-delivery note. An empty doorstep alone cannot tell you which one happened.",
      "tip": "Practice runs the helper in the browser lab. Download the folder to try a separate process. Preserve a helpful failure message and never treat it as a successful result.",
      "demo": [
        [
          "import subprocess\nimport sys\nfrom pathlib import Path",
          "Prepare a helper",
          "We will ask another file to check a ticket."
        ],
        [
          "code = 'import sys\\nif sys.argv[1] == \"old\":\\n    sys.exit(\"Expired\")\\nprint(\"Valid\")'\nPath(\"scan.py\").write_text(code, encoding=\"utf-8\")",
          "Give it two outcomes",
          "sys.exit with a message sends that explanation to the error channel and ends the job with a nonzero code."
        ],
        [
          "run = subprocess.run([sys.executable, \"scan.py\", \"old\"], capture_output=True, text=True, check=False)",
          "Keep both channels",
          "Ask for both kinds of text. Let your own program decide how to respond to a failure."
        ],
        [
          "if run.returncode == 0:\n    print(run.stdout.strip())\nelse:\n    print(run.stderr.strip())",
          "Choose the right message",
          "On success read the normal reply. On failure read the explanation."
        ]
      ],
      "output": "Expired",
      "change": [
        "\"scan.py\", \"old\"",
        "\"scan.py\", \"new\"",
        "Valid",
        "The helper reaches its last print and finishes with a zero exit code."
      ],
      "predict": [
        "code = 2\nif code == 0:\n    print(\"Done\")\nelse:\n    print(\"Check the order\")",
        "Check the order",
        "Only zero takes the success path here."
      ],
      "job": "Complete `check(code)` to run the supplied `scan.py` with the code as one argument. Capture both kinds of text. Return the stripped normal reply on success. On any nonzero exit return `Problem ` followed by the stripped error message.",
      "starter": "import subprocess\nimport sys\n\ndef check(code):\n    reply = subprocess.run([sys.executable, \"scan.py\", code], capture_output=True, text=True, check=False)\n    return reply.stdout.strip()",
      "hint": "Look at reply.returncode before picking the text. A helper can write ordinary output even when it fails.",
      "checks": [
        {
          "call": "check(\"today\")",
          "want": "Admit today",
          "verify": "assert len(_desk[\"commands\"])==1 and _desk[\"commands\"][0][0][1]==\"scan.py\", \"Run the scanner for this code.\""
        },
        {
          "call": "check(\"old\")",
          "want": "Problem Expired",
          "verify": "assert len(_desk[\"commands\"])==1 and _desk[\"commands\"][0][0][1]==\"scan.py\", \"Run the scanner for this code.\""
        },
        {
          "call": "check(\"bad\")",
          "want": "Problem Wrong desk",
          "verify": "assert len(_desk[\"commands\"])==1 and _desk[\"commands\"][0][0][1]==\"scan.py\", \"Run the scanner for this code.\""
        },
        {
          "call": "check(\"new\")",
          "want": "Admit new",
          "verify": "assert len(_desk[\"commands\"])==1 and _desk[\"commands\"][0][0][1]==\"scan.py\", \"Run the scanner for this code.\""
        }
      ],
      "reference": "https://docs.python.org/3/library/subprocess.html#subprocess.CompletedProcess",
      "desktop": "child",
      "file": "desk.py",
      "extras": {
        "scan.py": "import sys\ncode = sys.argv[1]\nif code == \"old\":\n    sys.exit(\"Expired\")\nif code == \"bad\":\n    print(\"Scanning\")\n    print(\"Wrong desk\", file=sys.stderr)\n    sys.exit(2)\nprint(\"Admit\", code)"
      },
      "uses": [
        "call:run"
      ],
      "trap": "With check=True a failing command raises an exception before you get to read returncode. This exercise chooses to inspect the code yourself."
    },
    {
      "key": "standalone",
      "title": "Build a file report from a blank script",
      "needs": [
        66,
        67,
        70,
        90,
        92,
        95,
        96,
        98
      ],
      "story": "Build a program that runs from the terminal, counts real orders, handles a missing file and stays quiet when imported.",
      "idea": "A standalone program has to collect its own inputs and show an answer when someone starts it. You already know how to read a file and how to run a rule. Connect those steps at one starting point.",
      "why": "Give the file work to a small function, read the command in `main` and use the direct-launch check at the end. A person can now run the program. A test can also import its rules quietly.",
      "everyday": "At closing time you hand a colleague one instruction for getting a total. They should never need to edit your script just to choose a different day.",
      "tip": "Write the counting rule first and try a file with blank lines. Add the command and the error message afterward. From the folder with both files run `python3 report.py orders.txt` or `py -3 report.py orders.txt`.",
      "demo": [
        [
          "import sys\nfrom pathlib import Path\nPath(\"orders.txt\").write_text(\"tea\\npie\\n\", encoding=\"utf-8\")",
          "Make a sample for Practice",
          "The lab starts practice.py with orders.txt. This line supplies a tiny example file. Your challenge will receive existing files."
        ],
        [
          "def first(name):\n    lines = Path(name).read_text(encoding=\"utf-8\").splitlines()\n    return lines[0]",
          "Do one job",
          "Read the file and return the first line of this short example."
        ],
        [
          "def main():\n    print(\"First\", first(sys.argv[1]))\n\nif __name__ == \"__main__\":\n    main()",
          "Connect the command",
          "When the file starts directly, main asks the rule for the first order and prints it."
        ]
      ],
      "output": "First tea",
      "change": [
        "\"tea\\npie\\n\"",
        "\"soup\\npie\\n\"",
        "First soup",
        "The command is unchanged. A different first line gives the report a different answer."
      ],
      "predict": [
        "lines = [\"tea\", \"  \", \"soup\"]\ncount = 0\nfor line in lines:\n    if line.strip():\n        count = count + 1\nprint(count)",
        "2",
        "Count a line only when something remains after trimming its edges."
      ],
      "job": "Write `report.py` from scratch. Define `count_rows(name)` to count nonblank lines in a UTF-8 file. In `main()` read the supplied filename from `sys.argv[1]` and print `Orders` followed by the count. Print `File missing` for a missing file. Only call main on direct launch. Leave the files unchanged.",
      "starter": "",
      "hint": "Build and test the counting rule first. Wrap the call in try and except FileNotFoundError. End the script with the direct-launch check.",
      "checks": [
        {
          "want": "Orders 2",
          "files": {
            "orders.txt": "a\n \nb\n"
          },
          "label": "The lab starts report.py with orders.txt as its only argument.",
          "before": "import sys\nsys.argv=[\"report.py\",\"orders.txt\"]",
          "verify": "import io, contextlib\nfrom pathlib import Path\nwith contextlib.redirect_stdout(io.StringIO()) as captured:\n    import report\nassert not captured.getvalue(), \"Importing report must be quiet.\"\nassert callable(report.main) and callable(report.count_rows)\nassert report.count_rows(\"orders.txt\")==2 and Path(\"orders.txt\").read_text(encoding=\"utf-8\")==\"a\\n \\nb\\n\", \"Keep the source file intact and return the count.\""
        },
        {
          "want": "Orders 0",
          "files": {
            "night shift.txt": "\t\n\n"
          },
          "label": "The lab starts report.py with night shift.txt as its only argument.",
          "before": "import sys\nsys.argv=[\"report.py\",\"night shift.txt\"]",
          "verify": "import io, contextlib\nfrom pathlib import Path\nwith contextlib.redirect_stdout(io.StringIO()) as captured:\n    import report\nassert not captured.getvalue(), \"Importing report must be quiet.\"\nassert callable(report.main) and callable(report.count_rows)\nassert report.count_rows(\"night shift.txt\")==0 and Path(\"night shift.txt\").read_text(encoding=\"utf-8\")==\"\\t\\n\\n\", \"Keep the source file intact and return the count.\""
        },
        {
          "want": "Orders 1",
          "files": {
            "solo.txt": "café"
          },
          "label": "The lab starts report.py with solo.txt as its only argument.",
          "before": "import sys\nsys.argv=[\"report.py\",\"solo.txt\"]",
          "verify": "import io, contextlib\nfrom pathlib import Path\nwith contextlib.redirect_stdout(io.StringIO()) as captured:\n    import report\nassert not captured.getvalue(), \"Importing report must be quiet.\"\nassert callable(report.main) and callable(report.count_rows)\nassert report.count_rows(\"solo.txt\")==1 and Path(\"solo.txt\").read_text(encoding=\"utf-8\")==\"café\", \"Keep the source file intact and return the count.\""
        },
        {
          "want": "File missing",
          "files": {},
          "label": "The lab starts report.py with missing.txt as its only argument.",
          "before": "import sys\nsys.argv=[\"report.py\",\"missing.txt\"]",
          "verify": "import io, contextlib\nfrom pathlib import Path\nwith contextlib.redirect_stdout(io.StringIO()) as captured:\n    import report\nassert not captured.getvalue(), \"Importing report must be quiet.\"\nassert callable(report.main) and callable(report.count_rows)\nassert not Path(\"missing.txt\").exists()"
        }
      ],
      "reference": "https://docs.python.org/3/library/__main__.html",
      "desktop": "cli",
      "file": "report.py",
      "uses": [
        "call:main",
        "call:count_rows",
        "Try"
      ],
      "trap": "Your program reads the file the caller chose. Writing a demonstration file inside the finished report could replace someone’s orders."
    }
  ]
};
