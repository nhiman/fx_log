const C='fxj-canon-20261215';
const OCR='fxj-ocr-1';   /* 読み取り部品は大きいので、版を上げても残す */
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==OCR).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
/* open from the cache at once, refresh the cache in the background (the new version shows next time) */
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET') return;
  const u=new URL(e.request.url); if(u.origin!==location.origin) return;
  if(u.pathname.includes('/ocr/')){
    e.respondWith(caches.open(OCR).then(c=>c.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{ if(r.ok) c.put(e.request,r.clone()); return r; }))));
    return;
  }
  e.respondWith(caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true}).then(hit=>{
    const net=fetch(e.request).then(r=>{ if(r&&r.ok) c.put(e.request,r.clone()); return r; }).catch(()=>hit);
    return hit||net;
  })));
});
