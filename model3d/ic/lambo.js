// Lamborghini Veneno: modelin kendi iç döşemesi (Aventador düzeni). Vites kulakçıkları gerçekteki gibi direksiyon kolonuna bağlıdır, simitle dönmez.
const Y = 'Arial, sans-serif', yz = (g, s, x, y, b, r = '#fff', k = 700, h = 'center') => { g.font = `${k} ${b}px ${Y}`; g.fillStyle = r; g.textAlign = h; g.fillText(s, x, y); }, SARI = '#ffc21a';
const VT = v => v.vites > 0 ? String(v.vites) : v.vites < 0 ? 'R' : 'N';
// Gösterge: ortada devir saati (0-9 x1000), içinde vites ve hız; solda yakıt ve su, sağda yağ ve saat. Tuval 512x212 = gerçekte .310 x .128 m
function gosterge(g, w, h, v) {
  g.fillStyle = '#020303'; g.fillRect(0, 0, w, h); g.textBaseline = 'middle'; const X = 255, Q = 112, R = 99, A = q => (150 + q / 9 * 240) * Math.PI / 180;
  const f = g.createRadialGradient(X, Q, 30, X, Q, R + 18); f.addColorStop(0, '#1d2023'); f.addColorStop(.7, '#0b0c0e'); f.addColorStop(1, '#020303'); g.fillStyle = f; g.beginPath(); g.arc(X, Q, R + 18, 0, 7); g.fill();
  g.lineWidth = 4; g.strokeStyle = '#d6dade'; g.beginPath(); g.arc(X, Q, R, A(0), A(8.3)); g.stroke(); g.lineWidth = 7; g.strokeStyle = '#e0141c'; g.beginPath(); g.arc(X, Q, R - 1, A(8.3), A(9)); g.stroke();
  for (let i = 0; i <= 36; i++) { const a = A(i / 4), c = Math.cos(a), s = Math.sin(a), u = i % 4 ? 7 : 13; g.strokeStyle = i > 33 ? '#ff3a30' : '#fff'; g.lineWidth = i % 4 ? 1.5 : 3; g.beginPath(); g.moveTo(X + c * R, Q + s * R); g.lineTo(X + c * (R - u), Q + s * (R - u)); g.stroke(); if (i % 4 === 0) yz(g, i / 4, X + c * (R - 25), Q + s * (R - 25), 19, i > 32 ? '#ff4a3c' : '#fff'); }
  const a = A(Math.min(9, v.devir)), c = Math.cos(a), s = Math.sin(a); g.strokeStyle = '#ff2a1c'; g.lineWidth = 5; g.beginPath(); g.moveTo(X + c * 48, Q + s * 48); g.lineTo(X + c * (R - 3), Q + s * (R - 3)); g.stroke(); g.strokeStyle = '#3a4046'; g.lineWidth = 2; g.beginPath(); g.arc(X, Q, 50, 0, 7); g.stroke();
  yz(g, Math.round(v.kmh), X, Q - 6, 44); yz(g, 'km/h', X, Q + 24, 14, '#aab0b6', 600); g.fillStyle = SARI; g.fillRect(X + 58, Q + 22, 34, 36); yz(g, VT(v), X + 75, Q + 41, 32, '#111'); yz(g, 'CORSA', X, Q + 46, 13, SARI);
  const kol = (x, ad, o, d) => { yz(g, ad, x, 110, 11, '#aab0b6', 600); g.fillStyle = '#23272b'; g.fillRect(x - 6, 122, 12, 58); g.fillStyle = o < .2 ? '#ff3a30' : '#fff'; g.fillRect(x - 6, 180 - 58 * o, 12, 58 * o); yz(g, d, x, 193, 12); }; kol(40, 'YAKIT', .72, '65 L'); kol(75, 'SU', .5, '88°'); kol(442, 'YAĞ', .55, '96°'); kol(476, 'BAR', .6, '5.2'); }
export default {
  goz: [.36, .965, -.03], bak: [.215, .82, .82], fov: 58,
  sim: { m: [.3575, .742, .385], n: [0, .29, -.957], r: .19, on: .1, arka: .085 },
  ayna: { dikiz: { ag: /^material_3$/, m: [-.002, .988, .503], w: .3, h: .12 }, sol: { ag: /^Vt_Liu.002$/, m: [1.0, .863, .58], w: .3, h: .2 }, sag: { ag: /^Vt_Liu.002$/, m: [-1.0, .863, .58], w: .3, h: .2 } },
  boya(e, ad, THREE) { if (ad === 'material_11') return new THREE.MeshStandardMaterial({ color: '#1c1c1f', roughness: .92 }); }, // modelin bozuk pembe-mavi koltuk dokusu yerine siyah alkantara
  kur({ THREE, tuval }) {
    const z = (x, y) => .634 + (.1 * (y - .762) - .03 * (x - .292)) / .99 - .0018, x0 = .521, x1 = .211, y1 = .826, y0 = .698, e = tuval(1, 1, 512, 212), g = new THREE.BufferGeometry(); // üç ekran aynı düzlemde: çerçeveler önde kalır
    g.setAttribute('position', new THREE.Float32BufferAttribute([[x0, y1], [x1, y1], [x1, y0], [x0, y0]].flatMap(([x, y]) => [x, y, z(x, y)]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setIndex([0, 3, 2, 0, 2, 1]); e.geometry = g;
    let es = ''; return { grup: e, guncelle(v) { const a = Math.round(v.kmh) + VT(v) + Math.round(v.devir * 14); if (a !== es) { es = a; e.userData.yenile((q, w, h) => gosterge(q, w, h, v)); } } };
  },
};
