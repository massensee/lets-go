/* ---------- déroulé d'une séance ---------- */
let G = null,
  tmp = 1,
  tot = 0,
  P,
  Q,
  I,
  el,
  cnt,
  run = false,
  last = 0,
  lock,
  raf,
  said,
  reps,
  act;
async function awake() {
  try {
    lock = await navigator.wakeLock?.request('screen');
  } catch {}
}
function start(p, rx) {
  p = at(p);
  try {
    if (navigator.audioSession) navigator.audioSession.type = G ? 'play-and-record' : 'playback';
  } catch {}
  clearTimeout(pt);
  ds = rx?.d?.length ? rx.d : pickD();
  tmp = rx ? rx.tp : TP[S.tempo][1];
  try {
    ctx().resume();
  } catch {}
  bank(vox());
  vids.forEach((v) => v.play().catch(() => {}));
  P = p;
  Q = rx ? rx.q : [];
  if (!rx)
    for (let x = 0; x < p.x; x++)
      p.l.forEach(([id, n, kg], i) => {
        Q.push({ k: 'rest', s: Q.length ? p.r : 12, first: !Q.length, id });
        Q.push({ k: 'work', id, n: amt(id, n, p.own), kg: kg || 0, x });
      });
  $('bar').innerHTML = Q.filter((q) => q.k === 'work')
    .map(() => '<i></i>')
    .join('');
  $('play').hidden = false;
  document.body.style.overflow = 'hidden';
  reps = 0;
  act = 0;
  tot = 0;
  I = -1;
  run = true;
  $('pause').textContent = 'Pause';
  awake();
  if (!enG()) p.l.forEach(([id]) => clip(id));
  GR.sl?.forEach((q) => q.v.play().catch(() => {}));
  next();
  last = performance.now();
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(tick);
  if (G) {
    roomTo('play');
    if (G.host) {
      G.on = 1;
      cast(goMsg());
    }
  }
}
const unit = (q) => (EX[q.id].time ? `${q.n} secondes` : `${q.n} fois`);
function next(d = 1) {
  I += d;
  if (enG() && Q[I + 2]) gens().forEach((q, i) => clip(`${Q[I + 2].id}_${PL[i][0]}`, 'groupe/' + q.a));
  el = 0;
  cnt = 0;
  said = {};
  if (I >= Q.length) return finish();
  const q = Q[I],
    e = EX[q.id],
    w = q.k === 'rest' ? Q[I + 1] : q;
  $('pn').textContent = e.n;
  $('pc').textContent = e.c;
  $('play').classList.toggle('rest', q.k === 'rest');
  $('nx').textContent = q.k === 'rest' ? (q.first ? 'Premier mouvement' : 'Mouvement suivant') : 'À toi !';
  [...$('bar').children].forEach((b, i) => b.style.setProperty('--p', i < Math.floor(I / 2) ? '100%' : '0%'));
  const kg = w.kg ? `, ${String(w.kg).replace('.', ',')} kilos` : '';
  if (q.k === 'rest') {
    $('of').textContent =
      (q.first ? 'Prépare-toi : ' : 'Repos, puis ') + unit(w) + (w.kg ? ` à ${String(w.kg).replace('.', ',')} kg` : '');
    $('n').textContent = Math.ceil(q.s);
    if (q.first) {
      const go = () => {
        if (I === 0 && el < 3)
          show(
            'Installe-toi, je suis là.',
            `Salut${nm() ? ' ' + nm() : ''} ! On commence par : ${e.n}, ${unit(w)}${kg}. ${e.c}`,
            ['b_' + q.id, ...amtI(w), 'c_' + q.id],
            'c',
          );
      };
      $('say').textContent = 'Installe-toi, je suis là.';
      const p = bank(vox());
      p ? p.then(go) : go();
    } else {
      const [b, bi] = pk('done'),
        [r, ri] = pk('rest');
      show(
        `${b} ${r}`,
        `${b.replace(' !', nm() && Math.random() < 0.4 ? ' ' + nm() + ' !' : ' !')} ${r} Ensuite : ${e.n}, ${unit(w)}${kg}.`,
        dur1([bi, ri, 'nx', 'x_' + q.id, ...amtI(w)]) < q.s - 4
          ? [bi, ri, 'nx', 'x_' + q.id, ...amtI(w)]
          : dur1([bi, 'x_' + q.id, ...amtI(w)]) < q.s - 3.5
            ? [bi, 'x_' + q.id, ...amtI(w)]
            : [bi, 'x_' + q.id],
      );
    }
  } else {
    beep(880, 0.25, 0.22);
    $('n').textContent = e.time ? q.n : 0;
    $('of').textContent =
      (e.time ? 'secondes' : `sur ${q.n}`) +
      (q.kg ? ` · ${String(q.kg).replace('.', ',')} kg` : '') +
      (P.x > 1 ? ` · tour ${q.x + 1} sur ${P.x}` : '');
    const [g, gi] = pk('go');
    show(g, g, [gi]);
    if (!e.time) el = -Math.max(0, Math.min(2.6, dur1([gi]) + 0.1 - (e.t * tmp) / 2));
  }
  film(q.id);
  ambiance();
}
function tick(now) {
  raf = requestAnimationFrame(tick);
  let dt = (now - last) / 1000;
  last = now;
  if (!run) return;
  dt = Math.min(dt, 0.5);
  el += dt;
  tot += dt;
  const q = Q[I],
    e = EX[q.id];
  let ph;
  if (q.k === 'rest') {
    const l = q.s - el,
      c = Math.max(0, Math.ceil(l));
    if ($('n').textContent != c) $('n').textContent = c;
    if (c <= 3 && c > 0 && !said[c] && q.s > 4) {
      said[c] = 1;
      beep(520);
      show(String(c), String(c), ['n' + c], 'n');
    }
    draw(q.id, el / e.t, e.t);
    if (l <= 0) next();
    return;
  }
  act += dt;
  const T = e.t * (e.time ? 1 : tmp);
  ph = Math.max(0, el / T);
  draw(q.id, ph, T);
  const b = $('bar').children[(I - 1) / 2];
  if (e.time) {
    const l = q.n - el,
      c = Math.max(0, Math.ceil(l));
    b.style.setProperty('--p', cl((el / q.n) * 100, 0, 100) + '%');
    if ($('n').textContent != c) {
      $('n').textContent = c;
      if (c === Math.round(q.n / 2) && q.n >= 15) {
        const [m, i] = pk('time');
        show(`Encore ${c} secondes. ${m}`, undefined, ['e' + c, i]);
      } else if (c === 10 && q.n > 24) show('Plus que dix secondes !', undefined, ['dix']);
      else if (c <= 3 && c > 0) {
        beep(520);
        show(String(c), String(c), ['n' + c], 'n');
      }
    }
    if (l <= 0) next();
    return;
  }
  const k = Math.min(q.n, Math.floor(ph + 0.5));
  b.style.setProperty('--p', cl((ph / q.n) * 100, 0, 100) + '%');
  if (k > cnt) {
    cnt = k;
    reps++;
    $('n').textContent = k;
    beep(k === q.n ? 880 : 600, 0.06, 0.1);
    const left = q.n - k,
      h = Math.floor(q.n / 2),
      lg = T > 2.4;
    let m = '',
      mi;
    if (left === 0);
    else if (left === 3 && q.n > 5) [m, mi] = pk('last', T - 0.05, ['n' + k]);
    else if (k === h && q.n > 7 && left !== 2 && left !== 1) [m, mi] = pk('half', T - 0.05, ['n' + k]);
    else if (lg && left > 4 && k > 1 && Math.random() < 0.34) [m, mi] = pk('mid', T - 0.05, ['n' + k]);
    if (m) $('say').textContent = m;
    else if (left < 3) $('say').textContent = left ? '' : 'Et voilà !';
    talk(m ? `${k}, ${low(m)}` : left === 0 ? `${k} !` : String(k), m ? ['n' + k, mi] : ['n' + k], 'n');
  }
  if (ph >= q.n) next();
}
function pause(v = !run) {
  run = v;
  $('pause').textContent = run ? 'Pause' : 'Reprendre';
  ambiance();
  if (!run) {
    hush();
    vids.forEach((v) => v.pause());
    GR.sl?.forEach((q) => q.v.pause());
    $('say').textContent = "Prends ton temps, je t'attends.";
  } else {
    last = performance.now();
    awake();
    show('On reprend !', undefined, ['back'], 'c');
  }
}
function stop(garde) {
  run = false;
  music('');
  $('amb').hidden = true;
  cancelAnimationFrame(raf);
  if (garde !== 1) hush();
  vids.forEach((v) => v.pause());
  GR.sl?.forEach((q) => q.v.pause());
  try {
    lock?.release();
  } catch {}
  $('play').hidden = true;
  document.body.style.overflow = '';
}
const seg = (id, l, v) =>
  `<div class="seg" id="${id}">${l.map((n, i) => `<button data-i="${i}" aria-pressed="${i === v}">${n}</button>`).join('')}</div>`;
const day = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function finish() {
  if (G) G.on = 0;
  const p = P,
    t = Math.max(1, Math.round(tot / 60));
  stop(1);
  if (act < 40) {
    G ? lobby() : home();
    return;
  }
  S.hist.unshift({ d: day(), n: p.n, m: t, r: reps });
  S.hist = S.hist.slice(0, 400);
  save();
  const w = weekN(),
    g = S.goal,
    [m, mi] = pk('end');
  talk(m + (w >= g ? ' Objectif de la semaine atteint !' : ''), [mi, ...(w >= g ? ['goal'] : [])]);
  const msg = `J'ai fini ma séance « ${p.n} » avec l'appli Let's go : ${t} min, ${reps} répétitions. À ton tour !${base() ? ' ' + base() : ''}`;
  $('end').innerHTML =
    `<div><div class="fig">${pic('etire')}</div><h1>Bravo${nm() ? ' ' + esc(nm()) : ''} !</h1><p>${esc(m)}</p><p><b>${t} min</b>, <b>${reps} répétitions</b>, ${w >= g ? `objectif de la semaine atteint (${w} sur ${g})` : `${w} séance${w > 1 ? 's' : ''} sur ${g} cette semaine`}</p><div class="btns"><a target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">Défier quelqu'un sur WhatsApp</a><button id="ok">Terminer</button></div></div>`;
  $('end').hidden = false;
  $('ok').onclick = () => {
    $('end').hidden = true;
    hush();
    G ? lobby() : home();
  };
  $('ok').focus();
}
// en salle, une invitée demande à l'hôte, qui agit pour tout le monde
const CT = {
  pause: () => pause(),
  skip: () => {
    if (!run) pause(true);
    hush();
    next();
  },
  prev: () => {
    if (!run) pause(true);
    hush();
    const q = Q[I];
    if (q.k === 'work' || I === 0) next(0);
    else next(-1);
  },
};
const act1 = (c) => {
  if ($('play').hidden) return;
  CT[c]();
  if (G?.host && !$('play').hidden) cast(stMsg(1));
};
for (const c in CT) $(c).onclick = () => (G && !G.host && G.hc?.open ? G.hc.send({ t: 'cmd', c }) : act1(c));
$('pv').onclick = openA;
$('quit').onclick = () => {
  if ($('quit').dataset.c) {
    stop();
    if (G?.host) {
      G.on = 0;
      cast({ t: 'stop' });
      lobby();
    } else {
      leave();
      home();
    }
    $('quit').dataset.c = '';
    $('quit').textContent = 'Quitter';
  } else {
    $('quit').dataset.c = 1;
    $('quit').textContent = 'Vraiment ?';
    setTimeout(() => {
      $('quit').dataset.c = '';
      $('quit').textContent = 'Quitter';
    }, 3000);
  }
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden && run && !$('play').hidden) {
    pause(false);
    if (G?.host) cast(stMsg(1));
  }
});
addEventListener('keydown', (e) => {
  if ($('play').hidden || e.target.tagName === 'BUTTON') return;
  if (e.code === 'Space') {
    e.preventDefault();
    $('pause').click();
  }
});
