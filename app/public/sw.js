// Viko service worker: app shell offline, network-first for pages, cache-first for built assets. Market data is never cached here.
const CACHE = "viko-v2.0.0";
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(["./", "./index.html", "./manifest.webmanifest", "./icon-192.png"]))); });
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (e.request.mode === "navigate") { e.respondWith(fetch(e.request).then((r) => { caches.open(CACHE).then((c) => c.put("./index.html", r.clone())); return r; }).catch(() => caches.match("./index.html"))); return; }
  if (u.pathname.includes("/assets/")) e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((r) => { const cl = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, cl)); return r; })));
});
// Trade alerts: shown even when Viko is closed.
self.addEventListener("push", (e) => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch { d = { title: "Viko", body: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.title || "Viko", { body: d.body || "", icon: "./icon-192.png", badge: "./icon-192.png", tag: d.tag, data: { url: d.url || "./#today" } }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  // Absolute URL inside the app's scope, so the installed app (not a browser tab) opens it.
  const url = new URL((e.notification.data && e.notification.data.url) || "./#today", self.registration.scope).href;
  const hash = new URL(url).hash;
  e.waitUntil((async () => {
    const cs = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    // Prefer a window that is already showing Viko; focus can be refused on some phones, so always fall back to opening.
    for (const c of cs.filter((x) => x.url.startsWith(self.registration.scope))) {
      try {
        const f = await c.focus();
        if (hash) f.postMessage({ type: "viko-go", hash });
        return;
      } catch { /* try the next window, then open a fresh one */ }
    }
    try { await self.clients.openWindow(url); } catch { /* nothing else we can do */ }
  })());
});
