# Python in StackUversity

Start with a single line of Python. Finish by giving a person a working app, checking what happens when they make a mistake and returning a week later to improve it. Every lesson uses **Learn → Practice → Challenge**. The two parts of Challenge are a prediction and work in the editor.

## What counts as graduating

Pass all 144 lessons. That includes writing programs from an empty file, repairing unfamiliar code, testing failure cases, measuring a change, coordinating asynchronous work and installing real Python packages. Reviews and XP help you keep track. They cannot replace a challenge.

Choose the job for your own app in lesson 133. The example projects are for practice. The final app has one text input, a reply and a saved record. You choose the subject, the wording, the rules and the expected answers. The site supplies the form. You write the Python that makes it work.

In lesson 143 your release must work from a clean installation. You can use it under **Projects** while waiting. Lesson 144 opens seven days after that pass. Make a change and keep the original behavior working. The checks establish whether your app meets its examples and the course rules. Read your explanation to another person to check that they understand it.

## Using the course on a phone

- Tap each part of a worked example. Run it, change one thing, and explain the result before trying the challenge.
- From lesson 25 use **Expand editor** to work on one file, jump to a line, keep long lines whole, or show spaces. Closing the expanded view returns to the same lesson.
- From lesson 49 **Manage practice files** lets you create, rename, import or download small text files. Run code always starts practice.py. A ZIP import shows the affected files and asks for confirmation. Only run code you trust.
- If files change on another device with a lesson open, compare the copies before continuing. You can save both as a ZIP. Select any earlier files you want to keep, then confirm. For offline edits, keep a backup and let one device finish syncing before switching devices.
- Practice and Challenge keep separate drafts. A later task may open a copy of your passed work. Earlier passes remain available. Choose **Profile and progress** to sync and export a backup.
- Use invented data. Practice and app records sync with your account. A phone needs internet for sign-in, the first download of the Python runtime and account sync. Programs run on the device in a temporary Python environment.
- Private releases use small pure Python wheels and the standard library. Download an installed version or its source ZIP in **Projects**. TestPyPI is optional and requires a separate public project. There is no public upload step in this course.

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

### 25–36 · Find somewhere to sit

Turn the count from lesson 24 into a way to find seats for a group.

| Lesson | Skill | What you will do | Builds on |
| --- | --- | --- | --- |
| [25](course/python/seating.ts#L10) | Use the same rule twice | Find the openings on two shifts without rewriting the calculation. | 13, 23, 24 |
| [26](course/python/seating.ts#L87) | Visit every show | Show how many seats are left at every performance. | 18, 20, 25 |
| [27](course/python/seating.ts#L183) | Keep each room’s numbers together | Give each room its own name, size and seat count. | 21, 26 |
| [28](course/python/seating.ts#L281) | Skip the full rooms | Show people only the rooms they can still enter. | 17, 18, 27 |
| [29](course/python/seating.ts#L419) | Flag numbers that don’t add up | Tell a full room apart from a count that needs checking. | 19, 28 |
| [30](course/python/seating.ts#L556) | Keep a running total | Count how many more visitors can sit anywhere. | 10, 13, 28, 29 |
| [31](course/python/seating.ts#L698) | Keep a list of the matches | Save the names of all open rooms for the next person. | 20, 22, 28, 30 |
| [32](course/python/seating.ts#L842) | Hand the whole list back | Give another part of your program a list it can use. | 23, 25, 31 |
| [33](course/python/seating.ts#L932) | Keep a group together | Find rooms where one whole group can sit. | 19, 25, 30, 32 |
| [34](course/python/seating.ts#L1012) | Stop a bad request early | Keep a group size of zero from matching every room. | 23, 33 |
| [35](course/python/seating.ts#L1114) | Stop when you have a match | Recommend the first place that fits, or say there isn’t one. | 32, 33, 34 |
| [36](course/python/seating.ts#L1213) | Build a ride finder | Help a group choose a ride without splitting up. | 25, 27, 31, 32, 33, 34, 35 |

### 37–48 · Take an order

Turn names and quantities people actually type into a fair, readable bill.

| Lesson | Skill | What you will do | Builds on |
| --- | --- | --- | --- |
| [37](course/python/orders.ts#L10) | Recognize the same order | Match an item even when a customer adds spaces or capitals. | 16, 22, 25, 36 |
| [38](course/python/orders.ts#L81) | Check two rules together | Keep only the items the kitchen can actually make. | 15, 16, 17, 37 |
| [39](course/python/orders.ts#L153) | Separate the item and quantity | Read a short order written on one line. | 20, 22, 37, 38 |
| [40](course/python/orders.ts#L237) | Give each piece a name | Tell the food name and the quantity apart at a glance. | 20, 21, 34, 37, 39 |
| [41](course/python/orders.ts#L313) | Turn typed digits into a count | Use a quantity in a calculation without crashing on a word. | 10, 22, 34, 37, 40 |
| [42](course/python/orders.ts#L398) | Catch a repeat ticket | Recognize a second copy of the same order. | 31, 38, 41 |
| [43](course/python/orders.ts#L476) | Keep a total for each item | Combine separate orders for the same menu item. | 21, 30, 37, 40, 41 |
| [44](course/python/orders.ts#L566) | Put the menu in order | Show the kitchen a familiar alphabetical list. | 21, 31, 32, 43 |
| [45](course/python/orders.ts#L649) | Count whole dollars and leftover cents | Turn a price in cents into the two numbers on a receipt. | 11, 12, 30, 43 |
| [46](course/python/orders.ts#L740) | Print a price people can read | Show five cents as $0.05 every time. | 7, 13, 45 |
| [47](course/python/orders.ts#L814) | Put the receipt together | Make one printable receipt out of many separate lines. | 8, 22, 31, 44, 46 |
| [48](course/python/orders.ts#L884) | Build the checkout | Turn the day’s order slips into an itemized receipt. | 30, 37, 40, 43, 44, 45, 46, 47 |

### 49–60 · Save and reopen a day’s work

Keep the receipt after the program closes, read orders from files and recover from mistakes.

| Lesson | Skill | What you will do | Builds on |
| --- | --- | --- | --- |
| [49](course/python/files.ts#L10) | Point to the right file | Tell Python where a receipt belongs. | 22, 47, 48 |
| [50](course/python/files.ts#L79) | Save the receipt | Write text into a file and see the change in your practice folder. | 22, 47, 49 |
| [51](course/python/files.ts#L155) | Read the orders line by line | Make a usable list from a file with blank lines. | 26, 31, 37, 47, 50 |
| [52](course/python/files.ts#L256) | Leave the file closed | Read each order without holding the whole file in memory. | 18, 26, 30, 50, 51 |
| [53](course/python/files.ts#L340) | Add the next entry | Write an order at the end of a log and keep what was already there. | 47, 50, 52 |
| [54](course/python/files.ts#L419) | Handle a missing file | Keep the program useful on its first day. | 24, 34, 50, 51, 52 |
| [55](course/python/files.ts#L506) | Put the order board away | Save a dictionary and get its numbers back tomorrow. | 21, 43, 50, 54 |
| [56](course/python/files.ts#L594) | Protect a damaged order book | Tell a missing file from one that needs repair. | 34, 54, 55 |
| [57](course/python/files.ts#L674) | Read a table with commas | Read the right columns even when an item’s name includes a comma. | 26, 39, 41, 52, 55 |
| [58](course/python/files.ts#L755) | Hand a table to someone else | Create a table a coworker can open without fixing the columns. | 40, 44, 52, 53, 57 |
| [59](course/python/files.ts#L835) | Keep the last good copy | Replace yesterday’s report only after today’s is ready. | 34, 49, 50, 54, 56 |
| [60](course/python/files.ts#L920) | Build a delivery report | Turn a messy delivery list into totals and a count of rows that need attention. | 37, 41, 43, 54, 55, 57, 58, 59 |

### 61–72 · Find and fix a mistake

Follow a wrong answer back to its cause, write a check that catches it and split the repair across files.

| Lesson | Skill | What you will do | Builds on |
| --- | --- | --- | --- |
| [61](course/python/testing.ts#L10) | Find the first wrong number | Trace a surprising bill back to the line that caused it. | 11, 12, 24, 48, 60 |
| [62](course/python/testing.ts#L77) | Reproduce a complaint | Find the smallest purchase that exposes a delivery mistake. | 16, 19, 33, 61 |
| [63](course/python/testing.ts#L156) | Make a mistake announce itself | Write a check that fails if a delivery fee comes back. | 16, 54, 61, 62 |
| [64](course/python/testing.ts#L229) | Check a whole set of examples | Use one loop to check a delivery rule on both sides of the cutoff. | 40, 43, 62, 63 |
| [65](course/python/testing.ts#L307) | Reject an impossible amount | Explain a bad request to the calling program. | 34, 41, 54, 63 |
| [66](course/python/testing.ts#L388) | Test an expected failure | Check that invalid input really is refused. | 52, 63, 64, 65 |
| [67](course/python/testing.ts#L468) | Give each rule one job | Make a delivery change in one place without rewriting the bill. | 23, 25, 46, 61, 65 |
| [68](course/python/testing.ts#L551) | Use a function from another file | Give the bill and its tests one shared delivery rule. | 49, 50, 65, 67 |
| [69](course/python/testing.ts#L631) | Keep imports quiet | Run a demonstration when you launch a file and keep it quiet when a test imports it. | 17, 23, 68 |
| [70](course/python/testing.ts#L701) | Know when to stop trying | Try a reading again without getting stuck forever. | 17, 26, 30, 34, 61 |
| [71](course/python/testing.ts#L793) | Point to the broken row | Tell someone exactly where a file needs fixing. | 20, 26, 40, 54, 70 |
| [72](course/python/testing.ts#L882) | Fix someone else’s checkout | Prove a reported bug is fixed and protect against it coming back. | 62, 63, 64, 65, 66, 68, 69 |

### 73–84 · Build a reservation desk

Keep the right facts and rules together while people book, cancel and return.

| Lesson | Skill | What you will do | Builds on |
| --- | --- | --- | --- |
| [73](course/python/design.ts#L10) | Give each room its own record | Create two rooms that keep their own names and sizes. | 21, 25, 27, 36, 67 |
| [74](course/python/design.ts#L87) | Ask a room how much space is left | Keep the calculation beside the facts it uses. | 22, 23, 25, 73 |
| [75](course/python/design.ts#L158) | Make a booking stick | Reserve seats once and let the next caller see the change. | 33, 34, 38, 74 |
| [76](course/python/design.ts#L230) | Keep the guest lists separate | Prevent a visitor to one room from appearing in another. | 31, 73, 74, 75 |
| [77](course/python/design.ts#L295) | Describe what a booking needs | Tell the next reader which facts belong on a booking. | 25, 65, 73, 76 |
| [78](course/python/design.ts#L368) | Make a simple reservation card | Create a record with a sensible starting value. | 73, 74, 77 |
| [79](course/python/design.ts#L440) | Put the desk in charge of its rooms | Send a booking to the right room without copying its rules. | 21, 38, 73, 75, 76, 78 |
| [80](course/python/design.ts#L517) | Keep a snapshot of a list | Give someone a copy of the schedule that won’t change behind their back. | 20, 31, 75, 76, 79 |
| [81](course/python/design.ts#L593) | Choose a block of time | Choose the appointments that fall inside a time window. | 20, 33, 39, 80 |
| [82](course/python/design.ts#L672) | Cancel the right booking | Free a time slot without erasing someone else’s reservation. | 38, 43, 75, 79, 81 |
| [83](course/python/design.ts#L743) | Reopen the same schedule | Rebuild a working desk from saved bookings. | 55, 56, 73, 76, 82 |
| [84](course/python/design.ts#L828) | Build a reservation desk | Keep one schedule correct through booking, cancellation and reopening. | 38, 43, 55, 73, 75, 76, 82, 83 |

### 85–96 · Make one program useful to different people

Adapt a reminder service to different audiences by changing one rule or option at a time.

| Lesson | Skill | What you will do | Builds on |
| --- | --- | --- | --- |
| [85](course/python/reuse.ts#L10) | Make an option clear at the call site | Send an ordinary reminder unless the caller asks for a stronger one. | 25, 50, 77, 84 |
| [86](course/python/reuse.ts#L78) | Start each reminder list fresh | Keep yesterday’s names out of today’s reminders. | 35, 76, 85 |
| [87](course/python/reuse.ts#L153) | Pass along a group of names | Accept several guests and a set of named choices in one call. | 40, 43, 47, 85 |
| [88](course/python/reuse.ts#L228) | Let the caller choose a rule | Use one loop to prepare reminders in different styles. | 3, 23, 31, 67, 87 |
| [89](course/python/reuse.ts#L306) | Decide what comes first | Arrange groups by size while keeping the whole booking. | 44, 73, 88 |
| [90](course/python/reuse.ts#L390) | Remember a choice for later | Give each organizer a greeting they can reuse. | 23, 67, 85, 88 |
| [91](course/python/reuse.ts#L458) | Add one behavior to different reminders | Trim a name before different reminder functions use it. | 78, 87, 88, 90 |
| [92](course/python/reuse.ts#L533) | Tell an opt-out from a broken address | Skip someone who declined reminders without hiding unrelated failures. | 54, 65, 73, 91 |
| [93](course/python/reuse.ts#L609) | Clean up after a failure | Mark the desk available again whether a reminder works or fails. | 54, 65, 88, 92 |
| [94](course/python/reuse.ts#L682) | Prepare just the next reminder | Produce a message when someone asks for it. | 26, 31, 52, 88, 93 |
| [95](course/python/reuse.ts#L758) | Make cleanup automatic for everyone | Use one dependable rule for opening and closing a work session. | 52, 91, 93, 94 |
| [96](course/python/reuse.ts#L838) | Build a reusable reminder service | Prepare reminders in the caller’s chosen style and close the session safely. | 37, 71, 86, 88, 92, 93, 94, 95 |

### 97–108 · Find out what slows a program down

Keep a busy desk responsive as the list grows. Check correctness, memory use and repeated work before changing a solution.

| Lesson | Skill | What you will do | Builds on |
| --- | --- | --- | --- |
| [97](course/python/performance.ts#L10) | Make a repeatable test list | Try the same program with ten names or ten thousand. | 26, 70, 81, 96 |
| [98](course/python/performance.ts#L107) | Build a short list in one expression | Make a list of usable guest names in a single clear pass. | 28, 31, 37, 97 |
| [99](course/python/performance.ts#L180) | Count how much work a search does | Find the price of searching from the start for every guest. | 26, 28, 30, 71, 97 |
| [100](course/python/performance.ts#L258) | Build a lookup once | Answer many questions without reading the whole list each time. | 21, 38, 40, 43, 99 |
| [101](course/python/performance.ts#L333) | Read a source that runs out | Read the next item without assuming you can start again. | 52, 71, 94, 100 |
| [102](course/python/performance.ts#L414) | Add values as they arrive | Total a long report without making another full list. | 30, 52, 94, 98, 101 |
| [103](course/python/performance.ts#L487) | Time just the work you care about | Measure a calculation without timing the setup or display. | 61, 97, 102 |
| [104](course/python/performance.ts#L566) | Repeat a fair comparison | Use several timing runs instead of trusting one lucky result. | 88, 97, 103 |
| [105](course/python/performance.ts#L639) | Find which function keeps working | Find repeated calls before guessing what to optimize. | 63, 88, 99, 104 |
| [106](course/python/performance.ts#L713) | Reuse an expensive answer | Avoid recalculating the same stable answer and know when to forget it. | 78, 88, 91, 100, 105 |
| [107](course/python/performance.ts#L780) | Check the answers before celebrating | Catch a faster version that quietly changes the result. | 63, 64, 88, 100, 104 |
| [108](course/python/performance.ts#L856) | Repair a slow guest search | Give every guest the same answer while reading the register just once. | 88, 99, 100, 101, 103, 105, 107 |

### 109–120 · Do useful work while waiting

Coordinate several requests without losing results, overwhelming a service or leaving work running.

| Lesson | Skill | What you will do | Builds on |
| --- | --- | --- | --- |
| [109](course/python/waiting.ts#L10) | Wait for an answer | Ask for a result that won’t be ready immediately. | 23, 67, 88, 94, 108 |
| [110](course/python/waiting.ts#L84) | Keep dependent steps in order | Use the first reply to prepare the next request. | 67, 88, 109 |
| [111](course/python/waiting.ts#L156) | Start a job and come back to it | Let an independent job begin before you need its answer. | 71, 88, 109, 110 |
| [112](course/python/waiting.ts#L229) | Start independent requests together | Ask about several rooms without making each wait for the previous one. | 87, 98, 109, 110, 111 |
| [113](course/python/waiting.ts#L314) | Keep the good replies | Report one unavailable room without throwing away the other replies. | 54, 65, 92, 112 |
| [114](course/python/waiting.ts#L385) | Give a slow request a limit | Stop waiting for a late reply and show an honest status. | 54, 109, 113 |
| [115](course/python/waiting.ts#L457) | Retry only a safe request | Give a temporary connection problem one more chance. | 70, 97, 109, 113, 114 |
| [116](course/python/waiting.ts#L551) | Stop a job you no longer need | Cancel a request and wait for its cleanup before moving on. | 93, 109, 111, 114 |
| [117](course/python/waiting.ts#L628) | Limit how many requests run at once | Let two jobs progress without sending every request at once. | 95, 112, 116 |
| [118](course/python/waiting.ts#L729) | Share a queue of requests | Let workers pick up waiting jobs in arrival order. | 35, 70, 71, 109, 117 |
| [119](course/python/waiting.ts#L818) | Finish a group before leaving | Keep related jobs from running after their owner has finished. | 93, 95, 111, 112, 116, 117 |
| [120](course/python/waiting.ts#L903) | Build a live availability check | Collect answers in order while handling slow or unreachable rooms. | 88, 109, 112, 113, 114, 116, 117, 119 |

### 121–132 · Share a Python package

Take the seat calculation you wrote in lesson 25, give it a name other programs can use, and install it in a clean project.

| Lesson | Skill | What you will do | Builds on |
| --- | --- | --- | --- |
| [121](course/python/packages.ts#L10) | Decide what to share | Let two ticket desks use the same rule without copying it. | 25, 65, 69 |
| [122](course/python/packages.ts#L95) | Import from a folder | Find the right file when two programs have a file called counts.py. | 49, 50, 68, 121 |
| [123](course/python/packages.ts#L183) | Give callers one place to look | Let a desk ask seatkit for an answer without knowing which file does the work. | 69, 121, 122 |
| [124](course/python/packages.ts#L261) | Write an example Python can check | Show another programmer how to use the rule and catch a wrong example. | 63, 66, 121, 123 |
| [125](course/python/packages.ts#L342) | Read the label on a project | Tell which package you have without running its code. | 49, 55, 123 |
| [126](course/python/packages.ts#L421) | Check the Python version first | Warn a person whose copy of Python is too old to use your tool. | 40, 41, 65, 125 |
| [127](course/python/packages.ts#L492) | Build an installable file | Give the next desk one file that an installer can open. | 123, 124, 125, 126 |
| [128](course/python/packages.ts#L576) | Look inside the wheel | Catch a missing piece before anyone else tries your package. | 52, 57, 127 |
| [129](course/python/packages.ts#L667) | Publish a tested copy privately | Stop a broken release from reaching the second desk. | 63, 66, 88, 127, 128 |
| [130](course/python/packages.ts#L753) | Use the published copy in a fresh project | Prove that a new desk can work without your original folder. | 68, 125, 129 |
| [131](course/python/packages.ts#L841) | Add a feature without breaking the desk | Answer whether a group will fit while older desks keep using openings. | 33, 123, 127, 129, 130 |
| [132](course/python/packages.ts#L952) | Open a second ticket desk | Turn the installed package into a short list of rooms that fit a group. | 31, 34, 55, 65, 130, 131 |

### 133–144 · Build an app of your own

Choose a real job small enough for one input box. Write the Python that responds, saves the result and recovers from a mistake. Your own examples become tests.

| Lesson | Skill | What you will do | Builds on |
| --- | --- | --- | --- |
| [133](course/python/graduation.ts#L10) | Choose a job worth doing | Choose who will use your app and what one entry should accomplish. | 55, 84, 132 |
| [134](course/python/graduation.ts#L74) | Walk through two real uses | Write down what your app should say and remember before you code it. | 55, 63, 133 |
| [135](course/python/graduation.ts#L140) | Write the rule from a blank file | Turn what someone types into a reply and a record they can use again. | 41, 43, 67, 75, 133, 134 |
| [136](course/python/graduation.ts#L223) | Keep a mistake from changing the record | Give a person a chance to correct an entry without losing earlier work. | 34, 65, 133, 135 |
| [137](course/python/graduation.ts#L301) | Reopen the last good record | Let someone close the app and find their work when they return. | 55, 56, 59, 136 |
| [138](course/python/graduation.ts#L375) | Connect the button to the whole job | Make one tap read, decide, save and reply in the right order. | 123, 136, 137 |
| [139](course/python/graduation.ts#L460) | Find out if your tests can fail | Make sure your own checks notice a wrong reply or a lost change. | 64, 66, 80, 129, 136, 138 |
| [140](course/python/graduation.ts#L560) | Fix a double submission | Repair another developer’s code when a phone sends the same request twice. | 62, 67, 88, 115, 139 |
| [141](course/python/graduation.ts#L648) | Try something you didn’t code for | Pick a third entry that might expose a bad assumption. | 107, 136, 138, 139, 140 |
| [142](course/python/graduation.ts#L728) | Explain your app to another person | Help a new user try the app and a future maintainer trace a mistake. | 124, 133, 141 |
| [143](course/python/graduation.ts#L802) | Release your own working app | Install the program you built and use it from Projects. | 127, 129, 130, 133, 141, 142 |
| [144](course/python/graduation.ts#L896) | Add a preview without losing a change | Return to your own app and let someone see a result before saving it. | 80, 131, 138, 143 |

The [earlier multi-tool curriculum](CURRICULUM.md) is available separately in **Profile and progress → Archived courses**.
