import type { Unit } from "./model.ts";

export const design: Unit = {
  "name": "Build a reservation desk",
  "purpose": "Keep the right facts and rules together while people book, cancel and return.",
  "finish": "Build a desk that prevents double bookings and can reopen its saved schedule.",
  "reference": "https://docs.python.org/3/tutorial/classes.html",
  "lessons": [
    {
      "key": "room-class",
      "title": "Give each room its own record",
      "needs": [
        21,
        25,
        28,
        40,
        88,
        94
      ],
      "story": "Create two rooms that keep their own names and sizes.",
      "why": "`Room` describes what every room needs. Calling it twice creates two different objects. `self` refers to whichever object is being set up right now. A dot lets you read a fact that belongs to one room.",
      "everyday": "A blank registration card has a space for a name and a capacity. Filling out a second copy doesn’t erase the first one.",
      "tip": "Say “this room” whenever you see `self`. Follow one room all the way through before tracing a second one.",
      "idea": "Your room finder used a dictionary for each room. A reservation desk also needs rules about what each room can do. A class describes how to make one kind of thing. Each actual room you create from it is an object, also called an instance. Start by giving each object its own facts.",
      "demo": [
        [
          "class Room:",
          "Describe",
          "Use class and a name. The indented code describes a room. Class names usually start with a capital letter."
        ],
        [
          "    def __init__(self, name, seats):",
          "Set up",
          "Python calls this special function when you create a room. There are two underscores on each side of init. Python supplies self."
        ],
        [
          "        self.name = name\n        self.seats = seats",
          "Remember",
          "The names on the right came from this call. The values on the left belong to this room even after setup ends."
        ],
        [
          "oak = Room(\"Oak\", 8)\nash = Room(\"Ash\", 3)",
          "Make two",
          "Each call supplies a name and a size. No one types a value for self here."
        ],
        [
          "print(oak.name, ash.seats)",
          "Choose facts",
          "Read the name from the first room and the size from the second."
        ]
      ],
      "output": "Oak 3",
      "change": [
        "ash.seats",
        "oak.seats",
        "Oak 8",
        "The printed count now belongs to Oak. The Ash record still has its own value."
      ],
      "predict": [
        "class Desk:\n    def __init__(self, number):\n        self.number = number\na = Desk(1)\nb = Desk(4)\nprint(b.number, a.number)",
        "4 1",
        "Read which object is to the left of each dot."
      ],
      "job": "Create `Hall(name, seats)`. Its `name` and `seats` must belong to each new hall. Fix the starter so creating a second hall leaves the first one intact.",
      "starter": "class Hall:\n    def __init__(self, name, seats):\n        self.name = name\n        seats = seats",
      "hint": "A plain name inside setup disappears when that call ends. Which name should be on the left of the dot?",
      "checks": [
        {
          "call": "Hall(\"Loft\", 7).seats",
          "want": 7
        },
        {
          "call": "Hall(\"West\", 0).name",
          "want": "West"
        },
        {
          "call": "Hall(\"Oak\", 12).seats",
          "want": 12,
          "verify": "a=Hall(\"A\",3)\nb=Hall(\"B\",6)\nassert [a.name,a.seats,b.name,b.seats]==[\"A\",3,\"B\",6],\"Each hall needs its own facts.\""
        }
      ],
      "uses": [
        "ClassDef"
      ],
      "trap": "The first input written in `__init__` is self. Supply only the other inputs when you create an object."
    },
    {
      "key": "room-method",
      "title": "Ask a room how much space is left",
      "needs": [
        22,
        23,
        25,
        100
      ],
      "story": "Keep the calculation beside the facts it uses.",
      "why": "When you call `hall.free()`, Python supplies hall as self. The method can read both counts using the dot. A new room can use the same method without getting the first room’s numbers.",
      "everyday": "The seat map at a theater already knows the size of that theater. You ask it how many seats are free without telling it its own size every time.",
      "tip": "Read a line such as `hall.free()` as a question. The parentheses mean you want the answer now.",
      "idea": "The desk repeatedly asks the same question about each room. A method is a function defined inside a class. It can use the facts stored on the object that received the request. That keeps the subtraction in one place.",
      "demo": [
        [
          "class Hall:\n    def __init__(self, seats, used):\n        self.seats = seats\n        self.used = used",
          "Facts",
          "Each object remembers its size and the current number of visitors."
        ],
        [
          "    def free(self):",
          "Question",
          "Line this definition up with __init__. It is another method of Hall."
        ],
        [
          "        return self.seats - self.used",
          "Answer",
          "Use this hall’s numbers. Nothing on the hall changes."
        ],
        [
          "hall = Hall(7, 3)\nprint(hall.free())",
          "Ask",
          "The call supplies the hall automatically. Four chairs are still free."
        ]
      ],
      "output": "4",
      "change": [
        "Hall(7, 3)",
        "Hall(7, 7)",
        "0",
        "The same question works when the hall is full."
      ],
      "predict": [
        "class Row:\n    def __init__(self, n):\n        self.n = n\n    def pair(self):\n        return self.n * 2\nprint(Row(4).pair())",
        "8",
        "Make the row with four. Follow the value under self.n."
      ],
      "job": "Add a method `free()` to the supplied `Room` class. Return the number of places left using the room’s `capacity` and `booked` values.",
      "starter": "class Room:\n    def __init__(self, capacity, booked):\n        self.capacity = capacity\n        self.booked = booked\n\n    def free(self):\n        return self.capacity",
      "hint": "Use both facts on self, in the same order you used for the two arguments in lesson 25.",
      "checks": [
        {
          "call": "Room(8, 3).free()",
          "want": 5
        },
        {
          "call": "Room(5, 5).free()",
          "want": 0
        },
        {
          "call": "Room(6, 0).free()",
          "want": 6
        },
        {
          "call": "Room(17, 7).free()",
          "want": 10
        }
      ],
      "trap": "Without the parentheses you have found the method. You still need to call it to calculate the answer."
    },
    {
      "key": "reserve",
      "title": "Make a booking stick",
      "needs": [
        37,
        38,
        48,
        101
      ],
      "story": "Reserve seats once and let the next caller see the change.",
      "why": "The desk has four seats. The first request takes three and leaves one. The second request asks for two, so it fails. The one remaining seat is still available afterward.",
      "everyday": "Imagine crossing seats off a paper chart only after the whole group fits. A rejected request should never leave half the group booked.",
      "tip": "After a failed request, ask how much space is left. An accurate refusal must leave the old count alone.",
      "idea": "A question like `free()` only reads facts. A booking needs to change them. The current facts on an object are called its state. First check the request, then update the count on the object itself. Return a yes or no so the caller knows whether it worked.",
      "demo": [
        [
          "class Section:\n    def __init__(self, left):\n        self.left = left",
          "Start",
          "The row remembers how many seats are available."
        ],
        [
          "    def seat(self, n):\n        if n < 1 or n > self.left:\n            return False",
          "Refuse",
          "Stop before any changes for an invalid size or an order that is too large."
        ],
        [
          "        self.left -= n\n        return True",
          "Reserve",
          "The short form -= subtracts n and stores the new value back in self.left."
        ],
        [
          "section = Section(4)\nprint(section.seat(3))\nprint(section.seat(2))\nprint(section.left)",
          "Use it twice",
          "Both calls use the same row. The second sees the first call’s change."
        ]
      ],
      "output": "True\nFalse\n1",
      "change": [
        "section.seat(2)",
        "section.seat(1)",
        "True\nTrue\n0",
        "The last person fits exactly. Both requests now succeed."
      ],
      "predict": [
        "class Box:\n    def __init__(self):\n        self.left = 6\n    def use(self):\n        self.left -= 2\nb = Box()\nb.use()\nb.use()\nprint(b.left)",
        "2",
        "Both calls act on the same box. Keep its new count after each subtraction."
      ],
      "job": "Complete `Row.take(n)`. Return `False` for less than one or too many, keeping `left` unchanged. Otherwise subtract the size from `left` and return `True`. The lab tries more than one booking on the same row.",
      "starter": "class Row:\n    def __init__(self, left):\n        self.left = left\n    def take(self, n):\n        self.left -= n\n        return True",
      "hint": "Put the refusal before the subtraction. Test the last available seat and the very next request.",
      "checks": [
        {
          "call": "Row(3).take(4)",
          "want": false
        },
        {
          "call": "Row(3).take(3)",
          "want": true,
          "verify": "r=Row(4)\nassert r.take(3) is True and r.left==1\nassert r.take(2) is False and r.left==1,\"A refusal must leave the remaining seats unchanged.\"\nassert r.take(1) is True and r.left==0"
        },
        {
          "call": "Row(5).take(-1)",
          "want": false
        },
        {
          "call": "Row(0).take(0)",
          "want": false
        }
      ],
      "trap": "Changing a temporary name such as `left` leaves `self.left` alone. Store the new count where the next call can find it."
    },
    {
      "key": "guarded-limit",
      "title": "Protect the number of seats left",
      "needs": [
        84,
        100,
        101,
        102
      ],
      "story": "Let people read the remaining seats while requiring every change to go through a booking rule.",
      "idea": "One part of the program needs to see how many seats are left. Only the booking rule should change that number. Encapsulation means keeping a value and the rules for changing it together, with a clear way to read it.",
      "why": "An opening underscore marks `_left` as internal by convention. `@property` lets people read `room.left` by calling a method for them. Leaving out a setter makes direct assignment to that public name fail.",
      "everyday": "A passenger can see the seat counter. The clerk behind the desk updates the count by making or canceling a booking.",
      "tip": "Read the property without parentheses. An underscore tells other programmers what to leave alone. It does not protect secrets.",
      "demo": [
        [
          "class Shelf:\n    def __init__(self, stock):\n        self._stock = stock",
          "Keep a count inside",
          "Each shelf holds its own stock. The leading underscore says the shelf’s methods manage this value."
        ],
        [
          "    @property\n    def stock(self):\n        return self._stock",
          "Offer a read-only view",
          "Put @property directly above the method. Someone outside can now read shelf.stock."
        ],
        [
          "    def take(self):\n        if self._stock > 0:\n            self._stock -= 1",
          "Allow a safe change",
          "The only ordinary way to take an item checks that some are left."
        ],
        [
          "shelf = Shelf(2)\nshelf.take()\nprint(shelf.stock)",
          "Use the public names",
          "Call take to make a change. Read stock to see the result."
        ]
      ],
      "output": "1",
      "change": [
        "Shelf(2)",
        "Shelf(0)",
        "0",
        "An empty shelf stays at zero. The guard inside the method protects the count."
      ],
      "predict": [
        "class Pass:\n    @property\n    def label(self):\n        return \"Guest\"\nprint(Pass().label)",
        "Guest",
        "A property runs its reading method when you access the name."
      ],
      "job": "Make `Row.left` a read-only property backed by `_left`. Keep `take(n)` returning False without a change for nonpositive or oversized groups. On success subtract the group and return True. The lab also tries to assign directly to `row.left`.",
      "starter": "class Row:\n    def __init__(self, left):\n        self.left = left\n\n    def take(self, n):\n        if n < 1 or n > self.left:\n            return False\n        self.left -= n\n        return True",
      "hint": "Store the number under _left and update it there. Put @property above a left method that simply hands it back.",
      "checks": [
        {
          "call": "Row(5).left",
          "want": 5,
          "verify": "row=Row(5)\nassert isinstance(Row.left,property) and row._left==5, \"Use @property for left.\"\ntry: row.left=20\nexcept AttributeError: pass\nelse: raise AssertionError(\"left should be read only.\")\nassert row.take(2) is True and row.left==3\nassert row.take(4) is False and row.left==3"
        },
        {
          "call": "Row(3).take(3)",
          "want": true,
          "verify": "row=Row(3)\nrow.take(3)\nassert row.left==0 and row.take(1) is False"
        },
        {
          "call": "Row(3).take(0)",
          "want": false,
          "verify": "row=Row(4)\nassert row.take(-1) is False and row.left==4"
        }
      ],
      "reference": "https://docs.python.org/3/library/functions.html#property",
      "uses": [
        "ClassDef"
      ],
      "trap": "Assigning to self.left inside a read-only property would fail too. Keep the actual number under the internal name."
    },
    {
      "key": "separate-records",
      "title": "Keep the guest lists separate",
      "needs": [
        32,
        33,
        34,
        100,
        101,
        102,
        103
      ],
      "story": "Prevent a visitor to one room from appearing in another.",
      "why": "A list written directly in the class can be shared by every instance. A list created on self inside setup is made again for each new room. Changing one room then leaves the others alone.",
      "everyday": "Two reception desks need two sign-in sheets. Handing each desk a label pointing to the same piece of paper would mix both lists.",
      "tip": "Create two objects during a test. Change just one and check the untouched one. Testing a single object can miss this problem completely.",
      "idea": "One desk books Max into the Blue room. The Red room suddenly shows Max too. That happens when both rooms share the same changeable list. Create a fresh list for each object inside `__init__` so each room can keep its own visitors.",
      "demo": [
        [
          "class Room:\n    def __init__(self):\n        self.guests = []",
          "New sheet",
          "Python reaches the empty brackets each time you create a room, so each gets a separate list."
        ],
        [
          "blue = Room()\nred = Room()",
          "Two rooms",
          "These names refer to different rooms."
        ],
        [
          "blue.guests.append(\"Max\")",
          "Sign in",
          "The dot gets Blue’s own list. Append adds Max to just that list."
        ],
        [
          "print(red.guests)",
          "Check the other",
          "Red’s list should still be empty."
        ]
      ],
      "output": "[]",
      "change": [
        "print(red.guests)",
        "print(blue.guests)",
        "['Max']",
        "Changing which room you look at reveals where Max signed in."
      ],
      "predict": [
        "class Desk:\n    def __init__(self):\n        self.names = []\na = Desk()\nb = Desk()\na.names.append(\"Jo\")\nprint(len(a.names), len(b.names))",
        "1 0",
        "Count what changed on a, then inspect b separately."
      ],
      "job": "Repair `Session` so every new session has an empty `guests` list of its own. Keep `add(name)` adding one name and returning the number of guests in that session. The lab opens several sessions at once.",
      "starter": "class Session:\n    guests = []\n    def add(self, name):\n        self.guests.append(name)\n        return len(self.guests)",
      "hint": "Which lines run once when the class is defined? Move the empty list into the method that runs for each new session.",
      "checks": [
        {
          "call": "Session().guests",
          "want": [],
          "verify": "a=Session()\nb=Session()\na.add(\"Jo\")\nassert b.guests==[], \"Guest from one session appeared in another.\""
        },
        {
          "call": "Session().add(\"Ali\")",
          "want": 1,
          "verify": "s=Session()\ns.add(\"Max\")\nassert s.add(\"Eva\")==2 and s.guests==[\"Max\",\"Eva\"]"
        }
      ],
      "trap": "Lists can change after they are created. Two names can point to the very same list. A different name alone doesn’t make a new one."
    },
    {
      "key": "typed-record",
      "title": "Describe what a booking needs",
      "needs": [
        25,
        84,
        100,
        103,
        104
      ],
      "story": "Tell the next reader which facts belong on a booking.",
      "why": "The line for guest says the caller should supply text. The line for seats says a whole number. The check in the function still has to enforce the store’s actual rule about positive sizes.",
      "everyday": "A form can say “number of guests” beside an empty box. A person can still write a word there. Someone has to check what was actually entered.",
      "tip": "Read the function heading as a sentence. What information do I supply, and what kind of answer will I receive?",
      "idea": "The desk’s next developer needs to know whether a group size is a number or text. A type hint is a label for that reader and their editor. Write a colon after an input name and an arrow before the expected result. Python still runs your instructions as written.",
      "demo": [
        [
          "def badge(guest: str, seats: int) -> str:",
          "Read the heading",
          "str stands for text and int for a whole number. The arrow means the expected result is text. The last colon begins the body."
        ],
        [
          "    if seats < 1:\n        raise ValueError(\"Choose a seat\")",
          "Enforce",
          "The comparison enforces a positive size. The hint alone would not do that."
        ],
        [
          "    return f\"{guest} x{seats}\"",
          "Answer",
          "The f-string produces the promised text."
        ],
        [
          "print(badge(\"Kim\", 2))",
          "Call",
          "A caller supplies the same two arguments as before."
        ]
      ],
      "output": "Kim x2",
      "change": [
        "\"Kim\", 2",
        "\"Lee\", 1",
        "Lee x1",
        "Names and counts change independently. The result remains text."
      ],
      "predict": [
        "def room_free(n: int) -> bool:\n    return n > 0\nprint(room_free(0))",
        "False",
        "The hint bool describes a yes-or-no result. The comparison makes the decision."
      ],
      "job": "Write `fits(free, people)` with `int` hints on both inputs and `bool` on its result. Return `True` only for a positive group size that fits. `bool` describes True or False.",
      "starter": "def fits(free, people):\n    return people <= free",
      "hint": "Place each input’s label inside the parentheses and the return label after them. Check for zero separately.",
      "checks": [
        {
          "call": "fits(4, 4)",
          "want": true,
          "verify": "import typing\nassert typing.get_type_hints(fits)=={\"free\":int,\"people\":int,\"return\":bool}, \"Check the two input types and the return type.\""
        },
        {
          "call": "fits(3, 4)",
          "want": false
        },
        {
          "call": "fits(3, 0)",
          "want": false
        },
        {
          "call": "fits(0, -1)",
          "want": false
        }
      ],
      "trap": "The arrow describes the result. It does not return one. The body still needs a return line.",
      "reference": "https://docs.python.org/3/tutorial/controlflow.html#function-annotations"
    },
    {
      "key": "typed-choice",
      "title": "Describe several possible answers",
      "needs": [
        39,
        51,
        105
      ],
      "story": "Describe a list of numbers and a result that can be a real slot, including zero, or no slot at all.",
      "idea": "A desk asks for the first available guest. Sometimes the line is empty. Type annotations can describe both what belongs inside a collection and what a caller should be ready to receive when the search fails.",
      "why": "`list[str]` means a list whose members are text. The vertical bar in `str | None` allows two outcomes. When there is nobody to call, return `None` so the caller can handle that case.",
      "everyday": "A reservation sheet expects names on each line. The first entry may also be missing if nobody has booked yet.",
      "tip": "Say the promise aloud. The input is a list of names. The answer is a name or no result. Python still needs the actual empty-list check.",
      "demo": [
        [
          "def next_guest(names: list[str]) -> str | None:",
          "Describe the whole boundary",
          "The square brackets describe the members. The arrow points to the two kinds of answer."
        ],
        [
          "    if names:\n        return names[0]\n    return None",
          "Do both jobs",
          "Reach into the list only when it contains a name. Give an explicit empty answer otherwise."
        ],
        [
          "print(next_guest([\"Jo\"]))\nprint(next_guest([]))",
          "Try both outcomes",
          "One call gives text. The other has no guest to offer."
        ]
      ],
      "output": "Jo\nNone",
      "change": [
        "[\"Jo\"]",
        "[]",
        "None\nNone",
        "Both calls now receive empty lists, so neither can supply a name."
      ],
      "predict": [
        "def first(values: list[int]) -> int | None:\n    if values:\n        return values[0]\n    return None\nprint(first([0]))",
        "0",
        "A list containing zero still has a first member."
      ],
      "job": "Annotate `first_slot(slots)` with `list[int]` for the input and `int | None` for the return. Return the first slot or None for an empty list. Slot zero is a real result.",
      "starter": "def first_slot(slots):\n    return slots[0]",
      "hint": "Test the list itself before taking its first member. Put the two possible return types after the arrow.",
      "checks": [
        {
          "call": "first_slot([3, 7])",
          "want": 3,
          "verify": "from typing import get_type_hints\nassert get_type_hints(first_slot)=={\"slots\":list[int],\"return\":int|None}, \"Describe both the list contents and the missing result.\""
        },
        {
          "call": "first_slot([])",
          "want": null
        },
        {
          "call": "first_slot([0, 8])",
          "want": 0
        },
        {
          "call": "first_slot([12, 4])",
          "want": 12
        }
      ],
      "reference": "https://docs.python.org/3/library/typing.html#typing.Union",
      "uses": [
        "Return"
      ],
      "trap": "An annotation describes a promise. It cannot stop an empty list from raising an error if you index it too soon."
    },
    {
      "key": "booking-card",
      "title": "Make a simple reservation card",
      "needs": [
        100,
        101,
        105,
        106
      ],
      "story": "Create a record with a sensible starting value.",
      "why": "The decorator reads the field names and hints and supplies a setup method. A value after an equals sign becomes the default when a caller leaves that field out.",
      "everyday": "A printed reservation slip can start with one guest already filled in. The host changes the number only for larger groups.",
      "tip": "Keep the required fields first. Place fields with defaults after them. Try creating a record both with and without the optional value.",
      "idea": "A class that mainly keeps facts often repeats the same setup lines. A data class lets you list the facts once. A line starting with `@` above a class is called a decorator. Here `@dataclass` adds the routine work of setting up those facts.",
      "demo": [
        [
          "from dataclasses import dataclass",
          "Bring in help",
          "dataclasses is part of Python. Import the decorator you need."
        ],
        [
          "@dataclass\nclass Booking:",
          "Make a record",
          "The line starting with @ applies to the class directly below it."
        ],
        [
          "    guest: str\n    size: int = 1",
          "Fields",
          "The guest name is required. The size starts at one unless the caller supplies a different value."
        ],
        [
          "a = Booking(\"Kai\")\nb = Booking(\"Ana\", 3)\nprint(a.size, b.size)",
          "Try both",
          "The generated setup takes the values in field order."
        ]
      ],
      "output": "1 3",
      "change": [
        "size: int = 1",
        "size: int = 2",
        "2 3",
        "The default only changes the first booking. Ana’s group gave an explicit size."
      ],
      "predict": [
        "from dataclasses import dataclass\n@dataclass\nclass Tag:\n    room: str\n    seats: int = 4\nprint(Tag(\"Loft\").seats)",
        "4",
        "The caller supplies only a room name. Which size fills the gap?"
      ],
      "job": "Create a data class called `Reservation` with `guest` as required text, `room` as required text and `size` as a whole number defaulting to one. Leave the setup to `@dataclass`.",
      "starter": "from dataclasses import dataclass\n\nclass Reservation:\n    guest: str\n    room: str",
      "hint": "Put the decorator on the class and the optional field after the two required ones.",
      "checks": [
        {
          "call": "Reservation(\"Ben\", \"Oak\").size",
          "want": 1,
          "verify": "import dataclasses,typing\nassert dataclasses.is_dataclass(Reservation), 'Use the data class decorator.'\nassert typing.get_type_hints(Reservation)=={'guest':str,'room':str,'size':int}"
        },
        {
          "call": "Reservation(\"Bea\",\"Red\",4).size",
          "want": 4
        },
        {
          "call": "Reservation(\"Lin\",\"West\").room",
          "want": "West"
        },
        {
          "call": "Reservation(\"Lee\",\"Hall\").guest",
          "want": "Lee"
        }
      ],
      "reference": "https://docs.python.org/3/library/dataclasses.html",
      "trap": "Leaving out the decorator leaves ordinary class labels. Python then has no generated setup for the fields."
    },
    {
      "key": "desk",
      "title": "Put the desk in charge of its rooms",
      "needs": [
        21,
        48,
        100,
        102,
        104,
        107
      ],
      "story": "Send a booking to the right room without copying its rules.",
      "why": "The dictionary connects each room name with a room object. The desk looks up one object and asks it about its seats. Only that room has to know how the count works.",
      "everyday": "A hotel receptionist keeps a list of room numbers and key cards. Looking up a room gives the receptionist the right key without rebuilding the room.",
      "tip": "Trace the two dots separately. The first retrieves a collection from the desk. The second retrieves a fact from the room you found.",
      "idea": "A reception desk has rooms, and each room can answer questions about itself. One object can hold other objects. This arrangement is called composition. Let the desk find the right room and let the room handle its own facts.",
      "demo": [
        [
          "from dataclasses import dataclass\n@dataclass\nclass Room:\n    free: int",
          "Room",
          "Each room holds its own seat count."
        ],
        [
          "class Desk:\n    def __init__(self, rooms):\n        self.rooms = rooms",
          "Desk",
          "The desk receives a dictionary. Its values are Room objects."
        ],
        [
          "    def seats(self, name):\n        room = self.rooms[name]\n        return room.free",
          "Find the right one",
          "Use a label to get one object. The dot now belongs to that room."
        ],
        [
          "desk = Desk({\"A\": Room(3), \"B\": Room(5)})\nprint(desk.seats(\"B\"))",
          "Ask",
          "The second room has five free chairs."
        ]
      ],
      "output": "5",
      "change": [
        "seats(\"B\")",
        "seats(\"A\")",
        "3",
        "Only the room you asked about changed. Each kept its own count."
      ],
      "predict": [
        "from dataclasses import dataclass\n@dataclass\nclass Box:\n    count: int\nboxes = {\"x\": Box(2), \"y\": Box(3)}\nprint(boxes[\"x\"].count)",
        "2",
        "Find the box under x before reading its count."
      ],
      "job": "Complete `Desk.seats(name)`. The desk stores Room objects by name. Return the selected room’s `free` count, including zero. Return `None` for an unknown room. The lab provides `Room` with a `free` field.",
      "starter": "class Desk:\n    def __init__(self, rooms):\n        self.rooms = rooms\n    def seats(self, name):\n        return self.rooms[name]",
      "hint": "Check the name is in the dictionary before asking for a fact on the object.",
      "checks": [
        {
          "call": "Desk({'A': Room(3), 'B': Room(0)}).seats('A')",
          "want": 3,
          "before": "from dataclasses import dataclass\n@dataclass\nclass Room:\n    free: int"
        },
        {
          "call": "Desk({'B': Room(0)}).seats('B')",
          "want": 0,
          "before": "from dataclasses import dataclass\n@dataclass\nclass Room:\n    free: int"
        },
        {
          "call": "Desk({}).seats('A')",
          "want": null,
          "before": "from dataclasses import dataclass\n@dataclass\nclass Room:\n    free: int"
        },
        {
          "call": "Desk({'C': Room(12)}).seats('C')",
          "want": 12,
          "before": "from dataclasses import dataclass\n@dataclass\nclass Room:\n    free: int"
        }
      ],
      "trap": "An unknown room and a real full room are different answers. Keep `None` separate from zero."
    },
    {
      "key": "copy-list",
      "title": "Keep a snapshot of a list",
      "needs": [
        20,
        32,
        34,
        102,
        104,
        108
      ],
      "story": "Give someone a copy of the schedule that won’t change behind their back.",
      "why": "A second name can still point at the original list. A slice creates a separate list of the selected positions. This works for a list of simple names. If the items were rooms, the copies would still point to the same individual rooms.",
      "everyday": "A photograph of today’s noticeboard stays the same when tomorrow’s name is added. Sending someone to look at the live board would show both names.",
      "tip": "Change the original immediately after taking a copy. Check that yesterday’s list still shows yesterday’s names.",
      "idea": "The host needs a snapshot before more bookings arrive. `names[:]` takes a slice that includes the entire list. The new list keeps the old arrangement even when you add to the original. You can also choose just a range of positions.",
      "demo": [
        [
          "names = [\"Kim\", \"Jo\"]",
          "Live list",
          "Two people have booked."
        ],
        [
          "copy = names[:]",
          "Copy",
          "The colon inside brackets means take a slice. Leaving both ends blank takes all the positions."
        ],
        [
          "names.append(\"Ira\")",
          "New booking",
          "Only the live list gets longer."
        ],
        [
          "print(copy)",
          "Compare",
          "The separate list still has the first two names."
        ]
      ],
      "output": "['Kim', 'Jo']",
      "change": [
        "copy = names[:]",
        "copy = names",
        "['Kim', 'Jo', 'Ira']",
        "Without the slice the two names refer to one live list. Both see the new booking."
      ],
      "predict": [
        "people = [\"A\", \"B\", \"C\"]\nold = people[:]\npeople.append(\"D\")\nprint(len(old), len(people))",
        "3 4",
        "Find the point where the copy was made."
      ],
      "job": "Write `snapshot(names)`. Return a separate list with the same names in the same order. The lab will add a visitor to the original and check your result still looks the same.",
      "starter": "def snapshot(names):\n    return names",
      "hint": "A new name is cheap but it still points to the same list. Take all the positions into a different list.",
      "checks": [
        {
          "call": "snapshot([\"Jo\",\"Lee\"])",
          "want": [
            "Jo",
            "Lee"
          ],
          "verify": "items=[\"One\"]\ncopy=snapshot(items)\nitems.append(\"Two\")\nassert copy==[\"One\"], \"A later booking changed your copy.\""
        },
        {
          "call": "snapshot([])",
          "want": []
        },
        {
          "call": "snapshot([\"A\",\"A\"])",
          "want": [
            "A",
            "A"
          ]
        }
      ],
      "trap": "In `names[1:3]`, position one is included and position three is left out. The two positions you get are one and two.",
      "reference": "https://docs.python.org/3/tutorial/introduction.html#lists"
    },
    {
      "key": "slot-range",
      "title": "Choose a block of time",
      "needs": [
        20,
        37,
        49,
        109
      ],
      "story": "Choose the appointments that fall inside a time window.",
      "why": "Start at position one and stop just before position three. That selects positions one and two. The last booking is also easy to reach with a negative position. Minus one means count back one from the end.",
      "everyday": "Think of a booking from nine until eleven. It uses the nine and ten o’clock slots. At eleven the room is available again.",
      "tip": "First write the positions over the list. Put a vertical line before the start and another before the stopping position. Read only what is between the lines.",
      "idea": "A slice can choose part of a list. Write the start before the colon and the stopping position after it. The start belongs to the result. The stop is the first item left out. That makes neighboring bookings fit together without sharing an hour.",
      "demo": [
        [
          "slots = [\"08\", \"09\", \"10\", \"11\"]",
          "Schedule",
          "Position zero is the eight o’clock hour."
        ],
        [
          "print(slots[1:3])",
          "Window",
          "Start at position one. Stop before position three."
        ],
        [
          "print(slots[-1])",
          "Last hour",
          "Minus one reaches the final item even when the list length changes."
        ]
      ],
      "output": "['09', '10']\n11",
      "change": [
        "1:3",
        "1:4",
        "['09', '10', '11']\n11",
        "Moving the stop one place later includes one extra hour."
      ],
      "predict": [
        "print([\"A\", \"B\", \"C\", \"D\"][0:2])",
        "['A', 'B']",
        "Choose positions zero and one. Stop before two."
      ],
      "job": "Use a slice in `window(slots, start, hours)` to return up to `hours` available labels beginning at the nonnegative position `start`. An empty list, a start past the end, or a duration below one gives `[]`. Keep the original list unchanged.",
      "starter": "def window(slots, start, hours):\n    return slots[start:hours]",
      "hint": "The caller gave you a duration. The slice wants a stopping position. What must you add to the starting position?",
      "checks": [
        {
          "call": "window([\"08\",\"09\",\"10\",\"11\"], 1, 2)",
          "want": [
            "09",
            "10"
          ]
        },
        {
          "call": "window([\"A\",\"B\"], 1, 5)",
          "want": [
            "B"
          ]
        },
        {
          "call": "window([], 0, 1)",
          "want": []
        },
        {
          "call": "window([\"A\",\"B\"],0,-1)",
          "want": []
        },
        {
          "call": "window([\"A\"],2,1)",
          "want": []
        }
      ],
      "uses": [
        "Slice"
      ],
      "trap": "A slice can stop beyond the last item and simply give you what fits. A single direct position such as `slots[-1]` raises an error on an empty list.",
      "reference": "https://docs.python.org/3/tutorial/introduction.html#lists"
    },
    {
      "key": "day-span",
      "title": "Count days across a calendar",
      "needs": [
        41,
        45,
        110
      ],
      "story": "Calculate the next visit correctly through leap days, short months and changes of year.",
      "idea": "A guest will return two days after a visit. Adding two to a printed day number can land on February 30. A `date` understands calendars. A `timedelta` describes a stretch of time you can add to it.",
      "why": "`date.fromisoformat` reads year, month and day in order. Adding a duration lets Python cross short months, leap days and year boundaries. `isoformat` turns the result back into easy-to-save text.",
      "everyday": "Move your finger forward two squares on a calendar. If you reach the last square of the month, carry on to the next page.",
      "tip": "Use four digits for the year and two each for month and day. Writing a date in this order keeps 3 April distinct from 4 March.",
      "demo": [
        [
          "from datetime import date, timedelta\nstart = date.fromisoformat(\"2024-02-28\")",
          "Read a calendar date",
          "The year comes first. February in 2024 has an extra day."
        ],
        [
          "visit = start + timedelta(days=1)",
          "Move by one day",
          "The duration says how far to move. Calendar arithmetic works out which month contains the answer."
        ],
        [
          "print(visit.isoformat())",
          "Save a clear answer",
          "Convert the date back to year-month-day text."
        ]
      ],
      "output": "2024-02-29",
      "change": [
        "2024-02-28",
        "2025-02-28",
        "2025-03-01",
        "In 2025 February ends on the 28th. The same one-day move now goes into March."
      ],
      "predict": [
        "from datetime import date, timedelta\nprint(date(2025, 12, 31) + timedelta(days=1))",
        "2026-01-01",
        "Move one day beyond the last date of the year."
      ],
      "job": "Write `return_date(day, days)` using a date and a timedelta. Start from the supplied year-month-day text. Return the date that many days later in the same text format. A negative duration moves backward.",
      "starter": "from datetime import date, timedelta\n\ndef return_date(day, days):\n    return day",
      "hint": "Read day with date.fromisoformat, add timedelta(days=days), then ask the resulting date for its text.",
      "checks": [
        {
          "call": "return_date(\"2024-02-28\", 2)",
          "want": "2024-03-01"
        },
        {
          "call": "return_date(\"2025-12-31\", 1)",
          "want": "2026-01-01"
        },
        {
          "call": "return_date(\"2024-03-01\", -1)",
          "want": "2024-02-29"
        },
        {
          "call": "return_date(\"2026-01-23\", 0)",
          "want": "2026-01-23"
        }
      ],
      "reference": "https://docs.python.org/3/library/datetime.html#date-objects",
      "uses": [
        "call:timedelta",
        "call:fromisoformat"
      ],
      "trap": "The text 2025-02-28 is a label. Turn it into a date before you ask Python to move through the calendar."
    },
    {
      "key": "local-time",
      "title": "Keep the date when the clock rolls over",
      "needs": [
        58,
        110,
        111
      ],
      "story": "Work out the exact date and time a booking finishes, including appointments that cross midnight.",
      "idea": "A booking starts at 11:50 at night and lasts half an hour. A clock by itself cannot tell you which day it ends. A `datetime` keeps a calendar date and a clock reading together.",
      "why": "Read the start as a datetime. Add a duration in minutes and let Python move both the date and the clock. `isoformat` can use a space between the two parts and show just hours and minutes.",
      "everyday": "An overnight ticket shows both the departure and arrival date so someone meeting the bus knows when to turn up.",
      "tip": "This desk uses one local clock with no offset change during the booking. The next lesson handles people looking at different clocks.",
      "demo": [
        [
          "from datetime import datetime, timedelta\nstart = datetime.fromisoformat(\"2025-03-31 23:50\")",
          "One starting point",
          "23 means eleven at night on a 24-hour clock. The date belongs to that clock reading."
        ],
        [
          "end = start + timedelta(minutes=30)",
          "Measure the appointment",
          "Ten minutes reach midnight. The remaining twenty belong to the next day."
        ],
        [
          "print(end.isoformat(sep=\" \", timespec=\"minutes\"))",
          "Show the finish",
          "sep puts a space before the hour. timespec stops the display at minutes."
        ]
      ],
      "output": "2025-04-01 00:20",
      "change": [
        "minutes=30",
        "minutes=5",
        "2025-03-31 23:55",
        "Five minutes finish before midnight. The date stays the same."
      ],
      "predict": [
        "from datetime import datetime, timedelta\nt = datetime(2026, 1, 1, 9, 55)\nprint((t + timedelta(minutes=10)).minute)",
        "5",
        "Ten minutes carry the hour forward. The minute property returns a number."
      ],
      "job": "Write `finish(start, minutes)` for one local clock. Read the text start, add the duration and return the full date, a space and the ending time to the minute. Keep leading zeros.",
      "starter": "from datetime import datetime, timedelta\n\ndef finish(start, minutes):\n    return start",
      "hint": "Add the duration to the whole datetime and ask that result for isoformat with sep and timespec.",
      "checks": [
        {
          "call": "finish(\"2025-12-31 23:45\", 20)",
          "want": "2026-01-01 00:05"
        },
        {
          "call": "finish(\"2024-02-28 09:00\", 1440)",
          "want": "2024-02-29 09:00"
        },
        {
          "call": "finish(\"2025-05-05 14:55\", 30)",
          "want": "2025-05-05 15:25"
        }
      ],
      "reference": "https://docs.python.org/3/library/datetime.html#datetime.datetime.isoformat",
      "uses": [
        "call:timedelta",
        "call:isoformat"
      ],
      "trap": "Saving only 00:20 drops the fact that the appointment ends tomorrow."
    },
    {
      "key": "time-zone",
      "title": "Put two time zones on the same clock",
      "needs": [
        51,
        111,
        112
      ],
      "story": "Compare bookings from different places by converting each supplied time and offset to UTC.",
      "idea": "A local clock reading can describe different moments in different places. An offset says how far that clock is ahead of or behind UTC, the shared reference clock. Convert both bookings to UTC before deciding which happened first.",
      "why": "`+02:00` means the local clock runs two hours ahead of UTC at this instant. `fromisoformat` keeps that offset. `astimezone(timezone.utc)` expresses the same moment on the reference clock, including any date change.",
      "everyday": "Two people watch the same live event. Their invitations show different local hours, yet both need to press play at the same instant.",
      "tip": "Use offsets supplied for the actual date. For future events in a city, use `zoneinfo.ZoneInfo` with current time zone data. A city’s offset can change with daylight saving time.",
      "demo": [
        [
          "from datetime import datetime, timezone\nlocal = datetime.fromisoformat(\"2026-05-05T01:30+02:00\")",
          "Read the offset",
          "The T separates the date and time. The ending says this clock is two hours ahead."
        ],
        [
          "moment = local.astimezone(timezone.utc)",
          "Keep the same instant",
          "Convert to UTC. Moving the clock back two hours takes us into the previous evening."
        ],
        [
          "print(moment.isoformat(timespec=\"minutes\"))",
          "Keep the zone visible",
          "The ending +00:00 makes it clear that the displayed time is in UTC."
        ]
      ],
      "output": "2026-05-04T23:30+00:00",
      "change": [
        "+02:00",
        "-02:00",
        "2026-05-05T03:30+00:00",
        "A clock two hours behind UTC reaches the same instant when the reference clock reads 03:30 that day."
      ],
      "predict": [
        "from datetime import datetime, timezone\nt = datetime.fromisoformat(\"2025-06-01T12:00+03:00\")\nprint(t.astimezone(timezone.utc).hour)",
        "9",
        "The incoming clock is three hours ahead. What hour is it in UTC?"
      ],
      "job": "Write `utc_stamp(text)` for a booking with a supplied offset. Use `astimezone` to return the same instant in UTC. Include the date, T, hours, minutes and `+00:00` as in the example.",
      "starter": "from datetime import datetime, timezone\n\ndef utc_stamp(text):\n    local = datetime.fromisoformat(text)\n    return local.isoformat(timespec=\"minutes\")",
      "hint": "Convert the datetime before formatting it. Let Python handle offsets that include a half hour.",
      "checks": [
        {
          "call": "utc_stamp(\"2026-01-01T00:15+01:00\")",
          "want": "2025-12-31T23:15+00:00"
        },
        {
          "call": "utc_stamp(\"2025-06-03T23:00-04:00\")",
          "want": "2025-06-04T03:00+00:00"
        },
        {
          "call": "utc_stamp(\"2025-06-03T08:15+05:30\")",
          "want": "2025-06-03T02:45+00:00"
        },
        {
          "call": "utc_stamp(\"2025-06-03T02:45+00:00\")",
          "want": "2025-06-03T02:45+00:00"
        }
      ],
      "reference": "https://docs.python.org/3/library/datetime.html#datetime.datetime.astimezone",
      "uses": [
        "call:astimezone"
      ],
      "trap": "Replacing an offset in the text changes what instant the label describes. Converting the moment adjusts the date and clock too."
    },
    {
      "key": "cancel-booking",
      "title": "Cancel the right booking",
      "needs": [
        48,
        55,
        102,
        108,
        110
      ],
      "story": "Free a time slot without erasing someone else’s reservation.",
      "why": "A dictionary keeps one guest under each time. First look at the name. Only a match permits removal. A second cancellation finds nothing to remove, so you can tell the caller it is already gone.",
      "everyday": "At a real front desk you would also check the person’s identity. Here the made-up name is just a way to practice choosing the right entry.",
      "tip": "After removing an entry, read another one. A test should detect a cancellation that accidentally clears the whole desk.",
      "idea": "Giving away an occupied time is a mistake. So is wiping out a whole schedule to cancel one visit. A dictionary’s `pop` method removes one key and hands back its value. Check the record first when a change must happen only for a matching guest.",
      "demo": [
        [
          "book = {\"09\": \"Lee\", \"10\": \"Kim\"}",
          "Before",
          "Each time can hold one name."
        ],
        [
          "if book.get(\"09\") == \"Lee\":",
          "Check",
          "Without an explicit fallback, get gives None for a missing key. This check expects a name."
        ],
        [
          "    removed = book.pop(\"09\")\n    print(removed)",
          "Cancel",
          "The nine o’clock entry disappears. The name it held comes back to you."
        ],
        [
          "print(len(book))",
          "After",
          "The ten o’clock booking remains."
        ]
      ],
      "output": "Lee\n1",
      "change": [
        "== \"Lee\"",
        "== \"Jo\"",
        "2",
        "The guest did not match. No entry was removed, so the only output is the count."
      ],
      "predict": [
        "book = {\"A\": \"Kim\", \"B\": \"Leo\"}\nprint(book.pop(\"B\"))\nprint(\"B\" in book)",
        "Leo\nFalse",
        "Read what pop returns before you check membership."
      ],
      "job": "Write `cancel(book, slot, guest)`. The supplied dictionary maps time strings to names. Remove the slot and return `True` only for a matching name. For a different name or a missing time return `False`. Leave all other entries untouched.",
      "starter": "def cancel(book, slot, guest):\n    if slot in book:\n        book.pop(slot)\n        return True\n    return False",
      "hint": "Knowing a booking exists is only half the check. Compare the stored name before calling pop.",
      "checks": [
        {
          "call": "cancel({\"09\":\"Kim\"}, \"09\", \"Lee\")",
          "want": false,
          "verify": "d={\"09\":\"Kim\",\"10\":\"Ana\"}\nassert not cancel(d,\"09\",\"Lee\") and d=={\"09\":\"Kim\",\"10\":\"Ana\"},\"The other guest lost a reservation.\""
        },
        {
          "call": "cancel({\"09\":\"Lee\"}, \"09\", \"Lee\")",
          "want": true,
          "verify": "d={\"09\":\"Lee\",\"10\":\"Ben\"}\nassert cancel(d,\"09\",\"Lee\") and d=={\"10\":\"Ben\"}\nassert not cancel(d,\"09\",\"Lee\")"
        },
        {
          "call": "cancel({}, \"09\", \"Kim\")",
          "want": false
        }
      ],
      "trap": "`pop` on a missing key can raise KeyError. Look first or supply a fallback value.",
      "reference": "https://docs.python.org/3/library/stdtypes.html#dict.pop"
    },
    {
      "key": "save-schedule",
      "title": "Reopen the same schedule",
      "needs": [
        72,
        73,
        100,
        104,
        114
      ],
      "story": "Rebuild a working desk from saved bookings.",
      "why": "The saved text holds the facts. Calling the class creates a new desk with working methods. Loading the text into that desk restores the facts. Changes to the new desk leave the old one alone.",
      "everyday": "Moving a shop to a different building means carrying over the appointment book. You still need a front desk to take new appointments.",
      "tip": "Test a save by starting a fresh object and asking it a question. Printing the saved text only shows that something was written.",
      "idea": "A custom object contains both information and behavior. A JSON file can store the information. The Python class supplies the behavior when you reopen it. Save the booking dictionary, then load that dictionary into a fresh desk.",
      "demo": [
        [
          "import json\nclass Desk:\n    def __init__(self):\n        self.bookings = {}",
          "A fresh desk",
          "Every desk starts with an independent dictionary."
        ],
        [
          "old = Desk()\nold.bookings[\"10\"] = \"Jo\"",
          "Add a guest",
          "Use a string time so the JSON label keeps its meaning."
        ],
        [
          "text = json.dumps(old.bookings)",
          "Save the facts",
          "Convert just the dictionary to portable text."
        ],
        [
          "new = Desk()\nnew.bookings = json.loads(text)",
          "Rebuild",
          "A new object gets the restored dictionary."
        ],
        [
          "print(new.bookings[\"10\"])",
          "Confirm",
          "Find the guest in the new desk."
        ]
      ],
      "output": "Jo",
      "change": [
        "= \"Jo\"",
        "= \"Ana\"",
        "Ana",
        "The stored name changes, while the method for reading it stays the same."
      ],
      "predict": [
        "import json\nbook = {\"9\":\"Lee\"}\ntext = json.dumps(book)\nbook[\"9\"] = \"Jo\"\nprint(json.loads(text)[\"9\"])",
        "Lee",
        "The text was created before the change."
      ],
      "job": "Complete `Desk.save()` and `Desk.load(text)` in `desk.py`. Save just the `bookings` dictionary as JSON text. Loading valid text should replace the existing bookings. The supplied `reopen` function creates a second desk to test the result.",
      "starter": "import json\n\nclass Desk:\n    def __init__(self):\n        self.bookings = {}\n\n    def save(self):\n        return \"{}\"\n\n    def load(self, text):\n        self.bookings = {}\n\ndef reopen(entries):\n    a = Desk()\n    a.bookings = entries\n    b = Desk()\n    b.load(a.save())\n    return b.bookings",
      "hint": "Think about the direction of each step. Dumps produces text. Loads turns that text back into a dictionary.",
      "checks": [
        {
          "call": "reopen({\"12\":\"Maya\"})",
          "want": {
            "12": "Maya"
          },
          "verify": "import json\nd=Desk()\nd.bookings={\"01\":\"old\"}\nassert json.loads(d.save())==d.bookings\nd.load('{\"02\":\"new\"}')\nassert d.bookings=={\"02\":\"new\"}"
        },
        {
          "call": "reopen({})",
          "want": {}
        },
        {
          "call": "reopen({\"10\":\"Jo\",\"11\":\"Kim\"})",
          "want": {
            "10": "Jo",
            "11": "Kim"
          }
        }
      ],
      "file": "desk.py",
      "uses": [
        "call:dumps",
        "call:loads"
      ],
      "reference": "https://docs.python.org/3/library/json.html",
      "trap": "JSON keeps text labels on dictionary entries. Use time labels like `\"09\"` so the zero survives a round trip."
    },
    {
      "key": "reservation-desk",
      "title": "Build a reservation desk",
      "needs": [
        48,
        55,
        72,
        100,
        102,
        103,
        104,
        114,
        115
      ],
      "story": "Keep one schedule correct through booking, cancellation and reopening.",
      "why": "Make the rules visible in your tests. The first guest gets a slot. A second guest can’t overwrite it. After a save and a reload, the same guest still holds that time until a matching cancellation.",
      "everyday": "Imagine closing the front desk for lunch. Someone else opens it afterward. That person needs an accurate schedule and the same rules about changing it.",
      "tip": "Test a sequence of actions on the same object. Starting a new desk for every question can hide mistakes that only appear after a change.",
      "idea": "You already know how to store a name, refuse a bad change and keep a copy for later. A useful desk must keep all three promises over time. Work through one short story by hand first. Then give each action a method and check the schedule after each one.",
      "demo": [
        [
          "slots = {}",
          "Open",
          "This example follows a single schedule through several changes."
        ],
        [
          "for name in [\"Ana\", \"Lee\"]:\n    if \"10\" in slots:\n        print(\"Taken\")",
          "Second request",
          "Ask about the time before writing a new name."
        ],
        [
          "    else:\n        slots[\"10\"] = name",
          "First request",
          "Only a free time can accept the current name."
        ],
        [
          "print(slots[\"10\"])",
          "Check the promise",
          "The second visitor received a refusal. The first booking survived."
        ]
      ],
      "output": "Taken\nAna",
      "change": [
        "[\"Ana\", \"Lee\"]",
        "[\"Lee\", \"Ana\"]",
        "Taken\nLee",
        "Reversing arrival order changes who holds the time. There is still only one accepted booking."
      ],
      "predict": [
        "import json\nslots = {\"09\":\"Kim\"}\ncopy = json.dumps(slots)\nslots.pop(\"09\")\nprint(\"09\" in slots)\nprint(\"09\" in json.loads(copy))",
        "False\nTrue",
        "The cancellation affects the live dictionary. The saved text still describes its earlier state."
      ],
      "job": "Write a `Desk` class from scratch. A new desk has an empty `bookings` dictionary. `book(slot, guest)` accepts an unused time once and returns a Boolean. `cancel(slot, guest)` removes only that guest’s matching reservation and returns a Boolean. `save()` returns JSON text. `load(text)` replaces the schedule from valid JSON. Times and names are nonempty strings. The lab will close and reopen a desk and try conflicting requests.",
      "starter": "",
      "hint": "Build one method at a time. Check the dictionary after success and after a refusal. Save its contents, start another desk and load the saved text.",
      "checks": [
        {
          "call": "Desk().book(\"09\",\"Kim\")",
          "want": true,
          "verify": "a=Desk()\nb=Desk()\nassert a.book(\"10\",\"Ana\") is True\nassert a.book(\"10\",\"Jo\") is False and a.bookings=={\"10\":\"Ana\"},\"Refuse a second booking without changing the first one.\"\nassert b.bookings=={},\"Another desk must start empty.\""
        },
        {
          "call": "Desk().cancel(\"12\",\"Jo\")",
          "want": false,
          "verify": "a=Desk()\na.book(\"12\",\"Ann\")\na.book(\"13\",\"Lee\")\nassert a.cancel(\"12\",\"Lee\") is False and a.bookings.get(\"12\")==\"Ann\"\nassert a.cancel(\"12\",\"Ann\") is True and a.bookings=={\"13\":\"Lee\"}\nassert a.book(\"12\",\"Lee\") is True"
        },
        {
          "call": "Desk().bookings",
          "want": {},
          "verify": "import json\na=Desk()\na.book(\"09\",\"Kat\")\ntext=a.save()\nassert json.loads(text)=={\"09\":\"Kat\"}\nb=Desk()\nb.book(\"11\",\"Old\")\nb.load(text)\nassert b.bookings=={\"09\":\"Kat\"} and b.book(\"09\",\"Jay\") is False, \"Restore the schedule and keep its booking rule.\"\nassert b.cancel(\"09\",\"Kat\") and a.bookings=={\"09\":\"Kat\"}"
        }
      ],
      "file": "desk.py",
      "trap": "A correct booking message means very little if the previous name got overwritten. Verify what the desk remembers."
    }
  ]
};
