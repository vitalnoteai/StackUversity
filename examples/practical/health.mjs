import { createServer } from "node:http";
const port = Number(process.env.PORT || 8766);
const label = process.env.RELEASE_LABEL || "Booking";
createServer((req, res) => {
  res.setHeader("Content-Type", "application/json");
  if (req.url === "/health") res.end(JSON.stringify({ ready: true, label }));
  else if (req.url === "/bookings/42") res.end(JSON.stringify({ room: "A", time: "09", label }));
  else { res.statusCode = 404; res.end("{}"); }
}).listen(port, process.env.PORT ? "0.0.0.0" : "127.0.0.1");
