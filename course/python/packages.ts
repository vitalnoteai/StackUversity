import type { Unit } from "./model.ts";

export const packages: Unit = {
  "name": "Share a Python package",
  "purpose": "Take the seat calculation you wrote in lesson 25, give it a name other programs can use, and install it in a clean project.",
  "finish": "Publish two working versions in your own StackUversity library. Use the newer one in a separate program and keep the older one available.",
  "reference": "https://packaging.python.org/en/latest/tutorials/packaging-projects/",
  "lessons": [
    {
      "key": "seat-rule",
      "title": "Decide what to share",
      "needs": [
        25,
        84,
        90,
        94
      ],
      "story": "Let two ticket desks use the same rule without copying it.",
      "why": "The desk decides how to talk to people. The shared rule does the arithmetic. Anyone who uses it gets a number they can use in another calculation or a clear error if the numbers don’t make sense.",
      "everyday": "A measuring cup works in any kitchen. The cook decides whether to make a cake or a sauce. Give each kitchen the same reliable way to measure.",
      "tip": "Try the smallest allowed value, then go one step past the limit. A full room is possible. A room with more occupied seats than chairs needs checking.",
      "idea": "Your morning and evening shifts used the same subtraction in lesson 25. Now two different programs need it. A package is a group of Python files other programs can use. Start by separating the part both desks need from the messages each desk wants to show.",
      "demo": [
        [
          "def spare(boxes, sent):",
          "A shared rule",
          "Both stores count boxes and shipments the same way. The store’s name has no effect on the answer."
        ],
        [
          "    if boxes < 0 or sent < 0 or sent > boxes:\n        raise ValueError(\"Check boxes\")",
          "Refuse impossible counts",
          "Check before subtracting. A negative shipment would make stock appear out of nowhere."
        ],
        [
          "    return boxes - sent",
          "Return a number",
          "A store can use the number for another decision."
        ],
        [
          "print(\"In stock\", spare(6, 2))",
          "Choose a message",
          "The caller decides how to show the result. When you share the function, leave this last line with the store."
        ]
      ],
      "output": "In stock 4",
      "change": [
        "spare(6, 2)",
        "spare(6, 6)",
        "In stock 0",
        "The last box has gone out. Zero is a valid answer."
      ],
      "predict": [
        "def left(all, sold):\n    if sold > all:\n        raise ValueError()\n    return all - sold\ntry:\n    print(left(2, 3))\nexcept ValueError:\n    print(\"Check\")",
        "Check",
        "A request for three from a supply of two reaches the error handler."
      ],
      "job": "Keep `openings(seats, used)` from lesson 25. Return the number of free seats. Raise `ValueError` if either number is negative or if more seats are used than exist. Leave all printing to the desk. The lab gives you whole numbers.",
      "starter": "def openings(seats, used):\n    return seats - used",
      "hint": "Check both numbers and their order before subtracting. A count of zero is allowed.",
      "checks": [
        {
          "call": "openings(9, 4)",
          "want": 5
        },
        {
          "call": "openings(0, 0)",
          "want": 0
        },
        {
          "call": "openings(7, 7)",
          "want": 0
        },
        {
          "call": "openings(-1, 0)",
          "want": null,
          "raises": "ValueError"
        },
        {
          "call": "openings(3, -1)",
          "want": null,
          "raises": "ValueError"
        },
        {
          "call": "openings(3, 4)",
          "want": null,
          "raises": "ValueError"
        }
      ],
      "file": "seatkit/counts.py",
      "uses": [
        "Return"
      ],
      "trap": "Printing 5 shows a person the answer. Another program still needs a number handed back by return."
    },
    {
      "key": "seat-folder",
      "title": "Import from a folder",
      "needs": [
        64,
        66,
        89,
        172
      ],
      "story": "Find the right file when two programs have a file called counts.py.",
      "why": "Python follows the names in order. It opens the package, finds the file inside, then looks up the function. A file with the same name elsewhere can’t silently take its place.",
      "everyday": "Two classrooms can each have a drawer labeled Supplies. Tell a helper which room to enter before naming the drawer.",
      "tip": "After running the example, open the new files above the editor. Switch back to practice.py to change what it asks for.",
      "idea": "A folder lets related files travel together. Put `counts.py` inside `seatkit`. An `__init__.py` file tells Python this is a regular package and runs when it first opens. In an import, a dot takes you one level farther in.",
      "demo": [
        [
          "from pathlib import Path\nbox = Path(\"store\")\nbox.mkdir(exist_ok=True)",
          "Make a folder",
          "mkdir makes the folder. exist_ok=True lets you run it again when the folder already exists."
        ],
        [
          "(box / \"__init__.py\").write_text(\"\")",
          "Mark the package",
          "The empty file is enough here. Each side of init has two underscores."
        ],
        [
          "(box / \"counts.py\").write_text(\"def spare(a, b):\\n    return a - b\")",
          "Put a rule inside",
          "The slash builds the file path. The backslash and n start a new line in the saved code."
        ],
        [
          "from store.counts import spare\nprint(spare(8, 3))",
          "Follow the names",
          "Start at store, open counts.py and use spare. Leave .py off the import."
        ]
      ],
      "output": "5",
      "change": [
        "spare(8, 3)",
        "spare(9, 1)",
        "8",
        "The file stays in the same place. Only the two numbers change."
      ],
      "predict": [
        "from pathlib import Path\np = Path(\"tools\")\np.mkdir(exist_ok=True)\n(p / \"__init__.py\").write_text(\"\")\n(p / \"tags.py\").write_text(\"word = 'Open'\")\nfrom tools.tags import word\nprint(word)",
        "Open",
        "The last name in the import is the one you can use directly."
      ],
      "job": "Open the two files inside `seatkit` to see the folder from lesson 172. In `desk.py`, import `openings` from `seatkit.counts`. Complete `check_desk(total, taken)` by returning the answer from that function. Another counts.py sits outside the folder.",
      "starter": "from counts import openings\n\ndef check_desk(total, taken):\n    pass",
      "hint": "Use a dot between the folder and the file name. Give the imported function both numbers.",
      "checks": [
        {
          "call": "check_desk(12, 5)",
          "want": 7,
          "verify": "assert openings.__module__ == \"seatkit.counts\", \"Use the file inside the package.\""
        },
        {
          "call": "check_desk(2, 2)",
          "want": 0
        },
        {
          "call": "check_desk(2, 3)",
          "want": null,
          "raises": "ValueError"
        },
        {
          "call": "check_desk(4, 1)",
          "want": 28,
          "before": "import seatkit.counts\nseatkit.counts.openings=lambda a,b: a*7",
          "verify": "assert result==28, \"Call the shared rule so changes to it reach this desk.\""
        }
      ],
      "file": "desk.py",
      "extras": {
        "seatkit/counts.py": "def openings(seats, used):\n    if seats < 0 or used < 0 or used > seats:\n        raise ValueError(\"Check seats\")\n    return seats - used",
        "seatkit/__init__.py": "# This marks the package.",
        "counts.py": "def openings(a, b):\n    return 99"
      },
      "from": {
        "seatkit/counts.py": 172
      },
      "uses": [
        "ImportFrom"
      ],
      "trap": "A slash belongs in a file path. A dot separates names in a Python import.",
      "reference": "https://docs.python.org/3/tutorial/modules.html#packages"
    },
    {
      "key": "seat-public",
      "title": "Give callers one place to look",
      "needs": [
        90,
        173
      ],
      "story": "Let a desk ask seatkit for an answer without knowing which file does the work.",
      "why": "When Python opens a package, it runs __init__.py. A name you import there belongs to the package too. You can move the work to a different file later and keep the same name for callers.",
      "everyday": "A hotel has a front desk. Guests ask for towels there even if the hotel moves its laundry room to a different floor.",
      "tip": "One dot at the front of .counts means start in this package. The same line in a standalone file has no parent package to start from.",
      "idea": "You know where `counts.py` lives. A person using your tool shouldn’t need to know. In `__init__.py`, bring the useful name forward with `from .counts import openings`. The caller can then write `seatkit.openings(...)`.",
      "demo": [
        [
          "from pathlib import Path\np = Path(\"pantry\")\np.mkdir(exist_ok=True)",
          "Make room",
          "These first lines let the example run in a fresh folder."
        ],
        [
          "(p / \"stock.py\").write_text(\"def double(n):\\n    return n * 2\")",
          "Keep the work inside",
          "The calculation lives in stock.py."
        ],
        [
          "(p / \"__init__.py\").write_text(\"from .stock import double\")",
          "Offer one name",
          "The leading dot starts beside __init__.py. The imported name double becomes part of pantry."
        ],
        [
          "import pantry\nprint(pantry.double(3))",
          "Use the short route",
          "The caller only knows the package name and the useful operation."
        ]
      ],
      "output": "6",
      "change": [
        "pantry.double(3)",
        "pantry.double(7)",
        "14",
        "The caller asks for twice seven without opening stock.py."
      ],
      "predict": [
        "from pathlib import Path\np = Path(\"desk\")\np.mkdir(exist_ok=True)\n(p / \"sign.py\").write_text(\"label = 'Ready'\")\n(p / \"__init__.py\").write_text(\"from .sign import label\")\nimport desk\nprint(desk.label)",
        "Ready",
        "Follow label from sign.py through the line in __init__.py."
      ],
      "job": "Edit `seatkit/__init__.py` so that `import seatkit` gives the desk `seatkit.openings`. Use the existing function from counts.py. Keep the import quiet. The lab opens the folder as a package for you.",
      "starter": "# Bring the shared rule here.",
      "hint": "Inside the package, start the file name with a single dot. Import the function by its original name.",
      "checks": [
        {
          "call": "seatkit.openings(7, 2)",
          "want": 5,
          "verify": "from seatkit import counts\nassert seatkit.openings is counts.openings, \"Bring forward the original function.\""
        },
        {
          "call": "seatkit.openings(10, 10)",
          "want": 0
        },
        {
          "call": "seatkit.openings(2, -1)",
          "want": null,
          "raises": "ValueError"
        }
      ],
      "file": "seatkit/__init__.py",
      "extras": {
        "seatkit/counts.py": "def openings(seats, used):\n    if seats < 0 or used < 0 or used > seats:\n        raise ValueError(\"Check seats\")\n    return seats - used"
      },
      "from": {
        "seatkit/counts.py": 172
      },
      "uses": [
        "ImportFrom"
      ],
      "trap": "Each package has its own __init__.py. Avoid a leading dot in the desk outside the package.",
      "reference": "https://docs.python.org/3/tutorial/modules.html#intra-package-references"
    },
    {
      "key": "multi-program",
      "title": "Organize a program across several files",
      "needs": [
        87,
        88,
        89,
        90,
        94,
        172,
        173,
        174
      ],
      "story": "Connect a package, a display module and a starting file so the wording can change without touching the calculation.",
      "idea": "A growing desk has three different reasons to change. The booking rule might change, the printed message might change or someone might add a new way to start the program. Give those jobs separate files.",
      "why": "Let `desk.py` import the calculation from the package and the wording from a display module. The lower-level files never need to import the desk. This direction prevents a circle where each file waits for the other to finish loading.",
      "everyday": "A restaurant manager asks the kitchen for the meal and the cashier for the receipt. The kitchen can change a recipe without needing to know how receipts are printed.",
      "tip": "Sketch one arrow for each import. Trace a request from entry point to rule to display. If you get back to your starting file, find a shared job you can move out.",
      "demo": [
        [
          "from pathlib import Path\nPath(\"words.py\").write_text('def describe(n):\\n    return f\"Open {n}\"', encoding=\"utf-8\")",
          "Prepare a separate file",
          "The practice program writes a tiny formatting module. The backslash and n start its indented return line."
        ],
        [
          "from words import describe\n\ndef openings(total, used):\n    return total - used",
          "Keep jobs separate",
          "The imported function knows the wording. The counting rule can work without any display code."
        ],
        [
          "def show(total, used):\n    return describe(openings(total, used))\n\nprint(show(8, 3))",
          "Connect the results",
          "The entry file controls the order. It hands the count to the formatter and prints the reply."
        ]
      ],
      "output": "Open 5",
      "change": [
        "Open {n}",
        "Available {n}",
        "Available 5",
        "The wording changed in words.py. The subtraction and the order of the calls stayed the same."
      ],
      "predict": [
        "def caption(n):\n    return f\"Seats {n}\"\ndef free(total, used):\n    return total - used\nprint(caption(free(9, 2)))",
        "Seats 7",
        "The counting rule runs first. Which function turns its answer into a message?"
      ],
      "job": "Use your existing `seatkit` package. In `reports.py` write `caption(name, count)` returning a line like `Blue has 5 open`. In `desk.py` import `caption` from `reports` and `openings` from `seatkit`. Write `show(name, seats, used)` to combine them. Leave imports quiet and keep helpers independent of desk.py.",
      "starter": "def show(name, seats, used):\n    return seats - used",
      "hint": "Start with the message function. Import both helpers by their public names and pass the result of openings into caption.",
      "checks": [
        {
          "call": "show(\"Blue\", 8, 3)",
          "want": "Blue has 5 open",
          "verify": "import seatkit, reports\nassert caption is reports.caption and openings is seatkit.openings, \"Import the two public helpers in desk.py.\"\nassert reports.caption(\"West\",4)==\"West has 4 open\"\nimport ast\nfor file in [\"reports.py\",\"seatkit/counts.py\",\"seatkit/__init__.py\"]:\n    for node in ast.walk(ast.parse(open(file).read())):\n        if isinstance(node,ast.Import):assert not any(n.name==\"desk\" for n in node.names), \"Keep the imports one way.\"\n        if isinstance(node,ast.ImportFrom):assert node.module!=\"desk\", \"The helpers must work without desk.py.\"\nshow.__globals__[\"openings\"]=lambda seats,used:13\nshow.__globals__[\"caption\"]=lambda name,n:name+\"-\"+str(n)\nassert show(\"East\",7,4)==\"East-13\",\"Both parts of the job must use the helpers.\""
        },
        {
          "call": "show(\"West\", 3, 3)",
          "want": "West has 0 open"
        },
        {
          "call": "show(\"Day\", 2, 3)",
          "want": null,
          "raises": "ValueError"
        },
        {
          "call": "show(\"Day\", 12, 0)",
          "want": "Day has 12 open"
        }
      ],
      "reference": "https://docs.python.org/3/tutorial/modules.html#packages",
      "file": "desk.py",
      "extras": {
        "reports.py": "def caption(name, count):\n    return name"
      },
      "context": {
        "seatkit/counts.py": 174,
        "seatkit/__init__.py": 174
      },
      "uses": [
        "ImportFrom",
        "call:openings",
        "call:caption"
      ],
      "trap": "Importing the desk back into a helper can make the same program behave differently depending on which file you start."
    },
    {
      "key": "seat-guide",
      "title": "Write an example Python can check",
      "needs": [
        82,
        86,
        172,
        174,
        175
      ],
      "story": "Show another programmer how to use the rule and catch a wrong example.",
      "why": "A short explanation tells a caller what to expect. A concrete call shows which number comes first. A tool called doctest runs the lines after >>> and compares what happens with the answers underneath.",
      "everyday": "A box of pancake mix gives a recipe and tells you how many pancakes it makes. If the recipe changes, you want to catch an old promise still printed on the box.",
      "tip": "Write the answer as Python would display it. A number goes on its own line with the same indentation as the example above it.",
      "idea": "A docstring is a note inside a function. Put it first, between three quotes on each side. You can include a tiny example with `>>>` before the call and its expected answer below. Python can run that example every time your rule changes.",
      "demo": [
        [
          "import doctest\ndef pairs(boxes):",
          "A rule worth explaining",
          "One box holds a pair. doctest checks examples inside the rule’s note."
        ],
        [
          "    \"\"\"Count the items.\n\n    >>> pairs(3)\n    6\n    \"\"\"",
          "Show one case",
          "The triple quotes keep the example and explanation together as text. You can read it with pairs.__doc__. Three pairs should make six items."
        ],
        [
          "    return boxes * 2",
          "Do the work",
          "The line after the note holds the actual calculation."
        ],
        [
          "doctest.run_docstring_examples(pairs, globals())\nprint(pairs(4))",
          "Check, then use",
          "The tool finds pairs among the names in globals(). Correct examples stay quiet. A mismatch produces a report. The separate call prints eight."
        ]
      ],
      "output": "8",
      "change": [
        "pairs(4)",
        "pairs(1)",
        "2",
        "Only the call after the test changes. The example in the note still checks three boxes."
      ],
      "predict": [
        "def fee(n):\n    \"\"\"Charge two per item.\"\"\"\n    return n * 2\nprint(fee.__doc__)\nprint(fee(3))",
        "Charge two per item.\n6",
        "Read the first line of the note, then calculate the charge for three items."
      ],
      "job": "Add a docstring to `openings`. Explain how free seats are counted and mention `ValueError`. Include two working `>>> openings(...)` examples, one for a room with space and one for a full room. Keep the function working. Run tests checks the examples inside your note.",
      "starter": "def openings(seats, used):\n    if seats < 0 or used < 0 or used > seats:\n        raise ValueError(\"Check seats\")\n    return seats - used",
      "hint": "Put the note before the first if. Give each call its own answer on the next line. Choose one answer above zero and one exactly zero.",
      "checks": [
        {
          "call": "openings(8, 3)",
          "want": 5,
          "observation": "What the function should still return",
          "verify": "import ast, doctest\ndoc=openings.__doc__ or ''\nassert 'ValueError' in doc and len(doc.split('>>>')[0].strip())>=20,'Describe the answer and name the error in the first part of your note.'\nexamples=doctest.DocTestParser().get_examples(doc)\nvalues=[]\nfor ex in examples:\n    node=ast.parse(ex.source, mode='eval').body\n    if not isinstance(node,ast.Call) or getattr(node.func,'id','')!='openings':continue\n    values.append(int(ex.want.strip()))\nassert 0 in values and any(n>0 for n in values),'Show a full room and one that has free seats.'\nrunner=doctest.DocTestRunner()\nrunner.run(doctest.DocTestParser().get_doctest(doc,globals(),'openings','counts.py',0))\nassert not runner.failures, 'At least one answer in the note differs from the real call.'\nevidence=f'{len(values)} examples in your note matched the working function.'"
        },
        {
          "call": "openings(6, 6)",
          "want": 0
        },
        {
          "call": "openings(3, 4)",
          "want": null,
          "raises": "ValueError"
        },
        {
          "call": "openings(-2, -3)",
          "want": null,
          "raises": "ValueError"
        }
      ],
      "file": "seatkit/counts.py",
      "from": {
        "seatkit/counts.py": 172
      },
      "reference": "https://docs.python.org/3/library/doctest.html",
      "trap": "The >>> prompt belongs inside the note. Python treats it as an error if you type it in front of an ordinary line of code.",
      "practice": "Run the example. Change `pairs(4)` to `pairs(1)` and predict the new answer. Now try changing the 6 in the note to 7. Read the two answers in the report, then put 6 back."
    },
    {
      "key": "package-label",
      "title": "Read the label on a project",
      "needs": [
        64,
        72,
        174
      ],
      "story": "Tell which package you have without running its code.",
      "why": "The project’s label has a name people install and a version that identifies the release. Keeping this information in a plain text file lets other programs read the label without loading your functions.",
      "everyday": "A parcel has a shipping label outside and an item inside. The label might say Kitchen Tools. The item you reach for inside is a whisk.",
      "tip": "For this project the name on the label is stacku-seatkit. The Python name after import is seatkit. Look for each in its own place.",
      "idea": "A file called `pyproject.toml` describes a Python project. TOML is a way to write settings as readable text. A heading like `[project]` groups the lines below it. Python’s `tomllib.loads` turns that text into the dictionaries you already know.",
      "demo": [
        [
          "import tomllib\nfrom pathlib import Path\npath = Path(\"pyproject.toml\")",
          "Choose the label",
          "tomllib comes with Python 3.11 and later. Path points to a file you can open after the run."
        ],
        [
          "path.write_text('[project]\\nname = \"mixkit\"\\nversion = \"1.2.0\"\\n')",
          "Write the settings",
          "The outer quotes build a Python string. The double quotes inside it belong to the TOML file. Each backslash and n starts a new line."
        ],
        [
          "settings = tomllib.loads(path.read_text())\nlabel = settings[\"project\"]",
          "Read a section",
          "The heading becomes the key project. Its value is another dictionary with name and version."
        ],
        [
          "print(label[\"name\"], label[\"version\"])",
          "Read two entries",
          "The version stays text so that 1.2.0 keeps both dots."
        ]
      ],
      "output": "mixkit 1.2.0",
      "change": [
        "1.2.0",
        "1.3.0",
        "mixkit 1.3.0",
        "A new release can have the same project name. Only the version changed."
      ],
      "predict": [
        "import tomllib\ntext = '[project]\\nname = \"labels\"\\nversion = \"2.0.1\"'\nprint(tomllib.loads(text)[\"project\"][\"version\"])",
        "2.0.1",
        "Find the project section first, then read the version as text."
      ],
      "job": "Write `label(path)` to read the TOML file at the given path. Return its project name, a single space and its version. The file can also have other sections. Read the two entries under `[project]`.",
      "starter": "from pathlib import Path\nimport tomllib\n\ndef label(path):\n    pass",
      "hint": "Read the file as text. Ask tomllib.loads to turn that text into a dictionary. Open its project entry before looking for name and version.",
      "checks": [
        {
          "call": "label(\"pyproject.toml\")",
          "want": "stacku-seatkit 1.0.0",
          "files": {
            "pyproject.toml": "[build-system]\nrequires = [\"setuptools>=68\"]\nbuild-backend = \"setuptools.build_meta\"\n\n[project]\nname = \"stacku-seatkit\"\nversion = \"1.0.0\"\nrequires-python = \">=3.11\"\n"
          }
        },
        {
          "call": "label(\"other.toml\")",
          "want": "box-tools 2.0.4",
          "files": {
            "other.toml": "[tool]\nname = \"sample\"\n[project]\nversion = \"2.0.4\"\nname = \"box-tools\""
          }
        },
        {
          "call": "label(\"draft.toml\")",
          "want": "lunch 0.1.0",
          "files": {
            "draft.toml": "[project]\nname='lunch'\nversion='0.1.0'"
          }
        }
      ],
      "uses": [
        "call:loads"
      ],
      "reference": "https://docs.python.org/3/library/tomllib.html",
      "trap": "Inside Python, a string can use one pair of single quotes. In the TOML file, quote each text value. Leave the heading in square brackets."
    },
    {
      "key": "isolate-project",
      "title": "Give a project its own Python environment",
      "needs": [
        42,
        44,
        65,
        97,
        175,
        177
      ],
      "story": "Create a separate home for one project’s packages and choose the Python inside it.",
      "idea": "Two projects might need different releases of the same library. A virtual environment is a folder with a Python launcher and its own place for installed packages. Choose that copy of Python when you work on this project.",
      "why": "From a new project folder run `py -3 -m venv .venv` on Windows or `python3 -m venv .venv` on macOS or Linux. The command creates the folder. Use the Python inside it for this project. The browser checks the steps without creating an environment on your device.",
      "everyday": "Give each team a toolbox. Changing what goes into one box leaves the tools chosen by the other team alone.",
      "tip": "After creation, try `.\\.venv\\Scripts\\python.exe --version` on Windows or `.venv/bin/python --version` on macOS or Linux. Using this path works without activating the environment.",
      "demo": [
        [
          "import sys\nimport subprocess\nfolder = \"desk_env\"",
          "Choose a place",
          "The new environment lives in a folder of its own. Keep your project files beside it."
        ],
        [
          "command = [sys.executable, \"-m\", \"venv\", folder]",
          "Describe the command",
          "Start this copy of Python. The -m option runs a module as a program. venv needs the folder to create."
        ],
        [
          "reply = subprocess.run(command, check=True)\nprint(folder, reply.returncode)",
          "Check for success",
          "On desktop this builds an environment. The browser checks the command only. A successful command reports zero."
        ]
      ],
      "output": "desk_env 0",
      "change": [
        "\"desk_env\"",
        "\"second_env\"",
        "second_env 0",
        "A different folder name gives the second project a separate home. Both setup commands can succeed."
      ],
      "predict": [
        "command = [\"python\", \"-m\", \"venv\", \"trip_env\"]\nprint(command[-1])",
        "trip_env",
        "Read the final argument. It names the environment folder."
      ],
      "job": "Complete `prepare(folder)`. Use `subprocess.run` with `sys.executable`, `-m`, `venv` and that folder as four separate arguments in a list. Use `check=True` and return the successful command’s numeric exit code. The lab checks the command without creating folders on your device.",
      "starter": "import subprocess\nimport sys\n\ndef prepare(folder):\n    return 0",
      "hint": "Keep the entire folder name as the last word, even when it has a space. Read .returncode after the call.",
      "checks": [
        {
          "call": "prepare(\"desk_env\")",
          "want": 0,
          "verify": "assert _desk[\"commands\"]==[[sys.executable,\"-m\",\"venv\",\"desk_env\"]], \"Create the named environment just once.\""
        },
        {
          "call": "prepare(\"trip env\")",
          "want": 0,
          "verify": "assert _desk[\"commands\"]==[[sys.executable,\"-m\",\"venv\",\"trip env\"]], \"Create the named environment just once.\""
        },
        {
          "call": "prepare(\".venv\")",
          "want": 0,
          "verify": "assert _desk[\"commands\"]==[[sys.executable,\"-m\",\"venv\",\".venv\"]], \"Create the named environment just once.\""
        }
      ],
      "reference": "https://docs.python.org/3/library/venv.html",
      "desktop": "venv",
      "uses": [
        "call:run"
      ],
      "trap": "Creating a virtual environment leaves the current interpreter running. Select the new folder’s Python for your next command."
    },
    {
      "key": "get-package",
      "title": "Install and use an outside package",
      "needs": [
        72,
        97,
        177,
        178
      ],
      "story": "Install a real external library from a bundled wheel and use it to write a project setting.",
      "idea": "Python can read a TOML settings file with `tomllib`. To write one, this project uses Tomli-W, a library published separately from Python. A package manager such as pip installs the library where your project’s interpreter can find it.",
      "why": "Use your environment’s Python with `-m pip install`. `--no-index` prevents an online search and `--find-links .` points pip at this folder. The browser checks the command and loads the real bundled wheel with its classroom installer. On your computer the same file runs pip.",
      "everyday": "A camera comes with a lens. When a job needs a different lens, you add one that fits that camera and check the result by taking a picture.",
      "tip": "In the desktop exercise extract the ZIP, create .venv in that folder and use the environment’s Python to run practice.py. Try the import in that same environment.",
      "demo": [
        [
          "import subprocess\nimport sys\ncommand = [sys.executable, \"-m\", \"pip\", \"install\",\n           \"--no-index\", \"--find-links\", \".\", \"tomli-w==1.2.0\"]",
          "Choose a package",
          "Use the project’s interpreter for pip. The double equals sign selects one version. The dot means the current folder."
        ],
        [
          "subprocess.run(command, capture_output=True, check=True)\nimport tomli_w",
          "Install before importing",
          "The course includes the wheel, a ready-to-install archive. The distribution name uses a dash. Python’s import uses an underscore."
        ],
        [
          "text = tomli_w.dumps({\"desks\": 2})\nprint(text.strip())",
          "Use the installed code",
          "dumps turns a dictionary into TOML text. strip removes the last newline for this short display."
        ]
      ],
      "output": "desks = 2",
      "change": [
        "\"desks\": 2",
        "\"desks\": 5",
        "desks = 5",
        "The installed writer stays the same. A different value in the dictionary changes the settings text."
      ],
      "predict": [
        "requirement = \"tomli-w==1.2.0\"\nprint(requirement.split(\"==\")[1])",
        "1.2.0",
        "The text after the two equals signs identifies one exact version."
      ],
      "job": "Install `tomli-w==1.2.0` from the bundled wheel. Keep `check=True`. Use `--no-index`, `--find-links` and `.` before the package name. Then import `tomli_w`. Finish `setting(key, value)` so it uses the installed writer to return one TOML setting as text with the final newline removed.",
      "starter": "import subprocess\nimport sys\ncommand = [sys.executable, \"-m\", \"pip\", \"install\"]\nsubprocess.run(command, capture_output=True, check=True)\n\ndef setting(key, value):\n    return \"\"",
      "hint": "Pass a dictionary with the supplied key and value to tomli_w.dumps. Strip the extra newline from the answer.",
      "checks": [
        {
          "call": "setting(\"seats\", 4)",
          "want": "seats = 4",
          "verify": "assert _desk.get(\"installed\")==\"1.2.0\" and len(_desk[\"commands\"])==1, \"Install the provided package once.\"\nimport tomli_w\nassert tomli_w.__file__ and setting(\"age\", 7)==\"age = 7\", \"Use the writer for every key.\"\nevidence=\"Imported Tomli-W \"+_desk[\"installed\"]+\" from the private practice folder.\""
        },
        {
          "call": "setting(\"tables\", 0)",
          "want": "tables = 0",
          "verify": "assert _desk.get(\"installed\")==\"1.2.0\" and len(_desk[\"commands\"])==1, \"Install the provided package once.\"\nimport tomli_w\nassert tomli_w.__file__ and setting(\"age\", 7)==\"age = 7\", \"Use the writer for every key.\"\nevidence=\"Imported Tomli-W \"+_desk[\"installed\"]+\" from the private practice folder.\""
        },
        {
          "call": "setting(\"van_count\", 12)",
          "want": "van_count = 12",
          "verify": "assert _desk.get(\"installed\")==\"1.2.0\" and len(_desk[\"commands\"])==1, \"Install the provided package once.\"\nimport tomli_w\nassert tomli_w.__file__ and setting(\"age\", 7)==\"age = 7\", \"Use the writer for every key.\"\nevidence=\"Imported Tomli-W \"+_desk[\"installed\"]+\" from the private practice folder.\""
        }
      ],
      "reference": "https://packaging.python.org/en/latest/tutorials/installing-packages/",
      "desktop": "pip",
      "uses": [
        "call:run",
        "call:dumps"
      ],
      "trap": "If pip reports success but the import fails, check which Python ran pip. The install and the program need to use the same environment."
    },
    {
      "key": "pin-version",
      "title": "Record the package version that worked",
      "needs": [
        66,
        70,
        84,
        178,
        179
      ],
      "story": "Check the installed release and write a requirements file another environment can use.",
      "idea": "A new computer may install a different version of a library and behave differently. A version pin records the exact release your project used. Save it in a requirements file so the next person can reproduce your choice.",
      "why": "`version(name)` reads the installed package metadata. A line with `==` requests exactly that release. If a package is absent, `PackageNotFoundError` tells you to install or check it before writing down a version.",
      "everyday": "Write down the exact refill number after you find one that fits the printer. Next month you can order the same refill without trying every size again.",
      "tip": "In a fresh environment install from the file with `python -m pip install --no-index --find-links . -r requirements.txt`. To update, try a newer release separately, rerun tests and change the pin only after the results agree.",
      "demo": [
        [
          "from importlib.metadata import version\nfrom pathlib import Path\nname = \"tomli-w\"",
          "Ask the installed distribution",
          "The environment already holds the package you just tried. Use its installation name here."
        ],
        [
          "number = version(name)\nline = name + \"==\" + number",
          "Record what worked",
          "Look up the installed version, then join the name and number with two equals signs."
        ],
        [
          "Path(\"requirements.txt\").write_text(line + \"\\n\", encoding=\"utf-8\")\nprint(line)",
          "Leave a repeatable instruction",
          "A requirements file contains one request per line. Another environment can use this line to install the same release."
        ]
      ],
      "output": "tomli-w==1.2.0",
      "change": [
        "print(line)",
        "print(number)",
        "1.2.0",
        "The file still has a complete requirement. The screen now shows just the installed version number."
      ],
      "predict": [
        "name = \"desk\"\nnumber = \"2.1\"\nprint(name + \"==\" + number)",
        "desk==2.1",
        "Keep the installation name and both equals signs before the version."
      ],
      "job": "Write `record(name)`. Look up the installed version, save one `name==version` line in `requirements.txt` in UTF-8 and return that line without its newline. For a missing package return `Missing` without creating a file. The lab supplies Tomli-W and tries another package too.",
      "starter": "from importlib.metadata import version, PackageNotFoundError\nfrom pathlib import Path\n\ndef record(name):\n    return version(name)",
      "hint": "Look up the version inside try. Return early on PackageNotFoundError. Build the line from the supplied name and the answer you just read.",
      "checks": [
        {
          "call": "record(\"tomli-w\")",
          "want": "tomli-w==1.2.0",
          "verify": "from pathlib import Path\nassert Path(\"requirements.txt\").read_text(encoding=\"utf-8\").splitlines()==[result], \"Save just that one pinned requirement.\""
        },
        {
          "call": "record(\"desk-tools\")",
          "want": "desk-tools==2.3.1",
          "label": "A different practice library is installed at version 2.3.1.",
          "before": "from pathlib import Path\nmeta=Path(\"desk_tools-2.3.1.dist-info\")\nmeta.mkdir()\n(meta/\"METADATA\").write_text(\"Metadata-Version: 2.1\\nName: desk-tools\\nVersion: 2.3.1\\n\",encoding=\"utf-8\")",
          "verify": "from pathlib import Path\nassert Path(\"requirements.txt\").read_text(encoding=\"utf-8\").splitlines()==[result], \"Save just that one pinned requirement.\""
        },
        {
          "call": "record(\"no-such-practice-tool\")",
          "want": "Missing",
          "verify": "from pathlib import Path\nassert not Path(\"requirements.txt\").exists(), \"Do not write a requirement for a missing package.\""
        }
      ],
      "reference": "https://docs.python.org/3/library/importlib.metadata.html#distribution-versions",
      "desktop": "installed",
      "uses": [
        "call:version",
        "Try"
      ],
      "trap": "A pin records one dependency. Keep track of other packages your project actually needs too. This exercise uses one library with no further dependencies."
    },
    {
      "key": "package-python",
      "title": "Check the Python version first",
      "needs": [
        50,
        52,
        84,
        177,
        180
      ],
      "story": "Warn a person whose copy of Python is too old to use your tool.",
      "why": "The two parts answer different questions. Compare the first numbers first. If they match, compare the second numbers as whole numbers. A pair of numbers follows that order automatically in Python.",
      "everyday": "Apartment 3 on floor 11 is above apartment 3 on floor 9. Reading a floor number as a single character would give you the wrong order.",
      "tip": "After the example, try adding `import sys` and `print(sys.version_info[:2])`. The slice takes the first two numbers of the Python version running here. The number on the package names a separate release.",
      "idea": "A project can depend on features introduced in a particular Python release. The setting `requires-python = \">=3.11\"` means Python 3.11 or newer. Treat 3 and 11 as two whole numbers. Reading 3.11 as a decimal would make it seem older than 3.9.",
      "demo": [
        [
          "rule = \">=3.11\"\nparts = rule.removeprefix(\">=\").split(\".\")",
          "Separate the parts",
          "Remove the exact leading sign. The dot splits the remaining text into the strings 3 and 11."
        ],
        [
          "need = (int(parts[0]), int(parts[1]))",
          "Make a pair",
          "The parentheses and comma make a tuple. Each item is a whole number."
        ],
        [
          "current = (3, 9)\nprint(current >= need)",
          "Compare in order",
          "Both start with 3. Nine is smaller than eleven. A pair lets you compare the parts in the right order."
        ]
      ],
      "output": "False",
      "change": [
        "(3, 9)",
        "(3, 12)",
        "True",
        "The first numbers match and twelve is greater than eleven."
      ],
      "predict": [
        "need = (3, 9)\ncomputer = (3, 10)\nprint(computer >= need)",
        "True",
        "The first numbers match. Compare ten with nine, treating each as a whole number."
      ],
      "job": "Write `compatible(current, rule)` for a two-number Python version and a minimum requirement written like `>=3.11`. Return True when the supplied pair meets or exceeds the minimum. Compare whole numbers. The lab supplies only rules of the form `>=major.minor`.",
      "starter": "def compatible(current, rule):\n    pass",
      "hint": "Remove the two leading symbols. Split once at the dot and convert both pieces to integers before comparing the pairs.",
      "checks": [
        {
          "call": "compatible((3, 9), \">=3.11\")",
          "want": false
        },
        {
          "call": "compatible((3, 11), \">=3.11\")",
          "want": true
        },
        {
          "call": "compatible((3, 12), \">=3.8\")",
          "want": true
        },
        {
          "call": "compatible((4, 0), \">=3.12\")",
          "want": true
        },
        {
          "call": "compatible((3, 13), \">=4.0\")",
          "want": false
        }
      ],
      "reference": "https://docs.python.org/3/library/sys.html#sys.version_info",
      "trap": "This helper handles one simple rule. Real installers also understand upper limits, exclusions and other combinations. Leave those to the installer."
    },
    {
      "key": "seat-build",
      "title": "Build an installable file",
      "needs": [
        174,
        176,
        177,
        181
      ],
      "story": "Give the next desk one file that an installer can open.",
      "why": "A copied folder might include someone’s notes or miss one of the files the code needs. A build selects the files needed to run the package and adds instructions about its name, version and Python requirement.",
      "everyday": "Think of a boxed shelf kit. The boards alone are hard to deliver. Pack the right parts together and add a label so someone else can tell whether it fits.",
      "tip": "Open each file using the buttons above the editor. You only need to edit pyproject.toml here. Leave the supplied build-system settings in place.",
      "idea": "A wheel is an installable Python package saved as a `.whl` file. A build takes your source files and the label in `pyproject.toml` and makes the wheel. On this phone Run tests does the build locally. You’ll inspect the file before you publish it.",
      "demo": [
        [
          "import tomllib\nsettings = '[project]\\nname = \"box-tools\"\\nversion = \"1.0.0\"\\nrequires-python = \">=3.11\"'",
          "The project section",
          "Write the release number in version and the minimum Python version in requires-python. The separate build-system section in your challenge tells ordinary build tools how to make a wheel."
        ],
        [
          "p = tomllib.loads(settings)[\"project\"]\nname = p[\"name\"].replace(\"-\", \"_\")",
          "Read the label",
          "The project uses a dash. The filename uses an underscore here so dashes can separate parts of the filename."
        ],
        [
          "print(name + \"-\" + p[\"version\"] + \"-py3-none-any.whl\")",
          "Predict the file name",
          "This example only prints the name. The ending describes a pure Python wheel without a device-specific build. The minimum Python version still applies."
        ]
      ],
      "output": "box_tools-1.0.0-py3-none-any.whl",
      "change": [
        "1.0.0",
        "1.1.0",
        "box_tools-1.1.0-py3-none-any.whl",
        "A new version gets a different filename. That lets you keep the earlier one."
      ],
      "predict": [
        "import tomllib\ntext = '[project]\\nversion = \"2.1.0\"\\nrequires-python = \">=3.11\"'\nprint(tomllib.loads(text)[\"project\"][\"version\"])",
        "2.1.0",
        "Choose the release number belonging to the project."
      ],
      "job": "Correct the `[project]` settings in `pyproject.toml`. Use the name `stacku-seatkit`, version `1.0.0` and Python requirement `>=3.11`. Keep both Python files. Run tests builds a real wheel, installs it in a fresh folder and checks the installed rule. Passing saves this build for the next lesson.",
      "starter": "[build-system]\nrequires = [\"setuptools>=68\"]\nbuild-backend = \"setuptools.build_meta\"\n\n[project]\nname = \"draft\"\nversion = \"0.1.0\"\nrequires-python = \">=3.9\"\n",
      "hint": "Only edit the three quoted values under [project]. Keep the dash in the project name and both dots in the version.",
      "checks": [
        {
          "call": "seatkit.openings(8, 5)",
          "want": 3,
          "observation": "Answer from the installed copy",
          "verify": "import importlib.metadata\nassert importlib.metadata.version('stacku-seatkit')=='1.0.0'\nevidence='The installed package returned 3 open seats for a room with 8 seats and 5 in use.'"
        },
        {
          "call": "seatkit.openings(0, 0)",
          "want": 0
        },
        {
          "call": "seatkit.openings(2, 3)",
          "want": null,
          "raises": "ValueError"
        },
        {
          "call": "seatkit.openings(2, -1)",
          "want": null,
          "raises": "ValueError"
        }
      ],
      "wheel": {
        "mode": "build",
        "module": "seatkit",
        "version": "1.0.0"
      },
      "file": "pyproject.toml",
      "extras": {
        "seatkit/__init__.py": "from .counts import openings",
        "seatkit/counts.py": "def openings(seats, used):\n    \"\"\"Return free seats. Raise ValueError for impossible counts.\n\n    >>> openings(8, 3)\n    5\n    >>> openings(4, 4)\n    0\n    \"\"\"\n    if seats < 0 or used < 0 or used > seats:\n        raise ValueError(\"Check seats\")\n    return seats - used"
      },
      "from": {
        "seatkit/__init__.py": 174,
        "seatkit/counts.py": 176
      },
      "trap": "The lab builds small packages using the Python standard library. A project containing native code or downloaded dependencies needs a different build environment."
    },
    {
      "key": "wheel-inspect",
      "title": "Look inside the wheel",
      "needs": [
        68,
        74,
        182
      ],
      "story": "Catch a missing piece before anyone else tries your package.",
      "why": "A wheel uses the ZIP format. Read its list of names before trying to run anything. Your package folder holds the code. A second folder ending in .dist-info holds the release details and a list of files called RECORD.",
      "everyday": "Before sealing a moving box, compare what’s inside with the packing list. A handwritten label saying Kitchen doesn’t prove the box contains the kettle.",
      "tip": "The lab gives you wheel_bytes, the actual contents of the file you built. Keep it as bytes. Decoding the entire ZIP archive as ordinary text will fail.",
      "idea": "A file can hold words or raw pieces of data called bytes. `BytesIO` lets Python read bytes already in memory as if you had opened a file. Pass that to `ZipFile`, then use `namelist()` to see what got packed.",
      "demo": [
        [
          "from io import BytesIO\nfrom zipfile import ZipFile\nbox = BytesIO()",
          "Start a tiny archive",
          "The example makes a practice archive in memory. Your challenge starts with a finished wheel."
        ],
        [
          "with ZipFile(box, \"w\") as archive:\n    archive.writestr(\"tools/counts.py\", \"size = 2\")",
          "Pack one item",
          "The w opens the archive for writing. writestr adds the text under a chosen name. Leaving the block closes the archive."
        ],
        [
          "with ZipFile(BytesIO(box.getvalue())) as archive:\n    names = archive.namelist()",
          "Open a copy",
          "getvalue hands back bytes. The new BytesIO lets ZipFile read them without needing a download."
        ],
        [
          "print(\"tools/counts.py\" in names)",
          "Look for a file",
          "Use the full path inside the archive, including the folder. A file can be present even if a search using its short name fails."
        ]
      ],
      "output": "True",
      "change": [
        "print(\"tools/counts.py\"",
        "print(\"tools/missing.py\"",
        "False",
        "The archive only holds counts.py. Asking for another name leaves it unchanged."
      ],
      "predict": [
        "names = [\"toy/data.py\", \"toy-1.0.0.dist-info/RECORD\"]\nprint(\"RECORD\" in names)",
        "False",
        "Membership checks the entire name. The folder is part of the saved path."
      ],
      "job": "Write `contains(data, name)` to check if an exact path is packed in a wheel. The lab passes your saved build as `wheel_bytes` and also tries another ZIP file. Return True or False. Check complete paths, including the folder.",
      "starter": "from io import BytesIO\nfrom zipfile import ZipFile\n\ndef contains(data, name):\n    pass",
      "hint": "Open ZipFile around BytesIO(data). Ask whether name is in the list returned by namelist().",
      "checks": [
        {
          "call": "contains(wheel_bytes, \"seatkit/counts.py\")",
          "want": true
        },
        {
          "call": "contains(wheel_bytes, \"counts.py\")",
          "want": false
        },
        {
          "call": "contains(wheel_bytes, \"seatkit/__init__.py\")",
          "want": true
        },
        {
          "call": "contains(wheel_bytes, \"stacku_seatkit-1.0.0.dist-info/RECORD\")",
          "want": true,
          "verify": "evidence=\"The wheel contains both Python files and its RECORD packing list.\""
        },
        {
          "call": "contains(wheel_bytes, \"pyproject.toml\")",
          "want": false
        },
        {
          "call": "contains(other, \"item.txt\")",
          "want": true,
          "before": "from io import BytesIO\nfrom zipfile import ZipFile\nb=BytesIO()\nwith ZipFile(b,\"w\") as archive:archive.writestr(\"item.txt\",\"book\")\nother=b.getvalue()"
        }
      ],
      "wheel": {
        "mode": "install",
        "module": "seatkit",
        "version": "1.0.0",
        "preview": true
      },
      "uses": [
        "call:ZipFile",
        "call:namelist"
      ],
      "reference": "https://packaging.python.org/en/latest/specifications/binary-distribution-format/",
      "trap": "A list of names only tells you what is present. The next step is to check what the installed code actually does."
    },
    {
      "key": "seat-publish",
      "title": "Publish a tested copy privately",
      "needs": [
        82,
        86,
        126,
        182,
        183
      ],
      "story": "Stop a broken release from reaching the second desk.",
      "why": "A build creates a file. Publishing puts one tested version in a place other programs can find. If the checks fail, the file stays unpublished. Here that place is the private library under Projects in your StackUversity account.",
      "everyday": "A bakery prepares a sample tray before taking orders. Check the quantity and what happens when someone asks for more than the tray contains. One good serving doesn’t prove the whole process works.",
      "tip": "Try one normal room, one exactly full room and one impossible room. Your checks must refuse a broken calculator even if it answers the first question correctly.",
      "idea": "A release check is a short test you run against a finished package. Give the test a function to try. A correct function should pass quietly. A wrong answer should trigger `AssertionError`. Run tests will publish the exact wheel from lesson 182 only if your checks work.",
      "demo": [
        [
          "def check(double):\n    assert double(3) == 6\n    if double(0) != 0:\n        raise AssertionError(\"Check zero\")",
          "Test two cases",
          "A failed assert raises AssertionError automatically. You can also raise that error yourself with an explanation if an unwanted result slips through."
        ],
        [
          "def twice(n):\n    return n * 2",
          "A candidate",
          "This is the version we are deciding whether to release."
        ],
        [
          "try:\n    check(twice)\n    print(\"Ready\")\nexcept AssertionError:\n    print(\"Hold\")",
          "Decide",
          "A failed assertion jumps straight to Hold. If every check passes, the function ends quietly and Ready appears."
        ]
      ],
      "output": "Ready",
      "change": [
        "return n * 2",
        "return 6",
        "Hold",
        "A fixed answer passes the first check and fails the second. It would have slipped past one test."
      ],
      "predict": [
        "def check(f):\n    assert f(1) == 3\n    assert f(2) == 6\ntry:\n    check(lambda n: n + 2)\n    print(\"Ready\")\nexcept AssertionError:\n    print(\"Hold\")",
        "Hold",
        "The first call returns three. The second returns four where six is needed."
      ],
      "job": "Write `check_release(openings)` to test the function you’re given. Assert that `openings(8, 3)` is 5 and `openings(4, 4)` is 0. Require `openings(2, 3)` to raise `ValueError`. Raise `AssertionError` if any check fails. A good copy returns None. Run tests tries your wheel and three broken copies before publishing privately.",
      "starter": "def check_release(openings):\n    pass",
      "hint": "After the two ordinary assertions, try the impossible call. Catch ValueError and return. If the call succeeds, raise AssertionError.",
      "checks": [
        {
          "call": "check_release(openings)",
          "want": null,
          "before": "from seatkit import openings",
          "observation": "A passing test finishes quietly",
          "label": "The lab installs the saved build and supplies its openings function."
        },
        {
          "call": "check_release(openings)",
          "want": null,
          "before": "from seatkit import openings as good\nopenings=lambda a,b: 0 if b==3 and a==8 else good(a,b)",
          "label": "A wrong answer for eight seats must fail.",
          "raises": "AssertionError"
        },
        {
          "call": "check_release(openings)",
          "want": null,
          "before": "from seatkit import openings as good\nopenings=lambda a,b: 1 if a==b else good(a,b)",
          "label": "A full room must report zero.",
          "raises": "AssertionError"
        },
        {
          "call": "check_release(openings)",
          "want": null,
          "before": "from seatkit import openings as good\nopenings=lambda a,b: a-b",
          "label": "An impossible count must raise ValueError.",
          "raises": "AssertionError"
        }
      ],
      "wheel": {
        "mode": "publish",
        "module": "seatkit",
        "version": "1.0.0",
        "promote": true
      },
      "file": "check_release.py",
      "trap": "Use the function passed to your test. Importing your own working copy inside the test would hide faults in the version being checked."
    },
    {
      "key": "seat-install",
      "title": "Use the published copy in a fresh project",
      "needs": [
        89,
        177,
        179,
        184
      ],
      "story": "Prove that a new desk can work without your original folder.",
      "why": "An install puts the package in a place where Python looks for imports. A clean folder lets you see whether the wheel works on its own. The version printed by the installed copy also tells you which release you’re trying.",
      "everyday": "Test a spare key at the front door with your usual keys left at home. That way you can be sure which key opened the door.",
      "tip": "The practice example writes a tiny label so you can try version() on its own. Run tests installs the real wheel and supplies the label automatically.",
      "idea": "A clean installation starts with none of your project files. The lab takes the wheel from your private library and installs it in a fresh Python folder. Use `import seatkit` to get the code. Use `version(\"stacku-seatkit\")` to ask which copy was installed.",
      "demo": [
        [
          "from pathlib import Path\nfrom tempfile import TemporaryDirectory\nfrom importlib.metadata import version\nimport sys",
          "Read a label",
          "version looks up a label by the name of the distribution, the thing you install. The other tools make a temporary example."
        ],
        [
          "v = \"1.2.0\"\nwith TemporaryDirectory() as folder:\n    label = Path(folder) / (\"counter-\" + v + \".dist-info\")\n    label.mkdir()",
          "A practice label",
          "The new folder disappears when the indented work ends. An installer puts the label in a folder ending in .dist-info."
        ],
        [
          "    (label / \"METADATA\").write_text(\"Name: counter\\nVersion: \" + v + \"\\n\")",
          "Describe this copy",
          "The text gives the name and version. The installer handles this in the challenge."
        ],
        [
          "    sys.path.insert(0, folder)\n    try:\n        print(version(\"counter\"))\n    finally:\n        sys.path.pop(0)",
          "Read it back",
          "sys.path lists the places Python searches. Put the practice folder first, read the label and remove that search entry even if the lookup fails."
        ]
      ],
      "output": "1.2.0",
      "change": [
        "\"1.2.0\"",
        "\"1.3.0\"",
        "1.3.0",
        "The new label describes a newer release. Each practice run starts in an empty folder."
      ],
      "predict": [
        "package = \"seatkit\"\nrelease = \"1.0.0\"\nprint(f\"{package} {release}\")",
        "seatkit 1.0.0",
        "The display combines the name, a space and the release number."
      ],
      "job": "In `desk.py`, import `seatkit` and `version` from `importlib.metadata`. Write `report(total, taken)` to return the installed version, a space and the number of free seats as one string. Look up `stacku-seatkit` and use `seatkit.openings`. Keep errors visible.",
      "starter": "def report(total, taken):\n    pass",
      "hint": "Use version with the project name in quotes. Put that result and the answer from the package into an f-string.",
      "checks": [
        {
          "call": "report(7, 2)",
          "want": "1.0.0 5"
        },
        {
          "call": "report(4, 4)",
          "want": "1.0.0 0"
        },
        {
          "call": "report(3, 5)",
          "want": null,
          "raises": "ValueError"
        },
        {
          "call": "report(12, 0)",
          "want": "1.0.0 12"
        },
        {
          "call": "report(8, 1)",
          "want": "1.0.0 9",
          "before": "import seatkit as installed\ninstalled.openings=lambda a,b:a+b",
          "verify": "assert result==\"1.0.0 9\", \"Use the installed calculation when it changes.\""
        }
      ],
      "file": "desk.py",
      "wheel": {
        "mode": "install",
        "module": "seatkit",
        "version": "1.0.0"
      },
      "uses": [
        "call:version",
        "call:openings"
      ],
      "reference": "https://docs.python.org/3/library/importlib.metadata.html#distribution-versions",
      "trap": "A printed release number typed by hand tells you what you expected to install. Ask the installer’s records for the version you actually got."
    },
    {
      "key": "seat-upgrade",
      "title": "Add a feature without breaking the desk",
      "needs": [
        37,
        174,
        182,
        184,
        185
      ],
      "story": "Answer whether a group will fit while older desks keep using openings.",
      "why": "A caller might rely on the old name, how many numbers it takes and which errors it reports. Keep that agreement. A new function can call the older one and make a separate decision without duplicating the arithmetic.",
      "everyday": "When a café adds a family meal, a customer should still be able to order a single sandwich by its old name.",
      "tip": "Change one file at a time. Put the new rule beside the old one, offer it in __init__.py and update the version in pyproject.toml. Run tests checks all three together.",
      "idea": "Here we use three version numbers. A repair can move 1.0.0 to 1.0.1. A new feature that keeps old calls working can move it to 1.1.0. A change that breaks how callers use it needs a new first number. Keep the old release so someone can go back.",
      "demo": [
        [
          "def remaining(total, used):\n    return total - used",
          "Keep the original",
          "A caller that needs the count can still ask for it."
        ],
        [
          "def enough(total, used, group):\n    if group < 1:\n        raise ValueError(\"Check group\")",
          "Check the new input",
          "A group must have at least one person. The new question introduces this extra rule."
        ],
        [
          "    return remaining(total, used) >= group",
          "Ask the original",
          "Reusing the old function keeps one place responsible for the count."
        ],
        [
          "print(remaining(6, 2), enough(6, 2, 4))",
          "Check both callers",
          "The first gets the number four. The second asks if four seats cover a group of four."
        ]
      ],
      "output": "4 True",
      "change": [
        "enough(6, 2, 4)",
        "enough(6, 2, 5)",
        "4 False",
        "The larger group won’t fit. The count is still four."
      ],
      "predict": [
        "def left(a,b):\n    return a - b\ndef fits(a,b,n):\n    return left(a,b) >= n\nprint(fits(7, 4, 3), left(7, 4))",
        "True 3",
        "An exact fit counts. The original function still returns a number."
      ],
      "job": "Publish `1.1.0` of `stacku-seatkit`. In counts.py add `fits(seats, used, group)` beside `openings`. Raise `ValueError` for a group below one. Use `openings` and return whether the whole group fits. In `__init__.py` import both names from `.counts`. Change the version in `pyproject.toml`. Keep 1.0.0 available.",
      "starter": "def openings(seats, used):\n    \"\"\"Return free seats. Raise ValueError for impossible counts.\n\n    >>> openings(8, 3)\n    5\n    >>> openings(4, 4)\n    0\n    \"\"\"\n    if seats < 0 or used < 0 or used > seats:\n        raise ValueError(\"Check seats\")\n    return seats - used",
      "hint": "Leave openings in place. Add a second function beneath it. Use a comma between the two names after import. Change only the version in the project label.",
      "checks": [
        {
          "call": "seatkit.fits(10, 6, 4)",
          "want": true,
          "observation": "Answer from the upgraded package",
          "verify": "from seatkit import counts\nassert seatkit.fits is counts.fits and seatkit.openings is counts.openings, \"Offer both functions in __init__.py.\"\ncounts.openings=lambda *args: 0\nassert seatkit.fits(10, 6, 4) is False, \"Ask openings for the count instead of copying its rule.\""
        },
        {
          "call": "seatkit.fits(7, 5, 3)",
          "want": false
        },
        {
          "call": "seatkit.openings(9, 2)",
          "want": 7
        },
        {
          "call": "seatkit.openings(3, 4)",
          "want": null,
          "raises": "ValueError"
        },
        {
          "call": "seatkit.fits(10, 3, 0)",
          "want": null,
          "raises": "ValueError"
        },
        {
          "call": "seatkit.fits(2, 3, 1)",
          "want": null,
          "raises": "ValueError"
        },
        {
          "call": "seatkit.fits(5, 0, -1)",
          "want": null,
          "raises": "ValueError"
        },
        {
          "call": "seatkit.fits(5, 2, 1)",
          "want": true,
          "verify": "evidence=\"The new check works and the original openings function still works.\""
        }
      ],
      "file": "seatkit/counts.py",
      "extras": {
        "seatkit/__init__.py": "from .counts import openings",
        "pyproject.toml": "[build-system]\nrequires = [\"setuptools>=68\"]\nbuild-backend = \"setuptools.build_meta\"\n\n[project]\nname = \"stacku-seatkit\"\nversion = \"1.0.0\"\nrequires-python = \">=3.11\"\n"
      },
      "from": {
        "seatkit/counts.py": 182,
        "seatkit/__init__.py": 182,
        "pyproject.toml": 182
      },
      "wheel": {
        "mode": "publish",
        "module": "seatkit",
        "version": "1.1.0"
      },
      "reference": "https://semver.org/",
      "trap": "Changing a release already in use can surprise another desk. In your library each release number keeps its own copy."
    },
    {
      "key": "seat-client",
      "title": "Open a second ticket desk",
      "needs": [
        32,
        38,
        72,
        84,
        185,
        186
      ],
      "story": "Turn the installed package into a short list of rooms that fit a group.",
      "why": "One program can supply the rooms and decide what to show. The package can decide whether a single room fits. That lets you use one rule on every desk while each desk keeps its own display.",
      "everyday": "A travel agent asks several hotels the same question. A hotel with an impossible room count deserves a follow-up, while the other hotels can still answer.",
      "tip": "Start with one row. Work out the name, total and used seats. Ask the package whether the group fits. Only then try the loop and the bad row.",
      "idea": "Someone who installs your wheel gets its public functions. They don’t need your practice folder. Build a new program around the installed copy. Decide which errors affect the whole request and which belong to just one room.",
      "demo": [
        [
          "def list_items(items, available):\n    names = []",
          "A separate customer",
          "The caller cares about the names. A supplied function checks each count."
        ],
        [
          "    for name, count in items:\n        if available(count):\n            names.append(name)",
          "Use the rule",
          "Give each item to the shared rule. Only keep the names that pass."
        ],
        [
          "    return names\nprint(list_items([(\"Hat\", 2), (\"Bag\", 1)], lambda n: n >= 2))",
          "Show the result",
          "This practice example passes a function. Your program will import a function from the installed package."
        ]
      ],
      "output": "['Hat']",
      "change": [
        "n >= 2",
        "n >= 1",
        "['Hat', 'Bag']",
        "The caller stays the same. A lower minimum admits one more item."
      ],
      "predict": [
        "def keep(counts):\n    return [n for n in counts if n >= 3]\nprint(keep([2, 4, 3, 1]))",
        "[4, 3]",
        "Keep the values that meet the minimum in their original order."
      ],
      "job": "Start with an empty file. The lab installs `stacku-seatkit` 1.1.0. Write `options(rooms, group)` using its `fits` function. Each row gives a name, seats and seats in use. Return the names that fit, in order. Skip a room that raises `ValueError`. A group below one is a bad request even with no rooms. Raise `ValueError` for it before starting.",
      "starter": "",
      "hint": "Check the group before the loop. Catch ValueError only around the call for one room. Append the name only after a True answer.",
      "checks": [
        {
          "call": "options([(\"Red\", 6, 4), (\"Bay\", 3, 5), (\"Oak\", 9, 1)], 2)",
          "want": [
            "Red",
            "Oak"
          ]
        },
        {
          "call": "options([], 0)",
          "want": null,
          "raises": "ValueError"
        },
        {
          "call": "options([(\"Red\", 3, 3)], 1)",
          "want": []
        },
        {
          "call": "options([(\"A\", 7, -1), (\"B\", 2, 0), (\"C\", 4, 1)], 3)",
          "want": [
            "C"
          ]
        },
        {
          "call": "options([], 1)",
          "want": []
        },
        {
          "call": "options([(\"A\", 10, 2), (\"B\", 5, 3)], 2)",
          "want": [
            "B"
          ],
          "before": "import seatkit\ncalls=[]\ndef replacement(a,b,g):\n    calls.append((a,b,g))\n    return a==5\nseatkit.fits=replacement",
          "verify": "assert calls==[(10,2,2),(5,3,2)], \"Give each row to the installed fits function with the requested group.\"\nevidence=\"Your second desk used the installed rule for each room.\""
        }
      ],
      "file": "second_desk.py",
      "wheel": {
        "mode": "install",
        "module": "seatkit",
        "version": "1.1.0"
      },
      "trap": "If the try block covers the entire loop, one bad room can hide all the good rooms that come after it. Keep it inside the loop."
    }
  ]
};
