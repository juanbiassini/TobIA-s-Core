const CACHE_NAME = "tobias-core-v2";
const STATIC_ASSETS = ["/", "/program", "/manifest.webmanifest", "/icon-192x192.png"];

function isPublicOfflineNavigationPath(pathname) {
  return (
    pathname === "/" ||
    pathname === "/program" ||
    pathname === "/terms" ||
    pathname === "/privacy" ||
    pathname.startsWith("/p/") ||
    pathname.startsWith("/bootcamp/lessons/")
  );
}

function isImmutableStaticAsset(pathname) {
  return (
    pathname.startsWith("/images/") ||
    pathname.startsWith("/icon-") ||
    pathname.startsWith("/_next/static/") ||
    pathname === "/manifest.webmanifest"
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => undefined),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))),
    ),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never intercept API routes, dev HMR, or Next.js RSC/prefetch requests.
  if (
    url.pathname.startsWith("/api/") ||
    url.pathname.startsWith("/_next/webpack-hmr") ||
    url.searchParams.has("_rsc") ||
    request.headers.get("RSC") === "1" ||
    request.headers.get("Next-Router-Prefetch") ||
    request.headers.get("Next-Router-State-Tree")
  ) {
    return;
  }

  if (request.mode === "navigate") {
    if (!isPublicOfflineNavigationPath(url.pathname)) return;
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone)).catch(() => undefined);
          }
          return res;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match("/"))),
    );
    return;
  }

  if (isImmutableStaticAsset(url.pathname)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((res) => {
          if (res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone)).catch(() => undefined);
          }
          return res;
        });
      }),
    );
  }
});
