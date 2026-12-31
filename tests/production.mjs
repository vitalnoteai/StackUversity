import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { versionConfig, uploadedVersion } from "../scripts/production.mjs";
const base = JSON.parse(readFileSync("wrangler.json", "utf8"));
const account = "a".repeat(32);
const id = "11111111-2222-3333-4444-555555555555";
const pinned = versionConfig(base, account, id);
assert.equal(pinned.name, "stackuversity");
assert.equal(pinned.d1_databases[0].database_id, id);
assert.equal(pinned.keep_vars, true);
assert.equal(pinned.workers_dev, false);
assert.equal(pinned.preview_urls, false);
assert.equal(pinned.routes, undefined);
assert.equal(pinned.triggers, undefined);
assert.equal(pinned.assets.binding, "ASSETS");
assert.throws(() => versionConfig(base, "", id), /account/);
assert.throws(() => versionConfig(base, account, ""), /STACK_D1_ID/);
assert.throws(
  () => versionConfig({ ...base, name: "other" }, account, id),
  /target/,
);
assert.throws(
  () => versionConfig({ ...base, main: "other.ts" }, account, id),
  /bundle/,
);
assert.throws(
  () => versionConfig({ ...base, d1_databases: [] }, account, id),
  /binding/,
);
assert.throws(
  () =>
    versionConfig(
      {
        ...base,
        d1_databases: [{ ...base.d1_databases[0], database_id: "other" }],
      },
      account,
      id,
    ),
  /binding/,
);
const log = "Worker Version ID: " + id;
assert.equal(uploadedVersion(log), id);
assert.throws(() => uploadedVersion("Current Version ID: " + id), /ambiguous/);
assert.throws(() => uploadedVersion(log + "\n" + log), /ambiguous/);
assert.throws(() => uploadedVersion("Worker Version ID: test"), /ambiguous/);
for (const [branch, message] of [
  ["other", /Only main/],
  ["main", /revision/],
]) {
  const run = spawnSync(process.execPath, ["scripts/deploy.mjs"], {
    env: { GITHUB_REF_NAME: branch, GITHUB_SHA: "invalid" },
    encoding: "utf8",
  });
  assert.equal(run.status, 1);
  assert.match(run.stderr, message);
}
assert.ok(!existsSync("wrangler.deploy.json"));
console.log(
  "PASS production domain, account, D1 pinning, exact version, and branch protections",
);
