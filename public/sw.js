// Cache only fingerprinted public resources. All accounts, course records,
// navigation, session requests and version checks stay on the network.
const build = "__BUILD__";
const bucket = "stack-static-" + build;
self.addEventListener("install", (event) =>
  event.waitUntil(self.skipWaiting()),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      await Promise.all(
        (await caches.keys())
          .filter((k) => k.startsWith("stack-static-") && k !== bucket)
          .map((k) => caches.delete(k)),
      );
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const u = new URL(event.request.url);
  if (
    event.request.method !== "GET" ||
    u.origin !== location.origin ||
    !u.pathname.startsWith("/assets/") ||
    u.search ||
    event.request.mode === "navigate"
  )
    return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(bucket);
      const prior = await cache.match(event.request);
      if (prior) return prior;
      const response = await fetch(event.request);
      if (
        response.ok &&
        response.status === 200 &&
        response.type === "basic" &&
        !response.redirected &&
        response.headers.get("Cache-Control")?.includes("immutable")
      )
        await cache.put(event.request, response.clone()).catch(() => {});
      return response;
    })(),
  );
});
