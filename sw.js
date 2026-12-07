/* Sector UI service worker: offline shell + stale-while-revalidate assets. */
const VERSION = "sector-v10";
const SHELL = [
  "offline.html",
  "index.html",
  "assets/css/base.css",
  "assets/css/layout.css",
  "assets/css/buttons.css",
  "assets/css/data-display.css",
  "assets/css/forms.css",
  "assets/css/overlays.css",
  "assets/css/pages.css",
  "assets/css/components-2.css",
  "assets/css/course.css",
  "assets/css/tables.css",
  "assets/css/themes.css",
  "assets/css/print.css",
  "assets/js/icons.js",
  "assets/js/dom.js",
  "assets/js/config.js",
  "assets/js/i18n.js",
  "assets/js/api.js",
  "assets/js/auth.js",
  "assets/js/realtime.js",
  "assets/js/data.js",
  "assets/js/shell.js",
  "assets/js/app.js",
  "assets/js/pages.js",
  "assets/js/components-2.js",
  "assets/js/course.js",
  "assets/js/charts.js",
  "assets/js/components.js",
  "assets/fonts/chakra-petch-400.woff2",
  "assets/fonts/share-tech-mono-400.woff2",
  "assets/img/favicon.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(VERSION).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== VERSION).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(VERSION).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match(request).then((hit) => hit || caches.match("offline.html")))
    );
    return;
  }

  if (request.destination === "style" || request.destination === "script") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(VERSION).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request).then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(VERSION).then((cache) => cache.put(request, copy));
        }
        return response;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
