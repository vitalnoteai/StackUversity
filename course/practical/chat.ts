import { panel, type Module } from "./model.ts";

export const chat: Module[] = [
  {
    chapter: "Keep the conversation usable offline",
    lessons: [
      panel({
        key: "pwa-manifest",
        tool: "pwa",
        title: "Give the chat app a launch page",
        goal: "Configure a web app manifest for an installed chat experience.",
        idea: "An installed web app needs a name, a page to open and a way to display that page. A web app manifest lists those settings in JSON. The link in the HTML tells the browser where to find the file. Its `start_url` controls what opens from the app icon.",
        why: "A progressive web app can use a web app manifest to describe itself to a browser. The name labels the app, start_url chooses the initial page and display requests how it should appear. Installation support varies. The practice browser reads these fields from the linked manifest.",
        fields: [
          [
            "Link",
            'A page links its manifest with <link rel="manifest" href="/app.webmanifest">. The training site serves the file at the root.',
            ["/app.webmanifest", "/missing.webmanifest"],
          ],
          [
            "Manifest",
            "Write a JSON object with name, start_url and display. The training browser supports standalone and browser. Routes are / and /chat.",
            "lines",
          ],
        ],
        demo: [
          "/app.webmanifest",
          '{"name":"Rooms","start_url":"/","display":"standalone"}',
        ],
        compare: [
          1,
          '{"name":"Rooms","start_url":"/chat","display":"standalone"}',
          "The shortcut now launches directly into the conversation.",
        ],
        practice:
          "Try browser display mode, change the name and try a missing link. Compare what the practice browser can read.",
        tip: "Give the launch page an offline fallback too.",
        trap: "A manifest names the experience. It cannot provide offline content by itself.",
        predict: [
          [
            "/app.webmanifest",
            '{"name":"Lobby","start_url":"/chat","display":"browser"}',
          ],
          "Which route opens from this shortcut?",
          "/chat",
        ],
        change:
          "Link the provided manifest. Configure it to launch /chat as a standalone app named Team Chat.",
        start: [
          "/missing.webmanifest",
          '{"name":"Team Chat","start_url":"/","display":"browser"}',
        ],
        hint: "Use the served path. Check the underscore in start_url and the lowercase display value.",
        expected: ["Team Chat · /chat · standalone"],
        needs: ["push-choice", "json-state"],
        context:
          "The training site serves /app.webmanifest and supports two launch locations, / and /chat.",
        run: ([link, json]) => {
          if (link !== "/app.webmanifest") return "Manifest missing";
          const data = JSON.parse(json);
          if (
            typeof data.name !== "string" ||
            !["/", "/chat"].includes(data.start_url) ||
            !["standalone", "browser"].includes(data.display)
          )
            return "Check the manifest fields";
          return data.name + " · " + data.start_url + " · " + data.display;
        },
      }),
      {
        key: "pwa-cache",
        tool: "pwa",
        title: "Save a fallback while online",
        goal: "Choose the cache name and fallback document a service worker should store.",
        idea: "A chat app can prepare for a lost connection while it is still online. A service worker is a script the browser can run in the background. During installation it can save files in a named cache. A new cache name keeps files for different versions separate.",
        why: "A service worker can intercept requests on behalf of a page. During installation, a worker can save a response for a later visit. caches.open returns a named cache. cache.add fetches and stores a resource. The training worker has an online connection during this step.",
        parts: [
          [
            "async function install(){\n",
            "Installation",
            "This function does the asynchronous work for the supplied install event.",
          ],
          [
            '  const cache = await caches.open("chat-v1");\n',
            "Open",
            "Use a name with a version so a newer release can choose its own cache.",
          ],
          [
            '  await cache.add("/offline.html");\n}\n',
            "Store",
            "Wait for the offline page to be saved.",
          ],
          [
            'await install();\nconsole.log(stored["chat-v1"][0]);',
            "Inspect",
            "This exercise shows the first saved path.",
          ],
        ],
        output: "/offline.html",
        compare: [
          'async function install(){\n  const cache = await caches.open("chat-v1");\n  await cache.add("/help.html");\n}\nawait install();\nconsole.log(stored["chat-v1"][0]);',
          "/help.html",
          "A different response is now available offline. The chat fallback was never stored.",
        ],
        tryIt:
          "Add another file and print the length of the stored list. Change the version in both the writer and the reader.",
        tip: "Cache only a public fallback in this shared-device example. Keep private chat history separate.",
        trap: "An offline reload cannot fetch a file that was never saved.",
        prediction: [
          "Cache chat-v2 contains /help.html only.",
          "Which path is available without a network request?",
          "/help.html",
        ],
        starter:
          'async function install(){\n  const cache = await caches.open("chat-v1");\n  await cache.add("/offline.html");\n}',
        change:
          "Implement install() for chat-v2. Add /offline.html and /chat.css to that cache. Do not change the existing chat-v1 cache.",
        hint: "Use the new cache name, then await two add calls with the exact absolute paths.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                "const stored = {};\nconst caches={async open(name) {\n  stored[name] ??= [];\n  return {add:async path=>stored[name].push(path)};\n}};",
              want: "/chat.css,/offline.html",
              after:
                'await install();console.log(stored["chat-v2"].sort().join(","));',
            },
            {
              before:
                'const stored = {"chat-v1":["/old.html"]};\nconst caches={async open(name) {\n  stored[name] ??= [];\n  return {add:async path=>stored[name].push(path)};\n}};',
              want: "/old.html 2",
              after:
                'await install();console.log(stored["chat-v1"].join(","),stored["chat-v2"].length);',
            },
          ],
          setup:
            "const stored = {};\nconst caches={async open(name) {\n  stored[name] ??= [];\n  return {add:async path=>stored[name].push(path)};\n}};",
        },
        needs: ["pwa-manifest", "js-await"],
        context:
          "A local Cache API model records paths. In a worker, an install listener would pass install() to event.waitUntil. The exercise never installs a worker on this device.",
      },
      {
        key: "pwa-reload",
        tool: "pwa",
        title: "Recover an offline navigation",
        goal: "Try the network and fall back to a public cached page on failure.",
        idea: "A page request can fail when the device loses its connection. A network-first strategy tries the live page in a `try` block. If the request fails, `catch` gets a chance to look for a saved page. A first-time visitor may need a message because there is no saved copy yet.",
        why: "A request can fail even after a device was online. A try block runs the normal path. If the awaited fetch rejects, catch runs instead. The cache lookup returns the saved response or undefined on a first visit without a cache.",
        parts: [
          [
            "async function load(path){\n",
            "Navigate",
            "The supplied handler receives a page path. The lab uses text as the response.",
          ],
          [
            "  try {\n    return await fetch(path);\n",
            "Online",
            "Wait inside try so a rejected request reaches the catch below.",
          ],
          [
            '  } catch {\n    const page = await caches.match("/offline.html");\n',
            "Offline",
            "Ask for exactly the file that was saved while online.",
          ],
          [
            '    return page || "Reconnect";\n  }\n}\n',
            "Empty cache",
            "A new device may have nothing saved. Offer a recovery step.",
          ],
          [
            'console.log(await load("/chat"));',
            "Visit",
            "The first practice run has a saved fallback and no connection.",
          ],
        ],
        output: "Offline page",
        compare: [
          'async function load(path){\n  try {\n    return await fetch(path);\n  } catch {\n    const page = await caches.match("/other.html");\n    return page || "Reconnect";\n  }\n}\nconsole.log(await load("/chat"));',
          "Reconnect",
          "No matching document exists at that path. The last fallback tells the user what to do.",
        ],
        tryIt:
          "Try a path that is not cached. Replace the fetch call with a returned live message to rehearse online navigation, then restore both branches.",
        tip: "Handle navigation failures without treating every API request as a web page.",
        trap: "Returning a promise without awaiting it inside try can let a later rejection escape catch.",
        prediction: [
          "An online fetch for /chat returns Live /chat. A cached fallback also exists.",
          "Which text is displayed?",
          "Live /chat",
        ],
        starter:
          "async function navigate(path){\n  return await fetch(path);\n}",
        change:
          "Implement navigate(path). Use the live response when available. On a network failure use /offline.html from caches, then Reconnect if there is no saved response.",
        hint: "Wrap the awaited request in try. In catch look up the fallback and check whether it exists.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const online = true;\nconst fetch = async path => {\n  if (!online) throw Error("Offline");\n  return "Live " + path;\n};\nconst caches = {match:async path => path==="/offline.html" ? "Offline page" : undefined};',
              want: "Live /chat",
              after: 'console.log(await navigate("/chat"));',
            },
            {
              before:
                'const online = false;\nconst fetch = async path => {\n  if (!online) throw Error("Offline");\n  return "Live " + path;\n};\nconst caches = {match:async path => path==="/offline.html" ? "Offline page" : undefined};',
              want: "Offline page",
              after: 'console.log(await navigate("/chat"));',
            },
            {
              before:
                'const online = false;\nconst fetch = async path => {\n  if (!online) throw Error("Offline");\n  return "Live " + path;\n};\nconst caches = {match:async path => path==="/offline.html" ? undefined : undefined};',
              want: "Reconnect",
              after: 'console.log(await navigate("/chat"));',
            },
            {
              before:
                'const online = true;\nconst fetch = async path => {\n  if (!online) throw Error("Offline");\n  return "Live " + path;\n};\nconst caches = {match:async path => path==="/offline.html" ? "Offline page" : undefined};',
              want: "Live /rooms",
              after: 'console.log(await navigate("/rooms"));',
            },
          ],
          setup:
            'const online = false;\nconst fetch = async path => {\n  if (!online) throw Error("Offline");\n  return "Live " + path;\n};\nconst caches = {match:async path => path==="/offline.html" ? "Offline page" : undefined};',
        },
        needs: ["pwa-cache", "missing-file"],
        context:
          "The lab simulates network and cache results with strings. A real service worker would return Response objects to event.respondWith.",
      },
      {
        key: "pending-send",
        tool: "pwa",
        title: "Queue outgoing messages",
        goal: "Separate messages waiting for a connection from ones ready for delivery.",
        idea: "A person can finish writing while their device is offline. Keep the whole message, including its ID, in a waiting list so the app knows what still needs delivery. Appending with `push` keeps several unsent messages in the order the person wrote them.",
        why: "A queue can hold local messages during a connection loss. When offline, keep the message ID and text for later. While connected, send immediately. This exercise keeps pending state in memory for one visit. A durable offline app can store it in IndexedDB.",
        parts: [
          [
            "const pending = [];\nconst sent = [];\n",
            "Lists",
            "These arrays represent waiting and handed-off messages.",
          ],
          [
            "function submit(message,online){\n",
            "Decision",
            "The connection status is supplied for this example.",
          ],
          [
            "  if (!online) pending.push(message);\n  else sent.push(message);\n}\n",
            "Route once",
            "The else runs only when the offline condition is false. Keep each message in exactly one list.",
          ],
          [
            'submit("A",false);\nsubmit("B",true);\nconsole.log(pending.join(",")+"|"+sent.join(","));',
            "Inspect",
            "A waits. B is handed off immediately.",
          ],
        ],
        output: "A|B",
        compare: [
          'const pending = [];\nconst sent = [];\nfunction submit(message,online){\n  if (!online) pending.push(message);\n  else sent.push(message);\n}\nsubmit("A",false);\nsubmit("B",false);\nconsole.log(pending.join(",")+"|"+sent.join(","));',
          "A,B|",
          "Now both belong to the pending queue in arrival order.",
        ],
        tryIt:
          "Simulate an online message then two offline messages. Inspect each list before trying to reconnect.",
        tip: "Display a pending label so the sender can distinguish between queued and delivered.",
        trap: "Sending immediately and also queuing the same entry causes duplicate delivery.",
        prediction: [
          "The list starts empty. Submit one online message and two offline messages.",
          "What is pending.length?",
          "2",
        ],
        starter: "function queueMessage(m,online){\n  sent.push(m);\n}",
        change:
          "Write queueMessage(m, online). Add the entire record m to sent when online and pending otherwise. Keep the original order of each list.",
        hint: "Use an if and else. Keep both ID and text by passing the whole object.",
        lab: {
          kind: "js",
          cases: [
            {
              before: "const pending=[],sent=[];",
              want: '[[{"id":0,"text":"m0"},{"id":2,"text":"m2"}],[{"id":1,"text":"m1"}]]',
              after:
                'const flags=[false,true,false];[{"id":0,"text":"m0"},{"id":1,"text":"m1"},{"id":2,"text":"m2"}].forEach((m,i)=>queueMessage(m,flags[i]));console.log(JSON.stringify([pending,sent]));',
            },
            {
              before: "const pending=[],sent=[];",
              want: '[[],[{"id":0,"text":"m0"},{"id":1,"text":"m1"}]]',
              after:
                'const flags=[true,true];[{"id":0,"text":"m0"},{"id":1,"text":"m1"}].forEach((m,i)=>queueMessage(m,flags[i]));console.log(JSON.stringify([pending,sent]));',
            },
            {
              before: "const pending=[],sent=[];",
              want: '[[{"id":0,"text":"m0"}],[]]',
              after:
                'const flags=[false];[{"id":0,"text":"m0"}].forEach((m,i)=>queueMessage(m,flags[i]));console.log(JSON.stringify([pending,sent]));',
            },
            {
              before: "const pending=[],sent=[];",
              want: "[[],[]]",
              after:
                "const flags=[];[].forEach((m,i)=>queueMessage(m,flags[i]));console.log(JSON.stringify([pending,sent]));",
            },
          ],
        },
        needs: ["ws-send", "queue-jobs", "pwa-reload"],
      },
      {
        key: "reconnect-history",
        tool: "ws",
        title: "Reconcile history after reconnecting",
        goal: "Merge two message lists by ID and put them in server order.",
        idea: "After a connection returns, the server may send a mix of familiar and missed messages. Use each message’s ID to decide whether to keep it. Then use its sequence number to decide where it belongs. Handling those questions separately prevents duplicates even when messages arrive out of order.",
        why: "A reconnect can deliver messages the client already saw. Use a Set to keep only the first copy of each ID. Spread both lists into one array, loop over it, skip known IDs and sort the new list by sequence. The original lists remain unchanged.",
        parts: [
          [
            "function merge(old,incoming){\n  const seen = new Set();\n  const rows = [];\n",
            "New history",
            "Start with an empty result and a new set for this merge.",
          ],
          [
            "  for (const m of [...old,...incoming]) {\n",
            "Combine",
            "Spread copies items from the first and second list into one iterable.",
          ],
          [
            "    if (seen.has(m.id)) continue;\n",
            "Skip",
            "continue moves to the next item in this loop.",
          ],
          [
            "    seen.add(m.id);\n    rows.push(m);\n  }\n",
            "Accept",
            "Store the first record for each unseen ID.",
          ],
          [
            "  return rows.sort((a,b)=>a.seq-b.seq);\n}\n",
            "Order",
            "A negative comparison puts the smaller sequence first. Sort the newly built list.",
          ],
          [
            'const rows=merge([{id:"b",seq:2}],[{id:"a",seq:1},{id:"b",seq:2}]);\nconsole.log(rows.map(m=>m.id).join(","));',
            "Compare",
            "B arrived twice before and after reconnect. The result keeps one copy.",
          ],
        ],
        output: "a,b",
        compare: [
          'function merge(old,incoming){\n  const seen = new Set();\n  const rows = [];\n  for (const m of [...old,...incoming]) {\n    if (seen.has(m.id)) continue;\n    seen.add(m.id);\n    rows.push(m);\n  }\n  return rows.sort((a,b)=>b.seq-a.seq);\n}\nconst rows=merge([{id:"b",seq:2}],[{id:"a",seq:1},{id:"b",seq:2}]);\nconsole.log(rows.map(m=>m.id).join(","));',
          "b,a",
          "The same unique messages now appear newest first.",
        ],
        tryIt:
          "Merge an empty list with a repeated ID. Swap the arrival order of messages and verify that the server sequence wins.",
        tip: "Assign a consistent ID before a retry. This example supplies confirmed server sequences.",
        trap: "Calling sort on the original history can unexpectedly update the screen before the merge is done.",
        prediction: [
          "Local B has sequence 2. Incoming C has sequence 3, A has 1 and a repeated B has 2.",
          "List the final IDs separated by commas.",
          "A,B,C",
          "A, B, C",
        ],
        starter:
          "function sync(old,incoming){\n  return [...old,...incoming];\n}",
        change:
          "Complete sync(old,incoming) to return distinct messages in ascending sequence order. Keep the first record for a repeated ID. Do not change the input arrays.",
        hint: "Build a fresh result. Track IDs in a set, skip repeated IDs and compare seq numerically.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const old=[{"seq":2,"id":"m2","text":"old"}],incoming=[{"seq":1,"id":"m1","text":"new"},{"seq":2,"id":"m2","text":"new"},{"seq":3,"id":"m3","text":"new"}];',
              want: '[{"seq":1,"id":"m1","text":"new"},{"seq":2,"id":"m2","text":"old"},{"seq":3,"id":"m3","text":"new"}]',
              after:
                'const before=JSON.stringify([old,incoming]);const rows=sync(old,incoming);console.log(before===JSON.stringify([old,incoming])?JSON.stringify(rows):"Inputs changed");',
            },
            {
              before:
                'const old=[{"seq":10,"id":"m10","text":"old"},{"seq":2,"id":"m2","text":"old"}],incoming=[{"seq":2,"id":"m2","text":"new"},{"seq":6,"id":"m6","text":"new"},{"seq":1,"id":"m1","text":"new"}];',
              want: '[{"seq":1,"id":"m1","text":"new"},{"seq":2,"id":"m2","text":"old"},{"seq":6,"id":"m6","text":"new"},{"seq":10,"id":"m10","text":"old"}]',
              after:
                'const before=JSON.stringify([old,incoming]);const rows=sync(old,incoming);console.log(before===JSON.stringify([old,incoming])?JSON.stringify(rows):"Inputs changed");',
            },
            {
              before:
                'const old=[],incoming=[{"seq":1,"id":"m1","text":"new"},{"seq":1,"id":"m1","text":"new"},{"seq":1,"id":"m1","text":"new"}];',
              want: '[{"seq":1,"id":"m1","text":"new"}]',
              after:
                'const before=JSON.stringify([old,incoming]);const rows=sync(old,incoming);console.log(before===JSON.stringify([old,incoming])?JSON.stringify(rows):"Inputs changed");',
            },
            {
              before: "const old=[],incoming=[];",
              want: "[]",
              after:
                'const before=JSON.stringify([old,incoming]);const rows=sync(old,incoming);console.log(before===JSON.stringify([old,incoming])?JSON.stringify(rows):"Inputs changed");',
            },
          ],
        },
        needs: ["pending-send", "ws-once", "mongo-page", "search-sort"],
      },
    ],
  },
  {
    chapter: "Build and test a conversation",
    lessons: [
      {
        key: "two-clients",
        tool: "react",
        title: "Give each client a history",
        goal: "Show a sent message in one or both views depending on the connection.",
        idea: "A client is one running copy of the chat app. Two clients looking at the same room can have different histories while disconnected. Here each client has its own React state. Sending updates the writer’s screen immediately, and the connection determines whether the other screen receives the change.",
        why: "A local message appears immediately for the sender. When connected, the other client receives it as well. This small shared component gives each client its own array. On disconnect, do not overwrite the other client’s existing history.",
        parts: [
          [
            "function App(){\n  const [a,setA]=React.useState([]);\n  const [b,setB]=React.useState([]);\n",
            "Clients",
            "The two arrays represent what each person sees.",
          ],
          [
            "  const [online,setOnline]=React.useState(true);\n",
            "Connection",
            "One switch models the connection between the two panels.",
          ],
          [
            "  function send(text){\n    setA([...a,text]);\n",
            "Echo",
            "A sent this message. Keep a copy even when B cannot receive it yet.",
          ],
          [
            "    if(online)setB([...b,text]);\n  }\n",
            "Deliver",
            "Only update B while the simulated connection is working.",
          ],
          [
            '  return <div><button id="send" onClick={()=>send("Hi")}>A sends</button>\n    <button id="net" onClick={()=>setOnline(!online)}>Toggle connection</button>\n',
            "Try",
            "The toggle inverts the connection flag. Try another send after clicking it.",
          ],
          [
            '    <p id="a">{a.join(",")}</p><p id="b">{b.join(",")}</p></div>;\n}',
            "See both",
            "Display the two arrays independently. The practice check clicks A sends.",
          ],
        ],
        output: "Hi|Hi",
        compare: [
          'function App(){\n  const [a,setA]=React.useState([]);\n  const [b,setB]=React.useState([]);\n  const [online,setOnline]=React.useState(false);\n  function send(text){\n    setA([...a,text]);\n    if(online)setB([...b,text]);\n  }\n  return <div><button id="send" onClick={()=>send("Hi")}>A sends</button>\n    <button id="net" onClick={()=>setOnline(!online)}>Toggle connection</button>\n    <p id="a">{a.join(",")}</p><p id="b">{b.join(",")}</p></div>;\n}',
          "Hi|",
          "Only the sender sees this offline message.",
        ],
        tryIt:
          "Click Toggle connection and send another message. Compare the two views. Reverse the direction so B sends and A receives.",
        tip: "Keep separate histories in your tests. Always compare sender and recipient behavior after a disconnect.",
        trap: "Using the same state variable for both screens makes a disconnected device look up to date.",
        prediction: [
          "A sends Hi while connected, then Bye while disconnected.",
          "How many messages has B received?",
          "1",
        ],
        starter:
          'function App(){\n  const [a,setA]=React.useState([]);\n  const [b,setB]=React.useState([]);\n  const [online,setOnline]=React.useState(true);\n  function send(text) {}\n  return <div><button id="send" onClick={()=>send("Hey")}>B sends</button>\n    <button id="net" onClick={()=>setOnline(!online)}>Toggle connection</button>\n    <p id="a">{a.join(",")}</p><p id="b">{b.join(",")}</p></div>;\n}',
        change:
          "Complete send so B always sees its own message and A receives it only while online. Use the provided connection switch and keep both histories.",
        hint: "Append the text to b first. Update a only inside the online condition.",
        lab: {
          kind: "react",
          cases: [
            {
              before: "",
              want: "Hey|Hey",
              after:
                'await click(one("#send"));return text(one("#a"))+"|"+text(one("#b"))',
            },
            {
              before: "",
              want: "Hey|Hey,Hey",
              after:
                'await click(one("#net"));await click(one("#send"));return text(one("#a"))+"|"+text(one("#b"))',
            },
          ],
          observe:
            'await click(one("#send"));return text(one("#a"))+"|"+text(one("#b"))',
        },
        needs: ["reconnect-history", "toggle", "pending-send"],
        context:
          "The two React panels model two connected devices in one tab. The vertical bar in the result separates A from B.",
      },
      {
        key: "chat-alert",
        tool: "js",
        title: "Notify only for newly delivered messages",
        goal: "Count alerts for new arrivals without alerting for a replay or for your own messages.",
        idea: "Imagine reconnecting to a room with ten messages. Eight are already on your screen and one of the remaining two is yours. Only one deserves an alert. Compare message IDs with the earlier history, then check the sender and the recipient’s mute setting before counting new arrivals.",
        why: "The same server history can arrive more than once. Compare the IDs already visible to the recipient with the merged, unique history. Count only previously unseen messages from another sender. A muted recipient should still get the conversation.",
        parts: [
          [
            "function alerts(before,after,user,muted){\n  if(muted) return 0;\n",
            "First rule",
            "The preference controls alerts independently of delivered messages.",
          ],
          [
            "  const known = new Set(before.map(m=>m.id));\n",
            "Previous IDs",
            "Construct a Set directly from an array of IDs.",
          ],
          [
            "  return after.filter(m=>!known.has(m.id) && m.from!==user).length;\n}\n",
            "Count",
            "Keep unseen messages whose sender differs from the viewer. Read the length of that filtered array.",
          ],
          [
            'const rows=[{id:1,from:"A"},{id:2,from:"B"}];\nconsole.log(alerts([],rows,"B",false));',
            "Check",
            "Only the first message is from someone else.",
          ],
        ],
        output: "1",
        compare: [
          'function alerts(before,after,user,muted){\n  if(muted) return 0;\n  const known = new Set(before.map(m=>m.id));\n  return after.filter(m=>!known.has(m.id) && m.from!==user).length;\n}\nconst rows=[{id:1,from:"A"},{id:2,from:"B"}];\nconsole.log(alerts([],rows,"B",true));',
          "0",
          "The viewer sees the same messages, but muted alerts stop the counter from growing.",
        ],
        tryIt:
          "Pass rows as both before and after. Then move the second message to a different sender and retest with an empty previous history.",
        tip: "Use the merged history so a duplicated incoming frame never counts twice.",
        trap: "Counting all messages in the room would alert repeatedly for old content.",
        prediction: [
          "B is unmuted and has already seen message 1. The server returns 1 and 2, both written by A.",
          "How many new alerts should B see?",
          "1",
        ],
        starter:
          "function newAlerts(old,rows,muted){\n  return rows.length;\n}",
        change:
          "Implement newAlerts(old,rows,muted) for client B. rows is the merged unique history. Return the count of newly delivered messages from A, or zero when muted.",
        hint: "Build a set of old IDs. Count only messages from A that are absent from that set.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const rows=[{id:1,from:"A"},{id:2,from:"B"},{id:3,from:"A"}];',
              want: "2",
              after: "console.log(newAlerts(rows.slice(0,0),rows,false));",
            },
            {
              before:
                'const rows=[{id:1,from:"A"},{id:2,from:"B"},{id:3,from:"A"}];',
              want: "1",
              after: "console.log(newAlerts(rows.slice(0,1),rows,false));",
            },
            {
              before:
                'const rows=[{id:1,from:"A"},{id:2,from:"B"},{id:3,from:"A"}];',
              want: "0",
              after: "console.log(newAlerts(rows.slice(0,3),rows,false));",
            },
            {
              before:
                'const rows=[{id:1,from:"A"},{id:2,from:"B"},{id:3,from:"A"}];',
              want: "0",
              after: "console.log(newAlerts(rows.slice(0,0),rows,true));",
            },
          ],
        },
        needs: ["push-choice", "reconnect-history", "js-filter"],
      },
      {
        key: "build-chat",
        tool: "react",
        title: "Build a two-client chat",
        goal: "Deliver messages in both directions and recover from a disconnect.",
        idea: "Two devices can collect different parts of a conversation while offline. Reconnecting should bring both up to date without losing either person’s words. Combine their records, use the numeric IDs to remove repeat deliveries and restore the order, then compare each person’s old view with the combined one to decide about alerts.",
        why: "Each view can receive a new message immediately or keep a local entry while offline. When the connection returns, merge the histories by unique numeric ID, sort them and replace both lists. Compare old IDs before increasing the alert count.",
        parts: [
          [
            'function App(){\n const [a,setA]=React.useState([{id:2,text:"Two"}]);\n const [b,setB]=React.useState([{id:1,text:"One"}]);\n',
            "Split histories",
            "Our model assigns IDs in sequence order even offline. Each device has a different message.",
          ],
          [
            " function sync(){\n   const seen=new Set();\n   const rows=[];\n",
            "New merge",
            "Use a set to handle a repeated delivery.",
          ],
          [
            "   for(const m of [...a,...b]){\n     if(seen.has(m.id))continue;\n     seen.add(m.id);\n     rows.push(m);\n   }\n",
            "Collect",
            "Keep one row per message. After the first sync, both arrays contain the same IDs.",
          ],
          [
            "   rows.sort((x,y)=>x.id-y.id);\n   setA(rows);\n   setB(rows);\n }\n",
            "Reconnect",
            "Both clients now see confirmed messages in server order.",
          ],
          [
            ' return <div><button onClick={sync}>Sync</button>\n   <output>{a.map(m=>m.text).join(",")} / {b.map(m=>m.text).join(",")}</output></div>;\n}',
            "Inspect",
            "The preview clicks Sync twice to simulate a replay.",
          ],
        ],
        output: "One,Two / One,Two",
        compare: [
          'function App(){\n const [a,setA]=React.useState([{id:2,text:"Two"}]);\n const [b,setB]=React.useState([{id:1,text:"One"}]);\n function sync(){\n   const seen=new Set();\n   const rows=[];\n   for(const m of [...a,...b]){\n     if(seen.has(m.id))continue;\n     seen.add(m.id);\n     rows.push(m);\n   }\n   rows.sort((x,y)=>y.id-x.id);\n   setA(rows);\n   setB(rows);\n }\n return <div><button onClick={sync}>Sync</button>\n   <output>{a.map(m=>m.text).join(",")} / {b.map(m=>m.text).join(",")}</output></div>;\n}',
          "Two,One / Two,One",
          "The clients agree, but both show the messages in reverse order.",
        ],
        tryIt:
          "Add a duplicate in the second history and a new message in the first. Press Sync repeatedly. Count the messages B did not have before merging.",
        tip: "Use a server-approved sequence for a real shared chat. The numbered simulator makes disconnection and replay repeatable.",
        trap: "Muting an alert must leave message history intact. Repeated text with a new ID is a new message.",
        prediction: [
          "A and B both have ID 1. A writes 2 offline. B writes 3 offline. They reconnect twice.",
          "How many messages should appear in each history?",
          "3",
        ],
        starter:
          'function App(){\n  const [a,setA]=React.useState([]), [b,setB]=React.useState([]);\n  const [online,setOnline]=React.useState(true), [muted,setMuted]=React.useState(false);\n  const [draft,setDraft]=React.useState(""), [alerts,setAlerts]=React.useState(0);\n  // The lab assigns a sequence even while disconnected.\n  function send(from){\n    if (!draft.trim()) return;\n    const m={id:a.length+b.length+1,from,text:draft.trim()};\n    // Append locally, deliver if connected and update B\'s alerts.\n    setDraft("");\n  }\n  function sync(){\n    // Merge a and b by id. Count only new alerts for B.\n    setOnline(true);\n  }\n  const show=rows=>rows.map(m=>m.from+" "+m.text).join(" | ");\n  return <div>\n    <label>Message <input value={draft} onChange={e=>setDraft(e.target.value)}/></label>\n    <button id="sendA" onClick={()=>send("A")}>Send A</button>\n    <button id="sendB" onClick={()=>send("B")}>Send B</button>\n    <button id="off" onClick={()=>setOnline(false)}>Disconnect</button>\n    <button id="sync" onClick={sync}>Reconnect or replay</button>\n    <button id="mute" onClick={()=>setMuted(!muted)}>{muted?"Unmute B":"Mute B"}</button>\n    <p>{online?"Connected":"Offline"}</p>\n    <h3>A</h3><p id="a">{show(a)}</p>\n    <h3>B</h3><p id="b">{show(b)}</p>\n    <p>Alerts for B <output>{alerts}</output></p>\n  </div>;\n}',
        change:
          "Finish send and sync. While connected show each new message on both clients. Offline, append only for the sender. Reconnect by combining both histories in increasing ID order with no repeats. B gets one alert per new message from A unless muted. Never alert for B’s own messages or replayed IDs. Keep the supplied UI.",
        hint: "Use the online flag and from value to decide which list grows. On sync, compare the merged rows with B’s previous IDs before replacing both histories. The last line of each check counts B’s alerts.",
        lab: {
          kind: "react",
          cases: [
            {
              before: "",
              want: "A Hi\nA Hi\n1",
              after:
                'await fill(one("input"),"Hi");await click(one("#sendA"));return [text(one("#a")),text(one("#b")),text(one("output"))].join("\\n")',
              label: "Deliver to both clients",
            },
            {
              before: "",
              want: "A Hi | B Hey\nA Hi | B Hey\n1",
              after:
                'await fill(one("input"),"Hey");await click(one("#sendB"));await fill(one("input"),"   ");await click(one("#sendA"));return [text(one("#a")),text(one("#b")),text(one("output"))].join("\\n")',
              label: "Reply and ignore an empty message",
            },
            {
              before: "",
              want: "A Hi | B Hey | A Later\nA Hi | B Hey\n1",
              after:
                'await click(one("#off"));await fill(one("input"),"Later");await click(one("#sendA"));return [text(one("#a")),text(one("#b")),text(one("output"))].join("\\n")',
              label: "A writes offline",
            },
            {
              before: "",
              want: "A Hi | B Hey | A Later\nA Hi | B Hey | B Wait\n1",
              after:
                'await fill(one("input"),"Wait");await click(one("#sendB"));return [text(one("#a")),text(one("#b")),text(one("output"))].join("\\n")',
              label: "B writes while separated",
            },
            {
              before: "",
              want: "A Hi | B Hey | A Later | B Wait\nA Hi | B Hey | A Later | B Wait\n2",
              after:
                'await click(one("#sync"));return [text(one("#a")),text(one("#b")),text(one("output"))].join("\\n")',
              label: "Reconnect and compare order",
            },
            {
              before: "",
              want: "A Hi | B Hey | A Later | B Wait\nA Hi | B Hey | A Later | B Wait\n2",
              after:
                'await click(one("#sync"));return [text(one("#a")),text(one("#b")),text(one("output"))].join("\\n")',
              label: "Replay without duplicate messages or alerts",
            },
            {
              before: "",
              want: "A Hi | B Hey | A Later | B Wait | A Hi\nA Hi | B Hey | A Later | B Wait | A Hi\n2",
              after:
                'await click(one("#mute"));await fill(one("input"),"Hi");await click(one("#sendA"));return [text(one("#a")),text(one("#b")),text(one("output"))].join("\\n")',
              label: "Different message, same text, muted recipient",
            },
            {
              before: "",
              want: "A Hi | B Hey | A Later | B Wait | A Hi | A Quiet\nA Hi | B Hey | A Later | B Wait | A Hi | A Quiet\n2",
              after:
                'await click(one("#off"));await fill(one("input"),"Quiet");await click(one("#sendA"));await click(one("#sync"));await click(one("#sync"));return [text(one("#a")),text(one("#b")),text(one("output"))].join("\\n")',
              label: "Preserve mute on reconnect",
            },
          ],
          observe:
            'await click(one("button"));await click(one("button"));return text(one("output"))',
        },
        needs: [
          "chat-alert",
          "two-clients",
          "reconnect-history",
          "pending-send",
          "controlled",
        ],
        context:
          "This training room uses two independent React panels in one tab and a simulated connection. Both accounts already belong to the room. Each test reports A’s history, B’s history and the alert count.",
        project: true,
      },
    ],
  },
];
