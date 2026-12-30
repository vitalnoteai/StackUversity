import { WebSocketServer } from "ws";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

const server = createServer(async (_, res) => {
  res.setHeader("Content-Type", "text/html");
  res.end(await readFile("client.html"));
});
const sockets = new WebSocketServer({server, maxPayload: 1024});
let next = 0;
sockets.on("connection", (socket, req) => {
  if (req.headers.origin !== "http://127.0.0.1:8768") return socket.close();
  socket.on("message", data => {
    const message = JSON.stringify({ id: ++next, text: data.toString() });
    for (const client of sockets.clients) {
      if (client.readyState !== 1) continue;
      client.send(message);
      client.send(message); // An intentional duplicate.
    }
  });
});
server.listen(8768, "127.0.0.1", () => console.log("http://127.0.0.1:8768"));
