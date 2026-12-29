import type { Entry } from "./stack.ts";

// Advice is deliberately separate from the scoring rules. No solution text.
export const fieldNotes: [string, string][] = [
  [
    "Read an unfamiliar call from the innermost parentheses outward. Write down the value each call hands to the next.",
    "Printing two values can hide a difference in type. Use `type(value)` and `repr(value)` to inspect a surprising result.",
  ],
  [
    "Before a commit, read the staged diff from top to bottom. In Git use `git diff --staged`. Check the actual files that will ship.",
    "A file can have both staged and unstaged edits. An empty ordinary diff does not prove that the next commit is empty.",
  ],
  [
    "Try the smallest allowed set, the empty case when permitted, and an example with repeated elements. Write the quantifier that each case tests.",
    "A proof of existence can use one witness. A universal claim can fail on a single counterexample.",
  ],
  [
    "Count the expensive operation for input sizes n and 2n. Keep the input distribution fixed, then change the distribution.",
    "A fast average can hide a worst case. Sorted input, repeated values and skewed trees can change the dominant cost.",
  ],
  [
    "Draw one row per operation and one column per thread. Mark the last write each read could observe.",
    "A single source line can involve several operations. Trace the interruption between reading a value and storing the replacement.",
  ],
  [
    "Divide a request into resolution, connection, secure handshake, response time and transfer. Record which portion dominates.",
    "A reused connection skips setup work. Keep first-request timings separate from requests that reused the connection.",
  ],
  [
    "Write down what one result row represents before joining tables. Count rows and distinct keys before and after the join.",
    "Joining two one-to-many relationships can multiply the records used by an aggregate. Test a parent with two children on each side.",
  ],
  [
    "Complete the whole flow using only the keyboard. Check where focus moves both when a dialog opens and when it closes.",
    "A visual rearrangement in CSS can leave keyboard and reading order unchanged. Compare source order with the screen.",
  ],
  [
    "For a request that changes state, simulate a committed write followed by a lost response. Decide how the caller can safely retry it.",
    "A timeout alone cannot tell a client whether the write succeeded. A repeated request needs a defined outcome.",
  ],
  [
    "Write a failing test for the observed behavior first. Separate a behavior change from a cleanup so a reviewer can see exactly which decision changed.",
    "An example test can pass while the contract fails. Add a test of a property that should hold for many inputs.",
  ],
  [
    "Trace the shortest input that can separate two machine states. Record the state after each symbol and whether the input is accepted.",
    "A recognizer can keep running on a rejected input. Proving it always halts takes a separate argument.",
  ],
  [
    "Draw the boundary where data changes hands. For each crossing record who authenticates the caller and who checks access to this exact resource.",
    "Being signed in answers an identity question. Permission still depends on the requested action and resource. Use synthetic data for practice.",
  ],
  [
    "Pair every release with a signal that would trigger rollback. Rehearse the previous application version against the new schema in a test environment.",
    "Rolling back an image does not automatically undo a database change. Check that old readers can still interpret new rows.",
  ],
  [
    "Write the invariant first. Now delay one message, deliver another twice and restart a replica. Look for the first moment that violates it.",
    "A successful retry can conceal an earlier successful attempt. Measure unique effects as well as request counts.",
  ],
  [
    "For an ontology change, write a question the graph must answer and a second one it must leave unsupported. Run both before and after inference.",
    "Missing evidence in an open-world model does not establish that a claim is false. Keep inference and data validation separate.",
  ],
  [
    "Label every matrix dimension and physical unit before doing algebra. Use a two-row example to check shape and direction by hand.",
    "An expression can have a valid shape yet align the wrong axes. Use unequal dimensions when testing a new transformation.",
  ],
  [
    "Record the exact time a prediction would be made. Remove any feature that first becomes available after that moment, then compare performance.",
    "A random split can put records for the same entity on both sides. Test the split that matches your deployment question.",
  ],
  [
    "Try to fit a tiny fixed batch before scaling training. Record shapes, loss and gradient sizes from the same step.",
    "A training loop can run while a parameter never changes. Compare one parameter before and after the optimizer step.",
  ],
  [
    "For each missed answer, save the retrieved passages and evaluate retrieval separately from generation. Include a question with no supporting passage.",
    "A correct-looking answer can cite unrelated evidence. Check whether the cited passage actually supports the specific claim.",
  ],
  [
    "Specify the files the agent may touch, a failing example and a test that must remain unchanged. Review the diff before running the result.",
    "If a patch edits the requirement and its tests together, the test count can remain green while behavior changes. Keep an independent case.",
  ],
  [
    "Write the primary outcome, stopping rule and exclusion criteria before collecting results. Label later explorations separately.",
    "Trying many analyses and reporting only the best one changes the meaning of the evidence. Preserve a record of all comparisons.",
  ],
  [
    "Pin the dataset version, split, preprocessing and measurement rule before matching a paper’s score. Record the first intermediate value that differs.",
    "The same aggregate score can hide different errors. Compare predictions or residuals on individual examples as well.",
  ],
  [
    "Name a result that would weaken your preferred explanation. Design one comparison that separates it from the strongest alternative.",
    "A new implementation and a new scientific finding are different claims. Make each claim traceable to its own evidence and limitations.",
  ],
  [
    "Choose a portfolio claim and link it to a runnable example, one measured outcome and an honest tradeoff. Ask someone else to reproduce it.",
    "A polished demo can depend on local state. Run the setup from a clean checkout and note the first undocumented assumption.",
  ],
];

export const labGuides: Record<string, [string, string]> = {
  lab1: [
    "Start at the left edge. Choose the display function, put one message in its call, then compare the result character by character.",
    "If the required output contains two words, keep their space inside the string. The symbol buttons insert straight quotes.",
  ],
  lab3: [
    "Write one display call for each line, in order. Press Enter between the complete calls.",
    "A script does not echo a bare expression like an interactive prompt. Give each visible result an explicit destination.",
  ],
  lab4: [
    "Fix the name first. Then locate the end of the message, the end of the call and the start of the comment.",
    "A hash inside a string is part of the label. Outside the string it can hide the rest of a line.",
  ],
  lab5: [
    "Group what belongs on one tray. Multiply that group by the number of trays and display the total.",
    "The parentheses around the whole display call serve a different purpose from a pair inside the arithmetic.",
  ],
  lab7: [
    "Fix the syntax until the first message appears. Then repair the operation on the next line and run again.",
    "A syntax error anywhere in the script prevents the entire script from starting. An execution error can happen after part of the output appears.",
  ],
  lab8: [
    "Write the unit label on its own line. Use the next call to calculate the available total from all three counts.",
    "Write down which counts overlap before subtracting. A blocked room counted twice would make capacity too small.",
  ],
  lab9: [
    "Use the supplied count. Apply both changes to a named value, then display the updated value.",
    "Run a second example mentally from a starting count of zero. This catches a fixed answer disguised as a calculation.",
  ],
  lab10: [
    "Convert the supplied text first. Apply the numeric change to the converted value, then display it.",
    "Converting a count removes leading zeroes. Preserve the original text when those zeroes identify a record.",
  ],
  lab11: [
    "Place the changing expression inside the formatted message. Check the gap before the inserted value.",
    "Compare the literal part with the target one character at a time. Spaces outside the string will never fix the label.",
  ],
  lab12: [
    "Write a comparison that works below, at and above the boundary. Display its Boolean result directly.",
    "Trace the exact threshold first. It separates an inclusive comparison from a strict one.",
  ],
  lab13: [
    "Use the supplied count to choose a branch. Put one message under each header and verify the two paths.",
    "For an if/else pair, both headers start in the same column. Their bodies sit one level deeper.",
  ],
  lab14: [
    "Select the two requested positions. Display them in the requested order on separate lines.",
    "A single-item list has the same first and last item. The output still needs two lines.",
  ],
  lab15: [
    "Separate the fields before selecting them. Convert the selected text to numbers and display the calculation.",
    "Use a row with a very large middle value to detect whether the wrong field contributes to the total.",
  ],
  lab16: [
    "Read the requested key from the supplied mapping. Use the fallback only when that key is missing.",
    "A stored count of zero is a real count. Test missing and zero as separate cases.",
  ],
  lab17: [
    "Define the named function with the requested inputs. Return its result inside the definition. Call and display it at the left margin.",
    "A grader may call the function again with other values. Keep it independent of variables outside the definition.",
  ],
  lab18: [
    "Set a starting total before the loop. Update it only for qualifying items. Display once after leaving the loop.",
    "Test an empty list. If a value is created only inside the loop it may never exist.",
  ],
  lab19: [
    "Identify the first and last included terms. Choose a range boundary, calculate the sum and display it.",
    "Trace the smallest permitted input. Most boundary errors are easier to see with one item.",
  ],
  lab20: [
    "Keep a count of completed passes. Each pass must change the pending count and move toward the stopping condition.",
    "For an odd count, ask what happens on the last partial pass. Also test a queue that starts empty.",
  ],
  lab21: [
    "Track which identifiers have appeared and which have repeated. Display the number of distinct repeated identifiers.",
    "A third occurrence of one identifier should not create a second repeated identifier.",
  ],
  lab22: [
    "Open the supplied file inside a with block. Process every line and count only those with visible content.",
    "Whitespace-only lines can look empty on screen. Inspect the value after removing outer whitespace.",
  ],
  lab23: [
    "Preserve the file’s existing contents, write one complete new line and close the file before reading the new count.",
    "A count can be correct even when the file is wrong. Check the file contents yourself after the count passes.",
  ],
  lab24: [
    "Try the conversion. Give an invalid value its own path and keep unexpected failures visible.",
    "Keep the protected block narrow so an unrelated calculation error does not get mistaken for bad input.",
  ],
  lab25: [
    "Define the class. Store the starting count on each new instance. Update only the first object, then display both counts.",
    "Use two different starting values to catch state accidentally shared between instances.",
  ],
  lab26: [
    "Compute the number of boxes before rounding. Display a whole number that also covers a partial box.",
    "Test a full box and one extra item. Exact multiples can hide an incorrect rounding rule.",
  ],
  lab27: [
    "Define the requested function with the exact parameter name. Annotate both input and result. Call it and display the returned number.",
    "Annotations describe a contract. The function body still needs to produce the promised type.",
  ],
};
export function action(n: Entry) {
  if (n.warm) return labGuides[n.warm.key]?.[0];
  if (n.part === "trace")
    return "Read the sample. Enter only its printed line in Printed output, then choose Check prediction.";
  if (n.part === "break")
    return "Compare the actual result of each call with its expected return. Select the single mismatched case, then choose Check case.";
  if (n.part === "test")
    return "Keep the test(candidate) header. Write indented assertions for at least two different inputs below, including the failing case. Run tests to check both implementations.";
  if (n.part === "implement")
    return "Edit the body of solve(x). Return a value for each input and choose Run tests. Check the rule against every listed input.";
  if (n.part === "field")
    return "Predict what your saved code will return. Run the comparison and record what the result tells you.";
  if (n.practical)
    return "Write a complete solve(x) function. Return the requested value for each input, then run the full test set.";
}
