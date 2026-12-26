/* ---------- le rendez-vous : jours et heure fixes, à mettre dans l'agenda du téléphone ----------
 S.rdv = { j: [2, 4], h: '18:00' }, 1 = lundi … 7 = dimanche. Lien à partager : #d-24-1800 */
const JR = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'],
  JI = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'],
  p2 = (n) => String(n).padStart(2, '0'),
  heure = (h) => h.replace(/^0/, '').replace(':00', ' h').replace(':', ' h '),
  liste = (a) => (a.length > 1 ? a.slice(0, -1).join(', ') + ' et ' + a[a.length - 1] : a[0] || ''),
  rdvTxt = (r) => (r.j.length === 7 ? 'tous les jours' : liste(r.j.map((j) => JR[j - 1]))) + ' à ' + heure(r.h);
// prochaine date du rendez-vous ; celui du jour compte encore pendant une demi-heure
function rdvDate(r) {
  const [h, m] = r.h.split(':').map(Number);
  for (let i = 0; i < 8; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    d.setHours(h, m, 0, 0);
    if (r.j.includes(((d.getDay() + 6) % 7) + 1) && d.getTime() + 18e5 > Date.now()) return d;
  }
}
const rdvLu = (h) => {
  const m = /^#d-([1-7]{1,7})-([01]\d|2[0-3])([0-5]\d)$/.exec(h);
  return m && { j: [...new Set(m[1])].map(Number).sort(), h: m[2] + ':' + m[3] };
};
function rdvCarte() {
  const r = S.rdv,
    b = $('rdv');
  if (!r) b.innerHTML = `<div><b>Prenez rendez-vous</b><p>Mêmes jours, même heure : c'est là qu'on tient.</p></div>`;
  else {
    const d = rdvDate(r),
      n = Math.round((new Date(d).setHours(12, 0, 0, 0) - new Date().setHours(12, 0, 0, 0)) / 864e5),
      q = n === 0 ? "C'est aujourd'hui" : n === 1 ? "C'est demain" : 'Prochain rendez-vous ' + JR[(d.getDay() + 6) % 7];
    b.innerHTML = `<div><b>${q} à ${heure(r.h)}</b><p>Le rendez-vous : ${rdvTxt(r)}.</p></div>`;
  }
  b.innerHTML += `<button class="alt" id="rdvb">${r ? 'Modifier' : 'Choisir les jours'}</button>`;
  $('rdvb').onclick = () => rdvEcran(S.rdv);
}
const jourA = (d) =>
    `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}T${p2(d.getHours())}${p2(d.getMinutes())}00`,
  rdvRegle = (r) => 'RRULE:FREQ=WEEKLY;BYDAY=' + r.j.map((j) => JI[j - 1]).join(',');
function rdvGoogle(r) {
  const d = rdvDate(r),
    q = new URLSearchParams({
      action: 'TEMPLATE',
      text: "Let's go, notre séance",
      dates: jourA(d) + '/' + jourA(new Date(d.getTime() + 18e5)),
      ctz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Paris',
      recur: rdvRegle(r),
      details: 'On bouge ensemble ! ' + base(),
    });
  return 'https://calendar.google.com/calendar/render?' + q;
}
const rdvIcs = (r) => {
  const d = rdvDate(r);
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Lets go//FR',
    'BEGIN:VEVENT',
    'UID:rendez-vous@lets-go',
    'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''),
    'DTSTART:' + jourA(d),
    'DTEND:' + jourA(new Date(d.getTime() + 18e5)),
    rdvRegle(r),
    "SUMMARY:Let's go\\, notre séance",
    'DESCRIPTION:On bouge ensemble ! ' + base(),
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    "DESCRIPTION:Let's go dans 15 minutes",
    'TRIGGER:-PT15M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
};
function rdvEcran(r, recu) {
  const ios =
      /iphone|ipad|ipod/i.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1),
    x = { j: [...(r?.j || [])], h: r?.h || '18:00' };
  go('edit');
  $('edit').innerHTML =
    `<h2>${recu ? 'On te propose un rendez-vous' : 'Votre rendez-vous'}</h2><p class="dim">${recu ? 'Garde-le tel quel, ou change ce qui ne te va pas.' : 'Choisis deux ou trois jours faciles à tenir, puis envoie-les aux autres.'}</p>
<div class="deux"><div><div class="f" style="margin-top:16px"><span id="rjl">Les jours</span><div class="jours" id="rj" role="group" aria-labelledby="rjl">${JR.map((n, i) => `<button data-j="${i + 1}" aria-label="${n}" aria-pressed="${x.j.includes(i + 1)}">${n.slice(0, 3)}</button>`).join('')}</div></div>
<div class="f"><label for="rh">L'heure</label><input type="time" id="rh" value="${x.h}"></div><p id="rerr" role="alert" style="font-weight:600"></p>
<div class="btns"><button class="go" id="rok">Enregistrer</button><button class="alt" id="rback">Retour</button>${S.rdv && !recu ? '<button class="alt" id="rdel">Supprimer</button>' : ''}</div></div><div><div id="rsuite"></div>${cote()}</div></div>`;
  scrollTo(0, $('edit').offsetTop - 70);
  $('rj').onclick = (e) => {
    const j = +e.target.dataset.j;
    if (!j) return;
    x.j = x.j.includes(j) ? x.j.filter((k) => k !== j) : [...x.j, j].sort();
    e.target.setAttribute('aria-pressed', x.j.includes(j));
    $('rsuite').innerHTML = '';
  };
  $('rh').oninput = () => ($('rsuite').innerHTML = '');
  $('rback').onclick = home;
  if ($('rdel'))
    $('rdel').onclick = () => {
      S.rdv = null;
      save();
      home();
    };
  $('rok').onclick = () => {
    x.h = $('rh').value.slice(0, 5);
    if (!x.j.length || !x.h)
      return ($('rerr').textContent = x.j.length ? "Choisis l'heure." : 'Choisis au moins un jour.');
    $('rerr').textContent = '';
    const avant = S.rdv && JSON.stringify(S.rdv) !== JSON.stringify(x);
    S.rdv = { j: [...x.j], h: x.h };
    save();
    rdvCarte();
    const msg = `On se retrouve sur Let's go ${rdvTxt(x)} ! Touche le lien pour le mettre dans ton agenda : ${base()}#d-${x.j.join('')}-${x.h.replace(':', '')}`,
      G1 = `<a target="_blank" rel="noopener" href="${esc(rdvGoogle(x))}">Google Agenda</a>`,
      A1 = `<button class="alt" id="rics">${ios ? "Calendrier de l'iPhone" : 'Autre agenda (fichier)'}</button>`;
    $('rsuite').innerHTML =
      `<h3>C'est noté : ${rdvTxt(x)}</h3><p>Mets-le dans ton agenda, c'est lui qui te préviendra.</p><div class="btns">${ios ? A1 + G1 : G1 + A1}</div>${avant ? '<p class="dim">Pense à supprimer l\'ancien rendez-vous de ton agenda.</p>' : ''}${base() ? `<p style="margin-top:20px">Puis préviens les autres.</p><div class="btns"><a target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">Envoyer sur WhatsApp</a></div>` : ''}`;
    $('rsuite').scrollIntoView({ block: 'center' });
    $('rics').onclick = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([rdvIcs(x)], { type: 'text/calendar;charset=utf-8' }));
      a.download = 'lets-go.ics';
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    };
  };
}
