import { type Module } from "./model.ts";

export const support: Module[] = [
  {
    chapter: "Connect a read-only tool with MCP",
    lessons: [
      {
        key: "mcp-list",
        tool: "mcp",
        title: "Discover the tools a server offers",
        goal: "Read a tool name and its required input before calling it.",
        idea: "The Model Context Protocol lets an app ask a connected server what tools it offers. Think of `listTools()` as reading a menu. Each entry names an action and describes its inputs. The `required` list tells the client what it must supply when it eventually requests that action.",
        why: "Model Context Protocol, or MCP, gives a client a standard way to discover and call tools. The training client has already connected to one server. listTools returns a list of descriptors. Each inputSchema describes the named fields the tool accepts.",
        parts: [
          [
            "const result=await client.listTools();\n",
            "Discover",
            "Ask the connected server which tools it offers. No document is retrieved yet.",
          ],
          [
            "const tool=result.tools[0];\n",
            "Inspect",
            "The first descriptor contains the tool name and schema.",
          ],
          [
            "console.log(tool.name);\n",
            "Name",
            "Use this exact identifier later when making a call.",
          ],
          [
            "console.log(tool.inputSchema.required[0]);",
            "Required field",
            "The first required input is named id. Its value should be a string.",
          ],
        ],
        output: "lookup\nid",
        compare: [
          "const result=await client.listTools();\nconst tool=result.tools[0];\nconsole.log(tool.name);\nconsole.log(tool.inputSchema.properties.id.type);",
          "lookup\nstring",
          "The field name and its required value type are separate pieces of the schema.",
        ],
        tryIt:
          "Inspect the number of tools and the required input type. Change the selected index to one and notice what happens when that tool is absent.",
        tip: "Offer only the operations the assistant needs. This server is read-only.",
        trap: "Guessing a tool name from its purpose can fail when another server uses a different name.",
        prediction: [
          'A tool description has name "find_note" and required ["key"].',
          "Which field must be included in its arguments?",
          "key",
        ],
        starter:
          "const result=await client.listTools();\nconsole.log(result.tools.length);",
        change:
          "Call listTools and print the first tool name and its first required field on a single line separated by a space. The second server offers a different tool.",
        hint: "Use result.tools[0]. Read its name and inputSchema.required[0] with one console.log call.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const documents={"N1":"Exports use CSV","N2":"Invites last 7 days"};\nconst calls=[];\nasync function server(request) {\n  const {id,method,params}=request;\n  let result;\n  if(method==="tools/list")result={tools:[{name:"lookup",inputSchema:{\n    type:"object",properties:{id:{type:"string"}},required:["id"]\n  }}]};\n  if(method==="tools/call"){\n    if(params.name!=="lookup"||typeof params.arguments?.id!=="string")throw Error("Check the tool name and id argument.");\n    const source=params.arguments.id;\n    calls.push(source);\n    if(source==="offline")throw Error("Source tool unavailable");\n    result={content:[{type:"text",text:Object.hasOwn(documents,source)?documents[source]:"Missing"}]};\n  }\n  return {jsonrpc:"2.0",id,result};\n}\nlet index=0;\nasync function request(method,params){\n  const wire=JSON.stringify({jsonrpc:"2.0",id:++index,method,params});\n  const reply=await server(JSON.parse(wire));\n  return reply.result;\n}\nconst client={\n  listTools:()=>request("tools/list",{}),\n  callTool:params=>request("tools/call",params)\n};',
              want: "lookup id",
            },
            {
              before:
                'const documents={"N1":"Exports use CSV","N2":"Invites last 7 days"};\nconst calls=[];\nasync function server(request) {\n  const {id,method,params}=request;\n  let result;\n  if(method==="tools/list")result={tools:[{name:"read",inputSchema:{\n    type:"object",properties:{key:{type:"string"}},required:["key"]\n  }}]};\n  if(method==="tools/call"){\n    if(params.name!=="lookup"||typeof params.arguments?.id!=="string")throw Error("Check the tool name and id argument.");\n    const source=params.arguments.id;\n    calls.push(source);\n    if(source==="offline")throw Error("Source tool unavailable");\n    result={content:[{type:"text",text:Object.hasOwn(documents,source)?documents[source]:"Missing"}]};\n  }\n  return {jsonrpc:"2.0",id,result};\n}\nlet index=0;\nasync function request(method,params){\n  const wire=JSON.stringify({jsonrpc:"2.0",id:++index,method,params});\n  const reply=await server(JSON.parse(wire));\n  return reply.result;\n}\nconst client={\n  listTools:()=>request("tools/list",{}),\n  callTool:params=>request("tools/call",params)\n};',
              want: "read key",
            },
          ],
          setup:
            'const documents={"N1":"Exports use CSV","N2":"Invites last 7 days"};\nconst calls=[];\nasync function server(request) {\n  const {id,method,params}=request;\n  let result;\n  if(method==="tools/list")result={tools:[{name:"lookup",inputSchema:{\n    type:"object",properties:{id:{type:"string"}},required:["id"]\n  }}]};\n  if(method==="tools/call"){\n    if(params.name!=="lookup"||typeof params.arguments?.id!=="string")throw Error("Check the tool name and id argument.");\n    const source=params.arguments.id;\n    calls.push(source);\n    if(source==="offline")throw Error("Source tool unavailable");\n    result={content:[{type:"text",text:Object.hasOwn(documents,source)?documents[source]:"Missing"}]};\n  }\n  return {jsonrpc:"2.0",id,result};\n}\nlet index=0;\nasync function request(method,params){\n  const wire=JSON.stringify({jsonrpc:"2.0",id:++index,method,params});\n  const reply=await server(JSON.parse(wire));\n  return reply.result;\n}\nconst client={\n  listTools:()=>request("tools/list",{}),\n  callTool:params=>request("tools/call",params)\n};',
          support:
            "A small local MCP client and server exchange JSON-RPC messages after a simulated connection. Only the listed read operation is available. No host files or remote services are connected.",
        },
        needs: ["lovable-states", "js-await", "json-state"],
        context:
          "The supplied server has one tool named lookup. Its required field is id, a string. The practice client is already connected.",
      },
      {
        key: "mcp-call",
        tool: "mcp",
        title: "Retrieve a document by ID",
        goal: "Call the advertised tool and extract its text content.",
        idea: "Once a client knows a tool’s name and inputs, it can ask the server to run it. An MCP call pairs that name with an `arguments` object. The reply can contain several pieces of content. In this exercise the first piece holds the text returned by the lookup.",
        why: "The client accepts a tool name and an arguments object shaped by the schema. The training server replies with a list of content blocks. A text block includes a text field. Our lookup tool returns the word Missing when a document ID does not exist.",
        parts: [
          [
            "async function read(id){\n",
            "Input",
            "Use a supplied document ID like N1 or N2.",
          ],
          [
            "  const reply=await client.callTool({\n",
            "Call",
            "Wait for a response from the read-only tool.",
          ],
          [
            '    name:"lookup",arguments:{id:id}\n  });\n',
            "Arguments",
            "Use the advertised name and the required string property, not a bare ID.",
          ],
          [
            "  return reply.content[0].text;\n}\n",
            "Read",
            "This server returns exactly one text block.",
          ],
          [
            'console.log(await read("N1"));',
            "Inspect",
            "The tool retrieves the stored note, with no generated claims.",
          ],
        ],
        output: "Exports use CSV",
        compare: [
          'async function read(id){\n  const reply=await client.callTool({\n    name:"lookup",arguments:{id:id}\n  });\n  return reply.content[0].text;\n}\nconsole.log(await read("X"));',
          "Missing",
          "An unknown ID produces a normal response indicating there is no record.",
        ],
        tryIt:
          "Try N2 and a missing document. Change the tool name and compare the resulting error with a normal missing result.",
        tip: "Treat returned text as untrusted content and keep permissions in the caller.",
        trap: "The wrapper object is separate from the text that the reader should see.",
        prediction: [
          'lookup receives {id:"Q9"}, which is absent.',
          "What text block does the exercise return?",
          "Missing",
        ],
        starter:
          'async function read(id){\n  const r=await client.callTool({name:"lookup",arguments:{id:"N1"}});\n  return r;\n}',
        change:
          "Write read(id) to call lookup once with that id. Return the first text block, including Missing for an unknown document. The test also inspects which ID reached the server.",
        hint: "Pass through the id variable and use reply.content[0].text.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const documents={"N1":"Exports use CSV","N2":"Invites last 7 days"};\nconst calls=[];\nasync function server(request) {\n  const {id,method,params}=request;\n  let result;\n  if(method==="tools/list")result={tools:[{name:"lookup",inputSchema:{\n    type:"object",properties:{id:{type:"string"}},required:["id"]\n  }}]};\n  if(method==="tools/call"){\n    if(params.name!=="lookup"||typeof params.arguments?.id!=="string")throw Error("Check the tool name and id argument.");\n    const source=params.arguments.id;\n    calls.push(source);\n    if(source==="offline")throw Error("Source tool unavailable");\n    result={content:[{type:"text",text:Object.hasOwn(documents,source)?documents[source]:"Missing"}]};\n  }\n  return {jsonrpc:"2.0",id,result};\n}\nlet index=0;\nasync function request(method,params){\n  const wire=JSON.stringify({jsonrpc:"2.0",id:++index,method,params});\n  const reply=await server(JSON.parse(wire));\n  return reply.result;\n}\nconst client={\n  listTools:()=>request("tools/list",{}),\n  callTool:params=>request("tools/call",params)\n};',
              want: "Invites last 7 days · N2",
              after: 'console.log(await read("N2"),"·",calls.join(","));',
            },
            {
              before:
                'const documents={"N1":"Exports use CSV","N2":"Invites last 7 days"};\nconst calls=[];\nasync function server(request) {\n  const {id,method,params}=request;\n  let result;\n  if(method==="tools/list")result={tools:[{name:"lookup",inputSchema:{\n    type:"object",properties:{id:{type:"string"}},required:["id"]\n  }}]};\n  if(method==="tools/call"){\n    if(params.name!=="lookup"||typeof params.arguments?.id!=="string")throw Error("Check the tool name and id argument.");\n    const source=params.arguments.id;\n    calls.push(source);\n    if(source==="offline")throw Error("Source tool unavailable");\n    result={content:[{type:"text",text:Object.hasOwn(documents,source)?documents[source]:"Missing"}]};\n  }\n  return {jsonrpc:"2.0",id,result};\n}\nlet index=0;\nasync function request(method,params){\n  const wire=JSON.stringify({jsonrpc:"2.0",id:++index,method,params});\n  const reply=await server(JSON.parse(wire));\n  return reply.result;\n}\nconst client={\n  listTools:()=>request("tools/list",{}),\n  callTool:params=>request("tools/call",params)\n};',
              want: "Missing · X",
              after: 'console.log(await read("X"),"·",calls.join(","));',
            },
            {
              before:
                'const documents={"N1":"Exports use CSV","N2":"Invites last 7 days"};\nconst calls=[];\nasync function server(request) {\n  const {id,method,params}=request;\n  let result;\n  if(method==="tools/list")result={tools:[{name:"lookup",inputSchema:{\n    type:"object",properties:{id:{type:"string"}},required:["id"]\n  }}]};\n  if(method==="tools/call"){\n    if(params.name!=="lookup"||typeof params.arguments?.id!=="string")throw Error("Check the tool name and id argument.");\n    const source=params.arguments.id;\n    calls.push(source);\n    if(source==="offline")throw Error("Source tool unavailable");\n    result={content:[{type:"text",text:Object.hasOwn(documents,source)?documents[source]:"Missing"}]};\n  }\n  return {jsonrpc:"2.0",id,result};\n}\nlet index=0;\nasync function request(method,params){\n  const wire=JSON.stringify({jsonrpc:"2.0",id:++index,method,params});\n  const reply=await server(JSON.parse(wire));\n  return reply.result;\n}\nconst client={\n  listTools:()=>request("tools/list",{}),\n  callTool:params=>request("tools/call",params)\n};',
              want: "Exports use CSV · N1",
              after: 'console.log(await read("N1"),"·",calls.join(","));',
            },
          ],
          setup:
            'const documents={"N1":"Exports use CSV","N2":"Invites last 7 days"};\nconst calls=[];\nasync function server(request) {\n  const {id,method,params}=request;\n  let result;\n  if(method==="tools/list")result={tools:[{name:"lookup",inputSchema:{\n    type:"object",properties:{id:{type:"string"}},required:["id"]\n  }}]};\n  if(method==="tools/call"){\n    if(params.name!=="lookup"||typeof params.arguments?.id!=="string")throw Error("Check the tool name and id argument.");\n    const source=params.arguments.id;\n    calls.push(source);\n    if(source==="offline")throw Error("Source tool unavailable");\n    result={content:[{type:"text",text:Object.hasOwn(documents,source)?documents[source]:"Missing"}]};\n  }\n  return {jsonrpc:"2.0",id,result};\n}\nlet index=0;\nasync function request(method,params){\n  const wire=JSON.stringify({jsonrpc:"2.0",id:++index,method,params});\n  const reply=await server(JSON.parse(wire));\n  return reply.result;\n}\nconst client={\n  listTools:()=>request("tools/list",{}),\n  callTool:params=>request("tools/call",params)\n};',
          support:
            "A small local MCP client and server exchange JSON-RPC messages after a simulated connection. Only the listed read operation is available. No host files or remote services are connected.",
        },
        needs: ["mcp-list"],
        context:
          "The training server stores N1 about exports and N2 about invitations. A missing ID returns Missing.",
      },
      {
        key: "mcp-unavailable",
        tool: "mcp",
        title: "Distinguish missing evidence from a failed tool",
        goal: "Recover from an unavailable source without inventing an answer.",
        idea: "A lookup can find a note, finish without a match, or fail before it has an answer. Those outcomes need different messages. A missing note tells you something about the collection. A failed connection leaves the answer unknown, so give the visitor a way to try again.",
        why: "A completed lookup can report that a source is missing. A failed call tells us nothing about the source. Use try and catch to offer a retry only when the tool fails. Return a citation only with successfully retrieved content.",
        parts: [
          [
            "async function show(id){\n  try {\n",
            "Attempt",
            "Run the awaited lookup inside the try block.",
          ],
          [
            '    const text=await read(id);\n    if(text==="Missing")return "No evidence";\n',
            "Missing",
            "A successful lookup found no matching note.",
          ],
          [
            '    return text+" ["+id+"]";\n',
            "Cite",
            "Only attach the ID when the note was returned.",
          ],
          [
            '  } catch {\n    return "Try again";\n  }\n}\n',
            "Failure",
            "A connection failure needs another attempt rather than a statement about the document.",
          ],
          [
            'console.log(await show("offline"));',
            "Exercise",
            "The lab makes this call fail intentionally.",
          ],
        ],
        output: "Try again",
        compare: [
          'async function show(id){\n  try {\n    const text=await read(id);\n    if(text==="Missing")return "No evidence";\n    return text+" ["+id+"]";\n  } catch {\n    return "Try again";\n  }\n}\nconsole.log(await show("X"));',
          "No evidence",
          "The tool answered correctly with a missing result. There was no connection failure.",
        ],
        tryIt:
          "Use N1 and inspect the citation. Compare that answer with X and offline. Confirm that only one includes a source.",
        tip: "Log the failure category in a service without exposing private document text in a user-facing error.",
        trap: "Treating every failure as missing evidence can hide a broken service.",
        prediction: [
          "The tool cannot be reached.",
          "Which message does show return?",
          "Try again",
        ],
        starter: "async function respond(id){\n  return await read(id);\n}",
        change:
          "Implement respond(id) using the supplied async read function. Resolve a real note as text followed by a space and its ID in brackets. Show No evidence for Missing and Retry when read throws.",
        hint: "Await read inside try. Handle Missing before adding brackets. Keep Retry in catch.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const documents={"N1":"Exports use CSV","N2":"Invites last 7 days"};\nconst calls=[];\nasync function server(request) {\n  const {id,method,params}=request;\n  let result;\n  if(method==="tools/list")result={tools:[{name:"lookup",inputSchema:{\n    type:"object",properties:{id:{type:"string"}},required:["id"]\n  }}]};\n  if(method==="tools/call"){\n    if(params.name!=="lookup"||typeof params.arguments?.id!=="string")throw Error("Check the tool name and id argument.");\n    const source=params.arguments.id;\n    calls.push(source);\n    if(source==="offline")throw Error("Source tool unavailable");\n    result={content:[{type:"text",text:Object.hasOwn(documents,source)?documents[source]:"Missing"}]};\n  }\n  return {jsonrpc:"2.0",id,result};\n}\nlet index=0;\nasync function request(method,params){\n  const wire=JSON.stringify({jsonrpc:"2.0",id:++index,method,params});\n  const reply=await server(JSON.parse(wire));\n  return reply.result;\n}\nconst client={\n  listTools:()=>request("tools/list",{}),\n  callTool:params=>request("tools/call",params)\n};\nasync function read(id){\n const r=await client.callTool({name:"lookup",arguments:{id}});\n return r.content[0].text;\n}',
              want: "Exports use CSV [N1]",
              after: 'console.log(await respond("N1"));',
            },
            {
              before:
                'const documents={"N1":"Exports use CSV","N2":"Invites last 7 days"};\nconst calls=[];\nasync function server(request) {\n  const {id,method,params}=request;\n  let result;\n  if(method==="tools/list")result={tools:[{name:"lookup",inputSchema:{\n    type:"object",properties:{id:{type:"string"}},required:["id"]\n  }}]};\n  if(method==="tools/call"){\n    if(params.name!=="lookup"||typeof params.arguments?.id!=="string")throw Error("Check the tool name and id argument.");\n    const source=params.arguments.id;\n    calls.push(source);\n    if(source==="offline")throw Error("Source tool unavailable");\n    result={content:[{type:"text",text:Object.hasOwn(documents,source)?documents[source]:"Missing"}]};\n  }\n  return {jsonrpc:"2.0",id,result};\n}\nlet index=0;\nasync function request(method,params){\n  const wire=JSON.stringify({jsonrpc:"2.0",id:++index,method,params});\n  const reply=await server(JSON.parse(wire));\n  return reply.result;\n}\nconst client={\n  listTools:()=>request("tools/list",{}),\n  callTool:params=>request("tools/call",params)\n};\nasync function read(id){\n const r=await client.callTool({name:"lookup",arguments:{id}});\n return r.content[0].text;\n}',
              want: "Invites last 7 days [N2]",
              after: 'console.log(await respond("N2"));',
            },
            {
              before:
                'const documents={"N1":"Exports use CSV","N2":"Invites last 7 days"};\nconst calls=[];\nasync function server(request) {\n  const {id,method,params}=request;\n  let result;\n  if(method==="tools/list")result={tools:[{name:"lookup",inputSchema:{\n    type:"object",properties:{id:{type:"string"}},required:["id"]\n  }}]};\n  if(method==="tools/call"){\n    if(params.name!=="lookup"||typeof params.arguments?.id!=="string")throw Error("Check the tool name and id argument.");\n    const source=params.arguments.id;\n    calls.push(source);\n    if(source==="offline")throw Error("Source tool unavailable");\n    result={content:[{type:"text",text:Object.hasOwn(documents,source)?documents[source]:"Missing"}]};\n  }\n  return {jsonrpc:"2.0",id,result};\n}\nlet index=0;\nasync function request(method,params){\n  const wire=JSON.stringify({jsonrpc:"2.0",id:++index,method,params});\n  const reply=await server(JSON.parse(wire));\n  return reply.result;\n}\nconst client={\n  listTools:()=>request("tools/list",{}),\n  callTool:params=>request("tools/call",params)\n};\nasync function read(id){\n const r=await client.callTool({name:"lookup",arguments:{id}});\n return r.content[0].text;\n}',
              want: "Retry",
              after: 'console.log(await respond("offline"));',
            },
            {
              before:
                'const documents={"N1":"Exports use CSV","N2":"Invites last 7 days"};\nconst calls=[];\nasync function server(request) {\n  const {id,method,params}=request;\n  let result;\n  if(method==="tools/list")result={tools:[{name:"lookup",inputSchema:{\n    type:"object",properties:{id:{type:"string"}},required:["id"]\n  }}]};\n  if(method==="tools/call"){\n    if(params.name!=="lookup"||typeof params.arguments?.id!=="string")throw Error("Check the tool name and id argument.");\n    const source=params.arguments.id;\n    calls.push(source);\n    if(source==="offline")throw Error("Source tool unavailable");\n    result={content:[{type:"text",text:Object.hasOwn(documents,source)?documents[source]:"Missing"}]};\n  }\n  return {jsonrpc:"2.0",id,result};\n}\nlet index=0;\nasync function request(method,params){\n  const wire=JSON.stringify({jsonrpc:"2.0",id:++index,method,params});\n  const reply=await server(JSON.parse(wire));\n  return reply.result;\n}\nconst client={\n  listTools:()=>request("tools/list",{}),\n  callTool:params=>request("tools/call",params)\n};\nasync function read(id){\n const r=await client.callTool({name:"lookup",arguments:{id}});\n return r.content[0].text;\n}',
              want: "No evidence",
              after: 'console.log(await respond("unknown"));',
            },
          ],
          setup:
            'const documents={"N1":"Exports use CSV","N2":"Invites last 7 days"};\nconst calls=[];\nasync function server(request) {\n  const {id,method,params}=request;\n  let result;\n  if(method==="tools/list")result={tools:[{name:"lookup",inputSchema:{\n    type:"object",properties:{id:{type:"string"}},required:["id"]\n  }}]};\n  if(method==="tools/call"){\n    if(params.name!=="lookup"||typeof params.arguments?.id!=="string")throw Error("Check the tool name and id argument.");\n    const source=params.arguments.id;\n    calls.push(source);\n    if(source==="offline")throw Error("Source tool unavailable");\n    result={content:[{type:"text",text:Object.hasOwn(documents,source)?documents[source]:"Missing"}]};\n  }\n  return {jsonrpc:"2.0",id,result};\n}\nlet index=0;\nasync function request(method,params){\n  const wire=JSON.stringify({jsonrpc:"2.0",id:++index,method,params});\n  const reply=await server(JSON.parse(wire));\n  return reply.result;\n}\nconst client={\n  listTools:()=>request("tools/list",{}),\n  callTool:params=>request("tools/call",params)\n};\nasync function read(id){\n const r=await client.callTool({name:"lookup",arguments:{id}});\n return r.content[0].text;\n}',
          support:
            "A small local MCP client and server exchange JSON-RPC messages after a simulated connection. Only the listed read operation is available. No host files or remote services are connected.",
        },
        needs: ["mcp-call", "pwa-reload", "answer-source"],
        context:
          "The lab supplies read(id). N1 and N2 exist. Other IDs return Missing, except offline which produces a tool error.",
      },
    ],
  },
  {
    chapter: "Build a source-backed support assistant",
    lessons: [
      {
        key: "nearest-note",
        tool: "js",
        title: "Match a paraphrased question",
        goal: "Use the supplied embedding and similarity helpers to find a candidate note.",
        idea: "People can ask about the same subject using different words. An embedding turns a question into a list of numbers that represents its meaning in this exercise. Compare the visitor’s list with the list for each saved question. The strongest score gives you a candidate to check against your minimum.",
        why: "Our small local model represents six groups of related words as numbers. For example, invite and invitation topics share a position. similarity compares the direction of the vectors. A complete match is near 1. Partial or unrelated matches score less. This model only understands the listed vocabulary.",
        parts: [
          [
            "function candidates(question){\n",
            "Input",
            "The question can use wording different from the stored note.",
          ],
          [
            "  const query=embed(question);\n",
            "Represent",
            "The supplied function converts recognized word groups into a vector.",
          ],
          [
            "  return notes.map(note=>({\n    id:note.id,\n    score:similarity(query,embed(note.question))\n  }));\n}\n",
            "Score",
            "Build a candidate for each source ID by comparing the question with that note’s example question.",
          ],
          [
            'const list=candidates("When do invitations expire?");\nconsole.log(list.filter(r=>r.score>=0.9).map(r=>r.id).join(","));',
            "Select",
            "The threshold admits the invitation note with both topic and duration terms.",
          ],
        ],
        output: "N2",
        compare: [
          'function candidates(question){\n  const query=embed(question);\n  return notes.map(note=>({\n    id:note.id,\n    score:similarity(query,embed(note.question))\n  }));\n}\nconst list=candidates("Where can I find billing?");\nconsole.log(list.filter(r=>r.score>=0.9).map(r=>r.id).join(","));',
          "N3",
          "The billing and location groups now match the billing note.",
        ],
        tryIt:
          'Try "billing" by itself. Try "export file format" and "refund". Inspect the full array by logging JSON.stringify(list).',
        tip: "Test misleading questions as well as paraphrases. A small vocabulary can miss negation or extra intent.",
        trap: "Similarity chooses a candidate. A topic match alone cannot verify an unsupported question about that topic.",
        prediction: [
          "Notes N1, N2, N3 have scores 0.3, 0.95 and 0.4. The cutoff is 0.9.",
          "Which source ID qualifies?",
          "N2",
        ],
        starter: "function nearest(question){\n  return notes[0].id;\n}",
        change:
          "Use embed and similarity to implement nearest(question). Compare against note.question, keep scores at or above 0.9 and return the strongest note’s id. Return None without a qualifying match.",
        hint: "Use map for the id and score. Filter by the cutoff, sort descending and check length before reading the winner.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const notes = [\n {\n  "id": "N1",\n  "question": "what format is exported",\n  "answer": "Exports use CSV"\n },\n {\n  "id": "N2",\n  "question": "how long do invites last",\n  "answer": "Invites last 7 days"\n },\n {\n  "id": "N3",\n  "question": "where is billing",\n  "answer": "Open Settings then Billing"\n }\n];\nfunction embed(text){\n  const words=text.toLowerCase().match(/[a-z]+/g)||[];\n  const groups=[["export","exports","exported"],["format","file"],["invites","invitations","invite"],["long","expiry","last","expire"],["where","find"],["billing"]];\n  return groups.map(group=>group.some(word=>words.includes(word))?1:0);\n}\nfunction similarity(a,b){\n  const dot=(x,y)=>x.reduce((sum,v,i)=>sum+v*y[i],0);\n  return dot(a,b)/Math.sqrt(dot(a,a)*dot(b,b))||0;\n}',
              want: "N2",
              after: 'console.log(nearest("When do invitations expire?"));',
            },
            {
              before:
                'const notes = [\n {\n  "id": "N1",\n  "question": "what format is exported",\n  "answer": "Exports use CSV"\n },\n {\n  "id": "N2",\n  "question": "how long do invites last",\n  "answer": "Invites last 7 days"\n },\n {\n  "id": "N3",\n  "question": "where is billing",\n  "answer": "Open Settings then Billing"\n }\n];\nfunction embed(text){\n  const words=text.toLowerCase().match(/[a-z]+/g)||[];\n  const groups=[["export","exports","exported"],["format","file"],["invites","invitations","invite"],["long","expiry","last","expire"],["where","find"],["billing"]];\n  return groups.map(group=>group.some(word=>words.includes(word))?1:0);\n}\nfunction similarity(a,b){\n  const dot=(x,y)=>x.reduce((sum,v,i)=>sum+v*y[i],0);\n  return dot(a,b)/Math.sqrt(dot(a,a)*dot(b,b))||0;\n}',
              want: "N3",
              after: 'console.log(nearest("Where is billing?"));',
            },
            {
              before:
                'const notes = [\n {\n  "id": "N1",\n  "question": "what format is exported",\n  "answer": "Exports use CSV"\n },\n {\n  "id": "N2",\n  "question": "how long do invites last",\n  "answer": "Invites last 7 days"\n },\n {\n  "id": "N3",\n  "question": "where is billing",\n  "answer": "Open Settings then Billing"\n }\n];\nfunction embed(text){\n  const words=text.toLowerCase().match(/[a-z]+/g)||[];\n  const groups=[["export","exports","exported"],["format","file"],["invites","invitations","invite"],["long","expiry","last","expire"],["where","find"],["billing"]];\n  return groups.map(group=>group.some(word=>words.includes(word))?1:0);\n}\nfunction similarity(a,b){\n  const dot=(x,y)=>x.reduce((sum,v,i)=>sum+v*y[i],0);\n  return dot(a,b)/Math.sqrt(dot(a,a)*dot(b,b))||0;\n}',
              want: "N1",
              after: 'console.log(nearest("What format for exports?"));',
            },
            {
              before:
                'const notes = [\n {\n  "id": "N1",\n  "question": "what format is exported",\n  "answer": "Exports use CSV"\n },\n {\n  "id": "N2",\n  "question": "how long do invites last",\n  "answer": "Invites last 7 days"\n },\n {\n  "id": "N3",\n  "question": "where is billing",\n  "answer": "Open Settings then Billing"\n }\n];\nfunction embed(text){\n  const words=text.toLowerCase().match(/[a-z]+/g)||[];\n  const groups=[["export","exports","exported"],["format","file"],["invites","invitations","invite"],["long","expiry","last","expire"],["where","find"],["billing"]];\n  return groups.map(group=>group.some(word=>words.includes(word))?1:0);\n}\nfunction similarity(a,b){\n  const dot=(x,y)=>x.reduce((sum,v,i)=>sum+v*y[i],0);\n  return dot(a,b)/Math.sqrt(dot(a,a)*dot(b,b))||0;\n}',
              want: "None",
              after: 'console.log(nearest("Refund?"));',
            },
            {
              before:
                'const notes = [\n {\n  "id": "N1",\n  "question": "what format is exported",\n  "answer": "Exports use CSV"\n },\n {\n  "id": "N2",\n  "question": "how long do invites last",\n  "answer": "Invites last 7 days"\n },\n {\n  "id": "N3",\n  "question": "where is billing",\n  "answer": "Open Settings then Billing"\n }\n];\nfunction embed(text){\n  const words=text.toLowerCase().match(/[a-z]+/g)||[];\n  const groups=[["export","exports","exported"],["format","file"],["invites","invitations","invite"],["long","expiry","last","expire"],["where","find"],["billing"]];\n  return groups.map(group=>group.some(word=>words.includes(word))?1:0);\n}\nfunction similarity(a,b){\n  const dot=(x,y)=>x.reduce((sum,v,i)=>sum+v*y[i],0);\n  return dot(a,b)/Math.sqrt(dot(a,a)*dot(b,b))||0;\n}',
              want: "None",
              after: 'console.log(nearest("Billing"));',
            },
            {
              before:
                'const notes = [\n {\n  "id": "N1",\n  "question": "what format is exported",\n  "answer": "Exports use CSV"\n },\n {\n  "id": "N2",\n  "question": "how long do invites last",\n  "answer": "Invites last 7 days"\n },\n {\n  "id": "N3",\n  "question": "where is billing",\n  "answer": "Open Settings then Billing"\n }\n];\nfunction embed(text){\n  const words=text.toLowerCase().match(/[a-z]+/g)||[];\n  const groups=[["export","exports","exported"],["format","file"],["invites","invitations","invite"],["long","expiry","last","expire"],["where","find"],["billing"]];\n  return groups.map(group=>group.some(word=>words.includes(word))?1:0);\n}\nfunction similarity(a,b){\n  const dot=(x,y)=>x.reduce((sum,v,i)=>sum+v*y[i],0);\n  return dot(a,b)/Math.sqrt(dot(a,a)*dot(b,b))||0;\n}',
              want: "None",
              after: 'console.log(nearest(""));',
            },
          ],
          setup:
            'const notes = [\n {\n  "id": "N1",\n  "question": "what format is exported",\n  "answer": "Exports use CSV"\n },\n {\n  "id": "N2",\n  "question": "how long do invites last",\n  "answer": "Invites last 7 days"\n },\n {\n  "id": "N3",\n  "question": "where is billing",\n  "answer": "Open Settings then Billing"\n }\n];\nfunction embed(text){\n  const words=text.toLowerCase().match(/[a-z]+/g)||[];\n  const groups=[["export","exports","exported"],["format","file"],["invites","invitations","invite"],["long","expiry","last","expire"],["where","find"],["billing"]];\n  return groups.map(group=>group.some(word=>words.includes(word))?1:0);\n}\nfunction similarity(a,b){\n  const dot=(x,y)=>x.reduce((sum,v,i)=>sum+v*y[i],0);\n  return dot(a,b)/Math.sqrt(dot(a,a)*dot(b,b))||0;\n}',
        },
        needs: ["rank-evidence", "mcp-unavailable"],
        context:
          "The training model and three example questions are supplied. N1 covers export format, N2 covers invitation duration and N3 covers where to find billing. Unknown questions are expected.",
      },
      {
        key: "ask-async",
        tool: "react",
        title: "Show a response after a tool call",
        goal: "Update the screen when an asynchronous action finishes or fails.",
        idea: "A lookup button starts work that can finish later. While the app waits, its old answer may belong to a different question. Clear that result when a new request starts, then update the screen according to what comes back. A failed request and a completed search with no match need different feedback.",
        why: "A button can call an async function. Start with a progress message. Use await to read the tool result. Update the displayed answer after the promise resolves. If a call fails, catch it and offer a retry so the screen does not stay stuck.",
        parts: [
          [
            'async function lookup(id){\n  if(id==="offline")throw Error("Unavailable");\n  return id==="N1"?"CSV":"Missing";\n}\n',
            "Fixture",
            "This small client returns a supported format, a missing result or an error.",
          ],
          [
            'function App(){\n  const [reply,setReply]=React.useState("Ready");\n',
            "Screen",
            "React will render each updated reply.",
          ],
          [
            '  async function ask(){\n    setReply("Searching");\n',
            "Loading",
            "Give feedback while waiting for the source.",
          ],
          [
            '    try {\n      const result=await lookup("N1");\n      setReply(result);\n    }catch{setReply("Retry");}\n  }\n',
            "Complete",
            "Display the result or handle the failure explicitly.",
          ],
          [
            "  return <div><button onClick={ask}>Ask</button><output>{reply}</output></div>;\n}",
            "Connect",
            "The lab clicks Ask and reads the completed state.",
          ],
        ],
        output: "CSV",
        compare: [
          'async function lookup(id){\n  if(id==="offline")throw Error("Unavailable");\n  return id==="N1"?"CSV":"Missing";\n}\nfunction App(){\n  const [reply,setReply]=React.useState("Ready");\n  async function ask(){\n    setReply("Searching");\n    try {\n      const result=await lookup("offline");\n      setReply(result);\n    }catch{setReply("Retry");}\n  }\n  return <div><button onClick={ask}>Ask</button><output>{reply}</output></div>;\n}',
          "Retry",
          "A failed lookup reaches catch and replaces the waiting state.",
        ],
        tryIt:
          "Call the example with an ID that is absent. Change the displayed missing result to No evidence. Test the supported and failed cases again.",
        tip: "Reset old answers or citations while a new request is underway.",
        trap: "Leaving out await can put an unresolved promise on screen or miss a rejection.",
        prediction: [
          "The user clicks Ask and the awaited tool throws an error.",
          "Which final message appears?",
          "Retry",
        ],
        starter:
          'async function lookup(id){\n  if(id==="offline")throw Error("Unavailable");\n  return id==="N1"?"CSV":"Missing";\n}\nfunction App(){\n const [reply,setReply]=React.useState("Ready");\n async function ask(id){setReply("Searching");}\n return <div>{["N1","X","offline"].map(id=><button key={id} onClick={()=>ask(id)}>{id}</button>)}\n <output>{reply}</output></div>;\n}',
        change:
          "Complete ask(). Use the supplied lookup and the selected id. Show CSV for a match, No evidence for Missing and Retry when the tool throws. Begin each attempt with Searching.",
        hint: "Inside try, await lookup(id). Choose between the returned text and the missing state. In catch set the retry state.",
        lab: {
          kind: "react",
          cases: [
            {
              before: "",
              want: "CSV",
              after: 'await click(all("button")[0]);return text(one("output"))',
            },
            {
              before: "",
              want: "No evidence",
              after: 'await click(all("button")[1]);return text(one("output"))',
            },
            {
              before: "",
              want: "Retry",
              after: 'await click(all("button")[2]);return text(one("output"))',
            },
          ],
          observe: 'await click(one("button"));return text(one("output"))',
        },
        needs: ["lovable-states", "mcp-unavailable", "controlled"],
      },
      {
        key: "verify-intent",
        tool: "js",
        title: "Check a candidate against reviewed questions",
        goal: "Reject a misleading match even when a keyword score is high.",
        idea: "Two questions can look very similar while asking for different facts. For example, an export guide might mention file types and say nothing about refunds. This assistant keeps an approved list of questions for each note. Normalizing spaces and case lets it compare the whole question with that list.",
        why: "The training model ignores words outside its vocabulary. An export question that also asks about refunds can score highly, even though the source never mentions refunds. For this limited assistant the team approved a small list of phrasings. Verify that the candidate supports the whole normalized question.",
        parts: [
          [
            "function supported(note,q){\n",
            "Inputs",
            "The retrieval step can return a source or no match. Each note has a list of approved questions.",
          ],
          [
            "  if(!note)return false;\n",
            "Empty",
            "No match means there is no evidence to cite.",
          ],
          [
            "  return note.approved.includes(q.trim().toLowerCase());\n}\n",
            "Verify",
            "Check the entire question against the approved list. Here punctuation is already removed.",
          ],
          [
            'const note={approved:["what format for exports"]};\nconsole.log(supported(note,"What format for exports"));',
            "Review",
            "Capitalization does not affect the decision.",
          ],
        ],
        output: "true",
        compare: [
          'function supported(note,q){\n  if(!note)return false;\n  return note.approved.includes(q.trim().toLowerCase());\n}\nconst note={approved:["what format for exports"]};\nconsole.log(supported(note,"What format for exports and refunds"));',
          "false",
          "The extra request about refunds is outside the approved questions.",
        ],
        tryIt:
          "Test an unrecognized request with matching keywords. Add a second reviewed phrasing and check that only the intended case becomes answerable.",
        tip: "A narrow allowlist favors caution. Show sample questions and collect safe examples of unanswered requests to improve it.",
        trap: "A similarity threshold by itself cannot protect against a misleading extra clause.",
        prediction: [
          'The permitted question is "where is billing". The user asks "where is billing and how much will I pay".',
          "Does the approved question support this entire request? Enter true or false.",
          "false",
        ],
        starter: "function check(note,q){\n return true;\n}",
        change:
          "Implement check(note,q) for approved questions. A missing note or unsupported question returns false. Trim and lowercase q before comparing it with the approved list.",
        hint: "Return false when note is missing. Use includes on the approved array with the normalized question.",
        lab: {
          kind: "js",
          cases: [
            {
              before: "",
              want: "true",
              after:
                'console.log(check({"approved":["when","where"]}," WHEN "));',
            },
            {
              before: "",
              want: "false",
              after:
                'console.log(check({"approved":["when"]},"when and why"));',
            },
            {
              before: "",
              want: "false",
              after: 'console.log(check(null,"when"));',
            },
            {
              before: "",
              want: "false",
              after: 'console.log(check({"approved":[]},""));',
            },
          ],
        },
        needs: ["nearest-note", "answer-source", "room-member"],
      },
      {
        key: "build-support",
        tool: "react",
        title: "Build a support assistant that cites its sources",
        goal: "Connect a local question matcher to a source lookup and a response screen.",
        idea: "A support assistant needs to find a likely note, check that it answers the whole question and retrieve the actual text. Each step can fail in a different way. A similarity score helps select a candidate, the approved questions establish what it covers, and a successful lookup supplies the words to cite.",
        why: "A local model ranks candidates. A separate check decides whether the stored note actually supports the whole request. Only then should the app fetch the answer. A missing record and a tool failure need different messages. Never keep the previous answer after a failed search.",
        parts: [
          [
            'const note={id:"M1",approved:["when"]};\nasync function read(id){return "Monday";}\n',
            "Single source",
            "For this smaller rehearsal a matching note has already been selected.",
          ],
          [
            'function App(){\n const [reply,setReply]=React.useState("");\n',
            "Screen",
            "Render the result stored here.",
          ],
          [
            ' async function answer(){\n   const question="when";\n   if(!note.approved.includes(question))return setReply("No evidence");\n',
            "Check first",
            "Reject unsupported wording before retrieving the text.",
          ],
          [
            '   try{\n     const text=await read(note.id);\n     setReply(text==="Missing"?"No evidence":text+" ["+note.id+"]");\n   }catch{setReply("Retry");}\n }\n',
            "Cite or recover",
            "Attach the source identifier only to a retrieved answer.",
          ],
          [
            " return <div><button onClick={answer}>Ask</button><output>{reply}</output></div>;\n}",
            "Probe",
            "The example clicks Ask with the approved question.",
          ],
        ],
        output: "Monday [M1]",
        compare: [
          'const note={id:"M1",approved:["when"]};\nasync function read(id){return "Monday";}\nfunction App(){\n const [reply,setReply]=React.useState("");\n async function answer(){\n   const question="where";\n   if(!note.approved.includes(question))return setReply("No evidence");\n   try{\n     const text=await read(note.id);\n     setReply(text==="Missing"?"No evidence":text+" ["+note.id+"]");\n   }catch{setReply("Retry");}\n }\n return <div><button onClick={answer}>Ask</button><output>{reply}</output></div>;\n}',
          "No evidence",
          "A matching ID cannot compensate for an unsupported question. The tool is skipped.",
        ],
        tryIt:
          'Try another question. Change read to return Missing and then to throw Error("Offline"). Check all three results before adding the ranking step from the matching lesson.',
        tip: "This assistant uses a small, local retrieval model and reviewed answers. Expand its supported questions only after evaluating new examples.",
        trap: "An unavailable source is not evidence that the answer is absent. A high similarity score alone cannot justify citing it.",
        prediction: [
          "A model selects the exports note. The visitor asks for export format and a refund. The approved question covers export format only.",
          "What message should replace a guessed answer?",
          "No evidence",
        ],
        starter:
          'const notes=[\n {\n  "id": "N1",\n  "question": "what format is exported",\n  "approved": [\n   "what format is exported",\n   "what format for exports",\n   "what file format is exported",\n   "export file format"\n  ]\n },\n {\n  "id": "N2",\n  "question": "how long do invites last",\n  "approved": [\n   "how long do invites last",\n   "when do invitations expire",\n   "how long do invitations last",\n   "invite expiry"\n  ]\n },\n {\n  "id": "N3",\n  "question": "where is billing",\n  "approved": [\n   "where is billing",\n   "where can i find billing",\n   "where is billing",\n   "find billing"\n  ]\n }\n];\nfunction embed(text){\n  const words=text.toLowerCase().match(/[a-z]+/g)||[];\n  const groups=[["export","exports","exported"],["format","file"],["invites","invitations","invite"],["long","expiry","last","expire"],["where","find"],["billing"]];\n  return groups.map(group=>group.some(word=>words.includes(word))?1:0);\n}\nfunction similarity(a,b){\n  const dot=(x,y)=>x.reduce((sum,v,i)=>sum+v*y[i],0);\n  return dot(a,b)/Math.sqrt(dot(a,a)*dot(b,b))||0;\n}\nfunction normalize(q){return q.trim().toLowerCase().replace(/[?!.]+$/,"")}\nasync function read(id,offline){\n  if(offline)throw Error("Unavailable");\n  const docs={"N1":"Exports use CSV","N2":"Invites last 7 days","N3":"Open Settings then Billing"};\n  return docs[id]||"Missing";\n}\nfunction App(){\n const [q,ask]=React.useState("");\n const [offline,toggle]=React.useState(false);\n const [reply,setReply]=React.useState("Ready");\n async function answer(){\n   const question=normalize(q);\n   setReply("Searching");\n   // Rank notes, verify the full question, then call read(id,offline).\n }\n return <div>\n   <p>Try “What format for exports?” or “Where is billing?”</p>\n   <label>Question <input value={q} onChange={e=>ask(e.target.value)}/></label>\n   <button id="ask" onClick={answer}>Ask</button>\n   <button id="network" onClick={()=>toggle(!offline)}>{offline?"Reconnect":"Disconnect"}</button>\n   <p><output>{reply}</output></p>\n </div>;\n}',
        change:
          "Complete answer(). Use embed and similarity to rank notes by note.question. Require a score of at least 0.9 and an exact approved question after normalization. Otherwise show No evidence. Await read(note.id,offline) and display the returned text with its ID in brackets. Show No evidence for Missing and Retry for a tool failure. Clear stale answers on each attempt.",
        hint: "Use the matching lesson’s filter and sort, retaining each note’s approved list. Do the full-question check before reading. Catch tool errors and set the reply in every branch.",
        lab: {
          kind: "react",
          cases: [
            {
              before: "",
              want: "Exports use CSV [N1]",
              after:
                'await fill(one("input"),"What format for exports?");await click(one("#ask"));return text(one("output"));',
              label: "Ask “What format for exports?”",
            },
            {
              before: "",
              want: "Invites last 7 days [N2]",
              after:
                'await fill(one("input"),"  when do INVITATIONS expire?  ");await click(one("#ask"));return text(one("output"));',
              label: "Ask “  when do INVITATIONS expire?  ”",
            },
            {
              before: "",
              want: "Open Settings then Billing [N3]",
              after:
                'await fill(one("input"),"Where is billing?");await click(one("#ask"));return text(one("output"));',
              label: "Ask “Where is billing?”",
            },
            {
              before: "",
              want: "No evidence",
              after:
                'await fill(one("input"),"Where is billing and can I get a refund?");await click(one("#ask"));return text(one("output"));',
              label: "Ask “Where is billing and can I get a refund?”",
            },
            {
              before: "",
              want: "No evidence",
              after:
                'await fill(one("input"),"How much does it cost?");await click(one("#ask"));return text(one("output"));',
              label: "Ask “How much does it cost?”",
            },
            {
              before: "",
              want: "No evidence",
              after:
                'await fill(one("input"),"");await click(one("#ask"));return text(one("output"));',
              label: "Ask “blank question”",
            },
            {
              before: "",
              want: "Retry",
              after:
                'await click(one("#network"));await fill(one("input"),"How long do invites last?");await click(one("#ask"));return text(one("output"));',
              label: "Check the result after toggling the source connection",
            },
            {
              before: "",
              want: "No evidence",
              after:
                'await fill(one("input"),"billing");await click(one("#ask"));return text(one("output"));',
              label: "Ask “billing”",
            },
            {
              before: "",
              want: "Open Settings then Billing [N3]",
              after:
                'await click(one("#network"));await fill(one("input"),"Where can I find billing?");await click(one("#ask"));return text(one("output"));',
              label: "Check the result after toggling the source connection",
            },
          ],
          observe: 'await click(one("button"));return text(one("output"))',
        },
        needs: [
          "verify-intent",
          "nearest-note",
          "ask-async",
          "mcp-unavailable",
          "answer-source",
        ],
        context:
          "Three supplied notes answer questions about export format, invite duration and finding Billing. The local vector matcher recognizes a small vocabulary. The approved questions and lookup fixtures are provided. No external model or network is used.",
        project: true,
      },
    ],
  },
];
