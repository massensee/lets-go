/* ---------- décors ---------- */
const DE = {
    plage: 'Plage',
    soir: 'Coucher de soleil',
    foret: 'Forêt',
    montagne: 'Montagne',
    stade: 'Stade',
    salle: 'Salle de sport',
    jaune: 'Jaune uni',
  },
  DK = Object.keys(DE).filter((k) => k !== 'jaune');
let ds = [],
  dn = '',
  di = 0;
const shuffle = (a) => {
    a = [...a];
    for (let i = a.length - 1; i; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },
  okD = (l) => (Array.isArray(l) ? l.filter((k) => Object.hasOwn(DE, k)).slice(0, 9) : []);
const pickD = () => (S.deco === 'auto' || !DE[S.deco] ? shuffle(DK) : [S.deco]);
function scene(k) {
  if (k === dn) return;
  dn = k;
  $('play').classList.toggle('sc', k !== 'jaune');
  const l = $('bg').children;
  if (k === 'jaune') {
    l[0].className = l[1].className = '';
    return;
  }
  const im = new Image(),
    f = () => {
      if (dn !== k) return;
      l[1 - di].style.backgroundImage = `url(deco/${k}.jpg)`;
      l[1 - di].className = 'on';
      l[di].className = '';
      di = 1 - di;
    };
  im.onload = f;
  im.onerror = () => {
    if (dn === k) {
      dn = '';
      scene('jaune');
    }
  };
  im.src = `deco/${k}.jpg`;
}
// le décor et la musique changent tous les trois exercices
function ambiance() {
  if (I < 0 || !Q[I]) return;
  const w = I >> 1,
    i = Math.floor(w / 3);
  scene(ds[i % ds.length] || 'jaune');
  new Image().src = `deco/${ds[(i + 1) % ds.length]}.jpg`;
  music(run ? piste(Q[I].id, i) : '');
}
// la musique d'un mouvement ; i change tous les trois mouvements
function piste(id, i) {
  const m = S.mus === 'off' ? 'off' : S.mus === 'perso' ? 'perso' : G && !G.host && G.mu ? G.mu : S.mus;
  if (m === 'off') return '';
  if (m !== 'auto' && (m in MU || m === 'perso')) return m;
  return EX[id].z ? 'zen' : ['energie', 'soleil', 'funk'][i % 3];
}
function sheet() {
  const lock = G && !G.host,
    d = lock ? G.dc || 'auto' : S.deco,
    b = (k, n, i) =>
      `<button data-d="${k}" aria-pressed="${k === d}" ${lock ? 'disabled' : ''}><i ${k in DE && k !== 'jaune' ? `style="background-image:url(deco/${k}_p.jpg)"` : ''}>${i || ''}</i>${n}</button>`;
  $('amb').firstElementChild.innerHTML =
    `<h2>Ambiance</h2><h3>Décor</h3>${lock ? '<p class="dim"><small>Dans la salle, c\'est l\'hôte qui choisit le décor, pour que tout le monde soit au même endroit.</small></p>' : ''}<div class="dec">${b('auto', 'Voyage', '↻')}${Object.entries(
      DE,
    )
      .map(([k, n]) => b(k, n))
      .join('')}</div>
<h3>Musique</h3><div class="vox">${[['auto', 'Variée'], ...Object.entries(MU).map(([k, v]) => [k, v[0]]), ['perso', mine_.length ? `Mes musiques (${mine_.length})` : 'Mes musiques'], ['off', 'Sans musique']].map(([k, n]) => `<button data-m="${k}" aria-pressed="${k === S.mus}">${n}</button>`).join('')}</div>${S.mus === 'perso' ? '<button class="alt" id="mf" style="margin-top:8px">Choisir des fichiers audio</button><p class="dim"><small>Tes fichiers restent sur ce téléphone.</small></p>' : ''}<input type="file" id="mfi" accept="audio/*" multiple hidden>
<label for="mv" style="display:block;margin-top:10px">Volume de la musique</label><input type="range" id="mv" min="0" max="1" step="0.05" value="${S.vol}">
<h3>Voix du coach</h3><div class="vox">${Object.entries(VX)
      .map(([k, n]) => `<button data-x="${k}" aria-pressed="${k === vox()}">${n.split(/,| \(/)[0]}</button>`)
      .join('')}</div><div class="btns"><button class="go" id="ok2">C'est bon</button></div>`;
  $('ok2').onclick = closeA;
  $('mv').oninput = (e) => {
    S.vol = +e.target.value;
    save();
    setVol();
  };
  if ($('mf')) $('mf').onclick = () => $('mfi').click();
  $('mfi').onchange = (e) => {
    const f = [...e.target.files]
      .filter((f) => /^audio|^video\/mp4/.test(f.type) || /\.(mp3|m4a|ogg|wav|flac|aac)$/i.test(f.name))
      .slice(0, 60);
    if (!f.length) return;
    mine_ = f;
    ai = 0;
    mk = '';
    idb('readwrite', (o) => o.put(f, 'l')).catch(() => {});
    preview();
    sheet();
  };
}
// hors séance, un court extrait permet de choisir
let pt;
function preview() {
  try {
    ctx().resume();
  } catch {}
  clearTimeout(pt);
  if (!$('play').hidden) return ambiance();
  if (S.mus === 'off') return music('');
  music(S.mus === 'auto' ? 'energie' : S.mus);
  pt = setTimeout(() => {
    if ($('play').hidden) music('');
  }, 12000);
}
function closeA() {
  $('amb').hidden = true;
  clearTimeout(pt);
  if ($('play').hidden) music('');
}
function openA() {
  sheet();
  $('amb').hidden = false;
}
$('amb').onclick = (e) => {
  if (e.target === $('amb')) return closeA();
  const b = e.target.closest('[data-d],[data-m],[data-x]');
  if (!b || b.disabled) return;
  const y = $('amb').firstElementChild.scrollTop;
  if (b.dataset.d) {
    S.deco = b.dataset.d;
    ds = pickD();
    if (!$('play').hidden) ambiance();
    if (G?.host) cast({ t: 'amb', d: ds, k: S.deco, m: S.mus });
  } else if (b.dataset.m) {
    S.mus = b.dataset.m;
    preview();
    if (G?.host) cast({ t: 'amb', d: ds, k: S.deco, m: S.mus });
  } else {
    S.vox = b.dataset.x;
    muet();
    sample();
  }
  save();
  sheet();
  $('amb').firstElementChild.scrollTop = y;
};
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !$('amb').hidden) closeA();
});
const num = (n) => (n === Math.floor(n) ? ['n' + n] : ['n' + Math.floor(n)]),
  amtI = (q) => {
    const u = EX[q.id].time,
      a = 'a' + q.n + (u ? 's' : 'f');
    // étirements : les durées aussi sont dites calmement
    if (EX[q.id].z && BK[vox()]?.i?.['z' + a]) return ['z' + a];
    return BK[vox()]?.i?.[a] ? [a] : ['n' + q.n, u ? 'sec' : 'fois'];
  };
function beep(f = 660, d = 0.09, g = 0.16) {
  if (G?.repos) return;
  try {
    const o = AC.createOscillator(),
      q = AC.createGain(),
      t = AC.currentTime;
    o.frequency.value = f;
    q.gain.setValueAtTime(g, t);
    q.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(q).connect(AC.destination);
    o.start(t);
    o.stop(t + d);
  } catch {}
}
const nm = () => S.name.trim(),
  low = (t) => t[0].toLowerCase() + t.slice(1);
const W = {
  go: [
    "Allez, c'est parti !",
    'On y va, tous ensemble !',
    "C'est à toi, vas-y !",
    'Allez, on attaque !',
    "On lâche rien, c'est parti !",
  ],
  half: ['Déjà la moitié, bravo !', 'La moitié est faite, continue !', 'Super, tu es à la moitié !'],
  mid: [
    'Oui, comme ça !',
    'Allez, respire bien !',
    'Très beau mouvement !',
    'Tu gères, continue !',
    'Garde bien le rythme !',
    "Voilà, c'est parfait !",
    'Allez, je suis avec toi !',
  ],
  last: ['Allez, encore trois !', 'Plus que trois, courage !', 'Les trois dernières, on y va !'],
  done: [
    'Bravo, super travail !',
    'Excellent, bien joué !',
    'Et voilà, magnifique !',
    'Ouais, bravo à toi !',
    "C'est fait, je suis fier de toi !",
  ],
  rest: [
    "Souffle, et bois une petite gorgée d'eau.",
    'Relâche les épaules, et respire.',
    "Récupère bien, tu l'as mérité.",
  ],
  time: ['Tiens bon, je suis là !', "Continue comme ça, c'est super !", 'Ne lâche rien, tu y es presque !'],
  // étirements : on parle doucement
  zen: ['Installe-toi doucement.', 'Prends ta position, sans forcer.'],
  doux: [
    'Souffle lentement, relâche les épaules.',
    'Respire, et laisse le muscle se détendre.',
    'Ça doit tirer un peu, jamais faire mal.',
    'Reste là, tout doucement.',
  ],
  end: [
    "Séance terminée ! Tu l'as fait, et c'est ça qui compte !",
    "C'est fini ! Quel beau travail, bravo !",
    "Terminé ! Le plus dur, c'était de commencer, et tu l'as fait !",
  ],
};
// au hasard, sans répéter la dernière, et seulement si la phrase tient dans le temps restant
const lastP = {};
const pk = (k, max = 99, pre = []) => {
  let l = W[k].map((_, i) => i).filter((i) => dur1([...pre, k + i]) <= max);
  if (l.length > 1) l = l.filter((i) => i !== lastP[k]);
  if (!l.length) return [];
  const i = pick(l);
  lastP[k] = i;
  return [W[k][i], k + i];
};
function show(t, v = t, ids = [], mode) {
  $('say').textContent = t;
  talk(v, ids, mode);
}
