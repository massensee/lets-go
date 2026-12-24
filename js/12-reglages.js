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
/* progrès */
function progress() {
  const ds = new Set(S.hist.map((h) => h.d)),
    d0 = day(),
    tm = S.hist.reduce((a, h) => a + h.m, 0),
    tr = S.hist.reduce((a, h) => a + h.r, 0);
  $('progres').innerHTML = `<h2>Ma semaine</h2><div class="week">${wk()
    .map(
      (d, i) =>
        `<div>${'LMMJVSD'[i]}<span class="${ds.has(day(d)) ? 'on ' : ''}${day(d) === d0 ? 'now' : ''}">${d.getDate()}</span></div>`,
    )
    .join(
      '',
    )}</div><div class="nums"><div><b>${S.hist.length}</b>séance${S.hist.length > 1 ? 's' : ''}</div><div><b>${tm}</b>minutes</div><div><b>${tr}</b>répétitions</div></div><h2>Dernières séances</h2>${
    S.hist
      .slice(0, 30)
      .map(
        (h) =>
          `<div class="log"><b>${esc(h.n)}</b><span class="dim">${new Date(h.d + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}, ${h.m} min</span></div>`,
      )
      .join('') || '<p class="dim">Ta première séance apparaîtra ici. Six minutes suffisent pour commencer.</p>'
  }`;
}
/* installation : bandeau sur l'accueil, tant que l'appli n'est pas installée */
let dip;
function installer() {
  const b = $('instal'),
    pose = matchMedia('(display-mode:standalone)').matches || navigator.standalone,
    ios =
      /iphone|ipad|ipod/i.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1),
    tel = ios || /android/i.test(navigator.userAgent);
  b.hidden = !base() || pose || S.sansInst || !(dip || tel);
  if (b.hidden) return;
  const safari = ios && !/crios|fxios|edgios|gsa/i.test(navigator.userAgent);
  b.innerHTML = `<img src="logo-192.png" alt="" width="52" height="52"><div><b>Installe Let's go sur ${tel ? 'ton téléphone' : 'cet ordinateur'}</b>${dip ? '' : `<p>${ios ? (safari ? "Touche le bouton Partager, puis « Sur l'écran d'accueil »." : "Ouvre cette page dans Safari, touche Partager, puis « Sur l'écran d'accueil ».") : "Ouvre le menu ⋮ de Chrome, puis « Ajouter à l'écran d'accueil »."}</p>`}</div><div class="ib">${dip ? '<button class="go" id="ioui">Installer</button>' : ''}<button class="alt" id="inon">Plus tard</button></div>`;
  if (dip)
    $('ioui').onclick = async () => {
      const d = dip;
      dip = null;
      d.prompt();
      try {
        await d.userChoice;
      } catch {}
      installer();
      settings();
    };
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
  $('instal').hidden = true;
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
    `<h2>Réglages</h2>${base() && !alone ? `<div class="f"><span>Installer sur ce téléphone</span>${dip ? '<button class="go" id="inst">Installer l\'application</button>' : `<p class="dim">${ios ? "Dans Safari : bouton Partager, puis « Sur l'écran d'accueil »." : "Menu ⋮ du navigateur, puis « Installer l'application » ou « Ajouter à l'écran d'accueil »."}</p>`}</div>` : ''}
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
      .join('')}</div></div>
<p class="dim"><small>Tes séances restent sur ce téléphone, personne d'autre ne les voit.<br>Voix de synthèse : Google Gemini. Coachs 3D d'après MakeHuman (CC0).<br>Appels : PeerJS (MIT). QR code : qrcode-generator (MIT). Musiques originales, sons FluidR3 (MIT).</small></p>`;
  $('nm').oninput = (e) => {
    S.name = e.target.value;
    save();
  };
  $('nm').onblur = () => {
    $('hi').textContent = nm() ? `On bouge, ${nm()} ?` : 'Tu bouges, je compte.';
  };
  $('ra').onclick = openA;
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
  if ($('inst'))
    $('inst').onclick = () => {
      dip.prompt();
      dip = null;
    };
}
function refresh() {
  const y = scrollY;
  home();
  go('reglages');
  scrollTo(0, y);
}
