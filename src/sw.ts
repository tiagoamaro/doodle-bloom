declare const version: string, files: string[], checks: Record<string, string>
declare const self: ServiceWorkerGlobalScope
// The build prepends version and files from the manifest and static assets.
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(version)
      await cache.addAll(
        files.map(
          (file) =>
            new Request(new URL(file, self.registration.scope), {
              cache: 'reload',
              integrity: checks[file],
            }),
        ),
      )
      const response = await cache.match(new URL('manifest.json', self.registration.scope))
      if (!response) throw Error('Missing manifest')
      const manifest: { x_release: number } = await response.json()
      if (version !== 'doodle-bloom-v' + manifest.x_release) throw Error('Incomplete release')
      await self.skipWaiting()
    })(),
  )
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith('doodle-bloom-') && key !== version) await caches.delete(key)
      }
      await self.clients.claim()
    })(),
  )
})
self.addEventListener('fetch', (event) => {
  const req = event.request
  const url = new URL(req.url)
  if (req.method !== 'GET' || url.origin !== self.location.origin) return
  const path = files.find(
    (file) => new URL(file, self.registration.scope).pathname === url.pathname,
  )
  if (!path) return
  event.respondWith(
    (async () => {
      const cache = await caches.open(version)
      const hit = await cache.match(new URL(path, self.registration.scope))
      // Serve HTML alongside its matching cached scripts. Let browsers refresh install metadata.
      if (path === 'manifest.json') {
        try {
          const response = await fetch(req, { cache: 'no-cache' })
          if (response.ok) return response
        } catch (error) {
          if (!hit) throw error
        }
      }
      return hit || fetch(req)
    })(),
  )
})
