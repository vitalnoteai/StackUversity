import { focused } from "./applied.ts";
import type { Objective } from "./program.ts";

// A second, changing input tests transfer after the individual operation.
// This lab checks a result, never whether a learner ran a particular vendor product.
type Fields = Record<string, string | number>;
function lab(
  title: string,
  rule: string,
  example: string,
  input: string,
  expected: Fields,
  hints: string[],
) {
  return { title, rule, example, input, expected, hints };
}
export function incident(
  o: Objective,
  variant = 0,
  legacy = false,
  controls?: { n: number; b: number },
) {
  const j = Number(o.id.slice(-2)) || 1;
  const k =
    (o.id.split("").reduce((a, c) => a * 7 + c.charCodeAt(0), 0) +
      31 * variant) %
    97;
  const n = controls?.n ?? 3 + (k % 13),
    b = controls?.b ?? 2 + (k % 5),
    m = n + b;
  const path = o.id.split("-")[0];
  const task = !legacy && focused(o, variant, n, b, m);
  if (task) return task;
  const orders = () =>
    lab(
      "Rescue the night dispatch",
      "Only paid rows count. Keep the first paid row per text ID. Quarantine a later paid row if its quantity changes. A retry never adds units.",
      "Paid 01×3, paid 01×4, paid 02×2 gives five units and flags 01.",
      "id,state,units\n0" +
        n +
        ",paid," +
        n +
        "\n" +
        n +
        ",paid," +
        b +
        "\n0" +
        n +
        ",paid," +
        n +
        "\n0" +
        n +
        ",paid," +
        m +
        "\nB,void,9\nX,paid,1",
      { units: m + 1, conflictingID: "0" + n },
      [
        "Count X as well as the two different numeric-looking text IDs.",
        "Keep the leading zero on the repeated key.",
      ],
    );
  const agent = () =>
    lab(
      "Review a risky generated patch",
      "Only the handler may change. A repeated key returns the stored total regardless of the new quantity. The supplied regression must still detect a duplicate write.",
      "For saved 5 and retry 7, return 5. A test accepting any value over 4 misses the fault.",
      "Existing total " +
        m +
        " · retry +" +
        b +
        "\nA  handler: if seen, return saved + qty\nB  tests:   assert result >= saved\nC  handler: if seen, return saved\nD  config:  bypass validation",
      { keepHunk: "C", expectedTotal: m, brokenTotal: m + b },
      [
        "Keep just the handler edit that avoids a second write.",
        "The saved amount is authoritative.",
        "Replay hunk A separately, including the retry.",
      ],
    );
  const git = () =>
    lab(
      "Save the staged rescue",
      "A normal commit takes the index. Unstaged changes remain in the working tree. Compare the working file with the index by subtracting the staged count.",
      "HEAD 2, staged 4, working 7 gives a new committed value of 4 and a pending increase of 3.",
      "main: seats=" +
        n +
        "\nindex: seats=" +
        m +
        "\nworking: seats=" +
        (m + b) +
        "\nRun git commit -m 'restore capacity' without -a.",
      { committed: m, unstagedIncrease: b },
      [
        "Use the middle snapshot.",
        "Subtract the staged value from the working value.",
      ],
    );
  const study = () =>
    lab(
      "Challenge the result",
      "Match run revision and input set before comparing. Improvement is baseline time minus candidate time. A slower run counts against the claim.",
      "Reference D on v1 takes 11 s. A 9 s run on v1 and D saves 2 s. A faster v2 result is ineligible.",
      "Baseline · set S" +
        n +
        " / v2 / " +
        m +
        " s\nA · S" +
        n +
        " / v1 / 1 s\nB · S" +
        n +
        " / v2 / " +
        (variant ? m + b : n) +
        " s\nC · S" +
        b +
        "x / v2 / 2 s",
      { matched: "B", secondsSaved: variant ? -b : b },
      [
        "Match both revision and set, even if a different run is faster.",
        "Subtract in the requested order. A regression has a negative sign.",
      ],
    );
  const build = () =>
    lab(
      "The volunteer queue",
      "A viewer cannot write. For an editor, the first event creates a row, an identical retry returns it, and an altered retry is a conflict. Map those to 403, 201, 200 and 409 respectively.",
      "Viewer P→403. Editor P×1→201, P×1→200. One row persists.",
      "1  editor Q×" +
        n +
        "\n2  viewer R×" +
        b +
        "\n3  editor Q×" +
        n +
        "\n4  editor Q×" +
        m +
        "\n5  editor S×" +
        b,
      { status2: 403, status4: 409, persistedUnits: m },
      [
        "Check permissions before storage.",
        "An existing key with a different payload conflicts.",
        "Only the first Q and S write.",
      ],
    );
  const math = () =>
    lab(
      "Calibrate a sensor",
      "Residual = observed minus predicted. A signed average can hide errors. Mean absolute error averages the magnitudes. Round to four decimals.",
      "Residuals −2 and +2 have a mean of zero but a mean absolute error of two.",
      "Forecast  " +
        m +
        ", " +
        m +
        ", " +
        m +
        "\nObserved  " +
        n +
        ", " +
        (m + b) +
        ", " +
        (m + 3 * b),
      { lastResidual: 3 * b, meanAbsoluteError: (5 * b) / 3 },
      [
        "Subtract the last predicted value from the last observation.",
        "Ignore signs, add all three magnitudes and divide by three. Round to four decimals.",
      ],
    );
  const network = () =>
    lab(
      "Rebuild a tiny prediction",
      "A unit computes weight times input plus bias. ReLU replaces negatives with zero. The next layer sums both outputs.",
      "At input 3, weights 1 and −1 with zero biases give 3 and 0 after ReLU. Total 3.",
      "Input " +
        b +
        "\nUnit A  weight " +
        n +
        " · bias −1\nUnit B  weight −2 · bias " +
        (variant ? 3 * b : 0) +
        "\nApply ReLU to each, then sum.",
      { rawB: variant ? b : -2 * b, output: n * b - 1 + (variant ? b : 0) },
      [
        "Compute B before clipping.",
        "Clip B only if negative. Include A’s bias once.",
      ],
    );
  const trace = () =>
    lab(
      "Find the first impossible booking",
      "Track accepted reservations minus cancellations in time order. A release returns capacity. Reject an entire request if it exceeds the remaining capacity, then continue.",
      "Capacity 4. Book 3, reject 2, release 1. Two seats remain.",
      "Capacity " +
        m +
        "\nA book " +
        n +
        "\nB release 1\nC book " +
        (variant ? b + 1 : b + 2) +
        "\nD book " +
        b,
      { rejected: variant ? "D" : "C", free: variant ? 0 : 1 },
      [
        "After B, compare each request to the remaining capacity.",
        "Leave state unchanged for a failed event.",
      ],
    );
  const queue = () =>
    lab(
      "Reconstruct a single-server queue",
      "Start a job at the later of its arrival and the previous finish. Wait excludes its own running time.",
      "A finishes at 7. B arrives at 5 and runs for 3. Its wait is 2 and finish is 10.",
      "A arrives 0 · duration " +
        m +
        "\nB arrives " +
        n +
        " · duration " +
        b +
        "\nC arrives " +
        (m + 1) +
        " · duration 2",
      { waitB: b, finishC: m + b + 2 },
      ["B waits until A is finished.", "B is still running when C arrives."],
    );
  const media = () =>
    lab(
      "Conform a clip for review",
      "A frame interval includes its first frame and excludes the stop frame. Crop coordinates use the same convention. Return seconds and pixel width.",
      "Frames [10, 70) at 30 fps last 2 seconds. Crop [20, 200) is 180 pixels wide.",
      "Frames [" +
        n +
        ", " +
        (n + b * 24) +
        ") · 24 fps\nCrop x [" +
        b +
        ", " +
        (b + 16 * m) +
        ")",
      { seconds: b, width: 16 * m },
      [
        "Divide the frame difference by the frame rate.",
        "Subtract the left boundary from the right.",
      ],
    );
  const evidence = () =>
    lab(
      "Audit a handbook answer",
      "Prefer the newest applicable signed notice. Ignore drafts. A quote must support the final answer even if more sources repeat the obsolete rule.",
      "Signed A allows 20. Signed B later removes 2. Cite B for the change and report 18.",
      "1 Apr · A · signed · limit " +
        m +
        "\n3 Apr · B · signed · subtract " +
        b +
        " from A\n4 Apr · C · draft · reset to 30\nAssistant claims 30.",
      { changeSource: "B", correctLimit: n },
      [
        "The draft does not supersede a signed notice.",
        "Apply the adjustment once to A.",
      ],
    );
  const research = () =>
    lab(
      "Reconcile a review bibliography",
      "Count unique works by persistent ID. Group all versions of a work, then retain the latest eligible version. Exclude withdrawn records first.",
      "X v1, X v2, Y v1 withdrawn → one work, X v2.",
      "Q v" +
        n +
        "\nR v1\nQ v" +
        m +
        " withdrawn\nR v2\nS v1 withdrawn\nQ v" +
        (n + 1),
      { works: 2, versionQ: n + 1 },
      [
        "R has two versions but one ID. S was withdrawn.",
        "Reject the withdrawn version before comparing Q version numbers.",
      ],
    );
  if (
    (path === "t22" && j >= 28 && j <= 30) ||
    (path === "t09" && (j === 5 || j === 6))
  )
    return lab(
      "Inspect a constrained design revision",
      "Choose the only preview that preserves the specified elements and meets the new brief. The background may change. Count every candidate that violates any condition.",
      "A brief preserves a square badge and requests two trees. A three-tree image or a round badge each fails.",
      "Fix the sky. Keep the square badge and exactly " +
        n +
        " windows.\nA · blue sky, square badge, " +
        (variant ? n : m) +
        " windows\nB · blue sky, circular badge, " +
        n +
        " windows\nC · blue sky, square badge, " +
        (variant ? m : n) +
        " windows",
      { keep: variant ? "A" : "C", rejected: 2 },
      [
        "Check the count and the badge independently.",
        "Count every failed candidate once.",
      ],
    );
  if (path === "t22" && j >= 31 && j <= 33)
    return lab(
      "Reproduce a generation graph",
      "To isolate a sampler change keep the prompt, seed and model revision fixed. The output preview cannot restore those settings.",
      "A render used revision r3 and seed 8. Keep both for the comparison.",
      "Original uses prompt 'blue cup', revision r" +
        n +
        ", seed " +
        m +
        ".\nRebuild uses the same prompt but revision r" +
        m +
        ", seed " +
        b +
        ". Repair both settings.",
      { revision: "r" + n, seed: m },
      [
        "Recover the original weight revision including its prefix.",
        "Read the seed of the first run.",
      ],
    );
  if (path === "t22" && [25, 26, 27].includes(j))
    return lab(
      "Audit the narration transcript",
      "Compare the produced speech with the script. Word error rate is substitutions plus insertions plus deletions, divided by reference words. Enter the rate as a decimal to four places.",
      "One omission and one substitution in eight words gives two errors and a rate of 0.25.",
      "Reference " +
        10 * m +
        " words · " +
        n +
        " substitutions · " +
        b +
        " insertions · " +
        (variant + 1) +
        " deletions",
      { errors: m + 1 + variant, rate: (m + 1 + variant) / (10 * m) },
      [
        "Include all three error types.",
        "Divide by the original script length.",
      ],
    );
  if (path === "t22" && [22, 23, 24].includes(j))
    return lab(
      "Compare predicted regions",
      "Intersection over union measures overlap. Add both areas and subtract the overlap once for the union. Divide overlap by union to four decimals.",
      "Two regions of area 8 and 6 sharing 4 have union 10 and IoU 0.4.",
      "Predicted " +
        m +
        " pixels · labeled " +
        (m + 2) +
        " pixels · shared " +
        n +
        " pixels",
      { union: 2 * m + 2 - n, iou: n / (2 * m + 2 - n) },
      [
        "Shared pixels were counted twice.",
        "Use the intersection as the numerator.",
      ],
    );
  if (path === "t22" && j === 18)
    return lab(
      "Prevent future data leakage",
      "Use the latest feature published no later than prediction time. A record generated earlier but published later is unavailable.",
      "Prediction at minute 9. Publications at minutes 5 and 10. Use 5, age 4.",
      "Prediction at minute " +
        m +
        "\nA published at " +
        n +
        "\nB published at " +
        (m + (variant ? -1 : 1)),
      { row: variant ? "B" : "A", age: variant ? 1 : b },
      [
        "Exclude future publication times before choosing.",
        "Subtract the usable publication time from prediction time.",
      ],
    );
  if (path === "t03")
    return lab(
      "Debug the wrong run target",
      "A breakpoint stops before the selected statement executes. Step Over runs the line. If a value is wrong at the breakpoint, trace its last assignment. For notebook cells, run from a clean kernel.",
      "x = 4 then a stop on x += 5 shows 4 before and 9 after.",
      "Selected target: demo" +
        b +
        "\nOther target: demo" +
        n +
        "-old sets count to 99.\nSelected source sets count = " +
        n +
        " then stops just before count " +
        (variant ? "-= " : "+= ") +
        b,
      { target: "demo" + b, before: n, after: variant ? n - b : m },
      [
        "Use the selected project or notebook.",
        "The stopped line has not run yet.",
        "Apply the signed update once.",
      ],
    );
  if (path === "t04" && [18, 19, 20].includes(j))
    return lab(
      "Distinguish matrix operations",
      "For A times A, the top-left cell is the first row dotted with the first column. For elementwise multiplication, it is just the square of the first element.",
      "Rows [1,2], [3,4] give 7 for matrix multiplication and 1 for elementwise multiplication.",
      "A rows [" + b + ", " + n + "], [2, 1]",
      { matrix: b * b + n * 2, elementwise: b * b },
      [
        "Add the diagonal square and the off-diagonal product.",
        "Ignore neighboring cells.",
      ],
    );
  if (path === "t04" && [22, 23, 24, 25, 29, 30].includes(j))
    return lab(
      "Trace a list pipeline",
      "Map adds the same constant to every element. Reduce sums the resulting values. Keep the steps separate to distinguish the original input from the transformed list.",
      "Map +2 on [1,4] produces [3,6], sum 9.",
      "Input [" +
        n +
        ", " +
        m +
        "]\nMap add " +
        b +
        " then reduce by addition.",
      { first: m, sum: n + m + 2 * b },
      [
        "Add once to the first item.",
        "Both items are transformed before the sum.",
      ],
    );
  if (
    (path === "t04" && [27, 28].includes(j)) ||
    (path === "t23" && [6, 7].includes(j))
  )
    return lab(
      "Single-step the virtual machine",
      "A load sets the accumulator. Add and multiply update it in sequence. Return exposes the final value.",
      "LOAD 4, ADD 2, MUL 3 gives 6 before multiplication and returns 18.",
      "LOAD " + n + "\nADD " + b + "\nMUL 2\nRETURN",
      { afterAdd: m, returned: 2 * m },
      ["Start with the loaded number.", "Multiply the intermediate result."],
    );
  if (path === "t05" && j >= 10 && j <= 12)
    return lab(
      "Repair a release announcement",
      "For a stable version a compatible feature uses feat and increments minor, resetting patch. A compatible repair uses fix and increments patch.",
      "At 2.3.1 a repair is fix and gives 2.3.2.",
      "Current 2." +
        n +
        "." +
        b +
        " · " +
        (variant
          ? "add a backward-compatible export option"
          : "correct an existing export bug"),
      {
        type: variant ? "feat" : "fix",
        version: variant ? "2." + (n + 1) + ".0" : "2." + n + "." + (b + 1),
      },
      [
        "Decide whether behavior is being added or restored.",
        "Only an increment above patch resets patch to zero.",
      ],
    );
  if ((path === "t05" && j >= 14) || (path === "t06" && j <= 5))
    return lab(
      "Recover a disposable environment",
      "A rebuild restores declared versions. A change made only in a live terminal disappears. Keep version labels complete.",
      "Configured v3, temporary v4. A clean rebuild yields v3. Persist v4 in configuration if required.",
      "Setup file requests v" +
        n +
        ". Terminal installs v" +
        m +
        " for a test. The agreed new target is v" +
        (m + 1) +
        ".",
      { afterRebuild: "v" + n, persist: "v" + (m + 1) },
      [
        "Read the setup file first.",
        "Record the agreed target with the v prefix.",
      ],
    );
  if (path === "t10" && [18, 19].includes(j))
    return lab(
      "Restore form validation",
      "A valid seat count is an integer from 1 through the inclusive maximum. Do not coerce text inputs. Choose the one valid row.",
      "For max 5, the number 5 passes while the string '5' and 0 fail.",
      "Maximum " +
        m +
        "\nA · " +
        (variant ? 0 : m) +
        "\nB · text '" +
        n +
        "'\nC · " +
        (variant ? n : m + 1),
      { record: variant ? "C" : "A", value: variant ? n : m },
      [
        "Check the type before range.",
        "Enter the numeric value from the accepted row.",
      ],
    );
  if (
    (path === "t12" && [17, 18, 19].includes(j)) ||
    (path === "t16" && [7, 8, 9, 10].includes(j))
  )
    return lab(
      "Test an ownership policy",
      "A user may read only rows they own. Use the verified identity and ignore a different identity supplied by a form.",
      "Identity U1 sees U1’s 3 rows even when a form requests U2’s 7 rows.",
      "Verified U" +
        n +
        " · supplied U" +
        m +
        "\nU" +
        n +
        " owns " +
        b +
        " rows. U" +
        m +
        " owns " +
        m +
        " rows.",
      { owner: "U" + n, rows: b },
      [
        "Trust the authenticated session.",
        "Count only rows belonging to the verified user.",
      ],
    );
  if (path === "t12" && j >= 20 && j <= 24)
    return lab(
      "Plan a safe schema change",
      "A required column cannot contain missing values. Backfill missing values in batches before enforcing the constraint. Round batch counts up.",
      "Ten nulls at four per batch need three batches.",
      "Existing rows " +
        m * 10 +
        " · missing new field " +
        (b * n + variant) +
        " · batch size " +
        b,
      { toBackfill: b * n + variant, batches: n + variant },
      [
        "Count only rows missing the field.",
        "A partial final batch still requires one operation.",
      ],
    );
  if ((path === "t15" && j >= 16 && j <= 18) || (path === "t18" && j === 24))
    return lab(
      "Reconcile a load report",
      "Each simulated user runs the given number of requests. Throughput is total requests divided by elapsed seconds. Include both failures and successes.",
      "Four users making five requests each in ten seconds give 20 requests and 2 per second.",
      "Users " +
        n +
        " · requests per user " +
        b +
        " · elapsed " +
        b +
        " seconds",
      { requests: n * b, perSecond: n },
      ["Multiply users by requests per user.", "Divide by elapsed time."],
    );
  if (path === "t16" && [11, 12, 19, 20, 21].includes(j))
    return lab(
      "Verify a rotation record",
      "Keep only the approved revision active. A previous credential must be retired after migration. Record version labels only. Never use real secrets.",
      "v1 replaced by v2. Clients use v2 and v1 is retired.",
      "Approved revision v" +
        m +
        " · " +
        n +
        " clients use it. " +
        b +
        " clients still use v" +
        n +
        ".",
      { move: b, retire: "v" + n },
      [
        "Count clients on the previous version.",
        "Name the superseded version including v.",
      ],
    );
  if (path === "t17" && [11, 12, 13, 14, 15, 16, 22, 23].includes(j))
    return lab(
      "Reconcile replica health",
      "Desired replicas include instances still starting. Only ready instances can serve. Separate missing instances from running but unready ones.",
      "Desired 7, running 5 and ready 4 means 2 missing and 1 unready.",
      "Desired " + (m + 2) + " · running " + m + " · ready " + n,
      { missing: 2, unready: b, available: n },
      [
        "Subtract running from desired.",
        "Subtract ready from running.",
        "Return only ready replicas.",
      ],
    );
  if (path === "t18" && j <= 7)
    return lab(
      "Recover a failed pipeline",
      "Build and checks must succeed on the exact revision being released. A passing test on an older revision cannot authorize promotion.",
      "Build r2 passed. Tests r1 passed. Retest r2 before promotion.",
      "Build r" +
        m +
        " passed. Checks r" +
        (variant ? m : n) +
        " passed. Candidate r" +
        m +
        ".",
      { target: "r" + m, decision: variant ? "promote" : "retest" },
      [
        "Keep the revision prefix.",
        "Type promote or retest. Match revisions exactly.",
      ],
    );
  if (path === "t23" && [8, 9, 10, 11, 12].includes(j))
    return lab(
      "Profile parallel work",
      "With equal independent work, each worker handles its share. Total elapsed time includes one serial setup, even with perfect parallelism.",
      "12 units split over 3 workers take 4 time units plus 2 for setup, giving 6.",
      "Compute units " +
        m * b +
        " · workers " +
        b +
        " · setup " +
        n +
        " · unit time 1",
      { perWorker: m, elapsed: m + n },
      ["Divide work by workers.", "Add setup once after parallel work."],
    );
  if (path === "t23" && [16, 20].includes(j))
    return lab(
      "Check an integer witness",
      "An integer strictly between two bounds cannot equal either endpoint. Find the smallest valid value and the number of distinct solutions.",
      "For x > 2 and x < 6 the first is 3 and the count is 3.",
      "Integer x > " + n + " and x < " + m,
      { first: n + 1, count: b - 1 },
      [
        "Add one to the lower bound.",
        "Remove the two endpoints when counting integers.",
      ],
    );
  if (path === "x01" && [11, 29].includes(j))
    return lab(
      "Balance a context budget",
      "Reserve output first and fit the prompt plus sources inside the remaining allowance. Remove only the excess.",
      "Capacity 1000, reserve 200, input 900. Keep 800 and remove 100.",
      "Capacity " +
        100 * m +
        " · reserve " +
        100 * b +
        " · proposed input " +
        (100 * n + b),
      { maximum: 100 * n, remove: b },
      ["Subtract the output reserve.", "Reduce proposed input to the maximum."],
    );
  if (path === "x01" && [31, 32].includes(j))
    return lab(
      "Minimize the handoff",
      "The task needs category counts only. Exclude personal identifiers and do not release a report before approval.",
      "Keep category and count. Drop address. With no approval, hold.",
      "Columns category, count and " +
        (variant ? "phone" : "email") +
        ". Approval " +
        (variant ? "received for aggregate only" : "pending") +
        ".",
      {
        remove: variant ? "phone" : "email",
        aggregate: variant ? "send" : "hold",
      },
      [
        "Drop the contact field.",
        "Enter send or hold for the sanitized aggregate.",
      ],
    );
  if (path === "x04" && [1, 2, 6, 7, 8, 13, 16, 17].includes(j))
    return lab(
      "Locate an invalid dependency",
      "Core modules may depend on interfaces. Only adapters may import vendor clients. Use the changed module and select its replacement dependency.",
      "If Core imports DatabaseSDK, change Core to import a port. The adapter implements that port.",
      "Module M" +
        n +
        " is core and imports VendorSDK. Module M" +
        m +
        " is an adapter and imports VendorSDK. Available port P" +
        b +
        ".",
      { repair: "M" + n, use: "P" + b },
      [
        "Find the non-adapter import.",
        "The port belongs at the boundary. Keep the P prefix.",
      ],
    );
  if (path === "x06" && [4, 5, 12].includes(j))
    return lab(
      "Step a recurrent state",
      "Each update halves the old state before adding the next input. Use the updated state on the second step.",
      "State 8 plus input 2 gives 6 after halving first, then input 1 gives 4.",
      "Initial " + 4 * n + " · first input " + 2 * b + " · second input " + b,
      { step1: 2 * m, step2: m + b },
      ["Divide only the old state by two.", "Start from your first result."],
    );
  if (path === "x06" && [6, 7].includes(j))
    return lab(
      "Apply the attention mask",
      "A causal mask excludes future positions. For two visible values with equal weights, take their mean and ignore all future values.",
      "Values 2 and 6 are visible, 99 is masked. The result is 4.",
      "Visible values " + 2 * n + ", " + 2 * b + " · masked value " + m * 10,
      { ignored: m * 10, output: m },
      ["Locate the future value.", "Average only the two visible values."],
    );
  if (path === "x06" && [17, 18, 19, 20].includes(j))
    return lab(
      "Retest the original task",
      "Forgetting is the old accuracy minus the retained accuracy in percentage points. Compare with the permitted loss.",
      "Old 90%, retained 86%, limit 3 points. Loss 4 exceeds budget.",
      "Old accuracy 90% · retained " +
        (90 - b) +
        "% · limit " +
        (b + (variant ? 1 : -1)) +
        " points",
      { loss: b, decision: variant ? "pass" : "fail" },
      [
        "Subtract accuracies in percentage points.",
        "Type pass when loss is at most the limit.",
      ],
    );
  if (path === "x07" && [16, 17].includes(j))
    return lab(
      "Choose the best response",
      "Fix the opponent’s move, compare the resulting payoffs and select the largest. Ignore the other column.",
      "Against left, payoffs A=3 and B=4 favor B by 1.",
      "Opponent chooses " +
        (variant ? "right" : "left") +
        "\nLeft A=" +
        m +
        " B=" +
        n +
        "\nRight A=" +
        n +
        " B=" +
        m,
      { response: variant ? "B" : "A", advantage: b },
      ["Read only the selected column.", "Subtract the lower payoff."],
    );
  if (path === "x07" && [8, 9, 10].includes(j))
    return lab(
      "Trace a lost update",
      "Each worker reads the original count before either writes. Last writer wins. Compare the final count with serialized execution.",
      "Start 4, add 2 then 3 using stale reads. Last write 7, correct serial value 9.",
      "Start " +
        n +
        ". A and B read. A adds " +
        b +
        ". B adds 1. Write order " +
        (variant ? "B then A" : "A then B") +
        ".",
      { stored: variant ? m : n + 1, serial: m + 1 },
      [
        "Apply only the last worker’s change to the original.",
        "For the serial total include both increments.",
      ],
    );

  if ((path === "x08" && j === 1) || (path === "t01" && j <= 2))
    return lab(
      "Recover the hidden extension",
      "A file’s final suffix determines its extension. Preserve the base name exactly and remove only the extra suffix. Enter the current extension without the dot and the corrected filename.",
      "notes.py.txt has extension txt. Remove only .txt to obtain notes.py.",
      "Current file: run" +
        n +
        (variant ? ".html.rtf" : ".py.txt") +
        "\nTarget: " +
        (variant ? "HTML page (.html)" : "Python script (.py)"),
      {
        extension: variant ? "rtf" : "txt",
        filename: "run" + n + (variant ? ".html" : ".py"),
      },
      ["Read after the final dot.", "Keep the number and the target suffix."],
    );
  if ((path === "x08" && j === 2) || (path === "x10" && [2, 3].includes(j)))
    return lab(
      "Follow a variable",
      "Execute from top to bottom. On each line use the most recent value of the name. Multiplication uses *.",
      "x = 3 then x = x + 2 gives 5. print(x * 2) displays 10.",
      "x = " + n + "\nx = x + " + b + "\nprint(x * 3)",
      { x: m, output: m * 3 },
      [
        "Add the second line’s amount.",
        "Only the display value is multiplied.",
      ],
    );
  if (
    (path === "t01" && j >= 13 && j <= 15) ||
    (path === "x10" && j === 1) ||
    (path === "x10" && j === 5)
  )
    return lab(
      "Spot environment drift",
      "The lockfile pins an exact release. A larger installed minor version still differs. Identify the mismatched package and restore the full pinned value.",
      "Lock A 1.4.0 vs installed A 1.5.0 calls for A and 1.4.0.",
      "Locked A 2." +
        n +
        ".0 · B 3." +
        b +
        ".0\nInstalled A 2." +
        (variant ? n : n + 1) +
        ".0 · B 3." +
        (variant ? b + 1 : b) +
        ".0",
      {
        package: variant ? "B" : "A",
        version: variant ? "3." + b + ".0" : "2." + n + ".0",
      },
      [
        "Compare the entire version string.",
        "Read the target from the lockfile.",
      ],
    );
  if (path === "t01" && j >= 16)
    return lab(
      "Size a sandbox VM",
      "A virtual machine consumes host memory. Keep the stated reserve for the host and allocate only whole machines. Ignore overhead in this exercise.",
      "10 GiB with 2 reserved and 4 per guest permits 2 guests.",
      "Host " + m * 2 + " GiB · reserve " + 2 * b + " GiB · each guest 2 GiB",
      { availableGiB: 2 * n, guests: n },
      ["Subtract the reserve first.", "Divide usable memory by guest size."],
    );
  if (path === "t02" && [1, 6, 9, 14].includes(j))
    return lab(
      "Separate a name from text",
      "Quotation marks preserve the characters inside. Without them the interpreter looks up a variable. Enter what each line displays without quotes.",
      "If x=7, print('x') displays x. print(x) displays 7.",
      "tag" + b + " = " + n + "\nprint('tag" + b + "')\nprint(tag" + b + ")",
      { line1: "tag" + b, line2: n },
      ["Read the quoted characters literally.", "Look up the stored value."],
    );
  if (
    path === "t04" &&
    [1, 2, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 19, 21, 26].includes(j)
  )
    return lab(
      "Repair an array boundary",
      "This collection starts at index zero. Its length is the count of elements, so the last valid index is one less than its length. A slice from index 1 skips the first item.",
      "[8, 2, 4] has final index 2. Skipping 8 gives a sum of 6.",
      "values = [" +
        n +
        ", " +
        m +
        ", " +
        b +
        (variant ? ", 1" : "") +
        "]\nThe old loop reads through index length, causing an extra read.",
      { lastIndex: variant ? 3 : 2, sumAfterFirst: m + b + variant },
      ["Count elements, then subtract one.", "Skip only the first element."],
    );
  if (
    (path === "t04" && [4, 5].includes(j)) ||
    (path === "t10" && [9, 10, 11, 12].includes(j))
  )
    return lab(
      "Fit a responsive card",
      "Content-box adds left and right padding outside the content. Border-box includes both in the declared width. There is no border or margin.",
      "Width 100 and 5 padding per side produces a 110 outer width for content-box and 100 for border-box.",
      "Declared " +
        m * 10 +
        "px · padding " +
        b +
        "px each side · " +
        (variant ? "border-box" : "content-box"),
      {
        outerPixels: variant ? m * 10 : m * 10 + 2 * b,
        contentPixels: variant ? m * 10 - 2 * b : m * 10,
      },
      [
        "Check whether the declared width already includes padding.",
        "Subtract both sides from the outer width.",
      ],
    );
  if (path === "t04" && j >= 32)
    return lab(
      "Replay a bitwise testbench",
      "For each pair of bits, AND is 1 only if both are 1. XOR is 1 only if the two differ. Keep both output digits.",
      "Inputs 10 and 11 give AND 10 and XOR 01.",
      variant ? "A=01 B=11" : "A=10 B=01",
      { and: variant ? "01" : "00", xor: variant ? "10" : "11" },
      ["Compare matching bit positions.", "Include any leading zero."],
    );
  if (path === "t10" && j === 20)
    return lab(
      "Scale a chart",
      "A linear scale anchored at zero multiplies each input by range maximum divided by domain maximum.",
      "Domain 0 to 10 on a 200 pixel scale maps 3 to 60.",
      "Domain [0," +
        m +
        "] · range [0," +
        m * 10 +
        "] · values " +
        b +
        ", " +
        n,
      { pixel1: 10 * b, pixel2: 10 * n },
      [
        "Multiply the first value by pixels per unit.",
        "Use the same factor for the second value.",
      ],
    );
  if (path === "t10" && [21, 22, 23].includes(j))
    return lab(
      "Repair the mesh draw",
      "A position buffer has three 32-bit floats per vertex. Each float takes four bytes. Each independent triangle needs three vertices without indexing.",
      "Two triangles need six vertices, 18 floats and 72 bytes.",
      "Triangle list · " + n + " triangles · no index buffer · positions only",
      { vertices: 3 * n, bytes: 36 * n },
      [
        "There are three vertices per triangle.",
        "Multiply vertex count by three components and four bytes.",
      ],
    );
  if (path === "t10" && j >= 24)
    return lab(
      "Rebuild a timeline",
      "A tween starts after its delay and runs for its duration. A second tween starts as soon as the first ends.",
      "Start at 2 s, play 4 s then 3 s. The second starts at 6 s and ends at 9 s.",
      "Delay " +
        b +
        " s · first duration " +
        n +
        " s · second duration " +
        m +
        " s",
      { secondStart: m, finish: 2 * m },
      ["Add the delay once.", "Add the second duration to its start."],
    );
  if (path === "t13" && [14, 15, 16, 17].includes(j))
    return lab(
      "Repair a scene transform",
      "A child’s world position is parent translation plus parent scale times child local position. Consider one axis, without rotation. Reparenting to the world while keeping the transform preserves that world position.",
      "Parent x=2 and scale=3. A child at local x=4 appears at x=14. Its local x becomes 14 after detaching to the world.",
      "Parent x=" +
        n +
        " · parent scale=" +
        b +
        " · child local x=" +
        (variant ? -2 : 2),
      {
        scaledOffset: variant ? -2 * b : 2 * b,
        worldX: n + (variant ? -2 : 2) * b,
      },
      [
        "Multiply the local coordinate by the scale. Keep the sign.",
        "Add parent position once.",
      ],
    );
  if (path === "t14" && [2, 3, 4, 5, 6, 7, 8, 9, 10].includes(j))
    return lab(
      "Restore a missing diagram link",
      "A handoff starts at the source and points to its consumer. Rebuild the missing directed edge so the three recorded steps are connected in order.",
      "A → B → C with A → B present needs B → C.",
      "Expected order N" +
        n +
        " → Q" +
        m +
        " → R" +
        b +
        "\nCurrent edge " +
        (variant ? "Q" + m + " → R" + b : "N" + n + " → Q" + m),
      { from: variant ? "N" + n : "Q" + m, to: variant ? "Q" + m : "R" + b },
      [
        "Find the missing edge in the ordered trace.",
        "Keep each node’s prefix and number.",
      ],
    );
  if (path === "t15" && j >= 24)
    return lab(
      "Triage a quality report",
      "Regressions are issues newly present after a change. Only IDs in the original report can count as resolved.",
      "Original A,B and new B,C means A resolved and C introduced.",
      "Original X" +
        n +
        ", Y" +
        b +
        "\nAfter " +
        (variant ? "X" + n : "Y" + b) +
        ", Z" +
        m,
      { resolved: variant ? "Y" + b : "X" + n, introduced: "Z" + m },
      ["Which ID disappeared?", "Find the new ID."],
    );
  if (path === "t19" && j >= 19)
    return lab(
      "Prevent join multiplication",
      "An inner join emits one record per matching pair. Separate row counts from distinct join keys.",
      "Key X occurs 2 times on the left and 3 times on the right. It produces 6 rows for one key.",
      "A left ×" + n + " and right ×" + b + "\nB left ×1 and right ×" + variant,
      { rows: n * b + variant, keys: 1 + variant },
      [
        "Multiply counts for each key then add.",
        "Count only keys found on both sides.",
      ],
    );
  if (path === "t20" && j >= 7 && j <= 12)
    return lab(
      "Fit a training batch",
      "Pad every sequence to the longest length in the batch. Attention masks mark real tokens as 1 and padding as 0.",
      "Lengths 3 and 5 produce 10 slots and two zeros in the mask.",
      "Two token sequences of lengths " + n + " and " + m,
      { slots: m * 2, padding: b },
      [
        "Use the longest length twice.",
        "Subtract the shorter length from the longer.",
      ],
    );
  if (path === "t23" && [17, 18, 19].includes(j))
    return lab(
      "Discharge a proof goal",
      "Use exactly one assumption whose proposition matches the goal. A function from P to Q must be applied to evidence of P to conclude Q.",
      "With hp : P and f : P → Q, the proof of Q applies f to hp.",
      "a" +
        n +
        " : P\nb" +
        m +
        " : R\nf : " +
        (variant ? "R" : "P") +
        " → Q\nGoal Q. Give the function name and the argument name separately.",
      { function: "f", argument: variant ? "b" + m : "a" + n },
      [
        "Select the function that concludes Q.",
        "Find the hypothesis on the left of its arrow.",
      ],
    );
  if (path === "t23" && j === 33)
    return lab(
      "Read a block diagram",
      "Gain multiplies a signal. A subsequent bias is added after the multiplication.",
      "Input 2 → gain 4 → bias 1 gives 9.",
      "Source " +
        n +
        " → Gain " +
        b +
        " → Bias " +
        (variant ? -1 : 1) +
        " → Scope",
      { afterGain: n * b, scope: n * b + (variant ? -1 : 1) },
      ["Multiply source by gain.", "Add the signed bias."],
    );
  if (path === "t24" && [15, 16].includes(j)) return research();
  if (path === "t24" && [17, 18, 19, 20].includes(j))
    return lab(
      "Repair a stale reference",
      "A citation key must match a bibliography entry exactly. After correcting the source, render the document again before checking the output.",
      "A citation of paper2 with only paper12 in the bibliography needs paper12 and a rebuild.",
      "Cited study" +
        n +
        " · bibliography has study" +
        m +
        " for this paper. Cached output still shows a missing reference.",
      { correctKey: "study" + m, action: "render" },
      [
        "Read the identifier from the bibliography field.",
        "Type render or reuse.",
      ],
    );
  if (path === "t24" && [21, 22, 23, 24].includes(j))
    return lab(
      "Validate a research release",
      "A rerun must cite the specific version containing the data and script. A concept identifier can refer to several releases.",
      "Data and code both match v4. A newer v5 changes the data. Cite v4.",
      "Archive A · v" +
        n +
        " · data only\nArchive B · v" +
        m +
        " · matching code and data\nArchive C · v" +
        (m + 1) +
        " · revised data",
      { archive: "B", version: "v" + m },
      ["Require both matching artifacts.", "Include the v prefix."],
    );

  // Specialist assignments extend the named operation before the shared integration project.
  if (path === "x05" && [1, 3, 7, 8, 10, 14].includes(j)) {
    if (j === 8 || j === 10)
      return lab(
        "Update the odds",
        "Posterior odds equal prior odds times a likelihood ratio. Convert odds a:1 to probability a/(a+1). Round to four decimals.",
        "Odds 2:1 with ratio 3 become 6:1, probability 0.8571.",
        "Prior " + b + ":1 · likelihood ratio " + n,
        { odds: b * n, probability: (b * n) / (b * n + 1) },
        [
          "Report the number before :1.",
          "The denominator includes one unfavorable part.",
        ],
      );
    if (j === 7)
      return lab(
        "Predict two time steps",
        "For a constant rate, add rate times step length at each update.",
        "Start 3, rate 2, step 4 yields 11 then 19.",
        "Start " + n + " · rate " + b + " · step 2",
        { step1: n + 2 * b, step2: n + 4 * b },
        ["Advance two seconds.", "Repeat the same update."],
      );
    return lab(
      "Merge two sets",
      "Count shared elements only once in a union. For paths, each distinct neighbor belongs to one set.",
      "Three and four neighbors with two shared give five in total.",
      "A has " +
        m +
        " neighbors. B has " +
        (m + 1) +
        ". They share " +
        b +
        " of those neighbors.",
      { union: 2 * m + 1 - b, onlyA: n },
      [
        "Subtract the shared count from the sum.",
        "Remove shared neighbors from A.",
      ],
    );
  }
  if (path === "x05" && [4, 5, 6, 11].includes(j))
    return lab(
      "Trace a gradient",
      "For f(x) = x² + c, the derivative at x is 2x. Subtract a quarter of that derivative in a descent step.",
      "At x=8, gradient 16 gives next x=4.",
      "x = " + 2 * n + " · c = " + b,
      { gradient: 4 * n, nextX: n },
      [
        "Differentiate before substituting x.",
        "Subtract, do not add, the scaled slope.",
      ],
    );
  if (path === "x03" && j >= 8) {
    return lab(
      "Rescue a release",
      "Find the first failed commit in a linear test history. Release the most recent known good parent. Revert only the regression, preserving the documentation commit.",
      "A passed, B failed, C is docs. Restore A and revert B.",
      "r" +
        n +
        " passed → r" +
        m +
        " passed → r" +
        (m + 1) +
        " failed → r" +
        (m + 2) +
        " docs",
      { release: "r" + m, revert: "r" + (m + 1) },
      [
        "Use the last passing revision, including its r prefix.",
        "Do not undo the later documentation edit.",
      ],
    );
  }
  if (
    (path === "t21" && j >= 20 && j <= 37) ||
    (path === "t22" && j >= 1 && j <= 14)
  ) {
    return lab(
      "Catch a misleading retrieval score",
      "Precision divides relevant hits by retrieved items. Recall divides relevant hits by all relevant items. Use decimals rounded to four places.",
      "Two relevant hits in four results with five relevant in total gives 0.5 precision and 0.4 recall.",
      "Relevant in corpus " +
        (m + 2) +
        " · returned " +
        m +
        " · relevant returned " +
        n,
      { precision: n / m, recall: n / (m + 2) },
      [
        "The denominator is the number returned.",
        "Include the missed relevant items.",
      ],
    );
  }
  if (path === "t21" && j <= 10) {
    return lab(
      "Reassemble a tool response",
      "A tool result must reference its original call ID. An invalid response must be held for correction without invoking an action.",
      "Request call8, result call7 → hold. Request call8, result call8 → accept.",
      "Requested call" +
        n +
        " · received call" +
        (variant ? n : m) +
        "\nOne response uses " +
        m +
        " input and " +
        b +
        " output tokens.",
      {
        expectedID: "call" + n,
        decision: variant ? "accept" : "hold",
        tokens: m + b,
      },
      [
        "Use the ID of the request.",
        "Compare both IDs, then enter hold or accept.",
        "Include both sides of the exchange.",
      ],
    );
  }
  if ((path === "t22" && j >= 37 && j <= 41) || (path === "x06" && j === 16))
    return lab(
      "Recompute a policy return",
      "For two rewards, add the first to the discounted second. Compare that return with a baseline by subtracting the baseline.",
      "Rewards 2, 6 with discount 0.5 give 5. Against baseline 4, improvement is 1.",
      "Rewards " +
        n +
        ", " +
        2 * b +
        " · discount 0.5 · baseline " +
        (m + (variant ? 1 : -1)),
      { return: n + b, improvement: variant ? -1 : 1 },
      [
        "Only discount the second reward.",
        "A worse policy gives a negative improvement.",
      ],
    );
  if (path === "t23" && j >= 23 && j <= 30)
    return lab(
      "Check a graph import",
      "A directed graph counts distinct triples. Incoming and outgoing relations have different directions. Ignore duplicate rows.",
      "A links B twice and B links C → two edges. One leaves A.",
      "Hub owns " +
        n +
        " unique spokes. Each edge is repeated once. Another " +
        b +
        " distinct nodes each point back to Hub.",
      { outgoing: n, edges: m },
      [
        "Ignore incoming links and duplicates.",
        "Count incoming and outgoing unique links.",
      ],
    );
  if (path === "t23" && j >= 31) return queue();
  if (path === "t23" && j <= 5)
    return lab(
      "Trace constant folding",
      "Multiplication binds before addition. A compiler can replace a constant subtree with its literal result without changing behavior.",
      "2 + 3 * 4 folds first to 2 + 12 and finally to 14.",
      "Source: " + n + " + " + b + " * " + m,
      { firstLiteral: b * m, finalLiteral: n + b * m },
      ["Compute the product first.", "Add the remaining literal."],
    );
  if (
    (path === "t04" && j === 6) ||
    (path === "t12" && [1, 2, 3, 4, 5, 14, 25, 26].includes(j))
  )
    return lab(
      "Reconcile the result grid",
      "COUNT(*) counts every row. COUNT(qty) excludes NULL. SUM(qty) adds only known quantities. Zero is a known number.",
      "Rows NULL, 2, 0 give three rows, two known values and a sum of 2.",
      "jobs.qty\nNULL\n" + n + "\n" + b + "\n0\n" + (variant ? "NULL" : "1"),
      { rows: 5, known: variant ? 3 : 4, sum: m + (variant ? 0 : 1) },
      [
        "Count every row including missing values.",
        "Zero still counts.",
        "Add each non-null quantity.",
      ],
    );
  if (path === "t09" && j >= 14)
    return lab(
      "Replay a dropped automation",
      "An event passes the filter only if enabled. Deduplicate by ID after filtering. A timed-out event can be replayed without repeating a committed action.",
      "A enabled twice and B disabled give two filter passes but only one action.",
      "Event " +
        n +
        " disabled\nEvent " +
        n +
        " enabled × " +
        b +
        " deliveries\nEvent " +
        m +
        " enabled × 2 deliveries\nFirst response lost after commit.",
      { filterPasses: b + 2, actions: 2, duplicates: b },
      [
        "Exclude the disabled event before counting deliveries.",
        "Count unique enabled IDs.",
        "Subtract actions from passes.",
      ],
    );
  if ((path === "t08" && j >= 15) || (path === "x11" && j === 5))
    return lab(
      "Reject an agent’s weakened test",
      "The contract requires equality to the expected integer. The proposed assertion only checks greater than or equal. Find the smallest wrong value that slips through and decide if this patch is acceptable.",
      "For an expected count of 4, actual 5 slips through. Reject the patch.",
      "Expected rows " +
        m +
        "\nPatch: assert actual >= " +
        m +
        "\nReplay writes " +
        b +
        " extra rows.",
      { smallestMiss: m + 1, replayCount: m + b, decision: "reject" },
      [
        "Use the first larger integer.",
        "The replay adds rows.",
        "Type accept or reject.",
      ],
    );
  if (path === "t07" && [6, 8, 15].includes(j))
    return lab(
      "Judge two assistant answers",
      "Each verified claim earns 1 point. Each unsupported claim loses 2 points. Select the higher score.",
      "A has 3 verified and 1 unsupported. Its score is 1.",
      "A · " +
        m +
        " verified, " +
        b +
        " unsupported\nB · " +
        n +
        " verified, " +
        (variant ? b : 0) +
        " unsupported",
      {
        scoreA: m - 2 * b,
        scoreB: n - (variant ? 2 * b : 0),
        winner: variant ? "A" : "B",
      },
      [
        "Penalize every unsupported claim twice.",
        "Apply the same rule to B.",
        "Compare totals and type A or B.",
      ],
    );
  if (path === "t18" && j >= 15)
    return lab(
      "Diagnose a rollout",
      "For a batch of 100 requests, error percentage equals failure count. Roll back when it exceeds the stated budget. Count excess failures above the budget only.",
      "Four failures against a 3% budget give one excess failure and a rollback.",
      "Batch 100 · errors " +
        (variant ? n : m) +
        " · budget " +
        (variant ? m : n) +
        "%",
      { excess: variant ? 0 : b, decision: variant ? "keep" : "rollback" },
      ["Give zero if within budget.", "Enter keep or rollback."],
    );
  if (path === "x09" && j >= 9 && j <= 13)
    return lab(
      "Defend an effect under uncertainty",
      "The claim requires the whole plausible interval to exceed zero. Compute the lower bound as estimate minus margin. Withhold the claim when zero is included.",
      "A gain of 3 ± 4 gives lower bound −1. Withhold the claim.",
      "Gain " +
        n +
        " · margin " +
        (variant ? m : n - 1) +
        " · all values in percentage points.",
      { lower: variant ? -b : 1, claim: variant ? "withhold" : "support" },
      ["Subtract the margin.", "Type support or withhold."],
    );
  if ((path === "t22" && j >= 19 && j <= 24) || (path === "x06" && j === 3))
    return lab(
      "Verify a crop and filter",
      "Open intervals at the right edge exclude that coordinate. A stride-one filter of width w without padding yields input width minus w plus one outputs.",
      "Crop [2,9) has width 7. A width 3 filter gives 5 positions.",
      "Crop [" + b + ", " + (m + b) + ") · filter width " + b,
      { pixels: m, positions: n + 1 },
      [
        "Take the difference of the bounds.",
        "Count the first legal placement too.",
      ],
    );
  if (path === "t13" && j >= 14)
    return lab(
      "Synchronize a device trace",
      "Update count equals duration times sample rate. A full second of suspension drops one second of samples.",
      "Ten seconds at 5 Hz with one paused second gives 45 readings.",
      "Capture " +
        m +
        " seconds at " +
        b +
        " Hz. Suspended for " +
        n +
        " seconds.",
      { planned: m * b, recorded: b * b },
      [
        "Ignore pauses for the plan.",
        "Remove paused seconds before multiplying.",
      ],
    );
  if (path === "t11" && j >= 13)
    return lab(
      "Retry the API request",
      "A lost successful reply leaves the resource intact. Reusing the key with the same body returns the original record. A changed body returns 409.",
      "Create P×4, lose reply, replay P×4. Exactly four units are stored.",
      "POST key E" +
        n +
        " qty " +
        m +
        " · committed, reply lost\nRetry same key qty " +
        (variant ? n : m) +
        "\nClient maps replay success to 200.",
      { retryStatus: variant ? 409 : 200, units: m },
      [
        "Compare the quantities for the same key.",
        "A retry never increments this quantity.",
      ],
    );

  switch (path) {
    case "x01":
      return j <= 14
        ? orders()
        : j === 17 || j === 18 || j === 19 || j === 22 || j === 25 || j === 32
          ? agent()
          : evidence();
    case "x02":
    case "x11":
      return j === 16 || (path === "x11" && j === 7) ? study() : agent();
    case "x03":
      return git();
    case "x04":
      return j <= 12 ? build() : trace();
    case "x05":
      if (j === 13)
        return lab(
          "Recalculate source entropy",
          "For equally likely messages, entropy in bits is log₂ of the number of messages. Independent messages add entropy.",
          "Four equiprobable messages give two bits. Two independent draws give four bits.",
          2 ** b + " equal symbols per draw · " + n + " independent draws",
          { bitsPerDraw: b, totalBits: n * b },
          [
            "Find the power of two that produces the alphabet size.",
            "Multiply the per-draw bits by the draw count.",
          ],
        );
      return j === 14 || j === 18 ? queue() : math();
    case "x06":
      return j >= 16 ? study() : network();
    case "x07":
      return j <= 11 ? trace() : j <= 19 ? queue() : study();
    case "x08":
    case "x10":
      return j <= 3 ? git() : j < 8 ? build() : study();
    case "x09":
      return j === 2 || j === 3 || j === 15 ? research() : study();
    case "defense":
      return lab(
        "Reconcile examiner records",
        "Require two distinct approved, conflict-free examiners. Both must rerun the exact archive and attend its live defense. For this exercise count A and B as the designated panel. C and D are observers. Retain dissent. A newer archive invalidates old decisions for that version.",
        "A and B both approve v2. C’s v1 verdict stays in history and cannot count for v2.",
        "Candidate v" +
          m +
          " · all ran live\nA approved v" +
          m +
          " twice\nB approved v" +
          (variant ? m : n) +
          "\nC disclosed a conflict on v" +
          m +
          "\nD dissented on v" +
          m,
        {
          eligibleApprovals: variant ? 2 : 1,
          retainDissent: "yes",
          decision: variant ? "approve" : "hold",
        },
        [
          "A counts once. Match the candidate and remove conflicts.",
          "Keep contrary evidence in the history.",
          "Enter hold or approve.",
        ],
      );
    case "t01":
      return lab(
        "Find the lost log",
        "Relative paths begin in the working directory. Each .. ascends one folder. Preserve spaces and case in the resulting path.",
        "From /team/src, ../data/a.txt becomes /team/data/a.txt.",
        "Working directory /lab/run" +
          n +
          "/bin\nOpen ../out/../logs/job " +
          b +
          ".txt\nUse a slash-separated absolute path without quotes.",
        { path: "/lab/run" + n + "/logs/job " + b + ".txt", parent: "logs" },
        [
          "Resolve one segment at a time. The second .. removes out.",
          "Name just the folder immediately containing the file.",
        ],
      );
    case "t02":
    case "t03":
    case "t04":
      return lab(
        "Trace the missing line",
        "The indented instruction runs only when ready is true. A quoted plus sign is literal text. The unindented print always runs. Enter the two output strings without quotes.",
        "If count = 2 and ready is true, adding 3 then printing '+' followed by count gives +5. With ready false it gives +2.",
        "count = " +
          n +
          "\nif ready:\n    count = count + " +
          b +
          "\nprint('+' + str(count))",
        { whenTrue: "+" + m, whenFalse: "+" + n },
        [
          "Execute the indented addition before converting to text. Include the leading +.",
          "Skip the indented line but keep the print.",
        ],
      );
    case "t05":
      return git();
    case "t06":
      return lab(
        "Repair the locked build",
        "Select the highest available version satisfying both lower bounds and both exclusive upper bounds. The major is fixed at 1. Enter complete versions.",
        "With minors [2,6) and [4,8), the allowed minors are 4 and 5.",
        "A allows 1." +
          n +
          ".0 through 1." +
          m +
          ".0 exclusive\nB allows 1." +
          (n + 1) +
          ".0 through 1." +
          (m + 1) +
          ".0 exclusive\nAll integer minors with patch zero exist.",
        { lowest: "1." + (n + 1) + ".0", pin: "1." + (m - 1) + ".0" },
        [
          "Take the higher minimum.",
          "Step back one minor from the smaller upper limit.",
        ],
      );
    case "t07":
      return [2, 3, 4, 5, 6, 7, 10, 15].includes(j) ? evidence() : orders();
    case "t08":
      return agent();
    case "t09":
      return build();
    case "t10":
    case "t13":
      return lab(
        "Recover the last view",
        "A late response must not overwrite a newer selection. Keep the last successful view on a failed refresh and visibly mark it stale.",
        "Select A then B. If B returns first and A last, keep B. On the next failed refresh, label it stale.",
        "Select " +
          n +
          " then " +
          m +
          "\nReceive " +
          m +
          " · " +
          b +
          " items\nReceive " +
          n +
          " · 99 items\nRefresh fails.",
        { selection: m, visibleItems: b, stale: "yes" },
        [
          "Selection order controls the active request.",
          "Use the active response count.",
          "A failed refresh makes cached data stale. Enter yes or no.",
        ],
      );
    case "t11":
      return build();
    case "t12":
      return lab(
        "Undo a broken inventory transfer",
        "Commit persists a transaction. Rollback erases only the current transaction. A read outside the transaction sees committed stock.",
        "Start at 5, commit +2, then roll back −3. Final stock 7.",
        "Start " +
          m +
          "\nBEGIN, remove " +
          b +
          ", COMMIT\nBEGIN, add " +
          n +
          ", ROLLBACK",
        { beforeRollback: n * 2, committed: n },
        [
          "Include the pending addition in the transaction’s view.",
          "Keep the removal only.",
        ],
      );
    case "t14":
      if (j === 1)
        return lab(
          "Ship a design system correction",
          "A linked instance inherits a main component’s property unless that property is overridden. Detached copies never inherit changes.",
          "Of five linked buttons with two color overrides, three adopt the main color.",
          "Buttons · " +
            m +
            " linked including " +
            b +
            " fill overrides · 2 detached\nChange main fill only.",
          { updated: n, unchanged: b + 2 },
          [
            "Remove fill overrides from the linked count.",
            "Add detached buttons and overrides.",
          ],
        );
      return lab(
        "Trace a late requirement",
        "Use the evidence chain from observation to decision, implementation and acceptance test. A changed observation invalidates its downstream reasoning.",
        "N1 → D2 → T4 means revisiting D2 and T4 when N1 changes.",
        "N" +
          n +
          " → D" +
          m +
          " → T" +
          b +
          "\nN" +
          m +
          " → D" +
          b +
          " → T" +
          n +
          "\nObservation N" +
          n +
          " was corrected.",
        { decision: "D" + m, test: "T" + b },
        [
          "Follow the row beginning with the changed observation.",
          "Keep the T prefix.",
        ],
      );
    case "t15":
      return lab(
        "Kill the boundary mutant",
        "The rule accepts quantities up to and including a limit. A broken implementation uses strict less-than instead. Pick the single distinguishing input.",
        "At limit 8, both accept 7 and reject 9. Only 8 exposes the fault.",
        "limit = " +
          m +
          "\nactual = quantity < limit\nexpected = quantity <= limit",
        { input: m, expected: "true", actual: "false" },
        [
          "Try the exact threshold.",
          "Use true or false for the written requirement.",
          "Evaluate the strict inequality.",
        ],
      );
    case "t16":
      return lab(
        "Review an access decision",
        "Only an editor in the same tenant can save. Record the allowed row and the number of denials. Keep personal data out of logs.",
        "In tenant A, editor A passes. Viewer A and editor B are denied.",
        "Target team " +
          (variant ? m : n) +
          "\n1 viewer / " +
          n +
          "\n2 editor / " +
          m +
          "\n3 editor / " +
          n +
          "\n4 viewer / " +
          m,
        { allow: variant ? 2 : 3, denials: 3 },
        ["Both the role and team must match.", "Count every other request."],
      );
    case "t17":
      return lab(
        "Bring a sandbox back to zero",
        "Check every temporary resource, including detached storage. Subtract cleaned items in each category and total the survivors.",
        "Three instances and two disks, with three instances deleted, leaves two disks.",
        "Created " +
          m +
          " instances and " +
          n +
          " disks\nRemoved " +
          n +
          " instances and " +
          (n - 1) +
          " disks",
        { instances: b, disks: 1, remaining: b + 1 },
        [
          "Subtract removed instances.",
          "Persistent disks survive instance cleanup.",
          "Count both types.",
        ],
      );
    case "t18":
      return orders();
    case "t19":
      return math();
    case "t20":
      return j <= 14 ? network() : study();
    case "t21":
      return j >= 38 ? agent() : j === 11 || j === 12 ? study() : evidence();
    case "t22":
      return j <= 18 ? study() : j <= 36 ? media() : queue();
    case "t23":
      return j <= 12 ? queue() : trace();
    case "t24":
      return j <= 14 ? research() : study();
    default:
      throw new Error("Unmapped objective");
  }
}
