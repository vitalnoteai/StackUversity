import { useState } from "react";
import { workflow } from "../course/paths/workfile";
import { download } from "./play";

type Revision = { head: number; staged: number; work: number; log: number[] };
export function Repository({
  value,
  onChange,
}: {
  value?: Revision;
  onChange: (r: Revision) => void;
}) {
  const { head, staged, work, log } = Array.isArray(value?.log)
    ? value!
    : { head: 10, staged: 10, work: 10, log: [10] };
  const change = (patch: Partial<Revision>) =>
    onChange({ head, staged, work, log, ...patch });
  const edit = (work: number) => change({ work }),
    stage = (staged: number) => change({ staged });
  return (
    <div className="st-review">
      <h3>Stage a partial change</h3>
      <p>
        Commit capacity 12 while leaving 14 in your working file. Stage the
        intended value before making the second edit. Inspect the history to
        confirm.
      </p>
      <label>
        Working file · seats.txt
        <select value={work} onChange={(e) => edit(Number(e.target.value))}>
          {[10, 12, 14].map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
      <code>
        HEAD {head} · index {staged} · working {work}
        {"\n"}git diff --cached · {staged - head}
        {"\n"}git diff · {work - staged}
      </code>
      <div className="st-actions">
        <button className="secondary" onClick={() => stage(work)}>
          git add seats.txt
        </button>
        <button className="secondary" onClick={() => stage(head)}>
          git restore --staged seats.txt
        </button>
        <button
          className="secondary"
          disabled={head === staged}
          onClick={() => {
            change({ head: staged, log: [...log, staged].slice(-12) });
          }}
        >
          git commit
        </button>
      </div>
      <p role="status">
        History · {log.join(" → ")}.{" "}
        {head === 12 && staged === 12 && work === 14
          ? "Pass. The later edit is still unstaged."
          : head === 14
            ? "The second edit was committed. Stage 12 and make a corrective commit."
            : "Check what the next commit will contain."}
      </p>
      <button
        className="link"
        onClick={() =>
          download("capacity.json", JSON.stringify({ log, head, staged, work }))
        }
      >
        Save change history
      </button>
    </div>
  );
}
export function Composer({
  brief,
  send,
}: {
  brief: string;
  send: (s: string) => void;
}) {
  const [group, split] = useState(false),
    [first, keep] = useState(false),
    [review, flag] = useState(false);
  const rows = brief
    .split("\n")
    .slice(2)
    .map((line) => line.split(","))
    .filter((r) => r[1] === "paid");
  function submit() {
    const seen = new Map<string, number>(),
      conflicts = new Set<string>();
    let units = 0;
    for (const [id, , value] of rows) {
      const key = group ? id : String(Number(id));
      if (seen.has(key)) {
        if (seen.get(key) !== Number(value) && review) conflicts.add(key);
        if (first) continue;
      }
      units += Number(value);
      seen.set(key, Number(value));
    }
    send(JSON.stringify({ units, conflicts: [...conflicts] }, null, 2));
  }
  return (
    <div className="st-review">
      <strong>Compose instructions · rule-based model</strong>
      <label>
        <input
          type="checkbox"
          checked={group}
          onChange={(e) => split(e.target.checked)}
        />{" "}
        Preserve IDs as text
      </label>
      <label>
        <input
          type="checkbox"
          checked={first}
          onChange={(e) => keep(e.target.checked)}
        />{" "}
        Keep only the first paid row per ID
      </label>
      <label>
        <input
          type="checkbox"
          checked={review}
          onChange={(e) => flag(e.target.checked)}
        />{" "}
        Flag conflicting quantities
      </label>
      <button className="secondary" onClick={submit}>
        Generate response B locally
      </button>
    </div>
  );
}
export function Wiring({ send }: { send: (s: string) => void }) {
  const [route, set] = useState("wrong"),
    [mapped, connect] = useState(false);
  return (
    <div className="st-review">
      <label>
        Manual Trigger · main output
        <select
          value={mapped ? "Map" : "Inspect"}
          onChange={(e) => connect(e.target.value === "Map")}
        >
          <option>Inspect</option>
          <option>Map</option>
        </select>
      </label>
      <label>
        Map · route
        <input
          value={route}
          maxLength={80}
          onChange={(e) => set(e.target.value)}
        />
      </label>
      <code>
        Start → {mapped ? "Map → " : ""}Inspect{"\n"}Observed item ·{" "}
        {JSON.stringify(mapped ? { route } : {})}
      </code>
      <button
        className="secondary"
        onClick={() => {
          const spec = workflow(route);
          if (mapped) spec.connections.Start.main[0][0].node = "Map";
          send(JSON.stringify(spec, null, 2));
        }}
      >
        Write graph to workflow.json
      </button>
    </div>
  );
}
export function Mesh({ source }: { source: string }) {
  const points = source
    .split(/\r?\n/)
    .map((s) => s.trim().split(/\s+/))
    .filter((parts) => parts[0] === "v");
  if (
    points.length !== 3 ||
    points.some(
      (row) =>
        row.length !== 4 ||
        row.slice(1).some((s) => !Number.isFinite(+s) || Math.abs(+s) > 1000),
    )
  )
    return <small>Preview needs three finite vertices.</small>;
  const scale =
    80 /
    Math.max(1, ...points.flatMap((p) => [Math.abs(+p[1]), Math.abs(+p[2])]));
  return (
    <svg
      viewBox="0 0 220 188"
      style={{ width: "100%", maxWidth: 360 }}
      role="img"
      aria-label="XY projection of the three vertices"
    >
      <path d="M10 94H210M110 4V184" stroke="#949aa4" />
      <polygon
        fill="#46b19d88"
        stroke="#5ef7df"
        points={points
          .map((p) =>
            [110 + Number(p[1]) * scale, 94 - Number(p[2]) * scale].join(","),
          )
          .join(" ")}
      />
      {points.map((p, i) => (
        <text
          key={i}
          x={112 + +p[1] * scale}
          y={92 - +p[2] * scale}
          fill="white"
        >
          {i + 1}
        </text>
      ))}
    </svg>
  );
}
