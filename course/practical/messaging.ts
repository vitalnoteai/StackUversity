import { panel, type Module } from "./model.ts";

export const messaging: Module[] = [
  {
    chapter: "Connect two chat clients",
    lessons: [
      {
        key: "ws-send",
        tool: "ws",
        title: "Send a message over an open connection",
        goal: "Send only when the WebSocket is ready.",
        idea: "A WebSocket keeps a connection open so a page and a server can send each other messages. Opening that connection takes time. The socket’s `readyState` tells you when it can carry a message. Check that the connection is open and that the text contains something worth sending.",
        why: "A WebSocket keeps a connection open so either side can send messages. A browser normally creates a WebSocket with a server URL. The lab supplies an existing connection. readyState tells you whether it is ready and WebSocket.OPEN identifies a connection that can send.",
        parts: [
          [
            "function send(text){\n",
            "User input",
            "The screen supplies the message to send.",
          ],
          [
            '  if(socket.readyState !== WebSocket.OPEN) return "Wait";\n',
            "Connection",
            "Wait while the connection is opening or after it closes.",
          ],
          [
            '  socket.send(text);\n  return "Sent";\n}\n',
            "Send",
            "The practice socket records the text on the other side. Sent here means handed to the connection.",
          ],
          [
            'console.log(send("Hi"));\nconsole.log(sent.length);',
            "Observe",
            "Check the immediate feedback and the number of outgoing messages.",
          ],
        ],
        output: "Sent\n1",
        compare: [
          'function send(text){\n  if(socket.readyState === WebSocket.OPEN) return "Wait";\n  socket.send(text);\n  return "Sent";\n}\nconsole.log(send("Hi"));\nconsole.log(sent.length);',
          "Wait\n0",
          "Reversing the test accidentally blocks a working connection.",
        ],
        tryIt:
          "Change the message, then add socket.readyState = 3 before calling send to model a closed connection. Compare the sent count.",
        tip: "Wait for the server to acknowledge a message before labeling it delivered.",
        trap: "Calling send on a connection that is still opening can fail.",
        prediction: [
          'socket.readyState is 0. WebSocket.OPEN is 1. send("Hi") is called.',
          "Which message does send return?",
          "Wait",
        ],
        starter: "function submit(text){\n  socket.send(text);\n}",
        change:
          "Implement submit(text). Trim whitespace, skip an empty message and call socket.send once with the trimmed text only when the connection is open.",
        hint: "Return early on a closed socket or empty trimmed value. Use the constant WebSocket.OPEN.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                "const sent = [];\nconst socket = {readyState:1,send:message=>sent.push(message)};\nconst WebSocket = {OPEN:1};",
              want: '["Hello"]',
              after: 'submit(" Hello ");console.log(JSON.stringify(sent));',
            },
            {
              before:
                "const sent = [];\nconst socket = {readyState:3,send:message=>sent.push(message)};\nconst WebSocket = {OPEN:1};",
              want: "[]",
              after:
                'submit("We will wait");console.log(JSON.stringify(sent));',
            },
            {
              before:
                "const sent = [];\nconst socket = {readyState:1,send:message=>sent.push(message)};\nconst WebSocket = {OPEN:1};",
              want: "[]",
              after: 'submit("   ");console.log(JSON.stringify(sent));',
            },
            {
              before:
                "const sent = [];\nconst socket = {readyState:0,send:message=>sent.push(message)};\nconst WebSocket = {OPEN:1};",
              want: "[]",
              after: 'submit("A");console.log(JSON.stringify(sent));',
            },
            {
              before:
                "const sent = [];\nconst socket = {readyState:1,send:message=>sent.push(message)};\nconst WebSocket = {OPEN:1};",
              want: '["Next"]',
              after: 'submit("Next");console.log(JSON.stringify(sent));',
            },
          ],
          setup:
            "const sent = [];\nconst socket = {readyState:1,send:message=>sent.push(message)};\nconst WebSocket = {OPEN:1};",
          support:
            "This socket is an in-memory training connection. Inspect sent to see exactly what submit handed to it.",
        },
        needs: ["build-store", "manual-place", "js-branch"],
      },
      {
        key: "ws-receive",
        tool: "ws",
        title: "Receive a live message",
        goal: "Install a listener before messages arrive.",
        idea: "A chat page usually has no idea when the next message will arrive. It can register a function with `onmessage` and let the browser call it for every delivery. Each call has its own event. Adding `event.data` to the end of a list preserves the order of arrival.",
        why: "An open WebSocket can deliver more data after the page has loaded. Assign a function to onmessage. The browser invokes it for each incoming message, with the payload in event.data. The preview simulates those events in arrival order.",
        parts: [
          [
            "socket.onmessage = event => {\n",
            "Listen",
            "Assign the function itself. It runs once per event without a page refresh.",
          ],
          [
            "  received.push(event.data);\n};\n",
            "Keep history",
            "Add the payload to the end of the received messages.",
          ],
          [
            'socket.onmessage({data:"Hi"});\nsocket.onmessage({data:"OK"});\n',
            "Events",
            "These calls simulate the other client sending two messages.",
          ],
          [
            'console.log(received.join(" / "));',
            "Read",
            "See both messages in order.",
          ],
        ],
        output: "Hi / OK",
        compare: [
          'socket.onmessage = event => {\n  received.push(event.data);\n};\nsocket.onmessage({data:"Hi"});\nsocket.onmessage({data:"Bye"});\nconsole.log(received.join(" / "));',
          "Hi / Bye",
          "Only the second event changes. The first message is still in history.",
        ],
        tryIt:
          "Add a third event and then try the same text twice. Verify both deliveries are visible.",
        tip: "Install the handler once and remove it when the component disconnects.",
        trap: "Replacing the list on each event loses all earlier messages.",
        prediction: [
          "A listener appends event.data. It receives red, blue and red in that order.",
          "How many messages are in the list?",
          "3",
        ],
        starter:
          "socket.onmessage = event => {\n  received[0] = event.data;\n};",
        change:
          "Set socket.onmessage to append each incoming text to received. Do not send any sample events yourself. Keep repeated text in this first version.",
        hint: "Call push on the supplied array. Incoming text is stored on event.data.",
        lab: {
          kind: "js",
          cases: [
            {
              before: "const socket = {onmessage:null};\nconst received=[];",
              want: '["A","B","A"]',
              after:
                'for(const data of ["A","B","A"])socket.onmessage({data});console.log(JSON.stringify(received));',
            },
            {
              before: "const socket = {onmessage:null};\nconst received=[];",
              want: '["One"]',
              after:
                'for(const data of ["One"])socket.onmessage({data});console.log(JSON.stringify(received));',
            },
            {
              before: "const socket = {onmessage:null};\nconst received=[];",
              want: "[]",
              after:
                "for(const data of [])socket.onmessage({data});console.log(JSON.stringify(received));",
            },
            {
              before: "const socket = {onmessage:null};\nconst received=[];",
              want: '["X","Y","Z"]',
              after:
                'for(const data of ["X","Y","Z"])socket.onmessage({data});console.log(JSON.stringify(received));',
            },
          ],
          setup: "const socket = {onmessage:null};\nconst received=[];",
          support:
            "The lab delivers local message events to your listener. No external chat server is used.",
        },
        needs: ["ws-send", "queue-jobs"],
      },
      {
        key: "ws-json",
        tool: "ws",
        title: "Give each message an identity",
        goal: "Decode a JSON message and read its sender, ID and text.",
        idea: "A chat message often needs an author and an ID as well as the words someone typed. JSON lets those fields travel together as one string. `JSON.stringify` turns an object into text for sending. `JSON.parse` turns the received text back into an object so you can read individual fields.",
        why: "A text frame can carry a whole record encoded with JSON.stringify. JSON.parse turns it back into an object. The sender can reuse the same ID on a retry. Two people saying the same thing still create different message IDs.",
        parts: [
          [
            'const data = JSON.stringify({id:"m1",from:"Sam",text:"Hi"});\n',
            "Frame",
            "Build the same text a sender would pass to socket.send.",
          ],
          [
            "const message = JSON.parse(data);\n",
            "Decode",
            "Read the record from a valid JSON frame.",
          ],
          [
            'console.log(message.from + " · " + message.text);',
            "Display",
            "Use the sender and text to label the message.",
          ],
        ],
        output: "Sam · Hi",
        compare: [
          'const data = JSON.stringify({id:"m1",from:"Sam",text:"Hi"});\nconst message = JSON.parse(data);\nconsole.log(message.id + " · " + message.text);',
          "m1 · Hi",
          "The same record also contains a stable ID.",
        ],
        tryIt:
          "Change the sender, then show the ID and sender together. Look at the encoded string before parsing.",
        tip: "Validate a real incoming message before using its fields. This lesson supplies valid JSON.",
        trap: "A JSON string itself has no message.id property until it is decoded.",
        prediction: [
          'const m=JSON.parse(\'{"id":"m7","text":"Ready"}\');\nconsole.log(m.id);',
          "What does this display? Keep the same line breaks.",
          "m7",
        ],
        starter:
          "socket.onmessage = event => {\n  received.push(event.data);\n};",
        change:
          "Decode each event.data as JSON. Append only its id to the supplied received list.",
        hint: "Parse the string first, then use the id property of the result.",
        lab: {
          kind: "js",
          cases: [
            {
              before: "const socket = {onmessage:null};\nconst received=[];",
              want: "m2,m1",
              after:
                'for(const id of ["m2","m1"])socket.onmessage({data:JSON.stringify({id,text:"Hi"})});console.log(received.join(","));',
            },
            {
              before: "const socket = {onmessage:null};\nconst received=[];",
              want: "x",
              after:
                'for(const id of ["x"])socket.onmessage({data:JSON.stringify({id,text:"Hi"})});console.log(received.join(","));',
            },
            {
              before: "const socket = {onmessage:null};\nconst received=[];",
              want: "7,8,9",
              after:
                'for(const id of ["7","8","9"])socket.onmessage({data:JSON.stringify({id,text:"Hi"})});console.log(received.join(","));',
            },
          ],
        },
        needs: ["ws-receive", "json-state"],
      },
      {
        key: "ws-once",
        tool: "ws",
        title: "Handle replayed messages",
        goal: "Track IDs that have already appeared.",
        idea: "Two people can both say “Hi” and a connection can deliver one message twice. The text alone cannot tell those situations apart. Give each message an ID and keep the IDs you have seen in a `Set`. Its `has` method answers whether a delivery has already been handled.",
        why: "A Set keeps one entry per distinct value. seen.has(id) asks if that ID is already present. seen.add(id) records the ID. Create the set once outside the listener so that it survives multiple arrivals.",
        parts: [
          [
            "const seen = new Set();\nconst log = [];\n",
            "State",
            "The set stores IDs and the log stores text in arrival order.",
          ],
          [
            "function accept(m){\n  if (seen.has(m.id)) return;\n",
            "Duplicate",
            "Ignore a delivery with an ID the client has already processed.",
          ],
          [
            "  seen.add(m.id);\n  log.push(m.text);\n}\n",
            "New",
            "Remember the ID before appending the visible text.",
          ],
          [
            'accept({id:"a",text:"Hi"});\naccept({id:"a",text:"Hi"});\nconsole.log(log.length);',
            "Retry",
            "Two deliveries share one ID, so just one appears.",
          ],
        ],
        output: "1",
        compare: [
          'const seen = new Set();\nconst log = [];\nfunction accept(m){\n  if (seen.has(m.id)) return;\n  seen.add(m.id);\n  log.push(m.text);\n}\naccept({id:"a",text:"Hi"});\naccept({id:"b",text:"Hi"});\nconsole.log(log.length);',
          "2",
          "Identical text can come from separate messages. Their IDs differ, so both belong in the conversation.",
        ],
        tryIt:
          "Send a third delivery with the first ID and new text. Confirm the original remains visible. Try tracking text instead and see which valid messages disappear.",
        tip: "Use stable IDs across retries and a separate server sequence number for ordering.",
        trap: "A set created inside the listener is empty again for each event.",
        prediction: [
          "IDs arrive as A, B, A, C and B.",
          "How many messages should display?",
          "3",
        ],
        starter:
          "socket.onmessage = event => {\n  const m = JSON.parse(event.data);\n  received.push(m.text);\n};",
        change:
          "Receive JSON events. Add each message text to received once per distinct id, in first arrival order. Different IDs may share identical text.",
        hint: "Keep a Set outside onmessage. Skip the event if the ID is present and add every new ID before appending its text.",
        lab: {
          kind: "js",
          cases: [
            {
              before: "const socket = {onmessage:null};\nconst received=[];",
              want: '["Hi","Hi"]',
              after:
                'for(const [id,text] of [["a","Hi"],["a","Changed"],["b","Hi"]])socket.onmessage({data:JSON.stringify({id,text})});console.log(JSON.stringify(received));',
            },
            {
              before: "const socket = {onmessage:null};\nconst received=[];",
              want: '["B","A","C"]',
              after:
                'for(const [id,text] of [["2","B"],["1","A"],["2","B"],["a","C"]])socket.onmessage({data:JSON.stringify({id,text})});console.log(JSON.stringify(received));',
            },
            {
              before: "const socket = {onmessage:null};\nconst received=[];",
              want: "[]",
              after:
                "for(const [id,text] of [])socket.onmessage({data:JSON.stringify({id,text})});console.log(JSON.stringify(received));",
            },
          ],
        },
        needs: ["ws-json", "stripe-retry"],
      },
    ],
  },
  {
    chapter: "Store and retrieve conversation history",
    lessons: [
      {
        key: "room-member",
        tool: "js",
        title: "Enforce room membership",
        goal: "Check membership before reading or writing a conversation.",
        idea: "A room has a conversation and a list of people allowed to read it. The server can use `includes` to check whether the current person appears in that list. Do that check before returning any history so a visitor outside the room receives no private messages.",
        why: "A chat room has a list of members. includes checks whether that list contains an exact value. The server checks the verified account, regardless of which room an app asks for. The same check belongs on the history and message operations.",
        parts: [
          [
            "function mayOpen(room, user){\n",
            "Inputs",
            "A room contains an array of account IDs. The user argument is a verified ID.",
          ],
          [
            "  return room.members.includes(user);\n}\n",
            "Check",
            "Return true only when the exact account ID is present.",
          ],
          [
            'console.log(mayOpen({members:["Sam","Pat"]},"Pat"));',
            "Example",
            "Pat is a member.",
          ],
        ],
        output: "true",
        compare: [
          'function mayOpen(room, user){\n  return room.members.includes(user);\n}\nconsole.log(mayOpen({members:["Sam","Pat"]},"Alex"));',
          "false",
          "A different account does not inherit access.",
        ],
        tryIt:
          "Try an empty list, then a list with the exact requester’s ID. Test an account that shares only part of a name.",
        tip: "Make membership decisions on the server from the stored room, before returning history.",
        trap: "A matching display name is not a membership ID.",
        prediction: [
          'const members=["r7","r8"];\nconsole.log(members.includes("r"));',
          "What does this display? Keep the same line breaks.",
          "false",
        ],
        starter: "function history(room,user){\n  return room.messages;\n}",
        change:
          "Return the messages array only if the room’s members include user. For a different user return an empty array.",
        hint: "Check room.members.includes(user) before accessing the conversation.",
        lab: {
          kind: "js",
          cases: [
            {
              before: "",
              want: '["Hi"]',
              after:
                'console.log(JSON.stringify(history({"members":["a","b"],"messages":["Hi"]},"a")));',
            },
            {
              before: "",
              want: "[]",
              after:
                'console.log(JSON.stringify(history({"members":["a"],"messages":["Secret"]},"b")));',
            },
            {
              before: "",
              want: "[]",
              after:
                'console.log(JSON.stringify(history({"members":[],"messages":["Text"]},"x")));',
            },
            {
              before: "",
              want: '["One","Two"]',
              after:
                'console.log(JSON.stringify(history({"members":["b"],"messages":["One","Two"]},"b")));',
            },
          ],
        },
        needs: ["ws-once", "booking-role"],
      },
      {
        key: "mongo-store",
        tool: "mongo",
        title: "Store a chat document",
        goal: "Insert a record containing the room, sequence and text.",
        idea: "A live connection carries messages as they happen. Saving each one lets a member catch up later. MongoDB groups related records into a collection. Each message becomes one document with named fields for the room, its position in the conversation and the words that were sent.",
        why: "MongoDB groups related records as documents in a collection. Each message document here contains a room, a sequence number assigned by the server and its text. insertOne adds a single document to the messages collection.",
        parts: [
          [
            "async function record(room, seq, text) {\n",
            "Inputs",
            "The room and sequence come from the service.",
          ],
          [
            "  await messages.insertOne({room,seq,text});\n}\n",
            "Write",
            "Object shorthand stores each input under a matching field name. Wait for the write to finish.",
          ],
          [
            'await record("A",1,"Hi");\nconsole.log(docs[0].text);',
            "Read",
            "The local harness exposes a list called docs to inspect the write.",
          ],
        ],
        output: "Hi",
        compare: [
          'async function record(room, seq, text) {\n  await messages.insertOne({room,seq,text});\n}\nawait record("A",1,"Hi");\nconsole.log(docs[0].room);',
          "A",
          "The same document carries the destination room as well as the text.",
        ],
        tryIt:
          "Add a second call for room B. Print docs.length and read the sequence of the new record.",
        tip: "Preserve the server sequence number so history can be reconstructed independently of arrival order.",
        trap: "Leaving the room out of a message makes it hard to filter correctly.",
        prediction: [
          'await record("B", 7, "Hello")',
          "What number is stored under seq?",
          "7",
        ],
        starter:
          "async function record(room,seq,text){\n  await messages.insertOne({text});\n}",
        change:
          "Implement record(room, seq, text) to insert one document containing all three supplied values in messages.",
        hint: "Pass an object with room, seq and text to insertOne.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                "const docs=[];\nconst messages={\n  async insertOne(row){docs.push({...row})},\n  find(filter){\n    let rows=docs.filter(r=>(!filter.room||r.room===filter.room)&&(!filter.seq||r.seq<filter.seq.$lt));\n    return {\n      sort(spec){rows.sort((a,b)=>(a.seq-b.seq)*spec.seq);return this},\n      limit(n){rows=rows.slice(0,n);return this},\n      async toArray(){return rows}\n    };\n  }\n};",
              want: "1 B 9 Yes",
              after:
                'await record("B",9,"Yes");console.log(docs.length,docs[0].room,docs[0].seq,docs[0].text);',
            },
            {
              before:
                "const docs=[];\nconst messages={\n  async insertOne(row){docs.push({...row})},\n  find(filter){\n    let rows=docs.filter(r=>(!filter.room||r.room===filter.room)&&(!filter.seq||r.seq<filter.seq.$lt));\n    return {\n      sort(spec){rows.sort((a,b)=>(a.seq-b.seq)*spec.seq);return this},\n      limit(n){rows=rows.slice(0,n);return this},\n      async toArray(){return rows}\n    };\n  }\n};",
              want: "1 A 1 Same",
              after:
                'await record("A",1,"Same");console.log(docs.length,docs[0].room,docs[0].seq,docs[0].text);',
            },
            {
              before:
                "const docs=[];\nconst messages={\n  async insertOne(row){docs.push({...row})},\n  find(filter){\n    let rows=docs.filter(r=>(!filter.room||r.room===filter.room)&&(!filter.seq||r.seq<filter.seq.$lt));\n    return {\n      sort(spec){rows.sort((a,b)=>(a.seq-b.seq)*spec.seq);return this},\n      limit(n){rows=rows.slice(0,n);return this},\n      async toArray(){return rows}\n    };\n  }\n};",
              want: "1 C 15 More",
              after:
                'await record("C",15,"More");console.log(docs.length,docs[0].room,docs[0].seq,docs[0].text);',
            },
          ],
          setup:
            "const docs=[];\nconst messages={\n  async insertOne(row){docs.push({...row})},\n  find(filter){\n    let rows=docs.filter(r=>(!filter.room||r.room===filter.room)&&(!filter.seq||r.seq<filter.seq.$lt));\n    return {\n      sort(spec){rows.sort((a,b)=>(a.seq-b.seq)*spec.seq);return this},\n      limit(n){rows=rows.slice(0,n);return this},\n      async toArray(){return rows}\n    };\n  }\n};",
          support:
            "This local collection models the listed MongoDB driver calls using memory. It resets each run.",
        },
        needs: ["room-member", "js-await"],
      },
      {
        key: "mongo-find",
        tool: "mongo",
        title: "Read one room in order",
        goal: "Filter a collection and sort messages by sequence number.",
        idea: "A message collection can hold several rooms in the same place. A query describes which documents belong in the answer. `find` selects a room, and `sort` puts the matches in sequence order. Reading the results into an array gives the chat page a list it can display.",
        why: "The MongoDB driver returns a cursor from find. A cursor describes which documents to read. Chain sort to specify the order and await toArray to collect the results. A direction of 1 is ascending. A direction of -1 is descending.",
        parts: [
          [
            "async function history(room) {\n",
            "Choose",
            "Here the service already checked the reader’s membership.",
          ],
          [
            "  return await messages.find({room:room})\n",
            "Filter",
            "Match the room field exactly. Other rooms stay private.",
          ],
          [
            "    .sort({seq:1})\n",
            "Order",
            "The lowest sequence comes first, regardless of insertion order.",
          ],
          [
            "    .toArray();\n}\n",
            "Read",
            "Resolve the cursor to an array of documents.",
          ],
          [
            'const list = await history("A");\nconsole.log(list.map(x=>x.text).join(" / "));',
            "Render",
            "Extract and display text in server order.",
          ],
        ],
        output: "Hi / OK / Bye",
        compare: [
          'async function history(room) {\n  return await messages.find({room:room})\n    .sort({seq:-1})\n    .toArray();\n}\nconst list = await history("A");\nconsole.log(list.map(x=>x.text).join(" / "));',
          "Bye / OK / Hi",
          "The filter still selects room A. The direction reverses the messages.",
        ],
        tryIt:
          "Switch to room B and reverse the sort. Try a room with no records.",
        tip: "Index room and sequence together if those are your common filters.",
        trap: "Sorting the whole collection and forgetting the filter exposes other conversations.",
        prediction: [
          "In room B, seq 2 has Rain and seq 3 has Sun. Use sort({seq:-1}).",
          "Which text appears first?",
          "Sun",
        ],
        starter:
          "async function history(room){\n  return await messages.find({}).toArray();\n}",
        change:
          "Return the documents for the requested room in ascending seq order. Return an empty array for an empty room.",
        hint: "Use the argument as a field value in find and add an ascending sort before collecting the results.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const docs=[{"room":"A","seq":4,"text":"Bye"},{"room":"B","seq":2,"text":"Rain"},{"room":"A","seq":1,"text":"Hi"},{"room":"B","seq":3,"text":"Sun"},{"room":"A","seq":2,"text":"OK"}];\nconst messages={\n  async insertOne(row){docs.push({...row})},\n  find(filter){\n    let rows=docs.filter(r=>(!filter.room||r.room===filter.room)&&(!filter.seq||r.seq<filter.seq.$lt));\n    return {\n      sort(spec){rows.sort((a,b)=>(a.seq-b.seq)*spec.seq);return this},\n      limit(n){rows=rows.slice(0,n);return this},\n      async toArray(){return rows}\n    };\n  }\n};',
              want: '["Rain","Sun"]',
              after:
                'console.log(JSON.stringify((await history("B")).map(x=>x.text)));',
            },
            {
              before:
                'const docs=[{"room":"A","seq":4,"text":"Bye"},{"room":"B","seq":2,"text":"Rain"},{"room":"A","seq":1,"text":"Hi"},{"room":"B","seq":3,"text":"Sun"},{"room":"A","seq":2,"text":"OK"}];\nconst messages={\n  async insertOne(row){docs.push({...row})},\n  find(filter){\n    let rows=docs.filter(r=>(!filter.room||r.room===filter.room)&&(!filter.seq||r.seq<filter.seq.$lt));\n    return {\n      sort(spec){rows.sort((a,b)=>(a.seq-b.seq)*spec.seq);return this},\n      limit(n){rows=rows.slice(0,n);return this},\n      async toArray(){return rows}\n    };\n  }\n};',
              want: '["Hi","OK","Bye"]',
              after:
                'console.log(JSON.stringify((await history("A")).map(x=>x.text)));',
            },
            {
              before:
                'const docs=[{"room":"A","seq":4,"text":"Bye"},{"room":"B","seq":2,"text":"Rain"},{"room":"A","seq":1,"text":"Hi"},{"room":"B","seq":3,"text":"Sun"},{"room":"A","seq":2,"text":"OK"}];\nconst messages={\n  async insertOne(row){docs.push({...row})},\n  find(filter){\n    let rows=docs.filter(r=>(!filter.room||r.room===filter.room)&&(!filter.seq||r.seq<filter.seq.$lt));\n    return {\n      sort(spec){rows.sort((a,b)=>(a.seq-b.seq)*spec.seq);return this},\n      limit(n){rows=rows.slice(0,n);return this},\n      async toArray(){return rows}\n    };\n  }\n};',
              want: "[]",
              after:
                'console.log(JSON.stringify((await history("C")).map(x=>x.text)));',
            },
            {
              before:
                'const docs=[{"room":"A","seq":8,"text":"Later"},{"room":"A","seq":5,"text":"Early"},{"room":"C","seq":6,"text":"Side"}];\nconst messages={\n  async insertOne(row){docs.push({...row})},\n  find(filter){\n    let rows=docs.filter(r=>(!filter.room||r.room===filter.room)&&(!filter.seq||r.seq<filter.seq.$lt));\n    return {\n      sort(spec){rows.sort((a,b)=>(a.seq-b.seq)*spec.seq);return this},\n      limit(n){rows=rows.slice(0,n);return this},\n      async toArray(){return rows}\n    };\n  }\n};',
              want: '["Early","Later"]',
              after:
                'console.log(JSON.stringify((await history("A")).map(x=>x.text)));',
            },
          ],
          setup:
            'const docs=[{"room":"A","seq":4,"text":"Bye"},{"room":"B","seq":2,"text":"Rain"},{"room":"A","seq":1,"text":"Hi"},{"room":"B","seq":3,"text":"Sun"},{"room":"A","seq":2,"text":"OK"}];\nconst messages={\n  async insertOne(row){docs.push({...row})},\n  find(filter){\n    let rows=docs.filter(r=>(!filter.room||r.room===filter.room)&&(!filter.seq||r.seq<filter.seq.$lt));\n    return {\n      sort(spec){rows.sort((a,b)=>(a.seq-b.seq)*spec.seq);return this},\n      limit(n){rows=rows.slice(0,n);return this},\n      async toArray(){return rows}\n    };\n  }\n};',
          support:
            "The local MongoDB practice collection supports find, sort, limit and toArray. A contains 4 Bye, 1 Hi, 2 OK. B contains 2 Rain, 3 Sun.",
        },
        needs: ["mongo-store", "order-limit", "js-map"],
      },
      {
        key: "mongo-page",
        tool: "mongo",
        title: "Load earlier messages",
        goal: "Fetch only the next small group before a known sequence.",
        idea: "A long conversation can load a few messages at a time. Use the oldest visible sequence number as a boundary for the next page. If message 5 is already visible, look for numbers below 5. Sorting those numbers from high to low gives the closest earlier messages first.",
        why: "A cursor for the next page can be the smallest sequence already visible. A $lt condition means strictly less than that value. Descending order puts the nearest earlier messages first. limit caps how many the service returns.",
        parts: [
          [
            "async function older(room,before){\n",
            "Cursor",
            "Use the lowest sequence currently visible as the before value.",
          ],
          [
            "  return await messages.find({room,seq:{$lt:before}})\n",
            "Filter",
            "Require the requested room and a strictly lower number, excluding the boundary message.",
          ],
          [
            "    .sort({seq:-1}).limit(2).toArray();\n}\n",
            "Page",
            "Take the newest two from the older group. A short final page is fine.",
          ],
          [
            'const page = await older("A",5);\nconsole.log(page.map(x=>x.seq).join(","));',
            "Inspect",
            "For 1, 2 and 4, the newest two before 5 are 4 and 2.",
          ],
        ],
        output: "4,2",
        compare: [
          'async function older(room,before){\n  return await messages.find({room,seq:{$lt:before}})\n    .sort({seq:-1}).limit(2).toArray();\n}\nconst page = await older("A",4);\nconsole.log(page.map(x=>x.seq).join(","));',
          "2,1",
          "Message 4 is already on screen, so the next page starts with 2.",
        ],
        tryIt:
          "Try before 2 and before 1. Try a limit of one. Check which value to pass for another page.",
        tip: "A stable server sequence keeps older pages consistent when new messages arrive.",
        trap: "Including the boundary again repeats the last item of the previous page.",
        prediction: [
          "Messages have sequences 1, 3, 4, 5 and 8. Load at most two messages strictly before 5, newest first.",
          "What is the first returned number?",
          "4",
        ],
        starter:
          "async function older(room,before){\n  return await messages.find({room}).sort({seq:1}).toArray();\n}",
        change:
          "Write older(room,before) to load at most two earlier documents for that room, newest first. Exclude the boundary.",
        hint: "Use the $lt filter alongside room. Sort downwards before applying limit(2).",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const docs=[{"room":"A","seq":4,"text":"Bye"},{"room":"B","seq":2,"text":"Rain"},{"room":"A","seq":1,"text":"Hi"},{"room":"B","seq":3,"text":"Sun"},{"room":"A","seq":2,"text":"OK"}];\nconst messages={\n  async insertOne(row){docs.push({...row})},\n  find(filter){\n    let rows=docs.filter(r=>(!filter.room||r.room===filter.room)&&(!filter.seq||r.seq<filter.seq.$lt));\n    return {\n      sort(spec){rows.sort((a,b)=>(a.seq-b.seq)*spec.seq);return this},\n      limit(n){rows=rows.slice(0,n);return this},\n      async toArray(){return rows}\n    };\n  }\n};',
              want: '["OK","Hi"]',
              after:
                'console.log(JSON.stringify((await older("A",4)).map(x=>x.text)));',
            },
            {
              before:
                'const docs=[{"room":"A","seq":4,"text":"Bye"},{"room":"B","seq":2,"text":"Rain"},{"room":"A","seq":1,"text":"Hi"},{"room":"B","seq":3,"text":"Sun"},{"room":"A","seq":2,"text":"OK"}];\nconst messages={\n  async insertOne(row){docs.push({...row})},\n  find(filter){\n    let rows=docs.filter(r=>(!filter.room||r.room===filter.room)&&(!filter.seq||r.seq<filter.seq.$lt));\n    return {\n      sort(spec){rows.sort((a,b)=>(a.seq-b.seq)*spec.seq);return this},\n      limit(n){rows=rows.slice(0,n);return this},\n      async toArray(){return rows}\n    };\n  }\n};',
              want: '["Bye","OK"]',
              after:
                'console.log(JSON.stringify((await older("A",9)).map(x=>x.text)));',
            },
            {
              before:
                'const docs=[{"room":"A","seq":4,"text":"Bye"},{"room":"B","seq":2,"text":"Rain"},{"room":"A","seq":1,"text":"Hi"},{"room":"B","seq":3,"text":"Sun"},{"room":"A","seq":2,"text":"OK"}];\nconst messages={\n  async insertOne(row){docs.push({...row})},\n  find(filter){\n    let rows=docs.filter(r=>(!filter.room||r.room===filter.room)&&(!filter.seq||r.seq<filter.seq.$lt));\n    return {\n      sort(spec){rows.sort((a,b)=>(a.seq-b.seq)*spec.seq);return this},\n      limit(n){rows=rows.slice(0,n);return this},\n      async toArray(){return rows}\n    };\n  }\n};',
              want: "[]",
              after:
                'console.log(JSON.stringify((await older("A",1)).map(x=>x.text)));',
            },
            {
              before:
                'const docs=[{"room":"A","seq":4,"text":"Bye"},{"room":"B","seq":2,"text":"Rain"},{"room":"A","seq":1,"text":"Hi"},{"room":"B","seq":3,"text":"Sun"},{"room":"A","seq":2,"text":"OK"}];\nconst messages={\n  async insertOne(row){docs.push({...row})},\n  find(filter){\n    let rows=docs.filter(r=>(!filter.room||r.room===filter.room)&&(!filter.seq||r.seq<filter.seq.$lt));\n    return {\n      sort(spec){rows.sort((a,b)=>(a.seq-b.seq)*spec.seq);return this},\n      limit(n){rows=rows.slice(0,n);return this},\n      async toArray(){return rows}\n    };\n  }\n};',
              want: '["Rain"]',
              after:
                'console.log(JSON.stringify((await older("B",3)).map(x=>x.text)));',
            },
            {
              before:
                'const docs=[{"room":"A","seq":8,"text":"Later"},{"room":"A","seq":5,"text":"Early"},{"room":"C","seq":6,"text":"Side"}];\nconst messages={\n  async insertOne(row){docs.push({...row})},\n  find(filter){\n    let rows=docs.filter(r=>(!filter.room||r.room===filter.room)&&(!filter.seq||r.seq<filter.seq.$lt));\n    return {\n      sort(spec){rows.sort((a,b)=>(a.seq-b.seq)*spec.seq);return this},\n      limit(n){rows=rows.slice(0,n);return this},\n      async toArray(){return rows}\n    };\n  }\n};',
              want: '["Later","Early"]',
              after:
                'console.log(JSON.stringify((await older("A",11)).map(x=>x.text)));',
            },
          ],
          setup:
            'const docs=[{"room":"A","seq":4,"text":"Bye"},{"room":"B","seq":2,"text":"Rain"},{"room":"A","seq":1,"text":"Hi"},{"room":"B","seq":3,"text":"Sun"},{"room":"A","seq":2,"text":"OK"}];\nconst messages={\n  async insertOne(row){docs.push({...row})},\n  find(filter){\n    let rows=docs.filter(r=>(!filter.room||r.room===filter.room)&&(!filter.seq||r.seq<filter.seq.$lt));\n    return {\n      sort(spec){rows.sort((a,b)=>(a.seq-b.seq)*spec.seq);return this},\n      limit(n){rows=rows.slice(0,n);return this},\n      async toArray(){return rows}\n    };\n  }\n};',
          support:
            "The local MongoDB practice collection supports find, sort, limit and toArray. A contains 4 Bye, 1 Hi, 2 OK. B contains 2 Rain, 3 Sun.",
        },
        needs: ["mongo-find"],
      },
    ],
  },
  {
    chapter: "Respect notification choices",
    lessons: [
      {
        key: "fire-save",
        tool: "firebase",
        title: "Save a mute setting",
        goal: "Use a user-specific Firestore document for a preference.",
        idea: "A preference belongs to a particular person. In Firestore, `doc` builds a reference to that person’s document in a collection. `updateDoc` uses the reference and a small object describing the fields to change. Updating one field this way preserves the other choices already saved there.",
        why: "In Firestore a collection contains documents identified by keys. The preferences collection in this exercise is prefs. Each user has a document named after their account ID. The supplied access rules allow the current user to read or change only that document.",
        parts: [
          [
            "async function mute(value){\n",
            "Input",
            "A boolean stores on or off. The current ID is supplied by the session.",
          ],
          [
            '  const ref = doc(db,"prefs",current);\n',
            "Reference",
            "Build the address of this user’s preference document.",
          ],
          [
            "  await updateDoc(ref,{muted:value});\n}\n",
            "Write",
            "Update only the muted field and wait for it to finish.",
          ],
          [
            "await mute(true);\nconsole.log(db.sam.muted,db.alex.muted);",
            "Check both",
            "The practice user is Sam. Alex begins muted.",
          ],
        ],
        output: "true true",
        compare: [
          'async function mute(value){\n  const ref = doc(db,"prefs",current);\n  await updateDoc(ref,{muted:value});\n}\nawait mute(false);\nconsole.log(db.sam.muted,db.alex.muted);',
          "false true",
          "Only the signed-in user’s setting changes.",
        ],
        tryIt:
          'Save true, then false. Replace current with "alex" in the reference to try writing the other account and inspect the refusal.',
        tip: "Use the authenticated account ID in the rule enforcing access.",
        trap: "A single shared preferences document would mix different customers’ choices.",
        prediction: [
          "Sam and Alex both start muted. Alex un-mutes their own notifications.",
          "Is Sam still muted? Enter true or false.",
          "true",
        ],
        starter:
          'async function setMuted(value){\n  const ref=doc(db,"prefs","sam");\n  await updateDoc(ref,{muted:true});\n}',
        change:
          "Implement setMuted(value) with doc and updateDoc. Change only the current user’s muted field in prefs. Both accounts will sign in separately.",
        hint: "Use current in the document path and pass the boolean argument in the update.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const db = {sam:{muted:false},alex:{muted:true}};\nconst current = "sam";\nconst doc=(db,collection,id)=>({db,collection,id});\nconst updateDoc=async(ref,data)=>{\n if(ref.id!==current||ref.collection!=="prefs")throw Error("Permission denied");\n Object.assign(ref.db[ref.id],data);\n};\nconst getDoc=async(ref)=>{\n if(ref.id!==current||ref.collection!=="prefs")throw Error("Permission denied");\n return {data:()=>({...ref.db[ref.id]})};\n};',
              want: "true true",
              after:
                "await setMuted(true);console.log(db.sam.muted,db.alex.muted);",
            },
            {
              before:
                'const db = {sam:{muted:false},alex:{muted:true}};\nconst current = "alex";\nconst doc=(db,collection,id)=>({db,collection,id});\nconst updateDoc=async(ref,data)=>{\n if(ref.id!==current||ref.collection!=="prefs")throw Error("Permission denied");\n Object.assign(ref.db[ref.id],data);\n};\nconst getDoc=async(ref)=>{\n if(ref.id!==current||ref.collection!=="prefs")throw Error("Permission denied");\n return {data:()=>({...ref.db[ref.id]})};\n};',
              want: "false false",
              after:
                "await setMuted(false);console.log(db.sam.muted,db.alex.muted);",
            },
            {
              before:
                'const db = {sam:{muted:false},alex:{muted:true}};\nconst current = "sam";\nconst doc=(db,collection,id)=>({db,collection,id});\nconst updateDoc=async(ref,data)=>{\n if(ref.id!==current||ref.collection!=="prefs")throw Error("Permission denied");\n Object.assign(ref.db[ref.id],data);\n};\nconst getDoc=async(ref)=>{\n if(ref.id!==current||ref.collection!=="prefs")throw Error("Permission denied");\n return {data:()=>({...ref.db[ref.id]})};\n};',
              want: "false true",
              after:
                "await setMuted(false);console.log(db.sam.muted,db.alex.muted);",
            },
          ],
          setup:
            'const db = {sam:{muted:false},alex:{muted:true}};\nconst current = "sam";\nconst doc=(db,collection,id)=>({db,collection,id});\nconst updateDoc=async(ref,data)=>{\n if(ref.id!==current||ref.collection!=="prefs")throw Error("Permission denied");\n Object.assign(ref.db[ref.id],data);\n};\nconst getDoc=async(ref)=>{\n if(ref.id!==current||ref.collection!=="prefs")throw Error("Permission denied");\n return {data:()=>({...ref.db[ref.id]})};\n};',
        },
        needs: ["mongo-store", "profile-name"],
        context:
          "A local model of the Firebase client enforces a training access rule. No live documents are used.",
      },
      {
        key: "fire-read",
        tool: "firebase",
        title: "Read the preference on a second visit",
        goal: "Load the current user’s saved preference before showing a notification control.",
        idea: "To decide whether to show an alert, the app needs the member’s saved preference. `getDoc` retrieves a snapshot, a copy of the document at the time it was read. The stored field answers “Is this muted?” If the screen asks “Are alerts on?” reverse that true or false value with `!`.",
        why: "The document reference is only an address. getDoc reads a snapshot of its stored fields. Calling data() gives a regular object. Read muted from that object. These accounts already have preference documents.",
        parts: [
          [
            "async function preference(){\n",
            "Read",
            "Start without trusting an old screen value.",
          ],
          [
            '  const ref = doc(db,"prefs",current);\n',
            "Find",
            "Use the current session’s document.",
          ],
          [
            "  const snapshot = await getDoc(ref);\n",
            "Fetch",
            "Wait for the stored copy to arrive.",
          ],
          [
            "  return snapshot.data().muted;\n}\n",
            "Extract",
            "Call data before selecting the boolean field.",
          ],
          [
            "console.log(await preference());",
            "Verify",
            "Sam starts with muted set to false.",
          ],
        ],
        output: "false",
        compare: [
          'async function preference(){\n  const ref = doc(db,"prefs",current);\n  const snapshot = await getDoc(ref);\n  return snapshot.data().muted;\n}\nawait updateDoc(doc(db,"prefs",current),{muted:true});\nconsole.log(await preference());',
          "true",
          "The next read sees the saved update.",
        ],
        tryIt:
          "Save true and read the setting twice. Try the original data again without the update.",
        tip: "Refresh the control after changing accounts.",
        trap: "Displaying a value from a previous user can give the wrong notification setting.",
        prediction: [
          "The snapshot data is {muted:true}.",
          "What does snapshot.data().muted return?",
          "true",
        ],
        starter: "async function alertsOn(){\n  return true;\n}",
        change:
          "Write alertsOn() to fetch the current preference and return the opposite of muted. Do not update the stored choice.",
        hint: "Read the snapshot and apply ! to the muted field.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const db = {sam:{muted:false},alex:{muted:true}};\nconst current = "sam";\nconst doc=(db,collection,id)=>({db,collection,id});\nconst updateDoc=async(ref,data)=>{\n if(ref.id!==current||ref.collection!=="prefs")throw Error("Permission denied");\n Object.assign(ref.db[ref.id],data);\n};\nconst getDoc=async(ref)=>{\n if(ref.id!==current||ref.collection!=="prefs")throw Error("Permission denied");\n return {data:()=>({...ref.db[ref.id]})};\n};',
              want: "true false",
              after: "console.log(await alertsOn(),db[current].muted);",
            },
            {
              before:
                'const db = {sam:{muted:false},alex:{muted:true}};\nconst current = "alex";\nconst doc=(db,collection,id)=>({db,collection,id});\nconst updateDoc=async(ref,data)=>{\n if(ref.id!==current||ref.collection!=="prefs")throw Error("Permission denied");\n Object.assign(ref.db[ref.id],data);\n};\nconst getDoc=async(ref)=>{\n if(ref.id!==current||ref.collection!=="prefs")throw Error("Permission denied");\n return {data:()=>({...ref.db[ref.id]})};\n};',
              want: "false true",
              after: "console.log(await alertsOn(),db[current].muted);",
            },
            {
              before:
                'const db = {sam:{muted:true},alex:{muted:true}};\nconst current = "sam";\nconst doc=(db,collection,id)=>({db,collection,id});\nconst updateDoc=async(ref,data)=>{\n if(ref.id!==current||ref.collection!=="prefs")throw Error("Permission denied");\n Object.assign(ref.db[ref.id],data);\n};\nconst getDoc=async(ref)=>{\n if(ref.id!==current||ref.collection!=="prefs")throw Error("Permission denied");\n return {data:()=>({...ref.db[ref.id]})};\n};',
              want: "false true",
              after: "console.log(await alertsOn(),db[current].muted);",
            },
            {
              before:
                'const db = {sam:{muted:false},alex:{muted:false}};\nconst current = "alex";\nconst doc=(db,collection,id)=>({db,collection,id});\nconst updateDoc=async(ref,data)=>{\n if(ref.id!==current||ref.collection!=="prefs")throw Error("Permission denied");\n Object.assign(ref.db[ref.id],data);\n};\nconst getDoc=async(ref)=>{\n if(ref.id!==current||ref.collection!=="prefs")throw Error("Permission denied");\n return {data:()=>({...ref.db[ref.id]})};\n};',
              want: "true false",
              after: "console.log(await alertsOn(),db[current].muted);",
            },
          ],
          setup:
            'const db = {sam:{muted:false},alex:{muted:true}};\nconst current = "sam";\nconst doc=(db,collection,id)=>({db,collection,id});\nconst updateDoc=async(ref,data)=>{\n if(ref.id!==current||ref.collection!=="prefs")throw Error("Permission denied");\n Object.assign(ref.db[ref.id],data);\n};\nconst getDoc=async(ref)=>{\n if(ref.id!==current||ref.collection!=="prefs")throw Error("Permission denied");\n return {data:()=>({...ref.db[ref.id]})};\n};',
          support:
            "Local client and saved preferences are supplied. Tests inspect the return value and confirm the stored field did not change.",
        },
        needs: ["fire-save"],
      },
      panel({
        key: "push-choice",
        tool: "firebase",
        title: "Respect denied notification permission",
        goal: "Separate message delivery from permission to show an alert.",
        idea: "A chat message and a notification about it take separate paths. Someone may want to read the room quietly or may have blocked browser alerts. The app can still keep the message and update an unread count. Showing a push notification requires both the member’s choice and browser permission.",
        why: "A chat message can reach the room even when notifications are disabled. In this simulation the Firebase delivery service has a registered device. The app checks the member’s preference and the browser’s permission before showing an optional notification.",
        fields: [
          [
            "Account preference",
            "Read the user’s saved mute choice before an alert.",
            ["Muted", "Alerts on"],
          ],
          [
            "Browser permission",
            "Only granted permits a browser notification. denied and default both leave alerts off.",
            ["granted", "denied", "default"],
          ],
          [
            "When alerts are blocked",
            "Keep the room history available in the app. Provide a quiet unread badge even without a push.",
            ["Keep unread badge", "Discard message"],
          ],
        ],
        demo: ["Alerts on", "granted", "Discard message"],
        compare: [
          1,
          "denied",
          "When permission is denied this poor fallback drops the message. Switch to the unread badge so the conversation stays available.",
        ],
        practice:
          "Try a muted account with granted permission. Compare it with an unmuted account that declined.",
        tip: "Ask for permission in response to an explicit choice by the user.",
        trap: "The website preference and the browser’s permission are independent.",
        predict: [
          ["Muted", "granted", "Keep unread badge"],
          "How many push alerts are sent for the incoming message?",
          "0",
        ],
        change:
          "An unmuted customer denied browser permission. Keep the message and show the unread badge without a push. The exercise also checks what happens after they grant permission.",
        start: ["Muted", "default", "Discard message"],
        hint: "Honor the given account preference and browser decision. Use the in-app fallback.",
        expected: [
          "denied · 0 push · unread badge",
          "granted · 1 push · message stored",
        ],
        needs: ["fire-read", "calendar-decline"],
        context:
          "One message arrives. The chat preference and browser permission are separate choices. The app can keep an unread badge even without a push.",
        run: ([choice, p, fallback], k) => {
          const permission = k ? "granted" : p;
          const show = choice === "Alerts on" && permission === "granted";
          return (
            permission +
            " · " +
            (show
              ? "1 push · message stored"
              : fallback === "Keep unread badge"
                ? "0 push · unread badge"
                : "0 push · message lost")
          );
        },
      }),
    ],
  },
];
