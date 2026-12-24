/* ---------- l'accueil vivant : un décor selon l'heure, les 4 coachs dedans, et un peu de vie autour ----------
 Ordre de chargement : décor et image fixe, puis voix et musique (13-demarrage), puis seulement le film. */
const HV = 1,
  SCN = {
    foret: ['foret', '#2f5a2c', 'feuille'],
    montagne: ['montagne', '#5b86b8', 'pollen'],
    plage: ['plage', '#6d9fc4', 'mouette'],
    soir: ['soir', '#8a4a78', 'braise'],
    nuit: ['plage', '#101a3c', 'etoile'],
    stade: ['stade', '#6f93bd', 'confetti'],
    salle: ['salle', '#8a4b2c', 'poussiere'],
  };
const moment = (h = new Date().getHours()) => (h < 6 ? 'nuit' : h < 11 ? 'foret' : h < 17 ? 'plage' : h < 21 ? 'soir' : 'nuit'); // prettier-ignore
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let HC,
  hv,
  hs = '';
function decorAccueil(k = SCN[S.deco] ? S.deco : S.deco === 'jaune' ? 'jaune' : moment()) {
  if (k === hs) return;
  hs = k;
  const top = $('top'),
    [f, c] = SCN[k] || ['', '#ffc42e'];
  document.querySelector('meta[name=theme-color]').content = c;
  top.dataset.sc = k;
  $('end').dataset.sc = k;
  if (!f) return vie('');
  const im = new Image();
  im.onload = () => {
    if (hs !== k) return;
    const d = document.createElement('i');
    d.style.backgroundImage = `url(deco/${f}.jpg)`;
    d.className = k;
    $('ciel').append(d);
    requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('on')));
    setTimeout(() => [...$('ciel').children].forEach((x) => x !== d && x.nextSibling && x.remove()), 1300);
    $('end').style.setProperty('--ciel', `url(${new URL(im.src).href})`);
  };
  im.src = `deco/${f}.jpg`;
  vie(SCN[k][2]);
}
$('dsc').onclick = () => {
  const K = Object.keys(SCN);
  decorAccueil(K[(K.indexOf(hs) + 1) % K.length]);
};
/* feuilles, étoiles, lucioles… : un seul petit canvas, arrêté dès qu'on ne le voit plus */
let vt = '',
  VP = [],
  vf = 0;
const R1 = (a, b) => a + Math.random() * (b - a),
  VC = ['#ffc42e', '#e8412b', '#2aa79b', '#7d4fd1', '#fff'];
function ne(t, neuf) {
  const y = neuf ? R1(0, 1) : t === 'braise' || t === 'luciole' ? 1.02 : -0.03;
  if (t === 'etoile') return { t, x: R1(0, 1), y: Math.pow(Math.random(), 1.6) * 0.44, r: R1(0.5, 1.7), p: R1(0, 6.3), v: R1(0.6, 2) }; // prettier-ignore
  if (t === 'mouette') return { t, x: neuf ? R1(0, 1) : -0.1, y: R1(0.06, 0.3), r: R1(5, 10), p: R1(0, 6), vx: R1(0.018, 0.035), vy: 0 }; // prettier-ignore
  if (t === 'braise' || t === 'luciole') return { t, x: R1(0, 1), y: neuf ? R1(0.35, 1) : y, r: R1(1, 2.6), p: R1(0, 6), vx: R1(-0.01, 0.01), vy: -R1(0.012, 0.04) }; // prettier-ignore
  return { t, x: R1(0, 1), y, r: t === 'feuille' ? R1(3, 6) : t === 'confetti' ? R1(3, 5) : R1(1, 2.4), p: R1(0, 6), vx: R1(-0.02, 0.03), vy: t === 'confetti' ? R1(0.1, 0.22) : t === 'feuille' ? R1(0.03, 0.07) : R1(0.006, 0.02), c: VC[(Math.random() * 5) | 0] }; // prettier-ignore
}
function vie(t) {
  vt = t;
  const n = { feuille: 16, pollen: 34, mouette: 4, braise: 30, etoile: 110, confetti: 26, poussiere: 30 }[t] || 0;
  VP = Array.from({ length: n }, () => ne(t, 1));
  if (t === 'etoile') for (let i = 0; i < 12; i++) VP.push(ne('luciole', 1));
}
let fil = null;
function dessineVie(c, now, dt, L) {
  const w = c.clientWidth,
    h = c.clientHeight,
    g = c.getContext('2d');
  if (c.width !== w || c.height !== h) {
    c.width = w;
    c.height = h;
  }
  g.clearRect(0, 0, w, h);
  L.forEach((o, i) => {
    const s = now / 1000 + o.p;
    if (o.vx !== undefined) {
      o.x += (o.vx + Math.sin(s) * 0.008) * dt;
      o.y += o.vy * dt;
      if (o.fin) {
        if (o.y > 1.05) return;
      } else if (o.y > 1.05 || o.y < -0.06 || o.x > 1.12 || o.x < -0.12) {
        L[i] = ne(o.t);
        return;
      }
    }
    const x = o.x * w,
      y = o.y * h;
    g.globalAlpha = 1;
    if (o.t === 'etoile') {
      g.globalAlpha = 0.45 + 0.5 * Math.sin(s * o.v);
      g.fillStyle = '#fff';
      g.beginPath();
      g.arc(x, y, o.r, 0, 7);
      g.fill();
    } else if (o.t === 'mouette') {
      const a = Math.sin(s * 5) * o.r * 0.5;
      g.strokeStyle = 'rgba(70,60,90,.75)';
      g.lineWidth = 1.8;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x - o.r, y - a);
      g.quadraticCurveTo(x - o.r * 0.4, y - o.r * 0.3, x, y);
      g.quadraticCurveTo(x + o.r * 0.4, y - o.r * 0.3, x + o.r, y - a);
      g.stroke();
    } else if (o.t === 'feuille' || o.t === 'confetti') {
      g.save();
      g.translate(x, y);
      g.rotate(s * (o.t === 'confetti' ? 3 : 1.2));
      g.scale(1, Math.cos(s * 2) * 0.8 + 0.2);
      g.fillStyle = o.t === 'confetti' ? o.c : i % 3 ? '#8fc24a' : '#e2b93b';
      g.beginPath();
      o.t === 'confetti' ? g.rect(-o.r, -o.r * 0.6, o.r * 2, o.r * 1.2) : g.ellipse(0, 0, o.r, o.r * 0.45, 0, 0, 7);
      g.fill();
      g.restore();
    } else {
      const chaud = o.t === 'braise' || o.t === 'luciole',
        k = chaud ? 0.5 + 0.5 * Math.sin(s * 2.2) : 0.55,
        q = g.createRadialGradient(x, y, 0, x, y, o.r * (chaud ? 4 : 1.6));
      q.addColorStop(0, chaud ? `rgba(255,226,130,${k})` : `rgba(255,255,255,${k})`);
      q.addColorStop(1, 'rgba(255,220,120,0)');
      g.fillStyle = q;
      g.beginPath();
      g.arc(x, y, o.r * 4, 0, 7);
      g.fill();
    }
  });
  if (L === VP && vt === 'etoile') {
    // une étoile filante de temps en temps
    if (!fil && Math.random() < dt / 7) fil = { x: R1(0.1, 0.6), y: R1(0.04, 0.18), t: 0 };
    if (fil) {
      fil.t += dt * 1.5;
      const x = (fil.x + fil.t * 0.35) * w,
        y = (fil.y + fil.t * 0.12) * h,
        q = g.createLinearGradient(x - 70, y - 24, x, y);
      q.addColorStop(0, 'rgba(255,255,255,0)');
      q.addColorStop(1, `rgba(255,255,255,${Math.max(0, 1 - fil.t)})`);
      g.globalAlpha = 1;
      g.strokeStyle = q;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x - 70, y - 24);
      g.lineTo(x, y);
      g.stroke();
      if (fil.t > 1) fil = null;
    }
  }
}
/* la fin de séance : le même décor, les coachs qui bougent avec toi et des confettis */
let CF = [];
function fete() {
  const f = $('end').querySelector('.fig');
  if (HC?.ok && hv?.readyState > 1) f.replaceChildren(HC.c);
  else f.innerHTML = `<img src="coach/equipe_${who()}.webp?v=${HV}" alt="">`;
  const c = document.createElement('canvas');
  c.id = 'conf';
  $('end').prepend(c);
  CF = calm
    ? []
    : Array.from({ length: 90 }, () => ({ ...ne('confetti'), y: R1(-0.9, 0), vy: R1(0.16, 0.34), fin: 1 }));
  hv?.play().catch(() => {});
}
function finFete() {
  if (HC?.ok && hv) $('hero').append(HC.c);
  CF = [];
}
function boucle(now) {
  requestAnimationFrame(boucle);
  const fin = !$('end').hidden,
    vu = !document.hidden && $('play').hidden && (fin || scrollY < $('top').offsetHeight);
  if (!vu || now - vf < 30) return;
  const dt = Math.min(0.1, (now - vf) / 1000);
  vf = now;
  if (hv && HC.ok && HC.draw(hv)) $('hero').classList.add('vit');
  if (fin) {
    if ($('conf')) dessineVie($('conf'), now, dt, CF);
  } else {
    dessineVie($('vie'), now, calm ? 0 : dt, VP);
    // le décor glisse moins vite que les coachs : effet de profondeur
    $('ciel').style.transform = `translate3d(0,${scrollY * 0.35}px,0)`;
  }
}
async function hero() {
  const w = who();
  if (hero.w === w) return;
  hero.w = w;
  $('hero').classList.remove('vit');
  $('heroi').src = `coach/equipe_${w}.webp?v=${HV}`;
  await pret;
  let u;
  try {
    const r = await fetch(`coach/equipe_${w}.mp4?v=${HV}`);
    if (!r.ok) throw 0;
    u = URL.createObjectURL(await r.blob());
  } catch {
    if (hero.w === w) hero.w = '';
    return;
  }
  if (hero.w !== w) return;
  HC = HC || cutout(720, 500);
  if (!HC.ok) return;
  if (!hv) {
    hv = document.createElement('video');
    hv.muted = hv.loop = hv.playsInline = true;
    hv.setAttribute('playsinline', '');
    hv.style.cssText = 'position:absolute;width:2px;height:2px;opacity:.01';
    $('hero').append(HC.c, hv);
  }
  hv.src = u;
  if (calm) hv.currentTime = 1.2;
  else
    hv.play().catch(() => {
      hv.currentTime = 1.2;
    });
}
