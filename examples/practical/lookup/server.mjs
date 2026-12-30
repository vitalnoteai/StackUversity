import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const notes = new Map([["R7", "Reports use CSV."], ["T9", "Invitations expire in 7 days."]]);
const server = new McpServer({ name: "training-notes", version: "1.0.0" });
server.registerTool("lookup", {
  description: "Read a fictional training note by ID",
  inputSchema: { id: z.string() },
}, async ({ id }) => ({
  content: [{ type: "text", text: notes.get(id) ?? "Missing" }],
}));
await server.connect(new StdioServerTransport());
