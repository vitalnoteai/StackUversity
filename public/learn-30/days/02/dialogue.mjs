// Reconstruct the authored side of a Day 2 v1 feedback view. Learner
// submissions remain separate, including first attempts and guided retries.
export function dialogue(index, bank, trace) {
  if (!Number.isInteger(index)) return null;
  const letters = "ABCD";
  if (index === 101 || index === 102 || (index >= 111 && index <= 113)) {
    const pair = trace?.pairs?.[index === 102 ? 1 : 0];
    if (!pair) return null;
    const prompt = [
      pair.title,
      pair.prompt,
      ...pair.cases.map((c, i) => `Run ${letters[i]}\n${c.code}`),
      pair.fields.join(" · "),
    ].join("\n\n");
    if (index >= 111) {
      const supplied = pair.cases.flatMap((c, i) =>
        (index - 110) & (1 << i) ? [`Run ${letters[i]}\npackets = ${c.answer[0]}`] : [],
      );
      return {
        prompt,
        response: [
          "Your first predictions are saved. Use the supplied count in each run below. Predict only the last three printed lines again. This guided check is separate.",
          ...supplied,
        ].join("\n\n"),
      };
    }
    const response = pair.cases.map((c, i) => [
      `Run ${letters[i]}`,
      ...pair.fields.map((field, j) => `${field} · ${c.answer[j]}. ${c.why[j]}`),
    ].join("\n")).join("\n\n");
    return { prompt, response };
  }
  const hint = index >= 201 && index <= 204;
  if (hint || (index >= 300 && index <= 315)) {
    const q = bank?.[hint ? index - 201 : Math.floor((index - 300) / 4)];
    if (!q) return null;
    const option = (i) => `${letters[i]} · ${q.choices[i]}`;
    const prompt = [
      q.question,
      q.code,
      q.choices.map((_, i) => option(i)).join("\n"),
    ].filter(Boolean).join("\n\n");
    if (hint) return { prompt, response: q.hint };
    const pick = (index - 300) % 4;
    const ok = pick === q.answer;
    const response = [
      (ok ? "Correct · " : "Answer · ") + option(q.answer),
      q.feedback[pick],
      ...(ok ? [] : [q.feedback[q.answer]]),
    ].join("\n");
    return { prompt, response };
  }
  if (index >= 401 && index <= 407) {
    const step = trace?.steps?.[index - 401];
    if (!step) return null;
    return {
      prompt: [trace.title, trace.prompt, trace.code,
        `Step ${index - 400} of ${trace.steps.length} · ${step.ask}`,
      ].join("\n\n"),
      response: `Expected · ${step.answer}\n${step.why}`,
    };
  }
  return null;
}
