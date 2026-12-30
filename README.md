# StackUversity

[Learn Python](PYTHON.md) by writing real programs on your phone or computer. The active course has 200 lessons. The original 24 teach the basics. Lesson 25 starts with the calculation you just fixed and puts it to work on two different shifts.

## Where to begin

Choose **Continue lesson** to return to the first unfinished lesson. Every lesson has the same three steps.

1. **Learn** how an idea helps with a familiar job. Review an earlier skill, then tap the code to see what each part means and who chose each name.
2. **Practice** in an ungraded editor. Predict what will happen and run the example. Follow the highlighted lines, change one thing, compare the result and try a repair. From lesson 42 each practice folder can keep and transfer files.
3. **Challenge** yourself to predict the output, then edit or write a program. Read the cases and why each one matters. Choose **Run tests** to see the first problem, fix it and try again. After passing, explain how you’d use the same idea in a new situation.

Search **Lessons** by skill or number. [Find all 35 skills](PYTHON.md#where-the-35-skills-are-taught-and-challenged) in the course map. Learn to run Python on its own, turn a file job into a runnable script and build a Tkinter interface for your own app. Use **Try on a computer** for installation, real workers and native windows. A phone runs a limited preview of those desktop features.

**Lessons** finds a topic by name or number. **Practice** schedules reviews. **Mastery** tracks what you can do at the end of each section. **Projects** keeps your programs and private packages. Your final app uses your own idea, with a separate confirmation before you commit to it. A week after the first release, come back to make a change and check that earlier work still holds up.

The [earlier curriculum](CURRICULUM.md) and its saved work remain available through **Profile and progress → Archived courses**. The first 24 lessons share their existing progress. Old post-introduction credits remain in the archive.

## Run and test

Use Node 24 and npm. The full release workflow also uses Python 3.12 on Linux. Run `npm ci`, `npm run prepare:lab` and `npm run test:python` for the active course. Run `npm run verify` to build and test the whole application, archives, local database, Worker, login and sync. Verification performs a dry run of packaging. See [the maintenance guide](HANDOFF.md) for curriculum changes and phone checks.

Use `npm run dev` with a separate test identity project configured through an untracked `.dev.vars`. Without account configuration the app stays closed. The local database lives under `.wrangler`. Never copy it into production. The synthetic case studies do not require clinical or customer data.

For a separate private test build, see [Previewing the Python course](HANDOFF.md#previewing-the-python-course). Its progress stays in the test browser.

## Production

The service uses a React client, Cloudflare Workers and a dedicated D1 database. Firebase Authentication manages password verification, reset and email delivery. GitHub is an optional linked login. The owner and student use the same course interface. See [Operations](OPERATIONS.md) for deployment, safety checks, recovery and registration controls, [Maintenance](HANDOFF.md) for curriculum work and [Course progress](PROGRESS.md) for coverage.

## On a phone

In iPhone Safari, use Share, Add to Home Screen, then Open as Web App. Sign in from the icon. Internet is required. Only immutable public app assets enter the service worker cache. The app checks the release on foreground, reconnect and at two-minute intervals while visible. A lesson or unsaved draft can delay a reload. Export a backup before changing devices, then check the sync indicator. The import command fills missing entries only.

## Third-party assets

The source reader includes the pinned distribution notices under `public/reading/NOTICES.txt`. The ontology archive preserves the individual licenses. The lab preparation script copies or bundles the pinned browser runtimes from npm on every build.
