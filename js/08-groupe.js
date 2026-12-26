/* ---------- le groupe en cercle : chacun est filmé sous l'angle de sa place ----------
 devant : de dos ; au fond : de face. La moitié droite est l'image en miroir. Un seul canevas pour les quatre films. */
const COU = new Set(['velo', 'jambes', 'ciseaux', 'abdo', 'pont', 'planche', 'pompe', 'grimpeur', 'chien']);
const GR = (() => {
  const el = document.createElement('div');
  el.id = 'grp';
  el.innerHTML = '<i></i>';
  const c = document.createElement('canvas'),
    g = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true });
  if (!g) return { ok: 0 };
  el.append(c);
  $('stage').append(el);
  const sh = (t, x) => {
      const q = g.createShader(t);
      g.shaderSource(q, x);
      g.compileShader(q);
      return q;
    },
    pr = g.createProgram();
  g.attachShader(
    pr,
    sh(
      g.VERTEX_SHADER,
      'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}',
    ),
  );
  g.attachShader(
    pr,
    sh(
      g.FRAGMENT_SHADER,
      'precision mediump float;varying vec2 u;uniform sampler2D t;uniform float f;void main(){if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)discard;float x=f>.5?1.-u.x:u.x,y=clamp(u.y,.003,.997);float a=clamp((texture2D(t,vec2(x,.5+y*.5)).g-.075)/.83,0.,1.);float m=smoothstep(.01,.13,x)*smoothstep(.01,.13,1.-x)*(1.-smoothstep(.9,.99,y));a=max(a*m,a*smoothstep(.78,.95,a));gl_FragColor=vec4(texture2D(t,vec2(x,y*.5)).rgb*a,a);}',
    ),
  );
  g.linkProgram(pr);
  g.useProgram(pr);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  const l = g.getAttribLocation(pr, 'p'),
    F = g.getUniformLocation(pr, 'f');
  g.enableVertexAttribArray(l);
  g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
  g.enable(g.BLEND);
  g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  const sl = [0, 1, 2, 3].map(() => {
    const v = document.createElement('video'),
      tx = g.createTexture(),
      b = document.createElement('b');
    v.muted = v.loop = v.playsInline = true;
    v.setAttribute('playsinline', '');
    g.bindTexture(g.TEXTURE_2D, tx);
    for (const [k, q] of [
      [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE],
      [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE],
      [g.TEXTURE_MIN_FILTER, g.LINEAR],
      [g.TEXTURE_MAG_FILTER, g.LINEAR],
    ])
      g.texParameteri(g.TEXTURE_2D, k, q);
    el.append(v, b);
    return { v, tx, b, k: '', lt: -1, plein: 0 };
  });
  return { ok: 1, el, c, g, F, sl, max: 4, ms: 16, lent: 0, ex: '' };
})();
// place 0 : soi, devant à gauche ; puis en face, au fond à gauche, devant à droite
const PL = [
  ['dos', 0, 1, 0],
  ['face', 1, 0, 1],
  ['face', 0, 0, 0],
  ['dos', 1, 1, 1],
];
const enG = () => !!(G && G.ppl.size && GR.ok && GR.max > 1 && !S.cams && G.av);
function vue() {
  const p = $('play'),
    on = enG() && p.classList.contains('duo'),
    av = p.classList.contains('grp');
  p.classList.toggle('grp', on);
  if ($('vb')) {
    $('vb').hidden = !(G?.ppl.size && GR.ok && GR.max > 1);
    $('vb').textContent = S.cams ? 'Voir le groupe' : 'Grandes caméras';
  }
  if (on) {
    vids.forEach((v) => v.pause());
    fid = '';
    ready = false;
    CU.clear?.();
    $('draw').innerHTML = '';
  } else if (av) {
    GR.sl.forEach((q) => q.v.pause());
    if (!p.hidden && Q[I]) film(Q[I].id);
  }
}
const gens = () => [{ a: G.av, n: 'Toi', r: G.repos }, ...G.ppl.values()].filter((q) => q.a).slice(0, GR.max);
function cale(v, e, ph, T) {
  const D = v.duration;
  if (!D || v.seeking) return;
  const n = e.alt ? 2 : 1,
    w = ((ph % n) / n) * D;
  let d = w - v.currentTime;
  if (d > D / 2) d -= D;
  if (d < -D / 2) d += D;
  if (v.paused && run) v.play().catch(() => {});
  if (Math.abs(d) > 0.35) v.currentTime = w;
  else v.playbackRate = cl((D / n / T) * (1 + d * 0.8), 0.25, 4);
}
function cercle(id, ph, T) {
  const { g, c, sl, el } = GR,
    e = EX[id],
    now = performance.now(),
    w = el.clientWidth,
    h = el.clientHeight;
  // la salle vient de se fermer : la vue change juste après
  if (!w || !h || !G) return;
  // téléphone à la peine : moins d'avatars, puis les grandes caméras
  const dt = now - (GR.t || now);
  GR.t = now;
  if (dt < 400) GR.ms += (dt - GR.ms) * 0.03;
  if (GR.ms > 85 && !window.SANSLIM) {
    if (now - GR.lent > 4000) {
      GR.lent = now;
      GR.ms = 30;
      GR.max = GR.max > 2 ? 2 : 1;
      vue();
      if (GR.max < 2) return;
    }
  } else GR.lent = now;
  const r = Math.min(2, devicePixelRatio || 1),
    W = Math.round(w * r),
    H = Math.round(h * r);
  if (c.width !== W || c.height !== H) {
    c.width = W;
    c.height = H;
  }
  g.clearColor(0, 0, 0, 0);
  g.clear(g.COLOR_BUFFER_BIT);
  const u = Math.min(w / 390, h / 424),
    sx = Math.min(w / 390, u * 1.5),
    bas = h - 4 * u,
    x0 = w / 2,
    co = COU.has(id),
    X = (d, dr) => x0 + (d ? (co ? 103 : 122) : co ? 82 : 64) * (dr ? 1 : -1) * sx,
    l = gens();
  const an = el.firstChild.style;
  an.width = 330 * sx + 'px';
  an.height = 190 * u + 'px';
  an.left = x0 - 165 * sx + 'px';
  an.top = bas - 232 * u + 'px';
  for (const i of [1, 2, 0, 3]) {
    const q = l[i],
      z = sl[i];
    if (!q) {
      if (z.k) {
        z.k = '';
        z.plein = 0;
        z.v.pause();
        z.v.removeAttribute('src');
        z.b.textContent = '';
      }
      continue;
    }
    const [ang, mir, dev] = PL[i],
      k = `groupe/${q.a}/${id}_${ang}`;
    if (z.k !== k) {
      if (!z.k.startsWith(`groupe/${q.a}/`)) z.plein = 0;
      z.k = k;
      z.lt = -1;
      clip(`${id}_${ang}`, 'groupe/' + q.a).then((o) => {
        if (z.k === k && o) {
          z.v.src = o;
          if (run && !q.r) z.v.play().catch(() => {});
        }
      });
    }
    const v = z.v,
      ih = (dev ? (co ? 272 : 280) : co ? 208 : 200) * u,
      iw = (ih * 360) / 324,
      cx = X(dev, mir),
      pied = bas - (dev ? 26 : 207) * u,
      top = pied - ih * 0.92;
    const nom = q.n + (q.r ? ', repos' : '');
    if (z.b.textContent !== nom) z.b.textContent = nom;
    z.b.style.left = cx + 'px';
    z.b.style.top = (dev ? pied + 2 * u : top + ih * (co ? 0.4 : 0) - 20) + 'px';
    g.bindTexture(g.TEXTURE_2D, z.tx);
    if (v.readyState > 1 && v.src) {
      // au repos : l'avatar ne bouge plus et devient pâle
      if (!q.r) cale(v, e, ph, T);
      else if (!v.paused) v.pause();
      if (v.currentTime !== z.lt) {
        z.lt = v.currentTime;
        try {
          g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, v);
          z.plein = 1;
        } catch {}
      }
    }
    if (z.plein) {
      g.viewport(Math.round((cx - iw / 2) * r), Math.round((h - top - ih) * r), Math.round(iw * r), Math.round(ih * r));
      g.blendColor(0, 0, 0, 0.45);
      g.blendFunc(q.r ? g.CONSTANT_ALPHA : g.ONE, g.ONE_MINUS_SRC_ALPHA);
      g.uniform1f(GR.F, mir);
      g.drawArrays(g.TRIANGLES, 0, 3);
    }
  }
}
// en pause, l'image reste juste si on tourne l'appareil ou si on change de vue, sans que personne ne bouge
let dph = [0, 1];
function fige() {
  if (!Q[I]) return;
  if ($('play').classList.contains('grp')) return cercle(Q[I].id, ...dph);
  vids.forEach((v) => v.paused || v.pause());
  if (ready) CU.draw(vids[cv]);
}
function draw(id, ph, T) {
  dph = [ph, T];
  if ($('play').classList.contains('grp')) return cercle(id, ph, T);
  const e = EX[id];
  if (ready) CU.draw(vids[cv]);
  if (!ready) {
    if (fid !== who() + '/' + id) CU.clear?.();
    if (!CU.ok || !CL[who() + '/' + id]) $('draw').innerHTML = man(e, wave(ph % 1), e.alt && Math.floor(ph) % 2);
    return;
  }
  const v = vids[cv],
    D = v.duration;
  if (!D || v.seeking) return;
  const n = e.alt ? 2 : 1,
    w = ((ph % n) / n) * D;
  let d = w - v.currentTime;
  if (d > D / 2) d -= D;
  if (d < -D / 2) d += D;
  const r = D / n / T;
  if (v.paused)
    v.play().catch(() => {
      ready = false;
    });
  if (Math.abs(d) > 0.35) v.currentTime = w;
  else v.playbackRate = cl(r * (1 + d * 0.8), 0.25, 4);
}
