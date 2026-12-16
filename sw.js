const prefix='scoreflow-public-'+self.registration.scope+'-'
const version=prefix+'bcca81b41bd0'
const release='1.1.17'
self.addEventListener('message',event=>{
 if(event.data==='version')event.source?.postMessage({type:'version',release})
})
const shell=['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png']
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version)
 await Promise.all(shell.map(async path=>{
  const key=new URL(path,self.registration.scope).href
  const res=await fetch(key+'?build=bcca81b41bd0',{cache:'no-store'})
  if(!res.ok)throw Error(path)
  if(path==='index.html'&&!(await res.clone().text()).includes('"release": "'+release+'"')){
   throw Error('Inconsistent release')
  }
  await cache.put(key,res)
 }))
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
 // Older workers never cached this route. Always go online first for an install QR.
 if(path==='install.html'){
  event.respondWith((async()=>{
   try{
    const response=await fetch(event.request,{cache:'no-store'})
    if(response.ok)return response
   }catch{}
   const cache=await caches.open(version)
   return await cache.match(new URL('index.html',self.registration.scope).href)||Response.error()
  })())
  return
 }
 if(!shell.includes(path))return
 event.respondWith((async()=>{
  const cache=await caches.open(version)
  return await cache.match(new URL(path,self.registration.scope).href)||fetch(event.request)
 })())
})
