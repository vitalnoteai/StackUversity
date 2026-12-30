self.addEventListener("install", event => {
  event.waitUntil(caches.open("chat-training-v1").then(cache => cache.add("./offline.html")));
});
self.addEventListener("fetch", event => {
  if (event.request.mode !== "navigate") return;
  event.respondWith(fetch(event.request).catch(() => {
    // Return the cached offline page on a failed navigation.
    return new Response("No network");
  }));
});
