/* ---------- films des coachs (calculés d'avance), dessin simple en secours ---------- */
const who = () => (Object.hasOwn(CO, S.coach) ? S.coach : 'lila'),
  pic = (id) => `<img src="coach/${who()}/${id}.jpg?v=5" alt="" width="240" height="216" loading="lazy">`;
const CL = {};
function clip(id, w = who()) {
  const k = w + '/' + id;
  return (
    CL[k] ||
    (CL[k] = fetch(`coach/${k}.mp4?v=5`)
      .then((r) => {
        if (!r.ok) throw 0;
        return r.blob();
      })
      .then((b) => URL.createObjectURL(b))
      .catch(() => {
        delete CL[k];
      }))
  );
}
function cutout(W = 480, H = 432) {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('webgl', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    preserveDrawingBuffer: true,
  });
  if (!g) return { c, draw: () => false };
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
      'precision mediump float;varying vec2 u;uniform sampler2D t;void main(){float y=clamp(u.y,.003,.997);float a=clamp((texture2D(t,vec2(u.x,.5+y*.5)).g-.075)/.83,0.,1.);gl_FragColor=vec4(texture2D(t,vec2(u.x,y*.5)).rgb*a,a);}',
    ),
  );
  g.linkProgram(pr);
  g.useProgram(pr);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  const l = g.getAttribLocation(pr, 'p');
  g.enableVertexAttribArray(l);
  g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
  g.bindTexture(g.TEXTURE_2D, g.createTexture());
  for (const [k, v] of [
    [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE],
    [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE],
    [g.TEXTURE_MIN_FILTER, g.LINEAR],
    [g.TEXTURE_MAG_FILTER, g.LINEAR],
  ])
    g.texParameteri(g.TEXTURE_2D, k, v);
  let lt = -1,
    ls = '';
  return {
    c,
    ok: 1,
    clear() {
      g.clearColor(0, 0, 0, 0);
      g.clear(g.COLOR_BUFFER_BIT);
      lt = -1;
    },
    draw(v) {
      if (v.readyState < 2) return false;
      if (v.currentTime === lt && v.src === ls) return true;
      lt = v.currentTime;
      ls = v.src;
      try {
        g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, v);
        g.drawArrays(g.TRIANGLES, 0, 3);
        return true;
      } catch {
        return false;
      }
    },
  };
}
$('stage').innerHTML =
  '<div id="draw"></div><video muted playsinline loop></video><video muted playsinline loop></video>';
const CU = cutout();
$('stage').append(CU.c);
const vids = [...document.querySelectorAll('#stage video')];
let cv = 0,
  fid,
  ready = false;
vids.forEach((v) => {
  v.muted = true;
});
async function film(id) {
  if ($('play').classList.contains('grp')) return;
  const k = who() + '/' + id;
  if (fid === k) return;
  fid = k;
  ready = false;
  const u = CU.ok && (await clip(id));
  if (fid !== k) return;
  if (!u) {
    CU.clear?.();
    return;
  }
  const v = vids[1 - cv];
  v.src = u;
  v.onloadeddata = () => {
    if (fid !== k) return;
    vids[cv].classList.remove('on');
    vids[cv].pause();
    cv = 1 - cv;
    v.classList.add('on');
    ready = true;
    $('draw').innerHTML = '';
    v.play().catch(() => {
      ready = false;
      CU.clear();
      v.classList.remove('on');
    });
  };
}
// le film suit le compteur : une répétition = 1 passage (2 par boucle quand on alterne)
