// McLaren 720S: modelin kendi iç döşemesi. Şoför ekranı gerçekteki gibi: dururken dik, hızlanınca (pist modu) öne katlanır ve ince şeritte devir, vites, hız kalır.
const EKRAN = [.313, .775, .745], ACIK = 1.4, sik = (x, a, b) => Math.min(b, Math.max(a, x)); // ekranın menteşesi ve dik durduğu açı
let aci = ACIK, hedef = ACIK, son = 0;
const ekranAci = v => { const t = performance.now(), dt = Math.min(.05, (t - son) / 1000); if (t - son > 1500) aci = hedef = v.kmh > 25 ? 0 : ACIK; son = t; if (v.kmh > 45) hedef = 0; else if (v.kmh < 6) hedef = ACIK; aci += sik(hedef - aci, -dt * 1.6, dt * 1.6); return aci; };

// Düğme simgeleri: modelin dokusunda beyaz kare kalmış yerlere yazılır [x0, y0, x1, y1, yazı ya da simge] (512'lik doku ölçüsü)
const SIMGE = [[105, 184, 173, 203, 'AERO'], [102, 148, 174, 182, 'START|STOP'], [106, 197, 174, 217, 'ACTIVE'], [223, 180, 259, 207, 'H'], [402, 177, 421, 193, 'C'], [419, 178, 437, 191, 'S'], [434, 178, 453, 194, 'T'], [203, 188, 220, 204, 'D'], [203, 158, 220, 174, 'N'], [203, 128, 220, 144, 'R'], [302, 191, 325, 207, 'P'], [401, 195, 454, 210, 'LOCK'],
  [211, 85, 239, 124, '#ok'], [177, 173, 202, 193, 'AUTO'], [178, 149, 200, 170, '#koltuk'], [325, 125, 347, 141, 'A/C'], [262, 113, 281, 132, '#cam'], [337, 163, 363, 188, '#fan'], [304, 130, 325, 146, 'MAX'], [393, 87, 412, 108, '#koltuk'],
  [264, 188, 301, 209, '#kaldir'], [179, 196, 201, 209, 'ESC'], [178, 127, 199, 148, '#bagaj'], [257, 81, 272, 98, '+'], [276, 81, 291, 98, '–'], [175, 100, 205, 126, '#lamba'], [176, 83, 205, 102, '#lamba'], [257, 169, 275, 185, '#lamba'], [258, 97, 276, 113, '#far'], [261, 150, 280, 167, '#far'], [262, 132, 281, 149, 'O'], [278, 149, 297, 166, 'P'], [279, 111, 298, 128, '#fan'], [279, 94, 300, 110, '#cam'], [279, 168, 298, 185, '#cam'], [275, 127, 300, 151, '#kilit'], [328, 144, 347, 161, '#kilit'], [366, 194, 400, 211, '#cam'],
  [238, 109, 263, 130, '#ok'], [347, 110, 373, 133, '#ok'], [297, 67, 332, 106, 'O'], [379, 72, 403, 89, 'SET'], [354, 134, 382, 162, '#far'], [373, 94, 400, 134, '#sil'], [369, 132, 401, 159, '#far'], [376, 159, 398, 194, '#sil'], [303, 108, 326, 128, 'AUTO']];
const SIM = { koltuk: 'M-4-6L-2 2L5 2M-1 5V8M3 5V8', cam: 'M-7 4Q0-1 7 4L5-5Q0-8-5-5ZM-3 8Q-1 5-3 2M2 8Q4 5 2 2', fan: 'M0 0Q-6-3-2-7Q2-6 0 0Q3-6 7-2Q6 2 0 0Q6 3 2 7Q-2 6 0 0Q-3 6-7 2Q-6-2 0 0', kaldir: 'M-8 3H8M-6 3Q-5-3 2-3L7 0V3M0-5V-9M-2-7L0-9L2-7', bagaj: 'M-8 3H8M-7 3Q-5-2 1-2L7 1V3M-5-3L-1-8', lamba: 'M-4 0A4 4 0 1 1 4 0A4 4 0 1 1-4 0M0-6V-8M0 6V8M6 0H8M-6 0H-8', far: 'M0-5Q6-5 6 0Q6 5 0 5ZM-2-4H-7M-2 0H-7M-2 4H-7', kilit: 'M-5 0H5V7H-5ZM-3 0V-3Q0-8 3-3V0', ok: 'M-6 0H6M2-4L6 0L2 4', sil: 'M-7 5Q0-1 7 5L5-4Q0-7-5-4ZM0 4L4-5' };
const simge = (g, s, w, h) => { if (s[0] === '#') { const k = Math.min(w, h) / 20; g.save(); g.scale(k, k); g.lineWidth = 1.7; g.strokeStyle = '#e8eaec'; g.lineJoin = g.lineCap = 'round'; g.stroke(new Path2D(SIM[s.slice(1)])); g.restore(); return; } const L = s.split('|'); g.font = `600 ${Math.min(h / L.length * .72, 1.75 * w / Math.max(...L.map(q => q.length)) * .85)}px Arial`; L.forEach((q, i) => g.fillText(q, 0, (i - (L.length - 1) / 2) * h / L.length * .85, w * .94)); };
const icDoku = (THREE, m) => { const c = document.createElement('canvas'), k = 2; c.width = c.height = 512 * k; const g = c.getContext('2d'); g.scale(k, k); g.drawImage(m.map.image, 0, 0, 512, 512);
  g.fillStyle = '#121315'; g.fillRect(171, 61, 241, 87); g.fillRect(99, 144, 357, 76); g.fillStyle = 'rgba(20,20,22,.78)'; g.fillRect(205, 48, 307, 14); g.fillRect(0, 38, 512, 6); g.fillRect(0, 222, 10, 290); // gerçekte dikişler koyu gridir
  g.fillStyle = 'rgba(20,20,22,.62)'; g.fillRect(462, 93, 46, 127); g.fillStyle = '#c3161c'; g.fillRect(100, 146, 76, 38); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [a, b, x, y, s] of SIMGE) if (s) { g.save(); g.translate((a + x) / 2, (b + y) / 2); g.scale(1, -1); g.fillStyle = '#e8eaec'; simge(g, s, x - a - 2, y - b - 2); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = m.map.wrapS; t.wrapT = m.map.wrapT; t.anisotropy = 8; return t; };
const yapilan = new WeakMap(); let kolYazi = null; // kolYazi: direksiyonla dönmemesi gereken, sinyal kollarının üstündeki yazılar

// Ekran çizimleri
const Y = '"Helvetica Neue", Arial, sans-serif', yz = (g, s, x, y, b, r = '#fff', k = 600, h = 'center') => { g.font = `${k} ${b}px ${Y}`; g.fillStyle = r; g.textAlign = h; g.fillText(s, x, y); };
const VT = v => v.vites > 0 ? String(v.vites) : v.vites < 0 ? 'R' : 'N';
function anaEkran(g, w, h, v) { // dik ekran: ortada devir saati ve vites, solda hız, sağda sıcaklık ve yakıt
  g.fillStyle = '#050608'; g.fillRect(0, 0, w, h); g.textBaseline = 'middle'; const X = w / 2, Q = h * .56, R = h * .47, A = q => (140 + q / 9 * 260) * Math.PI / 180;
  g.lineWidth = 9; g.strokeStyle = '#1c2026'; g.beginPath(); g.arc(X, Q, R - 6, A(0), A(9)); g.stroke(); g.strokeStyle = '#c4161c'; g.beginPath(); g.arc(X, Q, R - 6, A(8), A(9)); g.stroke(); g.strokeStyle = '#ff7a1a'; g.beginPath(); g.arc(X, Q, R - 6, A(0), A(Math.min(9, v.devir))); g.stroke();
  for (let i = 0; i <= 9; i++) { const a = A(i), c = Math.cos(a), s = Math.sin(a); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X + c * R, Q + s * R); g.lineTo(X + c * (R - 14), Q + s * (R - 14)); g.stroke(); yz(g, i, X + c * (R - 25), Q + s * (R - 25), 15, i > 7 ? '#ff4a3c' : '#dfe3e8'); }
  yz(g, VT(v), X, Q, 66, '#fff', 700); yz(g, 'x1000 rpm', X, Q + 46, 11, '#8a929c', 500); // direksiyonun üstünden görünen üst bölümde hız ve vites var
  yz(g, Math.round(v.kmh), 98, 27, 46, '#fff', 700, 'right'); yz(g, 'km/h', 104, 33, 20, '#ff7a1a', 600, 'left'); yz(g, 'SPORT', 96, 90, 22, '#aeb6bf'); yz(g, '4 128 km', 96, h - 24, 14, '#8a929c', 500);
  yz(g, VT(v), 442, 27, 48, '#ff7a1a', 700); const c = (y, ad, d, o) => { yz(g, ad, 392, y - 13, 13, '#8a929c', 500, 'left'); yz(g, d, 492, y - 13, 14, '#fff', 600, 'right'); g.fillStyle = '#23282f'; g.fillRect(392, y, 100, 6); g.fillStyle = '#ff7a1a'; g.fillRect(392, y, 100 * o, 6); }; c(112, 'YAĞ', '96°', .58); c(146, 'SU', '88°', .5); c(180, 'YAKIT', '64 L', .85); }
function serit(g, w, h, v) { // katlıyken ince şerit: devir ışıkları, vites, hız
  g.fillStyle = '#040506'; g.fillRect(0, 0, w, h); g.textBaseline = 'middle'; const n = 28, d = v.devir / 8.2 * n; for (let i = 0; i < n; i++) { g.fillStyle = i >= d ? '#1d2127' : i < 14 ? '#35d45a' : i < 21 ? '#ffb01f' : '#ff2d20'; g.fillRect(8 + i * 17.8, 5, 14, 15); }
  yz(g, VT(v), w / 2, 44, 44, '#fff', 700); yz(g, Math.round(v.kmh), 396, 44, 42, '#fff', 700, 'right'); yz(g, 'km/h', 402, 50, 19, '#ff7a1a', 600, 'left'); yz(g, (v.devir * 1000 / 50 | 0) * 50, 128, 44, 30, '#dfe3e8', 600, 'right'); yz(g, 'rpm', 136, 49, 17, '#8a929c', 600, 'left'); }
function ortaEkran(g, w, h) { // dikey orta ekran: harita, radyo, klima
  g.fillStyle = '#07090c'; g.fillRect(0, 0, w, h); g.textBaseline = 'middle'; yz(g, '20:45', 18, 20, 20, '#fff', 600, 'left'); yz(g, '21°C', w - 18, 20, 18, '#c9d0d8', 500, 'right');
  g.save(); g.beginPath(); g.rect(0, 40, w, 226); g.clip(); g.fillStyle = '#141b24'; g.fillRect(0, 40, w, 226); g.strokeStyle = '#2c3847'; g.lineWidth = 9; for (const q of ['M-10 90L370 150', 'M-10 210L370 250', 'M80 30L50 280', 'M210 30L250 280', 'M300 30L330 280']) g.stroke(new Path2D(q)); g.lineWidth = 3; for (const q of ['M-10 150L370 200', 'M140 30L140 280', 'M-10 60L370 95']) g.stroke(new Path2D(q));
  g.strokeStyle = '#ff7a1a'; g.lineWidth = 8; g.lineJoin = 'round'; g.stroke(new Path2D('M236 270L223 127L66 101L74 40')); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(232, 214); g.lineTo(247, 246); g.lineTo(233, 239); g.lineTo(219, 247); g.fill(); g.restore();
  g.fillStyle = 'rgba(5,7,10,.85)'; g.fillRect(12, 52, 128, 42); yz(g, '350 m', 24, 66, 19, '#fff', 700, 'left'); yz(g, 'Sanayi Cad.', 24, 84, 13, '#aeb6bf', 500, 'left');
  g.fillStyle = '#10151c'; g.fillRect(12, 278, w - 24, 92); g.fillStyle = '#ff7a1a'; g.fillRect(24, 290, 68, 68); yz(g, 'FM', 58, 325, 26, '#0b0d10', 800); yz(g, 'Sanayi FM', 108, 306, 22, '#fff', 600, 'left'); yz(g, '98.4 MHz', 108, 331, 16, '#aeb6bf', 500, 'left'); g.fillStyle = '#2a323c'; g.fillRect(108, 351, 212, 4); g.fillStyle = '#ff7a1a'; g.fillRect(108, 351, 120, 4);
  yz(g, '21.5°', 56, 408, 28, '#fff', 500); yz(g, '21.5°', w - 56, 408, 28, '#fff', 500); yz(g, 'AUTO', w / 2, 408, 18, '#ff7a1a', 600); g.strokeStyle = '#232a33'; g.lineWidth = 2; g.beginPath(); g.moveTo(12, 440); g.lineTo(w - 12, 440); g.stroke();
  ['cam', 'fan', 'koltuk', 'lamba', 'bagaj'].forEach((q, i) => { g.save(); g.translate(42 + i * 67, 477); g.scale(1.7, 1.7); g.strokeStyle = i ? '#c9d0d8' : '#ff7a1a'; g.lineWidth = 1.4; g.stroke(new Path2D(SIM[q])); g.restore(); }); }

export default {
  goz: [.31, .95, -.1], bak: [.17, .79, .75], fov: 58,
  sim: { m: [.3125, .715, .44], n: [0, .39, -.92], r: .19, on: .1, arka: .097 },
  ibre: [{ m: EKRAN, n: [1, 0, 0], r: .134, on: .16, arka: .16, ag: /InteriorA|Carbon1/, ac: v => -ekranAci(v) }],
  ayna: { dikiz: { ag: /Coloured/, m: [.005, 1.024, .37], w: .24, h: .07 }, sol: { ag: /Coloured/, m: [.96, .89, .535], w: .3, h: .2 }, sag: { ag: /Coloured/, m: [-.96, .89, .535], w: .3, h: .2 } },
  boya(e, ad, THREE, s) {
    if (/Grille9A/.test(ad)) { const y = e.material.clone(); y.color.set('#6b6e73'); y.metalness = .6; y.roughness = .5; return y; } // hoparlör ızgaraları: koyu metal
    if (!/InteriorA/.test(ad)) return; const m = e.material; let y = yapilan.get(m); if (!y) { y = m.clone(); y.map = icDoku(THREE, m); yapilan.set(m, y); }
    if (s && e.parent.position.y > .7 && e.parent.position.z < .5) { const g = e.geometry, I = g.index.array, P = g.attributes.position, U = g.attributes.uv, al = [], kol = []; for (let i = 0; i < I.length; i += 3) (P.getZ(I[i]) < -.062 && U.getY(I[i]) * 512 > 62 && U.getY(I[i]) * 512 < 135 && U.getX(I[i]) * 512 > 230 && U.getX(I[i]) * 512 < 412 && Math.abs(P.getX(I[i])) > .08 ? kol : al).push(I[i], I[i + 1], I[i + 2]); g.setIndex(al); kolYazi = null; if (kol.length) { const k = g.clone(); k.setIndex(kol); kolYazi = new THREE.Mesh(k, y); kolYazi.position.copy(e.parent.position); kolYazi.quaternion.copy(e.parent.quaternion); } }
    return y;
  },
  kur({ THREE, tuval }) {
    const G = new THREE.Group(), pano = new THREE.Group(), [mx, my, mz] = EKRAN;
    const yuz = (e, k) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(k.flat(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setIndex([0, 3, 2, 0, 2, 1]); e.geometry = g; return e; }; // köşeler: şoföre göre sol üst, sağ üst, sağ alt, sol alt
    pano.position.set(mx, my, mz); const D = (x, y, z) => [x - mx, y - my, z - mz], ana = yuz(tuval(1, 1, 512, 200), [D(.441, .7545, .638), D(.185, .7545, .638), D(.185, .7545, .738), D(.441, .7545, .738)]), ser = yuz(tuval(1, 1, 512, 66), [D(.415, .8105, .6285), D(.212, .8105, .6285), D(.212, .7855, .6325), D(.415, .7855, .6325)]); pano.add(ana, ser);
    G.add(pano, yuz(tuval(1, 1, 352, 512, ortaEkran), [[.012, .6985, .5975], [-.0965, .6985, .574], [-.0862, .5345, .5215], [.0215, .5345, .546]])); if (kolYazi) G.add(kolYazi);
    let es = '', ek = ''; return { grup: G, guncelle(v) { pano.rotation.x = aci; ana.visible = aci > .15; ser.visible = aci < 1.1; const a = Math.round(v.kmh) + VT(v) + Math.round(v.devir * 14); if (ana.visible && a !== ek) { ek = a; ana.userData.yenile((g, w, h) => anaEkran(g, w, h, v)); } if (ser.visible && a !== es) { es = a; ser.userData.yenile((g, w, h) => serit(g, w, h, v)); } } };
  },
};
