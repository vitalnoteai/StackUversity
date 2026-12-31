// Simulate iOS resuming an installed app and receiving a newer deployment.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { updates } from "../app/updates.ts";
const origin = "https://app.example.test";
const events = {};
let served = "initial",
  notices = 0,
  reloads = 0,
  updatesRequested = 0,
  typed = false,
  editing = false,
  atHome = true;
globalThis.window = globalThis.document = {
  hidden: false,
  addEventListener(name, handler) {
    events[name] = handler;
  },
  removeEventListener(name) {
    delete events[name];
  },
  activeElement: { matches: () => editing },
  querySelectorAll() { return typed ? [{ value: "unsaved" }] : []; },
  querySelector(selector) {
    if (selector.startsWith("meta")) return { getAttribute: () => "initial" };
    return selector.startsWith(".campus") && atHome;
  },
};
globalThis.location = {
  origin,
  reload() {
    reloads++;
  },
};
Object.defineProperty(globalThis, "navigator", {
  value: {
    onLine: true,
    serviceWorker: {
      register: async (path, options) => {
        assert.equal(path, "/sw.js");
        assert.equal(options.updateViaCache, "none");
        return {
          update: async () => {
            updatesRequested++;
          },
        };
      },
    },
  },
});
globalThis.fetch = async (url, options) => {
  assert.equal(url, "/version.json");
  assert.equal(options.cache, "no-store");
  return Response.json({ id: served });
};
const dispose = updates(() => notices++);
try {
  await events.online();
  assert.equal(reloads, 0);
  served = "new";
  typed = true;
  await events.visibilitychange();
  assert.equal(notices, 1);
  assert.equal(reloads, 0);
  typed = false;
  atHome = false;
  await events.online();
  assert.equal(reloads, 0);
  atHome = true;
  editing = true;
  await events.visibilitychange();
  assert.equal(reloads, 0);
  editing = false;
  await events.visibilitychange();
  assert.equal(reloads, 1);
  assert.equal(updatesRequested, 4);
} finally {
  dispose();
}
const handlers = {},
  cached = [],
  removed = [];
const app = {
  addEventListener: (k, f) => (handlers[k] = f),
  clients: { claim: async () => {} },
  skipWaiting: async () => {},
};
const caches = {
  keys: async () => ["stack-static-old", "other"],
  delete: async (k) => removed.push(k),
  open: async () => ({
    match: async () => null,
    put: async (req) => cached.push(req.url),
  }),
};
const fetch = async () => ({
  ok: true,
  status: 200,
  type: "basic",
  headers: new Headers({ "Cache-Control": "public, immutable" }),
  clone: () => ({}),
});
vm.runInNewContext(readFileSync("public/sw.js", "utf8"), {
  self: app,
  caches,
  location: { origin },
  URL,
  fetch,
});
let pending;
handlers.activate({ waitUntil: (p) => (pending = p) });
await pending;
assert.deepEqual(removed, ["stack-static-old"]);
for (const path of [
  "/api/session",
  "/api/admin/list",
  "/api/account/sessions",
  "/",
  "/version.json",
  "/assets/app.js?x=1",
  "/assets/stack-abc123.js",
]) {
  pending = undefined;
  handlers.fetch({
    request: new Request(origin + path),
    respondWith: (p) => (pending = p),
  });
  await pending;
}
assert.deepEqual(cached, [origin + "/assets/stack-abc123.js"]);
console.log(
  "PASS installed app update, account form protection, cache expiry, private data excluded",
);
