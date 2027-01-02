# Teaching record

One entry per learning date. Dates refer to Central time. Evidence describes what the exercises revealed about the teaching sequence. The [calendar](course.json) lists the full 30-day window. The [study handoff](research/README.md) connects open questions to the next session.

## 2027-01-01 · From a model decision to a Python expression

[Quiz](https://stackuversity.vitalnote-ai.com/learn-30/index.html?day=1) · [Lesson](days/01/lesson.md) · [Guided trace](https://stackuversity.vitalnote-ai.com/learn-30/index.html?day=1&view=trace)

**Starting question.** How does an AI engineer turn a prediction into an action? A callback example separated a model score from the decision threshold. It introduced training, inference, false positives and false negatives. The motivating task for Python is to read the code that applies such a threshold. The model concepts were introduced and remain to be tested.

**What the exercises revealed.** A line-by-line prediction can expose a different issue than a terminology quiz. Arithmetic done with the opening count could be internally consistent even when the program uses the updated total. Isolated examples with separate names and reassignment were traced correctly after a worked contrast. Correct predictions on a later precedence example and a comparison at equality justify another independent check. Quoted digits, conversion and the distinction between the average, whole share and remainder need fresh combined practice. The multiple-choice quiz and guided trace are available. No result has been assumed for either.

| Observed difficulty | Change in the lesson | Follow-up evidence to seek |
| --- | --- | --- |
| A quoted count was treated as a number | Show two uses of + with the same digits, then convert explicitly | Predict both outputs and explain whether the original text changes |
| The initial count was carried into the allocation | Trace one new name beside an updated name, line by line | Identify the value being divided before doing arithmetic |
| A fractional average was used for a whole share | Make /, // and % answer three separate scheduling questions | Reconstruct the total from the share and remainder |
| A fallback branch was selected before checking the second condition | Evaluate the conditions in order and mark the unindented line | Predict the boundary case and explain why the final line still runs |
| One exercise mixed several unfamiliar operations | Separate vocabulary, guided tracing and an independent prediction | Record which step breaks first, then vary only that step |

**Reconciliation of the early predictions.** Remainders matched the expected outputs even where a whole share was fractional or missing. Keep a missing field distinct from an incorrect one. A matching remainder gives evidence about `%` only. The next trace must preserve the input count, `//`, `%` and the branch separately. When the input is wrong, check whether the later outputs agree with that input before diagnosing another gap. When the input is right, check the whole share separately even if the remainder matches. The examples included feedback between sets, so they cannot measure a treatment effect. A worked example followed by successful short traces still leaves independent transfer open.

**Next check.** Use a fresh packet-routing example with four reviewers. Try one case that divides evenly and a second with one packet left over. Ask for the current count, quotient, remainder and the selected branch before exposing any answers. If that holds, reconnect the comparison to a callback score exactly at a threshold. Delay more complex syntax until the combined trace is understandable.

**Practice extension.** [Night Shift](https://stackuversity.vitalnote-ai.com/learn-30/dispatch/index.html) takes the same concepts into an after-storm dispatch game. A call sign preserves leading zeros while a count must be converted. An arriving shipment changes the available stock before the trucks are loaded. At the tower, two rules can both be true but only one branch runs. The last dispatch requires tracing several operations together. Compare a first answer with a corrected answer and with the next independent attempt at a different example. The presence of these questions alone is no evidence of completion.

**Day 1 final.** [Take the assessment](https://stackuversity.vitalnote-ai.com/learn-30/final/index.html). Interleave terminology and new code predictions across five topics. Each answer now locks on submission. Immediate feedback translates a missed choice from a familiar clinical workflow into Python, then offers an optional new example. Record these coached results separately from the first answers. Explanations can help on later items, so use fresh problems on another day to check retention. A single combined trace earns one point. When it goes wrong, use the individual items or a follow-up question to locate the first missed operation. A submitted score measures recognition and prediction on this form. Check retention on another day with new examples.

**Review and handoff.** In the two short follow-ups after the worked contrast, separate names and reassignment produced the expected printed values. They did not test allocation after the change. A quiz display problem prompted a browser alternative with a copyable record. A delivery failure provides no evidence about terminology. No independent writing, debugging or delayed retention conclusion follows from these predictions.

[Day 2 practice](https://stackuversity.vitalnote-ai.com/learn-30/index.html?day=2) is prepared. The first pair varies only the arrivals. In one run the old and current totals give the same remainder. In the other they lead to different branches. Collect both before feedback. Supply just the current count after a mismatch and check the split separately. The second pair changes only the assignment target to distinguish converting digits from overwriting the original label. Both questions remain open.
