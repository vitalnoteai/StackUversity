import type { Unit } from "./model.ts";

export const graduation: Unit = {
  "name": "Build an app of your own",
  "purpose": "Choose a real job small enough for one input box. Write the Python that responds, saves the result and recovers from a mistake. Your own examples become tests.",
  "finish": "Build your own desktop interface, run the same rules on your phone, release privately and return a week later to add a preview.",
  "reference": "https://docs.python.org/3/tutorial/inputoutput.html#saving-structured-data-with-json",
  "lessons": [
    {
      "key": "app-idea",
      "title": "Choose a job worth doing",
      "needs": [
        72,
        116,
        141,
        175,
        187
      ],
      "story": "Choose who will use your app and what one entry should accomplish.",
      "why": "Picture a person in the middle of a task. What do they already know? What should they type? What should they see or remember afterward? If an idea needs ten screens, pick the smallest part that would save that person a trip, a count or a note.",
      "everyday": "Someone waters a plant and wants the date saved. Someone else wants to log minutes spent practicing. Both need a clear question, a useful response and a record that survives closing the app.",
      "tip": "Use a fictional person and invented entries. Choose something you can check on paper. Keep sensitive information and passwords out of this practice project.",
      "idea": "Choose a real person and one small task they often repeat. Your app will take one entry, keep a record and reply. StackUversity provides a form for your phone. You will also write your own Tkinter window for the same job on a computer.",
      "demo": [
        [
          "import json\ntext = '{\"title\":\"Water log\",\"person\":\"A gardener\",\"purpose\":\"Remember when I watered each plant\",\"prompt\":\"Plant watered today\"}'",
          "An example plan",
          "Inside the outer Python quotes is JSON. Each name and text value has double quotes. Your plan.json file needs just the JSON, without the single quotes around it."
        ],
        [
          "plan = json.loads(text)",
          "Read the plan",
          "Use the four names as keys. The title names the app. The person and purpose explain who it helps and why."
        ],
        [
          "print(plan[\"title\"])\nprint(plan[\"prompt\"])",
          "Imagine the screen",
          "The title and prompt are the words people will actually see above the input box."
        ]
      ],
      "output": "Water log\nPlant watered today",
      "change": [
        "Plant watered today",
        "Which plant did you water?",
        "Water log\nWhich plant did you water?",
        "Only the label above the box changes. You can improve the question before writing a single rule."
      ],
      "predict": [
        "plan = {\"title\": \"Repair list\", \"prompt\": \"What needs fixing?\"}\nprint(plan[\"prompt\"])",
        "What needs fixing?",
        "The prompt is the short instruction for the person entering something."
      ],
      "job": "Fill the four empty strings in `plan.json` with your own idea. Give it a title, name the person it helps, describe the purpose in a sentence and write a short prompt for one text box. Use a different phrase for each. Run tests shows the plan for review. Confirm only when you like it.",
      "starter": "{\n  \"title\": \"\",\n  \"person\": \"\",\n  \"purpose\": \"\",\n  \"prompt\": \"\"\n}",
      "hint": "Write inside the double quotes. A useful purpose explains what the person can do afterward. The prompt tells them exactly what to type now.",
      "checks": [
        {
          "label": "The plan is yours. The checks look for the four fields and clear lengths.",
          "observation": "What the lab should confirm",
          "want": "Ready to review",
          "verify": "plan=_brief()\nresult=\"Ready to review\""
        },
        {
          "label": "Check the words that will appear on the screen.",
          "observation": "What the lab should confirm",
          "want": "Title and prompt present",
          "verify": "plan=_brief()\nevidence=\"Your app idea is saved. The input box will say “\"+plan[\"prompt\"]+\"”.\"\nresult=\"Title and prompt present\""
        }
      ],
      "file": "plan.json",
      "project": true,
      "lab": "studio",
      "trap": "A prompt like Enter data makes a person guess. Describe the one thing they should enter. You can still edit the plan before you confirm."
    },
    {
      "key": "app-examples",
      "title": "Walk through two real uses",
      "needs": [
        72,
        82,
        188
      ],
      "story": "Write down what your app should say and remember before you code it.",
      "why": "The first entry starts from an empty record. The second begins where the first stopped. Looking at both can uncover a problem a single example misses, like replacing yesterday’s total every time.",
      "everyday": "Imagine putting a dollar in a jar, then adding two. The second receipt can say Added two. The jar should hold three. The message and the contents have different jobs.",
      "tip": "Write it out on paper first. Enter something, say the answer aloud and draw the record left behind. Repeat with a different entry. Choose one clear mistake your rule should refuse.",
      "idea": "An example is a little promise. An `entry` is text someone types. A `reply` is the text they should see. The `state` is a dictionary holding what the app remembers after that step. Put two steps in order in a list. You’ll run your Python against them next.",
      "demo": [
        [
          "steps = [\n    {\"entry\":\"1\", \"reply\":\"1 minute\", \"state\":{\"minutes\":1}},\n    {\"entry\":\"4\", \"reply\":\"5 minutes\", \"state\":{\"minutes\":5}}\n]",
          "Two visits",
          "Both entries are text. The remembered number is ready for arithmetic. A comma separates each row and the square brackets keep the visits in order."
        ],
        [
          "cases = {\"steps\": steps, \"reject\": \"-2\"}",
          "A mistake",
          "Add one piece of text the app should refuse. This example doesn’t allow negative minutes."
        ],
        [
          "last = cases[\"steps\"][1]\nprint(last[\"reply\"])\nprint(last[\"state\"][\"minutes\"])",
          "Check by hand",
          "Index 1 is the second row. The reply includes the unit. The dictionary keeps only the total as a number."
        ]
      ],
      "output": "5 minutes\n5",
      "change": [
        "steps\"][1]",
        "steps\"][0]",
        "1 minute\n1",
        "You’re looking at the first visit. The second entry hasn’t happened yet."
      ],
      "predict": [
        "row = {\"entry\":\"3\", \"reply\":\"8 points\", \"state\":{\"score\":8}}\nprint(row[\"entry\"], row[\"state\"][\"score\"])",
        "3 8",
        "The entry is what someone just typed. The score includes what they already had."
      ],
      "job": "Fill `cases.json` for your idea. Use two different text entries in order. For each, choose the exact text reply and the full changed dictionary after that entry. Start from `{}`. For `reject` choose a different, nonempty entry your app should refuse. Leave off extra spaces at the ends of text.",
      "starter": "{\n  \"steps\": [\n    {\n      \"entry\": \"\",\n      \"reply\": \"\",\n      \"state\": {}\n    },\n    {\n      \"entry\": \"\",\n      \"reply\": \"\",\n      \"state\": {}\n    }\n  ],\n  \"reject\": \"\"\n}",
      "hint": "Each step is one dictionary. The state inside it is another dictionary, such as {\"minutes\": 5}. In JSON, names and text use double quotes. Numbers you’ll add can stay numbers.",
      "checks": [
        {
          "label": "The lab will use these same examples to check the code you write.",
          "observation": "What the lab should confirm",
          "want": "Two changes in order",
          "verify": "examples=_cases()\nresult=\"Two changes in order\""
        },
        {
          "label": "Make the mistake different from both good entries.",
          "observation": "What the lab should confirm",
          "want": "One separate mistake",
          "verify": "cases=_cases()\nevidence=\"First try \"+repr(cases[\"steps\"][0][\"entry\"])+\", then \"+repr(cases[\"steps\"][1][\"entry\"])+\". Refuse \"+repr(cases[\"reject\"])+\".\"\nresult=\"One separate mistake\""
        }
      ],
      "file": "cases.json",
      "project": true,
      "context": {
        "plan.json": 188
      },
      "trap": "If today’s entry adds four minutes to the one already saved, the second state should say five. The lab can check the shape of your plan. You decide if its promises make sense."
    },
    {
      "key": "app-heart",
      "title": "Write the rule from a blank file",
      "needs": [
        52,
        55,
        88,
        102,
        189
      ],
      "story": "Turn what someone types into a reply and a record they can use again.",
      "why": "The caller owns the dictionary. Updating an item in it leaves a change the caller can keep. Giving the name state a different dictionary only changes which one your function sees. Return a message separately so the person can see the result.",
      "everyday": "A helper writes the new score on a shared board and calls out the score to the team. The board is the memory. The spoken words are the reply.",
      "tip": "Open cases.json for your two examples, then switch back to rules.py. If the calculation on paper was wrong, you can correct the examples before testing the rule.",
      "idea": "Start from a blank Python file. Give the app one function called `handle(state, entry)`. It receives the dictionary so far and the text the person entered. Change the dictionary in place. Return the exact reply. The next call should be able to pick up where this one finished.",
      "demo": [
        [
          "def handle(state, entry):\n    color = entry.strip().lower()",
          "Read the box",
          "For a vote counter, each entry is a color. Remove extra spaces and use one spelling for capitals and lowercase."
        ],
        [
          "    state[color] = state.get(color, 0) + 1",
          "Remember a vote",
          "Use zero for a color you haven’t seen. Add one vote inside the original dictionary."
        ],
        [
          "    return f\"{color} has {state[color]}\"",
          "Answer the person",
          "An f-string combines the color with its new count. The caller gets text."
        ],
        [
          "votes = {}\nprint(handle(votes, \"Blue\"))\nprint(handle(votes, \"blue\"))\nprint(votes)",
          "Use it twice",
          "Both calls share votes. The second one can see the first vote."
        ]
      ],
      "output": "blue has 1\nblue has 2\n{'blue': 2}",
      "change": [
        "handle(votes, \"blue\")",
        "handle(votes, \"Red\")",
        "blue has 1\nred has 1\n{'blue': 1, 'red': 1}",
        "The second vote goes to someone else. The board keeps both names."
      ],
      "predict": [
        "def add(s, text):\n    s[\"m\"] = s.get(\"m\", 0) + int(text)\n    return f'{s[\"m\"]}'\ns = {}\nadd(s, \"6\")\nprint(add(s, \"4\"))",
        "10",
        "The first call has no print line, but it still changes the dictionary."
      ],
      "job": "Write `handle(state, entry)` in `my_app/rules.py` for your own two examples. Change the supplied dictionary and return the text reply. Your second call receives the first call’s saved data. Write the general rule a third person could use. Handle mistakes in the next lesson.",
      "starter": "",
      "hint": "Read the two rows together. Which values come from entry? Which should already be in state? Work out one change, then return what the person should see.",
      "checks": [
        {
          "label": "The lab starts with an empty dictionary and tries your two entries.",
          "observation": "What the lab should confirm",
          "want": "Both replies and records match",
          "verify": "_rule(handle,_cases(),False)\nresult=\"Both replies and records match\""
        },
        {
          "label": "Start over with an empty record to make sure previous runs don’t leak in.",
          "observation": "What the lab should confirm",
          "want": "A fresh start works",
          "verify": "_rule(handle,_cases(),False)\nevidence=\"Two visits matched the replies and saved data you chose.\"\nresult=\"A fresh start works\""
        }
      ],
      "file": "my_app/rules.py",
      "project": true,
      "context": {
        "plan.json": 188
      },
      "from": {
        "cases.json": 189
      },
      "extras": {
        "cases.json": ""
      },
      "uses": [
        "FunctionDef",
        "Return"
      ],
      "trap": "Typing both answers straight into your function may fool two examples. Try a third entry yourself. You’ll need to show a different visit works later."
    },
    {
      "key": "app-refuse",
      "title": "Keep a mistake from changing the record",
      "needs": [
        38,
        84,
        190
      ],
      "story": "Give a person a chance to correct an entry without losing earlier work.",
      "why": "A bad entry can arrive before there’s any record or after someone has already entered a lot. Refuse it before changing a single item. A useful error message tells the person what they can do next.",
      "everyday": "A librarian checks a book’s label before recording a return. If the label is unreadable, the librarian asks for help and leaves the borrower’s list alone.",
      "tip": "Try an empty string, a few spaces and the specific mistake in your examples. Check the dictionary after each. The error message should make sense to someone who hasn’t seen the code.",
      "idea": "People tap a button with the box still empty. They also enter values that look fine but don’t make sense for the job. Decide what counts as a real answer. Use `raise ValueError(...)` to stop before a mistake becomes a saved change.",
      "demo": [
        [
          "def vote(board, text):\n    word = text.strip().lower()",
          "Look first",
          "An entry made of spaces becomes empty. We still haven’t touched the board."
        ],
        [
          "    if word not in (\"blue\", \"red\"):\n        raise ValueError(\"Choose blue or red.\")",
          "Give a way forward",
          "Only the two listed colors are allowed. The message names both valid choices."
        ],
        [
          "    board[word] = board.get(word, 0) + 1",
          "Write after checking",
          "Only a valid entry reaches this line."
        ],
        [
          "votes = {\"red\": 1}\ntry:\n    vote(votes, \" \")\nexcept ValueError as error:\n    print(error)\nprint(votes)",
          "Read what’s left",
          "The caller displays the explanation. The earlier vote is safe."
        ]
      ],
      "output": "Choose blue or red.\n{'red': 1}",
      "change": [
        "vote(votes, \" \")",
        "vote(votes, \"red\")",
        "{'red': 2}",
        "A recognized entry reaches the update. There is no error to show."
      ],
      "predict": [
        "saved = {\"n\": 3}\ntry:\n    if not \"   \".strip():\n        raise ValueError(\"Enter a name\")\n    saved[\"n\"] += 1\nexcept ValueError:\n    pass\nprint(saved[\"n\"])",
        "3",
        "The exception skips the addition."
      ],
      "job": "Extend your own `handle` function. Raise `ValueError` with a helpful message for a blank entry, spaces alone and the rejected entry in `cases.json`. Keep the dictionary exactly as it was. Your two valid entries must still work.",
      "starter": "def handle(state, entry):\n    pass",
      "hint": "Place the checks before the first change to state. Check the actual reason an entry is wrong so similar mistakes will be caught too.",
      "checks": [
        {
          "label": "The lab tests mistakes on both a new record and a used one.",
          "observation": "What the lab should confirm",
          "want": "Mistakes leave the record unchanged",
          "verify": "_rule(handle,_cases())\nresult=\"Mistakes leave the record unchanged\""
        },
        {
          "label": "Two correct entries must still work afterward.",
          "observation": "What the lab should confirm",
          "want": "Both good entries still work",
          "verify": "_rule(handle,_cases(),False)\nevidence=\"Blank, all-space and rejected entries left the saved answers unchanged.\"\nresult=\"Both good entries still work\""
        }
      ],
      "file": "my_app/rules.py",
      "project": true,
      "context": {
        "plan.json": 188
      },
      "from": {
        "my_app/rules.py": 190,
        "cases.json": 190
      },
      "extras": {
        "cases.json": ""
      },
      "trap": "A return statement with the words Bad entry still looks like a successful reply to the calling program. Use the error type your caller expects."
    },
    {
      "key": "app-storage",
      "title": "Reopen the last good record",
      "needs": [
        72,
        73,
        76,
        191
      ],
      "story": "Let someone close the app and find their work when they return.",
      "why": "A new user has no file. Start with an empty dictionary for that person. Someone with a damaged file has a different problem. Starting over silently could erase days of work. Let the error reach the caller so the original stays available for repair.",
      "everyday": "When you rewrite a list, finish the new copy before recycling the old one. A spilled drink halfway through the job should still leave you one readable list.",
      "tip": "For a first visit in the challenge, `if not f.exists()` should return an empty dictionary. Broken JSON already raises a kind of ValueError. Also check for valid JSON holding the wrong kind of value.",
      "idea": "Your rule keeps information in memory. Closing an app clears that memory. Add two functions to a separate file. `load` reads a saved dictionary. `save` prepares a complete replacement beside the old file, then swaps it in. The same pair can serve many different apps.",
      "demo": [
        [
          "import json\nfrom pathlib import Path\nf = Path(\"votes.json\")\nstate = {\"blue\": 2}",
          "Start with a record",
          "The path tells you where to find this person’s data. The dictionary holds the current result."
        ],
        [
          "pending = f.with_name(f.name + \".tmp\")\npending.write_text(json.dumps(state), encoding=\"utf-8\")\npending.replace(f)",
          "Finish before replacing",
          "with_name keeps the folder and changes just the final name. Write the new text into votes.json.tmp. Only a successful write reaches replace."
        ],
        [
          "if not f.exists():\n    raise FileNotFoundError(f)\nagain = json.loads(f.read_text(encoding=\"utf-8\"))\nif not isinstance(again, dict):\n    raise ValueError(\"Expected a vote record\")",
          "Read and check",
          "exists() asks if the file is there. This example just saved it, so a missing file would be a mistake. isinstance checks the type of the decoded value."
        ],
        [
          "print(again[\"blue\"])",
          "Confirm the save",
          "Read from the copy that came back from the file."
        ]
      ],
      "output": "2",
      "change": [
        "\"blue\": 2",
        "\"blue\": 5",
        "5",
        "The prepared file contains the new count, so reopening it gives five."
      ],
      "predict": [
        "import json\nvalue = json.loads(\"[]\")\nprint(isinstance(value, dict))",
        "False",
        "An empty list is valid JSON but can’t act as a dictionary."
      ],
      "job": "Write `load(path)` and `save(path, state)` in storage.py. Return `{}` for a missing file without creating it. Read and return a saved dictionary. Raise `ValueError` for bad JSON or a value that isn’t a dictionary. Save UTF-8 JSON through a temporary file beside the original using `replace`. Keep the old file when the save fails.",
      "starter": "",
      "hint": "Use Path(path) for each name. Convert state into JSON before touching the destination. In load, check for a missing file first and check the decoded type last.",
      "checks": [
        {
          "label": "The lab reopens a file, replaces its contents and tries several damaged records.",
          "observation": "What the lab should confirm",
          "want": "Good records reopen and damaged files stay intact",
          "verify": "_files(load,save)\nresult=\"Good records reopen and damaged files stay intact\""
        },
        {
          "label": "The lab also tries to save a value JSON cannot represent.",
          "observation": "What the lab should confirm",
          "want": "A failed save leaves the old file alone",
          "verify": "path=_Path(\"existing.json\")\npath.write_text('{\"last\": 7}',encoding='utf-8')\ntry:save(str(path),{\"invalid\":object()})\nexcept (TypeError,ValueError):pass\nelse:raise AssertionError(\"Report an error when JSON cannot hold the value.\")\nassert path.read_text(encoding='utf-8')=='{\"last\": 7}',\"The broken save lost the previous record.\"\nevidence=\"The old record survived an interrupted save and four damaged inputs stayed available for repair.\"\nresult=\"A failed save leaves the old file alone\""
        }
      ],
      "file": "my_app/storage.py",
      "project": true,
      "uses": [
        "call:replace",
        "call:loads",
        "call:dumps"
      ],
      "trap": "Catching every error and returning an empty dictionary treats damage as a new user. Only a missing file should start empty."
    },
    {
      "key": "app-submit",
      "title": "Connect the button to the whole job",
      "needs": [
        174,
        191,
        192
      ],
      "story": "Make one tap read, decide, save and reply in the right order.",
      "why": "Loading first gives the rule the last saved record. Let the rule decide whether the entry works. If it refuses, Python skips the rest of the function. Save only an accepted change and then return the answer.",
      "everyday": "A shop clerk looks up a stamp card, checks the purchase and marks the card before handing it back. If the purchase doesn’t count, the card stays as it was.",
      "tip": "Keep the work inside submit. Your phone form and the desktop window you build later can both call this same function.",
      "idea": "You now have three parts. `load` remembers what happened before, `handle` applies the rule, and `save` keeps the result. Give the screen a single function called `submit(path, entry)` to ask for all three in order. Make a fresh file for each person.",
      "demo": [
        [
          "def change(state, entry):\n    if not entry.strip():\n        raise ValueError(\"Name a task\")\n    state[\"task\"] = entry\n    return \"Added \" + entry",
          "Make one decision",
          "This example stores the latest task. Change raises an error before it touches the record if the box is empty."
        ],
        [
          "def submit(book, entry):\n    working = book.copy()\n    reply = change(working, entry)",
          "Work on a copy",
          "A simple flat dictionary stands in for a saved file. Your real load function will give you a new dictionary each time."
        ],
        [
          "    book.update(working)\n    return reply",
          "Keep a successful change",
          "update copies entries into the original. Your app calls save here. An error above skips both lines."
        ],
        [
          "book = {}\nprint(submit(book, \"Read\"))\nprint(book[\"task\"])",
          "Check the result",
          "Look at both the reply and what survived the call."
        ]
      ],
      "output": "Added Read\nRead",
      "change": [
        "\"Read\"",
        "\"Walk\"",
        "Added Walk\nWalk",
        "The person picked a different task. Both the message and saved record change together."
      ],
      "predict": [
        "def run():\n    raise ValueError(\"Check name\")\n    print(\"Saved\")\ntry:\n    run()\nexcept ValueError as err:\n    print(err)",
        "Check name",
        "An error skips the rest of the function, including the success message."
      ],
      "job": "In `my_app/__init__.py`, import `handle` from `.rules` and `load, save` from `.storage`. Write `submit(path, entry)` to load the dictionary, call your rule, save the changed dictionary and return the reply. Pass errors through without saving. The lab tries two different file names.",
      "starter": "",
      "hint": "Follow the same path through load and save. Store the reply in its own name until the save finishes. Don’t return early.",
      "checks": [
        {
          "label": "Try both visits and start a second person in a separate file.",
          "observation": "What the lab should confirm",
          "want": "Both records reopen independently",
          "verify": "_exercise(my_app,_cases())\nresult=\"Both records reopen independently\""
        },
        {
          "label": "Try your rejected entry and damaged saved data.",
          "observation": "What the lab should confirm",
          "want": "No failed change was saved",
          "verify": "_damage(my_app,_cases())\nevidence=\"Your app kept two people’s files separate and refused to overwrite a damaged record.\"\nresult=\"No failed change was saved\""
        }
      ],
      "file": "my_app/__init__.py",
      "project": true,
      "context": {
        "cases.json": 191
      },
      "from": {
        "my_app/rules.py": 191,
        "my_app/storage.py": 192
      },
      "extras": {
        "my_app/rules.py": "",
        "my_app/storage.py": ""
      },
      "uses": [
        "ImportFrom",
        "call:handle",
        "call:load",
        "call:save"
      ],
      "trap": "If you return the message before calling save, the screen can claim success while the file still holds yesterday’s entry."
    },
    {
      "key": "app-tests",
      "title": "Find out if your tests can fail",
      "needs": [
        83,
        86,
        109,
        122,
        184,
        193
      ],
      "story": "Make sure your own checks notice a wrong reply or a lost change.",
      "why": "Run your test against the working rule first. Then give it a copy with a mistake. If both versions pass, the checks are missing something. A useful test can tell them apart.",
      "everyday": "A smoke alarm in a quiet room tells you very little. Pressing its test button tells you whether it can actually make a noise.",
      "tip": "Give the rule a new dictionary once, before you start the loop. Take a deep copy before trying a mistake. It keeps earlier values even if a list inside the dictionary changes.",
      "idea": "A working reply can hide a missing save. A saved record can hide a wrong reply. Check both after every entry, then check what a rejected entry leaves behind. The lab hands your test four broken versions of the rule. Each has to make your test fail.",
      "demo": [
        [
          "from copy import deepcopy\ndef expect_refusal(change, state):\n    before = deepcopy(state)",
          "Keep a separate record",
          "A deep copy also copies the lists and dictionaries inside. A shallow copy can leave you holding the same list."
        ],
        [
          "    try:\n        change(state, \"\")\n    except ValueError:\n        assert state == before\n    else:\n        raise AssertionError(\"Entry accepted\")",
          "Check a refusal",
          "This test checks one blank entry. The else belongs to try. It runs only if the change didn’t raise an error. That would mean the blank entry slipped through."
        ],
        [
          "def register(book, name):\n    if not name:\n        raise ValueError(\"Name needed\")\n    book[\"names\"].append(name)",
          "Choose the rule to try",
          "A new name goes on the list. A blank one should be refused with the list intact."
        ],
        [
          "book = {\"names\":[\"Jo\"]}\nexpect_refusal(register, book)\nprint(book[\"names\"])",
          "Look again",
          "The test finishes quietly. Only the original name remains. In your challenge, loop through the good examples before testing the mistake."
        ]
      ],
      "output": "['Jo']",
      "change": [
        "[\"Jo\"]",
        "[\"Jo\", \"Kim\"]",
        "['Jo', 'Kim']",
        "Both names are still there. A refused entry should preserve the whole record, however long it is."
      ],
      "predict": [
        "try:\n    value = int(\"3\")\nexcept ValueError:\n    print(\"Bad\")\nelse:\n    print(\"Accepted\")",
        "Accepted",
        "With no exception the else block runs."
      ],
      "job": "Write `check(handle, cases)` in `test_app.py`. Use a loop to assert the reply and full state after each example. Try `cases[\"reject\"]`. Require `ValueError` and an unchanged dictionary. Raise `AssertionError` if any promise fails. Finish quietly for a working rule. The lab supplies your cases as a dictionary.",
      "starter": "",
      "hint": "For each row in cases[\"steps\"], call handle once with state and row[\"entry\"]. Assert the reply and saved state. After the loop, take a deep copy before trying cases[\"reject\"].",
      "checks": [
        {
          "label": "Your check should accept your working Python rule.",
          "observation": "What the lab should confirm",
          "want": "The working rule passes",
          "verify": "from my_app.rules import handle\nassert check(handle,_cases()) is None,\"A passing check should finish quietly.\"\nresult=\"The working rule passes\""
        },
        {
          "label": "A version gives the wrong second reply.",
          "observation": "What the lab should confirm",
          "want": "The test notices the problem",
          "verify": "from my_app.rules import handle\n_catch(check,handle,_cases(),'reply')\nresult=\"The test notices the problem\""
        },
        {
          "label": "A version saves an extra value.",
          "observation": "What the lab should confirm",
          "want": "The test notices the problem",
          "verify": "from my_app.rules import handle\n_catch(check,handle,_cases(),'save')\nresult=\"The test notices the problem\""
        },
        {
          "label": "A version accepts your rejected entry.",
          "observation": "What the lab should confirm",
          "want": "The test notices the problem",
          "verify": "from my_app.rules import handle\n_catch(check,handle,_cases(),'accept')\nresult=\"The test notices the problem\""
        },
        {
          "label": "An error changes the dictionary before raising.",
          "observation": "What the lab should confirm",
          "want": "The test notices the problem",
          "verify": "from my_app.rules import handle\n_catch(check,handle,_cases(),'corrupt')\nevidence=\"Your test caught four broken rules and accepted the working one.\"\nresult=\"The test notices the problem\""
        }
      ],
      "file": "test_app.py",
      "project": true,
      "context": {
        "cases.json": 191,
        "my_app/rules.py": 193,
        "my_app/storage.py": 193,
        "my_app/__init__.py": 193
      },
      "uses": [
        "Assert",
        "For",
        "Try"
      ],
      "trap": "A test that always raises an error can catch every broken rule. That’s why the good rule also has to pass.",
      "reference": "https://docs.python.org/3/library/copy.html"
    },
    {
      "key": "app-repair",
      "title": "Fix a double submission",
      "needs": [
        79,
        88,
        126,
        166,
        194
      ],
      "story": "Repair another developer’s code when a phone sends the same request twice.",
      "why": "A reply can be delayed after a change has already gone through. Repeating the request must give the first answer without repeating the change. If the first attempt failed, there is no successful answer to reuse.",
      "everyday": "Two copies of receipt 54 describe one sale. Receipt 55 can list the same item and still be a new sale. The receipt number tells you which is which.",
      "tip": "Use the ticket number as the key. Two separate requests can contain the same words. Keep a reply only after the action succeeds.",
      "idea": "In this repair job the app gives each attempt a ticket. A retry carries the same ticket. Read the unfamiliar function in the challenge in the order Python runs it. Find the first line that can charge a customer twice. The examples here assume one request finishes before another starts.",
      "demo": [
        [
          "saved = {\"A\": \"Already booked\"}\ndef book(ticket):",
          "Recognize a retry",
          "The dictionary records one successful booking. This request may be a second copy."
        ],
        [
          "    if ticket in saved:\n        return saved[ticket]",
          "Look before acting",
          "A known ticket already has an answer. Return it immediately."
        ],
        [
          "    print(\"Booking\")\n    saved[ticket] = \"Booked\"\n    return saved[ticket]",
          "Do the work once",
          "Only a new ticket reaches this part. Store the answer once the booking succeeds."
        ],
        [
          "print(book(\"A\"))",
          "Read the trace",
          "Only the old reply appears. No second booking took place."
        ]
      ],
      "output": "Already booked",
      "change": [
        "book(\"A\")",
        "book(\"B\")",
        "Booking\nBooked",
        "B is a new ticket. This time both the work and the reply are visible."
      ],
      "predict": [
        "seen = {}\nfor ticket in [3, 3, 4]:\n    if ticket not in seen:\n        seen[ticket] = \"done\"\n        print(ticket)",
        "3\n4",
        "The second 3 is already recorded. Ticket 4 still needs work."
      ],
      "job": "Repair `receive(ticket, entry, replies, apply)`. For a known ticket return its saved answer without calling `apply`. For a new one call `apply(entry)` once, save its reply under the ticket and return it. Leave a failed ticket available for another try. Two tickets can have identical entries.",
      "starter": "def receive(ticket, entry, replies, apply):\n    reply = apply(entry)\n    if ticket in replies:\n        return replies[ticket]\n    replies[entry] = reply\n    return reply",
      "hint": "On paper, give both requests the same ticket. Mark each time apply runs. Check which key you used for the saved answer.",
      "checks": [
        {
          "call": "receive(\"A\", \"blue\", replies, update)",
          "want": "BLUE",
          "label": "The lab supplies update, which returns the entry in capitals and records each call.",
          "before": "attempts=[]\ndef update(text):\n    attempts.append(text)\n    if text==\"bad\":raise ValueError(\"Check entry\")\n    return text.upper()\nreplies={}",
          "verify": "assert attempts==[\"blue\"] and replies=={\"A\":\"BLUE\"}, \"Save the reply under A.\""
        },
        {
          "call": "receive(\"A\", \"red\", replies, update)",
          "want": "BLUE",
          "before": "attempts=[]\ndef update(text):\n    attempts.append(text)\n    if text==\"bad\":raise ValueError(\"Check entry\")\n    return text.upper()\nreplies={}\nreplies={\"A\":\"BLUE\"}",
          "verify": "assert not attempts, \"The same ticket ran the action twice.\""
        },
        {
          "call": "receive(\"B\", \"blue\", replies, update)",
          "want": "BLUE",
          "before": "attempts=[]\ndef update(text):\n    attempts.append(text)\n    if text==\"bad\":raise ValueError(\"Check entry\")\n    return text.upper()\nreplies={}\nreplies={\"A\":\"BLUE\"}",
          "verify": "assert attempts==[\"blue\"] and len(replies)==2, \"A different ticket deserves its own action.\""
        },
        {
          "call": "receive(\"A\", \"bad\", replies, update)",
          "want": null,
          "before": "attempts=[]\ndef update(text):\n    attempts.append(text)\n    if text==\"bad\":raise ValueError(\"Check entry\")\n    return text.upper()\nreplies={}",
          "raises": "ValueError"
        },
        {
          "call": "receive(\"C\", \"new\", replies, update)",
          "want": "NEW",
          "before": "attempts=[]\ndef update(text):\n    attempts.append(text)\n    if text==\"bad\":raise ValueError(\"Check entry\")\n    return text.upper()\nreplies={}",
          "verify": "try:receive(\"D\",\"bad\",replies,update)\nexcept ValueError:pass\nassert \"D\" not in replies,\"Do not save failed attempts.\"\nassert receive(\"D\",\"ok\",replies,update)==\"OK\" and attempts==[\"new\",\"bad\",\"ok\"],\"A corrected retry should run.\"\nevidence=\"A repeat ticket ran once. A failed attempt could be corrected.\""
        }
      ],
      "file": "inbox.py",
      "trap": "This fix handles one request at a time in one running program. Two devices acting at the same time would need a shared place that can accept a ticket only once."
    },
    {
      "key": "app-third",
      "title": "Try something you didn’t code for",
      "needs": [
        154,
        193,
        194,
        195
      ],
      "story": "Pick a third entry that might expose a bad assumption.",
      "why": "Two examples often fit more than one rule. A program that always returns the last amount can look fine until a person uses the same record again. Pick a third example that separates the rule you meant from a likely mistake.",
      "everyday": "A person testing a light switch flips it on, off and on again. The third flip catches a switch that worked only once.",
      "tip": "Try the smallest allowed amount, another name, a repeated category or a different spelling. Choose a new entry your rule should accept. Work out its answer on paper before running it.",
      "idea": "Keep your two original examples. Make a new prediction using the dictionary left after the second one. Extend the list of examples with the next visit. Run both the real app and the test you wrote. If either fails, repair the part that made the wrong assumption.",
      "demo": [
        [
          "steps = [{\"entry\":\"2\", \"total\":2}, {\"entry\":\"4\", \"total\":6}]",
          "Keep two promises",
          "The second total counts both visits."
        ],
        [
          "steps.append({\"entry\":\"1\", \"total\":7})",
          "Add a new visit",
          "Write the expected answer before trying the code. In a JSON file add a comma and another row before the closing square bracket."
        ],
        [
          "score = 0\nfor row in steps:\n    score += int(row[\"entry\"])\n    print(score == row[\"total\"])",
          "Replay from the beginning",
          "Each answer is checked at the point it should be true. A later success cannot hide an earlier mistake."
        ]
      ],
      "output": "True\nTrue\nTrue",
      "change": [
        "\"total\":7",
        "\"total\":6",
        "True\nTrue\nFalse",
        "The last expectation forgot the new point. You can see exactly where the two stories part."
      ],
      "predict": [
        "state = {\"visits\": 2}\nfor text in [\"1\", \"3\"]:\n    state[\"visits\"] += int(text)\nprint(state[\"visits\"])",
        "6",
        "Start from two saved visits. Add one, then three."
      ],
      "job": "Add one new step to the end of `cases.json`. Use a different entry that should be accepted, its exact reply and the resulting changed state. Keep the first two steps and reject entry. Run tests tries your app and your own checks. Repair any code or tests that only worked for two entries.",
      "starter": "{\n  \"steps\": [\n    {\n      \"entry\": \"\",\n      \"reply\": \"\",\n      \"state\": {}\n    },\n    {\n      \"entry\": \"\",\n      \"reply\": \"\",\n      \"state\": {}\n    }\n  ],\n  \"reject\": \"\"\n}",
      "hint": "Copy the shape of the second step and put a comma before the new one. Start your calculation from the end of step two. Your tests should loop over all the steps.",
      "checks": [
        {
          "label": "The new case must extend the two original examples.",
          "observation": "What the lab should confirm",
          "want": "Three visits in order",
          "verify": "old=_json.loads(_earlier[\"cases.json\"])\ncases=_cases(3)\nassert old[\"steps\"]==cases[\"steps\"][:2] and old[\"reject\"]==cases[\"reject\"],\"Keep both earlier examples and the rejected entry.\"\nresult=\"Three visits in order\""
        },
        {
          "label": "The lab reopens the saved data and runs your tests.",
          "observation": "What the lab should confirm",
          "want": "The app and its tests agree",
          "verify": "import my_app\nfrom my_app.rules import handle\nfrom test_app import check\ncases=_cases(3)\n_rule(handle,cases)\n_exercise(my_app,cases)\n_damage(my_app,cases)\nassert check(handle,_copy.deepcopy(cases)) is None\nfor kind in (\"reply\",\"save\",\"accept\",\"corrupt\"):_catch(check,handle,cases,kind)\nevidence=\"Your new example worked together with the two earlier ones. The tests still caught four defects.\"\nresult=\"The app and its tests agree\""
        }
      ],
      "file": "cases.json",
      "project": true,
      "context": {
        "cases.json": 191
      },
      "from": {
        "cases.json": 191,
        "my_app/rules.py": 193,
        "my_app/storage.py": 193,
        "my_app/__init__.py": 193,
        "test_app.py": 194
      },
      "extras": {
        "my_app/rules.py": "",
        "my_app/storage.py": "",
        "my_app/__init__.py": "",
        "test_app.py": ""
      },
      "trap": "Changing the old answers just to make the test pass can hide a real problem. Check the math first, then decide which line needs repair."
    },
    {
      "key": "personal-window",
      "title": "Give your own app a desktop window",
      "needs": [
        72,
        90,
        140,
        141,
        175,
        188,
        193,
        196
      ],
      "story": "Build a Tkinter window around your own app, run three visits and recover from an entry your rule refuses.",
      "idea": "Your app already knows what to accept, how to save it and what to say. A desktop interface lets a person reach those same rules through a window. Connect the screen to your tested function so both versions keep the same promises.",
      "why": "Take the title and question from your own plan. Each press sends one entry to `submit`. Display its reply or its error. Your existing storage code owns the file. The window only collects the question and shows the answer.",
      "everyday": "A shop can take an order at a counter or over the phone. Both clerks use the same order book and follow the same rules.",
      "tip": "Your practice preview starts fresh. In Projects, extract the desktop ZIP in its own folder and run `window.py` there. It keeps a separate record.json on that computer. Closing the window and reopening it should keep earlier entries.",
      "demo": [
        [
          "import tkinter as tk\nplan = {\"title\": \"Trip list\", \"prompt\": \"Item to pack\"}\n\ndef submit(path, entry):\n    if not entry.strip():\n        raise ValueError(\"Enter an item\")\n    return \"Packed \" + entry",
          "Reuse the job",
          "This tiny example stands in for a packing app. It returns a reply without saving. Your challenge imports the real submit function from your earlier files."
        ],
        [
          "w = tk.Tk()\nw.title(plan[\"title\"])\ntk.Label(w, text=plan[\"prompt\"]).pack()\nbox = tk.Entry(w)\nbox.pack()\nreply = tk.Label(w, text=\"Ready\")\nreply.pack()",
          "Use the person’s own words",
          "Show the title and prompt from the plan. Keep a separate label for the reply."
        ],
        [
          "def save():\n    try:\n        text = submit(\"record.json\", box.get())\n    except ValueError as problem:\n        text = str(problem)\n    reply.configure(text=text)",
          "Connect the rule",
          "Read the entry just once per press. Call submit and display the answer. Turn ValueError into a helpful message."
        ],
        [
          "go = tk.Button(w, text=\"Save\", command=save)\ngo.pack()\nbox.insert(0, \"soap\")\ngo.invoke()\nprint(reply.cget(\"text\"))\nw.mainloop()",
          "Try one visit",
          "Type soap for a trial run and press the button. Your challenge waits for the person to type first."
        ]
      ],
      "output": "Packed soap",
      "change": [
        "\"soap\"",
        "\"\"",
        "Enter an item",
        "The same button now receives a blank. The rule explains what to type and the window remains open."
      ],
      "predict": [
        "plan = {\"title\":\"Practice time\", \"prompt\":\"Minutes today\"}\nprint(plan[\"title\"])\nprint(plan[\"prompt\"])",
        "Practice time\nMinutes today",
        "Use the title across the top and the prompt above the box."
      ],
      "job": "Build your desktop screen in `window.py`. Use your plan’s title and a prompt label above one Entry. Add a separate reply label and one `Save` button. Each press must call `submit(\"record.json\", field.get())` once. Show the returned text or the exact `ValueError` message. Put the controls in place with `pack` and keep accepting visits.",
      "starter": "import json\nfrom pathlib import Path\nimport tkinter as tk\nfrom my_app import submit\n\nplan = json.loads(Path(\"plan.json\").read_text(encoding=\"utf-8\"))\nwindow = tk.Tk()\n\n# Use the title and prompt from your plan.\n# Place a box and a reply label.\n# Connect a Save button to submit(\"record.json\", ...).\n\nwindow.mainloop()",
      "hint": "Start with the working window you built for pairs. Read the words from plan, then give your callback the real submit function. The lab replays your own entries and a mistake.",
      "checks": [
        {
          "want": "Three working visits",
          "label": "Run all three saved examples by pressing your own button.",
          "before": "import my_app\n_original_submit = my_app.submit\n_visits = []\ndef _observe(path, entry):\n    _visits.append((str(path), entry))\n    return _original_submit(path,entry)\nmy_app.submit = _observe",
          "verify": "_plan = _brief()\n_examples = _cases(3)\n_root = _desk[\"root\"]\nassert _root.started and _root.title()==_plan[\"title\"], \"Use your own title and start the window.\"\n_controls=_root.controls\n_fields=[w for w in _controls if w.kind==\"entry\"]\n_buttons=[w for w in _controls if w.kind==\"button\"]\n_labels=[w for w in _controls if w.kind==\"label\"]\nassert len(_fields)==len(_buttons)==1 and len(_labels)==2, \"Place one entry, one button, a prompt and a reply.\"\nassert _labels[0].text==_plan[\"prompt\"] and _buttons[0].text==\"Save\", \"Use the original prompt above the entry and label the button Save.\"\nassert _controls.index(_labels[0])<_controls.index(_fields[0]), \"Ask your question above the input.\"\n_doc=_Path(\"record.json\")\nassert not _doc.exists() and not _visits, \"Wait until the button is pressed before you save.\"\ndef _press(entry):\n    _fields[0].delete(0,\"end\")\n    _fields[0].insert(0,entry)\n    _visits.clear()\n    _buttons[0].invoke()\n    assert _visits==[(\"record.json\",entry)], \"Pressing Save must call submit once with the current text.\"\n    return _labels[1].text\ndef _visit(step):\n    assert _press(step[\"entry\"])==step[\"reply\"], \"Put the reply from submit on the screen.\"\n    assert _read(\"record.json\")==step[\"state\"], \"The saved record must match your example.\"\nfor _step in _examples[\"steps\"]:_visit(_step)\nresult=\"Three working visits\"\nevidence=\"Your Save button handled three visits to \"+_plan[\"title\"]+\".\""
        },
        {
          "want": "Recovered after a refusal",
          "label": "Refuse a bad entry after a good one, then accept the next visit.",
          "before": "import my_app\n_original_submit = my_app.submit\n_visits = []\ndef _observe(path, entry):\n    _visits.append((str(path), entry))\n    return _original_submit(path,entry)\nmy_app.submit = _observe",
          "verify": "_plan = _brief()\n_examples = _cases(3)\n_root = _desk[\"root\"]\nassert _root.started and _root.title()==_plan[\"title\"], \"Use your own title and start the window.\"\n_controls=_root.controls\n_fields=[w for w in _controls if w.kind==\"entry\"]\n_buttons=[w for w in _controls if w.kind==\"button\"]\n_labels=[w for w in _controls if w.kind==\"label\"]\nassert len(_fields)==len(_buttons)==1 and len(_labels)==2, \"Place one entry, one button, a prompt and a reply.\"\nassert _labels[0].text==_plan[\"prompt\"] and _buttons[0].text==\"Save\", \"Use the original prompt above the entry and label the button Save.\"\nassert _controls.index(_labels[0])<_controls.index(_fields[0]), \"Ask your question above the input.\"\n_doc=_Path(\"record.json\")\nassert not _doc.exists() and not _visits, \"Wait until the button is pressed before you save.\"\ndef _press(entry):\n    _fields[0].delete(0,\"end\")\n    _fields[0].insert(0,entry)\n    _visits.clear()\n    _buttons[0].invoke()\n    assert _visits==[(\"record.json\",entry)], \"Pressing Save must call submit once with the current text.\"\n    return _labels[1].text\ndef _visit(step):\n    assert _press(step[\"entry\"])==step[\"reply\"], \"Put the reply from submit on the screen.\"\n    assert _read(\"record.json\")==step[\"state\"], \"The saved record must match your example.\"\n_visit(_examples[\"steps\"][0])\n_saved=_doc.read_bytes()\nfor _bad in [_examples[\"reject\"],\"\"]:\n    try:_original_submit(\"record.json\",_bad)\n    except ValueError as _error:_why=str(_error)\n    else:raise AssertionError(\"Your rule should reject this entry.\")\n    assert _press(_bad)==_why and _why.strip(), \"Show your own error message so someone can correct the entry.\"\n    assert _doc.read_bytes()==_saved, \"A rejected entry must leave the saved file untouched.\"\n_visit(_examples[\"steps\"][1])\nresult=\"Recovered after a refusal\""
        }
      ],
      "reference": "https://docs.python.org/3/library/tkinter.html",
      "desktop": "tkinter",
      "file": "window.py",
      "uses": [
        "call:Tk",
        "call:pack",
        "call:mainloop",
        "call:Button",
        "call:Entry",
        "call:submit",
        "Try"
      ],
      "project": true,
      "context": {
        "plan.json": 188,
        "cases.json": 196,
        "my_app/rules.py": 196,
        "my_app/storage.py": 196,
        "my_app/__init__.py": 196
      },
      "practice": "Run the packing example. Clear the input and press Save. Try another item. In the code, change `\"soap\"` to `\"\"` and run again. Compare the label with the error from the rule.",
      "trap": "Let the person decide when to save. An automatic press during startup would add a record before anyone asked."
    },
    {
      "key": "app-guide",
      "title": "Explain your app to another person",
      "needs": [
        176,
        196,
        197
      ],
      "story": "Help a new user try the app and a future maintainer trace a mistake.",
      "why": "An example gives a new person a small success they can check. A reason tells the next programmer what to preserve if they change a line. Naming a possible mistake shows both people how to recover.",
      "everyday": "Leave instructions as if you’re handing over a shop for one shift. Say what the job is, demonstrate one customer visit and explain what to do if the numbers don’t add up.",
      "tip": "Read your note aloud. Can someone tell you what to enter, what should happen and what remains safe after a mistake? The lab checks for concrete details. A person has to judge whether the explanation makes sense.",
      "idea": "A README is a short guide saved with the code. It can be ordinary text. Write for someone who cannot see what’s in your head. Show a real entry, the exact reply and a reason for one decision in your Python. Describe what someone should do after an error.",
      "demo": [
        [
          "row = {\"entry\":\"4\", \"reply\":\"4 votes\"}",
          "Use a real case",
          "Choose a known starting point. Four votes only give four in total when the box started empty."
        ],
        [
          "example = f'Enter {row[\"entry\"]} to see {row[\"reply\"]}.'",
          "Write like a person",
          "Give an instruction and the result the person should see. This example builds the sentence in Python. Your guide will be ordinary text."
        ],
        [
          "reason = \"We check the number before saving so a mistake cannot erase earlier votes.\"",
          "Explain the order",
          "The word so ties the code to a consequence a reader can recognize."
        ],
        [
          "print(example)\nprint(reason)",
          "Read the guide",
          "An example plus a reason is more useful than a list of function names."
        ]
      ],
      "output": "Enter 4 to see 4 votes.\nWe check the number before saving so a mistake cannot erase earlier votes.",
      "change": [
        "before saving",
        "after saving",
        "Enter 4 to see 4 votes.\nWe check the number after saving so a mistake cannot erase earlier votes.",
        "The new sentence still reads smoothly but no longer makes sense. A wrong value could already have been saved. Check the explanation against the code."
      ],
      "predict": [
        "row = {\"entry\":\"2\", \"reply\":\"Added\"}\nprint(\"Try\", row[\"entry\"], \"and expect\", row[\"reply\"])",
        "Try 2 and expect Added",
        "Use the values in the example, including the capital letter."
      ],
      "job": "Write `README.md` in plain language. Use four or more lines and at least 30 words. Explain who the app helps. Include the exact first entry and reply from cases.json. Explain why `handle` changes the record as it does. Include the rejected entry, how `ValueError` protects the record and how to try again.",
      "starter": "",
      "hint": "Give one line each to the person, a successful try, the reasoning and a mistake. Open the saved examples above if you need the exact wording.",
      "checks": [
        {
          "label": "The lab checks for your examples and key details. Read the guide yourself for clarity.",
          "observation": "What the lab should confirm",
          "want": "The guide includes the working example",
          "verify": "_guide(_cases(3))\nresult=\"The guide includes the working example\""
        },
        {
          "label": "The same input must still produce the reply in your explanation.",
          "observation": "What the lab should confirm",
          "want": "The example still works",
          "verify": "import my_app\n_exercise(my_app,_cases(3))\nevidence=\"Your guide contains the working example and error case. Try explaining why the order of the steps matters without looking at the code.\"\nresult=\"The example still works\""
        }
      ],
      "file": "README.md",
      "project": true,
      "context": {
        "plan.json": 188,
        "cases.json": 196,
        "my_app/rules.py": 196,
        "my_app/storage.py": 196,
        "my_app/__init__.py": 196
      },
      "trap": "A word count can check length. Only a reader can tell you whether the explanation helped. Remove any sentence you couldn’t put in your own words."
    },
    {
      "key": "app-release",
      "title": "Release your own working app",
      "needs": [
        182,
        184,
        185,
        196,
        197,
        198
      ],
      "story": "Install the program you built and use it from Projects.",
      "why": "The source holds the work you can edit. The wheel holds the code another program can install. Your plan gives the screen its title and question. Your cases and guide let you check what people should experience after installation.",
      "everyday": "A recipe, a finished meal and a menu each serve a different purpose. You want the meal a guest gets to match what the menu promised, even when a different cook makes it.",
      "tip": "Use the file buttons to review the project. Edit the three lines under [project] in pyproject.toml. The name on its label is stacku-my-app. Python imports my_app.",
      "idea": "The button on the Projects screen will send text to your installed `submit` function. That function loads the record, asks your rule what should happen and saves the result. Before publishing, test the installed version with all three visits and a mistake. Your private library keeps both the wheel and the source.",
      "demo": [
        [
          "import tomllib\ntext = '[project]\\nname = \"club-meter\"\\nversion = \"1.0.0\"\\nrequires-python = \">=3.11\"'",
          "A complete label",
          "The first release gets a project name, a version and a minimum Python version."
        ],
        [
          "label = tomllib.loads(text)[\"project\"]\nready = label[\"version\"] == \"1.0.0\"",
          "Check the copy",
          "A draft number should stop this particular release. Your real checks also try the installed app."
        ],
        [
          "if ready:\n    print(\"Test the installed copy\")\nelse:\n    print(\"Still a draft\")",
          "Decide what comes next",
          "Seeing the right label is only the start. The lab tests your own rule, saved data, error cases and tests before putting the release in Projects."
        ]
      ],
      "output": "Test the installed copy",
      "change": [
        "version = \"1.0.0\"",
        "version = \"0.1.0\"",
        "Still a draft",
        "The planned release number and the file no longer agree. The earlier version stays in place."
      ],
      "predict": [
        "package = [\"my_app/rules.py\", \"my_app/storage.py\"]\nprint(\"test_app.py\" in package)",
        "False",
        "The tests stay in your source folder. Both files in this list contain code the app uses."
      ],
      "job": "Complete `pyproject.toml` for `stacku-my-app` version `1.0.0` with `requires-python` set to `>=3.11`. Keep the build settings and your earlier files. Run tests installs your wheel privately, replays the three visits, checks failures and runs your tests. Passing makes your app available under Projects. The last lesson opens seven days later.",
      "starter": "[build-system]\nrequires = [\"setuptools>=68\"]\nbuild-backend = \"setuptools.build_meta\"\n\n[project]\nname = \"\"\nversion = \"\"\nrequires-python = \"\"\n",
      "hint": "Keep the values inside double quotes. Check the spelling of the project name. If a test fails, open the file named in the message and fix one issue at a time.",
      "checks": [
        {
          "label": "The installer checks the label and your guide.",
          "observation": "What the lab should confirm",
          "want": "Your saved plan and examples are present",
          "verify": "plan=_brief()\ncases=_cases(3)\nassert cases==_json.loads(_earlier[\"cases.json\"]), \"Keep all three examples from the earlier version.\"\nassert plan==_json.loads(_earlier[\"plan.json\"]), \"Use your confirmed project plan.\"\n_guide(cases)\nresult=\"Your saved plan and examples are present\""
        },
        {
          "label": "Use the package from the fresh installation.",
          "observation": "What the lab should confirm",
          "want": "Your installed app and tests work",
          "verify": "import my_app\nfrom my_app.rules import handle\nfrom test_app import check\ncases=_cases(3)\n_rule(handle,cases)\n_exercise(my_app,cases)\n_damage(my_app,cases)\nassert check(handle,_copy.deepcopy(cases)) is None\nfor kind in (\"reply\",\"save\",\"accept\",\"corrupt\"):_catch(check,handle,cases,kind)\nevidence=\"Open Projects to use \"+_brief()[\"title\"]+\". Your return lesson opens in seven days.\"\nresult=\"Your installed app and tests work\""
        }
      ],
      "file": "pyproject.toml",
      "project": true,
      "context": {
        "plan.json": 188,
        "cases.json": 196
      },
      "from": {
        "cases.json": 196,
        "my_app/rules.py": 196,
        "my_app/storage.py": 196,
        "my_app/__init__.py": 196,
        "test_app.py": 196,
        "plan.json": 188,
        "README.md": 198
      },
      "extras": {
        "cases.json": "",
        "my_app/rules.py": "",
        "my_app/storage.py": "",
        "my_app/__init__.py": "",
        "test_app.py": "",
        "plan.json": "",
        "README.md": ""
      },
      "lab": "release",
      "wheel": {
        "mode": "publish",
        "module": "my_app",
        "version": "1.0.0"
      },
      "reference": "https://packaging.python.org/en/latest/tutorials/packaging-projects/",
      "trap": "Each release keeps its original code. Download a source ZIP if you want to edit a copy outside the app. The private practice library never uploads it to a public package site."
    },
    {
      "key": "app-return",
      "title": "Add a preview without losing a change",
      "needs": [
        109,
        186,
        193,
        199
      ],
      "story": "Return to your own app and let someone see a result before saving it.",
      "why": "A preview answers a question. A submission records a choice. Both should use the same rule, or a person could see one answer and save another. Think about when the first lasting change happens in your code.",
      "everyday": "A furniture store can show what a new sofa would look like in your room. You can walk away without a delivery truck showing up. Placing the order is a separate action.",
      "tip": "Read your own guide first. Trace one request from an empty record and another from a saved one. Identify the exact line that makes a change last after the program closes.",
      "idea": "A week has passed. A person using your app wants to check an entry before committing it. Add a `preview(path, entry)` function. Use the existing work to calculate the real reply while leaving the saved record alone. Keep the old submit button working for everyone who already uses it.",
      "demo": [
        [
          "scores = {\"team\": 4}\ntrial = scores.copy()",
          "Keep an original",
          "These values are simple numbers. A separate copy is enough for this example. A fresh load from a JSON file also gives you an independent dictionary."
        ],
        [
          "trial[\"team\"] += 2\nprint(\"Preview\", trial[\"team\"])",
          "Try a change",
          "Use the same addition you would perform on a real visit. Only the temporary record has changed."
        ],
        [
          "print(\"Saved\", scores[\"team\"])",
          "Check the original",
          "Compare the result a person sees with the record that will be there tomorrow."
        ]
      ],
      "output": "Preview 6\nSaved 4",
      "change": [
        "trial = scores.copy()",
        "trial = scores",
        "Preview 6\nSaved 6",
        "Both names now point at the same dictionary. A supposed preview has changed the original."
      ],
      "predict": [
        "import json\nsaved = '{\"n\":5}'\nwork = json.loads(saved)\nwork[\"n\"] += 3\nprint(work[\"n\"], json.loads(saved)[\"n\"])",
        "8 5",
        "Only the dictionary in memory changed. Reading the old text again gives the original count."
      ],
      "job": "Add `preview(path, entry)` to `my_app/__init__.py`. Return exactly what submit would return without creating or changing a file. Reject the same errors. Keep submit, your saved plan and all earlier examples working. Release `1.1.0` by updating `pyproject.toml`. The lab installs it in a clean place and checks both buttons.",
      "starter": "",
      "hint": "Trace which parts of submit only read or calculate. Reuse them. Keep the write in the action that is supposed to save. Test a preview twice before committing anything.",
      "checks": [
        {
          "label": "A preview on a new record must leave no file. A preview on an existing one must leave the same bytes.",
          "observation": "What the lab should confirm",
          "want": "Preview and submit agree without an early write",
          "verify": "plan=_brief()\ncases=_cases(3)\nassert cases==_json.loads(_earlier[\"cases.json\"]), \"Keep all three examples from the earlier version.\"\nassert plan==_json.loads(_earlier[\"plan.json\"]), \"Use your confirmed project plan.\"\n_guide(cases)\n_preview(my_app,cases)\nresult=\"Preview and submit agree without an early write\""
        },
        {
          "label": "All the promises from version 1.0.0 must still hold.",
          "observation": "What the lab should confirm",
          "want": "Earlier behavior still works",
          "verify": "import my_app\nfrom my_app.rules import handle\nfrom test_app import check\ncases=_cases(3)\n_rule(handle,cases)\n_exercise(my_app,cases)\n_damage(my_app,cases)\nassert check(handle,_copy.deepcopy(cases)) is None\nfor kind in (\"reply\",\"save\",\"accept\",\"corrupt\"):_catch(check,handle,cases,kind)\nevidence=\"Your new release passed the earlier examples. Preview kept saved data intact, and Submit still recorded the real change.\"\nresult=\"Earlier behavior still works\""
        }
      ],
      "file": "my_app/__init__.py",
      "project": true,
      "context": {
        "plan.json": 199,
        "cases.json": 199
      },
      "from": {
        "cases.json": 199,
        "my_app/rules.py": 199,
        "my_app/storage.py": 199,
        "my_app/__init__.py": 199,
        "test_app.py": 199,
        "plan.json": 199,
        "README.md": 199,
        "pyproject.toml": 199
      },
      "extras": {
        "cases.json": "",
        "my_app/rules.py": "",
        "my_app/storage.py": "",
        "test_app.py": "",
        "plan.json": "",
        "README.md": "",
        "pyproject.toml": ""
      },
      "lab": "return",
      "wheel": {
        "mode": "publish",
        "module": "my_app",
        "version": "1.1.0"
      },
      "trap": "Writing the file and then trying to undo the write risks losing data if the app closes in between. A preview has no reason to write in the first place."
    }
  ]
};
