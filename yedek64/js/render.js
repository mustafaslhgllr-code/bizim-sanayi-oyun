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

function tree(g, x, y, k) {
  const [a, b] = iso(x, y);
  g.fillStyle = 'rgba(20,40,20,.2)'; g.beginPath(); g.ellipse(a, b, 24 * k, 11 * k, 0, 0, 7); g.fill();
  g.fillStyle = '#7a5234'; g.fillRect(a - 4 * k, b - 28 * k, 8 * k, 28 * k);
  [[-14, -38, 18], [14, -38, 18], [0, -54, 22], [0, -36, 18]].forEach(([dx, dy, r], i) => { g.fillStyle = ['#4f9a4a', '#489043', '#68b55c', '#58a651'][i]; g.beginPath(); g.arc(a + dx * k, b + dy * k, r * k, 0, 7); g.fill(); });
}
function drawPad(g, it, alpha) {
  const [w, d] = footprint(it.t, it.r), { x, y } = it, bay = it.t === 'bay';
  g.save(); g.globalAlpha = alpha || 1;
  ground(g, x + .06, y + .06, x + w - .06, y + d - .06, bay ? '#ffc629' : '#f4efe2');
  ground(g, x + .16, y + .16, x + w - .16, y + d - .16, bay ? '#59616f' : '#3d4d74');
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
function bubble(g, x, y, text, color, pulse) {
  const b = pulse ? Math.sin(performance.now() / 250) * 3 : 0;
  g.save(); g.translate(x, y + b); g.fillStyle = color; g.strokeStyle = '#1d2440'; g.lineWidth = 2.5;
  g.beginPath(); g.arc(0, 0, 18, .75 * Math.PI - .3, 2.25 * Math.PI + .3); g.lineTo(0, 27); g.closePath(); g.fill(); g.stroke();
  g.font = '19px "Segoe UI Emoji", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1d2440'; g.fillText(text, 0, 1); g.restore();
}
const bubblePos = it => { const [cx, cy] = center(it); const [a, b] = iso(cx, cy, it.job ? 1.9 : 1.1); return [a, b]; };

function drawShell(g, n, fl, wl, sign) {
  g.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
  g.fillStyle = '#8fc76c'; g.fillRect(0, 0, view.w, view.h);
  g.translate(view.w / 2, view.h / 2); g.scale(cam.z, cam.z); g.translate(-cam.x, -cam.y);

  // çim dokusu ve ağaçlar
  for (let i = -24; i < n + 24; i += 4) ground(g, i, -24, i + 2, n + 1, 'rgba(255,255,255,.06)');
  [[-3, -3, 1.2], [1, -3.5, 1], [5, -3, 1.3], [9, -3.6, 1], [13, -3, 1.2], [-3.5, 2, 1], [-3, 6, 1.3], [-3.6, 10, 1], [-7, 3, 1.1], [3, -7, 1.1], [-8, 9, 1.2], [10, -7.5, 1.2], [17, -4, 1.1]].forEach(t => tree(g, ...t));

  // yol
  ground(g, -40, n, n + 40, n + 1, '#d9d3c4'); ground(g, -40, n + .92, n + 40, n + 1.02, '#a9a394');
  ground(g, -40, n + 1.02, n + 40, n + 5.4, '#555c69'); ground(g, -40, n + 5.4, n + 40, n + 6.2, '#d9d3c4');
  for (let i = -38; i < n + 38; i += 2) ground(g, i, n + 3.95, i + 1, n + 4.05, '#f4efe2');
  ground(g, -40, n + 2.5, n + 40, n + 2.56, '#ffc629');

  // zemin
  ground(g, 0, 0, n, n, fl.a);
  g.fillStyle = fl.b;
  for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) if ((x + y) % 2) ground(g, x, y, x + 1, y + 1, fl.b);
  for (let i = 0; i < n; i++) poly(g, [iso(i, n, 0), iso(i + 1, n, 0), iso(i + 1, n, -.12), iso(i, n, -.12)], '#8b877c');

  // duvarlar
  const H = 2.3, T = .15;
  const wall = (u, f) => plane(g, [0, 0, 0], u, [0, 0, 1], () => {
    g.fillStyle = shade(wl.c, f); g.fillRect(0, 0, n, H); g.fillStyle = shade(wl.t, f); g.fillRect(0, 0, n, .45);
    g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, .45, n, .04);
    for (let i = 0; i + 3 <= n; i += 4) if (!(u[0] && Math.abs(i + 2 - n / 2) < 3.2)) {
      g.fillStyle = '#fff'; g.fillRect(i + 1.1, .85, 1.8, 1.05); g.fillStyle = '#a8dcf2'; g.fillRect(i + 1.18, .93, 1.64, .89);
      poly(g, [[i + 1.4, .93], [i + 1.75, .93], [i + 2.2, 1.82], [i + 1.85, 1.82]], 'rgba(255,255,255,.45)'); g.fillStyle = '#fff'; g.fillRect(i + 1.97, .9, .06, .95);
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
function drawTraffic(g, n) {
  traffic.slice().sort((a, b) => a.lane - b.lane || a.x - b.x).forEach(c => drawCar(g, c.x, n + (c.lane ? 4.75 : 3.2), 0, c.lane ? 2 : 0, c));
  [[-4, n + 7.6, 1.1], [3, n + 7.4, 1], [9, n + 7.8, 1.2], [15, n + 7.4, 1]].forEach(t => tree(g, ...t));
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
  const list = items.map(i => { const [w, d] = footprint(i.t, i.r); return { x1: i.x, y1: i.y, x2: i.x + w, y2: i.y + d, f: () => { drawItem(g, i); if (dobi.on === i.id) drawDobi(g); } }; });
  people.forEach(p => list.push({ x1: p.x - .1, y1: p.y - .1, x2: p.x + .1, y2: p.y + .1, f: () => drawPerson(g, p) }));
  if (!dobi.on) list.push({ x1: dobi.x - .1, y1: dobi.y - .1, x2: dobi.x + .1, y2: dobi.y + .1, f: () => drawDobi(g) });
  if (guest) list.push({ x1: guest.x - .1, y1: guest.y - .1, x2: guest.x + .1, y2: guest.y + .1, f: () => drawPerson(g, guest) });
  depthSort(list).forEach(o => o.f()); drawFly(g); drawName(g);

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
    if (it.t !== 'bay') return;
    const [a, b] = bubblePos(it);
    if (!it.job) { if (queue.length) bubble(g, a, b, '🔧', '#fff', true); return; }
    const left = it.job.end - now;
    if (left <= 0) { const late = it.job.due && it.job.due < now; bubble(g, a, b, late ? '😠' : '🪙', late ? '#ff6b57' : '#ffc629', true); return; }
    const k = 1 - left / (it.job.end - it.job.start);
    g.fillStyle = '#1d2440'; g.beginPath(); g.roundRect(a - 30, b - 3, 60, 22, 6); g.fill();
    g.fillStyle = '#4a5472'; g.fillRect(a - 25, b + 12, 50, 4); g.fillStyle = '#6fdc7a'; g.fillRect(a - 25, b + 12, 50 * k, 4);
    g.fillStyle = '#fff'; g.font = '700 11px "Segoe UI", Arial'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(fmtTime(left / 1000), a, b + 8);
  });
  floats.forEach(f => { g.globalAlpha = Math.min(1, f.life * 2); g.font = '900 20px "Segoe UI", Arial'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#1d2440'; g.lineJoin = 'round'; g.strokeText(f.t, f.x, f.y); g.fillStyle = f.c; g.fillText(f.t, f.x, f.y); });
  g.globalAlpha = 1;
}
// Bekleyen arabanın üstündeki sohbet baloncuğu. Uzaktan bakınca tek satıra iner ki okunabilsin.
const needPos = c => iso(c.pos, gridSize() + 1.8, 1.35);
function needBubble(g, c) {
  const j = jobFor(c.need, c.m), [x, y] = needPos(c), far = cam.z < .8, k = far ? .85 / cam.z : 1, h = far ? 23 : 36;
  g.save(); g.translate(x, y); g.scale(k, k);
  g.font = `700 ${far ? 11 : 12.5}px "Segoe UI", Arial`; const w = Math.max(g.measureText(j.name).width, 44) + (far ? 30 : 42);
  g.fillStyle = c.ad ? '#fff0b8' : '#fff'; g.strokeStyle = '#1d2440'; g.lineWidth = 2; g.lineJoin = 'round';
  g.beginPath(); g.roundRect(-w / 2, -h - 8, w, h, 9); g.stroke(); g.fill();
  g.beginPath(); g.moveTo(-6, -9); g.lineTo(0, 0); g.lineTo(6, -9); g.stroke(); g.fill();
  g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#1d2440'; const tx = -w / 2 + (far ? 23 : 33), mid = -h / 2 - 8;
  g.fillText(j.name, tx, far ? mid : mid - 7);
  if (!far) { g.font = '600 11px "Segoe UI", Arial'; g.fillStyle = '#5a5f78'; g.fillText(fmtTime(jobSeconds(j)), tx, mid + 8); }
  g.font = `${far ? 13 : 19}px "Segoe UI Emoji", Arial`; g.fillStyle = '#1d2440'; g.fillText(j.icon, -w / 2 + 5, mid + 1);
  if (c.pet) { g.font = '900 17px Arial'; g.textAlign = 'center'; g.fillStyle = '#ff5f8f'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.strokeText('♥', w / 2 - 3, -h - 8); g.fillText('♥', w / 2 - 3, -h - 8); }
  c.box = [x - w / 2 * k, y - (h + 8) * k, x + w / 2 * k, y]; // dokunma alanı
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
  const n = gridSize(), busy = S.items.filter(i => i.t === 'bay' && i.job && i.job.end > Date.now());
  let to;
  if (busy.length && Math.random() < .75) {
    const b = pick(busy), [w, d] = footprint('bay', b.r);
    to = pick([[b.x - 1, b.y + 1], [b.x + w, b.y + 1], [b.x + 1, b.y + d], [b.x, b.y - 1]]); p.after = 'work';
  } else { to = [Math.floor(Math.random() * n), Math.floor(Math.random() * n)]; p.after = null; }
  if (to[0] < 0 || to[1] < 0 || to[0] >= n || to[1] >= n) return;
  const path = findPath([Math.min(n - 1, Math.max(0, Math.floor(p.x))), Math.min(n - 1, Math.max(0, Math.floor(p.y)))], to);
  if (path) p.path = freeWalk(p, path);
}
function updateScene(dt) { place === 'gallery' ? updateVisitors(dt) : updateGarage(dt); updateTraffic(dt); }
function updateGarage(dt) {
  const n = gridSize();
  for (let k = people.filter(p => !p.crew).length; k < S.staff; k++) people.push({ x: n - .5, y: n - .5, c: STAFF[k].c, path: [], wait: 0 });
  tickCrew(dt);
  people.forEach(p => {
    if (p.crew) return; // çırakların kendi aklı var: crew.js
    p.moving = false;
    if (p.path.length) {
      const [tx, ty] = p.path[0], dx = tx - p.x, dy = ty - p.y, L = Math.hypot(dx, dy), st = 1.7 * dt;
      p.flip = dx - dy < 0; p.moving = true; p.working = false;
      if (L <= st) { p.x = tx; p.y = ty; p.path.shift(); if (!p.path.length) { p.working = p.after === 'work'; p.wait = 2 + Math.random() * 4; } } else { p.x += dx / L * st; p.y += dy / L * st; }
    } else if ((p.wait -= dt) <= 0) { p.working = false; p.wait = .5; personGoal(p); }
  });
  updateDobi(dt);
  queue.forEach((c, i) => { const t = n - 1.5 - i * 3; if (c.pos < t) { const st = Math.min(t - c.pos, Math.max(.6, (t - c.pos) * 1.6) * dt); c.pos += st; } c.spin = (c.pos - t) * Math.PI * 4 / 3; if (c.spin > -.01) c.spin = 0; });
}
function updateTraffic(dt) {
  const n = sceneSize();
  if (traffic.length < 5 && Math.random() < dt * .5) { const lane = Math.random() < .5 ? 0 : 1; if (!traffic.some(t => t.lane === lane && (lane ? t.x > n + 14 : t.x < -14))) traffic.push(Object.assign({ lane, x: lane ? n + 20 : -20 }, roadCar())); }
  traffic.forEach(t => { t.x += (t.lane ? -4 : 4) * dt; t.spin = (t.spin || 0) - dt * 16.5; });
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
