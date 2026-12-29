import { useState } from "react";
import { Check, ArrowRight, Lightbulb } from "lucide-react";
import { check, type Lab, type Log } from "../course/engine";
import { practicePair, type Drill } from "../course/practice";
import { Snippet } from "./snippet";
import { Editor } from "./editor";

type PracticeProps = {
  id: string;
  log: Log;
  save: (key: string, value: any) => void;
};
const modes = {
  gap: [
    "Fill the blank",
    "Your answer · Missing code only",
    "Type the missing part",
  ],
  prediction: [
    "Predict the output",
    "Your prediction · Result only",
    "Type the result",
  ],
  review: [
    "Choose the failing case",
    "Failing case · A, B or C",
    "Case letter",
  ],
};

function hint(q: Drill, value: string) {
  if (q.mode === "review")
    return "Trace each input through the function. Look for the one result that disagrees with its requirement.";
  if (q.hint) return q.hint;
  if (q.mode === "gap")
    return "Read your edit in the preview. Enter just the missing part, leaving the punctuation already shown in place.";
  if (q.answer.split("\n").length !== value.trim().split("\n").length)
    return "Check how many lines appear. Use New line to separate consecutive lines of output.";
  if (q.answer.toLowerCase() === value.trim().toLowerCase())
    return "Check the capital letters in your result.";
  if (q.answer.replace(/\s/g, "") === value.replace(/\s/g, ""))
    return "Check the spacing inside the result.";
  return "Trace the values in order, then type only the requested result. Leave out the code that produced it.";
}

export function PracticeQuestion({
  id,
  log,
  save,
  item,
  next,
  exact = false,
}: PracticeProps & {
  item: Drill;
  next?: () => void;
  exact?: boolean;
}) {
  const key = "draft.drill." + id;
  const prior = log[key]?.value;
  const [value, set] = useState<string>(typeof prior === "string" ? prior : "");
  const [feedback, report] = useState<"try" | "correct" | "">("");
  function change(text: string) {
    set(text);
    save(key, text);
    report("");
  }
  const mode = modes[item.mode];
  return (
    <div className="drill" data-practice={item.mode}>
      <h3>{mode[0]}</h3>
      <h2>{item.task}</h2>
      <Snippet text={item.code} />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          report(
            check(value, item.answer, exact && item.mode === "prediction")
              ? "correct"
              : "try",
          );
        }}
      >
        <Editor
          label={mode[1]}
          id="practice-answer"
          placeholder={mode[2]}
          value={value}
          write={change}
          rows={Math.min(6, Math.max(2, value.split("\n").length))}
          maxLength={220}
        />
        {item.mode === "gap" && value && (
          <div className="gap-preview">
            <small>Preview with your edit</small>
            <pre>
              {item.code.split("____")[0]}
              <mark>{value}</mark>
              {item.code.split("____")[1]}
            </pre>
          </div>
        )}
        {feedback === "try" && (
          <div role="alert" className="warn">
            <Lightbulb size={20} />
            <span>{hint(item, value)}</span>
          </div>
        )}
        <button type="submit" className="primary" disabled={!value.trim()}>
          Check practice answer
        </button>
      </form>
      {feedback === "correct" && (
        <>
          <p className="success" role="status">
            <Check /> Correct. This was ungraded practice.
          </p>
          {next && (
            <button
              className="secondary"
              onClick={(event) => {
                event.currentTarget
                  .closest(".card")
                  ?.scrollIntoView({ block: "start" });
                next();
              }}
            >
              Next practice question <ArrowRight size={16} />
            </button>
          )}
        </>
      )}
    </div>
  );
}

export function LessonPractice({ l, ...props }: PracticeProps & { l: Lab }) {
  const items = practicePair(l);
  const key = "draft.drill." + props.id;
  const [step, select] = useState(props.log[key]?.value === 1 ? 1 : 0);
  function go(i: number) {
    select(i);
    props.save(key, i);
  }
  return (
    <>
      <div className="py-switch" role="group" aria-label="Practice checks">
        {items.map((_, i) => (
          <button key={i} aria-pressed={step === i} onClick={() => go(i)}>
            Check {i + 1} of 2
          </button>
        ))}
      </div>
      <PracticeQuestion
        {...props}
        item={items[step]}
        key={step}
        id={props.id + "-" + step}
        next={step === 0 ? () => go(1) : undefined}
      />
    </>
  );
}
