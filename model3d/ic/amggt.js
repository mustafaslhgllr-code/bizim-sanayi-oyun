// Mercedes-AMG GT (C190) ve GT R: modelin iç döşemesi eksiksiz ama tek parça ve bembeyaz; burada bölgelerine göre gerçek malzemeleri verilir.
// Modelin tabanı yüzünden arabanın ortası x = -.175'te kalır; şoför x = .25'tedir.
const PI = Math.PI, SM = [.2508, .743, -.2], SN = [0, .2938, -.9559], HAVA = [[-.034, .7455, -.103, .18, .2], [-.132, .7455, -.1165, .04, .2], [-.22, .7455, -.1175, -.03, .2], [-.32, .7455, -.1075, -.16, .22]]; let M = null, SX = null;

function malzeme(T) {
  const m = (renk, puruz, metal = 0, ek) => new T.MeshStandardMaterial({ color: renk, roughness: puruz, metalness: metal, side: 2, ...ek });
  return { nappa: m('#1d1d1f', .58), alt: m('#1b1b1d', .62), alkantara: m('#1a1a1c', .97), tavan: m('#222224', .97), hali: m('#121214', 1), gumus: m('#8f9296', .38, .85), krom: m('#a9acb0', .27, .95), parlak: m('#070708', .12, .1), plastik: m('#19191b', .58), dikis: m('#55585d', .75), cizgi: m('#2b2b2e', .7), derin: m('#0a0a0b', .85), ayna: m('#0b0b0c', .35), dugme: m('#1b1c1f', .32, .2) };
}
// Düğme simgeleri: modelde yalnızca boş dörtgenler var; yeri (x, y, z) ve üstüne çizilecek simge
const SIMGE = [
  // direksiyon: solda ekran ve tempomat, sağda ses ve telefon
  [.355, .740, -.205, '\u2039'], [.375, .742, -.209, '\u21A9'], [.376, .751, -.203, 'OK'], [.357, .752, -.197, '\u2227'], [.376, .762, -.196, '\u2302'], [.359, .764, -.189, 'LIM'], [.145, .740, -.208, '\u2212'], [.125, .742, -.213, '\u260F'], [.124, .752, -.206, '\u266A'], [.142, .753, -.2, '+'], [.123, .761, -.2, '\u25C9'], [.141, .766, -.192, 'VOL'],
  // klima sırası
  [-.069, .645, -.154, '\u25B2'], [-.086, .647, -.153, '\u25BC'], [-.106, .647, -.155, 'AUTO'], [-.123, .648, -.155, 'OFF'], [-.141, .649, -.157, '\u2744'], [-.175, .649, -.158, '\u25B3!'], [-.209, .649, -.158, 'A/C'], [-.227, .647, -.158, 'MAX'], [-.244, .647, -.158, 'REAR'], [-.264, .646, -.157, '\u25BC'], [-.281, .645, -.158, '\u25B2'],
  // V8 düzenindeki yuvarlak düğmeler
  [-.057, .631, -.336, 'C'], [-.065, .634, -.33, 'S'], [-.05, .634, -.331, 'S+'], [-.06, .637, -.325, 'I'], [-.053, .637, -.326, 'R'], [-.072, .61, -.389, 'M'], [-.084, .601, -.45, 'ESP'], [-.096, .59, -.504, 'P'], [-.287, .634, -.335, 'VOL'], [-.271, .611, -.391, '\u2263'], [-.255, .601, -.453, '\u224B'], [-.242, .589, -.506, 'ECO'], [-.143, .611, -.324, '\u2302'], [-.201, .612, -.325, '\u21A9'], [-.186, .632, -.441, 'R'], [-.17, .632, -.441, 'N'], [-.153, .632, -.44, 'D'],
];
let atlas = null; function simgeDoku(T) {
  if (atlas) return atlas; const c = document.createElement('canvas'); c.width = 512; c.height = 384; const g = c.getContext('2d'); g.fillStyle = '#eef1f4'; g.textAlign = 'center'; g.textBaseline = 'middle';
  SIMGE.forEach((q, i) => { g.font = `700 ${q[3].length > 2 ? 23 : q[3].length > 1 ? 34 : 46}px Arial, sans-serif`; g.fillText(q[3], i % 8 * 64 + 32, (i >> 3) * 64 + 34, 60); }); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return atlas = new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: 2, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
}
// Bağlı parçalara ayırır; sec(parça, orta nokta, yüzey yönü) her üçgenin malzemesini söyler (null: çizilmez)
function parcala(e, s, T, sec) {
  const g = s ? e.geometry : e.userData.icG || e.geometry, Mx = s ? SX : e.matrixWorld, P = g.attributes.position, I = g.index ? g.index.array : null, n = I ? I.length : P.count, X = new Float32Array(P.count * 3), v = new T.Vector3(), ata = new Int32Array(P.count).map((_, i) => i), bul = i => { while (ata[i] !== i) i = ata[i] = ata[ata[i]]; return i; }, yer = new Map(), vi = i => I ? I[i] : i;
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(Mx).toArray(X, i * 3); const k = Math.round(v.x * 4000) + ',' + Math.round(v.y * 4000) + ',' + Math.round(v.z * 4000), o = yer.get(k); if (o === undefined) yer.set(k, i); else ata[bul(i)] = bul(o); }
  for (let i = 0; i < n; i += 3) { const p = bul(vi(i)); ata[bul(vi(i + 1))] = p; ata[bul(vi(i + 2))] = p; }
  const B = new Map(), al = [], mt = [], grup = new Map(), si = [], a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), o = new T.Vector3();
  for (let i = 0; i < n; i++) { const j = vi(i), p = bul(j); let q = B.get(p); if (!q) B.set(p, q = { n: 0, a: [9, 9, 9], b: [-9, -9, -9] }); q.n += 1 / 3; for (let k = 0; k < 3; k++) { q.a[k] = Math.min(q.a[k], X[j * 3 + k]); q.b[k] = Math.max(q.b[k], X[j * 3 + k]); } }
  for (const q of B.values()) { q.n = Math.round(q.n); q.g = [0, 1, 2].map(k => q.b[k] - q.a[k]); q.o = [0, 1, 2].map(k => (q.b[k] + q.a[k]) / 2); if (q.n < 3) { const k = SIMGE.findIndex(z => Math.hypot(z[0] - q.o[0], z[1] - q.o[1], z[2] - q.o[2]) < .004); if (k >= 0) { q.s = 1; si.push([k, q]); } } }
  for (let i = 0; i < n; i += 3) { const q = B.get(bul(vi(i))); if (q.s) { if (!q.y) { a.fromArray(X, vi(i) * 3); b.fromArray(X, vi(i + 1) * 3); c.fromArray(X, vi(i + 2) * 3); q.y = b.clone().sub(a).cross(c.sub(a)).normalize(); } continue; }
    a.fromArray(X, vi(i) * 3); b.fromArray(X, vi(i + 1) * 3); c.fromArray(X, vi(i + 2) * 3); o.copy(a).add(b).add(c).multiplyScalar(1 / 3); b.sub(a).cross(c.sub(a)).normalize(); const m = sec(q, o, b); if (!m) continue; let d = grup.get(m); if (!d) grup.set(m, d = []); d.push(vi(i), vi(i + 1), vi(i + 2)); }
  const y = g.clone(); y.clearGroups(); for (const [m, d] of grup) { y.addGroup(al.length, d.length, mt.length); mt.push(m); for (const i of d) al.push(i); } y.setIndex(al); if (s) e.geometry = y; else { e.userData.tamG = e.userData.tamG || e.geometry; e.userData.icG = y; }
  if (si.length) { const N = [], U = [], ters = Mx.clone().invert(), k0 = s ? ters : new T.Matrix4(); for (const [k, q] of si) { const z = q.y; if (z.z > 0 || (Math.abs(z.z) < .2 && z.y < 0)) z.negate(); const sg = new T.Vector3(-1, 0, 0).addScaledVector(z, z.x).normalize(), ys = new T.Vector3().crossVectors(z, sg).normalize(), h = Math.max(.0052, Math.min(.008, Math.max(...q.g) * .55)), O = new T.Vector3(...q.o).addScaledVector(z, .0012), kx = k % 8 / 8, ky = 1 - (k >> 3) / 6;
      for (const [u, w] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { v.copy(O).addScaledVector(sg, u * h).addScaledVector(ys, w * h).applyMatrix4(k0); N.push(v.x, v.y, v.z); U.push(kx + (u + 1) / 16, ky - (1 - w) / 12); } }
    const w = new T.BufferGeometry(); w.setAttribute('position', new T.Float32BufferAttribute(N, 3)); w.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); const r = new T.Mesh(w, simgeDoku(T)); if (s) e.add(r); else ekSimge.push(r); }
  return mt;
}
let ekSimge = [];
const ara = (x, a, b) => x > a && x < b;

function gosterge(e, ad, T, s) {
  const m = M;
  if (s) return parcala(e, 1, T, (q, o) => { const x = o.x - SM[0], y = o.y - SM[1], z = o.z - SM[2], r = Math.hypot(x, y * .9559 + z * .2938); // direksiyon: nappa + alkantara yanlar, gümüş kollar
    if (q.n === 9 && ara(q.g[0], .05, .057)) return m.parlak; if (q.n === 102 || (q.n < 9 && z > .05 && y < .06)) return m.cizgi; if (q.n === 60 && q.a[1] > .59) return m.gumus; if (q.n === 10 || (r < .137 && r > .09 && y < -.072 && Math.abs(x) < .05)) return m.gumus;
    if (r > .137) return Math.abs(x) > .115 && y > -.11 ? m.alkantara : m.nappa; if (Math.abs(x) > .09 && y < .035 && y > -.06) return m.gumus; return m.nappa; });
  return parcala(e, 0, T, (q, o, n) => {
    if (q.n > 9000) { // torpido, orta konsol, direkler ve tavan tek parça
      for (const h of HAVA) { const r = Math.hypot(o.x - h[0], (o.y - h[1]) * 1.02); if (r < .0405 && o.z < -.06) return r < .0275 ? m.derin : m.krom; }
      { const r = Math.hypot(o.x - .479, o.y - .766), r2 = Math.hypot(o.x + .832, o.y - .766); if (r < .047 && o.z < .03) return r < .032 ? m.derin : m.krom; if (r2 < .047 && o.z < .02) return r2 < .032 ? m.derin : m.krom; }
      if (o.y > .93 || (o.x > .545 && o.y > .8) || (o.x < -.895 && o.y > .8)) return m.tavan; if (o.y < .4) return m.hali;
      if (ara(o.x, .07, .425) && ara(o.y, .70, .9) && ara(o.z, -.01, .11) && n.z < -.2) return m.plastik;
      if (ara(o.x, -.34, 0) && ara(o.y, .55, .69) && ara(o.z, -.62, -.13) && Math.abs(n.y) > .45) { if (ara(o.x, -.216, -.13) && o.z < -.35 && o.y > .6) return m.nappa; return ara(o.z, -.303, -.14) && Math.abs(o.x + .175) < .117 + (o.z + .165) * .32 ? m.parlak : m.gumus; }
      return o.y > .735 && n.y > .1 ? m.nappa : m.alt; }
    if (q.n === 2 && q.g[0] > .15 && q.o[1] > .8) return null; // ekran camı kur() içinde
    if (q.n === 2 && q.g[0] > .06 && q.g[1] > .1) return null; if (q.n === 20 && q.g[0] > .09 && q.o[2] > .08) return null;
    if (q.n === 76 && q.a[1] > .74) return m.parlak; // ekran çerçevesi
    if (q.n > 3000) return o.y > .845 || (n.y > .5 && o.y > .8) ? m.nappa : ara(o.y, .6, .8) ? m.alkantara : m.alt; // kapılar
    if (q.n > 2000) return n.z > .3 || o.y < .5 ? m.alt : m.nappa; // koltuklar
    if (q.a[1] > 1.02 && q.n === 464) return m.ayna; if (q.o[1] > 1.08) return q.n < 3 ? m.dugme : m.tavan;
    if ((q.n === 174 || q.n === 82) && q.g[0] > .4) return m.hali;
    if ([76, 56, 64, 58, 20, 12].includes(q.n) && ara(q.o[1], .72, .83) && Math.max(...q.g) > .08) return m.gumus; // torpido çıtaları
    if ([144, 172, 176, 162, 168].includes(q.n) && ara(q.o[0], -.33, 0)) return m.krom; if (ara(q.o[0], -.33, -.01) && ara(q.o[1], .56, .66) && q.o[2] < -.1) return q.n === 60 ? m.krom : q.n === 12 ? m.parlak : m.dugme;
    if (q.n === 40 && ara(q.o[1], .71, .73)) return m.krom; if (q.n === 195) return m.plastik;
    if (q.n > 2 && Math.min(...q.g.map((z, i) => z + q.g[(i + 1) % 3])) < .03 && Math.max(...q.g) > .1) return m.dikis; if (q.n < 3) return q.g[0] > .1 || (ara(q.o[0], .34, .45) && q.o[1] > .67) ? m.plastik : m.dugme;
    if (q.n === 48 || q.n === 63) return m.gumus; if (ara(q.o[1], .73, .8) && q.o[2] > -.08 && q.n >= 12) return m.krom; return m.plastik; });
}

// --- çizimler ---
const AC = PI * 1.42;
function kadran(c, w, h, son, ana, ara2, kir, ust, alt) {
  const x = w / 2, y = h / 2, r = w / 2; c.clearRect(0, 0, w, h); let g = c.createRadialGradient(x, y, r * .1, x, y, r); g.addColorStop(0, '#26282c'); g.addColorStop(.62, '#101113'); g.addColorStop(1, '#060607'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.lineWidth = r * .045; g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#f1f3f5'); g.addColorStop(.5, '#7d8187'); g.addColorStop(1, '#d6d9dc'); c.strokeStyle = g; c.beginPath(); c.arc(x, y, r * .97, 0, 7); c.stroke(); c.lineWidth = r * .012; c.strokeStyle = '#54575c'; c.beginPath(); c.arc(x, y, r * .47, 0, 7); c.stroke();
  const aci = q => -PI / 2 - AC / 2 + AC * q; if (kir) { c.strokeStyle = '#e01017'; c.lineWidth = r * .07; c.beginPath(); c.arc(x, y, r * .885, aci(kir / son), aci(1)); c.stroke(); }
  const say = son / ana * ara2; for (let i = 0; i <= say; i++) { const b = i % ara2 === 0, a = aci(i / say); c.strokeStyle = '#f5f6f7'; c.lineWidth = r * (b ? .026 : .013); c.beginPath(); c.moveTo(x + Math.cos(a) * r * .92, y + Math.sin(a) * r * .92); c.lineTo(x + Math.cos(a) * r * (b ? .79 : .85), y + Math.sin(a) * r * (b ? .79 : .85)); c.stroke(); }
  c.fillStyle = '#fafafa'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let q = 0; q <= son; q += ana) { const a = aci(q / son); c.font = `600 ${r * (son > 20 ? .135 : .19)}px Arial, sans-serif`; c.fillText(q, x + Math.cos(a) * r * .645, y + Math.sin(a) * r * .645); }
  c.fillStyle = '#d3d6da'; c.font = `600 ${r * .1}px Arial, sans-serif`; c.fillText(ust, x, y - r * .3); c.font = `italic 800 ${r * .15}px Arial, sans-serif`; c.fillText(alt, x, y + r * .62);
}
function ortaCiz(c, w, h, k, t) { // kadranların arasındaki dik ekran
  c.fillStyle = '#050608'; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#c8ccd1'; c.font = '600 20px Arial, sans-serif'; c.fillText('20:47', w * .28, 20); c.fillText('21°C', w * .74, 20); c.fillStyle = '#c4161c'; c.fillRect(10, 36, w - 20, 3);
  c.fillStyle = '#ffffff'; c.font = '700 66px Arial, sans-serif'; c.fillText(k, w / 2, 86); c.fillStyle = '#9ea4ab'; c.font = '600 20px Arial, sans-serif'; c.fillText('km/h', w / 2, 126); c.fillStyle = '#2b2f35'; c.fillRect(10, 144, w - 20, 2);
  c.fillStyle = '#ffffff'; c.font = '700 54px Arial, sans-serif'; c.fillText(t, w / 2, 182); c.fillStyle = '#e8b21c'; c.font = '700 20px Arial, sans-serif'; c.fillText('S+   M', w / 2, 224); c.fillStyle = '#9ea4ab'; c.font = '600 17px Arial, sans-serif'; c.fillText('AMG', w / 2, 246);
}
function comandCiz(c, w, h) { // COMAND: solda harita, sağda radyo, altta menü
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0d1726'); g.addColorStop(1, '#050a12'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.save(); c.beginPath(); c.rect(0, 34, w * .6, h - 72); c.clip(); c.fillStyle = '#14263c'; c.fillRect(0, 0, w, h); c.fillStyle = '#17372f'; c.fillRect(20, 60, 90, 70); c.fillStyle = '#163b5e'; c.beginPath(); c.moveTo(210, 30); c.quadraticCurveTo(250, 120, 330, 150); c.lineTo(330, 30); c.fill();
  c.lineCap = 'round'; for (const [r, k] of [['#33506f', 9], ['#5d7a99', 5]]) { c.strokeStyle = r; c.lineWidth = k; for (const q of [[0, 90, 310, 210], [60, 300, 130, 20], [0, 190, 310, 90], [200, 300, 250, 20]]) { c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.stroke(); } }
  c.strokeStyle = '#2aa3ff'; c.lineWidth = 8; c.lineJoin = 'round'; c.beginPath(); c.moveTo(92, 260); c.lineTo(100, 151); c.lineTo(222, 118); c.lineTo(250, 30); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(93, 196); c.lineTo(106, 224); c.lineTo(93, 217); c.lineTo(80, 224); c.fill(); c.restore();
  c.fillStyle = '#0a1019'; c.fillRect(0, 0, w, 34); c.fillRect(0, h - 38, w, 38); c.fillStyle = '#e9edf1'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.font = '600 18px Arial, sans-serif'; c.fillText('Navi', 14, 18); c.textAlign = 'center'; c.fillText('20:47', w / 2, 18); c.textAlign = 'right'; c.fillText('LTE  \u25AE\u25AE\u25AE', w - 12, 18);
  c.textAlign = 'left'; const x = w * .635; c.fillStyle = '#8fa3b8'; c.font = '600 16px Arial, sans-serif'; c.fillText('RADYO  FM', x, 60); c.fillStyle = '#fff'; c.font = '700 38px Arial, sans-serif'; c.fillText('98.4', x, 100); c.fillStyle = '#b9c5d1'; c.font = '600 18px Arial, sans-serif'; c.fillText('Sanayi FM', x, 134); c.fillStyle = '#24384e'; c.fillRect(x, 160, w * .33, 5); c.fillStyle = '#2aa3ff'; c.fillRect(x, 160, w * .2, 5); c.fillStyle = '#8fa3b8'; c.fillText('Burmester\u00AE', x, 192);
  c.textAlign = 'center'; c.font = '600 16px Arial, sans-serif'; ['Navi', 'Radyo', 'Medya', 'Telefon', 'Ara\u00E7'].forEach((t, i) => { c.fillStyle = i ? '#a9b5c1' : '#ffffff'; c.fillText(t, w * (.1 + i * .2), h - 18); }); c.fillStyle = '#2aa3ff'; c.fillRect(w * .04, h - 4, w * .12, 4);
}
export default {
  goz: [.25, 1.005, -.66], bak: [.1, .84, .4], fov: 58,
  sim: { m: SM, n: SN, r: .19, on: .075, arka: .125 },
  ayna: { dikiz: { ag: /^Material\.011$/, m: [-.161, 1.0675, -.114], w: .22, h: .08 }, sol: { ag: /^Material\.011$/, m: [.767, .957, -.18], w: .2, h: .14 }, sag: { ag: /^Material\.011$/, m: [-1.12, .957, -.21], w: .2, h: .14 } },
  boya(e, ad, T, s) {
    if (!M) { M = malzeme(T); SX = new T.Matrix4().compose(new T.Vector3(...SM), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(...SN).normalize()), new T.Vector3(1, 1, 1)); }
    if (ad === 'Material.006' && !s) { const o = e.material; return parcala(e, 0, T, q => q.n === 19 && ara(q.o[1], .77, .8) && q.o[2] > .06 && q.g[0] < .06 ? null : ara(q.o[1], .7, .9) && q.o[2] < .47 && q.o[0] < .6 && q.o[0] > -.96 ? M.plastik : o); } // kadran diskleri tuvale yer açar
    if (ad === 'Material.004') return gosterge(e, ad, T, s); if (ad === 'Material.028' && s) return M.krom; return null;
  },
  kur({ THREE: T, tuval }) {
    const G = new T.Group(); for (const r of ekSimge) G.add(r); ekSimge = [];
    const kir = new T.MeshBasicMaterial({ color: '#ff1f16', side: 2, fog: false }), eg = Math.atan(.28), yer = (o, x, y, z) => { o.position.set(x, y, z); o.rotation.x = eg; G.add(o); return o; };
    const ibre = (x, y, z) => { const L = .043, w = .0014, g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-w, -.006, 0, w, -.006, 0, w * .4, L, 0, -w, -.006, 0, w * .4, L, 0, -w * .4, L, 0], 3)); const e = new T.Mesh(g, kir), k = new T.Group(), b = new T.Mesh(new T.CylinderGeometry(.0085, .0095, .005, 20).rotateX(PI / 2), M.parlak); k.add(e, b); yer(k, x, y, z); return e; };
    yer(tuval(.106, .106, 384, 384, (c, w, h) => kadran(c, w, h, 320, 40, 4, 0, 'km/h', '')), .3485, .781, .0872); yer(tuval(.106, .106, 384, 384, (c, w, h) => kadran(c, w, h, 8, 1, 2, 7, 'x1000/min', 'AMG')), .145, .781, .0842);
    const hz = ibre(.3485, .782, .083), dv = ibre(.145, .782, .080), orta = yer(tuval(.07, .114, 160, 260), .247, .7985, .0862); let son = '';
    const ek = tuval(.1815, .108, 448, 266, comandCiz); ek.position.set(-.1775, .8215, .0025); ek.rotation.x = .13; ek.rotation.y = -.0; G.add(ek);
    // orta havalandırmalar: yatay kanatçıklar, dikme ve ayar topuzu (tek ağ)
    const N = [], Y = [], I = [], kat = (g, mx) => { g.applyMatrix4(mx); const b = N.length / 3; N.push(...g.attributes.position.array); Y.push(...g.attributes.normal.array); for (const i of g.index.array) I.push(b + i); }, z0 = new T.Vector3(0, 0, 1);
    for (const h of HAVA) { const n = new T.Vector3(h[3], h[4], -1).normalize(), X = new T.Vector3(0, 1, 0).cross(n).normalize(), y = n.clone().cross(X), mx = new T.Matrix4().makeBasis(X, y, n).setPosition(h[0] + n.x * .004, h[1] + n.y * .004, h[2] + n.z * .004), t = (g, a, b, c) => kat(g.translate(a, b, c), mx);
      for (const d of [-.0145, 0, .0145]) t(new T.BoxGeometry(d ? .048 : .056, .0022, .007), 0, d, 0); t(new T.BoxGeometry(.0022, .056, .006), 0, 0, 0); t(new T.SphereGeometry(.0072, 12, 8), 0, 0, .004); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(N, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Y, 3)); g.setIndex(I); G.add(new T.Mesh(g, M.gumus));
    return { grup: G, guncelle(v) {
      hz.rotation.z = (Math.min(320, v.kmh) / 320 - .5) * AC; dv.rotation.z = (Math.min(8, v.devir) / 8 - .5) * AC;
      const k = String(Math.round(v.kmh / 2) * 2), t = v.vites > 0 ? 'D' + v.vites : v.vites < 0 ? 'R' : 'N'; if (k + t !== son) { son = k + t; orta.userData.yenile((c, w, h) => ortaCiz(c, w, h, k, t)); } } };
  },
};
