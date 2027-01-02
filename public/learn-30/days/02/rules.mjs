// The game and the private grader use the same frozen, versioned task definitions.
export const calls = [
  {
    title: "A late cancellation",
    skill: "reassignment",
    task: "Two visits are cancelled. Predict the two lines on the handoff slip, in order.",
    code: "visits = 19\nopening = visits\nvisits = visits - 2\nprint(opening)\nprint(visits)",
    choices: ["17 then 17", "19 then 17", "19 then 19", "17 then 19"],
    key: 1,
    hint: "Look at the name on the left of line 3. Which name does print read first?",
    why: [
      "Only visits receives the subtraction. The opening record stays at 19.",
      "The slip prints the original 19 first. Reassigning visits makes its current value 17.",
      "Line 3 saves 19 minus 2 back to visits before the second print.",
      "Those are the right two values in reverse order. The first print reads opening."
    ]
  },
  {
    title: "Split the callback list",
    skill: "floor division and modulo",
    task: "Six coordinators share callbacks. Three calls arrive. What prints for each coordinator and then for the waiting list?",
    code: "calls = 26\ncalls = calls + 3\nprint(calls // 6)\nprint(calls % 6)",
    choices: ["4 then 2", "5 then 4", "4 then 5", "5 then 0"],
    key: 2,
    hint: "Multiply your first number by six, then add the second. Compare that with the updated list.",
    why: [
      "That split accounts for 26 calls. Include the three new calls first.",
      "Five is the number left over. Python prints the whole share first.",
      "Each coordinator gets four. Six times four accounts for 24 of the 29 calls, so five wait.",
      "Five calls each would require 30 calls. Only 29 are available."
    ]
  },
  {
    title: "Rescue the batch label",
    skill: "text conversion",
    task: "The label lost its two zeros. Replace only line 3 so the two lines print 008 then 10.",
    code: 'label = "008"\ncount = 0\nlabel = int(label) + 2\nprint(label)\nprint(count)',
    line: 3,
    choices: ["count = int(label) + 2", 'count = label + "2"', "label = count + 2", "count = int(label)"],
    key: 0,
    hint: "Keep the label as text. Store the addition in the field that still holds zero.",
    why: [
      "int reads 008 as the number 8. The sum goes into count, leaving the original text intact.",
      "Text plus text joins the characters. That would print 0082 on the second line.",
      "This overwrites the label with 2 and leaves count at zero.",
      "This stores 8. The two new arrivals still need to be added."
    ]
  },
  {
    title: "Catch the cutoff",
    skill: "comparison at equality",
    task: "A batch of 10 or more needs a second reviewer. Replace the condition on line 2. Exactly 10 must print Review then Filed, 9 must print Ready then Filed, and 11 must print Review then Filed.",
    code: 'size = 10\nif size > 10:\n    print("Review")\nelse:\n    print("Ready")\nprint("Filed")',
    line: 2,
    choices: ["if size == 10:", "if size < 10:", "if size > 10:", "if size >= 10:"],
    key: 3,
    hint: "Which comparison admits both 10 and 11? The last print is outside the branches.",
    why: [
      "Equality alone misses every batch larger than 10.",
      "This sends 9 to Review. The rule applies to larger batches.",
      "The original test excludes the exact cutoff. Ten would go to Ready.",
      "Greater than or equal includes 10 and every larger value. The final print runs either way."
    ]
  },
  {
    title: "Save the right record",
    skill: "text and integer fields",
    task: "Pick the row that preserves the original label and stores the updated count as a number. Quotation marks here mean text.",
    code: 'label = "015"\nwaiting = int(label)\nwaiting = waiting - 3',
    choices: ['"015"   |   "12"', '"015"   |   12', '15      |   12', '"015"   |   15'],
    key: 1,
    hint: "Read the first column as the original text. The second must support arithmetic.",
    why: [
      "The quotes would store 12 as text. The count must be an integer.",
      "The label keeps its leading zero. The separate integer falls from 15 to 12.",
      "Saving a numeric label drops the leading zero.",
      "Fifteen was the opening count. Three were removed before this row was saved."
    ]
  },
  {
    title: "Audit a suggested route",
    skill: "remainder and branching",
    task: "A simulated assistant suggests Clear because four teams each got five tasks. Check the actual program. What should the dispatcher send?",
    code: 'waiting = 24\nwaiting = waiting - 1\nleft = waiting % 4\nif left > 0:\n    print("Hold")\nelse:\n    print("Clear")',
    choices: ["Clear · 0 left", "Hold · 5 left", "Hold · 3 left", "Clear · 3 left"],
    key: 2,
    hint: "The suggested share accounts for 20 tasks. Compare that to the current total.",
    why: [
      "That uses the opening 24. One task left the queue before allocation.",
      "Five is a complete share. Four teams took 20 of 23 tasks.",
      "The share was correct. The suggested route missed three remaining tasks, so the program prints Hold.",
      "Three is greater than zero. That selects the indented Hold line."
    ]
  },
  {
    title: "Wire up the task router",
    skill: "writing an assignment",
    task: "Write the missing assignment on line 3. Store the sum of waiting and added back in waiting. Use just those names, one = and one +. Try it with 14 and 3, then 12 and 4.",
    code: "waiting = 14\nadded = 3\n# your line here\nprint(waiting)",
    line: 3,
    hint: "Put the name that should change on the left. Put both names with + between them on the right.",
    key: null
  }
];
export function assignment(value) {
  // A single, explicitly bounded grammar. Never execute a submitted program.
  const compact = value.trim().replace(/[ \t]+/g," ");
  return /^waiting *= *(?:waiting *\+ *added|added *\+ *waiting)$/.test(compact);
}
export function reply(item, choice, value = "") {
  const q = calls[item - 1];
  if (!q) return null;
  if (q.choices) {
    if (!Number.isInteger(choice) || choice < 0 || choice > 3) return null;
    const correct = choice === q.key;
    return {correct, response: q.why[choice] + (correct ? "" : " Try another route.")};
  }
  const correct = assignment(value);
  const response = correct
    ? "Both tests pass. The same line saves 17 for the first batch and 16 for the second. Your router can use either input."
    : !value.includes("=") ? "An expression alone does not save its result. Use one equals sign to assign it."
    : !/^waiting\s*=/.test(value.trim()) ? "The router prints waiting. Give that name the result on line 3."
    : /[0-9]/.test(value) ? "A fixed number may work once. Use the two variable names so another batch works too."
    : "Use the two names once each on the right with a single + between them. This drill accepts only the requested assignment form.";
  return {correct,response};
}
export function board(added, line = "waiting = waiting + added") {
  if (!Number.isInteger(added) || added<0 || added>8 || !assignment(line)) throw new Error("Invalid board");
  line = /^waiting\s*=\s*added/.test(line.trim()) ? "waiting = added + waiting" : "waiting = waiting + added";
  const waiting = 14 + added, each = Math.floor(waiting/4), left = waiting%4;
  const route = left ? "Hold" : "Clear";
  const source = [
    "waiting = 14", "added = " + added, line,
    "each = waiting // 4", "left = waiting % 4",
    "print(waiting)", "print(each)", "print(left)",
    "if left > 0:", '    print("Hold")', "else:", '    print("Clear")'
  ].join("\n");
  return {waiting,each,left,route,source,output:[waiting,each,left,route].join("\n")};
}
export const lessons = [
  ["Keep the opening count", "You’re covering a fictional home health intake desk. A variable is a name for a value, like a field on the visit board. Read the right of = first. Then store that result under the name on the left.", "visits = 8\nlog = visits\nvisits = visits + 1\nprint(log)\nprint(visits)", "8\n9", "Assignment gives log its value. Reassignment updates visits alone. The print calls read each name in order."],
  ["Whole rounds or leftovers?", "Each packet goes to one person. With positive counts, / gives the average, // gives whole rounds and % gives the remainder.", "print(17 / 4)\nprint(17 // 4)\nprint(17 % 4)", "4.25\n4\n1", "Four people take four each. A quarter of a packet is no use to a reviewer, so one whole packet waits."],
  ["Read a label as a number", "A string (str) is text. Quotes mark its edges in code. An integer (int) stores a whole number. int converts digits for arithmetic. The assignment target is the name that receives the result.", 'tag = "007"\nqty = int(tag) + 1\nprint(tag)\nprint(qty)', "007\n8", 'The target is qty. The original tag keeps both zeros. Text joins instead, so "007" + "1" gives "0071".'],
  ["Follow one branch", "A comparison answers True or False. > means greater than, >= includes equality, < means less than and == checks equality. The colon starts a block. Its indented lines belong together.", 'n = 6\nif n >= 6:\n    print("Check")\nelse:\n    print("Wait")\nprint("Done")', "Check\nDone", "if runs its block when the condition is true. Otherwise else runs. The final print starts at the left margin and always prints."],
  ["From a variable to a row", "A table groups records with the same fields. Each row holds one record. Each column describes one field. Store a label as text and a count as an integer.", 'tag = "004"\nopen_tasks = int(tag) + 3\nprint(tag)\nprint(open_tasks)', "004\n7", 'One row would store "004" under label and 7 under count. The quotes in a row example show the type. print shows only the characters.'],
  ["Check a recommendation", "An AI tool can suggest a route from inputs. Test the suggestion against a rule before using it. This exercise uses a scripted suggestion.", 'total = 13\nleft = total % 3\nprint(left > 0)', "True", "The live total and team count are inputs. The comparison returns True because one task remains. A rule can check a suggested decision."],
  ["Build a reusable update", "Write a line that works even when the inputs change. The right side reads the old values before the left side changes.", "stock = 8\nextra = 2\nstock = stock + extra\nprint(stock)", "10", "The same assignment works for 11 and 2 and prints 13. Adding these integers in reverse order works too."]
];
export function script(index) {
  const i = index - 1, q = calls[i];
  if (!q) return "";
  return [q.task,q.code,...(q.choices || [])].join("\n");
}
export function teaching(index) {
  if (index >= 501 && index <= 507) return {prompt:"Worked example",response: lessons[index-501].join("\n\n")};
  if (index >= 601 && index <= 607) return {prompt:script(index-600),response:calls[index-601].hint};
  if ((index >= 700 && index <= 708) || (index >= 710 && index <= 718)) {
    const added = index % 10, data = board(added,index>=710?"waiting = added + waiting":undefined);
    return {prompt:"Arrivals set to " + added, response:data.source + "\n\n" + data.output};
  }
  return null;
}
