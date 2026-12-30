import { type Module } from "./model.ts";

export const booking: Module[] = [
  {
    chapter: "Build the reservation desk",
    lessons: [
      {
        key: "pick-slot",
        tool: "react",
        title: "Choose a time on a form",
        goal: "Control a list of available times with React state.",
        idea: "A dropdown offers several times but only one is selected. In a controlled React field, state holds that selection. The field reads its `value` from state, and `onChange` sends the new choice back. Any summary reading the same state then shows the time the customer picked.",
        why: "A select shows one of its option elements at a time. Its value comes from state. In onChange, read e.target.value just as you did for a text input. Labels give the choices a name. A new selection triggers a fresh render.",
        parts: [
          [
            "function App() {\n",
            "Component",
            "Return one form from the supplied App component.",
          ],
          [
            '  const [time,setTime] = React.useState("09:00");\n',
            "Initial choice",
            "Start at a value that appears in the list.",
          ],
          [
            "  return <div><label>Time <select value={time} onChange={e=>setTime(e.target.value)}>\n",
            "Connect",
            "Watch the select for changes and store each newly selected value.",
          ],
          [
            "    <option>09:00</option><option>10:00</option>\n",
            "Choices",
            "An option with no explicit value uses its displayed text.",
          ],
          [
            "  </select></label><output>{time}</output></div>;\n}",
            "Display",
            "The output mirrors the current choice.",
          ],
        ],
        output: "09:00",
        compare: [
          'function App() {\n  const [time,setTime] = React.useState("10:00");\n  return <div><label>Time <select value={time} onChange={e=>setTime(e.target.value)}>\n    <option>09:00</option><option>10:00</option>\n  </select></label><output>{time}</output></div>;\n}',
          "10:00",
          "The starting state selects a different option before the customer changes anything.",
        ],
        tryIt:
          "Choose the other option in the preview. Add an 11:00 option and verify you can select it.",
        tip: "If a choice becomes unavailable, tell the customer why they must choose again.",
        trap: "Changing the initial state alone leaves the form stuck unless onChange stores the user’s selection.",
        prediction: [
          "The state starts at 09:00. The customer selects 10:00.",
          "Which value is rendered in output?",
          "10:00",
        ],
        starter:
          'function App(){\n  const [time,setTime] = React.useState("10:00");\n  return <div><label>Time <select value={time}><option>10:00</option></select></label><output>{time}</output></div>;\n}',
        change:
          "Make a labeled Time selector that starts at 10:00 and also offers 11:00 and 12:00. Show the chosen value in output after every change.",
        hint: "Put an option inside select for each time. Call setTime with the event’s current value.",
        lab: {
          kind: "react",
          cases: [
            {
              before: "",
              want: "10:00,11:00,12:00|10:00",
              after:
                'return all("label select option").map(text).join(",")+"|"+text(one("output"))',
            },
            {
              before: "",
              want: "12:00",
              after:
                'await fill(one("select"),"12:00");return text(one("output"))',
            },
            {
              before: "",
              want: "11:00",
              after:
                'await fill(one("select"),"11:00");return text(one("output"))',
            },
            {
              before: "",
              want: "10:00",
              after:
                'await fill(one("select"),"10:00");return text(one("output"))',
            },
          ],
          observe: 'return text(one("output"))',
        },
        needs: ["controlled", "railway-undo", "slot-time"],
      },
      {
        key: "hold-slot",
        tool: "react",
        title: "Keep an occupied slot intact",
        goal: "Read and update a single key in a schedule.",
        idea: "A schedule can be an object where each key is a time and each value is the person who booked it. `slots[time]` looks up the chosen time. If it is free, copy the other entries with `...slots` and add the new name under the chosen key.",
        why: "A schedule can use each slot as a key. schedule[time] reads a key chosen at runtime. In an object literal, [time] sets that key. Spreading the previous object copies the other reservations. This one-screen model rehearses the rule enforced by PostgreSQL.",
        parts: [
          [
            'function App(){\n  const [slots,setSlots] = React.useState({"09":"Sam"});\n',
            "Schedule",
            "09 is occupied. Other keys are initially missing.",
          ],
          [
            "  function reserve(time) {\n",
            "Request",
            "The caller supplies the slot key.",
          ],
          [
            "    if (slots[time]) return;\n",
            "Occupied",
            "A stored owner blocks a second reservation.",
          ],
          [
            '    setSlots({...slots, [time]:"Alex"});\n  }\n',
            "Save",
            "Retain all earlier slots and add just this owner at the selected time.",
          ],
          [
            '  return <div><button onClick={()=>reserve("10")}>Book</button>\n',
            "Trigger",
            "The example requests 10.",
          ],
          [
            '    <output>{slots["09"]},{slots["10"] || "Free"}</output></div>;\n}',
            "Read",
            "Show both owners. A missing value displays Free.",
          ],
        ],
        output: "Sam,Alex",
        compare: [
          'function App(){\n  const [slots,setSlots] = React.useState({"09":"Sam"});\n  function reserve(time) {\n    if (slots[time]) return;\n    setSlots({...slots, [time]:"Alex"});\n  }\n  return <div><button onClick={()=>reserve("09")}>Book</button>\n    <output>{slots["09"]},{slots["10"] || "Free"}</output></div>;\n}',
          "Sam,Free",
          "Sam keeps 09. The other time remains available.",
        ],
        tryIt:
          "Try reserving the busy slot and the free one. Remove the guard temporarily and observe the incorrect replacement.",
        tip: "An independent browser can have stale state. Back the rule with a database constraint for shared use.",
        trap: "Using time without brackets creates a property named time. It does not use the selected value.",
        prediction: [
          'slots is {"09":"Sam"}. Call reserve("09").',
          "Who owns 09 afterward?",
          "Sam",
        ],
        starter:
          'function App(){\n  const [slots,setSlots]=React.useState({"09":"Sam"});\n  function reserve(time) {\n    setSlots({time:"Lee"});\n  }\n  return <div><button id="early" onClick={()=>reserve("09")}>09</button>\n    <button id="late" onClick={()=>reserve("10")}>10</button>\n    <output>{slots["09"]||"Free"},{slots["10"]||"Free"}</output></div>;\n}',
        change:
          "Repair reserve so it adds Lee only to a free time. The starter already has buttons for 09 and 10. Preserve Sam and any earlier bookings.",
        hint: "Check slots[time] first. Spread the old schedule before setting [time].",
        lab: {
          kind: "react",
          cases: [
            {
              before: "",
              want: "Sam,Free",
              after: 'await click(one("#early"));return text(one("output"))',
            },
            {
              before: "",
              want: "Sam,Lee",
              after: 'await click(one("#late"));return text(one("output"))',
            },
            {
              before: "",
              want: "Sam,Lee",
              after: 'await click(one("#early"));return text(one("output"))',
            },
          ],
          observe: 'await click(one("button"));return text(one("output"))',
          support:
            "The example clicks Book once. You can click it again after the preview opens.",
        },
        needs: ["pick-slot", "js-copy", "unique-slot"],
      },
      {
        key: "build-booking",
        tool: "react",
        title: "Build a booking app for two customers",
        goal: "Combine owner permissions, conflict checks and rescheduling.",
        idea: "A booking page has to keep two facts straight. Who is using the page, and who owns each time? They can differ when an administrator helps a customer. Think of a move as one decision covering both times. A blocked move must leave the customer’s original reservation intact.",
        why: "A move changes two slots at once. Determine the other time first. The conditional expression test ? yes : no chooses one value. Check both permission and availability with && before changing either slot. Keep the original customer’s name even when staff help them.",
        parts: [
          [
            'function App(){\n  const [slots,setSlots]=React.useState({"09":"Sam"});\n  const [time,setTime]=React.useState("09");\n  const [user,setUser]=React.useState("Sam");\n',
            "One appointment",
            "The example begins with Sam at 09, signed in as Sam.",
          ],
          [
            '  function move(){\n    const other = time==="09" ? "10" : "09";\n',
            "Destination",
            "With two times, the other slot depends on which one is selected.",
          ],
          [
            "    if (slots[time]===user && !slots[other]) {\n",
            "Permission",
            "This smaller example allows the owner to move only when the destination is free.",
          ],
          [
            "      setSlots({...slots,[time]:null,[other]:slots[time]});\n    }\n  }\n",
            "One update",
            "Set the old key to null and store the original owner at the other key in one update.",
          ],
          [
            '  return <div><button onClick={move}>Move</button>\n    <output>{slots["09"]||"Free"},{slots["10"]||"Free"}</output></div>;\n}',
            "Observe",
            "The lab clicks Move and reads the two appointments.",
          ],
        ],
        output: "Free,Sam",
        compare: [
          'function App(){\n  const [slots,setSlots]=React.useState({"09":"Sam"});\n  const [time,setTime]=React.useState("09");\n  const [user,setUser]=React.useState("Alex");\n  function move(){\n    const other = time==="09" ? "10" : "09";\n    if (slots[time]===user && !slots[other]) {\n      setSlots({...slots,[time]:null,[other]:slots[time]});\n    }\n  }\n  return <div><button onClick={move}>Move</button>\n    <output>{slots["09"]||"Free"},{slots["10"]||"Free"}</output></div>;\n}',
          "Sam,Free",
          "Alex does not own the booking. The move leaves Sam at 09.",
        ],
        tryIt:
          "Run as Alex and then as Sam. Give 10 to another customer in the initial state and confirm a failed move preserves both bookings. Add an admin check to the guard.",
        tip: "In a shared deployment, use authenticated identities and an atomic database operation. This screen models the decisions with three training accounts.",
        trap: "Do not release a slot until you know the destination is available.",
        prediction: [
          "Sam owns 09. Alex owns 10. Sam tries to move to 10.",
          "Who owns 09 after the failed move?",
          "Sam",
        ],
        starter:
          'function App(){\n  const [slots,setSlots]=React.useState({});\n  const [time,setTime]=React.useState("09");\n  const [user,setUser]=React.useState("Sam");\n  function book(){}\n  function cancel(){}\n  function move(){}\n  return <div>\n    <label>Account <select id="user" value={user} onChange={e=>setUser(e.target.value)}>\n      <option>Sam</option><option>Alex</option><option>Admin</option></select></label>\n    <label>Time <select id="time" value={time} onChange={e=>setTime(e.target.value)}>\n      <option>09</option><option>10</option></select></label>\n    <button id="book" onClick={book}>Book</button>\n    <button id="cancel" onClick={cancel}>Cancel</button>\n    <button id="move" onClick={move}>Move to other time</button>\n    <p>09 / 10</p><output>{slots["09"]||"Free"},{slots["10"]||"Free"}</output>\n  </div>;\n}',
        change:
          "Complete the handlers in the supplied page. Book a free time for the selected account. Only the current owner or Admin may cancel or move it. Move only into a free time, keep the original owner and leave both times alone if blocked. A released time can be booked again. Keep the existing controls and output.",
        hint: "Write a helper for permission to change the selected reservation. Clear a slot by setting its value to null. A move needs two computed keys in one state update.",
        lab: {
          kind: "react",
          cases: [
            {
              before: "",
              want: "Sam,Free",
              after: 'await click(one("#book"));return text(one("output"))',
              label: "Book 09 as Sam",
            },
            {
              before: "",
              want: "Sam,Free",
              after:
                'await fill(one("#user"),"Alex");await click(one("#book"));return text(one("output"))',
              label: "Alex cannot replace Sam",
            },
            {
              before: "",
              want: "Sam,Free",
              after:
                'await click(one("#move"));await click(one("#cancel"));return text(one("output"))',
              label: "Reject moving and canceling another customer’s booking",
            },
            {
              before: "",
              want: "Sam,Alex",
              after:
                'await fill(one("#time"),"10");await click(one("#book"));return text(one("output"))',
              label: "Alex can book 10",
            },
            {
              before: "",
              want: "Sam,Alex",
              after: 'await click(one("#move"));return text(one("output"))',
              label: "A failed move keeps both reservations",
            },
            {
              before: "",
              want: "Sam,Free",
              after: 'await click(one("#cancel"));return text(one("output"))',
              label: "Owner can cancel",
            },
            {
              before: "",
              want: "Free,Sam",
              after:
                'await fill(one("#time"),"09");await fill(one("#user"),"Sam");await click(one("#move"));return text(one("output"))',
              label: "Move Sam to a free time",
            },
            {
              before: "",
              want: "Sam,Free",
              after:
                'await fill(one("#time"),"10");await fill(one("#user"),"Admin");await click(one("#move"));return text(one("output"))',
              label: "An admin can move without changing the owner",
            },
            {
              before: "",
              want: "Free,Free",
              after:
                'await fill(one("#time"),"09");await click(one("#cancel"));return text(one("output"))',
              label: "An admin can release 09",
            },
            {
              before: "",
              want: "Alex,Free",
              after:
                'await fill(one("#user"),"Alex");await click(one("#book"));return text(one("output"))',
              label: "Alex can rebook the canceled time",
            },
          ],
          observe: 'await click(one("button"));return text(one("output"))',
        },
        needs: [
          "hold-slot",
          "booking-role",
          "unique-slot",
          "pick-slot",
          "toggle",
        ],
        context:
          "One room has two fixed times on the same day. Switch accounts in a single training session. The names in the output represent 09 and 10 in that order.",
        project: true,
      },
    ],
  },
];
