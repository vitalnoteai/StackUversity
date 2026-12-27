import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { verify } from "./smoke.mjs";
const config = JSON.parse(readFileSync("wrangler.json", "utf8"));
const revision = JSON.parse(readFileSync("dist/version.json", "utf8"));
const branch =
  process.env.GITHUB_REF_NAME ||
  process.env.WORKERS_CI_BRANCH ||
  execFileSync("git", ["branch", "--show-current"], {
    encoding: "utf8",
  }).trim();
if (branch !== "main")
  throw Error("Only main can release to the custom domain");
const sha =
  process.env.GITHUB_SHA ||
  process.env.WORKERS_CI_COMMIT_SHA ||
  execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
if (!/^[a-f0-9]{40}$/.test(sha) || revision.commit !== sha)
  throw Error("Build does not match this revision");
const db = process.env.STACK_D1_ID || "";
if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(db))
  throw Error("Configure STACK_D1_ID for the production D1 database");
config.d1_databases[0].database_id = db;
const file = "wrangler.deploy.json";
const run = (...args) =>
  execFileSync(
    process.execPath,
    ["node_modules/wrangler/bin/wrangler.js", ...args, "--config", file],
    { stdio: "inherit" },
  );
writeFileSync(file, JSON.stringify(config), { flag: "wx" });
try {
  run("d1", "migrations", "apply", "DB", "--remote");
  run("deploy");
} finally {
  rmSync(file, { force: true });
}
await verify("https://" + config.routes[0].pattern, revision.id, 20);
