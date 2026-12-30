import { pythonAssets } from "./python-cache.ts";
import { launcher } from "./python-frame.ts";
import integrity from "./python-integrity.json" with { type: "json" };

const page = `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; connect-src 'none'; script-src '${integrity.pin}' 'wasm-unsafe-eval'; worker-src blob:; base-uri 'none'; form-action 'none'"><script>${launcher}</script>`;

export function executePython(
  program: string,
  done: (text: string) => void,
  progress: (text: string) => void,
  failed = done,
) {
  const ontology = /\b(?:rdflib|owlrl|pyshacl|pyparsing)\b/.test(program);
  const limit = ontology ? 28000 : 8000;
  let request: AbortController | undefined,
    frame: HTMLIFrameElement | undefined;
  let timer: ReturnType<typeof setTimeout>,
    expires = 0;
  let phase: "files" | "boot" | "starting" | "running" | "paused" | "closed" =
    "files";
  let retries = 0;
  function release() {
    clearTimeout(timer);
    request?.abort();
    request = undefined;
    frame?.remove();
    frame = undefined;
  }
  function stop() {
    phase = "closed";
    release();
    window.removeEventListener("message", receive);
    window.removeEventListener("online", reconnect);
    window.removeEventListener("pagehide", pause);
    window.removeEventListener("pageshow", show);
    document.removeEventListener("visibilitychange", visibility);
  }
  function finish(text: string, callback = failed) {
    if (phase === "closed") return;
    stop();
    callback(text);
  }
  function timeout() {
    if (phase === "running")
      finish(
        "Run stopped after " +
          limit / 1000 +
          " seconds. Check for an infinite loop.",
        done,
      );
    else if (phase === "files")
      finish(
        "Python files took too long to load. Check the connection and run again. Your code hasn't run.",
      );
    else retry();
  }
  function clock(ms: number) {
    clearTimeout(timer);
    expires = Date.now() + ms;
    timer = setTimeout(timeout, ms);
  }
  function retry() {
    if (phase === "running") {
      finish("Python stopped during execution. Check your code and run again.");
    } else if (phase === "boot" || phase === "starting") {
      if (++retries > 1)
        finish(
          "Python couldn't start after two attempts. Your code hasn't run. Reopen the app and try again.",
        );
      else start("Restarting Python · attempt 2 of 2…");
    }
  }
  function receive(event: MessageEvent) {
    if (
      !frame ||
      event.source !== frame.contentWindow ||
      event.origin !== "null"
    )
      return;
    const { type, text } = event.data ?? {};
    if (type === "error") return retry();
    if (phase === "running" && type === "result" && typeof text === "string") {
      finish(
        text.slice(
          0,
          program.startsWith("# StackUversity practice folder\n") ||
            program.startsWith("# StackUversity package exercise\n")
            ? 60000
            : 4096,
        ),
        done,
      );
    } else if (phase === "starting" && type === "ready") {
      if (document.hidden) return pause();
      // The only dispatch point. No retry or resume can replay learner code.
      phase = "running";
      clock(limit);
      progress("Running Python code…");
      frame.contentWindow?.postMessage({ type: "run", program }, "*");
    } else if (phase === "boot" && type === "boot") {
      phase = "starting";
      clock(25000);
      progress(
        retries
          ? "Restarting Python · attempt 2 of 2…"
          : "Initializing Python on this device…",
      );
      try {
        // Clone once into the sandbox. The parent keeps its verified buffers.
        frame.contentWindow?.postMessage({ type: "init", assets }, "*");
        assets = [];
      } catch {
        retry();
      }
    }
  }
  let assets: ArrayBuffer[] = [];
  async function start(message: string) {
    release();
    if (document.hidden) return pause();
    phase = "files";
    const current = (request = new AbortController());
    progress(message);
    clock(96000);
    try {
      const files = await pythonAssets(ontology, current.signal, progress);
      if (current.signal.aborted) return;
      assets = files;
      phase = "boot";
      clock(5000);
      progress(
        retries
          ? "Restarting Python · attempt 2 of 2…"
          : "Opening the Python sandbox…",
      );
      frame = document.createElement("iframe");
      frame.sandbox.add("allow-scripts");
      frame.title = "Python worker";
      frame.setAttribute("aria-hidden", "true");
      frame.tabIndex = -1;
      frame.style.cssText =
        "position:fixed;left:-10px;top:0;width:1px;height:1px;pointer-events:none;border:0";
      frame.srcdoc = page;
      document.body.appendChild(frame);
    } catch (error) {
      if (current.signal.aborted) return;
      if (phase === "boot") retry();
      else
        finish(
          error instanceof Error &&
            error.message.startsWith("Python couldn't load")
            ? error.message
            : "Python couldn't verify its files. Check your connection and run again.",
        );
    }
  }
  function pause() {
    if (phase === "running" || phase === "closed" || phase === "paused") return;
    phase = "paused";
    release();
    progress("Python setup paused. Return to the app to resume.");
  }
  function resume() {
    if (document.hidden) return;
    if (phase === "paused") start("Resuming Python setup…");
    else if (phase === "running" && Date.now() >= expires)
      finish("Python was interrupted. Run your code again when ready.");
  }
  function show(event: PageTransitionEvent) {
    if (event.persisted) pause();
    resume();
  }
  function visibility() {
    if (document.hidden) pause();
    else resume();
  }
  function reconnect() {
    if (phase === "files" && !document.hidden)
      start("Connection restored. Loading Python…");
  }
  window.addEventListener("message", receive);
  window.addEventListener("pagehide", pause);
  window.addEventListener("pageshow", show);
  window.addEventListener("online", reconnect);
  document.addEventListener("visibilitychange", visibility);
  start("Preparing Python…");
  return stop;
}
