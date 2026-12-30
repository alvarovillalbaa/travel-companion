// Vite injects only local, compiled assets at build time. Never cache calls or sources.
const shell = __SHELL__
const cacheId = 'travel-companion-' + __REVISION__
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(cacheId).then((cache) => cache.addAll(shell)))
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name.startsWith('travel-companion-') && name !== cacheId) await caches.delete(name)
      }
      await self.clients.claim()
    })(),
  )
})
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url)
  if (
    event.request.method !== 'GET' ||
    url.origin !== self.location.origin ||
    url.search ||
    !shell.includes(url.pathname)
  )
    return
  event.respondWith(
    caches.open(cacheId).then(async (cache) => (await cache.match(event.request)) || fetch(event.request)),
  )
})
