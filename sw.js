// Réseau d'abord, copie locale si pas de connexion.
// À chaque mise en ligne : augmenter ce numéro ET celui de VERSION dans js/01-outils.js (le même).
const C = 'avectoi-18',
  F = [
    './',
    'css/style.css',
    'js/01-outils.js',
    'js/02-exercices.js',
    'js/03-dessin.js',
    'js/04-voix.js',
    'js/05-musique.js',
    'js/06-decors.js',
    'js/07-films.js',
    'js/08-groupe.js',
    'js/09-seance.js',
    'js/09b-menager.js',
    'js/10-ecrans.js',
    'js/10b-programme.js',
    'js/11-salle.js',
    'js/11b-rendezvous.js',
    'js/12-reglages.js',
    'js/13-demarrage.js',
    'manifest.json',
    'logo-192.png',
    'logo-512.png',
  ];
const CODE = (u) => u.startsWith(self.registration.scope) && /(\/|\.html|\.js|\.css)$/.test(u.split(/[?#]/)[0]);
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(C).then((c) => c.addAll(F.map((u) => new Request(u, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((k) => Promise.all(k.filter((n) => n.startsWith('avectoi-') && n !== C).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    // page, style et code : toujours vérifiés auprès du site, pour ne jamais mélanger deux versions
    (CODE(e.request.url) ? fetch(e.request.url, { cache: 'no-cache' }) : fetch(e.request))
      .then((r) => {
        const k = r.clone();
        if (r.ok) caches.open(C).then((c) => c.put(e.request, k));
        return r;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true })),
  );
});
