'use strict';
// İzometrik çizim. Fotoğraflı arabalar (foto.js) dışında her şey kodla çiziliyor.
const ISO_X = 32, ISO_Y = 16, ISO_Z = 39;
const iso = (x, y, z = 0) => [(x - y) * ISO_X, (x + y) * ISO_Y - z * ISO_Z];
const unIso = (sx, sy) => [(sx / ISO_X + sy / ISO_Y) / 2, (sy / ISO_Y - sx / ISO_X) / 2];

const shadeCache = {};
function shade(hex, f) {
  const k = hex + f.toFixed(2);
  if (shadeCache[k]) return shadeCache[k];
  const n = parseInt(hex.slice(1), 16);
  const ch = [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(f > 1 ? v + (255 - v) * (f - 1) : v * f));
  return shadeCache[k] = `rgb(${ch})`;
}
function poly(g, pts, fill, stroke, lw = 1) {
  g.beginPath();
  pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
  g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); }
}
const ground = (g, x1, y1, x2, y2, c, z = 0) => poly(g, [iso(x1, y1, z), iso(x2, y1, z), iso(x2, y2, z), iso(x1, y2, z)], c);
function box(g, x, y, z, w, d, h, c) {
  const X = x + w, Y = y + d, Z = z + h, st = shade(c, .55);
  poly(g, [iso(x, y, Z), iso(X, y, Z), iso(X, Y, Z), iso(x, Y, Z)], shade(c, 1.15), st, .8);
  poly(g, [iso(x, Y, Z), iso(X, Y, Z), iso(X, Y, z), iso(x, Y, z)], shade(c, .95), st, .8);
  poly(g, [iso(X, y, Z), iso(X, Y, Z), iso(X, Y, z), iso(X, y, z)], shade(c, .75), st, .8);
}
function cyl(g, x, y, z, r, h, c) {
  const [bx, by] = iso(x, y, z), [, ty] = iso(x, y, z + h), rx = r * 45, ry = r * 22.6;
  g.lineWidth = .8; g.strokeStyle = shade(c, .55);
  g.fillStyle = shade(c, .85); g.beginPath(); g.ellipse(bx, by, rx, ry, 0, 0, Math.PI); g.lineTo(bx - rx, ty); g.ellipse(bx, ty, rx, ry, 0, Math.PI, 0, true); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = shade(c, 1.15); g.beginPath(); g.ellipse(bx, ty, rx, ry, 0, 0, 7); g.fill(); g.stroke();
}
// Dik bir yüzeye düz çizim yapmak için: u yatay, v yukarı
function plane(g, o, u, v, fn) {
  const O = iso(...o), U = iso(...u), V = iso(...v);
  g.save(); g.transform(U[0], U[1], V[0], V[1], O[0], O[1]); fn(); g.restore();
}

/* ---------- Arabalar ---------- */
const GLASS = '#26384f';
function wheel(g, x, r, look, spin) {
  const c = look.rim === 3 ? '#e8b430' : '#d5dae0';
  g.fillStyle = '#15171c'; g.beginPath(); g.arc(x, r, r, 0, 7); g.fill();
  g.fillStyle = look.rim === 1 ? '#2b3038' : c; g.beginPath(); g.arc(x, r, r * .62, 0, 7); g.fill();
  g.strokeStyle = look.rim === 1 ? c : '#7b838d'; g.lineWidth = r * .16;
  if (look.rim === 2) { g.beginPath(); g.arc(x, r, r * .38, 0, 7); g.stroke(); return; }
  const n = look.rim === 1 ? 5 : 4;
  g.beginPath();
  for (let i = 0; i < n; i++) { const a = (spin || 0) + i * 2 * Math.PI / n; g.moveTo(x, r); g.lineTo(x + Math.cos(a) * r * .58, r + Math.sin(a) * r * .58); }
  g.stroke();
}
const dullCache = {};
function dull(hex, k) { // solmuş boya
  const id = hex + k.toFixed(2); if (dullCache[id]) return dullCache[id];
  const a = parseInt(hex.slice(1), 16), b = 0x9b948a, mix = s => Math.round((a >> s & 255) * (1 - k) + (b >> s & 255) * k).toString(16).padStart(2, '0');
  return dullCache[id] = '#' + mix(16) + mix(8) + mix(0);
}
// Hasar arabanın üstünde görünür: boya solar, kaporta göçer ve paslanır
function worn(look) {
  const p = look.parts; if (!p || (p.boya >= 75 && p.kaporta >= 75)) return look;
  return Object.assign({}, look, { c: p.boya < 75 ? dull(look.c, (75 - p.boya) / 75 * .65) : look.c, wear: p.kaporta < 75 ? Math.min(WEAR_AT.length, Math.ceil((75 - p.kaporta) / 14)) : 0 });
}
const WEAR_AT = [[.5, .4], [.1, .62], [.88, .5], [.34, .7], [.66, .62]];
const frontX = m => m.body[m.body.length - 1][0], rearX = m => m.body[0][0];
function sideBody(g, m, look, f, spin) {
  const c = look.c;
  poly(g, m.body, shade(c, f), shade(c, .45), .02);
  const b = m.body[0][1], F = frontX(m), R = rearX(m);
  g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(R + .02, b, F - R - .04, .05);
  g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(R + .1, m.body[1][1] - .08, (F - R) * .72, .025);
  // kapı
  const d1 = m.cabin[0][0] + .18, d2 = m.cabin[m.cabin.length - 1][0] - .02, top = m.body[1][1] + .02;
  g.strokeStyle = shade(c, .5); g.lineWidth = .016;
  g.beginPath(); g.moveTo(d2, top); g.lineTo(d2 - .04, b + .07); g.moveTo((d1 + d2) / 2, top); g.lineTo((d1 + d2) / 2, b + .07); g.stroke();
  g.fillStyle = '#eef1f4'; g.fillRect((d1 + d2) / 2 + .05, top - .13, .1, .025);
  for (let i = 0; i < (look.wear || 0); i++) {
    const [u, v] = WEAR_AT[i], x = R + (F - R) * u, y = b + (m.body[1][1] - b) * v, r = .075 + (i % 3) * .018;
    g.fillStyle = shade(c, .55); g.beginPath(); g.ellipse(x, y, r * 1.5, r, .3, 0, 7); g.fill();
    g.fillStyle = i % 2 ? shade(c, .4) : '#8a4b24'; g.beginPath(); g.ellipse(x + .015, y - .01, r, r * .6, .3, 0, 7); g.fill();
  }
  // farlar
  const fh = m.body[m.body.length - 2][1];
  g.fillStyle = '#fff3b8'; g.fillRect(F - .1, fh - .1, .09, .07);
  g.fillStyle = '#c81f2c'; g.fillRect(R + .01, m.body[1][1] - .16, .07, .09);
  m.wheels.forEach(x => {
    g.fillStyle = '#101218'; g.beginPath(); g.arc(x, m.r, m.r * 1.2, 0, Math.PI); g.lineTo(x - m.r * 1.2, b); g.lineTo(x + m.r * 1.2, b); g.fill();
    wheel(g, x, m.r, look, spin);
  });
}
function sideCabin(g, m, look, f) {
  const c = m.twoTone ? '#f4efe2' : look.c, p = m.cabin;
  poly(g, p, shade(c, f), shade(c, .45), .02);
  const cx = p.reduce((a, q) => a + q[0], 0) / p.length, cy = p.reduce((a, q) => a + q[1], 0) / p.length;
  poly(g, p.map(q => [cx + (q[0] - cx) * .82, cy + (q[1] - cy) * .7]), GLASS);
  g.fillStyle = shade(c, f); g.fillRect(cx - .03, p[0][1], .06, Math.max(...p.map(q => q[1])) - p[0][1] - .03);
}
const spoilerAt = m => [rearX(m) + .02, m.body[1][1]];

function drawCarSideBase(g, look, spin) { // yarış görünümü, (uzunluk, yükseklik) birimlerinde
  look = worn(look);
  const m = MODELS[look.m];
  sidePool(g, look);
  if (photoOf(look)) { photoSide(g, look, spin); return; }
  sideCabin(g, m, look, 1); sideBody(g, m, look, .95, spin);
  if (look.stripe) { g.fillStyle = STRIPES[look.stripe]; g.fillRect(rearX(m) + .1, m.body[0][1] + .1, frontX(m) - rearX(m) - .2, .045); m.wheels.forEach(x => wheel(g, x, m.r, look, spin)); }
  if (look.spoiler) { const [x, h] = spoilerAt(m); g.fillStyle = shade(look.c, .6); g.fillRect(x + .08, h, .04, .15); g.fillRect(x - .06, h + .14, .3, .05); }
}

// dir: 0 +x, 1 +y, 2 -x, 3 -y
function drawCarBase(g, x, y, z, dir, look) {
  look = worn(look);
  const m = MODELS[look.m], s = dir < 2 ? 1 : -1, alongX = dir % 2 === 0, W = m.W / 2;
  const P = (l, w, h) => alongX ? iso(x + s * l, y + w, z + h) : iso(x + w, y + s * l, z + h);
  const V = (l, w, h) => alongX ? [s * l, w, h] : [w, s * l, h];
  const R = rearX(m), F = frontX(m), sideF = alongX ? .97 : .84;
  const G = (l, w) => alongX ? iso(x + s * l, y + w, 0) : iso(x + w, y + s * l, 0);
  if (photoOf(look)) { photoCar(g, x, y, z, dir, look); return; }
  poly(g, [G(R, -W), G(F, -W), G(F, W + .06), G(R, W + .06)], 'rgba(20,22,35,.35)');
  // uzak taraftaki tekerler ve alt gövde
  const end = s > 0 ? F : R, wl = m.wheels[s > 0 ? 1 : 0];
  poly(g, [P(R + .1, W - .05, .08), P(F - .1, W - .05, .08), P(F - .1, W - .05, .3), P(R + .1, W - .05, .3)], '#15171c');
  poly(g, [P(end - s * .12, -W + .05, .08), P(end - s * .12, W - .05, .08), P(end - s * .12, W - .05, .3), P(end - s * .12, -W + .05, .3)], '#15171c');
  poly(g, [P(wl + s * m.r * .8, -W + .03, 0), P(wl + s * m.r * .8, -W + .25, 0), P(wl + s * m.r * .8, -W + .25, .25), P(wl + s * m.r * .8, -W + .03, .25)], '#0c0d11');

  const strips = (p, hw, cabin) => {
    const n = p.length - 1, order = [...Array(n).keys()];
    if (s < 0) order.reverse();
    for (const i of order) {
      const a = p[i], b = p[i + 1], dl = b[0] - a[0], dh = b[1] - a[1], len = Math.hypot(dl, dh) || 1, nl = -dh / len * s, nh = dl / len;
      if (.612 * nl + .5 * nh <= .02) continue;
      const base = cabin && m.twoTone ? '#f4efe2' : look.c, f = .78 + .34 * Math.max(0, nh) + (alongX ? .0 : .12) * Math.max(0, nl);
      const quad = (u1, u2, w1, w2) => {
        const q = (t, w) => P(a[0] + dl * t, w, a[1] + dh * t);
        return [q(u1, w1), q(u2, w1), q(u2, w2), q(u1, w2)];
      };
      poly(g, quad(0, 1, -hw, hw), shade(base, f), shade(base, .5), .8);
      if (cabin && (i === 0 || i === n - 1)) {
        poly(g, quad(.1, .92, -hw * .84, hw * .84), GLASS);
        poly(g, quad(.15, .85, -hw * .6, -hw * .3), 'rgba(255,255,255,.18)');
      } else if (look.stripe && nh > .25) {
        poly(g, quad(0, 1, -.2, -.05), STRIPES[look.stripe]); poly(g, quad(0, 1, .05, .2), STRIPES[look.stripe]);
      }
      if (!cabin && m.bed && i === 1) poly(g, [P(m.bed[0], -hw + .08, a[1]), P(m.bed[1], -hw + .08, a[1]), P(m.bed[1], hw - .08, a[1]), P(m.bed[0], hw - .08, a[1])], '#2b2f38');
      // ön / arka yüz: farlar ve plaka
      const isEnd = s > 0 ? i === n - 1 : i === 0;
      if (!cabin && isEnd) {
        const lamp = s > 0 ? '#fff3b8' : '#d9202e', t1 = s > 0 ? .1 : .55, t2 = s > 0 ? .5 : .85;
        poly(g, quad(t1, t2, -hw * .92, -hw * .58), lamp, '#333', .5); poly(g, quad(t1, t2, hw * .58, hw * .92), lamp, '#333', .5);
        poly(g, s > 0 ? quad(.55, .88, -.17, .17) : quad(.15, .42, -.17, .17), '#fff', '#333', .5);
      }
    }
  };
  strips(m.body, W, false);
  plane(g, [...V(0, W, 0)].map((v, i) => v + [x, y, z][i]), V(1, 0, 0), [0, 0, 1], () => sideBody(g, m, look, sideF, look.spin));
  const cw = W - .09;
  strips(m.cabin, cw, true);
  plane(g, [...V(0, cw, 0)].map((v, i) => v + [x, y, z][i]), V(1, 0, 0), [0, 0, 1], () => sideCabin(g, m, look, sideF));
  if (look.spoiler) {
    const [l, h] = spoilerAt(m), c = shade(look.c, .65);
    [-W * .6, W * .6].forEach(w => poly(g, [P(l + .05, w, h), P(l + .12, w, h), P(l + .12, w, h + .16), P(l + .05, w, h + .16)], c));
    poly(g, [P(l - .06, -W, h + .17), P(l + .2, -W, h + .17), P(l + .2, W, h + .17), P(l - .06, W, h + .17)], shade(look.c, .8), shade(look.c, .4), .8);
  }
}

/* ---------- Eşyalar ---------- */
const DRAW = {
  saksi(g, x, y) {
    cyl(g, x + .5, y + .5, 0, .2, .3, '#c8694e');
    const [a, b] = iso(x + .5, y + .5, .6);
    [[-9, 2, 10], [9, 2, 10], [0, -8, 13], [0, 4, 9]].forEach(([dx, dy, r], i) => { g.fillStyle = ['#3f8f4a', '#4aa356', '#5cb865', '#50aa5c'][i]; g.beginPath(); g.arc(a + dx, b + dy, r, 0, 7); g.fill(); });
  },
  lastikler(g, x, y) { for (let i = 0; i < 4; i++) cyl(g, x + .5 + (i % 2) * .04, y + .5, i * .19, .31, .18, '#3a3e48'); cyl(g, x + .52, y + .5, .76, .15, .005, '#181a20'); },
  varil(g, x, y) { cyl(g, x + .5, y + .5, 0, .27, .38, '#2f7fd6'); cyl(g, x + .5, y + .5, .38, .27, .38, '#2f7fd6'); cyl(g, x + .6, y + .45, .76, .05, .03, '#e8edf2'); },
  dolap(g, x, y) {
    box(g, x + .12, y + .18, .08, .76, .6, .85, '#d8402f');
    plane(g, [x + .12, y + .78, .08], [.76, 0, 0], [0, 0, .85], () => { for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(.06, .06 + i * .23, .88, .19); g.fillStyle = '#e8edf2'; g.fillRect(.3, .17 + i * .23, .4, .035); } });
  },
  cay(g, x, y) {
    box(g, x + .1, y + .15, 0, .8, .7, .6, '#a8713f');
    cyl(g, x + .35, y + .42, .6, .13, .2, '#d5dae0'); cyl(g, x + .35, y + .42, .8, .09, .14, '#c8694e');
    cyl(g, x + .7, y + .65, .6, .05, .12, '#b5331b'); cyl(g, x + .72, y + .35, .6, .05, .12, '#b5331b');
    const [a, b] = iso(x + .35, y + .42, 1.05), t = performance.now() / 600;
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i < 12; i++) g.lineTo(a + Math.sin(t + i * .5) * 3, b - i * 1.6);
    g.stroke();
  },
  kanepe(g, x, y, r) {
    const c = '#1f9a8a';
    if (r % 2) { box(g, x + .08, y + .08, 0, .25, 1.84, .7, c); box(g, x + .33, y + .08, 0, .55, 1.84, .34, c); box(g, x + .33, y + 1.74, 0, .55, .18, .5, c); }
    else { box(g, x + .08, y + .08, 0, 1.84, .25, .7, c); box(g, x + .08, y + .33, 0, 1.84, .55, .34, c); box(g, x + 1.74, y + .33, 0, .18, .55, .5, c); }
  },
  kedi(g, x, y) {
    const [a, b] = iso(x + .5, y + .5), t = performance.now() / 500, c = '#f0993a';
    g.fillStyle = 'rgba(20,22,35,.25)'; g.beginPath(); g.ellipse(a, b + 1, 14, 6, 0, 0, 7); g.fill();
    g.strokeStyle = c; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(a + 9, b - 3); g.quadraticCurveTo(a + 20, b - 6, a + 17 + Math.sin(t) * 4, b - 18); g.stroke();
    g.fillStyle = c; g.beginPath(); g.ellipse(a, b - 8, 10, 10, 0, 0, 7); g.fill();
    g.fillStyle = '#fff3df'; g.beginPath(); g.ellipse(a - 2, b - 6, 5, 7, 0, 0, 7); g.fill();
    g.fillStyle = c; g.beginPath(); g.arc(a - 2, b - 21, 8, 0, 7); g.fill();
    poly(g, [[a - 9, b - 24], [a - 8, b - 33], [a - 3, b - 28]], c); poly(g, [[a + 5, b - 24], [a + 5, b - 33], [a - 1, b - 28]], c);
    g.fillStyle = '#222'; const blink = Math.sin(t * .7) > .97 ? .5 : 1.8;
    g.beginPath(); g.ellipse(a - 5, b - 21, 1.3, blink, 0, 0, 7); g.ellipse(a + 1, b - 21, 1.3, blink, 0, 0, 7); g.fill();
    g.fillStyle = '#e86a7e'; g.fillRect(a - 3, b - 18, 2, 1.5);
  },
  otomat(g, x, y) {
    box(g, x + .12, y + .15, 0, .76, .7, 1.5, '#d8402f');
    plane(g, [x + .12, y + .85, 0], [.76, 0, 0], [0, 0, 1.5], () => {
      g.fillStyle = '#e9f6ff'; g.fillRect(.08, .35, .6, .57);
      ['#f58a1f', '#6cb644', '#ffc629'].forEach((c, i) => { g.fillStyle = c; for (let k = 0; k < 4; k++) g.fillRect(.12 + k * .14, .4 + i * .18, .09, .11); });
      g.fillStyle = '#222'; g.fillRect(.1, .08, .55, .14); g.fillStyle = '#ffc629'; g.fillRect(.76, .55, .14, .16);
    });
  },
  masa(g, x, y, r) {
    const [w, d] = r % 2 ? [1, 2] : [2, 1];
    [[.15, .15], [w - .27, .15], [.15, d - .27], [w - .27, d - .27]].forEach(([a, b]) => box(g, x + a, y + b, 0, .12, .12, .45, '#4a3424'));
    box(g, x + .1, y + .1, .45, w - .2, d - .2, .25, '#8a5a34');
    ground(g, x + .2, y + .2, x + w - .2, y + d - .2, '#3f9f55', .7);
    for (let i = 0; i < 5; i++) {
      const t = .35 + i * .32, p = r % 2 ? [[x, y + t], [x + 1, y + t]] : [[x + t, y], [x + t, y + 1]];
      const A = iso(p[0][0], p[0][1], .8), B = iso(p[1][0], p[1][1], .8);
      g.strokeStyle = '#d5dae0'; g.lineWidth = 2; g.beginPath(); g.moveTo(...A); g.lineTo(...B); g.stroke();
      [.3, .5, .7].forEach(k => { g.fillStyle = i % 2 ? '#e4432f' : '#2f7fd6'; g.fillRect(A[0] + (B[0] - A[0]) * k - 2, A[1] + (B[1] - A[1]) * k - 3, 4, 7); });
    }
  },
  neon(g, x, y) {
    box(g, x + .42, y + .42, 0, .16, .16, 1, '#4a5060');
    box(g, x + .05, y + .4, 1, .9, .2, .75, '#232a40');
    const onn = Math.sin(performance.now() / 300) > -.85;
    plane(g, [x + .05, y + .6, 1], [.9, 0, 0], [0, 0, .75], () => {
      g.save(); g.shadowColor = '#ff4fd0'; g.shadowBlur = onn ? 12 : 0; g.strokeStyle = onn ? '#ff8ae2' : '#7a4a70'; g.lineWidth = .04; g.strokeRect(.06, .08, .88, .84);
      g.scale(1, -1); g.fillStyle = onn ? '#7df3ff' : '#4a7a80'; g.font = '900 .36px Arial'; g.textAlign = 'center'; g.fillText('AÇIK', .5, -.38); g.restore();
    });
  },
  atari(g, x, y) {
    box(g, x + .15, y + .15, 0, .7, .7, .75, '#8450b8'); box(g, x + .15, y + .15, .75, .7, .45, .75, '#8450b8');
    const t = Math.floor(performance.now() / 250);
    plane(g, [x + .15, y + .6, .75], [.7, 0, 0], [0, 0, .75], () => {
      g.fillStyle = '#0d1326'; g.fillRect(.1, .1, .8, .6); g.fillStyle = '#ffc629'; g.fillRect(.1, .78, .8, .16);
      for (let i = 0; i < 4; i++) { g.fillStyle = ['#7dff4f', '#ff4fd0', '#38e0ff', '#ffc629'][(i + t) % 4]; g.fillRect(.16 + ((i * 3 + t) % 7) * .1, .18 + i * .12, .1, .08); }
    });
  },
  vitrin(g, x, y) {
    box(g, x + .1, y + .15, 0, .8, .7, .4, '#6b4527');
    [.3, .5, .7].forEach((k, i) => { const h = i === 1 ? .35 : .22; cyl(g, x + k, y + .5, .4, .05, h, '#e8b430'); cyl(g, x + k, y + .5, .4 + h, .1, .16, '#ffd75a'); });
    g.save(); g.globalAlpha = .28; box(g, x + .1, y + .15, .4, .8, .7, 1, '#cfeaff'); g.restore();
  },
  fiskiye(g, x, y) {
    cyl(g, x + 1, y + 1, 0, .88, .28, '#cfc8b8'); cyl(g, x + 1, y + 1, .28, .76, .005, '#57b4e0');
    cyl(g, x + 1, y + 1, .28, .14, .5, '#cfc8b8'); cyl(g, x + 1, y + 1, .78, .34, .08, '#cfc8b8');
    const [a, b] = iso(x + 1, y + 1, .9), t = performance.now() / 900;
    g.fillStyle = '#d8f2ff';
    for (let i = 0; i < 26; i++) { const k = (t + i / 26) % 1, an = i * 2.4; g.beginPath(); g.arc(a + Math.cos(an) * k * 30, b - 60 * k * (1 - k) * 1.7 + k * k * 26 + Math.sin(an) * k * 12, 2, 0, 7); g.fill(); }
  },
  heykel(g, x, y) {
    box(g, x + .12, y + .12, 0, 1.76, 1.76, .35, '#e6dfd0'); box(g, x + .4, y + .4, .35, 1.2, 1.2, .3, '#cfc8b8');
    g.save(); const [a, b] = iso(x + 1, y + 1, .65); g.translate(a, b); g.scale(.75, .75); drawCar(g, 0, 0, 0, 1, { m: 'murat', c: '#ffc93a', rim: 3 }); g.restore();
  },
};

function drawPerson(g, p) {
  if (p.crew) { drawCrew(g, p); return; }
  if (p.staff) { const [x, y] = iso(p.x, p.y); g.save(); g.translate(x, y); drawFigure(g, p, p.staff); g.restore(); return; }
  if (p.look) { drawLook(g, p); return; }
  const [x, y] = iso(p.x, p.y), t = performance.now() / 110, walk = p.moving ? Math.sin(t) * 3.5 : 0;
  g.save(); g.translate(x, y);
  g.fillStyle = 'rgba(20,22,35,.28)'; g.beginPath(); g.ellipse(0, 0, 10, 5, 0, 0, 7); g.fill();
  g.strokeStyle = '#29324a'; g.lineWidth = 5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-3, -14); g.lineTo(-3 + walk, -2); g.moveTo(3, -14); g.lineTo(3 - walk, -2); g.stroke();
  g.fillStyle = p.c; g.beginPath(); g.roundRect(-7, -31, 14, 19, 5); g.fill();
  const arm = p.working ? Math.sin(t * 1.4) * 6 : -walk;
  g.strokeStyle = shade(p.c, .8); g.lineWidth = 4; g.beginPath(); g.moveTo(-6, -27); g.lineTo(-9 - walk * .4, -18); g.moveTo(6, -27); g.lineTo(10, -20 + (p.working ? arm - 6 : arm * .4)); g.stroke();
  g.fillStyle = '#e8b48c'; g.beginPath(); g.arc(0, -38, 7.5, 0, 7); g.fill();
  g.fillStyle = p.civil ? p.hair : shade(p.c, .75); g.beginPath(); g.arc(0, -40, 8, Math.PI, 0); g.fill(); if (!p.civil) g.fillRect(p.flip ? -12 : 0, -41, 12, 2.5);
  g.restore();
}

/* ---------- Sahne ---------- */
const cam = { x: 0, y: 0, z: 1 };
let view = { w: 0, h: 0, dpr: 1 };
let ghost = null;     // yerleştirilen eşya {t,x,y,r,id}
let editMode = false, selectedId = null;
const people = [], floats = [];
let traffic = [];

const toScreen = (x, y, z) => { const [a, b] = iso(x, y, z); return [(a - cam.x) * cam.z + view.w / 2, (b - cam.y) * cam.z + view.h / 2]; };
const toWorld = (px, py) => unIso((px - view.w / 2) / cam.z + cam.x, (py - view.h / 2) / cam.z + cam.y);
const bayDir = it => it.r % 2 ? 0 : 1;
const center = it => { const [w, d] = footprint(it.t, it.r); return [it.x + w / 2, it.y + d / 2]; };

/* ---------- Çevre dokuları: bir kere çizilir, desen olarak tekrar eder ---------- */
const DOKU_PAT = new WeakMap();
const dkSar = (s, x, y, m, f) => { for (const ox of [-s, 0, s]) for (const oy of [-s, 0, s]) if (x + ox > -m && x + ox < s + m && y + oy > -m && y + oy < s + m) f(x + ox, y + oy); }; // dikişsiz tekrar
const dkLeke = (x, s, px, py, rad, c) => dkSar(s, px, py, rad, (a, b) => { const gr = x.createRadialGradient(a, b, 0, a, b, rad); gr.addColorStop(0, c); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(a - rad, b - rad, rad * 2, rad * 2); });
// [boyut, ölçek, çizim]: zemin dokularında 64 piksel bir kare eder
const DOKU_YAP = {
  cim: [512, .5, (x, s, r) => {
    x.fillStyle = '#8fc76c'; x.fillRect(0, 0, s, s);
    for (let i = 0; i < 18; i++) dkLeke(x, s, r() * s, r() * s, 50 + r() * 90, r() < .5 ? 'rgba(180,224,132,.38)' : 'rgba(100,160,72,.32)');
    const C = ['#7db65a', '#9ccf78', '#86bf63', '#a8d986', '#72aa51', '#93c86f']; x.lineCap = 'round';
    for (let i = 0; i < 6500; i++) { const px = r() * s, py = r() * s, h = 3 + r() * 5, l = (r() - .5) * 3; x.strokeStyle = C[i % 6]; x.lineWidth = 1 + r() * .8; dkSar(s, px, py, 9, (a, b) => { x.beginPath(); x.moveTo(a, b); x.lineTo(a + l, b - h); x.stroke(); }); }
    for (let i = 0; i < 26; i++) { const c = ['#ffffff', '#fff3a6', '#ffd1e8'][i % 3]; dkSar(s, r() * s, r() * s, 9, (a, b) => { x.fillStyle = c; for (let j = 0; j < 4; j++) { x.beginPath(); x.arc(a + (j % 2) * 4 - 2, b + (j >> 1) * 3, 1.7, 0, 7); x.fill(); } x.fillStyle = '#e8a020'; x.beginPath(); x.arc(a, b + 1.5, 1, 0, 7); x.fill(); }); }
  }],
  asfalt: [256, 1 / 64, (x, s, r) => {
    x.fillStyle = '#5a616d'; x.fillRect(0, 0, s, s);
    for (let i = 0; i < 12; i++) dkLeke(x, s, r() * s, r() * s, 20 + r() * 50, r() < .5 ? 'rgba(255,255,255,.06)' : 'rgba(10,12,20,.09)');
    for (let i = 0; i < 9000; i++) { x.fillStyle = r() < .5 ? `rgba(255,255,255,${.05 + r() * .13})` : `rgba(20,22,30,${.08 + r() * .16})`; x.fillRect(r() * s | 0, r() * s | 0, 1, 1); }
    x.strokeStyle = 'rgba(28,30,38,.5)'; x.lineWidth = .9;
    for (let i = 0; i < 4; i++) { const p = [[r() * s, r() * s]]; for (let j = 0; j < 7; j++) { const [a, b] = p[j]; p.push([a + (r() - .3) * 16, b + (r() - .5) * 14]); } dkSar(s, p[0][0], p[0][1], 90, (a, b) => { x.beginPath(); p.forEach(([u, v], j) => j ? x.lineTo(u - p[0][0] + a, v - p[0][1] + b) : x.moveTo(a, b)); x.stroke(); }); }
  }],
  kaldirim: [128, 1 / 64, (x, s, r) => {
    x.fillStyle = '#ada594'; x.fillRect(0, 0, s, s);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = r() * 18 - 9, X = i * 32 + 1.5, Y = j * 32 + 1.5;
      x.fillStyle = `rgb(${224 + v},${217 + v},${202 + v})`; x.fillRect(X, Y, 29, 29); x.fillStyle = 'rgba(255,255,255,.4)'; x.fillRect(X, Y, 29, 2); x.fillRect(X, Y, 2, 29); x.fillStyle = 'rgba(70,60,40,.12)'; x.fillRect(X, Y + 27, 29, 2); x.fillRect(X + 27, Y, 2, 29); }
    for (let i = 0; i < 1800; i++) { x.fillStyle = r() < .5 ? 'rgba(255,255,255,.25)' : 'rgba(80,70,50,.12)'; x.fillRect(r() * s | 0, r() * s | 0, 1, 1); }
  }],
  beton: [256, 1 / 64, (x, s, r) => { // zeminin rengine dokunmaz, üstüne ince doku serer
    for (let i = 0; i < 6; i++) dkLeke(x, s, r() * s, r() * s, 14 + r() * 26, 'rgba(60,50,40,.07)');
    for (let i = 0; i < 6000; i++) { x.fillStyle = r() < .5 ? `rgba(255,255,255,${.04 + r() * .08})` : `rgba(40,35,30,${.03 + r() * .07})`; x.fillRect(r() * s | 0, r() * s | 0, 1, 1); }
    x.fillStyle = 'rgba(40,35,30,.1)'; for (let k = 0; k < 4; k++) { x.fillRect(k * 64, 0, 1.5, s); x.fillRect(0, k * 64, s, 1.5); }
    x.fillStyle = 'rgba(255,255,255,.12)'; for (let k = 0; k < 4; k++) { x.fillRect(k * 64 + 1.5, 0, 1, s); x.fillRect(0, k * 64 + 1.5, s, 1); }
  }],
  tugla: [128, 1 / 128, (x, s, r) => { // duvarda: 1 birim kare
    x.fillStyle = 'rgba(70,50,35,.11)'; x.fillRect(0, 0, s, s);
    for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) { const X = i * s / 3 + (j % 2) * s / 6, v = r(); x.clearRect(X + 1.5, j * 16 + 1.5, s / 3 - 3, 13);
      x.fillStyle = v < .55 ? `rgba(255,255,255,${.04 + v * .12})` : `rgba(90,60,40,${(v - .55) * .14})`; x.fillRect(X + 1.5, j * 16 + 1.5, s / 3 - 3, 13); x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(X + 1.5, j * 16 + 1.5, s / 3 - 3, 1.5); }
  }],
};
function desen(g, k) {
  let m = DOKU_PAT.get(g); if (!m) DOKU_PAT.set(g, m = {});
  if (!m[k]) { const [s, sc, fn] = DOKU_YAP[k], c = document.createElement('canvas'); c.width = c.height = s; let seed = s * 7 + k.length * 131; fn(c.getContext('2d'), s, () => (seed = seed * 16807 % 2147483647) / 2147483647);
    const p = g.createPattern(c, 'repeat'); p.setTransform(new DOMMatrix([sc, 0, 0, sc, 0, 0])); m[k] = p; }
  return m[k];
}
// zemine yatırılmış doku (x1..x2, y1..y2 dünya karesi)
function zeminDoku(g, x1, y1, x2, y2, k) { g.save(); g.transform(ISO_X, ISO_Y, -ISO_X, ISO_Y, 0, 0); g.fillStyle = desen(g, k); g.fillRect(x1, y1, x2 - x1, y2 - y1); g.restore(); }

/* Ağaçlar: üç renk, iki tür (yapraklı ve çam). Bir kere çizilip resim olarak saklanır */
const AGAC_RES = 2, agacCache = {};
// [koyu, orta, açık, parıltı] — A tarzı: taç yüzlerce küçük yaprak kümesi, ışık sol üstten
const AGAC_RENK = [['#2c6629', '#4f9a3f', '#8fd062', '#c9f08f'], ['#285c2a', '#43893b', '#7cc256', '#b6e683'], ['#4f6a1f', '#7ea33a', '#b8d45a', '#e5f29a']];
const renkKar = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t))})`; };
function agacSprite(tur, renk, k) {
  const key = tur + '' + renk + k.toFixed(2); if (agacCache[key]) return agacCache[key];
  const W = 96 * k, H = 112 * k, ox = W / 2, oy = H - 14 * k, c = document.createElement('canvas'); c.width = W * AGAC_RES; c.height = H * AGAC_RES;
  const g = c.getContext('2d'); g.scale(AGAC_RES, AGAC_RES); g.translate(ox, oy); g.scale(k, k); const [d, m, l, h] = AGAC_RENK[renk]; let seed = 7 + renk * 13 + tur * 5; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const govde = h => { const tg = g.createLinearGradient(-5, 0, 5, 0); tg.addColorStop(0, '#a57247'); tg.addColorStop(.45, '#7d5435'); tg.addColorStop(1, '#4f331d'); g.fillStyle = tg; g.beginPath(); g.moveTo(-5, 0); g.lineTo(-3.2, -h); g.lineTo(3.2, -h); g.lineTo(5, 0); g.quadraticCurveTo(0, 2.5, -5, 0); g.fill(); };
  if (tur) { // çam: katlar, üstünde yaprak dokusu
    govde(16); [[-28, 26, 26], [-44, 21, 22], [-58, 15, 19]].forEach(([y, w, hh]) => {
      g.fillStyle = d; g.beginPath(); g.moveTo(0, y - hh - 2); g.lineTo(w + 2, y + 1.5); g.quadraticCurveTo(0, y + 9, -w - 2, y + 1.5); g.closePath(); g.fill();
      const gr = g.createLinearGradient(-w, y - hh, w, y); gr.addColorStop(0, l); gr.addColorStop(.5, m); gr.addColorStop(1, d); g.fillStyle = gr; g.beginPath(); g.moveTo(0, y - hh); g.lineTo(w, y); g.quadraticCurveTo(0, y + 7, -w, y); g.closePath(); g.fill();
      for (let i = 0; i < 60; i++) { const t = r(), px = (r() - .5) * 2 * t * w, py = y - hh + t * hh + r() * 4; g.fillStyle = px < 0 ? h : d; g.globalAlpha = .45; g.beginPath(); g.ellipse(px, py, 2.6, 1.3, .5, 0, 7); g.fill(); } g.globalAlpha = 1; });
  } else { // yapraklı: yüzlerce küçük küme
    govde(34); g.strokeStyle = '#5e3d22'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -22); g.lineTo(10, -34); g.moveTo(0, -27); g.lineTo(-9, -38); g.stroke();
    const cy = -60, rx = 33, ry = 30, pts = [];
    for (let i = 0; i < 260; i++) { const a = r() * 7, q = Math.sqrt(r()); pts.push([Math.cos(a) * q * rx, Math.sin(a) * q * ry, 4.5 + r() * 4, r() * 3, r()]); }
    g.fillStyle = d; pts.forEach(([x, y, s]) => { g.beginPath(); g.arc(x, cy + y + 1.5, s + 2.2, 0, 7); g.fill(); });
    pts.sort((p, q) => p[1] - q[1]).forEach(([x, y, s, ac, z]) => { const t = Math.max(0, Math.min(1, .55 - x / rx * .35 - y / ry * .5 + (z - .5) * .25));
      g.fillStyle = t < .5 ? renkKar(d, m, t * 2) : renkKar(m, l, (t - .5) * 2); g.beginPath(); g.ellipse(x, cy + y, s, s * .78, ac, 0, 7); g.fill();
      if (t > .62) { g.fillStyle = h; g.globalAlpha = .55; g.beginPath(); g.ellipse(x - s * .3, cy + y - s * .3, s * .4, s * .25, -.6, 0, 7); g.fill(); g.globalAlpha = 1; } });
  }
  return agacCache[key] = { c, W, H, ox, oy };
}
function tree(g, x, y, k) {
  const [a, b] = iso(x, y), h = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1, s = agacSprite(h < .3 ? 1 : 0, Math.floor(h * 7) % 3, k);
  g.fillStyle = 'rgba(28,60,24,.26)'; g.beginPath(); g.ellipse(a + 5 * k, b + 2 * k, 25 * k, 11 * k, 0, 0, 7); g.fill();
  g.drawImage(s.c, a - s.ox, b - s.oy, s.W, s.H);
}
const AGAC_ARKA = [[-3, -3, 1.2], [1, -3.5, 1], [5, -3, 1.3], [9, -3.6, 1], [13, -3, 1.2], [-3.5, 2, 1], [-3, 6, 1.3], [-3.6, 10, 1], [-7, 3, 1.1], [3, -7, 1.1], [-8, 9, 1.2], [10, -7.5, 1.2], [17, -4, 1.1]];
// Dükkân dört yolun sol üst köşesinde; karşı köşeler şimdilik boş arsa
function agaclar(n, cross) {
  if (!cross) return AGAC_ARKA.concat([[-4, n + 7.6, 1.1], [3, n + 7.4, 1], [9, n + 7.8, 1.2], [15, n + 7.4, 1]]);
  const yol = v => v > n - .8 && v < n + 7.6;
  return AGAC_ARKA.filter(([x, y]) => !yol(x) && !yol(y)).concat([[-4, n + 7.6, 1.1], [3, n + 7.4, 1], [n - 2.6, n + 7.9, 1.2], [n + 8.2, -3, 1.2], [n + 9.6, 2.5, 1], [n + 8.4, n - 3, 1.1], [n + 8.6, n + 8.8, 1.2], [n + 12.5, n + 8, 1], [n + 8, n + 12.5, 1.1], [n + 12, -6, 1.2]]);
}
const agacOnde = ([x, y], n) => x > n + 5 || y > n + 5;
function yollar(g, n, cross) {
  const L = -40, R = n + 40, Y1 = n + 1.02, Y2 = n + 5.4, S2 = n + 6.42;
  zeminDoku(g, L, n, R, Y1, 'kaldirim'); zeminDoku(g, L, Y2, R, S2, 'kaldirim');
  if (cross) { zeminDoku(g, n, L, Y1, R, 'kaldirim'); zeminDoku(g, Y2, L, S2, R, 'kaldirim'); }
  const bordur = (x1, y1, x2, y2) => ground(g, x1, y1, x2, y2, '#a39c8c');
  bordur(L, Y1 - .1, R, Y1); bordur(L, Y2, R, Y2 + .1); ground(g, L, S2 - .06, R, S2, 'rgba(90,80,60,.3)');
  if (cross) { bordur(Y1 - .1, L, Y1, R); bordur(Y2, L, Y2 + .1, R); ground(g, S2 - .06, L, S2, R, 'rgba(90,80,60,.3)'); }
  zeminDoku(g, L, Y1, R, Y2, 'asfalt'); if (cross) zeminDoku(g, Y1, L, Y2, R, 'asfalt');
  const kav = v => cross && v > n - .15 && v < S2 + .1, CZ = '#f1ede2', SR = '#ffc629';
  for (let i = -38; i < R - 2; i += 2) if (!kav(i) && !kav(i + 1)) { ground(g, i, n + 3.95, i + 1, n + 4.05, CZ); if (cross) ground(g, n + 3.95, i, n + 4.05, i + 1, CZ); }
  if (!cross) ground(g, L, n + 2.5, R, n + 2.56, SR);
  else { ground(g, L, n + 2.5, n - .15, n + 2.56, SR); ground(g, S2 + .1, n + 2.5, R, n + 2.56, SR); ground(g, n + 2.5, L, n + 2.56, n - .15, SR); ground(g, n + 2.5, S2 + .1, n + 2.56, R, SR);
    for (let k = 0; k < 6; k++) { const a = Y1 + .1 + k * .72; // yaya geçitleri
      ground(g, n + .1, a, n + .92, a + .4, CZ); ground(g, Y2 + .1, a, S2 - .1, a + .4, CZ); ground(g, a, n + .1, a + .4, n + .92, CZ); ground(g, a, Y2 + .1, a + .4, S2 - .1, CZ); }
    // ışıkta durma çizgileri
    ground(g, n - .16, n + 4.05, n - .04, Y2, CZ); ground(g, S2 + .16, n + 2.56, S2 + .28, n + 3.95, CZ); // sağdan trafik: her yön kendi sağ yarısında durur
    ground(g, n + 4.05, S2 + .16, Y2, S2 + .28, CZ); ground(g, n + 2.56, n - .16, n + 3.95, n - .04, CZ); }
  const rogar = (x, y) => { g.save(); g.transform(ISO_X, ISO_Y, -ISO_X, ISO_Y, 0, 0); g.translate(x, y); g.fillStyle = '#3f4450'; g.beginPath(); g.arc(0, 0, .3, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = .03; g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = .025; g.beginPath(); for (let i = -2; i <= 2; i++) { g.moveTo(i * .1, -.26); g.lineTo(i * .1, .26); g.moveTo(-.26, i * .1); g.lineTo(.26, i * .1); } g.stroke(); g.restore(); };
  rogar(n - 6, n + 3.2); if (cross) rogar(n + 4.75, n - 6);
  for (let i = -30; i < R; i += 9) if (!kav(i) && !kav(i + .6)) ground(g, i, Y1, i + .6, Y1 + .18, '#2c3038'); // ızgara
}
// Dükkân köşesindeki sokak eşyaları (arabalardan önce, dükkândan sonra çizilir)
function lamba(g, x, y, dx, dy) {
  cyl(g, x, y, 0, .1, .14, '#3a3e48'); const [a, b] = iso(x, y, .14), [, t] = iso(x, y, 2.7), [e, f] = iso(x + dx * .55, y + dy * .55, 2.82);
  g.fillStyle = '#4a505e'; g.fillRect(a - 2.2, t, 4.4, b - t); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(a - 2.2, t, 1.3, b - t);
  g.strokeStyle = '#4a505e'; g.lineWidth = 3.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(a, t + 3); g.quadraticCurveTo(a, t - 10, e, f); g.stroke();
  g.fillStyle = '#2c303a'; g.beginPath(); g.ellipse(e, f + 1, 9, 4, 0, Math.PI, 0); g.fill(); g.fillStyle = '#fff1b8'; g.beginPath(); g.ellipse(e, f + 1.5, 7, 2.2, 0, 0, 7); g.fill();
}
function sokakOn(g, n) {
  lamba(g, -2, n + .74, 0, 1); lamba(g, n + .74, -2, 1, 0);
  yanginMuslugu(g, n + .55, n - 2.2);
}
function eskiMusluk(g, x, y) { cyl(g, x, y, 0, .1, .32, '#d8402f'); cyl(g, x, y, .32, .06, .06, '#d8402f'); box(g, x - .17, y - .05, .18, .34, .1, .06, '#b5331b'); }
function yanginMuslugu(g, x, y) { // klasik sokak yangın musluğu: taban flanşı, gövde, kubbe kapak, iki yan ağız, öndeki büyük pompa ağzı
  const [a, b] = iso(x, y, 0), R = '#d8352a', D = '#9e2318', L = '#f2654f', grad = (x0, x1) => { const q = g.createLinearGradient(x0, 0, x1, 0); q.addColorStop(0, L); q.addColorStop(.45, R); q.addColorStop(1, D); return q; };
  const el = (cx, cy, rx, ry, f) => { g.fillStyle = f; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.fill(); };
  el(a + 2, b + 1, 11, 4.5, 'rgba(0,0,0,.25)'); // gölge
  g.fillStyle = grad(a - 8, a + 8); g.fillRect(a - 8, b - 4, 16, 4); el(a, b, 8, 3.2, D); el(a, b - 4, 8, 3.2, grad(a - 8, a + 8)); // taban flanşı
  g.fillStyle = '#5a1510'; for (const k of [-5.5, -2, 2, 5.5]) { g.beginPath(); g.arc(a + k, b - 4 + Math.abs(k) * -.25 + 1.6, .9, 0, 7); g.fill(); } // cıvatalar
  g.fillStyle = grad(a - 5.5, a + 5.5); g.fillRect(a - 5.5, b - 20, 11, 16); // gövde
  g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(a - 3.8, b - 19, 1.4, 14); // parlama
  g.fillStyle = grad(a - 6.8, a + 6.8); g.fillRect(a - 6.8, b - 22, 13.6, 2.6); el(a, b - 19.4, 6.8, 2.6, D); el(a, b - 22, 6.8, 2.6, grad(a - 6.8, a + 6.8)); // üst bilezik
  g.fillStyle = grad(a - 5.5, a + 5.5); g.beginPath(); g.ellipse(a, b - 22, 5.5, 6, 0, Math.PI, 0); g.fill(); // kubbe kapak
  g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(a - 2, b - 25, 1.6, 2.2, -.4, 0, 7); g.fill();
  g.fillStyle = '#a39c90'; g.fillRect(a - 2.2, b - 30, 4.4, 2.6); el(a, b - 27.4, 2.2, .9, '#8f887d'); el(a, b - 30, 2.2, .9, '#d6d0c4'); // tepedeki somun
  for (const s of [-1, 1]) { // yan ağızlar
    const cx = a + s * 7.6; g.fillStyle = s < 0 ? L : D; g.fillRect(Math.min(a + s * 5, cx), b - 15.5, 2.6, 5); el(cx, b - 13, 2.2, 3.1, s < 0 ? R : '#7d1b12'); el(cx, b - 13, 1, 1.4, '#c9c3b8');
  }
  el(a, b - 11.5, 4.4, 4.4, D); el(a + .3, b - 11.8, 3.6, 3.6, R); el(a + .3, b - 11.8, 1.6, 1.6, '#c9c3b8'); // öndeki pompa ağzı
  g.strokeStyle = '#5c5650'; g.lineWidth = .8; g.beginPath(); g.moveTo(a - 3, b - 9); g.quadraticCurveTo(a - 5.5, b - 5, a - 7, b - 11); g.stroke(); // zincir
}
// İstasyonlar kendi 2x3 alanlarında çizilir; eşya döndürülmüşse (r tek) x ile y yer değiştirir
const ST_PAD = { yikama: ['#2f7fd6', '#3c5f8a'], lstand: ['#ffc629', '#59616f'], elek: ['#a03cff', '#4a4470'], kabin: ['#e4432f', '#6a5a5a'], tezgah: ['#f58a1f', '#5f5a50'] };
function stKit(g, it) {
  const sw = it.r % 2, X = it.x, Y = it.y, P = (x, y) => sw ? [X + y, Y + x] : [X + x, Y + y];
  return { sw, P,
    B: (x, y, z, w, d, h, c) => sw ? box(g, X + y, Y + x, z, d, w, h, c) : box(g, X + x, Y + y, z, w, d, h, c),
    C: (x, y, z, r, h, c) => cyl(g, ...P(x, y), z, r, h, c),
    I: (x, y, z) => iso(...P(x, y), z),
    PL: (o, u, v, fn) => plane(g, [...P(o[0], o[1]), o[2]], sw ? [u[1], u[0], u[2]] : u, sw ? [v[1], v[0], v[2]] : v, fn),
    GR: (x1, y1, x2, y2, c) => { const [a, b] = P(x1, y1), [p, q] = P(x2, y2); ground(g, Math.min(a, p), Math.min(b, q), Math.max(a, p), Math.max(b, q), c); } };
}
// on: arabadan sonra (öne) çizilen parçalar
const STC = {
  yikama(g, k, on, it) { const { B, C, I } = k;
    if (!on) { B(.06, .2, 0, .14, .14, 1.6, '#9aa5b1'); B(1.8, .2, 0, .14, .14, 1.6, '#9aa5b1'); B(.06, .2, 1.6, 1.88, .14, .12, '#2f7fd6'); [.5, .97, 1.44].forEach(x => C(x, .27, 1.45, .05, .14, '#d5dae0')); return; }
    B(1.68, 2.45, 0, .26, .36, .55, '#e4432f'); C(1.81, 2.63, .55, .09, .16, '#ffc629');
    g.strokeStyle = '#1d2440'; g.lineWidth = 3; g.beginPath(); g.moveTo(...I(1.72, 2.5, .5)); g.bezierCurveTo(...I(1.75, 2.9, 0), ...I(1.9, 2.9, 0), ...I(1.85, 2.2, .05)); g.stroke();
    if (it.job) for (let i = 0; i < 10; i++) { const [a, b] = I(.6 + (i % 5) * .2, .7 + Math.floor(i / 5) * 1.3, .5 + (i % 3) * .12); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(a, b, 4 + (i % 3) * 2, 0, 7); g.fill(); } },
  lstand(g, k, on) { const { B, C, PL } = k;
    if (!on) { B(.02, .1, 0, .42, .4, .7, '#d8402f'); C(.23, .3, .7, .18, .06, '#3a3e48'); B(.2, .08, .7, .07, .07, .5, '#9aa5b1');
      B(1.56, .1, 0, .42, .4, .75, '#2f7fd6'); PL([1.56, .5, .45], [.42, 0, 0], [0, 0, .25], () => { g.fillStyle = '#7dff9a'; g.fillRect(.15, .25, .7, .5); }); C(1.77, .3, .75, .16, .1, '#2a2d34'); return; }
    for (let i = 0; i < 3; i++) C(.24, 2.68, i * .15, .2, .14, '#2a2d34'); for (let i = 0; i < 2; i++) C(1.76, 2.7, i * .15, .2, .14, '#2a2d34'); },
  elek(g, k, on) { const { B, PL, I } = k;
    if (!on) { B(.02, .15, 0, .42, .4, .85, '#2c3f8f'); PL([.04, .55, .45], [.38, 0, 0], [0, 0, .32], () => { g.fillStyle = '#0d1326'; g.fillRect(.05, .1, .9, .8); g.strokeStyle = '#38e0ff'; g.lineWidth = .06; g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(.1 + i * .1, .5 + Math.sin(i * 1.3 + performance.now() / 300) * .25); g.stroke(); });
      B(1.58, .15, 0, .38, .4, .9, '#e8edf2'); PL([1.6, .55, .5], [.34, 0, 0], [0, 0, .3], () => { g.fillStyle = '#2f7fd6'; g.beginPath(); g.arc(.3, .5, .2, 0, 7); g.fill(); g.fillStyle = '#e4432f'; g.beginPath(); g.arc(.7, .5, .2, 0, 7); g.fill(); }); return; }
    B(.06, 2.45, 0, .34, .36, .4, '#2a2d34'); B(.1, 2.5, .4, .06, .06, .08, '#e4432f'); B(.28, 2.5, .4, .06, .06, .08, '#2f7fd6');
    g.lineWidth = 2.5; g.strokeStyle = '#e4432f'; g.beginPath(); g.moveTo(...I(.23, .55, .8)); g.bezierCurveTo(...I(.3, 1.2, 0), ...I(.4, 1.6, 0), ...I(.45, 1.9, .3)); g.stroke(); },
  kabin(g, k, on, it) { const { B, PL, I } = k;
    if (!on) { B(.02, .06, 0, .08, 2.88, 1.5, '#c9ced6'); B(.02, .06, 0, 1.92, .08, 1.5, '#d5dae0');
      PL([.1, .14, .4], [1.84, 0, 0], [0, 0, 1], () => { for (let i = 0; i < 3; i++) { g.fillStyle = '#fff6c8'; g.fillRect(.08 + i * .3, .1, .22, .8); } });
      for (let i = 0; i < 4; i++) B(.15 + i * .45, .14, 1.5, .3, 2.75, .04, i % 2 ? '#b8bec8' : '#cdd2da'); return; }
    B(1.66, 2.5, 0, .28, .3, .9, '#6cb644'); g.strokeStyle = '#1d2440'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(...I(1.8, 2.6, .9)); g.quadraticCurveTo(...I(1.75, 2.3, 1.1), ...I(1.55, 2.1, .7)); g.stroke();
    if (it.job) { const [a, b] = I(1.2, 1.5, .6); g.fillStyle = 'rgba(255,95,168,.3)'; g.beginPath(); g.ellipse(a, b, 26, 14, -.3, 0, 7); g.fill(); } },
  tezgah(g, k, on) { const { B, C, I, PL } = k;
    if (!on) { B(.04, .15, 0, .12, .12, 1.9, '#ffc629'); B(.04, .15, 1.9, .12, 1.2, .1, '#ffc629'); g.strokeStyle = '#1d2440'; g.lineWidth = 2; g.beginPath(); g.moveTo(...I(.1, 1.2, 1.9)); g.lineTo(...I(.1, 1.2, 1.45)); g.stroke();
      B(1.5, .15, 0, .46, .5, .55, '#3a3e48'); B(1.52, .17, .55, .42, .46, .05, '#8a5a34'); B(1.58, .25, .6, .3, .3, .25, '#8d96a3'); C(1.73, .4, .85, .07, .08, '#d8402f'); return; }
    B(.1, 2.5, 0, 1.8, .4, .7, '#d8402f'); PL([.1, 2.9, 0], [1.8, 0, 0], [0, 0, .7], () => { for (let i = 0; i < 3; i++) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(.04, .06 + i * .31, .92, .25); g.fillStyle = '#e8edf2'; g.fillRect(.4, .16 + i * .31, .2, .04); } }); },
};
function drawPad(g, it, alpha) {
  const [w, d] = footprint(it.t, it.r), { x, y } = it, bay = it.t === 'bay', sp = ST_PAD[it.t];
  g.save(); g.globalAlpha = alpha || 1;
  ground(g, x + .06, y + .06, x + w - .06, y + d - .06, sp ? sp[0] : bay ? '#ffc629' : '#f4efe2');
  ground(g, x + .16, y + .16, x + w - .16, y + d - .16, sp ? sp[1] : bay ? '#59616f' : '#3d4d74');
  if (it.t === 'yikama') { const k = stKit(g, it); for (let i = 0; i < 6; i++) k.GR(.9, .4 + i * .4, 1.1, .5 + i * .4, '#2a3e5c'); }
  if (it.t === 'lstand') stKit(g, it).GR(.5, .9, 1.5, 2.1, '#4a5160');
  if (bay) { const a = it.r % 2; for (let i = -1; i < 2; i += 2) a ? ground(g, x + .4, y + 1 + i * .42 - .12, x + w - .4, y + 1 + i * .42 + .12, '#79828f') : ground(g, x + 1 + i * .42 - .12, y + .4, x + 1 + i * .42 + .12, y + d - .4, '#79828f'); }
  g.restore();
}
function drawItem(g, it) {
  const now = Date.now();
  if (it.t === 'bay') {
    const [cx, cy] = center(it), sideways = it.r % 2, post = far => {
      const o = far ? -.98 : .86;
      sideways ? box(g, cx - .08, cy + o, 0, .16, .12, 1.05, '#d8402f') : box(g, cx + o, cy - .08, 0, .12, .16, 1.05, '#d8402f');
    };
    post(true);
    if (it.job) {
      const j = jobById(it.job.id), inT = Math.min(1, (now - it.job.start) / 700), e = 1 - Math.pow(1 - inT, 3), left = it.job.end - now;
      const lift = j.lift ? .5 * Math.min(1, Math.max(0, (now - it.job.start - 700) / 700)) * Math.min(1, Math.max(0, left / 500)) : 0;
      g.save(); g.globalAlpha = Math.min(1, inT * 2);
      drawCar(g, cx + (sideways ? (1 - e) * 2 : 0), cy + (sideways ? 0 : (1 - e) * 2), lift, bayDir(it), { m: it.job.m, c: jobColor(it.job, now), rim: 0 });
      g.restore();
    }
    post(false);
  } else if (STC[it.t]) {
    const k = stKit(g, it), [cx, cy] = center(it); STC[it.t](g, k, false, it);
    if (it.job) { const inT = Math.min(1, (now - it.job.start) / 700), e = 1 - Math.pow(1 - inT, 3), sideways = it.r % 2;
      g.save(); g.globalAlpha = Math.min(1, inT * 2); drawCar(g, cx + (sideways ? (1 - e) * 2 : 0), cy + (sideways ? 0 : (1 - e) * 2), 0, bayDir(it), { m: it.job.m, c: jobColor(it.job, now), rim: 0 }); g.restore(); }
    STC[it.t](g, k, true, it);
  } else if (it.t === 'park') {
    const car = it.car && carById(it.car);
    if (car) drawCar(g, ...center(it), 0, bayDir(it), car);
  } else DRAW[it.t](g, it.x, it.y, it.r);
}
function depthSort(list) {
  const out = [], seen = new Set();
  const behind = (a, b) => a.x2 <= b.x1 + .01 || a.y2 <= b.y1 + .01;
  const visit = o => { if (seen.has(o)) return; seen.add(o); for (const q of list) if (q !== o && !seen.has(q) && behind(q, o) && !behind(o, q)) visit(q); out.push(o); };
  list.sort((a, b) => a.x1 + a.y1 - b.x1 - b.y1).forEach(visit);
  return out;
}
/* Liftlerin üstündeki iğneler: para (iş bitti), kizgin (müşteri bekledi), anahtar (lift boş), ekran (galeri ilanı) */
const PIN = { para: ['#2c3763', '#151b33', '#ffc629'], kizgin: ['#f0574a', '#a92320', '#ffe9c9'], anahtar: ['#2c3763', '#151b33', '#cfd6e6'], ekran: ['#2c3763', '#151b33', '#ffc629'] };
const PIN_ART = {
  para(g, t) {
    g.fillStyle = '#a86a08'; g.beginPath(); g.arc(0, 1.3, 12.2, 0, 7); g.fill(); const f = g.createLinearGradient(-9, -12, 9, 12); f.addColorStop(0, '#ffe58a'); f.addColorStop(.5, '#ffc629'); f.addColorStop(1, '#ee9f12'); g.fillStyle = f; g.beginPath(); g.arc(0, 0, 12.2, 0, 7); g.fill();
    g.strokeStyle = '#b87509'; g.lineWidth = 1.3; g.beginPath(); g.arc(0, 0, 9.4, 0, 7); g.stroke();
    g.strokeStyle = '#7c4a05'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-1.4, -6.4); g.lineTo(-1.4, 6); g.bezierCurveTo(2.6, 6, 5, 3.6, 5, .2); g.moveTo(-4.6, -.6); g.lineTo(2.8, -4); g.moveTo(-4.6, 2.9); g.lineTo(2.8, -.5); g.stroke(); // ₺
    const s = t * .45 % 1 * 4; if (s < 1) { g.save(); g.beginPath(); g.arc(0, 0, 12.2, 0, 7); g.clip(); g.rotate(.5); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(-18 + s * 36, -16, 4.5, 32); g.restore(); } // parıltı
  },
  kizgin(g, t) {
    const f = g.createRadialGradient(-4, -6, 1, 0, 0, 14); f.addColorStop(0, '#ffd66b'); f.addColorStop(.6, '#ffb02e'); f.addColorStop(1, '#f2701d'); g.fillStyle = f; g.beginPath(); g.arc(0, 0, 12.6, 0, 7); g.fill();
    g.fillStyle = 'rgba(226,52,32,.4)'; [-7.6, 7.6].forEach(x => { g.beginPath(); g.ellipse(x, 3.4, 2.9, 2, 0, 0, 7); g.fill(); });
    [-1, 1].forEach(s => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(s * 4.5, -.9, 3, 3.1, 0, 0, 7); g.fill(); g.fillStyle = '#3a1710'; g.beginPath(); g.arc(s * 3.9, -.3, 1.6, 0, 7); g.fill(); g.strokeStyle = '#5a1f10'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(s * 8.7, -6.3); g.lineTo(s * 1.9, -2.9); g.stroke(); });
    g.strokeStyle = '#5a1f10'; g.lineWidth = 2.1; g.beginPath(); g.moveTo(-4.4, 8); g.quadraticCurveTo(0, 3.6, 4.4, 8); g.stroke();
  },
  anahtar(g) {
    g.rotate(.72); g.lineWidth = 5.2; g.strokeStyle = '#dfe5f0'; g.beginPath(); g.moveTo(0, -4.5); g.lineTo(0, 3.4); g.stroke();
    g.lineWidth = 4; g.beginPath(); g.arc(0, -8, 4.5, -.9, Math.PI + .9); g.stroke(); g.lineWidth = 3.4; g.beginPath(); g.arc(0, 8.6, 3.2, 0, 7); g.stroke();
    g.strokeStyle = '#97a3ba'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(.1, -1.5); g.lineTo(.1, 4); g.stroke();
  },
  ekran(g) {
    g.fillStyle = '#8f9bb5'; g.fillRect(-1.9, 5, 3.8, 4); g.beginPath(); g.roundRect(-5.5, 8, 11, 2.2, 1); g.fill(); g.fillStyle = '#e8ecf4'; g.beginPath(); g.roundRect(-11, -8.6, 22, 14.4, 2.4); g.fill(); g.fillStyle = '#3aa6d8'; g.beginPath(); g.roundRect(-9.2, -6.8, 18.4, 10.6, 1.2); g.fill();
    g.fillStyle = '#e4432f'; g.beginPath(); g.moveTo(-7, 1.4); g.lineTo(-6.6, -1.4); g.lineTo(-3.4, -2); g.lineTo(-1.6, -4.6); g.lineTo(2.8, -4.6); g.lineTo(4.8, -1.8); g.lineTo(7, -1.2); g.lineTo(7, 1.4); g.closePath(); g.fill(); g.fillStyle = '#1d2440'; [-3.8, 3.8].forEach(x => { g.beginPath(); g.arc(x, 1.5, 1.6, 0, 7); g.fill(); });
  },
};
function bubble(g, x, y, kind, count = 0) {
  const t = performance.now() / 1000 + x * .013, [a, b, ring] = PIN[kind], mad = kind === 'kizgin', k = Math.max(1, .8 / cam.z); // uzaktan da okunsun
  g.save(); g.translate(x, y + Math.sin(t * 3.4) * 2.4); g.scale(k, k); if (mad) g.rotate(Math.sin(t * 26) * .06 * Math.max(0, Math.sin(t * 2.2))); g.lineJoin = g.lineCap = 'round';
  const shape = () => { g.beginPath(); g.arc(0, 0, 18, Math.PI * .8, Math.PI * 2.2); g.quadraticCurveTo(8.5, 18.6, 0, 28); g.quadraticCurveTo(-8.5, 18.6, -18 * Math.cos(Math.PI * .2), 18 * Math.sin(Math.PI * .2)); g.closePath(); };
  if (mad) for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const q = (t * .9 + i * .5) % 1; g.fillStyle = `rgba(255,255,255,${.85 * (1 - q)})`; g.beginPath(); g.arc(s * (17 + q * 9), -9 - q * 11, 2 + q * 3, 0, 7); g.fill(); } // kulaktan duman
  g.save(); g.translate(1.5, 2.5); shape(); g.fillStyle = 'rgba(15,18,32,.28)'; g.fill(); g.restore();
  shape(); g.strokeStyle = '#12172b'; g.lineWidth = 5; g.stroke(); g.strokeStyle = ring; g.lineWidth = 2.4; g.stroke(); const f = g.createLinearGradient(0, -18, 0, 26); f.addColorStop(0, a); f.addColorStop(1, b); g.fillStyle = f; g.fill();
  g.strokeStyle = 'rgba(255,255,255,.38)'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, 14.9, Math.PI * 1.12, Math.PI * 1.5); g.stroke();
  g.save(); PIN_ART[kind](g, t); g.restore();
  if (count) { g.fillStyle = '#e4432f'; g.strokeStyle = '#fff'; g.lineWidth = 1.8; g.beginPath(); g.arc(14, -13, 7, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.font = '900 10px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(count, 14, -12.6); }
  g.restore();
}
const bubblePos = it => { const [cx, cy] = center(it); const [a, b] = iso(cx, cy, it.job ? 1.9 : 1.1); return [a, b]; };

function drawShell(g, n, fl, wl, sign) {
  g.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
  g.fillStyle = '#8fc76c'; g.fillRect(0, 0, view.w, view.h);
  g.translate(view.w / 2, view.h / 2); g.scale(cam.z, cam.z); g.translate(-cam.x, -cam.y);
  const cross = place !== 'gallery', hw = view.w / 2 / cam.z + 4, hh = view.h / 2 / cam.z + 4;
  g.fillStyle = desen(g, 'cim'); g.fillRect(cam.x - hw, cam.y - hh, hw * 2, hh * 2);

  // çim şeritleri ve arkadaki ağaçlar
  for (let i = -24; i < n + 24; i += 4) ground(g, i, -24, i + 2, n + 1, 'rgba(255,255,255,.035)');
  agaclar(n, cross).filter(t => !agacOnde(t, n)).sort((p, q) => p[0] + p[1] - q[0] - q[1]).forEach(t => tree(g, ...t));

  yollar(g, n, cross);

  // zemin: renk aynı, üstüne beton dokusu ve duvar dibine yumuşak gölge
  ground(g, 0, 0, n, n, fl.a);
  g.fillStyle = fl.b;
  for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) if ((x + y) % 2) ground(g, x, y, x + 1, y + 1, fl.b);
  zeminDoku(g, 0, 0, n, n, 'beton');
  g.save(); g.transform(ISO_X, ISO_Y, -ISO_X, ISO_Y, 0, 0);
  let ao = g.createLinearGradient(0, 0, 0, .9); ao.addColorStop(0, 'rgba(45,35,25,.3)'); ao.addColorStop(1, 'rgba(45,35,25,0)'); g.fillStyle = ao; g.fillRect(0, 0, n, .9);
  ao = g.createLinearGradient(0, 0, .9, 0); ao.addColorStop(0, 'rgba(45,35,25,.26)'); ao.addColorStop(1, 'rgba(45,35,25,0)'); g.fillStyle = ao; g.fillRect(0, 0, .9, n); g.restore();
  for (let i = 0; i < n; i++) poly(g, [iso(i, n, 0), iso(i + 1, n, 0), iso(i + 1, n, -.12), iso(i, n, -.12)], '#8b877c');
  if (cross) for (let i = 0; i < n; i++) poly(g, [iso(n, i, 0), iso(n, i + 1, 0), iso(n, i + 1, -.12), iso(n, i, -.12)], '#a29d91');

  // duvarlar
  const H = 2.3, T = .15;
  const wall = (u, f) => plane(g, [0, 0, 0], u, [0, 0, 1], () => {
    g.fillStyle = shade(wl.c, f); g.fillRect(0, 0, n, H); g.fillStyle = desen(g, 'tugla'); g.fillRect(0, .49, n, H - .49);
    const yg = g.createLinearGradient(0, .45, 0, H); yg.addColorStop(0, 'rgba(0,0,0,.08)'); yg.addColorStop(.35, 'rgba(0,0,0,0)'); yg.addColorStop(1, 'rgba(255,255,255,.08)'); g.fillStyle = yg; g.fillRect(0, .45, n, H - .45);
    g.fillStyle = shade(wl.t, f); g.fillRect(0, 0, n, .45); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, .41, n, .04);
    g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(0, .45, n, .04); g.fillStyle = shade(wl.c, f * .86); g.fillRect(0, H - .14, n, .14); g.fillStyle = 'rgba(0,0,0,.1)'; g.fillRect(0, H - .18, n, .04);
    for (let i = 0; i + 3 <= n; i += 4) if (!(u[0] && Math.abs(i + 2 - n / 2) < 3.2)) {
      g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(i + 1.04, .8, 1.92, 1.16); g.fillStyle = '#fff'; g.fillRect(i + 1.1, .85, 1.8, 1.05);
      const cg = g.createLinearGradient(0, 1.82, 0, .93); cg.addColorStop(0, '#d2eefb'); cg.addColorStop(1, '#86c3e2'); g.fillStyle = cg; g.fillRect(i + 1.18, .93, 1.64, .89);
      poly(g, [[i + 1.4, .93], [i + 1.75, .93], [i + 2.2, 1.82], [i + 1.85, 1.82]], 'rgba(255,255,255,.45)'); poly(g, [[i + 1.9, .93], [i + 2.02, .93], [i + 2.47, 1.82], [i + 2.35, 1.82]], 'rgba(255,255,255,.3)'); g.fillStyle = '#fff'; g.fillRect(i + 1.97, .9, .06, .95);
      g.fillStyle = shade(wl.c, f * .8); g.fillRect(i + 1.0, .76, 2, .09); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(i + 1.0, .83, 2, .02); // pencere pervazı
    }
  });
  wall([0, 1, 0], .88); wall([1, 0, 0], 1);
  plane(g, [n / 2 - 3, 0, .8], [1, 0, 0], [0, 0, 1], () => {
    g.fillStyle = '#1d2440'; g.beginPath(); g.roundRect(0, 0, 6, 1.2, .15); g.fill(); g.strokeStyle = '#ffc629'; g.lineWidth = .08; g.stroke();
    g.scale(1, -1); g.fillStyle = '#ffc629'; g.font = '900 .62px "Arial Black", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sign, 3, -.57, 5.5);
  });
  poly(g, [iso(-T, -T, H), iso(n, -T, H), iso(n, 0, H), iso(0, 0, H), iso(0, n, H), iso(-T, n, H)], shade(wl.c, 1.4), shade(wl.c, .6), 1);
  poly(g, [iso(-T, n, H), iso(0, n, H), iso(0, n, 0), iso(-T, n, 0)], shade(wl.c, .95), shade(wl.c, .6));
  poly(g, [iso(n, -T, H), iso(n, 0, H), iso(n, 0, 0), iso(n, -T, 0)], shade(wl.c, .75), shade(wl.c, .6));

}
// şerit 0 ve 1 dükkânın önündeki yol, 2 ve 3 yandaki yol
// Sağdan trafik: her şerit yolun kendi sağ yarısında gider. [yön, yolun neresi, arabanın bakışı]
const SERIT = [[-1, 3.2, 2], [1, 4.75, 0], [1, 3.2, 1], [-1, 4.75, 3], [1, 1.8, 0]]; // 4: dükkân önündeki müşteri şeridi
const yatay = l => l < 2 || l === 4;
const trafikYer = (c, n) => yatay(c.lane) ? [c.x, n + SERIT[c.lane][1]] : [n + SERIT[c.lane][1], c.x];
/* Trafik ışıkları (Türkiye'deki sıra): yeşil → sarı → kırmızı → kırmızı+sarı (hazırlan) → yeşil.
   İki yol sırayla geçer, arada iki saniye herkese kırmızı yanar ki kavşak boşalsın. [ana yol, yan yol, saniye] */
const ISIK_SIRA = [['yesil', 'kirmizi', 10], ['sari', 'kirmizi', 3], ['kirmizi', 'kirmizi', 2], ['kirmizi', 'kirmizisari', 2],
  ['kirmizi', 'yesil', 9], ['kirmizi', 'sari', 3], ['kirmizi', 'kirmizi', 2], ['kirmizisari', 'kirmizi', 2]];
const ISIK_TUR = ISIK_SIRA.reduce((a, s) => a + s[2], 0);
let isikT = 0;
function isik(lane) { // o şeridin ışığı: yesil, sari, kirmizi, kirmizisari
  let t = isikT % ISIK_TUR;
  for (const s of ISIK_SIRA) { if (t < s[2]) return s[yatay(lane) ? 0 : 1]; t -= s[2]; }
  return 'kirmizi';
}
// Durma çizgisi (yaya geçidinden önce) ve arabanın orada durduğunda ortasının yeri
const durCizgi = (lane, n) => SERIT[lane][0] > 0 ? n - 1.32 : n + 7.86;
/* Işık direkleri kavşağın dört köşesinde. Her direkte tek lamba: o köşeye sağdan yaklaşan şeridin lambası,
   gelen sürücüye bakar. Bize sırtı dönükse arkasını görürüz. */
const ISIK_DIREK = [[.72, .72, [[2, 'y-']]], [5.7, .72, [[0, 'x+']]], [.72, 5.7, [[1, 'x-']]], [5.7, 5.7, [[3, 'y+']]]];
const LAMBA = [['kirmizi', '#ff3b2f', '#4a1714'], ['sari', '#ffb31a', '#4a3511'], ['yesil', '#2fe06a', '#123d22']];
function sinyalKafa(g, px, py, f, st) {
  const T = .13, W = .27, H = .78, z = 1.42, P = .03, xe = f[0] === 'x', on = f[1] === '+', s = on ? 1 : -1;
  const a = .08 * s, b = a + T * s, ic = Math.min(a, b), dis = Math.max(a, b); // gövdenin direkten uzaklığı (bakış yönünde)
  const kutu = (k1, k2, w, z1, h, c) => xe ? box(g, px + k1, py - w / 2, z1, k2 - k1, w, h, c) : box(g, px - w / 2, py + k1, z1, w, k2 - k1, h, c);
  kutu(on ? 0 : -.09, on ? .09 : 0, .07, z + H * .62, .07, '#6f7782'); kutu(on ? 0 : -.09, on ? .09 : 0, .07, z + H * .2, .07, '#6f7782'); // bağlantı kolları
  const arka = on ? ic : dis - P; kutu(arka, arka + P, W + .17, z - .085, H + .17, '#121419'); // arka plaka
  if (on) plane(g, xe ? [px + ic + P, py - (W + .17) / 2, z - .085] : [px - (W + .17) / 2, py + ic + P, z - .085], xe ? [0, 1, 0] : [1, 0, 0], [0, 0, 1], () => {
    g.strokeStyle = '#f2f2ea'; g.lineWidth = .035; g.strokeRect(.03, .03, W + .11, H + .11); }); // plakanın beyaz kenar şeridi
  kutu(on ? ic + P : ic, on ? dis : dis - P, W, z, H, '#262b33'); // lamba gövdesi
  if (!on) return; // sırtı dönük: lambalar görünmez
  plane(g, xe ? [px + dis, py - W / 2, z] : [px - W / 2, py + dis, z], xe ? [0, 1, 0] : [1, 0, 0], [0, 0, 1], () => {
    LAMBA.forEach(([k, ac, kapali], i) => {
      const cx = W / 2, cy = H - .14 - i * .25, yan = st === k || (st === 'kirmizisari' && (k === 'kirmizi' || k === 'sari'));
      g.fillStyle = '#0b0d11'; g.beginPath(); g.arc(cx, cy, .118, 0, Math.PI); g.fill(); // siperlik
      if (yan) { g.save(); g.shadowColor = ac; g.shadowBlur = 14; }
      const rg = g.createRadialGradient(cx - .02, cy + .025, .005, cx, cy, .088);
      rg.addColorStop(0, yan ? '#ffffff' : shade(kapali, 1.6)); rg.addColorStop(.35, yan ? ac : kapali); rg.addColorStop(1, yan ? shade(ac, .7) : shade(kapali, .7));
      g.fillStyle = rg; g.beginPath(); g.arc(cx, cy, .088, 0, 7); g.fill();
      if (yan) g.restore();
    });
  });
}
function isikDiregi(g, n, [x, y, kafa]) {
  const px = n + x, py = n + y, arkada = kafa.filter(([, f]) => f[1] === '-'), onde = kafa.filter(([, f]) => f[1] === '+');
  arkada.forEach(([l, f]) => sinyalKafa(g, px, py, f, isik(l)));
  cyl(g, px, py, 0, .11, .1, '#565d68'); cyl(g, px, py, .1, .062, 2.35, '#9aa3ad'); cyl(g, px, py, 2.45, .075, .05, '#6f7782');
  onde.forEach(([l, f]) => sinyalKafa(g, px, py, f, isik(l)));
}
function drawTraffic(g, n) {
  const L = traffic.map(c => { const [x, y] = trafikYer(c, n); return { d: x + y, f: () => drawCar(g, x, y, 0, SERIT[c.lane][2], c) }; });
  if (place !== 'gallery') ISIK_DIREK.forEach(d => L.push({ d: 2 * n + d[0] + d[1], f: () => isikDiregi(g, n, d) }));
  L.sort((p, q) => p.d - q.d).forEach(o => o.f());
  agaclar(n, place !== 'gallery').filter(t => agacOnde(t, n)).sort((p, q) => p[0] + p[1] - q[0] - q[1]).forEach(t => tree(g, ...t));
}
function renderScene(g) {
  if (place === 'gallery') { renderGallery(g); return; }
  const n = gridSize(), now = Date.now();
  drawShell(g, n, FLOORS[S.floor], WALLS[S.wall], S.name);
  if (editMode || ghost) { g.strokeStyle = 'rgba(29,36,64,.22)'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i <= n; i++) { g.moveTo(...iso(i, 0)); g.lineTo(...iso(i, n)); g.moveTo(...iso(0, i)); g.lineTo(...iso(n, i)); } g.stroke(); }

  const moving = ghost && ghost.id;
  const items = S.items.filter(i => i.id !== moving);
  items.forEach(i => { if (ITEMS[i.t].work) drawPad(g, i); });
  if (selectedId) { const it = itemById(selectedId); if (it) { const [w, d] = footprint(it.t, it.r); poly(g, [iso(it.x, it.y), iso(it.x + w, it.y), iso(it.x + w, it.y + d), iso(it.x, it.y + d)], 'rgba(255,198,41,.35)', '#ffc629', 3); } }
  const list = items.map(i => { const [w, d] = footprint(i.t, i.r); return { x1: i.x, y1: i.y, x2: i.x + w, y2: i.y + d, f: () => { drawItem(g, i); if (dobi.on === i.id && kediSahip()) drawDobi(g); } }; });
  people.forEach(p => list.push({ x1: p.x - .1, y1: p.y - .1, x2: p.x + .1, y2: p.y + .1, f: () => drawPerson(g, p) }));
  if (!dobi.on && kediSahip()) list.push({ x1: dobi.x - .1, y1: dobi.y - .1, x2: dobi.x + .1, y2: dobi.y + .1, f: () => drawDobi(g) });
  kediCiz(list, g);
  if (guest) list.push({ x1: guest.x - .1, y1: guest.y - .1, x2: guest.x + .1, y2: guest.y + .1, f: () => drawPerson(g, guest) });
  depthSort(list).forEach(o => o.f()); drawFly(g); drawName(g);

  sokakOn(g, n);
  queue.slice().reverse().forEach(c => drawCar(g, c.pos, n + 1.8, 0, 0, c));
  drawTraffic(g, n);

  if (ghost) {
    const ok = canPlace(ghost.t, ghost.x, ghost.y, ghost.r, ghost.id), [w, d] = footprint(ghost.t, ghost.r);
    ground(g, ghost.x, ghost.y, ghost.x + w, ghost.y + d, ok ? 'rgba(80,220,110,.55)' : 'rgba(235,50,50,.55)');
    g.save(); g.globalAlpha = .8; if (ITEMS[ghost.t].work) drawPad(g, ghost, .7); drawItem(g, moving ? Object.assign({}, itemById(moving), ghost) : ghost); g.restore();
  }
  g.globalAlpha = 1;

  if (!ghost && !editMode) queue.slice().reverse().forEach(c => needBubble(g, c));
  if (!ghost && !editMode) items.forEach(it => {
    if (!isSt(it.t)) return;
    const [a, b] = bubblePos(it);
    if (!it.job) { if (queue.some(q => fits(it, q.need))) bubble(g, a, b, 'anahtar'); return; }
    const left = it.job.end - now;
    if (left <= 0) { const late = it.job.due && it.job.due < now; bubble(g, a, b, late ? 'kizgin' : 'para'); return; }
    const k = 1 - left / (it.job.end - it.job.start);
    g.fillStyle = '#1d2440'; g.beginPath(); g.roundRect(a - 30, b - 3, 60, 22, 6); g.fill();
    g.fillStyle = '#4a5472'; g.fillRect(a - 25, b + 12, 50, 4); g.fillStyle = '#6fdc7a'; g.fillRect(a - 25, b + 12, 50 * k, 4);
    g.fillStyle = '#fff'; g.font = '700 11px "Segoe UI", Arial'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(fmtTime(left / 1000), a, b + 8);
  });
  floats.forEach(f => { g.globalAlpha = Math.min(1, f.life * 2); g.font = '900 ' + (f.s || 20) + 'px "Segoe UI", Arial'; g.textAlign = 'center'; g.lineWidth = f.s ? 3 : 4; g.strokeStyle = '#1d2440'; g.lineJoin = 'round'; g.strokeText(f.t, f.x, f.y); g.fillStyle = f.c; g.fillText(f.t, f.x, f.y); });
  g.globalAlpha = 1;
}
// Bekleyen arabanın üstündeki sohbet baloncuğu. Uzaktan bakınca tek satıra iner ki okunabilsin.
const needPos = c => iso(c.pos, gridSize() + 1.8, 1.35);
// İşin türüne göre ikon kutusunun rengi: yıkama/cam mavi, kaporta/fren kırmızı, motor turuncu, lastik yeşil, elektrik mor
const IS_RENK = { mavi: ['#8fdcff', '#3aa6d8'], kirmizi: ['#ff8f7a', '#e4432f'], turuncu: ['#ffcf5a', '#f29a1a'], yesil: ['#a6e89a', '#3fae4a'], mor: ['#cdb0ff', '#8a5cd6'] };
const IS_TUR = { yikama: 'mavi', cam: 'mavi', oncam: 'mavi', klima: 'mavi', fren: 'kirmizi', kaza: 'kirmizi', gocuk: 'kirmizi', boya: 'kirmizi', lastik: 'yesil', patlak: 'yesil', balans: 'yesil', aku: 'mor', ses: 'mor' };
function needBubble(g, c) {
  const j = jobFor(c.need, c.m), [x, y] = needPos(c), far = cam.z < .8, k = far ? .85 / cam.z : 1, h = far ? 28 : 42, r = far ? 10 : 14, kuy = far ? 8 : 10;
  g.save(); g.translate(x, y); g.scale(k, k); g.lineJoin = 'round';
  const bs = h - (far ? 8 : 12), pad = far ? 4 : 6;
  g.font = `800 ${far ? 11.5 : 13}px "Segoe UI", Arial`; const w = Math.max(g.measureText(j.name).width, far ? 40 : 60) + bs + pad + (far ? 14 : 18);
  const L = -w / 2, T = -h - kuy, zemin = c.ad ? '#fff4c4' : '#fff';
  const kuyruk = () => { g.moveTo(-8, T + h); g.quadraticCurveTo(-1, T + h + 3, 0, -1); g.quadraticCurveTo(3, T + h + 3, 8, T + h); };
  g.fillStyle = 'rgba(20,24,46,.25)'; g.beginPath(); g.roundRect(L + 1, T + 4, w, h, r); g.fill();
  g.fillStyle = zemin; g.beginPath(); g.roundRect(L, T, w, h, r); g.fill(); g.beginPath(); kuyruk(); g.fill();
  g.strokeStyle = '#1d2440'; g.lineWidth = 2; g.beginPath(); g.roundRect(L, T, w, h, r); g.stroke();
  g.fillStyle = zemin; g.fillRect(-7, T + h - 2, 14, 4); g.beginPath(); kuyruk(); g.stroke();
  const [c1, c2] = IS_RENK[IS_TUR[c.need] || 'turuncu'], bx = L + pad, by = T + pad, kg = g.createLinearGradient(0, by, 0, by + bs);
  kg.addColorStop(0, c1); kg.addColorStop(1, c2); g.fillStyle = kg; g.beginPath(); g.roundRect(bx, by, bs, bs, far ? 6 : 9); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(bx + bs * .25, by + 3); g.lineTo(bx + bs * .75, by + 3); g.stroke();
  g.font = `${far ? 12 : 17}px "Segoe UI Emoji", Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1d2440'; g.fillText(j.icon, bx + bs / 2, by + bs / 2 + 1);
  const tx = bx + bs + 8; g.textAlign = 'left'; g.fillStyle = '#1d2440'; g.font = `800 ${far ? 11.5 : 13}px "Segoe UI", Arial`; g.fillText(j.name, tx, far ? T + h / 2 + .5 : T + 14);
  if (!far) { const tt = fmtTime(jobSeconds(j)); g.font = '700 10.5px "Segoe UI", Arial'; const tw = g.measureText(tt).width + 22;
    g.fillStyle = c.ad ? '#f6e6a4' : '#eef0f6'; g.beginPath(); g.roundRect(tx, T + 22, tw, 14, 7); g.fill();
    g.strokeStyle = '#5a5f78'; g.lineWidth = 1.4; g.beginPath(); g.arc(tx + 8, T + 29, 3.8, 0, 7); g.stroke(); g.beginPath(); g.moveTo(tx + 8, T + 26.7); g.lineTo(tx + 8, T + 29); g.lineTo(tx + 9.9, T + 29.8); g.stroke();
    g.fillStyle = '#5a5f78'; g.fillText(tt, tx + 15, T + 29.5); }
  if (c.pet) { g.font = '900 17px Arial'; g.textAlign = 'center'; g.fillStyle = '#ff5f8f'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.strokeText('♥', L + w - 3, T); g.fillText('♥', L + w - 3, T); }
  c.box = [x - w / 2 * k, y - (h + kuy) * k, x + w / 2 * k, y]; // dokunma alanı
  g.restore();
}
// Dokunulan bekleyen araba: önce öndekiler, baloncuk ya da arabanın kendisi
function queueAt(px, py) {
  const X = (px - view.w / 2) / cam.z + cam.x, Y = (py - view.h / 2) / cam.z + cam.y;
  const inBox = queue.findIndex(c => c.box && X >= c.box[0] && X <= c.box[2] && Y >= c.box[1] && Y <= c.box[3]); if (inBox >= 0) return inBox;
  return queue.findIndex(c => { const [a, b] = iso(c.pos, gridSize() + 1.8, .4); return Math.hypot(X - a, (Y - b) * 1.3) < 46; });
}
function fmtTime(s) {
  s = Math.max(0, Math.ceil(s));
  const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60);
  return h ? (m ? `${h} sa ${m} dk` : `${h} sa`) : m ? (s % 60 && m < 10 ? `${m} dk ${s % 60} sn` : `${m} dk`) : `${s} sn`;
}

/* ---------- Canlılar ve trafik ---------- */
function findPath(from, to, n = gridSize(), rects = S.items.map(i => [i.x, i.y, ...footprint(i.t, i.r)])) {
  const blocked = new Uint8Array(n * n);
  rects.forEach(([x, y, w, d]) => { for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) if (x + a < n && y + b < n) blocked[(y + b) * n + x + a] = 1; });
  const st = from[1] * n + from[0], en = to[1] * n + to[0];
  if (blocked[en]) return null;
  const prev = new Int32Array(n * n).fill(-1); prev[st] = st;
  const q = [st];
  for (let h = 0; h < q.length; h++) {
    const c = q[h]; if (c === en) break;
    const x = c % n, y = (c - x) / n;
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { const X = x + a, Y = y + b, k = Y * n + X; if (X >= 0 && Y >= 0 && X < n && Y < n && prev[k] < 0 && !blocked[k]) { prev[k] = c; q.push(k); } });
  }
  if (prev[en] < 0) return null;
  const out = []; for (let c = en; c !== st; c = prev[c]) out.push([c % n + .5, Math.floor(c / n) + .5]);
  return out.reverse();
}
/* Serbest yürüyüş: kare kare giden yolu kestirmeye, hafif kavise ve yuvarlak dönüşe çevirir */
const itemRects = () => S.items.map(i => [i.x, i.y, ...footprint(i.t, i.r)]);
function segClear(a, b, rects, r) { // a-b çizgisi hiçbir eşyaya r kadar yaklaşmıyor mu?
  return !rects.some(([x, y, w, d]) => {
    let t0 = 0, t1 = 1; const lo = [x - r, y - r], hi = [x + w + r, y + d + r];
    for (let k = 0; k < 2; k++) { const s = a[k], v = b[k] - s; if (Math.abs(v) < 1e-9) { if (s <= lo[k] || s >= hi[k]) return false; } else { const p = (lo[k] - s) / v, q = (hi[k] - s) / v; t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q)); } }
    return t0 < t1;
  });
}
function freeWalk(p, path, jit = .22, r = .28, rects = itemRects(), n = gridSize()) {
  if (!path.length) return path;
  const ok = ([x, y]) => x > .3 && y > .3 && x < n - .3 && y < n - .3, mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const pts = path.map(q => q.slice()), last = pts[pts.length - 1]; last[0] += rnd(-jit, jit); last[1] += rnd(-jit, jit); // tam karenin ortasında durmaz
  const line = [[p.x, p.y]]; for (let i = -1; i < pts.length - 1;) { let j = pts.length - 1; while (j > i + 1 && !segClear(line[line.length - 1], pts[j], rects, r)) j--; line.push(pts[j]); i = j; } // görebildiği en uzak noktaya kestirme
  const bent = [line[0]]; for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i], L = len(a, b); if (L > 1.8) { const o = rnd(.05, .1) * (Math.random() < .5 ? -1 : 1), m = mix(a, b, rnd(.4, .6)), q = [m[0] - (b[1] - a[1]) * o, m[1] + (b[0] - a[0]) * o]; if (ok(q) && segClear(a, q, rects, r) && segClear(q, b, rects, r)) bent.push(q); } bent.push(b); }
  const out = []; for (let i = 1; i < bent.length - 1; i++) {
    const a = bent[i - 1], b = bent[i], c = bent[i + 1], top = Math.min(1.3, len(a, b) / 2, len(b, c) / 2); let arc = null;
    for (let d = top; d > .12 && !arc; d /= 2) { const u = mix(b, a, d / len(a, b)), v = mix(b, c, d / len(b, c)), q = [0, 1, 2, 3, 4, 5, 6].map(k => mix(mix(u, b, k / 6), mix(b, v, k / 6), k / 6)); if (q.every((z, k) => !k || segClear(q[k - 1], z, rects, r * .6))) arc = q; }
    out.push(...(arc || [b]));
  }
  out.push(bent[bent.length - 1]); return out;
}
function personGoal(p) {
  const busy = S.items.filter(openJob), reach = cells => shortest(cellOf(p), openCells(p, cells).sort(() => Math.random() - .5).slice(0, 3));
  let path = null; p.after = null;
  if (busy.length && Math.random() < .75) {
    const b = pick(busy); path = reach(around(b)); if (path) { p.after = 'work'; p.bay = b.id; }
  }
  if (!path) path = reach(walkable().cells); if (!path || !path.length) return;
  p.goal = path[path.length - 1].map(Math.floor).join(); p.path = freeWalk(p, path);
}
function updateScene(dt) { place === 'gallery' ? updateVisitors(dt) : updateGarage(dt); updateTraffic(dt); }
function updateGarage(dt) {
  const n = gridSize();
  for (let k = people.filter(p => !p.crew).length; k < S.staff; k++) { const [x, y] = spawnCell(); people.push({ x: x + .5, y: y + .5, staff: STAFF_LOOK[k], path: [], wait: k * .7, dist: 0 }); }
  tickCrew(dt);
  people.forEach(p => {
    if (p.crew) return; // çırakların kendi aklı var: crew.js
    p.moving = false; unstick(p);
    if (p.path.length) {
      p.moving = true; p.working = false; p.act = null;
      if (stepAlong(p, CREW_SPEED * 1.08, dt)) { const b = p.after === 'work' && itemById(p.bay); p.moving = false; p.wait = rnd(4, 9); if (openJob(b)) { p.working = true; faceTo(p, ...center(b)); p.act = jobById(b.job.id).name === 'Yıkama' ? 'wash' : pick(['fix', 'crouch']); } else p.back = false; }
    } else if ((p.wait -= dt) <= 0 || p.working && !openJob(itemById(p.bay))) { p.working = false; p.act = null; p.wait = .5; personGoal(p); }
  });
  if (kediSahip()) updateDobi(dt); kediTick(dt);
  const giden = traffic.filter(o => o.lane === 4 && o.x < n + .5).reduce((a, o) => Math.min(a, o.x - 3), n - 1.5);
  queue.forEach((c, i) => { const t = Math.min(n - 1.5, giden) - i * 3; if (c.pos < t) { const st = Math.min(t - c.pos, Math.max(.6, (t - c.pos) * 1.6) * dt); c.pos += st; } c.spin = (c.pos - t) * Math.PI * 4 / 3; if (c.spin > -.01) c.spin = 0; });
  sabirTick(dt, n);
}
/* Müşterinin sabrı: sıradaki ilk müşteri yerine oturunca 1-3 dakika bekler, iş alınmazsa kendi şeridinden
   dümdüz gider (ışığa uyar). Sonra arkadakinin sabrı işlemeye başlar. Pencere açıkken, mini oyunda ve öğreticide süre durur. */
function sabirTick(dt, n) {
  const c = queue[0]; if (!c || c.sabir === undefined || c.pos < n - 1.5 - .3) return;
  if (!$('modal').hidden || mg || typeof ogS === 'function' && ogS().a < OG_ADIM.length) return;
  if ((c.sabir -= dt) > 0) return;
  queue.shift(); traffic.push(Object.assign({}, c, { lane: 4, x: c.pos, v: 0, sabir: undefined }));
  toast(`${MODELS[c.m].name} sahibi beklemekten sıkıldı, gitti`); emit('queue');
}
const HIZ = 4, KALKIS = 2.2, FREN = 3.2, TAKIP = 3.3; // en yüksek hız, hızlanma, fren (kare/sn²), iki arabanın ortaları arası en az mesafe
function updateTraffic(dt) {
  const n = sceneSize();
  const cross = place !== 'gallery', kutu = s => s > n + .5 && s < n + 5.9; if (cross) isikT += dt;
  if (traffic.length < (cross ? 7 : 5) && Math.random() < dt * (cross ? .7 : .5)) { const lane = Math.floor(Math.random() * (cross ? 4 : 2)), x = SERIT[lane][0] > 0 ? -20 : n + 20; if (!traffic.some(t => t.lane === lane && Math.abs(t.x - x) < 7)) traffic.push(Object.assign({ lane, x, v: HIZ }, roadCar())); }
  /* Sürüş: her araba hızlanır, yavaşlar. Öndekiyle arasında güvenli mesafe bırakır,
     kırmızıda çizgiye yumuşakça frenleyip durur. Sarıda durabilecekse durur, çok yakınsa geçer. */
  const fren = d => d < .04 ? 0 : Math.sqrt(2 * FREN * d); // d kadar yolda rahatça durabileceği en yüksek hız (çizgiye gelince tam durur)
  traffic.forEach(t => { const yon = SERIT[t.lane][0], yan = yatay(t.lane) ? [2, 3] : [0, 1, 4]; if (t.v === undefined) t.v = HIZ;
    let izin = t.lane === 4 ? HIZ * 1.25 : HIZ; // sıkılan müşteri gaza basar
    const on = traffic.filter(o => o !== t && o.lane === t.lane && (o.x - t.x) * yon > 0).reduce((a, o) => Math.min(a, (o.x - t.x) * yon), 99);
    if (on < 99) izin = Math.min(izin, fren(on - TAKIP)); // takip mesafesi
    if (cross) {
      const dc = (durCizgi(t.lane, n) - t.x) * yon, l = isik(t.lane);
      if (dc > -.05 && l !== 'yesil' && !(l === 'sari' && dc < t.v * t.v / (2 * FREN * 1.6))) izin = Math.min(izin, fren(dc)); // ışık
      const db = ((yon > 0 ? n + .5 : n + 5.9) - t.x) * yon; // kavşağa girişe kalan yol
      if (db > 0 && db < 3 && traffic.some(o => yan.includes(o.lane) && kutu(o.x))) izin = Math.min(izin, fren(db - .2)); // kavşakta kalan arabaya yol ver
    }
    t.v = izin < .05 ? 0 : Math.min(t.v + KALKIS * dt, izin);
    t.x += yon * t.v * dt; t.spin = (t.spin || 0) - dt * 16.5 * t.v / HIZ; });
  traffic = traffic.filter(t => t.x > -22 && t.x < n + 22);
  for (let i = floats.length; i--;) { const f = floats[i]; f.y -= 34 * dt; if ((f.life -= dt * .8) <= 0) floats.splice(i, 1); }
}

/* ---------- Menü resimleri ---------- */
function thumb(canvas, kind, data) {
  const w = canvas.width = canvas.clientWidth * 2 || 240, h = canvas.height = canvas.clientHeight * 2 || 160, g = canvas.getContext('2d');
  g.translate(w / 2, h / 2);
  if (kind === 'car') { const k = Math.min(w / 125, h / 106) * (MODELS[data.m].fx ? .84 : 1); g.scale(k, k); const o = iso(0, 0, .4); g.translate(-o[0], -o[1]); drawCar(g, 0, 0, 0, data.dir === undefined ? 1 : data.dir, data); }
  else {
    const d = ITEMS[data], k = Math.min(w, h * 1.3) / ((d.w + d.d) * 36 + (d.w + d.d === 2 ? 58 : 34)); g.scale(k, k);
    const tall = { neon: .95, atari: .8, otomat: .8, vitrin: .7, kedi: .4 }[data];
    const o = iso(d.w / 2, d.d / 2, tall || (d.work ? .4 : .55)); g.translate(-o[0], -o[1]);
    const it = { t: data, x: 0, y: 0, r: 0 }; if (d.work) drawPad(g, it); drawItem(g, it);
    if (data === 'park') drawCar(g, 1, 1.5, 0, 1, { m: 'clio', c: '#2f7fd6' });
  }
}
