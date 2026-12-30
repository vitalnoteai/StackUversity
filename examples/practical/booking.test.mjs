import test from "node:test";
import assert from "node:assert/strict";

function reserve(taken, id) {
  // Fix this to reject an ID that is already taken.
  return true;
}

test("free slot", () => assert.equal(reserve([], "09"), true));
test("duplicate slot", () => assert.equal(reserve(["09"], "09"), false));
