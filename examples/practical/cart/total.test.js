const total = require("./total");

test("one item", () => expect(total(8, 1)).toBe(8));

// Add a test for a quantity larger than one.
