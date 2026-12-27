import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { statSync } from "node:fs";
const sha = createHash("sha256");
for (const f of readdirSync("dist", { recursive: true }).sort())
  if (statSync("dist/" + f).isFile() && f !== "version.json")
    sha.update(f).update(readFileSync("dist/" + f));
let commit = process.env.WORKERS_CI_COMMIT_SHA || process.env.GITHUB_SHA;
if (!commit)
  try {
    commit = execFileSync("git", ["rev-parse", "--verify", "HEAD"], {
      stdio: ["ignore", "pipe", "ignore"],
      encoding: "utf8",
    }).trim();
  } catch {}
const id = sha
  .update(commit || "development")
  .digest("hex")
  .slice(0, 18);
writeFileSync(
  "dist/version.json",
  JSON.stringify({ id, commit: commit || "development" }),
);
for (const f of ["dist/index.html", "dist/sw.js"])
  writeFileSync(f, readFileSync(f, "utf8").replace("__BUILD__", id));
