# StackUversity · 30 days of learning Python

[Open the interactive course](https://stackuversity.vitalnote-ai.com/learn-30/index.html) · [Day 1 lesson](days/01/lesson.md) · [Teaching record](journal.md) · [Calendar](course.json) · [Study handoff](research/README.md)

January 1–30, 2027, Central time. This is a working curriculum. Each lesson grows out of questions a learner actually asked, mistakes the lesson exposed, explanations that helped and checks on fresh examples.

## Day 2 · The packet handoff

[Start with two predictions](https://stackuversity.vitalnote-ai.com/learn-30/index.html?day=2) · [Read the worked example](days/02/lesson.md)

The Shift tab starts with two pairs of predictions. Enter one run at a time. Submit both runs in a pair together. Enter a question mark if unsure. When a count is missed, the next step supplies only that count. First predictions and guided splits stay separate from multiple choice. Results → Copy results includes submitted values, dates, self-reported help and whether Lesson or Trace was opened before submission. The optional exposure and confidence selections apply to the whole pair and are recorded before feedback. Skipping gives no evidence about either. A preview flag records navigation only. The app cannot observe help outside this browser.

After the predictions, seven short calls turn an intake queue into a small Python program. Each call has a worked example, a challenge, a hint and immediate feedback. Use the live board to change the arrivals until every packet has a place. The final assignment accepts either order of the two addends. Save the resulting Python file and try a new input. The interactive board models this bounded program. No learner code is executed on the server. The four-question quiz and seven-step guided trace remain separate.

During Day 2 the private report includes course prompts and authored replies for the game, feedback, hints and worked examples. Board controls record the resulting input and output. These views never contribute points. The report can distinguish submitted work from course replies, but cannot prove an explanation was read. The owner can include earlier local records from this browser after confirming ownership. Imports retain the study date and do not become unaided attempts.

## How to use the course

1. **Quiz** presents one question at a time. Choose an answer, then choose **Check answer**. Each choice has its own explanation. You can open a hint before committing.
2. **Lesson** shows the technical terms, a familiar example, a line-by-line explanation and fresh predictions. Try each checkpoint before opening its answer.
3. **Trace** asks for the value at a specific line. After each answer it explains the operation so an early error does not derail the remaining steps.
4. **Results** keeps the first pass separate from corrected answers and indicates when a hint was used. Practice just the material that needs attention, or repeat the full quiz. Recognition and tracing are separate skills.
5. **Day** opens the calendar. The course resumes an unfinished first pass or offers the latest available lesson.

## Automatic study capture

[Sign in to practice](https://stackuversity.vitalnote-ai.com/?practice=1) · [Private evidence](https://stackuversity.vitalnote-ai.com/learn-30/research/mine.html) · [Teaching handoff](https://stackuversity.vitalnote-ai.com/learn-30/research/teaching.html)

During January 1–30, verified owner practice automatically sends submitted learning responses, hints, assistance, confidence when given, and study navigation to the existing private account database. The server grades submissions against the matching course revision. Personal results stay out of GitHub. No account settings, unrelated activity, draft answers, individual keystrokes or passwords enter the study. Other accounts and signed-out practice remain local only. Do not enter patient data.

The owner home page and practice screens check the private server receipt. A connected browser with no graded submissions is shown separately from a successful sync. A January 1 count includes all verified submissions made on that date, including retries. The [research handoff](research/teaching.html) checks all 30 methods on each closed date without requiring a login. Open the account page or course again online in the same browser to retry queued work. If necessary, sign back into the owner account. Local progress and cloud evidence are distinct. Clearing browser data erases unsent records and local progress. Anyone sharing the browser profile can see local progress. Select **Include earlier results** only if earlier, unassigned saved submissions in that browser belong to you. This one-time option labels them as imports. Legacy trace marks without a value cannot be independently verified. Copy buttons are optional backups.

### Check recording before practice

On a learning screen, **Session verified** means the owner’s current page activity was written and read back from the private report. This requires no test answer. **Answer saved on server** confirms a matching submission. A submission can be incorrect and still save correctly. **Partial answer saved** means the record includes an unknown field. The totals cover submissions and graded work for the current date in Chicago, including guided attempts and retries. **My evidence** shows the details.

If the status says **Local only**, the browser cannot send study data in its current session. If it says **unconfirmed**, keep the page open for retry. A successful network reply alone cannot verify the saved fields. The app compares the dated event type, lesson revision, timing and relevant submitted fields with the private report. A view never counts as an answer.

The scheduled review checks available StackUversity tutoring conversations separately. Conversation retrieval can be incomplete. The website cannot see a private chat. Browser receipts apply to course activity only.

## Recover January 1

Open [Recover Day 1](https://stackuversity.vitalnote-ai.com/learn-30/research/recover.html) in the browser or Home Screen app used for practice. The preview reads the original quiz, trace, Night Shift and final saves even when signed out. It includes dated submissions and follow-ups only. The earliest whole-exam format uses its submission date. A newer final uses each locked answer’s date.

The owner session compares attempts with the private report. **Restore my Day 1 results** queues missing submissions, then checks the report again. Existing matches and conflicts are left alone. Wait for the receipt before closing. If two browsers keep different saves, use the optional private backup to move records to the owner session. Keep the file private. A backup contains answers. It does not belong in the repository. Practice progress is never replaced by a backup. No browser can recover a deleted local save without another surviving copy.

## Daily research handoff

[Open the live study log](https://stackuversity.vitalnote-ai.com/learn-30/research/index.html) or read the [repo handoff](research/README.md). The existing daily review links observations to 30 research questions and carries pending tests into the next session. Follow the [update protocol](research/PROTOCOL.md) before preparing another lesson.

## How each day becomes a lesson

The public record contains reusable examples and instructional decisions. Keep names, conversation transcripts, individual marks, raw submissions and any patient or account information out of this folder. Use invented examples.

- Start with the latest work available. Separate what was explained from what was independently applied. A lesson being available says nothing about completion.
- Identify the first step where a prediction diverged. Try a simpler contrast with one change, then test the concept in a new situation. Record any remaining uncertainty.
- Teach the correct term, its syntax, what the interpreter actually does and a familiar use. Start with comprehension before asking for code production. Revisit an earlier concept before adding the next dependency.
- Add a dated teaching entry to [journal.md](journal.md) with the material covered, specific design change, observed evidence and a fresh next check. Use one entry per date. If no usable evidence is available, leave the learner's ability unassessed. Reconcile late evidence by date.
- For a lesson day, add the material below in the same change as the calendar entry. On a review day, preserve the existing lesson and append only the teaching decision. Do not infer attendance, ability, progress or scores from an opened lesson, an unanswered prompt or an unavailable result.
- On the last day, synthesize the lessons in dependency order. Distinguish untested material, recognition, prediction, independent writing and debugging. Preserve the examples and examples of necessary corrections.

## Adding a lesson

The array index in [course.json](course.json) plus one gives the day number. Its dates are fixed. An open date has no lesson yet. Use no-evidence when a review finds no usable material. Mark a date ready only with all three files below. The term ready describes content availability. Set a short title, one-sentence focus and integer revision starting at 1.

| Path under days/NN | Format |
| --- | --- |
| lesson.md | One H1, H2 sections, H3 checkpoints, one paragraph per line, fenced python/text, simple tables, bold, inline code and optional details with summary. A final “Curriculum design note” H2 is for instructors. |
| quiz.json | Array like Day 1. Each item has a stable NN-XX id, term, question, code (empty allowed), four choices, zero-based answer index, four aligned explanations and one non-spoiling hint. |
| trace.json | One runnable, self-contained program. Include title, prompt, code and ordered steps. Each step has a one-based line, ask, exact single-line answer string and why. Optional pairs precede the quiz as in Day 2. Keep pair IDs, field order, case order and keys stable. |

Keep published item order, answer indices and trace steps stable. Use a fresh day for changed exercises. If a breaking correction is essential, archive the original data and increment revision so existing local answers cannot be misgraded against the new key. Never clear prior storage. The example quiz is for practice, with a visible answer key in the source.

Run from the repository root with Node 24. No packages are required for the content checks.

```sh
node public/learn-30/check.mjs
node --check public/learn-30/practice.js
python3 -m http.server 8080 --directory public
```

Open [the local course](http://localhost:8080/learn-30/index.html?day=1). Check feedback for a right and a wrong selection, reload after a hint, reopen the lesson and return to a pending answer. Finish the trace, retry a missed question, and confirm the first pass stayed unchanged. The structural validator does not execute Python. Verify expected results independently with Python 3 using only reviewed, isolated examples.

The existing main-branch build copies this folder unchanged. Use the explicit index.html URL because the site's static file settings use literal paths.

## Night Shift

[Play the four dispatch quizzes](https://stackuversity.vitalnote-ai.com/learn-30/dispatch/index.html) in the same browser as the first quiz to use its answer history. The game reads the original Day 1 v1 records without changing them. **Scores** compares first answers, latest answers, hint use and the first missed trace step. Fresh browsers use the Day 1 practice priorities until local answers are available.

The four stations cover radio labels and counts, distribution, routing decisions and a final combined trace. Eighteen core calls each have an alternate scenario. A correct unassisted answer earns 100 XP, a hinted answer earns 70, and a corrected answer earns 40. Every third consecutive unassisted first try earns 25 extra XP. A correction is counted separately from solving a different example independently. Different routes can contain different numbers of calls, so compare unaided results and concepts when reviewing progress.

The game uses its own local save. The course's daily activity groups its responses by Central date. **Scores → Copy results for chat** includes both the available Day 1 summary and game responses. Signed-in owner answers also enter the private study automatically.

Run `node public/learn-30/dispatch/check.mjs` to validate the question bank, scoring, adaptation, retries, completion and replay.

## Day 1 final

[Take the 30-question Python final](https://stackuversity.vitalnote-ai.com/learn-30/final/index.html). The first submission gives one point per correct answer. The 10 terminology and 20 output questions are interleaved. Each of the five topics has two terminology and four output questions. The results page shows these two breakdowns of the same 30 points. The optional **Unsure** flag never changes the score.

Choose an option and tap **Submit answer**. This locks only the current question. Immediate feedback identifies the Day 1 skill. Misses show where the chosen answer diverges from the code, a clinical analogy and its Python equivalent. Use **Review** to visit graded answers or return to drafts. After all 30 submissions the score is final. A new follow-up example is available directly after a miss or an unsure answer, and on every question in the completed review. It has a separate result and never changes the original score.

Each item has a Day 1 level. **Recognize** asks for terminology, **Apply** uses a rule and **Combine** integrates operations. Ten items target each level. A first correct choice is evidence on that item, and the report preserves any **Unsure** flags. Feedback shows the starting concept and the current task. Where available, a snapshot from before the first submission shows the first response to related practice, with hints identified. It uses the original Day 1 quiz, falling back to the matching Night Shift skill. The comparison uses only this browser’s saved work. No numeric gain is inferred.

The browser keeps the same `stackuversity.final.2027-01-01.v1` save. Old drafts remain editable and old finished tests keep their scores. Daily activity counts new graded answers and follow-ups separately on their submission dates. **Copy results for chat** exports the score, missed skills, flags, selections and follow-up results. The key is public in the source, so use this for self-assessment. Preserve v1 IDs, choices and answer keys.

Run `node public/learn-30/final/check.mjs` to check feedback coverage, grading, follow-ups, old saves and exports. Verify the code predictions independently with Python 3 before publishing a new version.
