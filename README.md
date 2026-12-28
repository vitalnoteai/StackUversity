# StackUversity

A project-based software and AI engineering course. Start with a Python interpreter, develop a dispatch system called Harbor and use it in later engineering and research assignments. The 24 subjects share a single ordered path, 28 projects and capstones, and a private progress log.

The curriculum and grading fixtures in this repository are public. Treat scores as practice evidence. Independent evaluation of professional work and original research requires people.

## Where to begin

Choose **Continue** to open the first unfinished level. The opening three chapters cover Python grammar in 24 short lessons. Tap any highlighted part, compare versions, try the program and pass both the short answer and the code edit. The editor can show spaces, indent a whole line and repair curly quotes. The Python grammar guide remains available while coding. After an update, new requirements can appear before previously completed work. Existing credit and saved drafts remain in place.

## Build an invention

Open **Studio → Original builds** at any time to practice. Pick a Python utility, a service, an AI system or an experiment. The ten-step invention workshop follows the same problem from observation through a technical defense. The worked example follows a pottery shop as it discovers why a scanner can overcount orders. Use a different problem and synthetic data for your own work.

Describe three approaches. Run two prototypes against the same cases and compare them with the current method. Test a property that should survive a change in input. Investigate the smallest failing case, revise the design and write a regression test that catches an injected error. The ZIP includes the prototype sources, trial evidence and replay inputs. Read the [workshop guide](INVENTION.md) for a review protocol.

**Studio → Deployment lab → Canary release lab** runs your rollout logic against nine traffic scenarios. The [field exercise](ROLLOUT.md) also runs a local router and two real HTTP services.

## Run and test

Use a current Node 24 release, npm and Python 3.12 on Linux. Install with `npm ci`. Run `npm run verify` from the repository root. The checks build the browser app, exercise D1 and the Worker locally, render and test the interface, execute course fixtures, check registration and session rules, package a dry run and test the HTTP boundary. The simulated identity and OAuth providers exist only in the tests. Production requires real credentials.

Use `npm run dev` with a separate test identity project configured through an untracked `.dev.vars`. Without account configuration the app stays closed. The local database lives under `.wrangler`. Never copy it into production. The synthetic case studies do not require clinical or customer data.

## Production

The service uses a React client, Cloudflare Workers and a dedicated D1 database. Firebase Authentication manages password verification, reset and email delivery. GitHub is an optional linked login. The owner and student use the same course interface. See [Operations](OPERATIONS.md) for deployment, safety checks, recovery and registration controls, [Maintenance](HANDOFF.md) for curriculum work and [Course progress](PROGRESS.md) for coverage.

## On a phone

In iPhone Safari, use Share, Add to Home Screen, then Open as Web App. Sign in from the icon. Internet is required. Only immutable public app assets enter the service worker cache. The app checks the release on foreground, reconnect and at two-minute intervals while visible. A lesson or unsaved draft can delay a reload. Export a backup before changing devices, then check the sync indicator. The import command fills missing entries only.

## Third-party assets

The source reader includes the pinned distribution notices under `public/reading/NOTICES.txt`. The ontology archive preserves the individual licenses. The lab preparation script copies or bundles the pinned browser runtimes from npm on every build.
