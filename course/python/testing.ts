import type { Unit } from "./model.ts";

export const testing: Unit = {
  "name": "Find and fix a mistake",
  "purpose": "Follow a wrong answer back to its cause, write a check that catches it and split the repair across files.",
  "finish": "Fix a delivery charge in unfamiliar code and write tests that would catch the original mistake.",
  "reference": "https://docs.python.org/3/tutorial/errors.html",
  "lessons": [
    {
      "key": "trace-bill",
      "title": "Find the first wrong number",
      "needs": [
        11,
        12,
        24,
        48,
        60
      ],
      "story": "Trace a surprising bill back to the line that caused it.",
      "why": "A customer paid for three items at 200 cents each and one 50 cent delivery. Work it out by hand first. The items cost 600. If the program also shows 600 there, investigate what happens to the fee next.",
      "everyday": "A receipt gives you a subtotal before it adds delivery. That halfway point helps you tell whether to check the cashier’s item count or the delivery charge.",
      "tip": "Use an input where the wrong calculation would actually change the answer. Buying just one item can hide a repeated fee.",
      "idea": "A program can run cleanly and still overcharge people. Tracing means following a value from the input to the result. Work out the answer on paper, then display one intermediate result at a time. The first difference tells you where to look.",
      "demo": [
        [
          "count = 3\nprice = 200\nfee = 50",
          "Terms",
          "This order pays one delivery fee for the whole box."
        ],
        [
          "items = count * price\nprint(\"Items\", items)",
          "Checkpoint",
          "Check the part of the bill before delivery."
        ],
        [
          "total = items + fee\nprint(\"Total\", total)",
          "Final step",
          "Add the fee only once. Compare the two lines with your hand calculation."
        ]
      ],
      "output": "Items 600\nTotal 650",
      "change": [
        "items + fee",
        "items + count * fee",
        "Items 600\nTotal 750",
        "The item subtotal still matches. The extra 100 cents came from charging two extra delivery fees."
      ],
      "predict": [
        "items = 2 * 150\nfee = 25\nprint(items)\nprint(items + 2 * fee)",
        "300\n350",
        "Predict what this code actually does, even when its rule looks wrong."
      ],
      "job": "Repair `bill(count, price, fee)` so one nonempty box pays the fee once. With zero items the charge must be zero. Return the number of cents. Remove any debugging prints before submitting.",
      "starter": "def bill(count, price, fee):\n    return count * (price + fee)",
      "hint": "Compare two and three items with a fixed fee. Which part should change? Handle an empty box first.",
      "checks": [
        {
          "call": "bill(3, 200, 50)",
          "want": 650
        },
        {
          "call": "bill(0, 99, 50)",
          "want": 0
        },
        {
          "call": "bill(1, 355, 0)",
          "want": 355
        },
        {
          "call": "bill(10, 25, 5)",
          "want": 255
        }
      ],
      "trap": "A correct total for one item does not prove the fee was charged just once. Test with several items too."
    },
    {
      "key": "boundary",
      "title": "Reproduce a complaint",
      "needs": [
        16,
        19,
        33,
        61
      ],
      "story": "Find the smallest purchase that exposes a delivery mistake.",
      "why": "The sign says free delivery begins at 500 cents. Both versions agree at 499 and 501. Only the order at exactly 500 tells you which comparison matches the sign.",
      "everyday": "A theme park lets riders in from age ten. Testing only children aged nine and eleven would miss a mistake on somebody’s tenth birthday.",
      "tip": "Write down the rule in everyday words, then make three examples around the cutoff before editing the code.",
      "idea": "When somebody reports a problem, find a small example that shows it every time. A boundary is a point where the rule changes. Try a value just below, right on and just above that point. These small tests can isolate a single wrong symbol.",
      "demo": [
        [
          "def postage(amount):",
          "One decision",
          "The amount is the price of the goods in cents."
        ],
        [
          "    if amount >= 500:\n        return 0\n    return 50",
          "Cutoff",
          "The equal sign includes the exact amount on the sign."
        ],
        [
          "for amount in [499, 500, 501]:",
          "Probe both sides",
          "Only one cent separates each case."
        ],
        [
          "    print(amount, postage(amount))",
          "See the change",
          "Put each input next to its answer so you can point to the first difference."
        ]
      ],
      "output": "499 50\n500 0\n501 0",
      "change": [
        ">= 500",
        "> 500",
        "499 50\n500 50\n501 0",
        "The middle order lost free delivery. The two neighbors are unchanged."
      ],
      "predict": [
        "for n in [9, 10, 11]:\n    print(n >= 10)",
        "False\nTrue\nTrue",
        "Which numbers include the threshold itself?"
      ],
      "job": "Complete `around(limit)`. Return a list of three consecutive whole-cent amounts with `limit` in the middle. Use the supplied limit so another store can try a different cutoff.",
      "starter": "def around(limit):\n    return [499, 500, 501]",
      "hint": "Describe each neighbor as a change to the limit. Avoid tying the answer to a particular sign.",
      "checks": [
        {
          "call": "around(500)",
          "want": [
            499,
            500,
            501
          ]
        },
        {
          "call": "around(2000)",
          "want": [
            1999,
            2000,
            2001
          ]
        },
        {
          "call": "around(1)",
          "want": [
            0,
            1,
            2
          ]
        }
      ],
      "trap": "A test using the same comparison as the faulty program can repeat its mistake. Decide the expected outcome from the sign."
    },
    {
      "key": "assert-bill",
      "title": "Make a mistake announce itself",
      "needs": [
        16,
        54,
        61,
        62
      ],
      "story": "Write a check that fails if a delivery fee comes back.",
      "why": "When the comparison is true, Python keeps going quietly. A false comparison raises AssertionError. Here a short handler lets you compare the two outcomes in Practice. Tests normally let the failure reach the test runner.",
      "everyday": "Think of placing a known weight on a scale. If it reads anything else, you stop using the scale and check it.",
      "tip": "Give a check a wrong answer on purpose once. Seeing it fail tells you whether it looks at the right thing.",
      "idea": "Reading a receipt by eye is easy to forget. An assertion is an expectation written in code. In a test, `assert` asks Python to stop and report a problem when a condition is false. It can protect a fix every time the tests run.",
      "demo": [
        [
          "actual = 650",
          "Measured",
          "This is the answer you received from the bill."
        ],
        [
          "try:\n    assert actual == 650\n    print(\"Matches\")",
          "Expectation",
          "The double equals sign compares the answer with the hand calculation. Success lets the next line run."
        ],
        [
          "except AssertionError:\n    print(\"Investigate\")",
          "Failure",
          "This demonstration shows a message for a failed check. In a test, leave that failure visible to the caller."
        ]
      ],
      "output": "Matches",
      "change": [
        "actual = 650",
        "actual = 750",
        "Investigate",
        "Only the measured value changed. The check still remembers what the customer should have paid."
      ],
      "predict": [
        "try:\n    assert 5 + 2 == 8\n    print(\"Fine\")\nexcept AssertionError:\n    print(\"Check again\")",
        "Check again",
        "The sum is seven. Follow the failed check to its handler."
      ],
      "job": "Write `check_bill(actual)` with `assert`. For a box costing 650 cents, accept exactly 650 and otherwise let `AssertionError` reach the lab. A successful check needs no return line. Python then returns `None`.",
      "starter": "def check_bill(actual):\n    assert actual > 0",
      "hint": "Checking that a price is positive still lets an overcharge through. Compare it with the exact known bill.",
      "checks": [
        {
          "call": "check_bill(650)",
          "want": null
        },
        {
          "call": "check_bill(750)",
          "want": null,
          "raises": "AssertionError"
        },
        {
          "call": "check_bill(649)",
          "want": null,
          "raises": "AssertionError"
        },
        {
          "call": "check_bill(0)",
          "want": null,
          "raises": "AssertionError"
        }
      ],
      "uses": [
        "Assert"
      ],
      "reference": "https://docs.python.org/3/reference/simple_stmts.html#the-assert-statement",
      "trap": "Keep assertions in tests. For an input rule that must always protect a real customer, use an explicit decision. Python can run with assertions switched off."
    },
    {
      "key": "table-check",
      "title": "Check a whole set of examples",
      "needs": [
        40,
        43,
        62,
        63
      ],
      "story": "Use one loop to check a delivery rule on both sides of the cutoff.",
      "why": "Every pair contains the purchase amount and the expected fee. The loop unpacks one pair, runs the same question and compares its answer with that pair’s expectation.",
      "everyday": "A driving examiner uses a checklist. Passing the first turn doesn’t let you skip the parking test.",
      "tip": "Write the examples before changing the function. Keep the hand-calculated answers separate from the formula under test.",
      "idea": "One check only covers one order. A table of examples puts each input beside its expected result. Loop over the table to check every promise. A short message after the assertion’s comma can identify the case that failed.",
      "demo": [
        [
          "def fee(n):\n    if n >= 500:\n        return 0\n    return 50",
          "Rule",
          "Orders of 500 cents or more travel free."
        ],
        [
          "cases = [(499, 50), (500, 0), (501, 0)]",
          "Examples",
          "Each pair is one known amount and its expected fee."
        ],
        [
          "for amount, expected in cases:\n    assert fee(amount) == expected, f\"Check {amount}\"",
          "Test all",
          "When a comparison fails, the message after the comma identifies the troublesome amount."
        ],
        [
          "print(\"Passed\", len(cases))",
          "Finish",
          "The last line is reached only if every expectation was true."
        ]
      ],
      "output": "Passed 3",
      "change": [
        "(499, 50), ",
        "",
        "Passed 2",
        "Both remaining examples pass but there’s no longer a check for a purchase below the cutoff."
      ],
      "predict": [
        "cases = [(1, 2), (3, 6)]\nfor n, expected in cases:\n    assert n * 2 == expected\nprint(len(cases))",
        "2",
        "Both comparisons match. Only the final line prints."
      ],
      "job": "Use a `for` loop and `assert` in `check_rows(rows)`. Each pair holds a quantity and its expected cost at 50 cents each. An incorrect pair anywhere should raise `AssertionError`. Return the number of pairs only after all pass.",
      "starter": "def check_rows(rows):\n    for count, expected in rows:\n        assert count * 50 == expected\n        return len(rows)",
      "hint": "A return during the first visit can hide a bad second example. Empty rows should return zero.",
      "checks": [
        {
          "call": "check_rows([(1, 50), (2, 100)])",
          "want": 2
        },
        {
          "call": "check_rows([])",
          "want": 0
        },
        {
          "call": "check_rows([(1, 50), (2, 50)])",
          "want": null,
          "raises": "AssertionError"
        },
        {
          "call": "check_rows([(4, 201)])",
          "want": null,
          "raises": "AssertionError"
        }
      ],
      "uses": [
        "Assert",
        "For"
      ],
      "practice": "Run all three checks. Remove the first pair and its following comma. Run again. Consider which kind of mistake could now slip through.",
      "trap": "A smaller number of passing checks can mean that an important example disappeared."
    },
    {
      "key": "raise-error",
      "title": "Reject an impossible amount",
      "needs": [
        34,
        41,
        54,
        63
      ],
      "story": "Explain a bad request to the calling program.",
      "why": "A negative number is still a number, but it is not a valid order here. Raising ValueError ends that call immediately. The part that asked for the price decides what the person should see.",
      "everyday": "A clerk can flag a damaged order slip for review. Returning a price of zero instead might accidentally give the order away.",
      "tip": "Write a short message that identifies the field and what it needs. The next person should know what to change.",
      "idea": "You’ve caught errors Python raises. You can also signal a problem yourself. `raise ValueError(...)` tells the caller that the value it supplied breaks the rule. Use it for a real input check that must work every time the app runs.",
      "demo": [
        [
          "def cost(n):\n    if n < 1:",
          "Check first",
          "The store needs at least one item before it can sell anything."
        ],
        [
          "        raise ValueError(\"Enter at least one item\")",
          "Signal",
          "Create an error with a message and end this call."
        ],
        [
          "    return n * 50",
          "Valid order",
          "Only a valid quantity reaches the calculation."
        ],
        [
          "try:\n    print(cost(0))\nexcept ValueError as error:\n    print(error)",
          "Tell the customer",
          "The word as stores the exception under the name error. Print shows its message."
        ]
      ],
      "output": "Enter at least one item",
      "change": [
        "cost(0)",
        "cost(3)",
        "150",
        "A valid request gives the price, so the recovery block has no work."
      ],
      "predict": [
        "try:\n    raise ValueError(\"Missing quantity\")\nexcept ValueError as issue:\n    print(issue)",
        "Missing quantity",
        "The handler displays the message carried by the exception."
      ],
      "job": "Write `shipping(amount)`. Negative cents should raise `ValueError` with `Amount must be zero or more`. At 500 cents or above return zero. For smaller valid amounts return 50.",
      "starter": "def shipping(amount):\n    if amount >= 500:\n        return 0\n    return 50",
      "hint": "Reject a negative amount before checking the free-delivery rule. Let the lab catch the error.",
      "checks": [
        {
          "call": "shipping(499)",
          "want": 50
        },
        {
          "call": "shipping(500)",
          "want": 0
        },
        {
          "call": "shipping(0)",
          "want": 50
        },
        {
          "call": "shipping(-1)",
          "want": null,
          "raises": "ValueError",
          "message": "Amount must be zero or more"
        },
        {
          "call": "shipping(999)",
          "want": 0
        }
      ],
      "uses": [
        "Raise"
      ],
      "reference": "https://docs.python.org/3/tutorial/errors.html#raising-exceptions",
      "trap": "Returning an error message would give the caller ordinary text. Raising an error sends the call down a separate path."
    },
    {
      "key": "test-errors",
      "title": "Test an expected failure",
      "needs": [
        52,
        63,
        64,
        65
      ],
      "story": "Check that invalid input really is refused.",
      "why": "The first check compares a value with an answer. The second waits for a particular error inside its indented block. Both succeed here, so the last line runs.",
      "everyday": "A fire alarm should stay quiet during ordinary work and make a sound during a drill. You need to test both behaviors.",
      "tip": "Use the narrowest exception name you expect. An unrelated spelling error should still be reported as a mistake.",
      "idea": "Python’s `unittest` module includes a set of checking tools called `TestCase`. Use `assertEqual` to compare two things. Use `assertRaises` with a `with` block to make sure bad input raises the error you expected. A test can succeed because the program correctly refused a request.",
      "demo": [
        [
          "from unittest import TestCase\ncheck = TestCase()\ncount = \"7\"",
          "Get checks",
          "The parentheses create a checker you can ask to do different jobs."
        ],
        [
          "check.assertEqual(int(count), 7)",
          "Valid input",
          "Give the result first and the expected value second. Success is quiet."
        ],
        [
          "with check.assertRaises(ValueError):\n    int(\"tea\")",
          "Invalid input",
          "The indented conversion must raise ValueError. The checker catches that specific error for you."
        ],
        [
          "print(\"Checked\", count)",
          "Finish",
          "The message confirms Python made it past both checks."
        ]
      ],
      "output": "Checked 7",
      "change": [
        "count = \"7\"",
        "count = \"07\"",
        "Checked 07",
        "The typed text now includes a zero. Converting it still gives seven, so both checks pass. The display shows the original text."
      ],
      "predict": [
        "from unittest import TestCase\ncheck = TestCase()\nwith check.assertRaises(ValueError):\n    int(\"two\")\nprint(\"Handled\")",
        "Handled",
        "The expected error is caught by the checker. What runs next?"
      ],
      "job": "Use `TestCase` in `test_shipping()`. The lab supplies the `shipping` function from the previous lesson. Check with `assertEqual` that `shipping(500)` returns zero and with `assertRaises` that `shipping(-1)` raises `ValueError`. Let a broken version fail the test.",
      "starter": "from unittest import TestCase\n\ndef test_shipping():\n    check = TestCase()\n    check.assertEqual(shipping(500), 0)",
      "hint": "Put only the negative call under the error check. If a faulty version allows a negative amount, your test must notice.",
      "checks": [
        {
          "call": "test_shipping()",
          "want": null,
          "before": "def shipping(n):\n    if n < 0: raise ValueError(\"Amount must be zero or more\")\n    return 0 if n >= 500 else 50",
          "label": "The usual delivery rule should pass your test."
        },
        {
          "call": "test_shipping()",
          "want": null,
          "before": "def shipping(n):\n    if n < 0: raise ValueError(\"Amount must be zero or more\")\n    return 50",
          "raises": "AssertionError",
          "label": "A version charging at exactly 500 must fail your test."
        },
        {
          "call": "test_shipping()",
          "want": null,
          "before": "def shipping(n): return 0",
          "raises": "AssertionError",
          "label": "A version accepting negative amounts must fail your test."
        }
      ],
      "uses": [
        "call:assertEqual",
        "call:assertRaises"
      ],
      "reference": "https://docs.python.org/3/library/unittest.html",
      "trap": "`assertRaises` needs the operation that can fail inside its indented block. If nothing raises the expected error, the test should fail."
    },
    {
      "key": "small-helpers",
      "title": "Give each rule one job",
      "needs": [
        23,
        25,
        46,
        61,
        65
      ],
      "story": "Make a delivery change in one place without rewriting the bill.",
      "why": "First work out the value of the shopping basket. Then use that number to ask about delivery. A change to the delivery policy should only affect the second question.",
      "everyday": "In a shop, a cashier totals the groceries and a dispatcher decides the cost of delivery. Both can explain their own part of the bill.",
      "tip": "Choose names that make the last function read like instructions. If its meaning is clear, you can test its helpers independently.",
      "idea": "Long functions are hard to repair when several decisions are tangled together. Split the work where a separate question has its own answer. Pass that answer into the next function. A name created inside one function is local to that call.",
      "demo": [
        [
          "def fee(value):\n    if value >= 500:\n        return 0\n    return 50",
          "Delivery",
          "This helper knows the delivery policy. It needs only the value of the goods."
        ],
        [
          "def cost(count, price):\n    subtotal = count * price",
          "Basket",
          "The temporary name subtotal lives inside cost."
        ],
        [
          "    return subtotal + fee(subtotal)",
          "Connect",
          "The same subtotal is used for the goods and for the delivery decision."
        ],
        [
          "print(cost(2, 200))",
          "Follow it",
          "Four hundred cents of goods plus fifty cents for delivery."
        ]
      ],
      "output": "450",
      "change": [
        "2, 200",
        "3, 200",
        "600",
        "Adding one item raises the subtotal enough to remove the delivery fee."
      ],
      "predict": [
        "def twice(n):\n    return n * 2\ndef group(size):\n    return twice(size) + 1\nprint(group(3))",
        "7",
        "Work from the inner call out. Then add the extra one."
      ],
      "job": "Complete `total(count, price)`. Use the supplied `shipping` function on the subtotal. An empty basket pays nothing. The lab will also try a different delivery policy so the fee must come from the helper.",
      "starter": "def total(count, price):\n    return count * price + 50",
      "hint": "Keep the first calculation in a local name. The lab provides shipping when it calls your function.",
      "checks": [
        {
          "call": "total(2, 200)",
          "want": 450,
          "before": "def shipping(amount): return 50 if amount < 500 else 0",
          "label": "Below 500 cents delivery costs 50."
        },
        {
          "call": "total(2, 250)",
          "want": 500,
          "before": "def shipping(amount): return 50 if amount < 500 else 0",
          "label": "Delivery is free from 500 cents."
        },
        {
          "call": "total(0, 200)",
          "want": 0,
          "before": "def shipping(amount): raise AssertionError('Do not ship an empty basket.')"
        },
        {
          "call": "total(2, 180)",
          "want": 396,
          "before": "def shipping(amount): return amount // 10",
          "label": "Another store charges a tenth of the subtotal."
        }
      ],
      "uses": [
        "call:shipping"
      ],
      "trap": "The caller decides when to use delivery. Copying a price into both functions makes the next change easy to miss.",
      "reference": "https://docs.python.org/3/tutorial/controlflow.html#defining-functions"
    },
    {
      "key": "own-module",
      "title": "Use a function from another file",
      "needs": [
        49,
        50,
        65,
        67
      ],
      "story": "Give the bill and its tests one shared delivery rule.",
      "why": "The practice program writes a tiny helper file so you can run this example immediately. Import reads that file and makes its function available under its own name. Normally you write the helper directly in its own editor.",
      "everyday": "A shared price book gives the cashier and the dispatcher one place to look. Two copies can disagree after a price change.",
      "tip": "After the first run, open rates.py. To keep edits there, remove the line that writes the example file before running practice.py again.",
      "idea": "A Python file can be a module too. Save the delivery function in a file beside the program that needs it. Use `from` with the file name minus `.py`, then `import` with the name you want. In the challenge, tap each filename to switch between the two files.",
      "demo": [
        [
          "from pathlib import Path\ncode = \"def fee():\\n    return 50\\n\"",
          "File contents",
          "This text holds a small Python function, including the indented line."
        ],
        [
          "Path(\"rates.py\").write_text(code, encoding=\"utf-8\")",
          "Make the file",
          "The helper will appear beside practice.py. The example recreates it each run."
        ],
        [
          "from rates import fee",
          "Bring it in",
          "Python looks for rates.py in the project folder and brings in the function named fee."
        ],
        [
          "print(200 + fee())",
          "Use it",
          "Call the imported function exactly as if you had defined it here."
        ]
      ],
      "output": "250",
      "change": [
        "return 50",
        "return 75",
        "275",
        "Only the helper changed. The bill automatically uses its new answer."
      ],
      "predict": [
        "from pathlib import Path\nPath(\"taxes.py\").write_text(\"rate = 10\")\nfrom taxes import rate\nprint(rate + 5)",
        "15",
        "A module can share a number too. Find the value in the file contents."
      ],
      "job": "Open `rates.py` and fix `shipping` so delivery costs 50 below 500 cents and zero from exactly 500. In `challenge.py` import `shipping` from `rates`. Have `total(amount)` add the fee to the amount. Run tests checks both files together.",
      "starter": "def total(amount):\n    return amount",
      "hint": "First fix the boundary in rates.py. Then return to challenge.py to bring in the rule. Leave the .py off the import.",
      "checks": [
        {
          "call": "total(200)",
          "want": 250,
          "verify": "import rates\nassert rates.shipping(200)==50 and rates.shipping(500)==0, \"Check the cutoff in rates.py.\""
        },
        {
          "call": "total(500)",
          "want": 500
        },
        {
          "call": "total(900)",
          "want": 900
        },
        {
          "call": "total(499)",
          "want": 549
        }
      ],
      "uses": [
        "ImportFrom",
        "call:shipping"
      ],
      "extras": {
        "rates.py": "def shipping(amount):\n    if amount > 500:\n        return 0\n    return 50"
      },
      "reference": "https://docs.python.org/3/tutorial/modules.html",
      "trap": "Leave the file extension on the saved file. Remove it in the import statement. No copy of the helper belongs in challenge.py."
    },
    {
      "key": "entry-point",
      "title": "Keep imports quiet",
      "needs": [
        17,
        23,
        68
      ],
      "story": "Run a demonstration when you launch a file and keep it quiet when a test imports it.",
      "why": "Python sets the special name `__name__` to `\"__main__\"` for the file it starts. A file loaded by import gets its module name instead. Keeping the call inside the decision makes the demonstration run only in the first situation.",
      "everyday": "Opening a recipe book shouldn’t start the oven. You want to be able to read a recipe before choosing to cook it.",
      "tip": "Keep your main function short. It should be easy to see which work starts when you launch the file.",
      "idea": "A program can be run directly or borrowed by another program. Importing a file runs its top-level instructions, including stray print calls. Put the work you want to start deliberately inside a function. Ask Python how the file was opened before calling it.",
      "demo": [
        [
          "def fee():\n    return 50",
          "Shared rule",
          "Any program can use this function."
        ],
        [
          "def main():\n    print(\"Fee\", fee())",
          "Demonstration",
          "This function describes what to show when you run the file yourself."
        ],
        [
          "if __name__ == \"__main__\":",
          "Check how it started",
          "There are two underscores on each side of name and main. Compare the value Python supplied with the text in quotes."
        ],
        [
          "    main()",
          "Start",
          "Only a direct launch runs this indented call."
        ]
      ],
      "output": "Fee 50",
      "change": [
        "\"Fee\", fee()",
        "\"Delivery\", fee()",
        "Delivery 50",
        "The demonstration changed while the reusable fee function stayed the same."
      ],
      "predict": [
        "from pathlib import Path\ncode = 'if __name__ == \"__main__\":\\n    print(\"Started\")'\nPath(\"helper.py\").write_text(code)\nimport helper\nprint(\"Ready\")",
        "Ready",
        "The imported file has the name helper, so its demonstration stays quiet."
      ],
      "job": "Repair `bill.py`. Keep `amount(n)` returning n times 50. Make `main()` display `Total 150` by calling `amount(3)`. Run it only on direct launch. The lab also imports the file and checks for unwanted output.",
      "starter": "def amount(n):\n    return n * 50\n\ndef main():\n    print(\"Total\", amount(3))\n\nmain()",
      "hint": "Line up the decision with the function definitions. Indent the call that actually starts the program.",
      "checks": [
        {
          "want": "Total 150",
          "label": "The lab starts bill.py directly."
        },
        {
          "want": "Total 150",
          "label": "Another program imports bill.py and uses amount.",
          "verify": "import contextlib, io\nbuffer=io.StringIO()\nwith contextlib.redirect_stdout(buffer):\n    import bill\nassert not buffer.getvalue(), \"Importing printed something. Check the startup line.\"\nassert bill.amount(4)==200 and bill.amount(1)==50"
        }
      ],
      "file": "bill.py",
      "uses": [
        "If",
        "call:amount",
        "call:main"
      ],
      "reference": "https://docs.python.org/3/tutorial/modules.html#executing-modules-as-scripts",
      "trap": "Defining main is safe during import. Calling it starts work. The placement of the call makes the difference."
    },
    {
      "key": "repeat-until",
      "title": "Know when to stop trying",
      "needs": [
        17,
        26,
        30,
        34,
        61
      ],
      "story": "Try a reading again without getting stuck forever.",
      "why": "The count starts at three. Each pass prints what’s left and subtracts one. The next check after printing one finds zero, so Python goes to the line outside the loop.",
      "everyday": "Think of a vending machine that allows three tries before returning your coins. The person needs a way out even if the reader never works.",
      "tip": "Read your condition out loud. Point to the line that can make it false. Use Stop if a loop keeps running.",
      "idea": "A `for` loop is handy when you already have the things to visit. A `while` loop checks a condition before every turn. It helps when the number of tries depends on what happens. Give it a limit and make sure each try brings you closer to stopping.",
      "demo": [
        [
          "remaining = 3",
          "Allowance",
          "There are at most three attempts."
        ],
        [
          "while 1 <= remaining:",
          "Include the last try",
          "Read this as “one is less than or equal to the number left.” It lets the last try through. Turn it around and remaining >= 1 means the same thing."
        ],
        [
          "    print(remaining)\n    remaining = remaining - 1",
          "Make progress",
          "Both lines repeat. Each turn spends one attempt."
        ],
        [
          "print(\"Stop\")",
          "Done",
          "At zero, skip the indented block and continue here."
        ]
      ],
      "output": "3\n2\n1\nStop",
      "change": [
        "remaining = 3",
        "remaining = 0",
        "Stop",
        "The condition can be false right at the start. The final line still runs."
      ],
      "predict": [
        "tries = 1\nwhile tries < 3:\n    print(tries)\n    tries = tries + 1\nprint(tries)",
        "1\n2\n3",
        "The loop prints two numbers. The unindented line prints the final count."
      ],
      "job": "Use a `while` loop in `tries(limit)`. Return a list of attempt numbers starting at 1 and ending at the limit, including the last attempt. Return `[]` for a limit below one.",
      "starter": "def tries(limit):\n    used = 1\n    result = []\n    while used < limit:\n        result.append(used)\n        used = used + 1\n    return result",
      "hint": "Test a limit of one. Should the current condition admit the first attempt?",
      "checks": [
        {
          "call": "tries(3)",
          "want": [
            1,
            2,
            3
          ]
        },
        {
          "call": "tries(1)",
          "want": [
            1
          ]
        },
        {
          "call": "tries(0)",
          "want": []
        },
        {
          "call": "tries(-1)",
          "want": []
        },
        {
          "call": "tries(5)",
          "want": [
            1,
            2,
            3,
            4,
            5
          ]
        }
      ],
      "uses": [
        "While"
      ],
      "trap": "`<` leaves out a tie. `<=` means less than or equal to, so the final allowed attempt gets a turn.",
      "reference": "https://docs.python.org/3/reference/compound_stmts.html#the-while-statement"
    },
    {
      "key": "locate-row",
      "title": "Point to the broken row",
      "needs": [
        20,
        26,
        40,
        54,
        70
      ],
      "story": "Tell someone exactly where a file needs fixing.",
      "why": "The first order is on line two because the heading takes line one. The counter from enumerate keeps moving even when a blank line is skipped. Reaching the end marker stops the search completely.",
      "everyday": "Imagine a clerk circling a problem on page four. Skipping a blank page in the middle doesn’t change the page number printed on the fourth page.",
      "tip": "Give someone a line number they can see. If the file has a heading, decide whether to start counting at one or two.",
      "idea": "A useful error report points to a line. `enumerate` gives you a running number alongside each item. Sometimes you need to skip one line with `continue`. Sometimes you’ve reached an end marker and should stop the whole loop with `break`. Both leave earlier results alone.",
      "demo": [
        [
          "rows = [\"Tea\", \"\", \"Pie\", \"END\", \"Milk\"]",
          "Orders",
          "The list starts just after the heading. Anything after END is outside this report."
        ],
        [
          "for line, item in enumerate(rows, 2):",
          "Count",
          "Unpack a number and an item on every turn. The second argument starts numbering at two."
        ],
        [
          "    if item == \"\":\n        continue",
          "Skip one",
          "Continue moves straight to the next visit."
        ],
        [
          "    if item == \"END\":\n        break",
          "Finish early",
          "Break leaves the loop altogether. The remaining items are never visited."
        ],
        [
          "    print(line, item)",
          "Point",
          "Only real orders above the marker reach this line."
        ]
      ],
      "output": "2 Tea\n4 Pie",
      "change": [
        "enumerate(rows, 2)",
        "enumerate(rows, 1)",
        "1 Tea\n3 Pie",
        "Starting one line earlier shifts every number, even though the same items were read."
      ],
      "predict": [
        "for n, item in enumerate([\"\", \"A\", \"END\", \"B\"], 1):\n    if item == \"\":\n        continue\n    if item == \"END\":\n        break\n    print(n, item)",
        "2 A",
        "The blank takes a number. The end marker prevents any further display."
      ],
      "job": "Write `bad_rows(rows)` with `enumerate`. The heading is already removed. The first value is on line 2. Ignore empty strings with `continue`, stop at `END` with `break`, and return the original line numbers of every other value that fails `isdecimal()`.",
      "starter": "def bad_rows(rows):\n    problems = []\n    for line, item in enumerate(rows, 2):\n        if not item.isdecimal():\n            problems.append(line)\n    return problems",
      "hint": "Handle the blank and the end marker before the digit check. Count their places even though you never report them.",
      "checks": [
        {
          "call": "bad_rows([\"3\", \"\", \"?\", \"END\", \"wrong\"])",
          "want": [
            4
          ]
        },
        {
          "call": "bad_rows([])",
          "want": []
        },
        {
          "call": "bad_rows([\"X\", \"0\", \"2.5\", \"-4\"])",
          "want": [
            2,
            4,
            5
          ]
        },
        {
          "call": "bad_rows([\"END\", \"bad\"])",
          "want": []
        }
      ],
      "uses": [
        "call:enumerate",
        "Continue",
        "Break"
      ],
      "trap": "Counting only the lines you keep shifts every number after a blank. Number the original rows first.",
      "reference": "https://docs.python.org/3/tutorial/controlflow.html#break-and-continue-statements"
    },
    {
      "key": "postage-fix",
      "title": "Fix someone else’s checkout",
      "needs": [
        62,
        63,
        64,
        65,
        66,
        68,
        69
      ],
      "story": "Prove a reported bug is fixed and protect against it coming back.",
      "why": "The old rule charged only purchases strictly below the limit. One visitor had exactly the amount on the sign. Testing the limit and both neighbors makes the intended behavior unambiguous.",
      "everyday": "Imagine checking a repaired lock with its own key and a key that should never open it. The second check protects the part of the lock that was already working.",
      "tip": "First open the test file and describe the promise in numbers. Run it before the repair. Change only the broken decision. Then run both files together again.",
      "idea": "A regression is a mistake that returns after a change. A regression test saves the example that exposed it. Read the customer’s request, write down what should happen, run that check against the old program, then fix the smallest part responsible.",
      "demo": [
        [
          "def discount(value):\n    if value >= 100:\n        return 10\n    return 0",
          "Agreement",
          "This store promises a discount of ten starting at exactly one hundred."
        ],
        [
          "def check_discount():\n    for amount, expected in [(99, 0), (100, 10), (101, 10)]:",
          "Protect both sides",
          "Each pair spells out what a real customer should get."
        ],
        [
          "        assert discount(amount) == expected",
          "Check",
          "Every known case needs to work. The middle pair protects the equality sign."
        ],
        [
          "check_discount()\nprint(\"Discount checked\")",
          "Run",
          "Defining the test alone does nothing. Calling it runs the assertions."
        ]
      ],
      "output": "Discount checked",
      "change": [
        "\"Discount checked\"",
        "discount(100)",
        "10",
        "The same tests run first. Now the final line shows the discount for the customer who exposed the bug."
      ],
      "predict": [
        "def amount(n):\n    if n >= 8:\n        return 0\n    return 5\nfor n in [7, 8, 9]:\n    print(amount(n))",
        "5\n0\n0",
        "Treat eight as the first qualifying order and follow each call."
      ],
      "job": "In `test_fees.py` write `check_fee()` using assertions for 999, 1000 and 1001 cents. Delivery is 80 cents below 1000 and free at 1000 or more. In `fees.py` fix `fee(amount)` and keep its refusal of negative amounts. The lab runs your tests against your repair and three broken versions. Leave both files quiet when imported.",
      "starter": "from fees import fee\n\ndef check_fee():\n    # Add your three checks here.\n    return None",
      "hint": "An exact purchase of 1000 exposed the bug. A version giving everyone free delivery would be broken too.",
      "checks": [
        {
          "call": "check_fee()",
          "want": null,
          "label": "Your tests must pass with the corrected fee function.",
          "verify": "import fees\nassert fees.fee(999)==80 and fees.fee(1000)==0 and fees.fee(1001)==0, \"Check both neighbors and the exact boundary.\""
        },
        {
          "call": "fee(-1)",
          "want": null,
          "raises": "ValueError"
        },
        {
          "call": "fee(230)",
          "want": 80
        },
        {
          "call": "fee(5000)",
          "want": 0
        },
        {
          "call": "check_fee()",
          "want": null,
          "files": {
            "fees.py": "def fee(n): return 80 if n <= 1000 else 0"
          },
          "raises": "AssertionError",
          "label": "Your checks should catch the original mistake at exactly 1000."
        },
        {
          "call": "check_fee()",
          "want": null,
          "files": {
            "fees.py": "def fee(n): return 0"
          },
          "raises": "AssertionError",
          "label": "Your checks should catch free delivery below the limit."
        },
        {
          "call": "check_fee()",
          "want": null,
          "files": {
            "fees.py": "def fee(n): return 80 if n < 1000 or n == 1001 else 0"
          },
          "raises": "AssertionError",
          "label": "Your checks should catch a fee just above the limit."
        }
      ],
      "file": "test_fees.py",
      "uses": [
        "Assert",
        "ImportFrom"
      ],
      "extras": {
        "fees.py": "def fee(amount):\n    if amount < 0:\n        raise ValueError(\"Negative price\")\n    if amount > 1000:\n        return 0\n    return 80"
      },
      "trap": "A test that accepts every answer can stay green even while the store overcharges. Try a version you know is wrong."
    }
  ]
};
