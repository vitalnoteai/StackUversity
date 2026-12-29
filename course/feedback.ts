export function answerDifference(key: string, actual: string) {
  const choices = key.split("¬");
  if (choices.length === 1) return difference(key, actual);
  return (
    "Expected one of " +
    choices.map((v) => JSON.stringify(v)).join(" or ") +
    ". You entered " +
    JSON.stringify(actual) +
    "."
  );
}

export function difference(want: unknown, got: unknown) {
  const expected = String(want),
    actual = String(got ?? "");
  const a = Array.from(actual),
    b = Array.from(expected);
  const at = b.findIndex((c, i) => a[i] !== c);
  const i = at < 0 ? b.length : at;
  const describe = (x?: string) =>
    x === undefined
      ? "end of answer"
      : x === " "
        ? "a space"
        : x === "\n"
          ? "a line break"
          : JSON.stringify(x);
  const details =
    actual === expected
      ? ""
      : " First difference at character " +
        (i + 1) +
        ". Expected " +
        describe(b[i]) +
        ", got " +
        describe(a[i]) +
        ".";
  return (
    "Expected " +
    JSON.stringify(expected) +
    ". You entered " +
    (actual ? JSON.stringify(actual) : "nothing") +
    "." +
    details
  );
}
