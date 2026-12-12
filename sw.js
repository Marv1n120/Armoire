const C="armoire-v53",MP="armoire-erkennung-1",F=["./","index.html","manifest.json","config.js","vendor/supabase.js","fonts/fonts.css","fonts/italiana-latin-400-normal.woff2","fonts/inter-latin-400-normal.woff2","fonts/inter-latin-500-normal.woff2","fonts/inter-latin-600-normal.woff2","fonts/cormorant-garamond-latin-500-normal.woff2","fonts/cormorant-garamond-latin-600-normal.woff2","fonts/cormorant-garamond-latin-500-italic.woff2","icon-192.png","apple-touch-icon.png"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(K=>Promise.all(K.filter(k=>k!==C&&k!==MP).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
// Eigene Dateien: erst Netz (immer aktuell), sonst Cache (offline). Supabase-Anfragen gehen am Service Worker vorbei.
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(u.origin!==location.origin||e.request.method!=="GET")return;
// Erkennungs-Modell (ca. 31 MB): eigener Cache, der bei neuen Versionen bleibt; erst Cache, dann Netz.
if(u.pathname.includes("/vendor/mediapipe/")){e.respondWith(caches.open(MP).then(c=>c.match(e.request).then(h=>h||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}))));return}
e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
