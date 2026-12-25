// Bugatti Chiron: modelin kendi iç döşemesi. Ortada 500 km/s'lik ibreli hız saati, iki yanında ekran, konsolda dört ekranlı düğme.
const Y = '"Helvetica Neue", Arial, sans-serif', yz = (g, s, x, y, b, r = '#fff', k = 500, h = 'center') => { g.font = `${k} ${b}px ${Y}`; g.fillStyle = r; g.textAlign = h; g.fillText(s, x, y); }, MAVI = '#7db4e6';
const VT = v => v.vites > 0 ? String(v.vites) : v.vites < 0 ? 'R' : 'N', AC = k => (k / 500 - .5) * 270 * Math.PI / 180; // hız saatinin açısı: 0 sol altta, 250 tepede, 500 sağ altta
function hizSaati(g, w) {
  const c = w / 2; g.textBaseline = 'middle'; const f = g.createRadialGradient(c, c, 10, c, c, c); f.addColorStop(0, '#1b1d21'); f.addColorStop(.62, '#0a0b0d'); f.addColorStop(1, '#050506'); g.fillStyle = f; g.beginPath(); g.arc(c, c, c, 0, 7); g.fill(); g.strokeStyle = '#9aa0a8'; g.lineWidth = 3; g.beginPath(); g.arc(c, c, c - 4, 0, 7); g.stroke();
  for (let i = 0; i <= 50; i++) { const a = AC(i * 10), s = Math.sin(a), k = -Math.cos(a), u = i % 5 ? 14 : 26; g.strokeStyle = '#fff'; g.lineWidth = i % 5 ? 2.5 : 5; g.beginPath(); g.moveTo(c + s * (c - 14), c + k * (c - 14)); g.lineTo(c + s * (c - 14 - u), c + k * (c - 14 - u)); g.stroke(); if (i % 5 === 0) yz(g, i * 10, c + s * (c - 64), c + k * (c - 58), 29, '#fff', 600); }
  yz(g, 'km/h', c, c + 62, 26, '#c9ced4'); yz(g, 'BUGATTI', c, c + 128, 30, '#e8ebee', 700); }
function solEkran(g, w, h, v) { // vites, devir, sürüş modu (yazılar görünen alanın içinde)
  g.clearRect(0, 0, w, h); g.textBaseline = 'middle'; const X = 236, Q = 142, R = 108, A = q => (150 + q / 8 * 240) * Math.PI / 180; g.lineWidth = 16; g.strokeStyle = '#1e2329'; g.beginPath(); g.arc(X, Q, R, A(0), A(8)); g.stroke(); g.strokeStyle = '#b3181d'; g.beginPath(); g.arc(X, Q, R, A(6.7), A(8)); g.stroke(); g.strokeStyle = MAVI; g.beginPath(); g.arc(X, Q, R, A(0), A(Math.min(8, v.devir))); g.stroke();
  for (let i = 0; i <= 8; i += 2) { const a = A(i); yz(g, i, X + Math.cos(a) * (R - 28), Q + Math.sin(a) * (R - 28), 27, i > 6 ? '#ff5a50' : '#e6e9ec', 600); } yz(g, VT(v), X, Q + 4, 96, '#fff', 600); yz(g, 'HANDLING', X, 226, 30, MAVI, 600); }
function sagEkran(g, w, h, v) { // motor gücü, yağ sıcaklığı, yakıt
  g.clearRect(0, 0, w, h); g.textBaseline = 'middle'; const guc = v.gaz ? Math.round(150 * Math.min(1, v.devir / 6.7)) * 10 : 0; yz(g, guc, 150, 96, 82, '#fff', 600); yz(g, 'PS', 276, 108, 34, MAVI, 600); g.fillStyle = '#20262d'; g.fillRect(56, 148, 260, 12); g.fillStyle = MAVI; g.fillRect(56, 148, 260 * guc / 1500, 12);
  yz(g, '98°', 118, 196, 42, '#fff', 600); yz(g, 'YAĞ', 118, 228, 22, '#aab1b9', 600); yz(g, '71 L', 250, 196, 42, '#fff', 600); yz(g, 'YAKIT', 250, 228, 22, '#aab1b9', 600); }
export default {
  goz: [.38, .975, -.06], bak: [.21, .82, .8], fov: 58,
  sim: { m: [.3815, .733, .497], n: [0, .3, -.954], r: .19, on: .1, arka: .11 },
  ayna: { dikiz: { ag: /^Meshpart159Mtl$/, m: [.007, .999, .453], w: .3, h: .12 }, sol: { ag: /^Meshpart128Mtl$/, m: [.973, .862, .57], w: .2, h: .16 }, sag: { ag: /^Meshpart128Mtl$/, m: [-.973, .862, .57], w: .2, h: .16 } },
  kur({ THREE, tuval }) {
    const G = new THREE.Group(), ayar = (x, y, z) => { const o = new THREE.Group(); o.position.set(x, y, z); o.rotation.x = Math.atan2(.3, .954); G.add(o); return o; }; // gösterge düzlemi: yüzü şoföre, hafif yukarı bakar
    // hız saati ve gerçek ibresi
    const saat = ayar(.382, .7665, .789), kad = tuval(1, 1, 384, 384, hizSaati); kad.geometry = new THREE.CircleGeometry(.0505, 48).rotateY(Math.PI); kad.position.z = -.0015; const ib = new THREE.Group(), kir = new THREE.MeshBasicMaterial({ color: '#f2f4f6', fog: false }), u = new THREE.Mesh(new THREE.PlaneGeometry(.0017, .043).rotateY(Math.PI).translate(0, .0145, 0), kir), gb = new THREE.Mesh(new THREE.CylinderGeometry(.0085, .0095, .004, 28).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#b9bec4', metalness: .9, roughness: .3 })); ib.position.z = -.0045; gb.position.z = -.001; ib.add(u, gb); saat.add(kad, ib);
    // yan ekranlar: kavisli camın üstüne oturur
    const cam = (yan, e) => { const g = new THREE.PlaneGeometry(1, 1, 8, 8), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const uu = P.getX(i) + .5, vv = P.getY(i) + .5, x = yan > 0 ? .54 - uu * .108 : .332 - uu * .108, y = .712 + vv * .09, b = Math.abs(x - .382), z = Math.min(.764 + .33 * (y - .776) - .33 * (b - .141), .747 + .4 * (y - .743) - .28 * (b - .158)) - .0022; P.setXYZ(i, x, y, z); } g.computeBoundingSphere(); e.geometry = g; G.add(e); return e; };
    const sol = cam(1, tuval(1, 1, 384, 320)), sag = cam(-1, tuval(1, 1, 384, 320));
    // konsol düğmelerinin yuvarlak ekranları
    [[.721, .6985, '21°', 'SOL'], [.6855, .654, 'AUTO', 'KLİMA'], [.65, .6125, '21°', 'SAĞ'], [.6135, .5715, '64', 'PS x10']].forEach(([y, z, a, b]) => { const o = ayar(0, y, z), e = tuval(1, 1, 96, 96, g => { g.fillStyle = '#060708'; g.fillRect(0, 0, 96, 96); g.textBaseline = 'middle'; yz(g, a, 48, 44, a.length > 3 ? 27 : 38, '#fff', 600); yz(g, b, 48, 70, 14, MAVI, 600); }); e.geometry = new THREE.CircleGeometry(.0128, 28).rotateY(Math.PI); e.position.z = -.0012; o.add(e); });
    let es = '', ea = ''; return { grup: G, guncelle(v) { ib.rotation.z = AC(Math.min(500, Math.max(0, v.kmh))); const a = VT(v) + Math.round(v.devir * 14), b = (v.gaz ? 1 + Math.round(v.devir * 6) : 0) + ''; if (a !== es) { es = a; sol.userData.yenile((g, w, h) => solEkran(g, w, h, v)); } if (b !== ea) { ea = b; sag.userData.yenile((g, w, h) => sagEkran(g, w, h, v)); } } };
  },
};
