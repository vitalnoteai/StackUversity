// Use only the repository's fixed example. Never load a Studio export.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { chmodSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { recipes } from "../course/deployments.ts";

const docker = (...args) =>
  execFileSync("docker", args, { encoding: "utf8" }).trim();
const endpoint = docker(
  "context",
  "inspect",
  "--format",
  "{{.Endpoints.docker.Host}}",
);
assert.match(endpoint, /^(unix|npipe):/, "Select a local Docker socket.");
const name = "stackuversity-lab-" + randomUUID();
const context = mkdtempSync(join(process.cwd(), ".capacity-"));
const { files, input, expected } = recipes.find((r) => r.key === "container");
let built = false,
  created = false;

async function probe(stage) {
  // A restart can give the same container a different host port.
  const address = docker("port", name, "8000/tcp");
  assert.match(address, /^127\.0\.0\.1:\d+$/);
  const origin = "http://" + address;
  for (let i = 0; i < 40; i++) {
    const response = await fetch(origin + "/health", {
      signal: AbortSignal.timeout(1000),
    }).catch(() => null);
    if (response?.ok && (await response.json()).ready === true) {
      const check = await fetch(origin + "/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input }),
        signal: AbortSignal.timeout(3000),
      });
      assert.equal(check.status, 200);
      assert.deepEqual(await check.json(), { result: expected });
      console.log(stage, address, "ready ·", input, "→", expected);
      return origin;
    }
    await sleep(150);
  }
  throw Error(
    "Readiness timed out. Check the Docker engine and port forwarding.",
  );
}

function cleanup() {
  const remove = (...args) => {
    if (spawnSync("docker", args).status !== 0) {
      console.error("Check cleanup with docker", ...args);
      process.exitCode = 1;
    }
  };
  if (created) remove("rm", "--force", name);
  if (built) remove("image", "rm", name);
  rmSync(context, { recursive: true, force: true });
}
process.once("exit", cleanup);
process.once("SIGINT", () => process.exit(130));
process.once("SIGTERM", () => process.exit(143));
for (const file of ["main.py", "server.py", "Dockerfile"]) {
  const path = join(context, file);
  writeFileSync(path, files[file]);
  chmodSync(path, 0o644);
}
console.log("Building", name);
docker("build", "--quiet", "--tag", name, context);
built = true;
docker("create", "--name", name, "--publish", "127.0.0.1::8000", name);
created = true;
docker("start", name);
const url = await probe("Initial start");
docker("stop", "--time", "1", name);
assert.equal(
  docker("inspect", "--format", "{{.State.Running}}", name),
  "false",
);
await assert.rejects(
  fetch(url + "/health", { signal: AbortSignal.timeout(1500) }),
);
console.log("Stopped · health endpoint unavailable");
docker("start", name);
await probe("Recovered");
