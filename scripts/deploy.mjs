import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { verify } from "./smoke.mjs";
import { target } from "./hostname.mjs";
import { versionConfig, uploadedVersion } from "./production.mjs";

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
if (!process.env.CLOUDFLARE_API_TOKEN)
  throw Error("Missing Worker release permission");
const release = versionConfig(
  config,
  process.env.CLOUDFLARE_ACCOUNT_ID,
  process.env.STACK_D1_ID,
);
const run = (...args) => {
  const out = execFileSync(
    process.execPath,
    [
      "node_modules/wrangler/bin/wrangler.js",
      "versions",
      ...args,
      "--config",
      file,
    ],
    {
      env: {
        ...process.env,
        CI: "true",
        WRANGLER_SEND_METRICS: "false",
        NO_COLOR: "1",
      },
      encoding: "utf8",
      maxBuffer: 4 * 1024 * 1024,
      stdio: ["ignore", "pipe", "inherit"],
    },
  );
  process.stdout.write(out);
  return out;
};
writeFileSync(file, JSON.stringify(release), { flag: "wx", mode: 0o600 });
try {
  const id = uploadedVersion(
    run("upload", "--keep-vars", "--message", "StackUversity " + sha),
  );
  run("deploy", id + "@100%", "--yes", "--message", "Verified main " + sha);
} finally {
  rmSync(file, { force: true });
}
await verify(target, revision.id, 20);
