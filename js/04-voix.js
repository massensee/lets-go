/* ---------- voix : enregistrées (voix/*.mp3 + minutage) ---------- */
const VX = { lila: 'Lila, voix de femme', sami: "Sami, voix d'homme", off: 'Sans voix, juste les bips' },
  SPOT = ['lila', 'sami'];
if (!VX[S.vox]) S.vox = S.voice === false ? 'off' : '';
const vox = () => S.vox || (S.coach === 'sami' ? 'sami' : 'lila');
// un fichier demandé en avance n'est téléchargé qu'une fois
const OCT = {},
  oct = (u) =>
    OCT[u] ||
    (OCT[u] = fetch(u)
      .then((r) => {
        if (!r.ok) throw 0;
        return r.arrayBuffer();
      })
      .catch((e) => {
        delete OCT[u];
        throw e;
      })),
  voixU = (v) => `voix/${v}.mp3?v=9`;
const BK = {};
let src = [],
  AC;
function bank(v) {
  if (SPOT.includes(v) && !BK[v]) {
    BK[v] = {};
    BK[v].p = Promise.all([
      oct(voixU(v)).then((b) => {
        delete OCT[voixU(v)];
        return ctx().decodeAudioData(b);
      }),
      fetch(`voix/${v}.json?v=9`).then((r) => r.json()),
    ])
      .then(([b, i]) => {
        BK[v].b = b;
        BK[v].i = i;
      })
      .catch(() => {
        delete BK[v];
      });
  }
  return BK[v]?.p;
}
const ctx = () => AC || (AC = new (window.AudioContext || window.webkitAudioContext)());
let busy = 0;
function hush() {
  src.forEach((x) => {
    try {
      x.stop();
    } catch {}
  });
  src = [];
  busy = 0;
}
const gapI = (i) => (/^[nd]\d/.test(i) ? 0.06 : 0.16),
  dur1 = (ids) => {
    const k = BK[vox()];
    return k?.i ? ids.reduce((a, i) => a + (k.i[i] ? k.i[i][1] + gapI(i) : 0), 0) : 0;
  };
function talk(t, ids = [], mode = 'q') {
  const v = vox();
  if (v === 'off' || G?.repos) return;
  if (mode === 'c') hush();
  const k = BK[v];
  if (k?.b) {
    const now = ctx().currentTime;
    if (mode === 'n' && busy > now + 0.03) return;
    let at = Math.max(now + 0.02, busy + 0.04);
    src = src.filter((o) => o.end > now);
    for (const i of ids) {
      const c = k.i[i];
      if (!c) continue;
      const o = AC.createBufferSource();
      o.buffer = k.b;
      o.connect(AC.destination);
      o.start(at, Math.max(0, c[0] - 0.02), c[1] + 0.1);
      o.end = at + c[1] + 0.1;
      at += c[1] + gapI(i);
      src.push(o);
    }
    busy = at;
    duck(at);
    return;
  }
}
