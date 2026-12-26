// Réseau d'abord, copie locale si pas de connexion.
// À chaque mise en ligne : augmenter ce numéro ET celui de VERSION dans js/01-outils.js (le même).
const C = 'avectoi-23',
  F = [
    './',
    'css/style.css',
    'css/look.css',
    'css/ecrans.css',
    'css/seance.css',
    'font/archivo.woff2',
    'lib/gsap.min.js',
    'lib/Flip.min.js',
    'js/01b-animations.js',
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
    'js/12b-accueil.js',
    'js/13-demarrage.js',
    'manifest.json',
    'logo-192.png',
    'logo-512.png',
  ];
const CODE = (u) => u.startsWith(self.registration.scope) && /(\/|\.html|\.js|\.css)$/.test(u.split(/[?#]/)[0]);
// films, voix, musiques et décors ne changent pas sans changer de numéro : la copie du téléphone suffit, et elle survit aux mises à jour
const M = 'letsgo-media',
  MEDIA = (u) => u.startsWith(self.registration.scope) && /\/(coach|voix|musique|deco)\/.+$/.test(u.split(/[?#]/)[0]);
async function media(q) {
  const c = await caches.open(M),
    h = await c.match(q);
  if (h) return h;
  const r = await fetch(q);
  if (r.status === 200) {
    const k = r.clone(),
      p = new URL(q.url).pathname;
    (async () => {
      for (const o of await c.keys()) if (new URL(o.url).pathname === p) await c.delete(o);
      await c.put(q, k);
    })().catch(() => {});
  }
  return r;
}
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(C).then((c) => c.addAll(F.map((u) => new Request(u, { cache: 'reload' })))));
});
// films déjà téléchargés par une ancienne version : on les garde au lieu de les redemander
async function garde() {
  const m = await caches.open(M);
  for (const n of await caches.keys()) {
    if (!n.startsWith('avectoi-') || n === C) continue;
    const c = await caches.open(n);
    for (const q of await c.keys())
      if (MEDIA(q.url) && !(await m.match(q))) {
        const r = await c.match(q);
        if (r?.status === 200) await m.put(q, r);
      }
  }
}
self.addEventListener('activate', (e) =>
  e.waitUntil(
    garde()
      .catch(() => {})
      .then(() => caches.keys())
      .then((k) => Promise.all(k.filter((n) => n.startsWith('avectoi-') && n !== C).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  if (MEDIA(e.request.url) && !e.request.headers.has('range'))
    return e.respondWith(media(e.request).catch(() => caches.match(e.request, { ignoreSearch: true })));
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
