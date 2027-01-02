// Single-line trace contract. Leading and trailing spaces are ignored.
// Never evaluate submitted code.
export function traceMatches(value, expected) {
  return (
    typeof value === "string" &&
    !/[\r\n]/.test(value) &&
    value.trim() === expected
  );
}
