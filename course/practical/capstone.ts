import { panel, type Module } from "./model.ts";

export const capstone: Module[] = [
  {
    chapter: "Choose a product and write the acceptance test",
    lessons: [
      panel({
        key: "product-brief",
        tool: "jira",
        title: "Define your own product",
        goal: "Write down who needs a searchable collection and what they need to find.",
        idea: "A product brief describes who needs an app and what they should be able to do with it. Start with one kind of thing they want to keep track of. Two realistic sample entries make the idea concrete. An acceptance check describes an action and a visible result someone else can verify.",
        why: "Pick a group you understand. Examples include a coach tracking drills, a renter keeping repair requests or a reader saving articles. A useful brief names the person, one record and a visible success. Use fictional examples. Your choices can travel with your code and documentation.",
        fields: [
          [
            "Product name",
            "Choose a short, recognizable title for the page. Use an original name in the challenge.",
          ],
          ["Audience", "Name one group who will actually use the collection."],
          [
            "One record",
            "Write the singular name for what the person saves, such as drill or recipe.",
          ],
          [
            "Example one",
            "Give a realistic example of a record label. It should be different from the second example.",
          ],
          [
            "Example two",
            "Use a second example so a search can hide one without losing it.",
          ],
          [
            "Acceptance check",
            "A test needs an observable outcome after an action.",
            [
              "Search narrows results and clearing it restores both",
              "People like the product",
              "The product feels faster",
            ],
          ],
        ],
        demo: [
          "Recipe Shelf",
          "home cooks",
          "recipe",
          "Red soup",
          "Herb bread",
          "People like the product",
        ],
        compare: [
          5,
          "Search narrows results and clearing it restores both",
          "The revised requirement gives another person an action and a specific result to check.",
        ],
        practice:
          "Describe an idea of your own. Use two distinct records and an outcome a reviewer can verify. Erase a field and see which requirement becomes ambiguous.",
        tip: "Keep the first release small enough to test with two records. Add extra features after the main flow works.",
        trap: "A long list of planned integrations is no substitute for a task someone can finish.",
        predict: [
          [
            "Club List",
            "coaches",
            "drill",
            "Sprint",
            "Sprint",
            "Search narrows results and clearing it restores both",
          ],
          "Which field needs a distinct example, one or two?",
          "two",
        ],
        change:
          "Choose your own collection product. Name the app, audience, one record type and two distinct sample labels. Pick the acceptance check a reviewer can test. Replace the Recipe Shelf example. This brief will be available in your final project.",
        start: ["", "", "", "", "", "People like the product"],
        hint: "For example, a gardener could save seed varieties and find them by name. Use a different name from the worked example and include both sample records.",
        expected: [
          "Brief ready · one audience · two examples · testable search",
        ],
        needs: ["build-support", "jira-story", "linear-report"],
        context:
          "This independent project has a shared technical requirement so it can be tested. You choose the audience, subject, visual design and the details of each record.",
        run: ([name, group, record, a, b, goal]) => {
          if (
            [name, group, record, a, b].some(
              (v) => !/[\p{L}\p{N}]/u.test(v) || v.length > 70,
            )
          )
            return "Use a letter or number in each of the five short fields. Keep each under 71 characters.";
          if (a.trim().toLowerCase() === b.trim().toLowerCase())
            return "Example two needs to differ from the first";
          if (!goal.startsWith("Search narrows"))
            return "The outcome cannot be verified";
          if (name.trim().toLowerCase() === "recipe shelf")
            return "Example passes the search check · choose your own product name";
          return "Brief ready · one audience · two examples · testable search";
        },
      }),
      panel({
        key: "product-flow",
        tool: "figma",
        title: "Sketch the main user journey",
        goal: "Map each action to what becomes visible on the screen.",
        idea: "A user flow is the path someone takes through an app. Each frame shows one situation and each connection represents an action. An empty collection and a search with no matches can both look blank, but they need different ways forward. One person needs to add something, the other needs to clear a search.",
        why: "Sketch three frames before building. First a visitor sees an empty collection with a way to add a record. Next they see records and a search box. Finally a search with no match should offer a way back. A link between frames represents a user action.",
        fields: [
          [
            "First frame",
            "An empty collection should still offer a visible first action. The rehearsal starts with examples. The release needs to work from an empty collection.",
            [
              "Empty + Add",
              "Blank canvas",
              "Search only",
              "Example rows + Add",
            ],
          ],
          [
            "After adding",
            "The next screen needs the submitted label, another Add action and a search field.",
            ["List + search", "Confirmation only", "Blank canvas"],
          ],
          [
            "No matches",
            "Keep the search reversible. Show a useful empty state and a way to clear it.",
            ["Clear search", "Dead end", "Delete records"],
          ],
        ],
        demo: ["Example rows + Add", "List + search", "Dead end"],
        compare: [
          2,
          "Clear search",
          "A visitor can recover the original list without retyping anything.",
        ],
        practice:
          "Follow a path from empty through two successful adds to a search with no results. Try a dead end and repair the last link.",
        tip: "Use real sample labels from your brief so the mockup reveals long text and empty states.",
        trap: "A search with no matches is different from a collection with no saved records.",
        predict: [
          ["Empty + Add", "Confirmation only", "Clear search"],
          "Which control is missing after the confirmation, search or submit?",
          "search",
        ],
        change:
          "Wire a three-frame mockup that lets the user add from an empty screen, search the resulting list and recover both records from a failed search.",
        start: ["Blank canvas", "Confirmation only", "Delete records"],
        hint: "Provide Add first. Show the actual list with search and a reversible way out of no results.",
        expected: ["Added 2 → found 0 → restored 2"],
        needs: ["product-brief", "figma-layout", "figma-component"],
        context:
          "The person starts with no records. After adding two, they search for a word that matches neither. They need a way back to the full list.",
        run: ([empty, list, recover]) => {
          if (!empty.endsWith("+ Add")) return "Missing first action";
          if (list !== "List + search") return "Missing search after add";
          return recover === "Clear search"
            ? empty.startsWith("Example")
              ? "Examples → found 0 → restored examples"
              : "Added 2 → found 0 → restored 2"
            : recover === "Dead end"
              ? "Stuck at zero"
              : "Records lost";
        },
      }),
      panel({
        key: "product-tickets",
        tool: "linear",
        title: "Plan a release in small tickets",
        goal: "Order implementation, verification and release tasks by their dependencies.",
        idea: "A ticket describes a small piece of work with a result someone can check. Some tickets depend on others. Search needs records to look through, and a release needs evidence that its features work together. Arrange the work so each step has the data and behavior it needs.",
        why: "A ticket should produce an outcome someone can test. The first slice saves records with stable IDs. Search depends on saved records. Verification covers both. A release follows the checks. A visual preference can wait until the workflow works.",
        fields: [
          [
            "Data task",
            "Stable record IDs let two records share a label without confusing future edits.",
            ["Store ID and label", "Store label only"],
          ],
          [
            "Interface",
            "Use the familiar framework and state tools already taught for this in-browser project.",
            ["React form and list", "Unconnected mockup"],
          ],
          [
            "Order",
            "Enter the ticket IDs in order separated by spaces. ADD stores a row, FIND filters it, TEST checks both, SHIP packages the result.",
          ],
        ],
        demo: [
          "Store ID and label",
          "React form and list",
          "ADD SHIP FIND TEST",
        ],
        compare: [
          2,
          "ADD FIND SHIP TEST",
          "Moving FIND before SHIP includes search in the release. Verification still comes too late. Make sure the test passes before publishing.",
        ],
        practice:
          "Try placing SHIP before TEST. Remove the stable ID and consider how a later update could choose between identical labels.",
        tip: "Keep the launch workflow small. Record a separate future ticket for any additional feature you want to add.",
        trap: "A task called finish the app gives a reviewer no observable completion rule.",
        predict: [
          ["Store label only", "React form and list", "ADD FIND TEST SHIP"],
          "Which field is missing for independent edits?",
          "ID",
          "id",
        ],
        change:
          "Plan the collection release. Keep a stable ID alongside the label and use the working React interface. Schedule ADD, FIND, TEST and SHIP so each task has its prerequisites.",
        start: ["Store label only", "Unconnected mockup", "SHIP FIND ADD TEST"],
        hint: "Save a row first. A final test needs both add and search. Release only after both succeed.",
        expected: ["Store → Search → Verify → Release"],
        needs: ["product-flow", "linear-fix", "actions-test"],
        context:
          "Plan the order for adding records, finding them, testing both behaviors and shipping a working collection. Two records can have the same label.",
        run: ([data, ui, order]) => {
          if (data === "Store label only") return "Missing ID";
          if (ui === "Unconnected mockup") return "Interface cannot save";
          const steps = order.trim().split(/\s+/);
          if (steps.indexOf("SHIP") < steps.indexOf("FIND"))
            return "Search missing in release";
          if (steps.join() !== "ADD,FIND,TEST,SHIP")
            return "Check dependencies · " + steps.join(" → ");
          return "Store → Search → Verify → Release";
        },
      }),
    ],
  },
  {
    chapter: "Ship a small first version",
    lessons: [
      {
        key: "record-fields",
        tool: "ts",
        title: "Agree on the record format",
        goal: "Use a typed record with an ID, a label and a completed flag.",
        idea: "A record holds the facts about one entry. Its ID tells entries apart, the label is what people read, and a boolean records whether the work is done. A TypeScript type describes the shape every record should have. A creation function gives each new entry a consistent starting state.",
        why: "A type describes the fields that every part of a program can rely on. The record ID remains constant even if the label changes. A boolean field tracks whether the person finished the activity. The page can choose a name such as Read, Completed or Tried for that action.",
        parts: [
          [
            "type Entry={id:number,label:string,done:boolean};\n",
            "Fields",
            "A unique number, a text label and a true or false value describe each record.",
          ],
          [
            "function create(id:number,label:string):Entry{\n",
            "Factory",
            "Define how all new records are created. The return type is Entry.",
          ],
          [
            "  return {id,label:label.trim(),done:false};\n}\n",
            "Defaults",
            "Store clean input. Mark the new item unfinished.",
          ],
          [
            'console.log(create(1,"  Run  ").label);',
            "Verify",
            "Read the label via the agreed field name.",
          ],
        ],
        output: "Run",
        compare: [
          'type Entry={id:number,label:string,done:boolean};\nfunction create(id:number,label:string):Entry{\n  return {id,label:label.trim(),done:false};\n}\nconsole.log(create(1,"  Run  ").done);',
          "false",
          "The new item has its initial state, even though the label is already filled.",
        ],
        tryIt:
          "Change the sample ID and check it. Replace false with a quoted string, inspect the type error and fix it.",
        tip: "Use the same field names from the form through the grader and saved data.",
        trap: "A label can change or repeat. Use the numeric ID for edits.",
        prediction: [
          "A new record starts with done set to false.",
          "What TypeScript type represents done?",
          "boolean",
        ],
        starter:
          "type Entry={id:number,label:string,done:boolean};\nfunction create(id:number,label:string):Entry{\n return {id:1,label,done:true};\n}",
        change:
          "Define create(id:number,label:string) returning Entry. Keep the supplied numeric ID, trim the label and start with done set to false.",
        hint: "Use the id argument, label.trim() and the boolean false in the returned object.",
        lab: {
          kind: "ts",
          cases: [
            {
              before: "",
              want: "2 Cup false",
              after:
                'const e=create(2,"  Cup  ");console.log(e.id,e.label,e.done);',
            },
            {
              before: "",
              want: "7 Same false",
              after:
                'const e=create(7,"Same");console.log(e.id,e.label,e.done);',
            },
            {
              before: "",
              want: "14 Item B false",
              after:
                'const e=create(14," Item B ");console.log(e.id,e.label,e.done);',
            },
          ],
        },
        needs: ["product-tickets", "ts-object", "js-object"],
      },
      {
        key: "filter-view",
        tool: "js",
        title: "Filter a view without losing data",
        goal: "Return matching rows and preserve every saved record.",
        idea: "Searching a collection changes what the person sees while leaving the saved list intact. JavaScript’s `filter` creates a new list of matching rows in their original order. Comparing lowercased labels and search text makes the search forgiving. When the query is empty the full collection can appear again.",
        why: "Keep the complete list separate from the view. An empty search means the whole list here, unlike the support tool where a blank question meant no evidence. Case-insensitive substring matching lets a user type part of a label. The acceptance check requires the original rows to return when the query clears.",
        parts: [
          [
            "function visible(rows,term){\n  const q=term.trim().toLowerCase();\n",
            "Search",
            "Normalize both uppercase and surrounding spaces.",
          ],
          [
            "  return rows.filter(r=>r.label.toLowerCase().includes(q));\n}\n",
            "View",
            "filter returns a separate array. The empty string occurs inside every string, so clearing the box restores the list.",
          ],
          [
            'const rows=[{label:"Cup"},{label:"Lamp"}];\nconsole.log(visible(rows," UP ").length,rows.length);',
            "Verify",
            "Print both the visible result and how many rows still exist.",
          ],
        ],
        output: "1 2",
        compare: [
          'function visible(rows,term){\n  const q=term.trim().toLowerCase();\n  return rows.filter(r=>r.label.toLowerCase().includes(q));\n}\nconst rows=[{label:"Cup"},{label:"Lamp"}];\nconsole.log(visible(rows,"").length,rows.length);',
          "2 2",
          "All rows return when the search box is empty. The underlying data never changed.",
        ],
        tryIt:
          "Search for a missing word. Print the original list. Try mixed case and spaces, then restore the full view.",
        tip: "Name the saved list and the filtered list differently in the component.",
        trap: "Replacing your saved state with the filtered list makes a cleared search unable to restore the hidden rows.",
        prediction: [
          'Labels are Lamp, Cup and Cap. The query is " c ".',
          "How many labels should be visible?",
          "2",
        ],
        starter:
          "function visible(rows,term){\n return rows.filter(r=>r.label===term);\n}",
        change:
          "Write visible(rows,term). Return matching records in their original order using case-insensitive substring search after trimming the term. Preserve the original array. A blank query must show every record.",
        hint: "Lowercase both strings and use includes for the partial match. Do not store the filtered view back into rows.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const rows=[{id:1,label:"Lamp"},{id:2,label:"Cup"},{id:3,label:"Tea"}];',
              want: "[1,2] 3",
              after:
                'console.log(JSON.stringify(visible(rows,"  p ").map(r=>r.id)),rows.length);',
            },
            {
              before:
                'const rows=[{id:1,label:"Lamp"},{id:2,label:"Cup"},{id:3,label:"Tea"}];',
              want: "[2] 3",
              after:
                'console.log(JSON.stringify(visible(rows,"C").map(r=>r.id)),rows.length);',
            },
            {
              before:
                'const rows=[{id:1,label:"Lamp"},{id:2,label:"Cup"},{id:3,label:"Tea"}];',
              want: "[] 3",
              after:
                'console.log(JSON.stringify(visible(rows,"x").map(r=>r.id)),rows.length);',
            },
            {
              before:
                'const rows=[{id:1,label:"Lamp"},{id:2,label:"Cup"},{id:3,label:"Tea"}];',
              want: "[1,2,3] 3",
              after:
                'console.log(JSON.stringify(visible(rows," ").map(r=>r.id)),rows.length);',
            },
          ],
        },
        needs: ["record-fields", "text-match", "js-filter"],
      },
      {
        key: "release-one",
        tool: "react",
        title: "Build the first version of your product",
        goal: "Combine your brief, an add form and a searchable view.",
        idea: "Your first release connects a form, a collection and a search box. Keep the text someone is typing separate from the records they have already added. Adding changes the collection. Searching only changes which records are visible. That distinction lets a visitor clear a search and get every entry back.",
        why: "The starter connects the labels from your product brief to a React screen. Save the full record list in state. Compute a separate filtered view on each render. Add items using an independent ID counter, so two records with the same name can later be edited separately.",
        parts: [
          [
            'function App(){\n  const [rows,setRows]=React.useState([{id:1,label:"Blue Cup",done:false}]);\n',
            "Data",
            "A first record already exists in this example. The challenge starts empty.",
          ],
          [
            '  const [query,setQuery]=React.useState("cup");\n  const shown=rows.filter(r=>r.label.toLowerCase().includes(query.trim().toLowerCase()));\n',
            "View",
            "Filter from the full list without setting new rows on every search.",
          ],
          [
            "  return <main><label>Search <input value={query} onChange={e=>setQuery(e.target.value)}/></label>\n",
            "Edit",
            "Changing the term re-renders the view.",
          ],
          [
            "    <p>{shown.length} of {rows.length}</p>\n    {shown.map(r=><article key={r.id}>{r.label}</article>)}\n  </main>;\n}",
            "Results",
            "The visible count can fall to zero even while the saved count stays the same.",
          ],
        ],
        output: "1 of 1",
        compare: [
          'function App(){\n  const [rows,setRows]=React.useState([{id:1,label:"Blue Cup",done:false}]);\n  const [query,setQuery]=React.useState("zzz");\n  const shown=rows.filter(r=>r.label.toLowerCase().includes(query.trim().toLowerCase()));\n  return <main><label>Search <input value={query} onChange={e=>setQuery(e.target.value)}/></label>\n    <p>{shown.length} of {rows.length}</p>\n    {shown.map(r=><article key={r.id}>{r.label}</article>)}\n  </main>;\n}',
          "0 of 1",
          "The nonmatching query hides the item. Clear the input and it reappears.",
        ],
        tryIt:
          "Use your own example records. Watch the count change with search. Reuse the task manager’s add pattern to rehearse appending a second record.",
        tip: "Keep the same control IDs so the existing checks can interact with your design. Add styling and instructions that fit your own audience.",
        trap: "Using label as a unique key can mix up different records with identical names.",
        prediction: [
          'The list contains Blue Lake, Red Hill and Red Lake. The query is " RED ".',
          "Write the summary as visible of total.",
          "2 of 3",
        ],
        starter:
          'const product = {"name":"Trail List","audience":"hikers","record":"trail"};\nfunction App(){\n  const [rows,setRows]=React.useState([]);\n  const [label,setLabel]=React.useState("");\n  const [query,setQuery]=React.useState("");\n  const [next,setNext]=React.useState(1);\n  function add(){\n    // Validate, append, clear the input and advance the ID.\n  }\n  const shown=rows;\n  return <main>\n    <h1>{product.name}</h1>\n    <p>For {product.audience}</p>\n    <label>New {product.record} <input id="new" value={label} onChange={e=>setLabel(e.target.value)}/></label>\n    <button id="add" onClick={add}>Add</button>\n    <label>Search <input id="find" value={query} onChange={e=>setQuery(e.target.value)}/></label>\n    <p id="summary">{shown.length} of {rows.length}</p>\n    {shown.map(r=><article key={r.id}><span className="label">{r.label}</span></article>)}\n  </main>;\n}',
        change:
          "Build your first release. Give it a visible product name and labeled inputs. Add nonblank trimmed records with distinct IDs and done set to false. Clear the entry after an add. Filter by a trimmed, case-insensitive part of a label and restore every record when cleared. Keep duplicate names. You can customize layout and copy while preserving the marked controls.",
        hint: "Create each record from next and label.trim(). Update next after each valid add. Derive shown from rows with the search rule. Keep the article and .label elements so the test can read each result.",
        lab: {
          kind: "react",
          cases: [
            {
              label: "Title and named inputs",
              want: "ready",
              after:
                'return text(one("h1"))&&one("label #new")&&one("label #find")?"ready":"Check the visible title and labeled inputs";',
            },
            {
              label: "Add the first entry and clear input",
              want: "1 of 1 · Blue Cup",
              after:
                'await (async v=>{await fill(one("#new"),v);await click(one("#add"))})("  Blue Cup ");if(one("#new").value!=="")return "Clear the entry field";return text(one("#summary"))+" · "+all("article .label").map(text).join("|")',
            },
            {
              label: "Ignore a blank and add another entry",
              want: "2 of 2 · Blue Cup|Red Bag",
              after:
                'await (async v=>{await fill(one("#new"),v);await click(one("#add"))})("  ");await (async v=>{await fill(one("#new"),v);await click(one("#add"))})("Red Bag");return text(one("#summary"))+" · "+all("article .label").map(text).join("|")',
            },
            {
              label: "Search by part of a name",
              want: "1 of 2 · Red Bag",
              after:
                'await fill(one("#find"),"  bAG ");return text(one("#summary"))+" · "+all("article .label").map(text).join("|")',
            },
            {
              label: "Preserve the list on a miss",
              want: "0 of 2 · ",
              after:
                'await fill(one("#find"),"zzz");return text(one("#summary"))+" · "+all("article .label").map(text).join("|")',
            },
            {
              label: "Show everything again",
              want: "2 of 2 · Blue Cup|Red Bag",
              after:
                'await fill(one("#find"),"");return text(one("#summary"))+" · "+all("article .label").map(text).join("|")',
            },
            {
              label: "Keep distinct entries even with matching labels",
              want: "3 of 3 · Blue Cup|Red Bag|Blue Cup",
              after:
                'await (async v=>{await fill(one("#new"),v);await click(one("#add"))})("Blue Cup");return text(one("#summary"))+" · "+all("article .label").map(text).join("|")',
            },
          ],
          observe: 'return text(one("p"))',
        },
        needs: ["filter-view", "record-fields", "build-tasks", "product-brief"],
        context:
          "This is version one, saved for your later maintenance task. Keep #new, #add, #find, #summary and article .label in your interface. The lab uses neutral test names regardless of your chosen subject.",
      },
    ],
  },
  {
    chapter: "Maintain the product after feedback",
    lessons: [
      {
        key: "stable-edit",
        tool: "js",
        title: "Repair a bug with duplicate labels",
        goal: "Choose a record by ID even when its position changes.",
        idea: "A name can change and two entries can share it. A stable ID gives an edit a reliable target even after a search rearranges what the visitor sees. Use `map` to visit the full list, copy the matching record with its new label and keep every other record as it was.",
        why: "A reviewer added two copies of the same title. Editing one changed both because the code compared their labels. An array index is also unreliable after filtering. Keep a stable ID on every record and use it whenever you update or remove a row.",
        parts: [
          [
            "function rename(rows,id,label){\n",
            "Change",
            "Receive the selected ID and the new label.",
          ],
          [
            "  return rows.map(r=>r.id===id ? {...r,label} : r);\n}\n",
            "Match one",
            "A matching ID gets a new record object. Other records, including those with the same name, stay as they were.",
          ],
          [
            'const rows=[{id:1,label:"Cup"},{id:2,label:"Cup"}];\n',
            "Reproduce",
            "The duplicate names expose a comparison against the wrong field.",
          ],
          [
            'console.log(rename(rows,2,"Dish").map(r=>r.label).join(","));',
            "Retest",
            "Only the selected second row should change.",
          ],
        ],
        output: "Cup,Dish",
        compare: [
          'function rename(rows,id,label){\n  return rows.map(r=>r.label==="Cup" ? {...r,label} : r);\n}\nconst rows=[{id:1,label:"Cup"},{id:2,label:"Cup"}];\nconsole.log(rename(rows,2,"Dish").map(r=>r.label).join(","));',
          "Dish,Dish",
          "The faulty label match selects both rows. This is the issue the reviewer reported.",
        ],
        tryIt:
          "Use two matching labels and a third record. Change the first one, then the last. Test an ID that does not exist.",
        tip: "Keep the ID during edits even if the text, sort order or visible position changes.",
        trap: "An index in the visible list can refer to a different entry in the full list.",
        prediction: [
          "Two records named North have IDs 5 and 8. Rename ID 8 to West.",
          "What label does ID 5 keep?",
          "North",
        ],
        starter:
          "function rename(rows,id,label){\n  return rows.map(r=>({...r,label}));\n}",
        change:
          "Fix rename(rows,id,label). Trim valid new labels, ignore blank edits and update only the requested ID. Keep all other fields, including done, and preserve the original array.",
        hint: "Return the original list if trim gives an empty string. Use an ID check in map and spread the matched record.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const rows=[{id:5,label:"North",done:false},{id:8,label:"North",done:true}];',
              want: "North,West true North,North",
              after:
                'const out=rename(rows,8," West ");console.log(out.map(r=>r.label).join(","),out[1].done,rows.map(r=>r.label).join(","));',
            },
            {
              before:
                'const rows=[{id:5,label:"North",done:false},{id:8,label:"North",done:true}];',
              want: "South,North true North,North",
              after:
                'const out=rename(rows,5,"South");console.log(out.map(r=>r.label).join(","),out[1].done,rows.map(r=>r.label).join(","));',
            },
            {
              before:
                'const rows=[{id:5,label:"North",done:false},{id:8,label:"North",done:true}];',
              want: "North,North true North,North",
              after:
                'const out=rename(rows,8,"  ");console.log(out.map(r=>r.label).join(","),out[1].done,rows.map(r=>r.label).join(","));',
            },
            {
              before:
                'const rows=[{id:5,label:"North",done:false},{id:8,label:"North",done:true}];',
              want: "North,North true North,North",
              after:
                'const out=rename(rows,17,"Away");console.log(out.map(r=>r.label).join(","),out[1].done,rows.map(r=>r.label).join(","));',
            },
          ],
        },
        needs: ["release-one", "js-map", "js-copy"],
      },
      {
        key: "finish-test",
        tool: "vitest",
        title: "Write the regression test first",
        goal: "Prove a change affects the selected record only.",
        idea: "To test a feature that completes one item, choose two items that look alike. Their labels match but their IDs differ. After marking one complete, check the state of both. That single example exposes a function that changes every matching name and one that leaves everything untouched.",
        why: "The next feature marks one record finished. The same duplicate-name bug can affect this feature. Before changing the UI, write a test where two titles match. Check both the untouched record and the selected one so a partial fix cannot pass.",
        parts: [
          [
            'test("One",()=>{\n',
            "Case",
            "Use the browser’s Vitest-style harness to exercise finish(rows,id).",
          ],
          [
            '  const rows=[{id:1,label:"A",done:false},{id:2,label:"B",done:false}];\n',
            "Inputs",
            "Both begin open with distinct labels.",
          ],
          [
            "  const out=finish(rows,2);\n",
            "Select",
            "Complete the second record by ID.",
          ],
          [
            "  expect(out[0].done).toBe(false);\n  expect(out[1].done).toBe(true);\n});",
            "Assert",
            "Verify the unaffected record too.",
          ],
        ],
        output: "PASS One",
        compare: [
          'test("One",()=>{\n  const rows=[{id:1,label:"A",done:false},{id:2,label:"B",done:false}];\n  const out=finish(rows,1);\n  expect(out[0].done).toBe(false);\n  expect(out[1].done).toBe(true);\n});',
          "FAIL One",
          "The test expects the second row to be complete. Selecting the first row fails both expectations.",
        ],
        tryIt:
          "Change both labels to A. Verify that the second record alone becomes complete. Try an incorrect expectation and read the failure.",
        tip: "Use tests that fail if a feature does too much, as well as tests that fail when it does too little.",
        trap: "If the sample names are always distinct, editing by name looks just like editing by ID.",
        prediction: [
          "Two records share the same label. A bug marks both done when only ID 2 was selected.",
          "Which row exposes the bug, first or second?",
          "first",
          "First",
        ],
        starter:
          'test("One",()=>{\n  const rows=[{id:1,label:"A",done:false},{id:2,label:"B",done:false}];\n  expect(finish(rows,2)[1].done).toBe(true);\n});',
        change:
          "Write one test named One. Use duplicate labels, distinct IDs and both initial flags false. Complete only the second ID. Verify both flags. It must reject a broken label-based update and a version that changes nothing.",
        hint: "Reuse the same label for both rows. Store the result and assert both false for the first and true for the second.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const finish=(rows,id)=>rows.map(r=>r.id===id?{...r,done:true}:r);\nconst test=(name,fn)=>{try{fn();console.log("PASS",name)}catch{console.log("FAIL",name)}};\nconst expect=value=>({toBe:x=>{if(value!==x)throw Error("Mismatch")}});',
              want: "PASS One",
            },
            {
              before:
                'const finish=(rows,id)=>rows.map(r=>r.label===rows.find(s=>s.id===id).label?{...r,done:true}:r);\nconst test=(name,fn)=>{try{fn();console.log("PASS",name)}catch{console.log("FAIL",name)}};\nconst expect=value=>({toBe:x=>{if(value!==x)throw Error("Mismatch")}});',
              want: "FAIL One",
            },
            {
              before:
                'const finish=(rows,id)=>rows.map(r=>r.id===id?{...r,done:false}:r);\nconst test=(name,fn)=>{try{fn();console.log("PASS",name)}catch{console.log("FAIL",name)}};\nconst expect=value=>({toBe:x=>{if(value!==x)throw Error("Mismatch")}});',
              want: "FAIL One",
            },
          ],
          setup:
            'const finish=(rows,id)=>rows.map(r=>r.id===id?{...r,done:true}:r);\nconst test=(name,fn)=>{try{fn();console.log("PASS",name)}catch{console.log("FAIL",name)}};\nconst expect=value=>({toBe:x=>{if(value!==x)throw Error("Mismatch")}});',
          support:
            "Run your test unchanged against the correct function and both defective versions. No external test service is needed.",
        },
        needs: ["codex-regression", "vitest-suite", "stable-edit"],
      },
      {
        key: "row-actions",
        tool: "react",
        title: "Wire a control to each record",
        goal: "Connect the selected row’s ID to a state change.",
        idea: "Each button in a list needs to remember which row it belongs to. An arrow function created while rendering a row can carry that row’s ID into the click handler. The handler can then update just one field. A toggle uses `!` to turn true into false or false into true.",
        why: "When mapping a list of records to buttons, capture the current ID in an arrow function. Use that ID to update the complete list. A toggle inverts a boolean, so the same action can mark an item done or reopen it. Each row gets its own handler even with duplicate names.",
        parts: [
          [
            'function App(){\n const [rows,setRows]=React.useState([{id:4,label:"Cup",done:false},{id:7,label:"Cup",done:false}]);\n',
            "Start",
            "Two distinct records have the same visible name.",
          ],
          [
            " function toggle(id){\n   setRows(rows.map(r=>r.id===id ? {...r,done:!r.done} : r));\n }\n",
            "Toggle",
            "Find the row by ID and invert only its done property.",
          ],
          [
            " return <div>{rows.map(r=><article key={r.id}>{r.label}\n",
            "Render",
            "Keep the stable ID as the React key.",
          ],
          [
            '   <button onClick={()=>toggle(r.id)}>{r.done?"Done":"Open"}</button>\n </article>)}</div>;\n}',
            "Click",
            "The practice check clicks only the second button and inspects both.",
          ],
        ],
        output: "Open,Done",
        compare: [
          'function App(){\n const [rows,setRows]=React.useState([{id:4,label:"Cup",done:false},{id:7,label:"Cup",done:false}]);\n function toggle(id){\n   setRows(rows.map(r=>r.id===id ? {...r,done:!r.done} : r));\n }\n return <div>{rows.map(r=><article key={r.id}>{r.label}\n   <button onClick={()=>toggle(4)}>{r.done?"Done":"Open"}</button>\n </article>)}</div>;\n}',
          "Done,Open",
          "A hardcoded ID means every button changes the same row.",
        ],
        tryIt:
          "Click a row twice to reopen it. Add a third item and try changing its label with an update that preserves its ID and done flag.",
        tip: "Keep one handler for an action and pass it the clicked row’s stable ID.",
        trap: "Calling toggle during render instead of passing an arrow function can create an update loop.",
        prediction: [
          "Both records start Open. Click the second twice and the first once.",
          "Return the button labels in row order, separated by commas.",
          "Done,Open",
          "Done, Open",
        ],
        starter:
          'function App(){\n const [rows,setRows]=React.useState([{id:4,label:"Bay",done:false},{id:7,label:"Bay",done:false}]);\n function change(id,patch){}\n return <div>{rows.map(r=><article key={r.id}><span>{r.label}</span>\n   <button className="toggle" onClick={()=>change(r.id,{done:!r.done})}>{r.done?"Done":"Open"}</button>\n   <button className="rename">Rename</button>\n </article>)}</div>;\n}',
        change:
          "Wire both controls in each row. Toggle flips the selected done flag. Rename uses the supplied next label Tide and keeps done unchanged. The two records start with matching names.",
        hint: 'In change, map through the rows and use {...r,...patch} on the matching ID. Use the same handler for the rename button and pass {label:"Tide"}.',
        lab: {
          kind: "react",
          cases: [
            {
              before: "",
              want: "Bay,Bay|Open,Done",
              after:
                'await click(all(".toggle")[1]);return all("span").map(text).join(",")+"|"+all(".toggle").map(text).join(",")',
            },
            {
              before: "",
              want: "Bay,Tide|Open,Done",
              after:
                'await click(all(".rename")[1]);return all("span").map(text).join(",")+"|"+all(".toggle").map(text).join(",")',
            },
            {
              before: "",
              want: "Bay,Tide|Open,Open",
              after:
                'await click(all(".toggle")[1]);return all("span").map(text).join(",")+"|"+all(".toggle").map(text).join(",")',
            },
            {
              before: "",
              want: "Tide,Tide|Open,Open",
              after:
                'await click(all(".rename")[0]);return all("span").map(text).join(",")+"|"+all(".toggle").map(text).join(",")',
            },
          ],
          observe:
            'await click(all("button")[1]);return all("button").map(text).join(",")',
        },
        needs: ["finish-test", "stable-edit", "toggle", "build-tasks"],
      },
    ],
  },
  {
    chapter: "Review, document and release your update",
    lessons: [
      panel({
        key: "maintainer-docs",
        tool: "github",
        title: "Write a handoff someone can follow",
        goal: "Give another reviewer a startup instruction and a reproducible test.",
        idea: "Imagine handing the app to someone who has never seen it. A useful handoff tells them who it helps, which file to open and how to check its most important behavior. Give them a repeatable example with an expected result and explain what happens to their entries when they close the page.",
        why: "Good project documentation answers a few concrete questions. Who is the product for? How can I start this version? What action proves the bug is fixed? This build’s portable demo contains index.html and the source. The review case must include two entries with the same label.",
        fields: [
          [
            "Purpose",
            "Write one sentence about your user and the action the product helps them complete.",
          ],
          [
            "Launch file",
            "The demo bundle has a ready-to-open index.html. Source files are provided separately.",
          ],
          [
            "Reproduction",
            "Choose a sequence that exposes duplicate-label bugs.",
            [
              "Add two matching entries and finish the second",
              "Add one entry",
              "Open the home page",
            ],
          ],
          [
            "Expected state",
            "Check both records. The untouched duplicate must remain open.",
            ["Open,Done", "Done,Done", "Open,Open"],
          ],
          [
            "Known limit",
            "Explain one boundary of the local demo. This demo keeps list data in memory during the visit.",
            [
              "Closing the page can clear entries",
              "All accounts sync automatically",
            ],
          ],
        ],
        demo: [
          "Cooks can find a saved recipe.",
          "index.html",
          "Add one entry",
          "Open,Done",
          "Closing the page can clear entries",
        ],
        compare: [
          2,
          "Add two matching entries and finish the second",
          "The reviewer can now expose the exact bug and compare both states.",
        ],
        practice:
          "Write the purpose for your own audience. Compare an incomplete test using one item with the duplicate-label reproduction. Try the wrong launch filename.",
        tip: "Include one known limitation so another developer can plan their next change.",
        trap: "A source file can require compilation even when the exported demo opens directly.",
        predict: [
          [
            "Readers can track books.",
            "index.html",
            "Add two matching entries and finish the second",
            "Done,Done",
            "Closing the page can clear entries",
          ],
          "Which expected state is incorrect for the first row, Done or Open?",
          "Done",
        ],
        change:
          "Replace the sample recipe brief. Write a short purpose in your own words with the audience and action. Record the runnable launch filename, the steps that expose the duplicate problem, the expected pair of states and the session-only storage limit. Your text will be included in the handoff.",
        start: [
          "",
          "",
          "Open the home page",
          "Open,Open",
          "All accounts sync automatically",
        ],
        hint: "Use a sentence with a person and an action. Open index.html, then use two identical labels. Only the second should become Done.",
        expected: ["Handoff complete · index.html · Open,Done"],
        needs: ["row-actions", "github-pr", "product-brief"],
        context:
          "The demo starts at index.html. Add two entries with identical labels and finish only the second. A new session starts without the earlier records.",
        run: ([purpose, start, steps, states, limit]) => {
          if (purpose.trim().split(/\s+/).length < 4)
            return "Explain who can do what in a short sentence";
          if (start.trim() !== "index.html") return "Check the launch file";
          if (!steps.startsWith("Add two"))
            return "Reviewer needs duplicate labels";
          if (states !== "Open,Done")
            return "Incorrect first or second state · " + states;
          if (!limit.startsWith("Closing"))
            return "The demo has no shared account storage";
          if (purpose.trim() === "Cooks can find a saved recipe.")
            return "Recipe example complete · use your own product purpose next";
          return "Handoff complete · index.html · Open,Done";
        },
      }),
      panel({
        key: "release-drill",
        tool: "vercel",
        title: "Recover a preview after a failed change",
        goal: "Run an acceptance check against the intended build and restore a working version.",
        idea: "A regression is a feature that used to work and broke after a change. Repeating the same user actions on several versions helps identify when it broke. A good rollback target still supports the whole workflow. After restoring it, repeat the check that exposed the failure.",
        why: "The training dashboard contains preview deployments v1, v2 and v3. Version one can search but has no finish button. Version two passed both search and the duplicate-label check. Version three broke the check by updating both matches. A recovery must restore the feature as well as the homepage. The later training release v4 repeats the v3 defect.",
        fields: [
          [
            "Initial deployment",
            "Select the failing preview named by the bug report.",
            ["v1", "v2", "v3", "v4"],
          ],
          [
            "Probe",
            "The inspection must repeat the actual user flow instead of checking only the route.",
            ["Home only", "Search and finish second duplicate"],
          ],
          [
            "Recovery",
            "Choose a known good preview build or restart the broken one.",
            ["Restore v1", "Restore v2", "Restart current"],
          ],
          [
            "Target",
            "This exercise keeps the public release out of scope.",
            ["Preview", "Production"],
          ],
        ],
        demo: [
          "v4",
          "Search and finish second duplicate",
          "Restore v1",
          "Preview",
        ],
        compare: [
          2,
          "Restore v2",
          "The old v1 homepage opens but predates the requested action. Restoring v2 gives both search and the row-specific control.",
        ],
        practice:
          "Start on v3. Try the homepage check and then the full reproduction. Compare restarting with restoring a previous version.",
        tip: "Record the failing version, the restored version and a fresh verification result in the release notes.",
        trap: "The oldest working homepage may predate the feature your user needs.",
        predict: [
          [
            "v3",
            "Search and finish second duplicate",
            "Restart current",
            "Preview",
          ],
          "If the broken version restarts, what two states remain?",
          "Done,Done",
          "Done, Done",
        ],
        change:
          "Reproduce the regression on v3 and restore the last preview whose search and duplicate workflows both pass. Verify the recovery with the same probe.",
        start: ["v3", "Home only", "Restart current", "Preview"],
        hint: "Keep work on Preview. Run both checks and restore the previous build that supports the feature.",
        expected: ["v3 Done,Done → v2 Open,Done"],
        needs: [
          "maintainer-docs",
          "cloud-recover",
          "vercel-root",
          "release-alert",
        ],
        context:
          "The release dashboard shows no finish action for v1, Open and Done for v2, and two Done labels for v3 and v4 after the same duplicate test.",
        run: ([first, probe, action, env]) => {
          if (env !== "Preview") return "Choose a disposable preview";
          if (probe === "Home only") return "Home 200 · workflow unverified";
          const run = (v: string) =>
            v === "v1"
              ? "No finish button"
              : v === "v3" || v === "v4"
                ? "Done,Done"
                : "Open,Done";
          const second = action.startsWith("Restore")
            ? action.slice(-2)
            : first;
          return first + " " + run(first) + " → " + second + " " + run(second);
        },
      }),
      {
        key: "build-product",
        tool: "react",
        title: "Ship an update to your own product",
        goal: "Add editing and completion while preserving the original workflow.",
        idea: "A second release has to support the people who already use the first one. An entry can change its name or completion state and still be the same entry. Use its ID to connect actions to the original record, then rebuild the search results from the updated collection so both old and new features work together.",
        why: "A maintenance release has two obligations. Keep the first version’s acceptance checks passing and fix the newly reported problem. Add a controlled replacement field. Connect each action to its own row by ID and make sure filtering still reads the full underlying record list.",
        parts: [
          [
            'function App(){\n  const [edit,setEdit]=React.useState("New");\n  const [rows,setRows]=React.useState([{id:1,label:"Old",done:false}]);\n',
            "Existing product",
            "The example starts with one record. A separate controlled input holds the replacement.",
          ],
          [
            "  function rename(id){\n    if(!edit.trim())return;\n    setRows(rows.map(r=>r.id===id?{...r,label:edit.trim()}:r));\n  }\n",
            "Change by ID",
            "Reject a blank edit. Keep other fields when replacing the label.",
          ],
          [
            '  return <main><label>Replacement <input id="edit" value={edit} onChange={e=>setEdit(e.target.value)}/></label>\n',
            "Editor",
            "The current input supplies the replacement text.",
          ],
          [
            '    {rows.map(r=><article key={r.id}><span className="label">{r.label}</span>\n      <button className="rename" onClick={()=>rename(r.id)}>Rename</button>\n    </article>)}\n  </main>;\n}',
            "Connect",
            "The lab clicks Rename and reads the row’s new label.",
          ],
        ],
        output: "New",
        compare: [
          'function App(){\n  const [edit,setEdit]=React.useState(" ");\n  const [rows,setRows]=React.useState([{id:1,label:"Old",done:false}]);\n  function rename(id){\n    if(!edit.trim())return;\n    setRows(rows.map(r=>r.id===id?{...r,label:edit.trim()}:r));\n  }\n  return <main><label>Replacement <input id="edit" value={edit} onChange={e=>setEdit(e.target.value)}/></label>\n    {rows.map(r=><article key={r.id}><span className="label">{r.label}</span>\n      <button className="rename" onClick={()=>rename(r.id)}>Rename</button>\n    </article>)}\n  </main>;\n}',
          "Old",
          "The blank edit cannot erase the saved name.",
        ],
        tryIt:
          "Try a different replacement, add a second record with the same name and attach the toggle from the earlier row exercise. Check that only the chosen record changes.",
        tip: "Use your brief and handoff as a checklist. Review the earlier tests whenever a maintenance request changes existing behavior.",
        trap: "A filtered row’s position can change. Use its original ID when updating the full list. Never rename by matching the visible label.",
        prediction: [
          "Two entries have the same label. The second is Done. Rename just that one, then clear the search.",
          "What are the two completion states in their original order?",
          "Open,Done",
          "Open, Done",
        ],
        starter:
          'const product = {"name":"Trail List","audience":"hikers","record":"trail"};\nfunction App(){\n  const [rows,setRows]=React.useState([]);\n  const [label,setLabel]=React.useState("");\n  const [query,setQuery]=React.useState("");\n  const [next,setNext]=React.useState(1);\n  function add(){\n    if(!label.trim())return;\n    setRows([...rows,{id:next,label:label.trim(),done:false}]);\n    setNext(next+1);\n    setLabel("");\n  }\n  const shown=rows.filter(r=>r.label.toLowerCase().includes(query.trim().toLowerCase()));\n  return <main>\n    <h1>{product.name}</h1>\n    <p>For {product.audience}</p>\n    <label>New {product.record} <input id="new" value={label} onChange={e=>setLabel(e.target.value)}/></label>\n    <button id="add" onClick={add}>Add</button>\n    <label>Search <input id="find" value={query} onChange={e=>setQuery(e.target.value)}/></label>\n    <p id="summary">{shown.length} of {rows.length}</p>\n    {shown.map(r=><article key={r.id}><span className="label">{r.label}</span></article>)}\n  </main>;\n}',
        change:
          'Update your first version. Keep Add and Search working. Provide one labeled input with id="edit" for a new label. In every article add a button with className="rename" and a button with className="toggle" reading Open or Done. Rename only the selected record, trim the replacement and ignore blank edits. Toggle must work both ways. Preserve completion when renaming. Keep duplicate names independent even in search results. Retain the existing test controls and personalize the layout.',
        hint: "Use separate state for the replacement field. Capture each row’s ID in the two handlers. Map over the full collection and replace just that record. Recompute the filtered view after every change.",
        lab: {
          kind: "react",
          cases: [
            {
              label: "Title and named inputs",
              want: "ready",
              after:
                'return text(one("h1"))&&one("label #new")&&one("label #find")?"ready":"Check the visible title and labeled inputs";',
            },
            {
              label: "Add the first entry and clear input",
              want: "1 of 1 · Blue Cup",
              after:
                'await (async v=>{await fill(one("#new"),v);await click(one("#add"))})("  Blue Cup ");if(one("#new").value!=="")return "Clear the entry field";return text(one("#summary"))+" · "+all("article .label").map(text).join("|")',
            },
            {
              label: "Ignore a blank and add another entry",
              want: "2 of 2 · Blue Cup|Red Bag",
              after:
                'await (async v=>{await fill(one("#new"),v);await click(one("#add"))})("  ");await (async v=>{await fill(one("#new"),v);await click(one("#add"))})("Red Bag");return text(one("#summary"))+" · "+all("article .label").map(text).join("|")',
            },
            {
              label: "Search by part of a name",
              want: "1 of 2 · Red Bag",
              after:
                'await fill(one("#find"),"  bAG ");return text(one("#summary"))+" · "+all("article .label").map(text).join("|")',
            },
            {
              label: "Preserve the list on a miss",
              want: "0 of 2 · ",
              after:
                'await fill(one("#find"),"zzz");return text(one("#summary"))+" · "+all("article .label").map(text).join("|")',
            },
            {
              label: "Show everything again",
              want: "2 of 2 · Blue Cup|Red Bag",
              after:
                'await fill(one("#find"),"");return text(one("#summary"))+" · "+all("article .label").map(text).join("|")',
            },
            {
              label: "Keep distinct entries even with matching labels",
              want: "3 of 3 · Blue Cup|Red Bag|Blue Cup",
              after:
                'await (async v=>{await fill(one("#new"),v);await click(one("#add"))})("Blue Cup");return text(one("#summary"))+" · "+all("article .label").map(text).join("|")',
            },
            {
              label: "Finish only the second duplicate",
              want: "Blue Cup Open|Red Bag Open|Blue Cup Done",
              after:
                'await click(all("article .toggle")[2]);return all("article").map(row=>text(row.querySelector(".label"))+" "+text(row.querySelector(".toggle"))).join("|") || "No items"',
            },
            {
              label: "Rename it from inside a filtered list",
              want: "Blue Cup Open|Silver Cup Done",
              after:
                'await fill(one("#find"),"Cup");await fill(one("#edit"),"  Silver Cup  ");await click(all("article .rename")[1]);return all("article").map(row=>text(row.querySelector(".label"))+" "+text(row.querySelector(".toggle"))).join("|") || "No items"',
            },
            {
              label: "Ignore a blank replacement",
              want: "Blue Cup Open|Silver Cup Done",
              after:
                'await fill(one("#edit"),"  ");await click(all("article .rename")[0]);return all("article").map(row=>text(row.querySelector(".label"))+" "+text(row.querySelector(".toggle"))).join("|") || "No items"',
            },
            {
              label: "Change the record hidden by the first filter",
              want: "Blue Cup Open|Red Bag Done|Silver Cup Done",
              after:
                'await fill(one("#find"),"Red");await click(all("article .toggle")[0]);await fill(one("#find"),"");return all("article").map(row=>text(row.querySelector(".label"))+" "+text(row.querySelector(".toggle"))).join("|") || "No items"',
            },
            {
              label: "Reopen an item and preserve the others",
              want: "Blue Cup Open|Red Bag Done|Silver Cup Open",
              after:
                'await click(all("article .toggle")[2]);return all("article").map(row=>text(row.querySelector(".label"))+" "+text(row.querySelector(".toggle"))).join("|") || "No items"',
            },
            {
              label: "Search updates after a rename",
              want: "No items",
              after:
                'await fill(one("#find"),"Red");await fill(one("#edit"),"Yellow Hat");await click(one("article .rename"));return all("article").map(row=>text(row.querySelector(".label"))+" "+text(row.querySelector(".toggle"))).join("|") || "No items"',
            },
            {
              label: "Keep all entries after clearing",
              want: "Blue Cup Open|Yellow Hat Done|Silver Cup Open",
              after:
                'await fill(one("#find"),"");return all("article").map(row=>text(row.querySelector(".label"))+" "+text(row.querySelector(".toggle"))).join("|") || "No items"',
            },
          ],
          observe: 'await click(one("button"));return text(one(".label"))',
        },
        needs: [
          "release-one",
          "stable-edit",
          "finish-test",
          "row-actions",
          "maintainer-docs",
          "release-drill",
        ],
        context:
          "Your saved first release is the starting point when available. The lab first replays the original workflow, then tests the upgrade. Your local demo, source code, brief and handoff can be exported together.",
        project: true,
      },
    ],
  },
];
