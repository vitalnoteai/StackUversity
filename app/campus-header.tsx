import { useState, useEffect } from "react";
import {
  BadgeCheck,
  BookOpen,
  FileDown,
  RefreshCw,
  ShieldCheck,
  X,
  Zap,
} from "lucide-react";
import { ranks } from "../course/engine";
import { download } from "./download";
import type { useLog } from "./sync";

export type AccountProps = {
  account: string;
  name: string;
  owner: boolean;
  settings: (tab: "profile" | "admin") => void;
};
export type CampusProps = AccountProps & { state: ReturnType<typeof useLog> };
const routes = [
  "Home",
  "Practice",
  "Mastery",
  "Portfolio",
  "Rewards",
  "Studio",
];
const routeGlyphs = [
  "M2 9 12 3l10 6-10 5L2 9Zm4 3v5l6 4 6-4v-5m4-3v8",
  "M8 6 2 12l6 6m8-12 6 6-6 6M14 3l-4 18",
  "M3 20v-6h4v6H3Zm7 0V9h4v11h-4Zm7 0V4h4v16h-4Z",
  "M2 7h20v13H2zM8 7V4h8v3M2 11l10 3 10-3m-10 1v4",
  "M6 3h12v6a6 6 0 0 1-12 0ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 3v6m-5 0h10",
  "M2 7l10-5 10 5-10 5L2 7Zm0 5 10 5 10-5M2 17l10 5 10-5",
];
const format = (n: number) => n.toLocaleString("en-US");
export function CampusHeader({
  account,
  name,
  settings,
  owner,
  state,
  go,
  route,
  due,
  xp,
  rank,
  count,
  total,
  archive = false,
  openArchive,
}: CampusProps & {
  go: (i: number) => void;
  route: number;
  due: number;
  xp: number;
  rank: number;
  count: number;
  total: number;
  archive?: boolean;
  openArchive?: () => void;
}) {
  const { log, status, sync, restore } = state;
  const [profile, show] = useState(false),
    [restored, restoreNote] = useState("");
  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") show(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  const navigate = (i: number) => {
    show(false);
    go(i);
  };
  return (
    <header className="mast">
      <div className="wrap topbar">
        <button
          className="wordmark"
          onClick={() => navigate(0)}
          aria-label="StackUversity campus"
        >
          <img src="/favicon.svg" width="37" height="39" alt="" />
          <span>
            Stack<b>U</b>versity
          </span>
        </button>
        <nav aria-label="Main navigation">
          {[0, 5, 1, 2, 3].map((i) => {
            const r = openArchive
              ? [
                  "Home",
                  "Practice",
                  "Mastery",
                  "Projects",
                  "Rewards",
                  "Lessons",
                ][i]
              : !archive && i === 5
                ? "Skills"
                : routes[i];
            return (
              <button
                key={r}
                className={route === i ? "selected" : ""}
                aria-current={route === i ? "page" : undefined}
                onClick={() => navigate(i)}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d={routeGlyphs[i]} />
                </svg>
                {r}
                {i === 1 && due > 0 && <em>{due}</em>}
              </button>
            );
          })}
        </nav>
        <div className="identity">
          <button className="balance" onClick={() => navigate(4)}>
            <Zap size={17} fill="currentColor" />
            {format(xp)} XP
          </button>
          <button
            className="portrait"
            aria-expanded={profile}
            aria-label="Profile and progress"
            onClick={() => show(!profile)}
          >
            <img src="/favicon.svg" width="29" height="29" alt="" />
          </button>
        </div>
        {profile && (
          <>
            <button
              className="scrim"
              aria-label="Close profile"
              onClick={() => show(false)}
            />
            <div className="panel popover">
              <div className="between">
                <h3>{name}</h3>
                <button aria-label="Close" onClick={() => show(false)}>
                  <X size={18} />
                </button>
              </div>
              <small>{status}</small>
              {account && (
                <>
                  <p>
                    Sign in with the same email on another device to continue.
                  </p>
                  <button
                    className="link"
                    onClick={() => {
                      show(false);
                      settings("profile");
                    }}
                  >
                    <BadgeCheck size={16} />
                    Manage account
                  </button>
                </>
              )}
              {openArchive && account && (
                <button
                  className="link"
                  onClick={() => {
                    show(false);
                    openArchive();
                  }}
                >
                  <BookOpen size={16} />
                  Archived courses
                </button>
              )}
              {owner && (
                <button
                  className="link"
                  onClick={() => {
                    show(false);
                    settings("admin");
                  }}
                >
                  <ShieldCheck size={16} />
                  Owner dashboard
                </button>
              )}
              {account && (
                <button className="link" onClick={sync}>
                  <RefreshCw size={16} />
                  Sync now
                </button>
              )}
              <button
                className="link"
                onClick={() =>
                  download(
                    "StackUversity-progress.json",
                    JSON.stringify(log, null, 2),
                  )
                }
              >
                <FileDown size={16} />
                Export private progress
              </button>
              <details className="restore">
                <summary>Import a progress backup</summary>
                <small>
                  Use your own StackUversity JSON export. Only missing entries
                  will be added.
                </small>
                <input
                  aria-label="Choose progress export"
                  type="file"
                  accept=".json,application/json"
                  onChange={async (e) => {
                    const file = e.currentTarget.files?.[0];
                    if (!file) return;
                    restoreNote("Checking backup…");
                    try {
                      const n = await restore(file);
                      restoreNote(
                        "Added " +
                          n +
                          " records. " +
                          (n ? "Check sync status above." : ""),
                      );
                    } catch {
                      restoreNote(
                        "Could not read that progress file. Check the export and try again.",
                      );
                    }
                  }}
                />
                <small role="status">{restored}</small>
              </details>
              <small>
                {format(count)} of {format(total)} checkpoints · {ranks[rank]}
              </small>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
