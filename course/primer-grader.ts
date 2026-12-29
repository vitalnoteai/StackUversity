import type { Primer } from "./basics.ts";
import { judge, type Spec } from "./grader.ts";

// The display and grader must agree, including lessons with no supplied inputs.
export function editSpec(b: Primer): Spec {
  return {
    mode: "warm",
    key: "basics-" + b.key,
    tests: [b.cases?.[0] ?? [{}, b.target]],
    hint: b.hint,
  };
}
export function checkEdit(b: Primer, program: string) {
  return judge(program, editSpec(b));
}

// The starter and supplied variables stay fixed. The first task isolates
// one observation the learner needs to make sense of the final handoff.
type Goals = readonly [
  question: string,
  result: string,
  goal: string,
  clue: string,
];
const goals: Record<string, Goals> = {
  read: [
    "What status does this door display right now?",
    "Closed",
    "The door has changed state. Display the opposite status in one word with an initial capital.",
    "Which characters belong to the message itself?",
  ],
  case: [
    "Which action is the display trying to call? Give its Python name.",
    "print",
    "The direction sign should display the name in the message with its original capitalization.",
    "Python distinguishes the spelling of an action from the words it displays.",
  ],
  pairs: [
    "How many opening parentheses in this call have no partner?",
    "1",
    "Make the arrival board display the message it received.",
    "Trace the boundaries of the call separately from the text.",
  ],
  quotes: [
    "How many different kinds of quote marks surround the dispatch label?",
    "2",
    "The dispatcher needs the label on screen with no quotation marks showing.",
    "Compare the two boundaries of the text.",
  ],
  apostrophe: [
    "How many single quote marks appear in this line?",
    "3",
    "Display the whole announcement. The contraction should read naturally.",
    "Which marks belong to the sentence itself?",
  ],
  spaces: [
    "What room label does the current program actually display?",
    "Room7",
    "The sign needs a visible space between the word and the room number.",
    "Which spaces are part of the displayed text?",
  ],
  comma: [
    "What does the current badge display?",
    "TeamWest",
    "The badge needs two separate words in their original order.",
    "Where do the two pieces of text meet?",
  ],
  lines: [
    "Which event does the current log show first?",
    "Departed",
    "Report the two events in chronological order. A team gets its assignment before it leaves.",
    "Read the log in execution order.",
  ],
  comments: [
    "What private note is visible after the room number? Include its marker.",
    "# local note",
    "Show the room label and its number, including the number sign. Keep the staff note off the public display.",
    "A mark inside a message belongs to that message.",
  ],
  types: [
    "What do these two pieces of text produce together?",
    "62",
    "The two entries are quantities. Report their total.",
    "How does the meaning of addition change with the kind of value?",
  ],
  arithmetic: [
    "Three bags contain four kits each. How many kits are in the bags?",
    "12",
    "Report the total inventory including the single loose kit.",
    "Which supplies come in groups?",
  ],
  group: [
    "Each team needs two kits and one spare. How many kits does one team need?",
    "3",
    "Report the number of kits for all three teams, including a spare for each team.",
    "Does each team get a spare in your calculation?",
  ],
  assign: [
    "What text does the current report display?",
    "room_count",
    "The report should show the number of rooms recorded in this case.",
    "What is the difference between a name and a value?",
  ],
  keywords: [
    "Which name in this example already has a special meaning in Python?",
    "class",
    "Report the team color recorded in the assignment.",
    "Can Python treat that word as an ordinary name?",
  ],
  tokens: [
    "What Boolean value is stored for this shift?",
    "True",
    "Report the opposite of this shift’s on-call status as a Python Boolean.",
    "Check where one word ends and another begins.",
  ],
  equals: [
    "How many bays does the first line record?",
    "4",
    "Report whether the recorded count equals four as a Python Boolean.",
    "What is the difference between storing a value and comparing it?",
  ],
  colon: [
    "How many people are waiting?",
    "2",
    "Show the queue status message when someone is waiting.",
    "Where does the decision end and its action begin?",
  ],
  indent: [
    "What Boolean controls whether this message can be sent?",
    "False",
    "Always confirm that the draft was saved. Announce sending only when it is ready.",
    "Which actions depend on readiness?",
  ],
  else: [
    "How many teams are available in this case?",
    "0",
    "Report the dispatch decision. A request can be assigned with at least one team. Otherwise it waits in the queue.",
    "Which path applies to this team count?",
  ],
  brackets: [
    "How many bays are on the list?",
    "2",
    "Report the name of the first bay on this list.",
    "What does a position in a sequence mean?",
  ],
  mapping: [
    "How many places are held on this board?",
    "1",
    "Report how many places are available to new arrivals.",
    "Which category describes availability?",
  ],
  dot: [
    "What is the unit’s label as received?",
    "East",
    "The radio display needs the same label in capital letters.",
    "What is the difference between an operation and its result?",
  ],
  return: [
    "How many items are available before setting one aside?",
    "6",
    "One item must stay in reserve. Report only the number left for use, once.",
    "What value does the caller receive?",
  ],
  repair: [
    "How many staffed places are still free?",
    "5",
    "The handoff needs the status word in the starter followed by the free count, separated by a space.",
    "Which values represent capacity and current use?",
  ],
};
export function primerGoals(b: Primer) {
  const [question, result, goal, clue] = goals[b.key];
  return { question, result, goal, clue };
}
