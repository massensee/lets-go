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
  Q = rx ? rx.q : plan(p);
  $('bar').innerHTML = Q.filter((q) => q.k === 'work')
    .map(() => '<i></i>')
    .join('');
  $('play').hidden = false;
  document.body.style.overflow = 'hidden';
  part = null;
  reps = 0;
  malN = 0;
  act = 0;
  tot = 0;
  I = -1;
  run = true;
  $('play').classList.remove('pau', 'repos');
  $('pause').textContent = 'Pause';
  $('pause').dataset.e = 1;
  awake();
  suite(Q);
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
// le grand chiffre, et le trait du mouvement en cours (k traits, p pour cent faits)
const chiffre = (v) => {
    $('n').textContent = v;
    $('n').dataset.l = String(v).length;
  },
  trait = (p, k) => {
    const s = $('pts').style;
    s.setProperty('--p', p + '%');
    if (k !== undefined) k > 1 && k <= 20 ? s.setProperty('--k', k) : s.removeProperty('--k');
  };
const PH = { ech: 'Échauffement', calme: 'Retour au calme' };
const unit = (q) =>
  EX[q.id].tenu === 2
    ? `${Math.round(q.n / 2)} secondes de chaque côté`
    : EX[q.id].time
      ? `${q.n} secondes`
      : `${q.n} fois`;
// la consigne normale, ou la version plus facile si la personne l'a choisie (retenu pour ce mouvement)
// sans voix, la consigne reste écrite pendant l'effort (classe muet, dans seance.css)
const muet = () => $('play').classList.toggle('muet', vox() === 'off');
function consigne(id) {
  muet();
  const e = EX[id],
    f = e.f && S.fac[id];
  $('pc').textContent = $('say').dataset.pc = f ? e.f : e.c;
  $('fac').hidden = !e.f;
  $('fac').textContent = f ? 'Normal' : 'Plus facile';
  $('fac').setAttribute('aria-pressed', !!f);
}
// phrase plus facile pas encore enregistrée : on dit la consigne normale
const dit = (id) => [(EX[id].f && S.fac[id] && dur1(['f_' + id]) ? 'f_' : 'c_') + id];
$('fac').onclick = () => {
  const id = Q[I]?.id;
  if (!id) return;
  S.fac[id] = S.fac[id] ? 0 : 1;
  save();
  consigne(id);
  // au repos, le coach dit la consigne choisie ; pendant l'effort, il continue de compter
  if (Q[I].k === 'rest' && Q[I].s - el > dur1(dit(id)) + 3.5) talk('', dit(id));
};
/* préparer la séance : la voix, la première musique et le premier film doivent être là avant de commencer.
 Sinon, sur une connexion lente, la musique arrivait à la fin du premier mouvement. */
let att = 0;
async function lance(p) {
  if (G) return start(p);
  const n = ++att;
  try {
    ctx().resume();
  } catch {}
  const id = plan(at(p))[0].id,
    m = piste(id, 0),
    L = [vox() !== 'off' && bank(vox()), m in MU && mbuf(m), clip(id)].filter(Boolean);
  let fait = 0;
  L.forEach((x) =>
    Promise.resolve(x).finally(() => {
      fait++;
      const b = $('prep').querySelector('progress');
      if (b) b.value = fait;
    }),
  );
  const tout = Promise.allSettled(L).then(() => 1);
  const go = () => {
    if (n !== att) return;
    att++;
    $('prep').hidden = true;
    start(p);
  };
  if (await Promise.race([tout, new Promise((r) => setTimeout(r, 250))])) return go();
  if (n !== att) return;
  $('prep').firstElementChild.innerHTML =
    `<h2>Je prépare ta séance…</h2><p>La voix, la musique et les mouvements arrivent. C'est long seulement la première fois.</p><progress max="${L.length}" value="${fait}"></progress><div class="btns"><button class="alt" id="prgo">Commencer sans attendre</button><button class="alt" id="prno">Annuler</button></div>`;
  $('prep').hidden = false;
  $('prgo').onclick = go;
  $('prno').onclick = () => {
    att++;
    $('prep').hidden = true;
  };
  tout.then(go);
}
// les films et musiques suivants, dans l'ordre de la séance et deux à la fois
function suite(l) {
  const w = l.filter((q) => q.k === 'work'),
    T = [
      ...(enG() ? [] : [...new Set(w.map((q) => q.id))].map((id) => () => clip(id))),
      ...[...new Set(w.map((q, k) => piste(q.id, Math.floor(k / 3))))].filter((m) => m in MU).map((m) => () => mbuf(m)),
    ],
    un = async () => {
      while (T.length)
        try {
          await T.shift()();
        } catch {}
    };
  un();
  un();
}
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
  consigne(q.id);
  $('mal').hidden = !!G?.repos;
  $('play').classList.toggle('rest', q.k === 'rest');
  [...$('bar').children].forEach((b, i) => b.style.setProperty('--p', i < Math.floor(I / 2) ? '100%' : '0%'));
  const kg = w.kg ? `, ${String(w.kg).replace('.', ',')} kilos` : '',
    kgc = w.kg ? ` à ${String(w.kg).replace('.', ',')} kg` : '';
  // ce qui se passe, au-dessus du nom ; sous le nom ou le chiffre, ce qu'on compte
  $('nx').textContent =
    q.k === 'rest'
      ? `${q.first ? 'Prépare-toi' : 'Repos. Ensuite'}, ${unit(w)}${kgc}`.replace(/(\d) /g, '$1\u00a0') + '\u00a0:'
      : (PH[q.ph] || (P.x > 1 ? `Tour ${q.x + 1} sur ${P.x}` : 'À toi !')) + (w.kg ? `, ${kgc.slice(3)}` : '');
  $('of').textContent = q.k === 'rest' || e.time ? 'secondes' : `sur ${q.n}`;
  trait(q.k === 'rest' ? 100 : 0, q.k === 'rest' || e.time ? 1 : q.n);
  if (q.k === 'rest') {
    chiffre(Math.ceil(q.s));
    if (q.swap) {
      const t = 'On change, avec un mouvement plus doux.';
      show(t, `${t} ${e.n}, ${unit(w)}. ${e.c}`, ['swap', 'x_' + q.id, ...amtI(w), ...dit(q.id)], 'c');
    } else if (q.first) {
      const go = () => {
        if (I === 0 && el < 3)
          show(
            P.pgm === undefined ? 'Installe-toi, je suis là.' : PGM[(P.pgm / 3) | 0].t,
            `Salut${nm() ? ' ' + nm() : ''} ! On commence par : ${e.n}, ${unit(w)}${kg}. ${e.c}`,
            [...(P.pgm === undefined ? [] : ['pg' + ((P.pgm / 3) | 0)]), 'b_' + q.id, ...amtI(w), ...dit(q.id)],
            'c',
          );
      };
      $('say').textContent = 'Installe-toi, je suis là.';
      const p = bank(vox());
      p ? p.then(go) : go();
    } else if (e.z) {
      // étirement : on dit aussi la consigne, on ne voit pas toujours l'écran depuis le tapis
      const t = w.ph === 'calme' && Q[I - 1].ph !== 'calme' ? "Le plus dur est fait. Maintenant, on s'étire." : '';
      show(t || e.c, `${t} ${e.n}, ${unit(w)}. ${e.c}`, [
        ...(t ? ['calme'] : []),
        'x_' + q.id,
        ...amtI(w),
        ...dit(q.id),
      ]);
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
      // version plus facile choisie : on la rappelle s'il reste du temps
      if (EX[q.id].f && S.fac[q.id] && busy + dur1(dit(q.id)) < AC.currentTime + q.s - 3.5) talk('', dit(q.id));
    }
  } else {
    beep(e.z ? 520 : 880, 0.25, e.z ? 0.06 : 0.22);
    chiffre(e.time ? q.n : 0);
    // étirement : la position est déjà prise, on laisse respirer
    const [g, gi] = e.z ? [e.tenu ? 'Tiens la position et respire.' : 'Bouge lentement et respire.'] : pk('go');
    show(g, g, gi ? [gi] : []);
    if (!e.time) el = -Math.max(0, Math.min(2.6, dur1(gi ? [gi] : []) + 0.1 - (e.t * tmp) / 2));
  }
  film(q.id);
  ambiance();
}
function tick(now) {
  raf = requestAnimationFrame(tick);
  let dt = (now - last) / 1000;
  last = now;
  if (!run) return fige();
  dt = Math.min(dt, 0.5);
  el += dt;
  if (!G?.repos) tot += dt;
  const q = Q[I],
    e = EX[q.id];
  let ph;
  if (q.k === 'rest') {
    const l = q.s - el,
      c = Math.max(0, Math.ceil(l));
    if ($('n').textContent != c) chiffre(c);
    trait(cl((l / q.s) * 100, 0, 100));
    // « prends ta position » se dit juste avant le décompte, jamais une fois l'étirement commencé
    if (EX[q.id].z && !said.z && l <= 6.2) {
      said.z = 1;
      const [m, i] = pk('zen');
      show(m, m, [i]);
    }
    if (c <= 3 && c > 0 && !said[c] && q.s > 4) {
      said[c] = 1;
      beep(520, 0.09, EX[q.id].z ? 0.05 : 0.16);
      show(String(c), String(c), [(EX[q.id].z ? 'd' : 'n') + c], 'n');
    }
    draw(q.id, el / e.t, e.t);
    if (l <= 0) next();
    return;
  }
  if (!G?.repos) act += dt;
  const T = e.tenu ? q.n / e.tenu : e.t * (e.time ? 1 : tmp);
  ph = Math.max(0, el / T);
  draw(q.id, ph, T);
  const b = $('bar').children[(I - 1) / 2];
  if (e.time) {
    const l = q.n - el,
      c = Math.max(0, Math.ceil(l));
    b.style.setProperty('--p', cl((el / q.n) * 100, 0, 100) + '%');
    trait(cl((el / q.n) * 100, 0, 100));
    if ($('n').textContent != c) {
      chiffre(c);
      if (e.z && c > 3) {
        if (e.tenu === 2 && c === Math.round(q.n / 2)) show('On change de côté, doucement.', undefined, ['cote']);
        else if (c === Math.round(q.n * 0.75) || c === Math.round(q.n * 0.3)) {
          const [m, i] = pk('doux', c - 4);
          if (m) show(m, undefined, [i]);
        }
      } else if (c === Math.round(q.n / 2) && q.n >= 15) {
        const [m, i] = pk('time');
        show(`Encore ${c} secondes. ${m}`, undefined, ['e' + c, i]);
      } else if (c === 10 && q.n > 24) show('Plus que dix secondes !', undefined, ['dix']);
      else if (c <= 3 && c > 0) {
        beep(520, 0.09, EX[q.id].z ? 0.05 : 0.16);
        show(String(c), String(c), [(EX[q.id].z ? 'd' : 'n') + c], 'n');
      }
    }
    if (l <= 0) next();
    return;
  }
  const k = Math.min(q.n, Math.floor(ph + 0.5));
  b.style.setProperty('--p', cl((ph / q.n) * 100, 0, 100) + '%');
  if (k > cnt) {
    cnt = k;
    if (!G?.repos) reps++;
    chiffre(k);
    trait((k / q.n) * 100);
    tape($('n'));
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
  $('play').classList.toggle('pau', !run);
  $('pause').textContent = run ? 'Pause' : 'Reprendre';
  $('pause').dataset.e = +run;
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
  repos(false);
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
/* l'avis de fin : la prochaine fois, un cran de plus ou de moins ; au bout des crans, on propose de changer de niveau */
function avis(p) {
  const c = cle(p),
    d0 = cl(S.dos[c] | 0, -2, 2),
    lv = S.level;
  $('avis').onclick = (e) => {
    const k = e.target.dataset.k;
    if (k === undefined) return;
    const v = cl(d0 + +k, -2, 2),
      nv = lv + +k;
    S.level = lv;
    S.dos[c] = v;
    save();
    $('avis')
      .querySelectorAll('[data-k]')
      .forEach((b) => b.setAttribute('aria-pressed', b === e.target));
    const bout = +k && Math.abs(v) === 2;
    $('avr').textContent = !+k
      ? 'Parfait, on garde comme ça.'
      : bout && LV[nv]
        ? `Le niveau ${LV[nv].toLowerCase()} te conviendrait mieux.`
        : bout && v === d0
          ? k > 0
            ? "C'est déjà le maximum. Impressionnant !"
            : "C'est déjà le plus doux. Va à ton rythme, chaque répétition compte."
          : k > 0
            ? 'Compris : un peu plus la prochaine fois.'
            : 'Compris : un peu moins, et plus de repos la prochaine fois.';
    if (bout && LV[nv]) {
      const b = document.createElement('button');
      b.textContent = `Passer au niveau ${LV[nv].toLowerCase()}`;
      b.onclick = () => {
        S.level = nv;
        delete S.dos[c];
        save();
        $('avr').textContent = `C'est fait, tu es au niveau ${LV[nv].toLowerCase()}.`;
      };
      $('avr').append(b);
    }
  };
}
/* séance arrêtée avant la fin : l'effort est gardé (jour, minutes, répétitions), sans compter comme une séance entière.
 Rappelée plusieurs fois, elle met à jour la même ligne ; si la séance va au bout, finish() retire cette ligne. */
let part = null;
function partiel() {
  if (!P || $('play').hidden || act < 40) return;
  if (!part) S.hist.unshift((part = { d: day(), n: P.n, p: 1 }));
  part.m = Math.max(1, Math.round(tot / 60));
  part.r = reps;
  S.hist = S.hist.slice(0, 400);
  save();
}
function finish() {
  if (G) G.on = 0;
  // encore au repos à la fin : seul l'effort fait avant est gardé, comme une séance arrêtée
  if (G?.repos) {
    partiel();
    stop(1);
    return lobby();
  }
  const p = P,
    t = Math.max(1, Math.round(tot / 60));
  stop(1);
  if (act < 40) {
    G ? lobby() : home();
    return;
  }
  if (part) S.hist = S.hist.filter((h) => h !== part);
  part = null;
  S.hist.unshift({ d: day(), n: p.n, m: t, r: reps });
  S.hist = S.hist.slice(0, 400);
  save();
  const w = weekN(),
    g = S.goal,
    [m, mi] = pk('end'),
    pg = pgmFait(p);
  talk(m + (w >= g ? ' Objectif de la semaine atteint !' : ''), [mi, ...(pg ? [pg.v] : w >= g ? ['goal'] : [])]);
  const msg = `J'ai fini ma séance « ${p.n} » avec l'appli Let's go : ${t} min, ${reps} répétitions. À ton tour !${base() ? ' ' + base() : ''}`;
  $('end').innerHTML =
    `<div><div class="fig"></div><div class="bilan"><h1>Bravo${nm() ? ' ' + esc(nm()) : ''} !</h1><p>${esc(m)}</p><div class="nums"><div><b>${t}</b>minute${t > 1 ? 's' : ''}</div><div><b>${reps}</b>répétition${reps > 1 ? 's' : ''}</div><div><b>${w}</b>${w >= g ? 'objectif atteint' : `sur ${g} cette semaine`}</div></div>${pg ? `<p id="pgf">${pg.t}</p>` : ''}</div><div class="suite">${p.id && !p.fix && !G ? '<div id="avis"><b>C\'était comment ?</b><div><button data-k="1" aria-pressed="false">Trop facile</button><button data-k="0" aria-pressed="false">Bien</button><button data-k="-1" aria-pressed="false">Trop dur</button></div><p id="avr" role="status"></p></div>' : ''}<div class="btns"><button id="ok">Terminer</button><a target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">Défier quelqu'un sur WhatsApp</a></div></div></div>`;
  $('end').hidden = false;
  fete();
  compte($('end').querySelectorAll('.nums b'));
  if ($('avis')) avis(p);
  $('ok').onclick = () => {
    $('end').hidden = true;
    finFete();
    hush();
    G ? lobby() : home();
  };
  $('ok').focus({ preventScroll: true });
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
const CROIX = $('quit').innerHTML;
$('quit').onclick = () => {
  if ($('quit').dataset.c) {
    partiel();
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
    $('quit').innerHTML = CROIX;
    $('quit').setAttribute('aria-label', 'Quitter');
  } else {
    $('quit').dataset.c = 1;
    $('quit').textContent = 'Vraiment ?';
    $('quit').setAttribute('aria-label', 'Vraiment quitter ?');
    setTimeout(() => {
      $('quit').dataset.c = '';
      $('quit').innerHTML = CROIX;
      $('quit').setAttribute('aria-label', 'Quitter');
    }, 3000);
  }
};
document.addEventListener('visibilitychange', () => {
  // l'appli peut être fermée sans prévenir : on garde ce qui est déjà fait
  if (document.hidden) partiel();
  if (document.hidden && run && !$('play').hidden) {
    pause(false);
    if (G?.host) cast(stMsg(1));
  }
});
addEventListener('keydown', (e) => {
  if ($('play').hidden || G?.repos || e.target.tagName === 'BUTTON') return;
  if (e.code === 'Space') {
    e.preventDefault();
    $('pause').click();
  }
});
