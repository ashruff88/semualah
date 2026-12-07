// Semualah hub + Bonuslah. Poketlah and Jagalah keep their own service workers in their folders.
const C='semualah-v10',A=['./','index.html','manifest.json','icon.svg','icon-192.png','icon-512.png','bonuslah/index.html','bonuslah/icon-192.png','pandulah/icon-192.png','lang.js','shared/kit.css','shared/kit.js','shared/backup.js','shared/merge.js','shared/share.js','shared/firebase-config.js','review/index.html','review/icon-192.png','cukailah/index.html','cukailah/icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(A)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>(x.startsWith('kitalah-')||x.startsWith('semualah-'))&&x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Network first so updates show up; cache when offline
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request).then(r=>{if(r.ok&&new URL(e.request.url).origin===location.origin){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))))});
