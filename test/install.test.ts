import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const dist = new URL('../dist/', import.meta.url)
const scope = 'https://example.org/doodle-bloom/'
const worker = readFileSync(new URL('sw.js', dist), 'utf8')

// Replay the built worker against a deployment serving one stale entry point.
async function install(stale?: string) {
  const events = new EventTarget()
  let pending: Promise<void> | undefined
  let activated = false
  const cache = {
    async addAll(requests: Request[]) {
      for (const request of requests) {
        const path = request.url.slice(scope.length)
        if (path && path !== 'index.html' && path !== 'manifest.json') continue
        const file = new URL(path || 'index.html', dist)
        const old = path === 'manifest.json' ? '{"x_release":1}' : '<script src="old.js"></script>'
        const body = path === stale ? old : readFileSync(file, 'utf8')
        // Fetch enforces the same request integrity checks as Cache.addAll.
        await fetch('data:text/plain,' + encodeURIComponent(body), { integrity: request.integrity })
      }
    },
    async match(url: URL) {
      return new Response(readFileSync(new URL(url.href.slice(scope.length), dist)))
    },
  }
  runInNewContext(worker, {
    URL,
    Request,
    caches: { open: async () => cache },
    self: Object.assign(events, {
      registration: { scope },
      skipWaiting() {
        activated = true
      },
    }),
  })
  events.dispatchEvent(
    Object.assign(new Event('install'), {
      waitUntil(work: Promise<void>) {
        pending = work
      },
    }),
  )
  await pending
  return activated
}

test('activate a complete offline release', async () => {
  assert.equal(await install(), true)
})
for (const path of ['', 'index.html', 'manifest.json']) {
  test('reject a stale response at ./' + path + ' before activating', async () => {
    await assert.rejects(install(path), /fetch failed/)
  })
}
