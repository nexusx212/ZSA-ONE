const appCache='zsa-one-24'
const safeAssets=['/emblem512.png','/emblem192.png','/emblem64.png','/pattern.svg','/demo-gate.jpg','/main.css','/access.css','/access.js','/fields.js','/app.webmanifest']
self.oninstall=e=>e.waitUntil(self.skipWaiting())
self.onactivate=e=>e.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith('zsa-one-')&&name!==appCache)await caches.delete(name)
 await self.clients.claim()
})())
self.onfetch=e=>{
 const url=new URL(e.request.url)
 if(e.request.method!=='GET'||url.origin!==location.origin)return
 if(e.request.mode==='navigate'){
 e.respondWith(fetch(e.request).catch(()=>new Response('<meta name="viewport" content="width=device-width"><body style="background:#06483e;color:white;text-align:center;font:18px system-ui;padding:15vh 4vw"><h1>ZSA One</h1><p>Reconnect to confirm membership.</p><p>Sake haɗa intanet don tabbatar da zama memba.</p><a style="color:#ffdc91" href="/">Retry</a>',{headers:{'Content-Type':'text/html;charset=utf-8'}})));return
 }
 if(safeAssets.includes(url.pathname))e.respondWith((async()=>{
 const cache=await caches.open(appCache)
 try{const r=await fetch(e.request);if(r.ok&&!r.redirected)await cache.put(e.request,r.clone());return r}catch{return await cache.match(e.request)||Response.error()}
 })())
}
