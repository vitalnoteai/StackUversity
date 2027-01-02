# How one day informs the next

[Current handoff](README.md) · [Study page](https://stackuversity.vitalnote-ai.com/learn-30/research/index.html) · [Calendar](../course.json) · [Teaching journal](../journal.md)

The course calendar tells us when material is available. The research log tells us what was observed and what still needs a test. The study covers January 1–30, 2027 in America/Chicago. A morning review covers the preceding local calendar day. A prepared lesson can exist before anyone has tried it.

## Start the session

1. Read the latest [handoff](README.md), the last dated entry in [the teaching record](../journal.md) and the lesson. Check whether any late evidence changes the open questions.
2. Use the priority question to choose a fresh, short task. Record its intended result and the intermediate value that distinguishes competing explanations. Preserve the learner’s first prediction before coaching. Keep the solution out of the prompt.
3. Use existing lesson activity where possible. A category is a research question, not a daily assignment. Only count a deliberate comparison when the comparison actually occurred. Never introduce wrong instruction to force an experimental outcome.

## Update one date

Keep [categories.json](categories.json) stable. [ledger.json](ledger.json) is the only daily research input. The website and generated GitHub page use the same history. All paths below are relative to the course folder.

- Read the current main branch before editing. Use one row per local date in ascending order from Day 1. Reconcile an existing date in place, especially the initial in-progress row. Never append a second copy. Keep IDs stable on reruns.
- Use **in-progress** only for the last, still open day. Use **reviewed** for a day with verifiable teaching evidence. Use **no-evidence** when there is nothing to substantiate a finding. A no-evidence row has a short summary, three empty arrays and null priority. Earlier pending work carries over. Omit dates that have not happened.
- If a review was missed, recover the intervening dates in order from available evidence. Late evidence belongs on its learning date. Amend that row and regenerate every later handoff. Preserve earlier work and verify any affected closure. When evidence changes an interpretation, explain what changed in the journal. Git history preserves earlier versions.
- **events** contains new, anonymous teaching observations. Give each a permanent ID such as D02-E01. Use one event with several category numbers for a shared observation. Set kind to observation, controlled or inconclusive. Name the verified finding, the limit of the inference and a source path to an actual course file, usually journal.md. For a controlled comparison, the source must document conditions, outcomes and limitations. A change in software is not a measured learning benefit.
- **open** contains only newly raised questions, each with a permanent ID such as D02-Q01, category numbers, a discriminating test and a criterion for resolution. Earlier questions are inherited. Do not copy them into later open arrays.
- **close** resolves a prior question by ID using the current day’s matching evidence ID and a concrete outcome. The evidence must address the criterion. Inconclusive findings cannot close questions. If an earlier diagnosis is refuted, record that outcome and open a new test when warranted.
- **next** selects one still-open question for the following lesson. Null retains the existing priority if possible, then the oldest remaining question. The other questions stay visible. On Day 30 leave unresolved items visible as future work.
- The dated summary should connect the prior test to the next action. Update the teaching journal, ledger and next lesson together in one scoped commit. Run checks before publication. Confirm the released revision. If a write fails, report the gap and reconcile it on the next run.

## Example of a closure

This is a fictional format example. Never treat this example as data. If a later Day 2 check actually resolves D01-Q01, the Day 2 record could contain the following fields. The source would have to document the observation and its limits.

```json
{
  "day": 2,
  "date": "2027-01-02",
  "state": "reviewed",
  "summary": "A controlled change in the count separated two possible rules. The next task isolates conversion.",
  "events": [
    {
      "id": "D02-E01",
      "categories": [3, 16],
      "kind": "observation",
      "finding": "The current count, whole share, remainder and branch were distinguished in both versions before feedback.",
      "source": "journal.md",
      "limit": "One pair does not establish long-term retention."
    }
  ],
  "open": [],
  "close": [
    {
      "id": "D01-Q01",
      "evidence": "D02-E01",
      "outcome": "Both traces met the criterion for this specific check."
    }
  ],
  "next": "D01-Q02"
}
```

## Publish the handoff

Run these commands from the repository root with Node 24. No extra packages are needed.

```sh
node public/learn-30/research/handoff.mjs --write
node public/learn-30/check.mjs
```

The first command regenerates the research README. The second validates course data, research references, synthetic continuity cases and README freshness. The public study log reads the ledger. Authenticated owner activity also syncs to the private research database. The scheduled review makes repository updates. See the automatic browser evidence section in MEASUREMENT.md.

## Public and private records

Only publish reusable, de-identified teaching decisions and high-level observations. Do not include raw answers, scores, personal remarks, patient data, private excerpts, identifiers, links to private evidence or assumptions about emotions. Keep such evidence in the private study conversation. If an event cannot be summarized safely, keep the details private and state the public evidence limit. Do not infer private activity from a missing record. Assign the same event ID to its private and public descriptions where both exist.

At the end, review all 30 topics, including those still untested. Retain negative and inconclusive findings, alternative explanations, open questions and dates. A change in model output can reflect the visible context. It does not demonstrate a change to model weights.

## Measurement audit

Follow [the prospective protocol](MEASUREMENT.md) alongside the ledger. Update audits.json on every closed date before regenerating the handoff. Keep actual numerical results in the private conversation.


## Automatic teaching evidence

Open the [live research handoff](https://stackuversity.vitalnote-ai.com/learn-30/research/teaching.html) for the complete review period and late evidence. Check the matching server logic against the source course key. Use only explicit server measurements for browser-derived references. Run the private daily processor in MEASUREMENT.md on each review and each changed earlier date. Keep external checks distinct from browser results. Inspect prior dependencies if a late import revises a method. Never use a login or a password reset for this review. Give each new teaching decision a journal entry or reconcile an existing one. Cite journal.md as the public course source. Reference private denominators by date and ID when they remain in the private report. Never invent counts or make someone manually export results. Describe a retrieval failure as unavailable evidence. No teaching suggestion by itself resolves an open test.

## Daily source check

In the existing private update, distinguish the dated database receipt, the teaching thread and a targeted search for relevant work in other accessible tutoring conversations. Mark a source as unavailable if retrieval fails. Recheck earlier gaps on later reviews. Use the original task, date and attempt to reconcile duplicates before updating the single dated row. A repeated summary or a copied website result cannot create another attempt. Keep identifiers and the source check private.

A session receipt verifies that page activity reached the server. It does not establish comprehension. A saved answer confirms delivery, without demonstrating independent work. Separate software checks, observed teaching changes and eligible comparisons in the review.
