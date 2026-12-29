import integrity from "./python-integrity.json" with { type: "json" };

type Asset = (typeof integrity.files)[number];
// Never share a pending request. A cancelled or suspended run owns its requests.
const memory = new Map<string, ArrayBuffer>();

async function verified(file: Asset, bytes: ArrayBuffer) {
  if (bytes.byteLength !== file.size) return false;
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return (
    Array.from(new Uint8Array(digest), (n) =>
      n.toString(16).padStart(2, "0"),
    ).join("") === file.hash
  );
}

// Storage may be unavailable, full or unresponsive. It is never required to run.
async function optional<T>(work: () => Promise<T>): Promise<T | undefined> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      work(),
      new Promise<undefined>((resolve) => {
        timer = setTimeout(() => resolve(undefined), 1500);
      }),
    ]);
  } catch {
    return undefined;
  } finally {
    clearTimeout(timer);
  }
}

async function download(file: Asset, url: string, signal: AbortSignal) {
  const request = new AbortController();
  const cancel = () => request.abort();
  signal.addEventListener("abort", cancel, { once: true });
  let idle = setTimeout(cancel, 12000);
  const deadline = setTimeout(cancel, 45000);
  async function read() {
    const response = await fetch(url, {
      credentials: "omit",
      cache: "no-store",
      signal: request.signal,
      redirect: "error",
    });
    if (response.status !== 200) throw Error("File unavailable");
    const reader = response.body?.getReader();
    if (!reader) return response.arrayBuffer();
    const bytes = new Uint8Array(file.size);
    let offset = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (request.signal.aborted || offset + value.length > file.size)
        throw Error("Invalid download");
      bytes.set(value, offset);
      offset += value.length;
      clearTimeout(idle);
      idle = setTimeout(cancel, 12000);
    }
    if (offset !== file.size) throw Error("Incomplete file");
    return bytes.buffer;
  }
  try {
    // Also release callers on browsers where abort does not settle a body read.
    return await Promise.race([
      read(),
      new Promise<never>((_, reject) => {
        request.signal.addEventListener(
          "abort",
          () => reject(Error("Interrupted")),
          { once: true },
        );
      }),
    ]);
  } finally {
    clearTimeout(idle);
    clearTimeout(deadline);
    signal.removeEventListener("abort", cancel);
    cancel();
  }
}

async function asset(
  file: Asset,
  cache: Cache | undefined,
  signal: AbortSignal,
  report: (s: string) => void,
) {
  const resident = memory.get(file.hash);
  if (resident) return resident;
  const key = "/" + file.path + "?v=" + file.hash;
  if (cache) {
    const saved = await optional(async () => {
      const hit = await cache.match(key);
      if (!hit) return;
      const bytes = await hit.arrayBuffer();
      if (await verified(file, bytes)) return bytes;
      await cache.delete(key);
    });
    signal.throwIfAborted();
    if (saved) {
      memory.set(file.hash, saved);
      return saved;
    }
  }
  const name = file.path.split("/").pop();
  for (let attempt = 0; ; attempt++) {
    signal.throwIfAborted();
    try {
      const bytes = await download(
        file,
        key + (attempt ? "&retry=1" : ""),
        signal,
      );
      if (!(await verified(file, bytes))) throw Error("Invalid file");
      signal.throwIfAborted();
      memory.set(file.hash, bytes);
      if (cache) void optional(() => cache.put(key, new Response(bytes)));
      return bytes;
    } catch {
      signal.throwIfAborted();
      if (attempt)
        throw Error(
          "Python couldn't load " +
            name +
            ". Check your connection and run again. Your code hasn't run.",
        );
      report("Retrying Python download · " + name + "…");
    }
  }
}

export async function pythonAssets(
  ontology: boolean,
  signal: AbortSignal,
  report: (s: string) => void,
) {
  const files = ontology ? integrity.files : integrity.files.slice(0, 6);
  const pending = files.some((file) => !memory.has(file.hash));
  if (pending) report("Checking saved Python files…");
  const cache = pending
    ? await optional(() => caches.open("stack-python-v1"))
    : undefined;
  signal.throwIfAborted();
  let ready = 0;
  return Promise.all(
    files.map(async (file) => {
      const bytes = await asset(file, cache, signal, report);
      signal.throwIfAborted();
      if (pending)
        report(
          "Loading Python · " +
            ++ready +
            " of " +
            files.length +
            " files ready",
        );
      return bytes;
    }),
  );
}
