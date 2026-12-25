/* ---------- écrans ---------- */
const wk = () => {
  const d = new Date();
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return [...Array(7)].map((_, i) => {
    const x = new Date(d);
    x.setDate(d.getDate() + i);
    return x;
  });
};
const weekN = () => {
  const k = wk().map(day);
  return S.hist.filter((h) => !h.p && k.includes(h.d)).length;
};
const base = () => {
  try {
    return self === top && /^https:/.test(location.href) && !/claude/.test(location.hostname)
      ? location.href.split('#')[0]
      : '';
  } catch {
    return '';
  }
};
const row = (p, i, k) =>
  `<button class="row" data-${k}="${i}"><span class="fig">${pic(p.fig || p.l[0]?.[0])}</span><span><b>${esc(p.n)}</b><span class="dim">${esc(p.d || p.l.length + ' exercices, ' + p.x + ' tour' + (p.x > 1 ? 's' : ''))}</span></span><i>${dur(p)} min</i></button>`;
function home() {
  const h = new Date().getHours(),
    n = weekN();
  $('hi').textContent = nm() ? `${h < 18 ? 'Bonjour' : 'Bonsoir'} ${nm()}, on bouge ?` : 'Tu bouges, je compte.';
  $('sub').textContent = S.hist.length
    ? n >= S.goal
      ? `Objectif de la semaine atteint : ${n} séance${n > 1 ? 's' : ''}. Le reste, c'est du bonus.`
      : `${n} séance${n > 1 ? 's' : ''} sur ${S.goal} cette semaine. Je compte avec toi.`
    : "Je te montre le mouvement, je compte à voix haute et je reste jusqu'au bout.";
  $('lvh').innerHTML = seg('hlv', LV, S.level);
  $('hlv').onclick = lvl_(() => {
    const y = scrollY;
    home();
    scrollTo(0, y);
  });
  $('progs').innerHTML = [PR.length - 1, ...PR.keys()]
    .slice(0, PR.length)
    .map((i) => row(PR[i], i, 'p'))
    .join('');
  $('mine').innerHTML =
    S.mine.map((p, i) => row(p, i, 'm')).join('') ||
    '<p class="dim">Choisis tes exercices, tes répétitions et tes charges : le coach suit ton programme.</p>';
  menCarte();
  pgmCarte();
  rdvCarte();
  progress();
  settings();
  go('seances');
}
function go(v) {
  if (v === 'seances') inviteAccueil();
  for (const s of ['seances', 'progres', 'reglages', 'edit', 'salle']) $(s).hidden = s !== v;
  document
    .querySelectorAll('nav button')
    .forEach((b) =>
      b.setAttribute(
        'aria-current',
        b.dataset.v === v || ((v === 'edit' || v === 'salle') && b.dataset.v === 'seances'),
      ),
    );
}
document.querySelectorAll('nav button').forEach((b) => (b.onclick = () => go(b.dataset.v)));
const lvl_ = (f) => (e) => {
  const i = e.target.dataset.i;
  if (i !== undefined) {
    S.level = +i;
    save();
    f();
  }
};
function detail(q, mi) {
  const p = at(q),
    s = $('edit'),
    inv = s.contains(INS);
  s.innerHTML = `<h2>${esc(p.n)}</h2><p class="dim">${dur(p)} min, ${p.x} tour${p.x > 1 ? 's' : ''}, ${p.r} s de repos</p>${q.v ? `<div style="max-width:520px;margin-top:12px">${seg('dlv', LV, S.level)}</div>` : ''}${G ? '' : menChoix()}${q.v && !q.fix && !G && S.dos[cle(q)] ? `<p id="dos">${S.dos[cle(q)] > 0 ? 'Un peu plus dur' : 'Un peu plus doux'} que d'habitude, d'après ton avis. <button id="dos0">Revenir à la normale</button></p>` : ''}<div class="list" style="margin-top:12px">${[...avant(p).map((l) => [...l, 0, 'ech']), ...p.l, ...apres(p).map((l) => [...l, 0, 'calme'])].map(([id, n, kg, ph]) => `<div class="row" style="grid-template-columns:84px 1fr"><span class="fig">${pic(id)}</span><span><b>${EX[id].n}</b><span class="dim">${ph ? PH[ph] + ', ' : ''}${amt(id, n, p.own)} ${EX[id].time ? 'secondes' : 'fois'}${kg ? ', ' + String(kg).replace('.', ',') + ' kg' : ''}</span></span></div>`).join('')}</div><div class="btns"><button class="go" id="dgo">Commencer</button><button class="alt" id="dback">Retour</button>${mi !== undefined ? `<button class="alt" id="ded">Modifier</button>${base() ? `<a id="dsh" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;min-height:44px;font-weight:600;color:inherit" href="https://wa.me/?text=${encodeURIComponent(`Je t'ai préparé une séance : « ${p.n} ». ${base()}#${enc(q)}`)}">Envoyer cette séance</a>` : ''}` : ''}</div>`;
  go('edit');
  if (!lvl_.y) scrollTo(0, $('edit').offsetTop - 70);
  if (q.v)
    $('dlv').onclick = lvl_(() => {
      lvl_.y = 1;
      detail(q);
      lvl_.y = 0;
    });
  if ($('dmen'))
    $('dmen').onclick = (e) => {
      const i = e.target.dataset.i;
      if (i === undefined) return;
      S.men = MK[i];
      save();
      const y = scrollY;
      lvl_.y = 1;
      detail(q, mi);
      lvl_.y = 0;
      scrollTo(0, y);
    };
  if ($('dos0'))
    $('dos0').onclick = () => {
      delete S.dos[cle(q)];
      save();
      detail(q);
    };
  if (inv) s.append(INS);
  $('dgo').onclick = () => lance(p);
  $('dback').onclick = home;
  if ($('ded')) $('ded').onclick = () => editor(mi);
}
$('progs').onclick = (e) => {
  const b = e.target.closest('[data-p]');
  if (b) detail(PR[b.dataset.p]);
};
$('mine').onclick = (e) => {
  const b = e.target.closest('[data-m]');
  if (b) detail(S.mine[b.dataset.m], +b.dataset.m);
};
$('quick').onclick = () => {
  // la séance du jour du programme ; sinon celle qui suit la dernière faite, sans l'express, les étirements ni les haltères
  const j = pgmJour();
  if (j?.auj) return lance(pgmSeance());
  const l = PR.filter((p) => !p.fix && p.id !== 'halteres'),
    d = S.hist.find((h) => !h.p && l.some((p) => p.n === h.n));
  lance(l[d ? (l.findIndex((p) => p.n === d.n) + 1) % l.length : 0]);
};
$('new').onclick = () => editor();
/* composer */
let D, DI;
function editor(i) {
  DI = i;
  D = i === undefined ? { n: '', own: 1, x: 3, r: 60, l: [] } : JSON.parse(JSON.stringify(S.mine[i]));
  paint();
  scrollTo(0, $('edit').offsetTop - 70);
}
function paint() {
  go('edit');
  $('edit').innerHTML =
    `<h2>${DI === undefined ? 'Composer une séance' : 'Modifier la séance'}</h2><div class="f"><label for="en">Nom de la séance</label><input type="text" id="en" maxlength="40" value="${esc(D.n)}" placeholder="Par exemple : Bras du mardi"></div>
<div class="f" style="grid-template-columns:1fr 1fr"><label for="ex">Nombre de tours</label><label for="er">Repos en secondes</label><input type="number" id="ex" min="1" max="8" value="${D.x}"><input type="number" id="er" min="5" max="300" step="5" value="${D.r}"></div>
<div id="items">${D.l.map(([id, n, kg], i) => `<div class="item"><b>${EX[id].n}</b><label>${EX[id].time ? 'Secondes' : 'Fois'}<input type="number" min="1" max="600" value="${n}" data-i="${i}" data-k="1"></label>${EX[id].kg ? `<label>Kilos<input type="number" min="0" max="200" step="0.5" value="${kg || ''}" data-i="${i}" data-k="2"></label>` : '<span></span>'}<button data-x="${i}" class="alt" style="padding:0" aria-label="Retirer ${EX[id].n}">✕</button></div>`).join('') || '<p class="dim">Ajoute tes exercices ci-dessous, dans l\'ordre.</p>'}</div>
<h3 style="margin:22px 0 10px">Ajouter un exercice</h3><div class="pick">${Object.entries(EX)
      .map(([k, e]) => `<button data-add="${k}">${e.n}</button>`)
      .join('')}</div>
<p id="err" role="alert" style="margin-top:14px;font-weight:600"></p><div class="btns"><button class="go" id="es">Enregistrer</button><button class="alt" id="eb">Annuler</button>${DI === undefined ? '' : '<button class="alt" id="ed">Supprimer</button>'}</div>`;
  $('en').oninput = (e) => (D.n = e.target.value);
  $('ex').oninput = (e) => (D.x = cl(+e.target.value || 1, 1, 8));
  $('er').oninput = (e) => (D.r = cl(+e.target.value || 5, 5, 300));
  $('items').oninput = (e) => {
    const { i, k } = e.target.dataset;
    D.l[i][k] = cl(+e.target.value || 0, k === '1' ? 1 : 0, 600);
  };
  $('items').onclick = (e) => {
    const b = e.target.closest('[data-x]');
    if (b) {
      D.l.splice(b.dataset.x, 1);
      paint();
    }
  };
  document.querySelector('.pick').onclick = (e) => {
    const k = e.target.dataset.add;
    if (k) {
      const y = scrollY;
      D.l.push([k, EX[k].tenu === 2 ? 40 : EX[k].time ? 30 : 10, 0]);
      paint();
      scrollTo(0, y + 70);
    }
  };
  $('es').onclick = () => {
    if (!D.l.length) return ($('err').textContent = 'Ajoute au moins un exercice.');
    D.n = D.n.trim() || 'Ma séance';
    DI === undefined ? S.mine.push(D) : (S.mine[DI] = D);
    save();
    home();
  };
  $('eb').onclick = home;
  if ($('ed'))
    $('ed').onclick = () => {
      if ($('ed').dataset.c) {
        S.mine.splice(DI, 1);
        save();
        home();
      } else {
        $('ed').dataset.c = 1;
        $('ed').textContent = 'Confirmer la suppression';
      }
    };
}
