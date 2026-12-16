/* Service Worker: يخلّي التطبيق يعمل بدون إنترنت.
 *
 * - ملفات /_next/static/ (مجزّأة الأسماء): الكاش أولاً.
 * - الصفحات وباقي الملفات: الشبكة أولاً (تحصل دائماً على آخر نسخة)، وإن انقطع النت نستخدم الكاش.
 * - عند التثبيت نحمّل كل صفحات التطبيق وملفاتها مسبقاً حتى تعمل كلها بدون نت.
 * - إذا غيّرت قائمة الصفحات أدناه أو أردت إجبار تحديث الكاش، ارفع رقم VERSION.
 */
const VERSION = "v1";
const CACHE = `planner-${VERSION}`;

const ROUTES = ["/", "/plans", "/tasks", "/exams", "/focus", "/about", "/settings"];
const EXTRA = [
  "/manifest.webmanifest",
  "/icon.svg",
  "/apple-icon.png",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
];

async function fetchAndCache(cache, url) {
  try {
    const res = await fetch(url, { credentials: "same-origin" });
    if (res.ok) {
      await cache.put(url, res.clone());
      return res;
    }
  } catch {
    /* بدون اتصال أو فشل: نتجاهل */
  }
  return null;
}

const ASSET_RE = /\/_next\/static\/[^"'\\\s)]+/g;

// تحميل الصفحات وملفاتها (JS/CSS/خطوط) مسبقاً
async function warm() {
  const cache = await caches.open(CACHE);
  const assets = new Set();

  for (const route of ROUTES) {
    const res = await fetchAndCache(cache, route);
    if (!res) continue;
    const html = await res.clone().text();
    for (const m of html.matchAll(ASSET_RE)) assets.add(m[0]);
  }
  for (const url of EXTRA) await fetchAndCache(cache, url);

  // ملفات الـ CSS تشير إلى الخطوط، فنحمّلها أيضاً
  for (const url of [...assets]) {
    if (!(await cache.match(url))) await fetchAndCache(cache, url);
    if (url.split("?")[0].endsWith(".css")) {
      const css = await cache.match(url);
      if (css) {
        const text = await css.clone().text();
        for (const m of text.matchAll(ASSET_RE)) {
          if (!(await cache.match(m[0]))) await fetchAndCache(cache, m[0]);
        }
      }
    }
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(warm().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k.startsWith("planner-") && k !== CACHE).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "warm") event.waitUntil(warm());
});

async function cacheFirst(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req, { ignoreVary: true });
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) cache.put(req, res.clone());
  return res;
}

async function networkFirst(req, fallbackToHome) {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(req);
    if (res.ok) cache.put(req, res.clone());
    return res;
  } catch {
    const hit = await cache.match(req, { ignoreVary: true, ignoreSearch: true });
    if (hit) return hit;
    if (fallbackToHome) {
      const home = await cache.match("/", { ignoreVary: true });
      if (home) return home;
    }
    return Response.error();
  }
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname === "/sw.js") return;

  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(req));
  } else if (req.mode === "navigate") {
    event.respondWith(networkFirst(req, true));
  } else {
    event.respondWith(networkFirst(req, false));
  }
});
