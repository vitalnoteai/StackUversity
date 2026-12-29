import { useEffect, useRef, useState } from "react";
import { Lightbulb, X } from "lucide-react";

// Never use an expected value, a solution, or text from the runtime as a hint.
export function useTeacher() {
  const level = useRef(0);
  const [active, set] = useState<{ tips: string[]; index: number }>();
  function hint(tips: string[]) {
    const unique = [...new Set(tips.filter((t) => t?.trim()))];
    if (!unique.length) return;
    const index = Math.min(level.current, unique.length - 1);
    level.current = index + 1;
    set({ tips: unique, index });
  }
  function clear() {
    level.current = 0;
    set(undefined);
  }
  return {
    hint,
    clear,
    popup: active ? (
      <Teacher
        tips={active.tips}
        index={active.index}
        close={() => set(undefined)}
        next={() => hint(active.tips)}
      />
    ) : null,
  };
}

function Teacher({
  tips,
  index,
  close,
  next,
}: {
  tips: string[];
  index: number;
  close: () => void;
  next: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dlg = ref.current!;
    if (dlg.showModal) dlg.showModal();
    else dlg.setAttribute("open", "");
    return () => {
      if (dlg.open) dlg.close?.();
    };
  }, []);
  return (
    <dialog
      className="teacher-dialog"
      aria-label="Teacher hint"
      ref={ref}
      onCancel={close}
    >
      <div className="between">
        <div className="tag">
          <Lightbulb /> Teacher · Hint {index + 1} of {tips.length}
        </div>
        <button
          type="button"
          className="link"
          aria-label="Close hint"
          onClick={close}
        >
          <X size={19} />
        </button>
      </div>
      <p aria-live="polite">{tips[index]}</p>
      <div className="actions">
        <button className="primary" type="button" onClick={close}>
          Try again
        </button>
        {index + 1 < tips.length && (
          <button type="button" className="secondary" onClick={next}>
            Another hint
          </button>
        )}
      </div>
    </dialog>
  );
}

export function labHints(message: string, engine: string, predict = false) {
  if (predict)
    return [
      "Start with the supplied input. Follow the first operation before moving on.",
      "Write down what changes on each pass. Which value leaves the function?",
      "Check the type of that value. Text, numbers and collections need different notation.",
    ];
  if (
    /SyntaxError|IndentationError|unexpected token|invalid syntax/i.test(
      message,
    )
  )
    return [
      "Read the reported line and the line just before it.",
      "Match opening and closing marks, starting with the innermost pair. Check the ends of strings too.",
      "Reduce this to one complete instruction. Run that, then put the rest back one line at a time.",
    ];
  if (/NameError|not defined|undefined variable/i.test(message))
    return [
      "Identify the first name the program could not find.",
      "Check its spelling and capitalization everywhere it appears.",
      "Trace where that name gets its first value. Can execution reach the failing line without passing through that assignment?",
    ];
  if (engine === "SQL")
    return [
      "Inspect the rows entering the query before looking at the final result.",
      "Check which rows survive each join and filter. Watch for duplicate matches.",
      "Compare the selected columns and row order with the requested table. Try one clause at a time in Practice.",
    ];
  return [
    "Compare the result of this run with the requested behavior. Find the first place where they differ.",
    "Follow the supplied input through each operation. Check which value is returned, displayed or saved.",
    "Repeat with a smaller example in Practice and change one input. Which operation stops behaving as you predicted?",
  ];
}

export function usePracticeCoach() {
  const teacher = useTeacher();
  function inspect(result: string, engine: string, wrapped = false) {
    const error = wrapped
      ? !/^OK(?:\n|$)|^PASS$/.test(result)
      : /(?:^|\n)(?:\w*Error:|Traceback |Run stopped|SQL error|JavaScript error|Runtime error)/m.test(
          result,
        );
    if (error) teacher.hint(labHints(result, engine));
    else teacher.clear();
  }
  return { ...teacher, inspect };
}
