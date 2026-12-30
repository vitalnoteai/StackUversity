import type { Unit } from "./model.ts";

export const orders: Unit = {
  "name": "Take an order",
  "purpose": "Turn names and quantities people actually type into a fair, readable bill.",
  "finish": "Write a checkout function that combines repeat orders and charges the right price.",
  "reference": "https://docs.python.org/3/library/stdtypes.html#string-methods",
  "lessons": [
    {
      "key": "tidy",
      "title": "Recognize the same order",
      "needs": [
        16,
        22,
        25,
        36
      ],
      "story": "Match an item even when a customer adds spaces or capitals.",
      "why": "The first operation removes spaces from the two ends. The second makes the letters lowercase. Neither operation changes the space between the two words.",
      "everyday": "On a handwritten order, “Iced Tea” and “iced tea ” refer to the same drink. The kitchen needs one name for it, even if the customer wrote it differently.",
      "tip": "Print the original and cleaned versions between brackets when a space is hard to see.",
      "idea": "Your ride finder expected tidy labels. People placing orders type things like ` Tea ` and `TEA`. Cleaning the text before comparing it lets both spellings reach the same menu item. A text method gives you a cleaned copy.",
      "demo": [
        [
          "entry = \"  Iced Tea \"",
          "What arrived",
          "The spaces at both ends are part of the text."
        ],
        [
          "trimmed = entry.strip()",
          "Trim",
          "The dot finds strip. Calling it without an argument removes outside spaces, tabs and line breaks."
        ],
        [
          "item = trimmed.lower()",
          "Match capitals",
          "Make a lowercase copy and save it as item."
        ],
        [
          "print(item == \"iced tea\")",
          "Compare",
          "The space between the words is still there."
        ]
      ],
      "output": "True",
      "change": [
        "Iced Tea",
        "ICED  TEA",
        "False",
        "Two spaces between the words stay put. Only the outside edges get trimmed."
      ],
      "predict": [
        "drink = \"  Cocoa \"\nprint(drink.strip().lower())",
        "cocoa",
        "Start with the original text. Do the operation nearest the text first."
      ],
      "job": "Complete `menu_name(text)`. Return lowercase letters with the outer spaces removed. Keep spaces inside the name, including two in a row.",
      "starter": "def menu_name(text):\n    return text.lower()",
      "hint": "Calling strip gives you another piece of text. You can use a second method on that result.",
      "checks": [
        {
          "call": "menu_name(\"  Soup \")",
          "want": "soup"
        },
        {
          "call": "menu_name(\" MILK  Tea \")",
          "want": "milk  tea"
        },
        {
          "call": "menu_name(\"\\tRoll\\n\")",
          "want": "roll"
        },
        {
          "call": "menu_name(\"   \")",
          "want": ""
        }
      ],
      "trap": "Calling `text.strip()` by itself leaves the original value under `text`. Keep the new value."
    },
    {
      "key": "valid-item",
      "title": "Check two rules together",
      "needs": [
        15,
        16,
        17,
        37
      ],
      "story": "Keep only the items the kitchen can actually make.",
      "why": "The menu has tea and coffee. The word `in` checks if the item appears on that list. The word `and` requires both a menu match and an open kitchen. One failed check is enough to stop the order.",
      "everyday": "An event ticket might be genuine while the doors are still closed. You need both a valid ticket and an open door to walk in.",
      "tip": "Try changing just one condition at a time. You should be able to name which rule rejected the request.",
      "idea": "An order can be spelled correctly and still be unavailable. Python can join yes-or-no checks. Use `and` when both rules must hold. Use `or` when either one will do. Use `in` to ask whether something belongs to a collection.",
      "demo": [
        [
          "menu = [\"tea\", \"coffee\"]",
          "Menu",
          "The list holds the items on offer."
        ],
        [
          "item = \"tea\"\nopen_now = False",
          "Request",
          "Someone wants an item on the menu, but the shop is closed."
        ],
        [
          "listed = item in menu",
          "Membership",
          "Read this as “does this list include tea?” The answer is True."
        ],
        [
          "print(listed and open_now)",
          "Both rules",
          "The shop also needs to be open. True and False gives False."
        ]
      ],
      "output": "False",
      "change": [
        "listed and open_now",
        "listed or open_now",
        "True",
        "Either would now be enough. That would let the shop accept orders while closed."
      ],
      "predict": [
        "item = \"pie\"\nprint(item in [\"pie\", \"cake\"] and 2 > 0)",
        "True",
        "Decide the list question and the number question separately."
      ],
      "job": "Write `can_order(item, menu, stock)`. Return `True` only if the item is on the menu and more than zero are in stock. The item name is already clean.",
      "starter": "def can_order(item, menu, stock):\n    return item in menu or stock > 0",
      "hint": "Would you sell an item that has sold out just because its name is on the menu?",
      "checks": [
        {
          "call": "can_order(\"soup\", [\"soup\", \"tea\"], 0)",
          "want": false
        },
        {
          "call": "can_order(\"milk\", [\"tea\"], 8)",
          "want": false
        },
        {
          "call": "can_order(\"tea\", [\"tea\"], 1)",
          "want": true
        },
        {
          "call": "can_order(\"tea\", [], -1)",
          "want": false
        }
      ],
      "trap": "Combining two checks with `or` lets a single yes win. Try a sold-out item and watch the answer.",
      "reference": "https://docs.python.org/3/library/stdtypes.html#boolean-operations-and-or-not"
    },
    {
      "key": "split-line",
      "title": "Separate the item and quantity",
      "needs": [
        20,
        22,
        37,
        38
      ],
      "story": "Read a short order written on one line.",
      "why": "Split returns a list of pieces. Its length tells you whether the line has the shape you expected. Empty pieces still count, so checking the number of pieces is only a first check.",
      "everyday": "A perforated ticket separates into two parts at a dotted line. You need to know where to tear and what each half means.",
      "tip": "Print the pieces first when you try a new file format. You’ll see whether the separator is really the character you expected.",
      "idea": "The order pad sends `tea:3` as one piece of text. You need the name for the kitchen and the number for the bill. `split` cuts at a separator you specify. `len` tells you how many pieces came out.",
      "demo": [
        [
          "line = \"tea:3\"",
          "One message",
          "The colon inside quotes is ordinary text."
        ],
        [
          "parts = line.split(\":\")",
          "Cut",
          "Each colon marks a cut. The colon itself disappears and the pieces stay in order."
        ],
        [
          "print(len(parts))",
          "Count",
          "The built-in function len counts items in the list."
        ],
        [
          "print(parts[0])",
          "First piece",
          "Position zero is the item name. The quantity remains text in position one."
        ]
      ],
      "output": "2\ntea",
      "change": [
        "\"tea:3\"",
        "\"tea:3:hot\"",
        "3\ntea",
        "An extra colon adds a third piece. The first is still tea."
      ],
      "predict": [
        "parts = \"pie:2\".split(\":\")\nprint(len(parts), parts[1])",
        "2 2",
        "First count the pieces, then read the piece at position one."
      ],
      "job": "Write `order_parts(line)`. Split at every colon. Return the two pieces as a list if there are exactly two. Otherwise return `[]`. Leave empty pieces and spaces alone for the next check.",
      "starter": "def order_parts(line):\n    parts = line.split(\",\")\n    return parts",
      "hint": "Check the separator first. A line without it leaves one piece. Ask how many you have before accepting it.",
      "checks": [
        {
          "call": "order_parts(\"cake:2\")",
          "want": [
            "cake",
            "2"
          ]
        },
        {
          "call": "order_parts(\"tea\")",
          "want": []
        },
        {
          "call": "order_parts(\"a:b:c\")",
          "want": []
        },
        {
          "call": "order_parts(\":\")",
          "want": [
            "",
            ""
          ]
        },
        {
          "call": "order_parts(\" Pie : 2\")",
          "want": [
            " Pie ",
            " 2"
          ]
        }
      ],
      "trap": "A missing separator does not cause an error. You get a list containing the whole line. Check its length before using position one."
    },
    {
      "key": "unpack",
      "title": "Give each piece a name",
      "needs": [
        20,
        21,
        34,
        37,
        39
      ],
      "story": "Tell the food name and the quantity apart at a glance.",
      "why": "The name on the left gets the first piece and the name beside it gets the second. You can now clean each one differently. A pair grouped with a comma is called a tuple. You can read its positions like a list, but you cannot replace an item in it.",
      "everyday": "Think of opening a two-part envelope and placing the order slip on one side and the payment slip on the other. The order of the pieces tells you which is which.",
      "tip": "Read the names on the left aloud in order, then read the actual values on the right. Each name should have one partner.",
      "idea": "Once you know an order has two pieces, give them names so you don’t have to remember what position one means. This is called unpacking. Put a name for each piece on the left of `=` in the same order as the pieces.",
      "demo": [
        [
          "pair = (\" Soup \", \" 4\")",
          "A pair",
          "The comma groups these values. Parentheses make the pair easy to see. You can also unpack a two-item list."
        ],
        [
          "item, count = pair",
          "Two names",
          "The first value goes to item. The second goes to count."
        ],
        [
          "print(item.strip().lower(), count.strip())",
          "Prepare",
          "Clean the name and remove the extra space before the quantity."
        ]
      ],
      "output": "soup 4",
      "change": [
        "item, count = pair",
        "count, item = pair",
        "4 Soup",
        "Switching the names puts the wrong piece through each operation. The output exposes the swap."
      ],
      "predict": [
        "code, size = \"Lime:Small\".split(\":\")\nprint(size, code)",
        "Small Lime",
        "The assignment follows the input order. Look closely at the order in the print call."
      ],
      "job": "Use unpacking in `label(pair)` to read an item and quantity. Return a dictionary with `item` holding the trimmed lowercase name and `count` holding the trimmed quantity as text. The lab gives exactly two pieces.",
      "starter": "def label(pair):\n    count, item = pair\n    return {\"item\": item, \"count\": count}",
      "hint": "Which piece is first? Keep any leading zero in the quantity. It is still text.",
      "checks": [
        {
          "call": "label([\" Soda \", \" 02 \"])",
          "want": {
            "item": "soda",
            "count": "02"
          }
        },
        {
          "call": "label((\"PIE\",\"5\"))",
          "want": {
            "item": "pie",
            "count": "5"
          }
        },
        {
          "call": "label([\"Ice Tea\", \"\"])",
          "want": {
            "item": "ice tea",
            "count": ""
          }
        }
      ],
      "uses": [
        "Tuple"
      ],
      "trap": "Unpacking three pieces into two names raises a ValueError. Use the length check from the last lesson first when the order can be malformed.",
      "reference": "https://docs.python.org/3/tutorial/datastructures.html#tuples-and-sequences"
    },
    {
      "key": "quantity",
      "title": "Turn typed digits into a count",
      "needs": [
        10,
        22,
        34,
        37,
        40
      ],
      "story": "Use a quantity in a calculation without crashing on a word.",
      "why": "The text “03” contains two characters but represents three items. After conversion, adding one gives four. A word or a blank takes the other path.",
      "everyday": "A cashier can read “03” on an order slip and hand you three rolls. Python needs you to say when the marks stand for a number.",
      "tip": "Try a blank, a zero and a word. Zero contains a digit, but you may still choose to reject it as an order.",
      "idea": "Text from an order form stays text, even when it looks like a number. `isdecimal()` checks for one or more decimal digits and nothing else. The built-in `int()` turns a short string of digits into a whole number you can add or multiply.",
      "demo": [
        [
          "typed = \" 03 \".strip()",
          "Clean",
          "First remove spaces that would get in the way of the digit check."
        ],
        [
          "if typed.isdecimal():",
          "Check",
          "The parentheses ask the text whether every character is a decimal digit."
        ],
        [
          "    number = int(typed)\n    print(number + 1)",
          "Calculate",
          "Convert only after the check. Addition now increases the number."
        ],
        [
          "else:\n    print(\"Check quantity\")",
          "Otherwise",
          "A word or an empty answer needs another look."
        ]
      ],
      "output": "4",
      "change": [
        "\" 03 \"",
        "\"two\"",
        "Check quantity",
        "The word fails the digit check. The conversion never runs."
      ],
      "predict": [
        "count = \"04\"\nprint(int(count) * 2)",
        "8",
        "Convert the text to a number before doubling it."
      ],
      "job": "Write `quantity(text)`. For these short order entries remove surrounding spaces. Return the positive whole number for digits representing at least one item. Return `None` for zero, words, blanks, decimals or signs.",
      "starter": "def quantity(text):\n    return int(text)",
      "hint": "Check the cleaned text before calling int. Check whether the resulting number is positive afterward.",
      "checks": [
        {
          "call": "quantity(\" 07 \")",
          "want": 7
        },
        {
          "call": "quantity(\"\")",
          "want": null
        },
        {
          "call": "quantity(\"0\")",
          "want": null
        },
        {
          "call": "quantity(\"-1\")",
          "want": null
        },
        {
          "call": "quantity(\"2.5\")",
          "want": null
        },
        {
          "call": "quantity(\"three\")",
          "want": null
        },
        {
          "call": "quantity(\"10\")",
          "want": 10
        }
      ],
      "trap": "The point in `2.5` is a punctuation mark. This shop sells whole items only.",
      "reference": "https://docs.python.org/3/library/functions.html#int"
    },
    {
      "key": "unique-orders",
      "title": "Catch a repeat ticket",
      "needs": [
        31,
        38,
        41
      ],
      "story": "Recognize a second copy of the same order.",
      "why": "The first two tickets are new, so each adds one number to the set. The last has already been seen. Adding a value twice still leaves a single copy.",
      "everyday": "Picture a ticket taker stamping a number as someone enters. Two friends can both order tea. It’s the ticket number that tells you whether someone already got served.",
      "tip": "Keep one set for quick membership checks and a separate list if the order of first arrival matters.",
      "idea": "A printer jams and sends the same ticket twice. A set is a collection that remembers each different value once. Put ticket numbers into a set and check membership before charging. Use a list when the order matters.",
      "demo": [
        [
          "seen = set()",
          "Empty set",
          "Calling set with no items starts an empty collection of unique values. Empty braces by themselves make a dictionary."
        ],
        [
          "for ticket in [14, 15, 14]:",
          "Read receipts",
          "The same ticket appears at the beginning and the end."
        ],
        [
          "    if ticket in seen:\n        print(ticket)",
          "Catch it",
          "Check the set before adding the current number. Only the second 14 is already known."
        ],
        [
          "    seen.add(ticket)",
          "Remember",
          "Add the number whether or not it has appeared before."
        ]
      ],
      "output": "14",
      "change": [
        "14, 15, 14",
        "14, 15, 15",
        "15",
        "A different number repeated. The check found the new duplicate."
      ],
      "predict": [
        "seen = set()\nfor n in [2, 2, 5, 2]:\n    seen.add(n)\nprint(len(seen))",
        "2",
        "Count distinct ticket numbers after the loop."
      ],
      "job": "Use a set in `repeated(tickets)`. Return the first ticket you see for a second time, or `None` if every ticket is new. Keep the order of the incoming list.",
      "starter": "def repeated(tickets):\n    seen = set()\n    for ticket in tickets:\n        seen.add(ticket)\n        if ticket in seen:\n            return ticket\n    return None",
      "hint": "If you stamp a ticket before looking at it, every ticket looks used.",
      "checks": [
        {
          "call": "repeated([9, 2, 2, 9])",
          "want": 2
        },
        {
          "call": "repeated([1, 2, 3])",
          "want": null
        },
        {
          "call": "repeated([])",
          "want": null
        },
        {
          "call": "repeated([\"A\", \"A\"])",
          "want": "A"
        },
        {
          "call": "repeated([0, 0])",
          "want": 0
        }
      ],
      "uses": [
        "call:set"
      ],
      "trap": "A set remembers which numbers appeared. To find the earliest repeat, walk the original list in order.",
      "reference": "https://docs.python.org/3/tutorial/datastructures.html#sets"
    },
    {
      "key": "tallies",
      "title": "Keep a total for each item",
      "needs": [
        21,
        30,
        37,
        40,
        41
      ],
      "story": "Combine separate orders for the same menu item.",
      "why": "The first tea starts at zero and adds two. Soup gets its own starting zero. The second tea finds two waiting under its name and adds one.",
      "everyday": "Imagine a different jar for every drink. A new flavor gets an empty jar. Old flavors keep the tokens they’ve already collected.",
      "tip": "Write the dictionary on paper after each visit. Only the value beside the current item should change.",
      "idea": "The kitchen wants one count per item. A dictionary lets each name have its own running total. `get` reads an existing total and lets you choose a starting value when the name is new. Writing to `counts[item]` saves the new total.",
      "demo": [
        [
          "orders = [(\"tea\", 2), (\"soup\", 1), (\"tea\", 1)]",
          "Order slips",
          "Each pair holds the item and how many were ordered."
        ],
        [
          "counts = {}",
          "Empty board",
          "No item has an entry yet."
        ],
        [
          "for item, number in orders:",
          "Unpack as you go",
          "The loop can give the two pieces of each pair separate names."
        ],
        [
          "    old = counts.get(item, 0)",
          "Look up",
          "The second argument supplies zero when the name has no entry."
        ],
        [
          "    counts[item] = old + number",
          "Save",
          "The square brackets on the left choose which entry to create or replace."
        ],
        [
          "print(counts[\"tea\"])",
          "Read",
          "The two tea slips have been combined."
        ]
      ],
      "output": "3",
      "change": [
        "(\"tea\", 1)",
        "(\"soup\", 1)",
        "2",
        "The last slip now belongs to soup. Tea keeps the two from the first slip."
      ],
      "predict": [
        "totals = {\"pie\": 2}\nprint(totals.get(\"tea\", 0) + totals[\"pie\"])",
        "2",
        "The missing item contributes the starting value you supplied."
      ],
      "job": "Write `combine(orders)`. Each pair contains a name and a positive integer. Trim and lowercase the name. Return a dictionary with the total quantity for each cleaned name.",
      "starter": "def combine(orders):\n    counts = {}\n    for item, number in orders:\n        counts[item] = number\n    return counts",
      "hint": "Put matching names in the same form before reading the old total. Add to it instead of replacing it.",
      "checks": [
        {
          "call": "combine([(\" Pie \", 2), (\"PIE\", 3)])",
          "want": {
            "pie": 5
          }
        },
        {
          "call": "combine([])",
          "want": {}
        },
        {
          "call": "combine([(\"tea\", 1), (\"milk\", 5), (\"tea\", 2)])",
          "want": {
            "tea": 3,
            "milk": 5
          }
        },
        {
          "call": "combine([(\" Red Tea \", 2)])",
          "want": {
            "red tea": 2
          }
        }
      ],
      "trap": "A dictionary can only have one value under a particular name. Assigning the last quantity alone loses the earlier orders.",
      "reference": "https://docs.python.org/3/library/stdtypes.html#dict.get"
    },
    {
      "key": "menu-sort",
      "title": "Put the menu in order",
      "needs": [
        21,
        31,
        32,
        43
      ],
      "story": "Show the kitchen a familiar alphabetical list.",
      "why": "When you loop over a dictionary, Python gives you its keys. Sorting those names gives you a separate list. You still need the original dictionary to look up each quantity.",
      "everyday": "A stack of order slips might arrive in any order. A kitchen display can put the names in the same place every morning while the slips stay untouched.",
      "tip": "Check the original after sorting. You should still be able to answer which item was entered first.",
      "idea": "Orders come in randomly. Putting names in alphabetical order helps a cook find an item quickly. The built-in `sorted` returns a new list in order. With a dictionary it sorts the labels. You can then look up each label’s total.",
      "demo": [
        [
          "counts = {\"tea\": 3, \"cake\": 1}",
          "Original",
          "Tea was entered first."
        ],
        [
          "names = sorted(counts)",
          "Sort the labels",
          "The new list contains cake and then tea. The original counts stay where they are."
        ],
        [
          "for name in names:",
          "Use the order",
          "Visit the new list in alphabetical order."
        ],
        [
          "    print(name, counts[name])",
          "Attach counts",
          "Look in the original dictionary for the matching number."
        ]
      ],
      "output": "cake 1\ntea 3",
      "change": [
        "sorted(counts)",
        "counts",
        "tea 3\ncake 1",
        "A direct walk through the dictionary follows the order the names were added."
      ],
      "predict": [
        "print(sorted([\"tea\", \"milk\", \"tea\"]))",
        "['milk', 'tea', 'tea']",
        "Alphabetical order keeps both copies of a repeated word."
      ],
      "job": "Write `shopping_list(counts)` using `sorted`. Return a list of the lowercase item names whose counts are positive, in alphabetical order.",
      "starter": "def shopping_list(counts):\n    return sorted(counts)",
      "hint": "Walk the sorted names and check each quantity before appending the name.",
      "checks": [
        {
          "call": "shopping_list({\"tea\": 3, \"cake\": 0, \"bean\": 2})",
          "want": [
            "bean",
            "tea"
          ]
        },
        {
          "call": "shopping_list({})",
          "want": []
        },
        {
          "call": "shopping_list({\"soup\": -1, \"rice\": 1})",
          "want": [
            "rice"
          ]
        },
        {
          "call": "shopping_list({\"z\": 1, \"a\": 2})",
          "want": [
            "a",
            "z"
          ]
        }
      ],
      "uses": [
        "call:sorted"
      ],
      "trap": "The sorted names have no quantities attached. Use each name to read its count from the dictionary.",
      "reference": "https://docs.python.org/3/library/functions.html#sorted"
    },
    {
      "key": "pennies",
      "title": "Count whole dollars and leftover cents",
      "needs": [
        11,
        12,
        30,
        43
      ],
      "story": "Turn a price in cents into the two numbers on a receipt.",
      "why": "There are two complete groups of 100 in 235. After you put those aside, 35 cents remain. You can check by multiplying the dollars by 100 and adding the change.",
      "everyday": "Picture filling coin rolls. You need both the number of full rolls and the loose coins that won’t fill another roll.",
      "tip": "Write the unit in the variable name. A price of 125 cents is easy to confuse with 125 dollars.",
      "idea": "Keep these prices in whole cents so the money stays exact when you add it up. To show dollars, `//` counts how many complete hundreds fit into a nonnegative amount and `%` gives you the leftover cents.",
      "demo": [
        [
          "cents = 235",
          "Count",
          "The program stores one whole number for this price."
        ],
        [
          "dollars = cents // 100",
          "Full dollars",
          "Two hundred cents make two full dollars. The double slash gives the whole groups."
        ],
        [
          "change = cents % 100",
          "Left over",
          "The percent sign asks for the remainder after grouping the cents."
        ],
        [
          "print(dollars, change)",
          "Check",
          "Printing both numbers lets you see what each calculation did."
        ]
      ],
      "output": "2 35",
      "change": [
        "235",
        "305",
        "3 5",
        "Five cents remain. The display still needs a leading zero before the five."
      ],
      "predict": [
        "n = 418\nprint(n // 100, n % 100)",
        "4 18",
        "Take out the complete hundreds, then count what remains."
      ],
      "job": "Complete `money(cents)` for nonnegative whole cents. Return a list containing whole dollars first and leftover cents second.",
      "starter": "def money(cents):\n    return [cents / 100, 0]",
      "hint": "Try 99, 100 and 101 on paper. One answer counts bundles, the other counts loose coins.",
      "checks": [
        {
          "call": "money(109)",
          "want": [
            1,
            9
          ]
        },
        {
          "call": "money(99)",
          "want": [
            0,
            99
          ]
        },
        {
          "call": "money(100)",
          "want": [
            1,
            0
          ]
        },
        {
          "call": "money(0)",
          "want": [
            0,
            0
          ]
        },
        {
          "call": "money(2781)",
          "want": [
            27,
            81
          ]
        }
      ],
      "trap": "One slash gives ordinary division. Two slashes give the number of complete groups here.",
      "reference": "https://docs.python.org/3/tutorial/introduction.html#numbers"
    },
    {
      "key": "price-tag",
      "title": "Print a price people can read",
      "needs": [
        7,
        13,
        45
      ],
      "story": "Show five cents as $0.05 every time.",
      "why": "The bill has two dollars and five cents. Without the extra zero, the receipt would say $2.5 and a reader might reasonably think it meant two dollars and fifty cents.",
      "everyday": "A cash register always leaves two positions after the decimal point. The zero is a placeholder that keeps each coin in the right column.",
      "tip": "Try amounts ending in 0, 5 and 50 cents before trusting a receipt.",
      "idea": "A formatted string lets you put changing values inside a line of text. Type `f` before the opening quote and put the names in braces. A short instruction inside a brace can tell Python how many digits to show.",
      "demo": [
        [
          "amount = 205",
          "Whole cents",
          "Keep doing the arithmetic with the integer price."
        ],
        [
          "dollars = amount // 100\ncoins = amount % 100",
          "Split",
          "Separate the two dollars and the five remaining cents."
        ],
        [
          "label = f\"${dollars}.{coins:02d}\"",
          "Fill the blanks",
          "The dollar sign and point are ordinary text. After the colon, 0 means pad with zeros, 2 means at least two places and d means a whole number in base ten."
        ],
        [
          "print(label)",
          "Show",
          "The completed text is ready for the receipt."
        ]
      ],
      "output": "$2.05",
      "change": [
        "{coins:02d}",
        "{coins}",
        "$2.5",
        "The number of cents stayed at five. The way it was written changed its apparent value."
      ],
      "predict": [
        "n = 7\nprint(f\"Table {n:02d}\")",
        "Table 07",
        "Keep the space inside the message. Give the number two positions."
      ],
      "job": "Write `price(cents)`. Return a string with a dollar sign, whole dollars, a point and exactly two digits for cents. Use an f-string. Amounts are nonnegative integers.",
      "starter": "def price(cents):\n    dollars = cents // 100\n    coins = cents % 100\n    return f\"${dollars}.{coins}\"",
      "hint": "Look at an amount ending in three cents. Which value needs a width of two?",
      "checks": [
        {
          "call": "price(403)",
          "want": "$4.03"
        },
        {
          "call": "price(0)",
          "want": "$0.00"
        },
        {
          "call": "price(9)",
          "want": "$0.09"
        },
        {
          "call": "price(12560)",
          "want": "$125.60"
        }
      ],
      "uses": [
        "JoinedStr"
      ],
      "trap": "Without the `f` at the start, the braces and names appear in the message.",
      "reference": "https://docs.python.org/3/tutorial/inputoutput.html#formatted-string-literals"
    },
    {
      "key": "receipt-lines",
      "title": "Put the receipt together",
      "needs": [
        8,
        22,
        31,
        44,
        46
      ],
      "story": "Make one printable receipt out of many separate lines.",
      "why": "The list keeps its items separate until you join them. Python inserts the chosen separator between neighboring items. One line needs no separator, and no lines give you empty text.",
      "everyday": "Think of the gaps between houses on a street. Three houses need only two gaps. This is why the last item gets no extra line break.",
      "tip": "Use a visible separator like a slash while you debug. Put the line break back when you know the order is right.",
      "idea": "A customer wants one receipt they can keep. Collect each line as text. Use `join` to put a separator between the lines. The two characters `\\n` inside an ordinary Python string stand for one line break.",
      "demo": [
        [
          "lines = [\"Tea $2.00\", \"Pie $3.00\"]",
          "Pieces",
          "Each item is already text, so it can become a line of the receipt."
        ],
        [
          "receipt = \"\\n\".join(lines)",
          "Join",
          "Start with the separator and call its join method with the list. It puts a line break between the two pieces."
        ],
        [
          "print(receipt)",
          "Print once",
          "One display call now shows two lines."
        ]
      ],
      "output": "Tea $2.00\nPie $3.00",
      "change": [
        "\"\\n\"",
        "\" / \"",
        "Tea $2.00 / Pie $3.00",
        "Now the same two items fit on one line. Only the separator changed."
      ],
      "predict": [
        "parts = [\"1\", \"2\", \"3\"]\nprint(\"-\".join(parts))",
        "1-2-3",
        "Put the dash between neighboring pieces only."
      ],
      "job": "Write `kitchen(counts)`. In alphabetical order make a line for each item with its name, a space, then its quantity. Use `join` to return one string separated by line breaks with no final line break. An empty order returns empty text.",
      "starter": "def kitchen(counts):\n    lines = []\n    for item in counts:\n        lines.append(f\"{item} {counts[item]}\")\n    return \" \".join(lines)",
      "hint": "Sort the names first. The join method belongs to the text you want between two lines.",
      "checks": [
        {
          "call": "kitchen({\"tea\":2,\"cake\":1})",
          "want": "cake 1\ntea 2"
        },
        {
          "call": "kitchen({\"milk\":2})",
          "want": "milk 2"
        },
        {
          "call": "kitchen({})",
          "want": ""
        },
        {
          "call": "kitchen({\"red tea\":12,\"pie\":3})",
          "want": "pie 3\nred tea 12"
        }
      ],
      "uses": [
        "call:join"
      ],
      "trap": "All the pieces must be text. An f-string can turn each quantity into part of its line before you join the list."
    },
    {
      "key": "checkout",
      "title": "Build the checkout",
      "needs": [
        30,
        37,
        40,
        43,
        44,
        45,
        46,
        47
      ],
      "story": "Turn the day’s order slips into an itemized receipt.",
      "why": "Make one pass to count the items, then one pass over the totals to price them. Each item’s cost is its count times its price. The bill adds those costs once each.",
      "everyday": "Think of a baker grouping all the bread orders first, then writing one line per kind of bread. Combining two orders must never make either one free.",
      "tip": "Work out a tiny bill by hand. Make one item appear twice, one cost less than a dollar and one come first alphabetically despite arriving last.",
      "idea": "The person at the register wants to know what was ordered and what it costs. Keep three jobs separate in your head. Combine matching names, calculate in cents and only then make the receipt readable. You can use a small helper for the part you repeat.",
      "demo": [
        [
          "def line(name, number, cost):\n    return f\"{name} x{number} {number * cost} cents\"",
          "One line",
          "A function can take three values. It returns text for a single item."
        ],
        [
          "counts = {\"tea\": 2, \"bun\": 1}\nprices = {\"tea\": 75, \"bun\": 80}",
          "Two lookups",
          "Both lists of facts use the same names. One gives the quantity and one gives the price of a single item."
        ],
        [
          "lines = []\nfor item in sorted(counts):\n    lines.append(line(item, counts[item], prices[item]))",
          "Build",
          "Find the quantity and cost for each item and add its finished line to the receipt."
        ],
        [
          "print(\"\\n\".join(lines))",
          "Deliver",
          "Show one block of text in alphabetical order."
        ]
      ],
      "output": "bun x1 80 cents\ntea x2 150 cents",
      "change": [
        "\"tea\": 2",
        "\"tea\": 3",
        "bun x1 80 cents\ntea x3 225 cents",
        "One more tea costs 75 more cents. The bun line stays the same."
      ],
      "predict": [
        "counts = {\"pie\": 2, \"tea\": 1}\nprices = {\"tea\": 50, \"pie\": 125}\ntotal = 0\nfor item in counts:\n    total = total + counts[item] * prices[item]\nprint(total)",
        "300",
        "Multiply each price by that item’s count, then add the two costs."
      ],
      "job": "Write `receipt(orders, prices)` from scratch. Each order is a name and positive quantity. Trim and lowercase names, then combine repeats. All names have a price in cents. In alphabetical order write one line per item like `pie x2 $3.00`. End with `Total $3.00` using the actual total. Return the lines as one string with no extra line break. For no orders return `Total $0.00`.",
      "starter": "",
      "hint": "Reuse the ideas from combine, price and kitchen. First get one line right, then add the repeated items and total.",
      "checks": [
        {
          "call": "receipt([(\" Tea \", 2), (\"TEA\", 1), (\"Pie\", 2)], {\"tea\": 25, \"pie\": 150})",
          "want": "pie x2 $3.00\ntea x3 $0.75\nTotal $3.75"
        },
        {
          "call": "receipt([], {\"pie\":100})",
          "want": "Total $0.00"
        },
        {
          "call": "receipt([(\"a\", 1)], {\"a\": 5})",
          "want": "a x1 $0.05\nTotal $0.05"
        },
        {
          "call": "receipt([(\"A\",2), (\"B\",1)], {\"a\":0,\"b\":1199})",
          "want": "a x2 $0.00\nb x1 $11.99\nTotal $11.99"
        }
      ],
      "trap": "If you turn cents into a label too early, adding two labels joins the words. Keep a separate numeric total."
    }
  ]
};
