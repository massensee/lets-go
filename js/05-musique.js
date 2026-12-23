/* ---------- musique : boucles originales (musique/*.mp3) ou fichiers de la personne ---------- */
const MU = {
  energie: ['Énergie', 60.9524],
  soleil: ['Soleil', 55.3846],
  funk: ['Funk', 51.4286],
  zen: ['Zen', 53.3333],
};
let mg,
  mb = {},
  mn,
  mk = '',
  mine_ = [],
  au,
  ai = 0,
  dk = 0;
const mgain = () => {
  if (!mg) {
    mg = ctx().createGain();
    mg.gain.value = 0;
    mg.connect(AC.destination);
  }
  return mg;
};
const lvl = () => (S.mus === 'off' ? 0 : S.vol * S.vol * 1.1);
function duck(end) {
  if (!mg || !mk) return;
  dk = Math.max(dk, end);
  const g = mg.gain,
    t = AC.currentTime;
  g.cancelScheduledValues(t);
  g.setTargetAtTime(lvl() * 0.32, t, 0.05);
  g.setTargetAtTime(lvl(), dk + 0.12, 0.22);
}
function setVol() {
  if (mg) {
    mg.gain.cancelScheduledValues(0);
    mg.gain.setTargetAtTime(mk ? lvl() : 0, AC.currentTime, 0.08);
  }
}
const mbuf = (k) =>
  mb[k] ||
  (mb[k] = fetch(`musique/${k}.mp3`)
    .then((r) => {
      if (!r.ok) throw 0;
      return r.arrayBuffer();
    })
    .then((b) => ctx().decodeAudioData(b))
    .catch(() => {
      delete mb[k];
    }));
// une boucle finie s'enchaîne sans coupure : le fichier a 0,25 s de marge de chaque côté
async function music(k) {
  if (k === mk) return;
  mk = k;
  const old = mn;
  mn = null;
  if (old) {
    old.g.gain.setTargetAtTime(0, AC.currentTime, 0.35);
    setTimeout(() => {
      try {
        old.o.stop();
      } catch {}
    }, 2000);
  }
  if (au && k !== 'perso') au.pause();
  if (!k) return setVol();
  mgain();
  if (k === 'perso') {
    if (!mine_.length) return;
    if (!au) {
      au = new Audio();
      ctx().createMediaElementSource(au).connect(mg);
      au.onended = () => {
        ai++;
        nextPerso();
      };
    }
    nextPerso();
    return setVol();
  }
  const b = await mbuf(k);
  if (!b || mk !== k) return;
  const o = AC.createBufferSource(),
    g = AC.createGain();
  o.buffer = b;
  o.loop = true;
  o.loopStart = 0.25;
  o.loopEnd = 0.25 + MU[k][1];
  g.gain.value = 0;
  g.gain.setTargetAtTime(1, AC.currentTime, 0.3);
  o.connect(g).connect(mg);
  o.start(0, 0.25);
  mn = { o, g };
  setVol();
}
function nextPerso() {
  const f = mine_[ai % mine_.length];
  if (!f) return;
  if (au.src) URL.revokeObjectURL(au.src);
  au.src = URL.createObjectURL(f);
  au.play().catch(() => {});
}
const idb = (m, f) =>
  new Promise((ok, no) => {
    const q = indexedDB.open('letsgo', 1);
    q.onupgradeneeded = () => q.result.createObjectStore('mus');
    q.onerror = no;
    q.onsuccess = () => {
      const t = q.result.transaction('mus', m),
        r = f(t.objectStore('mus'));
      t.oncomplete = () => {
        ok(r.result);
        q.result.close();
      };
      t.onerror = no;
    };
  });
try {
  idb('readonly', (o) => o.get('l'))
    .then((l) => {
      if (Array.isArray(l)) mine_ = l;
    })
    .catch(() => {});
} catch {}
