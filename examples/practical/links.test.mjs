import test from "node:test";
import assert from "node:assert/strict";
import { links } from "./links.mjs";
test("keep the first occurrence", () => {
  assert.deepEqual(links([{url:"/a"}, {url:"/b"}, {url:"/a"}]), ["/a", "/b"]);
});
// Add empty-list and distinct-link cases.
