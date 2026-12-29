import { useState } from "react";
import { BadgeCheck, CircleHelp } from "lucide-react";
import type { Entry } from "../../course/stack";
import type { Log } from "../../course/engine";
import type { Ticket, Work } from "../../course/residency/plan";
import { sufficient } from "../../course/residency/plan";
export type Props = {
  entry: Entry;
  work: Work;
  t: Ticket;
  draft: any;
  update: (v: any) => void;
  finish: (v: any) => void;
  log: Log;
  save: (k: string, v: any) => void;
  read: (lane: number, s: number, i: number) => any;
  practice: boolean;
  jump: (lane: number, s: number, i: number) => void;
};
export function Note({
  label,
  v,
  change,
  min = 45,
  placeholder = "",
}: {
  label: string;
  v?: string;
  change: (v: string) => void;
  min?: number;
  placeholder?: string;
}) {
  return (
    <label className="wr-field">
      {label}
      <textarea
        rows={3}
        placeholder={placeholder}
        value={v || ""}
        maxLength={900}
        onChange={(e) => change(e.target.value)}
      />
      <small>
        {min === 0
          ? "Optional notes"
          : sufficient(v, min)
            ? "Ready for review"
            : "Use specific details · " + min + " characters minimum"}
      </small>
    </label>
  );
}
export function Lesson({ why, er }: { why: string; er: string }) {
  return (
    <>
      <p>{why}</p>
      <div className="wr-er">
        <strong>Think like a charge nurse</strong>
        <p>{er}</p>
      </div>
    </>
  );
}
export function Refs({ list }: { list: readonly string[] }) {
  return (
    <details className="wr-links">
      <summary>Reference desk · {list.length} sources</summary>
      {[...new Set(list)].map((x) => (
        <a key={x} href={x} target="_blank" rel="noreferrer">
          {decodeURIComponent(x.replace("https://", ""))}
        </a>
      ))}
    </details>
  );
}
export function Choice({
  items,
  seed,
  onSelect,
  selected,
}: {
  items: readonly string[];
  seed: number;
  onSelect: (a: string) => void;
  selected: string;
}) {
  const options = items
    .slice((seed * 7 + 1) % items.length)
    .concat(items.slice(0, (seed * 7 + 1) % items.length));
  return (
    <div className="wr-choices">
      {options.map((opt, i) => (
        <button
          key={opt}
          aria-pressed={selected === opt}
          onClick={() => onSelect(opt)}
        >
          <b>{String.fromCharCode(i + 65)}</b>
          {opt}
        </button>
      ))}
    </div>
  );
}
export function Tutor({ ask, hint }: { ask: string; hint: string }) {
  const [shown, show] = useState(false),
    [answer, set] = useState(""),
    [advice, give] = useState(""),
    [busy, wait] = useState(false);
  async function coach() {
    wait(true);
    const strategies = [
      "Trace one small example and name the step where your prediction changes. ",
      "Look for a boundary case. Would the same reasoning hold with nothing to process? ",
      "Compare your evidence against the stated contract. What is still unmeasured? ",
    ];
    let strategy = /empty|zero|edge|boundary|tie/i.test(answer)
      ? 1
      : /evidence|claim|measure|why|risk/i.test(answer)
        ? 2
        : 0;
    try {
      const model = (window as any).LanguageModel;
      if (model && (await model.availability()) === "available") {
        const session = await model.create();
        try {
          const choice = (
            await session.prompt(
              "Choose a coaching question for this learner. Reply with only one digit. 0 trace an example, 1 boundary test, 2 evidence. Question " +
                ask +
                " Learner " +
                answer,
            )
          ).trim();
          if (/^[012]$/.test(choice)) strategy = +choice;
        } finally {
          session.destroy();
        }
      }
    } catch {}
    give(strategies[strategy] + hint);
    wait(false);
  }
  return (
    <div className="wr-mentor">
      {!shown ? (
        <button className="link" onClick={() => show(true)}>
          <CircleHelp size={16} />
          Ask the tutor
        </button>
      ) : (
        <>
          <label className="wr-field">
            {ask}
            <textarea
              rows={2}
              maxLength={500}
              value={answer}
              disabled={busy}
              onChange={(e) => {
                set(e.target.value);
                give("");
              }}
              placeholder="Explain your prediction first"
            />
          </label>
          <button
            className="secondary"
            disabled={busy || !sufficient(answer, 12)}
            onClick={coach}
          >
            {busy ? "Thinking…" : "Get a hint"}
          </button>
          {advice && <p role="status">{advice}</p>}
          <small>
            Optional on-device guidance. Uses the browser’s built-in AI when
            available or a local rule to select a hint.
          </small>
        </>
      )}
    </div>
  );
}
export function Confirm({
  label,
  yes,
  submit,
}: {
  label: string;
  yes: boolean;
  submit: () => void;
}) {
  return (
    <button className="primary" disabled={!yes} onClick={submit}>
      <BadgeCheck size={18} />
      {label}
    </button>
  );
}
