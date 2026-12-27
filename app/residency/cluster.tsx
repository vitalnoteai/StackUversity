import { useState, useEffect, useRef } from "react";
import { Network } from "lucide-react";
import {
  pool,
  initialWeights,
  partitionCode,
  type Partition,
} from "../../course/residency/fleet";
import type { Log } from "../../course/engine";
import { execute } from "../lab";
import { Refs, type Props } from "./shared";
type Run = {
  seed: number;
  width: number;
  epoch: number;
  weights: number[];
  step: number;
  history: {
    loss: number;
    validation: number;
    workers: string[];
    total: number;
  }[];
};
function initial(width: number, step: number): Run {
  return {
    seed: crypto.getRandomValues(new Uint32Array(1))[0],
    width,
    epoch: 0,
    weights: initialWeights(),
    step,
    history: [],
  };
}
export function Cluster({
  log,
  save,
  sync,
}: {
  log: Log;
  save: Props["save"];
  sync: () => void;
}) {
  const [alias] = useState(() => Math.random().toString(36).slice(2, 7));
  const [width, set] = useState(4),
    [step, rate] = useState(0.35),
    [busy, wait] = useState(false),
    [status, msg] = useState("");
  const stops = useRef<Array<() => void>>([]);
  useEffect(() => () => stops.current.forEach((fn) => fn()), []);
  const key = "draft.pool.state";
  const run: Run = log[key]?.value;
  const parts = Array.from({ length: run?.width || 0 }, (_, i) => i);
  const slot = (id: number) => "draft.pool.node-" + id;
  const version = run && run.seed + "-" + run.epoch;
  const output = (id: number) =>
    log[slot(id)]?.value?.version === version ? log[slot(id)].value : undefined;
  const remaining = parts.filter((id) => !output(id));
  const dispatch = (id: number, w: number[]) =>
    new Promise<Partition>((resolve, reject) =>
      stops.current.push(
        execute(
          "JavaScript",
          partitionCode(run.seed, id, w, run.width),
          (x) => {
            try {
              resolve(JSON.parse(x));
            } catch {
              reject(Error(x.slice(0, 110)));
            }
          },
        ),
      ),
    );
  async function calculate(ids: number[]) {
    wait(true);
    msg("Computing local partitions…");
    try {
      for (const id of ids) {
        const result = await dispatch(id, run.weights);
        save(slot(id), { version, alias, result });
      }
      msg("Partition results recorded. Sync the coordinator before combining.");
    } catch (e) {
      msg((e as Error).message);
    } finally {
      wait(false);
    }
  }
  async function apply() {
    wait(true);
    try {
      const items = parts.map(output);
      const { weights, loss, count } = pool(
        items.map((x) => x.result),
        run.weights,
        run.width,
        run.step,
      );
      const validation = await dispatch(-1, weights);
      const record = {
        loss,
        validation: validation.loss / validation.count,
        total: count,
        workers: Array.from(new Set<string>(items.map((x) => x.alias))),
      };
      save(key, {
        ...run,
        weights,
        history: [...run.history, record],
        epoch: run.epoch + 1,
      });
      msg(
        "Applied one synchronized update. Stale gradients from prior rounds are ignored.",
      );
    } catch (e) {
      msg((e as Error).message);
    } finally {
      wait(false);
    }
  }
  return (
    <details className="wr-tool">
      <summary>
        <Network size={18} /> Distributed training room · experimental
      </summary>
      <div className="wr-stack">
        <p>
          Train a two-input neural network with six hidden units. Each worker
          computes gradients on its own synthetic slice of a nonlinear
          regression problem. Combine them by example count, then evaluate on
          8,192 held-out cases. Compare step sizes and watch for instability.
        </p>
        <p>
          One device can do all the work. To split it, open this room in the
          same signed-in account on another device, sync, then choose different
          partitions. Use one device as coordinator. Each tab has a session
          alias. Aliases do not verify physical hardware. The preview uses local
          storage.
        </p>
        <div className="wr-row">
          <small>Worker {alias}</small>
          <button
            disabled={busy}
            className="secondary"
            onClick={() => {
              sync();
              msg("Checking for new results…");
            }}
          >
            Sync results
          </button>
        </div>
        {run && (
          <>
            <div className="wr-label">
              Run {run.seed} · step {run.step} · round {run.epoch + 1}
            </div>
            <div className="wr-row">
              {parts.map((id) => (
                <button
                  key={id}
                  disabled={busy || !!output(id) || run.epoch >= 24}
                  className="secondary"
                  onClick={() => calculate([id])}
                >
                  Shard {id} · {output(id)?.alias || "Run"}
                </button>
              ))}
            </div>
            <div className="wr-row">
              <button
                disabled={busy || !remaining.length || run.epoch >= 24}
                className="secondary"
                onClick={() => calculate(remaining)}
              >
                Compute remaining
              </button>
              <button
                disabled={busy || !!remaining.length || run.epoch >= 24}
                className="primary"
                onClick={apply}
              >
                Apply gradients
              </button>
            </div>
            <small>
              {run.epoch === 24
                ? "Run complete. Review your measurements below."
                : remaining.length +
                  " partitions outstanding. A second worker may recompute a stalled partition. Only one result per ID enters the update."}
            </small>
            {run.history.length > 0 && (
              <pre>
                {"Round  Train MSE    Validation    Examples    Sessions\n" +
                  run.history
                    .map(
                      (r, j) =>
                        String(j + 1).padEnd(7) +
                        r.loss.toFixed(6).padEnd(13) +
                        r.validation.toFixed(6).padEnd(14) +
                        String(r.total).padEnd(12) +
                        r.workers.join(", "),
                    )
                    .join("\n")}
              </pre>
            )}
          </>
        )}
        <div role="status">{status}</div>
        <div className="wr-team">
          <label className="wr-field">
            Partitions
            <select value={width} onChange={(e) => set(+e.target.value)}>
              {[2, 4, 8].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <label className="wr-field">
            Step size
            <select value={step} onChange={(e) => rate(+e.target.value)}>
              {[0.1, 0.35, 0.75, 1.5].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
        </div>
        <button
          className="secondary"
          disabled={busy}
          onClick={() => {
            if (
              run &&
              !confirm(
                "Archive this training run and start a new one across your devices?",
              )
            )
              return;
            if (run) save("proof.pool." + run.seed, run);
            save(key, initial(width, step));
            msg("");
          }}
        >
          {run ? "Archive & start new run" : "Start training room"}
        </button>
        {Object.entries(log)
          .filter(([k]) => k.startsWith("proof.pool."))
          .map(([k, x]) => (
            <details key={k}>
              <summary>
                Archived run {x.value.seed} · {x.value.epoch} updates
              </summary>
              <pre>{JSON.stringify(x.value, null, 2)}</pre>
            </details>
          ))}
        <Refs
          list={[
            "https://docs.pytorch.org/docs/stable/generated/torch.nn.parallel.DistributedDataParallel.html",
            "https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers",
          ]}
        />
      </div>
    </details>
  );
}
