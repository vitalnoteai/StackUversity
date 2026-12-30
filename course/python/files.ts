import type { Unit } from "./model.ts";

export const files: Unit = {
  "name": "Save and reopen a day’s work",
  "purpose": "Keep the receipt after the program closes, read orders from files and recover from mistakes.",
  "finish": "Read a delivery list, flag bad entries and save a report without touching the original.",
  "reference": "https://docs.python.org/3/library/pathlib.html",
  "lessons": [
    {
      "key": "file-path",
      "title": "Point to the right file",
      "needs": [
        22,
        41,
        44,
        62,
        63
      ],
      "story": "Tell Python where a receipt belongs.",
      "why": "The last part of a path is the file name. Everything before it tells you where to look. Putting the names together only makes an address. It doesn’t create the folder or write a receipt.",
      "everyday": "A street address tells a driver where to deliver a box. Writing the address and making the delivery are two separate jobs.",
      "tip": "On a phone, open Manage practice files and create `orders/day.txt`. Tap its name to edit it. Run code always starts practice.py. The practice folder stays with this lesson.",
      "idea": "Your receipt disappeared when the program stopped. A file can keep it for later. Its address is called a path. Use the same import you used for math to reach pathlib, a module that helps you work with paths.",
      "demo": [
        [
          "import pathlib",
          "Bring in tools",
          "After this line you can use the names inside pathlib."
        ],
        [
          "folder = pathlib.Path(\"orders\")",
          "Start here",
          "The dot finds Path in the module. It turns the folder name into an address relative to your practice folder."
        ],
        [
          "ticket = folder / \"day.txt\"",
          "Go inside",
          "Between a Path and a file name, the slash joins parts of an address. It does no arithmetic here."
        ],
        [
          "print(ticket.name)",
          "Read the label",
          "The name is a piece of information already on the path. There are no parentheses after name."
        ]
      ],
      "output": "day.txt",
      "change": [
        "day.txt",
        "night.txt",
        "night.txt",
        "The address now points to a different file under the same folder. No file has been opened."
      ],
      "predict": [
        "import pathlib\np = pathlib.Path(\"orders\") / \"tea.txt\"\nprint(p.name)",
        "tea.txt",
        "Read just the last piece of the address."
      ],
      "job": "Import `pathlib`. In `file_name(folder, name)` build a path inside the given folder and return just its final name. The name may include a smaller folder, such as `late/order.txt`. You don’t have to create anything.",
      "starter": "import pathlib\n\ndef file_name(folder, name):\n    p = pathlib.Path(folder)\n    return p.name",
      "hint": "Make the full path before reading its name. Ask which piece comes after the last slash.",
      "checks": [
        {
          "call": "file_name(\"orders\", \"noon.txt\")",
          "want": "noon.txt"
        },
        {
          "call": "file_name(\"sales\", \"late/bill.txt\")",
          "want": "bill.txt"
        },
        {
          "call": "file_name(\"today\", \"a b.csv\")",
          "want": "a b.csv"
        }
      ],
      "uses": [
        "call:Path"
      ],
      "trap": "A path can point to a file that does not exist yet. The next lesson makes an actual file there."
    },
    {
      "key": "folder-setting",
      "title": "Let each computer choose a folder",
      "needs": [
        21,
        41,
        44,
        64
      ],
      "story": "Read a folder preference from the running program’s environment and use a sensible default if it is missing.",
      "idea": "Your home computer and the shop can keep receipts in different places. An environment variable is a named setting passed to a running program. Reading that setting lets the same script work in both places.",
      "why": "`os.environ` holds the program’s text settings. `get` looks for a name and returns the fallback you supply when it is missing. Use that result as the starting folder for your path.",
      "everyday": "A driver checks the dispatch board for today’s pickup address. If it is blank, the regular depot is the agreed meeting point.",
      "tip": "These examples set a made-up preference inside one run. They leave your phone’s settings alone. Look up only the setting you need.",
      "demo": [
        [
          "import os\nfrom pathlib import Path",
          "Two tools",
          "os reads the running program’s settings. Path can build an address from what you find."
        ],
        [
          "os.environ[\"DESK_BOX\"] = \"evening\"",
          "A practice setting",
          "Pretend this desk keeps its receipts in the evening folder. The value is text."
        ],
        [
          "folder = os.environ.get(\"DESK_BOX\", \"orders\")\nprint((Path(folder) / \"one.txt\").as_posix())",
          "Build the address",
          "Read the setting, use orders if it is missing and show the path with forward slashes on every system."
        ]
      ],
      "output": "evening/one.txt",
      "change": [
        "get(\"DESK_BOX\"",
        "get(\"OTHER_BOX\"",
        "orders/one.txt",
        "The second name has no value here. The fallback now supplies the folder."
      ],
      "predict": [
        "import os\nos.environ[\"SHIFT_BAG\"] = \"blue\"\nprint(os.environ.get(\"SHIFT_BAG\", \"red\"))",
        "blue",
        "Start with the requested setting. Use red only if that name is absent."
      ],
      "job": "Read `RECEIPT_BOX` in `receipt_path(name)`. Use `receipts` if it is missing. Join that folder with the given file name using `Path` and return the address with forward slashes using `as_posix()`.",
      "starter": "import os\nfrom pathlib import Path\n\ndef receipt_path(name):\n    return (Path(\"receipts\") / name).as_posix()",
      "hint": "Replace the fixed folder with the result of os.environ.get. Leave the test setting alone.",
      "checks": [
        {
          "call": "receipt_path(\"lunch.txt\")",
          "want": "late/lunch.txt",
          "label": "This desk sets RECEIPT_BOX to late.",
          "before": "import os\nos.environ[\"RECEIPT_BOX\"]=\"late\""
        },
        {
          "call": "receipt_path(\"noon.txt\")",
          "want": "receipts/noon.txt",
          "label": "This desk has no RECEIPT_BOX setting.",
          "before": "import os\nos.environ.pop(\"RECEIPT_BOX\",None)"
        },
        {
          "call": "receipt_path(\"2.txt\")",
          "want": "north desk/log/2.txt",
          "before": "import os\nos.environ[\"RECEIPT_BOX\"]=\"north desk/log\""
        }
      ],
      "reference": "https://docs.python.org/3/library/os.html#os.environ",
      "uses": [
        "call:as_posix"
      ],
      "trap": "A setting that exists with an empty string is still present. The fallback is for a missing name."
    },
    {
      "key": "keep-text",
      "title": "Save the receipt",
      "needs": [
        22,
        62,
        64
      ],
      "story": "Write text into a file and see the change in your practice folder.",
      "why": "The first line takes just Path out of the module, so the name works on its own. The write creates a file or replaces its old contents. Reading it back checks exactly what made it to the file.",
      "everyday": "Imagine writing the day’s menu on a wipe-clean board. Each new menu replaces the old one. Use a different board when you need to keep both versions.",
      "tip": "After Run code, tap the new file. Compare what you see there with Output. Return to practice.py to change the instructions.",
      "idea": "An address tells Python where to go. `write_text` puts a message at that address. `read_text` gets it back. The setting `encoding=\"utf-8\"` tells both operations how to store and read letters, including the é in café. A setting given by name is a keyword argument.",
      "demo": [
        [
          "from pathlib import Path",
          "One tool",
          "This shorter form of import lets you type Path directly."
        ],
        [
          "bill = Path(\"receipt.txt\")",
          "Choose a file",
          "This address is in your current lesson folder."
        ],
        [
          "bill.write_text(\"Café $2.00\", encoding=\"utf-8\")",
          "Write",
          "The first argument is the text. The named setting comes after the comma. This replaces any old receipt at the same address."
        ],
        [
          "print(bill.read_text(encoding=\"utf-8\"))",
          "Check",
          "Read the saved copy and show what it contains."
        ]
      ],
      "output": "Café $2.00",
      "change": [
        "$2.00",
        "$3.50",
        "Café $3.50",
        "The second run writes the new price over the first. Open receipt.txt to check."
      ],
      "predict": [
        "from pathlib import Path\np = Path(\"bill.txt\")\np.write_text(\"First\", encoding=\"utf-8\")\np.write_text(\"Last\", encoding=\"utf-8\")\nprint(p.read_text(encoding=\"utf-8\"))",
        "Last",
        "Only the last write to that address survives."
      ],
      "job": "Complete `save_bill(name, text)` using `write_text` with UTF-8. Create or replace the named file with exactly the supplied text. Return its contents by reading the saved file. The lab opens the file separately to check it.",
      "starter": "from pathlib import Path\n\ndef save_bill(name, text):\n    bill = Path(\"fixed.txt\")\n    return text",
      "hint": "Use the name the caller gave you. Write and read at the same address.",
      "checks": [
        {
          "call": "save_bill(\"lunch.txt\", \"Café\")",
          "want": "Café",
          "verify": "import pathlib\nassert pathlib.Path(\"lunch.txt\").read_text(encoding=\"utf-8\")==\"Café\""
        },
        {
          "call": "save_bill(\"tea.txt\", \"two\\nlines\")",
          "want": "two\nlines",
          "files": {
            "tea.txt": "old"
          },
          "verify": "import pathlib\nassert pathlib.Path(\"tea.txt\").read_text(encoding=\"utf-8\")==\"two\\nlines\""
        },
        {
          "call": "save_bill(\"empty.txt\", \"\")",
          "want": "",
          "verify": "import pathlib\nassert pathlib.Path(\"empty.txt\").read_text(encoding=\"utf-8\")==\"\""
        }
      ],
      "uses": [
        "call:write_text",
        "call:read_text"
      ],
      "trap": "The number returned by write_text is a character count. Read the file when you need the message itself."
    },
    {
      "key": "file-lines",
      "title": "Read the orders line by line",
      "needs": [
        27,
        32,
        45,
        62,
        66
      ],
      "story": "Make a usable list from a file with blank lines.",
      "why": "The text contains a line break between each entry. Two breaks together leave a blank line. Splitting first lets you trim each line on its own and decide whether it is worth keeping.",
      "everyday": "Imagine crossing out blank lines on a shopping list. The items on either side still belong on separate lines.",
      "tip": "Try a file that contains only blank lines. A clean list should have no items at all.",
      "idea": "Reading a whole file gives you one long piece of text, even when the file looks like a list. `splitlines()` breaks the text into a list at the line endings. Loop over those pieces to work on one order at a time.",
      "demo": [
        [
          "from pathlib import Path\np = Path(\"list.txt\")",
          "Address",
          "This practice run will create a small order file."
        ],
        [
          "p.write_text(\"Tea\\n\\nPie\", encoding=\"utf-8\")",
          "Two orders",
          "Two line breaks leave a blank line between Tea and Pie."
        ],
        [
          "text = p.read_text(encoding=\"utf-8\")",
          "Read",
          "Get the contents as a single piece of text."
        ],
        [
          "for line in text.splitlines():",
          "Separate",
          "Visit Tea, a blank and Pie in that order."
        ],
        [
          "    if line.strip() != \"\":\n        print(line.strip())",
          "Skip blanks",
          "The symbol != means is different from. The two quotes together mean empty text."
        ]
      ],
      "output": "Tea\nPie",
      "change": [
        "\\n\\nPie",
        "\\nRoll\\nPie",
        "Tea\nRoll\nPie",
        "The formerly empty middle line now contributes a real order."
      ],
      "predict": [
        "text = \"A\\n\\nB\"\nprint(len(text.splitlines()))",
        "3",
        "Count all pieces, including the one between the two breaks."
      ],
      "job": "Write `orders(name)` using `splitlines`. Read the UTF-8 file and return a list of trimmed, lowercase nonblank lines in their original order. A repeated order stays in the list.",
      "starter": "from pathlib import Path\n\ndef orders(name):\n    text = Path(name).read_text(encoding=\"utf-8\")\n    return text.splitlines()",
      "hint": "Clean each line before comparing it with empty text. Add only the ones you keep.",
      "checks": [
        {
          "call": "orders(\"day.txt\")",
          "want": [
            "tea",
            "pie"
          ],
          "files": {
            "day.txt": " Tea \n  \nPIE\n"
          }
        },
        {
          "call": "orders(\"late.txt\")",
          "want": [
            "a",
            "a"
          ],
          "files": {
            "late.txt": "A\r\nA"
          }
        },
        {
          "call": "orders(\"empty.txt\")",
          "want": [],
          "files": {
            "empty.txt": ""
          }
        },
        {
          "call": "orders(\"order.txt\")",
          "want": [
            "café"
          ],
          "files": {
            "order.txt": " Café \n"
          }
        }
      ],
      "uses": [
        "call:splitlines"
      ],
      "trap": "A line with spaces looks blank to a person. Strip those spaces before you compare it to empty text.",
      "reference": "https://docs.python.org/3/library/stdtypes.html#str.splitlines"
    },
    {
      "key": "open-file",
      "title": "Leave the file closed",
      "needs": [
        18,
        27,
        31,
        66,
        67
      ],
      "story": "Read each order without holding the whole file in memory.",
      "why": "The with line opens the file. The loop gets one line at a time. When Python leaves the indented block it closes the file, even if it leaves because of a mistake.",
      "everyday": "Think of taking a cookbook off a shelf, using one page at a time and putting it back when you leave the kitchen.",
      "tip": "Mark the line where the work inside the block ends. That is the first place where you should expect the file to be closed.",
      "idea": "For a long list you can read one line, use it and move on. `open` gives you a connection to the file. Use `with` to tell Python exactly how long you need the connection. The word `as` gives it a short name while you work.",
      "demo": [
        [
          "from pathlib import Path\nPath(\"orders.txt\").write_text(\"Tea\\nPie\", encoding=\"utf-8\")",
          "Set up",
          "This supplies two lines for Practice."
        ],
        [
          "with open(\"orders.txt\", \"r\", encoding=\"utf-8\") as source:",
          "Borrow",
          "The letter r means read. The name source refers to the open file."
        ],
        [
          "    for line in source:\n        print(line.strip())",
          "Use",
          "A line may still include its line break. Strip it before print adds a new one."
        ],
        [
          "print(source.closed)",
          "Check",
          "Back at the left edge, the with block is over. The file reports that it is closed."
        ]
      ],
      "output": "Tea\nPie\nTrue",
      "change": [
        "print(source.closed)",
        "    print(source.closed)",
        "Tea\nPie\nFalse",
        "Four spaces move this question inside the with block, just after the loop. The file is still open then."
      ],
      "predict": [
        "from pathlib import Path\nPath(\"x.txt\").write_text(\"A\\nB\")\nwith open(\"x.txt\") as f:\n    print(f.closed)\nprint(f.closed)",
        "False\nTrue",
        "Check where each question sits relative to the with block."
      ],
      "job": "Use `with open` in `line_count(name)` to count nonblank lines in a UTF-8 file. Loop over the open file directly. Return the number after the loop.",
      "starter": "def line_count(name):\n    count = 0\n    with open(name, \"r\", encoding=\"utf-8\") as source:\n        for line in source:\n            count = count + 1\n    return count",
      "hint": "Try the example with a line made entirely of spaces. Add to the count only after you have checked that line.",
      "checks": [
        {
          "call": "line_count(\"day.txt\")",
          "want": 2,
          "files": {
            "day.txt": "Tea\n \nPie\n"
          }
        },
        {
          "call": "line_count(\"a.txt\")",
          "want": 0,
          "files": {
            "a.txt": ""
          }
        },
        {
          "call": "line_count(\"orders.txt\")",
          "want": 3,
          "files": {
            "orders.txt": "A\nB\nC"
          }
        }
      ],
      "uses": [
        "With",
        "For",
        "call:open"
      ],
      "reference": "https://docs.python.org/3/tutorial/inputoutput.html#reading-and-writing-files",
      "practice": "Run the example. Add four spaces before the final print so it lines up with the for line. Run again. At which point did the file close?",
      "trap": "A blank line can contain a line break. Check the stripped text before adding to your count."
    },
    {
      "key": "append-file",
      "title": "Add the next entry",
      "needs": [
        62,
        66,
        68
      ],
      "story": "Write an order at the end of a log and keep what was already there.",
      "why": "The first write supplies a starting line. The second opens the same file in append mode, so the next entry goes to the end. The final read happens after the writer closes.",
      "everyday": "Think about a sign-in sheet. Each guest writes on the next line. Starting again at the top would remove everyone who arrived earlier.",
      "tip": "Open the file after two writes. Count the lines. A missing line break can make two valid orders look like one.",
      "idea": "A log records what happened in order. Choose `a` for append when an entry belongs after the old ones. Choose `w` for write when you mean to start fresh. The file’s `write` method writes the exact characters you give it, including any line break.",
      "demo": [
        [
          "from pathlib import Path\np = Path(\"log.txt\")\np.write_text(\"Tea\\n\", encoding=\"utf-8\")",
          "Seed",
          "Each run starts with one complete line so you can compare the two modes."
        ],
        [
          "with open(p, \"a\", encoding=\"utf-8\") as log:",
          "Append",
          "The existing text stays. New text goes at its end."
        ],
        [
          "    log.write(\"Pie\\n\")",
          "End the line",
          "The line break leaves space for the next entry."
        ],
        [
          "print(p.read_text(encoding=\"utf-8\").strip())",
          "Inspect",
          "Read only after the writer is finished. Strip the last break for display."
        ]
      ],
      "output": "Tea\nPie",
      "change": [
        "\"a\"",
        "\"w\"",
        "Pie",
        "Opening with w empties the file before the pie is added. Use that mode only when replacing the old file is intentional."
      ],
      "predict": [
        "from pathlib import Path\np = Path(\"x.txt\")\np.write_text(\"A\")\nwith open(p, \"a\") as f:\n    f.write(\"B\")\nprint(p.read_text())",
        "AB",
        "No line break was supplied between the two letters."
      ],
      "job": "Write `record(name, item)`. The file is missing, empty or already ends in a newline. Use `with open` and append one item followed by a line break in UTF-8. Return the entire updated text, including the final break.",
      "starter": "from pathlib import Path\n\ndef record(name, item):\n    with open(name, \"w\", encoding=\"utf-8\") as log:\n        log.write(item)\n    return Path(name).read_text(encoding=\"utf-8\")",
      "hint": "Two things must survive the edit. Check the old entry, then check the character after the new one.",
      "checks": [
        {
          "call": "record(\"today.txt\", \"Pie\")",
          "want": "Tea\nPie\n",
          "files": {
            "today.txt": "Tea\n"
          },
          "verify": "import pathlib\nassert pathlib.Path(\"today.txt\").read_text()==\"Tea\\nPie\\n\""
        },
        {
          "call": "record(\"new.txt\", \"Café\")",
          "want": "Café\n",
          "verify": "import pathlib\nassert pathlib.Path(\"new.txt\").read_text()==\"Café\\n\""
        },
        {
          "call": "record(\"a.txt\", \"2\")",
          "want": "1\n2\n",
          "files": {
            "a.txt": "1\n"
          }
        }
      ],
      "uses": [
        "With",
        "call:write"
      ],
      "reference": "https://docs.python.org/3/tutorial/inputoutput.html#reading-and-writing-files",
      "trap": "Unlike print, the write method leaves line endings up to you."
    },
    {
      "key": "missing-file",
      "title": "Handle a missing file",
      "needs": [
        24,
        38,
        66,
        67,
        68
      ],
      "story": "Keep the program useful on its first day.",
      "why": "The read succeeds when the file is there. If the file has never been created, Python reports FileNotFoundError and skips to the matching except block. An unrelated error remains visible.",
      "everyday": "A breakfast shop with no orders yet might have no order book for today. A torn or unreadable book is a different problem and deserves a different response.",
      "tip": "Write down which mishap is normal and which one you need to investigate. Put only the expected one in the except line.",
      "idea": "On the first morning there may be no saved file yet. A failed operation can raise an exception, a signal that Python couldn’t finish it. Put the operation in `try` and describe one specific recovery with `except` so the person gets a useful answer.",
      "demo": [
        [
          "from pathlib import Path\np = Path(\"first.txt\")",
          "Address",
          "This practice file starts out missing."
        ],
        [
          "try:\n    text = p.read_text(encoding=\"utf-8\")",
          "Attempt",
          "The indented line might succeed or report a missing file."
        ],
        [
          "except FileNotFoundError:\n    text = \"No orders yet\"",
          "Recover",
          "Use this message only for a missing file. Align except with try."
        ],
        [
          "print(text)",
          "Continue",
          "Either successful reading or recovery supplied the text."
        ]
      ],
      "output": "No orders yet",
      "change": [
        "try:",
        "p.write_text(\"One order\", encoding=\"utf-8\")\ntry:",
        "One order",
        "You created the file before the read. The recovery path now stays unused."
      ],
      "predict": [
        "from pathlib import Path\ntry:\n    Path(\"absent.txt\").read_text()\n    print(\"Read\")\nexcept FileNotFoundError:\n    print(\"Start\")\nprint(\"Done\")",
        "Start\nDone",
        "The first line inside try fails in this fresh folder. Continue after the matching handler."
      ],
      "job": "Write `read_orders(name)` using `try` and `except FileNotFoundError`. Return the text of an existing UTF-8 file exactly, including spaces. Return `No file` only for a missing file. Let other errors reach the caller.",
      "starter": "from pathlib import Path\n\ndef read_orders(name):\n    return Path(name).read_text(encoding=\"utf-8\")",
      "hint": "An empty file was successfully read. Keep its empty text. Only a missing file should take the recovery path.",
      "checks": [
        {
          "call": "read_orders(\"new.txt\")",
          "want": "No file"
        },
        {
          "call": "read_orders(\"day.txt\")",
          "want": "  Tea \n",
          "files": {
            "day.txt": "  Tea \n"
          }
        },
        {
          "call": "read_orders(\"empty.txt\")",
          "want": "",
          "files": {
            "empty.txt": ""
          }
        },
        {
          "call": "read_orders(\"folder\")",
          "want": null,
          "files": {
            "folder/a.txt": "Tea"
          },
          "raises": "IsADirectoryError"
        }
      ],
      "uses": [
        "Try"
      ],
      "reference": "https://docs.python.org/3/tutorial/errors.html#handling-exceptions",
      "practice": "In a new practice folder, run the example. Use Manage practice files to create `first.txt`. Type `One order` into it and run practice.py again. Remove just that practice file to try the first case again.",
      "trap": "Catching every error as if the file were missing could hide a typing mistake or an unreadable file."
    },
    {
      "key": "scan-folder",
      "title": "Find just the files you need",
      "needs": [
        29,
        32,
        57,
        64,
        66,
        70
      ],
      "story": "Search one folder for real table files while skipping notes, lookalike folders and older subfolders.",
      "idea": "A folder can hold receipts, notes and smaller folders mixed together. `Path.iterdir()` gives you the entries one at a time. Check each one before treating it as a receipt.",
      "why": "A name ending in `.txt` can belong to a folder too. `is_file()` checks what is actually there. `suffix` gives the end of its name. Sort the matches because a directory has no guaranteed reading order.",
      "everyday": "At closing time, pull the day’s receipts from the drawer. Leave the envelopes and handwritten notes where they are.",
      "tip": "Use Manage practice files to add a new text file under `box/`. Run again to see whether it appears. Use a fresh folder for each experiment.",
      "demo": [
        [
          "from pathlib import Path\nbox = Path(\"box\")\nbox.mkdir(exist_ok=True)",
          "Make a place to look",
          "mkdir creates a directory. exist_ok lets this same example run again when the directory already exists."
        ],
        [
          "(box / \"tea.txt\").write_text(\"2\", encoding=\"utf-8\")\n(box / \"plan.csv\").write_text(\"day,2\", encoding=\"utf-8\")",
          "Make two samples",
          "Give one sample a text ending. Give the other a table ending."
        ],
        [
          "found = []\nfor entry in box.iterdir():\n    if entry.is_file() and entry.suffix == \".txt\":\n        found.append(entry.name)\nprint(sorted(found))",
          "Select and order",
          "Look only at direct entries in box. Keep each matching file’s name and put the names in order."
        ]
      ],
      "output": "['tea.txt']",
      "change": [
        "== \".txt\"",
        "== \".csv\"",
        "['plan.csv']",
        "The same folder now gives you its table instead of its text file."
      ],
      "predict": [
        "from pathlib import Path\nprint(Path(\"late/order.csv\").suffix)",
        ".csv",
        "The suffix includes the dot. Ignore the folder at the front."
      ],
      "job": "Complete `tables(folder)` with `Path.iterdir()`. Return the names of regular files directly in that folder whose suffix is exactly `.csv`. Sort the names. Ignore other files and every subfolder, even one named like a table.",
      "starter": "from pathlib import Path\n\ndef tables(folder):\n    found = []\n    return found",
      "hint": "Loop over Path(folder).iterdir(). Check both the kind of entry and the suffix before saving its name.",
      "checks": [
        {
          "call": "tables(\"orders\")",
          "want": [
            "a.csv",
            "z.csv"
          ],
          "files": {
            "orders/z.csv": "tea,3",
            "orders/a.csv": "pie,1",
            "orders/old.csv/b.csv": "old",
            "orders/d.txt": "memo"
          }
        },
        {
          "call": "tables(\"west\")",
          "want": [],
          "files": {
            "west/old/data.csv": "x",
            "west/today.CSV": "upper"
          }
        },
        {
          "call": "tables(\"east\")",
          "want": [
            "open.now.csv"
          ],
          "files": {
            "east/open.now.csv": "x",
            "east/csv": "nothing"
          }
        }
      ],
      "reference": "https://docs.python.org/3/library/pathlib.html#pathlib.Path.iterdir",
      "uses": [
        "call:iterdir",
        "call:is_file"
      ],
      "trap": "The name alone drops the folder. Use the whole Path while checking the entry, then keep just its name for the list."
    },
    {
      "key": "json-state",
      "title": "Put the order board away",
      "needs": [
        21,
        55,
        66,
        70
      ],
      "story": "Save a dictionary and get its numbers back tomorrow.",
      "why": "Python turns the order board into JSON text. It can travel inside a text file. Loading the text rebuilds the dictionary so you can add another order to the saved count.",
      "everyday": "Taking a photograph preserves how a board looked. A saved set of labels and numbers lets you rebuild a board you can keep changing.",
      "tip": "Add one to a number after you load it. That small check shows whether you kept a number or accidentally saved it as text.",
      "idea": "A plain receipt is easy for a person to read. To keep working with yesterday’s numbers, save their structure too. JSON is a text format that keeps labels, lists and simple values together. Python’s `json` module converts between that text and familiar Python values.",
      "demo": [
        [
          "import json\nfrom pathlib import Path",
          "Tools",
          "Use one module for the data format and the other for the file."
        ],
        [
          "board = {\"tea\": 3}\np = Path(\"board.json\")",
          "Starting point",
          "The text key tea holds a whole number."
        ],
        [
          "text = json.dumps(board)\np.write_text(text, encoding=\"utf-8\")",
          "Pack",
          "dumps produces a string. Writing that string keeps the board in the file."
        ],
        [
          "saved = p.read_text(encoding=\"utf-8\")\nrestored = json.loads(saved)",
          "Unpack",
          "loads reads the JSON string and gives back a dictionary."
        ],
        [
          "print(restored[\"tea\"] + 1)",
          "Keep working",
          "The saved count can take part in arithmetic."
        ]
      ],
      "output": "4",
      "change": [
        "\"tea\": 3",
        "\"tea\": 6",
        "7",
        "The program saved six and read back six. One new order takes it to seven."
      ],
      "predict": [
        "import json\ntext = json.dumps({\"pie\": [2, 4]})\nboard = json.loads(text)\nprint(board[\"pie\"][1])",
        "4",
        "Use the label to get the list. Position one is its second item."
      ],
      "job": "Write `save_counts(name, counts)` with `json.dumps` and `json.loads`. Save the supplied dictionary as UTF-8 JSON, read it back and return the rebuilt dictionary. The lab also opens your file.",
      "starter": "import json\nfrom pathlib import Path\n\ndef save_counts(name, counts):\n    p = Path(name)\n    return counts",
      "hint": "Write JSON text first. Read the file into a string and turn that string back into a dictionary.",
      "checks": [
        {
          "call": "save_counts(\"today.json\", {\"tea\":3})",
          "want": {
            "tea": 3
          },
          "verify": "import json, pathlib\nassert json.loads(pathlib.Path(\"today.json\").read_text())=={\"tea\":3}"
        },
        {
          "call": "save_counts(\"a.json\", {})",
          "want": {},
          "files": {
            "a.json": "old"
          },
          "verify": "import pathlib,json\nassert json.loads(pathlib.Path(\"a.json\").read_text())=={}"
        },
        {
          "call": "save_counts(\"r.json\", {\"Café\":2,\"roll\":0})",
          "want": {
            "Café": 2,
            "roll": 0
          },
          "verify": "import pathlib,json\nassert json.loads(pathlib.Path(\"r.json\").read_text())==result"
        }
      ],
      "uses": [
        "call:dumps",
        "call:loads"
      ],
      "reference": "https://docs.python.org/3/library/json.html",
      "trap": "The text that displays a Python dictionary can use single quotes. JSON uses double quotes for its labels. Let the module do the conversion."
    },
    {
      "key": "corrupt-json",
      "title": "Protect a damaged order book",
      "needs": [
        38,
        70,
        72
      ],
      "story": "Tell a missing file from one that needs repair.",
      "why": "If the file never existed, a new board can start empty. Broken text in an existing file could represent real orders. A different answer warns the caller to leave it alone.",
      "everyday": "An empty mailbox is ordinary. An envelope with half the address torn off needs attention. Throwing it out could lose an important message.",
      "tip": "Save an untouched copy of a damaged file before trying to fix it. These checks compare the input with the original.",
      "idea": "An interrupted save might leave part of a message. `json.loads` raises `json.JSONDecodeError` when the text isn’t complete JSON. Add a separate `except` for each problem so one recovery never hides the other.",
      "demo": [
        [
          "import json\ntext = '{\"tea\":'",
          "Interrupted",
          "The quote marks on the outside belong to Python. Inside, the JSON is missing a value and a closing brace."
        ],
        [
          "try:\n    board = json.loads(text)\n    print(board[\"tea\"])",
          "Attempt",
          "The display only happens if the conversion succeeds."
        ],
        [
          "except json.JSONDecodeError:\n    print(\"Needs repair\")",
          "Explain",
          "The error name lives inside the json module. Keep the broken text for inspection."
        ]
      ],
      "output": "Needs repair",
      "change": [
        "'{\"tea\":'",
        "'{\"tea\":2}'",
        "2",
        "The value and closing brace complete the message. No recovery is needed."
      ],
      "predict": [
        "import json\ntry:\n    json.loads(\"bad\")\n    print(\"Ready\")\nexcept FileNotFoundError:\n    print(\"Missing\")\nexcept json.JSONDecodeError:\n    print(\"Damaged\")",
        "Damaged",
        "Choose the handler that matches a failure to read JSON text."
      ],
      "job": "Write `restore(name)`. Return the decoded order board from a valid file. Return `{}` for a missing file and `None` for unreadable JSON. Never change the file. A valid board here always contains a dictionary.",
      "starter": "import json\nfrom pathlib import Path\n\ndef restore(name):\n    try:\n        return json.loads(Path(name).read_text(encoding=\"utf-8\"))\n    except FileNotFoundError:\n        return {}",
      "hint": "One operation finds the file. A second understands the words inside it. Handle those two failures separately.",
      "checks": [
        {
          "call": "restore(\"broken.json\")",
          "want": null,
          "files": {
            "broken.json": "{\"tea\":"
          },
          "verify": "import pathlib\nassert pathlib.Path(\"broken.json\").read_text()=='{\"tea\":'"
        },
        {
          "call": "restore(\"missing.json\")",
          "want": {},
          "verify": "import pathlib\nassert not pathlib.Path(\"missing.json\").exists()"
        },
        {
          "call": "restore(\"ok.json\")",
          "want": {
            "tea": 0
          },
          "files": {
            "ok.json": "{\"tea\":0}"
          },
          "verify": "import pathlib\nassert pathlib.Path(\"ok.json\").read_text()=='{\"tea\":0}'"
        },
        {
          "call": "restore(\"blank.json\")",
          "want": null,
          "files": {
            "blank.json": ""
          }
        }
      ],
      "reference": "https://docs.python.org/3/library/json.html",
      "trap": "A blank file is present, but it does not contain a JSON value. An empty board saved correctly contains two braces."
    },
    {
      "key": "read-csv",
      "title": "Read a table with commas",
      "needs": [
        27,
        49,
        52,
        68,
        72
      ],
      "story": "Read the right columns even when an item’s name includes a comma.",
      "why": "The first row names the columns. A dictionary reader uses those labels for the following rows. Quotes around a field tell the reader that a comma inside belongs to the name.",
      "everyday": "A person reading a spreadsheet can see that “Peas, green” fits in one cell. A CSV reader uses quotes to keep that same boundary in a plain text file.",
      "tip": "Always try a name containing a comma. A simple split can appear to work until that first unexpected name arrives.",
      "idea": "A CSV file is a table written as text. Its columns are usually separated by commas. Python’s `csv` module knows when a comma is part of a quoted name. Use `DictReader` when the first row gives the column names.",
      "demo": [
        [
          "import csv\nfrom pathlib import Path",
          "Tools",
          "csv understands table rows. Path creates a small practice file."
        ],
        [
          "data = 'name,qty\\n\"Tea, iced\",2\\n'\nPath(\"orders.csv\").write_text(data, encoding=\"utf-8\")",
          "One row",
          "The first line is the heading. The next line holds a quoted name and a quantity."
        ],
        [
          "with open(\"orders.csv\", newline=\"\", encoding=\"utf-8\") as f:",
          "Open",
          "The empty newline setting leaves line endings for the CSV reader to handle. The default mode reads."
        ],
        [
          "    for row in csv.DictReader(f):\n        print(row[\"name\"], int(row[\"qty\"]))",
          "By label",
          "Each following row is a dictionary. Even a quantity starts out as text."
        ]
      ],
      "output": "Tea, iced 2",
      "change": [
        "Tea, iced",
        "Hot tea",
        "Hot tea 2",
        "The reader treats both spellings as one name. The quantity column stays in place."
      ],
      "predict": [
        "import csv\nrows = ['item,qty', '\"Roll, rye\",3']\nfor row in csv.DictReader(rows):\n    print(row[\"item\"])",
        "Roll, rye",
        "The quotes keep an internal comma inside the item name."
      ],
      "job": "Use `csv.DictReader` in `units(name)`. Read a UTF-8 file with `item` and `qty` headings. Return the total quantity as an integer. The quantities are valid whole numbers. Columns may trade places.",
      "starter": "import csv\n\ndef units(name):\n    total = 0\n    with open(name, newline=\"\", encoding=\"utf-8\") as f:\n        for row in csv.DictReader(f):\n            total = total + 1\n    return total",
      "hint": "One line can describe three items. Read the field by its heading and turn its text into a number.",
      "checks": [
        {
          "call": "units(\"a.csv\")",
          "want": 5,
          "files": {
            "a.csv": "item,qty\n\"Tea, iced\",3\nPie,2\n"
          }
        },
        {
          "call": "units(\"b.csv\")",
          "want": 0,
          "files": {
            "b.csv": "item,qty\n"
          }
        },
        {
          "call": "units(\"c.csv\")",
          "want": 12,
          "files": {
            "c.csv": "qty,item\n12,Roll\n"
          }
        }
      ],
      "uses": [
        "call:DictReader"
      ],
      "reference": "https://docs.python.org/3/library/csv.html",
      "trap": "`len` of a list of orders counts rows. The kitchen needs the sum of their quantities."
    },
    {
      "key": "write-csv",
      "title": "Hand a table to someone else",
      "needs": [
        50,
        57,
        68,
        69,
        74
      ],
      "story": "Create a table a coworker can open without fixing the columns.",
      "why": "A writer knows how to surround a field with quotes when it contains a comma. The heading and each data row use the same two positions, so a reader can connect each label to the right value.",
      "everyday": "A spreadsheet has a cell for each value. Put each value into a separate place in a list. The writer handles the lines between cells.",
      "tip": "Read the finished file with a reader to check it. The number of columns in each row matters more than the punctuation in the raw file.",
      "idea": "Two fields that look fine on screen can become three columns if you join them with commas by hand. Use `csv.writer` to put one list of values into one row. Give the first row the labels your reader will expect.",
      "demo": [
        [
          "import csv\nfrom pathlib import Path",
          "Tools",
          "Use csv for the table and Path to see the finished text."
        ],
        [
          "with open(\"out.csv\", \"w\", newline=\"\", encoding=\"utf-8\") as f:",
          "A new table",
          "Write mode starts a fresh file. Let the CSV module handle the line endings."
        ],
        [
          "    table = csv.writer(f)\n    table.writerow([\"name\", \"qty\"])",
          "Heading",
          "Each element in this list is one cell. The writer adds the row ending."
        ],
        [
          "    table.writerow([\"Tea, iced\", 2])",
          "One sale",
          "A comma in the first cell will be protected inside quotes."
        ],
        [
          "print(Path(\"out.csv\").read_text(encoding=\"utf-8\").strip())",
          "Check",
          "The writer has finished, so it is safe to read the result."
        ]
      ],
      "output": "name,qty\n\"Tea, iced\",2",
      "change": [
        "Tea, iced",
        "Tea",
        "name,qty\nTea,2",
        "The simple name needs no extra quotes. Both files still have two columns."
      ],
      "predict": [
        "import csv\nfrom pathlib import Path\nwith open(\"a.csv\", \"w\", newline=\"\") as f:\n    csv.writer(f).writerow([\"A\", 4])\nprint(Path(\"a.csv\").read_text().strip())",
        "A,4",
        "Read the two cells with a comma between them and no brackets."
      ],
      "job": "Use `csv.writer` in `export_orders(name, counts)`. Write a UTF-8 CSV headed `item,qty` with one row per item in alphabetical order. Return the number of data rows. A report with no orders still needs its heading.",
      "starter": "import csv\n\ndef export_orders(name, counts):\n    with open(name, \"w\", newline=\"\", encoding=\"utf-8\") as f:\n        table = csv.writer(f)\n        table.writerow([\"item\", \"qty\"])\n    return 0",
      "hint": "Use a loop inside the open block. Send the item and quantity to writerow as two values.",
      "checks": [
        {
          "call": "export_orders(\"out.csv\", {\"Tea, iced\":2,\"Bread\":4})",
          "want": 2,
          "verify": "import csv\nwith open(\"out.csv\",newline=\"\") as f:\n    assert list(csv.reader(f))==[[\"item\",\"qty\"],[\"Bread\",\"4\"],[\"Tea, iced\",\"2\"]], \"Check column order, quotes and sorting.\""
        },
        {
          "call": "export_orders(\"a.csv\", {})",
          "want": 0,
          "verify": "import csv\nwith open(\"a.csv\",newline=\"\") as f:\n    assert list(csv.reader(f))==[[\"item\",\"qty\"]], \"Keep the heading even with no data.\""
        },
        {
          "call": "export_orders(\"b.csv\", {\"Café\":3})",
          "want": 1,
          "verify": "import csv\nwith open(\"b.csv\",encoding='utf-8',newline=\"\") as f:\n    assert list(csv.reader(f))==[[\"item\",\"qty\"],[\"Café\",\"3\"]]"
        }
      ],
      "reference": "https://docs.python.org/3/library/csv.html",
      "uses": [
        "call:writerow"
      ],
      "trap": "Passing the word Tea directly to writerow can split it into individual letters. A list tells the writer where cells begin and end."
    },
    {
      "key": "safe-save",
      "title": "Keep the last good copy",
      "needs": [
        38,
        64,
        66,
        70,
        73
      ],
      "story": "Replace yesterday’s report only after today’s is ready.",
      "why": "The live file still says Old while the draft is being prepared. If its contents pass the check, replace moves the draft into the final spot. If the check fails the old report is still there.",
      "everyday": "Imagine printing a new schedule before taking yesterday’s copy off a noticeboard. A jam in the printer leaves something useful on the wall.",
      "tip": "Use a separate temporary name in the same folder. Real applications with multiple writers should give each writer its own temporary file.",
      "idea": "Opening the only good report for writing clears it before you know the new one will work. For this single-writer exercise, write a second file, verify it and use `replace` to put the finished file in the original spot. Keep both in the same folder.",
      "demo": [
        [
          "from pathlib import Path\nlive = Path(\"board.txt\")\nlive.write_text(\"Old\", encoding=\"utf-8\")",
          "Last good copy",
          "The practice folder has a working report."
        ],
        [
          "draft = Path(\"board.tmp.txt\")\ndraft.write_text(\"New\", encoding=\"utf-8\")",
          "Prepare",
          "This separate draft gives you something to check before touching the old file."
        ],
        [
          "if draft.read_text(encoding=\"utf-8\").strip() != \"\":",
          "Decide",
          "Here the desk requires at least one nonblank line."
        ],
        [
          "    draft.replace(live)",
          "Swap",
          "The draft becomes board.txt. The draft name is no longer needed."
        ],
        [
          "print(live.read_text(encoding=\"utf-8\"))",
          "Inspect",
          "Read the report a user would see."
        ]
      ],
      "output": "New",
      "change": [
        "\"New\"",
        "\"   \"",
        "Old",
        "An all-space report fails the check. The last good copy stays on the board."
      ],
      "predict": [
        "from pathlib import Path\np = Path(\"draft.txt\")\np.write_text(\"OK\")\np.replace(\"live.txt\")\nprint(Path(\"live.txt\").read_text())",
        "OK",
        "Which name now holds the text you wrote?"
      ],
      "job": "Write `update(text)` for `report.txt`. Reject blank or all-space text by returning `False` and leaving the old file alone. Otherwise write `pending.txt`, use `replace` to move it over `report.txt` and return `True`. Keep the new text exactly.",
      "starter": "from pathlib import Path\n\ndef update(text):\n    Path(\"report.txt\").write_text(text, encoding=\"utf-8\")\n    return True",
      "hint": "Check before replacing. Ask which file should still contain the original if the incoming text is empty.",
      "checks": [
        {
          "call": "update(\"  \")",
          "want": false,
          "files": {
            "report.txt": "Yesterday"
          },
          "verify": "from pathlib import Path\nassert Path(\"report.txt\").read_text()==\"Yesterday\",\"An empty update must keep the old file.\""
        },
        {
          "call": "update(\" New \\n\")",
          "want": true,
          "files": {
            "report.txt": "Old"
          },
          "verify": "from pathlib import Path\nassert Path(\"report.txt\").read_text()==\" New \\n\" and not Path(\"pending.txt\").exists(),\"Keep the exact new text under the final name.\""
        },
        {
          "call": "update(\"First\")",
          "want": true,
          "verify": "from pathlib import Path\nassert Path(\"report.txt\").read_text()==\"First\""
        }
      ],
      "uses": [
        "call:replace"
      ],
      "trap": "Replacing a file still removes the previous version when it succeeds. Keep a separate backup when you need a history of earlier versions."
    },
    {
      "key": "delivery-report",
      "title": "Build a delivery report",
      "needs": [
        45,
        52,
        55,
        70,
        71,
        72,
        74,
        75,
        76
      ],
      "story": "Turn a messy delivery list into totals and a count of rows that need attention.",
      "why": "A delivery line can have a perfectly good name and a bad quantity. Decide what counts as usable first. Then the successes can feed one running total while the mistakes feed another.",
      "everyday": "A receiving clerk puts usable slips in one pile and questionable slips in another. Neither pile disappears just because a slip in the other pile is difficult.",
      "tip": "Start with a single row, then try repeated names, a bad number and an empty file with only a heading. Open the original and the finished report side by side.",
      "idea": "You know how to read a table and save a dictionary. Now decide what a useful result means. The store wants totals for the good rows and a warning about the rest. Keep the original delivery file so someone can check it later.",
      "demo": [
        [
          "lines = [\"3\", \"bad\", \"2\"]\nunits = 0\nrejected = 0",
          "Start",
          "Keep a quantity and a separate count of problems."
        ],
        [
          "for raw in lines:\n    if raw.isdecimal() and int(raw) > 0:",
          "Check in order",
          "Python checks the left side of and first. When the first answer is no it skips the conversion, which protects you from trying int on a word."
        ],
        [
          "        units = units + int(raw)\n    else:\n        rejected = rejected + 1",
          "Two outcomes",
          "A usable row adds its quantity. Any other row adds one to the problem count."
        ],
        [
          "print({\"units\": units, \"bad\": rejected})",
          "Summarize",
          "Group both results into one dictionary so the caller can keep them together."
        ]
      ],
      "output": "{'units': 5, 'bad': 1}",
      "change": [
        "\"bad\"",
        "\"4\"",
        "{'units': 9, 'bad': 0}",
        "One corrected entry adds four units and removes one problem."
      ],
      "predict": [
        "bad = 0\nfor text in [\"0\", \"2\", \"no\"]:\n    if text.isdecimal() and int(text) > 0:\n        print(text)\n    else:\n        bad = bad + 1\nprint(\"Bad\", bad)",
        "2\nBad 2",
        "Reject zero and the word. The last display is outside the loop."
      ],
      "job": "Build `deliveries(name)` from a blank file. Read the supplied UTF-8 CSV with `item,qty` headings and two fields per row. Trim both fields and lowercase the item. Reject a blank name or a quantity that isn’t a positive whole number written in digits. Combine valid quantities by item. Save and return a dictionary like `{\"counts\": {\"tea\": 5}, \"bad\": 1}`. Write it as JSON in `summary.json`. Keep the input file unchanged.",
      "starter": "",
      "hint": "Get the reader working first. Once your dictionary is right, save it with json.dumps. The number of bad rows is separate from the total of valid quantities.",
      "checks": [
        {
          "call": "deliveries(\"delivery.csv\")",
          "files": {
            "delivery.csv": "item,qty\nTea,2\n TEA , 3\npie,no\n"
          },
          "want": {
            "counts": {
              "tea": 5
            },
            "bad": 1
          },
          "verify": "from pathlib import Path\nimport json\nassert Path(\"delivery.csv\").read_text(encoding=\"utf-8\")==\"item,qty\\nTea,2\\n TEA , 3\\npie,no\\n\", \"Keep the input intact.\"\nassert json.loads(Path(\"summary.json\").read_text(encoding=\"utf-8\"))==result, \"Save the same board you return.\""
        },
        {
          "call": "deliveries(\"empty.csv\")",
          "files": {
            "empty.csv": "item,qty\n"
          },
          "want": {
            "counts": {},
            "bad": 0
          },
          "verify": "from pathlib import Path\nimport json\nassert Path(\"empty.csv\").read_text(encoding=\"utf-8\")==\"item,qty\\n\", \"Keep the input intact.\"\nassert json.loads(Path(\"summary.json\").read_text(encoding=\"utf-8\"))==result, \"Save the same board you return.\""
        },
        {
          "call": "deliveries(\"b.csv\")",
          "files": {
            "b.csv": "item,qty\n\"Beans, green\",2\n,1\npie,0\nrice,-3\n"
          },
          "want": {
            "counts": {
              "beans, green": 2
            },
            "bad": 3
          },
          "verify": "from pathlib import Path\nimport json\nassert Path(\"b.csv\").read_text(encoding=\"utf-8\")==\"item,qty\\n\\\"Beans, green\\\",2\\n,1\\npie,0\\nrice,-3\\n\", \"Keep the input intact.\"\nassert json.loads(Path(\"summary.json\").read_text(encoding=\"utf-8\"))==result, \"Save the same board you return.\""
        },
        {
          "call": "deliveries(\"c.csv\")",
          "files": {
            "c.csv": "qty,item\n4,Café\n2,cake\n"
          },
          "want": {
            "counts": {
              "café": 4,
              "cake": 2
            },
            "bad": 0
          },
          "verify": "from pathlib import Path\nimport json\nassert Path(\"c.csv\").read_text(encoding=\"utf-8\")==\"qty,item\\n4,Café\\n2,cake\\n\", \"Keep the input intact.\"\nassert json.loads(Path(\"summary.json\").read_text(encoding=\"utf-8\"))==result, \"Save the same board you return.\""
        }
      ],
      "trap": "The letters in a quantity must be checked before conversion. One bad row should never stop you reading the next good one.",
      "reference": "https://docs.python.org/3/library/csv.html"
    }
  ]
};
