import assert from "node:assert/strict";
import fs from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { readProgress, writeProgress } from "./records.ts";
import { merge } from "./merge.ts";
const db = new DatabaseSync(":memory:");
db.exec(fs.readFileSync("./drizzle/0000_dark_hex.sql", "utf8"));
db.exec(fs.readFileSync("./drizzle/0002_progress_cursor.sql", "utf8"));
const adapter = {
  prepare(sql) {
    return {
      bind(...args) {
        return {
          all: () => ({ results: db.prepare(sql).all(...args) }),
          run: () => db.prepare(sql).run(...args),
        };
      },
    };
  },
  batch(ops) {
    return ops.map((op) => op.run());
  },
};
const origin = "https://test.invalid";
async function read(owner) {
  return (await readProgress(owner, adapter)).json();
}
async function write(owner, changes, site = origin) {
  return (
    await writeProgress(
      owner,
      adapter,
      new Request(origin + "/api/progress", {
        method: "POST",
        headers: { Origin: site, "Content-Type": "application/json" },
        body: JSON.stringify(changes),
      }),
    )
  ).status;
}
assert.equal((await readProgress(undefined, adapter)).status, 401);
assert.equal(await write(undefined, {}), 401);
assert.equal(await write("user", {}, "https://other.invalid"), 403);
assert.equal(await write("user", { "pass.1-level-1": null }), 400);
assert.equal(await write("user", { forbidden: { at: 50, value: 1 } }), 400);
const phone = {
  "pass.1-level-1": { at: 5, value: true },
  "draft.pass.1-level-2": { at: 6, value: { position: 1, typed: "7" } },
};
const desktop = {
  "draft.pass.1-level-2": { at: 10, value: { position: 1, typed: "9" } },
  "pass.1-level-2": { at: 14, value: true },
};
assert.equal(await write("user", phone), 200);
assert.deepEqual(await read("user"), phone);
assert.deepEqual(await read("other"), {});
assert.equal(await write("user", desktop), 200);
assert.equal(await write("user", phone), 200);
assert.deepEqual(await read("user"), merge(phone, desktop));
assert.deepEqual(merge(desktop, phone), merge(phone, desktop));
assert.equal(await write("other", phone), 200);
assert.deepEqual(await read("other"), phone);
console.log(
  "PASS: schema, simultaneous drafts, stale writes, resume, account separation, rejected inputs, origin protection.",
);
const draft = "draft.studio.24-invention";
const previous = "proof.studio.prev.24-invention";
const live = "proof.studio.live.24-invention";
const version = { at: 23, value: { files: { "main.py": "s".repeat(57000) } } };
for (const k of [draft, previous, live])
  assert.equal(await write("studio", { [k]: version }), 200);
assert.equal(await write("studio", { [draft]: { at: 22, value: {} } }), 200);
assert.equal(
  (await read("studio"))[draft].value.files["main.py"].length,
  57000,
);
assert.equal((await read("other"))[draft], undefined);
assert.equal(
  await write("studio", { [draft]: { at: 25, value: "s".repeat(66000) } }),
  400,
);
console.log(
  "PASS: large project drafts, previous release, live release, stale writes and owner isolation",
);
