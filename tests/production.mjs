import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import {
  checkAccount,
  cloudflareReader,
  prepareDeployment,
} from "../scripts/production.mjs";
import { hostname } from "../scripts/hostname.mjs";

const base = JSON.parse(readFileSync("wrangler.json", "utf8"));
const accountId = "a".repeat(32);
const db = {
  name: "stackuversity",
  uuid: "11111111-2222-3333-4444-555555555555",
};
const dns = { address: "NXDOMAIN", delegation: "Cloudflare" };
const zone = {
  account: { id: accountId },
  name: "vitalnote-ai.com",
  status: "active",
};
const domain = { service: "stackuversity", hostname };
const calls = [];
const read = cloudflareReader("fixture", async (url, options) => {
  const { origin, pathname, searchParams } = new URL(url);
  assert.equal(origin, "https://api.cloudflare.com");
  assert.equal(options.headers.Authorization, "Bearer fixture");
  assert.equal(options.redirect, "error");
  assert.equal(options.method, undefined);
  calls.push(pathname);
  if (pathname.endsWith("/zones")) {
    assert.equal(searchParams.get("name"), zone.name);
    return Response.json({ success: true, result: [zone] });
  }
  assert.ok(pathname.endsWith("/" + accountId + "/workers/domains"));
  return Response.json({ success: true, result: [] });
});
assert.deepEqual(await checkAccount("", read), {
  id: accountId,
  assigned: false,
});
assert.equal(calls.length, 3);
await assert.rejects(checkAccount("wrong", read), /Invalid/);
await assert.rejects(
  checkAccount("", async () => []),
  /active/,
);
await assert.rejects(
  checkAccount("", async () => [zone, zone]),
  /active/,
);
await assert.rejects(
  checkAccount(accountId, async () => [{ ...domain, service: "other" }]),
  /already assigned/,
);
await assert.rejects(
  checkAccount(accountId, async () => [
    { ...domain, hostname: "vitalnote-ai.com" },
  ]),
  /already assigned/,
);
await assert.rejects(
  checkAccount(
    accountId,
    cloudflareReader("fixture", async () => new Response("", { status: 403 })),
  ),
  /403/,
);
const setup = (args = {}) => ({
  config: structuredClone(base),
  dns,
  read,
  accountId,
  list: async () => [db],
  create: async () => assert.fail("unintended creation"),
  ...args,
});
const first = setup();
let created = 0;
first.list = async () => (created ? [db] : []);
first.create = async (id) => {
  assert.equal(id, accountId);
  created++;
};
assert.equal(await prepareDeployment(first), accountId);
assert.equal(first.config.d1_databases[0].database_id, db.uuid);
await prepareDeployment(first);
assert.equal(created, 1);
const live = { ...dns, address: "published" };
await prepareDeployment(
  setup({ read: async () => [domain], dns: live, pin: db.uuid }),
);
await prepareDeployment(
  setup({ read: undefined, dns: live, previouslyVerified: true }),
);
await assert.rejects(prepareDeployment(setup({ dns: live })), /already exists/);
await assert.rejects(
  prepareDeployment(setup({ dns: { ...dns, address: "no address" } })),
  /already exists/,
);
await assert.rejects(
  prepareDeployment(setup({ dns: { ...dns, delegation: "other" } })),
  /delegation/,
);
await assert.rejects(
  prepareDeployment(setup({ list: async () => [db, db] })),
  /choose/,
);
await assert.rejects(
  prepareDeployment(setup({ list: async () => null })),
  /list/,
);
await assert.rejects(
  prepareDeployment(setup({ pin: db.uuid, list: async () => [] })),
  /replace/,
);
await assert.rejects(
  prepareDeployment(
    setup({ read: async () => [domain], list: async () => [] }),
  ),
  /replace/,
);
await assert.rejects(
  prepareDeployment(setup({ pin: db.uuid.replace("1", "2") })),
  /dedicated/,
);
await assert.rejects(prepareDeployment(setup({ pin: "untrusted" })), /Invalid/);
await assert.rejects(
  prepareDeployment(setup({ config: { ...base, d1_databases: [] } })),
  /configuration/,
);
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
  "PASS production domain, account, D1 selection, idempotence, and branch protections",
);
