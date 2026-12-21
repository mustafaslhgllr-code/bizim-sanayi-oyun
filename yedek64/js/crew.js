'use strict';
// Dükkânın iki çırağı: Mustafa ve Furkan. Liftteki arabayı tamir eder, arada Dobi'yi severler.
const CREW = [
  { id: 'mustafa', name: 'Mustafa', skin: '#f3c7a5', hair: '#f2c94c', hair2: '#b98527', eye: '#2b8ff0', jeans: '#3f72bd', jeans2: '#264a80', shoe: '#0f1116', style: 'crop', brow: '#8a6020', beard: 'rgba(128,84,40,.25)',
    desc: 'Dokulu kısa sarı saçlar, mavi gözler, mavi kot, siyah ayakkabı' },
  { id: 'furkan', name: 'Furkan', skin: '#fbe3d1', hair: '#3a281d', hair2: '#5d4330', eye: '#4a3426', jeans: '#23262e', jeans2: '#0d0f14', shoe: '#0f1116', style: 'curly', brow: '#2c1e16', beard: 'rgba(70,52,44,0)', glasses: true,
    desc: 'Kıvırcık saçlar, gözlük, siyah kot, siyah ayakkabı' },
];
const CREW_SKILL = .03; // her birinin ekip işçiliğine katkısı

function crewHair(g, c) {
  g.lineJoin = g.lineCap = 'round';
  if (c.style === 'crop') { // yanları kısa geçişli, üstü dokulu ve dağınık, önü hafif kalkık
    const fade = g.createLinearGradient(0, -44, 0, -35.2); fade.addColorStop(0, 'rgba(150,108,42,.95)'); fade.addColorStop(.55, 'rgba(160,116,52,.6)'); fade.addColorStop(1, 'rgba(170,125,60,0)');
    g.fillStyle = fade; g.beginPath(); g.moveTo(-7.4, -35.2); g.quadraticCurveTo(-8.6, -40, -7.6, -44); g.lineTo(-1.6, -44.4); g.lineTo(-3, -41.8); g.lineTo(-4.4, -40.8); g.lineTo(-4.9, -35.4); g.closePath(); g.fill();
    const top = g.createLinearGradient(0, -50, 0, -42); top.addColorStop(0, shade(c.hair, 1.04)); top.addColorStop(1, shade(c.hair, .74)); g.fillStyle = top;
    const P = [[-8, -41.8], [-9, -43.4], [-8.2, -44.2], [-9, -45.6], [-7.4, -46.2], [-7.4, -47.8], [-5.6, -47.6], [-4.8, -49.2], [-3.2, -48.5], [-1.8, -50], [-.4, -49], [1.4, -50.3], [2.6, -49.2], [4.7, -50.2], [5.4, -48.9], [7.6, -49.2], [7.4, -47.7], [9.1, -47], [8, -45.8], [8.4, -44.5], [6.6, -43.8], [5.2, -44.3], [3.8, -43.3], [2, -44.1], [.2, -43.1], [-1.6, -43.6], [-3.2, -42.4], [-5, -42.6], [-6.2, -41.2]]; g.beginPath(); P.forEach((q, i) => { const n = P[(i + 1) % P.length], m = [(q[0] + n[0]) / 2, (q[1] + n[1]) / 2]; i ? g.quadraticCurveTo(...q, ...m) : g.moveTo(...m); }); g.quadraticCurveTo(...P[0], (P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2); g.fill();
    const lock = (x, y, a, l, w, k) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = k; g.beginPath(); g.moveTo(0, w); g.quadraticCurveTo(l * .5, -w * 1.6, l, -w * .4); g.quadraticCurveTo(l * .5, w * .4, 0, w); g.fill(); g.restore(); };
    [[-8, -42.6, -1.1, 2.8], [-7, -44.4, -.9, 3], [-6.4, -42.5, -.7, 3.4], [-5.4, -45.8, -.75, 3.2], [-4.6, -43.4, -.55, 3.9], [-3.6, -47, -.6, 3], [-2.8, -44.6, -.6, 3.6], [-1.6, -47.9, -.4, 3.2], [-1, -45.6, -.35, 4], [-.4, -43.9, -.5, 3], [1, -48, -.3, 3.6], [1.4, -46, -.45, 3.7], [2.2, -44.5, -.5, 3.1], [3.4, -47.8, -.2, 3.6], [3.8, -46.1, -.3, 3.6], [4.8, -44.8, -.4, 2.9]].forEach(([x, y, a, l], i) => { lock(x, y + .35, a, l, .55, shade(c.hair2, 1.1)); lock(x, y, a, l, .5, shade(c.hair, [1.05, 1.25, .94][i % 3])); });
  } else {
    const curls = [[-7.6, -39, 2.5], [-8.2, -42.500, 2.9], [-6.600, -46.200, 3.2], [-3.2, -48.800, 3.3], [.8, -49.500, 3.4], [4.600, -48, 3.2], [7.2, -45, 2.9], [7.6, -41.800, 2.2], [-3.5, -45, 3], [.5, -45.800, 3], [4, -44.800, 2.6]];
    g.fillStyle = c.hair; curls.forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
    g.strokeStyle = c.hair2; g.lineWidth = .9; curls.forEach(([x, y, r], i) => { g.beginPath(); g.arc(x, y, r * .55, i, i + 4); g.stroke(); });
  }
}
function crewFace(g, c, t) { // köşeli çene, kalın düz kaş, kısık bakış
  const line = shade(c.skin, .58), sh = g.createLinearGradient(-7, -44, 7, -31); sh.addColorStop(0, shade(c.skin, .95)); sh.addColorStop(.45, c.skin); sh.addColorStop(1, shade(c.skin, .84));
  g.fillStyle = shade(c.skin, .86); g.beginPath(); g.ellipse(-7, -37.2, 1.5, 2.2, -.1, 0, 7); g.fill(); g.strokeStyle = line; g.lineWidth = .45; g.beginPath(); g.moveTo(-7.6, -38.3); g.quadraticCurveTo(-6.3, -37.9, -7, -36.1); g.stroke();
  g.save(); g.fillStyle = sh; g.beginPath(); g.moveTo(-7.3, -40.5); g.lineTo(-7, -35.6); g.quadraticCurveTo(-6.7, -32.9, -5.2, -31.5); g.lineTo(-2.4, -29.3); g.quadraticCurveTo(-1.6, -28.8, -.4, -28.8); g.lineTo(3.6, -28.8); g.quadraticCurveTo(4.9, -28.9, 5.5, -30.1); g.lineTo(6.7, -33.2); g.quadraticCurveTo(7.2, -35.4, 7.2, -40.5); g.bezierCurveTo(7.2, -47.4, -7.3, -47.4, -7.3, -40.5); g.fill(); g.clip();
  const b = g.createLinearGradient(0, -34.6, 0, -29.6); b.addColorStop(0, 'rgba(0,0,0,0)'); b.addColorStop(1, c.beard); g.fillStyle = b; // kirli sakal gölgesi
  g.beginPath(); g.moveTo(-7.6, -37); g.quadraticCurveTo(-5.2, -34, -2.6, -33.6); g.quadraticCurveTo(-.6, -34.8, 1.9, -34.3); g.quadraticCurveTo(4.6, -34.6, 5.4, -33.6); g.lineTo(8, -35); g.lineTo(7, -28); g.lineTo(-6, -28); g.fill();
  g.fillStyle = shade(c.skin, .8); g.globalAlpha = c.glasses ? .15 : .24; g.beginPath(); g.moveTo(-7.2, -36.2); g.quadraticCurveTo(-4.6, -35.2, -2.7, -33.4); g.quadraticCurveTo(-4.8, -33.6, -6.8, -33.2); g.fill(); g.restore(); // elmacık altı
  const shut = Math.sin(t * .8 + c.name.length) > .985;
  [[-1, 1.5], [4.2, 1.3]].forEach(([x, w]) => {
    if (!shut) {
      g.save(); g.beginPath(); g.moveTo(x - w, -37.5); g.quadraticCurveTo(x - .2, -39, x + w, -37.8); g.quadraticCurveTo(x, -36.3, x - w, -37.5); g.fillStyle = '#f7f8fa'; g.fill(); g.clip();
      g.fillStyle = c.eye; g.beginPath(); g.arc(x + .25, -37.75, .86, 0, 7); g.fill(); g.fillStyle = '#10131b'; g.beginPath(); g.arc(x + .25, -37.75, .42, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - .02, -38, .2, 0, 7); g.fill(); g.restore();
    }
    g.strokeStyle = shade(c.skin, .42); g.lineWidth = .36; g.beginPath(); g.moveTo(x - w, -37.5); g.quadraticCurveTo(x - .2, shut ? -36.9 : -39, x + w, -37.8); g.stroke();
  });
  g.fillStyle = c.brow; // kalın, düze yakın kaşlar
  g.beginPath(); g.moveTo(-3.4, -39.3); g.lineTo(-2.2, -40.8); g.lineTo(1, -40.6); g.lineTo(1.1, -39.6); g.lineTo(-2, -39.8); g.fill(); g.beginPath(); g.moveTo(2.7, -39.6); g.lineTo(2.8, -40.6); g.lineTo(5.3, -40.8); g.lineTo(6.3, -39.5); g.lineTo(5.1, -39.7); g.fill();
  g.strokeStyle = shade(c.skin, .7); g.lineWidth = .5; g.beginPath(); g.moveTo(2.6, -37.2); g.quadraticCurveTo(3, -36, 3.5, -35.4); g.quadraticCurveTo(3.5, -34.6, 2.6, -34.6); g.quadraticCurveTo(2.1, -34.4, 1.6, -34.8); g.stroke();
  g.strokeStyle = shade(c.skin, .46); g.lineWidth = .65; g.beginPath(); g.moveTo(0, -32.7); g.quadraticCurveTo(2.2, -31.6, 4.3, -33.1); g.stroke(); g.strokeStyle = shade(c.skin, .68); g.lineWidth = .5; g.beginPath(); g.moveTo(1.4, -31.2); g.lineTo(3, -31.3); g.stroke();
}
/* ---------- Hareketli çizim: dizli bacak, dirsekli kol. o: { act, ph, back } ---------- */
function ikJoint(x1, y1, x2, y2, a, b, dir) { const d = Math.max(.1, Math.min(Math.hypot(x2 - x1, y2 - y1), a + b - .01)), s = Math.atan2(y2 - y1, x2 - x1), k = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d)))) * dir; return [[x1 + Math.cos(s + k) * a, y1 + Math.sin(s + k) * a], [x1 + Math.cos(s) * d, y1 + Math.sin(s) * d]]; }
function crewStep(ph) { // bir ayağın yeri: yere basıp geri kayar, sonra alçaktan öne gelir
  ph = (ph % 1 + 1) % 1; const S = 4.8;
  if (ph < .58) { const k = ph / .58; return [S - 2 * S * k, 0, k < .15 ? -.2 * (1 - k / .15) : k > .75 ? (k - .75) / .25 * .3 : 0]; }
  const k = (ph - .58) / .42, e = (1 - Math.cos(k * Math.PI)) / 2; return [-S + 2 * S * e, -Math.sin(k * Math.PI) * 1.5, .3 * (1 - k) * (1 - k) - .2 * k * k];
}
function crewLeg(g, c, hx, hy, [fx, fy, a], k, soft = 1, back = false) { // soft: dizin ne kadar kırılacağı
  const lift = a > 0 ? Math.sin(a) * 4 : 0, [kn, an] = ikJoint(hx, hy, fx, fy - 3.2 - lift, 7.2, 7.1, -1), mx = (hx + an[0]) / 2, my = (hy + an[1]) / 2, kd = Math.hypot(kn[0] - mx, kn[1] - my) || 1, kq = soft < 1 ? Math.min(soft, 1.3 / kd) : 1, K = [mx + (kn[0] - mx) * kq, my + (kn[1] - my) * kq]; // diz en fazla hafif kırılır
  g.save(); g.translate(an[0], an[1]); g.rotate(back ? a * .4 : a); g.fillStyle = c.shoe;
  if (back) { g.beginPath(); g.moveTo(-2.6, 2.4); g.quadraticCurveTo(-2.9, -.6, -2, -1.2); g.lineTo(2, -1.2); g.quadraticCurveTo(3.8, -.4, 3.9, 1.6); g.lineTo(3.4, 2.4); g.fill(); g.fillStyle = '#59606e'; g.beginPath(); g.roundRect(-2.8, 2, 6.4, 1.2, .6); g.fill(); }
  else { g.beginPath(); g.moveTo(-2.7, 2.4); g.lineTo(-2.5, -1); g.lineTo(1.9, -1); g.quadraticCurveTo(4.3, .2, 4.3, 2.4); g.fill(); g.fillStyle = '#59606e'; g.beginPath(); g.roundRect(-2.9, 2, 7.3, 1.2, .6); g.fill(); }
  g.restore(); g.lineJoin = 'round'; g.lineCap = 'round'; const leg = (d, b) => { g.beginPath(); g.moveTo(hx + d, hy); g.quadraticCurveTo(K[0] + d + (K[0] - mx) * .5, K[1], an[0] + d, an[1] - b); g.stroke(); };
  g.strokeStyle = c.jeans2; g.lineWidth = 6.2; leg(0, .9); g.strokeStyle = shade(c.jeans, k); g.lineWidth = 5.1; leg(0, .9); g.strokeStyle = shade(c.jeans, k * 1.12); g.lineWidth = 1.5; leg(-1, 2);
}
function crewArm(g, c, sx, sy, hx, hy, k, tool, ang = 0, dir = 1, flat = false) { // flat: arkadan bakınca kol kısalır ama dirsek dışa fırlamaz
  const q = flat ? Math.min(1, Math.hypot(hx - sx, hy - sy) * 1.015 / 12) : 1, [el, ha] = ikJoint(sx, sy, hx, hy, 6.2 * q, 5.8 * q, dir), d = Math.hypot(ha[0] - el[0], ha[1] - el[1]) || 1, px = ha[0] + (ha[0] - el[0]) / d, py = ha[1] + (ha[1] - el[1]) / d; g.lineCap = g.lineJoin = 'round';
  if (tool === 'wrench') { g.save(); g.translate(px, py); g.rotate(ang); g.strokeStyle = '#5d6675'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-2, 0); g.lineTo(6.5, 0); g.stroke(); g.strokeStyle = '#c3cbd7'; g.lineWidth = 1.2; g.stroke(); g.strokeStyle = '#5d6675'; g.lineWidth = 1.9; g.beginPath(); g.arc(8.4, 0, 2, .6, 5.7); g.stroke(); g.strokeStyle = '#c3cbd7'; g.lineWidth = 1; g.stroke(); g.restore(); }
  if (tool === 'sponge') { g.fillStyle = '#ffd23f'; g.strokeStyle = '#c08a1a'; g.lineWidth = .6; g.beginPath(); g.roundRect(px - 1, py - 2.6, 4.4, 5, 1.2); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.9)'; [[4, -2.5, 1.1], [4.6, 0, 1.4], [3.8, 2.5, .9]].forEach(([x, y, r]) => { g.beginPath(); g.arc(px + x, py + y, r, 0, 7); g.fill(); }); }
  g.strokeStyle = shade(c.skin, k); g.lineWidth = 3.3; g.beginPath(); g.moveTo(sx, sy); g.lineTo(...el); g.lineTo(...ha); g.stroke();
  g.fillStyle = shade(c.skin, k * 1.03); g.beginPath(); g.arc(px, py, 2.05, 0, 7); g.fill();
  const m = [sx + (el[0] - sx) * .85, sy + (el[1] - sy) * .85], far = k < .9, cols = c.tee ? [shade(c.tee, .62), shade(c.tee, far ? .84 : 1.04)] : ['#b4bdcc', far ? '#e3e8f0' : '#fbfcfe'];
  [5.8, 4.6].forEach((w, i) => { g.strokeStyle = cols[i]; g.lineWidth = w; g.beginPath(); g.moveTo(sx, sy); if (c.long) { g.lineTo(...el); g.lineWidth = w - .6; g.lineTo(el[0] + (ha[0] - el[0]) * .8, el[1] + (ha[1] - el[1]) * .8); } else g.lineTo(...m); g.stroke(); });
}
function crewTorso(g, c, back) {
  const line = c.tee ? shade(c.tee, .62) : '#b4bdcc', fold = c.tee ? shade(c.tee, .8) : 'rgba(150,162,184,.5)';
  g.fillStyle = shade(c.skin, back ? .86 : .8); g.beginPath(); g.moveTo(-3.6, -35); g.lineTo(-3.9, -30); g.quadraticCurveTo(.2, -26.8, 4, -30); g.lineTo(3.6, -34); g.fill();
  const tee = g.createLinearGradient(-7, 0, 7, 0), dip = back ? -30.4 : -27; [[0, '#f3f5f9', .98], [.35, '#ffffff', 1.08], [1, '#d9dfe9', .8]].forEach(([p, w, f]) => tee.addColorStop(p, c.tee ? shade(c.tee, f) : w));
  g.fillStyle = tee; g.strokeStyle = line; g.lineWidth = .7; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-4, -30.7); g.quadraticCurveTo(-8, -30.2, -8.7, -27.4); g.quadraticCurveTo(-7.4, -21, -6.2, -13); g.quadraticCurveTo(0, -11.8, 6.2, -13); g.quadraticCurveTo(7.4, -21, 8.7, -27.4); g.quadraticCurveTo(8, -30.2, 4.1, -30.7); g.quadraticCurveTo(.2, dip, -4, -30.7); g.fill(); g.stroke();
  g.strokeStyle = fold; g.lineWidth = .6; g.beginPath();
  if (back) { g.moveTo(-4.6, -26.8); g.quadraticCurveTo(-3, -24.2, -3.2, -21.8); g.moveTo(4.9, -26.8); g.quadraticCurveTo(3.6, -24.2, 3.8, -21.8); g.moveTo(-3.4, -15); g.quadraticCurveTo(.4, -16.4, 3.8, -15.2); } // kürek kemikleri ve bel kıvrımı
  else { g.moveTo(-5.6, -17.5); g.quadraticCurveTo(-3, -15.6, -.8, -16.2); g.moveTo(5.6, -19.5); g.quadraticCurveTo(3.6, -17.4, 1.8, -17.6); } g.stroke();
}
function crewNape(g, c) { // arkadan, hafif yandan baş: kulak ve yanak kenarı görünür
  const skin = g.createLinearGradient(-7, 0, 7, 0); skin.addColorStop(0, shade(c.skin, .8)); skin.addColorStop(1, shade(c.skin, 1)); g.fillStyle = skin;
  g.beginPath(); g.moveTo(-7.2, -41); g.quadraticCurveTo(-7.4, -35.5, -4.4, -32.2); g.quadraticCurveTo(-2, -30.2, 1, -30); g.lineTo(4.4, -29.4); g.quadraticCurveTo(6, -30, 6.3, -32.4); g.lineTo(7.1, -36); g.lineTo(7.2, -41); g.bezierCurveTo(7.2, -47.4, -7.2, -47.4, -7.2, -41); g.fill();
  const ear = () => { g.fillStyle = shade(c.skin, .97); g.strokeStyle = shade(c.skin, .62); g.lineWidth = .5; g.beginPath(); g.ellipse(3.4, -37, 1.6, 2.5, .15, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(3.7, -37.2, 1, 2, 5); g.stroke(); };
  const st = c.style, lo = shade(c.hair, .78);
  if (st === 'curly') {
    const q = [[-7, -39.5, 2.7], [-5.4, -36.6, 2.6], [-2.4, -35, 2.5], [.4, -36.2, 2.5], [-8, -42.8, 2.9], [-6.4, -46.2, 3.2], [-3.2, -48.6, 3.3], [.8, -49.3, 3.3], [4.5, -47.9, 3.1], [6.9, -45, 2.7], [6.2, -42, 2.2], [-3.8, -39.4, 3.3], [0, -39.8, 3], [-4, -43.6, 3.6], [.2, -44.4, 3.7], [3.4, -42.6, 2.9]];
    ear(); g.fillStyle = c.hair; q.forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); g.lineCap = 'round'; g.strokeStyle = c.hair2; g.lineWidth = .9; q.forEach(([x, y, r], i) => { g.beginPath(); g.arc(x, y, r * .55, i, i + 4); g.stroke(); }); return;
  }
  if (st === 'uzun') { const h = g.createLinearGradient(0, -48, 0, -24); h.addColorStop(0, shade(c.hair, 1.08)); h.addColorStop(1, lo); g.fillStyle = h; g.beginPath(); g.moveTo(7.6, -43); g.bezierCurveTo(7.6, -49.6, -8.8, -50, -8.9, -42); g.bezierCurveTo(-9, -36, -9.4, -30, -8, -25.6); g.quadraticCurveTo(-2, -23.4, 4.6, -25.8); g.bezierCurveTo(6.2, -31, 5.4, -37, 7.6, -43); g.fill(); g.strokeStyle = c.hair2; g.lineWidth = .6; g.beginPath(); [-6, -3.4, -.6, 2.4].forEach(x => { g.moveTo(x * .75, -46.4); g.bezierCurveTo(x * 1.25, -39, x * 1.1, -32, x, -26); }); g.stroke(); return; }
  const fade = g.createLinearGradient(0, -44, 0, -32); fade.addColorStop(0, lo); fade.addColorStop(.55, lo); fade.addColorStop(1, 'rgba(0,0,0,0)'); // ense: aşağı doğru kısalır
  const nape = a => { g.save(); g.globalAlpha = a; g.fillStyle = fade; g.beginPath(); g.moveTo(-7.5, -44); g.quadraticCurveTo(-7.8, -37, -4.8, -32.6); g.quadraticCurveTo(-1.6, -31.4, 1.2, -33); g.lineTo(2, -38.4); g.quadraticCurveTo(3.4, -41, 5, -39.6); g.lineTo(5.4, -37.4); g.lineTo(6.2, -42); g.lineTo(6, -44.5); g.fill(); g.restore(); };
  if (st === 'dede') { g.save(); g.beginPath(); g.moveTo(-9, -30); g.lineTo(-9, -40.6); g.quadraticCurveTo(-2, -44.6, 7, -40.4); g.lineTo(7, -30); g.clip(); nape(1); g.restore(); g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.ellipse(1.6, -44, 2.6, .9, .1, 0, 7); g.fill(); ear(); return; }
  nape(st === 'crop' ? .8 : 1); const h = g.createLinearGradient(0, -50, 0, -38); h.addColorStop(0, shade(c.hair, 1.06)); h.addColorStop(1, lo); g.fillStyle = h;
  const P = st === 'crop' ? [[-8.4, -41], [-9, -43.6], [-8.3, -44.8], [-8.7, -46.2], [-7, -47], [-6.6, -48.4], [-4.8, -48.3], [-3.6, -49.7], [-1.8, -49.1], [0, -50.3], [1.8, -49.5], [3.8, -50.1], [5, -48.9], [6.9, -48.8], [7.2, -47.2], [8.3, -46], [7.4, -44.2], [5.6, -43], [3.8, -42.6], [2, -41], [0, -40.2], [-2, -39.6], [-4.2, -39.2], [-6.4, -39.4]] : [[-8, -40], [-8.8, -44], [-6.6, -47.6], [-2, -49], [2.6, -48.8], [6.4, -47], [7.4, -44.2], [5.4, -42.4], [3, -41], [.6, -38.6], [-2.6, -37.4], [-6, -37.6]];
  g.beginPath(); P.forEach((q, i) => { const n = P[(i + 1) % P.length], m = [(q[0] + n[0]) / 2, (q[1] + n[1]) / 2]; i ? g.quadraticCurveTo(...q, ...m) : g.moveTo(...m); }); g.quadraticCurveTo(...P[0], (P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2); g.fill();
  g.lineCap = 'round'; [[-6.6, -44, -7, -40.4], [-4.8, -46.4, -5.4, -41], [-2.6, -47.6, -3.4, -41], [-.2, -48, -1, -41.6], [2.2, -47.8, 1.4, -42.4], [4.4, -47, 3.6, -43.4], [-3.8, -44, -4.6, -40], [.8, -45.2, .2, -41], [-1.4, -45, -2.2, -40.4]].forEach(([a, b, x, y], i) => { g.strokeStyle = i % 2 ? c.hair2 : shade(c.hair, 1.25); g.lineWidth = i % 2 ? .6 : .75; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a - 1.4, (b + y) / 2, x, y); g.stroke(); });
  ear(); if (st === 'topuz') { g.fillStyle = h; g.beginPath(); g.arc(-2, -47.6, 4, 0, 7); g.fill(); g.strokeStyle = c.hair2; g.lineWidth = .6; g.beginPath(); g.arc(-2, -47.6, 2.4, 1, 5.4); g.stroke(); g.strokeStyle = lo; g.beginPath(); g.arc(-2, -47.6, 4, .2, 2.9); g.stroke(); }
}
function crewGlasses(g) { g.strokeStyle = '#14161d'; g.lineWidth = .8; g.fillStyle = 'rgba(190,225,255,.22)'; [[-1, 2.45], [4.4, 2.1]].forEach(([x, w]) => { g.beginPath(); g.roundRect(x - w, -39.7, w * 2, 4.2, 1.4); g.fill(); g.stroke(); }); g.beginPath(); g.moveTo(1.45, -38); g.lineTo(2.3, -38); g.moveTo(-3.45, -38.2); g.lineTo(-6.8, -38.4); g.stroke(); }
function drawCrewAt(g, c, o, t) { // sağa bakar, ayak ucu (0, 0)
  const act = o.act || 'idle', T = Math.PI * 2, sin = Math.sin, seed = c.name.length, back = !!o.back; let hx = 0, hy = -16, lean = 0, nod = 0, nf = [-2.9, 0, 0], ff = [2.9, 0, 0], nh, fh, tool = null, ang = 0, soft = 1, na = 0, nd = 1, fd = 1;
  const hang = (x, a, r = 11.3) => back ? [x + Math.sign(x) * 1.9 + a * 2.6, -18.7 - Math.max(0, a) * 4.5] : [x + sin(a) * r, -30.4 + Math.cos(a) * r]; // arkadan: kol gövdenin yanında, öne giden el kısalır
  if (act === 'walk') {
    const p = o.ph || 0, sw = Math.cos(p * T), dy = back ? -.3 : .3; nf = crewStep(p); ff = crewStep(p + .5); const side = back ? -1.1 : 1.1; [nf, ff].forEach(f => { f[1] += f[0] * dy; f[0] *= back ? .42 : .66; }); nf[0] -= 2.8; nf[1] += side; ff[0] += 2.8; ff[1] -= side; soft = .4; hy = -16.2 - .35 * (1 - Math.cos(p * T * 2)) / 2; lean = back ? 0 : .025; nod = sin(p * T * 2) * .012;
    na = -.4 * sw; nh = hang(-7.2, na + .06, 11.5); fh = hang(7.2, .4 * sw + .06, 11.5); if (back) fd = -1;
  } else if (act === 'fix' || act === 'wash') {
    const r = act === 'wash' ? t * 5 : 0, k = sin(t * 4.2), turn = k > 0 ? Math.pow(k, .6) : -Math.pow(-k, 1.6); nf = [-4.2, 0, 0]; ff = [4, 0, 0]; soft = .6; hy = -16.3 + Math.abs(k) * .2; lean = .13 + turn * .02; nod = .1; fh = [13.5, -31 + sin(t * 1.3) * .4];
    if (act === 'wash') { tool = 'sponge'; nh = [6.5 + Math.cos(r) * 3, -26 + sin(r) * 3.4]; } else { tool = 'wrench'; ang = -.45 + turn * .55; nh = [4.8 + turn * .5, -26 + turn * 2.4]; }
  } else if (act === 'crouch' || act === 'pet') {
    const pet = act === 'pet', k = sin(t * (pet ? 2.6 : 4.4)); hy = -8.6 + sin(t * 1.6) * .15; hx = -2.4; nf = [-4.4, 0, 0]; ff = [3.4, 0, 0]; lean = pet ? .3 : .22; nod = pet ? .12 + sin(t * .9) * .05 : .14;
    if (pet) { nh = [8.5 + k * 3, -21.6 + Math.abs(k) * -.8]; fh = [7, -19.5]; } else { tool = 'wrench'; ang = -.2 + k * .5; nh = [5.5, -24.5 + k * 1.8]; fh = [12, -25.5]; }
  } else { // bekleme: nefes, ağırlık değiştirme, arada elini bezle silme
    const b = sin(t * 1.7 + seed), w = sin(t * .45 + seed), wipe = !c.look && (t / 9 + seed * .37) % 1 < .35; hx = w * .7; hy = -16.65 + Math.abs(w) * .08; soft = .5; lean = w * .012; nod = sin(t * .37 + seed) * .05; nh = hang(-7.2, .06 + b * .02, 11.5); fh = hang(7.2, .08 - b * .02, 11.5); if (back) fd = -1;
    if (wipe) { const r = sin(t * 7); nh = [1.6 + r * 1.2, -22.4]; fh = [4.2 - r * .8, -22]; tool = 'rag'; nod = .1; }
  }
  g.fillStyle = 'rgba(20,22,35,.28)'; g.beginPath(); g.ellipse(0, 0, 10, 4.6, 0, 0, 7); g.fill();
  const breath = sin(t * 1.7 + seed) * .12, up = f => { g.save(); g.translate(hx, hy); g.rotate(lean); g.translate(0, 16); f(); g.restore(); }; // gövde kalçadan eğilir
  const far = () => up(() => crewArm(g, c, 7, -30.4 + breath, ...fh, .84, null, 0, fd, back && (act === 'walk' || act === 'idle'))), near = () => up(() => { crewArm(g, c, -7, -30.3 + breath, ...nh, .97, tool === 'rag' ? null : tool, ang, nd, back && (act === 'walk' || act === 'idle')); if (tool === 'rag') { g.fillStyle = '#d9583f'; g.strokeStyle = '#963625'; g.lineWidth = .5; g.beginPath(); g.moveTo(1.5, -23.5); g.lineTo(6, -23); g.lineTo(6.4, -18.5 + sin(t * 7) * .6); g.lineTo(3.8, -19.6); g.lineTo(1.4, -18.2); g.closePath(); g.fill(); g.stroke(); } });
  const body = () => up(() => { g.save(); g.translate(0, -3); crewTorso(g, c, back); g.translate(0, -2 + breath); g.translate(0, -31); g.rotate(nod); g.translate(0, 31); if (back) crewNape(g, c); else if (c.look) lookHead(g, c, t); else { crewFace(g, c, t); crewHair(g, c); } if (c.glasses && !back) crewGlasses(g); g.restore(); });
  const L = [() => crewLeg(g, c, hx + 2.4, hy - .6, ff, back && act === 'walk' ? .94 : .84, soft, back), () => crewLeg(g, c, hx - 2.4, hy - .6, nf, back && act === 'walk' ? .88 : 1, soft, back)], legs = () => (back && act === 'walk' ? L.reverse() : L).forEach(f => f()); // izleyene yakın bacak sonra çizilir
  if (!back) { far(); legs(); body(); near(); }
  else if (act === 'fix' || act === 'wash' || act === 'crouch' || act === 'pet') { near(); far(); legs(); body(); } // eller gövdenin önünde kalır
  else { far(); near(); legs(); body(); } // kollar omuzdan, gövdenin iki yanından çıkar
}
function drawFigure(g, p, c) { const t = performance.now() / 1000; g.save(); g.scale((p.flip ? -1.12 : 1.12) * (c.slim || 1), 1.12 * (c.tall || 1)); drawCrewAt(g, c, { act: p.moving ? 'walk' : p.act, ph: (p.dist || 0) / .54, back: p.back }, t); g.restore(); }
function drawCrew(g, p) {
  const [x, y] = iso(p.x, p.y); g.save(); g.translate(x, y); drawFigure(g, p, p.crew); g.restore();
}
let mouseAt = null; // farenin dükkândaki yeri (ekran pikseli)
function hoverName() { // farenin altındaki çırak ya da Dobi
  if (!mouseAt || ghost) return null; const [px, py] = mouseAt, X = (px - view.w / 2) / cam.z + cam.x, Y = (py - view.h / 2) / cam.z + cam.y;
  const p = crewPeople().filter(q => { const [a, b] = iso(q.x, q.y); return Math.abs(X - a) < 13 && Y > b - 60 && Y < b + 6; }).sort((a, b) => b.x + b.y - a.x - a.y)[0];
  if (dobiHit(px, py) && !(p && p.x + p.y > dobi.x + dobi.y)) return { name: 'Dobi', at: iso(dobi.x, dobi.y, dobi.z) };
  return p ? { name: p.crew.name, at: iso(p.x, p.y) } : null;
}
function drawName(g) {
  const h = hoverName(); if (!h) return; const [x, y] = h.at; g.save();
  g.font = '800 10.5px "Segoe UI", Arial'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineWidth = 3; g.lineJoin = 'round'; g.strokeStyle = '#1d2440'; g.fillStyle = '#fff'; g.strokeText(h.name, x, y + 15); g.fillText(h.name, x, y + 15); g.restore();
}
const crewPeople = () => people.filter(p => p.crew);

/* ---------- Davranış: liftte iş varsa tamir, arada Dobi'yi sevme, yoksa duvar dibinde bekleme ---------- */
const CREW_SPEED = 1.05;
const openJob = b => b && b.t === 'bay' && b.job && b.job.end > Date.now();
const faceTo = (p, x, y) => { const dx = x - p.x, dy = y - p.y; if (Math.abs(dx - dy) > .05) p.flip = dx - dy < 0; p.back = dx + dy < -.3; };
function crewGo(p, task, cells) { // görev için en yakın uygun kareye yürü
  const me = cellOf(p), mate = crewPeople().find(q => q !== p && q.task), taken = mate && mate.task.cell.join();
  const free = cells.filter(c => c.join() !== taken), path = free.some(c => c.join() === me.join()) ? [] : shortest(me, free); if (!path) return false;
  const end = path.length ? path[path.length - 1] : [me[0] + .5, me[1] + .5];
  p.task = Object.assign(task, { cell: [Math.floor(end[0]), Math.floor(end[1])] }); p.path = freeWalk(p, path, task.k === 'pet' ? 0 : .2); p.wait = task.k === 'pet' ? rnd(4, 6) : rnd(6, 11); p.beat = 0; p.act = null; p.working = false; return true;
}
const bayKey = b => [b.x, b.y, b.r].join();
function crewFix(p) { // önce kimsenin bakmadığı lift
  const load = b => crewPeople().filter(q => q !== p && q.task && q.task.id === b.id).length;
  return S.items.filter(openJob).sort((a, b) => load(a) - load(b) || Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).some(b => crewGo(p, { k: 'fix', id: b.id, key: bayKey(b) }, around(b)));
}
function crewPet(p) {
  if (S.items.some(openJob) || guest || fly || dobi.jump || dobi.mode === 'walk' || crewPeople().some(q => q.task && q.task.k === 'pet')) return false;
  const bed = dobi.on && itemById(dobi.on), [x, y] = cellOf(dobi);
  const go = cells => crewGo(p, { k: 'pet' }, cells.filter(c => freeCell(...c)));
  if (!(bed ? go(around(bed)) : go([[x - 1, y], [x, y - 1]]) || go([[x + 1, y], [x, y + 1]]))) return false; // Dobi'nin önünü kapatmasın
  const [a, b] = p.task.cell.map(v => v + .5), L = Math.hypot(dobi.x - a, dobi.y - b) || 1; p.path.push([a + (dobi.x - a) / L * .4, b + (dobi.y - b) / L * .4]); return true; // yanına sokulur
}
function crewRest(p) {
  const n = gridSize(), bay = S.items.find(i => i.t === 'bay'), [cx, cy] = bay ? center(bay) : [n / 2, n / 2], cells = [];
  for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) if (freeCell(x, y)) cells.push([x, y]);
  const wall = cells.filter(([x, y]) => !x || !y), far = ([x, y]) => Math.hypot(x + .5 - cx, y + .5 - cy);
  return (wall.length > 1 ? wall : cells).sort((a, b) => far(a) - far(b)).slice(0, 8).some(c => crewGo(p, { k: 'rest' }, [c]));
}
function crewThink(p, dt) {
  p.petT -= dt; p.moving = false; const k = p.task;
  if (k && (k.k === 'fix' ? !openJob(itemById(k.id)) || bayKey(itemById(k.id)) !== k.key : k.k === 'pet' && (S.items.some(openJob) || guest || fly || dobi.jump || dobi.mode === 'walk'))) { p.task = null; p.path = []; p.act = null; p.working = false; p.wait = rnd(.4, 1.2); }
  if (k && k.k === 'rest' && S.items.some(openJob) && crewFix(p)) return;
  if (p.path.length) {
    p.moving = true; if (p.task && p.task.k === 'pet') dobi.wait = Math.max(dobi.wait, 1.5);
    if (stepAlong(p, CREW_SPEED, dt)) { p.moving = false; if (p.task && p.task.k === 'pet') purr(); } return;
  }
  const at = p.task && p.task.cell.join() === cellOf(p).join() ? p.task : null;
  if (!at) { if ((p.wait -= dt) <= 0) { p.wait = .5; crewFix(p) || crewRest(p); } return; }
  if (at.k === 'fix') {
    const b = itemById(at.id); faceTo(p, ...center(b)); p.working = true; if (!p.act) p.act = jobById(b.job.id).name === 'Yıkama' ? 'wash' : pick(['fix', 'crouch']);
    if ((p.wait -= dt) > 0) return;
    p.act = null; p.wait = rnd(6, 11); if (Math.random() < .6) { const job = Object.assign({}, at), cells = around(b).filter(c => c.join() !== at.cell.join()); if (cells.length) crewGo(p, job, [pick(cells)]); }
  } else if (at.k === 'pet') {
    faceTo(p, dobi.x, dobi.y); p.back = false; p.act = 'pet'; p.working = true; dobi.wait = Math.max(dobi.wait, 1.5); dobi.happy = .5;
    if ((p.beat -= dt) <= 0) { p.beat = .9; hearts(); }
    if ((p.wait -= dt) <= 0) { p.petT = rnd(240, 420); p.task = null; p.act = null; p.working = false; p.wait = .3; }
  } else {
    p.back = false; p.flip = !cellOf(p)[1] && cellOf(p)[0] > 0; p.working = false; p.act = null;
    if (p.petT <= 0 && !crewPet(p)) p.petT = 4;
  }
}
function tickCrew(dt) {
  if (!crewPeople().length) CREW.forEach((c, i) => { let at = [gridSize() - 2, gridSize() - 1 - i]; for (let k = 0; k < 60 && !freeCell(...at); k++) at = [Math.floor(Math.random() * gridSize()), Math.floor(Math.random() * gridSize())]; people.push({ x: at[0] + .5, y: at[1] + .5, c: '#ffffff', crew: c, path: [], wait: 1 + i, petT: 90 + i * 150, dist: 0 }); });
  crewPeople().forEach(p => crewThink(p, dt));
}
function paintCrew() { document.querySelectorAll('#pbody canvas[data-crew]').forEach(cv => { const g = cv.getContext('2d'); cv.width = cv.clientWidth * 2; cv.height = cv.clientHeight * 2; const k = cv.height / 66; g.translate(cv.width / 2, cv.height * .93); g.scale(k, k); drawCrewAt(g, CREW.find(c => c.id === cv.dataset.crew), { act: 'idle' }, 0); }); }
const crewCards = () => CREW.map(c => `<div class="card crew"><canvas data-crew="${c.id}"></canvas><b>Çırak ${c.name}</b><small>${c.desc}. Ekip işçiliğini %${CREW_SKILL * 100} artırır</small><span class="lock">Dükkânın demirbaşı</span></div>`).join('');
function initCrew() { if (S.crewHi) return; S.crewHi = true; pending.push(() => openPanel('Yeni çıraklar işbaşında!', `<div class="cards two">${crewCards()}</div><div class="big"><p>Lifte araba çıkınca tamire girişirler. Arada Dobi'yi de severler.</p><button class="go" data-act="close">Hadi işe koyulun</button></div>`, 'small')); }
