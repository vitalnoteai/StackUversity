import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { verify } from "./smoke.mjs";
import { dnsStatus, target } from "./hostname.mjs";
import { cloudflareReader, prepareDeployment } from "./production.mjs";

const config = JSON.parse(readFileSync("wrangler.json", "utf8"));
const revision = JSON.parse(readFileSync("dist/version.json", "utf8"));
const branch =
  process.env.WORKERS_CI_BRANCH ||
  process.env.GITHUB_REF_NAME ||
  execFileSync("git", ["branch", "--show-current"], {
    encoding: "utf8",
  }).trim();
if (branch !== "main")
  throw Error("Only main can release to the custom domain");
const sha =
  process.env.WORKERS_CI_COMMIT_SHA ||
  process.env.GITHUB_SHA ||
  execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
if (!/^[a-f0-9]{40}$/.test(sha) || revision.commit !== sha)
  throw Error("Build does not match this revision");

const file = "wrangler.deploy.json";
const token = process.env.CLOUDFLARE_API_TOKEN;
if (!token && !process.env.WORKERS_CI)
  throw Error("Use Workers Builds or a scoped Cloudflare deployment token.");
const wrangler = (account, args, quiet = false) => {
  const env = { ...process.env, CI: "true", WRANGLER_SEND_METRICS: "false" };
  if (account) env.CLOUDFLARE_ACCOUNT_ID = account;
  try {
    return execFileSync(
      process.execPath,
      ["node_modules/wrangler/bin/wrangler.js", ...args],
      {
        env,
        encoding: "utf8",
        stdio: quiet ? "pipe" : "inherit",
      },
    );
  } catch {
    throw Error(
      "Cloudflare " +
        args.slice(0, 2).join(" ") +
        " failed. Check the release account and scoped permissions.",
    );
  }
};
const dns = await dnsStatus();
let previouslyVerified = false;
if (!token && dns.address === "published") {
  const response = await fetch(target + "/version.json", {
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  const live = response.ok && (await response.json());
  previouslyVerified =
    /^[a-f0-9]{40}$/.test(live?.commit) && /^[a-f0-9]{18}$/.test(live?.id);
}
const account = await prepareDeployment({
  config,
  dns,
  previouslyVerified,
  pin: process.env.STACK_D1_ID,
  accountId: process.env.CLOUDFLARE_ACCOUNT_ID,
  read: token ? cloudflareReader(token) : undefined,
  list: (id) => JSON.parse(wrangler(id, ["d1", "list", "--json"], true)),
  create: (id) =>
    wrangler(id, ["d1", "create", "stackuversity", "--no-update-config"], true),
});
writeFileSync(file, JSON.stringify(config), { flag: "wx", mode: 0o600 });
try {
  wrangler(account, [
    "d1",
    "migrations",
    "apply",
    "DB",
    "--remote",
    "--config",
    file,
  ]);
  wrangler(account, ["deploy", "--config", file]);
} finally {
  rmSync(file, { force: true });
}
await verify(target, revision.id, 20);
