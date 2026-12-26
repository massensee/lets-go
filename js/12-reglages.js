/* séance envoyée par lien */
const KS = Object.keys(EX),
  enc = (p) =>
    [
      's',
      p.x,
      p.r,
      ...p.l.map(([i, n, k]) => `${KS.indexOf(i)}x${n}x${Math.round((k || 0) * 10)}`),
      'n' + [...new TextEncoder().encode(p.n)].map((b) => b.toString(16).padStart(2, '0')).join(''),
    ].join('-');
function dec(h) {
  try {
    const a = h.split('-');
    if (a[0] !== 's') return;
    const n = a.pop().slice(1),
      p = {
        own: 1,
        x: cl(+a[1] || 1, 1, 8),
        r: cl(+a[2] || 30, 5, 300),
        n:
          new TextDecoder().decode(new Uint8Array((n.match(/../g) || []).map((x) => parseInt(x, 16)))).slice(0, 40) ||
          'Séance reçue',
        l: a
          .slice(3, 33)
          .map((s) => {
            const [i, m, k] = s.split('x').map(Number);
            return [KS[i], cl(m || 10, 1, 600), cl((k || 0) / 10, 0, 200)];
          })
          .filter((x) => x[0]),
      };
    return p.l.length ? p : 0;
  } catch {}
}
/* progrès : d'abord ce qui reste à faire, puis une comparaison avec soi-même, puis les 4 dernières semaines */
const MOTS = ['', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six'],
  dateC = (d, o = { day: 'numeric', month: 'short' }) => new Date(d + 'T12:00').toLocaleDateString('fr-FR', o);
function phraseSem() {
  const n = weekN(),
    r = S.goal - n;
  if (!S.hist.length) return ["Ta première séance t'attend", 'Six minutes suffisent pour commencer.'];
  if (r <= 0) return ['Ta semaine est gagnée !', n > S.goal ? `${n} séances, plus que ton objectif.` : 'Tu as tenu ton objectif.'];
  if (!n && r > 1) return ['Une séance, et ta semaine est lancée', `Ton objectif : ${S.goal} séances.`];
  return [`Encore ${MOTS[r]} séance${r > 1 ? 's' : ''} et ta semaine est gagnée`, ''];
}
// le dernier progrès sur une même séance ; on ne montre jamais une baisse
function mieux() {
  const l = S.hist.filter((h) => !h.p),
    lim = new Date();
  lim.setDate(lim.getDate() - 28);
  const rec = l.filter((h) => h.d >= day(lim));
  for (const h of rec) {
    const a = l.slice(l.indexOf(h) + 1).find((x) => x.n === h.n);
    if (a && a.r && h.r > a.r)
      return [`${h.n} : ${h.r - a.r} répétition${h.r - a.r > 1 ? 's' : ''} de plus`, `${h.r} le ${dateC(h.d)}, ${a.r} la fois d'avant.`];
  }
  if (l.length === 1) return ['Ta première séance est faite', "C'était la plus difficile à commencer."];
  if (rec.length > 1) return [`${rec.length} séances en 4 semaines`, 'Chaque séance compte, même la plus courte.'];
  return l.length ? ['Te revoilà !', 'Reprends doucement, sans chercher à rattraper.'] : 0;
}
// quatre semaines complètes, du lundi au dimanche, la semaine en cours en bas
function mois() {
  const f = new Set(S.hist.map((h) => h.d)),
    d0 = day(),
    lu = wk()[0],
    j = [...Array(28)].map((_, i) => {
      const x = new Date(lu);
      x.setDate(lu.getDate() - 21 + i);
      return x;
    }),
    n = j.filter((x) => f.has(day(x))).length;
  return `<div class="mois" role="img" aria-label="${n} jour${n > 1 ? 's' : ''} de sport sur les 4 dernières semaines">${[...'LMMJVSD'].map((x) => `<b>${x}</b>`).join('')}${j
    .map((x) => {
      const k = day(x);
      return `<i class="${f.has(k) ? 'fait ' : ''}${k === d0 ? 'now ' : k > d0 ? 'apres' : ''}">${x.getDate()}</i>`;
    })
    .join('')}</div>`;
}
function progress() {
  const ns = S.hist.filter((h) => !h.p).length,
    tm = S.hist.reduce((a, h) => a + h.m, 0),
    tr = S.hist.reduce((a, h) => a + h.r, 0),
    n = weekN(),
    [t, d] = phraseSem(),
    m = mieux();
  $('progres').innerHTML =
    `<div class="tabl"><div class="pave gag"><h1>${t}</h1><div class="cases" role="img" aria-label="${n} séance${n > 1 ? 's' : ''} sur ${S.goal} cette semaine">${[...Array(S.goal)].map((_, i) => (i < n ? '<i class="fait"><svg viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg></i>' : `<i>${i + 1}</i>`)).join('')}</div>${d ? `<p>${d}</p>` : ''}${S.hist.length ? '' : '<button class="go" id="pr1">Voir ma séance</button>'}</div>
${S.hist.length ? `<div class="pave">${m ? `<div class="mieux"><b>${esc(m[0])}</b><p>${m[1]}</p></div>` : ''}<div class="nums"><div><b>${ns}</b>séance${ns > 1 ? 's' : ''}</div><div><b>${tm}</b>minute${tm > 1 ? 's' : ''}</div><div><b>${tr}</b>répétition${tr > 1 ? 's' : ''}</div></div></div>` : cote()}
<div class="pave"><h2>Mes 4 dernières semaines</h2>${mois()}</div>${
      S.hist.length
        ? `<div class="pave"><h2>Dernières séances</h2>${S.hist
            .slice(0, 30)
            .map(
              (h) =>
                `<div class="log"><b>${esc(h.n)}</b><span class="dim">${dateC(h.d, { weekday: 'short', day: 'numeric', month: 'short' })}, ${h.m} min${h.p ? ', arrêtée avant la fin' : ''}</span></div>`,
            )
            .join('')}</div>`
        : ''
    }</div>`;
  if ($('pr1')) $('pr1').onclick = () => (go('seances'), scrollTo(0, 0));
}
/* marche à suivre en images, quand le téléphone n'autorise pas le bouton « Installer » */
const IC = {
  partage: '<path d="M12 15V3m0 0L8 7m4-4 4 4M7 10H5v11h14V10h-2"/>',
  plus: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8m-4-4h8"/>',
  points: '<path d="M12 5v.01M12 12v.01M12 19v.01"/>',
  monde: '<circle cx="12" cy="12" r="9"/><path d="m15 9-2 4-4 2 2-4z"/>',
  ok: '<path d="m5 12 5 5 9-10"/>',
};
function aideInst() {
  const u = navigator.userAgent,
    ios = /iphone|ipad|ipod/i.test(u) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1),
    // page ouverte à l'intérieur d'une autre appli : l'installation y est impossible
    dans =
      /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Messenger|Snapchat|TikTok|; wv\)/i.test(u) || (ios && !/safari/i.test(u)),
    autre = ios && /crios|fxios|edgios|gsa/i.test(u),
    // Firefox et Samsung Internet n'ont pas le même menu : le plus simple est de passer par Chrome
    ailleurs = !ios && /firefox|samsungbrowser|opr\//i.test(u),
    pc = !ios && !/android/i.test(u),
    L = [
      ...(dans || autre || ailleurs
        ? [['monde', `Copie le lien, puis ouvre-le dans <b>${ios ? 'Safari' : 'Chrome'}</b>.`]]
        : []),
      ...(ios
        ? [
            ['partage', 'Touche <b>Partager</b>. Tu ne le vois pas ? Il est dans le menu <b>•••</b>.'],
            ['plus', "Descends, puis touche <b>Sur l'écran d'accueil</b>."],
            ['ok', 'Touche <b>Ajouter</b>. Le logo est sur ton écran.'],
          ]
        : pc
          ? [
              ['plus', "Dans Chrome ou Edge, clique sur l'icône d'installation à droite de l'adresse."],
              ['points', 'Tu ne la vois pas ? Ouvre le menu du navigateur et cherche <b>Installer</b>.'],
              ['ok', "Valide. L'application est sur ton ordinateur."],
            ]
          : [
              ['points', 'Touche le menu <b>⋮</b> de Chrome, en haut à droite.'],
              ['plus', "Touche <b>Installer l'application</b> ou <b>Ajouter à l'écran d'accueil</b>."],
              ['ok', 'Valide. Le logo est sur ton écran.'],
            ]),
    ];
  $('aide').firstElementChild.innerHTML =
    `<h2>Installer Let's go</h2><ol class="pas">${L.map(([i, t]) => `<li><svg viewBox="0 0 24 24" aria-hidden="true">${IC[i]}</svg><span>${t}</span></li>`).join('')}</ol>${ios || pc ? '' : '<p class="dim"><small>Tu viens de WhatsApp et tu ne trouves pas ? Touche ⋮, puis « Ouvrir dans Chrome ».</small></p>'}<div class="btns"><button class="go" id="aiok">J'ai compris</button><button class="alt" id="aicp">Copier le lien</button></div>`;
  $('aide').hidden = false;
  $('aiok').focus();
  $('aiok').onclick = () => ($('aide').hidden = true);
  $('aicp').onclick = async () => {
    // garder la salle ou la séance dans le lien, sinon on arrive sur l'accueil
    const l = base() + (insLien || '');
    try {
      await navigator.clipboard.writeText(l);
      $('aicp').textContent = 'Lien copié';
    } catch {
      $('aicp').textContent = l;
    }
  };
}
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') $('aide').hidden = true;
});
$('aide').onclick = (e) => {
  if (e.target === $('aide')) $('aide').hidden = true;
};
/* mentions légales : le texte est dans index.html */
function fermeML() {
  if ($('ml').hidden) return;
  $('ml').hidden = true;
  $('mlb').focus({ preventScroll: true });
}
$('mlb').onclick = () => {
  $('ml').hidden = false;
  $('ml').firstElementChild.scrollTop = 0;
  $('mlf').focus({ preventScroll: true });
};
$('mlf').onclick = fermeML;
$('ml').onclick = (e) => {
  if (e.target === $('ml')) fermeML();
};
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') fermeML();
});
/* installation : bandeau tant que l'appli n'est pas installée. Il est sur l'accueil, et se déplace en bas de l'écran
 ouvert par un lien (salle, rendez-vous, séance envoyée) : beaucoup de gens découvrent l'appli par là */
const INS = $('instal');
let dip,
  insLien = null; // lien reçu, sans l'adresse du site ; null sur l'accueil
function invite(ou, lien) {
  insLien = lien;
  ou.append(INS);
  installer();
}
function inviteAccueil() {
  if (insLien === null) return;
  insLien = null;
  $('pgm').before(INS);
  installer();
}
// la fenêtre du navigateur ne peut servir qu'une fois
async function demande() {
  const d = dip;
  dip = null;
  if (!d) return aideInst();
  try {
    d.prompt();
    await d.userChoice;
  } catch {}
  installer();
  settings();
}
function installer() {
  const b = INS,
    pose = matchMedia('(display-mode:standalone)').matches || navigator.standalone,
    ios =
      /iphone|ipad|ipod/i.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1),
    tel = ios || /android/i.test(navigator.userAgent);
  b.hidden = !base() || pose || S.sansInst || !(dip || tel);
  if (b.hidden) return;
  b.innerHTML = `<img src="logo-192.png" alt="" width="52" height="52"><div><b>Installe Let's go sur ${tel ? 'ton téléphone' : 'cet ordinateur'}</b><p>${insLien === null ? "Elle s'ouvre comme une vraie appli, même sans connexion." : 'Ce sera plus simple la prochaine fois. Pour cette séance, reste sur cette page.'}</p></div><div class="ib"><button class="go" id="ioui">${dip ? 'Installer' : 'Comment faire ?'}</button><button class="alt" id="inon">Plus tard</button></div>`;
  if (!dip) $('ioui').onclick = aideInst;
  if (dip) $('ioui').onclick = demande;
  $('inon').onclick = () => {
    S.sansInst = 1;
    save();
    installer();
  };
}
addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  dip = e;
  installer();
  settings();
});
addEventListener('appinstalled', () => {
  dip = null;
  INS.hidden = true;
});
/* réglages */
const sample = async () => {
  try {
    ctx().resume();
  } catch {}
  hush();
  const v = vox();
  await bank(v);
  if (v === vox())
    talk(`Salut${nm() ? ' ' + nm() : ''} ! Un, deux, trois, tu gères, je reste avec toi.`, ['test'], 'c');
};
function settings() {
  const alone = matchMedia('(display-mode:standalone)').matches || navigator.standalone,
    ios = /iphone|ipad/i.test(navigator.userAgent);
  if (document.activeElement?.id === 'nm') return;
  $('reglages').innerHTML =
    `<h1>Réglages</h1><div class="regl">${base() && !alone ? `<div class="f"><span>Installer sur cet appareil</span>${dip ? '<button class="go" id="inst">Installer l\'application</button>' : '<button class="alt" id="insta">Comment faire ?</button>'}</div>` : ''}
<div class="f"><label for="nm">Ton prénom</label><input type="text" id="nm" maxlength="20" autocomplete="given-name" value="${esc(S.name)}"></div>
<div class="f"><span>Ton coach</span>${seg(
      'sco',
      Object.values(CO).map((c) => c.n),
      Object.keys(CO).indexOf(who()),
    )}</div><div class="f"><span>Ton niveau</span>${seg('slv', LV, S.level)}</div><div class="f"><span>Rythme du comptage</span>${seg(
      'stp',
      TP.map((l) => l[0]),
      S.tempo,
    )}</div><div class="f"><span>Objectif par semaine</span>${seg('sgo', [1, 2, 3, 4, 5, 6], S.goal - 1)}</div><div class="f"><span>Échauffement et retour au calme</span>${seg('sdo', ['Avec', 'Sans'], S.doux ? 0 : 1)}</div>
<div class="f"><span>Décor et musique</span><button class="alt" id="ra">Choisir l'ambiance</button></div>
<div class="f"><span id="vl">Voix du coach, touche pour écouter</span><div class="vox" role="group" aria-labelledby="vl">${Object.entries(
      VX,
    )
      .map(([k, n]) => `<button data-vx="${k}" aria-pressed="${k === vox()}">${n}</button>`)
      .join('')}</div></div></div>
<p class="dim"><small>Ton historique reste sur cet appareil. Dans une salle, les autres voient ton prénom et la séance en cours.</small></p>`;
  $('nm').oninput = (e) => {
    S.name = e.target.value;
    save();
  };
  $('nm').onblur = titre;
  $('ra').onclick = openA;
  if ($('insta')) $('insta').onclick = aideInst;
  const on = (id, f) =>
    ($(id).onclick = (e) => {
      const i = e.target.dataset.i;
      if (i !== undefined) {
        f(+i);
        save();
        refresh();
      }
    });
  on('sco', (i) => {
    S.coach = Object.keys(CO)[i];
    hero();
  });
  on('slv', (i) => (S.level = i));
  on('stp', (i) => (S.tempo = i));
  on('sdo', (i) => (S.doux = !i));
  on('sgo', (i) => (S.goal = i + 1));
  document.querySelector('.vox').onclick = (e) => {
    const k = e.target.dataset.vx;
    if (k) {
      S.vox = k;
      save();
      refresh();
      sample();
    }
  };
  if ($('inst')) $('inst').onclick = demande;
}
function refresh() {
  const y = scrollY;
  home();
  go('reglages');
  scrollTo(0, y);
}
