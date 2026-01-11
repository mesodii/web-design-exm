/* Simple service worker for caching static assets (PWA bonus) */
const CACHE_NAME = "eduquiz-v1";
const ASSETS = [
  "./",
  "./index.html",
  "./assets/styles.css",
  "./assets/favicon.svg",
  "./manifest.webmanifest",
  "./js/app.js",
  "./js/router.js",
  "./js/data/tests.js",
  "./js/utils/dom.js",
  "./js/utils/format.js",
  "./js/utils/storage.js",
  "./js/quiz/engine.js",
  "./js/quiz/timer.js",
  "./js/views/home.js",
  "./js/views/quiz.js",
  "./js/views/result.js",
  "./js/views/history.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.map((k) => (k !== CACHE_NAME ? caches.delete(k) : null)))
    )
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match("./index.html"));
    })
  );
});
