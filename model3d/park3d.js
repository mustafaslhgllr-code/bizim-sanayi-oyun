// Park oyununun 3D sahnesi: üç bölüm (otopark, çarşı caddesi, sanayi sokağı). Oyun mantığı park.js'tedir; burası sadece okur ve çizer. surus3d.js kullanır.
// Park etmiş arabalar model3d/parkli/ içindeki hafif kopyalardır (bulut/parkli-uret.js gerçek modellerden üretir).
import * as THREE from './three.module.js';

const acik = new Map(), coz = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
const yukle = m => { if (!acik.has(m)) { const is = import(`./parkli/${m}.js?v=1`).then(q => { const o = q.default; return { n: o.n, mn: o.mn, sz: o.sz, p: new Uint16Array(coz(o.p)), y: new Int8Array(coz(o.y)), r: new Uint8Array(coz(o.r)), i: new Uint16Array(coz(o.i)) }; }); is.catch(() => acik.delete(m)); acik.set(m, is); } return acik.get(m); };
let kaporta = null;
export async function parkliAraba(m, renk) {
  const o = await yukle(m), g = new THREE.BufferGeometry(), P = new Float32Array(o.n * 3), C = new Float32Array(o.n * 3), G = new Float32Array(o.n), b = new THREE.Color(renk), bo = [b.r, b.g, b.b];
  for (let i = 0; i < o.n; i++) { const k = o.r[i * 5 + 3] / 255 * 1.2; for (let j = 0; j < 3; j++) { P[i * 3 + j] = o.mn[j] + o.p[i * 3 + j] / 65535 * o.sz[j]; C[i * 3 + j] = Math.pow(o.r[i * 5 + j] / 255, 2.2) + k * bo[j]; } G[i] = o.r[i * 5 + 4] / 255; }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(o.y, 3, true)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('mat', new THREE.BufferAttribute(G, 1)); g.setIndex(new THREE.BufferAttribute(o.i, 1));
  if (!kaporta) { kaporta = new THREE.MeshStandardMaterial({ vertexColors: true, side: 2, metalness: .15 }); kaporta.onBeforeCompile = h => { h.vertexShader = h.vertexShader.replace('void main() {', 'attribute float mat; varying float vMat;\nvoid main() { vMat = mat;'); h.fragmentShader = h.fragmentShader.replace('void main() {', 'varying float vMat;\nvoid main() {').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vMat;'); }; }
  const e = new THREE.Mesh(g, kaporta), kutu = new THREE.Box3().setFromBufferAttribute(g.attributes.position); e.userData.kutu = kutu; return e;
}

// ---- sahneler ----
const PRK_AD = { 1: ['EGZOZCU', 'OTO DÖŞEME', 'ROT BALANS'], 2: ['BERBER', 'NALBUR', 'TEKEL', 'KIRTASİYE'], 3: [] };
// Dükkân cephesi: tabela, kepenk ya da vitrin, üst kat pencereleri
const cephe = (doku, ras, ad, renk, yazi, isik, tur, boy) => doku(512, 384, (g, w, h) => { g.fillStyle = ['#a3988c', '#8f9aa6', '#b08f78', '#9aa38c'][Math.floor(ras() * 4)]; g.fillRect(0, 0, w, h); for (let k = 0; k < 260; k++) { g.fillStyle = `rgba(0,0,0,${ras() * .06})`; g.fillRect(ras() * w, ras() * h, 30 * ras(), 40 * ras()); }
  for (let k = 0; k < 4; k++) { g.fillStyle = '#2c2f3c'; g.fillRect(28 + k * 120, 34, 92, 66); g.fillStyle = ras() < .6 ? '#39405c' : '#ffd890'; g.fillRect(34 + k * 120, 40, 38, 54); g.fillRect(76 + k * 120, 40, 38, 54); }
  g.fillStyle = renk; g.fillRect(14, 122, w - 28, 60); if (!isik) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(14, 122, w - 28, 60); } g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.strokeRect(18, 126, w - 36, 52); g.fillStyle = isik ? yazi : '#c8c8c8'; g.font = '900 42px "Segoe UI", Arial'; g.textAlign = 'center'; g.fillText(ad, w / 2, 167, w - 50);
  if (isik) { g.fillStyle = '#ffe2a0'; g.fillRect(40, 200, 300, h - 200); g.fillStyle = 'rgba(120,70,20,.35)'; for (let x = 60; x < 320; x += 44) g.fillRect(x, 250 + ras() * 40, 30, h); g.strokeStyle = '#24273a'; g.lineWidth = 7; g.strokeRect(40, 200, 150, h); g.strokeRect(190, 200, 150, h); }
  else { g.fillStyle = '#5d6473'; g.fillRect(40, 200, 300, h - 200); for (let y = 204; y < h; y += 11) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(40, y, 300, 3); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(40, y + 4, 300, 2); } }
  g.fillStyle = '#3a3240'; g.fillRect(372, 212, 100, h); g.fillStyle = isik ? '#ffd890' : '#39405c'; g.fillRect(384, 226, 76, 70); });

function bolumKur(D, A, B, d) {
  const { doku, birlestir, serit, ras, isik } = A, G = new THREE.Group(), dur = (g, m, golge) => { const e = new THREE.Mesh(g, m); e.matrixAutoUpdate = false; e.castShadow = !!golge; e.receiveShadow = true; G.add(e); return e; }, no = B.no;
  const T = [], K = [], AM = [], HV = [], PR = [], kutu = (L, x0, y0, x1, y1, a, b, c) => L.push([new THREE.BoxGeometry(x1 - x0, b - a, y1 - y0), c, (x0 + x1) / 2, (a + b) / 2, (y0 + y1) / 2]), sil = (r, h, x, y, z, c, r2 = r) => T.push([new THREE.CylinderGeometry(r, r2, h, 18), c, x, y, z]);
  const lambert = (x = {}) => new THREE.MeshLambertMaterial({ vertexColors: true, ...x });
  // zemin
  const benek = (c, tas) => doku(512, 512, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); if (tas) for (let y = 0; y < 16; y++) for (let x = -1; x < 16; x++) { g.fillStyle = `rgba(${ras() < .5 ? '255,255,255' : '0,0,0'},${ras() * .13})`; g.fillRect(x * 32 + (y % 2) * 16 + 1.5, y * 32 + 1.5, 29, 29); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 2.4; g.strokeRect(x * 32 + (y % 2) * 16, y * 32, 32, 32); } for (let i = 0; i < 12000; i++) { g.fillStyle = `rgba(${ras() < .5 ? '255,255,255' : '0,0,0'},${ras() * .12})`; g.fillRect(ras() * w, ras() * h, 1.6, 1.6); } if (!tas) for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(10,10,16,.05)'; g.beginPath(); g.ellipse(ras() * w, ras() * h, 20 + ras() * 40, 12 + ras() * 24, ras() * 3, 0, 7); g.fill(); } }, tas ? 11 : 8, tas ? 5.5 : 4.5);
  dur(new THREE.PlaneGeometry(34, 17).rotateX(-Math.PI / 2).translate(14, 0, 5.5), new THREE.MeshLambertMaterial({ map: benek(no === 3 ? '#6d6a70' : '#5b5d68', no === 3) })); dur(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2).translate(14, -.05, 5), new THREE.MeshLambertMaterial({ color: '#3a3b44' }));
  // çizgiler
  const cz = B.cizgi.map(l => serit(l[0], l[1], l[2], l[3], .12, '#f1efe4', .012));
  if (no === 2) for (let x = 0; x < 28; x += 3.5) cz.push(serit(x, 2.65, x + 1.5, 2.65, .12, '#c9c7bc', .012)); if (no === 1) for (const x of [7.4, 20.6]) cz.push(serit(x - 1.3, 3.3, x + .5, 3.3, .2, '#b9b8b2', .012), serit(x + .1, 2.9, x + 1.1, 3.3, .18, '#b9b8b2', .012), serit(x + .1, 3.7, x + 1.1, 3.3, .18, '#b9b8b2', .012));
  if (no === 3) for (let x = 12.65; x < 15.35; x += .3) cz.push(serit(x, 5.88, x + .16, 5.88, .16, '#e6b422', .014));
  dur(birlestir(cz), lambert({ polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  // karşı kaldırım ve dükkânlar
  const kal = (y0, y1, yol) => { kutu(T, -1, y0, 29, y1, 0, .15, '#8d8c94'); const b = yol > 0 ? y1 : y0; for (let x = -1; x < 29; x += 1) kutu(T, x, b - (yol > 0 ? .2 : 0), x + .98, b + (yol > 0 ? 0 : .2), 0, .162, x % 2 ? '#e8c22e' : '#33353d'); for (let x = 0; x < 28; x += 1.5) kutu(T, x, y0 + .02, x + .03, y1 - .22, .15, .155, '#6e6d76'); };
  const dukkan = (x0, x1, y, yon, ad, c, yc, isikli, tente, boy = 5.2) => { const w = x1 - x0, xm = (x0 + x1) / 2, t = cephe(doku, ras, ad, c, yc, isikli); dur(new THREE.PlaneGeometry(w, boy).rotateY(yon > 0 ? 0 : Math.PI).translate(xm, boy / 2 + .1, y), new THREE.MeshLambertMaterial({ map: t, emissive: '#fff', emissiveMap: t, emissiveIntensity: isikli ? .34 : .14 })); kutu(T, x0, yon > 0 ? y - 3 : y, x1, yon > 0 ? y + .12 : y + 3, boy + .1, boy + .4, '#5a565c');
    if (tente) { const n = Math.round(w - 1); for (let i = 0; i < n; i++) T.push([new THREE.BoxGeometry((w - 1) / n, .05, 1), i % 2 ? '#e9e6dc' : c, x0 + .5 + (i + .5) * (w - 1) / n, 2.62, y + yon * .45, 0, yon * .32]); } if (isikli) HV.push([new THREE.PlaneGeometry(7, 5).rotateX(-Math.PI / 2), '#ffdca8', xm - 1, .17, y + yon * 1.6]); };
  kal(-2, 0, 1); for (const [x0, x1, ad, c, yc, is, te] of PRK_DUKKAN[no]) dukkan(x0, x1, -2, 1, ad, c, yc, is, te);
  // yan duvarlar: sokağın iki ucu
  const tugla = benek('#8a6a58', true); tugla.repeat.set(3, 1.6); for (const [x, ry] of [[0, Math.PI / 2], [28, -Math.PI / 2]]) dur(new THREE.PlaneGeometry(15.5, 4.4).rotateY(ry).translate(x, 2.2, 5.75), new THREE.MeshLambertMaterial({ map: tugla })); kutu(T, -1, -2, 0, 13.5, 4.4, 4.6, '#4f4a50'); kutu(T, 28, -2, 29, 13.5, 4.4, 4.6, '#4f4a50');
  // lamba direği: ayak (x, y), kolun yönü
  const lamba = (x, y, ky, guc = 1) => { sil(.07, 5.6, x, 2.8, y, '#30343f', .11); kutu(T, x - .05, Math.min(y, y + ky * 1.3), x + .05, Math.max(y, y + ky * 1.3), 5.5, 5.6, '#30343f'); kutu(AM, x - .3, y + ky * 1.3 - .16, x + .3, y + ky * 1.3 + .16, 5.42, 5.5, '#fff1c8'); PR.push(x, 5.35, y + ky * 1.3); HV.push([new THREE.PlaneGeometry(11, 11).rotateX(-Math.PI / 2), guc > .9 ? '#ffffff' : '#b0b0b0', x, .02, y + ky * 3.4]); };
  if (no === 1) { // otopark: arkada duvar, tekerlek takozları, projektörler
    kutu(T, 0, 11.5, 28, 11.9, 0, 1.9, '#b9a894'); kutu(T, 0, 11.44, 28, 11.96, 1.9, 2, '#6b625c'); kutu(T, 0, 11.47, 28, 11.5, .75, 1.05, '#e0a22a'); for (let x = 0; x < 28; x += 1) kutu(T, x, 11.46, x + .5, 11.5, .75, 1.05, '#23252d');
    for (let k = 0; k < 11; k++) { kutu(T, .75 + 2.5 * k, 11.02, 2.25 + 2.5 * k, 11.22, 0, .12, '#d9a81e'); } B.lamba.forEach(([x], i) => { lamba(x, -.7, 1, i ? .6 : 1); lamba(x + 1.25, 11.75, -1, i ? .6 : 1); });
    PRK_AD[1].concat(PRK_AD[2]).slice(0, 4).forEach((ad, i) => dukkan(-2 + i * 8, 6 + i * 8, 17, -1, ad, ['#8450b8', '#2f7fd6', '#c0392b', '#1f9a8a'][i], '#fff', i % 2, 0, 7));
    for (const [x, y] of [[.9, -1.25], [1.6, -1.1], [27.2, -1.2]]) for (let k = 0; k < 3; k++) T.push([new THREE.TorusGeometry(.26, .11, 8, 16).rotateX(Math.PI / 2), '#22232a', x, .27 + k * .21, y]); for (let x = 2.4; x < 27; x += 2.4) sil(.07, .75, x, .52, -.5, '#8a8f9b');
  }
  if (no === 2) { // çarşı caddesi: altta kaldırım, dükkânlar, ağaçlar
    kal(7.8, 12.6, -1); PRK_AD[2].forEach((ad, i) => dukkan(-1 + i * 7.5, 6.5 + i * 7.5, 12.6, -1, ad, ['#1f9a8a', '#f58a1f', '#c0392b', '#2f7fd6'][i], '#fff', i !== 1, i !== 1));
    B.lamba.forEach(([x], i) => { lamba(x, 9, -1, i ? .6 : 1); lamba(x, -.6, 1, .6); }); for (const x of [9.4, 18.6]) { kutu(T, x - .6, 9.35, x + .6, 10.55, .15, .3, '#4a4f5c'); sil(.12, 2, x, 1.2, 9.95, '#5b4632', .17); for (const [a, b, c, q] of [[0, 2.9, 0, 1.15], [.55, 2.5, .25, .8], [-.55, 2.6, -.2, .85]]) T.push([new THREE.IcosahedronGeometry(q, 1), '#3f7a3a', x + a, b, 9.95 + c]); }
    for (let x = 1.2; x < 27.5; x += 1.6) if (Math.abs(x - 5) > .7 && Math.abs(x - 14) > .7 && Math.abs(x - 23) > .7) sil(.06, .7, x, .5, 8.32, '#8a8f9b'); for (const x of [12.1, 25.6]) { kutu(T, x - .75, 9.9, x + .75, 10.3, .5, .57, '#8a5f3a'); kutu(T, x - .75, 10.28, x + .75, 10.34, .6, 1, '#8a5f3a'); for (const q of [-.6, .6]) kutu(T, x + q - .05, 9.92, x + q + .05, 10.3, .15, .5, '#3a3d45'); }
  }
  if (no === 3) { // sanayi sokağı: komşu dükkânlar, ortada bizim dükkânın açık kapısı ve içi
    for (const [x0, x1, ad, c, yc, is] of [[-1, 5.2, 'KAPORTA BOYA', '#8450b8', '#fff', 0], [5.2, 12.6, 'EGZOZCU', '#1f9a8a', '#fff', 1], [15.4, 21.8, 'ROT BALANS', '#f58a1f', '#1d1f26', 1], [21.8, 29, 'OTO DÖŞEME', '#2f7fd6', '#fff', 0]]) dukkan(x0, x1, 5.8, -1, ad, c, yc, is, 0);
    const ic = '#c9c3b6', al = '#b5382c'; kutu(K, 12.5, 5.8, 12.6, 11.5, .9, 3.2, ic); kutu(K, 15.4, 5.8, 15.5, 11.5, .9, 3.2, ic); kutu(K, 12.5, 11.4, 15.5, 11.5, .9, 3.2, ic); kutu(K, 12.5, 5.8, 12.6, 11.5, 0, .9, al); kutu(K, 15.4, 5.8, 15.5, 11.5, 0, .9, al); kutu(K, 12.5, 11.4, 15.5, 11.5, 0, .9, al); kutu(K, 12.5, 5.8, 15.5, 11.5, 3.2, 3.3, '#8d8a86'); kutu(K, 12.6, 5.8, 15.4, 11.4, .002, .01, '#a9a6a0');
    for (const x of [12.62, 15.36]) for (const y of [7, 9.3]) kutu(AM, x, y, x + .03, y + 1.3, 2.7, 2.8, '#f4f8ff'); for (const x of [12.6, 15.28]) for (let k = 0; k < 6; k++) kutu(K, x, 5.72, x + .12, 5.84, k * .3, k * .3 + .3, k % 2 ? '#e6b422' : '#1d1f26'); // kapı pervazı sarı siyah
    const ad = String((typeof S !== 'undefined' && S.name) || 'BİZİM SANAYİ').toLocaleUpperCase('tr-TR').slice(0, 22), t = doku(512, 340, (g, w, h) => { g.fillStyle = '#c9b18c'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b2447'; g.fillRect(16, 60, w - 32, 150); g.strokeStyle = '#ffc629'; g.lineWidth = 8; g.strokeRect(24, 68, w - 48, 134); g.fillStyle = '#ffc629'; g.font = '900 62px "Segoe UI", Arial'; g.textAlign = 'center'; g.fillText(ad, w / 2, 157, w - 80); g.fillStyle = '#8a7a64'; g.fillRect(0, h - 30, w, 30); });
    dur(new THREE.PlaneGeometry(2.8, 2.1).rotateY(Math.PI).translate(14, 4.25, 5.79), new THREE.MeshLambertMaterial({ map: t, emissive: '#fff', emissiveMap: t, emissiveIntensity: .4 }));
    HV.push([new THREE.PlaneGeometry(2.8, 6).rotateX(-Math.PI / 2), '#e8f0ff', 14, .03, 8.6]); lamba(9.2, -.7, 1); lamba(18.8, -.7, 1); lamba(27, -.7, 1, .6);
    for (const o of B.engel) { const { x, y } = o; if (o.tip === 'lastik') for (let k = 0; k < 3; k++) T.push([new THREE.TorusGeometry(.24, .11, 8, 16).rotateX(Math.PI / 2), '#22232a', x, .11 + k * .21, y]); else if (o.tip === 'varil') { sil(o.r, .9, x, .45, y, '#2f6fb0'); sil(o.r + .01, .05, x, .3, y, '#dfe6ee'); sil(o.r + .01, .05, x, .62, y, '#dfe6ee'); } else if (o.tip === 'koni') { kutu(T, x - .2, y - .2, x + .2, y + .2, .15, .19, '#d95f0e'); sil(.02, .5, x, .43, y, '#ff7a1c', .15); sil(.065, .1, x, .47, y, '#fff', .092); }
      else if (o.tip === 'kamyonet') { const x0 = x - o.hx, x1 = x + o.hx, y0 = y - o.hy, y1 = y + o.hy, c = '#3b6fa3'; kutu(T, x0, y0 + .08, x0 + 1.7, y1 - .08, .42, 1.15, c); kutu(T, x0 + .55, y0 + .16, x0 + 1.65, y1 - .16, 1.15, 1.85, '#1a2230'); kutu(T, x0 + .5, y0 + .14, x0 + 1.7, y1 - .14, 1.8, 1.9, c); kutu(T, x0 + 1.75, y0 + .04, x1, y1 - .04, .6, .72, '#2b2e37'); for (const [a, b] of [[y0 + .02, y0 + .1], [y1 - .1, y1 - .02]]) kutu(T, x0 + 1.75, a, x1, b, .72, 1.12, c); kutu(T, x1 - .08, y0 + .04, x1, y1 - .04, .72, 1.12, c); kutu(T, x1 - 1.1, y0 + .35, x1 - .3, y0 + 1.05, .72, 1.35, '#8a6a45');
        for (const q of [x0 + .75, x1 - .85]) for (const p of [y0 + .12, y1 - .12]) T.push([new THREE.CylinderGeometry(.34, .34, .22, 18).rotateX(Math.PI / 2), '#15161b', q, .34, p]); for (const p of [y0 + .4, y1 - .4]) { kutu(AM, x0 - .03, p - .14, x0, p + .14, .68, .84, '#fff2cc'); kutu(T, x1, p - .1, x1 + .02, p + .1, .75, .95, '#b01c14'); } } }
  }
  dur(birlestir(T), lambert(), true); if (K.length) dur(birlestir(K), lambert({ emissive: '#1c1b1a' })); if (AM.length) dur(birlestir(AM), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
  dur(birlestir(HV), new THREE.MeshBasicMaterial({ vertexColors: true, map: isik([[0, 'rgba(255,205,130,.42)'], [1, 'rgba(255,190,110,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(PR, 3)); G.add(new THREE.Points(pg, new THREE.PointsMaterial({ map: isik([[0, 'rgba(255,214,140,1)'], [.25, 'rgba(255,196,110,.45)'], [1, 'rgba(255,180,90,0)']]), size: 2.4, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })));
  // hedef kutusu: yerde parlayan yeşil alan, çerçeve, köşeler ve burnun bakacağı yönde ok
  const h = B.hedef, sk = d.sek, HG = new THREE.Group(), ust = { transparent: true, depthWrite: false, toneMapped: false, fog: false }, alan = new THREE.Mesh(new THREE.PlaneGeometry(2 * h.hl, 2 * h.hw).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#4dff88', opacity: .2, ...ust })), ck = [], ok = (a, b, c, e, w, y = .01) => ck.push(serit(a, b, c, e, w, '#fff', y));
  for (const y of [-1, 1]) for (let x = -sk.hl; x < sk.hl - .1; x += .52) ok(x, y * sk.hw, Math.min(sk.hl, x + .34), y * sk.hw, .07); for (const x of [-1, 1]) for (let y = -sk.hw; y < sk.hw - .1; y += .5) ok(x * sk.hl, y, x * sk.hl, Math.min(sk.hw, y + .32), .07);
  for (const a of [-1, 1]) for (const b of [-1, 1]) { ok(a * h.hl, b * h.hw, a * (h.hl - .7), b * h.hw, .13); ok(a * h.hl, b * h.hw, a * h.hl, b * (h.hw - .6), .13); } for (const q of [0, .4]) for (const b of [-1, 1]) ok(sk.hl - 1.1 + q, b * .42, sk.hl - .65 + q, 0, .1);
  const cer = new THREE.Mesh(birlestir(ck), new THREE.MeshBasicMaterial({ color: '#7dffaa', side: 2, ...ust })); HG.add(alan, cer); HG.position.set(h.x, .022, h.y); HG.rotation.y = -h.th; G.add(HG);
  return { G, no, alan, cer, araba: [], say: T.length };
}
// Üç bölümün sahnesi ve park etmiş arabaları (rakibin arabası da var). Bölüm sahneleri ilk gösterildiğinde kurulur.
export async function parkHazirla(D, A, d) {
  if (!D.park) { const G = new THREE.Group(); D.s.add(G); const N = 40 * 2 * 6, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage)); const kil = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: 2, depthWrite: false, transparent: true, toneMapped: false, fog: false })); kil.frustumCulled = false; kil.renderOrder = 2; G.add(kil); D.park = { G, kil, bolum: {}, simdi: null }; }
  const P = D.park; P.A = A; for (const k in P.bolum) P.G.remove(P.bolum[k].G), at(P.bolum[k].G); P.bolum = {}; P.simdi = null; // rakip, araba ölçüsü ya da dükkân adı değişmiş olabilir
  const hep = new Set(); for (let no = 1; no <= 3; no++) for (const o of prkBolum(no, d.r).engel) if (o.tip === 'araba') hep.add(o.mk); await Promise.all([...hep].map(yukle));
  const L = []; for (let no = 1; no <= 3; no++) for (const o of prkBolum(no, d.r).engel) if (o.tip === 'araba') L.push(parkliAraba(o.mk, deep(o.c)).then(e => { const b = e.userData.kutu, k = 2 * o.sek.hl / (b.max.z - b.min.z), q = new THREE.Group(); e.position.set(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); q.add(e); q.scale.setScalar(k); q.position.set(o.x, .01, o.y); q.rotation.y = Math.PI / 2 - o.a; e.castShadow = true; return { no, q }; }));
  P.arabalar = await Promise.all(L);
}
const at = g => g.traverse(e => { if (e.geometry) e.geometry.dispose(); if (e.material && e.material !== kaporta) { if (e.material.map) e.material.map.dispose(); e.material.dispose(); } });
const RK = ['#ff5a4a', '#ffc629', '#6fdc7a', '#dfe6f5'].map(c => new THREE.Color(c));
export function parkKare(D, d) {
  const P = D.park, no = d.bolum;
  if (!P.simdi || P.simdi.no !== no) { if (P.simdi) P.simdi.G.visible = false; const b = P.bolum[no] || (P.bolum[no] = bolumKur(D, P.A, d.B, d)); if (!b.G.parent) { P.arabalar.forEach(a => { if (a.no === no) b.G.add(a.q); }); P.G.add(b.G); } b.G.visible = true; P.simdi = b; D.R.shadowMap.needsUpdate = true; }
  const b = P.simdi, hz = d.faz === 'surus' && d.hazir, nb = hz ? .5 + .5 * Math.sin(performance.now() / 140) : 0; b.alan.material.opacity = hz ? .22 + .22 * nb : .2; b.cer.material.opacity = hz ? .6 + .4 * nb : .95;
  // kılavuz çizgileri (park.js'in hesabı): geride kırmızı, sarı, yeşil; ileride soluk beyaz
  const q = d.faz === 'surus' ? d.kil3 : null, pa = P.kil.geometry.attributes.position, ca = P.kil.geometry.attributes.color; let n = 0;
  if (q) { const w = .045, dik = (a, c, r) => { const L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 1e-4 || n > pa.count - 6) return; const nx = -(c[1] - a[1]) / L * w, ny = (c[0] - a[0]) / L * w; for (const [x, y] of [[a[0] + nx, a[1] + ny], [c[0] + nx, c[1] + ny], [c[0] - nx, c[1] - ny], [a[0] + nx, a[1] + ny], [c[0] - nx, c[1] - ny], [a[0] - nx, a[1] - ny]]) { pa.setXYZ(n, x, .035, y); ca.setXYZ(n++, r.r, r.g, r.b); } }, son = [];
    for (const K of [q.L, q.R]) { let p = K[0]; for (let i = 1; i <= Math.ceil(q.m); i++) { const f = Math.min(1, q.m - i + 1), c = K[i - 1], e = [c[0] + (K[i][0] - c[0]) * f, c[1] + (K[i][1] - c[1]) * f], u = i * q.boy / q.n; dik(p, e, RK[!q.geri ? 3 : u <= .5 ? 0 : u <= 1.5 ? 1 : 2]); p = e; } son.push(p); }
    if (q.geri) dik(son[0], son[1], RK[q.m < q.n ? 0 : 3]); P.kil.material.opacity = q.geri ? 1 : .35; }
  pa.needsUpdate = ca.needsUpdate = true; P.kil.geometry.setDrawRange(0, n);
}
