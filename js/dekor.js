'use strict';
// Gerçekçi dekorlar: render.js'teki DRAW eşyalarını ışık, gölge ve doku ile yeniden çizer.
const dkHs = (x, y, i) => { const v = Math.sin(x * 127.1 + y * 311.7 + i * 74.7) * 43758.5453; return v - Math.floor(v); };
// yerde yumuşak temas gölgesi
function dkGolge(g, x, y, rx, ry, a = .32) {
  const [sx, sy] = iso(x, y), R = Math.max(rx, ry) * 45; g.save(); g.translate(sx, sy); g.scale(rx / Math.max(rx, ry), .5 * ry / Math.max(rx, ry));
  const gr = g.createRadialGradient(0, 0, R * .2, 0, 0, R); gr.addColorStop(0, `rgba(10,12,20,${a})`); gr.addColorStop(1, 'rgba(10,12,20,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.restore();
}
// silindir yan yüzü yatay ışıkla (metal / plastik)
function dkYan(g, bx, rx, c, sp = 1.28) {
  const gr = g.createLinearGradient(bx - rx, 0, bx + rx, 0); [[0, .5], [.2, .95], [.36, sp], [.5, 1.02], [.75, .78], [1, .46]].forEach(([k, f]) => gr.addColorStop(k, shade(c, f))); return gr;
}
// kesik koni: altta r1, üstte r2 (silindir için r1 = r2)
function dkKoni(g, x, y, z, r1, r2, h, c, o = {}) {
  const [bx, by] = iso(x, y, z), [, ty] = iso(x, y, z + h), a1 = r1 * 45, b1 = r1 * 22.6, a2 = r2 * 45, b2 = r2 * 22.6, rx = Math.max(a1, a2);
  g.beginPath(); g.ellipse(bx, by, a1, b1, 0, 0, Math.PI); g.lineTo(bx - a2, ty); g.ellipse(bx, ty, a2, b2, 0, Math.PI, 0, true); g.closePath();
  g.fillStyle = dkYan(g, bx, rx, c, o.sp); g.fill(); g.strokeStyle = shade(c, .4); g.lineWidth = .6; g.stroke();
  if (o.ust !== false) { const gr = g.createRadialGradient(bx - a2 * .35, ty - b2 * .4, 1, bx, ty, a2 * 1.1); gr.addColorStop(0, shade(o.ust || c, 1.3)); gr.addColorStop(1, shade(o.ust || c, .92)); g.fillStyle = gr; g.beginPath(); g.ellipse(bx, ty, a2, b2, 0, 0, 7); g.fill(); g.strokeStyle = shade(c, .5); g.stroke(); }
  return [bx, by, ty];
}
const dkSil = (g, x, y, z, r, h, c, o) => dkKoni(g, x, y, z, r, r, h, c, o);
// kutu: yüzlerde yumuşak geçiş ve üst kenar parlaması
function dkKutu(g, x, y, z, w, d, h, c, o = {}) {
  const X = x + w, Y = y + d, Z = z + h, st = shade(c, .45), lin = (p, q, s) => { const A = iso(...p), B = iso(...q), gr = g.createLinearGradient(A[0], A[1], B[0], B[1]); s.forEach(([k, f]) => gr.addColorStop(k, shade(c, f))); return gr; };
  poly(g, [iso(x, y, Z), iso(X, y, Z), iso(X, Y, Z), iso(x, Y, Z)], lin([x, y, Z], [X, Y, Z], [[0, 1.08], [1, 1.24]]), st, .6);
  poly(g, [iso(x, Y, Z), iso(X, Y, Z), iso(X, Y, z), iso(x, Y, z)], lin([x, Y, Z], [x, Y, z], [[0, 1], [1, .8]]), st, .6);
  poly(g, [iso(X, y, Z), iso(X, Y, Z), iso(X, Y, z), iso(X, y, z)], lin([X, y, Z], [X, y, z], [[0, .74], [1, .58]]), st, .6);
  if (o.kenar !== false) { g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = .8; g.beginPath(); g.moveTo(...iso(x, Y, Z)); g.lineTo(...iso(X, Y, Z)); g.lineTo(...iso(X, y, Z)); g.stroke(); }
}
// ahşap damarı (plane içinde, 0..1 birim)
function dkDamar(g, n, renk, tohum) { g.strokeStyle = renk; g.lineWidth = .012; for (let i = 0; i < n; i++) { const y = (i + dkHs(tohum, i, 3)) / n; g.beginPath(); g.moveTo(0, y); for (let k = 1; k <= 6; k++) g.lineTo(k / 6, y + Math.sin(k * 1.7 + i + tohum) * .012); g.stroke(); } }
// krom çubuk
function dkKrom(g, A, B, lw = 2.2) { g.lineCap = 'round'; g.strokeStyle = '#5a606b'; g.lineWidth = lw + 1; g.beginPath(); g.moveTo(...A); g.lineTo(...B); g.stroke(); g.strokeStyle = '#e8edf3'; g.lineWidth = lw * .5; g.beginPath(); g.moveTo(A[0], A[1] - lw * .25); g.lineTo(B[0], B[1] - lw * .25); g.stroke(); }

Object.assign(DRAW, {
  saksi(g, x, y) {
    const cx = x + .5, cy = y + .5; dkGolge(g, cx + .05, cy + .05, .3, .3);
    dkKoni(g, cx, cy, 0, .15, .2, .3, '#b4593a', { ust: '#3a2817' }); dkSil(g, cx, cy, .3, .215, .06, '#c66a48', { ust: '#3a2817' });
    const [a, b] = iso(cx, cy, .36); g.fillStyle = '#2f2014'; g.beginPath(); g.ellipse(a, b, 8.4, 4.2, 0, 0, 7); g.fill();
    for (let i = 0; i < 10; i++) { g.fillStyle = 'rgba(120,90,60,.6)'; g.fillRect(a - 7 + dkHs(x, y, i) * 14, b - 3 + dkHs(x, y, i + 100) * 6, 1, 1); }
    // dallar
    g.strokeStyle = '#3d5a2a'; g.lineWidth = 1.2; for (let i = 0; i < 5; i++) { const dx = (dkHs(x, y, i + 20) - .5) * 18; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + dx * .3, b - 14, a + dx, b - 22 - dkHs(x, y, i + 30) * 10); g.stroke(); }
    // yapraklar: arkadan öne, üstten ışık
    const L = []; for (let i = 0; i < 46; i++) { const u = dkHs(x, y, i) * 2 - 1, k = dkHs(x, y, i + 100), an = dkHs(x, y, i + 200) * 6.283; L.push({ px: a + u * 14 * (1 - .45 * k), py: b - 7 - k * 26 - (1 - u * u) * 3, an, k, on: dkHs(x, y, i + 300) - .5 }); }
    L.sort((p, q) => p.on - q.on).forEach(l => { const isik = Math.max(0, Math.min(1, .3 + l.k * .5 + (a - l.px) * .02 + l.on * .3)), c = ['#24552b', '#2f6d35', '#3f8a45', '#59a65a', '#7ec06e'][Math.round(isik * 4)];
      g.save(); g.translate(l.px, l.py); g.rotate(l.an); g.fillStyle = c; g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(0, -3.6, 6, 0); g.quadraticCurveTo(0, 3.6, -6, 0); g.fill(); g.strokeStyle = 'rgba(210,240,190,.35)'; g.lineWidth = .5; g.beginPath(); g.moveTo(-4.5, 0); g.lineTo(4.5, 0); g.stroke(); g.restore(); });
  },
  lastikler(g, x, y) {
    dkGolge(g, x + .55, y + .55, .4, .4, .35);
    for (let i = 0; i < 4; i++) { const cx = x + .5 + (i % 2) * .04, cy = y + .5, z = i * .19, [bx, by, ty] = dkSil(g, cx, cy, z, .31, .18, '#2a2c31', { sp: 1.5, ust: '#33363d' }), rx = .31 * 45, ry = .31 * 22.6;
      g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 1.1; for (let t = -.92; t <= .92; t += .13) { const e = Math.sqrt(1 - t * t) * ry; g.beginPath(); g.moveTo(bx + rx * t, ty + e + 1); g.lineTo(bx + rx * t, by + e - 1); g.stroke(); }
      g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 1; g.beginPath(); g.ellipse(bx, (by + ty) / 2, rx, ry, 0, .15, Math.PI - .15); g.stroke();
      if (i === 3) { g.strokeStyle = 'rgba(255,255,255,.1)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(bx, ty, rx * .82, ry * .82, 0, 0, 7); g.stroke();
        const gr = g.createLinearGradient(0, ty - ry * .55, 0, ty + ry * .55); gr.addColorStop(0, '#060709'); gr.addColorStop(1, '#25272d'); g.fillStyle = gr; g.beginPath(); g.ellipse(bx, ty, rx * .55, ry * .55, 0, 0, 7); g.fill();
        }
    }
  },
  varil(g, x, y) {
    const cx = x + .5, cy = y + .5; dkGolge(g, cx + .05, cy + .05, .36, .36, .35);
    // yerde yağ lekesi
    const [ox, oy] = iso(cx + .28, cy + .18); g.fillStyle = 'rgba(15,15,20,.45)'; g.beginPath(); g.ellipse(ox, oy, 11, 4.5, .1, 0, 7); g.fill(); g.fillStyle = 'rgba(160,120,255,.18)'; g.beginPath(); g.ellipse(ox - 2, oy - 1, 5, 1.6, .1, 0, 7); g.fill();
    const [bx, by, ty] = dkSil(g, cx, cy, 0, .26, .78, '#1d5aa8', { sp: 1.45 }), rx = .26 * 45, ry = .26 * 22.6;
    [.26, .52].forEach(z => { const [, yy] = iso(cx, cy, z); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(bx, yy, rx, ry, 0, .05, Math.PI - .05); g.stroke(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(bx, yy + 1.4, rx, ry, 0, .05, Math.PI - .05); g.stroke(); });
    // etiket ve akıntılar
    const [lx, lyy] = iso(cx, cy, .4); g.fillStyle = '#f1efe8'; g.fillRect(lx - 6, lyy - 3, 12, 8); g.fillStyle = '#e8661e'; g.fillRect(lx - 6, lyy - 3, 12, 2.2); g.fillStyle = '#555'; g.fillRect(lx - 4, lyy + 1, 8, .8); g.fillRect(lx - 4, lyy + 3, 6, .8);
    for (let i = 0; i < 4; i++) { const t = dkHs(x, y, i) * 1.6 - .8, sx = bx + rx * t, top = ty + Math.sqrt(1 - t * t) * ry, gr = g.createLinearGradient(0, top, 0, top + 14 + i * 4); gr.addColorStop(0, 'rgba(25,20,15,.5)'); gr.addColorStop(1, 'rgba(25,20,15,0)'); g.fillStyle = gr; g.fillRect(sx, top, 1.3, 14 + i * 4); }
    g.strokeStyle = shade('#1d5aa8', 1.4); g.lineWidth = 1.3; g.beginPath(); g.ellipse(bx, ty, rx - 1.5, ry - 1, 0, 0, 7); g.stroke();
    dkSil(g, cx + .1, cy - .06, .78, .045, .025, '#d9dde3'); dkSil(g, cx - .12, cy + .07, .78, .03, .02, '#d9dde3');
  },
  dolap(g, x, y) {
    const c = '#c4241c'; dkGolge(g, x + .52, y + .5, .5, .42, .35);
    [[.18, .24], [.82, .24], [.18, .74], [.82, .74]].forEach(([a, b]) => dkSil(g, x + a, y + b, 0, .045, .08, '#1c1d22', { sp: 1.6 }));
    dkKutu(g, x + .12, y + .2, .08, .76, .56, .82, c);
    plane(g, [x + .12, y + .76, .08], [.76, 0, 0], [0, 0, .82], () => {
      const H = [.22, .2, .16, .14, .12, .1]; let v = .03; H.forEach((hh, i) => { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(.04, v + hh - .012, .92, .012); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(.04, v + hh - .024, .92, .008);
        const gr = g.createLinearGradient(0, v + hh * .55, 0, v + hh * .55 + .035); gr.addColorStop(0, '#f6f8fb'); gr.addColorStop(1, '#7c838e'); g.fillStyle = gr; g.fillRect(.15, v + hh * .55, .7, .035); v += hh; });
      g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(.03, 0, .04, 1);
    });
    plane(g, [x + .88, y + .2, .08], [0, .56, 0], [0, 0, .82], () => { g.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 6; i++) g.fillRect(.15 + i * .12, .7, .05, .2); });
    dkKutu(g, x + .14, y + .22, .9, .72, .52, .03, '#26282e', { kenar: false });
    // üstte anahtar ve tornavida
    const A = iso(x + .3, y + .35, .935), B = iso(x + .65, y + .5, .935); dkKrom(g, A, B, 1.8); g.strokeStyle = '#d8dde3'; g.lineWidth = 1.6; g.beginPath(); g.arc(A[0], A[1], 2.2, 0, 7); g.stroke();
    const C = iso(x + .35, y + .62, .935), D = iso(x + .7, y + .62, .935); g.strokeStyle = '#c9ccd2'; g.lineWidth = 1; g.beginPath(); g.moveTo(...C); g.lineTo(...D); g.stroke(); g.strokeStyle = '#f2b51c'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(...C); g.lineTo(C[0] + (D[0] - C[0]) * .4, C[1] + (D[1] - C[1]) * .4); g.stroke();
  },
  cay(g, x, y) {
    dkGolge(g, x + .52, y + .52, .52, .45, .33);
    dkKutu(g, x + .1, y + .15, 0, .8, .7, .6, '#7b4b26');
    plane(g, [x + .1, y + .85, 0], [.8, 0, 0], [0, 0, .6], () => { dkDamar(g, 9, 'rgba(40,20,8,.3)', x + y); g.strokeStyle = 'rgba(30,15,5,.6)'; g.lineWidth = .015; g.strokeRect(.06, .08, .41, .8); g.strokeRect(.53, .08, .41, .8); g.fillStyle = '#d8b24a'; [[.43, .5], [.57, .5]].forEach(([u, v]) => { g.beginPath(); g.arc(u, v, .025, 0, 7); g.fill(); }); });
    plane(g, [x + .9, y + .15, 0], [0, .7, 0], [0, 0, .6], () => dkDamar(g, 9, 'rgba(30,15,5,.3)', x * 3 + y));
    dkKutu(g, x + .07, y + .12, .6, .86, .76, .045, '#c3c9d1');
    // çaydanlık: altta çelik demlik, üstte porselen
    const k = dkKoni(g, x + .38, y + .42, .645, .15, .12, .17, '#cfd4db', { sp: 1.6 });
    g.strokeStyle = '#9aa1ab'; g.lineWidth = 2.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(k[0] + 5, k[1] - 4); g.quadraticCurveTo(k[0] + 9, k[1] - 6, k[0] + 10, k[1] - 10); g.stroke();
    g.strokeStyle = '#2a2a2a'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(k[0] - 6, (k[1] + k[2]) / 2, 2.4, 3.4, 0, Math.PI * .5, Math.PI * 1.5); g.stroke();
    const p = dkKoni(g, x + .38, y + .42, .815, .1, .085, .11, '#f4f2ee', { sp: 1.15 }); g.fillStyle = '#c0392b'; g.beginPath(); g.arc(p[0] - 1, (p[1] + p[2]) / 2 + 1, 1.5, 0, 7); g.fill(); g.fillStyle = '#2e7d32'; g.fillRect(p[0] + 1, (p[1] + p[2]) / 2, 1.6, .8);
    g.strokeStyle = '#e8e4dc'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(p[0] - 4, p[1] - 3); g.quadraticCurveTo(p[0] - 9, p[1] - 4, p[0] - 10, p[1] - 8); g.stroke();
    dkSil(g, x + .38, y + .42, .925, .02, .03, '#2a2a2a');
    // ince belli çay bardakları ve tabaklar
    [[.68, .62], [.75, .36], [.55, .7]].forEach(([u, v]) => { const [a, b] = iso(x + u, y + v, .645); g.fillStyle = '#fafafa'; g.beginPath(); g.ellipse(a, b, 4.2, 2, 0, 0, 7); g.fill(); g.strokeStyle = '#b9b9b9'; g.lineWidth = .4; g.stroke();
      g.fillStyle = '#a3260f'; g.beginPath(); g.moveTo(a - 1.6, b); g.quadraticCurveTo(a - .6, b - 2.5, a - 2, b - 5.5); g.lineTo(a + 2, b - 5.5); g.quadraticCurveTo(a + .6, b - 2.5, a + 1.6, b); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(a - 1.3, b - 5, .6, 3.5); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = .5; g.beginPath(); g.ellipse(a, b - 6.2, 2.2, .8, 0, 0, 7); g.stroke(); });
    const [a, b] = iso(x + .38, y + .42, .95), t = performance.now() / 700;
    for (let s = 0; s < 3; s++) { g.strokeStyle = `rgba(255,255,255,${.35 - s * .08})`; g.lineWidth = 2.5 - s * .5; g.beginPath(); for (let i = 0; i < 14; i++) g.lineTo(a + Math.sin(t + i * .45 + s * 2) * (2 + i * .3), b - i * 1.8 - s * 2); g.stroke(); }
  },
  kanepe(g, x, y, r) {
    const c = '#6a3720', dik = r % 2; dkGolge(g, x + (dik ? .5 : 1), y + (dik ? 1 : .5), dik ? .55 : 1.05, dik ? 1.05 : .55, .32);
    const B = (a, b, z, w, d, h, cc = c) => dik ? dkKutu(g, x + b, y + a, z, d, w, h, cc) : dkKutu(g, x + a, y + b, z, w, d, h, cc);
    const P = (a, b, z, w, h, fn) => dik ? plane(g, [x + b, y + a, z], [0, w, 0], [0, 0, h], fn) : plane(g, [x + a, y + b, z], [w, 0, 0], [0, 0, h], fn);
    [[.15, .15], [1.8, .15], [.15, .75], [1.8, .75]].forEach(([a, b]) => B(a, b, 0, .06, .06, .08, '#2a1a10'));
    B(.08, .08, .08, 1.84, .26, .72);
    P(.26, .34, .44, 1.48, .36, () => { for (let r_ = 0; r_ < 2; r_++) for (let i = 0; i < 7; i++) { const u = (i + .5 + (r_ % 2) * .5) / 7.5, v = .35 + r_ * .35; g.fillStyle = 'rgba(25,10,5,.55)'; g.beginPath(); g.arc(u, v, .018, 0, 7); g.fill(); g.fillStyle = 'rgba(255,220,190,.18)'; g.beginPath(); g.arc(u - .006, v + .012, .01, 0, 7); g.fill(); } });
    B(.08, .34, .08, .22, .58, .52); B(.3, .34, .08, 1.4, .58, .2);
    [.3, 1].forEach(a => { B(a + .01, .36, .28, .69, .55, .14, '#74402a'); });
    P(.31, .91, .28, .68, .14, () => { g.strokeStyle = 'rgba(255,220,190,.25)'; g.lineWidth = .02; g.beginPath(); g.moveTo(0, .9); g.lineTo(1, .9); g.stroke(); });
    P(1.01, .91, .28, .68, .14, () => { g.strokeStyle = 'rgba(255,220,190,.25)'; g.lineWidth = .02; g.beginPath(); g.moveTo(0, .9); g.lineTo(1, .9); g.stroke(); });
    B(1.7, .34, .08, .22, .58, .52);
  },
  kedi(g, x, y) {
    const [a, b] = iso(x + .5, y + .5), t = performance.now() / 500, c = '#e08a3c', koyu = '#a8561c';
    const gl = g.createRadialGradient(a, b, 2, a, b, 16); gl.addColorStop(0, 'rgba(10,12,20,.35)'); gl.addColorStop(1, 'rgba(10,12,20,0)'); g.fillStyle = gl; g.beginPath(); g.ellipse(a, b, 16, 7, 0, 0, 7); g.fill();
    // kuyruk
    const kx = a + 17 + Math.sin(t) * 3, ky = b - 14 - Math.cos(t * .8) * 2; g.lineCap = 'round'; g.strokeStyle = koyu; g.lineWidth = 4.4; g.beginPath(); g.moveTo(a + 8, b - 3); g.quadraticCurveTo(a + 20, b - 4, kx, ky); g.stroke(); g.strokeStyle = c; g.lineWidth = 3; g.stroke();
    // gövde (somun gibi yatıyor)
    const gb = g.createRadialGradient(a - 4, b - 13, 2, a, b - 8, 14); gb.addColorStop(0, '#f5b26e'); gb.addColorStop(1, '#c46e26'); g.fillStyle = gb; g.beginPath(); g.ellipse(a + 1, b - 7, 12, 8.5, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(140,60,15,.55)'; g.lineWidth = 1.3; [-3, 1, 5, 9].forEach(dx => { g.beginPath(); g.moveTo(a + dx, b - 15); g.quadraticCurveTo(a + dx + 2, b - 9, a + dx, b - 4); g.stroke(); });
    g.fillStyle = '#fbefdf'; g.beginPath(); g.ellipse(a - 6, b - 4, 5, 4, 0, 0, 7); g.fill(); [[-8, -1], [-3, -1]].forEach(([dx, dy]) => { g.beginPath(); g.ellipse(a + dx, b + dy, 2.4, 1.5, 0, 0, 7); g.fill(); });
    // kafa
    const hx = a - 6, hy = b - 16, gh = g.createRadialGradient(hx - 2, hy - 3, 1, hx, hy, 8); gh.addColorStop(0, '#f8b978'); gh.addColorStop(1, '#c97128'); g.fillStyle = gh; g.beginPath(); g.ellipse(hx, hy, 7.2, 6.3, 0, 0, 7); g.fill();
    [-1, 1].forEach(s => { const ex = hx + s * 4.2; poly(g, [[ex - 2.6, hy - 3.5], [ex + s * .9, hy - 10.5], [ex + 2.6, hy - 3.5]], c); g.fillStyle = '#e8909c'; g.beginPath(); g.moveTo(ex - 1.2, hy - 4); g.lineTo(ex + s * 1, hy - 7.8); g.lineTo(ex + s * 1.8, hy - 4); g.fill(); });
    g.strokeStyle = 'rgba(140,60,15,.6)'; g.lineWidth = .9; [-2, 0, 2].forEach(dx => { g.beginPath(); g.moveTo(hx + dx, hy - 6); g.lineTo(hx + dx, hy - 3.5); g.stroke(); });
    g.fillStyle = '#fbefdf'; g.beginPath(); g.ellipse(hx, hy + 2.5, 3.6, 2.4, 0, 0, 7); g.fill();
    const blink = Math.sin(t * .7) > .97 ? .3 : 1.5; [-2.6, 2.6].forEach(dx => { g.fillStyle = '#8fbf3a'; g.beginPath(); g.ellipse(hx + dx, hy - 1, 1.6, blink, 0, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.ellipse(hx + dx, hy - 1, .5, blink * .9, 0, 0, 7); g.fill(); });
    g.fillStyle = '#d46a7a'; g.beginPath(); g.moveTo(hx - 1, hy + 1); g.lineTo(hx + 1, hy + 1); g.lineTo(hx, hy + 2.2); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = .35; [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([s, k]) => { g.beginPath(); g.moveTo(hx + s * 1.5, hy + 2.3); g.lineTo(hx + s * 7.5, hy + 1.5 + k * 1.2); g.stroke(); });
  },
  otomat(g, x, y) {
    const c = '#b8191f'; dkGolge(g, x + .52, y + .52, .5, .46, .38);
    // yere vuran soğuk ışık
    const [lx, ly] = iso(x + .5, y + 1.05); const lg = g.createRadialGradient(lx, ly, 2, lx, ly, 30); lg.addColorStop(0, 'rgba(190,230,255,.25)'); lg.addColorStop(1, 'rgba(190,230,255,0)'); g.fillStyle = lg; g.beginPath(); g.ellipse(lx, ly, 30, 12, 0, 0, 7); g.fill();
    dkKutu(g, x + .12, y + .15, 0, .76, .7, 1.5, c);
    plane(g, [x + .12, y + .85, 0], [.76, 0, 0], [0, 0, 1.5], () => {
      const ic = g.createLinearGradient(0, .93, 0, .3); ic.addColorStop(0, '#eaf6ff'); ic.addColorStop(1, '#7fa6c4'); g.fillStyle = '#20232a'; g.fillRect(.05, .28, .64, .67); g.fillStyle = ic; g.fillRect(.07, .3, .6, .63);
      const R = ['#d62c2c', '#f08a1c', '#2f9b48', '#2a62c9', '#e8c11a', '#8a3cb8']; for (let s = 0; s < 4; s++) { const v = .34 + s * .15; g.fillStyle = '#9aa3ad'; g.fillRect(.07, v - .01, .6, .012);
        for (let i = 0; i < 5; i++) { const u = .1 + i * .115, cc = R[(s * 2 + i) % 6], gr = g.createLinearGradient(u, 0, u + .08, 0); gr.addColorStop(0, shade(cc, .6)); gr.addColorStop(.35, shade(cc, 1.35)); gr.addColorStop(1, shade(cc, .55)); g.fillStyle = gr; g.fillRect(u, v + .005, .08, .1); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(u + .01, v + .045, .06, .012); g.fillStyle = '#c9cfd6'; g.fillRect(u, v + .102, .08, .012); } }
      g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(.07, .55); g.lineTo(.3, .93); g.lineTo(.42, .93); g.lineTo(.07, .7); g.fill();
      g.fillStyle = '#1b1d22'; g.fillRect(.72, .55, .22, .38); g.fillStyle = '#5dff72'; g.fillRect(.75, .86, .16, .04); for (let i = 0; i < 6; i++) { g.fillStyle = '#d5dae0'; g.fillRect(.75 + (i % 2) * .085, .6 + Math.floor(i / 2) * .07, .07, .045); }
      g.fillStyle = '#c0c5cc'; g.fillRect(.78, .42, .1, .06); g.fillStyle = '#111'; g.fillRect(.82, .43, .02, .04);
      g.fillStyle = '#0d0e12'; g.fillRect(.1, .06, .55, .13); g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(.1, .17, .55, .02);
      g.save(); g.scale(1, -1); g.fillStyle = '#fff'; g.font = 'italic 900 .085px Arial'; g.textAlign = 'center'; g.fillText('GAZOZ', .38, -.965); g.restore();
    });
    plane(g, [x + .88, y + .15, 0], [0, .7, 0], [0, 0, 1.5], () => { g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = .05; g.beginPath(); g.moveTo(-.1, .2); g.bezierCurveTo(.4, .45, .6, .7, 1.1, .95); g.stroke(); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 0, 1, .05); });
  },
  masa(g, x, y, r) {
    const [w, d] = r % 2 ? [1, 2] : [2, 1]; dkGolge(g, x + w / 2, y + d / 2, w * .5, d * .5, .3);
    [[.15, .15], [w - .27, .15], [.15, d - .27], [w - .27, d - .27]].forEach(([a, b]) => dkKutu(g, x + a, y + b, 0, .12, .12, .45, '#3e2a1c', { kenar: false }));
    dkKutu(g, x + .1, y + .1, .45, w - .2, d - .2, .25, '#8a5630');
    plane(g, [x + .1, y + d - .1, .45], [w - .2, 0, 0], [0, 0, .25], () => dkDamar(g, 5, 'rgba(40,20,5,.35)', x + y));
    plane(g, [x + w - .1, y + .1, .45], [0, d - .2, 0], [0, 0, .25], () => dkDamar(g, 5, 'rgba(40,20,5,.35)', x - y));
    // saha: keçe, çizgiler, kaleler
    const fx1 = x + .18, fy1 = y + .18, fx2 = x + w - .18, fy2 = y + d - .18, z = .7, f = [iso(fx1, fy1, z), iso(fx2, fy1, z), iso(fx2, fy2, z), iso(fx1, fy2, z)];
    const fg = g.createLinearGradient(...f[0], ...f[2]); fg.addColorStop(0, '#2c7d3e'); fg.addColorStop(.5, '#3a9a4e'); fg.addColorStop(1, '#2a7339'); poly(g, f, fg);
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = .8; const M = (u, v) => iso(fx1 + (fx2 - fx1) * u, fy1 + (fy2 - fy1) * v, z);
    const ln = (p, q) => { g.beginPath(); g.moveTo(...M(...p)); g.lineTo(...M(...q)); g.stroke(); }; ln([0, 0], [1, 0]); ln([1, 0], [1, 1]); ln([1, 1], [0, 1]); ln([0, 1], [0, 0]);
    if (r % 2) ln([0, .5], [1, .5]); else ln([.5, 0], [.5, 1]); const C = M(.5, .5); g.beginPath(); g.ellipse(C[0], C[1], 7, 3.5, 0, 0, 7); g.stroke();
    // çubuklar, oyuncular, kollar
    for (let i = 0; i < 6; i++) { const tt = .32 + i * (Math.max(w, d) - .64) / 5, p = r % 2 ? [[x - .08, y + tt], [x + 1.08, y + tt]] : [[x + tt, y - .08], [x + tt, y + 1.08]];
      const A = iso(p[0][0], p[0][1], .82), Bb = iso(p[1][0], p[1][1], .82); dkKrom(g, A, Bb, 1.6);
      g.strokeStyle = '#141414'; g.lineWidth = 3; g.lineCap = 'round'; const H = iso(...(r % 2 ? [x + 1.08, y + tt] : [x + tt, y + 1.08]), .82), H2 = iso(...(r % 2 ? [x + 1.2, y + tt] : [x + tt, y + 1.2]), .82); g.beginPath(); g.moveTo(...H); g.lineTo(...H2); g.stroke();
      [.3, .5, .7].slice(0, i % 3 === 0 ? 1 : 3).map(k => i % 3 === 0 ? .5 : k).forEach(k => { const px = A[0] + (Bb[0] - A[0]) * k, py = A[1] + (Bb[1] - A[1]) * k, cc = i % 2 ? '#d32f2f' : '#1e5bb8'; g.fillStyle = shade(cc, .7); g.fillRect(px - 1.6, py - 1, 3.2, 6); g.fillStyle = cc; g.fillRect(px - 1.6, py - 1, 2, 6); g.fillStyle = '#f0c8a0'; g.beginPath(); g.arc(px, py - 2.6, 1.7, 0, 7); g.fill(); }); }
    const Bl = M(.42, .55); circle(g, Bl[0], Bl[1], 1.6, '#fff', '#aaa', .4);
  },
  neon(g, x, y) {
    const onn = Math.sin(performance.now() / 300) > -.85 || Math.sin(performance.now() / 2100) > .2; dkGolge(g, x + .5, y + .55, .3, .3, .3);
    if (onn) { const [a, b] = iso(x + .5, y + .75); const lg = g.createRadialGradient(a, b, 2, a, b, 34); lg.addColorStop(0, 'rgba(255,80,210,.28)'); lg.addColorStop(1, 'rgba(255,80,210,0)'); g.fillStyle = lg; g.beginPath(); g.ellipse(a, b, 34, 14, 0, 0, 7); g.fill(); }
    dkSil(g, x + .5, y + .5, 0, .16, .03, '#3a3e48'); dkSil(g, x + .5, y + .5, .03, .045, 1, '#4a505c', { sp: 1.6 });
    dkKutu(g, x + .05, y + .42, 1, .9, .16, .75, '#161a26');
    plane(g, [x + .05, y + .58, 1], [.9, 0, 0], [0, 0, .75], () => {
      g.fillStyle = '#0b0d14'; g.fillRect(.03, .04, .94, .92); g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = .01; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(.03, .1 + i * .11); g.lineTo(.97, .1 + i * .11); g.stroke(); }
      const tup = (fn, cc) => { g.save(); g.shadowColor = cc; g.shadowBlur = onn ? 14 : 0; g.strokeStyle = onn ? cc : shade(cc, .35); g.lineWidth = .05; fn(); g.shadowBlur = 0; if (onn) { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = .014; fn(); } g.restore(); };
      tup(() => { g.beginPath(); g.roundRect(.08, .1, .84, .8, .08); g.stroke(); }, '#ff4fd0');
      g.save(); g.scale(1, -1); g.font = '900 .34px Arial'; g.textAlign = 'center'; g.lineJoin = 'round';
      tup(() => g.strokeText('AÇIK', .5, -.36), '#38e8ff'); g.restore();
    });
  },
  atari(g, x, y) {
    const x0 = x + .18, x1 = x + .82, y0 = y + .15, W = x1 - x0; dkGolge(g, x + .5, y + .55, .45, .42, .36);
    const P = [[0, 0], [0, 1.72], [.52, 1.72], [.52, 1.44], [.62, .98], [.74, .94], [.74, .84], [.66, .8], [.66, 0]];
    // sağ yan profil
    const yan = P.map(([d, z]) => iso(x1, y0 + d, z)), sg = g.createLinearGradient(...iso(x1, y0, 1.7), ...iso(x1, y0 + .7, 0)); sg.addColorStop(0, '#2a1650'); sg.addColorStop(1, '#151030'); poly(g, yan, sg, '#0a0814', .8);
    g.save(); g.beginPath(); yan.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.clip(); g.strokeStyle = '#ff3fb4'; g.lineWidth = 4; g.beginPath(); g.moveTo(...iso(x1, y0, .3)); g.bezierCurveTo(...iso(x1, y0 + .3, .6), ...iso(x1, y0 + .4, 1.1), ...iso(x1, y0 + .8, 1.5)); g.stroke(); g.strokeStyle = '#38e0ff'; g.lineWidth = 2; g.beginPath(); g.moveTo(...iso(x1, y0, .45)); g.bezierCurveTo(...iso(x1, y0 + .3, .75), ...iso(x1, y0 + .4, 1.25), ...iso(x1, y0 + .8, 1.65)); g.stroke(); g.restore();
    g.strokeStyle = '#c9cfd8'; g.lineWidth = 1; g.beginPath(); yan.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.stroke();
    poly(g, [iso(x0, y0, 1.72), iso(x1, y0, 1.72), iso(x1, y0 + .52, 1.72), iso(x0, y0 + .52, 1.72)], '#3a2468', '#0a0814', .6);
    const yuz = (i, renk, fn) => { const [d1, z1] = P[i], [d2, z2] = P[i + 1], lo = z1 < z2 ? [d1, z1] : [d2, z2], hi = z1 < z2 ? [d2, z2] : [d1, z1]; poly(g, [iso(x0, y0 + d1, z1), iso(x1, y0 + d1, z1), iso(x1, y0 + d2, z2), iso(x0, y0 + d2, z2)], renk, '#0a0814', .6); if (fn) plane(g, [x0, y0 + lo[0], lo[1]], [W, 0, 0], [0, hi[0] - lo[0], hi[1] - lo[1]], fn); };
    const t = Math.floor(performance.now() / 250);
    yuz(2, '#f7d24a', () => { const gr = g.createLinearGradient(0, 0, 0, 1); gr.addColorStop(0, '#ffb02e'); gr.addColorStop(1, '#fff2a8'); g.fillStyle = gr; g.fillRect(.04, .1, .92, .8); g.save(); g.scale(1, -1); g.fillStyle = '#7a1f9a'; g.font = '900 .3px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.save(); g.scale(1, 1.6); g.fillText('OYUN', .5, -.31); g.restore(); g.restore(); });
    yuz(3, '#111', () => { g.fillStyle = '#05060c'; g.fillRect(.06, .06, .88, .88); const gr = g.createRadialGradient(.5, .5, .05, .5, .5, .6); gr.addColorStop(0, '#163a5a'); gr.addColorStop(1, '#060a18'); g.fillStyle = gr; g.fillRect(.1, .1, .8, .8);
      for (let i = 0; i < 5; i++) { g.fillStyle = ['#7dff4f', '#ff4fd0', '#38e0ff', '#ffc629', '#ff6b5a'][(i + t) % 5]; g.fillRect(.15 + ((i * 3 + t) % 7) * .1, .2 + i * .13, .08, .07); } g.fillStyle = '#ffe14f'; g.beginPath(); g.arc(.25 + (t % 10) * .05, .3, .05, .3, 5.9); g.lineTo(.25 + (t % 10) * .05, .3); g.fill();
      g.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 14; i++) g.fillRect(.1, .1 + i * .058, .8, .02); g.fillStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.moveTo(.1, .9); g.lineTo(.45, .9); g.lineTo(.1, .5); g.fill(); });
    yuz(4, '#2b2b33', () => { g.fillStyle = '#20202a'; g.fillRect(0, 0, 1, 1); ['#e53935', '#fdd835', '#43a047'].forEach((cc, i) => { g.fillStyle = cc; g.beginPath(); g.ellipse(.55 + i * .13, .5, .045, .2, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(.54 + i * .13, .58, .015, .06, 0, 0, 7); g.fill(); }); });
    const J = iso(x0 + W * .28, y0 + .68, .96); g.strokeStyle = '#111'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(...J); g.lineTo(J[0], J[1] - 6); g.stroke(); circle(g, J[0], J[1] - 7, 2.6, '#e53935', '#7a1010', .6); circle(g, J[0] - .8, J[1] - 7.8, .8, 'rgba(255,255,255,.7)');
    yuz(5, '#d0d4dc'); yuz(6, '#2b1a4c');
    yuz(7, '#24163f', () => { g.fillStyle = '#120c22'; g.fillRect(0, 0, 1, 1); [.3, .55].forEach(u => { g.fillStyle = '#5a5f6a'; g.fillRect(u, .5, .15, .2); g.fillStyle = '#ff3b3b'; g.fillRect(u + .06, .55, .03, .1); }); g.fillStyle = '#ff3fb4'; g.fillRect(0, .9, 1, .04); });
  },
  vitrin(g, x, y) {
    dkGolge(g, x + .52, y + .52, .5, .45, .34);
    dkKutu(g, x + .1, y + .15, 0, .8, .7, .4, '#563319');
    plane(g, [x + .1, y + .85, 0], [.8, 0, 0], [0, 0, .4], () => { dkDamar(g, 6, 'rgba(30,12,3,.35)', x + y + 1); g.strokeStyle = 'rgba(20,8,2,.6)'; g.lineWidth = .02; g.strokeRect(.08, .15, .84, .7); g.fillStyle = '#d4af37'; g.fillRect(.35, .45, .3, .12); });
    plane(g, [x + .9, y + .15, 0], [0, .7, 0], [0, 0, .4], () => dkDamar(g, 6, 'rgba(30,12,3,.35)', x - y));
    // iç: kadife arka duvarlar ve ışık
    poly(g, [iso(x + .12, y + .17, .4), iso(x + .88, y + .17, .4), iso(x + .88, y + .17, 1.36), iso(x + .12, y + .17, 1.36)], '#4a1418'); poly(g, [iso(x + .12, y + .17, .4), iso(x + .12, y + .83, .4), iso(x + .12, y + .83, 1.36), iso(x + .12, y + .17, 1.36)], '#5e1b20');
    ground(g, x + .12, y + .17, x + .88, y + .83, '#6e2026', .4); const [la, lb] = iso(x + .5, y + .5, 1.3), ig = g.createRadialGradient(la, lb, 2, la, lb + 20, 40); ig.addColorStop(0, 'rgba(255,240,200,.35)'); ig.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = ig; g.fillRect(la - 40, lb - 10, 80, 70);
    ground(g, x + .12, y + .17, x + .88, y + .83, 'rgba(220,240,255,.25)', .88);
    const kupa = (u, v, z, s) => { dkKutu(g, x + u - .06 * s, y + v - .06 * s, z, .12 * s, .12 * s, .06 * s, '#1e1e1e', { kenar: false }); dkSil(g, x + u, y + v, z + .06 * s, .02 * s, .12 * s, '#d4a520', { sp: 1.7 }); const k = dkKoni(g, x + u, y + v, z + .18 * s, .03 * s, .11 * s, .18 * s, '#e0b22a', { sp: 1.8, ust: '#8a6a10' });
      g.strokeStyle = '#c99a1c'; g.lineWidth = 1.2; const hh = (k[1] + k[2]) / 2; g.beginPath(); g.arc(k[0] - .11 * s * 45, hh, 3 * s, Math.PI * .5, Math.PI * 1.5); g.stroke(); g.beginPath(); g.arc(k[0] + .11 * s * 45, hh, 3 * s, -Math.PI * .5, Math.PI * .5); g.stroke(); };
    kupa(.3, .45, .4, .9); kupa(.55, .5, .4, 1.25); kupa(.74, .6, .4, .85);
    kupa(.38, .62, .88, .7); kupa(.66, .38, .88, .7);
    // cam ve çerçeve
    g.save(); g.globalAlpha = .16; poly(g, [iso(x + .1, y + .85, .4), iso(x + .9, y + .85, .4), iso(x + .9, y + .85, 1.38), iso(x + .1, y + .85, 1.38)], '#cfeaff'); poly(g, [iso(x + .9, y + .15, .4), iso(x + .9, y + .85, .4), iso(x + .9, y + .85, 1.38), iso(x + .9, y + .15, 1.38)], '#bfe0ff'); g.restore();
    g.fillStyle = 'rgba(255,255,255,.22)'; [[.2, .05], [.32, .03]].forEach(([u, ww]) => poly(g, [iso(x + .1 + u, y + .85, .45), iso(x + .1 + u + ww, y + .85, .45), iso(x + .1 + u + ww + .2, y + .85, 1.33), iso(x + .1 + u + .2, y + .85, 1.33)], 'rgba(255,255,255,.22)'));
    g.strokeStyle = '#3a2210'; g.lineWidth = 1.4; [[[x + .1, y + .85, .4], [x + .1, y + .85, 1.38]], [[x + .9, y + .85, .4], [x + .9, y + .85, 1.38]], [[x + .9, y + .15, .4], [x + .9, y + .15, 1.38]]].forEach(([p, q]) => { g.beginPath(); g.moveTo(...iso(...p)); g.lineTo(...iso(...q)); g.stroke(); });
    dkKutu(g, x + .08, y + .13, 1.38, .84, .74, .07, '#563319');
  },
  fiskiye(g, x, y) {
    const cx = x + 1, cy = y + 1, t = performance.now() / 900, tas = '#bdb4a2'; dkGolge(g, cx + .08, cy + .08, .98, .98, .3);
    const [bx, by, ty] = dkSil(g, cx, cy, 0, .88, .3, tas, { sp: 1.15 }), rx = .88 * 45, ry = .88 * 22.6;
    for (let i = 0; i < 60; i++) { const u = dkHs(x, y, i) * 1.9 - .95, yy = ty + Math.sqrt(1 - u * u) * ry + dkHs(x, y, i + 100) * (by - ty) * .9; g.fillStyle = i % 2 ? 'rgba(90,80,65,.35)' : 'rgba(255,250,235,.3)'; g.fillRect(bx + u * rx, yy, 1.2, 1); }
    g.strokeStyle = 'rgba(80,70,55,.35)'; g.lineWidth = .7; for (let k = 1; k < 3; k++) { g.beginPath(); g.ellipse(bx, ty + (by - ty) * k / 3, rx, ry, 0, 0, Math.PI); g.stroke(); }
    // su yüzeyi
    const [wx, wy] = iso(cx, cy, .26), wg = g.createRadialGradient(wx - 10, wy - 6, 4, wx, wy, rx * .9); wg.addColorStop(0, '#7fd0ee'); wg.addColorStop(.6, '#3f9fc8'); wg.addColorStop(1, '#2a7aa3'); g.fillStyle = wg; g.beginPath(); g.ellipse(wx, wy, rx * .86, ry * .86, 0, 0, 7); g.fill();
    for (let i = 0; i < 3; i++) { const k = (t * .6 + i / 3) % 1; g.strokeStyle = `rgba(255,255,255,${.45 * (1 - k)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(wx, wy, 8 + k * rx * .7, (8 + k * rx * .7) * .5, 0, 0, 7); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(wx - rx * .4, wy - ry * .35, 9, 2, -.2, 0, 7); g.fill();
    // sütun ve üst çanak
    const [sx, sy, st] = dkSil(g, cx, cy, .26, .13, .48, '#c9c1b0', { sp: 1.25 }); g.strokeStyle = 'rgba(90,80,65,.35)'; g.lineWidth = .7; [-.6, -.2, .2, .6].forEach(u => { g.beginPath(); g.moveTo(sx + u * 5.8, sy + 2); g.lineTo(sx + u * 5.8, st + 2); g.stroke(); });
    const [ux, uy, ut] = dkKoni(g, cx, cy, .72, .12, .38, .14, '#cbc3b2', { sp: 1.2, ust: '#cbc3b2' }), urx = .38 * 45, ury = .38 * 22.6;
    g.fillStyle = '#5fb6da'; g.beginPath(); g.ellipse(ux, ut + 1, urx * .82, ury * .8, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(ux - 5, ut - 1, 5, 1.4, 0, 0, 7); g.fill();
    // çanaktan dökülen su perdesi
    for (let i = 0; i < 16; i++) { const an = Math.PI * (i / 15), ex = ux + Math.cos(an) * urx, ey = ut + Math.sin(an) * ury, dy = wy + Math.sin(an) * ry * .55 - ey; const gr = g.createLinearGradient(0, ey, 0, ey + dy); gr.addColorStop(0, 'rgba(220,245,255,.65)'); gr.addColorStop(1, 'rgba(220,245,255,.15)'); g.strokeStyle = gr; g.lineWidth = 1.4; g.setLineDash([3, 2]); g.lineDashOffset = -t * 40 - i; g.beginPath(); g.moveTo(ex, ey); g.quadraticCurveTo(ex + Math.cos(an) * 6, ey + 4, ex + Math.cos(an) * 8, ey + dy); g.stroke(); }
    g.setLineDash([]);
    // tepe fıskiyesi
    dkSil(g, cx, cy, .86, .03, .1, '#b8a060', { sp: 1.6 }); const [a, b] = iso(cx, cy, .98);
    for (let i = 0; i < 30; i++) { const k = (t + i / 30) % 1, an = i * 2.4; g.fillStyle = `rgba(225,245,255,${.85 - k * .5})`; g.beginPath(); g.arc(a + Math.cos(an) * k * 18, b - 46 * k * (1 - k) * 1.7 + k * k * 12 + Math.sin(an) * k * 7, 1.5, 0, 7); g.fill(); }
  },
  heykel(g, x, y) {
    const t = performance.now() / 1000; dkGolge(g, x + 1, y + 1, .98, .98, .32);
    dkKutu(g, x + .12, y + .12, 0, 1.76, 1.76, .35, '#34373f');
    plane(g, [x + .12, y + 1.88, 0], [1.76, 0, 0], [0, 0, .35], () => { g.fillStyle = 'rgba(255,255,255,.07)'; g.beginPath(); g.moveTo(0, .1); g.lineTo(.25, .9); g.lineTo(.35, .9); g.lineTo(.1, .1); g.fill(); g.fillStyle = '#d4af37'; g.fillRect(.38, .3, .24, .4); g.fillStyle = '#8a6a10'; g.fillRect(.41, .45, .18, .03); g.fillRect(.43, .53, .14, .03); });
    dkKutu(g, x + .4, y + .4, .35, 1.2, 1.2, .3, '#ece7dc');
    const damar = () => { g.strokeStyle = 'rgba(120,115,105,.45)'; g.lineWidth = .012; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(dkHs(x, i, 1), 0); g.bezierCurveTo(.3 + i * .2, .3, .2 + i * .25, .7, .5 + i * .2, 1); g.stroke(); } };
    plane(g, [x + .4, y + 1.6, .35], [1.2, 0, 0], [0, 0, .3], damar); plane(g, [x + 1.6, y + .4, .35], [0, 1.2, 0], [0, 0, .3], damar);
    g.save(); const [a, b] = iso(x + 1, y + 1, .65); g.translate(a, b); g.scale(.75, .75); drawCar(g, 0, 0, 0, 1, { m: 'murat', c: '#ffc93a', rim: 3 }); g.restore();
    for (let i = 0; i < 3; i++) { const k = (t * .5 + i / 3) % 1, al = Math.sin(k * Math.PI); if (al < .1) continue; const px = a - 25 + dkHs(Math.floor(t * .5 + i / 3), i, 2) * 50, py = b - 30 + dkHs(i, Math.floor(t * .5 + i / 3), 5) * 25, s = 4 * al;
      g.fillStyle = `rgba(255,250,220,${al})`; g.beginPath(); g.moveTo(px, py - s); g.lineTo(px + s * .25, py - s * .25); g.lineTo(px + s, py); g.lineTo(px + s * .25, py + s * .25); g.lineTo(px, py + s); g.lineTo(px - s * .25, py + s * .25); g.lineTo(px - s, py); g.lineTo(px - s * .25, py - s * .25); g.fill(); }
  },
});
