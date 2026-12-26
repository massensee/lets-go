/* ---------- ménager un genou ou le dos : un mouvement plus doux remplace celui qui gêne ----------
 Pour chaque mouvement à éviter, les remplaçants par ordre de préférence. Un remplaçant ne doit jamais être
 lui-même dans la liste à éviter de la même zone. Ce n'est pas un avis médical : on conseille toujours d'arrêter si ça dure. */
const MK = ['', 'genou', 'dos'],
  MN = { genou: 'ton genou', dos: 'ton dos' },
  MEN = {
    genou: {
      squat: ['pont'],
      fente: ['pont'],
      chaise: ['planche', 'pont'],
      genoux: ['marche'],
      pompe: ['mur'],
      chien: ['planche', 'pont'],
      grimpeur: ['planche', 'ciseaux'],
      velo: ['ciseaux', 'abdo'],
      cuisse: ['ischio'],
      hanche: ['ischio'],
      enfant: ['poitrine'],
      chat: ['etire'],
      _: ['pont', 'mur', 'ciseaux', 'abdo', 'planche', 'jambes'],
      z: ['ischio', 'poitrine', 'etire'],
    },
    dos: {
      squat: ['pont'],
      abdo: ['chien'],
      velo: ['chien'],
      jambes: ['pont'],
      ciseaux: ['mur'],
      planche: ['chien'],
      grimpeur: ['genoux'],
      pompe: ['mur', 'boxe'],
      tirage: ['curl', 'cercles', 'boxe'],
      triceps: ['curl', 'cercles', 'boxe'],
      epaule: ['mur', 'cercles'],
      ischio: ['cuisse'],
      _: ['chien', 'pont', 'mur', 'fente', 'pas', 'marche'],
      z: ['cuisse', 'etire'],
    },
  };
// quantité équivalente : répétitions et secondes ne se remplacent pas une pour une
function menN(a, b, n) {
  const A = EX[a],
    B = EX[b];
  if (B.z) return B.tenu === 2 ? 40 : 30;
  const min = b === 'cercles' ? 20 : 10; // un cercle dure 2,4 s
  if (B.time) return A.time ? cl(n, min, 45) : cl(Math.round((n * 1.5) / 5) * 5, min, 40);
  const k = A.time ? cl(Math.round(n / 4) * 2, 6, 16) : cl(n, 5, 20);
  return B.alt ? k + (k % 2) : k;
}
// l'express se fait sans tapis, donc rien au sol ; la séance du haut du corps garde seulement des mouvements du haut
const remplace = (M, id, seance) =>
  seance === 'express' && !EX[id].z
    ? ['mur', 'marche']
    : [...M[id], ...(seance === 'halteres' ? [] : EX[id].z ? M.z : M._)];
// remplace dans une liste [mouvement, quantité, kilos], sans créer de doublon ; tout est pris : on retire
function menL(l, m = G ? '' : S.men, id0) {
  const M = MEN[m];
  if (!M) return l;
  const pris = new Set(l.map((x) => x[0]).filter((id) => !M[id])),
    map = {};
  return l.flatMap((x) => {
    const [id, n] = x;
    if (!M[id]) return [x];
    if (!(id in map)) {
      const c = remplace(M, id, id0).find((k) => !pris.has(k));
      map[id] = c;
      if (c) pris.add(c);
    }
    return map[id] ? [[map[id], menN(id, map[id], n)]] : [];
  });
}
const menager = (p) => {
  if (G || !MEN[S.men]) return p;
  const l = menL(p.l, S.men, p.id);
  return l.length ? { ...p, l } : p;
};
const menChoix = () =>
  `<div style="max-width:520px;margin-top:12px"><span class="dim">Quelque chose à ménager ?</span>${seg('dmen', ['Rien', 'Un genou', 'Le dos'], Math.max(0, MK.indexOf(S.men)))}${S.men ? `<p class="dim" style="margin-top:6px"><small>Mouvements choisis pour ménager ${MN[S.men]}. Ce n'est pas un avis médical : si la douleur est forte ou si elle dure, repose-toi et demande à un médecin.</small></p>` : ''}</div>`;
function menCarte() {
  $('menh').innerHTML = MN[S.men]
    ? `Tes séances ménagent ${MN[S.men]}. <button id="menx">Revenir à la normale</button>`
    : '';
  if ($('menx'))
    $('menx').onclick = () => {
      S.men = '';
      save();
      const y = scrollY;
      home();
      scrollTo(0, y);
    };
}
/* pendant la séance : bouton « J'ai mal » */
let malN = 0;
function malFin() {
  $('malx').hidden = true;
  partiel();
  stop();
  if (G) leave();
  home();
}
function malFeuille(t, p, b) {
  $('malx').firstElementChild.innerHTML =
    `<h2>${t}</h2><p>${p}</p><div class="btns">${b.map(([n, , c], i) => `<button class="${c || 'alt'}" data-b="${i}">${n}</button>`).join('')}</div><p class="dim" style="margin-top:14px"><small>L'appli ne remplace pas un avis médical. Douleur forte, dans la poitrine, vertige ou souffle coupé : arrête tout et appelle de l'aide.</small></p>`;
  $('malx').firstElementChild.onclick = (e) => {
    const i = e.target.dataset.b;
    if (i !== undefined) b[i][1]();
  };
  $('malx').hidden = false;
  $('malx').querySelector('button').focus();
}
const malRet = () => {
    $('malx').hidden = true;
    if (!run && !G) pause(true);
  },
  malPasse = () => {
    $('malx').hidden = true;
    if (!run) pause(true);
    hush();
    I = Math.floor(I / 2) * 2 + 1;
    next();
  };
/* à plusieurs : seule cette personne se repose. Le temps continue chez elle comme chez les autres, donc personne
 n'est décalé, et l'hôte au repos continue de donner le tempo. Rien n'est compté pendant ce repos. */
function repos(v) {
  if (!G || !!G.repos === v) return;
  G.repos = v;
  $('play').classList.toggle('repos', v);
  $('malx').hidden = true;
  $('mal').hidden = v;
  if (v) $('repx').hidden = G.host;
  if (G.host) cast(roster());
  else if (G.hc?.open) G.hc.send({ t: 'rep', v });
  gensRepos();
}
function malSalle() {
  repos(true);
  malFeuille(
    'Arrête-toi un moment',
    `Tu es au repos, les autres continuent. Ne force pas : si la douleur reste, arrête-toi pour aujourd'hui et demande à un médecin.${G.host ? " Garde l'appli ouverte : ton appareil donne le rythme au groupe." : ''}`,
    [
      ['Rester au repos', () => ($('malx').hidden = true), 'go'],
      ...(G.host ? [] : [['Arrêter ma séance', malFin]]),
      ['Fausse alerte, je reprends', () => repos(false)],
    ],
  );
}
$('repr').onclick = () => repos(false);
$('repx').onclick = () => malFin();
function malOuvre() {
  if ($('play').hidden) return;
  if (G) return malSalle();
  if (run) pause(false);
  if (malN > 0)
    return malFeuille(
      'Ça fait encore mal ?',
      "Alors on s'arrête là pour aujourd'hui, c'est la bonne décision. Si ça continue dans les prochains jours, demande à un médecin.",
      [
        ['Arrêter la séance', malFin, 'go'],
        ['Reprendre quand même', malRet],
      ],
    );
  malFeuille('Où as-tu mal ?', 'Je te propose un mouvement plus doux. Si la douleur continue, on arrête.', [
    ['Un genou', () => malZone('genou'), 'go'],
    ['Le dos', () => malZone('dos'), 'go'],
    ['Ailleurs, ou très mal', () => malFeuille('On arrête là', "Repose-toi. Il vaut mieux une séance de moins qu'une blessure. Si la douleur dure, demande à un médecin.", [['Arrêter la séance', malFin, 'go'], ['Juste passer ce mouvement', malPasse]])], // prettier-ignore
    ['Fausse alerte, on continue', malRet],
  ]);
}
function malZone(m) {
  malN++;
  const i = Math.floor(I / 2) * 2,
    id = Q[i + 1].id,
    works = Q.slice(i).filter((q) => q.k === 'work'),
    faits = Q.slice(0, i).filter((q) => q.k === 'work').length,
    change = !!MEN[m][id];
  // séance et étirements séparément, pour garder un remplaçant de chaque sorte
  const grp = (z) => {
      const l = works.filter((q) => (q.ph === 'calme') === z),
        ids = [...new Set(l.map((q) => q.id))],
        o = {};
      ids.forEach((k) => (o[k] = null));
      const garde = ids.filter((k) => !MEN[m][k]),
        pris = new Set(garde);
      garde.forEach((k) => (o[k] = k));
      ids
        .filter((k) => MEN[m][k])
        .forEach((k) => {
          const c = remplace(MEN[m], k, P.id).find((x) => !pris.has(x));
          if (c) pris.add((o[k] = c));
        });
      return o;
    },
    A = grp(false),
    B = grp(true),
    fin = [];
  for (let j = i; j < Q.length; j += 2) {
    const r = Q[j],
      w = Q[j + 1],
      c = (w.ph === 'calme' ? B : A)[w.id];
    if (!c) continue;
    if (c === w.id) fin.push(r, w);
    else fin.push({ ...r, id: c }, { ...w, id: c, n: menN(w.id, c, w.n), kg: 0 });
  }
  S.men = m;
  save();
  Q = [...Q.slice(0, i), ...fin];
  $('bar').innerHTML = Q.filter((q) => q.k === 'work').map(() => '<i></i>').join(''); // prettier-ignore
  fin.forEach((q) => q.k === 'work' && clip(q.id));
  // au repos, le mouvement qui a fait mal est déjà fini : on adapte la suite et on continue
  if (!change && I % 2 === 0) {
    malRet();
    show("C'est noté, j'adapte la suite.", undefined, ['adapt'], 'c');
    return;
  }
  if (!change)
    return malFeuille(
      `Ce mouvement ménage déjà ${MN[m]}`,
      "S'il te fait mal quand même, n'insiste pas. J'ai adapté la suite de la séance.",
      [
        ['Passer ce mouvement', malPasse, 'go'],
        ['Arrêter la séance', malFin],
      ],
    );
  $('malx').hidden = true;
  if (i >= Q.length) {
    I = Q.length - 1;
    if (!run) pause(true);
    return next();
  }
  if (Q[i].k === 'rest' && Q[i + 1].id !== id)
    Object.assign(Q[i], { swap: 1, first: false, s: Math.max(EX[Q[i].id].z ? 21 : 14, Q[i].s) });
  I = i - 1;
  if (!run) pause(true);
  next();
  Q[i].swap = 0;
}
$('mal').onclick = malOuvre;
$('malx').onclick = (e) => {
  if (e.target === $('malx')) malRet();
};
