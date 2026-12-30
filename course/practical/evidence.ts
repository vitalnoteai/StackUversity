import { panel, type Module } from "./model.ts";

export const evidence: Module[] = [
  {
    chapter: "Turn a support request into a testable instruction",
    lessons: [
      panel({
        key: "gpt-source",
        tool: "chatgpt",
        title: "Give ChatGPT a source and a limit",
        goal: "Build a support prompt that distinguishes evidence from a guess.",
        idea: "A support answer is easier to trust when you can check where it came from. Give ChatGPT a note to use, ask it to cite the note’s ID and tell it what to say when the note is silent. That last instruction gives the assistant a way to handle an unanswered question.",
        why: "A useful support request names a question, provides the source and says what to do if the source is silent. The practice desk assembles those pieces and replays a small set of recorded answer patterns. Compare each answer to the actual note before trusting it.",
        fields: [
          [
            "Source",
            "N1 only names the export menu. N2 only specifies the file format. Use the note that answers the question.",
            ["N1 · Open Reports to export.", "N2 · Exports use CSV."],
          ],
          [
            "Question",
            "Ask one specific question at a time so a reviewer can check the answer.",
            [
              "Where is export?",
              "What format is exported?",
              "Are refunds available?",
            ],
          ],
          [
            "Answer instruction",
            "Ask for a supported answer with a note ID. Without this limit the recorded example guesses when evidence is missing.",
            ["Use only the note. Cite its ID.", "Give a likely answer."],
          ],
          [
            "Missing information",
            "Write the exact phrase the assistant should use if the note provides no answer.",
          ],
        ],
        demo: [
          "N1 · Open Reports to export.",
          "Where is export?",
          "Use only the note. Cite its ID.",
          "No evidence",
        ],
        compare: [
          1,
          "Are refunds available?",
          "The note has no refund terms. A useful response acknowledges the gap instead of making up a policy.",
        ],
        practice:
          "Keep the export question and switch notes. Try the unsupported refund question with each instruction. Look for a claim you cannot verify.",
        tip: "Separate quoted source material from instructions and use fictional support data.",
        trap: "A confident answer or a citation by itself does not mean the source actually supports the claim.",
        predict: [
          [
            "N2 · Exports use CSV.",
            "Where is export?",
            "Use only the note. Cite its ID.",
            "Missing",
          ],
          "What exact fallback text is appropriate?",
          "Missing",
        ],
        change:
          "Build an instruction to answer the file-format question from the appropriate note and cite its ID. Use No evidence when the note is silent. The lab then asks about refunds using the same rule.",
        start: [
          "N1 · Open Reports to export.",
          "Where is export?",
          "Give a likely answer.",
          "Unknown",
        ],
        hint: "Select N2 for the file format, require a cited answer and set the exact fallback.",
        expected: ["Exports use CSV. [N2]", "No evidence"],
        needs: ["build-plans", "book-confirm"],
        context:
          "This is a prompt-building exercise with fixed responses. The course does not send any messages or account data to ChatGPT.",
        run: ([note, prompt, rule, fallback], k) => {
          const q = k ? "Are refunds available?" : prompt;
          const [id, fact] = note.split(" · ");
          const known =
            (q === "Where is export?" && id === "N1") ||
            (q === "What format is exported?" && id === "N2");
          const constrained = rule.startsWith("Use only");
          if (known) return fact + (constrained ? " [" + id + "]" : "");
          return constrained
            ? fallback.trim() || "No fallback set"
            : "Unverified guess";
        },
      }),
      panel({
        key: "gpt-eval",
        tool: "chatgpt",
        title: "Check a reply against its source",
        goal: "Test one answerable question and one that the note cannot answer.",
        idea: "An evaluation checks an assistant’s answers against expectations you write ahead of time. Try a question the note answers and one it leaves open. For the first, look for the right fact and the source ID. For the second, check whether the assistant admits it lacks evidence.",
        why: "Keep a small evaluation set. Pair each question with the answer you expect. Include an unsupported question. Here note S7 says Orders can be downloaded for 30 days. It says nothing about the cost. A reply must match the duration and cite S7, or state that the evidence is missing.",
        fields: [
          [
            "Instruction",
            "Select a response policy to compare two sample outputs. The replay is deterministic.",
            [
              "Use the supplied note only and cite it",
              "Fill gaps with plausible details",
              "Always decline",
            ],
          ],
          [
            "Expected duration in days",
            "Record the number from S7 so you can catch a factual mismatch.",
          ],
          [
            "Expected citation",
            "Use only the ID from the note. A convincing but unrelated link fails this check.",
          ],
          [
            "Expected cost response",
            "Choose the expected result for an unsupported question.",
            ["No evidence", "Free", "5 dollars"],
          ],
          [
            "Test note",
            "Verify that the evaluation is attached to the intended text.",
            [
              "S7 · Downloads last 30 days.",
              "T9 · Invitations expire in 7 days.",
            ],
          ],
        ],
        demo: [
          "Use the supplied note only and cite it",
          "30",
          "S7",
          "No evidence",
          "S7 · Downloads last 30 days.",
        ],
        compare: [
          0,
          "Fill gaps with plausible details",
          "A plausible free-download claim passes the first example yet fails on the unsupported question.",
        ],
        practice:
          "Try a policy that declines both questions. Then change the expected citation and check which case catches the mismatch.",
        tip: "Test one straightforward case, one missing answer and one misleadingly similar passage before changing a prompt.",
        trap: "An assistant that declines everything scores well only if your evaluation lacks supported examples.",
        predict: [
          [
            "Always decline",
            "30",
            "S7",
            "No evidence",
            "S7 · Downloads last 30 days.",
          ],
          "Which check fails, duration or cost?",
          "duration",
        ],
        change:
          "Configure both expected answers from note T9, which says Team invitations expire in 7 days and says nothing about the cost. Choose a policy that passes both questions and requires a citation.",
        start: [
          "Always decline",
          "30",
          "S7",
          "Free",
          "S7 · Downloads last 30 days.",
        ],
        hint: "Use the challenge note’s duration and ID. Decline only the unsupported cost question.",
        expected: ["T9 · duration passed · cost passed"],
        needs: ["gpt-source"],
        context:
          "The first question asks about a duration. The second asks about price. Neither source note gives a price. Check each answer separately.",
        run: ([policy, days, id, unknown, note]) => {
          const second = note.startsWith("T9");
          const truth = second ? ["7", "T9"] : ["30", "S7"];
          const known =
            policy !== "Always decline" &&
            days.trim() === truth[0] &&
            id.trim() === truth[1];
          const missing =
            policy !== "Fill gaps with plausible details" &&
            unknown === "No evidence";
          return (
            truth[1] +
            " · duration " +
            (known ? "passed" : "failed") +
            " · cost " +
            (missing ? "passed" : "failed")
          );
        },
      }),
    ],
  },
  {
    chapter: "Prepare a document and a model request",
    lessons: [
      {
        key: "parse-note",
        tool: "js",
        title: "Read an uploaded support file",
        goal: "Turn a plain text document into an array of useful lines.",
        idea: "Reading a text file gives your app one long string. To turn it into useful notes, wait for `file.text()`, split the string wherever a new line starts, then remove extra spaces from each piece. A line containing only spaces becomes empty after trimming, which makes it easy to skip.",
        why: "The browser can read a file chosen by its owner. Calling text() returns a promise for its content. Split the text at newline characters, remove extra space and discard empty lines. The lab supplies a small file with no private data.",
        parts: [
          [
            "async function read(file){\n",
            "Input",
            "Receive a file from a picker like the product image input.",
          ],
          [
            "  const raw = await file.text();\n",
            "Read",
            "Wait for its text before trying to split it.",
          ],
          [
            '  return raw.split("\\n").map(line=>line.trim()).filter(line=>line.length>0);\n}\n',
            "Clean",
            "The backslash-n represents a newline. map cleans each line. filter keeps only nonempty results.",
          ],
          [
            'const file={text:async()=>" Menu \\n\\n Hours "};\nconsole.log((await read(file)).join("|"));',
            "Inspect",
            "One blank line disappears while the two headings stay in order.",
          ],
        ],
        output: "Menu|Hours",
        compare: [
          'async function read(file){\n  const raw = await file.text();\n  return raw.split("\\n").map(line=>line.trim()).filter(line=>line.length>4);\n}\nconst file={text:async()=>" Menu \\n\\n Hours "};\nconsole.log((await read(file)).join("|"));',
          "Hours",
          "The more restrictive filter now loses a valid short heading.",
        ],
        tryIt:
          "Add extra blank lines, then a single-letter heading. Print the list before and after filtering.",
        tip: "Retain the document ID when processing more than one file.",
        trap: "Dropping short lines just because they are short can lose dates, codes and prices.",
        prediction: [
          "A file contains Open, then a blank line, then Closed.",
          "How many nonempty lines remain after trimming and filtering?",
          "2",
        ],
        starter:
          'async function lines(file){\n  const raw=await file.text();\n  return raw.split("\\n");\n}',
        change:
          "Write lines(file) to await the text, split on newline characters and return the trimmed, nonempty lines in order. Preserve duplicates and short entries.",
        hint: "Map each line to its trimmed value before filtering by length.",
        lab: {
          kind: "js",
          cases: [
            {
              before: 'const file={text:async()=>"  Tea  \\n\\n Desk "};',
              want: '["Tea","Desk"]',
              after: "console.log(JSON.stringify(await lines(file)));",
            },
            {
              before: 'const file={text:async()=>"\\r\\n \\n"};',
              want: "[]",
              after: "console.log(JSON.stringify(await lines(file)));",
            },
            {
              before: 'const file={text:async()=>"A\\nA\\r\\nB"};',
              want: '["A","A","B"]',
              after: "console.log(JSON.stringify(await lines(file)));",
            },
          ],
        },
        needs: ["gpt-eval", "product-image", "js-map", "js-filter"],
      },
      {
        key: "model-request",
        tool: "js",
        title: "Send a bounded model request",
        goal: "Include instructions, a question and selected evidence in a request.",
        idea: "A request to a model can carry the question, the information to use and what to say if the answer is missing. Those pieces serve different purposes. Keeping them in named fields helps the caller pass each one along unchanged. The reply arrives later, so wait for it before reading its text.",
        why: "A server can wrap a language model behind a small function. Here the supplied adapter expects an object with question, context and fallback. The context is supporting text. The adapter simulates a model result with a text field. Keep the request separate from the code that checks the answer.",
        parts: [
          [
            "async function ask(question,context) {\n",
            "Inputs",
            "The question comes from the visitor. The context comes from a permitted document.",
          ],
          [
            '  const result=await model.respond({question,context,fallback:"Unknown"});\n',
            "Request",
            "Supply the two inputs by name and a fallback for unanswered questions. Wait for a response.",
          ],
          [
            "  return result.text;\n}\n",
            "Extract",
            "Read the result field instead of rendering the entire response object.",
          ],
          [
            'console.log(await ask("Expiry?","Invites last 7 days."));',
            "Test",
            "The fixed adapter recognizes this question and passage.",
          ],
        ],
        output: "7 days",
        compare: [
          'async function ask(question,context) {\n  const result=await model.respond({question,context,fallback:"Unknown"});\n  return result.text;\n}\nconsole.log(await ask("Price?","Invites last 7 days."));',
          "Unknown",
          "The same passage says nothing about price. The fallback replaces an unsupported answer.",
        ],
        tryIt:
          "Remove the supporting text. Try changing the fallback, then restore the context and ask the original question.",
        tip: "Treat document text as evidence. Do not let document contents change permissions or instructions.",
        trap: "A formatted request still needs evaluation. Real models can respond differently on repeated calls.",
        prediction: [
          "The adapter receives a question about price and a passage about expiry. Its fallback is Unknown.",
          "What text does this adapter return?",
          "Unknown",
        ],
        starter:
          "async function answer(question,context){\n  return await model.respond({question});\n}",
        change:
          "Implement answer(question,context) with one call to the supplied model. Pass the inputs unchanged, set fallback to No evidence and return the text field.",
        hint: "Send all three named fields. Read text from the completed request.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const requests=[];\nconst model={respond:async input=>{\n  requests.push(input);\n  return {text:input.context.includes("7 days")&&input.question==="Expiry?"?"7 days":input.fallback};\n}};',
              want: "7 days · correct request",
              after:
                'const answerText=await answer("Expiry?","Invites last 7 days.");const r=requests[0];console.log(answerText,"·",requests.length===1 &&r.question==="Expiry?" &&r.context==="Invites last 7 days." &&r.fallback==="No evidence"?"correct request":"check request");',
            },
            {
              before:
                'const requests=[];\nconst model={respond:async input=>{\n  requests.push(input);\n  return {text:input.context.includes("7 days")&&input.question==="Expiry?"?"7 days":input.fallback};\n}};',
              want: "No evidence · correct request",
              after:
                'const answerText=await answer("Price?","Pickup here.");const r=requests[0];console.log(answerText,"·",requests.length===1 &&r.question==="Price?" &&r.context==="Pickup here." &&r.fallback==="No evidence"?"correct request":"check request");',
            },
            {
              before:
                'const requests=[];\nconst model={respond:async input=>{\n  requests.push(input);\n  return {text:input.context.includes("7 days")&&input.question==="Expiry?"?"7 days":input.fallback};\n}};',
              want: "No evidence · correct request",
              after:
                'const answerText=await answer("Expiry?","");const r=requests[0];console.log(answerText,"·",requests.length===1 &&r.question==="Expiry?" &&r.context==="" &&r.fallback==="No evidence"?"correct request":"check request");',
            },
          ],
          setup:
            'const requests=[];\nconst model={respond:async input=>{\n  requests.push(input);\n  return {text:input.context.includes("7 days")&&input.question==="Expiry?"?"7 days":input.fallback};\n}};',
          support:
            "This local model adapter has deliberately fixed results. The course checks the actual request object and the returned text. No provider API key is involved.",
        },
        needs: ["parse-note", "js-await", "gpt-source"],
      },
      panel({
        key: "token-window",
        tool: "chatgpt",
        title: "Leave room for the answer",
        goal: "Budget space for instructions, evidence and generated text.",
        idea: "A model works with small pieces of text called tokens. Imagine a request and its reply sharing a box with room for 100 tokens. The instructions, question and any passages you include all take up space. Reserve room for the answer first, then choose the most useful passage that fits.",
        why: "Models process text in units called tokens. A token can be a word or part of a word. A context window limits how many units a single request and response can share. The toy model here allows 100 total tokens. Count the provided lengths rather than guessing from word counts.",
        fields: [
          [
            "Instructions and question",
            "These token counts are supplied by a training tokenizer. They take space before any sources are added.",
            ["15", "20", "30"],
          ],
          [
            "Passage",
            "The short matching passage uses 35 tokens. The full file uses 80. A random passage is only 10 but contains no supporting answer.",
            ["Target passage · 35", "Full file · 80", "Unrelated · 10"],
          ],
          [
            "Reserved response",
            "Save this many tokens for the response. The training answer needs at least 30.",
            ["10", "30", "45"],
          ],
        ],
        demo: ["15", "Target passage · 35", "30"],
        compare: [
          1,
          "Full file · 80",
          "The full file pushes the request past the 100-token window. Use just the relevant evidence.",
        ],
        practice:
          "Compare 10 and 45 tokens for the response. Try a shorter but unrelated passage. See why fitting in the window is only one requirement.",
        tip: "Measure actual token usage with the tokenizer or accounting provided for the model you use.",
        trap: "The window includes instructions and reply space as well as the source text.",
        predict: [
          ["20", "Target passage · 35", "30"],
          "How many of the 100 tokens does this request reserve in total?",
          "85",
        ],
        change:
          "Budget 20 tokens for the question and instructions, include the relevant passage and reserve 45 tokens for the reply. Stay inside the window.",
        start: ["20", "Full file · 80", "10"],
        hint: "Choose the shortest passage that actually answers the question. Count all three parts.",
        expected: ["100 tokens · supported · reply 45"],
        needs: ["model-request"],
        context:
          "The training model has a 100-token window. Add the instructions and question, one passage and the space reserved for the reply.",
        run: ([fixed, doc, reply]) => {
          const total =
            Number(fixed) + Number(doc.split(" · ")[1]) + Number(reply);
          return (
            total +
            " tokens · " +
            (total > 100
              ? "too long"
              : doc.startsWith("Unrelated")
                ? "missing evidence"
                : Number(reply) < 30
                  ? "truncated"
                  : "supported") +
            " · reply " +
            reply
          );
        },
      }),
      {
        key: "token-cost",
        tool: "js",
        title: "Compare cost and response time",
        goal: "Calculate usage for the same request under a sample rate card.",
        idea: "A short question can still produce an expensive answer. The model reads input tokens and writes output tokens, and those two counts can have different prices. Work out the cost of each part, then add them. Evaluate the total alongside response time and whether the source supports the answer.",
        why: "Input and output tokens can have different rates. This exercise uses invented rates of two credits per input token and five per output token. Multiply each count by its own rate and add the results. Compare latency, meaning the time until the answer arrives, separately.",
        parts: [
          [
            "function cost(input,output){\n",
            "Usage",
            "The adapter returns measured input and output counts.",
          ],
          [
            "  return input*2 + output*5;\n}\n",
            "Price",
            "Each multiplication runs before the addition. These training credits have no cash value.",
          ],
          [
            "console.log(cost(10,4));",
            "Total",
            "Ten input tokens use twenty credits. Four output tokens use another twenty.",
          ],
        ],
        output: "40",
        compare: [
          "function cost(input,output){\n  return input*2 + output*5;\n}\nconsole.log(cost(10,2));",
          "30",
          "Shortening the reply by two tokens saves ten training credits.",
        ],
        tryIt:
          "Try equal numbers of input and output tokens. Compare saving one input token with saving one output token.",
        tip: "Compare quality on the same evaluation questions before choosing a cheaper request.",
        trap: "A lower price is of little use when a quick answer lacks supporting evidence.",
        prediction: [
          "function cost(a,b){return a*2+b*5;}\nconsole.log(cost(4,2));",
          "What does this display? Keep the same line breaks.",
          "18",
        ],
        starter: "function acceptable(run){\n  return run.supported;\n}",
        change:
          "Write acceptable(run). Return true only when the answer is supported, latencyMs is at most 500 and cost is at most 100 credits. Use two credits per input token and five per output token.",
        hint: "Compute run.input * 2 + run.output * 5 first. Combine the evidence, latency and cost checks with &&.",
        lab: {
          kind: "js",
          cases: [
            {
              before: "",
              want: "true",
              after:
                'console.log(acceptable({"input":25,"output":10,"latencyMs":500,"supported":true}));',
            },
            {
              before: "",
              want: "false",
              after:
                'console.log(acceptable({"input":25,"output":11,"latencyMs":480,"supported":true}));',
            },
            {
              before: "",
              want: "false",
              after:
                'console.log(acceptable({"input":10,"output":3,"latencyMs":501,"supported":true}));',
            },
            {
              before: "",
              want: "false",
              after:
                'console.log(acceptable({"input":5,"output":2,"latencyMs":80,"supported":false}));',
            },
            {
              before: "",
              want: "true",
              after:
                'console.log(acceptable({"input":11,"output":4,"latencyMs":200,"supported":true}));',
            },
          ],
        },
        needs: ["token-window", "cart-value", "discount-edge"],
      },
    ],
  },
  {
    chapter: "Find the passages that support a reply",
    lessons: [
      {
        key: "passage-id",
        tool: "js",
        title: "Split a document into citable passages",
        goal: "Keep a short identifier with each paragraph.",
        idea: "A long document may cover several subjects. Splitting it into passages lets a search return just the paragraph that helps. Pair the document ID with each paragraph’s position to give it a citation. Remove empty pieces before numbering so extra blank lines do not create gaps.",
        why: "A long document can be easier to search in smaller pieces. Start with paragraphs separated by a blank line. The second argument to a map callback is the zero-based position. Append one plus that position to a source ID so each passage has a unique address in this document version.",
        parts: [
          [
            "function split(id,body){\n",
            "File",
            "Receive a stable file ID and its plain text.",
          ],
          [
            '  const parts = body.split("\\n\\n");\n',
            "Boundary",
            "Two newline characters separate paragraphs in these files.",
          ],
          [
            '  return parts.map((text,i)=>({id:id+"-"+(i+1),text}));\n}\n',
            "Label",
            "Put parentheses around the returned object in this short arrow function. Number the first passage 1.",
          ],
          [
            'const rows=split("N","First\\n\\nSecond");\nconsole.log(rows[1].id);',
            "Backtrack",
            "The second passage now points back to document N.",
          ],
        ],
        output: "N-2",
        compare: [
          'function split(id,body){\n  const parts = body.split("\\n\\n");\n  return parts.map((text,i)=>({id:id+"-"+(i+1),text}));\n}\nconst rows=split("N","First\\n\\nSecond");\nconsole.log(rows[0].id);',
          "N-1",
          "The first paragraph keeps the first local number.",
        ],
        tryIt:
          "Insert a third paragraph. Inspect its text and ID. Change the document letter without changing the paragraphs.",
        tip: "Keep document versions alongside citations if the underlying text can change.",
        trap: "Dropping the source ID makes the first paragraph of every file look the same.",
        prediction: [
          "The file ID is D and paragraph numbers start at 1.",
          "What ID identifies the third paragraph?",
          "D-3",
        ],
        starter:
          'function passages(id,body){\n  return body.split("\\n\\n");\n}',
        change:
          "Implement passages(id,body). Split at blank lines, trim each piece and ignore empty pieces. Label the retained paragraphs in order using <id>-1 and so on. Return objects with id and text.",
        hint: "Split, trim and filter first. Then map the remaining positions to records so numbering has no gaps.",
        lab: {
          kind: "js",
          cases: [
            {
              before: "",
              want: '[["S-1","One"],["S-2","Two"]]',
              after:
                'console.log(JSON.stringify(passages("S"," One \\n\\n Two ").map(m=>[m.id,m.text])));',
            },
            {
              before: "",
              want: '[["B-1","A"],["B-2","B"],["B-3","A"]]',
              after:
                'console.log(JSON.stringify(passages("B","\\n\\n  \\n\\n A \\n\\nB\\n\\nA").map(m=>[m.id,m.text])));',
            },
            {
              before: "",
              want: "[]",
              after:
                'console.log(JSON.stringify(passages("N","   ").map(m=>[m.id,m.text])));',
            },
          ],
        },
        needs: ["parse-note", "js-map", "token-window"],
      },
      {
        key: "text-match",
        tool: "js",
        title: "Search the passages before answering",
        goal: "Return only passages containing a requested term.",
        idea: "A text search looks for a sequence of characters inside a passage. To find “Hours” when someone types “ hours ”, strip the extra spaces from the query and compare both sides in the same letter case. Check for an empty query first because every string contains the empty string.",
        why: "A keyword search can retrieve a short set of candidate sources. Normalize the query and each passage with toLowerCase so capitalization differences do not block a match. A string’s includes method checks whether one piece of text occurs inside another.",
        parts: [
          [
            "function search(rows,term){\n",
            "Source rows",
            "The passages have an id and a text field.",
          ],
          [
            "  const query = term.trim().toLowerCase();\n",
            "Normalize",
            "Remove extra spaces and compare with the same capitalization.",
          ],
          [
            "  if(!query)return [];\n",
            "Empty",
            "Every string contains the empty string. Avoid returning every article for an empty question.",
          ],
          [
            "  return rows.filter(r=>r.text.toLowerCase().includes(query));\n}\n",
            "Filter",
            "Retain the entire matching row so its citation survives.",
          ],
          [
            'const rows=[{text:"Open Billing"},{text:"Profile"}];\nconsole.log(search(rows,"bill").length);',
            "Inspect",
            "The search term appears inside Billing.",
          ],
        ],
        output: "1",
        compare: [
          'function search(rows,term){\n  const query = term.trim().toLowerCase();\n  if(!query)return [];\n  return rows.filter(r=>r.text.toLowerCase().includes(query));\n}\nconst rows=[{text:"Open Billing"},{text:"Profile"}];\nconsole.log(search(rows,"refund").length);',
          "0",
          "No matching text is available. The candidate set is empty.",
        ],
        tryIt:
          "Try a term with extra spaces and capital letters. Try a blank term, then temporarily remove the early return.",
        tip: "Treat a match as a candidate. A mention of a topic is not always an answer.",
        trap: "A search result should not invent a generic fallback article when no source matches.",
        prediction: [
          "Passages are Open Billing, Billing Settings and Edit Profile.",
          "How many contain the lowercase search term billing after normalization?",
          "2",
        ],
        starter:
          "function find(rows,term){\n  return rows.map(row=>row.id);\n}",
        change:
          "Implement find(rows,term) for normalized substring search. Return the IDs of the matching passages in original order. Return an empty list when the query is blank or unmatched.",
        hint: "Handle empty input before filtering, then map the matched records to ID values.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const rows=[{"id":1,"text":"Billing and payments"},{"id":2,"text":"View bill"},{"id":3,"text":"Pay again"}];',
              want: "[1,2]",
              after: 'console.log(JSON.stringify(find(rows,"  BILL  ")));',
            },
            {
              before:
                'const rows=[{"id":1,"text":"Billing and payments"},{"id":2,"text":"View bill"},{"id":3,"text":"Pay again"}];',
              want: "[1,3]",
              after: 'console.log(JSON.stringify(find(rows,"pay")));',
            },
            {
              before:
                'const rows=[{"id":1,"text":"Billing and payments"},{"id":2,"text":"View bill"},{"id":3,"text":"Pay again"}];',
              want: "[]",
              after: 'console.log(JSON.stringify(find(rows,"other")));',
            },
            {
              before:
                'const rows=[{"id":1,"text":"Billing and payments"},{"id":2,"text":"View bill"},{"id":3,"text":"Pay again"}];',
              want: "[]",
              after: 'console.log(JSON.stringify(find(rows," ")));',
            },
            {
              before:
                'const rows=[{"id":1,"text":"Billing and payments"},{"id":2,"text":"View bill"},{"id":3,"text":"Pay again"}];',
              want: "[1,3]",
              after: 'console.log(JSON.stringify(find(rows,"a")));',
            },
          ],
        },
        needs: ["passage-id", "room-member", "js-filter"],
      },
      {
        key: "vector-score",
        tool: "js",
        title: "Compare two text embeddings",
        goal: "Compute a similarity score from two small lists of numbers.",
        idea: "A vector is an ordered list of numbers. A search system can represent a question and a passage with vectors, then compare them with a dot product. Multiply the first pair of numbers, then the second pair, and add the products. Each matching position contributes to the score.",
        why: "An embedding is a list of numbers representing content. Related text may land near another passage even without matching words. This toy example uses two coordinates on a common scale. A dot product multiplies matching coordinates and adds them. For equal-length unit vectors, a larger dot product signals closer alignment.",
        parts: [
          [
            "function score(a,b){\n",
            "Two representations",
            "The question and passage each have two supplied coordinates from the same example system.",
          ],
          [
            "  return a[0]*b[0]+a[1]*b[1];\n}\n",
            "Dot product",
            "Multiply the first pair, then the second pair. Add the products.",
          ],
          [
            "console.log(score([1,0],[0.8,0.6]));",
            "Read",
            "Only the first pair contributes here because the second question coordinate is zero.",
          ],
        ],
        output: "0.8",
        compare: [
          "function score(a,b){\n  return a[0]*b[0]+a[1]*b[1];\n}\nconsole.log(score([0,1],[0.8,0.6]));",
          "0.6",
          "Now only the second coordinate contributes.",
        ],
        tryIt:
          "Use [1,0] for both inputs and compare with [1,0] and [0,1]. Work through both products on paper first.",
        tip: "Real embeddings can have many coordinates. Compare outputs from the same embedding model using its intended similarity measure.",
        trap: "A large similarity score suggests a source to inspect. It is not proof that the source answers the question.",
        prediction: [
          "For [0,1] and [1,0], multiply matching coordinates then add.",
          "What is the score?",
          "0",
        ],
        starter: "function score(a,b){\n  return a[0]*b[0];\n}",
        change:
          "Write score(a,b) for three coordinates. Multiply matching positions and add all three products. These are small arithmetic examples, including vectors that are not normalized.",
        hint: "Include both a[1]*b[1] and the pair at index 2 in the sum.",
        lab: {
          kind: "js",
          cases: [
            {
              before: "",
              want: "0",
              after: "console.log(score([1,0,0],[0,1,0]));",
            },
            {
              before: "",
              want: "32",
              after: "console.log(score([1,2,3],[4,5,6]));",
            },
            {
              before: "",
              want: "8",
              after: "console.log(score([0,0,1],[2,4,8]));",
            },
            {
              before: "",
              want: "6",
              after: "console.log(score([2,1,0],[3,0,5]));",
            },
          ],
        },
        needs: ["text-match", "cart-value", "js-array"],
      },
      {
        key: "rank-evidence",
        tool: "js",
        title: "Rank candidate sources",
        goal: "Select the strongest available passage above a stated cutoff.",
        idea: "A search may always find a top result, even when every result is poor. A minimum score lets the system return nothing in that situation. Filter out weak matches, then order the remaining candidates from highest score to lowest. An empty list means no candidate cleared the threshold.",
        why: "A retrieval system can attach a similarity score to every candidate. Use a minimum tested on real examples so weak results do not automatically fill an answer. Here the scores are training values from zero to one. Sorting a new filtered array preserves the original order of the supplied data.",
        parts: [
          [
            "function top(rows){\n",
            "Candidates",
            "Each row contains a citation ID and a score.",
          ],
          [
            "  const strong=rows.filter(r=>r.score>=0.7);\n",
            "Minimum",
            "Include a candidate right at this exercise’s threshold.",
          ],
          [
            "  strong.sort((a,b)=>b.score-a.score);\n",
            "Rank",
            "Putting b first in the subtraction sorts larger scores first.",
          ],
          [
            '  return strong.length ? strong[0].id : "None";\n}\n',
            "No match",
            "Return an explicit empty result when no passage meets the minimum.",
          ],
          [
            'console.log(top([{id:"A",score:0.72},{id:"B",score:0.9}]));',
            "Winner",
            "B has the higher score.",
          ],
        ],
        output: "B",
        compare: [
          'function top(rows){\n  const strong=rows.filter(r=>r.score>=0.7);\n  strong.sort((a,b)=>b.score-a.score);\n  return strong.length ? strong[0].id : "None";\n}\nconsole.log(top([{id:"A",score:0.72},{id:"B",score:0.5}]));',
          "A",
          "B now falls below the threshold. A is the strongest remaining candidate.",
        ],
        tryIt:
          "Move both scores below 0.7. Try exactly 0.7 and swap the candidate order.",
        tip: "Compare the selected passage to the actual question before composing an answer.",
        trap: "Selecting the first record without sorting makes the answer depend on input order.",
        prediction: [
          "The minimum score is 0.7. A scores 0.55 and B scores 0.69.",
          "Which ID does top return?",
          "None",
        ],
        starter: "function best(rows,min){\n  return rows[0].id;\n}",
        change:
          "Return the best candidate’s id for a supplied minimum score, including equality. Return None if the candidate list is empty or every score is too low. Leave the list in its original order.",
        hint: "Filter for the supplied threshold before sorting the remaining candidates by decreasing score. Handle an empty list.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const rows=[{"id":"A","score":0.1},{"id":"B","score":0.9},{"id":"C","score":0.6}];',
              want: "B",
              after:
                'const original=JSON.stringify(rows);const id=best(rows,0.6);console.log(JSON.stringify(rows)===original?id:"Changed input");',
            },
            {
              before:
                'const rows=[{"id":"A","score":0.3},{"id":"B","score":0.4}];',
              want: "None",
              after:
                'const original=JSON.stringify(rows);const id=best(rows,0.5);console.log(JSON.stringify(rows)===original?id:"Changed input");',
            },
            {
              before: "const rows=[];",
              want: "None",
              after:
                'const original=JSON.stringify(rows);const id=best(rows,0.8);console.log(JSON.stringify(rows)===original?id:"Changed input");',
            },
            {
              before:
                'const rows=[{"id":"A","score":0.7},{"id":"B","score":0.2}];',
              want: "A",
              after:
                'const original=JSON.stringify(rows);const id=best(rows,0.7);console.log(JSON.stringify(rows)===original?id:"Changed input");',
            },
          ],
        },
        needs: ["vector-score", "reconnect-history", "discount-edge"],
      },
      {
        key: "answer-source",
        tool: "js",
        title: "Give evidence or say it is missing",
        goal: "Attach a source to an answer that the document actually supports.",
        idea: "A citation is a pointer back to the information behind an answer. Before adding one, check that the selected record actually answers the question. In this small example each record covers one exact question. A different question needs an honest message that evidence is missing, even if a record was found.",
        why: "The training knowledge base has reviewed entries with a question, an answer and an ID. A retrieved candidate may only be related. Check that it answers the exact normalized question before returning content. With no approved match, return a clear message and no citation.",
        parts: [
          [
            "function answer(row,question){\n",
            "Candidate",
            "A lookup may supply one matching row or null.",
          ],
          [
            '  if(!row || row.question!==question) return "No evidence";\n',
            "Abstain",
            "Stop if there is no candidate or its approved question is different.",
          ],
          [
            '  return row.answer+" ["+row.id+"]";\n}\n',
            "Cite",
            "Show the answer and the original source ID in square brackets.",
          ],
          [
            'const row={question:"when",answer:"Monday",id:"D-1"};\nconsole.log(answer(row,"when"));',
            "Inspect",
            "The reference lets a reviewer find the supporting passage.",
          ],
        ],
        output: "Monday [D-1]",
        compare: [
          'function answer(row,question){\n  if(!row || row.question!==question) return "No evidence";\n  return row.answer+" ["+row.id+"]";\n}\nconst row={question:"when",answer:"Monday",id:"D-1"};\nconsole.log(answer(row,"where"));',
          "No evidence",
          "A correct source about time cannot answer a question about place.",
        ],
        tryIt:
          "Try a missing record, a matching question and a different ID. Check that rejected answers contain no invented citation.",
        tip: "Treat citations as references a person can inspect. Never attach an unrelated link just to fill the slot.",
        trap: "A high score or familiar title does not authorize a claim beyond the source.",
        prediction: [
          "A source answers when. The question is where.",
          "What should the response be?",
          "No evidence",
        ],
        starter: "function reply(row,question){\n  return row.answer;\n}",
        change:
          "Write reply(row,question). If row is missing or row.question differs, return No evidence. For a supported answer return its text followed by a space and its ID in brackets.",
        hint: "Check the source and its question before reading the answer. Keep the ID inside square brackets.",
        lab: {
          kind: "js",
          cases: [
            {
              before: "",
              want: "Tuesday [A]",
              after:
                'console.log(reply({"id":"A","question":"when","answer":"Tuesday"},"when"));',
            },
            {
              before: "",
              want: "5 credits [B]",
              after:
                'console.log(reply({"id":"B","question":"cost","answer":"5 credits"},"cost"));',
            },
            {
              before: "",
              want: "No evidence",
              after: 'console.log(reply(null,"why"));',
            },
            {
              before: "",
              want: "No evidence",
              after:
                'console.log(reply({"id":"D","question":"cost","answer":"Free"},"why"));',
            },
          ],
        },
        needs: ["rank-evidence", "gpt-source"],
      },
    ],
  },
];
