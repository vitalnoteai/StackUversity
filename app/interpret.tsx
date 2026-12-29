import { useTeacher } from "./teacher";

export type Interpretation = {
  question: string;
  correct: string;
  contrast: string;
};

export function Interpret({
  question,
  correct,
  contrast,
  proceed,
}: Interpretation & { proceed: () => void }) {
  const { popup, hint } = useTeacher();
  const choices = [correct, contrast];
  const order = Array.from(question).reduce(
    (value, c) => Math.imul(31, value) + c.charCodeAt(0),
    0,
  );
  if (order & 1) choices.reverse();
  return (
    <div className="interpret-options">
      {popup}
      <h3>{question}</h3>
      {choices.map((choice) => (
        <button
          key={choice}
          type="button"
          className="secondary"
          onClick={() => {
            if (choice === correct) proceed();
            else
              hint([
                "Identify what is already true at the start of this scenario. Which part of the example depends on that fact?",
                "Consider one change at a time. What would you observe if your prediction were true?",
                "Try a small variation in Practice. Compare what actually changes with what stays the same, then return here.",
              ]);
          }}
        >
          {choice}
        </button>
      ))}
    </div>
  );
}
