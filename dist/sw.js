const version='doodle-bloom-v26'
const files=['./','index.html','effects.js','stars.js','tic-tac-toe.js','race.js','maze.js','platform.js','feed.js','play-tools.js','play.css','art/bamboo.webp','art/banana.webp','art/bone.webp','art/bunny.webp','art/carrot.webp','art/chick.webp','art/corn.webp','art/eucalyptus.webp','art/fish.webp','art/flag.webp','art/koala.webp','art/log.webp','art/monkey.webp','art/mushroom.webp','art/panda.webp','art/rock.webp','app.js','updates.js','manifest.json','cat.webp','dog.webp','meadow.webp','192.png','512.png','maskable.png','playroom.css','toybox.js','matching.js','calls/credits.txt',...['cat','dog','capybara','toucan','jaguar','frog','macaw','sloth','dolphin','marmoset','elephant','zebra','lion'].map(name=>'calls/'+name+'.mp3'),'memory.css','animals.webp','box.webp','orchard.js','orchard.css','apple-board.webp','apple.webp','basket.webp','leaves.webp','brush.js','kitty.webp','puppy.webp','brush-board.webp']
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(version)
  await cache.addAll(files.map(file=>new Request(new URL(file,self.registration.scope),{cache:'reload'})))
  const manifest=await (await cache.match(new URL('manifest.json',self.registration.scope))).json()
  if(version!=='doodle-bloom-v'+manifest.x_release)throw Error('Incomplete release')
  await self.skipWaiting()
 })())
})
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const key of await caches.keys()){
   if(key.startsWith('doodle-bloom-')&&key!==version)await caches.delete(key)
  }
  await self.clients.claim()
 })())
})
self.addEventListener('fetch',event=>{
 const req=event.request
 const url=new URL(req.url)
 if(req.method!=='GET'||url.origin!==self.location.origin)return
 const path=files.find(file=>new URL(file,self.registration.scope).pathname===url.pathname)
 if(!path)return
 event.respondWith((async()=>{
  const cache=await caches.open(version)
  const hit=await cache.match(new URL(path,self.registration.scope))
  // Serve HTML alongside its matching cached scripts. Let browsers refresh install metadata.
  if(path==='manifest.json'){
   try{
    const response=await fetch(req,{cache:'no-cache'})
    if(response.ok)return response
   }catch(error){if(!hit)throw error}
  }
  return hit||fetch(req)
 })())
})
