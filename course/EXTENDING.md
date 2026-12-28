# Extend the course

[The catalog](catalog.json) defines subject IDs, stage boundaries and scoring. [The outline](journey/outline.json) orders the teaching chapters and activities within each subject. Generated files such as `content.json` and `studio.json` should always come from the authoring sources.

## Add subjects

1. Append consecutive, one-based IDs to `catalog.json`. Set `baseLessons` to the number of regular lessons in the numbered text file, excluding additional openings and project rows. The first entry in `areas` assigns the technical service ticket steps. Every listed area receives the subject's coursework toward its score. The decision and peer review steps always count toward engineering leadership.
2. Append a stage covering the new subjects. Its `through` value is the ID of its last subject, inclusive. Give it a distinct name, a goal and a list of ontology workshop keys for its exam. An empty list is valid. Keep issued stage boundaries stable so earlier exams, projects, original builds and capstones keep their IDs. The final capstone replays all accepted originals. Earlier capstones replay their own stage.
3. Author the numbered text files, openings, worked examples, references, source notes and workshop banks described in [Maintenance](../HANDOFF.md). Give each subject a project, a practical in `practicals.py`, a reference solution in `practical-checks.py`, a service ticket in `residency/authors/` and a field note in `coach.ts`. Append to the existing final answer and ticket files in subject order. Include the kickoff, milestones, defense, acceptance checks and new handoffs in `journey/compose.py`.
4. At each stage end, add a capstone row, its worked solution and an original brief in `independent.ts` with ID `N-invention` for subject N. The corresponding Harbor project and capstone use `N-project-0` and `N-cap-0`. Add each chapter to the outline and list each workshop once by its trace ID. The path compiler expands its five activities.
5. Keep score area order stable. Each area's `paper` identifies its blind exam subject. The six `researchRounds` entries select the subjects for the six research tasks in order. Moving an issued exam or research task changes its progress key and requires a migration.

## Verify an extension

Run the authoring sequence in [Maintenance](../HANDOFF.md#editing-and-verification) from the repository root. Use `TORCH_TEST=1 OMP_NUM_THREADS=1 node course/check.mjs` without a subject count to regenerate all subjects. An explicit smaller count creates a partial authoring build.

Run `node tests/catalog.mjs` after regenerating the banks. It checks the catalog against the generated files, exercises an appended stage in memory and protects existing IDs, XP and score coverage. The compatibility snapshot covers the original 2,162 checkpoints from commit `2faa9a7`. For an intentional insertion inside that sequence, compare the issued IDs, scores, saved exams and drafts before revising the snapshot.

Run `npm run verify` to check the entire path, scoring, replay, rendering and application build. Inspect the generated diff before release. A new catalog entry needs its lessons and fixtures before the course can be compiled.
