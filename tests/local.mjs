import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import { verify } from "../scripts/smoke.mjs";
const server = spawn(
  process.execPath,
  [
    "node_modules/wrangler/bin/wrangler.js",
    "dev",
    "--local",
    "--infer-origin-from-routes=false",
    "--ip",
    "127.0.0.1",
    "--port",
    "8787",
    "--inspector-port",
    "0",
  ],
  {
    env: {
      ...process.env,
      WRANGLER_SEND_METRICS: "false",
      WRANGLER_HIDE_BANNER: "true",
    },
    stdio: ["pipe", "pipe", "pipe"],
    detached: process.platform !== "win32",
    windowsHide: true,
  },
);
let log = "";
server.stdout.on("data", (chunk) => {
  log += chunk;
});
server.stderr.on("data", (chunk) => {
  log += chunk;
});
try {
  for (
    let i = 0;
    i < 180 && !log.includes("Ready on") && server.exitCode === null;
    i++
  )
    await new Promise((r) => setTimeout(r, 250));
  if (!log.includes("Ready on"))
    throw Error("Local Worker failed to start: " + log.slice(-480));
  await verify(
    "http://127.0.0.1:8787",
    JSON.parse(readFileSync("dist/version.json", "utf8")).id,
    1,
    true,
  );
} finally {
  if (server.exitCode === null) {
    const exited = once(server, "exit");
    // Windows has no POSIX process groups. Close only this test's Worker tree.
    if (process.platform === "win32") {
      execFileSync("taskkill.exe", ["/pid", String(server.pid), "/t", "/f"], {
        windowsHide: true,
        stdio: "ignore",
      });
    } else {
      process.kill(-server.pid, "SIGTERM");
    }
    await exited;
  }
}
