'use strict';
// Araç motoru: gerçek ölçülü (metre) gövdeyi kesitlerden kurar, ışıklandırır ve resme çevirir. Resim dosyası yok.
const CAR_M = .72; // 1 oyuncak metre = .72 kare
const V3 = (a, b, c) => { const l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l]; };
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Köşeleri yuvarlatılmış çizgi: [x, z, yarıçap]
function rounded(pts, R) {
  const out = [pts[0].slice(0, 2)];
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i - 1], b = pts[i], c = pts[i + 1], la = Math.hypot(b[0] - a[0], b[1] - a[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), d = Math.min(b[2] === undefined ? R : b[2], la * .48, lc * .48);
    const p = [b[0] + (a[0] - b[0]) * d / la, b[1] + (a[1] - b[1]) * d / la], q = [b[0] + (c[0] - b[0]) * d / lc, b[1] + (c[1] - b[1]) * d / lc];
    for (let k = 0; k <= 6; k++) { const t = k / 6, u = 1 - t; out.push([u * u * p[0] + 2 * u * t * b[0] + t * t * q[0], u * u * p[1] + 2 * u * t * b[1] + t * t * q[1]]); }
  }
  out.push(pts[pts.length - 1].slice(0, 2)); return out;
}
function curve(pts, R) { // x -> z
  const c = rounded(pts, R);
  return x => { if (x <= c[0][0]) return c[0][1]; for (let i = 1; i < c.length; i++) if (x <= c[i][0]) { const a = c[i - 1], b = c[i], k = b[0] - a[0] < 1e-6 ? 1 : (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * k; } return c[c.length - 1][1]; };
}

/* ---------- Gövde örgüsü ---------- */
function toyWarp(m, p) { // gerçek gövde noktası -> tombul oyuncak
  const t = m.toy, W = m.W / 2, F = m.L / 2, f = Math.min(1.1, Math.abs(p[1] / W)), z = p[2], b = m.belt, u = Math.max(0, Math.min(1, (z - .16) / (b - .16)));
  const x = p[0] - t.nose * f * f * f * sstep(F - .8, F, p[0]) + t.tail * f * f * f * sstep(-F + .8, -F, p[0]);
  const fl = t.flare * sstep(b * 1.02, b * .7, z) * f * Math.max(...m.wx.map((c, i) => Math.exp(-Math.pow((p[0] - c) / .42, 2)) * (i ? .8 : 1)));
  return [x * t.x, p[1] * t.w * (1 + t.puff * Math.sin(Math.PI * u)) + Math.sign(p[1]) * fl, t.up + (z < b ? z * t.z : b * t.z + (z - b) * t.zc)];
}
function toy(m, t) { // tombul oyuncak ayarları
  t = { x: .77, w: 1.06, z: 1.06, zc: 1.02, up: .03, puff: .02, flare: .035, nose: .05, tail: .04, wheel: 1.3, ...t }; const wr = m.wr * t.wheel;
  const o = { ...m, toy: t, nose: (m.nose ?? .12) * (t.nk ?? 1), rs: (m.rs || .07) * 1.1, rc: (m.rc || .1) * 1.05 }; if (o.plan && t.pl) o.plan = o.plan.map((v, i, A) => i === A.length - 1 ? [v[0], Math.max(v[1], t.pl)] : v);
  return { ...m, o, L: m.L * t.x, W: m.W * t.w, wx: [m.wx[0] * t.x + (t.rb || 0), m.wx[1] * t.x - (t.fb || 0)], wr, ra: wr * 1.09, inset: -.03 };
}
function carMesh(toyM) {
  const m = toyM.o;
  const tri = [], W = m.W / 2, F = m.L / 2, R = -F, g2 = (x, c, s) => Math.exp(-((x - c) * (x - c)) / (2 * s * s));
  const top = curve(m.top, m.round || .08), bot = curve(m.bot || [[R, .42], [R + .2, .24], [F - .2, .2], [F, .36]], .1), cab = curve(m.cab, m.cround || .12), plan = curve(m.plan || [[R, .93], [R + .35, 1], [F - .5, 1], [F, .9]], .3), cplan = curve(m.cplan || [[m.cab[0][0], .84], [m.cab[0][0] + .5, .9], [m.cab[m.cab.length - 1][0] - .4, .9], [m.cab[m.cab.length - 1][0], .86]], .3);
  const [wr, wf] = m.wx;
  const add = (grid, part) => { // grid[i][j] = {p:[x,w,z], x0, t}
    const n = grid.length, k = grid[0].length; grid.forEach(r => r.forEach(v => { v.o = v.p; v.p = toyWarp(m, v.p); }));
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) {
      const a = grid[Math.max(0, i - 1)][j].p, b = grid[Math.min(n - 1, i + 1)][j].p, c = grid[i][Math.max(0, j - 1)].p, d = grid[i][Math.min(k - 1, j + 1)].p, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - c[0], d[1] - c[1], d[2] - c[2]];
      grid[i][j].n = V3(v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]).map(q => -q);
    }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < k - 1; j++) { const a = grid[i][j], b = grid[i + 1][j], c = grid[i + 1][j + 1], d = grid[i][j + 1]; tri.push([a, b, c, part], [a, c, d, part]); }
  };
  // kesit dizisi: yarım kesiti iki tarafa aynala
  const full = half => [...half, ...half.slice(0, -1).reverse().map(q => ({ p: [q.p[0], -q.p[1], q.p[2]], x0: q.x0, t: q.t }))];
  const ends = [0, .003, .008, .016, .028, .045, .07, .1, .14, .19, .25, .32], mid = []; for (let x = R + .4; x < F - .39; x += .06) mid.push(x);
  const xs = [...ends.map(e => R + e), ...mid, ...ends.map(e => F - e).reverse()];
  const nose = m.nose === undefined ? .12 : m.nose, tail = m.tail === undefined ? .08 : m.tail, tuck = m.tuck === undefined ? .05 : m.tuck, sc = m.sculpt || 0;
  const bend = (x, f) => x - nose * Math.pow(Math.abs(f), 2.6) * sstep(F - .9, F, x) + tail * Math.pow(Math.abs(f), 2.6) * sstep(R + .7, R, x);
  add(xs.map(x => {
    const zt = top(x), zb = bot(x), h = Math.max(.01, zt - zb), hip = (m.hipR || 0) * g2(x, wr, .42) + (m.hipF || 0) * g2(x, wf, .38), w0 = W * plan(x) + hip - Math.max(m.hipR || 0, m.hipF || 0), rs = Math.min(m.rs || .07, h * .4), dr = Math.min((m.drop === undefined ? .04 : m.drop), h * .4), fe = (m.fenF || 0) * g2(x, wf, .4) + (m.fenR || 0) * g2(x, wr, .5), zs = zt - dr - rs + fe, half = [];
    for (let k = 0; k <= 11; k++) { const u = k / 11, w = w0 * (1 - tuck * Math.pow(1 - u, 2.5) - (m.lean || .02) * u * u) - sc * Math.pow(Math.sin(Math.PI * Math.max(0, Math.min(1, (u - .12) / .62))), 2) * sstep(R + .1, R + .6, x) * sstep(F - .1, F - .7, x); half.push({ p: [bend(x, w / W), w, zb + (zs - zb) * u], x0: x, t: 0 }); }
    const ws = half[11].p[1], rw = Math.min(rs * 1.1, ws * .3);
    for (let k = 1; k <= 5; k++) { const a = k / 5 * Math.PI / 2, w = ws - rw + rw * Math.cos(a); half.push({ p: [bend(x, w / W), w, zs + rs * Math.sin(a)], x0: x, t: k / 5 }); }
    const we = ws - rw; for (let k = 1; k <= 12; k++) { const w = we * (1 - k / 12), q = w / we, fen = fe * sstep(.3, .78, q); half.push({ p: [bend(x, w / W), w, zt - dr * q * q + fen], x0: x, t: 2 }); }
    return full(half);
  }), 'body');
  // uç kapakları
  [[R, -1], [F, 1]].forEach(([x, s]) => { const zt = top(x), zb = bot(x), w0 = W * plan(x) * .97, pt = (w, z) => ({ p: [bend(x, w / W) - s * .001, w, z], x0: x, t: 0, n: [s, 0, 0] }); for (let k = 0; k < 10; k++) { const a = -w0 + 2 * w0 * k / 10, b = a + 2 * w0 / 10; tri.push([pt(a, zb), pt(b, zb), pt(b, zt), 'body'], [pt(a, zb), pt(b, zt), pt(a, zt), 'body']); } });
  // kabin
  const c0 = m.cab[0][0], c1 = m.cab[m.cab.length - 1][0], cx = []; for (let k = 0; k <= 70; k++) cx.push(c0 + (c1 - c0) * k / 70);
  const tum = m.tum === undefined ? .16 : m.tum, Hm = Math.max(...m.cab.map(q => q[1])) - m.belt, wrap = m.wrap === undefined ? .12 : m.wrap, roofX = m.roof || [c0 + (c1 - c0) * .35, c0 + (c1 - c0) * .55];
  add(cx.map(x => {
    const zb = Math.min(top(x), cab(x)) - .06, zt = cab(x), h = Math.max(.01, zt - zb), w0 = W * cplan(x), rc = Math.min(m.rc || .1, h * .5), half = [], bx = (w, z) => { const f = w / w0; return x - wrap * f * f * sstep(roofX[1], c1, x) + wrap * .7 * f * f * sstep(roofX[0], c0, x); };
    const wz = z => w0 * (1 - tum * Math.max(0, (z - m.belt) / Hm) - .03 * Math.pow(Math.max(0, (z - m.belt) / Hm), 2));
    for (let k = 0; k <= 8; k++) { const z = zb + (h - rc) * k / 8, w = wz(z); half.push({ p: [bx(w, z), w, z], x0: x, t: 0 }); }
    const ws = half[8].p[1], rw = rc * 1.25; for (let k = 1; k <= 5; k++) { const a = k / 5 * Math.PI / 2, w = ws - rw + rw * Math.cos(a), z = zt - .02 - rc + rc * Math.sin(a); half.push({ p: [bx(w, z), w, z], x0: x, t: k / 5 }); }
    const we = ws - rw; for (let k = 1; k <= 8; k++) { const w = we * (1 - k / 8), q = w / we; half.push({ p: [bx(w, zt), w, zt - .02 * q * q], x0: x, t: 1 + k / 8, f: q }); }
    return full(half);
  }), 'cab');
  const solid = (c, s, col, mat, sharp) => { // kutu ya da yumuşak kutu: merkez, yarı ölçü
    const n = 8, grid = []; for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + Math.PI * i / n, row = []; for (let j = 0; j <= 14; j++) { const b = Math.PI * 2 * j / 14, e = sharp || .5, f = (v, k) => Math.sign(v) * Math.pow(Math.abs(v), k); row.push({ p: [c[0] + s[0] * f(Math.cos(a), e) * f(Math.cos(b), e), c[1] + s[1] * f(Math.cos(a), e) * f(Math.sin(b), e), c[2] + s[2] * f(Math.sin(a), e)], x0: 0, t: 0, n: V3(f(Math.cos(a), 2 - e) * f(Math.cos(b), 2 - e) / s[0], f(Math.cos(a), 2 - e) * f(Math.sin(b), 2 - e) / s[1], f(Math.sin(a), 2 - e) / s[2]) }); } grid.push(row); }
    const part = { col, mat }; for (let i = 0; i < n; i++) for (let j = 0; j < 14; j++) { const a = grid[i][j], b = grid[i + 1][j], d = grid[i + 1][j + 1], e = grid[i][j + 1]; tri.push([a, b, d, part], [a, d, e, part]); }
  };
  // aynalar, tamponlar, spoyler
  if (m.mirror !== 0) { const [x, z] = m.mirror || [c1 - .35, m.belt + .08], w = W * cplan(x); [1, -1].forEach(s => { solid([x, s * (w + .12), z], m.msize || [.06, .1, .065], m.mcol || null, 'paint', .6); solid([x + .01, s * (w + .02), z - .05], [.03, .08, .02], '#15171b', 'flat'); }); }
  (m.solids || []).forEach(q => { solid(q.c, q.s, q.col || null, q.mat || (q.col ? 'flat' : 'paint'), q.e || .35); if (q.both) solid([q.c[0], -q.c[1], q.c[2]], q.s, q.col || null, q.mat || (q.col ? 'flat' : 'paint'), q.e || .35); });
  // iç karanlık ve lastikler
  const T3 = toyM, TW = T3.W / 2;
  const bx = (x1, x2, w, z1, z2) => { const P = { col: '#0b0c10', mat: 'dark' }, v = (a, b, c, n) => ({ p: [a, b, c], x0: 0, t: 0, n }); [1, -1].forEach(s => { const n = [0, s, 0]; tri.push([v(x1, s * w, z1, n), v(x2, s * w, z1, n), v(x2, s * w, z2, n), P], [v(x1, s * w, z1, n), v(x2, s * w, z2, n), v(x1, s * w, z2, n), P]); const e = [s, 0, 0], X = s > 0 ? x2 : x1; tri.push([v(X, -w, z1, e), v(X, w, z1, e), v(X, w, z2, e), P], [v(X, -w, z1, e), v(X, w, z2, e), v(X, -w, z2, e), P]); }); };
  for (let k = 0, n = 24, a = R + .22, d = (F - R - .44 - nose * .5) / n; k < n; k++) { const x = a + d * k, z = Math.min(m.wr * 2.35, Math.min(top(x), top(x + d)) - .13); bx(x, x + d + .001, W - .3, Math.max(.17, bot(x) + .01), z); }
  tri.forEach(r => r.slice(0, 3).forEach(v => { if (!v.o) { v.o = v.p; v.p = toyWarp(m, v.p); } }));
  T3.wx.forEach(x => [1, -1].forEach(s => {
    { const A = (T3.ra || T3.wr * 1.13) * (x < 0 && m.seg < 3 ? 1.22 : 1.03), w = s * (TW - (m.seg === 3 ? .26 : x < 0 ? .12 : .2)), P = { col: '#0b0c10', mat: 'dark' }, c = (k) => ({ p: [x + Math.cos(k) * A, w, T3.wr + Math.sin(k) * A], x0: 0, t: 0, n: [0, s, 0] }); for (let k = 0; k < 12; k++) tri.push([c(k / 12 * Math.PI), c((k + 1) / 12 * Math.PI), { p: [x, w, T3.wr], x0: 0, t: 0, n: [0, s, 0] }, P]); } // davlumbaz içi
    const r = T3.wr, o = s * (TW - (T3.inset ?? .03)), i = s * (TW - .33), N = 30, T = { col: '#17181c', mat: 'tyre' }; let a, b;
    for (let k = 0; k < N; k++) { const u = k / N * Math.PI * 2, v = (k + 1) / N * Math.PI * 2, q = (an, w, rr, n) => ({ p: [x + Math.cos(an) * rr, w, r + Math.sin(an) * rr], x0: 0, t: 0, n: n || [Math.cos(an), 0, Math.sin(an)] }), nf = [0, s, 0], e = r * .9;
      a = [q(u, i, r), q(v, i, r), q(v, o - s * .05, r), q(u, o - s * .05, r)]; tri.push([a[0], a[1], a[2], T], [a[0], a[2], a[3], T]);
      b = [q(u, o - s * .05, r), q(v, o - s * .05, r), q(v, o, e), q(u, o, e)]; tri.push([b[0], b[1], b[2], T], [b[0], b[2], b[3], T]); tri.push([q(u, o, e, nf), q(v, o, e, nf), { p: [x, o, r], x0: 0, t: 0, n: nf }, T]); }
  }));
  tri.forEach(r => r.slice(0, 3).forEach(v => { if (!v.o) v.o = v.p; }));
  return tri;
}

/* ---------- Yüzey resimleri: camlar, farlar, ızgara, kapı çizgileri ---------- */
const TEX = 200, TEXW = 1200, TEXH = 420;
const LAMPC = ['#5d6a76', '#b8c6d2', '#8897a5', '#343d47'], HOUSING = { '#26303a': LAMPC, '#1c2229': LAMPC, '#7a0d14': ['#5e0a10', '#b3121d', '#7a0d14'], '#8c0f18': ['#6a0b12', '#c81824', '#7a0d14'], '#c9141f': ['#8c0f18', '#e02330', '#8c0f18'], '#b50f1c': ['#7a0d14', '#d21a28', '#7a0d14'] };
function penFor(g) {
  const path = (pts, r) => { const c = r ? rounded([...pts, pts[0], pts[1]].map((p, i, A) => p), r) : pts; g.beginPath(); (r ? c.slice(1, -1) : c).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); };
  return { g,
    poly(pts, c, r) { path(pts, r); const zs = pts.map(p => p[1]), a = Math.min(...zs), b = Math.max(...zs), L = HOUSING[c]; // far ve stop: cam gövde geçişi
      if (L) { const q = g.createLinearGradient(0, b, 0, a); L.forEach((k, i) => q.addColorStop(i / (L.length - 1), k)); g.fillStyle = q; g.fill(); g.strokeStyle = 'rgba(8,9,12,.85)'; g.lineWidth = .016; g.stroke(); return; } g.fillStyle = c; g.fill(); }, edge(pts, c, w, r) { path(pts, r); g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); },
    line(pts, c = 'rgba(0,0,0,.6)', w = .014, r = .05) { g.strokeStyle = c; g.lineWidth = w < .02 ? w * 1.15 : w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); (pts.length > 2 ? rounded(pts, r) : pts).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); },
    circ(x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }, ring(x, y, r, c, w) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); },
    rect(x, y, w, h, c, r = .01) { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); },
    lamp(x, y, r) { this.circ(x, y, r * 1.2, '#70777f'); this.circ(x, y, r * 1.14, '#e3e8ec'); this.circ(x, y, r * .98, '#4c565f'); const q = g.createRadialGradient(x - r * .25, y + r * .35, r * .05, x, y, r * .95); q.addColorStop(0, '#ffffff'); q.addColorStop(.45, '#dfe9f0'); q.addColorStop(1, '#8c9aa6'); this.circ(x, y, r * .92, q); g.save(); g.beginPath(); g.arc(x, y, r * .9, 0, 7); g.clip(); for (let k = -3; k <= 3; k++) this.line([[x + k * r * .26, y - r], [x + k * r * .26, y + r]], 'rgba(70,85,100,.28)', r * .05); g.restore(); },
  };
}
function carTex(m) {
  const make = (fn, mirror) => { const c = document.createElement('canvas'); c.width = TEXW; c.height = TEXH; const g = c.getContext('2d', { willReadFrequently: true }); [1, -1].slice(0, mirror ? 2 : 1).forEach(s => { g.setTransform(TEX * s, 0, 0, -TEX, TEXW / 2, TEXH); g.save(); if (mirror) { g.beginPath(); g.rect(-.002, -1, 4, 5); g.clip(); } if (fn) fn(penFor(g)); g.restore(); }); return g.getImageData(0, 0, TEXW, TEXH).data; };
  const door = d => { // kapı çizgileri ve kollar ortak
    (m.doors || []).forEach(q => d.line(q, 'rgba(0,0,0,.62)', .013, .06)); (m.handles || []).forEach(([x, z, c]) => d.rect(x, z, .17, .028, c || 'rgba(0,0,0,.45)'));
  };
  return { side: make(d => { if (m.side) m.side(d); door(d); }), front: make(m.front, true), rear: make(m.rear, true), hood: make(d => { d.g.save(); if (m.hood) m.hood(d); d.g.restore(); }), win: make(d => { (m.win || []).forEach(w => d.poly(w, '#fff', m.winR || .05)); d.g.globalCompositeOperation = 'source-atop'; (m.pillars || []).forEach(q => d.line(q.p || q, q.c || '#ff0000', q.w || .05, .02)); }) };
}
// hood resmi (x, |w|): yatay x, dikey w

/* ---------- Işık ---------- */
const hexRgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const VIEWS = { iso: V3(1, 1, .8165), side: V3(0, 1, .0001) };
function envLight(x, y, z) { // stüdyo: parlak tavan, ufukta koyu çizgi, sıcak zemin
  if (z < -.04) return .2 + .12 * Math.max(0, 1 + z); const band = sstep(-.04, .1, z); return .25 + band * (.62 - .25 * z) + .75 * sstep(.62, .78, z) * sstep(.99, .9, z);
}
const bakeCache = {};
function bakeCar(key, m, dir, q = 3) { // dir 0-3 izometrik, 4 yan görünüş; sonuç: boya payı + sabit renk
  const id = key + dir + '/' + q; if (bakeCache[id]) return bakeCache[id];
  const SS = 2, side = dir === 4, s = dir < 2 || side ? 1 : -1, alongX = side || dir % 2 === 0, K = q * SS * CAR_M, v = side ? VIEWS.side : VIEWS.iso, cL = side ? V3(.25, .75, .75) : V3(.28, .62, .85);
  const mesh = m.mesh || (m.mesh = carMesh(m)), tex = m.tex || (m.tex = carTex(m));
  const wpos = p => alongX ? [s * p[0], p[1], p[2]] : [p[1], s * p[0], p[2]];
  const proj = side ? p => [p[0] * 45.25 * K, -p[2] * 45.25 * K] : p => [(p[0] - p[1]) * 32 * K, (p[0] + p[1]) * 16 * K - p[2] * 39.19 * K];
  let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9; const seen = new Map();
  const get = a => { let o = seen.get(a); if (!o) { const w = wpos(a.p), n = wpos(a.n), [x, y] = proj(w); o = { x, y, d: w[0] * v[0] + w[1] * v[1] + w[2] * v[2], n, a }; seen.set(a, o); x1 = Math.min(x1, x); y1 = Math.min(y1, y); x2 = Math.max(x2, x); y2 = Math.max(y2, y); } return o; };
  const T = mesh.map(t => [get(t[0]), get(t[1]), get(t[2]), t[3]]); x1 = Math.floor(x1 / SS) * SS - 4; y1 = Math.floor(y1 / SS) * SS - 4; { const P = Math.ceil(q) * SS; x1 -= P; y1 -= P; x2 += P; y2 += P; } const Wp = (Math.ceil((x2 - x1) / SS) + 3) * SS, Hp = (Math.ceil((y2 - y1) / SS) + 3) * SS, N = Wp * Hp;
  const zb = new Float32Array(N).fill(-1e9), ti = new Int32Array(N).fill(-1), bu = new Float32Array(N), bv = new Float32Array(N), Ra = m.ra || m.wr * 1.13, hw = m.W / 2;
  T.forEach((t, i) => {
    const [a, b, c, part] = t, ax = a.x - x1, ay = a.y - y1, bx = b.x - x1, by = b.y - y1, cx = c.x - x1, cy = c.y - y1, D = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay); if (Math.abs(D) < 1e-6) return;
    const X1 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), X2 = Math.min(Wp - 1, Math.ceil(Math.max(ax, bx, cx))), Y1 = Math.max(0, Math.floor(Math.min(ay, by, cy))), Y2 = Math.min(Hp - 1, Math.ceil(Math.max(ay, by, cy))), body = part === 'body';
    for (let y = Y1; y <= Y2; y++) for (let x = X1; x <= X2; x++) {
      const px = x + .5, py = y + .5, u = ((px - ax) * (cy - ay) - (cx - ax) * (py - ay)) / D, w = ((bx - ax) * (py - ay) - (px - ax) * (by - ay)) / D; if (u < -.0001 || w < -.0001 || u + w > 1.0001) continue;
      const d = a.d + (b.d - a.d) * u + (c.d - a.d) * w, k = y * Wp + x; if (d <= zb[k]) continue;
      if (body) { const A = a.a.p, B = b.a.p, C = c.a.p, X = A[0] + (B[0] - A[0]) * u + (C[0] - A[0]) * w, Y = A[1] + (B[1] - A[1]) * u + (C[1] - A[1]) * w, Z = A[2] + (B[2] - A[2]) * u + (C[2] - A[2]) * w; if (Math.abs(Y) > hw * .72 && a.a.t * (1 - u - w) + b.a.t * u + c.a.t * w < .7 && m.wx.some(q => { const dx = X - q, dz = Z - m.wr; return dx * dx + dz * dz < Ra * Ra; })) continue; }
      zb[k] = d; ti[k] = i; bu[k] = u; bv[k] = w;
    }
  });
  const w = Wp / SS, h = Hp / SS, out = { w, h, x: x1 / SS / q, y: y1 / SS / q, q, D: new Float32Array(w * h), C: new Float32Array(w * h * 3), A: new Float32Array(w * h) }, sm = (t, u, z) => { const x = Math.round(TEXW / 2 + u * TEX), y = Math.round(TEXH - z * TEX); return x < 0 || y < 0 || x >= TEXW || y >= TEXH ? -1 : (y * TEXW + x) * 4; }, H = V3(cL[0] + v[0], cL[1] + v[1], cL[2] + v[2]), roofC = m.roofC && hexRgb(m.roofC), hwo = m.o.W / 2;
  for (let k = 0; k < N; k++) {
    if (ti[k] < 0) continue; const [a, b, c, part] = T[ti[k]], u = bu[k], wv = bv[k], l0 = 1 - u - wv, o = Math.floor(Math.floor(k / Wp) / SS) * w + Math.floor(k % Wp / SS);
    const mixA = f => f(a) * l0 + f(b) * u + f(c) * wv; let [nx, ny, nz] = V3(mixA(q => q.n[0]), mixA(q => q.n[1]), mixA(q => q.n[2])), nv = nx * v[0] + ny * v[1] + nz * v[2]; if (nv < 0) { nx = -nx; ny = -ny; nz = -nz; nv = -nv; }
    const A = a.a, B = b.a, C = c.a, X = A.x0 * l0 + B.x0 * u + C.x0 * wv, Y = A.o[1] * l0 + B.o[1] * u + C.o[1] * wv, Z = A.o[2] * l0 + B.o[2] * u + C.o[2] * wv, tt = A.t * l0 + B.t * u + C.t * wv, cn = alongX ? [s * nx, ny, nz] : [s * ny, nx, nz];
    const rx = 2 * nv * nx - v[0], ry = 2 * nv * ny - v[1], rz = 2 * nv * nz - v[2], env = envLight(rx, ry, rz), fr = Math.pow(1 - nv, 5), lit = Math.max(0, nx * cL[0] + ny * cL[1] + nz * cL[2]), sp = Math.pow(Math.max(0, nx * H[0] + ny * H[1] + nz * H[2]), 70), low = .42 + .58 * sstep(.1, .68, Z);
    const sheen = sstep(.5, .95, nz) * .16 * Math.cos((X / m.o.L + Y / m.o.W * .5) * 5.2 - .5), D = (.27 + .78 * lit + .12 * Math.max(0, nz) + sheen) * low; let paint = 1, col = null, gl = 0, S = (.085 + .6 * fr) * env * 215 + sp * 110, tcol = null, ta = 0;
    if (typeof part === 'object') { if (part.mat === 'dark') { col = [10, 11, 15]; S = 0; } else if (part.mat === 'tyre') { col = hexRgb(part.col); S = 8 * env; } else if (part.mat === 'chrome') { col = [190, 197, 205].map(q => q * (.35 + .75 * env)); S = sp * 90; gl = 2; } else if (part.col) { col = hexRgb(part.col); S = .05 * env * 160 + sp * 40; } if (col) paint = 0; }
    else if (part === 'cab') {
      let glass = 0; const gz = Math.max(0, Math.min(1, (Z - m.belt) / .5)), gs = tt < .35 ? X * .8 + Z * .6 : Y * .7 + Z, glassC = [13, 16, 21].map((v, i) => v + [34, 38, 44][i] * gz * gz + (sstep(.02, .0, Math.abs(((gs + 9) % 1.1) - .42) - .17) * [9, 10, 12][i]));
      if (tt < .35) { const i = sm(tex.win, X, Z); if (i >= 0) { glass = tex.win[i + 3] / 255; if (glass && tex.win[i + 1] < 128) { const gk = 1 - tex.win[i + 1] / 255; tcol = [18, 20, 24]; ta = gk; } } }
      else if (m.ws && X > m.ws[0] && tt > .9) glass = 1; else if (m.rw && X < m.rw[0] && X > m.rw[1] && tt > .9) glass = 1; else if (roofC && tt > .2) { tcol = roofC; ta = 1; } else if (m.glassRoof && tt > 1.05 && X > m.glassRoof[0] && X < m.glassRoof[1]) glass = 1;
      if (tt < .35 && m.blackTop && !glass) { tcol = [18, 20, 24]; ta = 1; }
      if (glass) { paint = 1 - glass; col = glassC; gl = glass; const Sg = (.05 + .55 * fr) * env * 190 + sp * 140; S = S * (1 - glass) + Sg * glass; }
    } else {
      const f = cn[0] > Math.max(m.ft || .5, Math.abs(cn[1]) * .9, cn[2] * (m.fk || .75)), r = -cn[0] > Math.max(.5, Math.abs(cn[1]) * .9, cn[2] * .75); let t, i;
      if (f) { t = tex.front; i = sm(t, Y, Z); } else if (r) { t = tex.rear; i = sm(t, Y, Z); } else if (tt > .8) { t = tex.hood; i = sm(t, X, Math.abs(Y)); } else { t = tex.side; i = sm(t, X, Z); }
      if (i >= 0 && t[i + 3]) { tcol = [t[i], t[i + 1], t[i + 2]]; ta = t[i + 3] / 255; }
    }
    let cr = S, cg = S, cb = S * 1.02, dp = D * paint;
    if (col) { const e = gl === 2 ? 1 : D; cr += col[0] * e * (1 - paint); cg += col[1] * e * (1 - paint); cb += col[2] * e * (1 - paint); }
    if (ta) { const bright = (tcol[0] + tcol[1] + tcol[2]) / 765, e = bright > .6 ? .75 + .3 * D : .5 + .55 * D; dp *= 1 - ta; cr = cr * (1 - ta * .6) + tcol[0] * e * ta; cg = cg * (1 - ta * .6) + tcol[1] * e * ta; cb = cb * (1 - ta * .6) + tcol[2] * e * ta; }
    out.D[o] += dp; out.C[o * 3] += Math.min(255, cr); out.C[o * 3 + 1] += Math.min(255, cg); out.C[o * 3 + 2] += Math.min(255, cb); out.A[o] += 1;
  }
  return bakeCache[id] = out;
}
const spriteCache = new Map();
function carSprite(key, m, dir, color, q) { // boyayı uygula
  const id = key + dir + color + '/' + q; let c = spriteCache.get(id); if (c) return c;
  const b = bakeCar(key, m, dir, q), rgb = hexRgb(color); c = document.createElement('canvas'); c.width = b.w; c.height = b.h; const g = c.getContext('2d'), im = g.createImageData(b.w, b.h), d = im.data;
  for (let i = 0; i < b.A.length; i++) { const n = b.A[i]; if (!n) continue; for (let k = 0; k < 3; k++) d[i * 4 + k] = (rgb[k] * b.D[i] + b.C[i * 3 + k]) / n; d[i * 4 + 3] = n / 4 * 255; }
  g.putImageData(im, 0, 0); c.ox = b.x; c.oy = b.y; c.q = b.q; spriteCache.set(id, c); if (spriteCache.size > 160) spriteCache.delete(spriteCache.keys().next().value); return c;
}

/* ---------- Jantlar ---------- */
function drawRim(g, x, r, kind, spin = 0, col) { // birim: kare, z yukarı
  const old = kind === 'steel' || kind === 'cap', c = col || { steel: '#aeb5bc', cap: '#c3c9cf', multi: '#c9cfd5', five: '#ccd2d8', y: '#b9c0c7', dark: '#3a3f47', gold: '#d9a02c', turbine: '#bcc3ca' }[kind] || '#c9cfd5', R = r * (old ? .7 : .8);
  const arc = (q, f, dx = 0, dy = 0) => { g.fillStyle = f; g.beginPath(); g.arc(x + dx, r + dy, q, 0, 7); g.fill(); }, ring = (q, f, w) => { g.strokeStyle = f; g.lineWidth = w; g.beginPath(); g.arc(x, r, q, 0, 7); g.stroke(); }, grad = (a, b) => { const q = g.createLinearGradient(x - R * .5, r + R, x + R * .5, r - R); q.addColorStop(0, a); q.addColorStop(1, b); return q; };
  ring(r * .9, 'rgba(255,255,255,.07)', r * .03); arc(R * 1.05, '#08090b'); arc(R, grad(shade(c, 1.5), shade(c, .5)));
  const spoke = (n, w1, w2, off = 0) => { [[shade(c, .42), R * .05, -R * .05], [null, 0, 0]].forEach(([f, dx, dy]) => { g.fillStyle = f || grad(shade(c, 1.35), shade(c, .78)); for (let i = 0; i < n; i++) { const a = spin + off + i * 2 * Math.PI / n, cs = Math.cos(a), sn = Math.sin(a), p = (l, w) => [x + dx + cs * l - sn * w, r + dy + sn * l + cs * w]; g.beginPath(); g.moveTo(...p(0, -w1)); g.lineTo(...p(R * .93, -w2)); g.lineTo(...p(R * .93, w2)); g.lineTo(...p(0, w1)); g.fill(); } }); };
  if (old) { arc(R * .84, grad(shade(c, .55), shade(c, .95))); arc(R * .74, grad(shade(c, 1.2), shade(c, .7))); if (kind === 'steel') for (let i = 0; i < 10; i++) { const a = spin + i * Math.PI / 5; g.fillStyle = '#17191d'; g.beginPath(); g.arc(x + Math.cos(a) * R * .62, r + Math.sin(a) * R * .62, R * .075, 0, 7); g.fill(); } arc(R * .44, grad('#ffffff', '#7d858d')); arc(R * .3, grad('#b9c0c7', '#f4f7f9')); return; }
  arc(R * .88, '#0d0e11'); arc(R * .6, '#3d4249'); ring(R * .46, '#25282d', R * .05); arc(R * .3, '#1b1d21');
  if (kind === 'multi') spoke(10, R * .06, R * .06); else if (kind === 'y') { spoke(5, R * .09, R * .05, .17); spoke(5, R * .09, R * .05, -.17); } else if (kind === 'turbine') spoke(14, R * .035, R * .075); else spoke(5, R * .17, R * .12);
  ring(R * .93, grad(shade(c, 1.6), shade(c, .6)), R * .07); arc(R * .19, grad(shade(c, 1.4), shade(c, .6))); arc(R * .1, '#24272c');
}
// izometrik araç: (x, y, z) merkezinde, dir 0 +x, 1 +y, 2 -x, 3 -y
function drawModel(g, key, m, x, y, z, dir, look, q = 3) {
  const s = dir < 2 ? 1 : -1, alongX = dir % 2 === 0, c = carSprite(key, m, dir, look.c, q), [a, b] = iso(x, y, z), F = m.L / 2 * CAR_M, W = m.W / 2 * CAR_M;
  if (!look.noShadow) { const G = (l, w) => alongX ? iso(x + s * l, y + w, 0) : iso(x + w, y + s * l, 0); [[.1, .08], [.05, .12], [0, .18], [-.06, .28]].forEach(([e, al]) => { g.fillStyle = `rgba(16,18,30,${al})`; g.beginPath(); rounded([G(-F - e, -W), G(F + e, -W - e), G(F + e, W + e), G(-F - e, W + e), G(-F - e, -W - e), G(F + e, -W - e)], 9).slice(1, -1).forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.fill(); }); }
  g.drawImage(c, a + c.ox, b + c.oy, c.width / c.q, c.height / c.q);
  const w = (m.W / 2 - (m.inset ?? .03) + .004) * CAR_M, o = alongX ? [x, y + w, z] : [x + w, y, z], U = alongX ? [s, 0, 0] : [0, s, 0];
  plane(g, o, U, [0, 0, 1], () => m.wx.forEach(q => drawRim(g, q * CAR_M, m.wr * CAR_M, look.rim || m.rim, look.spin)));
}
function drawModelSide(g, key, m, look, spin, q = 4) { // (uzunluk, yükseklik) birimlerinde, z yukarı
  const c = carSprite(key, m, 4, look.c, q), k = 1 / 45.25; g.save(); g.scale(k, -k); g.drawImage(c, c.ox, c.oy, c.width / c.q, c.height / c.q); g.restore(); m.wx.forEach(x => drawRim(g, x * CAR_M, m.wr * CAR_M, look.rim || m.rim, spin));
}
