const test = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync, readdirSync, mkdtempSync, rmSync } = require('node:fs')
const { join, relative } = require('node:path')
const { runInNewContext } = require('node:vm')

const { build } = require('../scripts/build.mjs')
const { tmpdir } = require('node:os')

test('the offline cache covers the entire release', (t) => {
  const dist = mkdtempSync(join(tmpdir(), 'bloom-test-'))
  t.after(() => rmSync(dist, { recursive: true, force: true }))
  build(dist)
  assert.match(
    readFileSync(join(dist, 'index.html'), 'utf8'),
    /<script src="updates.js"><\/script>/,
  )
  assert.equal(readFileSync(join(dist, 'index.html'), 'utf8').includes('<!-- offline -->'), false)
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
