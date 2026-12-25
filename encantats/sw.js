// Guarda el joc al mòbil: la pàgina, sempre la més nova si hi ha xarxa; dibuixos i detector, del que ja s'ha baixat
const C='encantats-7758f384',G='encantats-gros-1',BASE=['./','bestiari.js?v=b0af68a7','obrer.js?v=4','qr.js?v=1','fredoka-500.woff2','fredoka-600.woff2','../app.webmanifest','icona-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('encantats-')&&x!==C&&x!==G).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||/(versio\.txt|fets\.json)$/.test(u.pathname))return;
 if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(C).then(k=>k.put('./',c)))}return r}).catch(()=>caches.match('./')));return}
 const gros=/\/(gent|vistes)\//.test(u.pathname);e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request).then(r=>{if(r.ok&&r.status===200){const c=r.clone();e.waitUntil(caches.open(gros?G:C).then(k=>k.put(e.request,c)))}return r})))});
