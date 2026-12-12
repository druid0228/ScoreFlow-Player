const prefix='scoreflow-public-'+self.registration.scope+'-'
const version=prefix+'cea95c2f9141'
const shell=['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png']
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version)
 await cache.addAll(shell.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==version)await caches.delete(name)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url)
 if(event.request.method!=='GET'||!url.href.startsWith(self.registration.scope))return
 const path=url.href.slice(self.registration.scope.length).split('?')[0]||'index.html'
 if(!shell.includes(path))return
 event.respondWith((async()=>{
  const cache=await caches.open(version)
  return await cache.match(new URL(path,self.registration.scope).href)||fetch(event.request)
 })())
})
