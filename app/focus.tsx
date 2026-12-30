"use client";
import { useState, useEffect } from "react";
import { Timer, Pause, Play, RefreshCw } from "lucide-react";
const duration = 7 * 60;
export function Focus({
  includeVisibleLabel = false,
}: { includeVisibleLabel?: boolean } = {}) {
  const [start, set] = useState(0),
    [remaining, change] = useState(duration),
    [tick, mark] = useState(0);
  const left = start
    ? Math.max(0, remaining - Math.floor((tick - start) / 1000))
    : remaining;
  useEffect(() => {
    if (!start || left <= 0) return;
    const id = setInterval(() => mark(Date.now()), 1000);
    return () => clearInterval(id);
  }, [start, left <= 0]);
  function toggle() {
    if (start && left > 0) {
      change(left);
      set(0);
      return;
    }
    if (!left) change(duration);
    const t = Date.now();
    mark(t);
    set(t);
  }
  const time = Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0");
  return (
    <button
      className="focusclock"
      onClick={toggle}
      aria-label={
        includeVisibleLabel
          ? !left
            ? "Time for a break · Restart"
            : start
              ? "Pause " + time
              : left === duration
                ? "Start 7 min session"
                : "Resume " + time
          : !left
            ? "Start another seven minute session"
            : start
              ? "Pause session timer"
              : left === duration
                ? "Start seven minute session"
                : "Resume session timer"
      }
      title="An optional focus timer. Your work stays available when time is up."
    >
      {left === 0 ? (
        <>
          <RefreshCw />
          Time for a break · Restart
        </>
      ) : start ? (
        <>
          <Pause />
          {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
        </>
      ) : left === duration ? (
        <>
          <Timer />
          Start 7 min
        </>
      ) : (
        <>
          <Play />
          Resume {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
        </>
      )}
    </button>
  );
}
