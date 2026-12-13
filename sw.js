/* Service worker : l'appli marche hors ligne.
   Stratégie : on sert d'abord la version en cache (rapide à la salle), puis on la met à jour en arrière-plan. */
const CACHE = 'carnet-muscu-v12';
const IMG_CACHE = 'carnet-muscu-img';
const FILES = [
  './', './index.html', './styles.css', './manifest.webmanifest',
  './js/exercises.js', './js/guides.js', './js/fiches.js', './js/data.js', './js/courses-data.js', './js/recettes.js', './js/store.js', './js/coach.js', './js/gemini.js', './js/courses.js', './js/semaine.js', './js/app-courses.js', './js/app-seance.js', './js/app-meals.js', './js/app-coach.js', './js/app.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== IMG_CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Photos d'exercices : gardées en cache après le premier affichage (consultables à la salle sans réseau)
  if (url.hostname === 'cdn.jsdelivr.net' && url.pathname.includes('free-exercise-db')) {
    e.respondWith(caches.open(IMG_CACHE).then(async cache => {
      const hit = await cache.match(req);
      if (hit) return hit;
      try { const res = await fetch(req); if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone()); return res; }
      catch (err) { return new Response('', { status: 504 }); }
    }));
    return;
  }
  if (url.origin !== location.origin) return; // Gemini, Open Food Facts : toujours en direct
  e.respondWith(
    caches.open(CACHE).then(async cache => {
      const key = req.mode === 'navigate' ? './index.html' : req;
      // La page elle-même : on essaie d'abord internet (2 s max) pour avoir la dernière version
      if (req.mode === 'navigate') {
        const fresh = await Promise.race([fetch(req).then(r => (r && r.ok ? r : null)).catch(() => null), new Promise(r => setTimeout(() => r(null), 2000))]);
        if (fresh) { cache.put(key, fresh.clone()); return fresh; }
      }
      const cached = await cache.match(key, { ignoreSearch: true });
      const network = fetch(req).then(res => {
        if (res && res.ok) cache.put(key, res.clone());
        return res;
      }).catch(() => null);
      if (cached) { e.waitUntil(network); return cached; }
      const res = await network;
      return res || new Response('Hors ligne', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    })
  );
});
