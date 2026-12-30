import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, mkdtempSync, rmSync } from 'node:fs'
import { join, relative } from 'node:path'
import { runInNewContext } from 'node:vm'
import { build } from '../scripts/build.ts'
import { tmpdir } from 'node:os'
test('the offline cache covers the entire release', async (t) => {
  const dist = mkdtempSync(join(tmpdir(), 'bloom-test-'))
  t.after(() => rmSync(dist, { recursive: true, force: true }))
  await build(dist)
  const html = readFileSync(join(dist, 'index.html'), 'utf8')
  assert.match(html, /src="\.\/assets\/[^"]+\.js"/)
  assert.doesNotMatch(html, /(?:src|href)="\/|\.ts"/)
  const worker = readFileSync(join(dist, 'sw.js'), 'utf8')
  const { version, files } = runInNewContext(worker + '\n;({version,files})', {
    self: { addEventListener() {} },
  })
  const manifest = JSON.parse(readFileSync(join(dist, 'manifest.json'), 'utf8'))
  assert.equal(version, 'doodle-bloom-v' + manifest.x_release)

  // The browser manages the service worker script separately.
  const assets = readdirSync(dist, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(dist, join(entry.parentPath, entry.name)).replaceAll('\\', '/'))
    .filter((path) => path !== 'sw.js' && !path.startsWith('.'))
  assert.deepEqual([...files].sort(), ['./', ...assets].sort())
})
