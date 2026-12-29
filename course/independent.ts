import { type Project, type Platform, startup, homefile } from "./projects.ts";
import { newProject } from "./deployments.ts";
export type Brief = {
  id: string;
  title: string;
  goal: string;
  analogy: string;
  prompts: string[];
  languages: Platform[];
  files: string[];
  guide: string;
};
export const briefs: Brief[] = [
  {
    id: "4-invention",
    title: "Build an original Python utility",
    goal: "Choose a real problem with fictional data. Turn one messy input into a useful, repeatable decision. Include a collection, a reusable function, validation and a recoverable error.",
    analogy:
      "A shift handoff needs a clear convention for an empty bed, a missing count and an impossible value. Your tool should distinguish all three.",
    languages: ["Python"],
    guide: "https://docs.python.org/3/library/unittest.html",
    files: ["design.md"],
    prompts: [
      "Who will use it and what decision changes?",
      "What is the input format? Define a boundary and how you reject malformed input.",
      "Test the normal case, the boundary and an invalid example. Explain the failure you fixed.",
    ],
  },
  {
    id: "11-invention",
    title: "Engineer an original service",
    goal: "Design a versioned interface with state, a deterministic request format and a retry policy. Handle a duplicate or out-of-order event. Split one component into a second source file.",
    analogy:
      "A duplicate dispatch must not consume a second vehicle. Preserve the history that distinguishes a retry from a second legitimate request.",
    languages: ["JavaScript", "Python", "WebAssembly"],
    guide: "https://www.rfc-editor.org/rfc/rfc9110.html",
    files: ["interface.md", "operations.md"],
    prompts: [
      "Who calls the service and what happens if the caller retries?",
      "Describe the payload, the response contract and your versioning decision.",
      "Trace a duplicate, test a recovery path and record a performance tradeoff.",
    ],
  },
  {
    id: "20-invention",
    title: "Design and evaluate an AI system",
    goal: "Build a small predictive or retrieval system using TensorFlow.js. Choose a baseline, separate development cases from evaluation, test a failure under a distribution shift and define a rejection or rollback rule.",
    analogy:
      "A change in case mix can break a staffing forecast. Compare performance on a different shift before relying on the model.",
    languages: ["TensorFlow.js"],
    guide: "https://www.tensorflow.org/js/guide/train_models",
    files: ["model-card.md", "evaluation.md"],
    prompts: [
      "What measurable decision should the system improve and for whom?",
      "Specify the baseline, training or indexing data, independent evaluation and acceptance thresholds.",
      "Record measured results, a weak subgroup, a failure case and your rollback condition.",
    ],
  },
  {
    id: "24-invention",
    title: "Build and defend an original experiment",
    goal: "Propose a falsifiable claim and implement a reproducible experiment. Compare at least two approaches on matched inputs. Record the uncertainty, negative results, prior work and a response to a rival explanation. Use the files here as a research dossier for your defense.",
    analogy:
      "A shorter turnaround after a workflow change may reflect lighter volume. Design a comparison that separates the change from the workload.",
    languages: ["Python", "JavaScript", "TensorFlow.js", "Yjs", "WebAssembly"],
    guide:
      "https://www.cs.stanford.edu/phd-program-requirements-thesis-proposal",
    files: [
      "proposal.md",
      "methods.md",
      "results.md",
      "dissertation.md",
      "defense.md",
    ],
    prompts: [
      "What new claim are you testing and what finding could disprove it?",
      "Record a fixed protocol, independent unit, baselines, data provenance and controls in methods.md before running.",
      "Write the quantitative results and limitations. Address the strongest alternative explanation in your defense.",
    ],
  },
];
export const inputLabels = [
  "Ordinary case",
  "Boundary or stress case",
  "Failure or recovery",
  "New distribution",
  "Regression",
  "Control",
];
export function startOriginal(
  b: Brief,
  platform: Platform,
  title: string,
): Project {
  const project = newProject(title, "", platform);
  const files = Object.fromEntries(b.files.map((file) => [file, ""]));
  return {
    ...project,
    id: b.id,
    original: true,
    specs: Array.from({ length: b.id === "4-invention" ? 3 : 5 }, () => [
      "",
      "",
    ]),
    files: { ...project.files, ...files },
  };
}
export function readyOriginal(p: Project) {
  const b = briefs.find((v) => v.id === p.id);
  if (!p.original || !b || !b.languages.includes(p.platform))
    return "Start from the original project brief.";
  const ordinary = startup(p.platform);
  const source = p.files[homefile(p.platform)]?.trim();
  const checks = p.platform === "Python" ? "checks.py" : "checks.js";
  if (!source || source === ordinary[homefile(p.platform)].trim())
    return "Replace the starter with your own implementation.";
  if (
    !p.files[checks]?.trim() ||
    p.files[checks].trim() === ordinary[checks].trim()
  )
    return "Write a project-specific regression test in " + checks + ".";
  if (
    p.platform === "Python"
      ? !/\bassert\b/.test(p.files[checks])
      : !/\bthrow\b/.test(p.files[checks])
  )
    return "Add an assertion that fails on a wrong answer in " + checks + ".";
  if (
    b.id === "11-invention" &&
    !Object.keys(p.files).some(
      (f) =>
        f !== homefile(p.platform) &&
        f !== checks &&
        f.endsWith(p.platform === "Python" ? ".py" : ".js") &&
        p.files[f].trim().length > 20,
    )
  )
    return "Extract one component into a second source file.";
  if (b.id === "20-invention" && !source.includes("tf."))
    return "Use a TensorFlow.js operation in your model or retrieval code.";
  const pairs = p.specs || [];
  if (
    pairs.length < (b.id === "4-invention" ? 3 : 5) ||
    new Set(pairs.map((a) => a[0])).size !== pairs.length ||
    pairs.some((a) => !a[1].trim()) ||
    new Set(pairs.map((a) => a[1])).size < 2
  )
    return "Declare distinct test inputs with expected output and at least two different results. One input may be empty.";
  return "";
}
export function documentation(p: Project) {
  const b = briefs.find((v) => v.id === p.id);
  if (!b || !p.title.trim() || p.brief.trim().length < 60)
    return "Name your project and write at least 60 characters explaining who needs it and why.";
  const missing = b.files.find(
    (f) =>
      (p.files[f] || "").trim().length < (b.id === "24-invention" ? 140 : 65),
  );
  if (missing)
    return (
      "Complete " +
      missing +
      " in the editor. Use at least " +
      (b.id === "24-invention" ? 140 : 65) +
      " characters of concrete evidence."
    );
  if (p.notes.trim().length < 80)
    return "Describe your results and limitations in at least 80 characters.";
  return "";
}
