// Pass ten chronological pairs via standard input, never a public data file.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
export function analyze(order, pairs, design) {
  if (
    !Array.isArray(pairs) ||
    pairs.length !== 10 ||
    !Array.isArray(order) ||
    order.length !== 10 ||
    order.some((s) => !["FA", "AF"].includes(s))
  )
    throw Error("Supply exactly ten planned pairs");
  let adaptiveOnly = 0,
    fixedOnly = 0,
    both = 0,
    neither = 0,
    missing = 0;
  for (const [i, row] of pairs.entries()) {
    if (typeof row !== "string" || !/^[01?]{2}$/.test(row))
      throw Error("Each pair needs two chronological outcomes, 1, 0 or ?");
    if (row.includes("?")) {
      missing++;
      continue;
    }
    if (row === "11") both++;
    else if (row === "00") neither++;
    else if (row[order[i].indexOf("A")] === "1") adaptiveOnly++;
    else fixedOnly++;
  }
  const completed = 10 - missing,
    delta = adaptiveOnly - fixedOnly,
    different = adaptiveOnly + fixedOnly;
  const result = {
    completed,
    missing,
    adaptiveOnly,
    fixedOnly,
    both,
    neither,
    adaptiveSuccesses: adaptiveOnly + both,
    fixedSuccesses: fixedOnly + both,
    difference: completed ? delta / completed : null,
    conservativeRange: [(delta - missing) / 10, (delta + missing) / 10],
    exactTwoSided: null,
  };
  // Enumerate all label flips for discordant pairs under the sharp null.
  if (
    !missing &&
    design?.asAssigned === true &&
    design?.noInterferenceDefensible === true &&
    design?.lockedBeforeInstruction === true &&
    design?.independentScoring === true
  ) {
    let extreme = 0;
    for (let mask = 0; mask < 2 ** different; mask++) {
      let total = 0;
      for (let j = 0; j < different; j++) total += (mask >> j) & 1 ? 1 : -1;
      if (Math.abs(total) >= Math.abs(delta)) extreme++;
    }
    result.exactTwoSided = extreme / 2 ** different;
  }
  return result;
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const { order } = JSON.parse(
    readFileSync(new URL("plan.json", import.meta.url), "utf8"),
  );
  const { pairs, design } = JSON.parse(readFileSync(0, "utf8"));
  console.log(JSON.stringify(analyze(order, pairs, design), null, 2));
}
