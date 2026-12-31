import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  checkRoute,
  dnsStatus,
  inspectRelease,
  nativeBuild,
  target,
} from "../scripts/hostname.mjs";
const config = JSON.parse(readFileSync("wrangler.json", "utf8"));
checkRoute(config);
assert.throws(() =>
  checkRoute({ ...config, routes: [{ pattern: "vitalnote-ai.com" }] }),
);
assert.throws(() =>
  checkRoute({ ...config, routes: [...config.routes, ...config.routes] }),
);
assert.throws(() => checkRoute({ ...config, workers_dev: true }));
const dns = (code, v6 = []) => ({
  async resolve(host, type) {
    if (type === "NS") return ["example.ns.cloudflare.com"];
    if (type === "AAAA" && v6.length) return v6;
    throw Object.assign(Error(), { code });
  },
});
assert.deepEqual(await dnsStatus(dns("ENOTFOUND")), {
  delegation: "Cloudflare",
  address: "NXDOMAIN",
});
assert.equal((await dnsStatus(dns("ENODATA"))).address, "no address");
assert.equal((await dnsStatus(dns("ENODATA", ["::1"]))).address, "published");
await assert.rejects(dnsStatus(dns("ETIMEOUT")), /lookup failed/);
const commit = "a".repeat(40);
const id = "b".repeat(18);
const sample =
  (body, status = 200) =>
  async (url, opts) => {
    assert.equal(url, target + "/version.json");
    assert.equal(opts.redirect, "manual");
    assert.equal(opts.headers, undefined);
    return Response.json(body, { status });
  };
assert.equal(await inspectRelease(commit, sample({ commit, id })), id);
await assert.rejects(
  inspectRelease(commit, sample({ commit: "b".repeat(40), id })),
  /different commit/,
);
await assert.rejects(inspectRelease(commit, sample({})), /StackUversity/);
await assert.rejects(inspectRelease(commit, sample({}, 302)), /302/);
const provider = (list) =>
  nativeBuild("test/sample", commit, "fake", async (url, opts) => {
    assert.equal(new URL(url).origin, "https://api.github.com");
    assert.equal(opts.redirect, "error");
    return Response.json({ check_runs: list });
  });
const done = {
  app: { slug: "cloudflare-workers-and-pages" },
  status: "completed",
  conclusion: "success",
};
assert.equal(await provider([]), "none reported");
assert.equal(await provider([done]), "passed");
assert.equal(await provider([{ ...done, status: "in_progress" }]), "running");
assert.equal(
  await provider([{ ...done, conclusion: "failure" }]),
  "incomplete or failed",
);
assert.equal(await nativeBuild("test/sample", commit, ""), "unknown");
console.log(
  "PASS production host, DNS failures, redirects, revision and Cloudflare check selection",
);
