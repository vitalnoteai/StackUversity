import type { Unit } from "./model.ts";

export const performance: Unit = {
  "name": "Find out what slows a program down",
  "purpose": "Keep a busy desk responsive as the list grows. Check correctness, memory use and repeated work before changing a solution.",
  "finish": "Measure a slow search, make it do less work and show that its answers still match.",
  "reference": "https://docs.python.org/3/library/timeit.html",
  "lessons": [
    {
      "key": "make-sample",
      "title": "Make a repeatable test list",
      "needs": [
        27,
        91,
        110,
        136,
        141
      ],
      "story": "Try the same program with ten names or ten thousand.",
      "why": "The range starts at 1 and stops before 4. Each new number goes into the label. Increasing the stop makes a larger sample without changing the naming rule.",
      "everyday": "A new supermarket register might feel quick with one item. To learn what happens on a busy Saturday, try a full cart too.",
      "tip": "Use the same sample for both versions during a comparison. A new list of different inputs can change the answer to your experiment.",
      "idea": "Typing thousands of sample orders by hand is slow and hard to repeat. `range` describes a sequence of whole numbers. A loop can request each number in turn. The stopping number is left out, just as it is in a slice.",
      "demo": [
        [
          "names = []",
          "Begin",
          "You will keep the completed labels in a list."
        ],
        [
          "for number in range(1, 4):",
          "Count",
          "Starting at one and stopping before four gives 1, 2 and 3. A single input like range(3) starts at zero."
        ],
        [
          "    names.append(f\"Guest {number}\")",
          "Make data",
          "Build a label from the current number."
        ],
        [
          "print(names)",
          "Check the sample",
          "Inspect a tiny sample before you scale it up."
        ]
      ],
      "output": "['Guest 1', 'Guest 2', 'Guest 3']",
      "change": [
        "range(1, 4)",
        "range(1, 3)",
        "['Guest 1', 'Guest 2']",
        "The stopping value stays outside the range. Reducing it removed one example."
      ],
      "predict": [
        "for n in range(3):\n    print(n)",
        "0\n1\n2",
        "With one argument the first value is zero. Stop before three."
      ],
      "job": "Use `range` to create `tickets(count)`. Return exactly that many labels beginning with `T1` and continuing in order. A count of zero returns an empty list.",
      "starter": "def tickets(count):\n    labels = []\n    for n in range(1, count):\n        labels.append(f\"T{n}\")\n    return labels",
      "hint": "To include the number on the last ticket, where should the range stop?",
      "checks": [
        {
          "call": "tickets(3)",
          "want": [
            "T1",
            "T2",
            "T3"
          ]
        },
        {
          "call": "tickets(0)",
          "want": []
        },
        {
          "call": "tickets(1)",
          "want": [
            "T1"
          ]
        },
        {
          "call": "tickets(15)",
          "want": [
            "T1",
            "T2",
            "T3",
            "T4",
            "T5",
            "T6",
            "T7",
            "T8",
            "T9",
            "T10",
            "T11",
            "T12",
            "T13",
            "T14",
            "T15"
          ]
        }
      ],
      "uses": [
        "call:range"
      ],
      "trap": "A range describes numbers cheaply. Turning all of them into a list of messages still needs space for those messages.",
      "reference": "https://docs.python.org/3/tutorial/controlflow.html#the-range-function"
    },
    {
      "key": "list-expression",
      "title": "Build a short list in one expression",
      "needs": [
        29,
        32,
        45,
        142
      ],
      "story": "Make a list of usable guest names in a single clear pass.",
      "why": "Read the middle first to see where the names come from. Then look at the test on the right. Finally read the expression on the left to see what goes into the result.",
      "everyday": "Think of a kitchen rule. For every ticket that has been paid, put its table number on the board. You can say that rule in one breath.",
      "tip": "When you are unsure, write a plain loop with append first. Shorten it only if the selection and the result are still obvious.",
      "idea": "A list comprehension combines a loop, an optional condition and the value to keep. It can make a simple transformation easy to read. Longer chains of decisions are still easier to follow one line at a time.",
      "demo": [
        [
          "names = [\" Jo \", \"\", \" Kai\"]",
          "Input",
          "One name has spaces, one is empty, and one starts with a space."
        ],
        [
          "clean = [n.strip() for n in names if n.strip() != \"\"]",
          "Select and transform",
          "For each n in names, check that the cleaned text is nonblank. Put the trimmed version into a new list."
        ],
        [
          "print(clean)",
          "New list",
          "The result has only two names. The source list has not been edited."
        ]
      ],
      "output": "['Jo', 'Kai']",
      "change": [
        "[n.strip() for",
        "[n.strip().upper() for",
        "['JO', 'KAI']",
        "Changing the expression on the left changes the stored names. The decision about which to keep stayed the same."
      ],
      "predict": [
        "print([n * 2 for n in range(4) if n > 1])",
        "[4, 6]",
        "Keep values greater than one first, then double them."
      ],
      "job": "Use a list comprehension in `positive_costs(counts)` to return the cost of each positive quantity at 25 cents per item. Skip zero and negative quantities. Keep the original order.",
      "starter": "def positive_costs(counts):\n    return [n for n in counts]",
      "hint": "The expression at the left makes each result. The condition goes after the input list.",
      "checks": [
        {
          "call": "positive_costs([2, 0, -1, 4])",
          "want": [
            50,
            100
          ]
        },
        {
          "call": "positive_costs([])",
          "want": []
        },
        {
          "call": "positive_costs([1, 3, 1])",
          "want": [
            25,
            75,
            25
          ]
        }
      ],
      "uses": [
        "ListComp"
      ],
      "trap": "A shorter line can still visit every item. Measure before claiming it made a slow job faster.",
      "reference": "https://docs.python.org/3/tutorial/datastructures.html#list-comprehensions"
    },
    {
      "key": "nested-count",
      "title": "Follow a group inside another group",
      "needs": [
        25,
        27,
        31,
        51,
        143
      ],
      "story": "Count guests inside groups of groups and give the function a clear place to stop.",
      "idea": "A booking can be a head count or a list of smaller bookings. You cannot know in advance how many levels you will find. Recursion means using the same rule again on a smaller part of the problem.",
      "why": "When the value is already a number, you know the answer. That is the base case. Otherwise visit each child, ask the same question about it and add the answers. An empty group contributes zero.",
      "everyday": "Count the people in a building by asking each floor for its total. A floor can ask each room. A room with a known count answers immediately.",
      "tip": "Always say when the calls stop and why each step gets closer. For very deep data or a chain that loops back on itself, use an explicit work list and track what you have visited.",
      "demo": [
        [
          "def total(group):\n    if isinstance(group, int):\n        return group",
          "Stop at a number",
          "isinstance asks what kind of value you have. A whole number needs no more work."
        ],
        [
          "    people = 0\n    for part in group:\n        people += total(part)\n    return people",
          "Ask each smaller group",
          "Each call has its own total. A list gives each smaller part a turn and returns one answer."
        ],
        [
          "print(total([2, [3, 1]]))",
          "Work back outward",
          "The inner group returns four. The outer group adds two to that result."
        ]
      ],
      "output": "6",
      "change": [
        "[3, 1]",
        "[3, [1, 2]]",
        "8",
        "The innermost pair gives three. The next group adds three and the outside group adds two."
      ],
      "predict": [
        "def count(x):\n    if isinstance(x, int):\n        return x\n    n = 0\n    for part in x:\n        n += count(part)\n    return n\nprint(count([1, [], [2, 4]]))",
        "7",
        "The empty group adds zero. Work from the inner list back to the outside."
      ],
      "job": "Write the recursive function `guests(group)`. Each item is either one guest’s name as text or another list. Count a name as one person, even if the name contains several letters. Return zero for an empty group.",
      "starter": "def guests(group):\n    if isinstance(group, str):\n        return 1\n    return len(group)",
      "hint": "The stopping case is already there. For a list, add the results of calling guests on each smaller part.",
      "checks": [
        {
          "call": "guests([\"Jo\", [\"Ana\", \"Li\"]])",
          "want": 3
        },
        {
          "call": "guests([])",
          "want": 0
        },
        {
          "call": "guests(\"Kim\")",
          "want": 1
        },
        {
          "call": "guests([[\"A\"], [\"B\",[\"C\",\"D\"]],[]])",
          "want": 4
        },
        {
          "call": "guests([[],[[],[]]])",
          "want": 0
        }
      ],
      "reference": "https://docs.python.org/3/tutorial/controlflow.html#defining-functions",
      "uses": [
        "call:guests"
      ],
      "trap": "Calling guests on the full original group again makes no progress. Give each call one smaller part."
    },
    {
      "key": "count-work",
      "title": "Count how much work a search does",
      "needs": [
        27,
        29,
        31,
        92,
        142
      ],
      "story": "Find the price of searching from the start for every guest.",
      "why": "Each request begins at the first name. Finding B takes two comparisons. Finding C takes three. The result is five checks even though there are only three people.",
      "everyday": "Imagine starting at page one of a paper directory every time the phone rings. More callers and a longer directory multiply the work.",
      "tip": "Try a missing name. If there is no match, the search has to look at every entry even when it normally finds people quickly.",
      "idea": "Before blaming a slow device, count how many times the program repeats the expensive action. A loop inside another loop can check every name for every request. If both lists double, the worst case takes four times as many checks. This growth is called quadratic when both lists have the same size.",
      "demo": [
        [
          "people = [\"A\", \"B\", \"C\"]\nchecks = 0",
          "Measure",
          "Start one count for the entire experiment."
        ],
        [
          "for wanted in [\"B\", \"C\"]:",
          "Requests",
          "Run a separate search for each request."
        ],
        [
          "    for person in people:\n        checks += 1",
          "Count a comparison",
          "The short form += 1 adds one to the old value. Count before testing so the successful comparison counts too."
        ],
        [
          "        if person == wanted:\n            break",
          "Stop this search",
          "Break ends the nearest loop. The next request still gets a turn."
        ],
        [
          "print(checks)",
          "Result",
          "Two comparisons plus three makes five."
        ]
      ],
      "output": "5",
      "change": [
        "[\"B\", \"C\"]",
        "[\"A\", \"C\"]",
        "4",
        "Moving the first match to the start saves exactly one comparison."
      ],
      "predict": [
        "steps = 0\nfor a in range(2):\n    for b in range(3):\n        steps += 1\nprint(steps)",
        "6",
        "Run three inner visits for each of the two outer visits."
      ],
      "job": "Write `comparisons(names, requests)` using nested loops. Return how many name comparisons are made when every request starts at the beginning and stops at its first match. A missing name uses every entry.",
      "starter": "def comparisons(names, requests):\n    checks = 0\n    for target in requests:\n        for name in names:\n            checks += 1\n    return checks",
      "hint": "Stop only the inner loop on a match. A duplicate name later on should cost no extra comparisons.",
      "checks": [
        {
          "call": "comparisons([\"A\",\"B\",\"C\"],[\"B\",\"A\"])",
          "want": 3
        },
        {
          "call": "comparisons([\"K\",\"K\"],[\"K\",\"X\"])",
          "want": 3
        },
        {
          "call": "comparisons([],[\"A\"])",
          "want": 0
        },
        {
          "call": "comparisons([\"A\",\"B\"],[\"X\",\"X\"])",
          "want": 4
        }
      ],
      "trap": "A return inside the inner loop ends the entire function. Break ends the nearest loop and lets you handle the next request.",
      "reference": "https://docs.python.org/3/tutorial/controlflow.html#break-and-continue-statements"
    },
    {
      "key": "index-records",
      "title": "Build a lookup once",
      "needs": [
        21,
        48,
        50,
        55,
        145
      ],
      "story": "Answer many questions without reading the whole list each time.",
      "why": "Start with an empty dictionary and visit the original pairs once. After that each guest name can retrieve its room directly. Repeated questions still produce repeated answers.",
      "everyday": "A book index takes time and paper to create. Once it exists, a reader can look up a topic and turn to the right page instead of reading every chapter.",
      "tip": "Decide what should happen when two records have the same name. Keep the first, keep the last or store a list of both. Ask before choosing.",
      "idea": "A dictionary can act as an index, a separate place to look up an answer by a key. You spend time building it and space keeping it. That trade can be useful when the desk asks many questions about the same data.",
      "demo": [
        [
          "assignments = [(\"Lee\", \"Oak\"), (\"Kim\", \"Bay\"), (\"Kim\", \"Park\")]\nrooms = {}",
          "Prepare",
          "The register pairs each name with one room."
        ],
        [
          "for name, room in assignments:\n    if name not in rooms:\n        rooms[name] = room",
          "Keep the first booking",
          "A dictionary checks its keys. The phrase not in asks if this name is missing. Once Kim is in the register, the Park entry cannot replace the first one."
        ],
        [
          "for name in [\"Kim\", \"Jo\", \"Kim\"]:\n    print(rooms.get(name, \"Unknown\"))",
          "Look up",
          "The second loop visits requests only. A missing name gets a clear fallback."
        ]
      ],
      "output": "Bay\nUnknown\nBay",
      "change": [
        "(\"Kim\", \"Bay\")",
        "(\"Kim\", \"Loft\")",
        "Loft\nUnknown\nLoft",
        "Both questions about Kim now reach the same new room."
      ],
      "predict": [
        "places = {}\nfor key, value in [(\"A\", 2), (\"A\", 7)]:\n    places[key] = value\nprint(places[\"A\"])",
        "7",
        "A second assignment to the same key replaces the earlier value."
      ],
      "job": "Write `lookup(pairs, names)`. Build one dictionary from name and room pairs. Return a list of rooms in request order. Keep the first room for a repeated name and use `None` for missing guests. The lab may supply pairs you can visit only once.",
      "starter": "def lookup(pairs, names):\n    rooms = {}\n    for name, room in pairs:\n        rooms[name] = room\n    return [rooms.get(name) for name in names]",
      "hint": "Only store a room when the name does not yet have one. Read each request from the finished dictionary.",
      "checks": [
        {
          "call": "lookup([(\"Kim\",\"B\"),(\"Kim\",\"A\")], [\"Kim\",\"Lee\"])",
          "want": [
            "B",
            null
          ]
        },
        {
          "call": "lookup([], [\"X\"])",
          "want": [
            null
          ]
        },
        {
          "call": "lookup([(\"K\",\"Z\"),(\"A\",\"B\")], [\"A\",\"K\",\"A\"])",
          "want": [
            "B",
            "Z",
            "B"
          ],
          "verify": "assert lookup(iter([(\"Li\",\"B\"),(\"Em\",\"C\")]),[\"Em\",\"Li\"])==[\"C\",\"B\"], \"Only one walk through the assignments is available.\""
        }
      ],
      "trap": "Without the check, assigning the same key twice replaces its earlier value. Compare the two ways before deciding which record wins.",
      "reference": "https://docs.python.org/3/tutorial/datastructures.html#dictionaries",
      "practice": "Run the example. Change the first booking for Kim from `Bay` to `Loft` and predict both replies. Then run it again after removing the `if` line and moving the assignment four spaces left. Which room wins now?"
    },
    {
      "key": "single-pass",
      "title": "Read a source that runs out",
      "needs": [
        68,
        92,
        134,
        146
      ],
      "story": "Read the next item without assuming you can start again.",
      "why": "Each call to next moves forward. The first number is no longer available on the second call. Once the source runs out, the fallback is used. This makes empty input a case you can handle deliberately.",
      "everyday": "A roll of printed tickets feeds one at a time. Pulling another ticket does not rewind the roll to the first one.",
      "tip": "Test a function with `iter` around a list. You’ll quickly see whether it accidentally expects a second pass.",
      "idea": "A list can be read again. A file reader or generator might only move forward. An iterator is an object that remembers the next position. `iter` gets one for a collection. `next` takes a value, and a second argument gives a fallback when nothing remains.",
      "demo": [
        [
          "items = iter([\"Ana\", \"Bea\"])",
          "Start",
          "The list has two names. The iterator is waiting at the first."
        ],
        [
          "print(next(items, \"Empty\"))",
          "First",
          "Take Ana and move forward."
        ],
        [
          "print(next(items, \"Empty\"))\nprint(next(items, \"Empty\"))",
          "Continue",
          "The next call takes Bea. The one after that receives Empty."
        ],
        [
          "print(list(items))",
          "Collect what’s left",
          "list takes the remaining values and puts them together. The earlier calls took every name, so there’s nothing left to collect."
        ]
      ],
      "output": "Ana\nBea\nEmpty\n[]",
      "change": [
        "[\"Ana\", \"Bea\"]",
        "[\"Ana\"]",
        "Ana\nEmpty\nEmpty\n[]",
        "After a single name there are two requests with nothing left to take."
      ],
      "predict": [
        "rows = iter([3, 4, 5])\nprint(next(rows))\nprint(list(rows))",
        "3\n[4, 5]",
        "List consumes the remaining items after the first one has been taken."
      ],
      "job": "Write `pair(source)` to take up to two items with `next`. Return a two-item list using `None` for either missing position. Leave any further values untouched. The source might be a list or an iterator.",
      "starter": "def pair(source):\n    return [next(source), next(source)]",
      "hint": "Get one iterator at the start. Use that same object twice, with a fallback each time.",
      "checks": [
        {
          "call": "pair([4, 7, 9])",
          "want": [
            4,
            7
          ],
          "verify": "it=iter([1,2,3])\nassert pair(it)==[1,2] and next(it,None)==3,\"Leave later items alone.\""
        },
        {
          "call": "pair(iter([8]))",
          "want": [
            8,
            null
          ]
        },
        {
          "call": "pair([])",
          "want": [
            null,
            null
          ]
        }
      ],
      "uses": [
        "call:next"
      ],
      "trap": "Calling `iter` twice on a list gives two fresh starting points. Keep the iterator under one name.",
      "reference": "https://docs.python.org/3/library/functions.html#next"
    },
    {
      "key": "ticket-iterator",
      "title": "Build a ticket dispenser that remembers its place",
      "needs": [
        84,
        101,
        117,
        134,
        147
      ],
      "story": "Build a numbered ticket roll that remembers every pull and stays empty after the final number.",
      "idea": "A ticket roll gives out one number at a time. An iterator is an object that remembers where it is in that job. You can write the two special methods Python needs to use your own object in a loop.",
      "why": "`__iter__` returns the iterator itself. `__next__` hands back one value and moves the counter. When there is nothing left, raise `StopIteration`. A for loop understands that signal and stops.",
      "everyday": "A customer pulls a number from a ticket dispenser. The next customer gets the following number. Starting another queue at the same dispenser cannot rewind the roll.",
      "tip": "Use `next(roll, None)` to try one more pull without raising an error when the roll is empty. A new object can start a fresh roll.",
      "demo": [
        [
          "class Countdown:\n    def __init__(self, n):\n        self.left = n\n\n    def __iter__(self):\n        return self",
          "Remember one position",
          "The object keeps its own counter and returns itself whenever a loop asks for an iterator."
        ],
        [
          "    def __next__(self):\n        if self.left <= 0:\n            raise StopIteration\n        value = self.left\n        self.left -= 1\n        return value",
          "Hand out one value",
          "Check for the end first. Save the number, move to the following one and return the saved number."
        ],
        [
          "roll = Countdown(3)\nprint(next(roll))\nprint(list(roll))",
          "Continue where you stopped",
          "One pull takes three. Turning the rest into a list asks for the two remaining numbers."
        ]
      ],
      "output": "3\n[2, 1]",
      "change": [
        "Countdown(3)",
        "Countdown(1)",
        "1\n[]",
        "The first pull used the only number. The list receives an immediate end signal."
      ],
      "predict": [
        "roll = iter([4, 5])\nprint(next(roll))\nprint(list(roll))",
        "4\n[5]",
        "The first item has already been handed out when the list asks for what remains."
      ],
      "job": "Complete `Tickets(last)` as an iterator. Start at 1 and give out one number through last, including last. Return self from `__iter__`. Raise `StopIteration` on every request after the end. A nonpositive last means no tickets.",
      "starter": "class Tickets:\n    def __init__(self, last):\n        self.last = last\n        self.number = 1\n\n    def __iter__(self):\n        return self\n\n    def __next__(self):\n        raise StopIteration",
      "hint": "Check whether number has passed last. Save the value to return and move number forward by one before you hand it over.",
      "checks": [
        {
          "call": "take_five(Tickets(3))",
          "want": [
            1,
            2,
            3
          ],
          "verify": "t=Tickets(3)\nassert iter(t) is t and next(t)==1 and take_five(t)==[2,3]\nassert next(t,None) is None and next(t,None) is None, \"An empty roll stays empty.\"",
          "label": "The lab takes up to five tickets to stop a roll that keeps going.",
          "before": "from itertools import islice\ndef take_five(roll): return list(islice(roll, 5))"
        },
        {
          "call": "next(Tickets(0))",
          "want": null,
          "raises": "StopIteration"
        },
        {
          "call": "take_five(Tickets(1))",
          "want": [
            1
          ],
          "label": "The lab takes up to five tickets to stop a roll that keeps going.",
          "before": "from itertools import islice\ndef take_five(roll): return list(islice(roll, 5))"
        },
        {
          "call": "take_five(Tickets(-2))",
          "want": [],
          "label": "The lab takes up to five tickets to stop a roll that keeps going.",
          "before": "from itertools import islice\ndef take_five(roll): return list(islice(roll, 5))"
        }
      ],
      "reference": "https://docs.python.org/3/tutorial/classes.html#iterators",
      "uses": [
        "ClassDef",
        "Raise"
      ],
      "trap": "Returning None is another item to a for loop. Raise StopIteration to signal the end."
    },
    {
      "key": "stream-totals",
      "title": "Add values as they arrive",
      "needs": [
        31,
        68,
        134,
        143,
        147,
        148
      ],
      "story": "Total a long report without making another full list.",
      "why": "The inner expression produces one positive value at a time. Sum takes each number, adds it to the running total and asks for the next. There is no second list of all the matches.",
      "everyday": "Imagine counting people through a turnstile with a clicker. You can give the total without keeping a photograph of everyone who passed.",
      "tip": "Choose a list when you need to read all the results again. Choose a generator when one walk is enough.",
      "idea": "A list comprehension stores every result. A generator expression uses a similar shape but supplies one result at a time. The built-in `sum` can consume it as it goes. This saves the extra space for a long list of intermediate results.",
      "demo": [
        [
          "numbers = [2, -3, 5, 0]",
          "Data",
          "For this report you want positive counts only."
        ],
        [
          "positive = (n for n in numbers if n > 0)",
          "Make a stream",
          "Round parentheses here make a generator expression. It waits until somebody asks for the next item."
        ],
        [
          "print(sum(positive))",
          "Add",
          "Sum consumes the two positive numbers. An empty input would give zero."
        ],
        [
          "print(list(positive))",
          "Look again",
          "The generator is exhausted. There are no values left."
        ]
      ],
      "output": "7\n[]",
      "change": [
        "(n for n in numbers if n > 0)",
        "[n for n in numbers if n > 0]",
        "7\n[2, 5]",
        "The list keeps its two values for another visit. You paid for that convenience by storing them."
      ],
      "predict": [
        "print(sum(n * 2 for n in range(4) if n > 1))",
        "10",
        "Keep two and three, double each, then add the results."
      ],
      "job": "Use `sum` with a generator expression in `revenue(sales)`. Each pair holds a unit price and count. Add price times count for positive counts only. Read the source once. Return zero on empty input.",
      "starter": "def revenue(sales):\n    return sum(count for price, count in sales)",
      "hint": "The part before for supplies a single contribution. Which two numbers make up that contribution?",
      "checks": [
        {
          "call": "revenue([(20, 3), (90, 0), (100, -2)])",
          "want": 60
        },
        {
          "call": "revenue(iter([(5, 2), (3, 4)]))",
          "want": 22
        },
        {
          "call": "revenue([])",
          "want": 0
        }
      ],
      "uses": [
        "GeneratorExp",
        "call:sum"
      ],
      "trap": "You can unpack each price and count inside a generator just as in a loop. When a generator is the only argument to sum, one pair of parentheses is enough.",
      "reference": "https://docs.python.org/3/tutorial/classes.html#generator-expressions"
    },
    {
      "key": "stopwatch",
      "title": "Time just the work you care about",
      "needs": [
        78,
        142,
        149
      ],
      "story": "Measure a calculation without timing the setup or display.",
      "why": "The first reading marks the start. The second is taken only after the sum finishes. Subtracting the two gives elapsed seconds. The check below shows whether that interval is valid. Practice lets you see your own time.",
      "everyday": "At a race you start the stopwatch at the starting signal. You don’t include the trip to the stadium or the medal ceremony.",
      "tip": "If the time reads zero, the work finished between two ticks of the clock. Try a bigger job. Keep the display calls outside the timed section.",
      "idea": "When a report feels slow, decide what part you want to measure. `perf_counter` is a clock for timing work. Use the difference between two readings. A single reading by itself has no useful starting point. A phone and a laptop can give different times for correct work.",
      "demo": [
        [
          "from time import perf_counter\ndata = range(1000)",
          "Prepare",
          "Set up the inputs first. The import gives you the clock function."
        ],
        [
          "start = perf_counter()",
          "Start",
          "Call the clock immediately before the operation."
        ],
        [
          "answer = sum(data)\nseconds = perf_counter() - start",
          "Stop",
          "One thousand numbers are added. The difference between readings is the interval in seconds."
        ],
        [
          "print(answer)\nprint(seconds >= 0)",
          "Read",
          "The first line protects the answer. The second confirms a nonnegative interval without guessing a particular machine’s speed."
        ]
      ],
      "output": "499500\nTrue",
      "change": [
        "range(1000)",
        "range(4)",
        "6\nTrue",
        "Changing the input changes the answer. The duration is still a nonnegative number, even if your clock rounds it to zero."
      ],
      "predict": [
        "start = 12\nend = 15\nprint(end - start)",
        "3",
        "These are sample clock readings in seconds. Subtract the earlier reading from the later one."
      ],
      "job": "Write `measure(job)` using `perf_counter` from `time`. Call `job()` exactly once between two clock readings and return a list with the job’s answer followed by elapsed seconds. The lab supplies a clock with known readings to check the order.",
      "starter": "from time import perf_counter\n\ndef measure(job):\n    start = perf_counter()\n    seconds = perf_counter() - start\n    return [job(), seconds]",
      "hint": "Look at the order of events. The job belongs after the first reading and before the second.",
      "checks": [
        {
          "call": "measure(job)",
          "want": [
            19,
            3
          ],
          "label": "The test clock reads 8 then 11. The job returns 19.",
          "before": "events=[]\nclock=iter([8,11])\ndef job():\n    events.append(\"work\")\n    return 19",
          "verify": "def tick():\n    events.append(\"tick\")\n    return next(clock)\nmeasure.__globals__[\"perf_counter\"]=tick\nevents.clear()\nresult=measure(job)\nassert events==[\"tick\",\"work\",\"tick\"], \"Time the job itself, exactly once.\""
        },
        {
          "call": "measure(job)",
          "want": [
            "Done",
            1.5
          ],
          "label": "The test clock reads 13 then 14.5. The job returns Done.",
          "before": "events=[]\nclock=iter([13,14.5])\ndef job():\n    events.append(\"work\")\n    return \"Done\"",
          "verify": "def tick():\n    events.append(\"tick\")\n    return next(clock)\nmeasure.__globals__[\"perf_counter\"]=tick\nevents.clear()\nresult=measure(job)\nassert events==[\"tick\",\"work\",\"tick\"], \"Time the job itself, exactly once.\""
        }
      ],
      "uses": [
        "call:perf_counter"
      ],
      "reference": "https://docs.python.org/3/library/time.html#time.perf_counter",
      "practice": "Run it. Replace `print(seconds >= 0)` with `print(seconds)` to read the actual time on your device. Try a second run, then change `range(1000)` to `range(4)`. Which things did you measure?",
      "trap": "If you call the job after stopping the clock, the result may be right but the time only measures two clock reads."
    },
    {
      "key": "repeat-timing",
      "title": "Repeat a fair comparison",
      "needs": [
        126,
        142,
        150
      ],
      "story": "Use several timing runs instead of trusting one lucky result.",
      "why": "Each of the three times covers ten calls. Divide the shortest time by ten to estimate one call. If the clock shows zero, time a bigger batch. A stopwatch that only shows full seconds can miss the time it takes to blink.",
      "everyday": "You wouldn’t judge a checkout line by the one customer who needed help. Try the same basket several times and keep all the observations.",
      "tip": "Keep the task and the number of calls the same when you compare batches. Another app can make one run slower.",
      "idea": "One timing can be distorted by other work on the device. Python’s `timeit` module can run a small function repeatedly. Use `repeat` to choose how many measurements to keep and `number` for calls inside each measurement. Keep the job repeatable so each call has the same work.",
      "demo": [
        [
          "from timeit import repeat\ndef task():\n    return sum(range(100))",
          "Repeatable job",
          "The function has no inputs and starts with the same numbers every time."
        ],
        [
          "times = repeat(task, repeat=3, number=10)",
          "Run batches",
          "Supply the function itself. Repeat calls it ten times per batch and returns three elapsed times in seconds."
        ],
        [
          "best = min(times) / 10",
          "One call",
          "The built-in min picks the smallest batch time. Divide by the number of calls in that batch."
        ],
        [
          "print(len(times), best >= 0)",
          "Check",
          "Report the number of measurements and check the estimate without relying on an exact duration."
        ]
      ],
      "output": "3 True",
      "change": [
        "repeat=3",
        "repeat=5",
        "5 True",
        "You get two more measurements. Each still covers ten calls."
      ],
      "predict": [
        "samples = [12, 8, 10]\nprint(min(samples) / 2)",
        "4.0",
        "The smallest measurement is eight. A single slash returns a decimal result."
      ],
      "job": "Use `repeat` from `timeit` in `samples(job)`. Return the three batch timings for four calls each. The lab checks the batch count, the actual calls and that the durations are nonnegative. It displays the number of batches.",
      "starter": "from timeit import repeat\n\ndef samples(job):\n    return repeat(job, repeat=4, number=3)",
      "hint": "The two settings have different jobs. How many numbers did you promise to return?",
      "checks": [
        {
          "call": "len(samples(job))",
          "want": 3,
          "label": "The job adds the numbers from 0 through 99.",
          "before": "calls=[]\ndef job():\n    calls.append(1)\n    return sum(range(100))",
          "verify": "assert len(calls)==12,\"Run four calls in each of three batches.\"\nmeasurements=samples(lambda: sum(range(100)))\nassert len(measurements)==3 and all(isinstance(t,float) and t>=0 for t in measurements),\"Return the actual timings.\"\nfastest=min(measurements)\nelapsed=f\"{fastest:.8f} seconds\" if fastest>=0.00000001 else \"less than one clock tick\"\nevidence=f\"Adding 100 numbers four times took {elapsed} in the fastest batch.\""
        },
        {
          "call": "len(samples(job))",
          "want": 3,
          "label": "The job adds the numbers from 0 through 9,999.",
          "before": "calls=[]\ndef job():\n    calls.append(1)\n    return sum(range(10000))",
          "verify": "assert len(calls)==12,\"Run four calls in each of three batches.\"\nmeasurements=samples(lambda: sum(range(10000)))\nassert len(measurements)==3 and all(isinstance(t,float) and t>=0 for t in measurements),\"Return the actual timings.\"\nfastest=min(measurements)\nelapsed=f\"{fastest:.8f} seconds\" if fastest>=0.00000001 else \"less than one clock tick\"\nevidence=f\"Adding 10,000 numbers four times took {elapsed} in the fastest batch.\""
        }
      ],
      "uses": [
        "call:repeat"
      ],
      "reference": "https://docs.python.org/3/library/timeit.html",
      "practice": "Run it, change `repeat=3` to `repeat=5`, then add `print(times)`. If any time is zero, try `number=1000` and divide by `1000` in the next line too. Which setting changes how many measurements you get?",
      "trap": "Timing the same generator repeatedly can be misleading if the first run used all its values. Build a fresh source inside the job."
    },
    {
      "key": "profile-job",
      "title": "Find which function keeps working",
      "needs": [
        82,
        126,
        145,
        151
      ],
      "story": "Find repeated calls before guessing what to optimize.",
      "why": "The profiler watches the work done by a function and the helpers it calls. The result of runcall is still the answer to the original job. The profile is a separate record of the work.",
      "everyday": "A restaurant owner watches a busy lunch shift. Counting how often the cook walks to the fridge can reveal repeated trips even before you measure their exact length.",
      "tip": "Use the number of calls to find a lead, then measure time separately. A helper that runs often can still be cheap.",
      "idea": "When a job has several helpers, the total time won’t tell you which one is busy. A profiler records where calls go. Use Python’s `cProfile` to watch a function. Its report can show how many times each helper ran and how much time was spent there.",
      "demo": [
        [
          "import cProfile\ndef label(n):\n    return n + 1",
          "Helper",
          "Each label adds one to its number."
        ],
        [
          "def job():\n    return [label(n) for n in range(3)]",
          "Work",
          "The job calls the helper once for each number."
        ],
        [
          "watch = cProfile.Profile()\nanswer = watch.runcall(job)",
          "Observe",
          "Create a profiler. Pass the job without parentheses. runcall runs it once while collecting the report."
        ],
        [
          "print(answer)",
          "Verify",
          "Check that watching the work gave the same list. In Practice use watch.print_stats() to see the report."
        ]
      ],
      "output": "[1, 2, 3]",
      "change": [
        "range(3)",
        "range(5)",
        "[1, 2, 3, 4, 5]",
        "Two more values require two more calls to label. Check the calls column in the report."
      ],
      "predict": [
        "def work(n):\n    return n * 2\nprint([work(i) for i in range(3)])",
        "[0, 2, 4]",
        "Use 0, 1 and 2 as the three inputs."
      ],
      "job": "Complete `profile(job)` using `cProfile.Profile` and `runcall`. Return the profiler and the result together as a list in that order. The lab displays the result and checks that your report includes the job’s helper visits.",
      "starter": "import cProfile\n\ndef profile(job):\n    watch = cProfile.Profile()\n    return [watch, job()]",
      "hint": "Creating the watcher is only the first step. Ask that watcher to run the job for you.",
      "checks": [
        {
          "call": "profile(job)[1]",
          "want": 6,
          "label": "The job adds the numbers 1 through 3.",
          "before": "def helper(x):return x+1\ndef job():return sum(helper(i) for i in range(3))",
          "verify": "watch,answer=profile(job)\nvisits=sum(entry.callcount for entry in watch.getstats() if entry.code==helper.__code__)\nassert visits==3,\"The profile needs to observe the helper calls.\"\nevidence=f\"Adding 1 through 3 called the helper {visits} times.\""
        },
        {
          "call": "profile(job)[1]",
          "want": 15,
          "label": "The job adds the numbers 1 through 5.",
          "before": "def helper(x):return x+1\ndef job():return sum(helper(i) for i in range(5))",
          "verify": "watch,answer=profile(job)\nvisits=sum(entry.callcount for entry in watch.getstats() if entry.code==helper.__code__)\nassert visits==5,\"The profile needs to observe the helper calls.\"\nevidence=f\"Adding 1 through 5 called the helper {visits} times.\""
        }
      ],
      "uses": [
        "call:runcall"
      ],
      "reference": "https://docs.python.org/3/library/profile.html",
      "practice": "Run it and add `watch.print_stats()` below `print(answer)`. Find `label` in the report and read `ncalls`, the number of calls. Change `range(3)` to `range(5)` and look again. `tottime` is time in the function itself. `cumtime` includes its helpers.",
      "trap": "`watch.runcall(job())` runs the job before the profiler receives it. Supply the function name itself."
    },
    {
      "key": "known-answers",
      "title": "Reuse an expensive answer",
      "needs": [
        107,
        126,
        131,
        146,
        152
      ],
      "story": "Avoid recalculating the same stable answer and know when to forget it.",
      "why": "The first request calculates the answer and saves it. The repeated request uses the saved answer. Calling `cache_clear()` discards the stored results if your source changes.",
      "everyday": "A receptionist can write down the size of a room instead of walking over to count the chairs for each visitor. Yesterday’s number of empty seats is much less safe to reuse.",
      "tip": "Ask whether identical inputs should always give the same result. For current availability or changing prices, a saved answer can become wrong.",
      "idea": "A cache keeps answers so repeated requests can reuse them. `lru_cache` is a decorator that can limit how many answers stay in memory. When the cache fills up, the least recently used entry can be dropped. Start with a calculation that depends only on its input.",
      "demo": [
        [
          "from functools import lru_cache\n@lru_cache(maxsize=2)\ndef price(n):",
          "Set a limit",
          "This cache has room for two different inputs."
        ],
        [
          "    print(\"Calculate\", n)\n    return n * 25",
          "Watch the work",
          "The message appears only when the function body actually runs. It helps you see the difference during Practice."
        ],
        [
          "print(price(2))\nprint(price(2))",
          "Ask twice",
          "The same answer comes back twice. The body runs only on the first call."
        ]
      ],
      "output": "Calculate 2\n50\n50",
      "change": [
        "print(price(2))\nprint(price(2))",
        "print(price(2))\nprice.cache_clear()\nprint(price(2))",
        "Calculate 2\n50\nCalculate 2\n50",
        "Forgetting the entries makes the second request calculate again."
      ],
      "predict": [
        "from functools import lru_cache\n@lru_cache(maxsize=2)\ndef label(n):\n    print(\"Run\")\n    return n\nlabel(1)\nlabel(2)\nlabel(1)",
        "Run\nRun",
        "The first two calls fill both spaces. The last asks for an answer still in the cache."
      ],
      "job": "Use `lru_cache` on `square(n)` with space for exactly two answers. Return n multiplied by itself. The lab repeats a value and checks the limit.",
      "starter": "from functools import lru_cache\n\ndef square(n):\n    return n * n",
      "hint": "Put the decorator on the line directly above the function and choose a maximum of two.",
      "checks": [
        {
          "call": "square(3)",
          "want": 9,
          "verify": "square(3)\ninfo=square.cache_info()\nassert info.maxsize==2 and info.hits==1,\"The second request should use a stored answer.\""
        },
        {
          "call": "square(-4)",
          "want": 16,
          "verify": "square(7)\nsquare(8)\nassert square.cache_info().currsize==2"
        },
        {
          "call": "square(0)",
          "want": 0
        }
      ],
      "reference": "https://docs.python.org/3/library/functools.html#functools.lru_cache",
      "practice": "Run twice in one program. Between the two calls add `price.cache_clear()` on its own line. Count the Calculate messages. Then try a different second input.",
      "trap": "The decorator can skip the function body. Never rely on that body to record an event that must happen every time."
    },
    {
      "key": "prove-equal",
      "title": "Check the answers before celebrating",
      "needs": [
        82,
        83,
        126,
        146,
        151
      ],
      "story": "Catch a faster version that quietly changes the result.",
      "why": "Compare the original and replacement on the same inputs and stop at the first difference. Saving the actual input makes the problem reproducible. If every answer agrees, the function reaches the last return.",
      "everyday": "An express checkout that scans twice as fast but leaves an item off the bill has not solved the job. Compare the two receipts item by item.",
      "tip": "Always try an empty case, a repeated value and a missing value when you replace a search. Those are common places for behavior to drift.",
      "idea": "A performance improvement has to preserve the promises the program made. Treat the old, trusted function as a reference. Run both versions on the same examples and keep the smallest case that shows a difference. Matching your examples is useful evidence, with limits.",
      "demo": [
        [
          "def old(n):\n    return n * 2\ndef new(n):\n    return n + n",
          "Two versions",
          "Both versions are supposed to double the input."
        ],
        [
          "for number in [0, 1, 4]:\n    if old(number) != new(number):",
          "Compare",
          "Use the same number for both calls. A difference needs investigation."
        ],
        [
          "        print(\"Mismatch\", number)\n        break",
          "Report",
          "Stop at the first counterexample."
        ],
        [
          "print(\"Checked\")",
          "Finish",
          "The last message runs whether or not a mismatch was found."
        ]
      ],
      "output": "Checked",
      "change": [
        "return n + n",
        "return n + 1",
        "Mismatch 0\nChecked",
        "Zero exposes the changed rule on the first attempt. Fix that discrepancy before measuring speed."
      ],
      "predict": [
        "for n in [1, 2, 3]:\n    if n + n != n * n:\n        print(n)\n        break",
        "1",
        "Stop at the first disagreement between doubling and squaring."
      ],
      "job": "Write `difference(old, new, examples)`. The lab passes two functions and a list of numbers. Return the first input whose answers differ, or `None` when they all match. Preserve input order.",
      "starter": "def difference(old, new, examples):\n    return None",
      "hint": "Call both functions with one example at a time. Return the input that exposed a disagreement.",
      "checks": [
        {
          "call": "difference(old, new, [2, 3, 1])",
          "want": 3,
          "label": "Compare doubling with squaring.",
          "before": "def old(x):return x+x\ndef new(x):return x*x"
        },
        {
          "call": "difference(old, new, [0, 4])",
          "want": null,
          "before": "def old(x):return x*2\ndef new(x):return x+x"
        },
        {
          "call": "difference(old, new, [0, 2])",
          "want": 0,
          "before": "def old(x):return x\ndef new(x):return x+1"
        },
        {
          "call": "difference(abs, abs, [])",
          "want": null
        }
      ],
      "trap": "The number zero is a valid failing input. Use `is None` to distinguish no failure from a failure on zero."
    },
    {
      "key": "fast-search",
      "title": "Repair a slow guest search",
      "needs": [
        126,
        145,
        146,
        147,
        150,
        152,
        154
      ],
      "story": "Give every guest the same answer while reading the register just once.",
      "why": "The old search can read a record repeatedly. An index can answer a whole batch after one walk. Build the index inside your timed function so that the cost of setting it up is included.",
      "everyday": "Imagine comparing two routes to the same destinations. Include the trip to collect the keys in both measurements. Count the actual stops as well as the elapsed minutes.",
      "tip": "Run the smallest list by hand first. Keep the first entry for a repeated name. Check missing guests. Only then compare a much longer list.",
      "idea": "The guest desk now handles many requests at once. A useful improvement has three parts. Preserve the old answers, do less repeated work and measure the complete job. Your phone’s clock can be noisy, so the lab counts record visits too.",
      "demo": [
        [
          "names = [\"Bo\", \"Kim\", \"Bo\"]\nplaces = {}",
          "Sample",
          "The same guest appears twice. The desk promises the first position."
        ],
        [
          "for position, name in enumerate(names):\n    if name not in places:\n        places[name] = position",
          "One pass",
          "With no starting value enumerate starts at zero. Keep the first position under each name."
        ],
        [
          "for wanted in [\"Bo\", \"Jo\"]:\n    print(places.get(wanted))",
          "Look up",
          "One request succeeds. One is unknown. The second search needs no new walk through names."
        ]
      ],
      "output": "0\nNone",
      "change": [
        "\"Bo\", \"Jo\"",
        "\"Kim\", \"Bo\"",
        "1\n0",
        "The requests changed order. The questions still use the same completed index."
      ],
      "predict": [
        "index = {}\nfor name, room in [(\"K\", 3), (\"K\", 7)]:\n    if name not in index:\n        index[name] = room\nprint(index[\"K\"])",
        "3",
        "The second pair does not replace the first entry."
      ],
      "job": "Write `fast(pairs, requests)` from scratch in `search.py`. Match the supplied `slow` function. Keep the first answer for each key, use `None` when absent and preserve request order. Read the pairs just once. In the same file import `perf_counter` from `time` and write `measure(job)` returning `[answer, seconds]` for one call. The lab compares results, counts visits and runs your timer.",
      "starter": "from reference import slow\n\n",
      "hint": "Use a dictionary for the records and a separate result for the requests. Put a clock reading on either side of the job call.",
      "checks": [
        {
          "call": "fast([(\"A\", 2), (\"A\", 5), (\"B\", 8)], [\"B\", \"A\", \"X\"])",
          "want": [
            8,
            2,
            null
          ],
          "verify": "from time import perf_counter\nclass Counted:\n    def __init__(self, data):\n        self.data=data\n        self.visits=0\n    def __iter__(self):\n        for item in self.data:\n            self.visits+=1\n            yield item\ndata=Counted([(str(n),n) for n in range(150)])\nquestions=[str(n) for n in range(150)]+[\"missing\"]\nexpected=trusted_search(data,questions)\nbefore=data.visits\ndata.visits=0\nactual=fast(data,questions)\nafter=data.visits\nassert actual==expected, \"Your large result differs from the reference.\"\nassert after<=150, \"Read the original 150 rows just once.\"\ncalls=[]\ndef trial():\n    calls.append(1)\n    return fast(data,questions)\nvalue,seconds=measure(trial)\nassert calls==[1] and value==actual and type(seconds) is float and seconds>=0, \"Measure a single call and keep its answer.\"\nfrom timeit import repeat\nquick = min(repeat(lambda:fast(data.data,questions),repeat=3,number=20))\nelapsed = f\"{quick:.6f} seconds\" if quick else \"less than one clock tick\"\nevents=[]\ntimes=iter([2.0,2.75])\ndef tick():\n    events.append(\"clock\")\n    return next(times)\ndef work():\n    events.append(\"work\")\n    return 5\nmeasure.__globals__[\"perf_counter\"]=tick\nassert list(measure(work))==[5,0.75] and events==[\"clock\",\"work\",\"clock\"],\"Take the two readings around the job.\"\nevidence=f\"The same 151 answers took {before:,} record visits before and {after:,} after. Best batch of 20 runs took {elapsed}.\"",
          "before": "def trusted_search(pairs, requests):\n    out=[]\n    for key in requests:\n        match=None\n        for name,value in pairs:\n            if name==key:\n                match=value\n                break\n        out.append(match)\n    return out"
        },
        {
          "call": "fast([], [\"N\",\"N\"])",
          "want": [
            null,
            null
          ]
        },
        {
          "call": "fast([(\"Bo\", \"Red\"), (\"Kim\", \"Sky\")], [\"Kim\", \"Bo\", \"Kim\"])",
          "want": [
            "Sky",
            "Red",
            "Sky"
          ]
        },
        {
          "call": "fast([(\"A\",0)], [])",
          "want": []
        }
      ],
      "file": "search.py",
      "extras": {
        "reference.py": "def slow(pairs, requests):\n    out=[]\n    for key in requests:\n        match=None\n        for name,value in pairs:\n            if name==key:\n                match=value\n                break\n        out.append(match)\n    return out"
      },
      "uses": [
        "call:perf_counter"
      ],
      "trap": "The timer and the record count answer different questions. One measures time on this device. The other shows how much repeated reading you removed."
    }
  ]
};
