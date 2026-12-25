// Audi A6 (C8): modelin kendi iç döşemesi. Model sağdan direksiyonlu olduğu için aynalanır; ters kalan ekran ve yazılar yeniden çizilir
const RAD = Math.PI / 180, SIYAH = '#0b0908';
const yazi = (c, t, x, y, b, r = '#eef1f4', h = 'center', f = 400) => { c.fillStyle = r; c.font = `${f} ${b}px "Helvetica Neue", Arial, sans-serif`; c.textAlign = h; c.textBaseline = 'middle'; c.fillText(t, x, y); };
const cizgi = (c, r, k, ...n) => { c.strokeStyle = r; c.lineWidth = k; c.beginPath(); n.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0], q[1])); c.stroke(); };
// Üst ekran (MMI ana sayfa)
function ustEkran(c, w, h) {
  c.fillStyle = SIYAH; c.fillRect(0, 0, w, h); c.fillStyle = '#12151a'; c.fillRect(8, 6, w - 16, h - 12); c.fillStyle = '#1c2128'; c.fillRect(8, 6, 46, h - 12); cizgi(c, '#c8102e', 3, [54, 10], [54, 62]);
  c.lineCap = 'round'; const s = '#cdd4db'; cizgi(c, s, 3, [20, 38], [31, 27], [42, 38]); cizgi(c, s, 3, [24, 37], [24, 47], [38, 47], [38, 37]); c.strokeStyle = s; c.lineWidth = 2.5; c.beginPath(); c.arc(31, 88, 9, 0, 7); c.stroke(); c.strokeRect(22, 130, 18, 13); cizgi(c, s, 2.5, [22, 178], [40, 178]); cizgi(c, s, 2.5, [22, 185], [40, 185]); cizgi(c, s, 2.5, [31, 220], [31, 240]); cizgi(c, s, 2.5, [21, 230], [41, 230]);
  yazi(c, 'MMI', 70, 24, 17, '#aab3bc', 'left'); yazi(c, '21,5°C', w - 84, 24, 17, '#dfe4e9', 'right'); yazi(c, '19:45', w - 20, 24, 17, '#dfe4e9', 'right');
  const K = [['Navigasyon', '#1f8f8a'], ['Telefon', '#7a8f2a'], ['Radyo', '#b08a1e'], ['Medya', '#c06a1c'], ['Araç', '#3b6fb5'], ['Ses', '#7d55ad'], ['Ayarlar', '#a03048'], ['connect', '#5b6671']], B = (w - 78) / 4, H = (h - 56) / 2;
  K.forEach(([t, r], i) => { const x = 64 + (i % 4) * B, y = 42 + (i >> 2) * H, X = x + (B - 8) / 2, Y = y + H * .38; c.fillStyle = '#1d222a'; c.fillRect(x, y, B - 8, H - 8); c.fillStyle = r; c.fillRect(x, y + H - 12, B - 8, 4); yazi(c, t, X, y + H - 26, 16); c.strokeStyle = c.fillStyle = '#f3f5f7'; c.lineWidth = 3.5; c.lineJoin = 'round'; c.beginPath();
    if (i === 0) { c.moveTo(X, Y - 18); c.lineTo(X + 14, Y + 15); c.lineTo(X, Y + 7); c.lineTo(X - 14, Y + 15); c.closePath(); c.fill(); } else if (i === 1) { c.lineWidth = 7; c.arc(X + 10, Y - 10, 24, 1.75, 2.95); c.stroke(); } else if (i === 2) { c.roundRect(X - 18, Y - 8, 36, 22, 4); c.moveTo(X - 10, Y - 8); c.lineTo(X + 12, Y - 19); c.stroke(); c.beginPath(); c.arc(X - 8, Y + 3, 5, 0, 7); c.fill(); } else if (i === 3) { c.arc(X - 8, Y + 11, 6, 0, 7); c.arc(X + 11, Y + 7, 6, 0, 7); c.fill(); cizgi(c, '#f3f5f7', 3.5, [X - 3, Y + 10], [X - 3, Y - 14], [X + 16, Y - 18], [X + 16, Y + 6]); }
    else if (i === 4) { c.moveTo(X - 24, Y + 8); c.lineTo(X - 22, Y - 1); c.lineTo(X - 11, Y - 3); c.quadraticCurveTo(X - 2, Y - 14, X + 10, Y - 6); c.lineTo(X + 23, Y); c.lineTo(X + 24, Y + 8); c.closePath(); c.stroke(); for (const d of [-13, 13]) { c.beginPath(); c.arc(X + d, Y + 9, 5, 0, 7); c.fill(); } } else if (i === 5) { c.moveTo(X - 18, Y - 6); c.lineTo(X - 9, Y - 6); c.lineTo(X + 1, Y - 15); c.lineTo(X + 1, Y + 15); c.lineTo(X - 9, Y + 6); c.lineTo(X - 18, Y + 6); c.closePath(); c.fill(); c.beginPath(); c.arc(X + 2, Y, 12, -.8, .8); c.stroke(); } else if (i === 6) { c.lineWidth = 6; c.arc(X, Y, 11, 0, 7); c.stroke(); for (let a = 0; a < 8; a++) cizgi(c, '#f3f5f7', 6, [X + Math.cos(a * .785) * 13, Y + Math.sin(a * .785) * 13], [X + Math.cos(a * .785) * 17, Y + Math.sin(a * .785) * 17]); } else { c.arc(X, Y, 16, 0, 7); c.moveTo(X - 16, Y); c.lineTo(X + 16, Y); c.ellipse(X, Y, 7, 16, 0, 0, 7); c.stroke(); } });
}
// Alt ekran (klima)
function altEkran(c, w, h) {
  c.fillStyle = SIYAH; c.fillRect(0, 0, w, h); c.lineCap = 'round'; const s = '#d5dae0'; cizgi(c, '#4c545d', 2, [20, 44], [w - 20, 44]); cizgi(c, '#4c545d', 2, [20, h - 48], [w - 20, h - 48]);
  ['OFF', 'AUTO', 'A/C', 'SYNC', 'REAR'].forEach((t, i) => { yazi(c, t, 44 + i * (w - 88) / 4, 24, 17, i === 1 ? '#fff' : s); if (i === 1 || i === 2) { c.fillStyle = '#e0202e'; c.fillRect(28 + i * (w - 88) / 4, 38, 32, 4); } });
  for (const [x, k] of [[82, 1], [w - 82, -1]]) { yazi(c, '21,0', x, h / 2 - 34, 40, '#fff', 'center', 300); yazi(c, '°C', x, h / 2 - 4, 15, '#aeb6bf'); cizgi(c, s, 6, [x - 12 * k, h / 2 + 20], [x - 6 * k, h / 2 + 50], [x + 16 * k, h / 2 + 52]); for (let i = 0; i < 3; i++) { c.fillStyle = i < 2 ? '#e0202e' : '#3a4047'; c.fillRect(x - 20 + i * 14, h / 2 + 66, 10, 4); } }
  const X = w / 2, Y = h / 2 - 14; c.fillStyle = s; for (let i = 0; i < 4; i++) { c.save(); c.translate(X, Y); c.rotate(i * Math.PI / 2); c.beginPath(); c.ellipse(6, -12, 7, 13, .5, 0, 7); c.fill(); c.restore(); } for (let i = 0; i < 7; i++) { c.fillStyle = i < 3 ? '#fff' : '#3a4047'; c.fillRect(X - 45 + i * 13, Y + 40, 9, 5 + i * 2); }
  ['P', 'ESC', 'drive select', 'A', '360°'].forEach((t, i) => yazi(c, t, 44 + i * (w - 88) / 4, h - 24, 17, s));
}
// Sanal gösterge (virtual cockpit): sabit zemin bir kez, ibreler değiştikçe
const DX = [135, 377], DY = 122, DR = 78, aci = k => (-130 + 260 * k) * RAD;
function gostergeZemin(c, w, h) {
  c.clearRect(0, 0, w, h); c.beginPath(); c.moveTo(20, h); c.lineTo(8, 78); c.quadraticCurveTo(12, 44, 70, 24); c.quadraticCurveTo(170, 0, 256, 0); c.quadraticCurveTo(342, 0, 442, 24); c.quadraticCurveTo(500, 44, 504, 78); c.lineTo(492, h); c.closePath(); c.fillStyle = '#060709'; c.fill(); c.save(); c.clip();
  const g = c.createLinearGradient(0, 40, 0, h); g.addColorStop(0, '#0b1018'); g.addColorStop(1, '#141c28'); c.fillStyle = g; c.beginPath(); c.moveTo(62, h - 8); c.lineTo(46, 40); c.lineTo(466, 40); c.lineTo(450, h - 8); c.fill();
  // ortadaki harita
  c.save(); c.beginPath(); c.rect(212, 62, 88, 118); c.clip(); c.fillStyle = '#1b2a35'; c.fillRect(212, 62, 88, 118); for (const p of [[[205, 100], [250, 92], [310, 70]], [[205, 150], [262, 140], [310, 150]], [[232, 60], [240, 120], [226, 185]], [[284, 60], [276, 120], [292, 185]]]) cizgi(c, '#4c6373', 3, ...p); cizgi(c, '#39a0e8', 6, [256, 182], [256, 142], [276, 122], [284, 60]); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(256, 136); c.lineTo(264, 158); c.lineTo(256, 152); c.lineTo(248, 158); c.fill(); c.restore();
  yazi(c, '19:45', 222, 50, 13, '#dfe5ea'); yazi(c, '21,5°C', 288, 50, 13, '#dfe5ea'); yazi(c, '12.480 km', 256, h - 18, 12, '#aeb8c2');
  for (const i of [0, 1]) { const x = DX[i], q = c.createRadialGradient(x, DY, DR * .55, x, DY, DR + 6); q.addColorStop(0, '#07090c'); q.addColorStop(.72, '#0e141c'); q.addColorStop(.95, '#33475a'); q.addColorStop(1, '#0b1018'); c.fillStyle = q; c.beginPath(); c.arc(x, DY, DR + 6, 0, 7); c.fill(); c.strokeStyle = '#d6e2ec'; c.lineWidth = 2; c.beginPath(); c.arc(x, DY, DR, aci(0) - Math.PI / 2, aci(1) - Math.PI / 2); c.stroke();
    if (!i) { c.strokeStyle = '#e0202e'; c.lineWidth = 6; c.beginPath(); c.arc(x, DY, DR - 4, aci(6.4 / 8) - Math.PI / 2, aci(1) - Math.PI / 2); c.stroke(); }
    const n = i ? 28 : 40, b = i ? 4 : 5; for (let j = 0; j <= n; j++) { const a = aci(j / n), u = j % b === 0, S = Math.sin(a), C = -Math.cos(a), r = DR - (u ? 13 : 7); cizgi(c, '#f2f6fa', u ? 3 : 1.4, [x + S * DR, DY + C * DR], [x + S * r, DY + C * r]); if (u) yazi(c, String(i ? j * 10 : j / b), x + S * (DR - 24), DY + C * (DR - 24), i ? 13 : 17, '#fff'); } yazi(c, i ? 'km/h' : '1/min x1000', x, DY + 40, i ? 12 : 10, '#9fb0bf'); }
  // iki yandaki sabit göstergeler: hararet ve yakıt
  for (const [x, t, u] of [[33, 'C', 'H'], [479, 'R', '1/1']]) for (let j = 0; j < 7; j++) { c.fillStyle = j < 4 + (x > 99) ? '#e9eef2' : '#39424b'; c.fillRect(x - 7, 168 - j * 13, 14, 5); if (!j) { yazi(c, t, x, 184, 12, '#c9d1d8'); yazi(c, u, x, 76, 12, '#c9d1d8'); } }
  c.restore();
}
export default {
  ters: true, goz: [.38, 1.2, -.12], bak: [.2, 1, .8], fov: 58,
  sim: { m: [.388, .943, .493], n: [0, .448, -.894], r: .192, on: .09, arka: .09 },
  ayna: { dikiz: { ag: /^material_5$/, m: [0, 1.195, .479], w: .36, h: .12 }, sol: { ag: /^material_5$/, m: [.947, 1.03, .549], w: .26, h: .16 }, sag: { ag: /^material_5$/, m: [-.947, 1.03, .549], w: .26, h: .16 } },
  // aynalanan direksiyonun üçgen yönü ters döner: düzeltilmezse yüzlerin arkası görünür
  gizle(e, ad, s) { if (s && !e.userData.cevrildi) { const g = e.geometry, I = g.index, P = g.attributes.position, y = []; for (let i = 0; i < I.count; i += 3) { const [p, q, r] = [I.getX(i), I.getX(i + 1), I.getX(i + 2)]; if (P.getZ(p) < -.069 && Math.hypot(P.getX(p), P.getY(p)) > .14) continue; y.push(q, p, r); } g.setIndex(y); // sinyal kolunun ucu dönmesin
    e.userData.cevrildi = 1; } return false; },
  kur({ THREE, tuval, doku }) {
    const V = THREE.Vector3, grup = new THREE.Group();
    // K: sol üst, sağ üst, sol alt, sağ alt köşe (şoföre göre); yüzeyin birkaç mm önüne oturur
    const ekran = (pw, ph, K, fn, saydam = false, pay = .004) => { const e = tuval(1, 1, pw, ph, fn, { transparent: saydam }), P = K.map(k => new V(...k)), n = P[2].clone().sub(P[0]).cross(P[1].clone().sub(P[0])).normalize(); if (n.z > 0) n.negate(); P.forEach((p, i) => { p.addScaledVector(n, pay); e.geometry.attributes.position.setXYZ(i, p.x, p.y, p.z); }); e.geometry.computeBoundingSphere(); grup.add(e); return e; };
    ekran(512, 262, [[.1249, .8932, .6309], [-.165, .896, .6111], [.1364, .786, .5638], [-.156, .7928, .5464]], ustEkran);
    ekran(512, 262, [[.1288, .7488, .599], [-.1548, .7456, .582], [.1305, .6668, .5102], [-.1348, .6661, .4969]], altEkran);
    ekran(192, 36, [[-.275, .871, .5945], [-.39, .871, .6005], [-.275, .851, .5815], [-.39, .851, .5875]], (c, w, h) => { c.fillStyle = SIYAH; c.fillRect(0, 0, w, h); yazi(c, 'quattro', w / 2, h / 2, 27, '#c9ced3', 'center', 'italic 700'); });
    const zemin = doku(512, 210, gostergeZemin).image, sag = .25, sol = .518, g = ekran(512, 210, [[sol, 1.003, .7015], [sag, 1.003, .7015], [sol, .8886, .6794], [sag, .8886, .6794]], gostergeZemin, true, .0055);
    let eski = ''; return { grup, guncelle(v) {
      const k = Math.round(v.kmh), d = Math.round(Math.min(7.6, v.devir * .85) * 16) / 16, an = k + '|' + d + '|' + v.vites; if (an === eski) return; eski = an;
      g.userData.yenile((c, w, h) => { c.clearRect(0, 0, w, h); c.drawImage(zemin, 0, 0); [d / 8, Math.min(1, k / 280)].forEach((o, i) => { const a = aci(o), S = Math.sin(a), C = -Math.cos(a), x = DX[i]; c.lineCap = 'round'; cizgi(c, '#ff2d2d', 4, [x + S * 34, DY + C * 34], [x + S * (DR - 3), DY + C * (DR - 3)]); }); yazi(c, (v.vites < 0 ? 'R' : 'D' + v.vites), DX[0], DY, 36, '#fff', 'center', 500); yazi(c, String(k), DX[1], DY, 38, '#fff', 'center', 500); });
    } };
  },
};
