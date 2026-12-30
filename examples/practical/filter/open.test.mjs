import { test, expect } from "vitest";
import { open } from "./open.mjs";

test("empty list", () => {
  expect(open([])).toEqual([]);
});

// Add a test with A open, B done and C open. Check titles and order.
