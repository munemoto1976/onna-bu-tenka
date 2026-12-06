const CACHE = "nb-tenka-flat-v3";
const FILES = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./roster.json",
  "./castles.json",
  "./icon-180.png",
  "./icon-192.png",
  "./icon-512.png",
  "./portraits/iehisa.jpg",
  "./portraits/toshihisa.jpg",
  "./portraits/yoshihiro.jpg",
  "./portraits/yoshihisa.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((cache) => cache.put(event.request, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match("./index.html")))
  );
});
