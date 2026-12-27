// نسخة الويب: تحفظ ما يُفتح من ملفات البرنامج ليعمل دون اتصال. لا تتدخل في الصوت ولا التفاسير الخارجية.
const C = 'rattil-app-v1'
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url)
  if (e.request.method !== 'GET' || u.origin !== location.origin) return
  const fixed = /\/(assets|fonts|tilawa)\//.test(u.pathname)
  e.respondWith((async () => {
    const c = await caches.open(C), hit = await c.match(e.request)
    if (hit && fixed) return hit
    try { const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r } catch (x) { if (hit) return hit; throw x }
  })())
})
