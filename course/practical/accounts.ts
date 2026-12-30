import { panel, type Module } from "./model.ts";

export const accounts: Module[] = [
  {
    chapter: "Open the right booking page",
    lessons: [
      panel({
        key: "next-route",
        tool: "next",
        title: "Match a Next.js route",
        goal: "Turn the changing part of a URL into a page parameter.",
        idea: "A route connects a web address to the page that should open. In Next.js, the folders under `app` describe the address. Rooms 7 and 8 share a layout, so one folder called `[id]` can stand in for either number. Its `page.js` file draws the chosen room.",
        why: "In the App Router a folder under app represents one segment of a path. A page.js file makes that path a page. A bracketed folder captures one value. For app/rooms/[id]/page.js, opening /rooms/7 supplies a parameter named id with value 7.",
        fields: [
          [
            "Page file",
            "Keep the literal collection folder. Put brackets around the name of the changing segment, then add page.js.",
          ],
          [
            "Browser path",
            "Use the actual value in the address. The visitor never types the brackets.",
          ],
        ],
        demo: ["app/rooms/[id]/page.js", "/rooms/7"],
        compare: [
          1,
          "/rooms/15",
          "One page can render many rooms. The captured value changes on each visit.",
        ],
        practice:
          "Try /bookings/8 with the original file. Then rename the collection folder to bookings and the parameter to code.",
        tip: "Use meaningful parameter names so a page that later includes two IDs remains clear.",
        trap: "A literal folder named id only matches the word id.",
        predict: [
          ["app/rooms/[name]/page.js", "/rooms/west"],
          "Which value is stored in name?",
          "west",
        ],
        change:
          "Route /bookings/42 to a page that receives an id. The same file should match a different booking on refresh.",
        start: ["app/bookings/id/page.js", "/bookings/42"],
        hint: "Keep bookings literal and make id the bracketed folder name.",
        expected: ["id = 42", "id = 17"],
        needs: ["build-stock", "rest-read", "jsx"],
        context:
          "A booking URL changes with the record ID. Match one file in the App Router to several browser addresses.",
        run: ([file, url], k) => {
          const route = /^app\/(\w+)\/\[(\w+)\]\/page\.js$/.exec(file.trim());
          const path = /^\/(\w+)\/([\w-]+)$/.exec(
            k ? "/bookings/17" : url.trim(),
          );
          if (!route || !path || route[1] !== path[1])
            return "404 · No matching page";
          return route[2] + " = " + path[2];
        },
      }),
      {
        key: "js-await",
        tool: "js",
        title: "Wait for an asynchronous result",
        goal: "Use await to get the value of a promise.",
        idea: "A booking lookup may take time. Calling an `async` function gives you a promise, which represents the eventual result of that work. Use `await` to get the value when the work succeeds. If that value is an object, you can then read a field such as `.name`.",
        why: "An asynchronous function returns a promise, a value that becomes available later. await pauses this function until that value is ready. The rest of the page can continue handling other events.",
        parts: [
          [
            "async function lookup(id) {\n",
            "Promise",
            "The async keyword makes the returned text available through a promise.",
          ],
          [
            '  return "Booking " + id;\n}\n',
            "Build a label",
            "The lookup returns text for the given id.",
          ],
          [
            'const label = await lookup("A");\n',
            "Wait",
            "Use the resolved value when the promise finishes. This lab runs inside an async function.",
          ],
          ["console.log(label);", "Read", "Print the returned text."],
        ],
        output: "Booking A",
        compare: [
          'async function lookup(id) {\n  return "Booking " + id;\n}\nconst label = await lookup("B");\nconsole.log(label);',
          "Booking B",
          "Waiting works the same way for a different booking.",
        ],
        tryIt:
          "Change the ID, run again and try removing await. Inspect the value, then restore await.",
        tip: "Use a loading state while waiting for a slow result.",
        trap: "Reading a property on a promise ignores the value that will arrive later.",
        prediction: [
          'async function name(id) { return "Room " + id; }\nconsole.log(await name(8));',
          "What does this display? Keep the same line breaks.",
          "Room 8",
        ],
        starter:
          "async function label(id) {\n  const row = lookup(id);\n  return row.name;\n}",
        change:
          "Make label(id) wait for lookup(id), then return the name field from that result. The supplied lookup returns a promise for a record.",
        hint: "Place await before the lookup call so row is a record when you read row.name.",
        lab: {
          kind: "js",
          cases: [
            {
              before: 'async function lookup(id){return {name:"Desk "+id}}',
              want: "Desk 4",
              after: "console.log(await label(4));",
            },
            {
              before: 'async function lookup(id){return {name:"Lab "+id}}',
              want: "Lab 15",
              after: "console.log(await label(15));",
            },
          ],
        },
        needs: ["next-route", "js-object", "js-function"],
      },
      {
        key: "next-page",
        tool: "next",
        title: "Read a booking on refresh",
        goal: "Use the route parameter each time the server page runs.",
        idea: "When you open a link directly, the page needs a way to tell which record you want. Next.js gives the page the changing pieces of the address in `params`. Waiting for those values gives you an ID to look up. A valid address can still point to a missing record.",
        why: "A Next.js page can be an async function. The router passes an object with params. After awaiting params, read the name you put inside brackets. Look up the record on every visit so a direct link also works.",
        parts: [
          [
            "async function Page({params}) {\n",
            "Page input",
            "The braces around params extract that property from the supplied object. Here the page lives under bookings/[id].",
          ],
          [
            "  const route = await params;\n",
            "Resolve",
            "Read the object with the path values.",
          ],
          [
            "  const label = await lookup(route.id);\n",
            "Find the record",
            "Use the id from this request. The lab supplies a small data source.",
          ],
          [
            '  return label || "Missing";\n}\n',
            "Show a fallback",
            "When the lookup returns undefined, || gives us the text on the right. A string is valid page content.",
          ],
          [
            'console.log(await Page({params: {id:"7"}}));',
            "Visit",
            "The test harness supplies the route as a visitor would.",
          ],
        ],
        output: "Music",
        compare: [
          'async function Page({params}) {\n  const route = await params;\n  const label = await lookup(route.id);\n  return label || "Missing";\n}\nconsole.log(await Page({params: {id:"99"}}));',
          "Missing",
          "An unknown ID gets an explicit missing state.",
        ],
        tryIt:
          "Try IDs 42, 17 and one that does not exist. Make the lookup use a fixed ID and notice why direct visits break.",
        tip: "Keep the URL sufficient to identify the page after a refresh.",
        trap: "A selection kept only in the prior screen disappears on a direct visit.",
        prediction: [
          "The route is app/bookings/[id]/page.js. A visitor opens /bookings/17.",
          "Which value should be passed to lookup?",
          "17",
        ],
        starter:
          'async function Page({params}) {\n  return await lookup("7");\n}',
        change:
          "Implement Page({params}) for bookings/[id]. Use the supplied lookup. Return its text, or Missing for an unknown booking.",
        hint: "Await params and pass the captured id to lookup. Add a fallback to the returned value.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'async function lookup(id) {\n  return ({"7":"Music", "42":"Piano", "17":"Guitar"})[id];\n}',
              want: "Piano",
              after:
                'console.log(await Page({params:Promise.resolve({id:"42"})}));',
            },
            {
              before:
                'async function lookup(id) {\n  return ({"7":"Music", "42":"Piano", "17":"Guitar"})[id];\n}',
              want: "Guitar",
              after:
                'console.log(await Page({params:Promise.resolve({id:"17"})}));',
            },
            {
              before:
                'async function lookup(id) {\n  return ({"7":"Music", "42":"Piano", "17":"Guitar"})[id];\n}',
              want: "Missing",
              after:
                'console.log(await Page({params:Promise.resolve({id:"99"})}));',
            },
          ],
          setup:
            'async function lookup(id) {\n  return ({"7":"Music", "42":"Piano", "17":"Guitar"})[id];\n}',
          support:
            "This JavaScript harness calls the page function. In a Next.js app you would export it as the default from page.js. The host supplies each route.",
        },
        needs: ["next-route", "js-await"],
      },
    ],
  },
  {
    chapter: "Give each customer a private account",
    lessons: [
      panel({
        key: "sign-up",
        tool: "supabase",
        title: "Register a customer",
        goal: "Separate creating an account from confirming an address.",
        idea: "Typing an email address tells the app where to reach someone. To check that they control the address, Supabase sends a confirmation link. Registration stays pending until the person follows that link. In this exercise the training inbox lets you see both sides of that exchange.",
        why: "This training Supabase project requires email confirmation. signUp creates a pending account and sends a link to its address. Only the owner of that inbox can open the link. The lab uses fictional mailboxes and never sends mail.",
        fields: [
          [
            "Account",
            "The form sends an address and a supplied test password to supabase.auth.signUp. No actual password is needed.",
            ["alex@example.test", "sam@example.test"],
          ],
          [
            "Mailbox",
            "A message arrives in the inbox for the address used on the form.",
            ["alex@example.test", "sam@example.test"],
          ],
          [
            "Action",
            "Following the confirmation link completes registration in this training project.",
            ["Leave unread", "Open confirmation link"],
          ],
        ],
        demo: [
          "alex@example.test",
          "alex@example.test",
          "Open confirmation link",
        ],
        compare: [
          2,
          "Leave unread",
          "The form succeeded but this address still needs confirmation.",
        ],
        practice:
          "Register Sam. Try opening the link from Alex’s inbox, then use Sam’s inbox.",
        tip: "Show a check-your-email message when confirmation is required.",
        trap: "Submitting a registration form does not guarantee an active session.",
        predict: [
          ["sam@example.test", "alex@example.test", "Open confirmation link"],
          "Is Sam confirmed or pending?",
          "pending",
        ],
        change: "Register and confirm Sam in the training project.",
        start: ["alex@example.test", "alex@example.test", "Leave unread"],
        hint: "The receiving inbox has to match the account on the registration form.",
        expected: ["sam@example.test · confirmed"],
        needs: ["next-page", "form-feedback"],
        context:
          "This practice app has separate test mailboxes for Sam and Alex. Registration stays pending until the owner follows the matching link.",
        run: ([a, m, action]) =>
          a +
          " · " +
          (a === m && action === "Open confirmation link"
            ? "confirmed"
            : "pending"),
      }),
      {
        key: "login-result",
        tool: "supabase",
        title: "Handle success and failure at sign-in",
        goal: "Read the result of an authentication call before opening a profile.",
        idea: "Signing in asks Supabase to check an email and password. Its response has two places to look. An `error` explains a failed attempt. On success, `data.user` holds the account and `id` identifies it. Check for failure first so you only read the ID when a user exists.",
        why: "A client call can finish and still return an error. The supplied training client returns data and error. A failed sign-in has no user to display. Handle the failure before reading data.user.",
        parts: [
          [
            "async function enter(email, password) {\n",
            "Inputs",
            "In a real form these values come from the person signing in. Here the lab provides sample values.",
          ],
          [
            "  const result = await supabase.auth.signInWithPassword({email, password});\n",
            "Request",
            "The object shorthand {email, password} passes both named values to the client.",
          ],
          [
            '  if (result.error) return "Retry";\n',
            "Failed",
            "Stop before trying to read a missing user.",
          ],
          [
            "  return result.data.user.id;\n}\n",
            "Signed in",
            "The account ID comes from the successful session.",
          ],
          [
            'console.log(await enter("sam@example.test", "sample"));',
            "Simulate",
            "Only this training account matches here.",
          ],
        ],
        output: "sam",
        compare: [
          'async function enter(email, password) {\n  const result = await supabase.auth.signInWithPassword({email, password});\n  if (result.error) return "Retry";\n  return result.data.user.id;\n}\nconsole.log(await enter("sam@example.test", "bad"));',
          "Retry",
          "The training client rejects the second input. The error branch runs first.",
        ],
        tryIt:
          "Use an unknown address and check the message. Restore the working pair and change the success result to Welcome.",
        tip: "Keep actual passwords and session information out of examples and logs.",
        trap: "The address typed into a sign-in form does not prove who signed in.",
        prediction: [
          'The client returns {data:{user:null}, error:{message:"Sign in failed"}}.',
          "What does enter return?",
          "Retry",
        ],
        starter: "async function enter(email, password) {\n  return email;\n}",
        change:
          "Call signInWithPassword with the supplied email and password. Return the signed-in user ID or Sign in failed on error. Use the session result for the ID.",
        hint: "Check result.error before reading the nested user id.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const supabase = {auth:{\n  async signInWithPassword({email,password}) {\n    return email === "sam@example.test" && password === "sample"\n      ? {data:{user:{id:"sam"}}, error:null}\n      : {data:{user:null}, error:{message:"Sign in failed"}};\n  }\n}};',
              want: "sam",
              after: 'console.log(await enter("sam@example.test","sample"));',
            },
            {
              before:
                'const supabase = {auth:{\n  async signInWithPassword({email,password}) {\n    return email === "sam@example.test" && password === "sample"\n      ? {data:{user:{id:"sam"}}, error:null}\n      : {data:{user:null}, error:{message:"Sign in failed"}};\n  }\n}};',
              want: "Sign in failed",
              after: 'console.log(await enter("sam@example.test","no"));',
            },
            {
              before:
                'const supabase = {auth:{\n  async signInWithPassword({email,password}) {\n    return email === "sam@example.test" && password === "sample"\n      ? {data:{user:{id:"account2"}}, error:null}\n      : {data:{user:null}, error:{message:"Sign in failed"}};\n  }\n}};',
              want: "account2",
              after: 'console.log(await enter("sam@example.test","sample"));',
            },
          ],
          setup:
            'const supabase = {auth:{\n  async signInWithPassword({email,password}) {\n    return email === "sam@example.test" && password === "sample"\n      ? {data:{user:{id:"sam"}}, error:null}\n      : {data:{user:null}, error:{message:"Sign in failed"}};\n  }\n}};',
          support:
            "A local stand-in for Supabase Auth supplies fictional identities. Use the example values only.",
        },
        needs: ["sign-up", "js-await"],
      },
      panel({
        key: "recover-account",
        tool: "supabase",
        title: "Recover access by email",
        goal: "Finish recovery only after a valid email link opens the reset screen.",
        idea: "A password reset starts with a way to prove which account you control. Opening a valid email link gives this app temporary permission to accept a replacement password. The change happens when you submit that password. Requesting a link on its own leaves the old password in place.",
        why: "The request form calls resetPasswordForEmail. The supplied app handles the recovery link and opens a short-lived recovery session. Only then can updateUser change the password. The practice clock allows the newest link for one attempt.",
        fields: [
          [
            "Request for",
            "Send a training recovery message to a selected account.",
            ["sam", "alex"],
          ],
          [
            "Link opened",
            "A used or expired link cannot create a new recovery session.",
            ["Newest link", "Expired link", "No link"],
          ],
          [
            "Next action",
            "Call updateUser only from the recovery screen after the session arrives.",
            ["Return to login", "Update password", "Request new link"],
          ],
        ],
        demo: ["sam", "Newest link", "Update password"],
        compare: [
          1,
          "Expired link",
          "The reset screen cannot accept the old link. Offer another recovery request.",
        ],
        practice:
          "Open an expired link and request a new one. Then complete a separate attempt using the newest link.",
        tip: "Use a neutral message on the request screen. Do not reveal which addresses have accounts.",
        trap: "Sending a recovery message alone gives no permission to change the password.",
        predict: [
          ["alex", "No link", "Update password"],
          "Does the account end up changed or unchanged?",
          "unchanged",
        ],
        change:
          "Complete recovery for Alex. Use the newest training link and submit a replacement password through the provided action.",
        start: ["sam", "Expired link", "Return to login"],
        hint: "Choose the account, follow the fresh link and finish from the recovery screen.",
        expected: ["alex · changed"],
        needs: ["login-result"],
        context:
          "The practice inbox has expired and current recovery links. Use only the simulated action. No password is needed.",
        run: ([id, link, action]) =>
          id +
          " · " +
          (action === "Request new link"
            ? "new link requested"
            : link === "Newest link" && action === "Update password"
              ? "changed"
              : "unchanged"),
      }),
      {
        key: "profile-name",
        tool: "supabase",
        title: "Update a user profile",
        goal: "Change one profile using its account ID.",
        idea: "A table holds many profiles. An update needs both a change and a way to choose the rows it applies to. Here the name is what changes, and a stable ID picks the person. Two members can share a name, so matching the ID keeps their edits separate.",
        why: "The data client starts with a table, describes an update and then filters it. The eq filter compares a named column with a specific value. The next lesson adds a database policy to enforce who can read rows.",
        parts: [
          [
            "async function rename(id, label) {\n",
            "Inputs",
            "Use an ID from the session and a label from the profile form.",
          ],
          [
            '  await supabase.from("profiles")\n',
            "Table",
            "Choose the supplied profiles table.",
          ],
          [
            "    .update({name:label})\n",
            "Patch",
            "Only the name column needs to change.",
          ],
          [
            '    .eq("id", id);\n}\n',
            "Select",
            "Update the record with this user’s ID.",
          ],
          [
            'await rename("sam", "Sammy");\nconsole.log(rows.map(r => r.name).join(","));',
            "Inspect",
            "Print both labels to check the neighboring profile.",
          ],
        ],
        output: "Al,Sammy",
        compare: [
          'async function rename(id, label) {\n  await supabase.from("profiles")\n    .update({name:label})\n    .eq("id", id);\n}\nawait rename("alex", "Sammy");\nconsole.log(rows.map(r => r.name).join(","));',
          "Sammy,Sam",
          "The ID determines which person gets the new name.",
        ],
        tryIt:
          "Rename Alex to Lex. Change the ID to an unknown value and inspect both rows.",
        tip: "Use a stable ID when people can edit their display names.",
        trap: "A browser-side filter alone cannot enforce permission to update private records.",
        prediction: [
          'Starting names are Al and Sam.\nawait rename("sam", "S");',
          "Which profile name is now second?",
          "S",
        ],
        starter:
          'async function rename(id, label) {\n  await supabase.from("profiles").update({name: label}).eq("id","alex");\n}',
        change:
          "Finish rename(id, label) with a filtered update to profiles. It must support different IDs and leave all other profiles alone.",
        hint: "Pass the id parameter as the comparison value after the column name.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const rows = [{id:"alex",name:"Al"}, {id:"sam",name:"Sam"}];\nconst supabase = {from: table=>({\n  update: patch=>({eq:async (field, value)=>{\n    if(table!=="profiles")throw Error("Unknown table");\n    const row=rows.find(r=>r[field]===value);\n    if(row)Object.assign(row,patch);\n  }})\n})};',
              want: "Al,S",
              after:
                'await rename("sam","S");console.log(rows.map(r=>r.name).join(","));',
            },
            {
              before:
                'const rows = [{id:"alex",name:"Al"}, {id:"sam",name:"Sam"}];\nconst supabase = {from: table=>({\n  update: patch=>({eq:async (field, value)=>{\n    if(table!=="profiles")throw Error("Unknown table");\n    const row=rows.find(r=>r[field]===value);\n    if(row)Object.assign(row,patch);\n  }})\n})};',
              want: "New,Sam",
              after:
                'await rename("alex","New");console.log(rows.map(r=>r.name).join(","));',
            },
            {
              before:
                'const rows = [{id:"alex",name:"Al"}, {id:"sam",name:"Sam"}];\nconst supabase = {from: table=>({\n  update: patch=>({eq:async (field, value)=>{\n    if(table!=="profiles")throw Error("Unknown table");\n    const row=rows.find(r=>r[field]===value);\n    if(row)Object.assign(row,patch);\n  }})\n})};',
              want: "Al,Sam",
              after:
                'await rename("missing","New");console.log(rows.map(r=>r.name).join(","));',
            },
          ],
          setup:
            'const rows = [{id:"alex",name:"Al"}, {id:"sam",name:"Sam"}];\nconst supabase = {from: table=>({\n  update: patch=>({eq:async (field, value)=>{\n    if(table!=="profiles")throw Error("Unknown table");\n    const row=rows.find(r=>r[field]===value);\n    if(row)Object.assign(row,patch);\n  }})\n})};',
          support:
            "The lab implements these client calls locally with two sample profiles. Database policies are checked separately in PostgreSQL.",
        },
        needs: ["login-result", "sql-update", "js-map"],
      },
      {
        key: "private-notes",
        tool: "supabase",
        title: "Protect each customer’s notes",
        goal: "Use a row-level security policy to filter reads in PostgreSQL.",
        idea: "A shared database can give each visitor a different view of the same table. With row-level security, a rule runs for each row a visitor tries to read. Think of `USING` as a yes or no question about that row. Does its owner match the signed-in account?",
        why: "Row-level security makes PostgreSQL check each row for a caller. The supplied auth.uid() returns the training session’s ID, or NULL when signed out. A SELECT policy lets a row through only when its USING expression is true. Table owners can bypass ordinary policies, so the tests read as a separate visitor.",
        parts: [
          [
            "ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;\n",
            "Enable",
            "Without an applicable policy, ordinary readers cannot see these protected rows.",
          ],
          [
            "CREATE POLICY own_bookings ON bookings\n",
            "Name",
            "Give the rule a name and bind it to the protected table.",
          ],
          [
            "FOR SELECT\n",
            "Read",
            "This policy applies to reads. Writes need their own rules.",
          ],
          [
            "USING (owner_id = auth.uid());",
            "Check",
            "Compare the owner on each row with the current identity. A NULL identity cannot make this equality true.",
          ],
        ],
        output: "North\nWest",
        compare: [
          "ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;\nCREATE POLICY own_bookings ON bookings\nFOR SELECT\nUSING (owner_id <> auth.uid());",
          "East",
          "The <> comparison admits other people’s rows. That would expose someone else’s notes.",
        ],
        tryIt:
          "Run the owner-only policy as Alex. Replace the condition with false, then restore the equality. Check which notes remain.",
        tip: "Verify permissions using a different user and a signed-out connection.",
        trap: "A filter in the page can be omitted by another client. Enforce the ownership test in the database.",
        prediction: [
          "Alex owns North and West. Sam owns East.\nUSING (owner_id = auth.uid())",
          "Which note does Sam see?",
          "East",
        ],
        starter:
          "ALTER TABLE notes ENABLE ROW LEVEL SECURITY;\nCREATE POLICY own_notes ON notes\nFOR SELECT\nUSING (true);",
        change:
          "Enable row-level security on notes. Create a SELECT policy that lets a reader see only rows where owner_id matches auth.uid(). Signed-out visitors must see no notes.",
        hint: "Replace the always-true condition with equality between the row owner and the session identity.",
        lab: {
          kind: "pg",
          cases: [
            {
              before:
                "CREATE TABLE notes(owner_id text, note text);\nINSERT INTO notes VALUES ('alex','West'), ('sam','East'), ('alex','North');\nCREATE ROLE visitor0;\nGRANT USAGE ON SCHEMA run0 TO visitor0;\nGRANT SELECT ON notes TO visitor0;\nCREATE SCHEMA IF NOT EXISTS auth;\nGRANT USAGE ON SCHEMA auth TO visitor0;\nCREATE OR REPLACE FUNCTION auth.uid() RETURNS text LANGUAGE SQL STABLE AS\n$$ SELECT NULLIF(current_setting('practice.user_id',true),'') $$;\nSET practice.user_id = 'alex';",
              want: "North\nWest",
              after:
                "SET ROLE visitor0;\nSELECT note FROM notes ORDER BY note;\nRESET ROLE;",
            },
            {
              before:
                "CREATE TABLE notes(owner_id text, note text);\nINSERT INTO notes VALUES ('alex','West'), ('sam','East'), ('alex','North');\nCREATE ROLE visitor1;\nGRANT USAGE ON SCHEMA run1 TO visitor1;\nGRANT SELECT ON notes TO visitor1;\nCREATE SCHEMA IF NOT EXISTS auth;\nGRANT USAGE ON SCHEMA auth TO visitor1;\nCREATE OR REPLACE FUNCTION auth.uid() RETURNS text LANGUAGE SQL STABLE AS\n$$ SELECT NULLIF(current_setting('practice.user_id',true),'') $$;\nSET practice.user_id = 'sam';",
              want: "East",
              after:
                "SET ROLE visitor1;\nSELECT note FROM notes ORDER BY note;\nRESET ROLE;",
            },
            {
              before:
                "CREATE TABLE notes(owner_id text, note text);\nINSERT INTO notes VALUES ('alex','West'), ('sam','East'), ('alex','North');\nCREATE ROLE visitor2;\nGRANT USAGE ON SCHEMA run2 TO visitor2;\nGRANT SELECT ON notes TO visitor2;\nCREATE SCHEMA IF NOT EXISTS auth;\nGRANT USAGE ON SCHEMA auth TO visitor2;\nCREATE OR REPLACE FUNCTION auth.uid() RETURNS text LANGUAGE SQL STABLE AS\n$$ SELECT NULLIF(current_setting('practice.user_id',true),'') $$;\nSET practice.user_id = '';",
              want: "",
              after:
                "SET ROLE visitor2;\nSELECT note FROM notes ORDER BY note;\nRESET ROLE;",
            },
          ],
          setup:
            "CREATE TABLE bookings(owner_id text, note text);\nINSERT INTO bookings VALUES ('alex','West'), ('sam','East'), ('alex','North');\nCREATE ROLE visitor0;\nGRANT USAGE ON SCHEMA run0 TO visitor0;\nGRANT SELECT ON bookings TO visitor0;\nCREATE SCHEMA IF NOT EXISTS auth;\nGRANT USAGE ON SCHEMA auth TO visitor0;\nCREATE OR REPLACE FUNCTION auth.uid() RETURNS text LANGUAGE SQL STABLE AS\n$$ SELECT NULLIF(current_setting('practice.user_id',true),'') $$;\nSET practice.user_id = 'alex';",
          observe:
            "SET ROLE visitor0;\nSELECT note FROM bookings ORDER BY note;\nRESET ROLE;",
        },
        needs: ["profile-name", "pg-unique", "where"],
        context:
          "Real PostgreSQL policies run locally. The lab supplies a stand-in for the Supabase session helper, with text IDs. Alex owns North and West. Sam owns East. Practice signs in as Alex.",
      },
      {
        key: "unique-slot",
        tool: "postgres",
        title: "Prevent a double booking",
        goal: "Protect a combination of room and time with one constraint.",
        idea: "Two customers can both see a room marked free before either finishes booking. A database constraint checks the reservation as it is saved. A `UNIQUE` rule on a pair of columns permits the same room at other times and other rooms at that time, while preventing the exact pair from repeating.",
        why: "Two customers can both see a room as available before either saves. A unique constraint at the database decides which insert succeeds. The room and slot together identify one reservation. A different room or a different time is still allowed.",
        parts: [
          [
            "ALTER TABLE bookings\n",
            "Existing table",
            "Room A already has a reservation at 09:00. The lab uses one fixed day and equal-length appointments.",
          ],
          [
            "ADD CONSTRAINT once_per_slot UNIQUE (room, slot);\n",
            "Pair",
            "Put both columns inside the same UNIQUE list. Repeating either one alone is allowed.",
          ],
          [
            "INSERT INTO bookings VALUES ('A','09:00','alex')\n",
            "Second request",
            "Alex asks for the same room and time.",
          ],
          [
            "ON CONFLICT DO NOTHING;\n",
            "Collision",
            "Keep the first booking when the pair already exists.",
          ],
          [
            "SELECT owner_id FROM bookings ORDER BY owner_id;",
            "Verify",
            "Read the customers who actually got a booking.",
          ],
        ],
        output: "sam",
        compare: [
          "ALTER TABLE bookings\nADD CONSTRAINT once_per_slot UNIQUE (room, slot);\nINSERT INTO bookings VALUES ('B','09:00','alex')\nON CONFLICT DO NOTHING;\nSELECT owner_id FROM bookings ORDER BY owner_id;",
          "alex\nsam",
          "The second room is available at the same time. Both bookings can exist.",
        ],
        tryIt:
          "Change only the time to 10:00. Then try another owner with the original time and room.",
        tip: "Use a single timestamp for each fixed slot across time zones. Variable-length appointments need an overlap rule too.",
        trap: "Adding owner_id to the constraint would let two different customers reserve the same room and time.",
        prediction: [
          "A at 09:00 is already occupied. Requests for A at 09:00 and B at 09:00 arrive.",
          "How many new reservations fit?",
          "1",
        ],
        starter:
          "ALTER TABLE visits ADD CONSTRAINT once_per_slot UNIQUE (owner_id);",
        change:
          "Add one uniqueness constraint to the supplied visits table so each room and time pair can be reserved just once. Leave other slots and rooms available.",
        hint: "Think about what identifies the resource customers compete for. Include both columns in one pair.",
        lab: {
          kind: "pg",
          cases: [
            {
              before:
                "CREATE TABLE visits(room text NOT NULL, slot text NOT NULL, owner_id text NOT NULL);\nINSERT INTO visits VALUES ('A','09:00','sam');",
              want: "1",
              after:
                "INSERT INTO visits VALUES ('A','09:00','alex') ON CONFLICT DO NOTHING; SELECT COUNT(*) FROM visits;",
            },
            {
              before:
                "CREATE TABLE visits(room text NOT NULL, slot text NOT NULL, owner_id text NOT NULL);\nINSERT INTO visits VALUES ('A','09:00','sam');",
              want: "2",
              after:
                "INSERT INTO visits VALUES ('A','10:00','alex') ON CONFLICT DO NOTHING; SELECT COUNT(*) FROM visits;",
            },
            {
              before:
                "CREATE TABLE visits(room text NOT NULL, slot text NOT NULL, owner_id text NOT NULL);\nINSERT INTO visits VALUES ('A','09:00','sam');",
              want: "2",
              after:
                "INSERT INTO visits VALUES ('B','09:00','sam') ON CONFLICT DO NOTHING; SELECT COUNT(*) FROM visits;",
            },
            {
              before:
                "CREATE TABLE visits(room text NOT NULL, slot text NOT NULL, owner_id text NOT NULL);\nINSERT INTO visits VALUES ('A','09:00','sam');",
              want: "1",
              after:
                "INSERT INTO visits VALUES ('A','09:00','sam') ON CONFLICT DO NOTHING; SELECT COUNT(*) FROM visits;",
            },
          ],
          setup:
            "CREATE TABLE bookings(room text NOT NULL, slot text NOT NULL, owner_id text NOT NULL);\nINSERT INTO bookings VALUES ('A','09:00','sam');",
        },
        needs: ["pg-unique", "private-notes"],
      },
    ],
  },
];
