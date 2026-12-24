home();
installer();
// appli installée : un téléphone reste debout, une tablette tourne librement
if (Math.min(screen.width, screen.height) < 600)
  try {
    screen.orientation?.lock?.('portrait').catch(() => {});
  } catch {}
const joinH = () => {
  const r = rdvLu(location.hash);
  if (r) {
    try {
      history.replaceState(null, '', location.pathname);
    } catch {}
    if (!G && $('play').hidden) rdvEcran(r, 1);
    return;
  }
  const m = /^#r-([a-z0-9]{12})$/.exec(location.hash);
  if (m) {
    try {
      history.replaceState(null, '', location.pathname);
    } catch {}
    if (!G) salle('', m[1]);
  }
};
joinH();
addEventListener('hashchange', joinH);
{
  const p = dec(location.hash.slice(1));
  if (p) {
    S.mine.some((m) => enc(m) === enc(p)) || (S.mine.push(p), save());
    home();
    detail(
      p,
      S.mine.findIndex((m) => enc(m) === enc(p)),
    );
    try {
      history.replaceState(null, '', location.pathname);
    } catch {}
  }
}
/* coach vivant à l'accueil */
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let HC, hv;
async function hero() {
  const w = who();
  if (hero.w === w) return;
  hero.w = w;
  const u = await clip('squat', w);
  if (hero.w !== w) return;
  HC = HC || cutout();
  if (!u || !HC.ok) {
    $('hero').innerHTML = man(EX.squat, 1, 0, { wide: 80 });
    return;
  }
  if (!hv) {
    hv = document.createElement('video');
    hv.muted = hv.loop = hv.playsInline = true;
    hv.setAttribute('playsinline', '');
    hv.style.cssText = 'position:absolute;width:2px;height:2px;opacity:.01';
    $('hero').replaceChildren(HC.c, hv);
    const f = () => {
      requestAnimationFrame(f);
      if ($('play').hidden && $('end').hidden && scrollY < 440) HC.draw(hv);
    };
    f();
  }
  hv.src = u;
  if (calm) {
    hv.currentTime = 1.4;
  } else
    hv.play().catch(() => {
      hv.currentTime = 1.4;
    });
}
hero();
if (base() && 'serviceWorker' in navigator)
  navigator.serviceWorker
    .register('sw.js')
    .then(async () => {
      await navigator.serviceWorker.ready;
      if (navigator.connection?.saveData) return;
      setTimeout(async () => {
        const w = who();
        for (const u of [
          'lib/peerjs.min.js',
          'lib/qrcode.js',
          `voix/${SPOT.includes(vox()) ? vox() : 'lila'}.mp3?v=7`,
          `voix/${SPOT.includes(vox()) ? vox() : 'lila'}.json?v=7`,
          ...DK.map((k) => `deco/${k}.jpg`),
          ...Object.keys(MU).map((k) => `musique/${k}.mp3`),
          ...KS.flatMap((k) => [`coach/${w}/${k}.jpg?v=5`, `coach/${w}/${k}.mp4?v=5`]),
        ])
          try {
            await (await fetch(u)).arrayBuffer();
          } catch {}
      }, 4000);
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
