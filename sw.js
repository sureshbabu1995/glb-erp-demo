// Lets the app open without a connection. Only the app's own files are kept; company data never passes through here.
const KEEP = 'globus-shell'
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.includes('/api/')) return
  const home = new URL('./', location).href, page = e.request.mode === 'navigate'
  const kept = () => caches.match(page ? home : e.request)
  // Newest first; what is kept when there is no answer. A weak signal gets four seconds.
  const fresh = fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(KEEP).then(k => k.put(page ? home : e.request, c))) } return r })
  const late = new Promise(ok => setTimeout(async () => { const k = await kept(); if (k) ok(k) }, 4000))
  e.respondWith(Promise.race([fresh, late]).catch(async () => (await kept()) ?? Response.error()))
})
