// One document per origin. Offline only on network errors. Never cache arbitrary paths.
const version = "adventurer-__HASH__"
const home = self.location.origin + "/"
self.addEventListener("install", e => e.waitUntil((async () => {
  const page = await fetch(home, {cache:"no-store"})
  if (!page.ok || page.headers.get("X-Artifact") !== "__HASH__") throw Error("Build changed")
  const cache = await caches.open(version)
  await cache.put(home, page)
  await self.skipWaiting()
})()))
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("adventurer-") && k !== version) await caches.delete(k)
  await self.clients.claim()
})()))
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || e.request.url !== home) return
  e.respondWith(fetch(e.request).catch(async error => {
    const saved = await (await caches.open(version)).match(home)
    if (!saved || saved.headers.get("X-Artifact") !== "__HASH__") throw error
    const headers = new Headers(saved.headers)
    headers.set("X-Adventurer-Offline", "__HASH__")
    return new Response(saved.body, {headers})
  }))
})
