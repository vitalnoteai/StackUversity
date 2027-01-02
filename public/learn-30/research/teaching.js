const notes = document.getElementById("notes");
fetch("/api/teaching", {
  cache: "no-store",
  signal: AbortSignal.timeout(15000),
})
  .then(async (r) => {
    if (!r.ok) throw Error();
    const { lessons } = await r.json();
    notes.replaceChildren();
    if (!lessons.length)
      notes.textContent = "No teaching prompts for closed dates yet.";
    for (const lesson of lessons.reverse()) {
      const section = document.createElement("section");
      const title = document.createElement("h2");
      title.textContent = lesson.day;
      section.append(title);
      for (const prompt of lesson.guidance) {
        const p = document.createElement("p");
        p.textContent = prompt;
        section.append(p);
      }
      if (lesson.checks.length) {
        const methods = document.createElement("p");
        methods.textContent =
          "Private measurements available for methods " +
          lesson.checks.map((n) => String(n).padStart(2, "0")).join(", ") +
          ".";
        section.append(methods);
      }
      notes.append(section);
    }
  })
  .catch(() => {
    notes.textContent =
      "Teaching handoff unavailable. This is a retrieval error.";
  });
