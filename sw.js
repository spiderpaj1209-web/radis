// Radis hors ligne : réponse immédiate depuis la copie locale, mise à jour en arrière-plan.
const CACHE = 'radis-3';
const FICHIERS = ['./', 'index.html', 'css/radis.css', 'polices/bricolage.woff2', 'manifest.webmanifest', 'icones/radis.svg', 'icones/radis-180.png', 'icones/radis-192.png', 'icones/radis-512.png', 'lib/zxing.js', 'lib/zxing_reader.wasm', ...['app', 'ui', 'calculs', 'donnees', 'aliments', 'recettes', 'produits', 'scan', 'journal', 'ajout', 'jeune', 'cuisine', 'progres', 'moi', 'profil', 'sante', 'emojis', 'fusion', 'nuage'].map(f => `js/${f}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n.startsWith('radis-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const garde = await c.match(e.request, { ignoreSearch: true }), neuf = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (garde) { e.waitUntil(neuf.catch(() => {})); return garde; }
    return neuf.catch(() => (e.request.mode === 'navigate' ? c.match('index.html') : Response.error()));
  }));
});
