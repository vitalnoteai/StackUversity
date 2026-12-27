import { useState } from "react";
import { BookOpen, ChevronDown } from "lucide-react";

const grammar = [
  [
    "Spaces",
    [
      [
        'print("Room 4")',
        "Room 4",
        "Inside text, a space is a real character.",
      ],
      [
        'print( "Room 4" )',
        "Room 4",
        "Padding inside parentheses is legal. Prefer the first spelling.",
      ],
      [
        'print("Room4")',
        "Room4",
        "Removing a space inside the quotes changes the label.",
      ],
      [
        "if ready:",
        "Two words",
        "A gap separates a keyword from a name. “ifready” would be one name.",
      ],
      [
        "free = 6 - 2",
        "free holds 4",
        "One space on each side of these operators improves readability.",
      ],
      [
        'if ready:\n    print("Go")',
        "Indented body",
        "Start at the margin. Use four spaces for each block level. Line up siblings and move back out when the block ends.",
      ],
      [
        'print("A", "B")',
        "A B",
        "Place a space after the comma for style. The display function adds its own separator.",
      ],
    ],
  ],
  [
    "Quotes",
    [
      [
        `print('West')`,
        "West",
        "A pair of straight single quotes encloses text. Straight double quotes also work.",
      ],
      [
        `print("I'm here")`,
        "I'm here",
        "Use the other kind outside when the message contains an apostrophe.",
      ],
      [
        `print('He said "go"')`,
        'He said "go"',
        "The outer pair defines the boundary. The inner marks are printed.",
      ],
      [
        `print("A\\nB")`,
        "A\nB",
        "A backslash can start an escape sequence. Backslash followed by n makes a new line in this string.",
      ],
      [
        'print(f"Bay {n}")',
        "Bay 2 when n is 2",
        "An f before a quoted string inserts values inside braces.",
      ],
      [
        'print("Bay #2")  # note',
        "Bay #2",
        "A hash outside a string starts a comment. Inside it is text.",
      ],
    ],
  ],
  [
    "Symbols",
    [
      [
        'print("Go")',
        "Go",
        "After a name, parentheses request a function call. A comma can separate multiple arguments.",
      ],
      [
        "2 * (3 + 1)",
        "8",
        "In a calculation, parentheses group what must happen first.",
      ],
      [
        "ids = [4, 9]\nprint(ids[0])",
        "4",
        "Square brackets create lists or select items by index. The first index is zero.",
      ],
      [
        'd = {"A": 4}\nprint(d["A"])',
        "4",
        "Braces hold key and value pairs in a dictionary. The colon separates a key and a value.",
      ],
      [
        'seen = {"A", "A"}',
        "One distinct item",
        "Braces around values without keys make a set. Use set() for an empty one.",
      ],
      [
        '"north".upper()',
        "NORTH",
        "A dot finds a method on a value. The parentheses call it.",
      ],
      [
        "if free > 0:",
        "Start a block",
        "A colon ends the header of a decision, loop or function definition.",
      ],
    ],
  ],
  [
    "Names",
    [
      [
        "open_bays = 3",
        "Store a count",
        "Use letters, digits and underscores. A name cannot start with a digit. Capitalization matters.",
      ],
      [
        "print(open_bays)",
        "3 after the line above",
        "A bare name retrieves its value. A quoted name gives the literal text.",
      ],
      [
        "print · len · int · str",
        "Built-ins",
        "These names are available without importing anything. Avoid replacing them with your own variables.",
      ],
      [
        "if · else · def · return",
        "Keywords",
        "Python reserves these for grammar. Use them only in their proper positions, never as variable names.",
      ],
      [
        "True · False · None",
        "Special values",
        "The first two stand for yes and no. None often signals that a result is missing. Keep the capitalization.",
      ],
    ],
  ],
  [
    "Operators",
    [
      [
        "n = 4",
        "Store 4",
        "Assignment gives a value a name. The right side is evaluated first.",
      ],
      [
        "n == 4    n != 4",
        "Equal · unequal",
        "Pick one expression to compare values. Keep each operator together.",
      ],
      [
        "<   <=   >   >=",
        "Order",
        "Include the equals sign to count the boundary.",
      ],
      [
        "+   -   *   /",
        "Arithmetic",
        "Add, subtract, multiply and divide. Multiplication and division run before addition and subtraction.",
      ],
      [
        "7 // 2    7 % 2    2 ** 3",
        "3 · 1 · 8",
        "Floor division, remainder and powers. Read each as a separate expression.",
      ],
      [
        "and   or   not",
        "Logic",
        "For Boolean inputs, require both, accept either or reverse the result.",
      ],
    ],
  ],
  [
    "Blocks",
    [
      [
        'if ready:\n    print("Go")\nelse:\n    print("Wait")',
        "Choose one path",
        "Align if and else. Indent the work beneath each heading.",
      ],
      [
        "for item in items:\n    print(item)",
        "Visit each item",
        "Use for to repeat a block for each member of a collection.",
      ],
      [
        "while n > 0:\n    n = n - 1",
        "Repeat while true",
        "Ensure the condition can eventually become false.",
      ],
      [
        "def double(n):\n    return n * 2",
        "Define a function",
        "def names a reusable operation. The indented return sends a value back.",
      ],
      [
        "print(double(3))",
        "6 after that definition",
        "The inner call finishes first. It gives the result to the outer display call.",
      ],
    ],
  ],
] as const;
export function Grammar({ start = 0 }: { start?: number }) {
  const [tab, set] = useState(start);
  return (
    <details className="syntax-book">
      <summary>
        <BookOpen size={17} />
        Python grammar guide
        <ChevronDown size={16} />
      </summary>
      <div
        className="grammar-tabs"
        role="group"
        aria-label="Choose a Python rule"
      >
        {grammar.map(([label], i) => (
          <button
            type="button"
            key={label}
            onClick={() => set(i)}
            aria-pressed={tab === i}
          >
            {label}
          </button>
        ))}
      </div>
      <small>
        Each entry shows a rule. In a row of separate examples, read each
        expression on its own.
      </small>
      {grammar[tab][1].map(([code, result, why]) => (
        <div key={code} className="grammar-row">
          <code>{code}</code>
          <strong>{result}</strong>
          <span>{why}</span>
        </div>
      ))}
    </details>
  );
}

export function errorTip(message: string) {
  if (/invalid character|U\+201[89CD]/i.test(message))
    return "Use the straight quote keys under the editor for string boundaries. Check for punctuation pasted from a document.";
  if (/unterminated string|EOL while scanning/i.test(message))
    return "Find the first quote on this line. Follow the text to the matching quote of the same kind. Check for an apostrophe in the middle.";
  if (/never closed|unmatched|does not match opening/i.test(message))
    return "Start with the innermost pair of symbols and work outward. Inspect the previous line too.";
  if (/IndentationError|TabError/i.test(message))
    return "Use Show spaces to compare the left edges. Indent the block once after a colon and outdent when the block ends.";
  if (/expected ':'/.test(message))
    return "Check the very end of the header before the indented line.";
  if (/NameError/.test(message))
    return "Compare the spelling and capital letters with the line that defined this name. If it is a message, check for quotes.";
  if (/TypeError/.test(message))
    return "Identify each value’s type. Check for a quoted number, a missing comma or a pair of parentheses where you meant to select an item.";
  if (/IndexError/.test(message))
    return "Count from zero. The last nonnegative index is one less than the list length.";
  if (/KeyError/.test(message))
    return "Compare the requested key with the available labels, including capitalization and spaces.";
  if (/SyntaxError/.test(message))
    return "Inspect the reported line and the one above. Check the punctuation pairs, keyword spelling and whether two words need a space.";
  return "";
}
