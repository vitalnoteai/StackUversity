import test from "node:test";
import assert from "node:assert/strict";
import { matching } from "./filter.mjs";
const docs = [{ topic: "billing" }, { topic: "exports" }];
test("matching topic", () => assert.deepEqual(matching(docs, "exports"), [docs[1]]));
test("missing topic", () => assert.deepEqual(matching(docs, "games"), []));
test("empty catalog", () => assert.deepEqual(matching([], "games"), []));
