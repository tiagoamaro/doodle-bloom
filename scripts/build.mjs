import { cpSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { basename, join, resolve, relative } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const source = join(root, 'src')

export function build(output) {
  cpSync(source, output, { recursive: true, filter: (path) => !basename(path).startsWith('.') })
  const { x_release: release } = JSON.parse(readFileSync(join(output, 'manifest.json'), 'utf8'))
  if (!Number.isSafeInteger(release) || release < 1) throw Error('Invalid manifest release')

  // Development serves src directly, without a service worker caching local edits.
  const page = join(output, 'index.html')
  const html = readFileSync(page, 'utf8')
  if (!html.includes('<!-- offline -->')) throw Error('Missing offline script marker')
  writeFileSync(page, html.replace('<!-- offline -->', '<script src="updates.js"></script>'))

  const files = readdirSync(output, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(output, join(entry.parentPath, entry.name)).replaceAll('\\', '/'))
    .filter((file) => file !== 'sw.js')
    .sort()
  const worker = join(output, 'sw.js')
  const header = [
    "const version = 'doodle-bloom-v" + release + "'",
    'const files = ' + JSON.stringify(['./', ...files], null, 2),
  ]
  writeFileSync(worker, [...header, readFileSync(worker, 'utf8')].join('\n'))
}

if (import.meta.main) {
  const output = join(root, 'dist')
  rmSync(output, { recursive: true, force: true })
  build(output)
}
