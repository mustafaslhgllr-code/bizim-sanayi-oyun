// Drift ve park oyunlarının araç içi 3D görüntüsü (park sahneleri park3d.js'te). Oyun mantığı drift.js ve park.js'tedir; burası sadece okur ve çizer.
// hazirla(car, sek) sahneyi bir kez kurar, arabayı yükler; bagla(kutu, w, h, dpr) tuvali katmana koyar; ciz(d, dt) bir kare çizer; birak() tuvali çıkarır.
// Oyun noktası (x, y metre, th) -> sahne (x, z). Performans: durağan her şey birleşik tek ağlar, gölge haritası bir kez, aynalar sırayla (karede en çok bir tane).
import * as THREE from './three.module.js';
import { studio } from './araba.js?v=71';
import { prepCar, paintCar, layerCar } from './modeller.js?v=85';
import { parkHazirla, parkKare } from './park3d.js?v=1';
globalThis.GERCEK = 1; // gövde boyası şerit değerlerini de tanısın (stüdyo ile aynı)

const V3 = THREE.Vector3, sik = (v, a, b) => Math.max(a, Math.min(b, v));
let tohum = 7; const ras = () => (tohum = (tohum * 16807) % 2147483647) / 2147483647;
const doku = (w, h, fn, tx = 1, ty = 1) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(tx, ty); t.anisotropy = 4; return t; };
// Parçaları tek ağda birleştirir: [geometri, renk, x, y, z, ry, rx]
function birlestir(L) {
  const P = [], N = [], U = [], C = [], c = new THREE.Color(), o = new THREE.Object3D();
  for (const [g0, renk, x = 0, y = 0, z = 0, ry = 0, rx = 0] of L) { const g = g0.index ? g0.toNonIndexed() : g0.clone(); o.position.set(x, y, z); o.rotation.set(rx, ry, 0, 'YXZ'); o.updateMatrix(); g.applyMatrix4(o.matrix); c.set(renk || '#fff'); const n = g.attributes.position.count;
    for (const [d, k] of [[P, 'position'], [N, 'normal'], [U, 'uv']]) { const a = g.attributes[k].array; for (let i = 0; i < a.length; i++) d.push(a[i]); } for (let i = 0; i < n; i++) C.push(c.r, c.g, c.b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g;
}
const serit = (x0, y0, x1, y1, en, renk, yy = .015) => [new THREE.PlaneGeometry(Math.hypot(x1 - x0, y1 - y0), en).rotateX(-Math.PI / 2), renk, (x0 + x1) / 2, yy, (y0 + y1) / 2, -Math.atan2(y1 - y0, x1 - x0)];

const isik = c => doku(128, 128, g => { const f = g.createRadialGradient(64, 64, 0, 64, 64, 64); c.forEach(([a, q]) => f.addColorStop(a, q)); g.fillStyle = f; g.fillRect(0, 0, 128, 128); });
const arac = { THREE, doku, birlestir, serit, ras, isik };

let D = null; // kurulu sahne
function kur() { // iki oyunun ortak temeli: çizici, gök, ışık, far, duman, aynalar
  const R = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.25; R.shadowMap.enabled = true; R.shadowMap.autoUpdate = false; R.localClippingEnabled = true; R.info.autoReset = false;
  const s = new THREE.Scene(); s.environment = studio(R); s.environmentIntensity = .6; s.fog = new THREE.Fog('#4a4468', 35, 135);
  const gok = new THREE.Mesh(new THREE.SphereGeometry(300, 24, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, toneMapped: false, map: doku(32, 512, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); [[0, '#0d1433'], [.3, '#27295c'], [.42, '#6d4a80'], [.475, '#d9786b'], [.5, '#ffb469'], [.52, '#4a4468'], [1, '#2a2a40']].forEach(([a, c]) => f.addColorStop(a, c)); g.fillStyle = f; g.fillRect(0, 0, w, h); }) })); s.add(gok);
  s.add(new THREE.HemisphereLight('#a4aee6', '#574a40', 2.3)); const ay = new THREE.DirectionalLight('#ffd2a0', 2.4); ay.castShadow = true; ay.shadow.mapSize.set(2048, 2048); s.add(ay, ay.target);
  // lastik izi: halka biçimli dörtgen kuyruğu
  const IZN = 1400, ig = new THREE.BufferGeometry(), ip = new THREE.BufferAttribute(new Float32Array(IZN * 18), 3); ip.setUsage(THREE.DynamicDrawUsage); ig.setAttribute('position', ip); const iz = new THREE.Mesh(ig, new THREE.MeshBasicMaterial({ color: '#17171c', transparent: true, opacity: .5, depthWrite: false, side: 2, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); iz.frustumCulled = false; s.add(iz);
  // duman
  const DN = 110, dg = new THREE.BufferGeometry(), dp = new THREE.BufferAttribute(new Float32Array(DN * 3), 3), da = new THREE.BufferAttribute(new Float32Array(DN * 2), 2); dg.setAttribute('position', dp); dg.setAttribute('ek', da);
  const dm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { olcek: { value: 400 } }, vertexShader: 'attribute vec2 ek; uniform float olcek; varying float a; void main() { vec4 p = modelViewMatrix * vec4(position, 1.); a = ek.y * smoothstep(1., 6., -p.z); gl_Position = projectionMatrix * p; gl_PointSize = min(420., ek.x * olcek / max(.3, -p.z)); }', fragmentShader: 'varying float a; void main() { float r = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(.74, .73, .8, a * smoothstep(1., .15, r)); }' }), duman = new THREE.Points(dg, dm); duman.frustumCulled = false; s.add(duman);
  // far
  const far = new THREE.SpotLight('#fff0c8', 260, 36, .5, .75, 1.35); s.add(far, far.target);
  // aynalar: küçük dokulara çekilir, ters çevrilip ekrana konur
  const RT = (w, h) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 0 }), us = new THREE.Scene(), uk = new THREE.OrthographicCamera(0, 1, 1, 0, -1, 1), ayna = { dikiz: RT(420, 116), sol: RT(168, 104), sag: RT(168, 104), arka: RT(400, 238) };
  for (const k in ayna) { const g = new THREE.PlaneGeometry(1, 1), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, 1 - u.getX(i)); const e = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: ayna[k].texture, depthTest: false, depthWrite: false, fog: false })); us.add(e); ayna[k].kare = e; }
  const cam = new THREE.PerspectiveCamera(62, 2, .1, 400), kucuk = new THREE.PerspectiveCamera(20, 2, .1, 400);
  D = { R, s, el: R.domElement, cam, kucuk, us, uk, ayna, far, gok, ay, drift: null, park: null, tur: '', M4: new THREE.Matrix4(), halka: null, koni: null, iz, ip, izi: 0, IZN, duman, dp, da, dm, DN, araba: null, anahtar: '', duz: new THREE.Plane(new V3(1, 0, 0), 0), W: 0, H: 0, dpr: 0, kap: 1, sira: 0, kayma: 0, seviye: 0, olc: { n: 0, a: 0 }, kayip: false, yer: null };
  R.shadowMap.needsUpdate = true; D.el.addEventListener('webglcontextlost', e => { e.preventDefault(); if (D && D.el === e.target) D.kayip = true; });
}
function driftKur() {
  const W = DRF.W, H = DRF.H, s = new THREE.Group(); D.s.add(s);
  const durgun = (g, m, golge) => { const e = new THREE.Mesh(g, m); e.matrixAutoUpdate = false; e.castShadow = !!golge; e.receiveShadow = true; s.add(e); return e; }, L = (x = {}) => new THREE.MeshLambertMaterial({ vertexColors: true, ...x });
  // yer
  durgun(new THREE.PlaneGeometry(W, H).rotateX(-Math.PI / 2).translate(W / 2, 0, H / 2), new THREE.MeshLambertMaterial({ map: doku(512, 512, (g, w, h) => { g.fillStyle = '#5b5d68'; g.fillRect(0, 0, w, h); for (let i = 0; i < 14000; i++) { g.fillStyle = `rgba(${ras() < .5 ? '255,255,255' : '0,0,0'},${ras() * .13})`; g.fillRect(ras() * w, ras() * h, 1.6, 1.6); } }, 22, 14) }));
  durgun(new THREE.PlaneGeometry(500, 500).rotateX(-Math.PI / 2).translate(W / 2, -.04, H / 2), new THREE.MeshLambertMaterial({ color: '#3d4a3c' }));
  const cz = []; for (let x = 8; x <= W - 8; x += 2.7) cz.push(serit(x, 2.5, x, 7.4, .12, '#efece0'), serit(x, H - 2.5, x, H - 7.4, .12, '#efece0'));
  for (let i = 0; i < 90; i += 2) { const a = i / 45 * Math.PI, b = (i + 1) / 45 * Math.PI; cz.push(serit(W / 2 + 31 * Math.cos(a), H / 2 + 19 * Math.sin(a), W / 2 + 31 * Math.cos(b), H / 2 + 19 * Math.sin(b), .2, '#ffc629')); }
  durgun(birlestir(cz), L({ polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  // lastik bariyer (3 kat, beyaz bantlı)
  const n = []; for (let x = 1.1; x < W; x += 1.05) n.push([x, 1.1], [x, H - 1.1]); for (let y = 2.1; y < H - 1.5; y += 1.05) n.push([1.1, y], [W - 1.1, y]);
  const tor = new THREE.TorusGeometry(.36, .18, 6, 12).rotateX(Math.PI / 2), M4 = new THREE.Matrix4(), rk = new THREE.Color(), bar = new THREE.InstancedMesh(tor, new THREE.MeshLambertMaterial({ color: '#fff' }), n.length * 3); let bi = 0;
  n.forEach(([x, y], i) => { for (let k = 0; k < 3; k++) { M4.makeTranslation(x, .18 + k * .34, y); bar.setMatrixAt(bi, M4); bar.setColorAt(bi++, rk.set(k === 1 && i % 16 < 8 ? '#e6e3da' : '#24252c')); } }); bar.castShadow = false; s.add(bar);
  // dükkânlar: 8 cephe, her cephe tek ağ
  const AD = ['OTO ELEKTRİK', 'KAPORTA BOYA', 'LASTİKÇİ', 'EGZOZCU', 'OTO CAM', 'DÖŞEME', 'ROT BALANS', 'YEDEK PARÇA'], RN = ['#c8483a', '#2f6fc2', '#e0a22a', '#3a8f5a', '#8a4fb0', '#d9703a'], yuz = [...Array(8)].map(() => []), govde = [];
  const bina = (i, x, z, ry) => { const c = Math.cos(ry), q = Math.sin(ry); yuz[i % 8].push([new THREE.PlaneGeometry(10.2, 7.5), '#fff', x + q * 3.5, 3.75, z + c * 3.5, ry]); govde.push([new THREE.BoxGeometry(10.2, .35, 7.3), '#5a565c', x, 7.6, z, ry]); };
  for (let i = 0; i < 11; i++) { bina(i, 4 + i * 10.2, -8, 0); bina(i + 3, 4 + i * 10.2, H + 8, Math.PI); } for (let i = 0; i < 7; i++) { bina(i + 1, W + 8, 4.4 + i * 10.2, -Math.PI / 2); bina(i + 5, -8, 4.4 + i * 10.2, Math.PI / 2); }
  yuz.forEach((Y, i) => { const t = doku(512, 384, (g, w, h) => { g.fillStyle = ['#a3988c', '#8f9aa6', '#b08f78', '#9aa38c'][i % 4]; g.fillRect(0, 0, w, h); for (let k = 0; k < 300; k++) { g.fillStyle = `rgba(0,0,0,${ras() * .06})`; g.fillRect(ras() * w, ras() * h, 30 * ras(), 40 * ras()); }
    for (let k = 0; k < 4; k++) { g.fillStyle = '#2c2f3c'; g.fillRect(28 + k * 120, 34, 92, 66); g.fillStyle = (i * 3 + k) % 3 ? '#39405c' : '#ffd890'; g.fillRect(34 + k * 120, 40, 38, 54); g.fillRect(76 + k * 120, 40, 38, 54); }
    g.fillStyle = RN[i % 6]; g.fillRect(14, 122, w - 28, 58); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 3; g.strokeRect(18, 126, w - 36, 50); g.fillStyle = '#fff'; g.font = '900 40px "Segoe UI", Arial'; g.textAlign = 'center'; g.fillText(AD[i], w / 2, 166, w - 50);
    g.fillStyle = '#5d6473'; g.fillRect(40, 196, 270, h - 196); for (let y = 200; y < h; y += 11) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(40, y, 270, 3); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(40, y + 4, 270, 2); } g.fillStyle = i % 2 ? '#ffe2a0' : '#30354a'; g.fillRect(340, 206, 130, 110); g.strokeStyle = '#24273a'; g.lineWidth = 6; g.strokeRect(340, 206, 130, 110); });
    durgun(birlestir(Y), new THREE.MeshLambertMaterial({ map: t, emissive: '#fff', emissiveMap: t, emissiveIntensity: .2 })); });
  // sokak lambaları: direk, ampul, parıltı, yerdeki ışık
  const amp = [], hav = [], par = [];
  const lamba = (x, z, kx, kz) => { const a = Math.atan2(kx, kz), lx = x + kx * 1.6, lz = z + kz * 1.6; govde.push([new THREE.CylinderGeometry(.07, .11, 7, 7), '#30343f', x, 3.5, z], [new THREE.BoxGeometry(.09, .09, 1.6), '#30343f', x + kx * .8, 6.95, z + kz * .8, a]); amp.push([new THREE.BoxGeometry(.35, .1, .6), '#fff1c8', lx, 6.86, lz, a]); par.push(lx, 6.8, lz); hav.push([new THREE.PlaneGeometry(15, 15).rotateX(-Math.PI / 2), '#fff', lx + kx * 2.5, .03, lz + kz * 2.5]); };
  for (let x = 12; x < W; x += 21) { lamba(x, -.6, 0, 1); lamba(x, H + .6, 0, -1); } for (let y = 14; y < H; y += 21) { lamba(W + .6, y, -1, 0); lamba(-.6, y, 1, 0); }
  durgun(birlestir(govde), L(), false); durgun(birlestir(amp), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
  durgun(birlestir(hav), new THREE.MeshBasicMaterial({ map: isik([[0, 'rgba(255,205,130,.4)'], [1, 'rgba(255,190,110,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(par, 3)); s.add(new THREE.Points(pg, new THREE.PointsMaterial({ map: isik([[0, 'rgba(255,214,140,1)'], [.25, 'rgba(255,196,110,.45)'], [1, 'rgba(255,180,90,0)']]), size: 3.2, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })));
  // variller, yakın geçiş halkaları, koniler
  const sl = (r, h, y, c, r2 = r) => [new THREE.CylinderGeometry(r, r2, h, 20), c, 0, y, 0], vg = birlestir([sl(.62, 1.7, .85, '#c8402e'), sl(.635, .2, .45, '#efe9da'), sl(.635, .2, 1.25, '#efe9da')]), var3 = new THREE.InstancedMesh(vg, L(), DRF_VARIL.length); var3.castShadow = true; DRF_VARIL.forEach(([x, y], i) => var3.setMatrixAt(i, M4.makeTranslation(x, 0, y))); s.add(var3);
  const hg = birlestir([...Array(18)].map((_, i) => { const a = i / 9 * Math.PI, b = a + .19; return serit(4.6 * Math.cos(a), 4.6 * Math.sin(a), 4.6 * Math.cos(b), 4.6 * Math.sin(b), .16, '#fff', 0); })), halka = DRF_VARIL.map(([x, y]) => { const e = new THREE.Mesh(hg, new THREE.MeshBasicMaterial({ color: '#6fdc7a', polygonOffset: true, polygonOffsetFactor: -3 })); e.position.set(x, .02, y); s.add(e); return e; });
  const kg = birlestir([[new THREE.BoxGeometry(.62, .06, .62), '#d95f0e', 0, .03, 0], sl(.02, .85, .47, '#ff7a1c', .24), sl(.1, .17, .56, '#ffffff', .148)]), koni = new THREE.InstancedMesh(kg, L(), DRF_KONI.length); koni.frustumCulled = false; s.add(koni);
  Object.assign(D, { drift: s, halka, koni });
}
function sok(o) { o.traverse(e => { if (e.geometry) e.geometry.dispose(); for (const m of [].concat(e.material || [])) { for (const k in m) if (m[k] && m[k].isTexture && k !== 'envMap') m[k].dispose(); m.dispose(); } }); }

// Kaputun bittiği yer (önden, boyun oranı; modellerin orta kesitinden ölçüldü). İçeriden bakarken araba buradan kesilir, arkasını torpido üstü örter: kaputun içi ve kesik ucu görünmez.
const KAPUT = { broadway: .232, vosvos: .332, disko: .332, murat: .27, r12: .277, clio: .26, i20: .21, leon: .251, audi: .243, merco: .267, bmw: .268, f458: .228, bugatti: .176, g63: .267, amggt: .384, mclaren: .21, lambo: .141 };
// a: gövde (tabanı 0'da, ortalı, burnu +z). Kesitin üst çizgisi kaputun eğrisini verir; torpido üstü o eğriden başlayıp sürücünün arkasına uzanır.
function torpido(a, sz, zk) {
  const N = 64, ust = new Float32Array(N + 1), P = [], X = i => (i / N - .5) * sz.x, A = new V3(), B = new V3(), C = new V3(), u = [A, B, C]; a.updateMatrixWorld(true);
  a.traverse(e => { if (!e.isMesh || [].concat(e.material)[0].transparent) return; const p = e.geometry.attributes.position, I = e.geometry.index, n = I ? I.count : p.count;
    for (let i = 0; i < n; i += 3) { for (let j = 0; j < 3; j++) u[j].fromBufferAttribute(p, I ? I.getX(i + j) : i + j).applyMatrix4(e.matrixWorld); if ((A.z > zk) === (B.z > zk) && (B.z > zk) === (C.z > zk)) continue; P.length = 0;
      for (let j = 0; j < 3; j++) { const q = u[j], w = u[(j + 1) % 3]; if ((q.z > zk) !== (w.z > zk)) { const t = (zk - q.z) / (w.z - q.z); P.push(q.x + (w.x - q.x) * t, q.y + (w.y - q.y) * t); } }
      let [x0, y0, x1, y1] = P; if (x0 > x1) [x0, y0, x1, y1] = [x1, y1, x0, y0]; for (let k = Math.max(0, Math.ceil((x0 / sz.x + .5) * N)); k <= Math.min(N, Math.floor((x1 / sz.x + .5) * N)); k++) ust[k] = Math.max(ust[k], x1 > x0 ? y0 + (y1 - y0) * (X(k) - x0) / (x1 - x0) : Math.max(y0, y1)); } });
  const sinir = Math.max(...ust) * .6; let s0 = 0, s1 = N; while (s0 < N / 2 && ust[s0] < sinir) s0++; while (s1 > N / 2 && ust[s1] < sinir) s1--; const cik = (i, y) => ust[i] > Math.max(ust[i + y * 3], ust[i + y * 6]) + .03; for (let t = 0; t < 8; t++) { if (cik(s0, 1)) s0++; if (cik(s1, -1)) s1--; } // dıştaki ayna ayağı, çamurluk çıkıntısı
  const y = []; for (let i = s0; i <= s1; i++) y.push(Math.max(ust[i], ust[Math.max(s0, i - 1)], ust[Math.min(s1, i + 1)])); const M = y.length; if (M < 8) return null; const zar = y.map((q, i) => { let m = q; for (let a = 0; a < i; a++) for (let b = i + 1; b < M; b++) m = Math.max(m, y[a] + (y[b] - y[a]) * (i - a) / (b - a)); return Math.min(m, q + .06); }); zar.forEach((q, i) => { y[i] = q; }); const orta = y[M >> 1]; // çizgi aralığı, ızgara boşluğu ve çukurlar kapanır
  const nok = [], renk = [], ind = [], halka = [[0, 0, '#0c0d12'], [.05, .15, '#262934'], [.4, 1, '#1b1d26'], [3, 1, '#15161e']].map(([d, k, c]) => [d, k, new THREE.Color(c)]);
  for (const [d, k, c] of halka) for (let i = 0; i < M; i++) { const h = Math.min(orta, y[i] + .05); nok.push(X(s0 + i), y[i] + .004 + (h - y[i]) * k, zk - d); renk.push(c.r, c.g, c.b); }
  for (let j = 0; j < halka.length - 1; j++) for (let i = 0; i < M - 1; i++) { const q = j * M + i; ind.push(q, q + 1, q + M, q + 1, q + M + 1, q + M); }
  const t = nok.length / 3; for (let j = 0; j < halka.length; j++) for (const i of [0, M - 1]) { const q = (j * M + i) * 3; nok.push(nok[q], 0, nok[q + 2]); renk.push(.008, .009, .013); } // kapı içi
  for (let j = 0; j < halka.length - 1; j++) for (const [b, i] of [[0, 0], [1, M - 1]]) { const q = j * M + i, w = t + j * 2 + b; ind.push(q, q + M, w, q + M, w + 2, w); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(nok, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(renk, 3)); g.setIndex(ind); return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: 2, toneMapped: false, fog: false }));
}

let istek = 0; // üst üste yarış açılırsa yalnız son istenen araba sahneye girer
export async function hazirla(car, sek, tur = 'drift', d) {
  const no = ++istek;
  if (D && D.kayip) { D.R.dispose(); D = null; }
  if (!D) kur();
  const alan = tur === 'park' ? parkHazirla(D, arac, d) : D.drift || driftKur(); // park etmiş arabalar kendi arabayla birlikte yüklenir
  const M = MODELS[car.m], key = M.img, renk = deep(car.c || M.c), anahtar = [key, renk, car.stripe || 0].join(); if (D.anahtar === anahtar) { await alan; return; }
  if (D.araba) { D.s.remove(D.araba.G); if (D.araba.ic) D.araba.ic.birak(); sok(D.araba.G); D.araba = null; D.anahtar = ''; }
  let a; if (key === 'f458') { a = await (await import('./studyo.js?v=85')).ferrari(); paintCar(a, renk); } else { a = await prepCar(key, true); paintCar(a, renk); }
  if (no !== istek || !D) { sok(a); return; }
  const U = a.userData.U; Object.assign(U, { uK: { value: car.stripe ? 1 : 0 }, uSC: { value: new THREE.Color(STRIPES[car.stripe || 0] || '#fff') }, uA: { value: null }, uB: { value: null }, uWv: { value: new THREE.Vector2(1, 1) } }); layerCar(a)(renk, 'asil', !!car.stripe);
  const b = new THREE.Box3().setFromObject(a), z = b.getSize(new V3()), k = (sek.x1 - sek.x0) / z.z, G = new THREE.Group(); a.position.set(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); G.add(a); const kap = KAPUT[key] || .27, on = torpido(a, z, z.z * (.5 - kap)); G.scale.setScalar(k); z.multiplyScalar(k);
  a.traverse(e => { if (!e.isMesh) return; e.castShadow = false; e.receiveShadow = false; for (const m of [].concat(e.material)) { m.clippingPlanes = [D.duz]; m.needsUpdate = true; } });
  if (on) { on.visible = false; G.add(on); }
  await alan; if (no !== istek || !D) { sok(a); return; }
  // gerçek iç döşeme (ic.js, ic/<ad>.js); kurulamazsa oyun genel torpidoyla sürer
  let ic = null; G.scale.setScalar(1); G.updateMatrixWorld(true); try { ic = await (await import('./ic.js?v=1')).icKur(a, key, z.clone().multiplyScalar(1 / k), renk, D); } catch (e) { console.warn('iç döşeme kurulamadı', key, e); } G.scale.setScalar(k); if (ic) G.add(ic.ekle); if (no !== istek || !D) { if (ic) ic.birak(); sok(G); return; }
  D.s.add(G); D.araba = { G, sz: z, on, ic, kes: z.z * (.5 - kap) }; D.anahtar = anahtar;
}
// Çizim katmanını oyuna bağla. yer: { dikiz, sol, sag } ekran kutuları [x, y, w, h] (px), kap: tuvalin en büyük piksel oranı
export function bagla(kutu, tur = 'drift') {
  const pr = tur === 'park', { ay } = D, X = pr ? 14 : DRF.W / 2, Y = pr ? 5 : DRF.H / 2, k = pr ? .5 : 1; D.tur = tur; if (D.drift) D.drift.visible = !pr; if (D.park) D.park.G.visible = pr; D.iz.visible = D.duman.visible = !pr; D.gok.position.set(X, 0, Y);
  ay.position.set(X - 30 * k, 42 * k, Y + (pr ? 9 : -34)); ay.target.position.set(X, 0, Y); Object.assign(ay.shadow.camera, pr ? { left: -20, right: 20, top: 16, bottom: -16, near: 1, far: 60 } : { left: -72, right: 72, top: 50, bottom: -50, near: 1, far: 140 }); ay.shadow.camera.updateProjectionMatrix(); ay.shadow.normalBias = pr ? .04 : .12; ay.shadow.needsUpdate = true;
  if (pr) kutu.insertBefore(D.el, kutu.children[1]); else kutu.prepend(D.el); D.el.className = 'drf-gl'; D.kayma = 0; D.izi = 0; D.ip.array.fill(0); D.ip.needsUpdate = true; D.iz.geometry.setDrawRange(0, 0); D.olc = { n: 0, a: 0 }; D.W = 0; D.R.shadowMap.needsUpdate = true; }
export function birak() { if (D) D.el.remove(); }
export const kayipMi = () => !D || D.kayip;
export const seviye = () => D.seviye;
export const icVar = () => !!(D && D.araba && D.araba.ic);
export const olc3 = () => D; // ayar aracı için

function driftKare3(d) { // koniler, halkalar, izler, duman
  const o = driftKare3.o || (driftKare3.o = new THREE.Object3D()); d.koni.forEach((c, i) => { o.position.set(c.x, c.dev ? .24 : 0, c.y); o.rotation.set(0, c.dev ? -c.a : 0, c.dev ? -1.35 : 0, 'YXZ'); o.updateMatrix(); D.koni.setMatrixAt(i, o.matrix); }); D.koni.instanceMatrix.needsUpdate = true;
  d.varil.forEach((v, i) => D.halka[i].material.color.set(v.bek > 0 ? '#ffd24a' : '#6fdc7a'));
  // yeni lastik izleri
  if (d.izYeni.length) { const A = D.ip.array; for (const [x0, y0, x1, y1] of d.izYeni) { const L = Math.hypot(x1 - x0, y1 - y0); if (L < 1e-4) continue; const nx = -(y1 - y0) / L * .11, ny = (x1 - x0) / L * .11, k = D.izi % D.IZN * 18; A.set([x0 + nx, .02, y0 + ny, x1 + nx, .02, y1 + ny, x1 - nx, .02, y1 - ny, x0 + nx, .02, y0 + ny, x1 - nx, .02, y1 - ny, x0 - nx, .02, y0 - ny], k); D.ip.addUpdateRange(k, 18); D.izi++; } d.izYeni.length = 0; D.ip.needsUpdate = true; D.iz.geometry.setDrawRange(0, Math.min(D.izi, D.IZN) * 6); }
  // duman
  const n = Math.min(D.DN, d.duman.length), bas = d.duman.length - n; for (let i = 0; i < n; i++) { const p = d.duman[bas + i]; D.dp.setXYZ(i, p.x, .25 + (1 - p.life) * 1.1, p.y); D.da.setXY(i, p.r * 2.4, p.life * .34); } D.dp.needsUpdate = D.da.needsUpdate = true; D.duman.geometry.setDrawRange(0, n);
}
// yer: aynaların ekran kutuları; yer.arka varsa geri görüş kamerası da çekilir (geri viteste)
export function ciz(d, w, h, yer, ham) {
  D.R.info.reset(); const { R, s, cam, kucuk, araba } = D, dpr = Math.min([1.75, 1.25, 1][D.seviye], devicePixelRatio || 1);
  if (D.W !== w || D.H !== h || D.dpr !== dpr) { Object.assign(D, { W: w, H: h, dpr }); R.setPixelRatio(dpr); R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 1.6 ? 68 : 62; cam.updateProjectionMatrix(); D.uk.right = w; D.uk.top = h; D.uk.updateProjectionMatrix(); }
  if (d.faz === 'surus' && ham > 0 && ham < 200 && D.seviye < 2) { D.olc.a += ham; if (++D.olc.n === 60) { if (D.olc.a / 60 > 25) D.seviye++; D.olc = { n: 0, a: 0 }; } } // yavaş telefonda çözünürlük ve ayna sayısı düşer
  const co = Math.cos(d.th), si = Math.sin(d.th), sek = d.sek, or = (sek.x0 + sek.x1) / 2, cx = d.x + co * or, cy = d.y + si * or, Lb = araba.sz.z, Wd = araba.sz.x, P = (i, q, y, v = new V3()) => v.set(cx + co * i - si * q, y, cy + si * i + co * q);
  araba.G.position.set(cx, .01, cy); araba.G.rotation.y = Math.PI / 2 - d.th;
  P(Lb * .46, 0, .75, D.far.position); P(Lb * .46 + 12, 0, -.4, D.far.target.position);
  if (D.tur === 'park') parkKare(D, d); else driftKare3(d);
  // aynalar: karede bir tane; düşük seviyede sadece dikiz, daha seyrek
  const kesme = (i, yon) => { const q = P(i, 0, 0); D.duz.normal.set(co * yon, 0, si * yon); D.duz.constant = -(co * q.x + si * q.z) * yon; };
  const cek = (ad, fov, i, q, y, hi, hq, hy, govde) => { const t = D.ayna[ad]; araba.G.visible = govde; kesme(Lb * .28, -1); kucuk.fov = fov; kucuk.aspect = t.width / t.height; kucuk.updateProjectionMatrix(); P(i, q, y, kucuk.position); kucuk.lookAt(P(hi, hq, hy)); D.dm.uniforms.olcek.value = t.height / 2 / Math.tan(fov * Math.PI / 360); R.setRenderTarget(t); R.render(s, kucuk); R.setRenderTarget(null); };
  if (yer.arka) cek('arka', 84, -Lb / 2 - .03, 0, .98, -Lb / 2 - 2.5, 0, 0, false);
  const S = D.sira++, hepsi = S < 1 || d.aynaHepsi, tur = D.seviye === 0 ? S % 3 : S % 4 ? 9 : (D.seviye === 1 ? S / 4 % 3 : 0);
  if (hepsi || tur === 0) cek('dikiz', 17, -Lb * .3, 0, 1.3, -12, 0, .55, false);
  if (hepsi || tur === 1) cek('sol', 30, Lb * .17, -Wd / 2 - .22, 1, -8, -Wd / 2 - 1, .35, true);
  if (hepsi || tur === 2) cek('sag', 30, Lb * .17, Wd / 2 + .22, 1, -8, Wd / 2 + 1, .35, true);
  // sürücünün gözü: kayarken baş biraz gidiş yönüne döner, sarsıntıda titrer
  const pr = D.tur === 'park', hiz = pr ? 0 : Math.hypot(d.vx, d.vy), vf = pr ? 0 : d.vx * co + d.vy * si, vl = pr ? 0 : -d.vx * si + d.vy * co, hedef = hiz > 3 && vf > 0 ? sik(Math.atan2(vl, vf) * .55, -.42, .42) : 0; D.kayma += (hedef - D.kayma) * .09;
  const kes = araba.kes; araba.G.visible = true; if (araba.on) araba.on.visible = true; kesme(kes, 1); const y = sik(araba.sz.y * .87, .98, 1.5), sr = d.sars ? (Math.random() - .5) * d.sars * .12 : 0, k = D.kayma;
  P(Math.min(Lb * .04, kes - .75), -Wd * .17, y + sr, cam.position); cam.up.set(0, 1, 0); cam.lookAt(cam.position.x + Math.cos(d.th + k) * 14, y - 2.35 + sr * 8, cam.position.z + Math.sin(d.th + k) * 14); cam.rotateZ(sik(-vl * .006, -.035, .035));
  const ic = araba.ic; if (ic) { const C = ic.C, q = Math.sin(k * .8), w0 = Math.cos(k * .8); if (araba.on) araba.on.visible = false; D.duz.normal.set(0, 1, 0); D.duz.constant = 99; ic.ac({ kmh: d.kmh3 !== undefined ? d.kmh3 : hiz * 3.6, devir: d.devir || .9, vites: d.vitesNo === 'R' ? -1 : d.vitesNo || 1, don: d.don3 || 0, sure: d.kalan, gaz: !!(pr ? d.gir.gaz || d.tus.ileri || d.tus.geri : d.tus && d.tus.gaz), fren: !!d.fren }); araba.G.updateMatrixWorld(true);
    const bx = C.bak[0] - C.goz[0], by = C.bak[1] - C.goz[1], bz = C.bak[2] - C.goz[2]; cam.position.set(C.goz[0], C.goz[1] + sr * .3, C.goz[2]); araba.G.localToWorld(cam.position); const b = new V3(C.goz[0] + bx * w0 - bz * q, C.goz[1] + by + sr, C.goz[2] + bz * w0 + bx * q); araba.G.localToWorld(b); cam.up.set(0, 1, 0); cam.lookAt(b); cam.rotateZ(sik(-vl * .004, -.025, .025)); const fv = Math.max(C.fov, 114.6 * Math.atan(.98 / cam.aspect)); if (Math.abs(cam.fov - fv) > .01) { cam.fov = fv; cam.near = .04; cam.updateProjectionMatrix(); }
    cam.updateMatrixWorld(true); if (ic.simit) { const m = ic.simit.getWorldPosition(new V3()), u = m.clone().addScaledVector(new V3(0, 1, 0).applyQuaternion(cam.quaternion), ic.r * araba.G.scale.x), e = V => { V.project(cam); return [(V.x + 1) / 2 * w, (1 - V.y) / 2 * h]; }; const [X, Y] = e(m), [X2, Y2] = e(u); d.simYer = [X, Y, Math.hypot(X2 - X, Y2 - Y)]; } }
  D.dm.uniforms.olcek.value = h * dpr / 2 / Math.tan(cam.fov * Math.PI / 360); R.render(s, cam); if (ic) ic.kapa(); if (araba.on) araba.on.visible = false; // aynalarda torpido yok
  for (const ad in D.ayna) { const e = D.ayna[ad].kare; e.visible = !!yer[ad] && !(ic && ic.ayna[ad]); if (!e.visible) continue; const [X, Y, W2, H2] = yer[ad]; e.scale.set(W2, H2, 1); e.position.set(X + W2 / 2, h - Y - H2 / 2, 0); } R.autoClear = false; R.render(D.us, D.uk); R.autoClear = true; d.ucgen = R.info.render.triangles;
}
