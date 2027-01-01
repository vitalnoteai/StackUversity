# StackUversity · 30 days of learning Python

[Open the interactive course](https://stackuversity.vitalnote-ai.com/learn-30/index.html) · [Day 1 lesson](days/01/lesson.md) · [Teaching record](journal.md) · [Calendar](course.json)

January 1–30, 2027, Central time. This is a working curriculum. Each lesson grows out of questions a learner actually asked, mistakes the lesson exposed, explanations that helped and checks on fresh examples.

## How to use the course

1. **Quiz** presents one question at a time. Choose an answer, then choose **Check answer**. Each choice has its own explanation. You can open a hint before committing.
2. **Lesson** shows the technical terms, a familiar example, a line-by-line explanation and fresh predictions. Try each checkpoint before opening its answer.
3. **Trace** asks for the value at a specific line. After each answer it explains the operation so an early error does not derail the remaining steps.
4. **Results** keeps the first pass separate from corrected answers and indicates when a hint was used. Practice just the material that needs attention, or repeat the full quiz. Recognition and tracing are separate skills.
5. **Day** opens the calendar. The course resumes an unfinished first pass or offers the latest available lesson.

Quiz progress is local to the current browser profile. Anyone using that profile can see it. Clearing site data removes it. Results include a copy button to bring the attempts into the tutoring conversation. The course does not transmit answers, free-text drafts or identifiers to GitHub or a server. You can also work through the questions directly in the conversation.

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
| trace.json | One runnable, self-contained program. Include title, prompt, code and ordered steps. Each step has a one-based line, ask, exact single-line answer string and why. |

Keep published item order, answer indices and trace steps stable. Use a fresh day for changed exercises. If a breaking correction is essential, archive the original data and increment revision so existing local answers cannot be misgraded against the new key. Never clear prior storage. The example quiz is for practice, with a visible answer key in the source.

Run from the repository root with Node 24. No packages are required for the content checks.

```sh
node public/learn-30/check.mjs
node --check public/learn-30/practice.js
python3 -m http.server 8080 --directory public
```

Open [the local course](http://localhost:8080/learn-30/index.html?day=1). Check feedback for a right and a wrong selection, reload after a hint, reopen the lesson and return to a pending answer. Finish the trace, retry a missed question, and confirm the first pass stayed unchanged. The structural validator does not execute Python. Verify expected results independently with Python 3 using only reviewed, isolated examples.

The existing main-branch build copies this folder unchanged. Use the explicit index.html URL because the site's static file settings use literal paths.
