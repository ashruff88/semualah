const CACHE = 'jagalah-v14';
const ASSETS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', '../lang.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
// Network first (so updates show up), fall back to cache when offline
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});

/* ---- Background reminders (Chrome on Android, installed app only) ---- */
function readSnapshot() {
  return new Promise(res => {
    const r = indexedDB.open('hml', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onerror = () => res(null);
    r.onsuccess = () => { const g = r.result.transaction('kv').objectStore('kv').get('snapshot'); g.onsuccess = () => res(g.result); g.onerror = () => res(null); };
  });
}
function today() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
async function backgroundCheck() {
  const snap = await readSnapshot();
  if (!snap || !snap.on) return;
  const t = today();
  const due = snap.tasks.filter(x => x.due <= t);
  if (!due.length) return;
  const body = due.slice(0, 4).map(x => '• ' + x.title).join('\n') + (due.length > 4 ? `\n+${due.length - 4} more` : '');
  await self.registration.showNotification(`${due.length} home task${due.length > 1 ? 's' : ''} due`, { body, icon: 'icon-192.png', badge: 'icon-192.png', tag: 'hml-due' });
}
self.addEventListener('periodicsync', e => { if (e.tag === 'hml-check') e.waitUntil(backgroundCheck()); });
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(cs => cs.length ? cs[0].focus() : self.clients.openWindow('./')));
});
