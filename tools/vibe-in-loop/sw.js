const CACHE='vibe-v1';
const FILES=['./','./manifest.webmanifest','./css/style.css','./css/install.css','./js/app.js','./js/install.js','/assets/img/apps/vibe-in-loop-icon-96.png','/assets/img/apps/vibe-in-loop-icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('vibe-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// network first, so updates show up; cache when offline. Songs are not here: they live in IndexedDB
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(e.request.method!=='GET'||(u.origin!==location.origin&&!font))return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok||(font&&r.type==='opaque')){const cp=r.clone();caches.open(CACHE).then(c=>c.put(font?e.request:u.origin+u.pathname,cp))}return r})
    .catch(()=>caches.match(e.request,{ignoreSearch:!font}).then(r=>r||(e.request.mode==='navigate'?caches.match('./'):Response.error()))));
});
