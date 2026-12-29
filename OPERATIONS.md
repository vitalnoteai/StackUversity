# Operations

## Production

The only production address is [stackuversity.vitalnote-ai.com](https://stackuversity.vitalnote-ai.com). Keep enrollment closed until the owner authorizes launch. A source update must never toggle enrollment. Public preview URLs and the workers.dev address stay disabled. The original private installation remains separate.

## Release from main

1. GitHub Actions is the only publisher. Its production environment permits the main branch of vitalnoteai/StackUversity. Review changes to workflows, release scripts and dependencies carefully. A main push triggers a clean Node 24 and Python 3.12 build, full verification, a dependency audit and the production release. Forks do not receive deployment credentials. Do not configure a second publisher in Cloudflare.
2. The production environment holds CLOUDFLARE_ACCOUNT_ID, STACK_D1_ID and CLOUDFLARE_API_TOKEN. Keep the token restricted to Individual Workers Editor on the stackuversity Worker. Never put it in source or in the app. Rotate by adding a replacement with the same scope, updating the environment secret, verifying a release, then revoking the old credential.
3. The release pins the D1 database and account, validates the hostname configuration and checks the build's commit. Wrangler uploads a new version with its assets and existing secrets, then deploys exactly that version at 100%. No zone editing or database provisioning permission is needed. Manage DNS, triggers, runtime secrets and the schema separately. Apply compatible additive migrations to the dedicated database before a release depends on them. Record them once in d1_migrations. A local migration test never changes production.
4. The final checks verify public DNS and HTTPS, match version.json to the pushed commit, and check application assets, anonymous access, registration, sandbox headers, the manifest, icons and service worker. A post-deploy check can fail after a version goes live. Inspect the current Cloudflare deployment and version.json before retrying. Use the latest main revision for a retry.

## Runtime configuration

* Keep the stackuversity Worker on the free plan with only its exact custom domain. Keep its DB binding on the dedicated stackuversity D1 database. Use the daily cron expression `27 4 * * *` in UTC to remove expired sessions, authorization state, invitations and rate-limit entries.
* Use the dedicated Firebase Spark project with email and password authentication, enumeration protection, and a minimum length of 15 characters. Retain the provider's hosted email action handler and authorized domain. Restrict its key to Firebase's common and authentication services. Monitor free quotas and abuse limits.
* Maintain OWNER_EMAIL and FIREBASE_WEB_KEY in encrypted Worker secrets. The owner address must remain unchanged. Store GH_CLIENT_ID and GH_CLIENT_SECRET there for secondary GitHub sign-in. Keep the OAuth callback on the exact production host at /api/github/callback. Login requires no repository scope. Keep all four values out of the repository, build outputs, client variables, screenshots and logs.

## Activation and launch

A setup request generates a random unknown password at the identity provider. The only way to choose the first password is through the reserved inbox. The message is a password reset link. After setting the passphrase, sign in. If prompted, complete the second verification link and sign in again. Only a matching verified identity receives a local account and account 1 is reserved for the owner. The provider record by itself never grants admission. Setup invitations expire after 24 hours. A new request can renew one.

The profile menu opens account management, backup import and export and the owner dashboard. Verify the displayed identity, owner account 1, total account count and closed status. Never use a real launch to test the enrollment switch. Use a separate test project. Public registration requires an authenticated owner, explicit confirmation and current password. Closing it rejects outstanding invitations. Active verified students may still sign in. An owner can list, search, suspend, restore or sign out students. The account list shows checkpoint counts, not source code. Session removal does not erase work. A student can delete their own login, sessions and D1 progress. Account event metadata records actor, action, time and target. Before accepting public signups, establish a privacy notice and retention procedure for the actual deployment.

Passwords stay with the identity provider. All account and learner endpoints require a secure host-only session cookie and a matching learner identity header. State changes require same-origin JSON. GitHub authorization uses PKCE, a ten-minute browser binding and single-use state. A GitHub identity must be linked from a verified, password-confirmed session. Revoke it separately if compromised. Password sessions recheck provider credentials after three minutes of activity. Use sign out everywhere for immediate removal. Never treat exported records or public tests as tamper-proof credentials. On shared devices sign out once synchronization is complete and remove downloaded files. The signed-in browser keeps a per-account draft cache.

## Operations checks and recovery

Run `npm run smoke` with the exact production build. Confirm enrollment is closed until the owner explicitly opens it. Verify one real mailbox reset, one expired session, a two-device resume, a Python execution, a project and the Home Screen update with a second build. A passing package test does not establish these results. Student work from a separate installation can be imported through its own private JSON export. Never mix hosted identity IDs.

Use additive D1 migrations. Save a D1 recovery point before schema work. When a release fails, stop the deployment job, roll the Worker back to the last known compatible version, inspect the failing check and make a forward fix. Do not reset account data or rerun owner activation as a workaround. Preserve or rotate Worker secrets through the private dashboard. Retest authentication and student isolation after changes.
## Submitted applications and research review

The existing session protects POST /api/fieldwork. An account can find its reviewer number under Portfolio. Students and reviewers share a sanitized archive or versioned manifest privately. Only the SHA-256 fingerprint, version, short note and assigned decision records go to the service. The fingerprint identifies bytes. Actual operation, independence, authorship, recovery and transfer require inspection and a clean rerun. Keep personal data and secrets out of every note.

The owner checks examiner qualifications and conflicts and grants or withdraws eligibility in Portfolio. Two distinct approved accounts are required for panel review. An author cannot review their own submission. The owner cannot grant themselves panel eligibility. Reviewers need existing enrollment. Do not change registration or billing to provide a demonstration. Without eligible reviewers the evidence remains pending.

D1 uses existing protected ops.field.* items and ops.examiner. No schema changes are required. Ordinary progress imports and offline reports cannot write these keys. Decisions are conditional on the exact submitted revision. Submitting another revision preserves prior history and opens a new review. Learner backups contain study progress. Export submitted review history separately before any account deletion. Reverting application code leaves the review records in place. Never clear the progress table to reverse a deployment.
