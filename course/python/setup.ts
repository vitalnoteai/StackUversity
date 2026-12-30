import type { Unit } from "./model.ts";

export const setup: Unit = {
  "name": "Take your first program with you",
  "purpose": "Use a tool that comes with Python, check the interpreter, try ideas in a console and run a file on its own.",
  "finish": "Run a complete seat report from a saved file and explain why it prints one line.",
  "reference": "https://docs.python.org/3/tutorial/interpreter.html",
  "lessons": [
    {
      "key": "import-tool",
      "title": "Borrow a tool that comes with Python",
      "needs": [
        11,
        22,
        25,
        40
      ],
      "story": "Use Python’s math module to book enough whole vans, including one for a partly filled group.",
      "idea": "Nine people need rides in vans with four seats each. Dividing gives 2.25. The group needs three whole vans. Python comes with collections of ready-made tools called modules. Use `import` to make one available by name.",
      "why": "The `math` module has a function called `ceil`. It moves up to the nearest whole number if there is a fraction left. An exact fit stays the same.",
      "everyday": "A bus company can send two vans or three. It cannot send a quarter of a van for the last person.",
      "tip": "Read math.ceil from left to right. The name before the dot identifies which collection of names, or namespace, to search.",
      "demo": [
        [
          "import math",
          "Bring in the module",
          "Python finds its math tools and gives you the name math."
        ],
        [
          "people = 9\nseats = 4",
          "Count in the same units",
          "Each van has four seats. We want enough seats for all nine people."
        ],
        [
          "print(math.ceil(people / seats))",
          "Round upward",
          "Work out the fraction first. Then ask ceil how many whole vans cover it."
        ]
      ],
      "output": "3",
      "change": [
        "people = 9",
        "people = 8",
        "2",
        "Eight people fit exactly. One more person was the reason for the third van."
      ],
      "predict": [
        "import math\nprint(math.ceil(13 / 6))",
        "3",
        "Two full vans account for twelve people. Where will the last person ride?"
      ],
      "job": "Import `math`. Finish `vans(people, seats)` using `math.ceil`. Return the number of whole vans needed. There can be zero people. Every van has at least one seat.",
      "starter": "def vans(people, seats):\n    return people / seats",
      "hint": "Put the import at the top, then pass the result of the division to the tool that rounds up.",
      "checks": [
        {
          "call": "vans(10, 4)",
          "want": 3
        },
        {
          "call": "vans(12, 4)",
          "want": 3
        },
        {
          "call": "vans(0, 8)",
          "want": 0
        },
        {
          "call": "vans(1, 12)",
          "want": 1
        },
        {
          "call": "vans(23, 7)",
          "want": 4
        }
      ],
      "reference": "https://docs.python.org/3/tutorial/modules.html",
      "uses": [
        "call:ceil",
        "Import"
      ],
      "trap": "Importing math gives you the name math. To reach ceil inside it, keep the dot between the two names."
    },
    {
      "key": "install-python",
      "title": "Install Python and check which copy runs",
      "needs": [
        16,
        19,
        22,
        41
      ],
      "story": "Install Python on a computer, identify the interpreter and read its version from a program.",
      "idea": "An interpreter is the program that reads and runs your Python. This page already has one. On your computer you can install your own copy and check which version opened before you try a project.",
      "why": "Get Python 3.11 or newer from the linked download page or your system’s software manager. Open a new terminal, the window where you type commands. Run `py -3 --version` on Windows or `python3 --version` on macOS or Linux. The first two numbers in the answer are the major and minor versions.",
      "everyday": "A game may need a particular version of your phone’s software. Checking the version first tells you whether to update before trying to play.",
      "tip": "In a Python console, enter `import sys` and then `print(sys.executable)`. The path shows which copy ran. This page can check its own copy only.",
      "demo": [
        [
          "import sys",
          "Ask the running interpreter",
          "The sys module tells you about the Python that is running this file."
        ],
        [
          "major = sys.version_info.major",
          "Read the first number",
          "For Python 3.13 the major number is 3. The next part, minor, is 13."
        ],
        [
          "print(\"Python\", major)",
          "Label the result",
          "This course runs on Python 3. Your own computer might have a different minor version."
        ]
      ],
      "output": "Python 3",
      "change": [
        "\"Python\"",
        "\"Major version\"",
        "Major version 3",
        "The label changed. The number still comes from the Python running the program."
      ],
      "predict": [
        "import sys\nprint(sys.version_info.major == 3)",
        "True",
        "Read the first number in Python 3. The double equals sign asks a question."
      ],
      "job": "Write `installed()` so it asks `sys.version_info` for the running Python’s major and minor numbers. Return them in that order as a list. The lab tries other version reports too. A passing result checks your code here. Verify your computer with the terminal steps in Practice.",
      "starter": "import sys\n\ndef installed():\n    return [3, 11]",
      "hint": "Read .major and .minor from the same place. Put the two results between square brackets.",
      "checks": [
        {
          "call": "installed()",
          "want": [
            3,
            13
          ],
          "label": "The lab supplies a Python 3.13 version report.",
          "verify": "from types import SimpleNamespace\nfrom unittest.mock import patch\nwith patch.object(sys,\"version_info\",SimpleNamespace(major=3,minor=13)):\n    result=installed()"
        },
        {
          "call": "installed()",
          "want": [
            3,
            12
          ],
          "label": "Try a report with major 3 and minor 12.",
          "verify": "from types import SimpleNamespace\nfrom unittest.mock import patch\nwith patch.object(sys,\"version_info\",SimpleNamespace(major=3,minor=12)):\n    result=installed()"
        },
        {
          "call": "installed()",
          "want": [
            3,
            14
          ],
          "label": "Try a report with major 3 and minor 14.",
          "verify": "from types import SimpleNamespace\nfrom unittest.mock import patch\nwith patch.object(sys,\"version_info\",SimpleNamespace(major=3,minor=14)):\n    result=installed()"
        },
        {
          "call": "installed()",
          "want": [
            4,
            0
          ],
          "label": "Try a report with major 4 and minor 0.",
          "verify": "from types import SimpleNamespace\nfrom unittest.mock import patch\nwith patch.object(sys,\"version_info\",SimpleNamespace(major=4,minor=0)):\n    result=installed()"
        }
      ],
      "reference": "https://www.python.org/downloads/",
      "desktop": "setup",
      "uses": [
        "Attribute"
      ],
      "practice": "Run the example here. Change `\"Python\"` to `\"Major version\"` and run again. If you have a computer, use the setup instructions below and compare its version with this one.",
      "trap": "Type the version command in a terminal. If you see >>>, you are already inside Python. Type exit() and try the command in the terminal."
    },
    {
      "key": "console",
      "title": "Try a line in the Python console",
      "needs": [
        13,
        25,
        42
      ],
      "story": "Try calculations at the prompt and see which lines display an answer and which ones change a saved value.",
      "idea": "The interactive console lets you try an idea one line at a time. Python remembers the names you set and shows the answer to a calculation right away. The lab runs the lines below in that same interactive mode.",
      "why": "Start `py -3` on Windows or `python3` on macOS or Linux. The `>>>` prompt means Python is waiting for a line. Enter one line at a time. Saving a value is quiet. Asking for a value shows it.",
      "everyday": "Use the console like a calculator with a memory key. Save a seat count once, then try several group sizes without typing that count again.",
      "tip": "The lab starts a fresh console on every Run. Keep all the lines you want to try together in the editor. On a computer, type `exit()` to leave the console.",
      "demo": [
        [
          "seats = 12",
          "Save a name",
          "An assignment stores a number without displaying it."
        ],
        [
          "seats - 3",
          "Ask a question",
          "In interactive mode a bare expression displays its answer. This leaves seats alone."
        ],
        [
          "seats - 5",
          "Try another group",
          "Use the original twelve again. You do not need to repeat the assignment."
        ]
      ],
      "output": "9\n7",
      "change": [
        "seats - 3",
        "seats = seats - 3",
        "4",
        "The middle line now saves nine quietly. The last line subtracts five from that new value."
      ],
      "predict": [
        "places = 8\nplaces - 2\nplaces",
        "6\n8",
        "The console echoes both expressions. Which line actually changes the saved name?"
      ],
      "job": "The console already knows `seats` and `used`. Assign the difference to `left`. On the next two lines, ask for `left` and then `left - 1` as plain expressions. Use the console’s automatic display.",
      "starter": "left = seats + used\nleft",
      "hint": "At a console, an assignment stores a value and a line with just a calculation displays one. Use three lines in all.",
      "checks": [
        {
          "input": {
            "seats": 12,
            "used": 4
          },
          "want": "8\n7",
          "verify": "import ast\nlines = ast.parse(open(\"challenge.py\").read()).body\nassert len(lines)==3 and all(isinstance(x,ast.Expr) for x in lines[1:]), \"Use a saved name followed by two expressions.\"\nassert left == seats - used and not any(isinstance(n,ast.Call) for line in lines for n in ast.walk(line)), \"Let the console display the answers itself.\""
        },
        {
          "input": {
            "seats": 5,
            "used": 4
          },
          "want": "1\n0",
          "verify": "import ast\nlines = ast.parse(open(\"challenge.py\").read()).body\nassert len(lines)==3 and all(isinstance(x,ast.Expr) for x in lines[1:]), \"Use a saved name followed by two expressions.\"\nassert left == seats - used and not any(isinstance(n,ast.Call) for line in lines for n in ast.walk(line)), \"Let the console display the answers itself.\""
        },
        {
          "input": {
            "seats": 19,
            "used": 2
          },
          "want": "17\n16",
          "verify": "import ast\nlines = ast.parse(open(\"challenge.py\").read()).body\nassert len(lines)==3 and all(isinstance(x,ast.Expr) for x in lines[1:]), \"Use a saved name followed by two expressions.\"\nassert left == seats - used and not any(isinstance(n,ast.Call) for line in lines for n in ast.walk(line)), \"Let the console display the answers itself.\""
        }
      ],
      "reference": "https://docs.python.org/3/tutorial/interpreter.html#interactive-mode",
      "desktop": "console",
      "uses": [
        "Assign"
      ],
      "trap": "The prompt belongs to the console. Typing >>> as part of your code causes a syntax error. A saved file also needs print if you want to see the answer."
    },
    {
      "key": "file-run",
      "title": "Run a saved Python file on its own",
      "needs": [
        7,
        23,
        25,
        41,
        42,
        43
      ],
      "story": "Save and run a complete ride report without relying on anything left in the console.",
      "idea": "A script is a text file containing instructions for Python. Save the steps once as a `.py` file. You can run them again tomorrow from a terminal, even after closing the console or leaving this course.",
      "why": "Save the example as `practice.py`. In a terminal opened in that folder run `py -3 practice.py` on Windows or `python3 practice.py` on macOS or Linux. Python reads the file from the top. Only the line with `print` asks it to show an answer.",
      "everyday": "A calculator helps you try one price. A written recipe lets someone else repeat the whole calculation without remembering the steps.",
      "tip": "Choose Try on a computer, then Save computer ZIP in Practice. Extract the ZIP first. If Python cannot find your file, check the folder and make sure its name ends in .py.",
      "demo": [
        [
          "seats = 16\nused = 5",
          "Start with everything you need",
          "A new run starts fresh. Define the two numbers in the file."
        ],
        [
          "seats - used",
          "A quiet calculation",
          "In a file, Python works this out and moves on. The result is never displayed."
        ],
        [
          "print(\"Available\", seats - used)",
          "Choose what appears",
          "The terminal displays the label and the answer because this line uses print."
        ]
      ],
      "output": "Available 11",
      "change": [
        "used = 5",
        "used = 15",
        "Available 1",
        "The same file now reports just one empty seat. The unprinted calculation still makes no line of output."
      ],
      "predict": [
        "seats = 9\nseats + 1\nprint(\"Seats\", seats)",
        "Seats 9",
        "The file ignores the unused result. Only one line asks to display something."
      ],
      "job": "Make `ride.py` run on its own. Keep the two starting counts. Define `left(seats, used)` to return their difference. Call it with the saved counts and print `Open` followed by the answer once. The lab also tries your function on another ride.",
      "starter": "seats = 12\nused = 5\n\ndef left(seats, used):\n    return seats + used\n\nleft(seats, used)",
      "hint": "Read the file as if you just opened a new terminal. Save the numbers, define the rule, then print the result of calling it.",
      "checks": [
        {
          "want": "Open 7",
          "label": "Run the complete file with its original counts.",
          "verify": "import ast\nassert (seats,used)==(12,5)\ntree=ast.parse(open(\"ride.py\").read())\nassert any(isinstance(n,ast.Call) and getattr(n.func,\"id\",\"\")==\"left\" for n in ast.walk(tree)), \"Call left in the file.\""
        },
        {
          "label": "The same rule must work for other vans.",
          "want": "Open 7",
          "verify": "assert left(10, 6) == 4 and left(7, 7) == 0, \"Return the difference for any ride.\""
        }
      ],
      "reference": "https://docs.python.org/3/tutorial/interpreter.html#invoking-the-interpreter",
      "file": "ride.py",
      "desktop": "script",
      "uses": [
        "call:print",
        "call:left",
        "Return"
      ],
      "trap": "If you see a blank terminal after a run, check that the last step actually displays the answer. Saving or returning it alone is quiet."
    }
  ]
};
