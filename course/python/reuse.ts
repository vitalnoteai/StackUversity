import type { Unit } from "./model.ts";

export const reuse: Unit = {
  "name": "Make one program useful to different people",
  "purpose": "Adapt a reminder service to different audiences by changing one rule or option at a time.",
  "finish": "Build a reusable reminder service that keeps each person’s rules separate and cleans up after a failure.",
  "reference": "https://docs.python.org/3/tutorial/controlflow.html#more-on-defining-functions",
  "lessons": [
    {
      "key": "named-options",
      "title": "Make an option clear at the call site",
      "needs": [
        25,
        66,
        105,
        116
      ],
      "story": "Send an ordinary reminder unless the caller asks for a stronger one.",
      "why": "The first call leaves urgent alone, so the default is False. The second explicitly names urgent and switches it on. A bare star separates the regular inputs from the ones that must be named.",
      "everyday": "A lunch order might come with water unless someone asks for tea. Saying the name of the extra option makes it clear what the person wants.",
      "tip": "Read the line that calls the function. A bare True often leaves the reader guessing. A label such as `urgent=True` tells them what the switch controls.",
      "idea": "The desk is ready to remind people about bookings. Most reminders should sound ordinary. A default is the value Python uses when a caller leaves an option out. Put a single `*` in the heading when the following options should always be given by name.",
      "demo": [
        [
          "def remind(name, *, urgent=False):",
          "One choice",
          "name comes first. After the star, urgent has a starting value of False."
        ],
        [
          "    if urgent:\n        return f\"Today, {name}!\"\n    return f\"Hello, {name}\"",
          "Change the tone",
          "The same rule decides which message to use on every call."
        ],
        [
          "print(remind(\"Jo\"))",
          "Ordinary",
          "Without an extra instruction, the default applies."
        ],
        [
          "print(remind(\"Kai\", urgent=True))",
          "Explicit",
          "The caller names the option that should change."
        ]
      ],
      "output": "Hello, Jo\nToday, Kai!",
      "change": [
        "urgent=True",
        "urgent=False",
        "Hello, Jo\nHello, Kai",
        "Asking explicitly for the default has the same effect as leaving the option out."
      ],
      "predict": [
        "def prefix(name, *, tag=\"Hi\"):\n    return f\"{tag} {name}\"\nprint(prefix(\"Lee\", tag=\"Welcome\"))",
        "Welcome Lee",
        "Use the caller’s value for tag, then leave one space before the name."
      ],
      "job": "Create `greet(name, *, word=\"Hello\")`. Return the greeting, a space and the name. Allow a different word only when the caller names the option. The lab tries an unlabeled second argument too.",
      "starter": "def greet(name, word):\n    return f\"{word} {name}\"",
      "hint": "Which value should the function use if the caller types only a name? Place a star before the named option.",
      "checks": [
        {
          "call": "greet(\"Jo\")",
          "want": "Hello Jo"
        },
        {
          "call": "greet(\"Ali\", word=\"Welcome\")",
          "want": "Welcome Ali"
        },
        {
          "call": "greet(\"Ben\", \"Hi\")",
          "want": null,
          "raises": "TypeError"
        }
      ],
      "trap": "The star in the heading sets a rule for how you call the function. It does not multiply anything here."
    },
    {
      "key": "fresh-default",
      "title": "Start each reminder list fresh",
      "needs": [
        39,
        104,
        123
      ],
      "story": "Keep yesterday’s names out of today’s reminders.",
      "why": "A default list written in the heading gets created once when Python defines the function. Starting with None lets the function make a different list during each call. An existing list still works when you supply one.",
      "everyday": "Imagine using a new blank sheet for each morning’s calls. You should keep writing on an old sheet only if somebody deliberately hands it to you.",
      "tip": "Call your function twice in one run. Restarting Python in between calls hides the mistake you’re looking for.",
      "idea": "Lists can be changed after you create them. Putting `[]` in a function heading can accidentally share one list across calls. Use `None` to mean that no list was supplied, then make a fresh list inside. `is None` asks whether you received that special value.",
      "demo": [
        [
          "def invite(name, guests=None):",
          "Optional list",
          "The caller can supply a guest list or leave it out."
        ],
        [
          "    if guests is None:\n        guests = []",
          "Start fresh",
          "Each call without a list reaches these brackets separately."
        ],
        [
          "    guests.append(name)\n    return guests",
          "Keep the name",
          "If the caller supplied a list, use that same list."
        ],
        [
          "print(invite(\"Ann\"))\nprint(invite(\"Bea\"))",
          "Try it twice",
          "The second call gets a new sheet."
        ]
      ],
      "output": "['Ann']\n['Bea']",
      "change": [
        "guests=None",
        "guests=[]",
        "['Ann']\n['Ann', 'Bea']",
        "The heading now holds the same list for both calls. The second caller sees Ann’s name."
      ],
      "predict": [
        "def add(n, items=None):\n    if items is None:\n        items = []\n    items.append(n)\n    return items\nprint(add(2, [1]))",
        "[1, 2]",
        "An existing list was supplied. Start with its value, then add the new number."
      ],
      "job": "Repair `queue(name, names=None)`. Return a new list for every call without a list. If a list is supplied, append to that actual list and return it. The lab calls your function repeatedly.",
      "starter": "def queue(name, names=[]):\n    names.append(name)\n    return names",
      "hint": "An empty list can belong to the caller too. Only create a different list when the value is None.",
      "checks": [
        {
          "call": "queue(\"Pat\")",
          "want": [
            "Pat"
          ],
          "verify": "assert queue(\"Jo\")==[\"Jo\"], \"Two calls shared a list.\""
        },
        {
          "call": "queue(\"Sam\", [\"Iz\"])",
          "want": [
            "Iz",
            "Sam"
          ],
          "verify": "q=[]\nresult2=queue(\"Max\",q)\nassert q==[\"Max\"] and result2 is q, \"Keep an existing list even if it is empty.\""
        },
        {
          "call": "queue(\"Ev\", None)",
          "want": [
            "Ev"
          ]
        }
      ],
      "trap": "A fresh list belongs inside the function body. Its default value is chosen when the function is defined."
    },
    {
      "key": "group-arguments",
      "title": "Pass along a group of names",
      "needs": [
        50,
        55,
        62,
        123
      ],
      "story": "Accept several guests and a set of named choices in one call.",
      "why": "At the receiving end, one star gathers extra positional values into a tuple. Two stars gather extra named options into a dictionary. At the calling end the same marks unpack an existing group.",
      "everyday": "A receptionist may hear names one at a time or receive a guest list. The reminder service can take both forms and still apply one chosen greeting.",
      "tip": "Use ordinary named options when you already know the exact choices. Save the double star for calls that really need to pass along a set of options.",
      "idea": "A desk can have one guest or a dozen. Instead of making a different function for every group size, collect the guests with `*names`. You can gather named options with `**options` too. A list and a dictionary can then supply a whole call.",
      "demo": [
        [
          "def welcome(*names, **options):",
          "Gather",
          "names receives the individual values in order. options receives the named choices under their labels."
        ],
        [
          "    word = options.get(\"word\", \"Hi\")\n    return word + \" \" + \", \".join(names)",
          "Use",
          "Read one optional label and join all the names with commas and spaces. Here + joins pieces of text."
        ],
        [
          "group = [\"Liz\", \"Ray\"]\nsettings = {\"word\": \"Hello\"}",
          "Prepare",
          "The desk already has a list and a dictionary."
        ],
        [
          "print(welcome(*group, **settings))",
          "Unpack",
          "The single star supplies Liz and Ray separately. The double star supplies word by name."
        ]
      ],
      "output": "Hello Liz, Ray",
      "change": [
        "{\"word\": \"Hello\"}",
        "{}",
        "Hi Liz, Ray",
        "With no word in the options, get uses its fallback."
      ],
      "predict": [
        "def show(*items, **options):\n    print(len(items), options[\"room\"])\nshow(\"Lee\", \"Mo\", room=\"A\")",
        "2 A",
        "Count the unnamed arguments only. The room travels under its own label."
      ],
      "job": "Use `*names` and `**options` in `roll` to accept any number of guest names. Return the names joined by the supplied `separator` or by `, ` if it is omitted. No names should produce empty text.",
      "starter": "def roll(*names, **options):\n    return \", \".join(names)",
      "hint": "Look for a separator in the dictionary. The separator owns the join operation.",
      "checks": [
        {
          "call": "roll(\"Jo\", \"Li\", separator=\" / \")",
          "want": "Jo / Li"
        },
        {
          "call": "roll(\"A\", \"B\")",
          "want": "A, B"
        },
        {
          "call": "roll()",
          "want": ""
        },
        {
          "call": "roll(*[\"A\",\"B\",\"C\"], **{\"separator\":\"-\"})",
          "want": "A-B-C"
        },
        {
          "call": "roll(\"Ana\", room=\"West\")",
          "want": "Ana"
        }
      ],
      "trap": "A lone star in `def f(x, *, y)` creates a naming rule. A star attached to a name such as `*names` collects values."
    },
    {
      "key": "pass-rule",
      "title": "Let the caller choose a rule",
      "needs": [
        3,
        23,
        32,
        88,
        125
      ],
      "story": "Use one loop to prepare reminders in different styles.",
      "why": "The loop doesn’t decide what a name should look like. It receives the operation itself. It calls that operation once per name and keeps the returned result.",
      "everyday": "A bakery can use the same packing line with a different stamp for each customer. Pass the stamp to the person doing the work, then let them use it on every box.",
      "tip": "Look at the parentheses. A function’s name alone passes the operation along. Parentheses ask it to do the work now.",
      "idea": "Two organizers want different versions of the same list. A function can travel into another function as an argument, just like a number. Pass a rule by name and let the receiving function call it on each item. This gives you one place to maintain the loop.",
      "demo": [
        [
          "def loud(name):\n    return name.upper()",
          "One rule",
          "Calling loud with a name returns capital letters."
        ],
        [
          "def label(name, rule):\n    return rule(name)",
          "Use the rule",
          "The name rule now refers to whatever function the caller supplied."
        ],
        [
          "print(label(\"Ada\", loud))",
          "Pass it on",
          "There are no parentheses after loud. The call happens inside label."
        ]
      ],
      "output": "ADA",
      "change": [
        "name.upper()",
        "name.lower()",
        "ada",
        "Only the chosen operation changed. The part that calls it stayed the same."
      ],
      "predict": [
        "def double(n):\n    return n * 2\ndef run(fn, value):\n    return fn(value) + 1\nprint(run(double, 4))",
        "9",
        "Apply the supplied function first. The addition comes afterward."
      ],
      "job": "Write `apply_all(items, rule)` to return the result of calling the supplied function on every item, in order. The first lab rule is the built-in `len`. The lab also tries other functions and an empty list.",
      "starter": "def apply_all(items, rule):\n    result = []\n    for item in items:\n        result.append(item)\n    return result",
      "hint": "What needs to happen to each item before you add it to the list?",
      "checks": [
        {
          "call": "apply_all([\"Jo\", \"Anne\"], len)",
          "want": [
            2,
            4
          ]
        },
        {
          "call": "apply_all([\"3\", \"05\"], int)",
          "want": [
            3,
            5
          ]
        },
        {
          "call": "apply_all([], len)",
          "want": []
        },
        {
          "call": "apply_all([2, 1], extra)",
          "want": [
            9,
            8
          ],
          "before": "def extra(n): return n + 7",
          "label": "A new rule adds seven."
        }
      ],
      "trap": "`rule` is a function. Adding just that name to a list saves the function itself. `rule(item)` gives the result for this item."
    },
    {
      "key": "short-rule",
      "title": "Pass a one-line rule with lambda",
      "needs": [
        22,
        88,
        126
      ],
      "story": "Pass a short cleanup rule into an existing function so it can process a whole guest list.",
      "idea": "A reminder needs one small change to a name. A lambda makes a short function right where you use it. Write the input before the colon and the expression that gives the answer after it.",
      "why": "Python gives the function to `label` first. Later `rule(name)` supplies the actual guest. The result of the expression comes back automatically, with no separate return statement.",
      "everyday": "Leave a note on the guest list asking the printer to put every name in capitals. One small instruction is enough.",
      "tip": "If the rule needs a second step or an explanation, give it a name with def. Save lambda for one clear expression.",
      "demo": [
        [
          "def label(name, rule):\n    return rule(name)",
          "Decide when to use a rule",
          "The receiving function will supply one name to whichever rule it gets."
        ],
        [
          "print(label(\"Jo\", lambda guest: guest.upper()))",
          "Describe the change here",
          "guest receives Jo. The expression after the colon produces JO and hands it back."
        ]
      ],
      "output": "JO",
      "change": [
        "guest.upper()",
        "guest.lower()",
        "jo",
        "The receiving function stays the same. Only the spelling rule changes."
      ],
      "predict": [
        "def use(rule):\n    return rule(4)\nprint(use(lambda n: n + 3))",
        "7",
        "Trace 4 to n. The expression adds three."
      ],
      "job": "Use the supplied `apply_all` with a lambda in `shout(names)`. For each name remove outer spaces and return the uppercase spelling. Return the new list in order. Let the helper do the looping.",
      "starter": "def apply_all(items, rule):\n    result = []\n    for item in items:\n        result.append(rule(item))\n    return result\n\ndef shout(names):\n    return names",
      "hint": "Call apply_all with names first. After the comma write a lambda that takes one name and uses strip and upper.",
      "checks": [
        {
          "call": "shout([\" Jo \", \"Li\"])",
          "want": [
            "JO",
            "LI"
          ],
          "verify": "old=apply_all\ncalls=[]\ndef observe(items,rule):\n    calls.append(rule(\" Lu \"))\n    return old(items,rule)\nshout.__globals__[\"apply_all\"]=observe\nassert shout([\"A\"])==[\"A\"] and calls==[\"LU\"], \"Give the helper one rule for any name.\""
        },
        {
          "call": "shout([])",
          "want": []
        },
        {
          "call": "shout([\" Bo Li \", \"mía\"])",
          "want": [
            "BO LI",
            "MÍA"
          ]
        }
      ],
      "reference": "https://docs.python.org/3/tutorial/controlflow.html#lambda-expressions",
      "uses": [
        "Lambda",
        "call:apply_all"
      ],
      "trap": "Putting return after a lambda’s colon is a syntax error. Write only the expression for the answer."
    },
    {
      "key": "rank-guests",
      "title": "Decide what comes first",
      "needs": [
        57,
        100,
        126,
        127
      ],
      "story": "Arrange groups by size while keeping the whole booking.",
      "why": "The sorting function asks the key function for one value per group. Smaller numbers come first by default. If two values match, their original order is kept.",
      "everyday": "Picture lining up delivery boxes by weight. You read the number on the scale and move the whole box. You don’t send a list of weights to the customer.",
      "tip": "Test a tie. Two groups of the same size should stay in arrival order unless you deliberately add another rule.",
      "idea": "An organizer wants to seat smaller groups first. Give sorted a key function that picks the size out of each booking. A one-line lambda can do that job without changing the bookings themselves.",
      "demo": [
        [
          "groups = [(\"Ana\", 4), (\"Jo\", 1), (\"Lee\", 4)]",
          "Pairs",
          "Each name stays with its group size."
        ],
        [
          "line = sorted(groups, key=lambda pair: pair[1])",
          "Choose a key",
          "Read lambda pair as “take one pair”. The expression after the colon returns its second item. Sorted compares those sizes."
        ],
        [
          "for name, size in line:\n    print(name)",
          "Read the line",
          "A tie preserves the order in which Ana and Lee arrived."
        ]
      ],
      "output": "Jo\nAna\nLee",
      "change": [
        "pair[1]",
        "pair[0]",
        "Ana\nJo\nLee",
        "Now the first item in each pair supplies the key. The names decide the order."
      ],
      "predict": [
        "names = [\"Tom\", \"A\", \"Jo\"]\nprint(sorted(names, key=len))",
        "['A', 'Jo', 'Tom']",
        "Here the function len supplies the length of each name."
      ],
      "job": "Use `sorted` in `seat_order(groups)`. Each group is a dictionary with `name` and `size`. Return the full dictionaries, smallest size first. Keep ties in their original order. Leave the supplied list alone.",
      "starter": "def seat_order(groups):\n    return groups",
      "hint": "Give sorted a function that takes one dictionary and returns the number stored under size.",
      "checks": [
        {
          "call": "seat_order([{\"name\":\"Bo\",\"size\":3},{\"name\":\"Al\",\"size\":1}])",
          "want": [
            {
              "name": "Al",
              "size": 1
            },
            {
              "name": "Bo",
              "size": 3
            }
          ],
          "verify": "x=[{\"name\":\"Z\",\"size\":2},{\"name\":\"X\",\"size\":1}]\ny=seat_order(x)\nassert x[0][\"name\"]==\"Z\", \"Keep the input in arrival order.\""
        },
        {
          "call": "seat_order([{\"name\":\"Z\",\"size\":2},{\"name\":\"A\",\"size\":2}])",
          "want": [
            {
              "name": "Z",
              "size": 2
            },
            {
              "name": "A",
              "size": 2
            }
          ]
        },
        {
          "call": "seat_order([])",
          "want": []
        }
      ],
      "uses": [
        "call:sorted"
      ],
      "reference": "https://docs.python.org/3/howto/sorting.html",
      "trap": "The comparison value decides the position. The item you return is still the complete booking."
    },
    {
      "key": "callable-hint",
      "title": "Describe a function another function needs",
      "needs": [
        105,
        106,
        126,
        127,
        128
      ],
      "story": "Describe exactly which function a reminder accepts, then use two different rules with it.",
      "idea": "A caller needs to know whether the rule you ask for takes a name or a whole reservation. `Callable` is a type hint that describes the inputs and the answer of a function you receive.",
      "why": "Read `Callable[[str], int]` as a function that accepts one string and returns an integer. The inner brackets list the inputs. The last part after the comma describes the answer.",
      "everyday": "A desk requests a person who can take one name and hand back a ticket number. Different clerks can meet that same requirement.",
      "tip": "Start by writing the call you need. Count the values inside its parentheses, then write their types in the inner brackets in order.",
      "demo": [
        [
          "from collections.abc import Callable",
          "Name this kind of hint",
          "Callable describes something your program can call like a function."
        ],
        [
          "def measure(name: str, rule: Callable[[str], int]) -> int:\n    return rule(name)",
          "Read the promise",
          "The rule takes text and gives back a whole number. measure hands back that same number."
        ],
        [
          "print(measure(\"Ari\", len))",
          "Try an existing function",
          "len accepts the name and returns its length. That fits the promise."
        ]
      ],
      "output": "3",
      "change": [
        "\"Ari\"",
        "\"Jo\"",
        "2",
        "The same function now measures two letters. The hint still describes both the input and the answer."
      ],
      "predict": [
        "from collections.abc import Callable\ndef use(f: Callable[[int], str]) -> str:\n    return f(8)\nprint(use(lambda n: \"Row \" + str(n)))",
        "Row 8",
        "The rule receives an integer and produces text."
      ],
      "job": "Give `invite(name, rule)` precise annotations. The name is `str`. The supplied `rule` takes one `str` and returns `str`. Call it with the name and return its text. Use `Callable` from `collections.abc`.",
      "starter": "from collections.abc import Callable\n\ndef invite(name, rule):\n    return name",
      "hint": "Use the same str type for the single value inside the inner brackets, the rule’s answer and invite’s return.",
      "checks": [
        {
          "call": "invite(\"Jo\", str.upper)",
          "want": "JO",
          "verify": "from typing import get_type_hints\nfrom collections.abc import Callable\nassert get_type_hints(invite)=={\"name\":str,\"rule\":Callable[[str],str],\"return\":str}, \"Check the type of the name, the rule and your return.\""
        },
        {
          "call": "invite(\"Ana\", lambda name: \"Hi \" + name)",
          "want": "Hi Ana"
        },
        {
          "call": "invite(\"  Sam \", str.strip)",
          "want": "Sam"
        }
      ],
      "reference": "https://docs.python.org/3/library/collections.abc.html#collections.abc.Callable",
      "uses": [
        "call:rule"
      ],
      "trap": "Writing Callable alone leaves the next reader guessing how many values to pass and what comes back."
    },
    {
      "key": "rule-maker",
      "title": "Remember a choice for later",
      "needs": [
        23,
        26,
        88,
        123,
        126,
        127
      ],
      "story": "Give each organizer a greeting they can reuse.",
      "why": "The first call supplies a greeting and hands back a function. The second call supplies a guest name to that function. It can still read the greeting that was in scope when it was made.",
      "everyday": "Imagine setting up two label printers. One always says Welcome and the other says Hello. You only give each printer the changing name.",
      "tip": "Follow the calls in order. Write down which value arrives when the rule is created and which arrives when it is used.",
      "idea": "You could pass the same greeting in every call. Another option is to make a function that remembers the greeting for later. A function that keeps access to a surrounding value after the outer call has finished is called a closure.",
      "demo": [
        [
          "def greeting(word):",
          "Choose once",
          "The outer call supplies the word to keep."
        ],
        [
          "    def greet(name):\n        return f\"{word} {name}\"",
          "Remember",
          "The inner function can use both its own name argument and the surrounding word."
        ],
        [
          "    return greet",
          "Hand it back",
          "There are no parentheses here. Return the function so you can use it later."
        ],
        [
          "say_hi = greeting(\"Hi\")\nprint(say_hi(\"Maya\"))",
          "Call later",
          "The saved function already knows Hi. Now you supply Maya."
        ]
      ],
      "output": "Hi Maya",
      "change": [
        "greeting(\"Hi\")",
        "greeting(\"Welcome\")",
        "Welcome Maya",
        "The caller chose a different greeting before the guest arrived."
      ],
      "predict": [
        "def make(n):\n    def add(x):\n        return x + n\n    return add\nplus = make(3)\nprint(plus(4))",
        "7",
        "Keep three from the first call. Four arrives in the second call."
      ],
      "job": "Write `minimum(size)` so it returns a function. That returned function should accept `free` seats and say whether the group fits, including an exact fit. Separate calls to `minimum` should remember their own sizes.",
      "starter": "def minimum(size):\n    def fits(free):\n        return free > size\n    return fits(0)",
      "hint": "Return the inner function itself. The number of free seats will arrive on a later call.",
      "checks": [
        {
          "call": "minimum(3)(3)",
          "want": true,
          "verify": "a=minimum(2)\nb=minimum(5)\nassert a(3) is True and b(3) is False, 'Keep two independent rules.'"
        },
        {
          "call": "minimum(5)(4)",
          "want": false
        },
        {
          "call": "minimum(1)(5)",
          "want": true
        }
      ],
      "trap": "`minimum(3)(5)` means create the rule for three, then use it with five seats. It is the same as storing the rule under a name first."
    },
    {
      "key": "wrap-rule",
      "title": "Add one behavior to different reminders",
      "needs": [
        107,
        125,
        126,
        129,
        130
      ],
      "story": "Trim a name before different reminder functions use it.",
      "why": "The outer function accepts the original operation. The inner function runs whenever somebody calls the decorated one. It cleans the input, calls the original once and hands the answer back.",
      "everyday": "A front desk can check every envelope before handing it to the right person. The people writing the letters don’t each need a separate copy of that check.",
      "tip": "First write `greet = clean(greet)` on paper. The `@clean` line asks Python to do the same wrapping when it defines greet.",
      "idea": "Repeating the same preparation in several functions makes it easy to forget one. A decorator takes a function and supplies the version to use in its place. You saw one with data classes. Here you write your own to tidy names before a greeting uses them.",
      "demo": [
        [
          "def clean(fn):",
          "Take the original",
          "fn is the function that knows how to write the greeting."
        ],
        [
          "    def wrapped(name):\n        return fn(name.strip())",
          "Prepare",
          "When the caller supplies a name, trim it first and send it on to the original function."
        ],
        [
          "    return wrapped",
          "Return the new function",
          "Leave off parentheses. The new function will run later."
        ],
        [
          "@clean\ndef greet(name):\n    return f\"Hi {name}!\"",
          "Apply",
          "The line beginning with @ replaces greet with the result of clean(greet)."
        ],
        [
          "print(greet(\" Ana \"))",
          "Call",
          "The caller uses greet as usual. The extra spaces are removed on the way in."
        ]
      ],
      "output": "Hi Ana!",
      "change": [
        "name.strip()",
        "name.strip().upper()",
        "Hi ANA!",
        "All greetings using this decorator now get a trimmed uppercase name."
      ],
      "predict": [
        "def twice(fn):\n    def wrapped(x):\n        return fn(x) * 2\n    return wrapped\n@twice\ndef add(n):\n    return n + 1\nprint(add(3))",
        "8",
        "Run the original addition first. The wrapper then doubles the result."
      ],
      "job": "Write a decorator `marked(fn)` for one-argument functions returning text. Keep the argument unchanged, call the original once and return its answer with `!` added to the end. The first example decorates Python’s `str`, which turns a value into text.",
      "starter": "def marked(fn):\n    def wrapped(value):\n        return fn(value)\n    return wrapped",
      "hint": "Add the punctuation to what the original function gives back. Return the wrapper without calling it.",
      "checks": [
        {
          "call": "marked(str)(7)",
          "want": "7!"
        },
        {
          "call": "marked(greet)(\"Ali\")",
          "want": "Hello Ali!",
          "before": "def greet(x): return \"Hello \"+x"
        },
        {
          "call": "marked(str)(\"\")",
          "want": "!",
          "verify": "calls=[]\ndef test(x):\n    calls.append(x)\n    return \"OK\"\nassert marked(test)(3)==\"OK!\" and calls==[3],\"Call the original exactly once.\""
        }
      ],
      "trap": "The wrapper needs a return of its own. Calling the original and dropping its answer gives the caller None.",
      "reference": "https://docs.python.org/3/glossary.html#term-decorator"
    },
    {
      "key": "opt-out",
      "title": "Tell an opt-out from a broken address",
      "needs": [
        70,
        84,
        100,
        118,
        131
      ],
      "story": "Skip someone who declined reminders without hiding unrelated failures.",
      "why": "The first handler catches the specific decision to opt out. A more general handler can then deal with a different ValueError. The first matching handler always wins.",
      "everyday": "A note asking you to stop sending mail is different from a missing house number. One calls for respecting a choice and the other calls for correcting an address.",
      "tip": "Put the more specific error first. Try both an opt-out and a bad address. They should reach different responses.",
      "idea": "You need to know why a reminder wasn’t prepared. A custom exception gives one reason a recognizable name. Write a class based on an existing exception. This is inheritance. The new error keeps the parent’s behavior while letting a caller catch this case separately.",
      "demo": [
        [
          "class OptOut(ValueError):\n    pass",
          "New name",
          "The name inside the parentheses is the parent class. The word pass fills a block where no extra behavior is needed."
        ],
        [
          "try:\n    raise OptOut(\"No reminders\")",
          "One reason",
          "A program can raise the new error just like ValueError."
        ],
        [
          "except OptOut:\n    print(\"Skip\")",
          "Specific",
          "Only this named situation should be skipped."
        ],
        [
          "except ValueError:\n    print(\"Fix address\")",
          "Broader",
          "Other value problems reach the next handler."
        ]
      ],
      "output": "Skip",
      "change": [
        "raise OptOut(\"No reminders\")",
        "raise ValueError(\"Missing name\")",
        "Fix address",
        "A plain ValueError is not an OptOut. It reaches the more general handler."
      ],
      "predict": [
        "class Closed(ValueError):\n    pass\ntry:\n    raise Closed(\"Full\")\nexcept ValueError:\n    print(\"Handled\")",
        "Handled",
        "A handler for the parent can catch an instance of the child."
      ],
      "job": "Create `OptOut` as a subclass of `ValueError`. In `contact(name, allowed)` raise `OptOut` if permission is false. Otherwise trim the name and return it. For an allowed contact with a blank name raise a plain `ValueError`.",
      "starter": "def contact(name, allowed):\n    return name.strip()",
      "hint": "Handle permission first. Use distinct exception names for the two reasons a reminder cannot be prepared.",
      "checks": [
        {
          "call": "contact(\" Jo \", True)",
          "want": "Jo",
          "verify": "assert issubclass(OptOut,ValueError), \"Base the named exception on ValueError.\""
        },
        {
          "call": "contact(\"Lee\", False)",
          "want": null,
          "raises": "OptOut"
        },
        {
          "call": "contact(\"  \", True)",
          "want": null,
          "raises": "ValueError"
        },
        {
          "call": "contact(\"\", False)",
          "want": null,
          "raises": "OptOut"
        }
      ],
      "trap": "If the parent’s handler comes first it can swallow the specific reason. Handle the narrow case before the broad one.",
      "reference": "https://docs.python.org/3/tutorial/errors.html#user-defined-exceptions"
    },
    {
      "key": "finish-anyway",
      "title": "Clean up after a failure",
      "needs": [
        70,
        84,
        126,
        132
      ],
      "story": "Mark the desk available again whether a reminder works or fails.",
      "why": "A successful run prints Ready. A failed run reports a bad name. Either way the finally block runs before control leaves this part of the program.",
      "everyday": "After borrowing a conference room, hand back the key even if the meeting was cancelled. The next group needs access either way.",
      "tip": "Force an error on purpose and pay attention to the cleanup. A success-only test tells you little about the reason for finally.",
      "idea": "A failed operation can skip ordinary lines that come after it. Put cleanup under `finally` when it needs to run as the `try` block ends, including when a call raises an error or returns early. Let the original error reach whoever can fix it.",
      "demo": [
        [
          "name = \"Kim\"",
          "One contact",
          "Try a name first and then a blank."
        ],
        [
          "try:\n    if name == \"\":\n        raise ValueError(\"Missing\")\n    print(\"Ready\")",
          "Work",
          "A missing name skips the Ready message."
        ],
        [
          "except ValueError:\n    print(\"Check\")",
          "Recover",
          "This is the response to a bad name."
        ],
        [
          "finally:\n    print(\"Free\")",
          "Clean up",
          "This last block belongs to the same try. It runs for either outcome."
        ]
      ],
      "output": "Ready\nFree",
      "change": [
        "name = \"Kim\"",
        "name = \"\"",
        "Check\nFree",
        "The useful work failed but the desk still became free."
      ],
      "predict": [
        "def finish():\n    try:\n        return \"Done\"\n    finally:\n        print(\"Close\")\nprint(finish())",
        "Close\nDone",
        "Cleanup runs before the return value reaches the print outside the function."
      ],
      "job": "Complete `run(job, notes)` with `try` and `finally`. Call `job()` once and return its value. Always append `closed` to the supplied list, even if the job raises an error. Do not hide a failure. The first example job returns `OK`.",
      "starter": "def run(job, notes):\n    answer = job()\n    notes.append(\"closed\")\n    return answer",
      "hint": "If the call fails, what line gets skipped? Move the cleanup to a block Python will visit on the way out.",
      "checks": [
        {
          "call": "run(job, [])",
          "want": "OK",
          "before": "def job(): return \"OK\"",
          "verify": "notes=[]\nassert run(job,notes)==\"OK\" and notes==[\"closed\"]\ndef broken(): raise ValueError(\"bad\")\nnotes=[]\ntry: run(broken,notes)\nexcept ValueError: pass\nelse: raise AssertionError(\"Keep the failure visible.\")\nassert notes==[\"closed\"],\"Cleanup was skipped after a failed job.\""
        },
        {
          "call": "run(job, [])",
          "want": null,
          "before": "def job(): raise RuntimeError(\"offline\")",
          "raises": "RuntimeError"
        },
        {
          "call": "run(job, [])",
          "want": 7,
          "before": "def job(): return 7"
        }
      ],
      "trap": "A return inside finally can replace the original answer or hide an error. Keep the return in the work itself.",
      "reference": "https://docs.python.org/3/tutorial/errors.html#defining-clean-up-actions"
    },
    {
      "key": "one-reminder",
      "title": "Prepare just the next reminder",
      "needs": [
        27,
        32,
        68,
        126,
        133
      ],
      "story": "Produce a message when someone asks for it.",
      "why": "Calling the function creates a generator. No name is processed yet. Asking for the next value starts or resumes the loop. After a yield the generator remembers where it paused.",
      "everyday": "Think about a deli counter. A worker can make one sandwich when someone takes a ticket. There is no need to put every possible sandwich on the counter at opening time.",
      "tip": "Try asking for one item, then a second. Watch which lines ran before the first answer and which ones had to wait.",
      "idea": "You may have thousands of reminders but only want to preview the first one. A generator can give you one value and pause. Write `yield` where a value should come out. Unlike `return`, it leaves the rest of the work available for the next request.",
      "demo": [
        [
          "def notices(names):\n    for name in names:",
          "Start",
          "The loop describes how to visit the list."
        ],
        [
          "        yield f\"Hi {name}\"",
          "Pause here",
          "Produce one message and wait before visiting the next name."
        ],
        [
          "messages = notices([\"Ana\", \"Sam\", \"Bo\"])",
          "Prepare",
          "This sets up a generator. It hasn’t built all three messages."
        ],
        [
          "print(next(messages))\nprint(next(messages))",
          "Ask twice",
          "Each call to next asks for one more item. Bo stays waiting."
        ]
      ],
      "output": "Hi Ana\nHi Sam",
      "change": [
        "\"Ana\", \"Sam\", \"Bo\"",
        "\"Ana\", \"Lee\", \"Bo\"",
        "Hi Ana\nHi Lee",
        "Only the second answer changes. The last name still hasn’t been requested."
      ],
      "predict": [
        "def double(items):\n    for n in items:\n        yield n * 2\ng = double([2, 5])\nprint(next(g))",
        "4",
        "The first call asks for just the first doubled item."
      ],
      "job": "Use `yield` in `clean_names(names)` to produce trimmed nonblank names one by one. The lab uses `list` to collect the results and also asks for just one item. Preserve capitalization.",
      "starter": "def clean_names(names):\n    for name in names:\n        return name.strip()",
      "hint": "A return ends the whole function. You need to pause and be able to resume at the next name.",
      "checks": [
        {
          "call": "list(clean_names([\" Jo \", \" \", \"Lee\"]))",
          "want": [
            "Jo",
            "Lee"
          ],
          "verify": "import inspect\nassert inspect.isgenerator(clean_names([]))\ndef stream():\n    yield \" Kim \"\n    raise AssertionError(\"You asked for a second item too early.\")\nassert next(clean_names(stream()))==\"Kim\""
        },
        {
          "call": "list(clean_names([]))",
          "want": []
        },
        {
          "call": "list(clean_names([\"\", \"a\", \"a\"]))",
          "want": [
            "a",
            "a"
          ]
        }
      ],
      "trap": "Once you reach the end, next without a fallback raises StopIteration. A for loop takes care of stopping for you.",
      "reference": "https://docs.python.org/3/tutorial/classes.html#generators"
    },
    {
      "key": "managed-desk",
      "title": "Make cleanup automatic for everyone",
      "needs": [
        68,
        131,
        133,
        134
      ],
      "story": "Use one dependable rule for opening and closing a work session.",
      "why": "Before yield, the desk opens. The code under with uses it. When that code finishes or fails, finally closes it. The decorator connects these two halves to the with statement.",
      "everyday": "A library check-out desk records the moment you borrow a key and the moment you return it. What you do while you have the key is your own business.",
      "tip": "Read the example in the order it runs. Start at with, jump into the helper, return to the indented work at yield, then finish the helper.",
      "idea": "You used `with` to close files. A context manager lets you give your own work the same pattern. The `contextmanager` decorator turns a function with one `yield` into a helper for `with`. Put the cleanup in `finally` so callers can concentrate on their own job.",
      "demo": [
        [
          "from contextlib import contextmanager\n@contextmanager\ndef desk():\n    print(\"Open\")",
          "Enter",
          "The decorated function begins its work when somebody enters with."
        ],
        [
          "    try:\n        yield \"Desk 1\"",
          "Hand over",
          "The value at yield becomes the name after as. This manager yields exactly once."
        ],
        [
          "    finally:\n        print(\"Closed\")",
          "Leave",
          "When the caller leaves the block, the manager resumes here."
        ],
        [
          "with desk() as name:\n    print(name)",
          "Use",
          "The calling code goes between the opening and closing messages."
        ]
      ],
      "output": "Open\nDesk 1\nClosed",
      "change": [
        "\"Desk 1\"",
        "\"Desk 2\"",
        "Open\nDesk 2\nClosed",
        "The borrowed value changed. The opening and closing steps still happen once each."
      ],
      "predict": [
        "from contextlib import contextmanager\n@contextmanager\ndef job():\n    print(\"A\")\n    yield 4\n    print(\"B\")\nwith job() as n:\n    print(n)",
        "A\n4\nB",
        "The caller uses the value between the two parts of the helper."
      ],
      "job": "Use `@contextmanager` to complete `session(notes)`. Append `open` before yielding `ready`. Always append `close` on exit, including when the caller raises an error. The lab supplies `observe` to run the block and record the order.",
      "starter": "from contextlib import contextmanager\n\n@contextmanager\ndef session(notes):\n    notes.append(\"open\")\n    yield \"ready\"\n    notes.append(\"close\")",
      "hint": "What if the caller fails at the exact point where your helper is paused? Protect the closing step.",
      "checks": [
        {
          "call": "observe(session, False)",
          "want": [
            "open",
            "ready",
            "close"
          ],
          "before": "def observe(make, fail):\n    notes=[]\n    with make(notes) as x: notes.append(x)\n    return notes",
          "label": "A caller uses the value successfully."
        },
        {
          "call": "observe(session, True)",
          "want": [
            "open",
            "ready",
            "close"
          ],
          "before": "def observe(make, fail):\n    notes=[]\n    try:\n        with make(notes) as x:\n            notes.append(x)\n            raise ValueError(\"bad\")\n    except ValueError: return notes\n    raise AssertionError(\"Let the error reach the caller.\")",
          "label": "The caller raises an error during the session."
        }
      ],
      "uses": [
        "Yield",
        "Try"
      ],
      "trap": "A regular generator can yield repeatedly. A manager made this way hands over control once for each with block.",
      "reference": "https://docs.python.org/3/library/contextlib.html#contextlib.contextmanager"
    },
    {
      "key": "reminder-service",
      "title": "Build a reusable reminder service",
      "needs": [
        45,
        92,
        124,
        126,
        132,
        133,
        134,
        135
      ],
      "story": "Prepare reminders in the caller’s chosen style and close the session safely.",
      "why": "One function can supply the clean names while another decides how to word a message. Collect the results in order and keep cleanup outside that decision so a broken style can’t leave the job marked open.",
      "everyday": "A mailing desk receives an approved list and a stack of cards from the organizer. The organizer writes the greeting. The desk still has to respect a request to be left off the list.",
      "tip": "Start with one allowed person and one refusal. Then test a rule that raises an error and inspect the closing note.",
      "idea": "The desk serves several organizers. They agree on who should receive a reminder and how to close a session. They disagree about the wording. Let each organizer supply the formatting function while you keep the shared rules in one place. This exercise prepares text only.",
      "demo": [
        [
          "def allowed(rows):\n    for name, ok in rows:\n        if ok:\n            yield name",
          "Filter first",
          "Each pair contains a name and a yes-or-no permission. Skip people who declined."
        ],
        [
          "def welcome(name):\n    return f\"Welcome {name}\"",
          "Style",
          "This is one possible wording."
        ],
        [
          "people = [(\"Ana\", True), (\"Li\", False)]\nfor name in allowed(people):\n    print(welcome(name))",
          "Combine",
          "Only the names that make it out of the generator reach the greeting."
        ]
      ],
      "output": "Welcome Ana",
      "change": [
        "\"Li\", False",
        "\"Li\", True",
        "Welcome Ana\nWelcome Li",
        "Li is now included because that one permission changed. Nobody else is affected."
      ],
      "predict": [
        "def tag(x):\n    return f\"To {x}\"\nfor name, ok in [(\"Bo\", False), (\"Lee\", True)]:\n    if ok:\n        print(tag(name))",
        "To Lee",
        "Keep the original order and honor each permission."
      ],
      "job": "Build `allowed(rows)` and `prepare(rows, style, notes)` from scratch. Each row is a name and permission. Yield only trimmed nonblank names with permission. In `prepare`, append `open` to `notes`, use `allowed`, call `style(name)` once per accepted name and return the messages as a list in order. Append `close` even if a style raises an error. Let that error reach the caller.",
      "starter": "",
      "hint": "Get the generator working first. Start a new results list in each call. Put the closing step where an error cannot skip it.",
      "checks": [
        {
          "call": "list(allowed([(\" Jo \", True), (\"Li\", False), (\" \", True)]))",
          "want": [
            "Jo"
          ],
          "verify": "import inspect\nassert inspect.isgenerator(allowed([])), 'Use yield for the names.'"
        },
        {
          "call": "prepare([(\" Bo \",True),(\"Amy\",False)], str.upper, [])",
          "want": [
            "BO"
          ],
          "label": "The style in this check makes each name uppercase.",
          "verify": "calls=[]\nnotes=[]\ndef style(n):\n    calls.append(n)\n    return \"Hi \"+n\nresult2=prepare([(\"x\",False),(\" A \",True),(\" \", True),(\"B\",True)],style,notes)\nassert calls==[\"A\",\"B\"] and result2==[\"Hi A\",\"Hi B\"]\nassert notes==[\"open\",\"close\"]\nnotes=[]\ndef fail(n): raise RuntimeError(\"offline\")\ntry:prepare([(\"A\", True)],fail,notes)\nexcept RuntimeError: pass\nelse: raise AssertionError(\"Let the failure reach the caller.\")\nassert notes==[\"open\",\"close\"],\"Always close the session.\""
        },
        {
          "call": "prepare([], str, [])",
          "want": []
        }
      ],
      "uses": [
        "Yield",
        "call:allowed"
      ],
      "file": "reminders.py",
      "trap": "Filter before you call the style. Calling it for someone who declined can have unintended effects even if you hide their message afterward."
    }
  ]
};
