import type { Lab } from "./engine.ts";

// Each fragment is literal source text, a label and a reason. The diagram,
// runnable practice file and answer key tests all use the same source.
export type Primer = {
  key: string;
  title: string;
  goal: string;
  idea: string;
  why: string;
  er: string;
  parts: [string, string, string][];
  output: string;
  compare: [string, string, string];
  tryIt: string;
  tip: string;
  trap: string;
  quiz: string;
  ask: string;
  hint: string;
  starter: string;
  change: string;
  target: string;
  refs: string[];
  cases?: [Record<string, unknown>, string][];
};
const docs = "https://docs.python.org/3/";
const intro = docs + "tutorial/introduction.html",
  text = intro + "#text",
  lex = docs + "reference/lexical_analysis.html",
  calls = docs + "reference/expressions.html#calls",
  print = docs + "library/functions.html#print",
  style = "https://peps.python.org/pep-0008/",
  control = docs + "tutorial/controlflow.html",
  objects = docs + "tutorial/datastructures.html",
  errors = docs + "tutorial/errors.html",
  expr = docs + "reference/expressions.html";
export const basics: Primer[] = [
  {
    key: "read",
    title: "Read your first line of Python",
    goal: "Identify the instruction and its result.",
    idea: "Python is a language for giving a computer instructions. It can check a shift roster or train an AI model. Start by showing a message. Python is already built in here.",
    why: "The editor is where you write instructions. Run code starts Python’s interpreter, the program that reads them and performs the work. Output is what your program displays. A rule about how to write an instruction is called syntax.",
    er: "Think of a label printer. The instruction to print stays in the system. Only the requested words appear on the label.",
    parts: [
      [
        "print",
        "Action",
        "Python already knows a function named print. A function is a reusable operation. This one displays a result.",
      ],
      [
        "(",
        "Open",
        "Start the call. Calling a function means asking it to do its job now.",
      ],
      [
        '"Ready"',
        "Text",
        "Straight quotes mark the beginning and end of the message. Python calls a piece of text a string.",
      ],
      [
        ")",
        "Close",
        "End the call. The parentheses and surrounding quotes guide Python. They stay out of this message.",
      ],
    ],
    output: "Ready",
    compare: [
      'print("Waiting")',
      "Waiting",
      "Same instruction, different message. Change only the letters inside the quotes.",
    ],
    tryIt:
      "Run the line once. Replace just `Ready` with `Waiting` in the editor. Run it again and look under Output.",
    tip: "When checking a new environment, display a short, recognizable message first. Changing one word and rerunning confirms you’re editing the file that actually runs.",
    trap: "Typing into an editor changes the instructions. The program uses your edits the next time you run it.",
    quiz: 'print("Unit %n open")⇒Unit %n open',
    ask: "What message would appear on the screen?",
    hint: "Find the first quote. Read only the characters up to its partner.",
    starter: 'print("Closed")',
    change:
      "Change only the message between the two quotes. Leave the action and all four punctuation marks in place.",
    target: "Open",
    refs: [
      docs + "tutorial/interpreter.html",
      print,
      "https://www.python.org/about/apps/",
    ],
  },
  {
    key: "case",
    title: "Spelling and capital letters",
    goal: "Distinguish Python’s built-in names from the text you want people to read.",
    idea: "A name is a label Python looks up. Built-in means the name comes with Python. With `print` Python finds a display function. With `Print` it looks for a different name.",
    why: "Python is case-sensitive. Capitalization changes the name it looks up. Letters inside quotes keep exactly the capitalization you choose.",
    er: "Station A and station a could be separate computer records even if a person reads them aloud the same way.",
    parts: [
      [
        "print",
        "Name",
        "Use these five lowercase letters together. They form one name.",
      ],
      [
        '("READY")',
        "Message",
        "These capitals are part of the string. Python has no reason to look up a name called READY.",
      ],
    ],
    output: "READY",
    compare: [
      'Print("READY")',
      "NameError",
      "In a fresh editor, Python cannot find a name spelled with a capital P. Read the name in the error message.",
    ],
    tryIt:
      "Run the example. Capitalize the first letter of `print`, read the error, then restore the lowercase name.",
    tip: "On a phone, check the first character after every new line. A keyboard can capitalize a word even when the rest of your code is correct.",
    trap: "A name can be spelled correctly in English and still fail in Python. Compare character by character.",
    quiz: '«print»("BAY %n")⇒BAY %n',
    ask: "Complete the display function’s name. Keep the message uppercase.",
    hint: "The operation has a fixed lowercase spelling. The message can contain capitals.",
    starter: 'PRINT("North")',
    change:
      "Repair the function name before the opening parenthesis. Preserve the capital letter in the message.",
    target: "North",
    refs: [lex + "#names", print, errors],
  },
  {
    key: "pairs",
    title: "When parentheses make a call",
    goal: "Open and close a function call and spot a missing partner.",
    idea: "A function name tells Python which operation you mean. A pair of round parentheses after the name tells Python to use it. A value supplied inside is called an argument.",
    why: "Python needs to know where the arguments start and stop. The left parenthesis opens the call. Its matching partner closes it after the last argument.",
    er: "Choosing an intercom channel identifies the equipment. Pressing Talk activates it. A function name and a call make that same distinction.",
    parts: [
      [
        "print",
        "Which function",
        "On its own, this name refers to the function.",
      ],
      [
        "(",
        "Start a call",
        "The usual spelling puts the opening parenthesis right after the name.",
      ],
      ['"Arrived"', "Argument", "The function receives this piece of text."],
      [
        ")",
        "Finish",
        "Close the string first, then close the call. Read from the inside out.",
      ],
    ],
    output: "Arrived",
    compare: [
      "print",
      "No printed output",
      "In a script, naming the function by itself never calls it. Calling print() with nothing inside writes a blank line.",
    ],
    tryIt:
      "Remove just the last parenthesis and run. Find the opening symbol in the error, then restore its partner.",
    tip: "Type both parentheses before filling them in. When a call spans lines, look back at the most recent opening symbol if an error points to the following line.",
    trap: "The closing quote and the closing parenthesis have different jobs. One ends the text. The other ends the function call.",
    quiz: 'print("Team %n"«)»⇒Team %n',
    ask: "Which single symbol finishes the call after the message?",
    hint: "Trace the opening symbols from left to right, then close them in reverse order.",
    starter: 'print("Inbound"',
    change:
      "Keep the message and its quotes. Add the one missing character at the end of the line.",
    target: "Inbound",
    refs: [calls, print],
  },
  {
    key: "quotes",
    title: "Quotes turn characters into text",
    goal: "Use a matching pair of straight quotes and recognize phone punctuation.",
    idea: "Single quotes `'` and double quotes `\"` both mark strings. Choose a style, then close with the same kind. A bare word tells Python to look up a name.",
    why: "The interpreter reads the opening quote to decide where text starts. It looks for the same delimiter, a character that marks a boundary, to find the end.",
    er: "A specimen label needs a clear start and end. Otherwise the next field could be mistaken for part of the label.",
    parts: [
      ["print(", "Call", "Start the display operation."],
      ["'", "Opening quote", "Start a string with a straight single quote."],
      ["North", "Characters", "These letters are data. No lookup happens."],
      [
        "'",
        "Closing quote",
        "Use another straight single quote to end the string.",
      ],
      [")", "End call", "The text is complete, so close the call."],
    ],
    output: "North",
    compare: [
      'print("North")',
      "North",
      "Both pairs produce identical output. Curly keyboard quotes such as “ and ” cannot delimit Python text.",
    ],
    tryIt:
      "Change both straight single quotes to straight double quotes using the symbol keys. Run again and compare the result.",
    tip: "When pasted code looks right but Python reports an invalid character, check for curly quotes or a nonbreaking space from a document.",
    trap: "Opening with one style and closing with the other leaves Python looking for the end of the string.",
    quiz: "print('Desk %n')⇒Desk %n",
    ask: "What text does Python display after it removes the string delimiters?",
    hint: "Look for the matching straight quotes. Do they belong to the message or to the instruction?",
    starter: "print('Dispatch\")",
    change:
      "Fix the mismatched quotes around the word. Either matching pair is valid.",
    target: "Dispatch",
    refs: [text, lex + "#string-and-bytes-literals"],
  },
  {
    key: "apostrophe",
    title: "Put a quote inside a message",
    goal: "Choose an outer quote style that leaves an apostrophe in the output.",
    idea: "An apostrophe inside a word looks exactly like a straight single quote to Python. Use double quotes around the whole message when it contains an apostrophe.",
    why: "Python uses the outer quote type to find the end of the string. The other kind is ordinary text inside it. The same rule lets single quotes surround a message containing double quotes.",
    er: "A note can quote a caller’s exact words. The outer boundaries of the note are separate from the punctuation the caller used.",
    parts: [
      [
        'print("',
        "Outer double quote",
        "The call starts a double-quoted string.",
      ],
      ["I", "First letter", "This character appears in the message."],
      [
        "'",
        "Literal apostrophe",
        "This single quote cannot close the outer double quote.",
      ],
      [
        "m ready",
        "Remaining text",
        "The space and letters are part of the message.",
      ],
      ['")', "Close both", "End the double-quoted text, then the call."],
    ],
    output: "I'm ready",
    compare: [
      `print('Say "ready"')`,
      'Say "ready"',
      "Switching the outer pair preserves the double quotes around the spoken word.",
    ],
    tryIt:
      "Change the message to `We're here`. Keep the straight apostrophe and both outer double quotes.",
    tip: "When both quote types appear inside the same text, a backslash can protect a matching quote. In `'can\\'t'` the slash helps Python read the apostrophe and disappears from the output.",
    trap: "Counting all quote marks together can mislead you. Track the kind of quote you opened with.",
    quiz: `print("It's %w %n")⇒It's %w %n`,
    ask: "What full sentence appears, including any punctuation?",
    hint: "Keep punctuation inside the surrounding pair, including the apostrophe.",
    starter: `print('We're open')`,
    change:
      "Keep the apostrophe in the word. Replace the two outer quote marks so Python reads one complete message.",
    target: "We're open",
    refs: [text, lex + "#escape-sequences"],
  },
  {
    key: "spaces",
    title: "Which spaces change the message?",
    goal: "Separate spaces in text from optional spaces in the instruction.",
    idea: "A space inside quotes is data. Each one travels into the output. Space just inside a parenthesis is usually optional. At the beginning of a line, spaces can change which instructions belong together.",
    why: "Python first identifies words, symbols and complete strings. It can tell where `(` ends and a string starts without an extra space. Inside a string it preserves exactly what you typed.",
    er: "Adding a little margin to a printed form changes its layout. Deleting the space in Room 4 changes the actual label someone reads.",
    parts: [
      [
        "print(",
        "Function call",
        "The usual style places no gap before or just after the opening parenthesis.",
      ],
      ['"Room', "First word", "The opening quote begins the string."],
      [
        " ",
        "One real space",
        "There is exactly one space between Room and 4. Deleting it joins the two pieces.",
      ],
      [
        '4")',
        "End",
        "The digit here belongs to the string. The quote ends the text.",
      ],
    ],
    output: "Room 4",
    compare: [
      'print( "Room 4" )',
      "Room 4",
      "Python accepts the outer spaces. Python style omits them. Try deleting the inner space instead and you will get Room4.",
    ],
    tryIt:
      "Run the line. Delete the space between the word and number. Then add two spaces in that same spot. Use Show spaces to count them.",
    tip: 'If two labels look identical but a check fails, use `repr` to expose the string boundaries. In `print(repr("A "))` the space before the closing quote is easy to see.',
    trap: "A space between letters in a name splits it into two names. A space between letters inside a string becomes part of the text.",
    quiz: 'print( "Room %n" )⇒Room %n',
    ask: "Which spaces survive in the message? Type exactly what appears.",
    hint: "Count only the spaces between the opening and closing quotes.",
    starter: 'print( "Room7" )',
    change:
      "Separate the word and number with one space inside the message. Remove the optional padding next to the parentheses for standard style.",
    target: "Room 7",
    refs: [lex + "#whitespace-between-tokens", style + "#pet-peeves", text],
  },
  {
    key: "comma",
    title: "Use a comma to separate values",
    goal: "Give print two arguments and predict the space it supplies.",
    idea: "Use a comma outside quotes when you want to give a function another value. Inside quotes a comma is punctuation people will see.",
    why: "The comma separates the arguments. By default `print` inserts one space between them. The conventional space after the comma in your code just makes it easier to read.",
    er: "Two fields in a handoff form can appear together on one display even though the system stores them separately.",
    parts: [
      [
        'print("Bay"',
        "First value",
        "The first string ends immediately after Bay.",
      ],
      [
        ", ",
        "Separator",
        "The comma tells Python that a second argument follows. The space after the comma improves readability.",
      ],
      [
        '"North")',
        "Second value",
        "The next string begins with N. The display function puts a space between the two values.",
      ],
    ],
    output: "Bay North",
    compare: [
      'print("Bay, North")',
      "Bay, North",
      "Here the comma is inside the message. The function receives just one string.",
    ],
    tryIt:
      "Remove the space after the comma and run. Then restore it and put a space inside the end of the first string. Compare the two outputs.",
    tip: 'The optional `sep` setting lets you change the separator. Try `print("ER", "3", sep="-")` for a hyphenated label.',
    trap: "Two quoted strings side by side with no comma can silently join into one string. Valid code can still produce the wrong label.",
    quiz: 'print("%w", "%n")⇒%w %n',
    ask: "What one line appears when the two arguments are printed?",
    hint: "The default separator appears once between the values.",
    starter: 'print("Team" "West")',
    change:
      "Pass two separate strings to print. Insert the missing separator between the strings and let print add its default space.",
    target: "Team West",
    refs: [print, style + "#whitespace-in-expressions-and-statements"],
  },
  {
    key: "lines",
    title: "One instruction per line",
    goal: "Read a short program from top to bottom and produce two lines of output.",
    idea: "A statement is an instruction Python can carry out. After the closing parenthesis, press Enter or Return, or tap New line. Start the next instruction at the left edge. A long line wrapping on a phone still counts as one instruction.",
    why: "In a script, Python executes these statements in order. Each normal call to `print` ends its output with a newline. An empty source line between calls adds no printed line.",
    er: "A time-stamped record is useful because the order of events matters. Printing events in reverse can tell a different story.",
    parts: [
      [
        'print("Called")',
        "First line",
        "Python finishes this call and moves the output to a new line.",
      ],
      [
        "\n",
        "Enter",
        "The next statement starts on its own line. You do not type the word Enter.",
      ],
      [
        'print("Arrived")',
        "Second line",
        "This call runs after the first one. Its output starts beneath Called.",
      ],
    ],
    output: "Called\nArrived",
    compare: [
      'print("Called", "Arrived")',
      "Called Arrived",
      "Two arguments in a single call normally share one line. Two calls normally produce two lines.",
    ],
    tryIt:
      "Insert an empty line between the two calls and run. Then add `print()` on the empty line to deliberately display a blank line.",
    tip: "A log is easier to search when each event occupies one line. Use a stable event label so you can find every occurrence later.",
    trap: "A line break in the editor separates statements. The default ending of print controls the line break in the output.",
    quiz: 'print("Call %n")\nprint("At %w")⇒Call %n\nAt %w',
    ask: "Type both output lines in order. Press Return or tap New line between them.",
    hint: "Read the text inside each pair of quotes. Give each call its own line, with no blank line between them.",
    starter: 'print("Departed")\nprint("Assigned")',
    change:
      "Swap the two instructions. Put the cursor after the first closing parenthesis and press Return or tap New line if you need a break. Keep each call at the left edge.",
    target: "Assigned\nDeparted",
    refs: [intro, print, lex + "#line-structure"],
  },
  {
    key: "comments",
    title: "What the # sign does",
    goal: "Keep an explanation in the source while the program prints a clean label.",
    idea: "A comment is a note to a human reader. Outside a string, a hash mark starts a comment that continues to the end of that line.",
    why: "Python can ignore the note because the hash comes after the quoted message ends. Inside a string, a hash is just another character.",
    er: "A handoff template can include staff instructions that never appear on the patient's printed label.",
    parts: [
      ['print("Bed ', "Start", "The opening quote starts the label."],
      [
        "#5",
        "Visible hash",
        "The hash is inside the string, so it appears on screen.",
      ],
      [
        '")  ',
        "End the call",
        "Close the string and the call. Two spaces before a trailing comment are a style convention.",
      ],
      [
        "# demo",
        "Note",
        "This second hash is outside the string. Python ignores it and the rest of the line.",
      ],
    ],
    output: "Bed #5",
    compare: [
      '# print("Bed #5")',
      "No printed output",
      "Putting the comment first disables the whole line.",
    ],
    tryIt:
      "Edit the note after the second hash and run. Then edit the number after the first hash. Compare the results.",
    tip: "Capture why a surprising rule exists. A comment explaining why a closed room stays in a count survives a change in variable names.",
    trap: "A hash before the closing parenthesis can hide a required closing symbol from Python.",
    quiz: 'print("Bay #%n")  # %w⇒Bay #%n',
    ask: "What exact label appears on screen?",
    hint: "Follow the quotes first. Which hash is outside them?",
    starter: 'print("Room #2  # local note")',
    change:
      "Keep the room number in the message. Move the words `# local note` outside the call as a real comment on that line.",
    target: "Room #2",
    refs: [intro, lex + "#comments", style + "#inline-comments"],
  },
  {
    key: "types",
    title: "When digits are text",
    goal: "Choose between showing an expression and calculating it.",
    idea: 'A value is one piece of data. Its type determines what Python can do with it. The characters `"12"` form a string. The digits `12` without quotes form an integer, a whole number.',
    why: "An expression is code that produces a value. Python evaluates the expression inside a call before handing the result to the function. Inside quotes, the same characters are a literal message.",
    er: "A room identifier such as 007 needs its leading zeroes. A count of seven rooms is a number you can add to another count.",
    parts: [
      ["print(", "Display", "Python has to work out which value to display."],
      ["3", "Integer", "There are no quotes here. This is a number."],
      [" + ", "Operation", "The plus sign between two numbers means addition."],
      [
        "2)",
        "Second number",
        "Python adds the integers and sends the total to print.",
      ],
    ],
    output: "5",
    compare: [
      'print("3 + 2")',
      "3 + 2",
      'Moving the expression inside quotes makes it a label. Quoting each number separately gives a third result. `"3" + "2"` joins the strings into `32`.',
    ],
    tryIt:
      "Run with no quotes, then surround just the expression with quotes. Finally try quoting each number separately.",
    tip: 'Use `type(3)` and `type("3")` inside print when two values look the same on screen. One is an integer and one is text.',
    trap: "Trying to add a string and an integer directly causes TypeError. Decide whether you want a sum or a label.",
    quiz: 'print("%n" + "1")⇒~31;71;41;91;61;81;51~',
    ask: "Here both values are text. What appears when the strings are joined?",
    hint: "Read the two pieces side by side in the same order.",
    starter: 'print("6" + "2")',
    change:
      "Calculate the sum of six and two. Keep both numbers and the addition sign. Change how Python reads the digits.",
    target: "8",
    refs: [intro + "#numbers", text, expr + "#binary-arithmetic-operations"],
  },
  {
    key: "arithmetic",
    title: "Pick the right operator",
    goal: "Read +, −, *, / and distinguish groups of items from loose items.",
    idea: "An operator is a symbol that acts on values. In Python `+` adds, the keyboard hyphen `-` subtracts, `*` multiplies and `/` divides. Operators between two values are called binary operators.",
    why: "Python handles multiplication and division before addition and subtraction. Spaces around an operator make the two sides easier to spot. They do not change which operation runs first.",
    er: "Two carts with three kits each plus one spare gives seven kits. Counting the spare in each cart would give the wrong stock count.",
    parts: [
      ["print(", "Call", "The function receives one total."],
      [
        "2 * 3",
        "Multiply first",
        "Two groups of three make six. Python requires the asterisk.",
      ],
      [
        " + 1",
        "Add last",
        "The spare is counted once after the multiplication.",
      ],
      [")", "Close", "The total is now ready to display."],
    ],
    output: "7",
    compare: [
      "print(8 / 2)",
      "4.0",
      "Ordinary division gives a floating-point number, even here. For whole groups and leftovers, try `8 // 3` and `8 % 3` separately.",
    ],
    tryIt:
      "Run the example. Swap the plus sign for a hyphen. Predict the new total before pressing Run code again.",
    tip: "Use `**` for powers. For example, `3 ** 2` gives nine. The caret `^` has a separate job involving bits.",
    trap: "The multiplication symbol on a calculator and the letter x cannot replace the asterisk in Python.",
    quiz: "print(2 * %n + 1)⇒~7;15;9;19;13;17;11~",
    ask: "What total do you get after counting one extra item?",
    hint: "Find the product before you add the loose item.",
    starter: "print(3 + 4 + 1)",
    change:
      "There are three bags with four kits each and one extra kit. Change one operator so the calculation matches the inventory.",
    target: "13",
    refs: [intro + "#numbers", expr + "#operator-precedence"],
  },
  {
    key: "group",
    title: "Parentheses for grouping",
    goal: "Distinguish the parentheses that call a function from the pair that changes the math.",
    idea: "After a function name, parentheses make a call. Within arithmetic, parentheses group a calculation. The position of a symbol tells you which job it has.",
    why: "Work from the innermost pair outward. A grouped expression contributes its result as a single value to the surrounding expression.",
    er: "If each of two carts gets three kits and one spare, count a complete cart first. The spare belongs to each cart.",
    parts: [
      ["print(", "Outer call", "This opening parenthesis belongs to print."],
      [
        "2 * ",
        "Repeat a group",
        "Multiply two by the value of the whole group.",
      ],
      ["(3 + 1)", "Inner group", "The addition happens first, giving four."],
      [
        ")",
        "Outer partner",
        "The last parenthesis closes print after the multiplication.",
      ],
    ],
    output: "8",
    compare: [
      "print(2 * 3 + 1)",
      "7",
      "Without the inner pair, multiplication wins and the spare is counted just once.",
    ],
    tryIt:
      "Remove only the inner pair and run. Then put them back. Count the two closing parentheses at the right edge.",
    tip: "Use parentheses when they make a business rule easier to review, even if Python already applies the order you intend.",
    trap: "`2(3 + 1)` looks like school algebra. Python tries to call 2 as a function. Write the multiplication operator explicitly.",
    quiz: "print(2 * (%n + 1))⇒~8;16;10;20;14;18;12~",
    ask: "What total is printed when every group gets one spare?",
    hint: "Finish the inner addition before multiplying.",
    starter: "print(3 * 2 + 1)",
    change:
      "Give each of three teams two kits and one spare. Add a pair of parentheses around the calculation for one team. Keep the outer call.",
    target: "9",
    refs: [expr + "#parenthesized-forms", expr + "#operator-precedence", calls],
  },
  {
    key: "assign",
    title: "Names, underscores and =",
    goal: "Save a value under a name and use the name later.",
    idea: "A variable is a name that refers to a value. Choose a descriptive label such as `open_rooms`. In ordinary code start with a letter or underscore, then use letters, digits or underscores. Spaces separate names.",
    why: "Assignment uses a single equals sign. Python evaluates the right side first and connects the left name to that result. Reading the unquoted name later retrieves the current value.",
    er: "A census board has a heading and a number beneath it. The heading stays the same as the count changes.",
    parts: [
      [
        "open_rooms",
        "Name",
        "An underscore is part of a single name. It lets you separate words visually.",
      ],
      [
        " = ",
        "Assignment",
        "This links the label on the left to the value on the right.",
      ],
      [
        "4\n",
        "Value",
        "The first line stores four. Assignment alone produces no output.",
      ],
      [
        "print(open_rooms)",
        "Look up",
        "The bare name supplies its value to print.",
      ],
    ],
    output: "4",
    compare: [
      'open_rooms = 4\nprint("open_rooms")',
      "open_rooms",
      "Quotes turn the label itself into the message. Remove them to use the stored count.",
    ],
    tryIt:
      "Change the count on line 1 and rerun. On line 2, quote the name, run again, then remove the quotes.",
    tip: "Prefer `wait_minutes` to `wait`. A unit in the name prevents a later reader from guessing whether a value is measured in seconds or minutes.",
    trap: "`open_rooms` and `Open_rooms` refer to different names. Both the spelling and case must match.",
    quiz: "total = %n + 1\nprint(total)⇒%n+1",
    ask: "Which value is stored before the second line runs?",
    hint: "Do the calculation to the right of the equals sign, then substitute that value for the unquoted name.",
    starter: 'room_count = 6\nprint("room_count")',
    change:
      "Keep the assignment. Make the second line use the stored value, even if the count changes later.",
    target: "6",
    refs: [
      lex + "#names",
      docs + "reference/simple_stmts.html#assignment-statements",
      style + "#function-and-variable-names",
    ],
  },
  {
    key: "keywords",
    title: "Keywords, built-ins and your names",
    goal: "Recognize words Python reserves and avoid accidentally replacing built-in tools.",
    idea: "Keywords are words with a fixed job in Python’s grammar. `if` starts a decision, `else` gives its alternative, `def` defines a function and `return` sends a result back. Python reserves these words. You cannot assign a value to one.",
    why: "A built-in such as `print` is a name Python already provides. It can be reassigned, which hides its original function. A name you create, such as `unit_name`, should describe your data without colliding with either group.",
    er: "Think of the fixed field heading, the tool that writes a label and the label you supply. Each has a different job on the same form.",
    parts: [
      ["unit_name", "Your name", "This is an ordinary identifier you chose."],
      [
        ' = "West"\n',
        "Text",
        "Inside quotes even a keyword would be ordinary text.",
      ],
      [
        "print",
        "Built-in",
        "This function is available at startup. Keep its name free.",
      ],
      [
        "(unit_name)",
        "Argument",
        "Your own name goes inside the call and supplies the stored text.",
      ],
    ],
    output: "West",
    compare: [
      'class = "West"',
      "SyntaxError",
      "Python reserves class to begin a class definition. Use a descriptive name such as unit_class instead.",
    ],
    tryIt:
      "Change both occurrences of `unit_name` to `station`. Then try the reserved word `if` in both places. Compare the messages.",
    tip: "In a practice editor, run `import keyword` on one line and `print(keyword.kwlist)` on the next. Python will show its own list of reserved words.",
    trap: "`print = 4` is valid assignment but calling print afterward fails. Reset the editor to recover from an unintended assignment.",
    quiz: 'label_%n = "if %w"\nprint(label_%n)⇒if %w',
    ask: "The word if is inside a string. What does Python display?",
    hint: "A reserved word has its grammar role only when Python reads it as code.",
    starter: 'class = "Red"\nprint(class)',
    change:
      "Replace the reserved name on both lines with `team_color`. Preserve the string and the built-in display function.",
    target: "Red",
    refs: [lex + "#keywords", docs + "library/keyword.html", print],
  },
  {
    key: "tokens",
    title: "When a space is required",
    goal: "Recognize where removing a space changes two words into one name.",
    idea: "Python reads an instruction as small units called tokens. Names, keywords, operators and strings can each be tokens. Between two word-like tokens you often need a space so Python sees both.",
    why: "The keyword `not` reverses a truth value. `True` and `False` are Python’s two Boolean values, named for yes-or-no logic. In `not False` the space separates a command word from a value. In `notFalse` the letters form one name.",
    er: "A missing boundary in a dictated phrase can change how the whole note is read. Here the boundary changes what the computer looks up.",
    parts: [
      ["print(", "Call", "The parenthesis is a boundary by itself."],
      ["not", "Keyword", "Reverse the truth value that follows."],
      [
        " ",
        "Required gap",
        "Keep these two words separate. This gap is syntax, so it won’t print.",
      ],
      [
        "False)",
        "Boolean",
        "The opposite of False is True. These values have capital first letters.",
      ],
    ],
    output: "True",
    compare: [
      "print(notFalse)",
      "NameError",
      "Python looks for a single name. By contrast, `count=3` works because the equals sign already separates a name from a number.",
    ],
    tryIt:
      "Remove the space between the keyword and value, run, and read the missing name. Restore the gap and switch the value to `True`.",
    tip: "To debug a spacing issue, ask which tokens Python would see after deleting the gap. Style tools can fix many optional gaps once the program parses.",
    trap: 'The strings `"False"` and `"True"` are text. Both are nonempty, so both count as true in a condition.',
    quiz: "ready_%n = ~True;False;False;True;False;True;True~\nprint(not ready_%n)⇒~False;True;True;False;True;False;False~",
    ask: "Which Boolean appears after the keyword reverses the stored value?",
    hint: "Read the original value once, then take its opposite. Use Python capitalization.",
    starter: "on_call = True\nprint(noton_call)",
    change:
      "Make the last line reverse the Boolean stored in `on_call`. Insert the required space without changing the name.",
    target: "False",
    refs: [lex + "#whitespace-between-tokens", expr + "#boolean-operations"],
  },
  {
    key: "equals",
    title: "Store with =, compare with ==",
    goal: "Choose the right symbol for a statement that asks a yes-or-no question.",
    idea: "A single `=` assigns a value. Two equals signs together form one comparison operator, `==`. It asks whether the two values are equal. The result is a Boolean.",
    why: "The first line gives Python a name. The comparison on the second line reads that name without changing it. Surround a comparison with spaces for clarity and keep the two equals signs touching.",
    er: "Recording a count is a different task from asking whether the observed count matches a target.",
    parts: [
      ["rooms = 3\n", "Store", "The name rooms now refers to three."],
      ["print(rooms", "Read", "Look up the recorded count."],
      [" == ", "Compare", "Test for equality. No assignment happens here."],
      [
        "3)",
        "Target",
        "Both sides have value three. The comparison produces True.",
      ],
    ],
    output: "True",
    compare: [
      'rooms = 3\nprint(rooms == "3")',
      "False",
      "The left side is an integer. The right side is a string. They may look the same when printed separately.",
    ],
    tryIt:
      "Change the right side of the comparison to 4. Run again. Now try `!=`, the operator for unequal values.",
    tip: "Use `is None` for the special missing-value marker None. For two counts or messages use `==` to compare their values.",
    trap: "Spaces around `==` are conventional. A space in the middle breaks the operator in two.",
    quiz: "count = %n\nprint(count == ~3;8;4;8;6;9;5~)⇒~True;False;True;False;True;False;True~",
    ask: "Does the recorded count equal the number on the right? Enter the printed Boolean.",
    hint: "Compare the values without replacing the number saved on line 1.",
    starter: "bays = 4\nprint(bays = 4)",
    change:
      "Leave the first assignment alone. Repair the operator in the second line so it checks whether the stored count equals four.",
    target: "True",
    refs: [
      expr + "#comparisons",
      docs + "reference/simple_stmts.html#assignment-statements",
    ],
  },
  {
    key: "colon",
    title: "Start a decision with if and a colon",
    goal: "Identify the condition and mark where a conditional block begins.",
    idea: "Use `if` when a line should run only when a condition is true. A condition is a question Python can evaluate. The symbol `>` means greater than. The colon ends the question and introduces the instructions it controls.",
    why: "Python reads the condition before deciding whether to enter the indented group of instructions. That group is called a block. Use Enter after the colon, then four spaces at the start of each line in the block.",
    er: "A dispatch checklist can have a step that applies only if a crew is free. The condition decides whether to carry out that step.",
    parts: [
      ["free = 2\n", "Count", "Record an available count."],
      ["if ", "Keyword", "Begin the question. Leave a space before the name."],
      ["free > 0", "Condition", "Is the count greater than zero?"],
      [":\n", "Colon", "Finish the header and continue on a new line."],
      [
        '    print("Open")',
        "Body",
        "Four leading spaces place this line inside the decision.",
      ],
    ],
    output: "Open",
    compare: [
      'free = 0\nif free > 0:\n    print("Open")',
      "No printed output",
      "Zero fails the test. A skipped call produces no message at all.",
    ],
    tryIt:
      "Run with a count of two and then zero. Delete the colon, run again, and look for the line number in the syntax error.",
    tip: "Test both sides of a threshold and the boundary itself. For `> 0` try −1, 0 and 1. Zero separates `>` from `>=`.",
    trap: "A colon belongs at the end of the condition header. Ordinary assignment and print statements need no trailing colon.",
    quiz: 'if %n > 0«:»\n    print("%w")⇒%w',
    ask: "Which single punctuation mark ends this condition and introduces its block?",
    hint: "The header needs a boundary before the indented statement.",
    starter: 'waiting = 2\nif waiting > 0\n    print("Queue")',
    change:
      "Keep the condition and its indented action. Add the missing punctuation at the end of line 2.",
    target: "Queue",
    refs: [
      control + "#if-statements",
      docs + "reference/compound_stmts.html#the-if-statement",
    ],
  },
  {
    key: "indent",
    title: "Indentation changes what runs",
    goal: "Move a line into a block and move back out when the block ends.",
    idea: "Indentation means spaces at the start of a line. In a multiline block Python uses that left edge to decide which instructions belong together. Returning to the previous column ends the block. This is called a dedent.",
    why: "Use four spaces per level for standard Python style. Python requires a consistent deeper indent for the body. It does not require exactly four. This course uses four, and the editor can add them for you.",
    er: "In a checklist the indented items belong to one condition. The next item back at the main margin applies to everyone.",
    parts: [
      [
        "ready = False\nif ready:\n",
        "Condition",
        "This time the condition fails.",
      ],
      [
        "    ",
        "Four spaces",
        "These spaces put one call under the condition. Use the Indent key once.",
      ],
      ['print("Send")\n', "Conditional", "Skipped when ready is False."],
      [
        'print("Logged")',
        "Back to the margin",
        "Logging runs whether the condition passed or failed.",
      ],
    ],
    output: "Logged",
    compare: [
      'ready = False\nif ready:\n    print("Send")\n    print("Logged")',
      "No printed output",
      "With the second call indented, both calls are skipped.",
    ],
    tryIt:
      "Run as written. Place the cursor anywhere on the last line and tap Indent. Run again, then tap Outdent to reverse the change.",
    tip: "Turn on visible whitespace to compare the left edges of lines. Mixing tabs and spaces can make identical-looking lines behave differently.",
    trap: "An unexpected indent at the top of a script is an error. Add indentation only inside a block or for a continued expression.",
    quiz: 'if False:\n    print("%w")\nprint("Log %n")⇒Log %n',
    ask: "Which line still prints when the condition fails?",
    hint: "Look for the statement that begins all the way at the left edge.",
    starter: 'ready = False\nif ready:\n    print("Send")\n    print("Saved")',
    change:
      "Send only when ready, but always display Saved. Put the cursor on the last line and use Outdent once to bring it back to the left edge.",
    target: "Saved",
    refs: [lex + "#indentation", style + "#indentation"],
  },
  {
    key: "else",
    title: "Align if and else",
    goal: "Write two paths and make sure exactly one message appears.",
    idea: "Use `else` for the remaining case when an `if` condition fails. It has no condition of its own. Its header lines up with the `if` that owns it.",
    why: "Python chooses one branch and skips the other. An indented action after each colon belongs to that branch. Use `>=` when equality needs to count too.",
    er: "A dispatcher either assigns an available team or queues the call. The two outcomes belong to one decision.",
    parts: [
      ["teams = 0\n", "Input", "Simulate a shift with no free crews."],
      ["if teams >= 1:\n", "Test", "At least one team includes exactly one."],
      [
        '    print("Assign")\n',
        "True path",
        "Run only when the test succeeds.",
      ],
      [
        "else:\n",
        "Alternative",
        "Return to the same column as if. Start the other path.",
      ],
      [
        '    print("Queue")',
        "False path",
        "The condition failed, so this message appears.",
      ],
    ],
    output: "Queue",
    compare: [
      'teams = 1\nif teams >= 1:\n    print("Assign")\nelse:\n    print("Queue")',
      "Assign",
      "Changing only the input to one switches which branch runs.",
    ],
    tryIt:
      "Change teams from zero to one. Run. Then change `>=` to `>` and run again. Notice the difference at exactly one.",
    tip: "Use one if/else when choices exclude each other. Two independent if statements can both run if their conditions overlap.",
    trap: "An else indented underneath a print call does not match the intended if. Compare the left edges of the headers.",
    quiz: 'teams = %n\nif teams >= 6:\n    print("Assign")\nelse:\n    print("Queue")⇒~Queue;Assign;Queue;Assign;Assign;Assign;Queue~',
    ask: "Which message appears for this count?",
    hint: "Decide whether the number reaches the threshold before reading either message.",
    starter:
      'if teams >= 1:\n    print("Assign")\n    else:\n    print("Queue")',
    change:
      "The lab supplies `teams`. Align the two decision headers. Keep both actions indented one level. Test zero and a positive count.",
    target: "Queue",
    cases: [
      [{ teams: 0 }, "Queue"],
      [{ teams: 1 }, "Assign"],
      [{ teams: 5 }, "Assign"],
    ],
    refs: [control + "#if-statements", expr + "#comparisons"],
  },
  {
    key: "brackets",
    title: "Square brackets and positions",
    goal: "Choose a value from an ordered list using its position.",
    idea: "Use `[ ]` around a comma-separated group to create a list. Put `[ ]` after a list name to select an item by its position, called its index. The first position is zero.",
    why: "An index counts how far to move from the start. Index 0 stays on the first item. Index 1 moves one step forward to the second. Parentheses would ask Python to call the list.",
    er: "On a queue board, the person at the front has zero people ahead. The next person has one ahead.",
    parts: [
      ["bays = ", "Store", "Give the list a name."],
      [
        '["East", "West"]\n',
        "Build list",
        "Square brackets keep both items in order.",
      ],
      ["print(bays", "Use the list", "Get the current list."],
      ["[1]", "Select", "Move one position from the start."],
      [")", "Display", "Print only the selected string."],
    ],
    output: "West",
    compare: [
      'bays = ["East", "West"]\nprint(bays[0])',
      "East",
      "Index 0 means the first item. An index of 2 would be beyond this two-item list.",
    ],
    tryIt:
      "Try the positions 0, 1 and 2. Read the error for 2 and count how many positions actually exist.",
    tip: "For a nonempty list, `items[-1]` gets the last item even if its length changes. It still fails on an empty list.",
    trap: "`bays(1)` requests a call. `bays[1]` requests an item. The kind of bracket changes the operation.",
    quiz: 'bays = ["%w", "Unit %n"]\nprint(bays[1])⇒Unit %n',
    ask: "Which text sits one place after the start?",
    hint: "Count zero for the first item and one for the next.",
    starter: "print(bays(0))",
    change:
      "The lab supplies a list named `bays`. Change the inner pair of symbols to select the first item. Keep the outside call.",
    target: "North",
    cases: [
      [{ bays: ["North", "South"] }, "North"],
      [{ bays: ["West"] }, "West"],
    ],
    refs: [intro + "#lists", expr + "#subscriptions"],
  },
  {
    key: "mapping",
    title: "Braces, keys and a different colon",
    goal: "Look up a value by its label in a dictionary.",
    idea: "A dictionary connects keys to values. Write a pair as `key: value` inside curly braces. Here the colon separates the label from its value. Square brackets after the dictionary retrieve the value for a key.",
    why: "The dictionary uses the key you supply. Reordering the pairs makes no difference to a lookup. A quoted key is text. A bare name would be looked up first.",
    er: "Use a named field on a report when you need a particular count, even if someone rearranges the columns.",
    parts: [
      ["board = {", "Open dictionary", "The curly brace begins the mapping."],
      [
        '"open": 3, ',
        "First pair",
        "A colon joins a key and its value. A comma separates pairs.",
      ],
      ['"held": 1}\n', "Second pair", "The closing brace ends the dictionary."],
      ["print(board", "Use the map", "Read the dictionary."],
      [
        '["open"])',
        "Lookup",
        "The square brackets select the value for the text key open.",
      ],
    ],
    output: "3",
    compare: [
      'board = {"held": 1, "open": 3}\nprint(board["open"])',
      "3",
      "The order changed but the key still leads to three.",
    ],
    tryIt:
      'Change the key inside the square brackets to `"held"`, run it, then try a key that is absent. Read the KeyError.',
    tip: 'Use `board.get("held", 0)` when zero is a valid fallback for a missing value. If absence indicates a data problem, keep the explicit lookup.',
    trap: "`{}` creates an empty dictionary. `[]` creates an empty list. They have different lookup rules.",
    quiz: 'board = {"%w": %n, "held": %m}\nprint(board["%w"])⇒%n',
    ask: "What number is paired with the requested key?",
    hint: "Match the quoted key inside the square brackets to the key before a colon.",
    starter: 'print(board["held"])',
    change:
      'The lab supplies `board`. Display the value for the key `"open"`, including when it is zero. Keep the lookup in the call.',
    target: "4",
    cases: [
      [{ board: { open: 4, held: 1 } }, "4"],
      [{ board: { held: 3, open: 0 } }, "0"],
    ],
    refs: [objects + "#dictionaries", expr + "#dictionary-displays"],
  },
  {
    key: "dot",
    title: "A dot finds a method",
    goal: "Read a method call and know which piece runs first.",
    idea: "An object is a value that can have its own data and operations. A dot looks up something on the object. A function you call through the object is a method. The string method `upper()` gives back uppercase text.",
    why: "Python needs the argument for print first. It looks up the string, calls its method and passes the new text to print. The original string remains unchanged.",
    er: "A dashboard can display a label in capitals while preserving the exact original entry in the source record.",
    parts: [
      ['unit = "West"\n', "Store", "The original text uses mixed case."],
      ["print(", "Outer call", "This waits for a value to print."],
      ["unit", "Receiver", "The operation acts on this value."],
      [
        ".upper",
        "Method",
        "The dot finds the uppercase operation on the string.",
      ],
      ["()", "Call it", "No extra arguments are needed."],
      [")", "Display", "Print the text returned by the method."],
    ],
    output: "WEST",
    compare: [
      'unit = "West"\nunit.upper()\nprint(unit)',
      "West",
      "The new text was discarded. The name unit still points to the original string.",
    ],
    tryIt:
      "Replace `upper` with `lower`. Run again. Add a new line displaying the original value of `unit` to see what stayed unchanged.",
    tip: "Methods can be chained. `label.strip().upper()` removes outer whitespace before converting the remaining text to uppercase. The order is left to right here.",
    trap: "Leaving the parentheses off a method refers to the operation itself. It does not perform the conversion.",
    quiz: 'unit = "%w %n"\nprint(unit.upper())⇒~BAY 3;ROOM 7;ZONE 4;DESK 9;UNIT 6;TEAM 8;WARD 5~',
    ask: "What label is sent to print after the string method runs?",
    hint: "Transform the letters. Leave the number and space in place.",
    starter: "print(unit.upper)",
    change:
      "The lab supplies a text label. Finish calling the uppercase method inside the display call. Keep both pairs of parentheses balanced.",
    target: "EAST",
    cases: [
      [{ unit: "East" }, "EAST"],
      [{ unit: "Bay 7" }, "BAY 7"],
    ],
    refs: [
      docs + "library/stdtypes.html#str.upper",
      expr + "#attribute-references",
      calls,
    ],
  },
  {
    key: "return",
    title: "Define, call and return",
    goal: "Tell the difference between returning a value and printing it.",
    idea: "Use `def` to define your own function. In the definition, a parameter names a slot for input. When you call the function, an argument fills that slot. Use `return` to send a result back to the caller.",
    why: "Defining a function records how to do a job. The body runs when you call it. A returned number can feed another calculation or display. Printing inside the function alone would leave the caller with the special value `None`.",
    er: "A lab delivers a value back to the chart. A separate screen chooses how to display that value. Returning and printing divide the work the same way.",
    parts: [
      ["def ", "Define", "This keyword starts a function definition."],
      [
        "spare(total):\n",
        "Name and input",
        "The name is spare. The parameter total receives the caller’s number. A colon starts the body.",
      ],
      [
        "    return total - 1\n",
        "Send back",
        "Return one less than the input. This ends the function call.",
      ],
      ["print(", "Outer call", "Wait for the result."],
      [
        "spare(5)",
        "Inner call",
        "Supply five for total, so the returned number is four.",
      ],
      [")", "Show", "The display function receives four."],
    ],
    output: "4",
    compare: [
      "def spare(total):\n    print(total - 1)\nprint(spare(5))",
      "4\nNone",
      "The inner display writes four. Without a return statement the function gives back None, which the outer display prints.",
    ],
    tryIt:
      "Change the argument 5 to 8 and run. Then add a second call on a new line at the left edge. Reuse the same definition.",
    tip: "Keep calculations independent of the user interface. A function that returns its answer is easy to reuse from a website, a test or a scheduled job.",
    trap: "An indented call can accidentally become part of the function body. Return to the left edge when you want to call your new function from outside it.",
    quiz: "def spare(n):\n    return n - 1\nprint(spare(%n))⇒%n-1",
    ask: "What number does the outer call display?",
    hint: "Put the supplied number in place of n, then follow the return line.",
    starter: "def spare(n):\n    print(n - 1)\nprint(spare(total))",
    change:
      "The lab supplies `total`. Change the function body so it returns one less than its input. Let the last line do all the printing.",
    target: "5",
    cases: [
      [{ total: 6 }, "5"],
      [{ total: 1 }, "0"],
      [{ total: 10 }, "9"],
    ],
    refs: [
      control + "#defining-functions",
      docs + "reference/simple_stmts.html#the-return-statement",
    ],
  },
  {
    key: "repair",
    title: "Read an error and repair a handoff",
    goal: "Locate a syntax error, fix a name and verify the result on a different shift.",
    idea: "An error message gives you evidence. Start near its end with the error type. Find the line number, then inspect that line and the one above. Change one thing and rerun.",
    why: "A SyntaxError means Python could not read the program’s structure. No line of that script runs. A NameError happens during execution when Python cannot find a name. A program can also run successfully and give the wrong result. That is a logic error.",
    er: "When two monitors disagree, first check the signal and source. Once the reading is reliable, compare it with what you expected. A program needs both checks too.",
    parts: [
      [
        "staffed = 6\n",
        "Inputs",
        "Start with a known shift so you can predict the result.",
      ],
      ["used = 2\n", "Second value", "Two places are occupied."],
      [
        "free = staffed - used\n",
        "Calculation",
        "Subtract occupied places from staffed places.",
      ],
      [
        'print("Open", free)',
        "Message",
        "Use the exact stored name. Print adds the separating space.",
      ],
    ],
    output: "Open 4",
    compare: [
      'free = 4\nprint("Open", Free)',
      "NameError on line 2",
      "Python looked up capitalized Free. The first line only defines lowercase free.",
    ],
    tryIt:
      "Break the final call by removing its closing parenthesis. Run and repair it. Then change the minus to a plus and ask why the result is wrong even though it runs.",
    tip: "Shrink a fault to the smallest input that still fails. Keep that input as a regression test so the same mistake cannot silently return later.",
    trap: "A caret can point to where Python finally noticed a problem. Check the previous line for an unfinished quote, bracket or call.",
    quiz: 'staffed = %m\nused = %n\nfree = staffed - used\nprint("Open", free)⇒Open %n',
    ask: "What complete label should this shift display?",
    hint: "Compute the count, then include the label and the space supplied by print.",
    starter: 'free = staffed - used\nprint("Open", Free',
    change:
      "The lab supplies `staffed` and `used`. Run the broken program. Repair one error at a time on line 2. Keep the calculation and print the label with the changing count.",
    target: "Open 5",
    cases: [
      [{ staffed: 8, used: 3 }, "Open 5"],
      [{ staffed: 3, used: 3 }, "Open 0"],
      [{ staffed: 11, used: 2 }, "Open 9"],
    ],
    refs: [errors, print],
  },
];

export const introId = (b: Primer) => "1-basics-" + b.key;
export function introLesson(b: Primer): Lab {
  return {
    title: b.title,
    refs: b.refs,
    why: b.why,
    er: b.er,
    demo: b.parts.map((p) => p[0]).join(""),
    task: b.ask,
    code: b.quiz,
    hint: b.hint,
    runnable: true,
    primer: b,
    teaching: {
      objective: b.goal,
      foundation: b.idea,
      steps: b.parts.map((p) => p[2]),
      trap: b.trap,
      output: b.output,
      question: b.tryIt,
      explanation: b.compare[2],
    },
  };
}
export const introUnits = [
  {
    title: "How to read and type Python",
    why: "Start inside the app. Learn what each mark does, run a worked example and change one detail at a time.",
    example:
      "Read the example, try it in the built-in editor, then predict a result and fix a line.",
    order: basics.slice(0, 8).map(introId),
  },
  {
    title: "Names, keywords and operators",
    why: "Decide when characters mean text, a calculation or a name. Learn which spaces Python needs to read your instructions.",
    example:
      "Compare the count on a dispatch board with a target without accidentally replacing it.",
    order: basics.slice(8, 16).map(introId),
  },
  {
    title: "Blocks, brackets and functions",
    why: "Follow a decision by reading the left margin. Pick the right brackets, call a function and repair a handoff report.",
    example: "Use changing shift data to test both paths of a decision.",
    order: basics.slice(16).map(introId),
  },
];
