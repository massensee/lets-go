home();
installer();
// appli installée : un téléphone reste debout, une tablette tourne librement
if (Math.min(screen.width, screen.height) < 600)
  try {
    screen.orientation?.lock?.('portrait').catch(() => {});
  } catch {}
const joinH = () => {
  const lien = location.hash;
  const r = rdvLu(location.hash);
  if (r) {
    try {
      history.replaceState(null, '', location.pathname);
    } catch {}
    if (!G && $('play').hidden) {
      rdvEcran(r, 1);
      invite($('edit'), lien);
    }
    return;
  }
  const m = /^#r-([a-z0-9]{12})$/.exec(location.hash);
  if (m) {
    try {
      history.replaceState(null, '', location.pathname);
    } catch {}
    if (!G) salle('', m[1]);
    return;
  }
  // séance envoyée par lien, que l'appli vienne de s'ouvrir ou qu'elle le soit déjà
  const p = dec(location.hash.slice(1));
  if (!p) return;
  try {
    history.replaceState(null, '', location.pathname);
  } catch {}
  let i = S.mine.findIndex((q) => enc(q) === enc(p));
  if (i < 0) {
    i = S.mine.push(p) - 1;
    save();
  }
  // pendant une séance ou dans une salle, on la range sans déranger
  if (G || !$('play').hidden) return;
  home();
  detail(p, i);
  invite($('edit'), lien);
};
joinH();
addEventListener('hashchange', joinH);
// dès l'accueil, dans l'ordre où la séance en a besoin : la voix et la première musique, puis le reste pour jouer hors ligne
const essentiel = () => {
  const v = vox(),
    m = piste('marche', 0);
  return Promise.allSettled([v !== 'off' && !BK[v] && oct(voixU(v)), m in MU && !mb[m] && oct(musU(m))]);
};
const eco = navigator.connection?.saveData;
const pret = eco ? Promise.resolve() : new Promise((r) => setTimeout(r, 800)).then(essentiel);
decorAccueil();
hero();
requestAnimationFrame(boucle);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  if (S.deco === 'auto') decorAccueil();
  hv?.play().catch(() => {});
});
if (base() && 'serviceWorker' in navigator)
  navigator.serviceWorker
    .register('sw.js')
    .then(async () => {
      await navigator.serviceWorker.ready;
      if (eco) return;
      await pret;
      setTimeout(async () => {
        const w = who(),
          v = SPOT.includes(vox()) ? vox() : 'lila';
        for (const u of [
          voixU(v),
          `voix/${v}.json?v=9`,
          `coach/equipe_${w}.webp?v=${HV}`,
          `coach/equipe_${w}.mp4?v=${HV}`,
          ...KS.flatMap((k) => [`coach/${w}/${k}.webp?v=6`, `coach/${w}/${k}.mp4?v=5`]),
          ...Object.keys(MU).map(musU),
          ...DK.map((k) => `deco/${k}.jpg`),
          'lib/peerjs.min.js',
          'lib/qrcode.js',
        ]) {
          // la séance passe avant
          while (!$('prep').hidden || !$('play').hidden) await new Promise((r) => setTimeout(r, 1500));
          try {
            await (await fetch(u)).arrayBuffer();
          } catch {}
        }
      }, 1500);
    })
    .catch(() => {});
/* mise à jour : prévenir quand une version plus récente est en ligne, jamais pendant une séance ou dans une salle */
let vuA = 0;
async function nouveau() {
  if (!base() || !$('play').hidden || G || !$('maj').hidden || Date.now() - vuA < 60000) return;
  vuA = Date.now();
  try {
    const t = await (await fetch('sw.js', { cache: 'no-store' })).text();
    if (+(/avectoi-(\d+)/.exec(t)?.[1] || 0) <= VERSION) return;
  } catch {
    return;
  }
  $('maj').innerHTML = '<b>Une nouvelle version est disponible</b><button id="majb">Mettre à jour</button>';
  $('maj').hidden = false;
  $('majb').onclick = async () => {
    $('majb').textContent = 'Un instant…';
    try {
      const page = await (await fetch('./', { cache: 'reload' })).text();
      await Promise.all(
        [...page.matchAll(/(?:src|href)="((?:js|css)\/[^"]+)"/g)].map((m) => fetch(m[1], { cache: 'reload' })),
      );
      await (await navigator.serviceWorker?.getRegistration())?.update();
    } catch {}
    location.reload();
  };
}
setTimeout(nouveau, 3000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) nouveau();
});
window.__t = {
  get Q() {
    return Q;
  },
  EX,
  start,
  PR,
  vids,
  BK,
  get I() {
    return I;
  },
  get ready() {
    return ready;
  },
  get el() {
    return el;
  },
  get run() {
    return run;
  },
  get G() {
    return G;
  },
};
