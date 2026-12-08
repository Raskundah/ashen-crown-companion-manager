const CACHE='ashen-companion-shell-v19a';
const FILES=['./','./index.html','./combat-cards.js?v=19a','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('ashen-companion-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin)return;
 if(req.mode==='navigate'){
  const appPage=url.pathname===new URL('./',self.registration.scope).pathname||url.pathname===new URL('./index.html',self.registration.scope).pathname;
  if(!appPage){event.respondWith(fetch(req,{cache:'no-store'}));return;}
  event.respondWith((async()=>{
   try{const resp=await fetch(req,{cache:'no-store'});if(!resp.ok)return resp;
    if(resp.headers.get('content-type')?.includes('text/html')&&!resp.redirected){try{const cache=await caches.open(CACHE);await cache.put('./index.html',resp.clone())}catch{}}
    return resp;
   }catch{return (await caches.match('./index.html'))||Response.error()}
  })());return;
 }
 event.respondWith(caches.match(req).then(cached=>cached||fetch(req)));
});