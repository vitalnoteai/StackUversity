import type { Unit } from "./model.ts";

export const seating: Unit = {
  "name": "Find somewhere to sit",
  "purpose": "Turn the count from lesson 24 into a way to find seats for a group.",
  "finish": "Build a van finder that keeps friends together, even when the first van is full.",
  "reference": "https://docs.python.org/3/tutorial/controlflow.html",
  "lessons": [
    {
      "key": "openings",
      "title": "Use the same rule twice",
      "needs": [
        13,
        23,
        24
      ],
      "story": "Find the openings on two shifts without rewriting the calculation.",
      "why": "For the first shift, put 6 in the first spot and 2 in the second. Four places are open. For the evening shift the same rule uses 9 and 3. The two answers are independent.",
      "everyday": "Picture a ticket desk. You ask how many seats there are and how many sold. You only need to learn the subtraction once, even if you work at a different theater tomorrow.",
      "tip": "Cover the last two lines. Defining the rule alone shows nothing. Uncover one call at a time and follow its numbers.",
      "idea": "In lesson 24 you subtracted the places in use from the places available at the start. A second shift brings different numbers. A function keeps the rule in one place. Give it the two numbers for each shift and it hands back the answer.",
      "demo": [
        [
          "def free(total, used):",
          "Two places",
          "The two names inside the parentheses are parameters. The comma separates them. The first number you give free becomes total and the second becomes used."
        ],
        [
          "    return total - used",
          "The rule",
          "The indented subtraction belongs to free. Return hands its answer back to the line that asked."
        ],
        [
          "print(\"Day\", free(6, 2))",
          "Day",
          "Python works out free(6, 2) first. The print call receives the word Day and the number 4."
        ],
        [
          "print(\"Night\", free(9, 3))",
          "Night",
          "A new call puts 9 and 3 into the same two places. It leaves the daytime answer alone."
        ]
      ],
      "output": "Day 4\nNight 6",
      "change": [
        "9, 3",
        "9, 9",
        "Day 4\nNight 0",
        "Only the night shift filled up. Its two numbers match, so there are zero openings."
      ],
      "predict": [
        "def left(total, taken):\n    return total - taken\nprint(\"Open\", left(8, 5))",
        "Open 3",
        "Read the two numbers in order. Take the second away from the first and keep the label."
      ],
      "job": "Fix `openings(seats, used)` so it returns the number of unused seats. The lab calls your function with different numbers. Leave the printing to the lab.",
      "starter": "def openings(seats, used):\n    return seats + used",
      "hint": "Imagine eight chairs and three people sitting down. Which number should get smaller?",
      "checks": [
        {
          "call": "openings(8, 3)",
          "want": 5
        },
        {
          "call": "openings(4, 4)",
          "want": 0
        },
        {
          "call": "openings(12, 0)",
          "want": 12
        },
        {
          "call": "openings(10, 2)",
          "want": 8
        },
        {
          "call": "openings(0, 0)",
          "want": 0
        }
      ],
      "uses": [
        "Return"
      ],
      "trap": "Swapping the two numbers changes the answer. A room with six chairs and two people has four empty chairs."
    },
    {
      "key": "local-count",
      "title": "Keep one shift’s numbers local",
      "needs": [
        13,
        23,
        25
      ],
      "story": "Let two shifts use the same name for different numbers without changing each other’s work.",
      "idea": "Two shifts can use the name `used` without sharing the same count. A namespace pairs names with their values. Scope tells you where each name is available. Each call gets its own set of local names.",
      "why": "The function has a parameter called `used`. Inside the call it means 3. After the call the last line still sees the 8 written at the top of the file.",
      "everyday": "Two cashiers each have a drawer marked Change. Taking a coin from one drawer leaves the other alone.",
      "tip": "Circle the indented lines. A name assigned only there usually belongs to that call. Return the value if you need it outside.",
      "demo": [
        [
          "used = 8",
          "Outside the function",
          "This name belongs to the whole file. The evening count stays here."
        ],
        [
          "def free(used):\n    seats = 10\n    return seats - used",
          "Inside one call",
          "Each call names its own used and seats. It subtracts its own count from ten."
        ],
        [
          "print(free(3))\nprint(used)",
          "Look in both places",
          "The first line shows the answer handed back. The second reads the original name in the file."
        ]
      ],
      "output": "7\n8",
      "change": [
        "free(3)",
        "free(6)",
        "4\n8",
        "Only the number inside the call changed. The evening count stayed at eight."
      ],
      "predict": [
        "count = 4\ndef more(count):\n    return count + 2\nprint(more(5))\nprint(count)",
        "7\n4",
        "Follow the 5 into more. Which count is still available on the last line?"
      ],
      "job": "Keep `capacity` equal to 20 outside the function. Give `left(capacity, used)` its own two numbers. Return the local capacity minus the number used, even on a smaller shift.",
      "starter": "capacity = 20\n\ndef left(size, used):\n    return capacity - used",
      "hint": "Use capacity as the first parameter. Inside the function that name will refer to the number the caller sent.",
      "checks": [
        {
          "call": "left(8, 3)",
          "want": 5
        },
        {
          "call": "left(19, 2)",
          "want": 17
        },
        {
          "call": "left(6, 6)",
          "want": 0
        },
        {
          "call": "capacity",
          "want": 20,
          "verify": "import inspect\nassert list(inspect.signature(left).parameters) == [\"capacity\",\"used\"], \"Use capacity and used as your local names.\"\nassert left(11, 2) == 9 and capacity == 20, \"Leave the outside count alone.\""
        }
      ],
      "reference": "https://docs.python.org/3/tutorial/classes.html#python-scopes-and-namespaces",
      "uses": [
        "Return"
      ],
      "trap": "A local name such as seats is gone when the call ends. Trying to print seats on the next line outside the function raises NameError."
    },
    {
      "key": "all-shows",
      "title": "Visit every show",
      "needs": [
        18,
        20,
        25
      ],
      "story": "Show how many seats are left at every performance.",
      "why": "The loop visits 2, then 5, then 2 again. It runs the indented line three times. If the list is empty, it never reaches that line.",
      "everyday": "Imagine walking down a line of ticket windows. At each window you read its own count. Going back to the first window every time would give you the wrong count.",
      "tip": "Read `for used in sales:` aloud as “for each number in sales, call this one used.”",
      "idea": "You can already calculate one answer. Today there are three shows. Tomorrow there might be five. A loop repeats your instruction once for every item on a list, so you don’t need to copy lines whenever another show is added.",
      "demo": [
        [
          "def openings(seats, used):\n    return seats - used",
          "Your rule",
          "This is the two-number function from lesson 25. Each show has six seats."
        ],
        [
          "sales = [2, 5, 2]",
          "Three shows",
          "The list holds the seats sold for each performance in time order."
        ],
        [
          "for used in sales:",
          "One at a time",
          "The word for starts a loop. Each time around, used gets the next item from sales. The colon begins the repeated part."
        ],
        [
          "    print(openings(6, used))",
          "Repeat",
          "The four spaces put the call inside the loop. Only the second number changes."
        ]
      ],
      "output": "4\n1\n4",
      "change": [
        "[2, 5, 2]",
        "[2, 5, 2, 6]",
        "4\n1\n4\n0",
        "The late show is full. Adding a fourth count made Python repeat the same line a fourth time."
      ],
      "predict": [
        "for sold in [3, 1, 3]:\n    print(5 - sold)",
        "2\n4\n2",
        "Work from left to right. A repeated count still gets a line of its own."
      ],
      "job": "The lab supplies `seats` and a list called `sales`. Use a `for` loop and your `openings` function to display one answer per show. An empty list should print nothing. The starter keeps reading the first show.",
      "starter": "def openings(seats, used):\n    return seats - used\n\nfor used in sales:\n    print(openings(seats, sales[0]))",
      "hint": "The zero in `sales[0]` never moves. Which name changes on every visit?",
      "checks": [
        {
          "input": {
            "seats": 8,
            "sales": [
              3,
              6
            ]
          },
          "want": "5\n2"
        },
        {
          "input": {
            "seats": 5,
            "sales": []
          },
          "want": ""
        },
        {
          "input": {
            "seats": 9,
            "sales": [
              3,
              3,
              9
            ]
          },
          "want": "6\n6\n0"
        },
        {
          "input": {
            "seats": 2,
            "sales": [
              0
            ]
          },
          "want": "2"
        }
      ],
      "uses": [
        "For",
        "call:openings"
      ],
      "carry": 25,
      "trap": "The list is the whole schedule. The loop name holds just the show you’re visiting."
    },
    {
      "key": "room-cards",
      "title": "Keep each room’s numbers together",
      "needs": [
        21,
        27
      ],
      "story": "Give each room its own name, size and seat count.",
      "why": "Each visit gives you a whole dictionary. Read its labels to get the matching values. Blue has six seats and two taken. Gold has only four seats and three taken.",
      "everyday": "Think of one index card per room. When you move to the next card, you take its name and both numbers together.",
      "tip": "Read `room[\"used\"]` as “the used box on the card in my hand.” Try saying it before you type it.",
      "idea": "Two rooms may have different numbers of chairs. If you use the bigger room’s size for both, you can promise seats that don’t exist. Keep the facts about one room together in a dictionary, then put those dictionaries in a list.",
      "demo": [
        [
          "rooms = [\n    {\"name\": \"Blue\", \"seats\": 6, \"used\": 2},\n    {\"name\": \"Gold\", \"seats\": 4, \"used\": 3}\n]",
          "Two cards",
          "Each pair of braces holds one room. The comma between the cards keeps them separate in the list."
        ],
        [
          "for room in rooms:",
          "Pick a card",
          "On the first visit room means the Blue card. On the next it means the Gold card."
        ],
        [
          "    left = room[\"seats\"] - room[\"used\"]",
          "Read two labels",
          "Get both numbers from the same card and subtract the occupied seats."
        ],
        [
          "    print(room[\"name\"], left)",
          "Keep the name",
          "The name tells the reader where the answer belongs."
        ]
      ],
      "output": "Blue 4\nGold 1",
      "change": [
        "\"seats\": 4",
        "\"seats\": 7",
        "Blue 4\nGold 4",
        "Only Gold got more chairs. The names still distinguish the two identical results."
      ],
      "predict": [
        "rows = [{\"name\": \"Oak\", \"used\": 1}, {\"name\": \"Elm\", \"used\": 3}]\nfor row in rows:\n    print(row[\"name\"], row[\"used\"])",
        "Oak 1\nElm 3",
        "Read both labels on the first card before moving to the second."
      ],
      "job": "The lab supplies `rooms`. Use a `for` loop. Print each room’s name and the number of free seats on one line. Repair the line that borrows the first room’s capacity.",
      "starter": "for room in rooms:\n    left = rooms[0][\"seats\"] - room[\"used\"]\n    print(room[\"name\"], left)",
      "hint": "Read both numbers from the same room. Follow the second card through the subtraction.",
      "checks": [
        {
          "input": {
            "rooms": [
              {
                "name": "Red",
                "seats": 9,
                "used": 2
              },
              {
                "name": "Loft",
                "seats": 5,
                "used": 3
              }
            ]
          },
          "want": "Red 7\nLoft 2"
        },
        {
          "input": {
            "rooms": []
          },
          "want": ""
        },
        {
          "input": {
            "rooms": [
              {
                "name": "B",
                "seats": 2,
                "used": 2
              },
              {
                "name": "A",
                "seats": 4,
                "used": 0
              }
            ]
          },
          "want": "B 0\nA 4"
        }
      ],
      "uses": [
        "For",
        "Subscript"
      ],
      "reference": "https://docs.python.org/3/tutorial/datastructures.html#dictionaries",
      "trap": "`rooms` holds all the cards. `room` holds one. A label such as `\"name\"` belongs to one card."
    },
    {
      "key": "available",
      "title": "Skip the full rooms",
      "needs": [
        17,
        18,
        28
      ],
      "story": "Show people only the rooms they can still enter.",
      "why": "Python asks a new yes-or-no question on every visit. The full room fails the test, so Python skips its display line and carries on to the next room.",
      "everyday": "Imagine a host pointing to every table with a spare chair. Walking past a full table doesn’t mean the host stops looking.",
      "tip": "Trace the left edge with your finger. Four spaces mean you are visiting a room. Eight mean the room also passed the test.",
      "idea": "A list of all the rooms leaves a visitor to sort out which ones still have space. Put an `if` inside your loop to make that decision for each room. This is called nesting because one instruction sits inside another.",
      "demo": [
        [
          "spaces = {\"Oak\": 0, \"Pine\": 3, \"Elm\": 1}",
          "Seat counts",
          "Each name has a number of empty seats beside it."
        ],
        [
          "for name in [\"Oak\", \"Pine\", \"Elm\"]:",
          "Visit each name",
          "The loop goes through all three names, even if one has no space."
        ],
        [
          "    if spaces[name] > 0:",
          "Ask each time",
          "The symbol > means greater than. Look up this room’s count. Anything greater than zero leaves at least one free seat."
        ],
        [
          "        print(name)",
          "Show a match",
          "The extra four spaces put this line inside both the loop and the decision."
        ]
      ],
      "output": "Pine\nElm",
      "change": [
        "\"Oak\": 0",
        "\"Oak\": 2",
        "Oak\nPine\nElm",
        "Oak now has two open seats. The other two rooms still qualify."
      ],
      "predict": [
        "for free in [0, 2, 0, 5]:\n    if free > 0:\n        print(free)",
        "2\n5",
        "Skip only the numbers that fail the test. A zero does not end the loop."
      ],
      "job": "Start with the room report. Inside the `for` loop, use `if` to print just the name of each room with more than zero free seats. Keep the original order. Show nothing if none qualify.",
      "starter": "for room in rooms:\n    left = room[\"seats\"] - room[\"used\"]\n    print(room[\"name\"], left)",
      "hint": "Put the question under the calculation. Indent the display line once more so it only runs for a match.",
      "checks": [
        {
          "input": {
            "rooms": [
              {
                "name": "Oak",
                "seats": 8,
                "used": 8
              },
              {
                "name": "Pine",
                "seats": 5,
                "used": 2
              },
              {
                "name": "Elm",
                "seats": 7,
                "used": 0
              }
            ]
          },
          "want": "Pine\nElm"
        },
        {
          "input": {
            "rooms": [
              {
                "name": "Red",
                "seats": 2,
                "used": 3
              },
              {
                "name": "Green",
                "seats": 3,
                "used": 3
              }
            ]
          },
          "want": ""
        },
        {
          "input": {
            "rooms": [
              {
                "name": "Hall",
                "seats": 10,
                "used": 0
              },
              {
                "name": "Yard",
                "seats": 6,
                "used": 7
              },
              {
                "name": "Box",
                "seats": 1,
                "used": 0
              }
            ]
          },
          "want": "Hall\nBox"
        },
        {
          "input": {
            "rooms": []
          },
          "want": ""
        },
        {
          "input": {
            "rooms": [
              {
                "name": "One",
                "seats": 3,
                "used": 1
              }
            ]
          },
          "want": "One"
        }
      ],
      "carry": 28,
      "uses": [
        "For",
        "If"
      ],
      "trap": "A line aligned with `if` runs for every visit. Move the line that depends on the answer one level deeper."
    },
    {
      "key": "three-ways",
      "title": "Flag numbers that don’t add up",
      "needs": [
        19,
        29
      ],
      "story": "Tell a full room apart from a count that needs checking.",
      "why": "Six people are listed for five seats. The subtraction gives minus one. The first question catches that. If the count is zero, the next question catches it. Only positive counts reach the last line.",
      "everyday": "A ticket desk needs to know whether to send people in, put up a full sign, or check the records. Hiding every unusual count would bury the mistake.",
      "tip": "Try one value below zero, exactly zero and one above zero. Each should follow a different path.",
      "idea": "A count below zero is a warning that more people are booked than there are seats. There are now three possible messages. `elif` means “if the first question was answered no, try this question next.” Python takes the first matching path.",
      "demo": [
        [
          "left = 5 - 6",
          "Count",
          "The minus sign on the result tells you the booking is one over capacity."
        ],
        [
          "if left < 0:\n    print(\"Check\")",
          "Too many",
          "The symbol < means less than. Read -1 as one below zero. Here it means the room is short one chair."
        ],
        [
          "elif left == 0:\n    print(\"Full\")",
          "Exactly full",
          "The two equals signs check for a match. This line gets a turn only when the first test failed."
        ],
        [
          "else:\n    print(\"Open\")",
          "Space remains",
          "With negative and zero counts handled, a positive count is the only possibility left."
        ]
      ],
      "output": "Check",
      "change": [
        "5 - 6",
        "5 - 5",
        "Full",
        "All five seats are in use. Nobody is over the limit."
      ],
      "predict": [
        "for n in [1, -1, 0]:\n    if n < 0:\n        print(\"Check\")\n    elif n == 0:\n        print(\"Full\")\n    else:\n        print(\"Open\")",
        "Open\nCheck\nFull",
        "Choose a single message for each number. The order of the messages follows the list."
      ],
      "job": "Change the visitor list into a staff report. For every room print its name followed by `Check` if the count is below zero, `Full` for zero or `Open` otherwise. Use `if`, `elif` and `else` inside the loop.",
      "starter": "for room in rooms:\n    left = room[\"seats\"] - room[\"used\"]\n    if left > 0:\n        print(room[\"name\"])",
      "hint": "Keep the three decision lines lined up. Print one label per room, including the ones you used to skip.",
      "checks": [
        {
          "input": {
            "rooms": [
              {
                "name": "Oak",
                "seats": 8,
                "used": 8
              },
              {
                "name": "Pine",
                "seats": 5,
                "used": 2
              },
              {
                "name": "Elm",
                "seats": 7,
                "used": 0
              }
            ]
          },
          "want": "Oak Full\nPine Open\nElm Open"
        },
        {
          "input": {
            "rooms": [
              {
                "name": "Red",
                "seats": 2,
                "used": 3
              },
              {
                "name": "Green",
                "seats": 3,
                "used": 3
              }
            ]
          },
          "want": "Red Check\nGreen Full"
        },
        {
          "input": {
            "rooms": [
              {
                "name": "Hall",
                "seats": 10,
                "used": 0
              },
              {
                "name": "Yard",
                "seats": 6,
                "used": 7
              },
              {
                "name": "Box",
                "seats": 1,
                "used": 0
              }
            ]
          },
          "want": "Hall Open\nYard Check\nBox Open"
        },
        {
          "input": {
            "rooms": []
          },
          "want": ""
        },
        {
          "input": {
            "rooms": [
              {
                "name": "One",
                "seats": 3,
                "used": 1
              }
            ]
          },
          "want": "One Open"
        }
      ],
      "carry": 29,
      "uses": [
        "For",
        "elif"
      ],
      "trap": "Two separate `if` questions can both lead to messages. One chain chooses a single answer."
    },
    {
      "key": "remaining",
      "title": "Keep a running total",
      "needs": [
        10,
        13,
        29,
        30
      ],
      "story": "Count how many more visitors can sit anywhere.",
      "why": "The total starts at zero. Three seats take it to three. A full room adds nothing. Two more take it to five. A booking error in another room can’t take away a real empty seat.",
      "everyday": "Imagine dropping one coin into a jar for every empty chair. Empty the jar before you start, leave it alone between rooms and count once at the end.",
      "tip": "When a total looks suspicious, temporarily put a print inside the loop to see how it changes. Move it back out when you finish.",
      "idea": "Now the host wants one number for the whole building. A running total remembers what you’ve counted so far. Start at zero, add each usable count, then show the answer after the last room.",
      "demo": [
        [
          "total = 0",
          "Start once",
          "You have counted nothing yet. Starting outside the loop gives you an answer even if there are no rooms."
        ],
        [
          "for left in [3, 0, 2, -1]:",
          "Walk the rooms",
          "The list already holds the result of each subtraction."
        ],
        [
          "    if left > 0:",
          "Keep seats",
          "Ignore zero and anything that needs checking."
        ],
        [
          "        total = total + left",
          "Add to the jar",
          "Read the old total on the right, add the new amount, then store the result back under total."
        ],
        [
          "print(total)",
          "Finish once",
          "Return to the left edge so the display happens only when all visits are over."
        ]
      ],
      "output": "5",
      "change": [
        "3, 0, 2",
        "3, 4, 2",
        "9",
        "Four chairs became available. The total went up by four."
      ],
      "predict": [
        "n = 0\nfor x in [2, 3, 2]:\n    n = n + x\nprint(n)",
        "7",
        "Keep a running count. There is only one display line after the loop."
      ],
      "job": "Use a `for` loop over `rooms`. Add only positive numbers of free seats. Print one total after the loop. Empty and entirely full buildings should both show `0`.",
      "starter": "total = 0\nfor room in rooms:\n    left = room[\"seats\"] - room[\"used\"]\n    total = left\n    print(total)",
      "hint": "An assignment can throw away the previous total. Which side should still mention it? Check where you print, too.",
      "checks": [
        {
          "input": {
            "rooms": [
              {
                "name": "Oak",
                "seats": 8,
                "used": 8
              },
              {
                "name": "Pine",
                "seats": 5,
                "used": 2
              },
              {
                "name": "Elm",
                "seats": 7,
                "used": 0
              }
            ]
          },
          "want": "10"
        },
        {
          "input": {
            "rooms": [
              {
                "name": "Red",
                "seats": 2,
                "used": 3
              },
              {
                "name": "Green",
                "seats": 3,
                "used": 3
              }
            ]
          },
          "want": "0"
        },
        {
          "input": {
            "rooms": [
              {
                "name": "Hall",
                "seats": 10,
                "used": 0
              },
              {
                "name": "Yard",
                "seats": 6,
                "used": 7
              },
              {
                "name": "Box",
                "seats": 1,
                "used": 0
              }
            ]
          },
          "want": "11"
        },
        {
          "input": {
            "rooms": []
          },
          "want": "0"
        },
        {
          "input": {
            "rooms": [
              {
                "name": "One",
                "seats": 3,
                "used": 1
              }
            ]
          },
          "want": "2"
        }
      ],
      "uses": [
        "For"
      ],
      "trap": "Adding one per room counts rooms. Adding the free seats counts chairs. Decide which question you’re answering."
    },
    {
      "key": "collect",
      "title": "Keep a list of the matches",
      "needs": [
        20,
        22,
        29,
        31
      ],
      "story": "Save the names of all open rooms for the next person.",
      "why": "The list begins empty. After the first open room it holds Oak. The full room leaves it alone. The last match puts Elm after Oak.",
      "everyday": "Writing down the names on a slip of paper lets you carry them to the front desk. Calling them out once makes them easy to forget.",
      "tip": "Run it with every room full. The empty pair of brackets tells you the search finished without finding a match.",
      "idea": "Printing a name lets a person see it, but the next part of your program may need the names together. Start an empty list with `[]`. Use `.append()` to add one item to its end without losing the ones you found earlier.",
      "demo": [
        [
          "found = []",
          "Blank list",
          "The name found now holds a list with no items."
        ],
        [
          "for name in [\"Oak\", \"Fir\", \"Elm\"]:",
          "Visit",
          "Read each name once, in order."
        ],
        [
          "    if name == \"Fir\":\n        print(\"Full\")",
          "Full room",
          "In this example Fir is the only full room."
        ],
        [
          "    else:\n        found.append(name)",
          "Add a match",
          "The dot finds append on the list. The parentheses hold the item to add."
        ],
        [
          "print(found)",
          "See the list",
          "A displayed list includes brackets, commas and quotes around its text items."
        ]
      ],
      "output": "Full\n['Oak', 'Elm']",
      "change": [
        "== \"Fir\"",
        "== \"Oak\"",
        "Full\n['Fir', 'Elm']",
        "Changing which room is full changes which name gets left off the list."
      ],
      "predict": [
        "names = []\nfor item in [\"A\", \"B\", \"A\"]:\n    names.append(item)\nprint(names)",
        "['A', 'B', 'A']",
        "Print the whole list with brackets. A name can appear twice."
      ],
      "job": "Use `append` to collect the names of rooms with positive openings in their original order. Print the list once at the end, including `[]` when there are no matches.",
      "starter": "for room in rooms:\n    left = room[\"seats\"] - room[\"used\"]\n    if left > 0:\n        print(room[\"name\"])",
      "hint": "Make one list before the loop. Where you used to show a single name, add it to the list instead.",
      "checks": [
        {
          "input": {
            "rooms": [
              {
                "name": "Oak",
                "seats": 8,
                "used": 8
              },
              {
                "name": "Pine",
                "seats": 5,
                "used": 2
              },
              {
                "name": "Elm",
                "seats": 7,
                "used": 0
              }
            ]
          },
          "want": "['Pine', 'Elm']"
        },
        {
          "input": {
            "rooms": [
              {
                "name": "Red",
                "seats": 2,
                "used": 3
              },
              {
                "name": "Green",
                "seats": 3,
                "used": 3
              }
            ]
          },
          "want": "[]"
        },
        {
          "input": {
            "rooms": [
              {
                "name": "Hall",
                "seats": 10,
                "used": 0
              },
              {
                "name": "Yard",
                "seats": 6,
                "used": 7
              },
              {
                "name": "Box",
                "seats": 1,
                "used": 0
              }
            ]
          },
          "want": "['Hall', 'Box']"
        },
        {
          "input": {
            "rooms": []
          },
          "want": "[]"
        },
        {
          "input": {
            "rooms": [
              {
                "name": "One",
                "seats": 3,
                "used": 1
              }
            ]
          },
          "want": "['One']"
        }
      ],
      "carry": 29,
      "uses": [
        "call:append"
      ],
      "trap": "`append` changes the list you already have. Assigning its return value back to the name loses your list.",
      "reference": "https://docs.python.org/3/tutorial/datastructures.html#more-on-lists"
    },
    {
      "key": "values",
      "title": "Know which values can change",
      "needs": [
        13,
        20,
        22,
        32
      ],
      "story": "Add a guest to the list in capitals while keeping their original spelling for the greeting.",
      "idea": "A list is mutable. You can change the list itself. Text is immutable. A method that changes the spelling makes a new piece of text. You decide whether to keep it.",
      "why": "The first call makes an uppercase name and leaves it unused. The second call changes the actual list by adding the original name. Only a saved result can change what the name points to.",
      "everyday": "You can add a name to a sign-up sheet. A printed badge needs a replacement if you want a different spelling.",
      "tip": "Ask what you will use after each line. With `upper`, save the returned text. With `append`, keep using the original list.",
      "demo": [
        [
          "guest = \"Jo\"\nline = []",
          "Start with two kinds of value",
          "Jo is text. The brackets make a new empty list."
        ],
        [
          "guest.upper()",
          "A new spelling",
          "This makes JO. No name or list catches that new text."
        ],
        [
          "line.append(guest)\nprint(line)",
          "A changed list",
          "This adds the current value of guest to line. The original name is still Jo."
        ]
      ],
      "output": "['Jo']",
      "change": [
        "guest.upper()",
        "guest = guest.upper()",
        "['JO']",
        "Saving the uppercase copy first gives the list a different value to keep."
      ],
      "predict": [
        "name = \"Li\"\nnames = []\nnames.append(name.upper())\nprint(name)\nprint(names)",
        "Li\n['LI']",
        "Trace the new spelling into the list and the original spelling into the first print."
      ],
      "job": "Fix `sign_in(line, guest)`. Add an uppercase copy of the name to the supplied list. Return the original spelling to the caller. Keep everyone already in line.",
      "starter": "def sign_in(line, guest):\n    guest = guest.upper()\n    line.append(guest)\n    return guest",
      "hint": "Pass the new spelling straight to append. Which name still holds the spelling you received?",
      "checks": [
        {
          "call": "sign_in(line, \"Jo\")",
          "want": "Jo",
          "input": {
            "line": [
              "Al"
            ]
          },
          "verify": "assert line == [\"Al\",\"JO\"], \"Add JO to the end of the same line.\""
        },
        {
          "call": "sign_in(line, \"Bo Li\")",
          "want": "Bo Li",
          "input": {
            "line": []
          },
          "verify": "assert line == [\"BO LI\"], \"Keep both parts of the name.\""
        },
        {
          "call": "sign_in(line, \"Ada\")",
          "want": "Ada",
          "input": {
            "line": [
              "JO",
              "JO"
            ]
          },
          "verify": "assert line == [\"JO\",\"JO\",\"ADA\"], \"Keep both earlier entries.\""
        }
      ],
      "reference": "https://docs.python.org/3/reference/datamodel.html#objects-values-and-types",
      "uses": [
        "call:append",
        "call:upper"
      ],
      "trap": "Writing line = line.append(guest) loses your handle on the list. append changes it and returns None."
    },
    {
      "key": "share-list",
      "title": "Tell a shared list from a copy",
      "needs": [
        20,
        32,
        33
      ],
      "story": "Make tomorrow’s guest list from today’s without changing who is on today’s list.",
      "idea": "Assigning an existing list to a second name gives you another way to reach the same list. Each link is called a reference. If two people need independent lists, give one of them a copy.",
      "why": "Both names lead to the same page at first. `is` asks whether they reach the very same object. `==` asks whether the contents match. A fresh copy can match even though it is separate.",
      "everyday": "A second key to the same locker still opens the same locker. Packing a second locker with the same supplies gives each team its own stock.",
      "tip": "A copy of this list of names is enough. If a list holds other lists, a simple copy still shares the inner lists.",
      "demo": [
        [
          "early = [\"Jo\"]\nlate = early",
          "Two references",
          "The second line adds one name for the same list. No new list appears."
        ],
        [
          "print(early is late)\nprint(early == late)",
          "Two questions",
          "First check for the same object. Next compare the names inside."
        ],
        [
          "late.append(\"Kim\")\nprint(early)",
          "Change through one name",
          "Kim appears in the early line too because both names still reach that one list."
        ]
      ],
      "output": "True\nTrue\n['Jo', 'Kim']",
      "change": [
        "late = early",
        "late = early.copy()",
        "False\nTrue\n['Jo']",
        "The copy starts with the same guest. Adding Kim changes only the new line."
      ],
      "predict": [
        "a = [\"Li\"]\nb = a.copy()\nprint(a == b)\nprint(a is b)",
        "True\nFalse",
        "Ask about the guests first and the number of separate lists second."
      ],
      "job": "Give `next_line(current, guest)` a separate list for the next shift. Add the guest to that copy and return it. The current shift must stay exactly as it was.",
      "starter": "def next_line(current, guest):\n    later = current\n    later.append(guest)\n    return later",
      "hint": "Make the new list before appending. Look at the line that gives later its starting value.",
      "checks": [
        {
          "call": "next_line(current, \"Li\")",
          "want": [
            "Jo",
            "Li"
          ],
          "input": {
            "current": [
              "Jo"
            ]
          },
          "verify": "assert current == [\"Jo\"] and result is not current, \"Keep the first shift untouched.\""
        },
        {
          "call": "next_line(current, \"Ari\")",
          "want": [
            "Ari"
          ],
          "input": {
            "current": []
          },
          "verify": "assert current == [] and result is not current, \"Even an empty line needs a separate copy.\""
        },
        {
          "call": "next_line(current, \"Kim\")",
          "want": [
            "Kim",
            "May",
            "Kim"
          ],
          "input": {
            "current": [
              "Kim",
              "May"
            ]
          },
          "verify": "assert current == [\"Kim\",\"May\"]"
        }
      ],
      "reference": "https://docs.python.org/3/tutorial/introduction.html#lists",
      "trap": "Two lists can pass == and still belong to different shifts. Use is for identity and == for matching contents."
    },
    {
      "key": "release-name",
      "title": "Let go of work you no longer need",
      "needs": [
        21,
        26,
        33,
        34
      ],
      "story": "Close a shift and release its place in the desk’s records while a colleague finishes reading its list.",
      "idea": "A long-running desk can fill memory by keeping every old list. `del` removes a name or a dictionary entry. Python can reclaim an object once nothing can reach it. Other references can keep it alive.",
      "why": "The desk has one way to reach the list and the backup has another. Deleting the desk entry leaves the backup usable. Python decides when to reuse any memory it can free.",
      "everyday": "Cross a borrowed book off your desk’s register. A reader who is holding it can still finish the chapter.",
      "tip": "Drop an old entry when its job is over. Deleting a name does not promise that the computer will immediately show more free memory.",
      "demo": [
        [
          "desk = {\"day\": [\"Bo\"], \"night\": [\"Jo\"]}",
          "Two saved lines",
          "Each key in the dictionary keeps a reference to one list."
        ],
        [
          "backup = desk[\"day\"]",
          "Keep one reference",
          "The day list can now be reached in two ways."
        ],
        [
          "del desk[\"day\"]\nprint(desk)\nprint(backup)",
          "Close just one shift",
          "Remove the day entry. The night entry and the backup are still available."
        ]
      ],
      "output": "{'night': ['Jo']}\n['Bo']",
      "change": [
        "del desk[\"day\"]",
        "del desk[\"night\"]",
        "{'day': ['Bo']}\n['Bo']",
        "The desk now keeps the day list. The backup still points to that same list."
      ],
      "predict": [
        "jobs = {\"old\": [2]}\nkept = jobs[\"old\"]\ndel jobs[\"old\"]\nprint(jobs)\nprint(kept)",
        "{}\n[2]",
        "Read the empty register first. Which name still leads to the original list?"
      ],
      "job": "Finish `close(desk, shift)`. Save a reference to that shift’s guest list, use `del` to remove its entry from the desk, then return the same list. The shift always exists.",
      "starter": "def close(desk, shift):\n    guests = desk[shift]\n    return guests",
      "hint": "The key comes from shift. Keep a way to reach the list before removing the key.",
      "checks": [
        {
          "call": "close(desk, \"day\")",
          "want": [
            "Bo"
          ],
          "input": {
            "desk": {
              "day": [
                "Bo"
              ],
              "night": []
            }
          },
          "before": "old = desk[\"day\"]",
          "verify": "assert desk == {\"night\":[]} and result is old, \"Remove just the requested entry and return its original list.\""
        },
        {
          "call": "close(desk, \"late\")",
          "want": [],
          "input": {
            "desk": {
              "late": []
            }
          },
          "before": "old = desk[\"late\"]",
          "verify": "assert not desk and result is old, \"An empty list still has its own identity.\""
        },
        {
          "call": "close(desk,\"night\")",
          "want": [
            "Li",
            "Mo"
          ],
          "input": {
            "desk": {
              "night": [
                "Li",
                "Mo"
              ],
              "day": [
                "Li"
              ]
            }
          },
          "verify": "assert desk == {\"day\":[\"Li\"]}"
        }
      ],
      "reference": "https://docs.python.org/3/reference/simple_stmts.html#the-del-statement",
      "uses": [
        "Delete"
      ],
      "trap": "Clearing the list changes what all its readers see. Removing the dictionary entry leaves the list itself alone."
    },
    {
      "key": "choices",
      "title": "Hand the whole list back",
      "needs": [
        23,
        25,
        32,
        34
      ],
      "story": "Give another part of your program a list it can use.",
      "why": "The loop puts the two names into the list. The return line sits outside the loop, so both visits finish. It is still inside the function, so it can give the list back.",
      "everyday": "Imagine taking orders around a table. If you handed the list to the kitchen after the first person, nobody else would get to order.",
      "tip": "Put one finger under `for` and one under `return`. They should line up when the entire search needs to finish first.",
      "idea": "Your list can now help someone else choose a room. A function can hand back a whole list just as it handed back a number in lesson 25. The moment Python reaches `return`, the function stops. Its position decides how much work gets done.",
      "demo": [
        [
          "def copy_names(names):",
          "A reusable task",
          "Every call gets a list of names to process."
        ],
        [
          "    saved = []",
          "Start fresh",
          "Create the result inside the function. Each call gets its own list."
        ],
        [
          "    for name in names:\n        saved.append(name)",
          "Keep each name",
          "The deeper line belongs to the loop."
        ],
        [
          "    return saved",
          "After the loop",
          "Four spaces put this line inside the function and outside the repeated part."
        ],
        [
          "print(copy_names([\"Oak\", \"Ash\"]))",
          "Use the result",
          "Print receives the list that came back."
        ]
      ],
      "output": "['Oak', 'Ash']",
      "change": [
        "    return saved",
        "        return saved",
        "['Oak']",
        "An extra four spaces end the function during the first visit. Ash never gets a turn."
      ],
      "predict": [
        "def gather(items):\n    result = []\n    for n in items:\n        if n > 0:\n            result.append(n)\n    return result\nprint(gather([0, 3, 1]))",
        "[3, 1]",
        "Only positive numbers go in. Follow the indentation of return."
      ],
      "job": "Turn the previous report into `choices(rooms)`. Return a list of all open room names in order. Don’t print. An empty input must return an empty list.",
      "starter": "def choices(rooms):\n    names = []\n    for room in rooms:\n        left = room[\"seats\"] - room[\"used\"]\n        if left > 0:\n            names.append(room[\"name\"])\n        return names",
      "hint": "Try an empty list. If there are no visits, can Python still reach your return line?",
      "checks": [
        {
          "call": "choices([{\"name\":\"Oak\",\"seats\":8,\"used\":8},{\"name\":\"Pine\",\"seats\":5,\"used\":2},{\"name\":\"Elm\",\"seats\":7,\"used\":0}])",
          "want": [
            "Pine",
            "Elm"
          ]
        },
        {
          "call": "choices([{\"name\":\"Red\",\"seats\":2,\"used\":3},{\"name\":\"Green\",\"seats\":3,\"used\":3}])",
          "want": []
        },
        {
          "call": "choices([{\"name\":\"Hall\",\"seats\":10,\"used\":0},{\"name\":\"Yard\",\"seats\":6,\"used\":7},{\"name\":\"Box\",\"seats\":1,\"used\":0}])",
          "want": [
            "Hall",
            "Box"
          ]
        },
        {
          "call": "choices([])",
          "want": []
        },
        {
          "call": "choices([{\"name\":\"One\",\"seats\":3,\"used\":1}])",
          "want": [
            "One"
          ]
        }
      ],
      "uses": [
        "Return"
      ],
      "trap": "Printing the list and returning it are different actions. The lab calls the function and reads what it gets back."
    },
    {
      "key": "threshold",
      "title": "Keep a group together",
      "needs": [
        19,
        25,
        31,
        36
      ],
      "story": "Find rooms where one whole group can sit.",
      "why": "Three plus two makes five free seats across the building. But a group of four still cannot fit in either room. Compare each room with the group before keeping its name.",
      "everyday": "Two small cars can carry a family between them. That won’t help a family that wants to ride in a single car.",
      "tip": "Test a room one chair short, a room with exactly enough and a room with one extra. Those three answers expose most mistakes with the comparison sign.",
      "idea": "A group of three asks for a room. A single free chair used to count as a match. Now you need at least three chairs in the same room. Give the function the group size and use `>=`, which means “greater than or equal to.”",
      "demo": [
        [
          "def enough(free, needed):",
          "Two numbers",
          "The first is how many chairs are empty. The second is how many people need chairs."
        ],
        [
          "    return free >= needed",
          "Include a tie",
          "Return True if there is space for everyone. An exact fit works."
        ],
        [
          "print(enough(3, 3))",
          "Ask",
          "The three people can use the last three chairs together."
        ]
      ],
      "output": "True",
      "change": [
        "free >= needed",
        "free > needed",
        "False",
        "The stricter comparison rejects an exact fit. It would turn away three people from three empty chairs."
      ],
      "predict": [
        "for seats in [1, 4, 5]:\n    if seats >= 4:\n        print(seats)",
        "4\n5",
        "The equal sign lets four through as well as five."
      ],
      "job": "Adapt `choices` into `fits(rooms, group)`. For a positive group size, return the names in order of all rooms with at least that many empty seats. The group must stay together.",
      "starter": "def choices(rooms):\n    names = []\n    for room in rooms:\n        left = room[\"seats\"] - room[\"used\"]\n        if left > 0:\n            names.append(room[\"name\"])\n    return names",
      "hint": "Change both the function name and the inputs. The old test accepted any free chair. Compare with the whole group now.",
      "checks": [
        {
          "call": "fits([{\"name\":\"Oak\",\"seats\":8,\"used\":8},{\"name\":\"Pine\",\"seats\":5,\"used\":2},{\"name\":\"Elm\",\"seats\":7,\"used\":0}], 3)",
          "want": [
            "Pine",
            "Elm"
          ]
        },
        {
          "call": "fits([{\"name\":\"Red\",\"seats\":2,\"used\":3},{\"name\":\"Green\",\"seats\":3,\"used\":3}], 1)",
          "want": []
        },
        {
          "call": "fits([{\"name\":\"Hall\",\"seats\":10,\"used\":0},{\"name\":\"Yard\",\"seats\":6,\"used\":7},{\"name\":\"Box\",\"seats\":1,\"used\":0}], 2)",
          "want": [
            "Hall"
          ]
        },
        {
          "call": "fits([], 4)",
          "want": []
        },
        {
          "call": "fits([{\"name\":\"One\",\"seats\":3,\"used\":1}], 3)",
          "want": []
        },
        {
          "call": "fits([{\"name\":\"A\",\"seats\":2,\"used\":0},{\"name\":\"B\",\"seats\":2,\"used\":0}], 3)",
          "want": []
        }
      ],
      "carry": 36,
      "trap": "A total across rooms answers a different question. Check each room separately before keeping its name."
    },
    {
      "key": "empty-request",
      "title": "Stop a bad request early",
      "needs": [
        23,
        37
      ],
      "story": "Keep a group size of zero from matching every room.",
      "why": "The comparison `free >= 0` would let even a full room through. An early return handles the bad request before any chair is counted. A valid request gets past that line and reaches the usual search.",
      "everyday": "At a ticket counter you ask how many tickets someone wants before searching the seating chart. If they ask for zero, there’s nothing to reserve.",
      "tip": "Try the smallest valid group immediately after an invalid one. The first guard should let one person through.",
      "idea": "What should happen when somebody enters zero people? First decide what that means. Here the desk wants no suggestions. A guard is a short check at the beginning of a function. It can end the job early when continuing would make no sense.",
      "demo": [
        [
          "def tickets(people):",
          "Request",
          "One number tells the desk how many people are coming."
        ],
        [
          "    if people < 1:\n        return \"Check\"",
          "Guard",
          "Stop here if the request is zero or negative. Nothing underneath runs for that call."
        ],
        [
          "    return \"Search\"",
          "Valid request",
          "This line lines up with if. Only requests that escaped the early return get here."
        ],
        [
          "print(tickets(0))",
          "Try zero",
          "Zero is less than one. The desk asks for a check."
        ]
      ],
      "output": "Check",
      "change": [
        "tickets(0)",
        "tickets(1)",
        "Search",
        "One is the smallest size that can start a search."
      ],
      "predict": [
        "def cost(n):\n    if n < 1:\n        return 0\n    return n * 3\nprint(cost(-2))",
        "0",
        "Trace the first return the program reaches. Does it get to multiply?"
      ],
      "job": "Update `fits(rooms, group)`. Return an empty list whenever the group is smaller than one. Keep all the earlier behavior for positive groups, including exact fits.",
      "starter": "def fits(rooms, group):\n    names = []\n    for room in rooms:\n        left = room[\"seats\"] - room[\"used\"]\n        if left >= group:\n            names.append(room[\"name\"])\n    return names",
      "hint": "Handle zero and negative groups before visiting the rooms. Then leave your working search in place.",
      "checks": [
        {
          "call": "fits([{\"name\":\"Oak\",\"seats\":8,\"used\":8},{\"name\":\"Pine\",\"seats\":5,\"used\":2},{\"name\":\"Elm\",\"seats\":7,\"used\":0}], 0)",
          "want": []
        },
        {
          "call": "fits([{\"name\":\"Red\",\"seats\":2,\"used\":3},{\"name\":\"Green\",\"seats\":3,\"used\":3}], -1)",
          "want": []
        },
        {
          "call": "fits([{\"name\":\"Hall\",\"seats\":10,\"used\":0},{\"name\":\"Yard\",\"seats\":6,\"used\":7},{\"name\":\"Box\",\"seats\":1,\"used\":0}], 1)",
          "want": [
            "Hall",
            "Box"
          ]
        },
        {
          "call": "fits([], 2)",
          "want": []
        },
        {
          "call": "fits([{\"name\":\"One\",\"seats\":3,\"used\":1}], 2)",
          "want": [
            "One"
          ]
        },
        {
          "call": "fits([{\"name\":\"Oak\",\"seats\":8,\"used\":8},{\"name\":\"Pine\",\"seats\":5,\"used\":2},{\"name\":\"Elm\",\"seats\":7,\"used\":0}], 3)",
          "want": [
            "Pine",
            "Elm"
          ]
        },
        {
          "call": "fits([{\"name\":\"Red\",\"seats\":2,\"used\":3},{\"name\":\"Green\",\"seats\":3,\"used\":3}], 1)",
          "want": []
        },
        {
          "call": "fits([{\"name\":\"Hall\",\"seats\":10,\"used\":0},{\"name\":\"Yard\",\"seats\":6,\"used\":7},{\"name\":\"Box\",\"seats\":1,\"used\":0}], 0)",
          "want": []
        },
        {
          "call": "fits([], 0)",
          "want": []
        },
        {
          "call": "fits([{\"name\":\"One\",\"seats\":3,\"used\":1}], -2)",
          "want": []
        }
      ],
      "carry": 37,
      "trap": "The desk chose an empty list for a bad request. In another app you might need to explain the mistake and ask again."
    },
    {
      "key": "first-match",
      "title": "Stop when you have a match",
      "needs": [
        36,
        37,
        38
      ],
      "story": "Recommend the first place that fits, or say there isn’t one.",
      "why": "A return inside the loop can be useful when one match is enough. Skip rooms that are too small. If you finish the loop without finding one, there is no choice to give back.",
      "everyday": "A host checks tables from the front of the restaurant. A small first table is a reason to keep walking. A table that fits is a reason to stop.",
      "tip": "Test a match at the beginning, in the middle and nowhere. All three searches end in different places.",
      "idea": "The host only needs one suggestion now. Return the first matching name as soon as you find it. Python uses `None` to represent the absence of a value. It gives the caller a way to tell that the whole search came up empty.",
      "demo": [
        [
          "def first_size(sizes, group):",
          "Start",
          "The sizes are in the order the host wants to try."
        ],
        [
          "    for size in sizes:",
          "Visit",
          "Check each size until you get a result."
        ],
        [
          "        if size >= group:\n            return size",
          "Stop on success",
          "The return is inside the decision and the loop. It runs only for a size that fits."
        ],
        [
          "    return None",
          "No match",
          "This line waits for the loop to finish. None has a capital N and no quotes."
        ],
        [
          "print(first_size([2, 4, 6], 3))",
          "First fit",
          "The two is too small. The four is enough. The six never needs checking."
        ]
      ],
      "output": "4",
      "change": [
        "6], 3",
        "6], 7",
        "None",
        "Even the largest size falls short. The search reaches the line after the loop."
      ],
      "predict": [
        "def find(items):\n    for n in items:\n        if n > 2:\n            return n\n    return None\nprint(find([0, 3, 5]))",
        "3",
        "Stop at the very first return that runs."
      ],
      "job": "Write `first_room(rooms, group)`. Return the first room name with enough free seats. Return `None` if the group is below one or no room fits. The input order is the host’s preferred order.",
      "starter": "def first_room(rooms, group):\n    # Check the request, then search in order.\n    return None",
      "hint": "Return a name during the search. Save the no-match return for after every room has had a chance.",
      "checks": [
        {
          "call": "first_room([{\"name\":\"Oak\",\"seats\":8,\"used\":8},{\"name\":\"Pine\",\"seats\":5,\"used\":2},{\"name\":\"Elm\",\"seats\":7,\"used\":0}], 3)",
          "want": "Pine"
        },
        {
          "call": "first_room([{\"name\":\"Red\",\"seats\":2,\"used\":3},{\"name\":\"Green\",\"seats\":3,\"used\":3}], 1)",
          "want": null
        },
        {
          "call": "first_room([{\"name\":\"Hall\",\"seats\":10,\"used\":0},{\"name\":\"Yard\",\"seats\":6,\"used\":7},{\"name\":\"Box\",\"seats\":1,\"used\":0}], 1)",
          "want": "Hall"
        },
        {
          "call": "first_room([], 2)",
          "want": null
        },
        {
          "call": "first_room([{\"name\":\"One\",\"seats\":3,\"used\":1}], 0)",
          "want": null
        },
        {
          "call": "first_room([{\"name\":\"Oak\",\"seats\":8,\"used\":8},{\"name\":\"Pine\",\"seats\":5,\"used\":2},{\"name\":\"Elm\",\"seats\":7,\"used\":0}], 5)",
          "want": "Elm"
        },
        {
          "call": "first_room([{\"name\":\"Red\",\"seats\":2,\"used\":3},{\"name\":\"Green\",\"seats\":3,\"used\":3}], 0)",
          "want": null
        },
        {
          "call": "first_room([{\"name\":\"Hall\",\"seats\":10,\"used\":0},{\"name\":\"Yard\",\"seats\":6,\"used\":7},{\"name\":\"Box\",\"seats\":1,\"used\":0}], -1)",
          "want": null
        },
        {
          "call": "first_room([], 1)",
          "want": null
        },
        {
          "call": "first_room([{\"name\":\"One\",\"seats\":3,\"used\":1}], 2)",
          "want": "One"
        }
      ],
      "trap": "`None` is a special value. `\"None\"` is a word made of four letters. The lab checks the difference."
    },
    {
      "key": "van-finder",
      "title": "Build a ride finder",
      "needs": [
        25,
        26,
        28,
        32,
        36,
        37,
        38,
        39
      ],
      "story": "Help a group choose a ride without splitting up.",
      "why": "Work one example by hand. Two empty places in a car and two in a truck do not give four people one ride. Work out the space in each vehicle before deciding which names to keep.",
      "everyday": "A dispatcher can offer a list of suitable rides or assign one ride. Read the request carefully. The two jobs need different stopping points.",
      "tip": "Write three lines of comments first. Decide what to reject, what to do for each vehicle and what to hand back.",
      "idea": "A group leaving a concert wants to ride home together. The room finder already solved the hard part. Match the new labels to the old ideas, then decide whether the group wants one suggestion or all of its options.",
      "demo": [
        [
          "cars = [\n    {\"name\": \"Blue\", \"places\": 4, \"riders\": 3},\n    {\"name\": \"Gold\", \"places\": 6, \"riders\": 2}\n]",
          "Read the request",
          "Each car carries its own total number of places and current riders."
        ],
        [
          "for car in cars:",
          "Consider each ride",
          "Look at each car on its own, just as you did with rooms."
        ],
        [
          "    free = car[\"places\"] - car[\"riders\"]",
          "Apply the old rule",
          "Blue has one seat and Gold has four seats remaining."
        ],
        [
          "    if free >= 4:\n        print(car[\"name\"])",
          "Keep a group together",
          "Four riders need four seats in one car. This example displays qualifying names."
        ],
        [
          "print(\"Done\")",
          "Finish",
          "The final line marks the end of the search."
        ]
      ],
      "output": "Gold\nDone",
      "change": [
        "free >= 4",
        "free >= 1",
        "Blue\nGold\nDone",
        "One person could take either car. Each ride still gets considered exactly once."
      ],
      "predict": [
        "def options(numbers):\n    result = []\n    for n in numbers:\n        if n >= 2:\n            result.append(n)\n    return result\nprint(options([1, 2, 4]))",
        "[2, 4]",
        "Keep every qualifying item in the order encountered."
      ],
      "job": "Start from a blank file. Write `rides(vans, people)`. Each van has a `name`, `seats` and seats `taken`. Return a list of every name with enough seats left for everyone in that one van. Keep the given order. Return `[]` for fewer than one person or for no matches. Don’t print.",
      "starter": "",
      "hint": "Start with one van on paper. Check an exact fit, then put a smaller van before it. Where must you return so the second van gets a chance?",
      "checks": [
        {
          "call": "rides([{'name':'Red','seats':5,'taken':4},{'name':'Sky','seats':7,'taken':4}], 3)",
          "want": [
            "Sky"
          ]
        },
        {
          "call": "rides([], 1)",
          "want": []
        },
        {
          "call": "rides([{'name':'P','seats':3,'taken':1},{'name':'A','seats':4,'taken':1}], 2)",
          "want": [
            "P",
            "A"
          ]
        },
        {
          "call": "rides([{'name':'A','seats':6,'taken':3}], 0)",
          "want": []
        },
        {
          "call": "rides([{'name':'A','seats':2,'taken':3}], -1)",
          "want": []
        },
        {
          "call": "rides([{'name':'A','seats':3,'taken':1},{'name':'B','seats':4,'taken':2}], 4)",
          "want": []
        }
      ],
      "trap": "A list of names is different from displaying each name as you go. Your caller needs to keep the choices."
    }
  ]
};
