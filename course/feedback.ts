// Learners should see where to look next, never the key or a list of
// alternative accepted answers. The same message is used inline and in hints.
export function answerDifference(key: string, actual: string) {
  if (key.includes("¬"))
    return "Recheck the operation and the surrounding code.";
  return difference(key, actual);
}

export function difference(want: unknown, got: unknown) {
  const expected = String(want).trim(),
    actual = String(got ?? "").trim();
  if (!actual) return "Enter a result before checking.";
  if (actual.toLowerCase() === expected.toLowerCase())
    return "Check uppercase and lowercase letters.";
  if (actual.replace(/\s/g, "") === expected.replace(/\s/g, ""))
    return "Check the spacing between words.";
  if (Number.isFinite(Number(expected)))
    return "Trace the calculation again from the supplied input.";
  return "The result differs. Trace the example one operation at a time.";
}
