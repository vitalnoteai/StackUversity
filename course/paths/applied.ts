import type { Objective } from "./program.ts";
type Entry = [string | number, string];
function task(
  title: string,
  rule: string,
  example: string,
  input: string,
  items: Record<string, Entry>,
) {
  const expected: Record<string, string | number> = {};
  for (const [k, v] of Object.entries(items)) expected[k] = v[0];
  return {
    title,
    rule,
    example,
    input,
    expected,
    hints: Object.values(items).map((x) => x[1]),
  };
}
// Each exercise carries an observable input, a decision rule and a separate
// recovery cue per check. The changed case can alter the decision as well.
export function focused(
  o: Objective,
  variant: number,
  n: number,
  b: number,
  m: number,
) {
  const id = o.id,
    p = id.split("-")[0],
    j = Number(id.slice(-2)),
    v = variant % 2 !== 0;
  const inGroup = (board: string, ...nums: number[]) =>
    p === board && nums.includes(j);
  if (id === "t02-01")
    return task(
      "Repair a truncated label",
      "Count Unicode code points and UTF-8 bytes. Each A uses one byte, é two and 🚀 four. No combining marks.",
      "Aé is two code points in three bytes.",
      `${"A".repeat(n)}${v ? "🚀é" : "é"}`,
      {
        codePoints: [n + (v ? 2 : 1), "Count each symbol once."],
        bytes: [
          n + (v ? 6 : 2),
          "Add the encoded lengths after the ASCII prefix.",
        ],
      },
    );
  if (inGroup("t03", 10, 11))
    return task(
      "Rebuild notebook state",
      "The stored display came from an earlier run. Restart the kernel and run the numbered cells in order. Identify the first stale display and final value.",
      "After a=2 and b=a+1, a cached b=8 is stale. Running again yields 3.",
      `1  a = ${n}\n2  b = a + ${b}    displayed ${v ? m : m - 1}\n3  b * 2        displayed ${m * 2 - 2}`,
      {
        staleCell: [
          v ? 3 : 2,
          "Check each intermediate value before the final display.",
        ],
        afterRestart: [
          m * 2,
          "Multiply the recalculated b, not the cached output.",
        ],
      },
    );
  if (id === "t03-09")
    return task(
      "Build the intended scheme",
      "Select the scheme that builds the requested target for the chosen simulator. Return its letter and the target build number.",
      "Phone needs a phone scheme. A watch build cannot verify it.",
      `Run ${v ? "Watch" : "Phone"} simulator\nA Phone build ${n}\nB Watch build ${m}\nC Tests only`,
      {
        scheme: [v ? "B" : "A", "Match the destination and the app."],
        build: [v ? m : n, "Use the number on that row."],
      },
    );
  if (id === "t04-11")
    return task(
      "Shorten the shared borrow",
      "A shared reference remains live through its last use. Move push after that use. Give the last use line and final vector length.",
      "If line 3 reads the slice, mutate after 3.",
      `1 let mut v = vec![0; ${n}];\n2 let view = &v[..];\n3 v.push(1);\n4 println!("{}", view.len());${v ? "\n5 dbg!(view);" : ""}`,
      {
        afterLine: [v ? 5 : 4, "Scan for the last read of view."],
        length: [n + 1, "Push adds exactly one item."],
      },
    );
  if (id === "t05-14")
    return task(
      "Close a public preview",
      "Retain only a private mapping of the app port. Give the app port and the public port to make private or remove.",
      "App 8080 must stay private. A public 8081 is removed.",
      `Listening on ${8000 + n}\n${8000 + n} ${v ? "private" : "public"}\n${9000 + b} ${v ? "public" : "private"}`,
      {
        appPort: [8000 + n, "Read the server log first."],
        publicPort: [
          v ? 9000 + b : 8000 + n,
          "Inspect the visibility column separately.",
        ],
      },
    );
  if (inGroup("t06", 6, 7, 8, 9, 10, 11, 12, 13, 14))
    return task(
      o.name + " · trace the package task",
      "The runner stops at the first nonzero exit. Give the failing step number and elapsed seconds through failure. Repair it before retrying.",
      "A 2s check and a failed 4s compile consume 6s. Deploy never starts.",
      `1 restore  ${n}s exit 0\n2 compile  ${b}s exit ${v ? 0 : 1}\n3 test     ${n}s exit 2\n4 package  8s`,
      {
        stop: [v ? 3 : 2, "Find the first nonzero exit."],
        seconds: [v ? m + n : m, "Include the failing step exactly once."],
      },
    );
  if (p === "t06" && j >= 15)
    return task(
      o.name + " · rebuild the target graph",
      "Timestamps increase. Rebuild an output when a direct input is newer. Rebuilding updates its timestamp beyond every existing file. Give the first target to rebuild and total targets rebuilt.",
      "A changed source can invalidate both its cached object and the dependent app.",
      `source @${n} → core @${v ? m : n - 1} → app @${v ? n : m}\nmanual @1 → docs @2\nRequested target: app`,
      {
        first: [
          v ? "app" : "core",
          "Compare source and core before checking the app.",
        ],
        targets: [v ? 1 : 2, "Only walk the requested dependency chain."],
      },
    );
  if (id === "t09-18")
    return task(
      "Repair the invoice selector",
      "Rows move after sorting. Select by invoice ID and enabled state. Give the current row number and amount.",
      "A disabled matching row cannot receive the click.",
      `Find INV-${n}\n1 INV-${m} enabled 90\n2 INV-${n} ${v ? "enabled" : "disabled"} ${b}\n3 INV-${n} ${v ? "disabled" : "enabled"} ${m}`,
      {
        row: [v ? 2 : 3, "Discard disabled matches."],
        amount: [v ? b : m, "Use the amount from the active row."],
      },
    );
  if (inGroup("t10", 2, 4, 7, 8))
    return task(
      "Recover a dynamic route",
      "A bracketed directory supplies a URL segment. Omit the pages or routes root and the index or page file. Supply the relative URL starting with / and the parameter name without brackets.",
      "pages/post/[slug]/index.vue with slug=red serves /post/red.",
      `${j === 2 ? "app" : j === 7 ? "src/routes" : "pages"}/${v ? "teams" : "orders"}/[${v ? "team" : "id"}]/${({ 2: "page.tsx", 4: "index.vue", 7: "+page.svelte", 8: "index.astro" } as Record<number, string>)[j]}\nParameter value ${n}`,
      {
        path: [
          (v ? "/teams/" : "/orders/") + n,
          "Keep the literal directory and substitute the value.",
        ],
        parameter: [v ? "team" : "id", "Read the name inside the brackets."],
      },
    );
  if (id === "t11-25")
    return task(
      "Inspect upstream path rewriting",
      "With a slash after the upstream port replace /api/ by /. Without it retain the full path. Return the destination port and request path.",
      "proxy_pass http://app:80/ maps /api/a to /a.",
      `location /api/ { proxy_pass http://app:${8000 + n}${v ? "" : "/"}; }\nGET /api/items/${b}`,
      {
        port: [8000 + n, "Use the upstream socket."],
        path: [
          (v ? "/api" : "") + "/items/" + b,
          "Check for a URI after the port.",
        ],
      },
    );
  if (id === "t12-06")
    return task(
      "Test a MongoDB filter",
      "Match both the exact state and the numeric quantity comparison. Return the matching document ID and quantity.",
      "$gt excludes equality. $gte includes it.",
      `{state:"paid",qty:{${v ? "$gte" : "$gt"}:${n}}}\nA paid ${n}\nB ${v ? "void" : "paid"} ${m}\nC void ${n + 1}`,
      {
        document: [v ? "A" : "B", "Check state before comparing quantity."],
        quantity: [v ? n : m, "Look up qty on the matching document."],
      },
    );
  if (id === "t13-12")
    return task(
      "Repair a native preview",
      "A build writes source to web output. Sync copies web output into the native project. Give the revision after sync alone and the minimum commands needed for current source.",
      "Source 8, web 7 and native 6 need build then sync.",
      `source ${m} · web ${v ? m : n} · native ${n - 1}`,
      {
        syncAlone: [v ? m : n, "Sync only sees the web output."],
        commands: [v ? 1 : 2, "Build only when the web bundle is stale."],
      },
    );
  if (inGroup("t14", 15, 16))
    return task(
      "Restore a documentation link",
      "A file moves under docs/. Keep the existing anchor. Return the shortest relative Markdown link target and the failing line number.",
      "From docs/api/a.md to docs/b.md use ../b.md.",
      `docs/${v ? "a/b" : "a"}/index.md line ${n}: [install](old.md#run)\nNew file: docs/setup/v${b}.md · heading run`,
      {
        path: [
          (v ? "../../" : "../") + "setup/v" + b + ".md#run",
          "Go up one level per directory below docs, then restore the fragment.",
        ],
        line: [n, "Repair the referring page."],
      },
    );
  if (inGroup("t15", 16, 17, 18) || id === "t18-24")
    return task(
      "Read the load report",
      "Report successful requests per second and failed request count. The wall clock includes ramp time.",
      "30 attempts, 6 failures over 4s gives 6 successes/s.",
      `${m * (b + 1) + n} attempts · ${m * (b + 1)} HTTP 200 · remaining HTTP 503\n${b + 1}s elapsed · ${v ? b + 4 : 3} clients`,
      {
        rate: [
          m,
          "Divide successful replies by elapsed seconds. Ignore client count.",
        ],
        failures: [n, "Subtract the success count from attempts."],
      },
    );
  if (id === "t16-19")
    return task(
      "Triage a synthetic leak report",
      "Training rule flags only the inert string DEMO_MARKER outside fixtures/. Name the file and line to remediate. Never paste secrets.",
      "fixtures/demo is excluded. An application finding still needs review.",
      `fixtures/test:1 DEMO_MARKER\nsrc/app:${n} ${v ? "NONE" : "DEMO_MARKER"}\nconfig/dev:${m} ${v ? "DEMO_MARKER" : "NONE"}`,
      {
        filename: [
          v ? "config/dev" : "src/app",
          "Find the marker outside fixtures/.",
        ],
        line: [v ? m : n, "Read the number next to that path."],
      },
    );
  if (inGroup("t18", 5, 6))
    return task(
      "Reconcile deployment drift",
      "Compare desired image tag and replica count against the live object. Return the desired tag and signed replica change.",
      "Live 3, desired 1 means change −2.",
      `Git image r${m} replicas ${v ? n : m}\nLive image r${n} replicas ${v ? m : n}`,
      {
        tag: ["r" + m, "Use the version in Git."],
        delta: [v ? -b : b, "Subtract live replicas from desired."],
      },
    );
  if (inGroup("t18", 17, 18, 20, 21))
    return task(
      "Read a distributed trace",
      "Child spans may overlap. Compute elapsed time covered by at least one child and root time outside both, in ms. Endpoints have zero duration.",
      "[0,4] and [2,6] cover 6ms, not 8ms.",
      `root 0…${2 * m + 2}\ndatabase 0…${m}\ncache ${v ? m + 1 : n}…${2 * m}`,
      {
        covered: [
          v ? 2 * m - 1 : 2 * m,
          "Subtract any overlap once. Check for a gap.",
        ],
        outside: [v ? 3 : 2, "Subtract covered time from the root interval."],
      },
    );
  if (inGroup("t19", 14, 15))
    return task(
      "Audit posterior sampling",
      "Lab rule requires R-hat ≤ 1.01, effective sample size ≥ 400 and zero divergences. Identify the suspect chain group and its ESS shortfall.",
      "R-hat 1.04 and ESS 380 need investigation and 20 more effective samples just to reach the minimum.",
      `parameter   R-hat  ESS  divergences\nalpha       1.00   ${v ? 550 : 400 - n}   0\nbeta        ${v ? "1.03" : "1.00"}   ${v ? 400 - m : 600}   ${v ? b : 0}`,
      {
        parameter: [
          v ? "beta" : "alpha",
          "Check all three thresholds per row.",
        ],
        shortfall: [
          v ? m : n,
          "Subtract effective sample size from 400. More draws alone do not fix divergences.",
        ],
      },
    );
  if (inGroup("t19", 22, 23))
    return task(
      "Reconcile a columnar schema",
      "The reader requires id as non-null UTF-8 and score as nullable float64. Identify the incompatible field and affected row count. Do not infer a missing ID.",
      "Three null IDs affect three rows. A wrong column type affects all rows.",
      `${m} rows\nid: utf8 nulls=${v ? 0 : n}\nscore: ${v ? "utf8" : "float64"} nulls=0`,
      {
        field: [v ? "score" : "id", "Compare types before nullability."],
        rows: [v ? m : n, "Count bad values or the entire mistyped column."],
      },
    );
  if (inGroup("t20", 13, 14))
    return task(
      "Plan sharded training memory",
      "Evenly partition persistent state. Activations are replicated. Add one temporary all-gather buffer only at peak. All sizes are MiB.",
      "40 across 4 ranks plus 3 replicated gives 13 steady. Add a 2 buffer for 15 peak.",
      `state ${n * b} · ranks ${b} · activations ${b} · temporary ${v ? 2 * b : b}`,
      {
        steady: [m, "Divide only persistent state by rank count."],
        peak: [m + (v ? 2 * b : b), "Add the transient buffer to one rank."],
      },
    );
  if (id === "t21-42" || id === "x01-06" || id === "t11-24")
    return task(
      "Reject model output drift",
      "The contract requires a strict positive integer count and boolean done. Identify the wrong field and return its corrected JSON literal. Preserve the intended meaning.",
      'The string "true" must be the boolean true.',
      v ? `{"count":${n},"done":"false"}` : `{"count":"${n}","done":true}`,
      {
        field: [v ? "done" : "count", "Quotes change the type."],
        literal: [
          v ? "false" : String(n),
          "Remove the quotes. Preserve the value.",
        ],
      },
    );
  if (inGroup("t23", 20, 31, 32) || id === "x07-14")
    return task(
      "Construct a feasible integer allocation",
      "Model x and y as nonnegative integers. Maximize x with both constraints. Supply the optimal witness and verify by substitution.",
      "x+y=6, x≤2 gives x=2 and y=4.",
      `x+y=${m}\n${v ? "2*x + y <= " + (m + b) : "y >= " + b}`,
      {
        x: [v ? b : n, "Substitute y = total − x into the inequality."],
        y: [v ? n : b, "Use the equality to recover the remaining allocation."],
      },
    );
  if (inGroup("t24", 19, 20, 21, 22, 23, 24, 25) || id === "x09-12")
    return task(
      "Reproduce a frozen release",
      "Match the deposited data revision AND environment. Reject an attractive score from a changed environment. Report the matching run letter and absolute difference from the stated score.",
      "If the deposit scores 80 and replay scores 78, report 2.",
      `deposit data d${n} environment e${b} score 75\nA d${n} e${v ? b + 1 : b} score ${75 - n}\nB d${n} e${v ? b : b + 1} score ${75 + m}\nC d${n + 1} e${b} score 75`,
      {
        run: [v ? "B" : "A", "Compare both revision identifiers."],
        difference: [v ? m : n, "Use absolute distance from 75."],
      },
    );
  if (id === "x01-13")
    return task(
      "Ground a visual comparison",
      "Compare the plotted bars. Supply the taller series and the absolute difference. Treat the caption as an unverified claim.",
      "A=7 and B=5 gives A ahead by 2.",
      `A ${v ? n : m} · B ${v ? m : n}\nCaption: the bars are equal.`,
      {
        series: [v ? "B" : "A", "Check the bar ends against the caption."],
        gap: [b, "Subtract the smaller height."],
      },
    );
  if (id === "x01-14")
    return task(
      "Synchronize a cue",
      "Move the subtitle to the spoken interval without changing duration. Return signed start shift and corrected end time in seconds.",
      "Voice 3–5 and subtitle 4–6 need −1 and end 5.",
      `[voice] ${m}…${m + b} ready\n[text] ${v ? n : m + b}…${v ? m : m + 2 * b} ready`,
      {
        shift: [
          v ? b : -b,
          "Subtract the subtitle start from the voice start.",
        ],
        end: [m + b, "Preserve the voice duration."],
      },
    );
  if (
    inGroup("x02", 1, 2, 3, 5, 7, 10, 14) ||
    inGroup("x11", 1, 3, 6) ||
    inGroup("t08", 2, 4, 10, 11, 18)
  )
    return task(
      "Isolate the agent rollback",
      "Only src/handler is authorized. Preserve all pre-existing work. Name the file outside scope touched by the agent and the exact prior line count to restore there.",
      "If README had 7 lines before and 9 after, restore 7, even if HEAD has 5.",
      `file            HEAD  before  after\nsrc/handler     4     4       6\ntests/retry     3     ${n}       ${v ? n : m}\ndocs/run        2     ${m}       ${v ? m + 1 : m}`,
      {
        filename: [
          v ? "docs/run" : "tests/retry",
          "Diff before against after, excluding the authorized path.",
        ],
        restoreLines: [
          v ? m : n,
          "Return to the pre-agent snapshot, including local edits.",
        ],
      },
    );
  if (inGroup("x03", 12, 21) || id === "x10-04")
    return task(
      "Rescue an unreachable tip",
      "Locate the last commit on feature before the reset. Give its abbreviated ID and the reflog position number. Protect it with a new branch before changing files.",
      "HEAD@{2} abcd013 commit: feature means position 2, ID abcd013.",
      `${v ? "HEAD@{0} abc0123 checkout: main\n" : ""}HEAD@{${v ? 1 : 0}} abc0123 reset: main\nHEAD@{${v ? 2 : 1}} cde${1000 + n} commit: feature\nHEAD@{${v ? 3 : 2}} bad${1000 + b} checkout: feature`,
      {
        commit: ["cde" + (1000 + n), "Look one entry older than reset."],
        position: [v ? 2 : 1, "Read the number between braces."],
      },
    );
  if (id === "x04-16" || id === "x08-05")
    return task(
      "Trace release evidence",
      "A requirement is covered only by a linked passing test for this build. Return the uncovered requirement and its test ID.",
      "R1 → T3 passing on build 6 does not cover build 7.",
      `build ${m}\nR${n} → T10 PASS @${v ? m : n}\nR${m} → T20 ${v ? "FAIL" : "PASS"} @${m}`,
      {
        requirement: ["R" + (v ? m : n), "Check build number and result."],
        test: [v ? "T20" : "T10", "Follow that requirement’s link."],
      },
    );
  if (id === "x05-06")
    return task(
      "Separate the partial derivatives",
      "Differentiate f(x,y) with respect to each coordinate holding the other fixed. Evaluate at the supplied point.",
      "For x²+xy at (2,3), partials are 2x+y=7 and x=2.",
      `f(x,y) = ${v ? "xy + y²" : "x² + 2xy"}\nx=${n}, y=${b}`,
      {
        dx: [v ? b : 2 * m, "Differentiate the cross term with y fixed."],
        dy: [v ? n + 2 * b : 2 * n, "Switch roles. Terms without y vanish."],
      },
    );
  if (inGroup("x05", 15) || id === "x07-05")
    return task(
      "Count nested operations",
      "Count one operation per inner iteration. Return the total and the integer exponent of the leading polynomial term in N.",
      "An N by N loop executes N² times, exponent 2.",
      `N=${n}\nfor i in 1..N inclusive:\n  repeat ${v ? b : "i"} times: visit()`,
      {
        operations: [
          v ? n * b : (n * (n + 1)) / 2,
          "Sum each row length, including the final row.",
        ],
        exponent: [v ? 1 : 2, "Check whether the inner length scales with N."],
      },
    );
  if (inGroup("x05", 16, 17) || id === "x07-20" || id === "x09-10")
    return task(
      "Separate an effect from group mix",
      "Standardize to equal shares of both strata. Report mean treated minus control in percentage points, then the crude difference. These descriptive contrasts alone cannot establish causation.",
      "Within-stratum gains 2 and 4 become 3 under equal weighting.",
      `stratum  control  treated\nlow       20       ${20 + n}\nhigh      70       ${70 + (v ? -b : b)}\nObserved mix: controls all low except 10% high, treated 50% in each stratum.`,
      {
        standardized: [
          (n + (v ? -b : b)) / 2,
          "Average the two within-group differences.",
        ],
        crude: [
          20 + (n + (v ? -b : b)) / 2,
          "Weight controls 0.9 and 0.1 before subtracting.",
        ],
      },
    );
  if (id === "x06-14")
    return task(
      "Unroll a state-space model",
      "Apply s(t)=2s(t−1)+u(t), y(t)=3s(t) in order. Report the first state and second output.",
      "From 1 with inputs 2,0 get state 4, then 8, output 24.",
      `initial ${n}, inputs [${b}, ${v ? -n : n}]`,
      {
        firstState: [
          2 * n + b,
          "Double the initial state before adding input one.",
        ],
        secondOutput: [
          3 * (2 * (2 * n + b) + (v ? -n : n)),
          "Carry the first state forward and project only at the end.",
        ],
      },
    );
  if (inGroup("x07", 22, 23, 25) || inGroup("t22", 44, 45))
    return task(
      "Find the collective threshold",
      "Each inactive agent joins if at least two neighbors were active at the start of a round. Updates are simultaneous. Report active population after rounds one and two.",
      "If A and B recruit C, C can influence others only next round.",
      `${n} additional isolated active agents\nActive A and B\nC sees A,B\nD sees A,C\nE sees ${v ? "A,B" : "C,D"}`,
      {
        roundOne: [
          n + (v ? 4 : 3),
          "Only original active neighbors can recruit this round.",
        ],
        roundTwo: [
          n + (v ? 5 : 4),
          "Update D after C. Check whether E could see D at the start.",
        ],
      },
    );
  if (inGroup("x08", 6, 8, 9) || id === "x04-17")
    return task(
      "Sequence a cross-team migration",
      "Retire v1 only when all clients have migrated and the rollback window has elapsed. Give the blocking team and earliest retirement day.",
      "Final cutover day 6 plus two days means day 8.",
      `team Red completes day ${v ? m : n}\nteam Blue completes day ${v ? n : m}\nrollback window ${b} full days after final cutover`,
      {
        team: [v ? "Red" : "Blue", "Use the later cutover."],
        day: [m + b, "Preserve rollback until after the last migration."],
      },
    );
  if (
    inGroup("x09", 3, 4, 5, 9, 11, 13, 14) ||
    inGroup("x08", 10, 11, 12) ||
    id === "x10-12"
  )
    return task(
      "Challenge a claimed contribution",
      "Require the entire paired improvement interval over the strongest prior method to exceed the predeclared margin. Give the lower bound and decision (support or withhold). This test alone cannot establish novelty.",
      "Gain 6 ± 2 over prior, margin 4, leaves equality. Withhold.",
      `mean gain ${m} ± ${b}\nmargin ${v ? n + 1 : n - 1}\nPrior method used the same split and compute budget.`,
      {
        lower: [n, "Subtract the uncertainty radius."],
        decision: [
          v ? "withhold" : "support",
          "The lower bound must strictly clear the margin.",
        ],
      },
    );
  if (id === "x10-03")
    return task(
      "Port signed integer division",
      "Python // rounds down. The target truncates toward zero. Preserve Python behavior. Return the raw target result and the corrected result.",
      "−5 divided by 2 truncates to −2 but floors to −3.",
      `port (-${n * b + (v ? 0 : 1)}) // ${b}`,
      {
        raw: [-n, "Truncate the magnitude then restore the sign."],
        corrected: [-n - (v ? 0 : 1), "An exact division needs no correction."],
      },
    );
  if (id === "x10-08" || id === "x02-11" || id === "x11-05")
    return task(
      "Kill the surviving mutant",
      "Return the single integer input that distinguishes these predicates and the correct boolean result there.",
      "x≥5 and x>5 differ at 5. The former returns true.",
      `spec x ${v ? "<" : "<="} ${n}\nmutant x ${v ? "<=" : "<"} ${n}\nexisting tests ${n - 1}, ${n + 1}`,
      {
        input: [n, "Probe equality."],
        literal: [
          v ? "false" : "true",
          "Evaluate the specification at the boundary.",
        ],
      },
    );
  if (id === "x10-09" || inGroup("t17", 1, 2, 3, 4, 5, 6, 7, 8, 9, 10))
    return task(
      "Stop an unsafe rollout",
      "Use synthetic requests only. Each ready replica serves 10 requests/s. Give the capacity shortfall (minimum 0) and choose promote or rollback. A nonzero shortfall triggers rollback.",
      "2 ready and demand 24 leaves 4 unserved. Roll back.",
      `requested ${m} ready ${n} demand ${10 * n + (v ? -b : b)} requests/s`,
      {
        shortfall: [v ? 0 : b, "Use ready instances only."],
        decision: [
          v ? "promote" : "rollback",
          "Compare demand to available capacity.",
        ],
      },
    );
  if (id === "x11-08" || id === "x02-12")
    return task(
      "Defend a release decision",
      "Every protected regression must pass and latency increase must stay within the limit. Give signed increase in milliseconds and name the controlling reason (tests, latency, or clear).",
      "Tests green, +6 with a 5 limit means latency blocks release.",
      `before ${100 + n} after ${100 + m}\nlimit ${v ? b + 1 : b - 1} · failed regressions ${v ? 1 : 0}`,
      {
        increase: [b, "Subtract the baseline."],
        reason: [
          v ? "tests" : "latency",
          "Evaluate both conditions independently.",
        ],
      },
    );
}
