// The site may share a GitHub Pages origin with other projects. Only cache
// public files within this game's scope, and only evict our own revisions.
const root = self.registration.scope
const prefix = 'milk-dragonia|' + root + '|'
const revision = prefix + 'eabb838ef3b4925b'
const files = [
  'index.html',
  'en/index.html',
  'manifest.webmanifest',
  'en/manifest.webmanifest',
  'icon.svg',
  'icon-192.png',
  'icon-512.png',
  'icon-180.png',
]
const assets = files.map((file) => new URL(file, root).href)
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(revision)
      await cache.addAll(assets.map((url) => new Request(url, { cache: 'reload' })))
      await self.skipWaiting()
    })(),
  )
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith(prefix) && key !== revision) await caches.delete(key)
      }
      await self.clients.claim()
    })(),
  )
})
self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  url.search = ''
  const target =
    url.href === root
      ? assets[0]
      : url.href === root + 'en/' || url.href === root + 'en'
        ? assets[1]
        : url.href
  if (!assets.includes(target)) return
  event.respondWith(
    (async () => {
      const cache = await caches.open(revision)
      if (target === assets[0] || target === assets[1]) {
        try {
          const response = await fetch(request, { cache: 'no-cache' })
          if (response.ok) return response
        } catch {}
      }
      return (await cache.match(target)) || fetch(request)
    })(),
  )
})
