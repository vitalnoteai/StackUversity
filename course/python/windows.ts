import type { Unit } from "./model.ts";

export const windows: Unit = {
  "name": "Give a Python program a screen",
  "purpose": "Make a Tkinter window, invite a person to type something and let a button run one of your own rules.",
  "finish": "Build a working desktop form from a blank file and make it usable again after a mistake.",
  "reference": "https://docs.python.org/3/library/tkinter.html",
  "lessons": [
    {
      "key": "window-title",
      "title": "Open a window and place a label",
      "needs": [
        41,
        44,
        90,
        101,
        136
      ],
      "story": "Create a desktop window, give it a title, put a visible label inside and keep it open.",
      "idea": "Your reminder program can now have a screen. Tkinter is a Python library for making desktop windows. A window holds controls such as labels and buttons. The lab previews a small set of those controls on your phone.",
      "why": "`Tk()` creates the main window. A label holds words for the person looking at it. `pack()` places it on the screen. `mainloop()` waits for people to do things until they close the window.",
      "everyday": "First open a shop, put up a sign, and stay open for customers. A sign left in a box helps nobody.",
      "tip": "Run `python3 -m tkinter` or `py -3 -m tkinter` on a computer to check for Tk support. The small test window should open. Close it before running your own file.",
      "demo": [
        [
          "import tkinter as tk\nwindow = tk.Tk()\nwindow.title(\"Guest desk\")",
          "Make the window",
          "The short name tk lets us ask for tools in tkinter. Give the window a title at the top."
        ],
        [
          "sign = tk.Label(window, text=\"Welcome\")\nsign.pack()",
          "Put words inside",
          "The first argument tells the label which window it belongs to. Call pack separately to place it."
        ],
        [
          "print(window.title())\nprint(sign.cget(\"text\"))\nwindow.mainloop()",
          "Read it and stay open",
          "Calling title without a new title reads the current one. cget reads the label’s text. Put the event loop last."
        ]
      ],
      "output": "Guest desk\nWelcome",
      "change": [
        "text=\"Welcome\"",
        "text=\"Come in\"",
        "Guest desk\nCome in",
        "The sign changed inside the window. The title across the top stayed the same."
      ],
      "predict": [
        "import tkinter as tk\nw = tk.Tk()\nw.title(\"Check in\")\nprint(w.title())\nw.mainloop()",
        "Check in",
        "The call with a word sets the title. The empty call reads it."
      ],
      "job": "Fix `make(name)` to return a Tk window titled with the supplied name. Put one visible label reading `Open` inside it. Keep the last two lines so a person running the file can use the window.",
      "starter": "import tkinter as tk\n\ndef make(name):\n    window = tk.Tk()\n    window.title(\"Desk\")\n    sign = tk.Label(window, text=\"Closed\")\n    return window\n\nwindow = make(\"North\")\nwindow.mainloop()",
      "hint": "Read the supplied name when setting the title. A label needs its own pack call before you return the window.",
      "checks": [
        {
          "call": "window.title()",
          "want": "North",
          "verify": "assert window.started and [w.text for w in window.controls if w.kind==\"label\"]==[\"Open\"], \"Place the Open label and start the window.\""
        },
        {
          "call": "make(\"Evening desk\").title()",
          "want": "Evening desk",
          "verify": "assert [w.text for w in _desk[\"root\"].controls]==[\"Open\"], \"Use the same visible label on another desk.\""
        }
      ],
      "reference": "https://docs.python.org/3/library/tkinter.html#a-hello-world-program",
      "desktop": "tkinter",
      "file": "window.py",
      "uses": [
        "call:Tk",
        "call:pack",
        "call:mainloop"
      ],
      "practice": "Run the example. Compare the two printed lines with the preview below the editor. Change `Welcome` to `Come in` and run again. On a computer the same file opens a native window.",
      "trap": "The label is created before it is placed. Putting .pack() directly into an assignment saves None in place of the label."
    },
    {
      "key": "window-field",
      "title": "Give someone a place to type",
      "needs": [
        45,
        137
      ],
      "story": "Place a question above an editable box and read the latest name without losing spaces inside it.",
      "idea": "A label can ask a question. An `Entry` gives someone a one-line box for the answer. Keep a name for that box so your program can read whatever is inside it later.",
      "why": "`insert(0, text)` puts text at the beginning of the box. `get()` reads the current answer. A cleanup like `strip()` changes the returned text while leaving the person’s original typing in the box.",
      "everyday": "On a form, the printed question stays put while each person fills the blank with their own words.",
      "tip": "First place the prompt, then place the field below it. Reading with get happens at a particular moment. The next lesson lets a button decide when to read.",
      "demo": [
        [
          "import tkinter as tk\nwindow = tk.Tk()\nwindow.title(\"Guest name\")\ntk.Label(window, text=\"Guest name\").pack()",
          "Ask for one thing",
          "This time the label needs no later change, so you can place it immediately."
        ],
        [
          "field = tk.Entry(window)\nfield.pack()\nfield.insert(0, \" Jo \")",
          "Offer an editable answer",
          "Keep the field itself in a variable. Start the text at position zero."
        ],
        [
          "print(field.get().strip())\nwindow.mainloop()",
          "Read the current value",
          "get returns a string. Trim its outer spaces before printing. Later typing leaves this earlier print unchanged."
        ]
      ],
      "output": "Jo",
      "change": [
        "\" Jo \"",
        "\" Ana \"",
        "Ana",
        "The first value in the box changed. The same cleanup leaves just the new name."
      ],
      "predict": [
        "import tkinter as tk\nw = tk.Tk()\nf = tk.Entry(w)\nf.pack()\nf.insert(0, \"9\")\nprint(f.get() + \"1\")\nw.mainloop()",
        "91",
        "The field returns text. Joining another piece of text puts the characters side by side."
      ],
      "job": "Make one visible `Entry` named `field` below the `Guest name` label. Leave it empty for the person to fill. Finish `read_name()` so each call reads the current box and removes only outer spaces. Keep the window open with mainloop.",
      "starter": "import tkinter as tk\n\nwindow = tk.Tk()\ntk.Label(window, text=\"Guest name\").pack()\nfield = tk.Entry(window)\n\ndef read_name():\n    return \"\"\n\nwindow.mainloop()",
      "hint": "Place the box with pack. Call get inside read_name so the answer keeps up with the person typing.",
      "checks": [
        {
          "label": "The lab types \" Jo  Park \" and calls read_name().",
          "want": "Jo  Park",
          "verify": "root=_desk[\"root\"]\nassert root.started and [w.kind for w in root.controls]==[\"label\",\"entry\"] and root.controls[0].text==\"Guest name\" and root.controls[1] is field and not field.get(), \"Place an empty field after the guest label.\"\nfield.insert(0,\" Jo  Park \")\nresult=read_name()\nfield.delete(0,\"end\")\nfield.insert(0,\" Li \")\nassert read_name()==\"Li\", \"Read the box each time.\""
        },
        {
          "label": "The lab types \"Kim\" and calls read_name().",
          "want": "Kim",
          "verify": "root=_desk[\"root\"]\nassert root.started and [w.kind for w in root.controls]==[\"label\",\"entry\"] and root.controls[0].text==\"Guest name\" and root.controls[1] is field and not field.get(), \"Place an empty field after the guest label.\"\nfield.insert(0,\"Kim\")\nresult=read_name()\nfield.delete(0,\"end\")\nfield.insert(0,\" Li \")\nassert read_name()==\"Li\", \"Read the box each time.\""
        },
        {
          "label": "The lab types \"   \" and calls read_name().",
          "want": "",
          "verify": "root=_desk[\"root\"]\nassert root.started and [w.kind for w in root.controls]==[\"label\",\"entry\"] and root.controls[0].text==\"Guest name\" and root.controls[1] is field and not field.get(), \"Place an empty field after the guest label.\"\nfield.insert(0,\"   \")\nresult=read_name()\nfield.delete(0,\"end\")\nfield.insert(0,\" Li \")\nassert read_name()==\"Li\", \"Read the box each time.\""
        }
      ],
      "reference": "https://docs.python.org/3/library/tkinter.html#tkinter.Entry",
      "desktop": "tkinter",
      "file": "window.py",
      "uses": [
        "call:Tk",
        "call:pack",
        "call:mainloop",
        "call:Entry",
        "call:get"
      ],
      "practice": "Run the example and type a different name in the preview. The old print stays put because it already ran. Change the starting name in the code from `Jo` to `Ana` and run again.",
      "trap": "Reading the field once before the window opens saves the starting value. Read it again when you need the person’s latest answer."
    },
    {
      "key": "window-click",
      "title": "Make a button run your rule",
      "needs": [
        126,
        137,
        138
      ],
      "story": "Make a real button read the current entry and update a label every time someone presses it.",
      "idea": "A person can change a name several times before they are ready. A callback is a function you give to the button. Tkinter calls it when the person presses that button. That is when you read the box.",
      "why": "Give `command` the function itself. Each press calls it again. `configure(text=...)` changes an existing label so the person sees the answer without needing to open a terminal.",
      "everyday": "A doorbell waits for a visitor to push it. Wiring up the bell should never make it ring immediately.",
      "tip": "Use `button.invoke()` to rehearse a press in a test. In the real window the person can use the button themselves.",
      "demo": [
        [
          "import tkinter as tk\nw = tk.Tk()\nw.title(\"Welcome desk\")\nfield = tk.Entry(w)\nfield.pack()\nfield.insert(0, \"Jo\")\nreply = tk.Label(w, text=\"Ready\")\nreply.pack()",
          "Set up the screen",
          "Give the box an example name. Keep the label so you can change its text later."
        ],
        [
          "def welcome():\n    reply.configure(text=\"Hi \" + field.get())",
          "Define the response",
          "Each call reads the current text and writes a greeting into the existing label."
        ],
        [
          "button = tk.Button(w, text=\"Welcome\", command=welcome)\nbutton.pack()",
          "Connect the button",
          "Pass the function by name. Python will call it on each press."
        ],
        [
          "button.invoke()\nprint(reply.cget(\"text\"))\nw.mainloop()",
          "Rehearse a press",
          "The first press happens in code so you can predict the output. Try another name in the preview."
        ]
      ],
      "output": "Hi Jo",
      "change": [
        "\"Hi \"",
        "\"Welcome \"",
        "Welcome Jo",
        "The words inside the callback changed. The button still decides when to show them."
      ],
      "predict": [
        "import tkinter as tk\nw = tk.Tk()\nlabel = tk.Label(w, text=\"Ready\")\nlabel.pack()\ndef done():\n    label.configure(text=\"Sent\")\nb = tk.Button(w, text=\"Go\", command=done)\nb.pack()\nprint(label.cget(\"text\"))\nw.mainloop()",
        "Ready",
        "The function is connected. Nobody has pressed the button before the print."
      ],
      "job": "Repair the `Greet` button and its callback. Each press must change the existing reply label to `Hello ` followed by the current contents of the box. Leave one visible entry, one reply label and one button. Keep the window open.",
      "starter": "import tkinter as tk\n\nwindow = tk.Tk()\nwindow.title(\"Welcome desk\")\nfield = tk.Entry(window)\nfield.pack()\nreply = tk.Label(window, text=\"Ready\")\nreply.pack()\n\ndef greet():\n    reply.configure(text=\"Hello\")\n\nbutton = tk.Button(window, text=\"Greet\")\nbutton.pack()\nwindow.mainloop()",
      "hint": "Use field.get inside greet. Give the button command=greet so each press uses the latest name.",
      "checks": [
        {
          "label": "Enter \"Ana\" and press Greet. The lab also changes the box and tries again.",
          "want": "Hello Ana",
          "verify": "root=_desk[\"root\"]\nassert root.started, \"Call mainloop after laying out the window.\"\n\nboxes=[w for w in root.controls if w.kind==\"entry\"]\nbuttons=[w for w in root.controls if w.kind==\"button\"]\nlabels=[w for w in root.controls if w.kind==\"label\"]\nassert len(boxes)==len(buttons)==1 and len(labels)==1, \"Place one box, one button and one reply label with pack.\"\nassert buttons[0].text==\"Greet\" and callable(buttons[0].command), \"Give the button its name and a function to run.\"\ndef _press(value):\n    boxes[0].delete(0,\"end\")\n    boxes[0].insert(0,value)\n    buttons[0].invoke()\n    return labels[0].text\nresult=_press(\"Ana\")\nassert _press(\"Ana\")==\"Hello Ana\", \"The next press should use the new entry.\"\nevidence=\"Window reply · \"+result"
        },
        {
          "label": "Enter \"Jo Kim\" and press Greet. The lab also changes the box and tries again.",
          "want": "Hello Jo Kim",
          "verify": "root=_desk[\"root\"]\nassert root.started, \"Call mainloop after laying out the window.\"\n\nboxes=[w for w in root.controls if w.kind==\"entry\"]\nbuttons=[w for w in root.controls if w.kind==\"button\"]\nlabels=[w for w in root.controls if w.kind==\"label\"]\nassert len(boxes)==len(buttons)==1 and len(labels)==1, \"Place one box, one button and one reply label with pack.\"\nassert buttons[0].text==\"Greet\" and callable(buttons[0].command), \"Give the button its name and a function to run.\"\ndef _press(value):\n    boxes[0].delete(0,\"end\")\n    boxes[0].insert(0,value)\n    buttons[0].invoke()\n    return labels[0].text\nresult=_press(\"Jo Kim\")\nassert _press(\"Ana\")==\"Hello Ana\", \"The next press should use the new entry.\"\nevidence=\"Window reply · \"+result"
        },
        {
          "label": "Enter \"Bo\" and press Greet. The lab also changes the box and tries again.",
          "want": "Hello Bo",
          "verify": "root=_desk[\"root\"]\nassert root.started, \"Call mainloop after laying out the window.\"\n\nboxes=[w for w in root.controls if w.kind==\"entry\"]\nbuttons=[w for w in root.controls if w.kind==\"button\"]\nlabels=[w for w in root.controls if w.kind==\"label\"]\nassert len(boxes)==len(buttons)==1 and len(labels)==1, \"Place one box, one button and one reply label with pack.\"\nassert buttons[0].text==\"Greet\" and callable(buttons[0].command), \"Give the button its name and a function to run.\"\ndef _press(value):\n    boxes[0].delete(0,\"end\")\n    boxes[0].insert(0,value)\n    buttons[0].invoke()\n    return labels[0].text\nresult=_press(\"Bo\")\nassert _press(\"Ana\")==\"Hello Ana\", \"The next press should use the new entry.\"\nevidence=\"Window reply · \"+result"
        }
      ],
      "reference": "https://docs.python.org/3/library/tkinter.html#bindings-and-events",
      "desktop": "tkinter",
      "file": "window.py",
      "uses": [
        "call:Tk",
        "call:pack",
        "call:mainloop",
        "call:Button",
        "call:get"
      ],
      "practice": "Run the code. Replace Jo in the preview with your name and press Welcome. Now change `Hi ` in the code to `Welcome ` and run it again. Watch which label updates.",
      "trap": "command=welcome() runs the function while the button is being built. Give command the name without parentheses."
    },
    {
      "key": "window-error",
      "title": "Help someone correct a bad entry",
      "needs": [
        45,
        70,
        84,
        139
      ],
      "story": "Show a helpful message for an empty entry and let the person correct it in the same window.",
      "idea": "A mistyped name should leave the person able to try again. Put the rule for a valid entry in its own function. Let the button catch an expected mistake and show a useful next step in the same window.",
      "why": "The rule raises `ValueError` when the cleaned text is empty. The callback catches that one error. In either case it gives the label a message. The event loop keeps listening for the next press.",
      "everyday": "A clerk points to the empty line on a form, explains what goes there and waits for you to finish it. You keep your place.",
      "tip": "Try a valid entry, an invalid one and another valid one in the same window. The last reply should replace the old warning.",
      "demo": [
        [
          "import tkinter as tk\n\nw = tk.Tk()\nw.title(\"Guest sign-in\")\nfield = tk.Entry(w)\nfield.pack()\nreply = tk.Label(w, text=\"Ready\")\nreply.pack()",
          "Prepare one place to answer",
          "The box starts empty. Keep a reply label visible so you can show a problem beside the input."
        ],
        [
          "\ndef clean(text):\n    if not text.strip():\n        raise ValueError(\"Type a guest\")\n    return text.strip()",
          "Describe a valid name",
          "Reject a blank entry before claiming it is ready. The error carries a useful message."
        ],
        [
          "\ndef check():\n    try:\n        message = \"Ready \" + clean(field.get())\n    except ValueError as problem:\n        message = str(problem)\n    reply.configure(text=message)",
          "Give feedback",
          "Convert the expected error to words the person can read. Update the same label on either path."
        ],
        [
          "\nb = tk.Button(w, text=\"Check\", command=check)\nb.pack()\nb.invoke()\nprint(reply.cget(\"text\"))\nw.mainloop()",
          "Try the blank box",
          "Invoke the button before any name is supplied. The window stays available for another try."
        ]
      ],
      "output": "Type a guest",
      "change": [
        "b.invoke()",
        "field.insert(0, \"Ada\")\nb.invoke()",
        "Ready Ada",
        "With a name in the box the same press follows the success path."
      ],
      "predict": [
        "text = \"  \"\ntry:\n    if not text.strip():\n        raise ValueError(\"Type a name\")\nexcept ValueError as problem:\n    print(str(problem))",
        "Type a name",
        "After stripping spaces the text is empty. Which message traveled with the error?"
      ],
      "job": "Finish the `Save` callback. Use the supplied `clean` rule. For a valid name show `Saved ` followed by the trimmed name. For a blank or spaces show the rule’s error `Enter a name`. Keep the same three controls usable for the next attempt.",
      "starter": "import tkinter as tk\n\nw = tk.Tk()\nw.title(\"Guest sign-in\")\nfield = tk.Entry(w)\nfield.pack()\nreply = tk.Label(w, text=\"Ready\")\nreply.pack()\n\ndef clean(text):\n    if not text.strip():\n        raise ValueError(\"Enter a name\")\n    return text.strip()\n\ndef save():\n    reply.configure(text=clean(field.get()))\n\nbutton = tk.Button(w, text=\"Save\", command=save)\nbutton.pack()\nw.mainloop()",
      "hint": "Call clean inside try. Catch ValueError and update the label with the error’s text instead of letting the callback stop.",
      "checks": [
        {
          "label": "Enter \" Jo \" and press Save. The lab also changes the box and tries again.",
          "want": "Saved Jo",
          "verify": "root=_desk[\"root\"]\nassert root.started, \"Call mainloop after laying out the window.\"\n\nboxes=[w for w in root.controls if w.kind==\"entry\"]\nbuttons=[w for w in root.controls if w.kind==\"button\"]\nlabels=[w for w in root.controls if w.kind==\"label\"]\nassert len(boxes)==len(buttons)==1 and len(labels)==1, \"Place one box, one button and one reply label with pack.\"\nassert buttons[0].text==\"Save\" and callable(buttons[0].command), \"Give the button its name and a function to run.\"\ndef _press(value):\n    boxes[0].delete(0,\"end\")\n    boxes[0].insert(0,value)\n    buttons[0].invoke()\n    return labels[0].text\nresult=_press(\" Jo \")\nassert _press(\" Jo \")==\"Saved Jo\", \"The next press should use the new entry.\"\nevidence=\"Window reply · \"+result"
        },
        {
          "label": "Enter \"    \" and press Save. The lab also changes the box and tries again.",
          "want": "Enter a name",
          "verify": "root=_desk[\"root\"]\nassert root.started, \"Call mainloop after laying out the window.\"\n\nboxes=[w for w in root.controls if w.kind==\"entry\"]\nbuttons=[w for w in root.controls if w.kind==\"button\"]\nlabels=[w for w in root.controls if w.kind==\"label\"]\nassert len(boxes)==len(buttons)==1 and len(labels)==1, \"Place one box, one button and one reply label with pack.\"\nassert buttons[0].text==\"Save\" and callable(buttons[0].command), \"Give the button its name and a function to run.\"\ndef _press(value):\n    boxes[0].delete(0,\"end\")\n    boxes[0].insert(0,value)\n    buttons[0].invoke()\n    return labels[0].text\nresult=_press(\"    \")\nassert _press(\" Jo \")==\"Saved Jo\", \"The next press should use the new entry.\"\nevidence=\"Window reply · \"+result"
        },
        {
          "label": "Enter \"\" and press Save. The lab also changes the box and tries again.",
          "want": "Enter a name",
          "verify": "root=_desk[\"root\"]\nassert root.started, \"Call mainloop after laying out the window.\"\n\nboxes=[w for w in root.controls if w.kind==\"entry\"]\nbuttons=[w for w in root.controls if w.kind==\"button\"]\nlabels=[w for w in root.controls if w.kind==\"label\"]\nassert len(boxes)==len(buttons)==1 and len(labels)==1, \"Place one box, one button and one reply label with pack.\"\nassert buttons[0].text==\"Save\" and callable(buttons[0].command), \"Give the button its name and a function to run.\"\ndef _press(value):\n    boxes[0].delete(0,\"end\")\n    boxes[0].insert(0,value)\n    buttons[0].invoke()\n    return labels[0].text\nresult=_press(\"\")\nassert _press(\" Jo \")==\"Saved Jo\", \"The next press should use the new entry.\"\nevidence=\"Window reply · \"+result"
        },
        {
          "label": "Enter \"Ana Li\" and press Save. The lab also changes the box and tries again.",
          "want": "Saved Ana Li",
          "verify": "root=_desk[\"root\"]\nassert root.started, \"Call mainloop after laying out the window.\"\n\nboxes=[w for w in root.controls if w.kind==\"entry\"]\nbuttons=[w for w in root.controls if w.kind==\"button\"]\nlabels=[w for w in root.controls if w.kind==\"label\"]\nassert len(boxes)==len(buttons)==1 and len(labels)==1, \"Place one box, one button and one reply label with pack.\"\nassert buttons[0].text==\"Save\" and callable(buttons[0].command), \"Give the button its name and a function to run.\"\ndef _press(value):\n    boxes[0].delete(0,\"end\")\n    boxes[0].insert(0,value)\n    buttons[0].invoke()\n    return labels[0].text\nresult=_press(\"Ana Li\")\nassert _press(\" Jo \")==\"Saved Jo\", \"The next press should use the new entry.\"\nevidence=\"Window reply · \"+result"
        }
      ],
      "reference": "https://docs.python.org/3/tutorial/errors.html#handling-exceptions",
      "desktop": "tkinter",
      "file": "window.py",
      "uses": [
        "call:Tk",
        "call:pack",
        "call:mainloop",
        "Try",
        "call:clean"
      ],
      "practice": "Run the example with an empty field. Type Ada into the preview and press Check. In the code, insert `field.insert(0, \"Ada\")` just before `b.invoke()` to see the successful reply during startup.",
      "trap": "Catching every kind of error could hide a bug in the window code. Catch the expected ValueError and let other mistakes be visible."
    },
    {
      "key": "window-app",
      "title": "Build a desktop seat counter from scratch",
      "needs": [
        40,
        52,
        84,
        99,
        137,
        138,
        139,
        140
      ],
      "story": "Build an interactive seat counter from a blank Python file, including a working button and a way to recover from mistakes.",
      "idea": "You can now turn a question a person asks into a whole desktop program. Decide what they type, what the rule calculates, what appears on the screen and what they can do after a mistake.",
      "why": "Start with a function that converts text into a useful answer. Test it with a few examples. Build the window, then connect one callback to the same rule. That keeps the calculation easy to test even with the window closed.",
      "everyday": "A volunteer at the door knows how many pairs arrived. One box and one button should be enough to find the number of chairs to put out.",
      "tip": "Test the rule on paper before starting the screen. On a computer run the saved window.py file. On a phone use Try my window and check several entries in a row.",
      "demo": [
        [
          "import tkinter as tk\n\ndef tickets(text):\n    count = int(text)\n    if count < 1:\n        raise ValueError(\"Too small\")\n    return \"Cost \" + str(count * 3)",
          "Begin with an independent rule",
          "Convert the text, reject nonpositive counts and calculate the price for three dollars a ticket."
        ],
        [
          "w = tk.Tk()\nw.title(\"Ticket desk\")\nbox = tk.Entry(w)\nbox.pack()\nanswer = tk.Label(w, text=\"How many?\")\nanswer.pack()",
          "Build the screen",
          "The title explains the desk. The box collects a quantity and the label gives a question or an answer."
        ],
        [
          "def show():\n    try:\n        answer.configure(text=tickets(box.get()))\n    except ValueError:\n        answer.configure(text=\"Enter tickets\")",
          "Connect both outcomes",
          "The same message helps with a failed conversion or a count below one."
        ],
        [
          "go = tk.Button(w, text=\"Price\", command=show)\ngo.pack()\nbox.insert(0, \"2\")\ngo.invoke()\nprint(answer.cget(\"text\"))\nw.mainloop()",
          "Check a complete trip",
          "Try two tickets before opening the window. Try another number yourself once it opens."
        ]
      ],
      "output": "Cost 6",
      "change": [
        "box.insert(0, \"2\")",
        "box.insert(0, \"0\")",
        "Enter tickets",
        "Zero tickets fails the rule, giving the visitor a way to try again."
      ],
      "predict": [
        "def chairs(pairs):\n    return pairs * 2\nprint(\"Seats\", chairs(int(\"3\")))",
        "Seats 6",
        "Three pairs need two seats each. Keep the space after the label."
      ],
      "job": "Start with an empty `window.py`. Use Tkinter to build a window titled `Pair desk` with one entry, one reply label and one `Count` button. On each press read the number of pairs with int. For a positive whole number show `Seats ` followed by twice that number. For zero, negatives, blanks or nonnumbers show `Enter pairs`. Keep accepting presses.",
      "starter": "",
      "hint": "Build the conversion and doubling rule, then place the three controls with pack. Connect a callback that catches ValueError. Start mainloop last.",
      "checks": [
        {
          "label": "Enter \"4\" and press Count. The lab also changes the box and tries again.",
          "want": "Seats 8",
          "verify": "root=_desk[\"root\"]\nassert root.started, \"Call mainloop after laying out the window.\"\nassert root.title()==\"Pair desk\", \"Check the window title.\"\nboxes=[w for w in root.controls if w.kind==\"entry\"]\nbuttons=[w for w in root.controls if w.kind==\"button\"]\nlabels=[w for w in root.controls if w.kind==\"label\"]\nassert len(boxes)==len(buttons)==1 and len(labels)==1, \"Place one box, one button and one reply label with pack.\"\nassert buttons[0].text==\"Count\" and callable(buttons[0].command), \"Give the button its name and a function to run.\"\ndef _press(value):\n    boxes[0].delete(0,\"end\")\n    boxes[0].insert(0,value)\n    buttons[0].invoke()\n    return labels[0].text\nresult=_press(\"4\")\nassert _press(\"4\")==\"Seats 8\", \"The next press should use the new entry.\"\nevidence=\"Window reply · \"+result"
        },
        {
          "label": "Enter \" 3 \" and press Count. The lab also changes the box and tries again.",
          "want": "Seats 6",
          "verify": "root=_desk[\"root\"]\nassert root.started, \"Call mainloop after laying out the window.\"\nassert root.title()==\"Pair desk\", \"Check the window title.\"\nboxes=[w for w in root.controls if w.kind==\"entry\"]\nbuttons=[w for w in root.controls if w.kind==\"button\"]\nlabels=[w for w in root.controls if w.kind==\"label\"]\nassert len(boxes)==len(buttons)==1 and len(labels)==1, \"Place one box, one button and one reply label with pack.\"\nassert buttons[0].text==\"Count\" and callable(buttons[0].command), \"Give the button its name and a function to run.\"\ndef _press(value):\n    boxes[0].delete(0,\"end\")\n    boxes[0].insert(0,value)\n    buttons[0].invoke()\n    return labels[0].text\nresult=_press(\" 3 \")\nassert _press(\"4\")==\"Seats 8\", \"The next press should use the new entry.\"\nevidence=\"Window reply · \"+result"
        },
        {
          "label": "Enter \"0\" and press Count. The lab also changes the box and tries again.",
          "want": "Enter pairs",
          "verify": "root=_desk[\"root\"]\nassert root.started, \"Call mainloop after laying out the window.\"\nassert root.title()==\"Pair desk\", \"Check the window title.\"\nboxes=[w for w in root.controls if w.kind==\"entry\"]\nbuttons=[w for w in root.controls if w.kind==\"button\"]\nlabels=[w for w in root.controls if w.kind==\"label\"]\nassert len(boxes)==len(buttons)==1 and len(labels)==1, \"Place one box, one button and one reply label with pack.\"\nassert buttons[0].text==\"Count\" and callable(buttons[0].command), \"Give the button its name and a function to run.\"\ndef _press(value):\n    boxes[0].delete(0,\"end\")\n    boxes[0].insert(0,value)\n    buttons[0].invoke()\n    return labels[0].text\nresult=_press(\"0\")\nassert _press(\"4\")==\"Seats 8\", \"The next press should use the new entry.\"\nevidence=\"Window reply · \"+result"
        },
        {
          "label": "Enter \"no\" and press Count. The lab also changes the box and tries again.",
          "want": "Enter pairs",
          "verify": "root=_desk[\"root\"]\nassert root.started, \"Call mainloop after laying out the window.\"\nassert root.title()==\"Pair desk\", \"Check the window title.\"\nboxes=[w for w in root.controls if w.kind==\"entry\"]\nbuttons=[w for w in root.controls if w.kind==\"button\"]\nlabels=[w for w in root.controls if w.kind==\"label\"]\nassert len(boxes)==len(buttons)==1 and len(labels)==1, \"Place one box, one button and one reply label with pack.\"\nassert buttons[0].text==\"Count\" and callable(buttons[0].command), \"Give the button its name and a function to run.\"\ndef _press(value):\n    boxes[0].delete(0,\"end\")\n    boxes[0].insert(0,value)\n    buttons[0].invoke()\n    return labels[0].text\nresult=_press(\"no\")\nassert _press(\"4\")==\"Seats 8\", \"The next press should use the new entry.\"\nevidence=\"Window reply · \"+result"
        },
        {
          "label": "Enter \"-1\" and press Count. The lab also changes the box and tries again.",
          "want": "Enter pairs",
          "verify": "root=_desk[\"root\"]\nassert root.started, \"Call mainloop after laying out the window.\"\nassert root.title()==\"Pair desk\", \"Check the window title.\"\nboxes=[w for w in root.controls if w.kind==\"entry\"]\nbuttons=[w for w in root.controls if w.kind==\"button\"]\nlabels=[w for w in root.controls if w.kind==\"label\"]\nassert len(boxes)==len(buttons)==1 and len(labels)==1, \"Place one box, one button and one reply label with pack.\"\nassert buttons[0].text==\"Count\" and callable(buttons[0].command), \"Give the button its name and a function to run.\"\ndef _press(value):\n    boxes[0].delete(0,\"end\")\n    boxes[0].insert(0,value)\n    buttons[0].invoke()\n    return labels[0].text\nresult=_press(\"-1\")\nassert _press(\"4\")==\"Seats 8\", \"The next press should use the new entry.\"\nevidence=\"Window reply · \"+result"
        },
        {
          "label": "Enter \"\" and press Count. The lab also changes the box and tries again.",
          "want": "Enter pairs",
          "verify": "root=_desk[\"root\"]\nassert root.started, \"Call mainloop after laying out the window.\"\nassert root.title()==\"Pair desk\", \"Check the window title.\"\nboxes=[w for w in root.controls if w.kind==\"entry\"]\nbuttons=[w for w in root.controls if w.kind==\"button\"]\nlabels=[w for w in root.controls if w.kind==\"label\"]\nassert len(boxes)==len(buttons)==1 and len(labels)==1, \"Place one box, one button and one reply label with pack.\"\nassert buttons[0].text==\"Count\" and callable(buttons[0].command), \"Give the button its name and a function to run.\"\ndef _press(value):\n    boxes[0].delete(0,\"end\")\n    boxes[0].insert(0,value)\n    buttons[0].invoke()\n    return labels[0].text\nresult=_press(\"\")\nassert _press(\"4\")==\"Seats 8\", \"The next press should use the new entry.\"\nevidence=\"Window reply · \"+result"
        },
        {
          "label": "Enter \"10\" and press Count. The lab also changes the box and tries again.",
          "want": "Seats 20",
          "verify": "root=_desk[\"root\"]\nassert root.started, \"Call mainloop after laying out the window.\"\nassert root.title()==\"Pair desk\", \"Check the window title.\"\nboxes=[w for w in root.controls if w.kind==\"entry\"]\nbuttons=[w for w in root.controls if w.kind==\"button\"]\nlabels=[w for w in root.controls if w.kind==\"label\"]\nassert len(boxes)==len(buttons)==1 and len(labels)==1, \"Place one box, one button and one reply label with pack.\"\nassert buttons[0].text==\"Count\" and callable(buttons[0].command), \"Give the button its name and a function to run.\"\ndef _press(value):\n    boxes[0].delete(0,\"end\")\n    boxes[0].insert(0,value)\n    buttons[0].invoke()\n    return labels[0].text\nresult=_press(\"10\")\nassert _press(\"4\")==\"Seats 8\", \"The next press should use the new entry.\"\nevidence=\"Window reply · \"+result"
        }
      ],
      "reference": "https://docs.python.org/3/library/tkinter.html",
      "desktop": "tkinter",
      "file": "window.py",
      "uses": [
        "call:Tk",
        "call:pack",
        "call:mainloop",
        "call:Entry",
        "call:Button",
        "call:int",
        "call:get"
      ],
      "trap": "A correct print in a terminal still leaves the visitor waiting. Change the visible label on each press."
    }
  ]
};
