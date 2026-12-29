import { useEffect, useRef, useState } from "react";
import { Lightbulb, X } from "lucide-react";
import { errorTip } from "./grammar";

type Advice = { hint: string; details: string };
const channel = "stack-teacher-hint";

// Only call from a completed attempt. Loading, editing and successful runs
// never interrupt the learner. Details are rendered as text, including stdout.
export function teacherHint(hint: string, details = "") {
  window.dispatchEvent(
    new CustomEvent<Advice>(channel, {
      detail: { hint, details: details.trim().slice(0, 4096) },
    }),
  );
}

export function explainMiss(result: string, hint?: string) {
  const guidance =
    errorTip(result) ||
    hint ||
    "Trace the supplied input once. Compare the expected value with the first place your result differs.";
  const detail =
    hint && result.endsWith(hint)
      ? result.slice(0, -hint.length).trimEnd()
      : result;
  const summary = detail.replace(/^1 of 1 cases failed\.\nCase 1 of 1 · /, "");
  teacherHint(guidance, summary);
}

export function Teacher() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [advice, update] = useState<Advice>();
  useEffect(() => {
    const receive = (event: Event) =>
      update((event as CustomEvent<Advice>).detail);
    window.addEventListener(channel, receive);
    return () => window.removeEventListener(channel, receive);
  }, []);
  useEffect(() => {
    const box = dialog.current;
    if (box && advice && !box.open) box.showModal();
  }, [advice]);
  if (!advice) return null;
  return (
    <dialog
      className="teacher-card"
      aria-labelledby="teacher-title"
      aria-describedby="teacher-advice"
      ref={dialog}
      onClose={() => update(undefined)}
    >
      <header>
        <strong id="teacher-title">
          <Lightbulb size={19} />
          Teacher hint
        </strong>
        <button
          type="button"
          className="link"
          aria-label="Close hint"
          onClick={() => dialog.current?.close()}
        >
          <X size={21} />
        </button>
      </header>
      <p id="teacher-advice">{advice.hint}</p>
      {advice.details && advice.details !== advice.hint && (
        <pre>{advice.details}</pre>
      )}
      <button
        type="button"
        className="primary"
        onClick={() => dialog.current?.close()}
      >
        Try again
      </button>
    </dialog>
  );
}
