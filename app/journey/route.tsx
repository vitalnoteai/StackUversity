"use client";
import { useEffect, useState } from "react";
import {
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Compass,
  FolderGit2,
  Layers3,
  Milestone,
  Play,
  Star,
  Terminal,
  Trophy,
} from "lucide-react";
import { Linked } from "../field";
import { fieldNotes } from "../../course/coach";
import { Rich } from "../teaching";
import { type Log, stages } from "../../course/engine";
import { type Entry, noun } from "../../course/stack";
import { syllabi, title } from "../../course/journey/curriculum";
import { moduleFor } from "../../course/journey/system";
import subjects from "../../course/content.json";
import { ProjectDrawer } from "./harbor";
const stageGoals = [
  "Dispatch crews using capacity and route data",
  "Operate a reliable intake and queue service",
  "Release a monitored AI evidence service",
  "Reproduce, defend and hand off a result",
];
function comingUp(n: Entry) {
  if (n.ontology) return n.ontology.task;
  if (n.skill)
    return (
      {
        trace:
          "Trace the worked example before running it. Predict what the program will display.",
        break:
          "Trace the faulty implementation. Find the correct result for the supplied input.",
        test: "Turn the failure you found into a regression test that passes on a correct version and catches the bug.",
        implement:
          "Write a solution for the displayed input. You can print the result or return it from solve(x).",
        field:
          "Verify the result from your saved code on the same input. Record what you learned.",
      } as Record<string, string>
    )[n.part!];
  if (n.kind === "exam")
    return "Use what you learned to review changes, locate failures and solve new cases. Each round saves your place.";
  if (n.kind === "final")
    return "Trace the work you submitted and revisit decisions from earlier subjects.";
  const context =
    n.work?.goal ||
    n.independent?.goal ||
    n.native?.task ||
    n.warm?.task ||
    n.deployment?.exercise ||
    n.practical?.task ||
    n.tests[0]?.teaching?.objective ||
    n.flow!.unit.example;
  return context.length > 260 ? n.flow!.unit.why : context;
}
function Position({ n }: { n: Entry }) {
  const a = n.flow!;
  return (
    <div className="jr-progress">
      <div className="jr-over">
        <Compass size={15} />
        {stages[subjects[n.si].stage]} · {subjects[n.si].name} · Chapter{" "}
        {a.chapter}
      </div>
      <div className="jr-meter">
        <div
          style={{ width: Math.max(1, ((a.cursor - 1) / a.size) * 100) + "%" }}
        />
      </div>
    </div>
  );
}
export function Roadmap({
  n,
  log,
  go,
}: {
  n?: Entry;
  log: Log;
  go: (i: number) => void;
}) {
  const i = n?.si ?? 23,
    s = subjects[i],
    a = n?.flow;
  const syllabus = syllabi[i];
  return (
    <section className="jr-route panel">
      {n && a && (
        <div className="jr-split">
          <div className="jr-path">
            <div className="jr-over">
              <Milestone size={16} />
              Chapter {a.chapter} · Step {a.cursor} of {a.size}
            </div>
            <h2>{a.unit.title}</h2>
            <p>{a.unit.why}</p>
            {a.nextTitle && (
              <div className="jr-next">
                <span>Up next</span>
                {a.nextTitle}
              </div>
            )}
          </div>
          <div className="jr-artifact">
            <div className="jr-over">
              <FolderGit2 size={16} />
              Harbor · {s.project.title}
            </div>
            <p>{syllabus.goal}</p>
            <ProjectDrawer log={log} />
          </div>
        </div>
      )}
      {!n && <ProjectDrawer log={log} />}
      <div className="jr-tools">
        <strong>Tools</strong>
        <button onClick={() => go(5)}>
          <Terminal size={16} />
          Studio
        </button>
        <button onClick={() => go(6)}>
          <BookOpen size={16} />
          Skill index
        </button>
        <button onClick={() => go(7)}>
          <Layers3 size={16} />
          Practice labs
        </button>
      </div>
    </section>
  );
}
export function ProfessionalNote({ n }: { n: Entry }) {
  if (
    n.tests[0]?.primer ||
    n.warm ||
    n.kind === "exam" ||
    n.kind === "final" ||
    n.work?.lane === 5 ||
    n.practical
  )
    return null;
  const [guide, pitfall] = fieldNotes[n.si];
  const specific =
    n.skill?.trap || n.tests[0]?.teaching?.trap || n.native?.hint;
  const pro = n.ontology
    ? "Before running the whole graph, write down one valid example and one minimally changed counterexample. Check which triple distinguishes the two."
    : n.part === "test"
      ? "Shrink the input that exposed the defect. Keep the smallest example that still fails, plus one example that should stay unchanged."
      : n.part === "implement"
        ? "Before writing the solution, trace the same input through the specification and your test. If the two disagree, resolve the mismatch first."
        : n.build
          ? "Give a teammate a clean copy of the project and only its README. Record the first step where they need your help, then fix that step."
          : guide;
  return (
    <details className="work-tip">
      <summary>Pro tip · {subjects[n.si].name}</summary>
      <p>
        <Rich s={pro} />
      </p>
      <b>Easy to miss</b>
      <p>
        <Rich s={specific || pitfall} />
      </p>
    </details>
  );
}
export function Direction({ n, log }: { n: Entry; log: Log }) {
  const a = n.flow!,
    s = subjects[n.si],
    unit = a.unit,
    plan = syllabi[n.si];
  const [expanded, expand] = useState(false);
  if (
    n.tests[0]?.primer ||
    n.work?.lane === 5 ||
    n.kind === "exam" ||
    n.kind === "final"
  )
    return (
      <section className="jr-direction wrap">
        <Position n={n} />
      </section>
    );
  return (
    <section className="jr-direction wrap">
      <Position n={n} />
      <button
        className="jr-fold"
        aria-expanded={expanded}
        onClick={() => expand(!expanded)}
      >
        <strong>{unit.title}</strong>
        <small>
          {a.cursor} / {a.size}
        </small>
        <ChevronDown size={17} />
      </button>
      {a.cursor === 1 && !expanded && (
        <p>
          {n.id === "1-start-1"
            ? "You’ve practiced editing short programs. Now work toward a message you can write from an empty editor."
            : unit.why}
        </p>
      )}
      {!expanded && a.cursor !== 1 && (
        <small>
          Building {n.kind === "cap" ? s.capstone!.title : s.project.title} ·{" "}
          {noun(n)}
        </small>
      )}
      <ProfessionalNote n={n} />
      <Linked anchor={n.id} />
      {expanded && (
        <div className="jr-stack">
          <p>{plan.transfer}</p>
          <strong>{plan.goal}</strong>
          <p>{unit.why}</p>
          <div className="jr-note">{unit.example}</div>
          <div className="jr-twocol">
            <div>
              <small>Already covered</small>
              <strong>{a.previousTitle || "No experience required"}</strong>
            </div>
            <div>
              <small>Next application</small>
              <strong>{a.nextTitle || "Final evidence review"}</strong>
            </div>
          </div>
          <ProjectDrawer log={log} />
        </div>
      )}
    </section>
  );
}
export function Finish({
  n,
  log,
  next,
  advance,
  exit,
}: {
  n: Entry;
  log: Log;
  next?: Entry;
  advance: () => void;
  exit: () => void;
}) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [n.id]);
  const a = n.flow!,
    move = next?.si !== n.si,
    phase = a.unit !== next?.flow?.unit;
  const s = subjects[n.si],
    prize = n.build?.prize,
    record = log["pass." + n.id].value;
  const link = moduleFor(n.id);
  return (
    <main className="wrap jr-finish">
      <section className="panel jr-stack">
        <div className="jr-win">
          {prize ? <Trophy size={32} /> : <Check size={32} />}
        </div>
        <div className="jr-over">
          <Star size={15} />+{n.xp} XP · {n.ordinal} / {a.subjectSize} in{" "}
          {s.name}
        </div>
        <h1>
          {link
            ? "Harbor module accepted"
            : move
              ? "Subject complete"
              : phase
                ? "Chapter complete"
                : "Step complete"}
        </h1>
        <p>{title(n)}</p>
        {n.tests[0]?.primer && n.kind === "level" && (
          <div className="jr-note">
            <b>Both checks passed</b>
            <pre>{n.tests[0].primer.target}</pre>
            <details className="steps">
              <summary>See your accepted code</summary>
              <pre>{record.code}</pre>
            </details>
          </div>
        )}
        {n.ontology && (
          <div className="jr-note">
            {n.ontology.name} passed the graph challenge. You can inspect or
            export your files in My Harbor build.
          </div>
        )}
        {record?.graphChecks > 0 && (
          <p>
            {record.graphChecks} checks ran on the ontology and its query
            results.
          </p>
        )}
        {n.skill && n.part === "break" && (
          <div className="jr-note">{n.skill.trap}</div>
        )}
        {n.skill && n.part === "test" && (
          <p>
            Your test caught the defect and accepted the correct result. Keep it
            for future repairs.
          </p>
        )}
        {n.skill && n.part === "implement" && (
          <p>
            Your result matched. Next, check your saved code on the same input.
            A different challenge will return in two days.
          </p>
        )}
        {n.kind === "level" && !n.part && (
          <p>You’ll use this skill in a new problem in two days.</p>
        )}
        {typeof record?.feedback === "string" && <p>{record.feedback}</p>}
        {n.work?.lane === 5 && (
          <p>
            The code checks passed. Open your submission through Mastery when a
            separate examiner is ready to review it.
          </p>
        )}
        {n.independent && (
          <div className="jr-note">
            Your release is saved. You can replay it during optional capstone
            checks.
          </div>
        )}
        {link && (
          <div className="jr-note">
            <b>{prize}</b>
            <p>
              {record.systemTests
                ? record.systemTests + " integrated checks passed."
                : "Challenge passed."}{" "}
              This module writes <code>{link.key}</code> into the dispatch
              record. Your work is saved in Portfolio.
            </p>
          </div>
        )}
        {!!record?.originals?.length && (
          <p>Independent builds replayed · {record.originals.join(", ")}</p>
        )}
        {!!record?.compat?.length && (
          <p>
            Earlier credits missing source files · {record.compat.join(", ")}.
            Reference inputs were used for modules. Independent builds without a
            saved version were excluded from replay.
          </p>
        )}
        {n.kind === "cap" && (
          <div className="jr-green">
            <CheckCircle2 size={18} />
            {stageGoals[s.stage]}
          </div>
        )}
        {next ? (
          <div className="jr-preview">
            <small>
              {move ? subjects[next.si].name : "Up next"} ·{" "}
              {next.build
                ? "Project"
                : next.kind === "exam" || next.kind === "final"
                  ? "5–10 min rounds"
                  : "5–10 min"}
            </small>
            <h2>{title(next)}</h2>
            <p>
              {move
                ? syllabi[next.si].transfer
                : phase
                  ? next.flow!.unit.why
                  : comingUp(next)}
            </p>
          </div>
        ) : (
          <p>
            You have passed the ordered coursework. Check the review queue and
            examiner reports to see what remains for mastery.
          </p>
        )}
        <Linked anchor={n.id} />
        <div className="jr-actions">
          <button className="primary" onClick={advance}>
            <Play size={16} fill="currentColor" />
            {next ? "Continue" : "Review mastery"}
          </button>
          <button className="link" onClick={exit}>
            Back to campus
          </button>
        </div>
        {link && <ProjectDrawer log={log} />}
      </section>
    </main>
  );
}
