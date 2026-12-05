const CACHE_NAME = "icu-pump-pwa-v2";
const GUIDE_URL = "./ICU_Pump_%E8%97%A5%E7%89%A9%E6%B3%A1%E6%B3%95%E8%88%87%E5%8A%91%E9%87%8F%E6%8F%9B%E7%AE%97%E7%B8%BD%E8%A1%A8/ICU_Pump_Guide.html";
const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  GUIDE_URL,
  "./icons/icon-180.png?v=2",
  "./icons/icon-192.png?v=2",
  "./icons/icon-512.png?v=2",
  "./icons/favicon-32.png?v=2"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isHtmlNav = req.mode === "navigate" || url.pathname.endsWith(".html") || url.pathname.endsWith("/");

  event.respondWith((async () => {
    try {
      const networkReq = isHtmlNav ? new Request(req.url, { cache: "no-cache" }) : req;
      const networkRes = await fetch(networkReq);
      if (networkRes && networkRes.status === 200) {
        const cache = await caches.open(CACHE_NAME);
        cache.put(req, networkRes.clone());
      }
      return networkRes;
    } catch (_) {
      const cached = await caches.match(req, { ignoreSearch: true });
      if (cached) return cached;
      if (req.mode === "navigate") {
        const fallback = await caches.match(GUIDE_URL);
        if (fallback) return fallback;
      }
      throw _;
    }
  })());
});
