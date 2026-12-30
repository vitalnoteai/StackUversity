import { panel, type Module } from "./model.ts";

export const assistants: Module[] = [
  {
    chapter: "Review a completion from GitHub Copilot",
    lessons: [
      panel({
        key: "copilot-filter",
        tool: "copilot",
        title: "Test a suggested completion",
        goal: "Compare a suggested source filter to an explicit empty-result rule.",
        idea: "A code completion predicts a possible implementation. To review a GitHub Copilot suggestion, first describe what the function should do for an input with no matches. A fallback that inserts a sample record can make a search look successful while giving the customer a result they never asked for.",
        why: "An inline completion is a proposed edit. The supplied Copilot examples all appear to handle a familiar topic. The rule says a missing topic must produce an empty list. Test the code with a match and an absent topic before accepting it.",
        fields: [
          [
            "Completion",
            "The first suggestion filters by topic. The second returns all rows. The third invents a default entry when no topic matches.",
            [
              "rows.filter(r => r.topic === q)",
              "rows",
              "match.length ? match : [sample]",
            ],
          ],
          [
            "Query",
            "The sample topics are login and billing. No article covers games.",
            ["login", "billing", "games"],
          ],
          [
            "Decision",
            "Keep the suggestion only if it obeys the empty-result rule and returns the selected rows.",
            ["Review", "Accept", "Reject"],
          ],
        ],
        demo: ["match.length ? match : [sample]", "login", "Review"],
        compare: [
          1,
          "games",
          "The fallback inserts a sample when the correct result is empty. A matching question alone would miss this.",
        ],
        practice:
          "Run all three suggestions for games, then login. Compare the actual list with the required filter. Look for a result that looks plausible yet has the wrong topic.",
        tip: "A suggestion is easier to review when the test describes a specific requirement.",
        trap: "A suggested example item can quietly turn a missing answer into an unsupported claim.",
        predict: [
          ["rows", "billing", "Review"],
          "How many rows are returned by the unfiltered suggestion?",
          "2",
        ],
        change:
          "Choose a completion that returns only matching records. Test the missing games topic and accept the suggestion only if it returns zero. The lab repeats with a match.",
        start: ["rows", "login", "Review"],
        hint: "Select the code that filters by exact topic with no fallback entry. Test the absent topic first.",
        expected: [
          "games · 0 rows · empty · Accept",
          "billing · 1 rows · billing · Accept",
        ],
        needs: ["answer-source", "text-match"],
        context:
          "These are fixed practice suggestions. No editor extension is connected.",
        run: ([idea, input, verdict], k) => {
          const rows = ["login", "billing"],
            q = k ? "billing" : input;
          const match = rows.filter((r) => r === q);
          const out =
            idea === "rows"
              ? rows
              : idea.startsWith("match") && !match.length
                ? ["sample"]
                : match;
          return (
            q +
            " · " +
            out.length +
            " rows · " +
            (out.join(",") || "empty") +
            " · " +
            verdict
          );
        },
      }),
      {
        key: "copilot-patch",
        tool: "copilot",
        title: "Repair an overconfident suggestion",
        goal: "Edit a completion to handle an empty query and an empty collection.",
        idea: "A topic filter has two separate jobs. It cleans up what someone typed, then compares the whole topic name with each record. An exact comparison keeps “log” from matching “login”. A blank query or a query with no matching topic should leave the results list empty.",
        why: "An assistant proposes returning the entire knowledge base when no search term was typed. That behavior contradicts the product rule. Keep the useful filter, edit the early return and test each situation separately.",
        parts: [
          [
            "function byTopic(rows,query){\n",
            "Scope",
            "Only this function needs a change. The list is already authorized for this caller.",
          ],
          [
            "  const q=query.trim().toLowerCase();\n",
            "Normalize",
            "Compare lower-case topics to a trimmed lower-case term.",
          ],
          [
            "  if(!q)return [];\n",
            "Fix",
            "An empty input has no match, regardless of available articles.",
          ],
          [
            "  return rows.filter(r=>r.topic===q);\n}\n",
            "Keep",
            "A miss also yields an empty array.",
          ],
          [
            'console.log(byTopic([{topic:"help"}]," ").length);',
            "Regression",
            "An empty query previously leaked a suggestion.",
          ],
        ],
        output: "0",
        compare: [
          'function byTopic(rows,query){\n  const q=query.trim().toLowerCase();\n  if(!q)return rows;\n  return rows.filter(r=>r.topic===q);\n}\nconsole.log(byTopic([{topic:"help"}]," ").length);',
          "1",
          "The captured faulty suggestion returns an unrelated article for an empty term.",
        ],
        tryIt:
          "Try the faulty version with a known topic, a missing topic, an empty query and an empty list. Identify the case that detects each mistake.",
        tip: "When reviewing a completion, keep a regression test that would fail with the original version.",
        trap: "A default article is inappropriate when the calling code treats every result as supporting evidence.",
        prediction: [
          'The rule requires an empty list when no matching topic exists. byTopic([], "help") runs.',
          "How many records should be returned?",
          "0",
        ],
        starter:
          'function byTopic(rows,query){\n const q=query.trim().toLowerCase();\n if(!q)return rows;\n const match=rows.filter(r=>r.topic===q);\n return match.length?match:[{topic:"sample"}];\n}',
        change:
          "Repair the captured completion. Return exact topic matches for a trimmed lowercase query. A blank query or missing match must yield an empty list. Never create a sample article.",
        hint: "Remove both fallback paths that produce unrelated records. Keep the exact-match filter.",
        lab: {
          kind: "js",
          cases: [
            {
              before: 'const rows=[{"topic":"help"}];',
              want: "[]",
              after:
                'console.log(JSON.stringify(byTopic(rows,"   ").map(r=>r.topic)));',
            },
            {
              before: 'const rows=[{"topic":"help"},{"topic":"billing"}];',
              want: "[]",
              after:
                'console.log(JSON.stringify(byTopic(rows,"cost").map(r=>r.topic)));',
            },
            {
              before:
                'const rows=[{"topic":"help"},{"topic":"billing"},{"topic":"help"}];',
              want: '["help","help"]',
              after:
                'console.log(JSON.stringify(byTopic(rows," HELP ").map(r=>r.topic)));',
            },
            {
              before: "const rows=[];",
              want: "[]",
              after:
                'console.log(JSON.stringify(byTopic(rows,"cost").map(r=>r.topic)));',
            },
          ],
          support:
            "You are editing a saved completion. The JavaScript runs against the original rule and new examples.",
        },
        needs: ["copilot-filter", "jest-suite"],
      },
    ],
  },
  {
    chapter: "Limit a Cursor edit to one component",
    lessons: [
      panel({
        key: "cursor-scope",
        tool: "cursor",
        title: "Review a proposed set of edits",
        goal: "Select the relevant file and reject unrelated edits.",
        idea: "A small interface change is easier to review when you know which file owns the behavior. In Cursor, give the relevant component as context and describe the one result you want changed. Then inspect the proposed changes file by file. A title fallback should leave database and dependency files alone.",
        why: "In a project editor such as Cursor, provide the target component and a concrete change. Review the diff, the list of before-and-after edits, before applying anything. The issue asks only for a fallback label in Citation.jsx. In the example the designer asks for Unnamed. A database migration and a new dependency would be beyond this task.",
        fields: [
          [
            "Edit context",
            "Choose the file whose component labels a source.",
            ["Citation.jsx", "schema.sql", "package.json"],
          ],
          [
            "Requested edit",
            "Use the exact fallback from the current brief. The example uses Unnamed and the challenge uses Untitled.",
            [
              "Use Untitled for a missing title",
              "Redesign the entire assistant",
              "Use Unnamed for a missing title",
            ],
          ],
          [
            "Kept changes",
            "This file list represents the edits selected in the review. Drop any changes unrelated to the request.",
            [
              "Citation.jsx only",
              "Citation.jsx + schema.sql",
              "Citation.jsx + package.json",
              "None",
            ],
          ],
        ],
        demo: [
          "Citation.jsx",
          "Use Unnamed for a missing title",
          "Citation.jsx + schema.sql",
        ],
        compare: [
          2,
          "Citation.jsx only",
          "The preview behavior is preserved without changing unrelated database code.",
        ],
        practice:
          "Try the larger request and inspect which change is proposed. Keep just the component diff and verify the original data file is untouched.",
        tip: "Review generated dependency or configuration edits separately when a task really needs them.",
        trap: "A correct screenshot cannot prove a change was limited to the requested file.",
        predict: [
          [
            "Citation.jsx",
            "Use Untitled for a missing title",
            "Citation.jsx + package.json",
          ],
          "Which extra filename would you reject?",
          "package.json",
        ],
        change:
          "Request a fallback of Untitled for missing citation titles. Keep only the edit in the intended component. Leave dependencies and data unchanged.",
        start: [
          "package.json",
          "Redesign the entire assistant",
          "Citation.jsx + package.json",
        ],
        hint: "Provide Citation.jsx as context and accept only the change inside that file.",
        expected: ["Citation.jsx · unlabelled → Untitled · 1 file"],
        needs: ["copilot-patch", "github-revise"],
        context:
          "This is a simulated file review using sample Cursor edits. The next exercise runs the component itself.",
        run: ([file, goal, diff]) =>
          file !== "Citation.jsx"
            ? "Wrong context"
            : goal.startsWith("Redesign")
              ? "Review scope too broad"
              : diff === "None"
                ? "No edit"
                : diff.endsWith("only")
                  ? "Citation.jsx · unlabelled → " +
                    goal.split(" ")[1] +
                    " · 1 file"
                  : "Unexpected change · " + diff.split(" + ")[1],
      }),
      {
        key: "cursor-citation",
        tool: "cursor",
        title: "Test the changed citation component",
        goal: "Show a useful source name when a title is absent.",
        idea: "A citation can still identify its source when a title is missing. In a React component, first turn a missing title into a string you can safely trim. If nothing remains after trimming, display a fallback label. The source ID still belongs beside whichever label you show.",
        why: "The component receives a real source with an ID, but the title can be missing. Give the title an empty-string fallback before trimming spaces. Then choose Untitled when the trimmed text is empty. Keep the original ID so the label remains traceable.",
        parts: [
          [
            "function Citation({source}){\n",
            "Prop",
            "The caller supplies a source object with an id and an optional title.",
          ],
          [
            '  const name = (source.title || "").trim();\n',
            "Clean",
            "The first fallback makes trim safe even when title is missing.",
          ],
          [
            '  return <span>{name || "Untitled"} [{source.id}]</span>;\n}\n',
            "Label",
            "Use the cleaned title or the fallback and keep the citation ID.",
          ],
          [
            'function App(){\n  return <Citation source={{id:"N2"}}/>;\n}',
            "Preview",
            "The initial sample has no title property.",
          ],
        ],
        output: "Untitled [N2]",
        compare: [
          'function Citation({source}){\n  const name = (source.title || "").trim();\n  return <span>{name || "Untitled"} [{source.id}]</span>;\n}\nfunction App(){\n  return <Citation source={{id:"N2",title:"Guide"}}/>;\n}',
          "Guide [N2]",
          "A valid title appears instead of the fallback.",
        ],
        tryIt:
          "Add a title made entirely of spaces. Then use a real title with extra spaces. Verify both cases keep the same ID.",
        tip: "Keep source labels stable while editing other parts of a response.",
        trap: "An absent title is different from an absent source. A missing source cannot justify an invented citation.",
        prediction: [
          'The source has id C7 and title "   ".',
          "What full label should the example show?",
          "Untitled [C7]",
        ],
        starter:
          'function Citation({source}){\n  return <span>{source.title} [{source.id}]</span>;\n}\nfunction App(){return <Citation source={{id:"A"}}/>;}',
        change:
          "Repair Citation({source}) so missing, blank or whitespace-only titles display Source unavailable. Trim valid titles and show a space followed by the ID in brackets. Only this component needs editing.",
        hint: 'Use (source.title || "").trim() before applying the final fallback.',
        lab: {
          kind: "react",
          cases: [
            {
              before: "",
              want: "Source unavailable [A]",
              after:
                'flushSync(()=>root.render(React.createElement(Citation,{source:{"id":"A"}})));return text(one("#app"))',
            },
            {
              before: "",
              want: "Help [B]",
              after:
                'flushSync(()=>root.render(React.createElement(Citation,{source:{"id":"B","title":"  Help  "}})));return text(one("#app"))',
            },
            {
              before: "",
              want: "Source unavailable [C]",
              after:
                'flushSync(()=>root.render(React.createElement(Citation,{source:{"id":"C","title":" "}})));return text(one("#app"))',
            },
            {
              before: "",
              want: "Source unavailable [D]",
              after:
                'flushSync(()=>root.render(React.createElement(Citation,{source:{"id":"D","title":null}})));return text(one("#app"))',
            },
          ],
          observe: 'return text(one("#app"))',
          support:
            "The preview runs the proposed JSX update directly. Use the saved diff to practice a bounded editor change.",
        },
        needs: ["cursor-scope", "props", "text-match"],
      },
    ],
  },
  {
    chapter: "Delegate a fix to Codex and verify it",
    lessons: [
      panel({
        key: "codex-request",
        tool: "codex",
        title: "Give a coding agent a reproducible bug",
        goal: "Specify the isolated branch, file scope and failing example.",
        idea: "A useful coding task gives Codex a way to see the defect and a way to prove the repair. Start with a small input that produces the wrong output. Name the files involved, describe the expected output and check the resulting code changes and test results before accepting them.",
        why: "A coding agent needs a reproducible failure and a clear finish line. The supplied test branch contains a list with repeated source IDs. The command npm test runs the citation suite. Ask for a small fix and a regression test. Review the result independently.",
        fields: [
          [
            "Workspace",
            "Use a disposable branch so the training change can be compared with the original.",
            ["main", "fix/citations"],
          ],
          [
            "Scope",
            "Limit the change to deduplicating links and verifying the result.",
            ["links.js and links.test.js", "Whole project", "links.js only"],
          ],
          [
            "Bug example",
            "A repeated ID distinguishes the defect from a working case.",
            ["A,B → A,B", "A,B,A → A,B", "A → A"],
          ],
          [
            "Verification",
            "Use an executable test and read the actual changes.",
            ["Trust the summary", "npm test and review diff"],
          ],
        ],
        demo: [
          "fix/citations",
          "links.js and links.test.js",
          "A,B → A,B",
          "Trust the summary",
        ],
        compare: [
          2,
          "A,B,A → A,B",
          "The repeated ID now exercises the reported bug. A summary alone still leaves the patch unverified. Run the tests and inspect the diff next.",
        ],
        practice:
          "Give the task only one file and compare what would be missing. Then add test scope and a repeated ID. Check which action verifies the final changes.",
        tip: "Keep the original failing input when reviewing an agent’s repair.",
        trap: "A confident report from an agent cannot replace an independent test run.",
        predict: [
          [
            "fix/citations",
            "links.js and links.test.js",
            "A → A",
            "npm test and review diff",
          ],
          "Is the repeated-ID bug reproduced or missed?",
          "missed",
        ],
        change:
          "Configure a limited Codex task on the training branch. Reproduce a duplicate, permit the implementation and its test, and require a test run plus diff review.",
        start: ["main", "Whole project", "A,B → A,B", "Trust the summary"],
        hint: "Use fix/citations, the implementation and its test. Show a repeated ID and request independent verification.",
        expected: ["Bug reproduced · patch and regression test · reviewed"],
        needs: ["cursor-citation", "git-branch", "jest-suite"],
        context:
          "This task builder uses fixed Codex scenarios. It never connects to a repository or starts an agent.",
        run: ([branch, scope, example, check]) => {
          if (branch === "main") return "Use the training branch";
          if (scope !== "links.js and links.test.js")
            return "Check edit scope and test file";
          if (!example.startsWith("A,B,A")) return "Bug missed";
          if (check.startsWith("Trust")) return "Unverified result";
          return "Bug reproduced · patch and regression test · reviewed";
        },
      }),
      {
        key: "codex-links",
        tool: "codex",
        title: "Verify a duplicate-link repair",
        goal: "Preserve first appearances while removing repeated source IDs.",
        idea: "Several passages can point to the same page even if their titles differ. To list sources once each, decide which field identifies a page. A JavaScript `Set` keeps only the first occurrence of each value and remembers insertion order. Converting it back to an array preserves that order.",
        why: "The reviewed bug came from rendering one link for every passage. Several passages can belong to the same source. A Set preserves the order in which distinct values were first inserted. Spread it into an array to return a list the UI can use.",
        parts: [
          [
            "function links(passages){\n",
            "Input",
            "Each passage contains a source ID. The same source may support several parts of the reply.",
          ],
          [
            "  const ids = passages.map(p=>p.source);\n",
            "Extract",
            "Use the stable source ID, even if titles happen to match.",
          ],
          [
            "  return [...new Set(ids)];\n}\n",
            "Deduplicate",
            "A Set collapses repeated IDs and spread creates a new array.",
          ],
          [
            'const rows=[{source:"N"},{source:"M"},{source:"N"}];\nconsole.log(links(rows).join(","));',
            "Reproduce",
            "The original version printed N,M,N. The revised one keeps the first N only.",
          ],
        ],
        output: "N,M",
        compare: [
          'function links(passages){\n  const ids = passages.map(p=>p.source);\n  return ids;\n}\nconst rows=[{source:"N"},{source:"M"},{source:"N"}];\nconsole.log(links(rows).join(","));',
          "N,M,N",
          "The unchanged mapping returns one ID per passage. The repeated source is visible again.",
        ],
        tryIt:
          "Run the original version on all-distinct sources. Then repeat one ID and try an empty list. See which test distinguishes the versions.",
        tip: "Keep the automated example that exposes the original fault. Inspect whether the fix changes order or mutates input.",
        trap: "Deduplicating titles can accidentally merge different sources with the same title.",
        prediction: [
          "IDs arrive as C, C, B, A, B.",
          "Enter the retained IDs separated by commas.",
          "C,B,A",
          "C, B, A",
        ],
        starter: "function uniqueLinks(rows){\n  return rows.map(r=>r.url);\n}",
        change:
          "Correct uniqueLinks(rows) to return distinct url values in first appearance order. A URL can recur under a different title. Keep distinct URLs even when titles match. Handle an empty list.",
        hint: "Map to URLs first. A Set handles repeat entries. Convert the result back to an array.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const rows=[{"url":"/a","title":"Guide"},{"url":"/b","title":"Guide"},{"url":"/a","title":"More"}];',
              want: '["/a","/b"]',
              after: "console.log(JSON.stringify(uniqueLinks(rows)));",
            },
            {
              before:
                'const rows=[{"url":"/z","title":"Guide"},{"url":"/y","title":"Guide"},{"url":"/x","title":"More"}];',
              want: '["/z","/y","/x"]',
              after: "console.log(JSON.stringify(uniqueLinks(rows)));",
            },
            {
              before: "const rows=[];",
              want: "[]",
              after: "console.log(JSON.stringify(uniqueLinks(rows)));",
            },
            {
              before:
                'const rows=[{"url":"/k","title":"Guide"},{"url":"/k","title":"Guide"},{"url":"/k","title":"More"}];',
              want: '["/k"]',
              after: "console.log(JSON.stringify(uniqueLinks(rows)));",
            },
          ],
          support:
            "Inspect this captured patch and run it independently. The subsequent lab checks whether a regression test can expose the defect.",
        },
        needs: ["codex-request", "ws-once", "chat-alert"],
      },
      {
        key: "codex-regression",
        tool: "codex",
        title: "Keep the test that proves the fix",
        goal: "Write a regression test that fails before the repair and passes after it.",
        idea: "A regression test captures a bug in a small example so you can tell if it returns. A repeated link right beside its first copy catches some mistakes. Putting a different link between the copies tests whether the repair remembers every link it has already seen.",
        why: "Run the same test against two versions. Here links accepts a list of IDs directly. join produces a string for the toBe comparison. A meaningful regression example includes a repeat that is separated by another ID, so it catches code that removes only neighboring duplicates.",
        parts: [
          [
            'test("Links",()=>{\n',
            "Name",
            "This local test harness uses the test and expect operations practiced in Jest.",
          ],
          [
            '  const ids=links(["A","A"]);\n',
            "Case",
            "Two adjacent IDs exercise the simplest duplicate behavior.",
          ],
          [
            '  expect(ids.join(",")).toBe("A");\n});',
            "Verify",
            "Check the actual retained value rather than the length alone.",
          ],
        ],
        output: "PASS Links",
        compare: [
          'test("Links",()=>{\n  const ids=links(["A","A"]);\n  expect(ids.join(",")).toBe("A,A");\n});',
          "FAIL Links",
          "The correct implementation removes the repeat. A test that expects the original duplicate fails.",
        ],
        tryIt:
          "Change the list to A,B,A and adjust the expectation. Then try a list with only unique IDs. Which input catches a change that removes adjacent repeats only?",
        tip: "Run the test on the old implementation at least once to establish that it detects the issue.",
        trap: "A test of one distinct link will happily pass on the broken function.",
        prediction: [
          'A buggy links function returns its input. A test checks links(["A","B","A"]).join(",") against "A,B".',
          "Does the check PASS or FAIL?",
          "FAIL",
        ],
        starter:
          'test("Links",()=>{\n  expect(links(["A"]).join(",")).toBe("A");\n});',
        change:
          "Keep the test title Links. Write a case that passes when links preserves first occurrences, but fails on the original and on a patch that handles only adjacent duplicates.",
        hint: "Include two different IDs and repeat the first at the end. Assert the ordered, comma-separated result.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const links=ids=>[...new Set(ids)];\nconst test=(name,fn)=>{try{fn();console.log("PASS",name)}catch{console.log("FAIL",name)}};\nconst expect=value=>({toBe:x=>{if(value!==x)throw Error("Mismatch")}});',
              want: "PASS Links",
            },
            {
              before:
                'const links=ids=>ids;\nconst test=(name,fn)=>{try{fn();console.log("PASS",name)}catch{console.log("FAIL",name)}};\nconst expect=value=>({toBe:x=>{if(value!==x)throw Error("Mismatch")}});',
              want: "FAIL Links",
            },
            {
              before:
                'const links=ids=>ids.filter((x,i)=>x!==ids[i-1]);\nconst test=(name,fn)=>{try{fn();console.log("PASS",name)}catch{console.log("FAIL",name)}};\nconst expect=value=>({toBe:x=>{if(value!==x)throw Error("Mismatch")}});',
              want: "FAIL Links",
            },
          ],
          setup:
            'const links=ids=>[...new Set(ids)];\nconst test=(name,fn)=>{try{fn();console.log("PASS",name)}catch{console.log("FAIL",name)}};\nconst expect=value=>({toBe:x=>{if(value!==x)throw Error("Mismatch")}});',
          support:
            "The browser runs the test with a small Jest-style harness against all three implementations.",
        },
        needs: ["codex-links", "jest-test"],
      },
    ],
  },
  {
    chapter: "Trace an unfamiliar project with Claude Code",
    lessons: [
      panel({
        key: "claude-trace",
        tool: "claude",
        title: "Verify a read-only walkthrough",
        goal: "Follow a request from the entry point to the source of its data.",
        idea: "A call trace follows one request through the functions that handle it. When Claude explains unfamiliar code, start at the entry point and check which function it calls next. Follow each import to its file. That gives you a path you can verify while leaving the program unchanged.",
        why: "Use a read-only investigation to check a proposed explanation. The training repository has three files. route.js calls answer(id) from reply.js. reply.js calls find(id) from store.js. store.js reads the notes. A useful walkthrough follows actual calls and leaves no changes.",
        fields: [
          [
            "Request",
            "Ask Claude Code to trace calls without changing files. Review a proposal before allowing edits in a later task.",
            ["Explain only", "Apply a fix"],
          ],
          [
            "Entry point",
            "The question starts at the request handler. This is where the ID first arrives.",
            ["route.js", "reply.js", "store.js"],
          ],
          [
            "Trace",
            "List the filenames in call order from the selected entry point, separated by >. Do not include files absent from the repository.",
          ],
          [
            "Working tree",
            "Compare the tree before and after the investigation. A read-only task should introduce no changes.",
            ["Clean", "Modified"],
          ],
        ],
        demo: ["Explain only", "reply.js", "reply.js > store.js", "Clean"],
        compare: [
          2,
          "reply.js > search.js",
          "The claimed search.js file does not exist. Check the imports before relying on the summary.",
        ],
        practice:
          "Start at route.js and follow answer, then find. Try skipping the middle file. Inspect what a changed working tree would mean.",
        tip: "Ask for filenames and functions you can inspect yourself.",
        trap: "A plausible filename in an agent explanation might be missing from the actual project.",
        predict: [
          ["Explain only", "store.js", "store.js", "Clean"],
          "Which filename contains the final data lookup?",
          "store.js",
        ],
        change:
          "Verify a read-only trace from the request handler through answer to find. Enter all three real filenames with > between them. Leave the working tree unchanged.",
        start: ["Apply a fix", "route.js", "route.js > search.js", "Modified"],
        hint: "Start in route.js. The answer function lives in reply.js and delegates to the data module.",
        expected: ["route.js → reply.js → store.js · clean"],
        needs: ["codex-regression", "git-commit"],
        context:
          "Read the sample repository map and verify the captured explanation. This local exercise does not start Claude Code.",
        run: ([task, file, trace, tree]) => {
          if (task !== "Explain only" || tree !== "Clean")
            return "Read-only check failed";
          const files = ["route.js", "reply.js", "store.js"];
          const actual = trace.split(">").map((t) => t.trim());
          if (actual.some((f) => !files.includes(f)))
            return "File missing from repository";
          if (actual.join() !== files.slice(files.indexOf(file)).join())
            return "Check the next call";
          return actual.join(" → ") + " · clean";
        },
      }),
      {
        key: "claude-proof",
        tool: "claude",
        title: "Verify the reported missing-source path",
        goal: "Reproduce a claim without modifying the application.",
        idea: "A program can record the files it visits as it runs. This record is a trace. Here the supplied functions add their filenames to a list during a lookup. Running the lookup once gives you two useful pieces of evidence, the path the request followed and the answer it returned.",
        why: "A read-only walkthrough suggests the request returns a missing-source message in reply.js. Check the claim by calling the entry point with a missing ID. The supplied functions record every visited file in path. A direct call to find would skip the handler you are investigating.",
        parts: [
          [
            'const result=handle("1");\n',
            "Reproduce",
            "Pass the ID through the normal entry point. One is a known question.",
          ],
          [
            'console.log(path.join(" → "));\n',
            "Trace",
            "Read the visited files in call order.",
          ],
          [
            "console.log(result);",
            "Result",
            "Compare the actual response with the reported explanation.",
          ],
        ],
        output: "route.js → reply.js → store.js\nHours",
        compare: [
          'const result=handle("9");\nconsole.log(path.join(" → "));\nconsole.log(result);',
          "route.js → reply.js → store.js\nNo evidence",
          "The missing request visits the same files. reply.js chooses a fallback after the store returns null.",
        ],
        tryIt:
          "Call answer directly, then find directly. Compare the recorded path for each. Return to handle and verify the response for a missing ID.",
        tip: "Preserve any existing work when checking for changes. Compare before and after instead of assuming an empty repository.",
        trap: "Testing the data lookup alone misses the code that turns null into a user message.",
        prediction: [
          'find("9") returns null and reply.js supplies "No evidence".',
          "Which file chooses the fallback?",
          "reply.js",
        ],
        starter: "function inspect(id){\n  return find(id);\n}",
        change:
          "Write inspect(id) to call handle once, then return the visited filenames joined by >, one space and the actual result. Keep the supplied functions untouched.",
        hint: 'Store handle(id) before reading path so the trace has been populated. Use path.join(">") for the prefix.',
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const path=[];\nfunction find(id){path.push("store.js");return id==="1"?"Hours":null}\nfunction answer(id){path.push("reply.js");return find(id)||"No evidence"}\nfunction handle(id){path.push("route.js");return answer(id)}',
              want: "route.js>reply.js>store.js Hours",
              after: 'console.log(inspect("1"));',
            },
            {
              before:
                'const path=[];\nfunction find(id){path.push("store.js");return id==="1"?"Hours":null}\nfunction answer(id){path.push("reply.js");return find(id)||"No evidence"}\nfunction handle(id){path.push("route.js");return answer(id)}',
              want: "route.js>reply.js>store.js No evidence",
              after: 'console.log(inspect("9"));',
            },
            {
              before:
                'const path=[];\nfunction find(id){path.push("store.js");return id==="1"?"Guide":null}\nfunction answer(id){path.push("reply.js");return find(id)||"No evidence"}\nfunction handle(id){path.push("route.js");return answer(id)}',
              want: "route.js>reply.js>store.js Guide",
              after: 'console.log(inspect("1"));',
            },
          ],
          setup:
            'const path=[];\nfunction find(id){path.push("store.js");return id==="1"?"Hours":null}\nfunction answer(id){path.push("reply.js");return find(id)||"No evidence"}\nfunction handle(id){path.push("route.js");return answer(id)}',
          support:
            "This is a local trace fixture. Your code is a probe that calls the supplied entry point.",
        },
        needs: ["claude-trace", "js-function"],
      },
    ],
  },
  {
    chapter: "Turn a Lovable prototype into a tested interface",
    lessons: [
      panel({
        key: "lovable-brief",
        tool: "lovable",
        title: "Specify the interface states",
        goal: "Describe how a prototype should behave while waiting, when supported and when empty.",
        idea: "A prototype needs to show what happens before and after a search. A clear Lovable brief names what the visitor sees while waiting, what happens when nothing matches and where a citation appears when a source is found. Each state gives you a specific screen to check in the preview.",
        why: "A prototype brief should say what changes when an action succeeds, fails or takes time. The rehearsal uses sample data. Provide exact screen labels for loading and missing evidence. A source link appears only with a supported answer.",
        fields: [
          ["Waiting label", "Show a message while the lookup is unfinished."],
          [
            "Empty label",
            "Tell the user when the sources do not answer the question.",
          ],
          [
            "When to show a source",
            "Show a citation only if an actual document supports the displayed answer.",
            ["Always", "Supported only", "Never"],
          ],
          [
            "Sample state",
            "Use fixture data to preview each state before reusing a proposed change.",
            ["Loading", "Supported", "Missing"],
          ],
        ],
        demo: ["Looking up", "No evidence", "Supported only", "Supported"],
        compare: [
          3,
          "Missing",
          "Without evidence, the sample citation disappears and the empty message replaces the answer.",
        ],
        practice:
          "Preview all three states. Turn on Always for citations. Check which states now contain a source link without an answer.",
        tip: "Use fictional sample notes while prototyping. Inspect the generated implementation before using any real data.",
        trap: "A prototype that looks correct only with the best sample can mislead people when a lookup is empty.",
        predict: [
          ["Searching", "No evidence", "Supported only", "Loading"],
          "Which message appears before the response?",
          "Searching",
        ],
        change:
          "Specify a prototype that shows Searching while loading, No source found when missing and a citation only for a supported answer. Start with the missing example. The lab then checks the other two states.",
        start: ["Loading", "Blank", "Always", "Supported"],
        hint: "Set both exact labels and restrict the source link to the supported state.",
        expected: [
          "No source found · no citation",
          "Searching · no citation",
          "Hours 9–5 · [S1]",
        ],
        needs: ["claude-proof", "figma-component"],
        context:
          "Review fixed Lovable-style preview states here. No live generation or publishing takes place.",
        run: ([wait, missing, rule, choice], k) => {
          const state = k === 1 ? "Loading" : k === 2 ? "Supported" : choice;
          const label =
            state === "Loading"
              ? wait
              : state === "Missing"
                ? missing
                : "Hours 9–5";
          return (
            label +
            " · " +
            (rule === "Always" ||
            (rule === "Supported only" && state === "Supported")
              ? "[S1]"
              : "no citation")
          );
        },
      }),
      {
        key: "lovable-states",
        tool: "lovable",
        title: "Check the generated preview",
        goal: "Render each supported state with the same test data.",
        idea: "A React component chooses what to display from the information it receives. While a lookup is running, an earlier answer may still be present. Check the loading state first. Once the request finishes, the presence of a source tells you whether to draw an answer or an empty result.",
        why: "A generated interface can have a hard-coded happy path. Test the component with props for each state. Check loading before an empty result so the screen does not say there is no evidence while the request is still running.",
        parts: [
          [
            "function Reply({loading,source}){\n",
            "Inputs",
            "The parent screen supplies loading and a matching note or null.",
          ],
          [
            "  if(loading)return <p>Searching</p>;\n",
            "Wait",
            "Do not display an old answer while a new lookup is loading.",
          ],
          [
            "  if(!source)return <p>No source found</p>;\n",
            "Missing",
            "An empty result has no citation.",
          ],
          [
            "  return <p>{source.text} <cite>{source.id}</cite></p>;\n}\n",
            "Supported",
            "Render the actual note and a citation element.",
          ],
          [
            'function App(){return <Reply loading={false} source={{text:"Open",id:"S1"}}/>;}',
            "Fixture",
            "This state has one visible source.",
          ],
        ],
        output: "Open S1",
        compare: [
          'function Reply({loading,source}){\n  if(loading)return <p>Searching</p>;\n  if(!source)return <p>No source found</p>;\n  return <p>{source.text} <cite>{source.id}</cite></p>;\n}\nfunction App(){return <Reply loading={true} source={{text:"Open",id:"S1"}}/>;}',
          "Searching",
          "The waiting state takes priority even if an old source still exists.",
        ],
        tryIt:
          "Set source to null. Test that both loading true and false show the intended states. Try another source ID and check the label.",
        tip: "Exercise realistic failure states before copying a generated component into your app.",
        trap: "Leaving a static sample link under a missing response makes the screen look supported.",
        prediction: [
          "loading is false and source is null.",
          "Which message should appear?",
          "No source found",
        ],
        starter:
          "function Reply({loading,source}){\n  return <p>Example <cite>S1</cite></p>;\n}\nfunction App(){return <Reply loading={false} source={null}/>;}",
        change:
          "Fix Reply({loading,source}). Show Looking up while loading and No evidence on a missing result. Otherwise render source.text followed by a space and source.id in a cite element. Do not show a citation in the other states.",
        hint: "Return early for loading and missing data. Create the cite only when a source exists.",
        lab: {
          kind: "react",
          cases: [
            {
              before: "",
              want: "Looking up|0",
              after:
                'flushSync(()=>root.render(React.createElement(Reply,{"loading":true,"source":{"id":"S0","text":"Old"}})));return text(one("#app"))+"|"+all("cite").length',
            },
            {
              before: "",
              want: "No evidence|0",
              after:
                'flushSync(()=>root.render(React.createElement(Reply,{"loading":false,"source":null})));return text(one("#app"))+"|"+all("cite").length',
            },
            {
              before: "",
              want: "Open H1|1",
              after:
                'flushSync(()=>root.render(React.createElement(Reply,{"loading":false,"source":{"id":"H1","text":"Open"}})));return text(one("#app"))+"|"+all("cite").length',
            },
            {
              before: "",
              want: "West P7|1",
              after:
                'flushSync(()=>root.render(React.createElement(Reply,{"loading":false,"source":{"id":"P7","text":"West"}})));return text(one("#app"))+"|"+all("cite").length',
            },
          ],
          observe: 'return text(one("#app"))',
          support:
            "A captured prototype is represented as JSX. The challenge checks both displayed text and the number of citation elements.",
        },
        needs: ["lovable-brief", "cursor-citation"],
      },
    ],
  },
];
