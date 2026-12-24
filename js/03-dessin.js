/* ---------- le coach dessiné ---------- */
const CO = {
  lila: {
    n: 'Lila',
    skin: '#e3a27c',
    sk2: '#c98560',
    top: '#e8412b',
    leg: '#6b2a8a',
    lg2: '#4f1c69',
    hair: '#3a1a16',
    shoe: '#fff',
  },
  sami: {
    n: 'Sami',
    skin: '#d99a72',
    sk2: '#bd7d58',
    top: '#1c7d8c',
    leg: '#3b3f63',
    lg2: '#2a2d4a',
    hair: '#2b1712',
    shoe: '#fff',
  },
  ines: {
    n: 'Inès',
    skin: '#eab89a',
    sk2: '#cf9474',
    top: '#7d4fd1',
    leg: '#23252f',
    lg2: '#15161d',
    hair: '#e0a04c',
    shoe: '#fff',
  },
  maya: {
    n: 'Maya',
    skin: '#a06a48',
    sk2: '#855336',
    top: '#f1ebe0',
    leg: '#1f5a45',
    lg2: '#154031',
    hair: '#150a05',
    shoe: '#fff',
  },
};
const jt = (a, b, l, s) => {
  let dx = b[0] - a[0],
    dy = b[1] - a[1],
    d = Math.hypot(dx, dy) || 1,
    q = Math.min(d, 2 * l - 0.2),
    h = Math.sqrt(l * l - (q * q) / 4);
  return [(a[0] + b[0]) / 2 + (dy / d) * h * s, (a[1] + b[1]) / 2 - (dx / d) * h * s];
};
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
function man(e, t, flip, o = {}) {
  const c = CO[S.coach] || CO.lila,
    A = e.A,
    B = e.B,
    h = lerp(A.h, B.h, t),
    s = lerp(A.s, B.s, t);
  // quand on alterne, l'autre côté fait le mouvement
  const two = (k) => {
    if (!A[k] && !B[k]) return;
    let i = [0, 1];
    return i.map((i) => {
      if (!flip) return lerp(A[k][i], B[k][i], t);
      const j = 1 - i;
      if (e.front) return lerp(A[k][i], [240 - B[k][j][0], B[k][j][1]], t);
      return lerp(A[k][i], [B[k][j][0] + (A[k][i][0] - A[k][j][0]) * 0.5, B[k][j][1]], t);
    });
  };
  const hh = flip && e.front ? [240 - h[0], h[1]] : h,
    ss = flip && e.front ? [240 - s[0], s[1]] : s;
  const F = two('f'),
    H = two('a'),
    K = two('k'),
    E = two('e'),
    fr = e.front;
  const hp = (i) => (fr ? [hh[0] + (i ? 9 : -9), hh[1]] : hh),
    sp = (i) => (fr ? [ss[0] + (i ? 17 : -17), ss[1] + 3] : ss);
  const L = (p, w, col) =>
    `<polyline points="${p.map((q) => q.map((v) => v.toFixed(1))).join(' ')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const leg = (i) => {
    const a = hp(i),
      k = K ? K[i] : jt(a, F[i], 42, fr ? (i ? 1 : -1) * 0.6 : 1),
      f = F[i],
      far = i && !fr;
    const flat = f[1] > 193 && !(K && K[i][1] > 190);
    let ft;
    if (fr) ft = [f[0] + (i ? 6 : -6), f[1] + 1];
    else {
      const dx = f[0] - k[0],
        dy = f[1] - k[1],
        d = Math.hypot(dx, dy) || 1;
      ft = flat
        ? [f[0] + 13, f[1] + 1]
        : K && K[i][1] > 190
          ? [f[0] - 11, f[1] + 3]
          : [f[0] + (dy / d) * 11 + (dx / d) * 4, f[1] - (dx / d) * 11 + (dy / d) * 4];
    }
    return L([a, k, f], 16, far ? c.lg2 : c.leg) + L([f, ft], 10, far ? '#d9cbb8' : c.shoe);
  };
  const arm = (i) => {
    const a = sp(i),
      q = E ? E[i] : jt(a, H[i], 28, fr ? (i ? 1 : -1) * (H[i][1] < a[1] ? 1 : 1) : -1),
      far = i && !fr,
      w = H[i];
    const kg =
      e.kg && o.kg !== 0
        ? `<g transform="translate(${w[0].toFixed(1)} ${w[1].toFixed(1)})"><rect x="-13" y="-3" width="26" height="6" rx="2" fill="#4a2b45"/><rect x="-17" y="-9" width="8" height="18" rx="3" fill="#3a1035"/><rect x="9" y="-9" width="8" height="18" rx="3" fill="#3a1035"/></g>`
        : '';
    return L([a, q, w], 10.5, far ? c.sk2 : c.skin) + L([a, lerp(a, q, 0.55)], 14, far ? c.lg2 : c.top) + kg;
  };
  const dx = ss[0] - hh[0],
    dy = ss[1] - hh[1],
    d = Math.hypot(dx, dy) || 1,
    u = [dx / d, dy / d],
    r = [-u[1], u[0]],
    hd = [ss[0] + u[0] * 25, ss[1] + u[1] * 25],
    at = (a, b) => [hd[0] + r[0] * a + u[0] * b, hd[1] + r[1] * a + u[1] * b],
    C = (p, q, f) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${q}" fill="${f}"/>`;
  const lila = S.coach !== 'sami',
    ang = (Math.atan2(r[1], r[0]) * 180) / Math.PI;
  let head = L([ss, hd], 10, c.sk2) + (lila ? C(fr ? at(0, 17) : at(-14, 8), 7.5, c.hair) : '') + C(hd, 14.5, c.skin);
  head +=
    `<g transform="translate(${hd[0].toFixed(1)} ${hd[1].toFixed(1)}) rotate(${ang.toFixed(1)})">` +
    (fr
      ? `<path d="M-15 1A15 15 0 0 1 15 1C10-7 4-8 0-8S-10-7-15 1Z" fill="${c.hair}"/><circle cx="-5" cy="2" r="1.9" fill="#3a1035"/><circle cx="5" cy="2" r="1.9" fill="#3a1035"/><path d="M-5 7Q0 11.5 5 7" fill="none" stroke="#3a1035" stroke-width="2" stroke-linecap="round"/>`
      : `<path d="M11-10C4-17-16-17-15.500 3C-15 9-11 12-8 12C-9 4-6-2 0-4C5-5 9-6 11-10Z" fill="${c.hair}"/><circle cx="8" cy="0" r="1.900" fill="#3a1035"/><path d="M5 8Q9 9 11.500 5.500" fill="none" stroke="#3a1035" stroke-width="2" stroke-linecap="round"/>`) +
    '</g>';
  const m = lerp(hh, ss, 0.02),
    tor = fr
      ? `<path d="M${ss[0] - 19} ${ss[1] + 3}Q${ss[0]} ${ss[1] - 6} ${ss[0] + 19} ${ss[1] + 3}L${hh[0] + 16} ${hh[1] + 2}Q${hh[0]} ${hh[1] + 8} ${hh[0] - 16} ${hh[1] + 2}Z" fill="${c.top}" stroke="${c.top}" stroke-width="6" stroke-linejoin="round"/>`
      : L([m, ss], 25, c.top);
  const wall = e.wall ? `<rect x="${e.wall}" y="8" width="8" height="196" rx="3" fill="var(--floor)"/>` : '';
  return `<svg viewBox="0 0 240 216" role="img" aria-label="${esc(e.n)}">${wall}<ellipse cx="120" cy="204" rx="${o.wide || 112}" ry="6" fill="var(--floor)"/>${fr ? '' : arm(1)}${leg(1)}${leg(0)}${tor}${head}${fr ? arm(1) : ''}${arm(0)}</svg>`;
}
const wave = (p) => (1 - Math.cos(2 * Math.PI * p)) / 2;
