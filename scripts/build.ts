import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import ts from 'typescript'
import { join, resolve, relative } from 'node:path'
import { build as bundle } from 'vite'
import config from '../vite.config.ts'

const root = resolve(import.meta.dirname, '..')
const output = join(root, 'dist')
async function build() {
  await bundle({
    ...config,
    configFile: false,
    root: join(root, 'src'),
    logLevel: 'warn',
    build: { ...config.build, outDir: output },
  })
  const { x_release: release } = JSON.parse(readFileSync(join(output, 'manifest.json'), 'utf8'))
  if (!Number.isSafeInteger(release) || release < 1) throw Error('Invalid manifest release')

  // Inventory the final bundle so the cache follows Vite's content hashes.
  const files = readdirSync(output, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(output, join(entry.parentPath, entry.name)).replaceAll('\\', '/'))
    .sort()
  const worker = ts.transpileModule(readFileSync(join(root, 'src/sw.ts'), 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2023 },
  }).outputText
  const integrity = (file: string) =>
    'sha256-' +
    createHash('sha256')
      .update(readFileSync(join(output, file)))
      .digest('base64')
  const html = integrity('index.html')
  const checks = { './': html, 'index.html': html, 'manifest.json': integrity('manifest.json') }
  const header = [
    'const checks = ' + JSON.stringify(checks),
    "const version = 'doodle-bloom-v" + release + "'",
    'const files = ' + JSON.stringify(['./', ...files], null, 2),
  ]
  writeFileSync(join(output, 'sw.js'), [...header, worker].join('\n'))
}
await build()
