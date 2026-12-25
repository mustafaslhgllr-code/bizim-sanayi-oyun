// Ferrari 458 Spider: modelin kendi iç döşemesi. Oyundaki kısa gövde (araba.js, loadCar) içeriyi boyuna yarı yarıya ezer;
// içeriden bakarken bütün parçalar gerçek ölçüsüne geri açılır (metre, arabanın ortası 0), dışarıdan görünüş hiç değişmez.
const GOZ = [.346, 1.03, -.27];
// loadCar'ın boy haritası (aynı sayılar) ve tersi
const R = .35802, TEKER = [-1.1554, 1.4957], A = -2.36679, B = 2.3668, N = 600, yum = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const oran = z => { const k = Math.max(...TEKER.map(c => 1 - yum(R * 1.12, R * 1.12 + .22, Math.abs(z - c)))), o = z > TEKER[0] && z < TEKER[1] ? .46 : .64; return o + (1.08 - o) * k; };
const top = [0]; for (let i = 0; i < N; i++) top.push(top[i] + oran(A + (B - A) * (i + .5) / N) * (B - A) / N);
const ham = z => { const f = Math.max(0, Math.min(N - .001, (z - A) / (B - A) * N)), i = Math.floor(f); return top[i] + (top[i + 1] - top[i]) * (f - i); }, ORTA = (ham(-2.26679) + ham(2.2668)) / 2;
const ac = z => { const q = ORTA - z; let a = 0, b = N; while (b - a > 1) { const m = a + b >> 1; if (top[m] > q) b = m; else a = m; } return -(A + (B - A) * (a + (q - top[a]) / (top[b] - top[a])) / N); };
const KAPI = (x, y, z) => x > .736 || (x > .69 && (y < .69 || z < .469)); // karbon ağının kapı panellerine düşen kısmı
let simitler = [], kapilar = [];
// Ağı gerçek ölçüsüne açar; şoförün arkasında kalan üçgenleri atar. Dokular için kutu izdüşümlü uv, deri için siyah/taba köşe rengi üretir
function gercek(e, k, sec) {
  const g = e.geometry, P = g.attributes.position, Q = g.attributes.normal, I = g.index, n = I ? I.count : P.count, deri = /Leather/.test(k), dokulu = deri || /Carbon|Interior/.test(k), sim = /^steering_/.test(e.name), yeni = new Map(), p = [], q = [], al = [], uv = [], rn = [], z = new Float32Array(P.count), o = e.parent.position;
  for (let i = 0; i < P.count; i++) z[i] = ac(P.getZ(i));
  for (let i = 0; i < n; i += 3) { const u = [0, 1, 2].map(j => I ? I.getX(i + j) : i + j); if (Math.max(z[u[0]], z[u[1]], z[u[2]]) < GOZ[2] - .1 || (sec && !sec(u.reduce((t, j) => t + Math.abs(P.getX(j)), 0) / 3.24, u.reduce((t, j) => t + P.getY(j), 0) / 3.42 - .018, (z[u[0]] + z[u[1]] + z[u[2]]) / 3))) continue;
    let ek = 0, s = 0; if (dokulu) { const nx = Math.abs(Q.getX(u[0]) + Q.getX(u[1]) + Q.getX(u[2])), ny = Math.abs(Q.getY(u[0]) + Q.getY(u[1]) + Q.getY(u[2])), nz = Math.abs(Q.getZ(u[0]) + Q.getZ(u[1]) + Q.getZ(u[2])) * .5; ek = nx > ny && nx > nz ? 0 : ny > nz ? 1 : 2; }
    if (deri) { const y = (P.getY(u[0]) + P.getY(u[1]) + P.getY(u[2])) / 3.42, d = (z[u[0]] + z[u[1]] + z[u[2]]) / 3; s = sim || sec || (y > .75 && d > .5 && (d > .64 || Math.abs(P.getX(u[0])) < (k === 'Leather' ? .775 : .9))) ? 1 : 0; } // üst torpido ve direksiyon siyah, gerisi taba (cuoio)
    for (const j of u) { const a = j * 6 + ek * 2 + s; let t = yeni.get(a); if (t === undefined) { yeni.set(a, t = p.length / 3); const X = P.getX(j) / 1.08, Y = (P.getY(j) - .02) / 1.14; p.push(X - o.x, Y - o.y, z[j] - o.z); const b = Q.getX(j) * 1.08, c = Q.getY(j) * 1.14, d = Q.getZ(j) * oran(-z[j]), l = Math.hypot(b, c, d) || 1; q.push(b / l, c / l, d / l); if (dokulu) uv.push(...(ek === 0 ? [z[j], Y] : ek === 1 ? [X, z[j]] : [X, Y])); if (deri) rn.push(...(s ? [.017, .017, .019] : [.36, .16, .068])); } al.push(t); } }
  if (!al.length) return null; const y = g.clone(), T = P.constructor; for (const a of Object.keys(y.attributes)) y.deleteAttribute(a); y.clearGroups(); const koy = (a, d, w) => y.setAttribute(a, new T(new Float32Array(d), w));
  koy('position', p, 3); koy('normal', q, 3); if (dokulu) koy('uv', uv, 2); if (deri) koy('color', rn, 3); y.setIndex(al); y.boundingBox = null; y.boundingSphere = null; y.computeBoundingSphere(); return y;
}
// Malzemeler: grenli deri, 2x2 karbon, alkantara/plastik
let mal = null;
function malzeme(THREE) {
  if (mal) return mal; const doku = (n, ciz, tek) => { const c = document.createElement('canvas'); c.width = c.height = n; ciz(c.getContext('2d'), n); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(tek, tek); t.anisotropy = 4; return t; };
  let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  const gren = doku(256, (c, n) => { c.fillStyle = '#efefef'; c.fillRect(0, 0, n, n); for (let i = 0; i < 2600; i++) { const x = r() * n, y = r() * n, a = 2 + r() * 3; c.strokeStyle = r() < .5 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.22)'; c.beginPath(); c.arc(x, y, a, r() * 6, r() * 6 + 2); c.stroke(); } }, 14);
  const karbon = doku(64, (c, n) => { const a = n / 4; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const ac = (i + j) % 4 < 2, g = ac ? c.createLinearGradient(i * a, 0, i * a + a, 0) : c.createLinearGradient(0, j * a, 0, j * a + a); g.addColorStop(0, ac ? '#26282c' : '#111214'); g.addColorStop(.5, ac ? '#383b41' : '#1b1c20'); g.addColorStop(1, ac ? '#26282c' : '#111214'); c.fillStyle = g; c.fillRect(i * a, j * a, a, a); } }, 105);
  const S = o => new THREE.MeshStandardMaterial(o);
  return mal = { deri: S({ vertexColors: true, map: gren, roughness: .62, metalness: 0, envMapIntensity: .7 }), karbon: new THREE.MeshPhysicalMaterial({ map: karbon, roughness: .45, metalness: .1, clearcoat: 1, clearcoatRoughness: .08 }), plastik: S({ color: '#1b1b1d', map: gren, roughness: .8, envMapIntensity: .7 }), gri: S({ color: '#141416', roughness: .5 }), metal: S({ color: '#b9bdc2', metalness: .9, roughness: .32 }) };
}
const DEVIR = d => (-165 + 25.5 * d) * Math.PI / 180;
// Şahlanan at (birim kare içinde, y aşağı)
function at(c, x, y, b, renk) { const Y = [[.50, .10], [.56, .03], [.58, .09], [.66, .15], [.76, .22], [.74, .27], [.65, .25], [.62, .30], [.63, .38], [.72, .37], [.84, .30], [.88, .33], [.76, .44], [.66, .47], [.74, .52], [.80, .62], [.76, .64], [.69, .56], [.58, .53], [.52, .60], [.50, .68], [.56, .76], [.54, .90], [.61, .95], [.50, .96], [.47, .78], [.40, .70], [.38, .80], [.28, .88], [.30, .95], [.20, .93], [.22, .84], [.31, .76], [.29, .62], [.24, .52], [.16, .50], [.10, .36], [.16, .18], [.11, .10], [.24, .14], [.22, .30], [.26, .42], [.34, .42], [.42, .32], [.45, .20]];
  c.fillStyle = renk; c.beginPath(); Y.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](x + q[0] * b, y + q[1] * b)); c.closePath(); c.fill(); }

export default {
  goz: GOZ, bak: [.165, .82, .8], fov: 58,
  ayna: { dikiz: { ag: /^icayna$/, m: [.007, 1.091, .286], w: .27, h: .08 }, sol: { ag: /^icayna$/, m: [1.03, .861, .42], w: .22, h: .16 }, sag: { ag: /^icayna$/, m: [-1.03, .861, .42], w: .22, h: .16 } },
  gizle(e, ad) {
    if (e.userData.w || ad === 'icayna') return true; const k = String(e.userData.k || ad), kr = e.name === 'carbon_fibre_trim', y = gercek(e, k, kr && ((...q) => !KAPI(...q))); if (!y) return true;
    if (kr) kapilar.push([gercek(e, 'Leather', KAPI), e.parent.position]); // kapı içi karbon değil siyah deri
    if (/^steering_/.test(e.name)) { simitler.push([y, k, e.material]); return true; }
    if (k === 'metal_chrome') { const a = e.clone(); a.geometry = y; a.material = e.material.clone(); a.material.name = 'icayna'; a.visible = false; a.name = 'icayna'; a.userData = { k: 'icayna' }; e.parent.add(a); a.updateMatrixWorld(true); } // ayna camları bu ağın içinde: çalışan ayna gerçek ölçüdeki biçimi alır
    e.userData.tamG = e.geometry; e.userData.icG = y; return false;
  },
  boya(e, ad, THREE) { const k = String(e.userData.k || ad), M = malzeme(THREE); return /Leather/.test(k) ? M.deri : /Carbon/.test(k) ? M.karbon : /Interior/.test(k) ? M.plastik : k === 'plastic_gray' ? M.gri : k === 'metal_gray' ? M.metal : null; },
  kur({ THREE, tuval }) {
    const V = THREE.Vector3, grup = new THREE.Group(), sim = new THREE.Group(), n = new V(0, .342, -.94).normalize(), mm = malzeme(THREE), yazi = (c, t, x, y, b, r, f = '700') => { c.fillStyle = r; c.font = `${f} ${b}px Arial, Helvetica, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y); };
    sim.position.set(.346, .799, .3457); sim.quaternion.setFromUnitVectors(new V(0, 0, 1), n); sim.updateMatrix(); const ters = sim.matrix.clone().invert();
    for (const [g, k, m0] of simitler) { g.applyMatrix4(ters); let m = /Leather/.test(k) ? mm.deri : /Carbon/.test(k) ? mm.karbon : /Interior/.test(k) ? mm.plastik : k === 'metal_gray' ? mm.metal : null; if (!m) { m = m0.clone(); m.clippingPlanes = null; } sim.add(new THREE.Mesh(g, m)); } simitler = []; for (const [g, o] of kapilar) if (g) { const m = new THREE.Mesh(g, mm.deri); m.position.copy(o); grup.add(m); } kapilar = []; grup.add(sim); grup.updateMatrixWorld(true);
    // direksiyon üstü yazılar (direksiyonla döner)
    const yapis = (e, x, y, z, ex = .349) => { e.position.set(x, y, z); e.rotation.x = ex; e.updateMatrixWorld(true); sim.attach(e); return e; };
    yapis(tuval(.038, .038, 128, 128, c => { c.clearRect(0, 0, 128, 128); c.fillStyle = '#f6cf00'; c.beginPath(); c.arc(64, 64, 63, 0, 7); c.fill(); c.lineWidth = 3; c.strokeStyle = '#8f8a78'; c.stroke(); at(c, 28, 24, 78, '#111'); c.fillStyle = '#0a8f3c'; c.fillRect(38, 12, 17, 6); c.fillStyle = '#fff'; c.fillRect(55, 12, 17, 6); c.fillStyle = '#d3141c'; c.fillRect(72, 12, 17, 6); yazi(c, 'S', 48, 112, 17, '#111', 'italic 700'); yazi(c, 'F', 76, 112, 17, '#111', 'italic 700'); }), .346, .799, .3365);
    yapis(tuval(.02, .02, 96, 96, c => { yazi(c, 'ENGINE', 48, 38, 19, '#fff'); yazi(c, 'START', 48, 60, 19, '#fff'); }), .4155, .7205, .3315);
    yapis(tuval(.06, .054, 256, 230, c => { [['WET', 172, 36], ['SPORT', 106, 34], ['RACE', 54, 64], ['CT', 28, 106], ['OFF', 28, 124], ['ESC', 48, 164], ['OFF', 48, 182]].forEach(([t, x, y]) => yazi(c, t, x, y, 18, '#f2f2f2')); }), .262, .731, .3345); // manettino
    // vites ışıkları: karbon simidin üstünde
    let yanan = -1; const RL = ['#ff2a1e', '#ff2a1e', '#ff2a1e', '#ff2a1e', '#ff2a1e'], led = yapis(tuval(.1, .02, 256, 51, () => {}), .346, .945, .3915), ledCiz = k => led.userData.yenile((c, w, h) => { c.clearRect(0, 0, w, h); for (let i = 0; i < 5; i++) { const x = 34 + i * 47, y = 14 + ((i - 2) * 4) ** 2 / 9; c.fillStyle = i < k ? RL[i] : '#3a1210'; c.beginPath(); c.ellipse(x, y, 11, 6, 0, 0, 7); c.fill(); } });
    // devir saati: sarı kadran, kırmızı ibre, sağ altta vites penceresi
    const eg = .175, saat = new THREE.Group(); saat.position.set(.3455, .8205, .676); saat.rotation.x = eg; grup.add(saat);
    saat.add(tuval(.106, .106, 512, 512, c => { const o = 256; c.clearRect(0, 0, 512, 512); const g = c.createRadialGradient(o, o, 60, o, o, 255); g.addColorStop(0, '#ffd514'); g.addColorStop(.8, '#f7c600'); g.addColorStop(1, '#c99a00'); c.fillStyle = g; c.beginPath(); c.arc(o, o, 254, 0, 7); c.fill();
      c.strokeStyle = '#d3141c'; c.lineWidth = 16; c.beginPath(); c.arc(o, o, 236, DEVIR(9) - Math.PI / 2, DEVIR(10) - Math.PI / 2); c.stroke();
      for (let i = 0; i <= 100; i += 2) { const a = DEVIR(i / 10), b = i % 10 === 0, r2 = b ? 206 : i % 5 === 0 ? 218 : 226; c.strokeStyle = '#141414'; c.lineWidth = b ? 8 : 3; c.beginPath(); c.moveTo(o + Math.sin(a) * 244, o - Math.cos(a) * 244); c.lineTo(o + Math.sin(a) * r2, o - Math.cos(a) * r2); c.stroke(); if (b) yazi(c, String(i / 10), o + Math.sin(a) * 172, o - Math.cos(a) * 172, 52, i >= 90 ? '#c40f17' : '#141414'); }
      yazi(c, 'RPM', o - 6, 150, 24, '#141414'); yazi(c, 'x1000', o - 6, 174, 20, '#141414'); at(c, o - 108, o - 46, 62, '#141414');
      c.fillStyle = '#17181b'; c.beginPath(); c.roundRect(286, 290, 116, 128, 16); c.fill(); c.strokeStyle = '#8a8d92'; c.lineWidth = 4; c.stroke(); }));
    const vit = tuval(.021, .0235, 96, 108, () => {}); vit.position.set(-.0182, -.0203, -.0008); saat.add(vit);
    const ibre = new THREE.Group(), ib = new THREE.Shape(); ib.moveTo(-.0017, -.012); ib.lineTo(.0017, -.012); ib.lineTo(.0006, .046); ib.lineTo(-.0006, .046); const kir = new THREE.MeshBasicMaterial({ color: '#d81016', side: 2, toneMapped: false, fog: false }), siy = new THREE.MeshStandardMaterial({ color: '#0d0d0f', roughness: .4 });
    ibre.add(new THREE.Mesh(new THREE.ShapeGeometry(ib), kir)); const gob = new THREE.Mesh(new THREE.CylinderGeometry(.0075, .0085, .004, 24).rotateX(-Math.PI / 2), siy); ibre.add(gob); ibre.position.z = -.003; saat.add(ibre);
    // iki yandaki TFT ekranlar
    const ekr = (x, fn) => { const e = tuval(.104, .071, 384, 262, fn); e.position.set(x, .7925, .6575); e.rotation.x = eg; grup.add(e); return e; }, zemin = (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#10141b'); g.addColorStop(1, '#05070a'); c.fillStyle = g; c.fillRect(0, 0, w, h); };
    ekr(.2185 + .26, (c, w, h) => { zemin(c, w, h); c.translate(-8, 0); yazi(c, 'VEHICLE DYNAMIC ASSISTANCE', 180, 20, 15, '#d8dde4'); c.strokeStyle = '#c4161d'; c.lineWidth = 2; c.beginPath(); c.moveTo(24, 36); c.lineTo(336, 36); c.stroke(); // sol: araç durumu
      c.strokeStyle = '#cfd5dc'; c.lineWidth = 3; c.beginPath(); c.roundRect(146, 52, 68, 164, 26); c.stroke(); c.beginPath(); c.roundRect(156, 104, 48, 52, 12); c.stroke(); c.fillStyle = '#23c552'; for (const [x, y] of [[126, 68], [216, 68], [126, 166], [216, 166]]) { c.beginPath(); c.roundRect(x, y, 18, 38, 5); c.fill(); } c.fillStyle = '#1c8e40'; c.fillRect(162, 164, 36, 34);
      for (const [t, d, x, y] of [['ENGINE', 'OK', 66, 72], ['BRAKES', 'OK', 66, 150], ['TYRES', 'OK', 296, 72], ['GEARBOX', 'OK', 296, 150]]) { yazi(c, t, x, y, 15, '#9aa4b0'); yazi(c, d, x, y + 24, 22, '#23c552'); } yazi(c, 'OIL 98°C', 78, 238, 17, '#e8ecf0'); yazi(c, 'WATER 88°C', 282, 238, 17, '#e8ecf0'); });
    const hiz = ekr(.2185, () => {}), HA = k => (-135 + Math.min(340, k) / 340 * 270) * Math.PI / 180, hizCiz = k => hiz.userData.yenile((c, w, h) => { zemin(c, w, h); const x = w / 2 + 8, y = 138, r = 118; // sağ: hız göstergesi
      c.strokeStyle = '#59616c'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, HA(0) - Math.PI / 2, HA(340) - Math.PI / 2); c.stroke(); for (let i = 0; i <= 340; i += 20) { const a = HA(i), b = i % 40 === 0; c.strokeStyle = '#eef2f6'; c.lineWidth = b ? 4 : 2; c.beginPath(); c.moveTo(x + Math.sin(a) * r, y - Math.cos(a) * r); c.lineTo(x + Math.sin(a) * (r - (b ? 15 : 9)), y - Math.cos(a) * (r - (b ? 15 : 9))); c.stroke(); if (b) yazi(c, String(i), x + Math.sin(a) * 86, y - Math.cos(a) * 86, 19, '#eef2f6'); }
      const a = HA(k); c.strokeStyle = '#ff2418'; c.lineWidth = 6; c.beginPath(); c.moveTo(x + Math.sin(a) * 52, y - Math.cos(a) * 52); c.lineTo(x + Math.sin(a) * 112, y - Math.cos(a) * 112); c.stroke(); yazi(c, String(k), x, y - 4, 50, '#fff'); yazi(c, 'km/h', x, y + 32, 18, '#aeb6c0'); });
    let sk = -1, sv = null; return { grup, sim, r: .185, guncelle(v) {
      const d = Math.min(9.6, v.devir * 9 / 8), k = Math.round(v.kmh), l = Math.max(0, Math.min(5, Math.floor((d - 6.5) / .4))); ibre.rotation.z = DEVIR(d); if (k !== sk) hizCiz(sk = k); if (l !== yanan) ledCiz(yanan = l);
      if (v.vites !== sv) { sv = v.vites; vit.userData.yenile((c, w, h) => { c.clearRect(0, 0, w, h); yazi(c, sv < 0 ? 'R' : String(sv), w / 2, h / 2 + 5, 98, '#fff'); }); } } };
  },
};
