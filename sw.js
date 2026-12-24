const V='birdy-shell-v10';
const SHELL=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=='birdy-media').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  // photos: keep a copy so they show without signal (calls are cached by the page itself)
  if((u.hostname==='upload.wikimedia.org'||u.hostname==='inaturalist-open-data.s3.amazonaws.com'||u.hostname==='static.inaturalist.org')&&e.request.destination==='image'){
    e.respondWith(caches.open('birdy-media').then(async c=>{const hit=await c.match(e.request,{ignoreVary:true});if(hit)return hit;
      const r=await fetch(e.request);if(r.ok||r.type==='opaque')c.put(e.request,r.clone());return r}));return}
  // the app itself: use the saved copy, refresh it in the background
  if(u.origin===location.origin){
    e.respondWith(caches.open(V).then(async c=>{const hit=await c.match(e.request,{ignoreSearch:true});
      const net=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}).catch(()=>null);
      return hit||(await net)||c.match('./index.html')}))}
});
