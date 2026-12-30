import { panel, type Module } from "./model.ts";

export const schedule: Module[] = [
  {
    chapter: "Decide who can change an appointment",
    lessons: [
      {
        key: "session-view",
        tool: "supabase",
        title: "Resume or sign in again",
        goal: "Use the current session to decide which page to show.",
        idea: "Imagine refreshing a booking page after signing in. A session is the information the app keeps so it can recognize you on the next visit. The client can check whether that information exists before choosing a screen. When the session is missing, there is no user ID to read.",
        why: "A session lets the training client remember a sign-in between visits. getSession reports its latest local state. If there is no session, route the visitor to sign in. The database still makes permission decisions separately.",
        parts: [
          [
            "async function screen(client) {\n",
            "Client",
            "Receive the session client as an argument so it is easy to try different cases.",
          ],
          [
            "  const result = await client.auth.getSession();\n",
            "Wait",
            "Read the session result after the client resolves it.",
          ],
          [
            '  if (!result.data.session) return "Sign in";\n',
            "Empty",
            "Missing sessions include signed-out visitors.",
          ],
          [
            '  return "Bookings";\n}\n',
            "Remembered",
            "A remembered visitor can open the bookings screen.",
          ],
          [
            "console.log(await screen(signedIn));",
            "Simulate",
            "The lab provides clients named signedIn and visitor.",
          ],
        ],
        output: "Bookings",
        compare: [
          'async function screen(client) {\n  const result = await client.auth.getSession();\n  if (!result.data.session) return "Sign in";\n  return "Bookings";\n}\nconsole.log(await screen(visitor));',
          "Sign in",
          "No session is available after signing out.",
        ],
        tryIt:
          "Switch to visitor. Change the sign-in message and check that it has no effect on the remembered user.",
        tip: "Handle both loading and empty states when an app starts.",
        trap: "A visible dashboard cannot replace a database permission check.",
        prediction: [
          "A customer signs out. getSession returns {data:{session:null}}.",
          "Which screen should appear?",
          "Sign in",
        ],
        starter:
          'async function screen(client) {\n  const result = await client.auth.getSession();\n  return "Sign in";\n}',
        change:
          "Write screen(client) to return the current session’s user ID when present, or Sign in for a visitor.",
        hint: "Check for a session before reading result.data.session.user.id.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const client = {auth:{getSession:async()=>({data:{session:{user:{id:"alex"}}}})}};',
              want: "alex",
              after: "console.log(await screen(client));",
            },
            {
              before:
                'const client = {auth:{getSession:async()=>({data:{session:{user:{id:"sam"}}}})}};',
              want: "sam",
              after: "console.log(await screen(client));",
            },
            {
              before:
                "const client = {auth:{getSession:async()=>({data:{session:null}})}};",
              want: "Sign in",
              after: "console.log(await screen(client));",
            },
          ],
          setup:
            'const signedIn={auth:{getSession:async()=>({data:{session:{user:{id:"sam"}}}})}};\nconst visitor={auth:{getSession:async()=>({data:{session:null}})}};',
          support:
            "These are local session fixtures. The app can use them for navigation. Each protected request still needs authorization.",
        },
        needs: ["login-result", "private-notes"],
      },
      {
        key: "booking-role",
        tool: "js",
        title: "Check ownership and admin access",
        goal: "Allow only the owner or the assigned staff member to manage a reservation.",
        idea: "Signing in tells the app who is here. Authorization decides what that person may do. A booking can give its owner permission and make a separate exception for staff. With `||`, either condition can grant access. A visitor without an account fails the check before either condition is tested.",
        why: "The server supplies a trusted account with an ID and a role. The booking has an owner ID. A strict equality check matches their values. The || operator allows either of two true conditions. Return false for visitors before reading any properties.",
        parts: [
          [
            "function canChange(user, booking) {\n",
            "Request",
            "The user comes from the verified session. The booking comes from stored data.",
          ],
          [
            "  if (!user) return false;\n",
            "Signed out",
            "A missing account cannot manage a reservation.",
          ],
          [
            '  return user.id === booking.owner || user.role === "admin";\n}\n',
            "Rule",
            "Grant permission when the requester is the owner or has the admin role.",
          ],
          [
            'console.log(canChange({id:"sam", role:"member"}, {owner:"alex"}));',
            "Check",
            "Sam is a regular member who does not own this booking.",
          ],
        ],
        output: "false",
        compare: [
          'function canChange(user, booking) {\n  if (!user) return false;\n  return user.id === booking.owner || user.role === "admin";\n}\nconsole.log(canChange({id:"sam", role:"admin"}, {owner:"alex"}));',
          "true",
          "The verified role now authorizes the same change.",
        ],
        tryIt:
          "Try a member changing their own reservation, a different member and a missing user represented by null.",
        tip: "Check access on every operation that changes a record.",
        trap: "A role typed into a form by a customer has no authority.",
        prediction: [
          'canChange({id:"alex", role:"member"}, {owner:"alex"})',
          "Does this grant access? Enter true or false.",
          "true",
        ],
        starter: "function canCancel(user, owner) {\n  return true;\n}",
        change:
          "Implement canCancel(user, owner) with the same rule. Here owner is the ID string. Deny a missing user and a different member. Allow the owner or an admin.",
        hint: "Return false for a missing user. Compare the ID directly to owner, or match the admin role.",
        lab: {
          kind: "js",
          cases: [
            {
              before: "",
              want: "true",
              after: 'console.log(canCancel({"id":"a","role":"member"}, "a"));',
            },
            {
              before: "",
              want: "false",
              after: 'console.log(canCancel({"id":"b","role":"member"}, "a"));',
            },
            {
              before: "",
              want: "false",
              after: 'console.log(canCancel(null, "a"));',
            },
            {
              before: "",
              want: "true",
              after: 'console.log(canCancel({"id":"b","role":"admin"}, "a"));',
            },
          ],
        },
        needs: ["session-view", "js-branch", "js-object"],
      },
    ],
  },
  {
    chapter: "Make a calendar work for different customers",
    lessons: [
      {
        key: "slot-time",
        tool: "js",
        title: "Tell when two times are the same",
        goal: "Convert a time with a clear offset to one shared UTC value.",
        idea: "A reservation occupies one moment even when two screens show different local times. At an offset of `-05:00`, nine in the morning is two in the afternoon in UTC. Let `Date` read the offset and use `toISOString()` to put both dates on the same clock before comparing them.",
        why: "People can describe the same moment with different clocks. An ISO date has year, month and day, then T and the time. An offset such as -05:00 means the local clock is five hours behind UTC. A Z means UTC. new Date reads that instant and toISOString returns one standard UTC representation.",
        parts: [
          [
            "function instant(value) {\n",
            "Input",
            "Here every time includes its date and either an offset or Z.",
          ],
          [
            "  const time = new Date(value);\n",
            "Read",
            "The date object remembers the instant represented by the full input.",
          ],
          [
            "  return time.toISOString();\n}\n",
            "Normalize",
            "The output includes seconds, milliseconds and a final Z.",
          ],
          [
            'console.log(instant("2030-05-03T09:00:00-05:00"));',
            "Offset",
            "At this offset, nine in the morning corresponds to fourteen hundred UTC.",
          ],
        ],
        output: "2030-05-03T14:00:00.000Z",
        compare: [
          'function instant(value) {\n  const time = new Date(value);\n  return time.toISOString();\n}\nconsole.log(instant("2030-05-03T09:00:00+02:00"));',
          "2030-05-03T07:00:00.000Z",
          "This clock is ahead of UTC. Subtract two hours to find the shared time.",
        ],
        tryIt:
          "Try midnight with a positive offset. Check whether the UTC day changes. Test 09:00Z.",
        tip: "Keep the original named time zone for future repeating events. A single offset describes only this instant.",
        trap: "Comparing strings directly can miss two representations of one appointment.",
        prediction: [
          "2030-05-03T12:00:00-02:00",
          "What hour is that in UTC? Enter two digits.",
          "14",
        ],
        starter: "function sameSlot(a, b) {\n  return a === b;\n}",
        change:
          "Return true from sameSlot(a, b) when two valid ISO strings describe the same instant. Compare both date and time in UTC.",
        hint: "Convert both inputs using new Date and toISOString before comparing with ===.",
        lab: {
          kind: "js",
          cases: [
            {
              before: "",
              want: "true",
              after:
                'console.log(sameSlot("2030-05-03T09:00:00-05:00","2030-05-03T14:00:00Z"));',
            },
            {
              before: "",
              want: "false",
              after:
                'console.log(sameSlot("2030-05-03T14:00:00Z","2030-05-04T14:00:00Z"));',
            },
            {
              before: "",
              want: "true",
              after:
                'console.log(sameSlot("2030-05-03T01:00:00+02:00","2030-05-02T23:00:00Z"));',
            },
            {
              before: "",
              want: "false",
              after:
                'console.log(sameSlot("2030-05-03T09:00:00+02:00","2030-05-03T09:00:00Z"));',
            },
          ],
        },
        needs: ["unique-slot", "js-function"],
      },
      {
        key: "manual-place",
        tool: "js",
        title: "Choose a location without a map",
        goal: "Keep booking available when a map cannot locate the customer.",
        idea: "A fallback gives someone another way to finish when a map has no selection. JavaScript reads `||` from left to right and stops at the first usable value here. `trim()` removes spaces at both ends, so an entry made only of spaces becomes empty and the next choice gets a turn.",
        why: "A map can return a selected place, a visitor can decline location access, or the provider can fail. Treat the unavailable result as null. A manual entry lets people finish. The first nonempty string in an || chain becomes the result.",
        parts: [
          [
            "function place(selected, typed) {\n",
            "Choices",
            "selected is the label from the map or null. typed is always a string.",
          ],
          [
            '  return selected || typed.trim() || "Enter address";\n}\n',
            "Fallback",
            "trim removes spaces around the manual address. With no usable address, ask for one.",
          ],
          [
            'console.log(place(null,"  4 Oak  "));',
            "Test",
            "Location is unavailable. Use what the customer typed.",
          ],
        ],
        output: "4 Oak",
        compare: [
          'function place(selected, typed) {\n  return selected || typed.trim() || "Enter address";\n}\nconsole.log(place("West Hall","  4 Oak  "));',
          "West Hall",
          "An explicitly selected place takes precedence.",
        ],
        tryIt:
          "Try no map and only spaces. Then choose a place with a different manual entry.",
        tip: "Make the manual option easy to reach from a keyboard.",
        trap: "A required location permission excludes visitors who decline it.",
        prediction: [
          'place(null, "   ")',
          "What message appears?",
          "Enter address",
        ],
        starter: "function locationLabel(pin, manual) {\n  return manual;\n}",
        change:
          "Write locationLabel(pin, manual). Use the pin’s label when a pin exists. Otherwise trim the manual entry. Return Choose place if both are empty.",
        hint: "Read pin.label only after checking pin. The fallback can use manual.trim() followed by ||.",
        lab: {
          kind: "js",
          cases: [
            {
              before: "",
              want: "Park",
              after: 'console.log(locationLabel({label:"Park"},"Bus"));',
            },
            {
              before: "",
              want: "East Hall",
              after: 'console.log(locationLabel(null," East Hall "));',
            },
            {
              before: "",
              want: "Choose place",
              after: 'console.log(locationLabel(null,"  "));',
            },
          ],
        },
        needs: ["slot-time", "js-branch", "js-object"],
        context:
          "The supplied map selection is local sample data. Location permission and live maps are unnecessary.",
      },
      panel({
        key: "calendar-scope",
        tool: "oauth",
        title: "Ask for calendar access",
        goal: "Request only the permissions needed for an optional integration.",
        idea: "A calendar holds more information than a booking app usually needs. With OAuth, the customer can grant permission for a specific action. That permission is called a scope. Reading free times and adding an event are separate actions, so start by deciding which one the customer asked for.",
        why: "OAuth lets someone authorize an app to use part of a separate account. A scope describes what that app may do. The training calendar offers free.busy to read availability and event.write to create events. These are fictional scope names.",
        fields: [
          [
            "Client request",
            "Use the availability scope for free times, the write scope for adding a confirmed event, or both only if both actions are needed.",
            ["free.busy", "event.write", "both"],
          ],
          [
            "Customer choice",
            "The account holder can decline. The supplied OAuth client handles the redirect and reports the choice.",
            ["Allow", "Decline"],
          ],
          [
            "App action",
            "The calendar checks the permission on the operation the app actually requests.",
            ["Read times", "Create event"],
          ],
        ],
        demo: ["free.busy", "Allow", "Read times"],
        compare: [
          2,
          "Create event",
          "Read permission alone cannot create an appointment in the calendar.",
        ],
        practice:
          "Ask to create an event using event.write. Compare the result if the customer declines or if both permissions were requested.",
        tip: "Explain why a connection helps before showing a consent screen.",
        trap: "Signing into the booking service gives no automatic access to another calendar.",
        predict: [
          ["event.write", "Allow", "Read times"],
          "Will the read be allowed or blocked?",
          "blocked",
        ],
        change:
          "Create an event after the customer agrees. Request only the permission needed for that action.",
        start: ["both", "Decline", "Read times"],
        hint: "Match a single writing permission to event creation. Consent must be granted.",
        expected: ["Create event · allowed"],
        needs: ["session-view", "slot-time"],
        context:
          "The practice calendar separates reading availability from creating events. Choose permission, user response and requested action.",
        run: ([scope, choice, action]) => {
          const need = action === "Create event" ? "event.write" : "free.busy";
          return choice === "Decline"
            ? "Declined · calendar unchanged"
            : action +
                " · " +
                (scope === need
                  ? "allowed"
                  : scope === "both"
                    ? "allowed with extra access"
                    : "blocked");
        },
      }),
      {
        key: "calendar-decline",
        tool: "oauth",
        title: "Respect a declined connection",
        goal: "Keep the local booking when calendar permission is denied.",
        idea: "Connecting an account gives the customer a choice. Your code waits for that choice, reads the permission result and decides whether it can continue. An early `return` ends the function immediately. That lets a declined request produce a helpful message without making a calendar change.",
        why: "An optional calendar connection happens after the booking succeeds. The supplied client performs authorization. Read its result before adding an event. Declining should leave the calendar untouched and allow another attempt.",
        parts: [
          [
            "async function connect(id) {\n",
            "Existing booking",
            "Receive a saved booking ID. The calendar is optional.",
          ],
          [
            "  const access = await calendar.authorize();\n",
            "Ask",
            "The training client returns a granted flag.",
          ],
          [
            '  if (!access.granted) return "Retry";\n',
            "Declined",
            "Exit before attempting to write. A screen can show this result on a retry button.",
          ],
          [
            '  await calendar.add(id);\n  return "Added";\n}\n',
            "Allowed",
            "Send the saved ID once and display confirmation.",
          ],
          [
            'console.log(await connect("A"), events.length);',
            "Check both",
            "The lab prints the message and the number of external calendar entries.",
          ],
        ],
        output: "Added 1",
        compare: [
          'async function connect(id) {\n  const access = await calendar.authorize();\n  if (!access.granted) return "Retry";\n  // add omitted\n  return "Added";\n}\nconsole.log(await connect("A"), events.length);',
          "Added 0",
          "The message claims success even though no event was written. Inspect the effect as well as the text.",
        ],
        tryIt:
          "Remove the add call and check the count. Restore it and try the decline branch by temporarily making the guard if (true).",
        tip: "Use the existing booking ID when retrying a calendar connection.",
        trap: "Retrying the entire booking can create a second request for the same slot.",
        prediction: [
          "authorize() returns {granted:false}. The calendar starts empty.",
          "How many events should connect add?",
          "0",
        ],
        starter:
          'async function sync(id) {\n  await calendar.add(id);\n  return "Synced";\n}',
        change:
          "Complete sync(id) using the supplied calendar client. On approval add that ID once and return Synced. Otherwise return Retry without adding an event.",
        hint: "Ask for authorization first. Return early if the granted flag is false.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                "let events = [];\nconst calendar = {\n  authorize: async()=>({granted:true}),\n  add: async(id)=>events.push(id)\n};",
              want: "Synced A",
              after: 'console.log([await sync("A"), ...events].join(" "));',
            },
            {
              before:
                "let events = [];\nconst calendar = {\n  authorize: async()=>({granted:false}),\n  add: async(id)=>events.push(id)\n};",
              want: "Retry",
              after: 'console.log([await sync("B"), ...events].join(" "));',
            },
            {
              before:
                "let events = [];\nconst calendar = {\n  authorize: async()=>({granted:true}),\n  add: async(id)=>events.push(id)\n};",
              want: "Synced C",
              after: 'console.log([await sync("C"), ...events].join(" "));',
            },
          ],
          setup:
            "let events = [];\nconst calendar = {\n  authorize: async()=>({granted:true}),\n  add: async(id)=>events.push(id)\n};",
          support:
            "The client simulates permission decisions and keeps events in memory. No external account is used.",
        },
        needs: ["calendar-scope", "js-await"],
      },
    ],
  },
  {
    chapter: "Handle booking changes in the background",
    lessons: [
      {
        key: "book-confirm",
        tool: "js",
        title: "Send one confirmation for a saved booking",
        goal: "Prepare an email only when a reservation succeeded.",
        idea: "A confirmation makes a promise to the customer that a booking exists. Wait for the save result before preparing it. An outbox holds messages ready to send, with a recipient and a body for each one. A failed save should leave the outbox exactly as it was.",
        why: "A booking can fail after the form was filled. Use the stored result to compose a confirmation for the correct recipient. A training outbox collects messages in an array so you can inspect them without sending real mail.",
        parts: [
          [
            "const outbox = [];\n",
            "Mailbox",
            "Start with an empty list of outgoing messages.",
          ],
          [
            "function confirm(result) {\n",
            "Result",
            "The service supplies saved, to and slot.",
          ],
          [
            "  if (!result.saved) return;\n",
            "Stop",
            "A rejected request cannot produce a confirmation.",
          ],
          [
            '  outbox.push({to:result.to, body:"Booked " + result.slot});\n}\n',
            "Append",
            "push adds one record to the end of the array. The body names the confirmed slot.",
          ],
          [
            'confirm({saved:true, to:"A", slot:"10:00"});\nconsole.log(outbox.length);',
            "Inspect",
            "Count what was added to the training outbox.",
          ],
        ],
        output: "1",
        compare: [
          'const outbox = [];\nfunction confirm(result) {\n  if (!result.saved) return;\n  outbox.push({to:result.to, body:"Booked " + result.slot});\n}\nconfirm({saved:false, to:"A", slot:"10:00"});\nconsole.log(outbox.length);',
          "0",
          "The request lost a race for this time. There is no outgoing message.",
        ],
        tryIt:
          "Add two more calls. Mark one as rejected. Print the first recipient and the total number of emails.",
        tip: "Use the saved record when describing the appointment.",
        trap: "A click on Book alone does not mean the service accepted it.",
        prediction: [
          "Call confirm for saved values true, false and true with an empty outbox.",
          "How many messages are in the outbox?",
          "2",
        ],
        starter:
          'function notify(result) {\n  outbox.push({to:result.to, body:"Confirmed"});\n}',
        change:
          "Use the supplied outbox. For each saved result append an object with to and body. Set body to Confirmed followed by a space and the slot. Skip failed requests.",
        hint: "Check result.saved before calling push. Include the provided result.slot in the body.",
        lab: {
          kind: "js",
          cases: [
            {
              before: "const outbox = [];",
              want: "A Confirmed 14:00",
              after:
                'notify({saved:true,to:"A",slot:"14:00"});console.log(outbox.length?outbox.map(m=>m.to+" "+m.body).join("|"):"empty");',
            },
            {
              before: "const outbox = [];",
              want: "empty",
              after:
                'notify({saved:false,to:"B",slot:"12:00"});console.log(outbox.length?outbox.map(m=>m.to+" "+m.body).join("|"):"empty");',
            },
            {
              before: "const outbox = [];",
              want: "C Confirmed 16:00",
              after:
                'notify({saved:true,to:"C",slot:"16:00"});console.log(outbox.length?outbox.map(m=>m.to+" "+m.body).join("|"):"empty");',
            },
          ],
        },
        needs: ["unique-slot", "js-array", "booking-role"],
      },
      {
        key: "queue-jobs",
        tool: "js",
        title: "Run a background job",
        goal: "Process the oldest pending job and leave the others waiting.",
        idea: "A queue is a waiting line for work. New jobs join at the back, and a worker takes the oldest one from the front. In JavaScript, `shift()` returns the first item and removes it from the array. Check the length first so the worker can recognize an empty line.",
        why: "A queue holds work that can happen after a request returns. In this simple first-in, first-out queue, push adds to the back and shift removes the first entry. A worker is the process that takes a job and performs it.",
        parts: [
          [
            'const queue = ["A","B"];\n',
            "Pending",
            "A arrived first. Each ID identifies a pending confirmation.",
          ],
          [
            "function work(queue) {\n",
            "Worker",
            "Run one job at a time. The queue persists between calls.",
          ],
          [
            '  if (!queue.length) return "Idle";\n',
            "Nothing waiting",
            "An empty queue needs no work.",
          ],
          [
            '  const id = queue.shift();\n  return "Sent " + id;\n}\n',
            "Process",
            "Take the oldest job. In this simulation printing its ID represents successful delivery.",
          ],
          [
            "console.log(work(queue));\nconsole.log(queue.length);",
            "Observe",
            "The job leaves the queue only once.",
          ],
        ],
        output: "Sent A\n1",
        compare: [
          'const queue = [];\nfunction work(queue) {\n  if (!queue.length) return "Idle";\n  const id = queue.shift();\n  return "Sent " + id;\n}\nconsole.log(work(queue));\nconsole.log(queue.length);',
          "Idle\n0",
          "The worker handles a quiet period without sending anything.",
        ],
        tryIt:
          "Add a third job. Call work twice and inspect the remaining queue. Use an empty queue too.",
        tip: "Real workers need retry policies and a way to recognize a job already processed.",
        trap: "Reading only queue[0] leaves the same job waiting for the next worker.",
        prediction: [
          'const jobs = ["c","b","a"];\njobs.shift();\nconsole.log(jobs.shift());',
          "What does this display? Keep the same line breaks.",
          "b",
        ],
        starter: "function next(queue) {\n  return queue[0];\n}",
        change:
          "Write next(queue) to remove and return the oldest pending ID, or return Idle for an empty queue. Do not remove later jobs.",
        hint: "Check length before using shift once.",
        lab: {
          kind: "js",
          cases: [
            {
              before: "",
              want: "R|S",
              after: 'const q=["R","S"];console.log([next(q),...q].join("|"));',
            },
            {
              before: "",
              want: "Idle",
              after: 'const q=[];console.log([next(q),...q].join("|"));',
            },
            {
              before: "",
              want: "Z|Y|X",
              after:
                'const q=["Z","Y","X"];console.log([next(q),...q].join("|"));',
            },
          ],
        },
        needs: ["book-confirm"],
      },
      panel({
        key: "redis-expire",
        tool: "redis",
        title: "Cache availability briefly",
        goal: "Store a value under a key and let it expire automatically.",
        idea: "A cache keeps a quick copy of a value under a name called a key. Availability changes, so Redis can give the copy a lifetime in seconds. With `EX 10`, a read after four seconds finds the value. Once ten seconds have passed, the copy has expired.",
        why: "Redis can keep a quick copy of an expensive result. SET slots:A free EX 10 means store free under slots:A for ten seconds. GET reads a matching key. When time runs out, the next request has to consult the booking database again.",
        fields: [
          [
            "Command",
            "SET is followed by a key, a value, EX and a lifetime measured in seconds. Here the first database read returns free.",
            "lines",
          ],
          [
            "Lookup",
            "Use GET with the same key to read the copy. A different room has its own key.",
          ],
          [
            "Elapsed seconds",
            "The clock starts at zero on the first read. At the lifetime boundary the copy has expired.",
          ],
        ],
        demo: ["SET slots:A free EX 10", "GET slots:A", "4"],
        compare: [
          2,
          "10",
          "At ten seconds the saved value is no longer available. A fresh lookup makes another database request.",
        ],
        practice:
          "Try a lifetime of 5. Compare elapsed times of 4 and 5. Change the lookup to slots:B to see a miss.",
        tip: "Cache only the view of availability. Make a real booking decision at the database.",
        trap: "A mismatched key forces a lookup even with time remaining.",
        predict: [
          ["SET slots:B free EX 20", "GET slots:B", "19"],
          "Is this a hit or a miss?",
          "hit",
        ],
        change:
          "Cache free for room B for 15 seconds. Read B after 10 seconds. The lab repeats the lookup at 15 seconds to confirm expiry.",
        start: ["SET slots:A free EX 8", "GET slots:B", "10"],
        hint: "Use the same room key in SET and GET. EX takes the number of seconds to keep the value.",
        expected: [
          "slots:B · 10s / 15s · hit · free · 1 source read",
          "slots:B · 15s / 15s · miss · 2 source reads",
        ],
        needs: ["queue-jobs", "unique-slot"],
        context:
          "Every attempt starts with an empty cache and a clock at zero. The clock advances between the write and the read. Times are in seconds.",
        run: ([cmd, query, time], k) => {
          const m = /^SET\s+(slots:\w+)\s+(\w+)\s+EX\s+([1-9]\d*)$/i.exec(
            cmd.trim(),
          );
          const key = /^GET\s+(\S+)$/i.exec(query.trim())?.[1];
          if (!m || !key || !/^\d+$/.test(time))
            return "Check SET, GET and the practice clock.";
          const age = k ? 15 : Number(time);
          const hit = key === m[1] && age < Number(m[3]);
          return (
            key +
            " · " +
            age +
            "s / " +
            m[3] +
            "s · " +
            (hit
              ? "hit · " + m[2] + " · 1 source read"
              : "miss · 2 source reads")
          );
        },
      }),
      panel({
        key: "redis-delete",
        tool: "redis",
        title: "Remove a stale result",
        goal: "Invalidate only the room whose availability changed.",
        idea: "A cached answer can become wrong before its timer runs out. If someone books a room, the database now says busy while the cached copy may still say free. Deleting the changed room’s key with `DEL` forces a fresh lookup and leaves the other rooms’ copies available.",
        why: "At first both rooms are cached as free. A successful booking changes the database to busy. DEL removes one key so its next lookup reads the new value from the database. Other rooms can still use their copies.",
        fields: [
          [
            "Reservation",
            "The database commits this room before the cache operation.",
            ["A", "B"],
          ],
          [
            "Cache command",
            "DEL slots:A deletes the copy for A. Choose the key that changed.",
            "lines",
          ],
          [
            "Check",
            "The simulator reads both rooms after the command. Choose which room to display first.",
            ["A", "B"],
          ],
        ],
        demo: ["A", "DEL slots:A", "A"],
        compare: [
          1,
          "DEL slots:B",
          "The reserved room still looks free, while the untouched room must be fetched again.",
        ],
        practice:
          "Book B and deliberately delete the wrong copy. Correct it and compare the source of each result.",
        tip: "Keep an expiry as a fallback even when writes normally remove old copies.",
        trap: "Invalidating a cache cannot replace recording the booking.",
        predict: [
          ["B", "DEL slots:A", "B"],
          "The reservation changed B, but the command deleted A. Which availability does B still show, free or busy?",
          "free",
        ],
        change:
          "Reserve room B, clear only its cached result and inspect B first. The display must read busy from the database and reuse A from cache.",
        start: ["B", "DEL slots:A", "A"],
        hint: "After a successful reservation, remove the key that contains the changed room letter.",
        expected: ["B busy (database)\nA free (cache)"],
        needs: ["redis-expire"],
        context:
          "Both rooms start free in the database and cache. Booking a room changes the database first. Its old cache entry remains until removed.",
        run: ([room, cmd, first]) => {
          const cache = new Map([
            ["A", "free"],
            ["B", "free"],
          ]);
          const key = /^DEL\s+slots:([AB])$/i.exec(cmd.trim())?.[1];
          if (!key) return "Supply a DEL command for one room.";
          cache.delete(key);
          return [first, first === "A" ? "B" : "A"]
            .map(
              (r) =>
                r +
                " " +
                (cache.has(r)
                  ? "free (cache)"
                  : (room === r ? "busy" : "free") + " (database)"),
            )
            .join("\n");
        },
      }),
    ],
  },
  {
    chapter: "Release and check a booking service",
    lessons: [
      panel({
        key: "actions-trigger",
        tool: "actions",
        title: "Start a GitHub Actions workflow",
        goal: "Choose which repository event runs the booking checks.",
        idea: "GitHub Actions can start work automatically when something happens to a repository. A workflow is a file that names the event to watch and the work to run. The `on` setting acts like a filter. Opening a pull request and pushing a commit are different kinds of events.",
        why: "A workflow is a YAML file under .github/workflows. The on setting chooses an event. pull_request can run when a proposed change opens or updates. push handles changes sent to a branch. This training workflow already contains a job named booking.",
        fields: [
          [
            "File path",
            "Use a name ending in .yml in the workflows folder so GitHub can find it.",
          ],
          [
            "Trigger",
            "Write one line such as on: pull_request. The event name follows a space.",
          ],
          [
            "Event",
            "The practice repository can send one of these two events.",
            ["pull_request", "push"],
          ],
        ],
        demo: [
          ".github/workflows/check.yml",
          "on: pull_request",
          "pull_request",
        ],
        compare: [
          2,
          "push",
          "A push by itself does not match this single trigger in the simulated repository.",
        ],
        practice:
          "Send a push event, then change the trigger to match it. Try a file in the wrong folder.",
        tip: "Run tests on changes before they are merged.",
        trap: "A file in .github alone will not register as this workflow.",
        predict: [
          [".github/workflows/tests.yml", "on: push", "pull_request"],
          "Will the job start or skip?",
          "skip",
        ],
        change:
          "Put booking.yml in the workflow folder and trigger the job on a pull_request. Send a matching event. A separate push event must skip the job.",
        start: [".github/booking.yml", "on: push", "pull_request"],
        hint: "Include the workflows directory and use the event name with an underscore.",
        expected: [
          "booking.yml · pull_request · start",
          "booking.yml · push · skip",
        ],
        needs: ["github-pr", "redis-delete"],
        context:
          "The training repository receives one event. The lab looks for a workflow file, reads its trigger and decides whether to run its job.",
        run: ([path, line, event], k) => {
          const name = /^\.github\/workflows\/([\w-]+\.ya?ml)$/.exec(
            path.trim(),
          )?.[1];
          if (!name) return "Workflow file not discovered";
          const when = /^on:\s+(push|pull_request)$/.exec(line.trim())?.[1];
          if (!when) return "Specify one supported event.";
          const action = k ? "push" : event;
          return (
            name + " · " + action + " · " + (action === when ? "start" : "skip")
          );
        },
      }),
      panel({
        key: "actions-test",
        tool: "actions",
        title: "Stop a broken change",
        goal: "Run the existing test script in a pull request job.",
        idea: "A test can catch a change that lets two people reserve the same room. To run that check consistently, a GitHub Actions job starts with a clean copy of the project, installs the versions recorded in its lockfile, then runs the test command. Each step depends on the one before it.",
        why: "The supplied job already checks out the code and sets up Node. Its steps run in order. A line starting with - run: executes a command. npm ci installs the locked dependencies. npm test runs the booking tests. A failed required check prevents this training change from merging.",
        fields: [
          [
            "Install step",
            "Use the npm ci command in a run step before testing. The project includes a lockfile.",
          ],
          [
            "Check step",
            "The booking suite is the package’s test script. A build can succeed even if these business rules are broken.",
          ],
          [
            "Change",
            "Select the version of the code the training job receives.",
            ["Correct reservations", "Allows duplicates"],
          ],
        ],
        demo: ["- run: npm ci", "- run: npm test", "Correct reservations"],
        compare: [
          1,
          "- run: npm run build",
          "Building alone never exercises the booking tests. The job no longer blocks a bad reservation rule.",
        ],
        practice:
          "Replace npm test with npm run build. Compare the results for the broken version, then restore the tests.",
        tip: "Require the test job before merging and keep the failure visible in the logs.",
        trap: "A successful build alone cannot establish that the booking rule still works.",
        predict: [
          ["- run: npm ci", "- run: npm run build", "Allows duplicates"],
          "Is the booking rule tested or untested?",
          "untested",
        ],
        change:
          "Set up the install and test steps. Check the duplicate-booking change first. The simulation will repeat with the repaired version.",
        start: [
          "- run: npm install",
          "- run: npm run build",
          "Allows duplicates",
        ],
        hint: "Use one run step for the locked installation and a second for the test script.",
        expected: [
          "booking · expected 1, got 2 · blocked",
          "booking · expected 1, got 1 · ready",
        ],
        needs: ["actions-trigger", "npm-script", "unique-slot"],
        context:
          "The supplied workflow has separate scripts for build and test. Only npm test checks reservations.",
        run: ([install, check, rev], k) => {
          if (!/^-\s+run:\s+npm ci$/.test(install.trim()))
            return "The locked dependencies are missing.";
          if (check.trim() === "- run: npm run build")
            return "Build only · untested";
          if (!/^-\s+run:\s+npm test$/.test(check.trim())) return "No test job";
          const broken = !k && rev === "Allows duplicates";
          return broken
            ? "booking · expected 1, got 2 · blocked"
            : "booking · expected 1, got 1 · ready";
        },
      }),
      panel({
        key: "railway-env",
        tool: "railway",
        title: "Configure a staging deployment",
        goal: "Set a public display value and restart the correct environment.",
        idea: "The same program can display different labels in a test environment and a live one. An environment variable is a named setting the program reads when it starts. Railway keeps settings for each environment separately. Check the selected environment before applying a change, then read the label from the running service.",
        why: "Railway can run separate environments of a service. Staging is the practice area for a release. This simulated service reads DISPLAY_NAME at startup. Save the setting, apply the deployment and check the resulting health response.",
        fields: [
          [
            "Environment",
            "staging and production begin with the label Booking. The production view here is read-only.",
            ["staging", "production"],
          ],
          [
            "Variable",
            "Use NAME=value in the supplied editor. DISPLAY_NAME changes the public booking caption.",
          ],
          [
            "Action",
            "A saved edit is pending until a new process starts with it.",
            ["Save only", "Deploy and restart"],
          ],
        ],
        demo: ["staging", "DISPLAY_NAME=Practice", "Deploy and restart"],
        compare: [
          2,
          "Save only",
          "The staging process is still running with its previous label.",
        ],
        practice:
          "Change the label to Rooms. Compare saving alone with deploying. Confirm production stays unchanged.",
        tip: "Exercise the training URL after a restart to confirm the running environment.",
        trap: "Editing the wrong environment can leave the intended deployment unchanged.",
        predict: [
          ["staging", "DISPLAY_NAME=North", "Deploy and restart"],
          "Which label appears on the staging health page?",
          "North",
        ],
        change:
          "Deploy the label West Desk to staging. Verify the production label remains Booking.",
        start: ["staging", "DISPLAY_NAME=Booking", "Save only"],
        hint: "Use DISPLAY_NAME with the exact requested spacing in the value. Restart staging to read it.",
        expected: [
          "staging.example.test/health · 200 · West Desk\nproduction · Booking",
        ],
        needs: ["actions-test", "docker-port"],
        context:
          "Staging starts with the label Booking. Settings become visible when the staging app restarts. Production stays read-only.",
        run: ([env, variable, action]) => {
          if (env !== "staging") return "Production is read-only.";
          const v = /^DISPLAY_NAME=([\w -]{1,30})$/.exec(variable)?.[1];
          if (!v) return "Check DISPLAY_NAME and its value.";
          return (
            "staging.example.test/health · 200 · " +
            (action === "Save only" ? "Booking" : v) +
            "\nproduction · Booking"
          );
        },
      }),
      panel({
        key: "railway-undo",
        tool: "railway",
        title: "Restore a healthy version",
        goal: "Check the release history before moving traffic back.",
        idea: "A deployment puts a particular version of your app into service. Restarting runs that version again. A rollback brings back an earlier version that worked. To choose one, look for evidence that the service started and that a customer could actually look up a booking.",
        why: "The practice service keeps deployed revisions. v1 is healthy but lacks bookings. v2 passes health and reservation checks. v3 cannot reach the database. Rolling back selects a prior deployment. Repeat both checks on the restored revision.",
        fields: [
          [
            "Currently live",
            "The training log names the revision that is responding now.",
            ["v1", "v2", "v3"],
          ],
          [
            "Action",
            "A restart keeps the same revision. A rollback uses the requested previous version.",
            ["Restart", "Roll back to v1", "Roll back to v2"],
          ],
          [
            "Probe",
            "A health check tests process readiness. A booking check tests a real feature as well.",
            ["Health", "Health and booking"],
          ],
        ],
        demo: ["v3", "Restart", "Health"],
        compare: [
          1,
          "Roll back to v2",
          "The health probe reaches a ready revision. Run the booking probe too before considering recovery complete.",
        ],
        practice:
          "Compare v1 and v2 with health alone. Then repeat with the booking probe enabled.",
        tip: "Keep database changes compatible with the version you may need to restore.",
        trap: "A process can be healthy while a customer workflow is unavailable.",
        predict: [
          ["v3", "Roll back to v1", "Health and booking"],
          "What status does the booking probe receive on v1?",
          "404",
        ],
        change:
          "Recover from the failing v3 deployment using the latest known good version. Verify health and a booking lookup.",
        start: ["v3", "Restart", "Health"],
        hint: "Choose the revision that includes bookings and check both outcomes.",
        expected: ["v3 → v2 · health 200 · booking 200"],
        needs: ["railway-env"],
        context:
          "In this lab v1 lacks the booking route, v2 serves it correctly and v3 cannot reach the database. A missing route returns 404.",
        run: ([from, action, probe]) => {
          const v = action === "Restart" ? from : action.slice(-2);
          if (action !== "Restart" && v >= from)
            return "Choose an earlier revision";
          const health = v === "v3" ? "503" : "200";
          return (
            from +
            " → " +
            v +
            " · health " +
            health +
            (probe === "Health"
              ? ""
              : " · booking " + (v === "v1" ? "404" : health))
          );
        },
      }),
    ],
  },
];
