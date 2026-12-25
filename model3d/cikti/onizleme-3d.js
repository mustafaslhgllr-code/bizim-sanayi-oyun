// Sadece ÖNİZLEME (oyuna bağlı değil): drift ve park sahnesinin arkadan takip kameralı 3D denemesi. bulut/onizleme-3d-cek.js resmini çeker.
// Oyun noktası (x, y metre, th) -> sahne (x, z). Arabalar stüdyonun gerçek 3D modelleri; görünüşlerine dokunulmaz.
import * as THREE from '../three.module.js';
import { studio } from '../araba.js?v=71';
import { prepCar, paintCar } from '../modeller.js?v=85';
const deep = hex => '#' + [1, 3, 5].map(i => Math.round(255 * Math.pow(parseInt(hex.slice(i, i + 2), 16) / 255, 1.4)).toString(16).padStart(2, '0')).join('');
const doku = (w, h, fn, tx = 1, ty = 1) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(tx, ty); t.anisotropy = 8; return t; };
let tohum = 7; const ras = () => (tohum = (tohum * 16807) % 2147483647) / 2147483647;

export async function ciz(cv, w, h, tur, o) {
  const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(2); R.setSize(w, h, false);
  R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.25; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
  const s = new THREE.Scene(); s.environment = studio(R); s.environmentIntensity = .55; s.fog = new THREE.Fog('#4a4468', 35, 130);
  // akşam göğü
  s.add(new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, toneMapped: false, map: doku(64, 512, (g, W, H) => { const f = g.createLinearGradient(0, 0, 0, H); [[0, '#0d1433'], [.3, '#27295c'], [.42, '#6d4a80'], [.475, '#d9786b'], [.5, '#ffb469'], [.52, '#4a4468'], [1, '#2a2a40']].forEach(([a, c]) => f.addColorStop(a, c)); g.fillStyle = f; g.fillRect(0, 0, W, H); }) })));
  s.add(new THREE.HemisphereLight('#9aa4e0', '#4b4038', 1.5));
  const ay = new THREE.DirectionalLight('#ffd2a0', 2.2); ay.position.set(o.x - 14, 18, o.y - 16); ay.target.position.set(o.x, 0, o.y); ay.castShadow = true; ay.shadow.mapSize.set(2048, 2048); Object.assign(ay.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 60 }); ay.shadow.normalBias = .03; s.add(ay, ay.target);
  const mat = (color, roughness = .8, x = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...x });
  const ekle = (geo, m, x, y, z, ry = 0) => { const e = new THREE.Mesh(geo, m); e.position.set(x, y, z); e.rotation.y = ry; e.castShadow = e.receiveShadow = true; s.add(e); return e; };
  const kutu = (a, b, c, m, x, y, z, ry) => ekle(new THREE.BoxGeometry(a, b, c), m, x, y, z, ry);
  const yer = (a, b, m, x, y, z) => { const e = ekle(new THREE.PlaneGeometry(a, b), m, x, y, z); e.rotation.x = -Math.PI / 2; e.castShadow = false; return e; };
  const asf = doku(512, 512, (g, W, H) => { g.fillStyle = '#5b5d68'; g.fillRect(0, 0, W, H); for (let i = 0; i < 14000; i++) { g.fillStyle = `rgba(${ras() < .5 ? '255,255,255' : '0,0,0'},${ras() * .13})`; g.fillRect(ras() * W, ras() * H, 1.6, 1.6); } for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(20,20,28,.035)'; g.beginPath(); g.ellipse(ras() * W, ras() * H, 20 + ras() * 50, 12 + ras() * 30, ras() * 3, 0, 7); g.fill(); } }, 1, 1);
  const cizgiM = new THREE.MeshStandardMaterial({ color: '#f1efe4', roughness: .7, polygonOffset: true, polygonOffsetFactor: -2 }), sariM = cizgiM.clone(); sariM.color.set('#ffc629');
  const serit = (x0, y0, x1, y1, en, m = cizgiM, yy = .012) => { const L = Math.hypot(x1 - x0, y1 - y0), e = new THREE.Mesh(new THREE.PlaneGeometry(L, en), m); e.rotation.set(-Math.PI / 2, 0, -Math.atan2(y1 - y0, x1 - x0)); e.position.set((x0 + x1) / 2, yy, (y0 + y1) / 2); e.receiveShadow = true; s.add(e); };
  // sanayi binası: kepenkli dükkânlar, tabela, ışıklı pencereler
  const ADLAR = ['OTO ELEKTRİK', 'KAPORTA BOYA', 'LASTİKÇİ', 'EGZOZCU', 'OTO CAM', 'DÖŞEME', 'ROT BALANS', 'YEDEK PARÇA'], RENK = ['#c8483a', '#2f6fc2', '#e0a22a', '#3a8f5a', '#8a4fb0', '#d9703a'];
  const cephe = i => doku(512, 384, (g, W, H) => { const d = ['#a3988c', '#8f9aa6', '#b08f78', '#9aa38c'][i % 4]; g.fillStyle = d; g.fillRect(0, 0, W, H); for (let k = 0; k < 300; k++) { g.fillStyle = `rgba(0,0,0,${ras() * .06})`; g.fillRect(ras() * W, ras() * H, 30 * ras(), 40 * ras()); }
    for (let k = 0; k < 4; k++) { const yan = (i * 3 + k) % 3; g.fillStyle = '#2c2f3c'; g.fillRect(28 + k * 120, 34, 92, 66); g.fillStyle = yan ? '#39405c' : '#ffd890'; g.fillRect(34 + k * 120, 40, 38, 54); g.fillRect(76 + k * 120, 40, 38, 54); }
    g.fillStyle = RENK[i % 6]; g.fillRect(14, 122, W - 28, 58); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 3; g.strokeRect(18, 126, W - 36, 50); g.fillStyle = '#fff'; g.font = '900 40px "Segoe UI", Arial'; g.textAlign = 'center'; g.fillText(ADLAR[i % 8], W / 2, 166);
    g.fillStyle = '#5d6473'; g.fillRect(40, 196, 270, H - 196); for (let y = 200; y < H; y += 11) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(40, y, 270, 3); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(40, y + 4, 270, 2); } g.fillStyle = i % 2 ? '#ffe2a0' : '#30354a'; g.fillRect(340, 206, 130, 110); g.strokeStyle = '#24273a'; g.lineWidth = 6; g.strokeRect(340, 206, 130, 110); });
  const bina = (i, x, z, ry, en = 10, boy = 7.5, der = 7) => { const t = cephe(i), on = new THREE.MeshStandardMaterial({ map: t, roughness: .85, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .16 }), d = mat('#7a736e'), e = ekle(new THREE.BoxGeometry(en, boy, der), [d, d, mat('#4f4c52'), d, on, d], x, boy / 2, z, ry); return e; };
  const isikT = doku(128, 128, (g) => { const f = g.createRadialGradient(64, 64, 0, 64, 64, 64); f.addColorStop(0, 'rgba(255,214,140,1)'); f.addColorStop(.25, 'rgba(255,196,110,.45)'); f.addColorStop(1, 'rgba(255,180,90,0)'); g.fillStyle = f; g.fillRect(0, 0, 128, 128); });
  const lamba = (x, z, kolX, kolZ, guc) => { ekle(new THREE.CylinderGeometry(.07, .11, 7, 10), mat('#30343f', .5), x, 3.5, z); const k = kutu(.09, .09, 1.6, mat('#30343f'), x + kolX * .8, 6.95, z + kolZ * .8, Math.atan2(kolX, kolZ)); k.castShadow = false; const lx = x + kolX * 1.6, lz = z + kolZ * 1.6; kutu(.35, .1, .6, new THREE.MeshBasicMaterial({ color: '#fff1c8', toneMapped: false }), lx, 6.86, lz, Math.atan2(kolX, kolZ)).castShadow = false;
    const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: isikT, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); p.scale.set(3, 3, 1); p.position.set(lx, 6.8, lz); s.add(p); if (guc) { const l = new THREE.SpotLight('#ffcf88', guc, 26, 1.05, .8, 1.5); l.position.set(lx, 6.8, lz); l.target.position.set(lx, 0, lz); s.add(l, l.target); } };
  const lastikM = mat('#22232a', .9), torG = new THREE.TorusGeometry(.42, .19, 10, 20);
  const araba = async (m, c, x, y, th, sek) => { const a = await prepCar(m, true); paintCar(a, deep(c)); const b = new THREE.Box3().setFromObject(a), z = b.getSize(new THREE.Vector3()), k = sek ? (sek.x1 - sek.x0) / z.z : 1, G = new THREE.Group(); a.position.set(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); G.add(a); G.scale.setScalar(k); G.position.set(x, .01, y); G.rotation.y = Math.PI / 2 - th; a.traverse(e => { if (e.isMesh) e.castShadow = e.receiveShadow = true; }); s.add(G); return { G, sz: z.multiplyScalar(k) }; };
  let bak = {}, ucgen = 0;

  if (tur === 'drift') {
    const W = DRF.W, H = DRF.H; asf.repeat.set(22, 14); yer(W, H, mat('#ffffff', .82, { map: asf }), W / 2, 0, H / 2); yer(400, 400, mat('#3d4a3c', 1), W / 2, -.03, H / 2);
    for (let x = 8; x <= W - 8; x += 2.7) { serit(x, 2.5, x, 7.4, .12); serit(x, H - 2.5, x, H - 7.4, .12); }
    for (let i = 0; i < 90; i += 2) { const a = i / 90 * 2 * Math.PI, b = (i + 1) / 90 * 2 * Math.PI; serit(W / 2 + 31 * Math.cos(a), H / 2 + 19 * Math.sin(a), W / 2 + 31 * Math.cos(b), H / 2 + 19 * Math.sin(b), .2, sariM); }
    const n = []; for (let x = 1.1; x < W; x += 1.05) n.push([x, 1.1], [x, H - 1.1]); for (let y = 2; y < H - 1; y += 1.05) n.push([1.1, y], [W - 1.1, y]);
    const beyazM = mat('#e8e6e0', .8), im = [lastikM, beyazM].map((m, k) => { const q = new THREE.InstancedMesh(torG, m, n.length * 2); q.castShadow = q.receiveShadow = true; q.count = 0; q.userData.k = k; s.add(q); return q; }), M4 = new THREE.Matrix4(), rot = new THREE.Matrix4().makeRotationX(Math.PI / 2);
    n.forEach(([x, y], i) => { for (let k = 0; k < 3; k++) { const q = im[k === 1 && i % 8 < 4 ? 1 : 0]; if (q.count >= n.length * 2) continue; M4.makeTranslation(x, .2 + k * .36, y).multiply(rot); q.setMatrixAt(q.count++, M4); } });
    DRF_VARIL.forEach(([x, y]) => { ekle(new THREE.CylinderGeometry(.62, .62, 1.7, 24), mat('#c23a2a', .45, { metalness: .3 }), x, .85, y); for (const k of [.45, 1.25]) ekle(new THREE.CylinderGeometry(.635, .635, .2, 24), mat('#efe9da', .6), x, k, y); for (let i = 0; i < 36; i += 2) { const a = i / 36 * 6.283, b = (i + 1) / 36 * 6.283; serit(x + 4.6 * Math.cos(a), y + 4.6 * Math.sin(a), x + 4.6 * Math.cos(b), y + 4.6 * Math.sin(b), .13, new THREE.MeshBasicMaterial({ color: '#6fdc7a' }), .014); } });
    DRF_KONI.forEach(([x, y]) => { kutu(.62, .06, .62, mat('#d95f0e'), x, .03, y); ekle(new THREE.ConeGeometry(.24, .85, 18), mat('#ff7a1c', .6), x, .47, y); ekle(new THREE.CylinderGeometry(.115, .155, .17, 18), mat('#fff', .5), x, .52, y); });
    for (let i = 0; i < 11; i++) { bina(i, 5 + i * 10.2, -8, 0); bina(i + 3, 5 + i * 10.2, H + 8, Math.PI); } for (let i = 0; i < 7; i++) { bina(i + 1, W + 8, 5 + i * 10.2, -Math.PI / 2); bina(i + 5, -8, 5 + i * 10.2, Math.PI / 2); }
    for (let x = 12; x < W; x += 21) { lamba(x, -.6, 0, 1, Math.abs(x - o.x - 12) < 24 ? 260 : 0); lamba(x, H + .6, 0, -1); } for (let y = 14; y < H; y += 21) lamba(W + .6, y, -1, 0);
    // lastik izi ve duman (arka tekerlerden)
    const co = Math.cos(o.th), si = Math.sin(o.th), dumT = doku(128, 128, g => { const f = g.createRadialGradient(64, 64, 0, 64, 64, 64); f.addColorStop(0, 'rgba(240,238,246,.75)'); f.addColorStop(.5, 'rgba(225,222,235,.3)'); f.addColorStop(1, 'rgba(220,220,235,0)'); g.fillStyle = f; g.fillRect(0, 0, 128, 128); });
    for (const yn of [-1, 1]) { let px = o.x + co * o.sek.tek[0] - si * yn * .7, py = o.y + si * o.sek.tek[0] + co * yn * .7, a = o.gid; const iz = new THREE.MeshBasicMaterial({ color: '#15151b', transparent: true, opacity: .55, depthWrite: false }); for (let i = 0; i < 46; i++) { const qx = px - Math.cos(a) * .4, qy = py - Math.sin(a) * .4; serit(px, py, qx, qy, .2, iz, .016); px = qx; py = qy; a -= .022; if (i < 15) { const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: dumT, transparent: true, depthWrite: false, opacity: .5 * (1 - i / 16), rotation: ras() * 6 })); const b = 1 + i * .2; p.scale.set(b, b, 1); p.position.set(px + (ras() - .5) * .5, .35 + i * .055, py + (ras() - .5) * .5); s.add(p); } } }
  } else {
    const B = o.B; asf.repeat.set(9, 6); yer(46, 30, mat('#ffffff', .82, { map: asf }), 14, 0, 5); yer(300, 300, mat('#4a4a50', 1), 14, -.04, 5);
    for (const [x0, y0, x1, y1] of B.cizgi) serit(x0, y0, x1, y1, .12);
    for (const e of B.engel) { if (e.tip === 'bordur' || (e.tip === 'duvar' && e.hx > 5)) { const alcak = e.tip === 'bordur'; kutu(e.hx * 2, alcak ? .16 : 1.1, e.hy * 2, mat(alcak ? '#9d9ca4' : '#b9a894', .9), e.x, alcak ? .08 : .55, e.y); if (!alcak) { kutu(e.hx * 2, .3, .08, mat('#e0a22a', .7), e.x, .5, e.y - e.hy - .03); } } }
    for (let x = .5; x < 28; x += 1) kutu(.5, .165, .22, mat('#e8c22e', .7), x, .083, -.1);
    for (let i = 0; i < 4; i++) { bina(i, -2 + i * 10.4, -5.6, 0); bina(i + 4, -2 + i * 10.4, 18.5, Math.PI); } bina(2, -6, 6, Math.PI / 2); bina(5, 34, 6, -Math.PI / 2);
    for (const x of [4, 14, 24]) lamba(x, 12.6, 0, -1, 230);
    for (const e of B.engel) if (e.tip === 'araba' && Math.abs(e.ox - 14) < 8) await araba(e.mk, e.c, e.x, e.y, e.a, e.sek);
    // hedef kutusu: yerde yanan yeşil alan ve çerçeve
    const hd = B.hedef, yes = new THREE.MeshBasicMaterial({ color: '#4dff88', transparent: true, opacity: .2, depthWrite: false, toneMapped: false }), G = new THREE.Group(), ic = new THREE.Mesh(new THREE.PlaneGeometry(hd.hl * 2, hd.hw * 2), yes); ic.rotation.x = -Math.PI / 2; G.add(ic); const kn = new THREE.MeshBasicMaterial({ color: '#6fffa0', toneMapped: false }); for (const [a, b, x, z] of [[hd.hl * 2, .1, 0, -hd.hw], [hd.hl * 2, .1, 0, hd.hw], [.1, hd.hw * 2, -hd.hl, 0], [.1, hd.hw * 2, hd.hl, 0]]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(a, b), kn); q.rotation.x = -Math.PI / 2; q.position.set(x, .004, z); G.add(q); } G.position.set(hd.x, .02, hd.y); G.rotation.y = -hd.th; s.add(G);
    // geri kılavuz çizgileri (oyunun kendi hesabı)
    const k = prkKilavuz(o.sek, o.x, o.y, o.th, o.st, true, 4.5, 18), rk = ['#ff5a4a', '#ffc629', '#6fdc7a'].map(c => new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); for (const L of [k[0], k[1]]) for (let i = 0; i < 18; i++) serit(L[i][0], L[i][1], L[i + 1][0], L[i + 1][1], .09, rk[i < 4 ? 0 : i < 10 ? 1 : 2], .03);
  }
  // kendi araban, farlar ve kamera
  const cx = o.x + Math.cos(o.th) * (o.sek.x0 + o.sek.x1) / 2, cy = o.y + Math.sin(o.th) * (o.sek.x0 + o.sek.x1) / 2, ben = await araba(o.m, o.c, cx, cy, o.th, o.sek);
  const f = [Math.cos(o.th), Math.sin(o.th)]; for (const yn of [-1, 1]) { const l = new THREE.SpotLight('#fff0c8', 160, 32, .42, .7, 1.4), bx = cx + f[0] * ben.sz.z * .47 - f[1] * yn * ben.sz.x * .36, bz = cy + f[1] * ben.sz.z * .47 + f[0] * yn * ben.sz.x * .36; l.position.set(bx, .65, bz); l.target.position.set(bx + f[0] * 12, -.3, bz + f[1] * 12); s.add(l, l.target); }
  if (o.geri) for (const yn of [-1, 1]) { const l = new THREE.PointLight('#ffe9d8', 2.5, 6); l.position.set(cx - f[0] * (ben.sz.z / 2 + .3) - f[1] * yn * .6, .6, cy - f[1] * (ben.sz.z / 2 + .3) + f[0] * yn * .6); s.add(l); }
  // içeriden: sürücünün gözü, dikiz aynası, yan aynalar ve geri görüş kamerası. Kaput gerçek arabanın kaputu; ön camın gerisi kesilir.
  if (o.ic) {
    const co = f[0], si = f[1], L = ben.sz.z, Wd = ben.sz.x, nokta = (ileri, sag, yuk) => new THREE.Vector3(cx + co * ileri - si * sag, yuk, cy + si * ileri + co * sag), out = {};
    R.setPixelRatio(1);
    const cek = (W, H, fov, goz, hedef, ayna) => { const c = new THREE.PerspectiveCamera(fov, W / H, .08, 500); c.position.copy(goz); c.lookAt(hedef); R.setSize(W * 2, H * 2, false); R.render(s, c); const t = document.createElement('canvas'); t.width = W * 2; t.height = H * 2; const g = t.getContext('2d'); if (ayna) { g.translate(W * 2, 0); g.scale(-1, 1); } g.drawImage(cv, 0, 0); return t; };
    ben.G.visible = false; out.dikiz = cek(210, 58, 17, nokta(-L * .3, 0, 1.3), nokta(-12, 0, .55), true);
    if (o.geri) out.kamera = cek(230, 136, 78, nokta(-L / 2 - .02, 0, 1.0), nokta(-L / 2 - 2.6, 0, 0), true);
    ben.G.visible = true; out.sol = cek(84, 52, 30, nokta(L * .17, -Wd * .5 - .22, 1.0), nokta(-8, -Wd * .5 - 1.0, .35), true); out.sag = cek(84, 52, 30, nokta(L * .17, Wd * .5 + .22, 1.0), nokta(-8, Wd * .5 + 1.0, .35), true);
    R.localClippingEnabled = true; const duz = new THREE.Plane(new THREE.Vector3(co, 0, si), -(co * nokta(L * .2, 0, 0).x + si * nokta(L * .2, 0, 0).z)); ben.G.traverse(e => { if (e.isMesh) for (const m of [].concat(e.material)) { m.clippingPlanes = [duz]; m.needsUpdate = true; } });
    out.on = cek(w, h, o.fov || 62, nokta(L * .04, -.3, 1.24), nokta(14, -.3 + (o.bak || 0), -1.15)); cv.remove(); return out;
  }
  const K = o.kam, a = K.a, cam = new THREE.PerspectiveCamera(K.fov, w / h, .1, 500); cam.position.set(cx - Math.cos(a) * K.geri, K.yuk, cy - Math.sin(a) * K.geri); cam.lookAt(cx + Math.cos(a) * K.ileri, K.by, cy + Math.sin(a) * K.ileri);
  R.render(s, cam); return { ucgen: R.info.render.triangles, cagri: R.info.render.calls };
}

// Kokpit: ön cam çerçevesi, aynalar, gösterge paneli. Direksiyon oyunun kendi simididir (sol altta, sürücü yeri).
export function kokpit(cv, w, h, R, v) {
  cv.width = w * 2; cv.height = h * 2; const g = cv.getContext('2d'); g.scale(2, 2); g.drawImage(R.on, 0, 0, w, h);
  const yol = (fn, d, c, lw) => { g.beginPath(); fn(); if (d) { g.fillStyle = d; g.fill(); } if (c) { g.strokeStyle = c; g.lineWidth = lw || 1; g.stroke(); } }, lg = (y0, y1, ...r) => { const f = g.createLinearGradient(0, y0, 0, y1); r.forEach(([a, c]) => f.addColorStop(a, c)); return f; }, yaz = (t, x, y, px, c, a = 'center') => { g.font = `900 ${px}px "Segoe UI", Arial`; g.textAlign = a; g.fillStyle = c; g.fillText(t, x, y); };
  // camda hafif yansıma
  yol(() => { g.moveTo(560, 0); g.lineTo(640, 0); g.lineTo(520, 240); g.lineTo(420, 240); }, 'rgba(255,255,255,.035)');
  // tavan ve ön cam direkleri
  const dir = lg(0, 240, [0, '#2a2c36'], [1, '#17181f']);
  yol(() => { g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, 9); g.quadraticCurveTo(w / 2, 19, 0, 9); g.closePath(); }, '#1b1d25', '#3a3d4b');
  for (const m of [0, 1]) { g.save(); if (m) { g.translate(w, 0); g.scale(-1, 1); } yol(() => { g.moveTo(74, 0); g.lineTo(100, 0); g.quadraticCurveTo(56, 110, 26, 250); g.lineTo(-6, 250); g.quadraticCurveTo(34, 110, 74, 0); }, dir, 'rgba(255,255,255,.1)'); g.restore(); }
  // aynalar
  const ayna = (im, x, y, W, H, r) => { yol(() => g.roundRect(x - 5, y - 5, W + 10, H + 10, r + 4), lg(y - 5, y + H + 5, [0, '#343743'], [1, '#101117']), '#4a4e5e'); g.save(); g.beginPath(); g.roundRect(x, y, W, H, r); g.clip(); g.drawImage(im, x, y, W, H); g.fillStyle = 'rgba(150,180,230,.06)'; g.fillRect(x, y, W, H); g.restore(); yol(() => g.roundRect(x, y, W, H, r), null, 'rgba(0,0,0,.6)', 1.5); };
  yol(() => g.roundRect(w / 2 - 7, 0, 14, 18, 3), '#15161c'); ayna(R.dikiz, w / 2 - 105, 16, 210, 58, 12); ayna(R.sol, 8, 134, 84, 52, 9); ayna(R.sag, w - 92, v.park ? 74 : 134, 84, 52, 9);
  // torpido
  const ust = () => { g.moveTo(0, h); g.lineTo(0, 240); g.quadraticCurveTo(90, 226, 176, 226); g.quadraticCurveTo(190, 198, 232, 196); g.lineTo(388, 196); g.quadraticCurveTo(428, 198, 440, 226); g.quadraticCurveTo(640, 224, w, 240); g.lineTo(w, h); g.closePath(); };
  yol(ust, lg(196, h, [0, '#3b3e4c'], [.16, '#262832'], [.55, '#1c1e27'], [1, '#101117']), 'rgba(255,255,255,.16)', 1.5);
  g.save(); g.beginPath(); ust(); g.clip(); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .035})`; g.fillRect(Math.random() * w, 196 + Math.random() * 180, 1, 1); } g.setLineDash([5, 4]); yol(() => { g.moveTo(446, 238); g.quadraticCurveTo(640, 236, w, 252); }, null, 'rgba(255,198,41,.4)', 1.2); g.setLineDash([]); g.restore();
  // göstergeler
  yol(() => g.roundRect(192, 206, 236, 104, 34), lg(206, 310, [0, '#07080c'], [1, '#14161e']), '#454959', 2);
  const saat = (x, y, r, max, adim, deger, kirmizi, birim, buyuk) => { yol(() => g.arc(x, y, r, 0, 7), '#0b0d14', '#6a7086', 1.5); const A = t => (.75 + 1.5 * t) * Math.PI; if (kirmizi < 1) yol(() => g.arc(x, y, r - 4, A(kirmizi), A(1)), null, '#e4432f', 4);
    for (let i = 0; i <= max; i += adim / 2) { const a = A(i / max), b = i % adim === 0; yol(() => { g.moveTo(x + Math.cos(a) * (r - 3), y + Math.sin(a) * (r - 3)); g.lineTo(x + Math.cos(a) * (r - (b ? 9 : 6)), y + Math.sin(a) * (r - (b ? 9 : 6))); }, null, '#e8ecf8', b ? 1.6 : .8); if (b) yaz(String(i), x + Math.cos(a) * (r - 15.5), y + Math.sin(a) * (r - 15.5) + 2.5, 7, '#cfd6ee'); }
    yaz(buyuk, x, y + 27, 14, '#fff'); yaz(birim, x, y + 36, 6.5, '#9aa3c2'); const a = A(deger / max); yol(() => { g.moveTo(x - Math.cos(a) * 7, y - Math.sin(a) * 7); g.lineTo(x + Math.cos(a) * (r - 9), y + Math.sin(a) * (r - 9)); }, null, '#ff5a3a', 2.4); yol(() => g.arc(x, y, 4.5, 0, 7), '#2a2d38', '#777d92'); };
  saat(246, 258, 46, 200, 40, v.hiz, 1, 'km/s', String(v.hiz)); saat(374, 258, 46, 8, 1, v.devir, .8, 'x1000', v.vites); for (const [i, c, a] of [[0, '#6fdc7a', .25], [1, '#ffc629', v.park ? .2 : 1], [2, '#ff4a3a', .25]]) { g.globalAlpha = a; yol(() => g.arc(310, 236 + i * 20, 4.5, 0, 7), c); g.globalAlpha = 1; }
  // orta ekran: drift'te süre, parkta geri görüş kamerası
  if (R.kamera) { const x = 440, y = 162, W = 186, H = 110; yol(() => g.roundRect(x - 7, y - 7, W + 14, H + 14, 10), '#0b0c11', '#565b6e', 2); g.save(); g.beginPath(); g.roundRect(x, y, W, H, 5); g.clip(); g.drawImage(R.kamera, x, y, W, H); g.restore(); yol(() => g.roundRect(x + 5, y + 5, 78, 15, 4), 'rgba(0,0,0,.6)'); yaz('● GERİ KAMERA', x + 44, y + 16, 9, '#ff8a7a'); }
  else { yol(() => g.roundRect(444, 246, 82, 44, 7), '#07090f', '#4b5064', 1.5); yaz('SÜRE', 485, 258, 7.5, '#7f89ad'); yaz(v.sure, 485, 282, 23, '#7dffb0'); }
}
