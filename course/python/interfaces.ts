import type { Unit } from "./model.ts";

export const interfaces: Unit = {
  "name": "Change a rule without breaking its callers",
  "purpose": "Let different desks use different prices through one familiar question. Write tests that catch a second charge or a missed discount.",
  "finish": "Test a booking service with a stand-in for a real payment desk and prove the receipt is issued only once.",
  "reference": "https://docs.python.org/3/tutorial/classes.html",
  "lessons": [
    {
      "key": "special-count",
      "title": "Make len work on your own objects",
      "needs": [
        32,
        100,
        101,
        116
      ],
      "story": "Make Python’s normal len function report the current size of a desk you designed.",
      "idea": "A new desk has its own way to store bookings. People using it already understand `len`. A special method is a name Python looks for when you use a familiar operation on an object you made.",
      "why": "When you ask for `len(line)`, Python looks up `__len__` on the class. You decide which count makes sense. Return a nonnegative whole number so ordinary code can use the answer.",
      "everyday": "Every scoreboard shows a score, even if the games behind them count points in different ways. A familiar question can have a different calculation inside.",
      "tip": "Use two underscores on both sides of len inside the class. Outside it, call the usual `len` function. The same naming pattern appears in `__init__`.",
      "demo": [
        [
          "class Line:\n    def __init__(self, names):\n        self.names = names",
          "Store the guests",
          "The line holds a list. Someone using Line should only need to ask how long it is."
        ],
        [
          "    def __len__(self):\n        return len(self.names)",
          "Teach one operation",
          "The inner len measures the stored list. Its result is a whole number."
        ],
        [
          "line = Line([\"Jo\", \"Ari\"])\nprint(len(line))",
          "Use the familiar question",
          "The outer len asks the Line object to supply its count."
        ]
      ],
      "output": "2",
      "change": [
        "[\"Jo\", \"Ari\"]",
        "[]",
        "0",
        "The line still exists. Its list now has zero people."
      ],
      "predict": [
        "class Pair:\n    def __len__(self):\n        return 2\nprint(len(Pair()))",
        "2",
        "Look inside the method that answers the length question."
      ],
      "job": "Add `__len__` to `Desk` so `len(desk)` returns the current number of bookings in its dictionary. The count should change when a booking is added or removed.",
      "starter": "class Desk:\n    def __init__(self, bookings):\n        self.bookings = bookings",
      "hint": "Put the special method at the same indentation as __init__. Ask for the length of the dictionary inside the desk.",
      "checks": [
        {
          "call": "len(Desk({\"09\":\"Jo\",\"10\":\"Jo\"}))",
          "want": 2,
          "verify": "desk=Desk({})\ndesk.bookings[\"12\"]=\"Kim\"\nassert len(desk)==1\ndel desk.bookings[\"12\"]\nassert len(desk)==0, \"Read the current bookings each time.\""
        },
        {
          "call": "len(Desk({}))",
          "want": 0
        },
        {
          "call": "len(Desk({\"08\":\"Al\"}))",
          "want": 1
        }
      ],
      "reference": "https://docs.python.org/3/reference/datamodel.html#object.__len__",
      "uses": [
        "ClassDef"
      ],
      "trap": "Calling len(self) from inside __len__ asks the same question again forever. Ask the stored collection for its length."
    },
    {
      "key": "inherit-rate",
      "title": "Reuse a price rule in a related class",
      "needs": [
        100,
        101,
        102,
        117
      ],
      "story": "Build a premium seat from a regular seat so a change in the base price reaches both.",
      "idea": "A balcony ticket is a regular ticket with one extra charge. Inheritance lets a more specific class reuse the behavior of a more general one. You change only the part that differs.",
      "why": "Putting `Ticket` in parentheses after `Balcony` makes Ticket its parent class. A new method with the same name overrides the old one. `super().price()` asks for the parent’s price before adding the extra charge.",
      "everyday": "Start with the regular meal price and add the cost of a side. When the base price changes, the meal with a side should change too.",
      "tip": "Use inheritance when the new thing really is a kind of the old thing. A room has a schedule, so storing a schedule on a room is usually clearer than making Room inherit from Schedule.",
      "demo": [
        [
          "class Ticket:\n    def price(self):\n        return 10",
          "Define the common price",
          "Every ordinary ticket answers the same price question."
        ],
        [
          "class Balcony(Ticket):\n    def price(self):\n        return super().price() + 3",
          "Specialize it",
          "Parentheses name the parent class. super asks that parent for the starting price. Add only the balcony fee here."
        ],
        [
          "print(Ticket().price(), Balcony().price())",
          "Check both prices",
          "Call the same method on the two kinds of ticket. Only the balcony gets the extra fee."
        ]
      ],
      "output": "10 13",
      "change": [
        "return 10",
        "return 12",
        "12 15",
        "Both prices rise by two. The extra charge still lives in only one place."
      ],
      "predict": [
        "class Base:\n    def price(self):\n        return 8\nclass Child(Base):\n    def price(self):\n        return super().price() - 2\nprint(Child().price())",
        "6",
        "Ask the parent for the original amount, then apply the child’s change."
      ],
      "job": "Make `Premium` inherit from `Seat`. Reuse its starting amount and override `price` to return the parent’s price plus 5 using `super()`. Leave ordinary seats unchanged.",
      "starter": "class Seat:\n    def __init__(self, amount):\n        self.amount = amount\n\n    def price(self):\n        return self.amount\n\nclass Premium:\n    def price(self):\n        return 5",
      "hint": "Name Seat in the class heading. Inherit its setup and ask super for the current price before adding the premium.",
      "checks": [
        {
          "call": "Premium(10).price()",
          "want": 15,
          "verify": "assert issubclass(Premium, Seat) and Seat(10).price()==10\nSeat.price=lambda self:self.amount+3\nassert Premium(10).price()==18, \"Follow changes to the parent price.\""
        },
        {
          "call": "Premium(0).price()",
          "want": 5
        },
        {
          "call": "Premium(21).price()",
          "want": 26
        }
      ],
      "reference": "https://docs.python.org/3/tutorial/classes.html#inheritance",
      "uses": [
        "call:super"
      ],
      "trap": "Calling self.price() inside Premium.price starts the same method again. super().price() goes to the inherited rule."
    },
    {
      "key": "common-rule",
      "title": "Ask different objects the same question",
      "needs": [
        27,
        31,
        101,
        118
      ],
      "story": "Calculate one bill for several kinds of ticket by asking each object for its own price.",
      "idea": "A desk can sell regular tickets, group passes and gift vouchers. Each can answer `price()` in its own way. Polymorphism means one piece of code can ask that same question of different kinds of object.",
      "why": "The loop needs just one promise from each object. It must have a price method that returns a number. Even a new kind of ticket can join in without adding another branch to the loop.",
      "everyday": "At a market you ask every vendor how much you owe. No single cashier has to memorize how each stall calculated its price.",
      "tip": "Try adding an object you did not plan for. If it answers the same question correctly, the loop should already know what to do.",
      "demo": [
        [
          "class Ticket:\n    def price(self):\n        return 8\n\nclass Gift:\n    def price(self):\n        return 0",
          "Two different answers",
          "Each class supplies its own rule. A prepaid gift adds nothing to the bill."
        ],
        [
          "items = [Ticket(), Gift(), Ticket()]\ntotal = 0",
          "Mix them together",
          "A single list can hold several kinds of object."
        ],
        [
          "for item in items:\n    total += item.price()\nprint(total)",
          "One question for each",
          "The object decides which method runs. The loop only adds the answers."
        ]
      ],
      "output": "16",
      "change": [
        "Gift(), Ticket()",
        "Gift(), Gift()",
        "8",
        "One paid ticket became a gift. The loop stayed exactly the same."
      ],
      "predict": [
        "class Adult:\n    def price(self):\n        return 7\nclass Child:\n    def price(self):\n        return 3\nfor guest in [Child(), Adult()]:\n    print(guest.price())",
        "3\n7",
        "Follow the objects in list order. Each one knows its own price."
      ],
      "job": "Finish `bill(items)`. Ask every object for its `price()` once in order and return the sum. An empty basket costs zero. The lab supplies different types, including one that has no fields for you to read.",
      "starter": "def bill(items):\n    total = 0\n    for item in items:\n        total += 10\n    return total",
      "hint": "Replace the fixed price with a call on the current item. Treat every item the same way.",
      "checks": [
        {
          "call": "bill(items)",
          "want": 11,
          "label": "The basket contains these prices in order [8,0,3].",
          "before": "calls=[]\ndef make_fee(n):\n    class Visitor:\n        def price(self):\n            calls.append(n)\n            return n\n    return Visitor()\nitems=[make_fee(n) for n in [8,0,3]]",
          "verify": "assert calls==[8,0,3], \"Ask each item exactly once in basket order.\""
        },
        {
          "call": "bill(items)",
          "want": 0,
          "label": "The basket contains these prices in order [].",
          "before": "calls=[]\ndef make_fee(n):\n    class Visitor:\n        def price(self):\n            calls.append(n)\n            return n\n    return Visitor()\nitems=[make_fee(n) for n in []]",
          "verify": "assert calls==[], \"Ask each item exactly once in basket order.\""
        },
        {
          "call": "bill(items)",
          "want": 24,
          "label": "The basket contains these prices in order [12,12].",
          "before": "calls=[]\ndef make_fee(n):\n    class Visitor:\n        def price(self):\n            calls.append(n)\n            return n\n    return Visitor()\nitems=[make_fee(n) for n in [12,12]]",
          "verify": "assert calls==[12,12], \"Ask each item exactly once in basket order.\""
        },
        {
          "call": "bill(items)",
          "want": 14,
          "label": "The basket contains these prices in order [2,5,7].",
          "before": "calls=[]\ndef make_fee(n):\n    class Visitor:\n        def price(self):\n            calls.append(n)\n            return n\n    return Visitor()\nitems=[make_fee(n) for n in [2,5,7]]",
          "verify": "assert calls==[2,5,7], \"Ask each item exactly once in basket order.\""
        }
      ],
      "reference": "https://docs.python.org/3/tutorial/classes.html#inheritance",
      "uses": [
        "call:price"
      ],
      "trap": "Using item.price without parentheses gives you the method itself. Call it to get the number."
    },
    {
      "key": "abstract-rate",
      "title": "Catch an unfinished class before checkout",
      "needs": [
        103,
        118,
        119
      ],
      "story": "Require every new price rule to supply a working method before the desk can create it.",
      "idea": "A teammate adds a new ticket type and forgets its price rule. An abstract class can list operations every concrete ticket must supply. Python can then stop an unfinished ticket from being created.",
      "why": "Inherit from `ABC` and mark the required method with `@abstractmethod`. A child class that still lacks that method cannot make an instance. Use an ordinary child method when you have a real price to return.",
      "everyday": "A form needs a signature before it can be used. The form tells everyone what is required. Each signer supplies their own signature.",
      "tip": "An abstract class can require a method to exist. You still need tests to prove the number it returns is correct.",
      "demo": [
        [
          "from abc import ABC, abstractmethod\n\nclass Pass(ABC):",
          "Declare a shared requirement",
          "ABC comes from Python’s abstract base class tools."
        ],
        [
          "    @abstractmethod\n    def price(self):\n        pass",
          "Mark the missing rule",
          "The decorator above price says a usable child must provide this rule. The word pass leaves the body empty."
        ],
        [
          "class Day(Pass):\n    def price(self):\n        return 6\n\nprint(Day().price())",
          "Complete one kind",
          "Day implements the required method, so Python can make a Day and ask its price."
        ]
      ],
      "output": "6",
      "change": [
        "return 6",
        "return 9",
        "9",
        "The requirement stays the same. One usable child now quotes a different price."
      ],
      "predict": [
        "from abc import ABC, abstractmethod\nclass Fee(ABC):\n    @abstractmethod\n    def price(self):\n        pass\ntry:\n    Fee()\nexcept TypeError:\n    print(\"Missing rule\")",
        "Missing rule",
        "The parent still has a required method with no concrete implementation. Python refuses to create it."
      ],
      "job": "Make `Rate` an abstract base class with a required `price(self)` method. Create a concrete child `Free(Rate)` whose price is zero. Python must refuse to construct Rate or any child that skips the method.",
      "starter": "from abc import ABC, abstractmethod\n\nclass Rate:\n    def price(self):\n        pass\n\nclass Free(Rate):\n    pass",
      "hint": "Add ABC to the heading, put the decorator above price in Rate and define a real price method in Free.",
      "checks": [
        {
          "call": "Free().price()",
          "want": 0,
          "verify": "import inspect\nassert issubclass(Free,Rate) and inspect.isabstract(Rate) and \"price\" in Rate.__abstractmethods__\nclass Incomplete(Rate): pass\nassert inspect.isabstract(Incomplete)"
        },
        {
          "call": "Rate()",
          "want": null,
          "raises": "TypeError"
        },
        {
          "call": "Free().price()",
          "want": 0,
          "verify": "class Paid(Rate):\n    def price(self): return 9\nassert Paid().price()==9"
        }
      ],
      "reference": "https://docs.python.org/3/library/abc.html",
      "uses": [
        "ClassDef"
      ],
      "trap": "Putting the abstract marker on Free.price would keep that class unfinished too."
    },
    {
      "key": "test-class",
      "title": "Run a whole family of tests",
      "needs": [
        83,
        86,
        93,
        118,
        120
      ],
      "story": "Write one test suite that finds three different errors around the free-delivery cutoff.",
      "idea": "Checking every ticket by hand gets tedious. Python’s `unittest` can find test methods, run each one and report failures. A subtest lets one method check several examples while naming the exact case that broke.",
      "why": "A class inherits the testing tools of `TestCase`. Give methods names starting with `test_` so the runner finds them. Put a `subTest` around each example so later cases still run if one fails.",
      "everyday": "A teacher marks every question on a worksheet even if the first answer is wrong. You want the full list of misunderstandings before making a repair.",
      "tip": "In your own project save tests in a file such as test_fees.py and run `python3 -m unittest` or `py -3 -m unittest` in its folder. The lab supplies the runner.",
      "demo": [
        [
          "import unittest\n\ndef doubled(n):\n    return n * 2",
          "Choose a rule",
          "This rule is small enough to check by hand. Write down two answers you know independently."
        ],
        [
          "class DoubleTests(unittest.TestCase):\n    def test_examples(self):\n        for n, expected in [(2, 4), (3, 6)]:\n            with self.subTest(n=n):\n                self.assertEqual(doubled(n), expected)",
          "Describe the cases",
          "Each pair holds an input and a known answer. The subtest records the input when an answer is wrong."
        ],
        [
          "tests = unittest.defaultTestLoader.loadTestsFromTestCase(DoubleTests)\nreport = tests.run(unittest.TestResult())\nprint(report.wasSuccessful())",
          "Run what Python found",
          "The loader finds methods starting with test. The report answers whether every example passed."
        ]
      ],
      "output": "True",
      "change": [
        "n * 2",
        "n * 3",
        "False",
        "The old expectations stay fixed. They catch the accidental change to tripling."
      ],
      "predict": [
        "import unittest\nclass Check(unittest.TestCase):\n    def test_empty(self):\n        self.assertEqual(len([]), 0)\nprint(unittest.defaultTestLoader.loadTestsFromTestCase(Check).countTestCases())",
        "1",
        "Count the methods beginning with test. The loader finds one."
      ],
      "job": "Write `FeeTests` using `unittest.TestCase`. In a `test_` method loop through 499, 500 and 501 with `self.subTest`. Use `self.assertEqual` to check the supplied `fee(amount)`. It costs 30 below 500 and zero from 500 onward. The lab runs your suite against one correct rule and three broken ones.",
      "starter": "import unittest\n\nclass FeeTests(unittest.TestCase):\n    def test_boundary(self):\n        pass",
      "hint": "Put the three input and answer pairs in a list. Let each subtest call the supplied fee function and compare it with the written answer.",
      "checks": [
        {
          "label": "Your suite must pass for the correct 500-cent policy.",
          "want": "All checks passed",
          "before": "fee=lambda amount: 0 if amount>=500 else 30",
          "verify": "import unittest\nassert issubclass(FeeTests,unittest.TestCase)\nsuite=unittest.defaultTestLoader.loadTestsFromTestCase(FeeTests)\nreport=suite.run(unittest.TestResult())\nassert report.testsRun and not report.errors and not report.skipped, \"Use a discoverable test and check its setup.\"\nresult=\"All checks passed\" if report.wasSuccessful() else \"Caught the mistake\""
        },
        {
          "label": "It must catch a charge at exactly 500.",
          "want": "Caught the mistake",
          "before": "fee=lambda amount: 0 if amount>500 else 30",
          "verify": "import unittest\nassert issubclass(FeeTests,unittest.TestCase)\nsuite=unittest.defaultTestLoader.loadTestsFromTestCase(FeeTests)\nreport=suite.run(unittest.TestResult())\nassert report.testsRun and not report.errors and not report.skipped, \"Use a discoverable test and check its setup.\"\nresult=\"All checks passed\" if report.wasSuccessful() else \"Caught the mistake\""
        },
        {
          "label": "It must catch an early discount at 499.",
          "want": "Caught the mistake",
          "before": "fee=lambda amount: 0 if amount>=499 else 30",
          "verify": "import unittest\nassert issubclass(FeeTests,unittest.TestCase)\nsuite=unittest.defaultTestLoader.loadTestsFromTestCase(FeeTests)\nreport=suite.run(unittest.TestResult())\nassert report.testsRun and not report.errors and not report.skipped, \"Use a discoverable test and check its setup.\"\nresult=\"All checks passed\" if report.wasSuccessful() else \"Caught the mistake\""
        },
        {
          "label": "It must catch a charge at 501.",
          "want": "Caught the mistake",
          "before": "fee=lambda amount: 0 if amount==500 else 30",
          "verify": "import unittest\nassert issubclass(FeeTests,unittest.TestCase)\nsuite=unittest.defaultTestLoader.loadTestsFromTestCase(FeeTests)\nreport=suite.run(unittest.TestResult())\nassert report.testsRun and not report.errors and not report.skipped, \"Use a discoverable test and check its setup.\"\nresult=\"All checks passed\" if report.wasSuccessful() else \"Caught the mistake\""
        }
      ],
      "reference": "https://docs.python.org/3/library/unittest.html#distinguishing-test-iterations-using-subtests",
      "uses": [
        "call:subTest",
        "call:assertEqual"
      ],
      "trap": "Computing expected with the same function you are testing can make a broken program pass every check."
    },
    {
      "key": "test-double",
      "title": "Catch a duplicate without sending a receipt",
      "needs": [
        86,
        119,
        121
      ],
      "story": "Use a stand-in to catch duplicate, missing or misdirected receipts without sending anything.",
      "idea": "Testing a receipt system should never send real messages to guests. A mock is a stand-in that remembers how you used it. You can check how many times something would have happened and which values it received.",
      "why": "`Mock()` makes a callable recorder. Pass it where the real sender would go. `assert_called_once_with` checks both the number of calls and their contents. It raises an assertion error on a duplicate, a missing call or the wrong name.",
      "everyday": "During a rehearsal a stage manager writes down each cue. You can check the order and count without setting off the actual effects.",
      "tip": "Keep the reservation rule real. Replace only the outside action you need to observe. Use invented guest names.",
      "demo": [
        [
          "from unittest.mock import Mock\n\ndef notify(send, guest):\n    send(guest)",
          "Leave a place for a sender",
          "The function receives a tool it can call. This lets a test choose a recorder."
        ],
        [
          "recorder = Mock()\nnotify(recorder, \"Jo\")",
          "Rehearse once",
          "The mock records the call with Jo. No message leaves the program."
        ],
        [
          "recorder.assert_called_once_with(\"Jo\")\nprint(recorder.call_count)",
          "Check the action",
          "The assertion is quiet when the name and count match. call_count shows how many calls were made."
        ]
      ],
      "output": "1",
      "change": [
        "print(recorder.call_count)",
        "notify(recorder, \"Jo\")\nprint(recorder.call_count)",
        "2",
        "The first check passed before a second send happened. Put the assertion after the whole job to catch duplicates."
      ],
      "predict": [
        "from unittest.mock import Mock\nsend = Mock()\nsend(\"Jo\")\nsend(\"Li\")\nprint(send.call_count)",
        "2",
        "Count the calls, regardless of who received them."
      ],
      "job": "Inside `ReceiptTests.test_send`, make a `Mock`, pass it to the supplied `receipt(send, name)` with `\"Ana\"`, then assert it was called exactly once with `\"Ana\"`. The lab tries a good sender and versions that skip, double or misdirect the receipt.",
      "starter": "import unittest\nfrom unittest.mock import Mock\n\nclass ReceiptTests(unittest.TestCase):\n    def test_send(self):\n        pass",
      "hint": "Pass the mock itself as the first argument to receipt. After that call, ask the same mock to check the name and count.",
      "checks": [
        {
          "label": "Check that one receipt reaches the right guest.",
          "want": "Sent once",
          "before": "def receipt(send,name):\n    send(name)",
          "verify": "import unittest\nassert issubclass(ReceiptTests,unittest.TestCase)\nsuite=unittest.defaultTestLoader.loadTestsFromTestCase(ReceiptTests)\nreport=suite.run(unittest.TestResult())\nassert report.testsRun and not report.errors and not report.skipped, \"Check the setup of your receipt test.\"\nresult=\"Sent once\" if report.wasSuccessful() else \"Caught the mistake\""
        },
        {
          "label": "Catch a duplicate receipt.",
          "want": "Caught the mistake",
          "before": "def receipt(send,name):\n    send(name)\n    send(name)",
          "verify": "import unittest\nassert issubclass(ReceiptTests,unittest.TestCase)\nsuite=unittest.defaultTestLoader.loadTestsFromTestCase(ReceiptTests)\nreport=suite.run(unittest.TestResult())\nassert report.testsRun and not report.errors and not report.skipped, \"Check the setup of your receipt test.\"\nresult=\"Sent once\" if report.wasSuccessful() else \"Caught the mistake\""
        },
        {
          "label": "Catch a missing receipt.",
          "want": "Caught the mistake",
          "before": "def receipt(send,name):\n    pass",
          "verify": "import unittest\nassert issubclass(ReceiptTests,unittest.TestCase)\nsuite=unittest.defaultTestLoader.loadTestsFromTestCase(ReceiptTests)\nreport=suite.run(unittest.TestResult())\nassert report.testsRun and not report.errors and not report.skipped, \"Check the setup of your receipt test.\"\nresult=\"Sent once\" if report.wasSuccessful() else \"Caught the mistake\""
        },
        {
          "label": "Catch a receipt for the wrong guest.",
          "want": "Caught the mistake",
          "before": "def receipt(send,name):\n    send('wrong name')",
          "verify": "import unittest\nassert issubclass(ReceiptTests,unittest.TestCase)\nsuite=unittest.defaultTestLoader.loadTestsFromTestCase(ReceiptTests)\nreport=suite.run(unittest.TestResult())\nassert report.testsRun and not report.errors and not report.skipped, \"Check the setup of your receipt test.\"\nresult=\"Sent once\" if report.wasSuccessful() else \"Caught the mistake\""
        }
      ],
      "reference": "https://docs.python.org/3/library/unittest.mock.html#unittest.mock.Mock.assert_called_once_with",
      "uses": [
        "call:Mock",
        "call:receipt",
        "call:assert_called_once_with"
      ],
      "practice": "Run once. Add another `notify(recorder, \"Jo\")` immediately before the print and run again. Now move the assertion below both calls and see how it reports the duplicate.",
      "trap": "Calling the mock yourself in place of the real receipt function only proves that the mock works."
    }
  ]
};
