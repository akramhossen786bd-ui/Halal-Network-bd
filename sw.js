// Bump CACHE when you publish a new version so phones pick it up.
const CACHE='hn-admin-v5.3.4';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  // Firebase SDK files: cache-first so the app opens fast (and offline)
  if(u.hostname==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/')){
    e.respondWith(caches.open(CACHE).then(c=>c.match(r).then(h=>h||fetch(r).then(n=>{if(n.ok)c.put(r,n.clone());return n}))));return}
  // Own files: network first (always latest), fall back to cache when offline
  if(u.origin===location.origin){
    e.respondWith(fetch(new Request(r.url,{cache:'no-cache',credentials:'same-origin'})).then(n=>{if(n.ok){const cp=n.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return n}).catch(()=>caches.match(r).then(h=>h||caches.match('./index.html'))))}
});
