// Modifiye ekranındaki canlı 3D stüdyo: gerçek oranlı araba, takılı parçalar, döndürülebilen kamera.
import * as THREE from './three.module.js';
import { studio, loadCar, paint } from './araba.js?v=71';
import { prepCar, paintCar, layerCar, CARS } from './modeller.js?v=85';
import { buildRim, buildWing, buildTips, WOPT } from './parca.js?v=82';
import { fabrika, sok } from './egzoz.js?v=85';
globalThis.GERCEK = 1;

const KAL = ['#d8241c', '#f2c21a', '#2468d8', '#58b840', '#e9ebee', '#15171b'];
// Film takılacak camlar. Camı dokudan gelenlerde (r12, vosvos, leon) koyu pikseller seçilir
const GLASS = { broadway: /^Window$/, murat: /^cam$/, clio: /^(glass|black_glass)$/, i20: /^material_6$/, audi: /^Translucent$/, bmw: /^ARm4_glass(_tinted)?$/, merco: /^sw222_glass\.007$/, lambo: /^glass$/, bugatti: /^Meshpart(152|168)Mtl$/, mclaren: /Window_/, leon: /^(LempuStiklai1Mtl|Bootok0041Mtl)$/, vosvos: /^lambert3$/, disko: /^lambert3$/, r12: /^Main_2$/, g63: /^G-class_glass(_tint)?$/, amggt: /^Material$/ };
// az: burundan sağa doğru açı, el: yükseklik, z: yakınlık, t: bakılan yer (x yarı en, y yükseklik, z yarı boy)
const VIEW = { guc: [38, 13, 1], boya: [34, 15, 1], kap: [66, 12, 1.02], jant: [62, 7, 1.85, [.6, .3, .5]], spoiler: [146, 19, 1.28, [0, .62, -.42]], neon: [42, 9, .98], cam: [58, 15, 1.3, [0, .72, .05]], egzoz: [158, 7, 1.75, [.1, .34, -.6]], kartjant: [90, 2, 40, [1, .3, 0, 1]], on: [34, 15, 1.05] };
// Oyundaki (kısa ve tombul) araba için: biraz daha yukarıdan bakılır, büyük kanatlar oyundaki resimlerle aynı boyda olur
const VIEW_OYUN = { guc: [42, 22, .96], boya: [40, 23, .96], kap: [62, 17, .98], neon: [44, 17, .98], cam: [52, 22, 1.2, [0, .66, .05]], spoiler: [142, 24, 1.08, [0, .58, -.3]], egzoz: [156, 12, 1.55, [.1, .36, -.5]], jant: [60, 10, 1.6, [.6, .32, .45]], kartjant: [90, 2, 6.6, [1, .3, 0, 1]], on: [40, 23, 1.05] };
const SIG = { audi4: .84, bmw4: .88, merco4: .8, i206: .84, i203: .88, i204: .64, leon6: .88, leon3: .92, leon4: .68, clio6: .92, clio3: .96, clio4: .72, f4584: .8, mclaren4: .88, lambo3: .84, lambo4: .6, bugatti4: .88 };
// Oyundaki üstü açık Ferrari ayrı bir modelden gelir; burnu +z yönüne çevrilip öbür arabalarla aynı düzene sokulur
export async function ferrari() {
  const car = await loadCar(globalThis.GLB_URL && GLB_URL.ferrari || new URL('./kucuk/ferrari.glb', import.meta.url).href, { front: -1, arch: 1.08, mid: .46, end: .64, belt: .78, low: 1.14, top: 1.14, lift: .02, wide: 1.08, wheel: 1.18, out: -.01, lamp: 1.12 }), U = car.userData; paint(car, '#ffffff');
  car.children.forEach(e => { const g = e.geometry; if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]); g.rotateY(Math.PI); e.userData.b = !e.userData.w && /Body_Color|DodgerBlue/.test(e.userData.k); });
  const tk = [new THREE.Box3(), new THREE.Box3()]; car.children.forEach(e => { if (!e.userData.w) return; e.geometry.computeBoundingBox(); const b = e.geometry.boundingBox; tk[b.min.z + b.max.z > 0 ? 1 : 0].union(b); }); // arka ve ön tekerlerin yeri
  Object.assign(U, { key: 'f458', front: 1, zc: tk.map(b => (b.min.z + b.max.z) / 2), r: tk[0].max.y / 2, half: U.size.x / 2 * .9 }); return car;
}
const ease = t => 1 - Math.pow(1 - t, 3), D2R = Math.PI / 180;

function glowTex(fn, w = 256, h = 256) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

export function kur(api) {
  const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' }), el = R.domElement;
  R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.12; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.autoClear = false; el.className = 'st3d';
  const scene = new THREE.Scene(), env = studio(R); scene.environment = env;
  // krom ve ayna için keskin geçişli yansıma: gökyüzü, ufuk çizgisi, yer
  const kromEnv = (() => { const t = glowTex((g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); [[0, '#ffffff'], [.2, '#dfe9f7'], [.4, '#7f97b8'], [.485, '#e9f0fa'], [.5, '#0d1018'], [.58, '#1b2130'], [.75, '#4a546b'], [1, '#8b95aa']].forEach(([a, c]) => f.addColorStop(a, c)); g.fillStyle = f; g.fillRect(0, 0, w, h); g.fillStyle = '#10141f'; for (const [x, a, b, c] of [[.08, .05, .30, .2], [.33, .03, .27, .22], [.58, .06, .33, .16], [.83, .03, .28, .21]]) g.fillRect(x * w, b * h, a * w, c * h); g.fillStyle = '#fff'; for (const x of [.18, .45, .7, .94]) g.fillRect(x * w, h * .1, w * .035, h * .3); }, 1024, 512); t.mapping = THREE.EquirectangularReflectionMapping; const p = new THREE.PMREMGenerator(R), e = p.fromEquirectangular(t).texture; p.dispose(); t.dispose(); return e; })();
  const bg = glowTex((g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#0b0f1f'); f.addColorStop(.46, '#2b3559'); f.addColorStop(.56, '#1d2542'); f.addColorStop(1, '#080a14'); g.fillStyle = f; g.fillRect(0, 0, w, h); const q = g.createRadialGradient(w / 2, h * .42, 0, w / 2, h * .42, w * .55); q.addColorStop(0, 'rgba(120,145,210,.5)'); q.addColorStop(1, 'rgba(120,145,210,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); });
  scene.background = bg;
  const sun = new THREE.DirectionalLight('#fff4e2', 2); sun.position.set(3.5, 8, 4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 }); sun.shadow.radius = 6; sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
  const rimL = new THREE.DirectionalLight('#9fc0ff', 1.5); rimL.position.set(-6, 3.5, -6); const amb = new THREE.AmbientLight('#cfdcf0', .3); scene.add(sun, rimL, amb);
  const FR = 4.1, floorTex = glowTex((g, w) => { const c = w / 2, f = g.createRadialGradient(c, c, 0, c, c, c); f.addColorStop(0, '#4b5679'); f.addColorStop(.62, '#2a3250'); f.addColorStop(.7, '#1c2340'); f.addColorStop(1, 'rgba(14,18,36,0)'); g.fillStyle = f; g.fillRect(0, 0, w, w); g.strokeStyle = '#ffc629'; g.lineWidth = w * .0055; g.beginPath(); g.arc(c, c, c * .7, 0, 7); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = w * .0016; for (const k of [.64, .42]) { g.beginPath(); g.arc(c, c, c * k, 0, 7); g.stroke(); } for (let i = 0; i < 72; i++) { const a = i * Math.PI / 36; g.beginPath(); g.moveTo(c + Math.cos(a) * c * .66, c + Math.sin(a) * c * .66); g.lineTo(c + Math.cos(a) * c * .68, c + Math.sin(a) * c * .68); g.stroke(); } }, 2048, 2048); floorTex.anisotropy = 8;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(FR * 2, FR * 2), new THREE.MeshBasicMaterial({ map: floorTex, transparent: true, opacity: .84, toneMapped: false, depthWrite: false })); floor.rotation.x = -Math.PI / 2; floor.renderOrder = -5;
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.ShadowMaterial({ opacity: .42, depthWrite: false })); shade.rotation.x = -Math.PI / 2; shade.position.y = .002; shade.receiveShadow = true; shade.renderOrder = -4;
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowTex((g, w, h) => { g.filter = 'blur(13px)'; g.fillStyle = '#000'; g.beginPath(); g.roundRect(44, 34, 168, 188, 34); g.fill(); }), transparent: true, opacity: .85, depthWrite: false, toneMapped: false })); blob.rotation.x = -Math.PI / 2; blob.position.y = .004; blob.renderOrder = -3;
  // neon: zemine vuran ışık ve eteklere yansıması
  const neonT = glowTex((g, w, h) => { const r = (e, q) => { g.beginPath(); g.roundRect(128 - 50 - e, 128 - 78 - e, 100 + 2 * e, 156 + 2 * e, 18 + e); }; g.fillStyle = '#fff'; g.filter = 'blur(20px)'; g.globalAlpha = .75; r(8); g.fill(); g.filter = 'blur(8px)'; g.globalAlpha = .8; r(0); g.fill(); });
  const glow = (map, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: o })); m.rotation.x = -Math.PI / 2; m.position.y = .006; m.renderOrder = -2; return m; }, pool = glow(neonT, 1);
  scene.add(floor, shade, blob, pool);
  const holder = new THREE.Group(); scene.add(holder); const cam = new THREE.PerspectiveCamera(api.oyun ? 14 : 24, 1, .1, 80), HF = cam.fov / 2;

  // egzoz sekmesinde arabayı kaldıran iki direkli lift
  const LF = new THREE.Group(), red = new THREE.MeshStandardMaterial({ color: '#c92a22', metalness: .2, roughness: .45 }), dark = new THREE.MeshStandardMaterial({ color: '#23262e', metalness: .5, roughness: .5 }), sari = new THREE.MeshStandardMaterial({ color: '#f2b51d', metalness: .2, roughness: .5 }); LF.visible = false; scene.add(LF);
  for (const s of [-1, 1]) { const bx = (w, h, d, m, x, y, z, k) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; o.userData.kol = k; o.userData.s = s; o.userData.x = x; LF.add(o); return o; }; bx(.16, 2.3, .24, red, .2, 1.15, 0); bx(.36, .05, .5, dark, .2, .025, 0); bx(.1, .26, .3, sari, .09, 0, 0, 1); for (const z of [-1, 1]) { const a = bx(.62, .06, .08, sari, -.16, 0, z * .24, 1); a.rotation.y = s * z * .75; bx(.13, .05, .13, dark, -.38, .05, z * .45, 1); } }
  LF.children.forEach(o => { o.userData.y = o.position.y; });
  function lifti(C, l) { LF.visible = l > .02; if (!LF.visible) return; const w = C.sz.x / 2 + .08, f = Math.min(1, l / .5); LF.children.forEach(o => { const u = o.userData; o.position.x = u.s * (w + u.x); if (u.kol) o.position.y = l + C.alt + u.y - .07; else { o.scale.y = f; o.position.y = u.y * f; } }); }
  const cars = new Map(); let cur = null, look = null, tab = 'boya', alive = false, W = 0, H = 0, drag = null, busy = 0, yuk = false, spin = 0, dirty = true, lastKey = '', box = null, jobs = [], raf = 0;
  const pose = { az: 34, el: 15, z: 1, t: [0, .5, 0], lift: 0 }, from = {}, to = {}; let k = 1;

  async function getCar(key) {
    if (cars.has(key)) { const c = cars.get(key); cars.delete(key); cars.set(key, c); return c; }
    const p = (async () => {
      const car = await (api.oyun && key === 'f458' ? ferrari() : prepCar(key, !api.oyun)), U0 = car.userData;
      if (api.oyun) { const rb = new THREE.Box3(); car.children.forEach(e => { const g = e.geometry, P = g.attributes.position; g.setAttribute('kp', P); if (!g.attributes.ham) g.setAttribute('ham', P); if (!e.userData.w) { const I = g.index.array, q = new THREE.Vector3(); for (let i = 0; i < I.length; i++) rb.expandByPoint(q.fromBufferAttribute(P, I[i])); } }); Object.assign(U0, { size: rb.getSize(new THREE.Vector3()), box: rb, rc: U0.zc, rr: U0.r }); }
      paintCar(car, '#ffffff'); const set = layerCar(car), U = U0.U, b = U0.box, sz = U0.size, parts = { wing: {}, tip: {}, rim: {} };
      Object.assign(U, { uK: { value: 0 }, uSC: { value: new THREE.Color('#fff') }, uA: { value: null }, uB: { value: null }, uWv: { value: new THREE.Vector2(.64 * 45.25 * 3 / 450, .64 * 45.25 * 3 / 330) } });
      const wall = new THREE.Group(), q = new THREE.Vector3(); // teker yuvaları: dış yüzün yeri
      for (const s of [-1, 1]) U0.rc.forEach(zc => { const xs = []; car.children.forEach(e => { if (!e.userData.w) return; const P = e.geometry.attributes.position, I = e.geometry.index.array; for (let i = 0; i < I.length; i += 5) { q.fromBufferAttribute(P, I[i]); if (q.x * s > 0 && Math.hypot(q.y - U0.rr, q.z - zc) < U0.rr * 1.02 && Math.hypot(q.y - U0.rr, q.z - zc) > U0.rr * .6) xs.push(Math.abs(q.x)); } }); xs.sort((a, b) => a - b); const h = new THREE.Group(), out = xs.length ? xs[Math.floor(xs.length * .98)] : U0.half - .03, inn = xs.length ? xs[Math.floor(xs.length * .04)] : out - .2; h.position.set(s * out, U0.rr, zc); h.rotation.y = s * Math.PI / 2; h.userData = { s, front: zc > 0, w: Math.max(.16, Math.min(.36, out - inn)) }; wall.add(h); });
      car.add(wall); wall.visible = false; U0.k = key;
      // film: camların üst kısmı ayrı bir kat olarak kaplanır
      const films = [], gl = GLASS[key]; if (gl) car.children.filter(e => e.isMesh && gl.test(e.userData.k)).forEach(e => { const I = e.geometry.index.array, P = e.geometry.attributes.position, keep = [], y0 = sz.y * .53; for (let i = 0; i < I.length; i += 3) { const y = (P.getY(I[i]) + P.getY(I[i + 1]) + P.getY(I[i + 2])) / 3, z = (P.getZ(I[i]) + P.getZ(I[i + 1]) + P.getZ(I[i + 2])) / 3; if (y > y0 && z < b.max.z * .62 && z > b.min.z * .93) keep.push(I[i], I[i + 1], I[i + 2]); } const g = new THREE.BufferGeometry(); g.setAttribute('position', P); g.setAttribute('normal', e.geometry.attributes.normal); g.setIndex(keep); const f = new THREE.Mesh(g, null); f.visible = false; f.renderOrder = 3; f.userData = { k: 'wing', w: false }; films.push(f); });
      films.forEach(f => car.add(f));
      return { key, alt: U0.rr * .72, car, set, U, b, sz, parts, wall, films, body: car.children.filter(e => e.isMesh && e.userData.b && !e.userData.w), own: car.children.filter(e => e.isMesh && e.userData.w), now: {} };
    })();
    cars.set(key, p); if (cars.size > 3) { const old = cars.keys().next().value, o = cars.get(old); cars.delete(old); o.then(x => { if (x === cur) return; x.car.traverse(e => { if (e.geometry) e.geometry.dispose(); [].concat(e.material || []).forEach(m => { for (const t of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap']) if (m[t]) m[t].dispose(); m.dispose(); }); }); }).catch(() => {}); }
    return p;
  }
  const FIN = [{ metalness: .35, roughness: .26, clearcoat: 1, env: 1 }, { metalness: .12, roughness: .78, clearcoat: 0, env: .75 }, { metalness: .78, roughness: .34, clearcoat: 1, env: 1.5 }, { metalness: .6, roughness: .28, clearcoat: 1, env: 1.4, iri: 1 }, { metalness: 1, roughness: .05, clearcoat: 0, env: 1.25, krom: 1 }];
  function dress(m, v, color) { // boya cinsi
    const f = v.gold ? { metalness: 1, roughness: .2, clearcoat: 1, env: 1.6 } : FIN[v.fin || 0]; m.metalness = f.metalness; m.roughness = f.roughness; m.clearcoat = f.clearcoat; m.clearcoatRoughness = .04; m.envMapIntensity = f.env; const ev = f.krom ? kromEnv : null; if (m.envMap !== ev) { m.envMap = ev; m.needsUpdate = true; } m.roughnessMap = v.fin || v.gold ? null : m.userData.rm || (m.userData.rm = m.roughnessMap) || null; const was = m.iridescence > 0; m.iridescence = f.iri || 0; m.iridescenceIOR = 2.1; m.iridescenceThicknessMinimum = 260; m.iridescenceThicknessMaximum = 520; if (color) m.color.copy(color); if (was !== m.iridescence > 0) m.needsUpdate = true;
  }
  const tone = v => { const c = new THREE.Color(api.deep(v.c)); if (v.fin === 4) c.lerp(new THREE.Color('#fff'), .35); return c; };
  function tyre(rr, rim, w) { const p = [[rim * .97, -.012], [rim * 1.02, .006], [rim * 1.06, .012], [(rim + rr) / 2, .016], [rr * .955, .006], [rr * .985, -.012], [rr, -.035]], n = 5; for (let i = 0; i < n; i++) { const z = -.035 - (w - .07) * (i + .5) / n; p.push([rr, z + .008], [rr - .008, z + .005], [rr - .008, z - .005], [rr, z - .008]); } p.push([rr, -w + .035], [rr * .98, -w + .01], [rim, -w]); const g = new THREE.LatheGeometry(p.map(([r, z]) => new THREE.Vector2(r, z)), 96); g.rotateX(Math.PI / 2); return g; }
  function wheels(C, v) {
    const on = !!v.jant; C.own.forEach(e => { e.visible = !on; }); C.wall.visible = on; if (!on) return; const id = v.jant; if (C.now.jant !== id) { C.now.jant = id; const rr = C.car.userData.rr, rim = rr * .79;
      const tm = C.tm = C.tm || new THREE.MeshStandardMaterial({ color: '#16171a', roughness: .82, side: 2, envMapIntensity: .6 }), base = C.parts.rim[id] = C.parts.rim[id] || buildRim(id, '#ffffff');
      C.wall.children.forEach(h => { h.clear(); const r = base.clone(), w = h.userData.w, t = new THREE.Mesh(tyre(rr, rim, w), tm); t.castShadow = t.receiveShadow = true; r.scale.set(rim, rim, Math.min(rim, w * .95)); if (h.userData.s < 0) r.scale.x *= -1; r.position.z = .004; h.add(t, r); h.userData.turn = r.children.filter(e => !/fren|kaliper/.test(e.userData.kind || '')); h.userData.turn.forEach(e => { e.userData.r0 = e.rotation.z; e.userData.p0 = e.position.clone(); }); }); }
    const M = C.parts.rim[id].userData.M; M.paint.color.set(api.rim[v.rim || 0]); const dark = v.rim === 1 || v.rim === 4; M.paint.metalness = dark ? .35 : v.rim === 0 ? .7 : .45; M.paint.roughness = v.rim === 4 ? .2 : .28; M.cal.color.set(KAL[v.kal || 0]);
  }
  function wrapTex(C, v) { const id = [v.wrap, v.stripe].join(); if (C.now.wrap === id) return; C.now.wrap = id; for (const s of ['uA', 'uB']) { if (C.U[s].value) C.U[s].value.dispose(); const t = new THREE.CanvasTexture(api.wrap(v, s === 'uB')); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; C.U[s].value = t; } }
  const FILM = [null, { color: '#0a0c10', opacity: .72, metalness: 0, env: .6 }, { color: '#030405', opacity: .985, metalness: 0, env: .35 }, { color: '#0b3f9c', opacity: .88, metalness: .75, env: .9 }, { color: '#c3d2e2', opacity: .98, metalness: 1, env: 1.05, krom: 1 }];
  function apply(C, v) {
    const f = api.fx(v.m), col = tone(v); v = Object.assign({}, v, { gold: f === 'gold' && !v.fin && v.c === api.own(v.m) }); if (v.gold) col.set('#d99a1c');
    C.set('#ffffff', v.rim && !v.jant ? api.tint[v.rim] : 'asil'); C.car.userData.col.copy(col); C.body.forEach(e => { dress(e.material, v, CARS[C.key].mode ? null : col); const gh = f === 'ghost'; if (e.material.transparent !== gh) { e.material.transparent = gh; e.material.needsUpdate = true; } e.material.opacity = gh ? .62 : 1; });
    C.U.uS.value = 1; C.U.uK.value = v.stripe ? v.wrap ? 2 : 1 : 0; C.U.uFilm.value = v.film || 0; if (v.stripe) { C.U.uSC.value.set(api.stripe[v.stripe]); if (v.wrap) wrapTex(C, v); }
    wheels(C, v);
    const put = (kind, id, make) => { for (const i in C.parts[kind]) C.parts[kind][i].visible = false; if (!id) return; if (!C.parts[kind][id]) { const o = C.parts[kind][id] = make(); C.car.add(o); } C.parts[kind][id].visible = true; };
    if (!C.wm) C.wm = new THREE.MeshPhysicalMaterial({ side: 2 }); dress(C.wm, v, col);
    put('wing', v.spoiler, () => { const w = buildWing(v.spoiler, C.car, C.wm, Object.assign({ half: C.car.userData.half }, WOPT[C.key])), s = api.oyun && SIG[C.key + v.spoiler]; if (s) { const y = new THREE.Box3().setFromObject(w).min.y; w.scale.set(1 - (1 - s) * .6, s, 1); w.position.y = y * (1 - s); } return w; }); if (v.egz && !C.fab) C.fab = fabrika(C.car); if (C.fab) sok(C.fab, v.egz); put('tip', v.egz, () => buildTips(v.egz, C.car, api.oyun ? { k: 1.15, hat: api.oyun > 1 } : {}));
    C.films.forEach(e => { const F = FILM[v.film || 0]; e.visible = !!F; if (F) { if (!e.material) e.material = new THREE.MeshPhysicalMaterial({ transparent: true, roughness: .05, clearcoat: 1, side: 2, envMapIntensity: 1.2, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); e.material.color.set(F.color); e.material.opacity = F.opacity; e.material.metalness = F.metalness; e.material.envMapIntensity = F.env; const ev = F.krom ? kromEnv : null; if (e.material.envMap !== ev) { e.material.envMap = ev; e.material.needsUpdate = true; } } });
    C.v = v; C.fx = f;
  }
  function neon(C, time) { const n = api.neon(C.v, time), s = C.sz, on = !!n; pool.visible = on; if (on) { pool.scale.set(s.x * 2.35, s.z * 1.62, 1); pool.material.color.set(n[0]); pool.material.opacity = .95 * n[1]; } sun.intensity = on ? tab === 'neon' ? 1 : 1.7 : 2; }
  function shoot(C, w, h, P) {
    cam.aspect = w / h; const L = C.sz.z, hx = Math.atan(Math.tan(HF * D2R) * cam.aspect), lf = P.lift || 0, a = P.az * D2R, e = P.el * D2R, wide = (Math.abs(Math.sin(a)) * L + Math.abs(Math.cos(a)) * C.sz.x) / 2 + .18, tall = C.sz.y / 2 + .32 + Math.sin(e) * L * .3, dist = Math.max(wide / Math.tan(hx), tall / Math.tan(HF * D2R)) / P.z + L * .18, t = new THREE.Vector3(...P.t); t.y += lf; lifti(C, lf); blob.material.opacity = .85 - Math.min(.5, lf * .5);
    cam.position.set(t.x + Math.sin(a) * Math.cos(e) * dist, t.y + Math.sin(e) * dist, t.z + Math.cos(a) * Math.cos(e) * dist); if (lf) cam.position.y = Math.max(.2, cam.position.y); cam.lookAt(t); cam.updateProjectionMatrix();
    blob.scale.set(C.sz.x * 1.5, C.sz.z * 1.36, 1); const c = C.car; if (c.parent !== holder) { holder.clear(); holder.add(c); }
    const lift = (C.fx === 'hover' ? .16 : 0) + lf; R.clear();
    R.shadowMap.autoUpdate = false; holder.scale.y = LF.scale.y = -1; holder.position.y = -lift; const hide = [floor, shade, blob, pool]; const vis = hide.map(o => o.visible); hide.forEach(o => { o.visible = false; }); R.render(scene, cam); // zemindeki yansıma
    hide.forEach((o, i) => { o.visible = vis[i]; }); holder.scale.y = LF.scale.y = 1; holder.position.y = lift; R.shadowMap.autoUpdate = true; R.shadowMap.needsUpdate = true; scene.background = null; R.clearDepth(); R.render(scene, cam); scene.background = bg;
  }
  const aim = (C, name) => { const yan = name === 'egzoz' && C.key === 'g63', up = !yan && api.oyun > 1 && name === 'egzoz', [az, el, z, t] = yan ? [116, 5, 1.5, [.8, .26, -.16]] : up ? [152, -9, 1.5, [0, .3, -.3]] : api.oyun && VIEW_OYUN[name] || VIEW[name] || VIEW.boya, s = C.sz; return { az, el, z, lift: up ? 1.1 : 0, t: t ? [t[0] * s.x / 2, t[3] && api.oyun ? C.car.userData.rr : t[1] * s.y, t[3] ? C.car.userData.rc[1] : t[2] * s.z / 2] : [0, s.y * .46, 0] }; };
  function goTo(name) { const b = aim(cur, name), d = ((b.az - pose.az) % 360 + 540) % 360 - 180; Object.assign(from, pose, { t: [...pose.t] }); Object.assign(to, b, { az: pose.az + d }); k = 0; }
  function size() { const r = Math.min(2, devicePixelRatio || 1), w = box.clientWidth, h = box.clientHeight; if (!w) return false; if (w !== W || h !== H || R.getPixelRatio() !== r) { W = w; H = h; R.setPixelRatio(r); R.setSize(w, h, false); dirty = true; } return true; }
  let last = 0; function tick(now) {
    raf = 0; if (!box || !box.isConnected) { alive = false; return; } raf = requestAnimationFrame(tick); const dt = Math.min(.05, (now - last) / 1000); last = now; if (!cur || !size()) return;
    if (k < 1) { k = Math.min(1, k + dt / .7); const q = ease(k); for (const f of ['az', 'el', 'z', 'lift']) pose[f] = from[f] + (to[f] - from[f]) * q; pose.t = from.t.map((x, i) => x + (to.t[i] - x) * q); dirty = true; }
    if (spin > 0) { spin = Math.max(0, spin - dt / 1.6); const a = -11 * spin * spin; cur.wall.children.forEach(h => (h.userData.turn || []).forEach(e => { e.rotation.z = e.userData.r0 + a; e.position.copy(e.userData.p0).applyAxisAngle(Z1, a); })); dirty = true; }
    if (cur.v.nfx && cur.v.neon || cur.fx === 'rainbow') dirty = true;
    if (dirty) { neon(cur, now / 1000); if (cur.fx === 'rainbow') { cur.car.userData.col.setHSL(now / 9000 % 1, .75, .42); } shoot(cur, W, H, pose); dirty = false; el.style.opacity = 1; }
    if (jobs.length && k >= 1 && spin <= 0 && !drag) { const j = jobs.shift(); if (j.c.isConnected && j.C === cur) snap(j); }
  }
  const Z1 = new THREE.Vector3(0, 0, 1), snaps = new Map(); let rimScene = null;
  function snap(j) { // seçenek kartlarının resmi
    const w = Math.round(j.c.clientWidth * 2) || 240, h = Math.round(j.c.clientHeight * 2) || 160, old = cur.v, r = R.getPixelRatio(); R.setPixelRatio(1); R.setSize(w * 2, h * 2, false);
    if (j.rim) { if (!rimScene) { rimScene = new THREE.Scene(); rimScene.environment = env; const l = new THREE.DirectionalLight('#fff6e8', 2.6); l.position.set(-3, 6, 7); rimScene.add(l); } const o = buildRim(j.rim, api.rim[j.v.rim || 0], {}); o.userData.M.cal.color.set(KAL[j.v.kal || 0]); const t = new THREE.Mesh(tyre(1.24, 1, .7), new THREE.MeshStandardMaterial({ color: '#17181b', roughness: .8, side: 2 })), G = new THREE.Group(); G.add(o, t); G.rotation.y = -.42; rimScene.add(G); const c = new THREE.PerspectiveCamera(20, w / h, .1, 30); c.position.set(0, 0, 8.2); c.lookAt(-.05, 0, -.2); R.setClearColor('#000', 0); R.clear(); R.render(rimScene, c); rimScene.remove(G); G.traverse(e => { if (e.geometry) e.geometry.dispose(); }); }
    else { apply(cur, j.v); neon(cur, 1); shoot(cur, w, h, Object.assign(aim(cur, j.view), j.z ? { z: j.z } : {})); apply(cur, old); }
    j.c.width = w; j.c.height = h; const g = j.c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(el, 0, 0, w, h); const s = document.createElement('canvas'); s.width = w; s.height = h; s.getContext('2d').drawImage(j.c, 0, 0); snaps.set(j.id, s); if (snaps.size > 160) snaps.delete(snaps.keys().next().value); j.c.classList.add('hazir');
    R.setPixelRatio(r); R.setSize(W, H, false); shootNow();
  }
  const shootNow = () => { neon(cur, performance.now() / 1000); shoot(cur, W, H, pose); };
  el.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; el.setPointerCapture(e.pointerId); k = 1; });
  el.addEventListener('pointermove', e => { if (!drag) return; pose.az -= (e.clientX - drag[0]) * .45; pose.el = Math.max(pose.lift > .5 ? -9 : 2, Math.min(62, pose.el + (e.clientY - drag[1]) * .3)); drag = [e.clientX, e.clientY]; dirty = true; });
  el.addEventListener('pointerup', () => { drag = null; }); el.addEventListener('pointercancel', () => { drag = null; });
  el.addEventListener('wheel', e => { e.preventDefault(); k = 1; pose.z = Math.max(.75, Math.min(3, pose.z * Math.exp(-e.deltaY * .0011))); if (pose.z < 1.15) pose.t = aim(cur, pose.lift ? 'egzoz' : 'boya').t; dirty = true; }, { passive: false });
  return {
    el, get hazir() { return !!cur; }, cizildi: () => cur && !yuk && !dirty && k >= 1 && !jobs.length && spin <= 0,
    async goster(b, v, t, cards) { // b: sahne kutusu, v: görünüş, t: sekme, cards: [{c, v, view, rim, id}]
      box = b; el.style.opacity = cur && cur.key === api.model(v.m) ? 1 : 0; b.prepend(el); const key = api.model(v.m), ilk = !cur || cur.key !== key, my = ++busy; yuk = true; const C = await getCar(key); if (my !== busy) return; yuk = false; const ov = cur === C && C.v; cur = C; apply(C, v);
      if (ilk) { Object.assign(pose, aim(C, 'on'), { az: 8 }); } if (ilk || t !== tab) { tab = t; goTo(t); } else if (ov && t === 'spoiler' && (ov.egz || 0) !== (v.egz || 0)) goTo('egzoz'); else if (ov && t === 'spoiler' && ov.spoiler !== v.spoiler) goTo('spoiler');
      if (ov && v.jant && (ov.jant || 0) !== v.jant || t === 'jant' && ilk) spin = 1; dirty = true;
      jobs = []; (cards || []).forEach(c => { c.id = c.rim ? ['r', c.rim, c.v.rim, c.v.kal, c.c.clientWidth].join() : [c.view, c.c.clientWidth, JSON.stringify(c.v)].join(); const s = snaps.get(c.id); if (s) { c.c.width = s.width; c.c.height = s.height; c.c.getContext('2d').drawImage(s, 0, 0); c.c.classList.add('hazir'); } else jobs.push(Object.assign(c, { C })); });
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    },
    cevir(d) { if (!cur) return; const a = Math.round(pose.az / 45) * 45 + d * 45; Object.assign(from, pose, { t: [...pose.t] }); Object.assign(to, aim(cur, tab === 'egzoz' ? 'egzoz' : 'boya'), { az: a }); k = 0; },
    poz(p) { Object.assign(pose, p); k = 1; dirty = true; }, _: { tik() { if (raf) cancelAnimationFrame(raf); tick(last + 50); }, cek(C, w, h, v) { neon(C, 1); shoot(C, w, h, aim(C, v)); }, R, scene, cam, get cur() { return cur; }, pose, aim },
  };
}
