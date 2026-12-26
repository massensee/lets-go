/* ---------- la salle : vidéo directe entre téléphones, l'hôte donne le tempo ----------
 PeerJS ne sert qu'à se trouver ; images et sons passent d'un téléphone à l'autre, chiffrés (WebRTC).
 RELAIS : à remplir avec un serveur TURN si certaines connexions 4G n'arrivent pas à se joindre. */
const RELAIS = [],
  MAXP = 4,
  ICE = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }, ...RELAIS];
const net = () => {
  try {
    return self === top && (base() || location.hostname === 'localhost') && !!window.RTCPeerConnection;
  } catch {
    return false;
  }
};
const clean = (t) =>
    String(t ?? '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 20) || 'Invitée',
  code = () =>
    [...crypto.getRandomValues(new Uint8Array(12))].map((b) => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
const url = () => location.href.split('#')[0] + '#r-' + G.code,
  cast = (m, but) =>
    G?.ppl.forEach((q, id) => {
      if (id !== but && q.c?.open) q.c.send(m);
    });
const goMsg = () => ({ t: 'go', n: P.n, x: P.x, q: Q, tp: tmp, d: ds, k: S.deco, m: S.mus }),
  stMsg = (j) => ({ t: 'st', I, el, run, j }),
  roster = () => ({
    t: 'list',
    // r : au repos (« J'ai mal »). La version 22 ne lit pas ce champ, sans conséquence
    l: [{ id: G.peer.id, n: clean(S.name), a: G.av, r: !!G.repos }, ...[...G.ppl].map(([id, q]) => ({ id, n: q.n, a: q.a, r: !!q.r }))], // prettier-ignore
  });
const roomEl = document.createElement('div');
roomEl.id = 'room';
roomEl.innerHTML =
  '<div id="tiles"></div><div id="rb"><button id="mic" aria-pressed="true">Micro</button><button id="camb" aria-pressed="true">Caméra</button><button id="vb">Grandes caméras</button><button id="yo">Allez !</button></div>';
const TI = new Map();
function roomTo(w) {
  $('play').classList.toggle('duo', w === 'play');
  setTimeout(vue);
  w === 'play' ? $('pan').before(roomEl) : w ? w.append(roomEl) : roomEl.remove();
  roomEl.querySelectorAll('video').forEach((v) => v.play().catch(() => {}));
}
function tile(id, n, st) {
  let t = TI.get(id);
  if (!t) {
    t = document.createElement('div');
    t.className = 'tile' + (id === 'me' ? ' me' : '');
    t.innerHTML = '<video autoplay playsinline></video><span>Connexion…</span><b></b>';
    TI.set(id, t);
    roomEl.firstChild.append(t);
    if (id !== 'me')
      t.w = setTimeout(() => {
        if (!t.ok) t.children[1].textContent = 'Vidéo bloquée par le réseau. Essayez en Wi-Fi.';
      }, 15000);
  }
  t.lastChild.textContent = n;
  if (st) {
    const v = t.firstChild;
    t.ok = 1;
    clearTimeout(t.w);
    if (id === 'me') {
      v.muted = true;
      t.classList.toggle('carte', !!st.carte);
    }
    if (v.srcObject !== st) v.srcObject = st;
    t.children[1].textContent = '';
    v.play().catch(() => {});
  }
  roomEl.firstChild.dataset.n = TI.size;
  return t;
}
function untile(id) {
  const t = TI.get(id);
  if (t) {
    clearTimeout(t.w);
    t.remove();
    TI.delete(id);
    roomEl.firstChild.dataset.n = TI.size;
  }
}
function yo(id, n) {
  const t = TI.get(id);
  if (t) {
    t.classList.add('yo');
    clearTimeout(t.y);
    t.y = setTimeout(() => t.classList.remove('yo'), 1800);
  }
  beep(990, 0.12, 0.12);
  if (id !== 'me' && !$('play').hidden) $('say').textContent = n + ' : Allez !';
}
const load = (g, f) =>
  window[g]
    ? Promise.resolve()
    : new Promise((ok, no) => {
        const e = document.createElement('script');
        e.src = f;
        e.onload = ok;
        e.onerror = no;
        document.head.append(e);
      });
// sans caméra, on envoie une image avec le prénom
const lib = () => load('Peer', 'lib/peerjs.min.js'),
  qr = () =>
    load('qrcode', 'lib/qrcode.js')
      .then(() => {
        if (!$('qr') || !G) return;
        const q = qrcode(0, 'M');
        q.addData(url());
        q.make();
        $('qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 12, scalable: true });
      })
      .catch(() => {
        if ($('qr')) $('qr').parentNode.remove();
      });
function card() {
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 240;
  const q = c.getContext('2d'),
    d = () => {
      q.fillStyle = '#4b2a63';
      q.fillRect(0, 0, 320, 240);
      q.fillStyle = '#ffc42e';
      q.font = '600 34px sans-serif';
      q.textAlign = 'center';
      q.fillText(clean(S.name), 160, 130);
    };
  d();
  const m = c.captureStream(2);
  const k = setInterval(() => (G ? d() : clearInterval(k)), 700);
  return m;
}
async function media(cam) {
  if (cam)
    try {
      return await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 480 }, height: { ideal: 360 }, frameRate: { ideal: 20, max: 24 }, facingMode: 'user' },
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
    } catch {}
  const m = card();
  m.carte = 1;
  try {
    (await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }))
      .getAudioTracks()
      .forEach((t) => m.addTrack(t));
  } catch {}
  return m;
}
function leave(m) {
  const g = G;
  G = null;
  $('play').classList.remove('repos');
  roomTo();
  if (g) {
    try {
      g.st?.getTracks().forEach((t) => t.stop());
    } catch {}
    clearInterval(g.k);
    clearTimeout(g.w);
    try {
      g.peer?.destroy();
    } catch {}
  }
  [...TI.keys()].forEach(untile);
  if (m) {
    salle(m);
  }
}
function hook(call, id, n) {
  call.on('stream', (st) => {
    if (G) tile(id, n(), st);
  });
  const q = G.ppl.get(id);
  if (q) q.m = call;
}
function answer(call) {
  const q = G?.ppl.get(call.peer);
  if (!q) {
    G?.wait.push(call);
    return;
  }
  call.answer(G.st);
  hook(call, call.peer, () => q.n);
}
async function enter(cam, co) {
  salleMsg('Ouverture de la salle…');
  try {
    ctx().resume();
  } catch {}
  bank(vox());
  const g = (G = {
    host: !co,
    code: co || code(),
    ppl: new Map(),
    wait: [],
    on: 0,
    av: Object.hasOwn(AV, S.av) ? S.av : who(),
  });
  try {
    await lib();
    g.st = await media(cam);
  } catch {
    return leave('Impossible de charger la salle. Vérifie ta connexion.');
  }
  if (G !== g) {
    g.st?.getTracks().forEach((t) => t.stop());
    return;
  }
  const cfg = { config: { iceServers: ICE }, ...(window.PEERCFG || {}) };
  g.peer = g.host ? new Peer('letsgo-' + g.code, cfg) : new Peer(cfg);
  tile('me', 'Toi', g.st);
  g.peer.on('call', answer);
  g.peer.on('disconnected', () =>
    setTimeout(() => {
      if (G === g && !g.peer.destroyed)
        try {
          g.peer.reconnect();
        } catch {}
    }, 1500),
  );
  g.peer.on('error', (e) => {
    if (G !== g || g.in) return;
    leave(
      e.type === 'peer-unavailable'
        ? 'Cette salle est fermée. Demande un nouveau lien.'
        : 'Connexion impossible pour le moment. Réessaie dans une minute.',
    );
  });
  g.w = setTimeout(() => {
    if (G === g && !g.in) leave('Impossible de rejoindre la salle depuis ce réseau. Essaie en Wi-Fi.');
  }, 25000);
  g.peer.on('open', () => {
    if (G !== g || g.in) return;
    if (g.host) {
      g.in = 1;
      lobby();
    } else {
      const c = (g.hc = g.peer.connect('letsgo-' + g.code, { reliable: true }));
      c.on('open', () => c.send({ t: 'hi', n: clean(S.name), a: g.av }));
      c.on('data', fromHost);
      c.on('close', () => {
        if (G === g) {
          const p = !$('play').hidden,
            r = g.repos;
          leave(p ? 0 : "L'hôte a fermé la salle.");
          if (p) $('mal').hidden = false;
          // au repos à ce moment-là : la séance l'attend au lieu de repartir toute seule
          if (p && r) pause(false);
          if (p) $('say').textContent = r ? "L'hôte est parti. Reprends seulement si ça va mieux." : "L'hôte est parti, on finit ensemble !"; // prettier-ignore
        }
      });
    }
  });
  if (g.host) {
    g.peer.on('connection', (c) => {
      c.on('data', (m) => fromGuest(c, m));
      c.on('close', () => gone(c.peer));
    });
    g.k = setInterval(() => {
      if (g.on && !$('play').hidden) cast(stMsg());
    }, 500);
  }
}
function gone(id) {
  if (!G?.ppl.has(id)) return;
  const q = G.ppl.get(id);
  try {
    q.m?.close();
  } catch {}
  G.ppl.delete(id);
  untile(id);
  if (G.host) {
    cast(roster());
    people();
  }
}
function fromGuest(c, m) {
  if (!G || !m) return;
  const q = G.ppl.get(c.peer);
  if (m.t === 'hi' && !q) {
    if (G.ppl.size >= MAXP - 1) {
      c.send({ t: 'full' });
      return;
    }
    const n = clean(m.n);
    G.ppl.set(c.peer, { n, c, a: libre(m.a) });
    tile(c.peer, n);
    cast(roster());
    if (G.on) {
      c.send(goMsg());
      c.send(stMsg(1));
    }
    people();
    beep(740, 0.15);
    return;
  }
  if (!q) return;
  if (m.t === 'av') {
    if (Object.hasOwn(AV, m.a) && !pris().has(m.a)) {
      q.a = m.a;
      cast(roster());
      people();
    }
    return;
  }
  if (m.t === 'cmd' && G.on && Object.hasOwn(CT, m.c)) act1(m.c);
  if (m.t === 'rep') {
    seRepose(q, !!m.v);
    cast(roster());
    people();
  }
  if (m.t === 'yo') {
    yo(c.peer, q.n);
    cast({ t: 'yo', id: c.peer }, c.peer);
  }
}
// quelqu'un d'autre se met au repos ou revient : on le dit une fois, sans rien changer à la séance
function seRepose(q, v) {
  if (!!q.r === v) return;
  q.r = v;
  if (!$('play').hidden) $('say').textContent = v ? q.n + ' se repose un moment.' : q.n + ' est de retour !';
}
function gensRepos() {
  TI.get('me')?.classList.toggle('rep', !!G?.repos);
  G?.ppl.forEach((q, id) => TI.get(id)?.classList.toggle('rep', !!q.r));
}
const okQ = (q) =>
  Array.isArray(q) &&
  q.length > 1 &&
  q.length <= 400 &&
  q.length % 2 === 0 &&
  q.every((z, i) => z && Object.hasOwn(EX, z.id) && z.k === (i % 2 ? 'work' : 'rest'))
    ? q.map((z) =>
        z.k === 'rest'
          ? { k: 'rest', id: z.id, first: !!z.first, s: cl(+z.s || 5, 1, 300) }
          : {
              k: 'work',
              id: z.id,
              n: cl(+z.n | 0, 1, 600),
              kg: cl(+z.kg || 0, 0, 200),
              x: cl(+z.x | 0, 0, 8),
              ph: z.ph === 'ech' || z.ph === 'calme' ? z.ph : undefined,
            },
      )
    : 0;
function fromHost(m) {
  const g = G;
  if (!g || g.host || !m) return;
  if (m.t === 'full') return leave('La salle est complète : quatre personnes au maximum.');
  if (m.t === 'list' && Array.isArray(m.l)) {
    const first = !g.in,
      h = 'letsgo-' + g.code,
      my = g.peer.id,
      tous = m.l.slice(0, MAXP).filter((z) => z && typeof z.id === 'string'),
      l = tous.filter((z) => z.id !== my),
      moi = tous.find((z) => z.id === my);
    if (moi && Object.hasOwn(AV, moi.a)) g.av = moi.a;
    l.forEach((z) => {
      const n = clean(z.n);
      if (!g.ppl.has(z.id)) g.ppl.set(z.id, { n });
      g.ppl.get(z.id).n = n;
      g.ppl.get(z.id).a = Object.hasOwn(AV, z.a) ? z.a : 'lila';
      tile(z.id, n);
      seRepose(g.ppl.get(z.id), !!z.r);
    });
    [...g.ppl.keys()].forEach((id) => {
      if (!l.some((z) => z.id === id)) gone(id);
    });
    if (first) {
      g.in = 1;
      clearTimeout(g.w);
      l.forEach((z) => hook(g.peer.call(z.id, g.st), z.id, () => g.ppl.get(z.id)?.n || ''));
      lobby();
    } else people();
    g.wait.splice(0).forEach(answer);
    return;
  }
  if (m.t === 'go') {
    const q = okQ(m.q);
    if (!q) return;
    $('end').hidden = true;
    g.on = 1;
    g.dc = Object.hasOwn(DE, m.k) ? m.k : 'auto';
    g.mu = m.m === 'auto' || Object.hasOwn(MU, m.m) ? m.m : 0;
    start(
      {
        n: String(m.n ?? '').slice(0, 40) || 'Séance',
        x: cl(+m.x | 0, 1, 8),
        l: [...new Set(q.map((z) => z.id))].map((id) => [id]),
      },
      { q, tp: cl(+m.tp || 1, 0.5, 2), d: okD(m.d) },
    );
    return;
  }
  if (m.t === 'amb') {
    const d = okD(m.d);
    if (d.length) ds = d;
    g.dc = Object.hasOwn(DE, m.k) ? m.k : 'auto';
    g.mu = m.m === 'auto' || Object.hasOwn(MU, m.m) ? m.m : 0;
    if (!$('play').hidden) ambiance();
    return;
  }
  if (m.t === 'stop') {
    if (!$('play').hidden) {
      partiel();
      stop();
      g.on = 0;
      lobby();
    }
    return;
  }
  if (m.t === 'yo') {
    const q = g.ppl.get(m.id);
    if (q) yo(m.id, q.n);
    return;
  }
  if (m.t === 'st' && !$('play').hidden && !document.hidden) {
    const i = m.I | 0,
      e = +m.el || 0;
    if (i < 0 || i >= Q.length) return;
    if (i !== I) {
      g.off = (g.off || 0) + 1;
      if (m.j || g.off > 2) {
        g.off = 0;
        I = i - 1;
        next();
        el = e;
      }
    } else {
      g.off = 0;
      const d = e - el;
      el += m.j || Math.abs(d) > 0.5 ? d : d * 0.35;
      if (m.j && d < -0.5) {
        cnt = 0;
        said = {};
      }
    }
    if (!!m.run !== run) pause(!!m.run);
  }
}
$('mic') || document.body.append(roomEl);
const tog = (b, k) => () => {
  const on = $(b).getAttribute('aria-pressed') !== 'true';
  G?.st?.[k]().forEach((t) => (t.enabled = on));
  $(b).setAttribute('aria-pressed', on);
};
$('mic').onclick = tog('mic', 'getAudioTracks');
$('camb').onclick = tog('camb', 'getVideoTracks');
$('yo').onclick = () => {
  if (!G) return;
  yo('me', '');
  G.host ? cast({ t: 'yo', id: G.peer.id }) : G.hc?.open && G.hc.send({ t: 'yo' });
};
$('vb').onclick = () => {
  S.cams = !S.cams;
  save();
  vue();
};
roomEl.remove();
function salleMsg(t) {
  if ($('sm')) $('sm').textContent = t;
}
function salle(m = '', co = '') {
  go('salle');
  $('salle').innerHTML =
    `<h2>${co ? "On t'attend dans la salle" : "S'entraîner ensemble"}</h2><div class="deux"><div class="lob"><p>${co ? 'Vous ferez la même séance en même temps, et vous pourrez vous voir et vous parler.' : 'Ouvre une salle, envoie le lien, et faites la même séance en même temps. Vous vous voyez, vous vous parlez, le coach compte pour tout le monde. Quatre personnes au maximum.'}</p>
${net() ? `<div class="f" style="margin:0"><label for="sn">Ton prénom</label><input type="text" id="sn" maxlength="20" autocomplete="given-name" value="${esc(S.name)}"></div><div class="btns" style="margin:0"><button class="go" id="s1">${co ? 'Rejoindre avec ma caméra' : 'Ouvrir la salle'}</button><button class="alt" id="s2">Sans caméra</button></div><p class="dim"><small>Seules les personnes qui ont le lien peuvent entrer. Rien n'est enregistré. Avec des écouteurs, il n'y a pas d'écho.</small></p>` : "<p><b>La caméra ne marche pas dans cet aperçu.</b> La salle fonctionnera quand l'application sera en ligne à sa propre adresse.</p>"}<p id="sm" role="status" style="font-weight:600"></p></div>${cote()}</div>`;
  $('sm').textContent = m;
  if (co) invite($('salle'), '#r-' + co);
  scrollTo(0, $('salle').offsetTop - 70);
  if (!net()) return;
  const f = (c) => () => {
    S.name = $('sn').value.trim();
    save();
    if (!nm()) {
      $('sn').focus();
      return salleMsg('Écris ton prénom pour que les autres te reconnaissent.');
    }
    $('s1').disabled = $('s2').disabled = true;
    enter(c, co);
  };
  $('s1').onclick = f(true);
  $('s2').onclick = f(false);
}
const AV = { lila: 'Lila', sami: 'Sami', ines: 'Inès', maya: 'Maya' },
  pris = () => new Set([G.av, ...[...G.ppl.values()].map((q) => q.a)]),
  libre = (a) => {
    const p = pris();
    return Object.hasOwn(AV, a) && !p.has(a) ? a : Object.keys(AV).find((k) => !p.has(k));
  };
function avatars() {
  if (!$('avs') || !G) return;
  const o = { [G.av]: 'Toi' };
  G.ppl.forEach((q) => {
    if (q.a) o[q.a] = q.n;
  });
  $('avs').innerHTML = Object.keys(AV)
    .map(
      (k) =>
        `<button data-a="${k}" aria-label="Avatar ${AV[k]}, ${o[k] ? 'pris par ' + esc(o[k]) : 'libre'}" aria-pressed="${k === G.av}" ${o[k] && k !== G.av ? 'disabled' : ''}><img src="coach/groupe/${k}.jpg?v=1" alt="" width="150" height="180"><span>${esc(o[k] || 'Libre')}</span></button>`,
    )
    .join('');
  $('avs').onclick = (e) => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (!a || !G || a === G.av || pris().has(a)) return;
    S.av = a;
    save();
    if (G.host) {
      G.av = a;
      cast(roster());
      people();
    } else if (G.hc?.open) G.hc.send({ t: 'av', a });
  };
}
function people() {
  avatars();
  vue();
  gensRepos();
  if (!$('pp') || !G) return;
  const n = [...G.ppl.values()].map((q) => q.n);
  $('pp').textContent = n.length ? `Avec toi : ${n.join(', ')}.` : "Personne pour l'instant. Envoie le lien.";
}
function lobby() {
  if (!G) return home();
  home();
  go('salle');
  const h = G.host,
    al = [...PR, ...S.mine];
  $('salle').innerHTML =
    `<h2>Votre salle</h2><div class="deux"><div class="lob"><div id="here"></div><p id="pp" role="status"></p><div class="f" style="margin:0"><span>Ton avatar</span><div id="avs"></div></div></div><div class="lob">${h ? `<div class="btns" style="margin:0"><a class="alt wa" style="padding:0 20px;color:inherit" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('On fait notre séance ensemble ? Rejoins-moi : ' + url())}">Inviter sur WhatsApp</a><button class="alt" id="cp">Copier le lien</button></div><div class="qr"><div id="qr"></div><p>Ou scanne ce code avec l'appareil photo du téléphone à inviter.</p></div><div class="f" style="margin:0"><span>Le niveau</span>${seg('rlv', LV, S.level)}</div><div class="f" style="margin:0"><label for="sp">La séance</label><select id="sp">${al.map((p, i) => `<option value="${i}">${esc(p.n)}, ${dur(p)} min</option>`).join('')}</select></div><button class="alt" id="sa">Décor et musique</button><button class="go" id="sg">Commencer pour tout le monde</button>` : '<p>La séance démarrera toute seule quand la personne qui a ouvert la salle appuiera sur Commencer.</p>'}<button class="alt" id="sl">Quitter la salle</button></div></div>`;
  roomTo($('here'));
  people();
  if (!h) invite($('salle'), '#r-' + G.code);
  scrollTo(0, $('salle').offsetTop - 70);
  $('sl').onclick = () => {
    leave();
    home();
  };
  if (h) {
    qr();
    $('rlv').onclick = lvl_(() => {
      const v = $('sp').value;
      [...$('rlv').children].forEach((b, i) => b.setAttribute('aria-pressed', i === S.level));
      $('sp').innerHTML = al.map((p, i) => `<option value="${i}">${esc(p.n)}, ${dur(p)} min</option>`).join('');
      $('sp').value = v;
    });
    $('sa').onclick = openA;
    $('cp').onclick = () =>
      navigator.clipboard.writeText(url()).then(
        () => ($('cp').textContent = 'Lien copié'),
        () => ($('cp').textContent = url()),
      );
    $('sg').onclick = () => start(al[$('sp').value]);
  }
}
$('duo').onclick = () => (G ? lobby() : salle());
addEventListener('pagehide', () => {
  if (G)
    try {
      G.peer.destroy();
    } catch {}
});
