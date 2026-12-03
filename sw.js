// Fonctionnement hors ligne : l'app (un seul fichier), ses polices et ses icônes sont gardées en cache.
// La page est d'abord demandée au réseau, sans le cache du navigateur (pour recevoir les mises à jour tout de suite) ;
// si le réseau ne répond pas en 3 s (métro, réseau faible) ou pas du tout, l'appli s'ouvre depuis le cache et la mise à jour est gardée pour la prochaine fois.
// Les pochettes des morceaux sont gardées après le premier chargement (400 au plus).
const CACHE = 'gm-v3', ART = 'gm-art', SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
  './fonts/inter-latin.woff2', './fonts/inter-latin-ext.woff2', './fonts/bricolage-latin.woff2', './fonts/bricolage-latin-ext.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== ART).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (r.mode === 'navigate' || (u.origin === location.origin && u.pathname.endsWith('/index.html'))) {
    const net = fetch(r, {cache: 'no-cache'}).then(res => { if (res.ok) { const c = res.clone(); e.waitUntil(caches.open(CACHE).then(k => k.put('./index.html', c))); } return res; });
    e.respondWith(new Promise(ok => {
      let done = false; const take = res => { if (!done && res) { done = true; ok(res); } };
      const fromCache = () => caches.match('./index.html').then(hit => hit ? take(hit) : net.then(take, () => take(Response.error())));
      const t = setTimeout(fromCache, 3000);
      net.then(res => { clearTimeout(t); take(res); }, () => { clearTimeout(t); fromCache(); });
    }));
    e.waitUntil(net.catch(() => {}));
    return;
  }
  if (/(^|\.)mzstatic\.com$|(^|\.)dzcdn\.net$/.test(u.hostname)) {
    e.respondWith(caches.open(ART).then(k => k.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok) { k.put(r, res.clone()); k.keys().then(ks => { if (ks.length > 400) k.delete(ks[0]); }); } return res; }))));
    return;
  }
  if (u.origin === location.origin) {
    e.respondWith(caches.match(r, {ignoreSearch: true}).then(hit => hit || fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(k => k.put(r, c)); } return res; })));
  }
});
