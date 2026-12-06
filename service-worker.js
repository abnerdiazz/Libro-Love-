const CACHE_NAME = "libro-cache-v4";

/* archivos base (rutas relativas, funcionan en cualquier carpeta) */
const urlsToCache = [
  "./",
  "./index.html",
  "./style.css",
  "./lock.css",
  "./letter.css",
  "./script.js",
  "./lock.js",
  "./letter.js",
  "./manifest.json",
  "./candado.png"
];

self.addEventListener("install", event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      Promise.all(urlsToCache.map(url => cache.add(url).catch(() => {})))
    )
  );
});

/* borrar cachés viejas para que siempre se vean los cambios nuevos */
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* primero internet (así ves los cambios); si no hay conexión, usa lo guardado */
self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET" || req.headers.has("range")) return;

  event.respondWith(
    fetch(req)
      .then(res => {
        if (res && res.status === 200 && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
