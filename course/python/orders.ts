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
        40,
        44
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
      "key": "read-docs",
      "title": "Read a Python reference entry",
      "needs": [
        3,
        22,
        41,
        45
      ],
      "story": "Read a method’s required inputs, optional limit and return value, then try the limit on a messy ticket.",
      "idea": "Someone typed the wrong separator on a ticket. You need to change just the first one. A reference entry tells you what a tool accepts, what it hands back and which details you may leave out.",
      "why": "Find `str.replace` in the linked text reference. Read `replace(old, new, count=-1)` as three places. Give the old text first and the replacement second. The default of -1 means replace every match. Supply 1 to stop at the first.",
      "everyday": "A recipe says how much one batch makes and which ingredients are optional. Read a function’s instructions with those same questions in mind.",
      "tip": "Look for the sentence starting with Return. It tells you what the next line can use. You can also type `help(str.replace)` at a desktop Python prompt.",
      "demo": [
        [
          "label = \"red-blue-green\"",
          "Choose a small test",
          "Use two identical marks. One mark alone would hide the difference."
        ],
        [
          "print(label.replace(\"-\", \" \", 1))",
          "Read the three places",
          "Look for a dash. Use a space instead. Stop after the first change."
        ]
      ],
      "output": "red blue-green",
      "change": [
        ", 1)",
        ")",
        "red blue green",
        "With the count left out, the documented default replaces every matching dash."
      ],
      "predict": [
        "print(\"a.a.a.a\".replace(\".\", \"/\", 2))",
        "a/a/a.a",
        "Count the marks from the left until the optional limit is reached."
      ],
      "job": "Use the reference entry for `str.replace` to finish `fix_label(text)`. Replace only the first two underscores with spaces. Leave any later underscores and the original capitalization alone.",
      "starter": "def fix_label(text):\n    return text.replace(\"_\", \" \")",
      "hint": "The third place sets a maximum. Try a label with three underscores so you can see where the changes stop.",
      "checks": [
        {
          "call": "fix_label(\"Green_Tea_Box_4\")",
          "want": "Green Tea Box_4"
        },
        {
          "call": "fix_label(\"Hot_Tea\")",
          "want": "Hot Tea"
        },
        {
          "call": "fix_label(\"Soup\")",
          "want": "Soup"
        },
        {
          "call": "fix_label(\"__one_more\")",
          "want": "  one_more"
        }
      ],
      "reference": "https://docs.python.org/3/library/stdtypes.html#str.replace",
      "uses": [
        "call:replace"
      ],
      "trap": "The equals sign in the reference shows a default. For this exercise supply the number itself after the second comma."
    },
    {
      "key": "clean-label",
      "title": "Clean a label without losing its meaning",
      "needs": [
        22,
        45,
        46
      ],
      "story": "Remove exact tags from the ends of a label and match names even when their capitalization differs.",
      "idea": "A ticket can carry a tag at the front, a size at the end and a name between them. Python can remove an exact beginning or ending and leave the same letters alone wherever else they appear.",
      "why": "`removeprefix` looks at the start. `removesuffix` looks at the end. Each returns text, so you can pass the result to another method. `casefold` prepares text for comparisons across spellings like Straße and STRASSE.",
      "everyday": "Peel a store sticker from the corner of a box. A matching word printed in the middle of the product name still belongs there.",
      "tip": "Clean outer spaces first. A space can hide the tag you are looking for. Match the tag’s spelling before changing the case.",
      "demo": [
        [
          "item = \"ID:Straße!\"",
          "Read the whole label",
          "The tag is ID followed by a colon. The last mark is decoration."
        ],
        [
          "name = item.removeprefix(\"ID:\").removesuffix(\"!\")",
          "Remove exact ends",
          "Two calls leave Straße. An absent tag would leave that end alone."
        ],
        [
          "print(name.casefold())",
          "Make a comparison key",
          "Case folding turns ß into ss here, so both spellings reach the same key."
        ]
      ],
      "output": "strasse",
      "change": [
        "ID:Straße!",
        "Straße!ID:",
        "strasse!id:",
        "The tag moved to the end and the exclamation point moved inside. Neither is in the place the cleanup expects."
      ],
      "predict": [
        "print(\"box-box-Tea\".removeprefix(\"box-\").casefold())",
        "box-tea",
        "Only one exact prefix is removed. Then put the remaining letters in comparison form."
      ],
      "job": "Write `item_key(text)`. Trim outer spaces, remove one exact `NEW-` at the start and one exact `-XL` at the end if present, then return the case-folded name. Preserve tags in the middle.",
      "starter": "def item_key(text):\n    return text.strip().lower()",
      "hint": "Use the two end-specific methods before casefold. Test a name with NEW- in the middle.",
      "checks": [
        {
          "call": "item_key(\" NEW-Straße-XL \")",
          "want": "strasse"
        },
        {
          "call": "item_key(\"Tea-NEW-Leaf-XL\")",
          "want": "tea-new-leaf"
        },
        {
          "call": "item_key(\"NEW-NEW-Milk\")",
          "want": "new-milk"
        },
        {
          "call": "item_key(\"new-Rice-xl\")",
          "want": "new-rice-xl"
        },
        {
          "call": "item_key(\"  Two  Words \")",
          "want": "two  words"
        }
      ],
      "reference": "https://docs.python.org/3/library/stdtypes.html#str.removeprefix",
      "uses": [
        "call:casefold"
      ],
      "trap": "replace can remove matching text in the middle of a name. Here the position of the tag matters."
    },
    {
      "key": "valid-item",
      "title": "Check two rules together",
      "needs": [
        15,
        16,
        17,
        45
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
        45,
        48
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
        38,
        45,
        47,
        49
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
      "key": "ticket-pair",
      "title": "Keep a fixed pair of details",
      "needs": [
        21,
        33,
        50
      ],
      "story": "Combine a table and ticket number into one fixed key that can identify an order.",
      "idea": "A table number and a ticket number together identify one order. A tuple keeps related values in a fixed order. You can unpack the pair later. Its positions cannot be replaced after you make it.",
      "why": "The comma makes the tuple. Parentheses make its boundaries easy to read. This pair contains two whole numbers, so it can also serve as a single dictionary key.",
      "everyday": "Apartment 4 can exist in many buildings. The building number and apartment number together give a delivery driver one address.",
      "tip": "Keep the same order each time. A one-item tuple needs a trailing comma, as in `(4,)`. Parentheses alone would just group the number.",
      "demo": [
        [
          "address = (2, 7)\norders = {address: \"tea\"}",
          "One key with two parts",
          "Both numbers identify the order. Save a single entry under the pair."
        ],
        [
          "table, ticket = address",
          "Unpack the pair",
          "The first value is the table. The second is the ticket."
        ],
        [
          "print(table, ticket, orders[(table, ticket)])",
          "Find it again",
          "Rebuilding the same pair lets you retrieve the right drink."
        ]
      ],
      "output": "2 7 tea",
      "change": [
        "(2, 7)",
        "(9, 7)",
        "9 7 tea",
        "The order moved to table nine. Saving and looking up both use the same new table number."
      ],
      "predict": [
        "pair = (\"A\", 8)\nrow, seat = pair\nprint(seat, row)",
        "8 A",
        "Read the fixed pair in order, then follow the order chosen for print."
      ],
      "job": "Return a tuple from `ticket_key(table, number)` with the table first and ticket number second. The lab will use it as a dictionary key, even when another table has the same ticket number.",
      "starter": "def ticket_key(table, number):\n    return [number, table]",
      "hint": "Keep the comma. Use parentheses and check the order of the two values. The lab prints the pair so you can see its shape.",
      "checks": [
        {
          "call": "str(ticket_key(2, 7))",
          "want": "(2, 7)",
          "observation": "The lab converts your key to text for display. Return the tuple itself.",
          "verify": "key=ticket_key(2, 7)\nassert isinstance(key,tuple) and {key:1}.get((2,7))==1, \"Return a pair the dictionary can use.\""
        },
        {
          "call": "str(ticket_key(9, 7))",
          "want": "(9, 7)",
          "observation": "The lab converts your key to text for display. Return the tuple itself.",
          "verify": "key=ticket_key(9, 7)\nassert isinstance(key,tuple) and {key:1}.get((9,7))==1, \"Return a pair the dictionary can use.\""
        },
        {
          "call": "str(ticket_key(3, 1))",
          "want": "(3, 1)",
          "observation": "The lab converts your key to text for display. Return the tuple itself.",
          "verify": "key=ticket_key(3, 1)\nassert isinstance(key,tuple) and {key:1}.get((3,1))==1, \"Return a pair the dictionary can use.\""
        }
      ],
      "reference": "https://docs.python.org/3/tutorial/datastructures.html#tuples-and-sequences",
      "uses": [
        "Tuple"
      ],
      "trap": "A tuple fixes the positions. If a position contains a list, that list can still change. This key uses just two numbers."
    },
    {
      "key": "quantity",
      "title": "Turn typed digits into a count",
      "needs": [
        10,
        22,
        38,
        45,
        50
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
      "key": "match-ticket",
      "title": "Check the whole ticket code",
      "needs": [
        16,
        41,
        48,
        52
      ],
      "story": "Reject malformed ticket numbers by checking the entire pattern of letters and digits.",
      "idea": "Ticket codes have a shape. A regular expression is a short pattern for describing that shape. Python’s `re` module can check whether the whole entry fits, even if you have never seen that exact code.",
      "why": "`[A-Z]` allows one capital English letter. `[0-9]` allows one digit. A number in braces repeats the part just before it. `fullmatch` returns a match for a complete fit and `None` otherwise.",
      "everyday": "A ticket scanner expects a letter followed by a fixed number of digits. Extra writing at either end can point it to the wrong order.",
      "tip": "Read a pattern one piece at a time. The r before the quotes makes a raw string, useful for patterns that contain backslashes.",
      "demo": [
        [
          "import re\ncode = \"B42\"",
          "Choose a code",
          "Import the pattern tools and try a code you can check by eye."
        ],
        [
          "match = re.fullmatch(r\"[A-Z][0-9]{2}\", code)",
          "Check every character",
          "Read one capital letter followed by exactly two digits. No leftovers are allowed."
        ],
        [
          "print(match is not None)",
          "Give a yes or no",
          "A match means the result is something other than None."
        ]
      ],
      "output": "True",
      "change": [
        "\"B42\"",
        "\"B420\"",
        "False",
        "The last zero has no place in the pattern. A correct beginning alone cannot make a full match."
      ],
      "predict": [
        "import re\nprint(re.fullmatch(r\"T[0-9]{2}\", \"T09\") is not None)",
        "True",
        "The first character must be T. Count both digits, including the zero."
      ],
      "job": "Write `valid(code)`. Use `re.fullmatch` to accept exactly two capital letters A through Z followed by three digits 0 through 9. Return True or False. Reject spaces and extra characters.",
      "starter": "import re\n\ndef valid(code):\n    return re.fullmatch(r\"[A-Z][0-9]\", code) is not None",
      "hint": "Put a repetition count right after each bracketed group. Try AB007 and AB0070.",
      "checks": [
        {
          "call": "valid(\"AB007\")",
          "want": true
        },
        {
          "call": "valid(\"X090\")",
          "want": false
        },
        {
          "call": "valid(\"XL4500\")",
          "want": false
        },
        {
          "call": "valid(\"xb120\")",
          "want": false
        },
        {
          "call": "valid(\"ZQ999\")",
          "want": true
        },
        {
          "call": "valid(\" A100\")",
          "want": false
        },
        {
          "call": "valid(\"AB１２３\")",
          "want": false
        },
        {
          "call": "valid(\"AA111 \")",
          "want": false
        },
        {
          "call": "valid(\"AB12\")",
          "want": false
        },
        {
          "call": "valid(\"ABC123\")",
          "want": false
        },
        {
          "call": "valid(\"AB1x0\")",
          "want": false
        },
        {
          "call": "valid(\"AB123\\n\")",
          "want": false
        },
        {
          "call": "valid(\"ÉA567\")",
          "want": false
        },
        {
          "call": "valid(\"12A34\")",
          "want": false
        },
        {
          "call": "valid(\" AB123\")",
          "want": false
        }
      ],
      "reference": "https://docs.python.org/3/library/re.html#re.fullmatch",
      "uses": [
        "call:fullmatch"
      ],
      "trap": "Braces apply to the part immediately before them. Repeating the digits leaves the number of letters unchanged."
    },
    {
      "key": "unique-orders",
      "title": "Catch a repeat ticket",
      "needs": [
        32,
        48,
        52,
        53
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
        31,
        45,
        50,
        52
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
      "key": "count-orders",
      "title": "Count repeated items with Counter",
      "needs": [
        21,
        32,
        41,
        55
      ],
      "story": "Turn repeated orders into a tally and get zero for items nobody ordered.",
      "idea": "When every item on a list counts once, Python can keep the tally for you. `Counter` is a specialized dictionary in the collections module. Each item becomes a key and its count becomes the value.",
      "why": "Use `from collections import Counter` to bring just that tool into your file. Counting the list once lets you answer several questions. Asking for an item that never appeared gives zero.",
      "everyday": "Drop a token into the jar marked with each drink’s name. At the end you can read every jar, including the empty ones.",
      "tip": "Every entry adds one. If a line says tea times four, first decide whether you are counting order lines or actual drinks.",
      "demo": [
        [
          "from collections import Counter",
          "Choose the tally tool",
          "Bring just Counter into this file. Its name starts with a capital C."
        ],
        [
          "orders = [\"tea\", \"soup\", \"tea\"]\ncounts = Counter(orders)",
          "Count the entries",
          "Python counts tea twice and soup once. It keeps the totals under the item names."
        ],
        [
          "print(counts[\"tea\"], counts[\"water\"])",
          "Read two totals",
          "Look up a drink that sold and one that never appeared."
        ]
      ],
      "output": "2 0",
      "change": [
        "\"soup\"",
        "\"water\"",
        "2 1",
        "One entry now belongs to water. The count for tea is unchanged."
      ],
      "predict": [
        "from collections import Counter\nitems = Counter([\"pie\", \"pie\", \"ice\"])\nprint(items[\"ice\"], items[\"cake\"])",
        "1 0",
        "Count only exact matches. A missing name gets zero."
      ],
      "job": "Use `Counter` once in `amounts(items, first, second)`. Return a two-item list giving the number of appearances of first and second, in that order. An absent item counts as zero.",
      "starter": "from collections import Counter\n\ndef amounts(items, first, second):\n    return [0, 0]",
      "hint": "Count the whole list before either lookup. Use the names supplied by the caller as your two keys.",
      "checks": [
        {
          "call": "amounts([\"tea\",\"pie\",\"tea\"], \"tea\", \"milk\")",
          "want": [
            2,
            0
          ]
        },
        {
          "call": "amounts([], \"tea\", \"pie\")",
          "want": [
            0,
            0
          ]
        },
        {
          "call": "amounts([\"a\",\"a\",\"b\"],\"b\",\"a\")",
          "want": [
            1,
            2
          ]
        },
        {
          "call": "amounts([\"x\"],\"x\",\"x\")",
          "want": [
            1,
            1
          ]
        }
      ],
      "reference": "https://docs.python.org/3/library/collections.html#collections.Counter",
      "uses": [
        "call:Counter"
      ],
      "trap": "Counting the text tea on its own counts letters. Wrap complete names in a list to count orders."
    },
    {
      "key": "menu-sort",
      "title": "Put the menu in order",
      "needs": [
        21,
        32,
        36,
        55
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
        31,
        55,
        56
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
      "key": "exact-money",
      "title": "Keep money exact from the start",
      "needs": [
        10,
        11,
        41,
        52,
        58
      ],
      "story": "Compare two payments with a bill exactly, even when a price like 0.10 arrives as text.",
      "idea": "People type prices with decimal points. Ordinary Python floats store numbers in binary, which gives a close approximation for many prices. `Decimal` can keep the base-ten amount you received when you give it the original text.",
      "why": "Start with a string such as `\"0.10\"`. Decimal reads the digits directly. A sum like ten cents and twenty cents can then be tested against thirty cents exactly. Whole cents also work when every price is already in cents.",
      "everyday": "A cash register has to balance against the actual coins in the drawer. A small difference can make an exact comparison fail.",
      "tip": "Keep the same kind of number through the calculation. Convert to text at the end if someone needs to read it. Decimal calculations also have a precision limit for very long numbers.",
      "demo": [
        [
          "from decimal import Decimal",
          "Get the decimal tool",
          "Decimal turns text containing digits and a decimal point into an amount you can calculate with."
        ],
        [
          "print(0.1 + 0.2 == 0.3)",
          "Try an ordinary float",
          "The two sides are extremely close. Python stores slightly different values, so exact equality fails."
        ],
        [
          "paid = Decimal(\"0.10\") + Decimal(\"0.20\")\nprint(paid == Decimal(\"0.30\"))",
          "Compare the decimal amounts",
          "The quoted digits go straight into Decimal. The two sides now agree exactly."
        ]
      ],
      "output": "False\nTrue",
      "change": [
        "\"0.20\"",
        "\"0.21\"",
        "False\nFalse",
        "The second payment is a cent larger. The exact comparison now catches a real difference."
      ],
      "predict": [
        "from decimal import Decimal\nprint(Decimal(\"1.25\") * 3)",
        "3.75",
        "Multiply a dollar and a quarter by three using the digits inside the quotes."
      ],
      "job": "Finish `balanced(first, second, bill)`. The three amounts arrive as text. Convert each directly to `Decimal` and return whether the two payments add up to the bill exactly.",
      "starter": "from decimal import Decimal\n\ndef balanced(first, second, bill):\n    return first + second == bill",
      "hint": "Joining two strings would put the digits side by side. Convert all three amounts before comparing.",
      "checks": [
        {
          "call": "balanced(\"0.10\", \"0.20\", \"0.30\")",
          "want": true
        },
        {
          "call": "balanced(\"4.10\",\"2.25\",\"6.36\")",
          "want": false
        },
        {
          "call": "balanced(\"1.5\",\"0.50\",\"2\")",
          "want": true
        },
        {
          "call": "balanced(\"0.005\",\"0.004\",\"0.01\")",
          "want": false
        },
        {
          "call": "balanced(\"10000000000000000.01\",\"0.01\",\"10000000000000000.03\")",
          "want": false
        }
      ],
      "reference": "https://docs.python.org/3/library/decimal.html",
      "uses": [
        "call:Decimal"
      ],
      "trap": "Decimal(0.1) receives an already rounded binary number. Keep the quotes around a price you write directly in code."
    },
    {
      "key": "round-money",
      "title": "Decide when to round a bill",
      "needs": [
        11,
        41,
        59
      ],
      "story": "Apply a shop’s half-cent rule to the total once so separate rounding cannot raise the bill.",
      "idea": "A price per gram can leave a fraction of a cent. The shop needs one agreed rule for the final bill. `quantize` rounds a Decimal to a chosen place and lets you say how to handle a tie.",
      "why": "Two digits after the point in `Decimal(\"0.01\")` mean cents. For this shop, `ROUND_HALF_UP` sends an exact half-cent on a positive total to the next cent. Multiply first and round the whole order once.",
      "everyday": "Three pieces cost half a cent each. Rounding every piece to a cent would charge three cents. Rounding the combined one and a half cents charges two.",
      "tip": "Check one amount just below a half-cent, one exactly there and one just above. A different shop may have a different rounding policy.",
      "demo": [
        [
          "from decimal import Decimal, ROUND_HALF_UP\ncost = Decimal(\"0.005\") * 3",
          "Keep the fraction",
          "Multiplying first keeps the full cost of all three pieces, or 0.015."
        ],
        [
          "cent = Decimal(\"0.01\")",
          "Choose a place",
          "The two decimal places tell quantize how many digits to keep."
        ],
        [
          "print(cost.quantize(cent, rounding=ROUND_HALF_UP))",
          "Settle the tie",
          "The amount lies halfway between a cent and two cents. This shop charges two."
        ]
      ],
      "output": "0.02",
      "change": [
        "\"0.005\"",
        "\"0.004\"",
        "0.01",
        "Three times 0.004 is 0.012. That is closer to one cent than two."
      ],
      "predict": [
        "from decimal import Decimal, ROUND_HALF_UP\nprint(Decimal(\"2.345\").quantize(Decimal(\"0.01\"), rounding=ROUND_HALF_UP))",
        "2.35",
        "The third digit after the point is five. Apply the shop’s tie rule."
      ],
      "job": "Write `charge(rate, count)` for nonnegative amounts. Convert the text rate to Decimal, multiply by the whole count, then round once to cents with `ROUND_HALF_UP`. Return the final price as text with two decimal places using `str`.",
      "starter": "from decimal import Decimal, ROUND_HALF_UP\n\ndef charge(rate, count):\n    total = Decimal(rate) * count\n    return str(total)",
      "hint": "Apply quantize to total. Give it a cent and the named rounding rule before passing the result to str.",
      "checks": [
        {
          "call": "charge(\"0.005\", 3)",
          "want": "0.02"
        },
        {
          "call": "charge(\"0.005\", 1)",
          "want": "0.01"
        },
        {
          "call": "charge(\"2\", 5)",
          "want": "10.00"
        },
        {
          "call": "charge(\"0.004\", 3)",
          "want": "0.01"
        },
        {
          "call": "charge(\"1.79\", 0)",
          "want": "0.00"
        }
      ],
      "reference": "https://docs.python.org/3/library/decimal.html#decimal.Decimal.quantize",
      "uses": [
        "call:quantize"
      ],
      "trap": "Changing the number of digits shown cannot tell you whether the underlying calculation followed the shop’s tie rule."
    },
    {
      "key": "price-tag",
      "title": "Print a price people can read",
      "needs": [
        7,
        13,
        58,
        60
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
        32,
        57,
        61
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
        31,
        45,
        50,
        55,
        57,
        58,
        61,
        62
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
