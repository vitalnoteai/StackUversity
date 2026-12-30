# Release verification log

## Python teaching edition · December 30, 2026

The 200-lesson branch implements Teaching Python 1.0.0 against the pinned course at `f7061f35`. The [handoff](HANDOFF.md#teaching-python-100) describes the source mapping. `npm run verify` passed, including the 96 archive fingerprints, 800 active Python states, both graduation examples, file conflicts, progress continuity, private wheel checks, local login and Worker dry run. The browser checks used synthetic progress on loopback.

- A fresh Chromium walkthrough ran Practice, the prediction and the coding task for every lesson through the upgrade. A test clock simulated the seven-day delay. WebKit also checked the early and eligible return. Layout checks covered 320, 390, 768 and 1280 CSS pixels.
- `npm run test:python:browser` passed with Chrome and WebKit. The tests exercise lesson 27 through the transfer question and check the protected final lesson. They include keyboard navigation, mobile editing, an interrupted first download, recovery, offline execution and 13 automated accessibility scans per browser. A separate test corrupted one saved runtime file. Each browser rejected the bytes and fetched only that file again.
- `python -X utf8 tests/python-desktop.py` passed with Tk, real commands, thread and process pools, virtual environments and offline installation. The browser-built versions 1.0.0 and 1.1.0 of both packages installed in separate temporary folders with pip. The upgraded app preview left the saved record intact.
- These checks use browser emulation. Check a physical phone, its keyboard and a screen reader before production promotion. The student service and its database remain separate from the owner-only test build.

## Editing and runtime checks · December 27, 2026

On the previous build the first prediction collapsed two lines. A rapid second line also reproduced a misplaced cursor in WebKit. With the change, the same typing test preserved both lines in WebKit and Chromium. Touch and keyboard checks covered insertion at a selection, immediate typing, paste, block indentation and restored drafts. A local WebKit learner passed One instruction per line, Show two lines in order and a Studio run with two printed lines. These walkthroughs used test identities and mobile browser sizes. They did not use a physical iPhone or a production learner account.

The shared editor leaves Return to the browser and includes a New line control. The Python sandbox allows up to 35 seconds to initialize before its execution timer starts. Submitted programs retain the 8-second time limit, or 28 seconds for ontology labs. Keep the paired worker and frame changes together.

## Python grammar and challenge instructions · December 26, 2026

The opening three chapters add 24 lessons before the first blank editor. In a local Chromium walkthrough using a simulated account, all 24 lessons passed at 390 CSS pixels. The first lesson also passed at 320 and 1366. The returning learner kept their existing credit and resumed their saved draft after the new sequence. This test used the built application, a local Python runtime and simulated account endpoints. Physical iPhone behavior remains unverified.

Run `node tests/basics.mjs` for the paired examples, 168 question variants and graded edits. The full verification command is `npm run verify`. Check the [production workflow](https://github.com/vitalnoteai/StackUversity/actions/workflows/production.yml) for the live release and registration state.

## First private production deployment · December 26, 2026

Cloudflare served release `57a2a55b4a2a5485f9` from commit `88131bb9e2e86b0e52b6f932ca125180b52886e3` on [the production domain](https://stackuversity.vitalnote-ai.com). The three schema migrations, five ownership and registration triggers, progress index and closed registration were checked in production. The daily cleanup schedule is active.

[Run 52053951855](https://github.com/vitalnoteai/StackUversity/actions/runs/52053951855) verified the build, reported zero known dependency vulnerabilities and published the Worker at 100%. Its HTTPS check failed because the runner still saw NXDOMAIN during initial domain setup. A subsequent browser check reached private sign-in, matched the release and full commit, and confirmed delivery of the initial setup message to the reserved mailbox. Only the recipient should set the password. Account activation, real client sync, linked GitHub sign-in and installation on physical iPhone hardware require separate evidence.

Use the [current production runs](https://github.com/vitalnoteai/StackUversity/actions/workflows/production.yml) to check the latest automatic deployment. A green run requires the live hostname to serve the pushed revision.

## Historical checks

## Cloudflare edition · December 26, 2026

The original private installation remains separate. The GitHub repository was empty before the import. The first three application commits contain the curriculum and licensed assets, the mobile application with its account service, and the main branch workflow. The setup commit excludes secrets and build artifacts.

GitHub run 52040665897 passed checkout, clean dependency installation, the verification suite and the audit. The GitHub deploy step was skipped because its required variables were unavailable. This did not establish the state of the separate Workers Builds integration. Local testing used synthetic accounts with simulated Firebase and GitHub responses inside the Worker test and simulated responses for the interface tests. No real email messages were sent. No live student data was used.

| Check | Result |
| --- | --- |
| Course ordering | 2,138 checkpoints across 24 subjects and 142 chapters |
| Instruction and exercises | 2,078 short levels and 5,123 lab checks |
| Integration | 1,643 cumulative checks, 28 projects and capstones |
| Applied assessments | 600 generated exam forms compared with 10,800 independent cases |
| Ontology | 9 files with correct, faulty, initial and invalid examples plus Studio checks |
| Server | 96 local Worker requests including two simulated clients, signup closure, owner protection and session revocation |
| User interface | Account setup, recovery, sign-in, owner confirmation, opening and closing registration, sign-out in an isolated DOM |
| Packaging | TypeScript, production assets, local migrations and HTTP smoke test passed |
| Dependency audit | Zero known vulnerabilities reported at the time of the run |

At this checkpoint deployment was pending. Use OPERATIONS.md for the runtime settings. Keep enrollment closed in production. Check domain ownership, existing DNS, the certificate, email setup and recovery, owner account 1, progress resumption on a second device, iPhone installation and refresh on a subsequent main push. Record the actual release ID and device evidence only after verification.

## Production URL verification · December 26, 2026

Run 52043714650 passed application checks. The GitHub runner observed Cloudflare delegation for the parent domain and NXDOMAIN for the StackUversity hostname on both logged checks. There was no Cloudflare check reported for that commit. The job could not deploy with the available GitHub inputs. The release check failed as intended. No successful public deployment was observed.

The updated workflow checks production environment inputs in addition to repository settings. A successful build cannot establish that the release is live. The HTTPS endpoint must serve the exact commit, then pass the anonymous account, private resource, install and update checks. Owner activation and physical device checks remain separate.
