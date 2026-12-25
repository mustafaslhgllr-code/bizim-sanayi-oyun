// Seat Leon Cupra R Mk1 (1M): modelin kendi iç döşemesi; saat kadranları, kırmızı ışıklı ekranlar ve direksiyondaki S arması elle yapılır
const PI = Math.PI; let M = null;

// Fabrika malzemeleri
function malzeme(T) {
  const m = (renk, puruz, metal = 0, ek) => new T.MeshStandardMaterial({ color: renk, roughness: puruz, metalness: metal, side: 2, ...ek });
  return { torpido: m('#202123', .8), koyu: m('#17181a', .62), deri: m('#1b1b1c', .5), konsol: m('#4a4d52', .42, .55), kumas: m('#1d1e22', .95), tavan: m('#4b4a49', .95), pedal: m('#9a9da1', .4, .7), krom: m('#c3c6ca', .3, .85), gobek: m('#0d0d0e', .35) };
}
// Bağlı parçalara ayırır; sec(kutu, üçgen sayısı) her parçanın malzemesini söyler (null: çizilmez). Sonuç gruplu geometri + malzeme dizisi
function parcala(e, s, T, sec) {
  const g = s ? e.geometry : e.userData.icG || e.geometry, P = g.attributes.position, I = g.index ? g.index.array : null, n = I ? I.length : P.count, X = new Float32Array(P.count * 3), v = new T.Vector3(), ata = new Int32Array(P.count).map((_, i) => i), bul = i => { while (ata[i] !== i) i = ata[i] = ata[ata[i]]; return i; }, yer = new Map(), vi = i => I ? I[i] : i;
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); if (!s) v.applyMatrix4(e.matrixWorld); v.toArray(X, i * 3); const k = Math.round(v.x * 4000) + ',' + Math.round(v.y * 4000) + ',' + Math.round(v.z * 4000), o = yer.get(k); if (o === undefined) yer.set(k, i); else ata[bul(i)] = bul(o); }
  for (let i = 0; i < n; i += 3) { const p = bul(vi(i)); ata[bul(vi(i + 1))] = p; ata[bul(vi(i + 2))] = p; }
  const B = new Map(); for (let i = 0; i < n; i++) { const j = vi(i), p = bul(j); let b = B.get(p); if (!b) B.set(p, b = { n: 0, a: [9, 9, 9], b: [-9, -9, -9] }); b.n += 1 / 3; for (let k = 0; k < 3; k++) { b.a[k] = Math.min(b.a[k], X[j * 3 + k]); b.b[k] = Math.max(b.b[k], X[j * 3 + k]); } }
  const grup = new Map(); for (let i = 0; i < n; i += 3) { const b = B.get(bul(vi(i))); if (b.m === undefined) b.m = sec(b); if (!b.m) continue; let d = grup.get(b.m); if (!d) grup.set(b.m, d = []); d.push(vi(i), vi(i + 1), vi(i + 2)); }
  const y = g.clone(), al = [], mt = []; y.clearGroups(); for (const [m, d] of grup) { y.addGroup(al.length, d.length, mt.length); mt.push(m); for (const i of d) al.push(i); } y.setIndex(al);
  if (s) e.geometry = y; else { e.userData.tamG = e.userData.tamG || e.geometry; e.userData.icG = y; } return mt;
}
const icte = (b, x0, y0, z0, x1, y1, z1) => b.a[0] > x0 && b.a[1] > y0 && b.a[2] > z0 && b.b[0] < x1 && b.b[1] < y1 && b.b[2] < z1;

// Seat arması: ortadan eğik kesikli krom S
function arma(c, w, h) {
  c.clearRect(0, 0, w, h); c.save(); c.translate(w / 2, h / 2); c.scale(w / 200, h / 200); const g = c.createLinearGradient(0, -80, 0, 80); g.addColorStop(0, '#fbfcfd'); g.addColorStop(.45, '#aeb4ba'); g.addColorStop(.55, '#e9ecef'); g.addColorStop(1, '#8d939a'); c.fillStyle = g; c.strokeStyle = '#3a3d42'; c.lineWidth = 2;
  const ust = () => { c.beginPath(); c.moveTo(86, -44); c.lineTo(-14, -44); c.quadraticCurveTo(-34, -44, -34, -28); c.quadraticCurveTo(-34, -16, -22, -8); c.lineTo(20, 18); c.lineTo(-22, 18); c.lineTo(-62, -8); c.quadraticCurveTo(-86, -24, -86, -46); c.quadraticCurveTo(-86, -78, -44, -78); c.lineTo(62, -78); c.quadraticCurveTo(84, -74, 86, -44); c.closePath(); c.fill(); c.stroke(); };
  ust(); c.rotate(PI); ust(); c.restore();
}
function armaTak(e, T) { // direksiyonla birlikte dönsün diye ayrılan ağın çocuğu; yerel z şoföre, yerel y aşağı bakar
  const c = document.createElement('canvas'); c.width = c.height = 128; arma(c.getContext('2d'), 128, 128); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  const y = new T.Mesh(new T.PlaneGeometry(.058, .058), new T.MeshStandardMaterial({ map: t, transparent: true, metalness: .35, roughness: .35 })); y.rotation.z = PI; y.position.set(.0021, -.0005, .0295); e.add(y);
}
// Gösterge tablosu: 1024 x 448 tuval = 30 x 13,1 cm. Kadranların ortası ve yarıçapı modeldeki halkalardan ölçüldü
const OL = 1024 / .3, X0 = .495, Y0 = .978, KOS = .968, px = x => (X0 - x) * OL, py = y => (Y0 - y) / KOS * OL;
const AC = PI * 1.39; // kadran yayı (250 derece)
function kadran(c, x, y, r, son, say, ara, yazi, kir) {
  const g = c.createRadialGradient(x, y, r * .2, x, y, r); g.addColorStop(0, '#1c1d20'); g.addColorStop(1, '#0b0b0d'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.lineWidth = 3; c.strokeStyle = '#c9ccd0'; c.beginPath(); c.arc(x, y, r - 2, 0, 7); c.stroke();
  const aci = q => -PI / 2 - AC / 2 + AC * q; if (kir) { c.strokeStyle = '#e3131b'; c.lineWidth = r * .07; c.beginPath(); c.arc(x, y, r * .9, aci(kir / son), aci(1)); c.stroke(); }
  for (let i = 0; i <= say * ara; i++) { const b = i % ara === 0, a = aci(i / say / ara), k = r * .93, d = r * (b ? .79 : .86); c.strokeStyle = '#f4f4f2'; c.lineWidth = b ? 4 : 2; c.beginPath(); c.moveTo(x + Math.cos(a) * k, y + Math.sin(a) * k); c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); c.stroke(); }
  c.fillStyle = '#f7f7f4'; c.textAlign = 'center'; c.textBaseline = 'middle'; yazi.forEach((t, i) => { const a = aci(i / (yazi.length - 1)), l = son > 20 ? .67 : .65; c.font = `600 ${r * (son > 20 ? .125 : .2)}px Arial, sans-serif`; c.fillText(t, x + Math.cos(a) * r * l, y + Math.sin(a) * r * l); });
}
function kucuk(c, x, y, r, a, b, sim) { // hararet / benzin
  c.fillStyle = '#0d0d0f'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = '#c9ccd0'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r - 1, 0, 7); c.stroke(); const m = y + r * .55, R = r * 1.22;
  for (let i = 0; i <= 8; i++) { const q = -PI / 2 + (i / 8 - .5) * 1.75, k = i % 4 ? .87 : .78; c.strokeStyle = (sim === 'su' ? i > 6 : i < 1) ? '#ff2a22' : '#f4f4f2'; c.lineWidth = i % 4 ? 2 : 3; c.beginPath(); c.moveTo(x + Math.cos(q) * R * .98, m + Math.sin(q) * R * .98); c.lineTo(x + Math.cos(q) * R * k, m + Math.sin(q) * R * k); c.stroke(); }
  c.fillStyle = '#f4f4f2'; c.font = '600 13px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(a, x - r * .55, y + r * .22); c.fillText(b, x + r * .55, y + r * .22);
}
function yuzCiz(c, w, h) {
  c.clearRect(0, 0, w, h); const r = .0496 * OL;
  kadran(c, px(.4375), py(.907), r, 8, 8, 2, ['0', '1', '2', '3', '4', '5', '6', '7', '8'], 6.6); kadran(c, px(.2505), py(.9055), r, 260, 13, 2, ['0', '20', '40', '60', '80', '100', '120', '140', '160', '180', '200', '220', '240', '260']);
  c.fillStyle = '#d8d9da'; c.font = '600 15px Arial, sans-serif'; c.fillText('1/min x 1000', px(.4375), py(.926)); c.fillText('km/h', px(.2505), py(.889)); c.font = 'italic 800 17px Arial, sans-serif'; c.fillStyle = '#e3131b'; c.fillText('cupra R', px(.4375), py(.8865));
  for (const [x, t] of [[.4375, '20:47'], [.2505, '087412']]) { const X = px(x), Y = py(.8745), W = .031 * OL, H = .0125 * OL; c.fillStyle = '#1a0709'; c.fillRect(X - W / 2, Y - H / 2, W, H); c.strokeStyle = '#33353a'; c.lineWidth = 2; c.strokeRect(X - W / 2, Y - H / 2, W, H); c.fillStyle = '#ff3a26'; c.font = '700 27px "Courier New", monospace'; c.fillText(t, X, Y + 2); }
  const isik = (x, y, t, renk) => { c.fillStyle = renk; c.font = '700 22px Arial, sans-serif'; c.fillText(t, px(x), py(y)); }; isik(.4063, .9553, '\u25C4', '#1f5a33'); isik(.2805, .9553, '\u25BA', '#1f5a33'); isik(.3435, .965, '\u25CF', '#1d2d55'); isik(.3435, .9395, '\u25CF', '#4a1512');
  kucuk(c, px(.3722), py(.9535), .0183 * OL, '50', '130', 'su'); kucuk(c, px(.3131), py(.9535), .0183 * OL, '0', '1/1', 'yakit');
}
export default {
  goz: [.35, 1.17, -.25], bak: [.17, .98, .8], fov: 58,
  sim: { m: [.3479, .880, .3192], n: [0, .375, -.927], r: .2, on: .08, arka: .125 },
  ayna: { dikiz: { ag: /^Kebulas1Mtl$/, m: [0, 1.238, .254], w: .27, h: .1 }, sol: { ag: /^Kebulas1Mtl$/, m: [.925, .978, .46], w: .2, h: .15 }, sag: { ag: /^Kebulas1Mtl$/, m: [-.925, .978, .46], w: .2, h: .15 } },
  boya(e, ad, T, s) {
    const m = M || (M = malzeme(T));
    if (s) { if (ad !== 'Bumprearok1Mtl') return null; armaTak(e, T); return parcala(e, 1, T, b => b.n > 100 && b.n < 130 && b.b[0] - b.a[0] < .06 ? m.gobek : m.deri); }
    if (ad === 'Kebulas1Mtl') return m.krom; if (ad === 'Bumprearok0021Mtl') return m.koyu;
    if (ad !== 'Bumprearok1Mtl') return null;
    return parcala(e, 0, T, b => { // ince kadran ibreleri çıkar, orta konsol antrasit, koltuk ve kapı kumaşı
      if (icte(b, .235, .875, .56, .3, .92, .58) && b.n < 25 || icte(b, .42, .875, .56, .485, .92, .58) && b.n < 25 || icte(b, .29, .93, .58, .38, .97, .6) && b.n < 25) return null;
      if (icte(b, -.21, .43, .42, .18, .86, .85)) return m.konsol; if (b.a[1] > 1.2 && b.b[0] - b.a[0] > .3) return m.tavan; if (b.b[2] < .31 && b.n > 500 && b.b[1] < 1.17) return m.kumas;
      if (b.n < 700 && b.b[0] - b.a[0] < .3) return m.koyu; return m.torpido; });
  },
  kur({ THREE: T, tuval, doku }) {
    const G = new T.Group(), n = new T.Vector3(0, .25, -.968).normalize(), egim = Math.atan(.258), yer = (o, x, y, d) => { o.position.set(x, y, .596 + (y - .964) * .258).addScaledVector(n, d); o.rotation.x = egim; G.add(o); return o; };
    yer(tuval(.3, .13125, 1024, 448, yuzCiz), X0 - .15, Y0 - .13125 * KOS / 2, .0022);
    const kir = new T.MeshBasicMaterial({ color: '#ff2418', fog: false }), ibre = (x, y, L, w, d) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-w, -L * .12, 0, w, -L * .12, 0, w * .45, L, 0, -w, -L * .12, 0, w * .45, L, 0, -w * .45, L, 0], 3)); const e = new T.Mesh(g, kir), k = new T.Group(); kir.side = 2; k.add(e); yer(k, x, y, d); return e; };
    const dv = ibre(.4375, .907, .043, .0011, .0055), hz = ibre(.2505, .9055, .043, .0011, .0055), su = ibre(.3722, .9437, .019, .0006, .0048), bz = ibre(.3131, .9437, .019, .0006, .0048); su.rotation.z = 0; bz.rotation.z = .5;
    // kadran ortasındaki ekran: kırmızı noktalı bilgi ekranı
    const ekran = yer(tuval(.069, .0385, 256, 144), .3445, .9095, .0028); let son = '';
    const ciz = (c, w, h, v) => { c.fillStyle = '#16060a'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff3a26'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.font = '700 26px "Courier New", monospace'; c.fillText('MFA', 10, 22); c.textAlign = 'right'; c.fillText('+21.5°C', w - 10, 22); c.fillRect(8, 38, w - 16, 2); c.textAlign = 'center'; c.font = '700 58px Arial, sans-serif'; c.fillText(v, w / 2, 74); c.fillRect(8, 106, w - 16, 2); c.font = '700 22px "Courier New", monospace'; c.fillText('8.4 l/100km', w / 2, 126); };
    // klima ve teyp ekranları (sabit)
    const sabit = (x, y, z, egim, gw, gh, w, h, f) => { const o = tuval(gw, gh, w, h, (c, w, h) => { c.fillStyle = '#17070a'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff4630'; c.textAlign = 'center'; c.textBaseline = 'middle'; f(c, w, h); }); o.position.set(x, y, z); o.rotation.x = egim; G.add(o); };
    sabit(-.0135, .686, .4418, .18, .093, .03, 256, 84, (c, w, h) => { c.font = '700 34px Arial, sans-serif'; c.fillText('21.5', 48, 34); c.fillText('21.5', w - 48, 34); c.font = '600 18px Arial, sans-serif'; c.fillText('AUTO', w / 2, 24); c.fillText('+21°C', w / 2, 58); c.fillText('\u25B2\u25B2\u25B2\u25B3', 48, 66); });
    sabit(-.036, .7835, .4565, .28, .068, .0105, 256, 40, (c, w, h) => { c.font = '700 27px "Courier New", monospace'; c.fillText('FM1  98.4  RDS', w / 2, h / 2 + 1); });
    return { grup: G, guncelle(v) {
      dv.rotation.z = (Math.min(8, v.devir) / 8 - .5) * AC; hz.rotation.z = (Math.min(260, v.kmh) / 260 - .5) * AC;
      const t = v.vites > 0 ? String(v.vites) : v.vites < 0 ? 'R' : 'N'; if (t !== son) { son = t; ekran.userData.yenile((c, w, h) => ciz(c, w, h, t)); } } };
  },
};
