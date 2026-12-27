"use client";
import { useState, useRef, useEffect } from "react";
import type { Log } from "../course/engine";
import { courseRequest } from "./client";
import { saving } from "./updates";
import { merge } from "../db/merge";
export function useLog(account: string) {
  const key = "peak-v1-" + (account || "local"),
    data = useRef<Log>({}),
    [log, setLog] = useState<Log>({}),
    [status, setStatus] = useState("Opening progress"),
    [ready, readySet] = useState(false),
    cursor = useRef(0),
    remote = useRef<Log>({}),
    persisted = useRef(true),
    stopped = useRef(false),
    generation = useRef(0),
    busy = useRef(false),
    saveTimer = useRef<any>(null);
  const update = (l: Log) => {
    if (stopped.current) return;
    data.current = l;
    setLog(l);
    try {
      localStorage.setItem(key, JSON.stringify(l));
      persisted.current = true;
    } catch {
      persisted.current = false;
      setStatus("Device storage unavailable");
    }
  };
  async function sync() {
    if (!account) {
      setStatus("Saved on this device");
      return;
    }
    if (busy.current) {
      clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(sync, 1000);
      return;
    }
    if (stopped.current) return;
    busy.current = true;
    const v = generation.current;
    try {
      let more = true;
      while (more) {
        const res = await courseRequest(
          "/api/progress?after=" + cursor.current,
          { signal: AbortSignal.timeout(12000) },
          account,
        );
        if (!res.ok) throw Error();
        const chunk = await res.json<{
          items: Log;
          cursor: number;
          more: boolean;
        }>();
        if (stopped.current) return;
        Object.assign(remote.current, chunk.items);
        cursor.current = chunk.cursor;
        more = chunk.more;
      }
      const cloud = remote.current;
      const all = merge(data.current, cloud);
      if (stopped.current) return;
      if (Object.keys(all).some((k) => data.current[k] !== all[k])) update(all);
      const changes = Object.entries(all).filter(
        ([k, v]) => !cloud[k] || cloud[k].at < v.at,
      );
      for (let i = 0; i < changes.length; ) {
        const group = [changes[i++]];
        while (
          i < changes.length &&
          group.length < 15 &&
          JSON.stringify([...group, changes[i]]).length < 90000
        )
          group.push(changes[i++]);
        const post = await courseRequest(
          "/api/progress",
          {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(Object.fromEntries(group)),
            signal: AbortSignal.timeout(12000),
          },
          account,
        );
        if (!post.ok) throw Error();
      }
      if (!stopped.current && v === generation.current) {
        saving.pending = false;
        setStatus("Synced across devices");
      }
    } catch {
      if (!stopped.current)
        setStatus(
          persisted.current
            ? "Saved locally · sync pending"
            : "Unsaved changes · retry sync before leaving",
        );
    } finally {
      busy.current = false;
      readySet(true);
    }
  }
  async function restore(file: File) {
    if (file.size > 32 * 1024 * 1024) throw Error("Backup is too large.");
    const incoming = JSON.parse(await file.text()) as Log;
    if (!incoming || typeof incoming !== "object" || Array.isArray(incoming))
      throw Error("Choose a valid progress export.");
    const entries = Object.entries(incoming);
    if (
      !entries.length ||
      entries.length > 24000 ||
      entries.some(
        ([k, r]) =>
          !/^(pass|retry|draft|review|stage|proof|avatar)[.a-z0-9-]{1,70}$/i.test(
            k,
          ) ||
          !r ||
          !Number.isSafeInteger(r.at) ||
          r.at <= 0 ||
          r.at > Date.now() + 86400000 ||
          JSON.stringify({ value: r.value }).length >
            (/^(draft|proof)\.studio\./.test(k) ? 65000 : 15000),
      )
    )
      throw Error("Some records are invalid. Your progress has not changed.");
    const next = { ...data.current };
    let added = 0;
    for (const [k, r] of entries)
      if (!next[k]) {
        next[k] = r;
        added++;
      }
    if (added) {
      saving.pending = true;
      generation.current++;
      update(next);
      await sync();
    }
    return added;
  }
  function save(k: string, value: any = true) {
    generation.current++;
    saving.pending = true;
    update({
      ...data.current,
      [k]: { at: Math.max(Date.now(), (data.current[k]?.at ?? 0) + 1), value },
    });
    if (account) {
      setStatus("Saving…");
      clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(sync, k.startsWith("draft.") ? 600 : 10);
    }
  }
  useEffect(() => {
    try {
      update(JSON.parse(localStorage.getItem(key) || "{}"));
    } catch {}
    if (!account || Object.keys(data.current).length) readySet(true);
    sync();
    const interval = setInterval(() => {
      if (!document.hidden) sync();
    }, 35000);
    const resume = () => {
      if (!document.hidden) sync();
    };
    const notify = (e: StorageEvent) => {
      if (e.key === key && e.newValue) {
        try {
          const v = merge(data.current, JSON.parse(e.newValue));
          data.current = v;
          setLog(v);
        } catch {}
      }
    };
    window.addEventListener("storage", notify);
    document.addEventListener("visibilitychange", resume);
    window.addEventListener("online", resume);
    return () => {
      stopped.current = true;
      saving.pending = false;
      clearInterval(interval);
      window.removeEventListener("storage", notify);
      clearTimeout(saveTimer.current);
      document.removeEventListener("visibilitychange", resume);
      window.removeEventListener("online", resume);
    };
  }, [account]);
  return { log, status, save, ready, sync, restore };
}
