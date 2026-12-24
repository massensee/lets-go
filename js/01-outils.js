// numéro de la version : le même que dans sw.js
const VERSION = 20;
const $ = (i) => document.getElementById(i),
  esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`),
  pick = (a) => a[(Math.random() * a.length) | 0],
  cl = (x, a, b) => Math.min(b, Math.max(a, x));
/* ---------- mémoire du téléphone ---------- */
const def = {
  name: '',
  coach: 'lila',
  level: 0,
  tempo: 1,
  voice: true,
  vname: '',
  goal: 3,
  hist: [],
  mine: [],
  deco: 'auto',
  mus: 'auto',
  vol: 0.5,
  doux: true,
  dos: {},
  rdv: null,
  men: '',
  fac: {},
  prg: null,
};
let S = { ...def };
try {
  S = { ...def, ...JSON.parse(localStorage.getItem('avectoi') || '{}') };
} catch {}
const save = () => {
  try {
    localStorage.setItem('avectoi', JSON.stringify(S));
  } catch {}
};
