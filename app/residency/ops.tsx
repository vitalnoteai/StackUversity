import { courseRequest } from "../client";
import { useState, useEffect } from "react";
import { Activity, Radio } from "lucide-react";
import {
  faults,
  initial,
  origin,
  simulate,
  probe,
  release,
  stable,
  type Interval,
  type Controls,
  type Release,
} from "../../course/residency/operations";
import { sufficient } from "../../course/residency/plan";
import { Confirm, Note, Lesson, Tutor, Refs, type Props } from "./shared";
const refs = [
  "https://sre.google/workbook/incident-response/",
  "https://sre.google/workbook/canarying-releases/",
  "https://sre.google/workbook/postmortem-culture/",
  "https://sre.google/sre-book/handling-overload/",
];
export function Operations({
  work,
  draft: d,
  update: u,
  finish,
  coach,
  handoff,
}: Props & { handoff?: Controls & { page: string; report: string } }) {
  const i = work.i,
    f = faults[i],
    startControls = handoff ?? initial,
    h: Interval[] = d.history || [simulate(i, startControls)],
    b = h.at(-1)!,
    c: Controls = d.control || startControls;
  const [live, start] = useState(false),
    [hint, setHint] = useState("");
  function show(message: string) {
    setHint(message);
    if (message) coach?.();
  }
  function tick() {
    if (b.t < 24) u({ history: [...h, simulate(i, c, b)] });
  }
  useEffect(() => {
    if (!live) return;
    if (b.t >= 24 || stable(b)) {
      start(false);
      return;
    }
    const tm = setTimeout(tick, 3400);
    return () => clearTimeout(tm);
  }, [live, b, c]);
  function edit(value: Partial<Controls>) {
    u({ control: { ...c, ...value } });
  }
  function check() {
    if (d.cause !== f[4])
      return show(
        "Look at attempted load, deployed versions and regional health before naming the cause.",
      );
    if (Number(d.impact) !== b.lost)
      return show("Use the estimated affected requests across all intervals.");
    finish({
      incident: f[0],
      history: h,
      note: d.note,
      impact: b.lost,
      prevention: d.prevention,
    });
  }
  return (
    <>
      <div className="wr-label">
        <Radio size={16} />
        Incident simulator · {live ? "Clock running" : "Clock paused"}
      </div>
      <h2>Page · {handoff?.page ?? f[0]}</h2>
      <p>{handoff?.report ?? f[1]}</p>
      <Lesson why={f[2]} er={f[3]} />
      <div className="wr-box">
        <b>Recovery target · minute {b.t} / 24</b>
        <p>
          Hold 3 consecutive green intervals through minute 6 or later. Errors ≤
          0.2%, 99th percentile latency ≤ 125 ms, empty queue and cost ≤ {f[5]}{" "}
          credits/minute. A 20% surge arrives in minutes 4 and 5.
        </p>
        <div className="wr-metrics">
          {[
            ["Incoming / s", b.rate],
            ["Attempts / s", b.attempts],
            ["Queue", b.lag],
            ["p99", b.p99 + " ms"],
            ["Errors", b.errors + "%"],
            ["Credits", b.cost],
          ].map(([name, value]) => (
            <div key={name}>
              <small>{name}</small>
              <b>{value.toLocaleString("en-US")}</b>
            </div>
          ))}
        </div>
        <div className="wr-chart" aria-label="Simulated errors by interval">
          {h.map((x) => (
            <div
              key={x.t}
              style={{
                height: Math.max(9, x.errors) + "%",
                background: x.ok ? "var(--mint)" : "#ff996f",
              }}
              title={"Minute " + x.t + " · " + x.errors + "% errors"}
            />
          ))}
        </div>
        <small>
          Bars show error rate · {b.streak} green ·{" "}
          {b.lost.toLocaleString("en-US")} requests affected (estimate)
        </small>
      </div>
      <p>
        Each worker can process up to 16,000 attempts per second and costs 10
        credits. West adds 20 credits. Batching adds 6. Controls apply on the
        next tick.
      </p>
      <div className="wr-team">
        <label className="wr-field">
          Workers · {c.pool}
          <input
            type="range"
            min={1}
            max={10}
            value={c.pool}
            onChange={(e) => edit({ pool: +e.target.value })}
          />
        </label>
        <label className="wr-field">
          Canary · {c.rollout}%
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={c.rollout}
            onChange={(e) => edit({ rollout: +e.target.value })}
          />
        </label>
        <label className="wr-field">
          Retry policy
          <select
            value={+c.backoff}
            onChange={(e) => edit({ backoff: !!+e.target.value })}
          >
            <option value={0}>Immediate</option>
            <option value={1}>Backoff + breaker</option>
          </select>
        </label>
        <label className="wr-field">
          Region
          <select
            value={+c.west}
            onChange={(e) => edit({ west: !!+e.target.value })}
          >
            <option value={0}>East</option>
            <option value={1}>Fail over to West</option>
          </select>
        </label>
        {i === 5 && (
          <label className="wr-field">
            Batch size
            <select
              value={c.batch}
              onChange={(e) => edit({ batch: +e.target.value })}
            >
              {[1, 2, 4, 8, 16, 32].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
        )}
      </div>
      <div className="wr-row">
        <button className="primary" disabled={live || b.t >= 24} onClick={tick}>
          Advance 1 minute
        </button>
        <button
          className="secondary"
          disabled={b.t >= 24 || stable(b)}
          onClick={() => start(!live)}
        >
          {live ? "Pause" : "Auto-run"}
        </button>
        <button
          className="link"
          onClick={() => {
            start(false);
            u({ control: startControls, history: undefined, impact: "" });
          }}
        >
          Restart drill
        </button>
      </div>
      <details>
        <summary>Command history · {h.length} intervals</summary>
        <pre>
          {h
            .map(
              (x) =>
                "#" +
                x.t +
                " " +
                x.pool +
                " workers · " +
                x.rollout +
                "% · " +
                (x.backoff ? "backoff" : "instant") +
                " · " +
                (x.west ? "west" : "east") +
                " · batch " +
                x.batch +
                " · " +
                x.errors +
                "% errors · p99 " +
                x.p99 +
                " ms · " +
                x.cost +
                " cr",
            )
            .join("\n")}
        </pre>
      </details>
      <div role="status" className="wr-label">
        {stable(b)
          ? "Recovery verified"
          : b.t === 24
            ? "Window elapsed. Restart and change strategy."
            : b.cost > f[5]
              ? "Over budget"
              : b.lag
                ? "Queue still draining or growing"
                : b.errors > 0.2
                  ? "Investigate elevated errors"
                  : b.p99 > 125
                    ? "High tail latency"
                    : "Observe more intervals"}
      </div>
      <h3>Incident review</h3>
      <label className="wr-field">
        Root cause
        <select
          value={d.cause || ""}
          onChange={(e) => u({ cause: e.target.value })}
        >
          <option value="">Select the failure</option>
          {faults.map((a) => (
            <option key={a[4]}>{a[4]}</option>
          ))}
        </select>
      </label>
      <label className="wr-field">
        Estimated requests affected
        <input
          type="number"
          value={d.impact || ""}
          onChange={(e) => u({ impact: e.target.value })}
        />
      </label>
      <Note
        label="Write a customer update with impact, containment and next check."
        v={d.note}
        change={(note) => u({ note })}
      />
      <Note
        label="Assign a preventive change, an owner and an alert threshold."
        v={d.prevention}
        change={(prevention) => u({ prevention })}
      />
      <Confirm
        label="Close incident"
        yes={
          stable(b) &&
          sufficient(d.note) &&
          sufficient(d.prevention) &&
          !!d.impact &&
          !!d.cause
        }
        submit={check}
      />
      {hint && <p className="wr-alert">{hint}</p>}
      <Tutor
        ask="Which signal fails first when load rises?"
        hint="Check if extra attempts are amplifying demand before adding capacity. Hold controls steady while a backlog drains."
      />
      <Refs list={refs} />
    </>
  );
}
export function Dispatch({
  draft: d,
  update: u,
  finish,
  coach,
  practice,
  localDrill = false,
}: Props & { localDrill?: boolean }) {
  // Keep the practice order window separate from the hosted policy. Translate
  // minutes at the UI boundary so both paths use the same release machine.
  const offset = localDrill ? 4 : 0;
  const [r, set] = useState<Release>(
      localDrill ? (d.release ?? origin) : origin,
    ),
    [status, msg] = useState(
      localDrill ? "Local simulator ready." : "Connecting to your endpoint…",
    ),
    [busy, wait] = useState(false),
    [mode, change] = useState(localDrill ? "Local rollout rehearsal" : "");
  const [receipt, record] = useState<any>();
  async function call(action: string) {
    if (localDrill) {
      const start = performance.now();
      const next = action === "read" ? r : release(r, action, d.cut ?? 18);
      if (next === r && action !== "read") {
        msg(
          "Release blocked. Probe the candidate and resolve any routing errors.",
        );
        return;
      }
      const sample =
        action === "probe" || (action === "read" && next.checked)
          ? probe(next)
          : undefined;
      const event =
        action +
        " · rev " +
        next.rev +
        " · " +
        (performance.now() - start).toFixed(2) +
        " ms" +
        (sample ? " · " + sample.mismatches + " routing errors" : "");
      set(next);
      record(sample);
      change("Local rollout rehearsal");
      msg(event);
      if (action !== "read")
        u({ release: next, events: [...(d.events || []), event].slice(-14) });
      return;
    }
    wait(true);
    msg("Contacting /api/dispatch…");
    try {
      const t = performance.now();
      const res = await courseRequest("/api/dispatch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          practice,
          rev: r.rev,
          cut: d.cut ?? 18,
          local: r,
        }),
      });
      const data: any = await res.json(),
        ms = Math.round(performance.now() - t);
      if (data.state) set(data.state);
      if (data.mode) change(data.mode);
      if (!res.ok) {
        if (res.status === 400 || res.status === 422) coach?.();
        msg(
          res.status === 409
            ? "Another session changed the release. Refresh before retrying."
            : "Release blocked. Check the stage and compare probe outcomes with the target.",
        );
        return;
      }
      if (action === "probe" && data.sample?.mismatches) coach?.();
      record(data.sample);
      const event =
        action +
        " · rev " +
        data.state.rev +
        " · " +
        ms +
        " ms" +
        (data.sample ? " · " + data.sample.mismatches + " routing errors" : "");
      msg(event);
      if (action !== "read")
        u({ events: [...(d.events || []), event].slice(-14) });
    } catch {
      msg(
        "Server unreachable. Reconnect and refresh to check the deployed revision.",
      );
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    void call("read");
  }, []);
  return (
    <>
      <div className="wr-label">
        <Activity size={16} />
        {mode || "Hosted release"}
      </div>
      <Lesson
        why={
          localDrill
            ? "Route a sample of warehouse pickups through a new cutoff. Probe, roll back, then correct and promote the policy. Timings here measure local work only."
            : "A canary routes a fraction of requests through a new version. Stage the supplied faulty rule, inspect its outputs, roll back to the known version, then fix and promote it. This changes a private training endpoint. The server processes 100 synthetic orders per probe. Timings include your connection."
        }
        er="Pilot a new intake rule on one desk and compare decisions against the established rule before adopting it throughout the unit."
      />
      <div className="wr-box">
        <b>Contract · expedite when slack ≤ {15 + offset} minutes</b>
        <p>
          Other orders follow normal dispatch. Order 0 has{" "}
          {localDrill ? "fourteen" : "ten"} minutes of slack. Each subsequent
          order adds a minute through {20 + offset}, then the cycle starts
          again. The first ten orders form the canary.
        </p>
        <pre>{"expedite = slackMinutes <= " + ((d.cut ?? 18) + offset)}</pre>
        <label className="wr-field">
          Candidate threshold · {(d.cut ?? 18) + offset} minutes
          <input
            type="range"
            min={10 + offset}
            max={20 + offset}
            value={(d.cut ?? 18) + offset}
            onChange={(e) => u({ cut: +e.target.value - offset })}
            disabled={r.share > 0}
          />
        </label>
        <div className="wr-metrics">
          <div>
            <small>Revision</small>
            <b>v{r.rev}</b>
          </div>
          <div>
            <small>New traffic</small>
            <b>{r.share}%</b>
          </div>
          <div>
            <small>Active cutoff</small>
            <b>{r.cut + offset} min</b>
          </div>
        </div>
        <p>
          {r.phase === 0
            ? "1. Stage the supplied change, probe the canary, then roll back after observing mismatches."
            : r.phase === 1
              ? "2. Stage the corrected rule. Probe before promoting it."
              : "3. Probe all 100 orders and document the release."}
        </p>
        <div className="wr-row">
          {[
            ["stage", "Stage 10%"],
            ["probe", "Run probe"],
            ["rollback", "Roll back"],
            ["promote", "Promote"],
            ["read", "Refresh"],
          ].map(([k, v]) => (
            <button
              key={k}
              className="secondary"
              disabled={
                busy ||
                (k === "stage" && r.share !== 0) ||
                (k === "rollback" && !r.share) ||
                (k === "promote" && (!r.checked || r.share !== 10))
              }
              onClick={() => call(k)}
            >
              {v}
            </button>
          ))}
        </div>
        <p role="status">{status}</p>
        {receipt && (
          <pre>
            {receipt.routed} candidate orders · {receipt.mismatches} mismatches
            {"\n"}
            {receipt.example
              .map(
                ([id, v, a]: number[]) =>
                  "Order " +
                  id +
                  " · " +
                  (v + offset) +
                  " min · " +
                  (a ? "expedited" : "normal"),
              )
              .join("\n")}
          </pre>
        )}
      </div>
      <details>
        <summary>Deployment timeline</summary>
        <pre>{(d.events || []).join("\n")}</pre>
      </details>
      <Note
        label="Explain the mismatch, rollback decision and final measured latency."
        v={d.note}
        change={(note) => u({ note })}
      />
      <Confirm
        yes={
          !busy &&
          r.phase === 2 &&
          r.checked &&
          receipt?.mismatches === 0 &&
          sufficient(d.note)
        }
        label="Save deployment record"
        submit={() =>
          finish({ release: r, mode, receipt, events: d.events, note: d.note })
        }
      />
      <Refs list={refs} />
    </>
  );
}
