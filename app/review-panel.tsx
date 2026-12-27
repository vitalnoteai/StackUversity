"use client";
import { validReport } from "../course/defenses";
import { useState } from "react";
import { FileDown, FileUp, BadgeCheck, Users } from "lucide-react";
import type { Log } from "../course/engine";
import { type Entry, approved, criteria } from "../course/stack";
import { download } from "./play";

import { reviewForm } from "../course/reviewer";
export function ReviewPanel({
  n,
  log,
  save,
}: {
  n: Entry;
  log: Log;
  save: (key: string, value: any) => void;
}) {
  const revision = log["pass." + n.id].at,
    k = "proof." + n.id,
    report = log[k]?.value;
  const [notice, say] = useState("");
  async function read(file?: File) {
    if (!file) return;
    try {
      if (file.size > 30000) throw Error();
      const {
        project,
        revision: stamp,
        decision,
        who,
        role,
        findings,
        attest,
      } = JSON.parse(await file.text());
      if (
        !validReport(
          { project, revision: stamp, decision, who, role, findings, attest },
          n.id,
          revision,
        )
      )
        throw Error();
      save(k, {
        project,
        revision: stamp,
        decision,
        who,
        role,
        findings,
        attest,
      });
      say(
        decision === "pass"
          ? "Independent review recorded."
          : "Review saved. Address the feedback and ask for a fresh review.",
      );
    } catch {
      say(
        "This report could not be matched. Use a completed review from this project revision.",
      );
    }
  }
  return (
    <details className="dossier">
      <summary>
        {approved(n, log) ? (
          <>
            <BadgeCheck size={18} />
            Review passed
          </>
        ) : (
          <>
            <Users size={18} />
            {report ? "Revisions requested" : "Independent review"}
          </>
        )}
      </summary>
      <p>
        Demonstrate the project to a qualified peer or mentor. They can record a
        review here with you or return the offline form. Reports are tied to the
        submitted version. Reviewer identity is self-attested.
      </p>
      {report && (
        <>
          <h3>
            {report.who} · {report.role}
          </h3>
          {report.findings.map((f: string, i: number) => (
            <p key={i}>{f}</p>
          ))}
        </>
      )}
      <details>
        <summary>Review together in StackUversity</summary>
        <form
          className="st-review"
          onSubmit={(e) => {
            e.preventDefault();
            const d = new FormData(e.currentTarget);
            const v = {
              project: n.id,
              revision,
              who: d.get("who"),
              role: d.get("role"),
              decision: d.get("decision"),
              attest: d.has("attest"),
              findings: criteria(n).map((_, i) => d.get("f" + i)),
            };
            if (!validReport(v, n.id, revision)) {
              say(
                "Add a separate finding of at least 40 characters for each criterion and confirm the review.",
              );
              return;
            }
            save(k, v);
            say("Review recorded for this version.");
          }}
        >
          <label>
            Reviewer name or alias
            <input required minLength={2} maxLength={90} name="who" />
          </label>
          <label>
            Relevant experience
            <input required minLength={3} maxLength={140} name="role" />
          </label>
          {criteria(n).map((v, i) => (
            <label key={i}>
              {log["pass." + n.id]?.value?.studio && i === 0
                ? "Run the submitted browser project on a new input. Inspect the tests and compare the observed result with the new brief. Record which external capabilities remain unverified."
                : v}
              <textarea
                name={"f" + i}
                rows={3}
                placeholder="Record observed evidence and limitations in at least 40 characters."
                required
                minLength={40}
                maxLength={1250}
              />
            </label>
          ))}
          <label>
            Recommendation
            <select name="decision">
              <option value="revise">Request revisions</option>
              <option value="pass">Pass</option>
            </select>
          </label>
          <label>
            <input type="checkbox" required name="attest" /> I independently
            reviewed this work and observed the defense.
          </label>
          <button className="secondary">Record review</button>
        </form>
      </details>
      <div className="review-actions">
        <button
          className="secondary"
          onClick={() =>
            download("StackUversity-" + n.id + ".html", reviewForm(n, revision))
          }
        >
          <FileDown size={17} />
          Review form
        </button>
        <label className="file">
          <FileUp size={17} />
          Import review
          <input
            type="file"
            accept=".json"
            onChange={(e) => read(e.target.files?.[0])}
          />
        </label>
      </div>
      {notice && <p role="status">{notice}</p>}
    </details>
  );
}
