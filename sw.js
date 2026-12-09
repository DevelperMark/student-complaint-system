/* sw.js: service worker. Saves the app files on the phone so it opens fast and works offline.
   When you change any file, raise the number in CACHE so phones fetch the new version. */
const CACHE = "fuk-complaints-v3";
const FILES = [
  "./",
  "index.html",
  "dashboard.html",
  "complaints.html",
  "matric.html",
  "css/style.css",
  "js/config.js",
  "js/common.js",
  "js/pwa.js",
  "js/auth.js",
  "js/dashboard.js",
  "js/complaints.js",
  "js/matric.js",
  "manifest.webmanifest",
  "images/Picture1.png",
  "images/banner.svg",
  "images/empty.svg",
  "images/hero.svg",
  "images/matric.svg",
  "images/icons/icon-192.png",
  "images/icons/icon-512.png",
];
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(FILES))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((k) =>
        Promise.all(k.filter((x) => x !== CACHE).map((x) => caches.delete(x))),
      )
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener("fetch", (e) => {
  if (
    e.request.method !== "GET" ||
    new URL(e.request.url).origin !== location.origin
  )
    return;
  e.respondWith(
    caches.open(CACHE).then(async (c) => {
      const hit = await c.match(e.request, { ignoreSearch: true });
      const net = fetch(e.request)
        .then((r) => {
          if (r.ok) c.put(e.request, r.clone());
          return r;
        })
        .catch(() => hit);
      return hit || net; // show saved copy at once, refresh it in the background
    }),
  );
});
