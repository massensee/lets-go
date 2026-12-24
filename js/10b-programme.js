/* ---------- le programme de 4 semaines : 3 séances par semaine, qui montent doucement ----------
 S.prg = { n: séances faites, j: jour de la dernière }. On avance à la séance faite, pas au calendrier :
 un jour manqué ne fait rien perdre. k décale les quantités d'un cran, en plus de l'avis de fin de séance. */
const PGM = [
    { k: -1, t: 'On prend ses marques, tranquillement.', l: ['douceur', 'ventre', 'jambes'] },
    { k: 0, t: 'On trouve le rythme.', l: ['corps', 'ventre', 'jambes'] },
    { k: 1, t: "On monte d'un cran.", l: ['corps', 'abdos', 'jambes'] },
    { k: 2, t: 'La dernière ligne droite.', l: ['corps', 'abdos', 'jambes'] },
  ],
  PT = PGM.length * 3,
  ecart = (j) => Math.round((new Date(day() + 'T12:00') - new Date(j + 'T12:00')) / 864e5);
// la séance numéro i ; après dix jours d'arrêt, on reprend un cran plus bas
function pgmSeance(i = S.prg?.n || 0) {
  const w = PGM[(i / 3) | 0],
    b = PR.find((p) => p.id === w.l[i % 3]),
    pause = S.prg?.j && i === S.prg.n && ecart(S.prg.j) >= 10 ? 1 : 0;
  return { id: 'pgm', pgm: i, cal: b.id, n: b.n, d: b.d, fig: b.fig, v: b.v, k: w.k - pause };
}
// la prochaine date : les jours du rendez-vous s'il y en a un, sinon un jour de repos entre deux séances
function pgmJour() {
  const p = S.prg;
  if (!p || p.n >= PT) return;
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  let i = 0;
  const e = p.j ? ecart(p.j) : 99;
  if (S.rdv) {
    for (; i < 8; i++) {
      const x = new Date(d);
      x.setDate(d.getDate() + i);
      if (e + i > 0 && S.rdv.j.includes(((x.getDay() + 6) % 7) + 1)) break;
    }
  } else i = Math.max(0, 2 - e);
  d.setDate(d.getDate() + i);
  return { auj: i === 0, dans: i, nom: i === 1 ? 'demain' : JR[(d.getDay() + 6) % 7] };
}
// appelé en fin de séance ; renvoie la phrase à dire et à afficher
function pgmFait(p) {
  if (p.pgm === undefined || !S.prg || p.pgm !== S.prg.n) return;
  S.prg = { n: S.prg.n + 1, j: day() };
  save();
  const n = S.prg.n;
  if (n >= PT) return { v: 'pgfin', t: "<b>Programme terminé !</b> Quatre semaines, jusqu'au bout." };
  if (n % 3 === 0) return { v: 'pgsem', t: `<b>Semaine ${n / 3} terminée !</b> Plus que ${PGM.length - n / 3}.` };
  return { v: 'pgok', t: `Programme : ${n} séance${n > 1 ? 's' : ''} sur ${PT}.` };
}
const pgmPos = (i) => `Semaine ${((i / 3) | 0) + 1}, séance ${(i % 3) + 1} sur 3`;
function pgmCarte() {
  const c = $('pgm'),
    p = S.prg;
  c.toggleAttribute('data-n', !!p);
  if (!p) {
    c.innerHTML =
      '<div><b>Ton programme de 4 semaines</b><p>Trois séances par semaine, qui montent doucement. Je te dis quoi faire chaque jour.</p></div><button id="pgb">Voir le programme</button>';
  } else if (p.n >= PT) {
    c.innerHTML =
      '<div><b>Programme terminé, bravo !</b><p>Quatre semaines, jusqu\'au bout. On recommence, un peu plus fort ?</p></div><button id="pgb">Recommencer</button>';
  } else {
    const s = pgmSeance(),
      j = pgmJour();
    c.innerHTML = j.auj
      ? `<div><b>Aujourd'hui : ${esc(s.n)}</b><p>${pgmPos(p.n)}, ${dur(s)} min</p></div><div class="act"><button id="pgo">C'est parti</button><button class="second" id="pgb">Le programme</button></div>`
      : `<div><b>Aujourd'hui, repos</b><p>Ton corps se renforce aussi en se reposant. Prochaine séance ${j.nom} : ${esc(s.n)}.</p></div><div class="act"><button id="pgz">M'étirer un peu</button><button class="second" id="pgb">Le programme</button></div>`;
  }
  if ($('pgo')) $('pgo').onclick = () => detail(pgmSeance());
  if ($('pgz')) $('pgz').onclick = () => detail(PR.find((x) => x.id === 'souple'));
  $('pgb').onclick = pgmEcran;
}
function pgmEcran() {
  const p = S.prg,
    n = p ? p.n : 0,
    fini = n >= PT,
    j = pgmJour();
  go('edit');
  $('edit').innerHTML =
    `<h2>Le programme de 4 semaines</h2><p class="dim">Trois séances par semaine, avec au moins un jour de repos entre deux. Les quantités montent un peu chaque semaine. Un jour manqué ? Tu reprends où tu en étais.${S.rdv ? ` Tes jours : ${rdvTxt(S.rdv)}.` : ''}</p>
${p && !fini ? '' : `<div style="max-width:520px;margin-top:14px"><span class="dim">Ton niveau de départ</span>${seg('plv', LV, S.level)}</div>`}
${PGM.map(
  (w, k) =>
    `<h3 style="margin:22px 0 8px">Semaine ${k + 1}. ${w.t}</h3><div class="sem">${w.l
      .map((_, m) => {
        const i = k * 3 + m,
          s = pgmSeance(i),
          f = p && i < n;
        return `<button class="row${f ? ' fait' : ''}" data-s="${i}" aria-current="${!!p && i === n}"><span class="fig">${pic(s.fig)}</span><span><b>${esc(s.n)}</b><span class="dim">${f ? 'Fait' : p && i === n ? (j.auj ? "C'est pour aujourd'hui" : 'Prochaine séance, ' + j.nom) : esc(s.d)}</span></span><i>${f ? '✓' : dur(s) + ' min'}</i></button>`;
      })
      .join('')}</div>`,
).join('')}
<div class="btns"><button class="go" id="pgs">${fini ? 'Recommencer le programme' : p ? 'Faire la prochaine séance' : 'Commencer le programme'}</button><button class="alt" id="pgr">Retour</button>${p && !fini ? '<button class="alt" id="pgx">Arrêter le programme</button>' : ''}</div>`;
  scrollTo(0, $('edit').offsetTop - 70);
  $('edit').querySelectorAll('[data-s]').forEach((b) => (b.onclick = () => detail(pgmSeance(+b.dataset.s)))); // prettier-ignore
  if ($('plv'))
    $('plv').onclick = lvl_(() => {
      const y = scrollY;
      pgmEcran();
      scrollTo(0, y);
    });
  $('pgr').onclick = home;
  $('pgs').onclick = () => {
    if (!p || fini) {
      S.prg = { n: 0, j: '' };
      save();
    }
    detail(pgmSeance());
  };
  if ($('pgx'))
    $('pgx').onclick = () => {
      if ($('pgx').dataset.c) {
        S.prg = null;
        save();
        home();
      } else {
        $('pgx').dataset.c = 1;
        $('pgx').textContent = "Confirmer l'arrêt";
      }
    };
}
