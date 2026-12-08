// TirthPrabhaVani (तीर्थ प्रभा वाणी) — High-Speed Offline Service Worker (v13)
const STATIC_CACHE = "tirthprabhavani-static-v13";
const PAGE_CACHE = "tirthprabhavani-pages-v13";

self.addEventListener("install", () => {
  // Do not precache heavy page lists on install — keep first visit instant!
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== STATIC_CACHE && k !== PAGE_CACHE)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);

  // Never intercept Admin CMS, API, or Firebase Auth/Firestore requests
  if (
    url.origin !== self.location.origin ||
    url.pathname.startsWith("/admin") ||
    url.pathname.startsWith("/api")
  ) {
    return;
  }

  // Cache-First for immutable Next.js static bundles and icons (0ms repeat load)
  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname === "/icon.svg"
  ) {
    event.respondWith(
      caches.open(STATIC_CACHE).then((cache) =>
        cache.match(event.request).then((cached) => {
          if (cached) return cached;
          return fetch(event.request).then((res) => {
            if (res.ok) cache.put(event.request, res.clone());
            return res;
          });
        })
      )
    );
    return;
  }

  // Stale-While-Revalidate for HTML reading pages (instant load + background refresh)
  event.respondWith(
    caches.open(PAGE_CACHE).then((cache) =>
      cache.match(event.request).then((cached) => {
        const networkFetch = fetch(event.request)
          .then((res) => {
            if (res.ok) cache.put(event.request, res.clone());
            return res;
          })
          .catch(() => cached);

        return cached || networkFetch;
      })
    )
  );
});
