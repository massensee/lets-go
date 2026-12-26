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
// sur tablette, la colonne de droite des écrans courts : les coachs dans le décor (cachée sur téléphone)
const cote = () =>
  `<div class="cote" aria-hidden="true"><img src="coach/equipe_${who()}.webp?v=1" alt="" loading="lazy"></div>`;
// la couleur dit la zone du corps, la même partout : affiches, listes, tête de page, légende
const ZONE = { soleil: 'Tout le corps', lilas: 'Jambes', menthe: 'Ventre et dos', ciel: 'Haut du corps', rose: 'Étirements' },
  TEINTE = { express: 'soleil', douceur: 'soleil', corps: 'soleil', jambes: 'lilas', abdos: 'menthe', ventre: 'menthe', halteres: 'ciel', souple: 'rose' }, // prettier-ignore
  ZEX = {
    lilas: ['squat', 'fente', 'genoux', 'pont', 'chaise'],
    menthe: ['planche', 'abdo', 'chien', 'velo', 'jambes', 'grimpeur', 'ciseaux'],
    ciel: ['mur', 'pompe', 'curl', 'epaule', 'tirage', 'triceps', 'boxe', 'cercles'],
    rose: Object.keys(EX).filter((k) => EX[k].z),
  },
  // une séance composée prend la couleur de la zone qui fait plus de la moitié de ses mouvements
  teinte = (p) =>
    TEINTE[p.pgm === undefined ? p.id : p.cal] ||
    Object.keys(ZEX).find(
      (z) => p.l?.filter(([k]) => ZEX[z].includes(k)).length > p.l?.length / 2,
    ) ||
    'soleil',
  aff = (p, i) =>
    `<button class="aff" data-p="${i}" data-t="${teinte(p)}"><b>${esc(p.n)}</b><span>${dur(p)} min</span><span>${mat(p)}</span>${pic(p.fig || p.l[0]?.[0])}</button>`;
const row = (p, i, k) =>
  `<button class="row" data-${k}="${i}"><span class="fig" data-t="${teinte(p)}">${pic(p.fig || p.l[0]?.[0])}</span><span><b>${esc(p.n)}</b><span class="dim">${esc(p.d || p.l.length + ' exercices, ' + p.x + ' tour' + (p.x > 1 ? 's' : ''))}</span></span><i>${dur(p)} min</i></button>`;
const jours7 = () => {
  const ds = new Set(S.hist.map((h) => h.d)),
    d0 = day();
  return `<div class="week">${wk()
    .map(
      (d, i) =>
        `<div>${'LMMJVSD'[i]}<span class="${ds.has(day(d)) ? 'on ' : ''}${day(d) === d0 ? 'now' : ''}">${ds.has(day(d)) ? '<svg viewBox="0 0 24 24" role="img" aria-label="fait"><path d="M5 13l4 4L19 7"/></svg>' : d.getDate()}</span></div>`,
    )
    .join('')}</div>`;
};
function semCarte(n) {
  $('sem').innerHTML = S.hist.length
    ? `<div class="semt"><b>${n >= S.goal ? 'Objectif atteint' : 'Cette semaine'}</b><span>${n} séance${n > 1 ? 's' : ''} sur ${S.goal}</span></div>${jours7()}`
    : '';
}
const titre = () =>
  ($('hi').textContent = nm()
    ? `${new Date().getHours() < 18 ? 'Bonjour' : 'Bonsoir'} ${nm()}`
    : 'Tu bouges, je compte.');
/* le matériel, calculé sur les vrais mouvements de la séance, échauffement et retour au calme compris */
const TAPIS = ['pont', 'planche', 'pompe', 'abdo', 'chien', 'velo', 'jambes', 'grimpeur', 'ciseaux', 'hanche', 'chat', 'enfant', 'poitrine'], // prettier-ignore
  mat = (q) => {
    const ids = plan(at(q)).map((z) => z.id),
      l = [
        ids.some((k) => EX[k].kg) && 'haltères',
        ids.some((k) => TAPIS.includes(k)) && 'tapis',
        ids.some((k) => k === 'mur' || k === 'chaise') && 'mur',
      ].filter(Boolean);
    return l.length ? l.join(', ').replace(/^./, (c) => c.toUpperCase()) : 'Sans matériel';
  };
const PIC = {
    t: '<path d="M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"/>',
    m: '<path d="M4 6h13a3 3 0 0 1 0 6H4zM17 12H4v6h16v-9"/>',
    r: '<path d="M4 12a8 8 0 1 0 3-6.200M4 4v5h5"/>',
  },
  info = (i, t) => `<span><svg viewBox="0 0 24 24" aria-hidden="true">${PIC[i]}</svg>${t}</span>`;
/* la carte du jour : une seule proposition, selon le programme, le repos ou ce qui est déjà fait */
function aujCarte() {
  const j = pgmJour(),
    q = suivante(),
    fait = S.hist.some((h) => h.d === day() && !h.p && h.n !== 'Étirements'),
    repos = !j?.auj && (fait || j),
    s = repos ? PR.find((p) => p.id === 'souple') : q,
    apres = j ? `Prochaine séance ${j.nom} : ${esc(pgmSeance().n)}.` : `La prochaine fois : ${esc(q.n)}.`;
  $('auj').innerHTML = repos
    ? `<div class="q">${fait ? "C'est fait pour aujourd'hui" : "Aujourd'hui, repos"}</div><h2>${fait ? 'Bravo !' : 'On récupère'}</h2><p>${apres}</p><button class="go" id="quick">M'étirer, ${dur(s)} min</button><button class="lien" id="qv">Choisir une autre séance</button>`
    : `<div class="q">${j ? `Programme, séance ${S.prg.n + 1} sur ${PT}` : S.hist.length ? 'Ta séance du jour' : 'Pour commencer'}</div><h2>${esc(s.n)}</h2>${S.hist.length ? '' : '<p>Je te montre, je compte à voix haute, tu suis.</p>'}<div class="infos">${info('t', dur(s) + ' min')}${info('m', mat(s))}</div><button class="go" id="quick">Commencer</button><button class="lien" id="qv">Voir les mouvements</button>`;
  $('quick').onclick = () => lance(s);
  $('qv').onclick = () =>
    repos ? $('choix').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }) : detail(s);
}
/* les affiches, triées par temps disponible (une minute de marge) ; le choix n'est pas gardé */
const TPS = [0, 5, 10, 15];
let tps = 0;
function affiches() {
  $('tps').innerHTML = seg('stps', TPS.map((t) => (t ? t + ' min' : 'Tout')), tps); // prettier-ignore
  $('stps').onclick = (e) => {
    if (e.target.dataset.i === undefined) return;
    tps = +e.target.dataset.i;
    affiches();
  };
  const l = [PR.length - 1, ...PR.keys()].slice(0, PR.length);
  let v = l.filter((i) => !tps || dur(PR[i]) <= TPS[tps] + 1);
  // rien d'aussi court à ce niveau : on montre la plus courte plutôt qu'une page vide
  if (!v.length) v = [l.reduce((a, b) => (dur(PR[b]) < dur(PR[a]) ? b : a))];
  $('progs').innerHTML = v.map((i) => aff(PR[i], i)).join('');
  $('leg').innerHTML = Object.entries(ZONE).map(([t, n]) => `<span data-t="${t}">${n}</span>`).join(''); // prettier-ignore
}
function home() {
  const n = weekN();
  titre();
  aujCarte();
  semCarte(n);
  $('lvh').innerHTML = seg('hlv', LV, S.level);
  $('hlv').onclick = lvl_(() => {
    const y = scrollY;
    home();
    scrollTo(0, y);
  });
  affiches();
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
  document.body.dataset.v = v;
  for (const s of ['seances', 'progres', 'reglages', 'edit', 'salle']) $(s).hidden = s !== v;
  document
    .querySelectorAll('nav button')
    .forEach((b) => b.setAttribute('aria-current', b.dataset.v === v || (v === 'edit' && b.dataset.v === 'seances')));
}
document.querySelectorAll('nav button').forEach((b) => (b.onclick = () => (go(b.dataset.v), scrollTo(0, 0))));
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
  const lig = (l, ph) =>
      l
        .map(
          ([id, n, kg]) =>
            `<div class="row"><span class="fig">${pic(id)}</span><span><b>${EX[id].n}</b><span class="dim">${amt(id, n, p.own)} ${EX[id].time ? 'secondes' : 'fois'}${kg ? ', ' + String(kg).replace('.', ',') + ' kg' : ''}</span></span></div>`,
        )
        .join(''),
    bloc = (t, l) => (l.length ? `<h3>${t}</h3><div class="list">${lig(l)}</div>` : '');
  // niveau et zone à ménager : repliés sur une ligne, ouverts si on vient d'y toucher
  const men = G ? '' : menChoix(),
    ajust =
      q.v || men
        ? `<details class="ajust" ${lvl_.y ? 'open' : ''}><summary><span>${[q.v && LV[S.level], !G && (MN[S.men] ? 'on ménage ' + MN[S.men] : 'rien à ménager')].filter(Boolean).join(', ').replace(/^./, (c) => c.toUpperCase())}</span><u>Changer</u></summary>${q.v ? `<div class="f"><span>Ton niveau</span>${seg('dlv', LV, S.level)}</div>` : ''}${men}</details>`
        : '';
  s.innerHTML = `<div class="fiche"><div class="tete" data-flip-id="aff" data-t="${teinte(q)}"><button id="dback" aria-label="Retour"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button><h2>${esc(p.n)}</h2>${pic(p.fig || q.fig || p.l[0]?.[0])}</div>
<div class="corps" data-t="${teinte(q)}"><div class="infos">${info('t', dur(p) + ' min')}${p.x > 1 ? info('r', p.x + ' tours') : ''}${info('m', mat(p).replace('Haltères', "Haltères ou bouteilles d'eau"))}</div>${ajust}${q.v && !q.fix && !G && S.dos[cle(q)] ? `<p id="dos">${S.dos[cle(q)] > 0 ? 'Un peu plus dur' : 'Un peu plus doux'} que d'habitude, d'après ton avis. <button id="dos0">Revenir à la normale</button></p>` : ''}
${bloc(PH.ech, avant(p))}${bloc(p.x > 1 ? `La séance, ${p.x} fois de suite` : 'La séance', p.l)}${bloc(PH.calme, apres(p))}
${mi !== undefined ? `<div class="btns"><button class="alt" id="ded">Modifier</button>${base() ? `<a class="alt" id="dsh" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`Je t'ai préparé une séance : « ${p.n} ». ${base()}#${enc(q)}`)}">Envoyer cette séance</a>` : ''}</div>` : ''}</div>
<div class="pied"><button class="go" id="dgo">Commencer</button></div></div>`;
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
  if (inv) s.querySelector('.corps').append(INS);
  $('dgo').onclick = () => lance(p);
  $('dback').onclick = home;
  if ($('ded')) $('ded').onclick = () => editor(mi);
}
$('progs').onclick = (e) => {
  const b = e.target.closest('[data-p]');
  if (b) ouvrir(b, () => detail(PR[b.dataset.p]));
};
$('mine').onclick = (e) => {
  const b = e.target.closest('[data-m]');
  if (b) detail(S.mine[b.dataset.m], +b.dataset.m);
};
// la séance du jour du programme ; sinon celle qui suit la dernière faite, sans l'express, les étirements ni les haltères
function suivante() {
  if (pgmJour()?.auj) return pgmSeance();
  const l = PR.filter((p) => !p.fix && p.id !== 'halteres'),
    d = S.hist.find((h) => !h.p && l.some((p) => p.n === h.n));
  return l[d ? (l.findIndex((p) => p.n === d.n) + 1) % l.length : 0];
}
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
    `<h2>${DI === undefined ? 'Composer une séance' : 'Modifier la séance'}</h2><div class="compo"><div><div class="f"><label for="en">Nom de la séance</label><input type="text" id="en" maxlength="40" value="${esc(D.n)}" placeholder="Par exemple : Bras du mardi"></div>
<div class="f" style="grid-template-columns:1fr 1fr"><label for="ex">Nombre de tours</label><label for="er">Repos en secondes</label><input type="number" id="ex" min="1" max="8" value="${D.x}"><input type="number" id="er" min="5" max="300" step="5" value="${D.r}"></div>
<div id="items">${D.l.map(([id, n, kg], i) => `<div class="item"><b>${EX[id].n}</b><label>${EX[id].time ? 'Secondes' : 'Fois'}<input type="number" min="1" max="600" value="${n}" data-i="${i}" data-k="1"></label>${EX[id].kg ? `<label>Kilos<input type="number" min="0" max="200" step="0.5" value="${kg || ''}" data-i="${i}" data-k="2"></label>` : '<span></span>'}<button data-x="${i}" class="alt" style="padding:0" aria-label="Retirer ${EX[id].n}">✕</button></div>`).join('') || '<p class="dim">Ajoute tes exercices ci-dessous, dans l\'ordre.</p>'}</div></div>
<div class="ajout"><h3>Ajouter un exercice</h3><div class="pick">${Object.entries(EX)
      .map(([k, e]) => `<button data-add="${k}">${e.n}</button>`)
      .join('')}</div></div>
<div><p id="err" role="alert" style="margin-top:14px;font-weight:600"></p><div class="btns"><button class="go" id="es">Enregistrer</button><button class="alt" id="eb">Annuler</button>${DI === undefined ? '' : '<button class="alt" id="ed">Supprimer</button>'}</div></div></div>`;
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
