# What counts as evidence?

January 2, 2027 · Protocol v1 · [Test definitions](plan.json) · [Dated audit](audits.json) · [Daily handoff](README.md)

## One test of teaching effectiveness

Does instruction adapted to earlier answers lead to more correct next-day predictions than a fixed explanation for this learner? The primary unit is one matched pair of lessons. The 30 investigations describe possible mechanisms and failure modes. Treat them as exploratory. There is no combined intelligence score.

Day 1 supplies retrospective observations only. Days 2–5 establish baseline. Days 6–25 allocate ten consecutive two-day pairs. Day 6 and Day 7 are the first pair, tested on Days 7 and 8, respectively. Day 25 is tested on Day 26. Days 26–30 finish follow-ups, check transfer to unfamiliar settings, review missing evidence and look for counterexamples. The last day is January 30. No later outcomes enter the primary comparison.

The ten order codes in plan.json were drawn independently using Python SystemRandom on January 2 before any paired outcomes. F means a fixed explanation and A means an explanation tailored to a documented earlier error. Each code is chronological. This is an open schedule. No masking or isolation of model context is assumed. Do not swap treatments after seeing performance. Document amendments separately and retain original assignments.

## Before each pair

1. Prepare two distinct comparable units within the learner's demonstrated prerequisites, one for each position. Use the same number of operations and decision points, similar prior exposure, comparable vocabulary and the same type of fictional clinical example. Follow the unresolved priority. Write the task specifications, a fixed explanation for each and the alternate adaptive teaching rule before delivering either. Retain a dated version. Select neither topic nor difficulty to favor a known assignment. If genuine matching is impossible, flag the limitation and leave that pair out of confirmatory analysis.
2. Lock one fresh follow-up per unit with a single critical intermediate value, all required output lines and a verified key. Keep solutions out of the displayed prompt. Do not change either problem after teaching starts. Keep timing, number of examples, access to tools, practice volume and feedback policy equivalent. F uses the prepared explanation without tailoring. A uses the same budget to address an observed discrepancy. Log actual delivery separately from assignment. A prepared lesson is never proof of exposure.
3. At the next session collect the previous unit's prediction first, before that day's example, reminder, answer choices or hints. The research priority can be part of this task when compatible. Otherwise keep it as a separate check. Record dates of instruction and first submission, actual delay if known, novelty, assistance, preview and explicit confidence if offered. Preserve the response before giving feedback. A retry cannot replace it. Obtain separate answers before revealing a contrast.
4. Use a verified Python key on reviewed course examples. Never execute untrusted submissions. Full success requires both the intermediate value and all output lines on the first independent attempt. Preserve output-only accuracy separately. Code a submitted wrong answer as 0, a full match as 1. Use ? for missing, partial, previously shown, coached, improperly timed, contaminated or unverified records. Keep uncertain or assisted work as descriptive evidence. Never infer that silence means success, a failed item or zero interventions.
5. Count substantive learner interventions per verified delivered lesson as the secondary outcome. Track problem identification, diagnosis, proposed repair and verification. One message addressing the same defect counts once. Verify the endpoint against the original requirements. Keep abandoned lessons separate.

## Daily checks

Check all 30 IDs daily for relevant evidence. For Days 2–30 actively seek five core measures plus five rotating measures. The first rotation covers all topics by Day 6. Repeated slots are opportunities, not replications. One short task can support several measures. Run tutor or grader checks separately from the learner's main assessment. The first five rotating blocks recur every five days. Give the least-covered missed measures up to two extra opportunities when feasible.

| IDs | Daily work |
| --- | --- |
| 01, 02, 04, 12, 22 | Forecast the first response before it occurs, list prerequisites, audit an explanation and key, count interventions and invite a confidence rating. |
| 03, 13, 16, 20, 25 | Separate one wrong input from its downstream effects. Check transfer, rival rules, composition and interference only when comparison tasks exist. |
| 17, 18, 19, 21, 24 | Ask for a distinguishing input, compatible starting values or an independent check. Use matched response formats and record assistance. |
| 05, 11, 23, 27, 29 | Check context, recurrence, feedback policy, source of ideas and grading. Only use volunteered conditions. Never induce fatigue or alter the live final. |
| 06, 07, 08, 09, 28 | Run matched tutor comparisons with separate contexts when available. No simulated replays. Changing tone and content together cannot isolate tone. |
| 10, 14, 15, 26, 30 | Run regression and missing-input checks. Freeze independent answers before collaboration and verify against an external key. |

Use the individual measures in plan.json. A pre-answer probability needs a dated prior record in a separate, unseen note, or the forecast is missing. For a basic prior-only comparator use (previous correct + 1) / (previous eligible + 2) on the same task format. Freeze both probabilities before the response. Mean squared error averages (probability − observed outcome)² over the same eligible forecasts. Mark unavailable baselines explicitly. For interventions and skill checks, record eligible observations, opportunities, failures and missingness even if the result goes against the expectation.

## Updating the two records

Private notes stay in the study chat. For each measured ID retain day, trial ID, date, condition assigned and delivered, source, prior prediction when applicable, verified key, first answer, support, numerator and denominator or value with units, limitation and next check. Retain contradictory results. Log the learner's original lesson date even when the outcome arrives the next day. Record actual outcomes once, linking the same event across IDs. Preserve privacy on the public site.

After each closed ledger date append or reconcile exactly one matching audits.json row, with day and checks. Day 1 is retrospective with empty checks. Use the next ID list in README. In checks map each due category number as a decimal string without padding to either its same-day public evidence ID or a gap code. Record optional off-rotation measurements the same way. Each ID points to one daily summary event. If several trials contribute to it, keep their separate counts in the private note. An event may cover several categories. Only assign it when the stated measure actually ran, its denominator or unit and verification exist privately, and the linked public course source describes the reusable check. A related observation, a plan, a missed prerequisite or a mere software change does not qualify. A verified negative result counts as measured. Use controlled only with the required controls. An inconclusive event alone cannot stand in for a completed measurement.

| Code | Reason the test is still open |
| --- | --- |
| missing | No usable record |
| prerequisite | Needed prior skill or comparison absent |
| opportunity | No eligible event, such as no initial error to correct |
| control | Required isolated context, comparator or independent prediction unavailable |
| pending | Waiting for a later outcome |
| prior | No forecast or key recorded before exposure |
| optout | Optional condition unavailable |
| uncertain | Evidence cannot be verified |

Keep private values, scores, predictions and reasons involving personal circumstances out of the public files. Only the event ID or standardized gap code belongs in checks. Off-rotation means no active test scheduled. A missing day gets gap codes, never invented events. Correct late evidence in place on its original date. Maintain the handoff and run the checks in PROTOCOL.md. Automated validation checks the references and schedule. A reviewer must verify the underlying data. Dashboard totals count distinct topics with a documented measurement, distinct dates with a measurement per topic and unique events. Repeated dates alone do not establish replication.

## End analysis

Keep one private row per pair, two chronological outcomes. Report the four counts (adaptive only, fixed only, both, neither), eligible pairs over 10, missing reasons, both marginal rates and the difference (adaptive-only minus fixed-only) / complete pairs. Ties remain in the denominator. The conservative bounds assign every missing pair to either side. They are sensitivity bounds, not confidence intervals. With no complete pairs the effect is undefined.

Run node public/learn-30/research/paired.mjs with JSON on standard input only. The pairs array holds ten two-character strings such as "1?" in chronological order. Each position corresponds to the teaching date and uses its next-day result. The optional design object accepts Boolean asAssigned, lockedBeforeInstruction, independentScoring and noInterferenceDefensible. Default all to false unless supported. Never commit inputs or individual results.

Only if all ten pairs are complete and the design checks hold, use the prespecified two-sided exact paired randomization test at 0.05. Under the sharp null, enumerate every within-pair label swap and count the fraction with absolute difference at least as large as observed. Ties do not affect permutations. Avoid repeated significance tests. Learning can carry into another lesson and the open allocation can affect task selection. Document order, delays, imbalance, deviations and potential leakage. If those assumptions fail, report descriptive results and bounds only. Never claim an effect from the schedule alone. No exploratory topic can replace a failed primary comparison. Include at least one conflicting case if observed, and explicitly list untested questions. Results concern this learner, tutor and curriculum.

## Browser evidence

On the paired opening screen, confidence refers to **both complete runs**. It is optional and recorded before feedback. Compare it to the all-fields-correct indicator for that pair only. This is distinct from the single designated primary follow-up. Day 2 is baseline. From Day 3 onward, use Run A of the first pair as the designated fresh check when specified in advance. Include the intermediate value and all scored output fields. Use Run B for the contrast, not a second independent primary outcome. Record both without feedback between runs. A prior preview, help or repeat excludes the check from the unaided comparison. Confirm novelty from a report or independent record. Missing confidence alone never excludes a valid prediction.

Signed-in owner submissions now enter the private study automatically. The Worker checks responses against the lesson keys, keeps the original study date on delayed sync and builds private daily summaries. Opens, navigation, opt-outs and missing submissions earn no score. Inputs and observed assistance are self-reported. A screen opening alone does not prove instruction was delivered, viewed or understood. No new automation can recover cleared browser data.

[The teaching handoff](https://stackuversity.vitalnote-ai.com/learn-30/research/teaching.html) returns only standardized instructional recommendations and method references for closed days. Never derive scores, confidence, a causal effect or a resolved question from public recommendations. Private event rows and denominators are accessible through [My evidence](https://stackuversity.vitalnote-ai.com/learn-30/research/mine.html) in an authenticated owner session. Never publish them. Import each summarized event once. Changes to an earlier date replace its snapshot. Deduplicate against any manual report by date, item, run and attempt.

The anonymous handoff can link an eligible, privately computed measure by number. 03 compares initially wrong downstream fields against their rechecks after the count alone was supplied. 16 checks a full distinguishing contrast among initially matching remainders. Both apply only to the known Day 2 packet design. 22 uses the mean squared error of explicit confidence on complete new prediction pairs. These are descriptive checks. A measurement reference does not imply improvement, proof of a specific internal rule or completion of a controlled comparison. Keep every other investigation subject to its own evidence requirements.
