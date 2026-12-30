# StackUversity

Learn software and AI engineering through ten projects. The [course map](CURRICULUM.md) lists all 65 tools and technologies, their lessons, the challenges and the skills each challenge builds on.

## Where to begin

Choose **Continue quest** for the first unfinished level. The first 24 Python lessons retain their original screens, progress and drafts. Level 25 starts with a loop over a list of tasks. Levels 25–283 include 249 lessons and ten projects.

1. **Learn** starts with a plain-language explanation directly under the goal. Then explore the parts of a worked example and compare what happens when one thing changes.
2. **Practice** in a separate workspace. Run or try the example, change it, inspect the result and reset at any time. From level 25, the opening explanation stays visible above practice and challenges.
3. **Challenge** yourself to predict a fresh result, then make and test a change. Open **Review earlier lessons** for a refresher without leaving the editor.

Search **Skills** to preview future lessons and download a practice package. Previews earn no credit. **Practice** schedules reviews. **Portfolio** keeps the source and a runnable download of each passed project. **Electives & earlier work** preserves the previous program and Studio, including existing records. Earlier post-introduction passes do not skip the new challenges.

Code runs locally. Tool simulations, service adapters, payment events and AI responses use training data. Optional fieldwork includes setup instructions, starter files and self-checks. Course scores show practice progress and do not certify work on a live system.

## Run and test

Use a current Node 24 release, npm and Python 3.12 on Linux. Install with `npm ci`. Run `npm run prepare:lab` followed by `npm run test:practical` for the new course checks. For a complete release check run `npm run verify` from the repository root. The checks build the browser app, exercise D1 and the Worker locally, render and test the interface, execute course fixtures, check registration and session rules, package a dry run and test the HTTP boundary. The simulated identity and OAuth providers exist only in the tests. Production requires real credentials.

Use `npm run dev` with a separate test identity project configured through an untracked `.dev.vars`. Without account configuration the app stays closed. The local database lives under `.wrangler`. Never copy it into production. The synthetic case studies do not require clinical or customer data.

## Production

The service uses a React client, Cloudflare Workers and a dedicated D1 database. Firebase Authentication manages password verification, reset and email delivery. GitHub is an optional linked login. The owner and student use the same course interface. See [Operations](OPERATIONS.md) for deployment, safety checks, recovery and registration controls, [Maintenance](HANDOFF.md) for curriculum work and [Course progress](PROGRESS.md) for coverage.

## On a phone

In iPhone Safari, use Share, Add to Home Screen, then Open as Web App. Sign in from the icon. Internet is required. Only immutable public app assets enter the service worker cache. The app checks the release on foreground, reconnect and at two-minute intervals while visible. A lesson or unsaved draft can delay a reload. Export a backup before changing devices, then check the sync indicator. The import command fills missing entries only.

## Third-party assets

The source reader includes the pinned distribution notices under `public/reading/NOTICES.txt`. The ontology archive preserves the individual licenses. The lab preparation script copies or bundles the pinned browser runtimes from npm on every build.
