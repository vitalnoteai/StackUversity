// iOS can keep the same WebView alive for days. Recheck on foreground,
// reconnect and periodically. Do not reload in the middle of an assessment.
export const saving = { pending: false };
export function updates(notify: () => void) {
  const current = document
    .querySelector('meta[name="release"]')
    ?.getAttribute("content");
  const sw = navigator.serviceWorker
    ?.register("/sw.js", { updateViaCache: "none" })
    .catch(() => undefined);
  let waiting = false;
  function idle(force = false) {
    if (!waiting || document.hidden) return;
    const editing =
      document.activeElement?.matches("input,textarea,[contenteditable]") ||
      document.querySelector("dialog[open],.lab,.studio,form:focus-within");
    const safe = document.querySelector(".campus,.portal");
    if (saving.pending || (!force && (editing || !safe))) {
      notify();
      return;
    }
    location.reload();
  }
  const manual = () => idle(true);
  async function check() {
    if (document.hidden || !navigator.onLine || !current) return;
    try {
      const r = await fetch("/version.json", { cache: "no-store" });
      if (!r.ok) return;
      const { id } = await r.json<{ id: string }>();
      if (!id || id === current) return;
      waiting = true;
      (await sw)?.update().catch(() => {});
      idle();
    } catch {}
  }
  const timer = setInterval(check, 120000);
  document.addEventListener("visibilitychange", check);
  window.addEventListener("online", check);
  window.addEventListener("stack-refresh", manual);
  window.addEventListener("vite:preloadError", manual);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", check);
    window.removeEventListener("online", check);
    window.removeEventListener("stack-refresh", manual);
    window.removeEventListener("vite:preloadError", manual);
  };
}
