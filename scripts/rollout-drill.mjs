// A disposable HTTP lab. Only the built-in router executes in Node.
// Never import or evaluate a student policy here.
import { createServer, get } from "node:http";
import { once } from "node:events";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

const host = "127.0.0.1";
function request(port, path) {
  return new Promise((resolve, reject) => {
    const req = get({ host, port, path, timeout: 5000 }, (response) => {
      response.setEncoding("utf8");
      let body = "";
      response.on("data", (chunk) => (body += chunk));
      response.on("error", reject);
      response.on("end", () => resolve({ status: response.statusCode, body }));
    });
    req.on("error", reject);
    req.on("timeout", () => req.destroy(Error("Loopback request timed out.")));
  });
}

export async function runDrill(mode) {
  if (!["errors", "readiness", "clean"].includes(mode))
    throw Error("Choose errors, readiness or clean.");
  const servers = [];
  async function start(handler) {
    const server = createServer(handler);
    servers.push(server);
    server.listen(0, host);
    await once(server, "listening");
    return server.address().port;
  }
  const rows = [];
  let ready = false,
    failing = false,
    share = 0,
    cursor = 0;
  try {
    const v1 = await start((_req, res) => res.end("v1"));
    const v2 = await start((req, res) => {
      if (req.url === "/live") return res.end("alive");
      if (req.url === "/ready")
        return res.writeHead(ready ? 200 : 503).end("readiness");
      res.writeHead(ready && !failing ? 200 : 503).end("v2");
    });
    const router = await start(async (_req, res) => {
      // One ten-request cycle contains an exact multiple of each traffic weight.
      const upstream = (cursor++ % 10) * 10 < share ? v2 : v1;
      try {
        const reply = await request(upstream, "/dispatch");
        res.writeHead(reply.status).end(reply.body);
      } catch {
        res.writeHead(502).end("upstream failure");
      }
    });
    async function sample(label) {
      const live = (await request(v2, "/live")).status;
      const readiness = (await request(v2, "/ready")).status;
      const replies = await Promise.all(
        Array.from({ length: 40 }, () => request(router, "/dispatch")),
      );
      const candidate = replies.filter((r) => r.body === "v2");
      const errors = candidate.filter((r) => r.status >= 500).length;
      const stable = replies.filter((r) => r.body === "v1" && r.status === 200);
      assert.equal(candidate.length, (share * replies.length) / 100);
      assert.equal(candidate.length + stable.length, replies.length);
      const row = {
        label,
        share,
        live,
        readiness,
        v1: stable.length,
        v2: candidate.length,
        errors,
      };
      rows.push(row);
      return row;
    }
    const cold = await sample("warming up");
    assert.equal(cold.readiness, 503);
    ready = true;
    const healthy = await sample("ready");
    assert.equal(healthy.readiness, 200);
    for (const weight of [10, 50, 100]) {
      share = weight;
      for (let i = 1; i <= 2; i++) {
        failing = mode === "errors" && weight === 10 && i === 2;
        if (mode === "readiness" && weight === 50 && i === 2) ready = false;
        const row = await sample("observe " + i);
        if (
          row.live !== 200 ||
          row.readiness !== 200 ||
          row.errors / row.v2 >= 0.05
        ) {
          share = 0;
          const restored = await sample("rolled back");
          assert.equal(restored.v1, 40);
          assert.equal(restored.errors, 0);
          return rows;
        }
      }
    }
    return rows;
  } finally {
    for (const server of servers) {
      server.close();
      server.closeAllConnections();
    }
  }
}

if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  const rows = await runDrill(process.argv[2] || "errors");
  console.table(rows);
  console.log(rows.at(-1).share === 100 ? "v2 promoted" : "v1 restored");
}
