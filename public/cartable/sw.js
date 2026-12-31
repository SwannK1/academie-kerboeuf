const shell="ak-cartable-v1";
self.addEventListener("install",e=>e.waitUntil(caches.open(shell).then(c=>c.add("/cartable/index.html")).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
 const url=new URL(e.request.url);
 if(e.request.method!=="GET"||url.origin!==self.location.origin||url.pathname!=="/cartable/index.html")return;
 e.respondWith(fetch(e.request).then(async r=>{if(r.ok&&!r.redirected)await (await caches.open(shell)).put("/cartable/index.html",r.clone());return r}).catch(()=>caches.match("/cartable/index.html")));
});
