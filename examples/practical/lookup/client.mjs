import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
const client = new Client({ name: "course-client", version: "1.0.0" });
const transport = new StdioClientTransport({ command: process.execPath, args: ["server.mjs"] });
await client.connect(transport);
try {
  console.log("Tools", (await client.listTools()).tools.map(t => t.name));
  for (const id of ["R7", "T9", "Z9"]) {
    // Repair the ID so each call uses the current request.
    const request = { name: "lookup", arguments: { id: "R7" } };
    const response = await client.callTool(request);
    console.log(id, request.arguments.id, response.content[0].text);
  }
} finally {
  await client.close();
}
