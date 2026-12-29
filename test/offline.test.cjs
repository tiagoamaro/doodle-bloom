const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync,readdirSync}=require('node:fs')
const {join,relative}=require('node:path')
const {runInNewContext}=require('node:vm')

test('the offline cache covers the entire release',()=>{
  const dist=join(__dirname,'..','dist')
  const worker=readFileSync(join(dist,'sw.js'),'utf8')
  const {version,files}=runInNewContext(worker+'\n;({version,files})',{
    self:{addEventListener(){}}
  })
  const manifest=JSON.parse(readFileSync(join(dist,'manifest.json'),'utf8'))
  assert.equal(version,'doodle-bloom-v'+manifest.x_release)

  // The browser manages the service worker script separately.
  const assets=readdirSync(dist,{recursive:true,withFileTypes:true})
    .filter(entry=>entry.isFile())
    .map(entry=>relative(dist,join(entry.parentPath,entry.name)).replaceAll('\\','/'))
    .filter(path=>path!=='sw.js'&&!path.startsWith('.'))
  assert.deepEqual([...files].sort(),['./',...assets].sort())
})
