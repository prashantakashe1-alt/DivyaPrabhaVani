// DivyaPrabhaVani (दिव्य प्रभा वाणी) — Fresh-Content Offline Service Worker (v65)
const STATIC_CACHE = "divyaprabhavani-static-v103";
const PAGE_CACHE = "divyaprabhavani-pages-v103";

self.addEventListener("install", () => {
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

function buildOfflineResponse(isNavigate) {
  if (isNavigate) {
    return new Response(
      '<!doctype html><html lang="hi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>दिव्य प्रभा वाणी — ऑफ़लाइन</title></head><body style="font-family:sans-serif;background:#FAF6EE;color:#261810;text-align:center;padding:3rem 1rem"><h2>अभी इंटरनेट कनेक्शन उपलब्ध नहीं है</h2><p>कृपया नेटवर्क जाँचें और पृष्ठ पुनः लोड करें।</p><button onclick="location.reload()" style="padding:.6rem 1.2rem;border-radius:999px;border:0;background:#9B2C2C;color:#FAF6EE;cursor:pointer">पुनः प्रयास करें</button></body></html>',
      { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } }
    );
  }
  return new Response("", { status: 503, statusText: "Offline" });
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  if (req.cache === "only-if-cached" && req.mode !== "same-origin") return;

  const url = new URL(req.url);

  // Never intercept localhost dev, Admin CMS, API, or external Firebase calls
  if (
    url.hostname === "localhost" ||
    url.hostname === "127.0.0.1" ||
    url.origin !== self.location.origin ||
    url.pathname.startsWith("/admin") ||
    url.pathname.startsWith("/api")
  ) {
    return;
  }

  // Cache-First ONLY for immutable hashed Next.js bundles and app icons
  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname === "/icon.svg"
  ) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(async (cache) => {
        const cached = await cache.match(req);
        if (cached) return cached;
        try {
          const res = await fetch(req);
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        } catch {
          return cached || buildOfflineResponse(false);
        }
      })
    );
    return;
  }

  // Network-First for HTML, RSC .txt, /data/*.json & /images/ — revalidate with server so stale caches never stick
  event.respondWith(
    (async () => {
      try {
        const forceRevalidate =
          req.mode === "navigate" ||
          url.pathname.startsWith("/data/") ||
          url.pathname.endsWith(".json") ||
          url.pathname.endsWith(".txt") ||
          !url.pathname.includes(".");
        const res = await fetch(
          req,
          forceRevalidate ? { cache: "no-cache" } : undefined
        );
        if (res && res.ok && res.type !== "opaque") {
          const clone = res.clone();
          caches.open(PAGE_CACHE).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      } catch {
        const cached =
          (await caches.match(req)) ||
          (req.destination === "image"
            ? await caches.match(req, { ignoreSearch: true })
            : undefined);
        if (cached) return cached;
        if (req.mode === "navigate") {
          const homeCached = await caches.match("/");
          if (homeCached) return homeCached;
        }
        return buildOfflineResponse(req.mode === "navigate");
      }
    })()
  );
});
