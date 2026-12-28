# Canary release fieldwork

## Write the policy in Studio

Open **Studio → Deployment lab → Canary release lab**. Run the starter against the clean release. The candidate moves too quickly. Find the first unsafe decision in the trace and repair the policy. Try the slow startup before testing all nine scenarios.

Each decision follows one measurement window. The old version handles requests outside the candidate share. At startup, use process health and readiness because the candidate has no requests yet. During the rollout, use the candidate's own error rate. For example, two failures among 40 candidate requests are 5%, even if the router handled 400 requests overall.

The worker executes your JavaScript against deterministic traffic. The app replays the decisions, saves drafts and retains the last policy that passed the entire suite. Editing the draft leaves the earlier passing policy available. This is optional practice.

## Rehearse a release over local HTTP

Use a current Node 24 installation in a checkout of this repository. No packages, account, container runtime or cloud access are needed. The drill starts a router and two versioned HTTP services on automatically assigned ports on `127.0.0.1`. It sends synthetic dispatch requests, reports responses and closes all three listeners. The drill uses its own fixed controller. Your editor code stays in the browser.

Before each command, predict the first window that will fail and the number of requests at risk. Run from the repository root.

```sh
node scripts/rollout-drill.mjs clean
node scripts/rollout-drill.mjs errors
node scripts/rollout-drill.mjs readiness
```

The router sends 40 requests per window. Each row shows the configured traffic percentage, HTTP probe status codes, request counts by version and the number of candidate errors. A live process can return a readiness status of 503 while it warms up. The controller checks the results at the end of each window.

| Run | What to verify |
| --- | --- |
| `clean` | During warmup all 40 requests reach v1. After two windows each at 10%, 50% and 100%, all 40 reach v2 without errors. |
| `errors` | Both probes return 200 while the four requests reaching v2 in the second 10% window fail. Verify that all 40 requests in the next window reach v1 successfully. |
| `readiness` | The process stays live but loses readiness during the second 50% window. Compare the 20 affected requests with the earlier fault. Confirm the router restores v1 even though v2 still reports 503. |

## Change one assumption

In a disposable checkout, move the injected error in `scripts/rollout-drill.mjs` from the 10% stage to 50% by changing the weight in the `failing` assignment. Repeat the errors run. Compare the expected number of failed requests with the observed count. Restore the original weight before running `node tests/rollout.mjs`.

Keep the before and after traces with a short incident note. Identify the first signal that justified rollback, explain why a process health check alone was insufficient and name the measurement that confirmed recovery. Ask a peer to reproduce the change and challenge your choice of traffic increments.

The local drill exercises actual HTTP routing and status checks on one machine. The browser lab also covers latency and threshold boundaries. Production readiness requires separate evidence for the intended environment, realistic traffic and recovery of any state changed by the release.

## Optional Docker lab · Recover the capacity API

Use Node 24 and a local Docker Engine or Docker Desktop with Linux containers. The first build may download the public `python:3.13-slim` image. Run the following command from the repository root.

```sh
node scripts/docker-rollout.mjs
```

The script builds the **Containerized API** example from `course/deployments.ts`. Only its Dockerfile, Python service and calculator enter the temporary build directory. The service runs as user 10001. Docker publishes port 8000 only on `127.0.0.1`, choosing an available host port.

1. Observe startup. The script waits for `GET /health` to report readiness and checks that `POST /run` with input `10,4` returns `6`.
2. Observe the outage. The script stops this container, confirms the process has stopped and checks that the old endpoint is unreachable.
3. Observe recovery. The script restarts the container, discovers its port again and repeats both checks. Compare the two host ports. Explain how a client with a hardcoded address could miss a successful recovery.

Keep the terminal output and explain which check demonstrates a working calculation. This drill tests restart recovery on one local engine. The HTTP drill above tests traffic switching between two versions.

On exit the script removes its own container, image tag and temporary directory. Docker may retain the base image and build cache. If a forced shutdown interrupts cleanup, inspect the unique `stackuversity-lab-…` name printed at startup before removing that container and image.
