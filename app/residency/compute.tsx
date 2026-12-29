import { teacherHint } from "../teacher";
import { Editor } from "../editor";
import { useState, useEffect, useRef } from "react";
import { Cpu, Play } from "lucide-react";
import {
  N,
  emulate,
  reference,
  buffer,
  shard,
  kernel,
  counts,
  shardCode,
  trainProgram,
  matches,
  central,
  type Stats,
} from "../../course/residency/parallel";
import { dispatch } from "./device";
import { execute } from "../lab";
import { Note, Lesson, Confirm, Tutor, Refs, type Props } from "./shared";
export function Shader({ work, draft: d, update: u, finish, practice }: Props) {
  const reduce = work.i === 2;
  const ops = reduce
      ? ["-", "+", "*"]
      : ["a[i] + 2.0", "2.0 * (a[i] + 1.0)", "2.0 * a[i] + 1.0"],
    opts = reduce ? ["4", "8", "2"] : ["<=", "<", "=="];
  const size = d.size ?? 64,
    a = d.op ?? ops[0],
    b = d.extra ?? opts[0];
  const shader = kernel(reduce, size, a, b);
  const [report, set] = useState<any>(),
    [busy, wait] = useState(false);
  async function check() {
    wait(true);
    try {
      if (!reduce && b === "<=") {
        teacherHint(
          "The last index is one less than the length. Check which indices your condition allows.",
        );
        return set({
          status:
            "Bounds check failed before dispatch. Trace the invocation with i equal to the length.",
        });
      }

      const start = performance.now();
      let mode = "CPU emulation · WebGPU unavailable",
        out: Float32Array;
      try {
        const ran = await dispatch(
          shader,
          size,
          reduce ? Math.ceil(N / size) : N,
        );
        if (ran) {
          out = ran.out;
          mode = ran.mode;
        } else out = emulate(reduce, size, a, b);
      } catch {
        out = emulate(reduce, size, a, b);
        mode = "CPU emulation · device or pipeline failed";
      }
      set({
        shader,
        mode,
        time: Math.round(performance.now() - start),
        preview: Array.from(out.slice(0, 5)),
        out,
      });
    } finally {
      wait(false);
    }
  }
  function submit() {
    const { out, ...summary } = report;
    const truth = reference(reduce, size);
    const missed = out.findIndex((v: number, i: number) => v !== truth[i]);
    if (missed >= 0 || out.length !== truth.length) {
      const status =
        missed < 0
          ? "Check the number of workgroups."
          : "Mismatch at output " +
            missed +
            ". Your shader produced " +
            out[missed] +
            ".";
      set({ ...report, status });
      teacherHint(
        "Compare the expression with the serial reference, including the last partial group.",
        status,
      );
      return;
    }
    finish({
      ...summary,
      ok: true,
      status: "All " + out.length + " outputs agree with the serial reference.",
      note: d.note,
    });
  }
  const field = (label: string, k: string, opts: string[], value: string) => (
    <label className="wr-field">
      {label}
      <select
        disabled={busy}
        value={value}
        onChange={(e) => {
          set(undefined);
          u({ [k]: e.target.value });
        }}
      >
        {opts.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    </label>
  );
  return (
    <>
      <div className="wr-label">
        <Cpu size={16} /> WGSL · WebGPU + CPU reference
      </div>
      <details>
        <summary>Supplied input and output requirements</summary>
        <p>
          Input i is (i % 37) − 18 for all {N} positions.{" "}
          {reduce
            ? "Return one sum per group of " +
              size +
              " including the partial group."
            : "Write 2 × input + 1 at each valid index."}
        </p>
        <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
          {JSON.stringify({
            input: Array.from(buffer()),
            expected: practice
              ? Array.from(reference(reduce, size))
              : undefined,
          })}
        </pre>
      </details>
      <Lesson
        why={
          reduce
            ? "A workgroup shares a tile of local memory. Each active lane combines two entries. Synchronization makes those writes visible before the next round. For eight inputs, four pairs become two, then one. All lanes reach the barrier, including those that loaded zero past the end."
            : "A compute shader runs one invocation per index. A group of 64 threads needs 65 groups to cover 4,099 elements. The last group has 61 unused threads. A boundary guard must keep them from reading or writing outside the buffer."
        }
        er={
          reduce
            ? "Pair teams to combine their counts. Wait for each pair to report before merging the next set of totals."
            : "Assign one nurse per room check. Extra nurses must stop at the last assigned room."
        }
      />
      <h3>
        {reduce
          ? "Compute one sum per group using every input exactly once."
          : "Double each input, then add one. Use a strict bound on the input length."}
      </h3>
      <p>
        Change the highlighted parameters below. Inspect the generated kernel
        and run it against {N.toLocaleString("en-US")} values from −18 to 18.
        WebGPU is attempted on this device. The CPU path checks the same
        arithmetic separately.
      </p>
      <p>
        {report?.out
          ? "Part 2 of 2 · Inspect your outputs and submit this run for comparison."
          : "Part 1 of 2 · Experiment with the kernel and inspect its output."}
      </p>
      <div className="wr-team">
        {field(reduce ? "Pair operator" : "Output expression", "op", ops, a)}
        {field(reduce ? "Stride divisor" : "Bounds operator", "extra", opts, b)}
      </div>
      <div className="wr-row">
        {[32, 64, 128].map((n) => (
          <button
            className="secondary"
            key={n}
            aria-pressed={n === size}
            disabled={busy}
            onClick={() => {
              set(undefined);
              u({ size: n });
            }}
          >
            {n} lanes
          </button>
        ))}
      </div>
      <pre>{shader}</pre>
      <small>
        {Math.ceil(N / size)} workgroups · {Math.ceil(N / size) * size - N}{" "}
        inactive lanes
      </small>
      <button className="primary" onClick={check} disabled={busy}>
        <Play size={16} />
        {busy ? "Dispatching…" : "Run kernel"}
      </button>
      {report && (
        <div role="status" className="wr-box">
          {report.status && <b>{report.status}</b>}
          {report.mode && (
            <p>
              {report.mode} · {report.time} ms end to end
              <br />
              First five results · {report.preview.join(", ")}
            </p>
          )}
        </div>
      )}
      <Note
        min={0}
        label={
          reduce
            ? "Why would skipping a barrier invalidate the result?"
            : "Explain the last group and what the guard prevents."
        }
        v={d.note}
        change={(note) => u({ note })}
      />
      <Confirm
        label="Submit computation"
        yes={!busy && !!report?.out && report.shader === shader}
        submit={submit}
      />
      <Tutor
        ask="How many values remain after the first round?"
        hint={
          reduce
            ? "The next stride must include exactly half of the current active lanes."
            : "The last legal index is one less than the number of elements."
        }
      />
      <Refs
        list={[
          "https://www.w3.org/TR/WGSL/",
          "https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API",
          "https://developer.mozilla.org/en-US/docs/Web/API/GPUDevice/createComputePipeline",
        ]}
      />
    </>
  );
}
const starter =
  "function combine(rows) {\n  // Each row has id, n (number of examples) and gradient (local mean).\n  let sum = 0\n  for (const row of rows) sum += row.gradient\n  return sum / rows.length\n}";
function describeFailure(out: any, rows: Stats[]) {
  for (const [j, pair] of central(rows).entries()) {
    if (
      pair.some(
        (v, k) =>
          typeof out?.[j]?.[k] !== "number" || Math.abs(out[j][k] - v) >= 1e-6,
      )
    )
      return (
        "Update " +
        (j + 1) +
        " · Your [weight, loss] pair was " +
        JSON.stringify(out?.[j] ?? null) +
        ". Check the contribution from each shard."
      );
  }
  return "Expected one series of 24 weight and loss pairs.";
}
export function Training({
  work,
  draft: d,
  update: u,
  finish,
  read,
  practice,
}: Props) {
  const recovery = work.i === 3,
    code = d.code ?? (recovery ? read(3, 17, 1)?.code : undefined) ?? starter;
  const [report, set] = useState<any>(),
    [busy, wait] = useState(false),
    [events, post] = useState<string[]>([]);
  const active = useRef(true),
    stops = useRef<Array<() => void>>([]);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      stops.current.forEach((f) => f());
    };
  }, []);
  const job = (src: string) =>
    new Promise<string>((resolve) =>
      stops.current.push(execute("JavaScript", src, resolve)),
    );
  async function run() {
    wait(true);
    set(undefined);
    post([]);
    const start = performance.now();
    async function worker(id: number, fault = false) {
      const msg = await job(shardCode(id, fault));
      if (msg === "worker lost") {
        post((a) => [...a, "Shard " + id + " · timeout injected"]);
        return null;
      }
      const stats: Stats = JSON.parse(msg);
      post((a) => [
        ...a,
        "Shard " +
          id +
          " · " +
          stats.count.toLocaleString("en-US") +
          " examples received",
      ]);
      return stats;
    }
    try {
      const received = await Promise.all(
        counts.map((_, i) => worker(i, recovery && i === 2)),
      );
      if (recovery) {
        if ((d.recovery ?? "drop") === "drop")
          throw Error(
            "A worker was lost. Compare the received row counts with the manifest.",
          );
        const added = await worker(d.recovery === "replica" ? 1 : 2);
        received.push(added);
      }
      const rows = received
        .filter((r): r is Stats => !!r)
        .sort((a, b) => a.id - b.id);
      if (
        rows.length !== 4 ||
        !rows.every((r, i) => r.id === i && r.count === counts[i])
      )
        throw Error(
          "Expected one of each shard 0–3 with counts " +
            counts.join(", ") +
            ". Received " +
            rows.map((r) => r.id + " (" + r.count + ")").join(", ") +
            ".",
        );
      const raw = await job(trainProgram(rows, code));
      let out: any;
      try {
        out = JSON.parse(raw);
        if (!Array.isArray(out) || !out.every(Array.isArray)) throw Error();
      } catch {
        throw Error(raw.slice(0, 170));
      }
      set({
        out,
        rows,
        time: Math.round(performance.now() - start),
        w: Number(out.at(-1)?.[0]).toFixed(6),
        loss: Number(out.at(-1)?.[1]).toFixed(5),
      });
    } catch (e) {
      teacherHint(
        "Check the shard counts and the returned values.",
        (e as Error).message,
      );
      set({ message: (e as Error).message });
    } finally {
      if (active.current) wait(false);
    }
  }
  function submit() {
    const { out, rows, ...summary } = report;
    if (!matches(out, rows)) {
      const message = describeFailure(out, rows);
      teacherHint(
        "Compare the update with the central run. Check each shard’s contribution.",
        message,
      );
      set({ ...report, message });
      return;
    }
    finish({
      report: {
        ...summary,
        ok: true,
        message: "The training run matched across all 24 updates.",
        expected: central(rows).at(-1)![0].toFixed(6),
      },
      code,
      events,
      note: d.note,
    });
  }
  return (
    <>
      <div className="wr-label">
        <Cpu size={16} />4 local workers · 29,696 examples
      </div>
      <details>
        <summary>Supplied shards and training requirements</summary>
        <p>
          Return a combined gradient. Compare every weight and loss to the
          centralized calculation within 0.000001.
        </p>
        <details>
          <summary>Case 1 · 24 updates</summary>
          <pre>
            {(() => {
              const parts = counts.map((n, id) => shard(id, n));
              return JSON.stringify(
                {
                  shards: parts,
                  expected: practice ? central(parts) : undefined,
                },
                null,
                2,
              );
            })()}
          </pre>
        </details>
      </details>
      <Lesson
        why={
          recovery
            ? "A delayed worker may have failed or may send a late duplicate. Track each shard by ID. Recompute missing statistics from the original partition and count each once. Repeating a neighboring shard would shift the learned weights."
            : "A gradient measures how the loss changes with the model weight. Two workers may contribute 2 and 8 observations. If their average gradients are 1 and 3, the pooled gradient is (2×1 + 8×3) / 10 = 2.6. Giving each worker equal weight yields 2 and changes the training objective."
        }
        er="A mean from two arrivals should carry less weight than a mean from eight. Never count the same shift twice."
      />
      <p>
        Fit y = w × x using squared loss. Each browser worker computes sums of
        x², xy and y² on its own partition. The coordinator uses those sums to
        compute gradients for 24 updates. This is local data parallelism. The
        loss of one worker is injected during the recovery drill.
      </p>
      <pre>
        {
          "ID        0       1       2       3\nRows   3072    4096    6144   16384"
        }
      </pre>
      <h3>
        {recovery
          ? "Restore the original partitions."
          : "Correct the reducer for unequal partitions."}
      </h3>
      <p>
        {report?.out
          ? "Part 2 of 2 · Inspect your training history. Submit this run to compare it with the centralized calculation."
          : "Part 1 of 2 · Train with your reducer and inspect the weight and loss."}
      </p>
      {recovery && (
        <label className="wr-field">
          When shard 2 fails
          <select
            value={d.recovery || "drop"}
            disabled={busy}
            onChange={(e) => {
              u({ recovery: e.target.value });
              set(undefined);
            }}
          >
            <option value="drop">Continue with surviving workers</option>
            <option value="replica">Duplicate shard 1</option>
            <option value="replay">Recompute the missing shard by ID</option>
          </select>
        </label>
      )}
      <div className="wr-field">
        <Editor
          label="JavaScript · reducer.js"
          language="braces"
          symbols="compact"
          className="wr-editor"
          rows={8}
          maxLength={2800}
          value={code}
          disabled={busy}
          write={(code) => {
            u({ code });
            set(undefined);
          }}
        />
      </div>
      <button className="primary" disabled={busy} onClick={run}>
        {busy ? "Computing…" : "Run training"}
      </button>
      <div className="wr-box" role="status">
        {events.length
          ? events.map((a, i) => <small key={i}>{a}</small>)
          : "Worker pool idle"}
        {report && (
          <>
            {report.message && <b>{report.message}</b>}
            {report.out && (
              <>
                <p>
                  Fit {report.w} · final loss {report.loss} · {report.time} ms
                </p>
                <details>
                  <summary>Your updates · weight and loss</summary>
                  <pre>
                    {report.out
                      .map(
                        (pair: number[], i: number) =>
                          i + 1 + " · " + pair.join(" · "),
                      )
                      .join("\n")}
                  </pre>
                </details>
              </>
            )}
          </>
        )}
      </div>
      <Note
        min={0}
        label="Explain a wrong result that could look plausible. How did you test for it?"
        v={d.note}
        change={(note) => u({ note })}
      />
      <Confirm
        yes={!busy && !!report?.out}
        label="Submit training run"
        submit={submit}
      />
      <Tutor
        ask="What does a local mean discard?"
        hint="Restore each local sum before combining partitions. Normalize once using all example counts."
      />
      <Refs
        list={[
          "https://docs.pytorch.org/docs/stable/generated/torch.nn.parallel.DistributedDataParallel.html",
          "https://docs.pytorch.org/docs/stable/optim.html",
          "https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers",
        ]}
      />
    </>
  );
}
