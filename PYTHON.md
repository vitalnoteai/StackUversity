# Python in StackUversity

Start with a single line of Python. Finish by giving a person a working app, checking what happens when they make a mistake and returning a week later to improve it. Every lesson uses **Learn → Practice → Challenge**. The two parts of Challenge are a prediction and work in the editor.

## What counts as graduating

Pass all 200 lessons. Write complete programs, repair and reorganize unfamiliar code, test failures, measure performance, coordinate work and install real Python packages. Each lesson requires its own challenge.

Choose the job for your own app in lesson 188. You choose the subject, prompt, rules and expected answers. Your app takes a text entry, responds and saves a record. Build the desktop interface in lesson 197. The phone also has a built-in form that uses the same Python rules.

In lesson 199 your release must work from a clean installation. You can use it under **Projects** while waiting. Lesson 200 opens seven days after that pass. Add a preview without changing saved records. Read your guide to another person to check whether the instructions make sense.

## Using the course on a phone

- Tap each part of a worked example. Run it, change one thing, and explain the result before trying the challenge.
- From lesson 25 use **Expand editor** to work on one file, jump to a line, keep long lines whole, or show spaces. Closing the expanded view returns to the same lesson.
- From lesson 42 **Manage practice files** lets you create, rename, import or download small text files. Run code always starts practice.py. A ZIP import shows the affected files and asks for confirmation. Only run code you trust.
- If files change on another device with a lesson open, compare the copies before continuing. You can save both as a ZIP. Select any earlier files you want to keep, then confirm. For offline edits, keep a backup and let one device finish syncing before switching devices.
- Practice and Challenge keep separate drafts. A later task may open a copy of your passed work. Earlier passes remain available. Choose **Profile and progress** to sync and export a backup.
- Use invented data. Practice and app records sync with your account. A phone needs internet for sign-in, the first download of the Python runtime and account sync. Programs run on the device in a temporary Python environment.
- Private releases use small pure Python wheels and the standard library. Download an installed version or its source ZIP in **Projects**. TestPyPI is optional and requires a separate public project. There is no public upload step in this course.

## Working on a computer

Open **Try on a computer** in the relevant Practice lesson. Download the computer ZIP, extract it into a new folder, review the files and follow the included instructions for your system. In Projects, **Save desktop app ZIP** includes your Tkinter window, your rules and the code that saves a separate record on that computer.

The browser runs Python locally. It checks setup commands and uses a pinned [Tomli-W wheel](https://pypi.org/project/tomli-w/1.2.0/) with an offline installer. It runs helper scripts inside the sandbox, processes pool jobs one at a time and previews the Tkinter controls used in the course. For desktop installation, actual concurrent workers and native windows, run the exercises on a computer. See [Pyodide’s desktop limitations](https://pyodide.org/en/stable/usage/wasm-constraints.html).

## Where the 35 skills are taught and challenged

| Skill | Lessons |
| --- | --- |
| Install Python and run it independently | 42, 44, 99 |
| Interpreter and interactive console | 42, 43, 44 |
| Virtual environments | 178, 179, 180 |
| Install and manage third-party packages | 179, 180, 185 |
| Variable scope and namespaces | 26, 41, 89, 130 |
| Mutable and immutable objects | 33, 34, 51, 104 |
| Object references and memory management | 34, 35, 109, 124 |
| Advanced string manipulation | 46, 47, 61, 62 |
| Regular expressions | 53 |
| Tuples and specialized collections | 51, 56, 83 |
| Recursion | 144 |
| Lambda functions | 127, 128 |
| Inheritance | 118, 121 |
| Encapsulation | 103, 116 |
| Polymorphism | 119, 120 |
| Abstract classes | 120 |
| Special methods | 117, 148 |
| Advanced type annotations | 106, 129 |
| Custom iterators | 147, 148, 149 |
| Dates, times and time zones | 111, 112, 113 |
| Decimal precision and rounding | 59, 60 |
| Operating system settings and files | 64, 65, 71 |
| External processes | 97, 98, 178 |
| Command-line arguments | 95, 96, 99 |
| Multithreading | 156, 157, 159 |
| Multiprocessing | 158, 159 |
| Logging | 85 |
| Advanced debugging | 78, 80, 81, 195 |
| Advanced automated testing | 93, 121, 122, 194 |
| Read Python documentation | 46, 47 |
| Organize large multi-file programs | 89, 90, 173, 174, 175, 193 |
| Python coding conventions and best practices | 87, 88, 90 |
| Refactor and maintain existing code | 93, 94, 195, 200 |
| Build standalone programs from scratch | 40, 99, 141, 190, 197, 199 |
| Tkinter graphical interfaces | 137, 138, 139, 140, 141, 197 |

## Course map

Each number links to the lesson definition. The last column points to earlier lessons used in the new work.

### 1–24 · Read and write Python

Follow one instruction at a time, then repair the report for a shift.

| Lesson | Skill | What you will do | Builds on |
| --- | --- | --- | --- |
| [1](course/basics.ts) | Read your first line of Python | Identify the instruction and its result. | Start here |
| [2](course/basics.ts) | Spelling and capital letters | Distinguish Python’s built-in names from the text you want people to read. | 1 |
| [3](course/basics.ts) | When parentheses make a call | Open and close a function call and spot a missing partner. | 2 |
| [4](course/basics.ts) | Quotes turn characters into text | Use a matching pair of straight quotes and recognize phone punctuation. | 3 |
| [5](course/basics.ts) | Put a quote inside a message | Choose an outer quote style that leaves an apostrophe in the output. | 4 |
| [6](course/basics.ts) | Which spaces change the message? | Separate spaces in text from optional spaces in the instruction. | 5 |
| [7](course/basics.ts) | Use a comma to separate values | Give print two arguments and predict the space it supplies. | 6 |
| [8](course/basics.ts) | One instruction per line | Read a short program from top to bottom and produce two lines of output. | 7 |
| [9](course/basics.ts) | What the # sign does | Keep an explanation in the source while the program prints a clean label. | 8 |
| [10](course/basics.ts) | When digits are text | Choose between showing an expression and calculating it. | 9 |
| [11](course/basics.ts) | Pick the right operator | Read +, −, *, / and distinguish groups of items from loose items. | 10 |
| [12](course/basics.ts) | Parentheses for grouping | Distinguish the parentheses that call a function from the pair that changes the math. | 11 |
| [13](course/basics.ts) | Names, underscores and = | Save a value under a name and use the name later. | 12 |
| [14](course/basics.ts) | Keywords, built-ins and your names | Recognize words Python reserves and avoid accidentally replacing built-in tools. | 13 |
| [15](course/basics.ts) | When a space is required | Recognize where removing a space changes two words into one name. | 14 |
| [16](course/basics.ts) | Store with =, compare with == | Choose the right symbol for a statement that asks a yes-or-no question. | 15 |
| [17](course/basics.ts) | Start a decision with if and a colon | Identify the condition and mark where a conditional block begins. | 16 |
| [18](course/basics.ts) | Indentation changes what runs | Move a line into a block and move back out when the block ends. | 17 |
| [19](course/basics.ts) | Align if and else | Write two paths and make sure exactly one message appears. | 18 |
| [20](course/basics.ts) | Square brackets and positions | Choose a value from an ordered list using its position. | 19 |
| [21](course/basics.ts) | Braces, keys and a different colon | Look up a value by its label in a dictionary. | 20 |
| [22](course/basics.ts) | A dot finds a method | Read a method call and know which piece runs first. | 21 |
| [23](course/basics.ts) | Define, call and return | Tell the difference between returning a value and printing it. | 22 |
| [24](course/basics.ts) | Read an error and repair a handoff | Locate a syntax error, fix a name and verify the result on a different shift. | 23 |

### 25–40 · Find somewhere to sit

Turn the count from lesson 24 into a way to find seats for a group.

| Lesson | Skill | What you will do | Builds on |
| --- | --- | --- | --- |
| [25](course/python/seating.ts#L10) | Use the same rule twice | Find the openings on two shifts without rewriting the calculation. | 13, 23, 24 |
| [26](course/python/seating.ts#L87) | Keep one shift’s numbers local | Let two shifts use the same name for different numbers without changing each other’s work. | 13, 23, 25 |
| [27](course/python/seating.ts#L157) | Visit every show | Show how many seats are left at every performance. | 18, 20, 25 |
| [28](course/python/seating.ts#L253) | Keep each room’s numbers together | Give each room its own name, size and seat count. | 21, 27 |
| [29](course/python/seating.ts#L351) | Skip the full rooms | Show people only the rooms they can still enter. | 17, 18, 28 |
| [30](course/python/seating.ts#L489) | Flag numbers that don’t add up | Tell a full room apart from a count that needs checking. | 19, 29 |
| [31](course/python/seating.ts#L626) | Keep a running total | Count how many more visitors can sit anywhere. | 10, 13, 29, 30 |
| [32](course/python/seating.ts#L768) | Keep a list of the matches | Save the names of all open rooms for the next person. | 20, 22, 29, 31 |
| [33](course/python/seating.ts#L912) | Know which values can change | Add a guest to the list in capitals while keeping their original spelling for the greeting. | 13, 20, 22, 32 |
| [34](course/python/seating.ts#L996) | Tell a shared list from a copy | Make tomorrow’s guest list from today’s without changing who is on today’s list. | 20, 32, 33 |
| [35](course/python/seating.ts#L1084) | Let go of work you no longer need | Close a shift and release its place in the desk’s records while a colleague finishes reading its list. | 21, 26, 33, 34 |
| [36](course/python/seating.ts#L1184) | Hand the whole list back | Give another part of your program a list it can use. | 23, 25, 32, 34 |
| [37](course/python/seating.ts#L1275) | Keep a group together | Find rooms where one whole group can sit. | 19, 25, 31, 36 |
| [38](course/python/seating.ts#L1355) | Stop a bad request early | Keep a group size of zero from matching every room. | 23, 37 |
| [39](course/python/seating.ts#L1457) | Stop when you have a match | Recommend the first place that fits, or say there isn’t one. | 36, 37, 38 |
| [40](course/python/seating.ts#L1556) | Build a ride finder | Help a group choose a ride without splitting up. | 25, 26, 28, 32, 36, 37, 38, 39 |

### 41–44 · Take your first program with you

Use a tool that comes with Python, check the interpreter, try ideas in a console and run a file on its own.

| Lesson | Skill | What you will do | Builds on |
| --- | --- | --- | --- |
| [41](course/python/setup.ts#L10) | Borrow a tool that comes with Python | Use Python’s math module to book enough whole vans, including one for a partly filled group. | 11, 22, 25, 40 |
| [42](course/python/setup.ts#L85) | Install Python and check which copy runs | Install Python on a computer, identify the interpreter and read its version from a program. | 16, 19, 22, 41 |
| [43](course/python/setup.ts#L177) | Try a line in the Python console | Try calculations at the prompt and see which lines display an answer and which ones change a saved value. | 13, 25, 42 |
| [44](course/python/setup.ts#L255) | Run a saved Python file on its own | Save and run a complete ride report without relying on anything left in the console. | 7, 23, 25, 41, 42, 43 |

### 45–63 · Take an order

Turn names and quantities people actually type into a fair, readable bill.

| Lesson | Skill | What you will do | Builds on |
| --- | --- | --- | --- |
| [45](course/python/orders.ts#L10) | Recognize the same order | Match an item even when a customer adds spaces or capitals. | 16, 22, 25, 40, 44 |
| [46](course/python/orders.ts#L82) | Read a Python reference entry | Read a method’s required inputs, optional limit and return value, then try the limit on a messy ticket. | 3, 22, 41, 45 |
| [47](course/python/orders.ts#L147) | Clean a label without losing its meaning | Remove exact tags from the ends of a label and match names even when their capitalization differs. | 22, 45, 46 |
| [48](course/python/orders.ts#L220) | Check two rules together | Keep only the items the kitchen can actually make. | 15, 16, 17, 45 |
| [49](course/python/orders.ts#L292) | Separate the item and quantity | Read a short order written on one line. | 20, 22, 45, 48 |
| [50](course/python/orders.ts#L376) | Give each piece a name | Tell the food name and the quantity apart at a glance. | 20, 21, 38, 45, 47, 49 |
| [51](course/python/orders.ts#L453) | Keep a fixed pair of details | Combine a table and ticket number into one fixed key that can identify an order. | 21, 33, 50 |
| [52](course/python/orders.ts#L524) | Turn typed digits into a count | Use a quantity in a calculation without crashing on a word. | 10, 22, 38, 45, 50 |
| [53](course/python/orders.ts#L609) | Check the whole ticket code | Reject malformed ticket numbers by checking the entire pattern of letters and digits. | 16, 41, 48, 52 |
| [54](course/python/orders.ts#L723) | Catch a repeat ticket | Recognize a second copy of the same order. | 32, 48, 52, 53 |
| [55](course/python/orders.ts#L802) | Keep a total for each item | Combine separate orders for the same menu item. | 21, 31, 45, 50, 52 |
| [56](course/python/orders.ts#L892) | Count repeated items with Counter | Turn repeated orders into a tally and get zero for items nobody ordered. | 21, 32, 41, 55 |
| [57](course/python/orders.ts#L974) | Put the menu in order | Show the kitchen a familiar alphabetical list. | 21, 32, 36, 55 |
| [58](course/python/orders.ts#L1057) | Count whole dollars and leftover cents | Turn a price in cents into the two numbers on a receipt. | 11, 12, 31, 55, 56 |
| [59](course/python/orders.ts#L1149) | Keep money exact from the start | Compare two payments with a bill exactly, even when a price like 0.10 arrives as text. | 10, 11, 41, 52, 58 |
| [60](course/python/orders.ts#L1224) | Decide when to round a bill | Apply a shop’s half-cent rule to the total once so separate rounding cannot raise the bill. | 11, 41, 59 |
| [61](course/python/orders.ts#L1297) | Print a price people can read | Show five cents as $0.05 every time. | 7, 13, 58, 60 |
| [62](course/python/orders.ts#L1372) | Put the receipt together | Make one printable receipt out of many separate lines. | 8, 22, 32, 57, 61 |
| [63](course/python/orders.ts#L1442) | Build the checkout | Turn the day’s order slips into an itemized receipt. | 31, 45, 50, 55, 57, 58, 61, 62 |

### 64–77 · Save and reopen a day’s work

Keep the receipt after the program closes, read orders from files and recover from mistakes.

| Lesson | Skill | What you will do | Builds on |
| --- | --- | --- | --- |
| [64](course/python/files.ts#L10) | Point to the right file | Tell Python where a receipt belongs. | 22, 41, 44, 62, 63 |
| [65](course/python/files.ts#L81) | Let each computer choose a folder | Read a folder preference from the running program’s environment and use a sensible default if it is missing. | 21, 41, 44, 64 |
| [66](course/python/files.ts#L152) | Save the receipt | Write text into a file and see the change in your practice folder. | 22, 62, 64 |
| [67](course/python/files.ts#L228) | Read the orders line by line | Make a usable list from a file with blank lines. | 27, 32, 45, 62, 66 |
| [68](course/python/files.ts#L329) | Leave the file closed | Read each order without holding the whole file in memory. | 18, 27, 31, 66, 67 |
| [69](course/python/files.ts#L413) | Add the next entry | Write an order at the end of a log and keep what was already there. | 62, 66, 68 |
| [70](course/python/files.ts#L492) | Handle a missing file | Keep the program useful on its first day. | 24, 38, 66, 67, 68 |
| [71](course/python/files.ts#L579) | Find just the files you need | Search one folder for real table files while skipping notes, lookalike folders and older subfolders. | 29, 32, 57, 64, 66, 70 |
| [72](course/python/files.ts#L667) | Put the order board away | Save a dictionary and get its numbers back tomorrow. | 21, 55, 66, 70 |
| [73](course/python/files.ts#L755) | Protect a damaged order book | Tell a missing file from one that needs repair. | 38, 70, 72 |
| [74](course/python/files.ts#L835) | Read a table with commas | Read the right columns even when an item’s name includes a comma. | 27, 49, 52, 68, 72 |
| [75](course/python/files.ts#L916) | Hand a table to someone else | Create a table a coworker can open without fixing the columns. | 50, 57, 68, 69, 74 |
| [76](course/python/files.ts#L996) | Keep the last good copy | Replace yesterday’s report only after today’s is ready. | 38, 64, 66, 70, 73 |
| [77](course/python/files.ts#L1081) | Build a delivery report | Turn a messy delivery list into totals and a count of rows that need attention. | 45, 52, 55, 70, 71, 72, 74, 75, 76 |

### 78–94 · Find and fix a mistake

Follow a wrong answer back to its cause, write a check that catches it and split the repair across files.

| Lesson | Skill | What you will do | Builds on |
| --- | --- | --- | --- |
| [78](course/python/testing.ts#L10) | Find the first wrong number | Trace a surprising bill back to the line that caused it. | 11, 12, 24, 63, 77 |
| [79](course/python/testing.ts#L77) | Reproduce a complaint | Find the smallest purchase that exposes a delivery mistake. | 16, 19, 37, 78 |
| [80](course/python/testing.ts#L156) | Follow an error through several calls | Read a chain of calls to find the failing helper and the function that sent it the bad value. | 23, 70, 78, 79 |
| [81](course/python/testing.ts#L242) | Pause before the bill goes wrong | Pause a real calculation, inspect the subtotal, and find out exactly when a fee was applied. | 25, 78, 79, 80 |
| [82](course/python/testing.ts#L312) | Make a mistake announce itself | Write a check that fails if a delivery fee comes back. | 16, 70, 78, 79, 80, 81 |
| [83](course/python/testing.ts#L387) | Check a whole set of examples | Use one loop to check a delivery rule on both sides of the cutoff. | 50, 55, 79, 82 |
| [84](course/python/testing.ts#L465) | Reject an impossible amount | Explain a bad request to the calling program. | 38, 52, 70, 82 |
| [85](course/python/testing.ts#L546) | Record useful events while a job runs | Leave a useful record of a completed job and warn the next shift when orders are missing. | 41, 70, 78, 84 |
| [86](course/python/testing.ts#L622) | Test an expected failure | Check that invalid input really is refused. | 68, 82, 83, 84 |
| [87](course/python/testing.ts#L702) | Write code another person can read | Rewrite a cryptic price rule with clear names, units, spacing and one place to change the fee. | 13, 25, 82, 86 |
| [88](course/python/testing.ts#L767) | Give each rule one job | Make a delivery change in one place without rewriting the bill. | 23, 25, 61, 78, 84, 87 |
| [89](course/python/testing.ts#L851) | Use a function from another file | Give the bill and its tests one shared delivery rule. | 26, 41, 64, 66, 84, 88 |
| [90](course/python/testing.ts#L933) | Keep imports quiet | Run a demonstration when you launch a file and keep it quiet when a test imports it. | 17, 23, 89 |
| [91](course/python/testing.ts#L1003) | Know when to stop trying | Try a reading again without getting stuck forever. | 17, 27, 31, 38, 78 |
| [92](course/python/testing.ts#L1095) | Point to the broken row | Tell someone exactly where a file needs fixing. | 20, 27, 50, 70, 91 |
| [93](course/python/testing.ts#L1184) | Fix someone else’s checkout | Prove a reported bug is fixed and protect against it coming back. | 79, 82, 83, 84, 86, 87, 89, 90 |
| [94](course/python/testing.ts#L1297) | Simplify a repair without changing the bill | Reuse your previous fee tests while moving the free-delivery decision into a named helper. | 83, 84, 87, 88, 89, 93 |

### 95–99 · Run a job from the terminal

Send choices to a script, ask another Python program for help and handle a failure.

| Lesson | Skill | What you will do | Builds on |
| --- | --- | --- | --- |
| [95](course/python/tools.ts#L10) | Pass a choice when you start a script | Choose a different input file at launch without changing the program. | 20, 42, 44, 90 |
| [96](course/python/tools.ts#L83) | Give a command named options | Let someone choose a file and an optional numeric limit, then supply a default for them. | 52, 64, 90, 95 |
| [97](course/python/tools.ts#L161) | Start a helper program and read its reply | Start another Python program with one complete name and read back the badge it prints. | 41, 44, 66, 90, 95 |
| [98](course/python/tools.ts#L241) | Tell a helper’s failure from a reply | Check the exit code and use the error message when a helper cannot finish. | 70, 84, 85, 95, 97 |
| [99](course/python/tools.ts#L326) | Build a file report from a blank script | Build a program that runs from the terminal, counts real orders, handles a missing file and stays quiet when imported. | 66, 67, 70, 90, 92, 95, 96, 98 |

### 100–116 · Build a reservation desk

Keep the right facts and rules together while people book, cancel and return.

| Lesson | Skill | What you will do | Builds on |
| --- | --- | --- | --- |
| [100](course/python/design.ts#L10) | Give each room its own record | Create two rooms that keep their own names and sizes. | 21, 25, 28, 40, 88, 94 |
| [101](course/python/design.ts#L88) | Ask a room how much space is left | Keep the calculation beside the facts it uses. | 22, 23, 25, 100 |
| [102](course/python/design.ts#L159) | Make a booking stick | Reserve seats once and let the next caller see the change. | 37, 38, 48, 101 |
| [103](course/python/design.ts#L231) | Protect the number of seats left | Let people read the remaining seats while requiring every change to go through a booking rule. | 84, 100, 101, 102 |
| [104](course/python/design.ts#L305) | Keep the guest lists separate | Prevent a visitor to one room from appearing in another. | 32, 33, 34, 100, 101, 102, 103 |
| [105](course/python/design.ts#L373) | Describe what a booking needs | Tell the next reader which facts belong on a booking. | 25, 84, 100, 103, 104 |
| [106](course/python/design.ts#L447) | Describe several possible answers | Describe a list of numbers and a result that can be a real slot, including zero, or no slot at all. | 39, 51, 105 |
| [107](course/python/design.ts#L517) | Make a simple reservation card | Create a record with a sensible starting value. | 100, 101, 105, 106 |
| [108](course/python/design.ts#L590) | Put the desk in charge of its rooms | Send a booking to the right room without copying its rules. | 21, 48, 100, 102, 104, 107 |
| [109](course/python/design.ts#L667) | Keep a snapshot of a list | Give someone a copy of the schedule that won’t change behind their back. | 20, 32, 34, 102, 104, 108 |
| [110](course/python/design.ts#L744) | Choose a block of time | Choose the appointments that fall inside a time window. | 20, 37, 49, 109 |
| [111](course/python/design.ts#L823) | Count days across a calendar | Calculate the next visit correctly through leap days, short months and changes of year. | 41, 45, 110 |
| [112](course/python/design.ts#L893) | Keep the date when the clock rolls over | Work out the exact date and time a booking finishes, including appointments that cross midnight. | 58, 110, 111 |
| [113](course/python/design.ts#L959) | Put two time zones on the same clock | Compare bookings from different places by converting each supplied time and offset to UTC. | 51, 111, 112 |
| [114](course/python/design.ts#L1028) | Cancel the right booking | Free a time slot without erasing someone else’s reservation. | 48, 55, 102, 108, 110 |
| [115](course/python/design.ts#L1099) | Reopen the same schedule | Rebuild a working desk from saved bookings. | 72, 73, 100, 104, 114 |
| [116](course/python/design.ts#L1184) | Build a reservation desk | Keep one schedule correct through booking, cancellation and reopening. | 48, 55, 72, 100, 102, 103, 104, 114, 115 |

### 117–122 · Change a rule without breaking its callers

Let different desks use different prices through one familiar question. Write tests that catch a second charge or a missed discount.

| Lesson | Skill | What you will do | Builds on |
| --- | --- | --- | --- |
| [117](course/python/interfaces.ts#L10) | Make len work on your own objects | Make Python’s normal len function report the current size of a desk you designed. | 32, 100, 101, 116 |
| [118](course/python/interfaces.ts#L77) | Reuse a price rule in a related class | Build a premium seat from a regular seat so a change in the base price reaches both. | 100, 101, 102, 117 |
| [119](course/python/interfaces.ts#L144) | Ask different objects the same question | Calculate one bill for several kinds of ticket by asking each object for its own price. | 27, 31, 101, 118 |
| [120](course/python/interfaces.ts#L226) | Catch an unfinished class before checkout | Require every new price rule to supply a working method before the desk can create it. | 103, 118, 119 |
| [121](course/python/interfaces.ts#L294) | Run a whole family of tests | Write one test suite that finds three different errors around the free-delivery cutoff. | 83, 86, 93, 118, 120 |
| [122](course/python/interfaces.ts#L374) | Catch a duplicate without sending a receipt | Use a stand-in to catch duplicate, missing or misdirected receipts without sending anything. | 86, 119, 121 |

### 123–136 · Make one program useful to different people

Adapt a reminder service to different audiences by changing one rule or option at a time.

| Lesson | Skill | What you will do | Builds on |
| --- | --- | --- | --- |
| [123](course/python/reuse.ts#L10) | Make an option clear at the call site | Send an ordinary reminder unless the caller asks for a stronger one. | 25, 66, 105, 116 |
| [124](course/python/reuse.ts#L78) | Start each reminder list fresh | Keep yesterday’s names out of today’s reminders. | 39, 104, 123 |
| [125](course/python/reuse.ts#L153) | Pass along a group of names | Accept several guests and a set of named choices in one call. | 50, 55, 62, 123 |
| [126](course/python/reuse.ts#L228) | Let the caller choose a rule | Use one loop to prepare reminders in different styles. | 3, 23, 32, 88, 125 |
| [127](course/python/reuse.ts#L306) | Pass a one-line rule with lambda | Pass a short cleanup rule into an existing function so it can process a whole guest list. | 22, 88, 126 |
| [128](course/python/reuse.ts#L374) | Decide what comes first | Arrange groups by size while keeping the whole booking. | 57, 100, 126, 127 |
| [129](course/python/reuse.ts#L459) | Describe a function another function needs | Describe exactly which function a reminder accepts, then use two different rules with it. | 105, 106, 126, 127, 128 |
| [130](course/python/reuse.ts#L527) | Remember a choice for later | Give each organizer a greeting they can reuse. | 23, 26, 88, 123, 126, 127 |
| [131](course/python/reuse.ts#L597) | Add one behavior to different reminders | Trim a name before different reminder functions use it. | 107, 125, 126, 129, 130 |
| [132](course/python/reuse.ts#L673) | Tell an opt-out from a broken address | Skip someone who declined reminders without hiding unrelated failures. | 70, 84, 100, 118, 131 |
| [133](course/python/reuse.ts#L750) | Clean up after a failure | Mark the desk available again whether a reminder works or fails. | 70, 84, 126, 132 |
| [134](course/python/reuse.ts#L823) | Prepare just the next reminder | Produce a message when someone asks for it. | 27, 32, 68, 126, 133 |
| [135](course/python/reuse.ts#L899) | Make cleanup automatic for everyone | Use one dependable rule for opening and closing a work session. | 68, 131, 133, 134 |
| [136](course/python/reuse.ts#L979) | Build a reusable reminder service | Prepare reminders in the caller’s chosen style and close the session safely. | 45, 92, 124, 126, 132, 133, 134, 135 |

### 137–141 · Give a Python program a screen

Make a Tkinter window, invite a person to type something and let a button run one of your own rules.

| Lesson | Skill | What you will do | Builds on |
| --- | --- | --- | --- |
| [137](course/python/windows.ts#L10) | Open a window and place a label | Create a desktop window, give it a title, put a visible label inside and keep it open. | 41, 44, 90, 101, 136 |
| [138](course/python/windows.ts#L80) | Give someone a place to type | Place a question above an editable box and read the latest name without losing spaces inside it. | 45, 137 |
| [139](course/python/windows.ts#L154) | Make a button run your rule | Make a real button read the current entry and update a label every time someone presses it. | 126, 137, 138 |
| [140](course/python/windows.ts#L234) | Help someone correct a bad entry | Show a helpful message for an empty entry and let the person correct it in the same window. | 45, 70, 84, 139 |
| [141](course/python/windows.ts#L320) | Build a desktop seat counter from scratch | Build an interactive seat counter from a blank Python file, including a working button and a way to recover from mistakes. | 40, 52, 84, 99, 137, 138, 139, 140 |

### 142–155 · Find out what slows a program down

Keep a busy desk responsive as the list grows. Check correctness, memory use and repeated work before changing a solution.

| Lesson | Skill | What you will do | Builds on |
| --- | --- | --- | --- |
| [142](course/python/performance.ts#L10) | Make a repeatable test list | Try the same program with ten names or ten thousand. | 27, 91, 110, 136, 141 |
| [143](course/python/performance.ts#L108) | Build a short list in one expression | Make a list of usable guest names in a single clear pass. | 29, 32, 45, 142 |
| [144](course/python/performance.ts#L181) | Follow a group inside another group | Count guests inside groups of groups and give the function a clear place to stop. | 25, 27, 31, 51, 143 |
| [145](course/python/performance.ts#L256) | Count how much work a search does | Find the price of searching from the start for every guest. | 27, 29, 31, 92, 142 |
| [146](course/python/performance.ts#L334) | Build a lookup once | Answer many questions without reading the whole list each time. | 21, 48, 50, 55, 145 |
| [147](course/python/performance.ts#L409) | Read a source that runs out | Read the next item without assuming you can start again. | 68, 92, 134, 146 |
| [148](course/python/performance.ts#L490) | Build a ticket dispenser that remembers its place | Build a numbered ticket roll that remembers every pull and stays empty after the final number. | 84, 101, 117, 134, 147 |
| [149](course/python/performance.ts#L576) | Add values as they arrive | Total a long report without making another full list. | 31, 68, 134, 143, 147, 148 |
| [150](course/python/performance.ts#L650) | Time just the work you care about | Measure a calculation without timing the setup or display. | 78, 142, 149 |
| [151](course/python/performance.ts#L729) | Repeat a fair comparison | Use several timing runs instead of trusting one lucky result. | 126, 142, 150 |
| [152](course/python/performance.ts#L802) | Find which function keeps working | Find repeated calls before guessing what to optimize. | 82, 126, 145, 151 |
| [153](course/python/performance.ts#L876) | Reuse an expensive answer | Avoid recalculating the same stable answer and know when to forget it. | 107, 126, 131, 146, 152 |
| [154](course/python/performance.ts#L943) | Check the answers before celebrating | Catch a faster version that quietly changes the result. | 82, 83, 126, 146, 151 |
| [155](course/python/performance.ts#L1019) | Repair a slow guest search | Give every guest the same answer while reading the register just once. | 126, 145, 146, 147, 150, 152, 154 |

### 156–171 · Do useful work while waiting

Decide which jobs can share memory, which need separate workers and which can take turns while waiting for answers.

| Lesson | Skill | What you will do | Builds on |
| --- | --- | --- | --- |
| [156](course/python/waiting.ts#L10) | Read independent files with threads | Use two worker threads to read separate files and keep their replies in the right order. | 68, 126, 147, 155 |
| [157](course/python/waiting.ts#L96) | Collect results without a race | Avoid lost updates by letting workers return answers and combining them in one place. | 123, 143, 149, 156 |
| [158](course/python/waiting.ts#L167) | Split heavy calculations across processes | Use separate Python processes for independent calculations and prevent each worker from starting more workers. | 90, 97, 142, 149, 155, 156 |
| [159](course/python/waiting.ts#L249) | Choose the workers for a mixed job | Choose a pool for each job, collect results in order and reject unknown jobs. | 84, 119, 126, 150, 155, 156, 157, 158 |
| [160](course/python/waiting.ts#L339) | Wait for an answer | Ask for a result that won’t be ready immediately. | 23, 88, 126, 134, 155, 159 |
| [161](course/python/waiting.ts#L414) | Keep dependent steps in order | Use the first reply to prepare the next request. | 88, 126, 160 |
| [162](course/python/waiting.ts#L486) | Start a job and come back to it | Let an independent job begin before you need its answer. | 92, 126, 160, 161 |
| [163](course/python/waiting.ts#L559) | Start independent requests together | Ask about several rooms without making each wait for the previous one. | 125, 143, 160, 161, 162 |
| [164](course/python/waiting.ts#L644) | Keep the good replies | Report one unavailable room without throwing away the other replies. | 70, 84, 132, 163 |
| [165](course/python/waiting.ts#L715) | Give a slow request a limit | Stop waiting for a late reply and show an honest status. | 70, 160, 164 |
| [166](course/python/waiting.ts#L787) | Retry only a safe request | Give a temporary connection problem one more chance. | 91, 142, 160, 164, 165 |
| [167](course/python/waiting.ts#L881) | Stop a job you no longer need | Cancel a request and wait for its cleanup before moving on. | 133, 160, 162, 165 |
| [168](course/python/waiting.ts#L958) | Limit how many requests run at once | Let two jobs progress without sending every request at once. | 135, 163, 167 |
| [169](course/python/waiting.ts#L1059) | Share a queue of requests | Let workers pick up waiting jobs in arrival order. | 39, 91, 92, 160, 168 |
| [170](course/python/waiting.ts#L1148) | Finish a group before leaving | Keep related jobs from running after their owner has finished. | 133, 135, 162, 163, 167, 168 |
| [171](course/python/waiting.ts#L1233) | Build a live availability check | Collect answers in order while handling slow or unreachable rooms. | 126, 160, 163, 164, 165, 167, 168, 170 |

### 172–187 · Share a Python package

Take the seat calculation you wrote in lesson 25, give it a name other programs can use, and install it in a clean project.

| Lesson | Skill | What you will do | Builds on |
| --- | --- | --- | --- |
| [172](course/python/packages.ts#L10) | Decide what to share | Let two ticket desks use the same rule without copying it. | 25, 84, 90, 94 |
| [173](course/python/packages.ts#L96) | Import from a folder | Find the right file when two programs have a file called counts.py. | 64, 66, 89, 172 |
| [174](course/python/packages.ts#L184) | Give callers one place to look | Let a desk ask seatkit for an answer without knowing which file does the work. | 90, 172, 173 |
| [175](course/python/packages.ts#L262) | Organize a program across several files | Connect a package, a display module and a starting file so the wording can change without touching the calculation. | 87, 88, 89, 90, 94, 172, 173, 174 |
| [176](course/python/packages.ts#L348) | Write an example Python can check | Show another programmer how to use the rule and catch a wrong example. | 82, 86, 172, 174, 175 |
| [177](course/python/packages.ts#L430) | Read the label on a project | Tell which package you have without running its code. | 64, 72, 174 |
| [178](course/python/packages.ts#L509) | Give a project its own Python environment | Create a separate home for one project’s packages and choose the Python inside it. | 42, 44, 65, 97, 175, 177 |
| [179](course/python/packages.ts#L581) | Install and use an outside package | Install a real external library from a bundled wheel and use it to write a project setting. | 72, 97, 177, 178 |
| [180](course/python/packages.ts#L652) | Record the package version that worked | Check the installed release and write a requirements file another environment can use. | 66, 70, 84, 178, 179 |
| [181](course/python/packages.ts#L726) | Check the Python version first | Warn a person whose copy of Python is too old to use your tool. | 50, 52, 84, 177, 180 |
| [182](course/python/packages.ts#L798) | Build an installable file | Give the next desk one file that an installer can open. | 174, 176, 177, 181 |
| [183](course/python/packages.ts#L882) | Look inside the wheel | Catch a missing piece before anyone else tries your package. | 68, 74, 182 |
| [184](course/python/packages.ts#L973) | Publish a tested copy privately | Stop a broken release from reaching the second desk. | 82, 86, 126, 182, 183 |
| [185](course/python/packages.ts#L1059) | Use the published copy in a fresh project | Prove that a new desk can work without your original folder. | 89, 177, 179, 184 |
| [186](course/python/packages.ts#L1148) | Add a feature without breaking the desk | Answer whether a group will fit while older desks keep using openings. | 37, 174, 182, 184, 185 |
| [187](course/python/packages.ts#L1259) | Open a second ticket desk | Turn the installed package into a short list of rooms that fit a group. | 32, 38, 72, 84, 185, 186 |

### 188–200 · Build an app of your own

Choose a real job small enough for one input box. Write the Python that responds, saves the result and recovers from a mistake. Your own examples become tests.

| Lesson | Skill | What you will do | Builds on |
| --- | --- | --- | --- |
| [188](course/python/graduation.ts#L10) | Choose a job worth doing | Choose who will use your app and what one entry should accomplish. | 72, 116, 141, 175, 187 |
| [189](course/python/graduation.ts#L76) | Walk through two real uses | Write down what your app should say and remember before you code it. | 72, 82, 188 |
| [190](course/python/graduation.ts#L142) | Write the rule from a blank file | Turn what someone types into a reply and a record they can use again. | 52, 55, 88, 102, 188, 189 |
| [191](course/python/graduation.ts#L225) | Keep a mistake from changing the record | Give a person a chance to correct an entry without losing earlier work. | 38, 84, 188, 190 |
| [192](course/python/graduation.ts#L303) | Reopen the last good record | Let someone close the app and find their work when they return. | 72, 73, 76, 191 |
| [193](course/python/graduation.ts#L377) | Connect the button to the whole job | Make one tap read, decide, save and reply in the right order. | 174, 191, 192 |
| [194](course/python/graduation.ts#L462) | Find out if your tests can fail | Make sure your own checks notice a wrong reply or a lost change. | 83, 86, 109, 122, 184, 191, 193 |
| [195](course/python/graduation.ts#L563) | Fix a double submission | Repair another developer’s code when a phone sends the same request twice. | 79, 88, 126, 166, 194 |
| [196](course/python/graduation.ts#L651) | Try something you didn’t code for | Pick a third entry that might expose a bad assumption. | 154, 191, 193, 194, 195 |
| [197](course/python/graduation.ts#L731) | Give your own app a desktop window | Build a Tkinter window around your own app, run three visits and recover from an entry your rule refuses. | 72, 90, 140, 141, 175, 188, 193, 196 |
| [198](course/python/graduation.ts#L823) | Explain your app to another person | Help a new user try the app and a future maintainer trace a mistake. | 176, 188, 196, 197 |
| [199](course/python/graduation.ts#L898) | Release your own working app | Install the program you built and use it from Projects. | 182, 184, 185, 188, 196, 197, 198 |
| [200](course/python/graduation.ts#L993) | Add a preview without losing a change | Return to your own app and let someone see a result before saving it. | 109, 186, 193, 199 |

The [earlier multi-tool curriculum](CURRICULUM.md) is available separately in **Profile and progress → Archived courses**.
