# StackUversity

A project-based software and AI engineering course. Start with a Python interpreter, develop a dispatch system called Harbor and use it in later engineering and research assignments. The 24 subjects share a single ordered path, 28 projects and capstones, and a private progress log.

The curriculum and grading fixtures in this repository are public. Treat scores as practice evidence. Independent evaluation of professional work and original research requires people.

## Where to begin

Choose **Continue** to open the first unfinished level. The opening three chapters cover Python grammar in 24 short lessons. Tap any highlighted part, compare versions, try the program and complete both challenge parts. For Python output questions you can enter the result or write a working program. For the edit, write any program that meets the goal for the same input. The editor can show spaces, indent a whole line and repair curly quotes. The Python grammar guide remains available while coding. After an update, new requirements can appear before previously completed work. Existing credit and saved drafts remain in place.

## How challenge credit works

Each challenge uses one case in two parts. In the opening Python lessons you investigate a starter and then solve a problem using the same data. For example, you might work out a free count and then build a handoff display for that shift. In a guided tool lesson you report two related results from the same incident. The walkthrough and transfer exercise are practice.

In standalone coding labs, first try your idea and inspect what your code produces. Then submit it on the same input. You can revise your work or submit it unchanged. A teacher hint opens after a missed submission. Close it to keep editing the same draft. You can experiment with other inputs in the Workbench trial editor without changing your grade.

Python runs locally in Pyodide. The grader accepts different names, algorithms and layouts. Output comparison allows extra whitespace, equivalent decimal displays and reordered JSON object keys. A different identifier, reordered list or extra line of output containing new information can still change the answer. A correct result earns credit even when a different implementation was suggested. A regression exercise accepts a matching result or an assertion that distinguishes a working function from the defect. Configuration exercises check the requested effect.

One matching example can be hard-coded. For engineering practice, use Studio’s optional full project checks, run additional inputs and review the evidence. A single challenge pass does not establish that a program handles every input. The guided Python and JavaScript expression exercises run code locally. Other language exercises labeled as models evaluate the supported operations.

## Run and test

Use a current Node 24 release, npm and Python 3.12 on Linux. Install with `npm ci`. Run `npm run verify` from the repository root. The checks build the browser app, exercise D1 and the Worker locally, render and test the interface, execute course fixtures, check registration and session rules, package a dry run and test the HTTP boundary. The simulated identity and OAuth providers exist only in the tests. Production requires real credentials.

Use `npm run dev` with a separate test identity project configured through an untracked `.dev.vars`. Without account configuration the app stays closed. The local database lives under `.wrangler`. Never copy it into production. The synthetic case studies do not require clinical or customer data.

## Production

The service uses a React client, Cloudflare Workers and a dedicated D1 database. Firebase Authentication manages password verification, reset and email delivery. GitHub is an optional linked login. The owner and student use the same course interface. See [Operations](OPERATIONS.md) for deployment, safety checks, recovery and registration controls, [Maintenance](HANDOFF.md) for curriculum work and [Course progress](PROGRESS.md) for coverage.

## On a phone

In iPhone Safari, use Share, Add to Home Screen, then Open as Web App. Sign in from the icon. Internet is required. Only immutable public app assets enter the service worker cache. The app checks the release on foreground, reconnect and at two-minute intervals while visible. A lesson or unsaved draft can delay a reload. Export a backup before changing devices, then check the sync indicator. The import command fills missing entries only.

## Third-party assets

The source reader includes the pinned distribution notices under `public/reading/NOTICES.txt`. The ontology archive preserves the individual licenses. The lab preparation script copies or bundles the pinned browser runtimes from npm on every build.
