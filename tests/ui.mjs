import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { createRequire } from "node:module";
import { build } from "esbuild";
import { setTimeout as delay } from "node:timers/promises";
const dom = new JSDOM('<html><body><div id="root"></div></body></html>', {
  url: "https://example.test",
  pretendToBeVisual: true,
});
const { window } = dom;
const interval = globalThis.setInterval;
globalThis.setInterval = (...args) => interval(...args).unref();
for (const k of [
  "window",
  "document",
  "location",
  "localStorage",
  "sessionStorage",
  "history",
  "FormData",
  "navigator",
  "HTMLElement",
  "Event",
  "MouseEvent",
  "Node",
  "Element",
  "HTMLInputElement",
  "MutationObserver",
  "CustomEvent",
  "File",
  "CustomEvent",
  "StorageEvent",
  "requestAnimationFrame",
  "cancelAnimationFrame",
])
  Object.defineProperty(globalThis, k, {
    value: window[k],
    configurable: true,
  });
window.HTMLElement.prototype.scrollTo = window.scrollTo = () => {};
window.matchMedia = () => ({
  matches: false,
  addEventListener() {},
  removeEventListener() {},
});
window.HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
window.HTMLDialogElement.prototype.close = function () {
  this.open = false;
  this.dispatchEvent(new Event("close"));
};
const user = {
  uid: "fake-local",
  id: 1,
  owner: true,
  email: "owner@example.test",
  name: "Example",
  verified: 2000,
  created: 1500,
};
let current = null,
  opened = false;
globalThis.fetch = async (path, options = {}) => {
  const url = new URL(path, location.href).pathname;
  const body = JSON.parse(options.body || "{}");
  if (url === "/api/session")
    return Response.json({
      configured: true,
      registration: opened,
      activation: !current,
      user: current,
    });
  if (url === "/api/auth/activate") return Response.json({ sent: true });
  if (url === "/api/auth/login") {
    current = user;
    return Response.json({ user });
  }
  if (url === "/api/auth/recover") return Response.json({ sent: true });
  assert.equal(options.headers.get("X-Stack-Account"), user.uid);
  if (url === "/api/progress")
    return Response.json({ cursor: 0, more: false, items: {} });
  if (url === "/api/admin/list")
    return Response.json({
      registration: opened,
      stats: { total: 1, paused: 0, pending: 0 },
      users: [{ ...user, role: "owner", last_login: 3000, passed: 0 }],
      events: [],
    });
  if (url === "/api/admin/registration") {
    opened = body.open;
    return Response.json({ registration: opened });
  }
  if (url === "/api/account/logout") {
    current = null;
    return Response.json({ ok: true });
  }
  throw Error(url);
};
const { outputFiles } = await build({
  entryPoints: ["app/main.tsx"],
  bundle: true,
  platform: "node",
  format: "cjs",
  packages: "external",
  jsx: "automatic",
  write: false,
  minify: true,
  plugins: [
    {
      name: "skip-css",
      setup(b) {
        b.onResolve({ filter: /\.css$/ }, (args) => ({
          path: args.path,
          namespace: "style",
        }));
        b.onLoad({ filter: /.*/, namespace: "style" }, () => ({
          contents: "",
          loader: "empty",
        }));
      },
    },
  ],
});
async function until(f, name) {
  for (let i = 0; i < 130; i++) {
    if (f()) return;
    await delay(15);
  }
  throw Error(name + " missing. " + document.body.textContent.slice(0, 160));
}
const buttons = () => [...document.querySelectorAll("button")];
const find = (s) =>
  buttons().find(
    (b) => b.textContent.trim() === s || b.getAttribute("aria-label") === s,
  );
async function click(s) {
  await until(() => find(s) && !find(s).disabled, s);
  find(s).click();
  await delay(40);
}
function fill(name, value) {
  const el = document.querySelector("input[name=" + name + "]");
  assert(el);
  Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype,
    "value",
  ).set.call(el, value);
  el.dispatchEvent(new Event("input", { bubbles: true }));
}
try {
  new Function("require", "module", "exports", outputFiles[0].text)(
    createRequire(import.meta.url),
    { exports: {} },
    {},
  );
  await click("Set up the owner account");
  fill("name", "Test");
  fill("email", user.email);
  await click("Send setup link");
  await click("Back to sign in");
  await click("Forgot password?");
  await click("Send reset link");
  await click("Back to sign in");
  fill("password", "a synthetic phrase");
  await click("Sign in");
  await until(() => find("Profile and progress"), "Course home");
  await delay(30);
  const hint = () => document.querySelector("dialog.teacher-card[open]");
  assert(!hint());
  window.dispatchEvent(
    new CustomEvent("stack-teacher-hint", {
      detail: { hint: "Check the input.", details: "Actual <b>Blue</b>" },
    }),
  );
  await until(hint, "Teacher hint");
  assert.equal(hint().querySelector("pre").textContent, "Actual <b>Blue</b>");
  assert(!hint().querySelector("pre b"));
  await click("Try again");
  await until(() => !hint(), "Dismiss teacher hint");
  await click("Profile and progress");
  await click("Owner dashboard");
  await click("Open registration");
  assert(!opened);
  fill("password", "a synthetic phrase");
  await click("Open registration");
  await click("Close registration");
  assert(opened);
  fill("password", "a synthetic phrase");
  await click("Close registration");
  await until(() => !opened, "owner close");
  await click("Profile");
  await click("Sign out");
  await until(() => !current && find("Sign in"), "sign out");
  assert(!find("Create an account"));
  console.log(
    "PASS account UI, owner prompt, reset, course entry, dashboard, confirmation, open/close, sign-out",
  );
} finally {
  window.close();
}
