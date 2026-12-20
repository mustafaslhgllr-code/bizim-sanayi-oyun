// İndirilen modelleri açar: gerçek boya getirir (metre), burnu +z yönüne çevirir, yere oturtur.
import * as THREE from './three.module.js';
import { GLTFLoader } from './jsm/loaders/GLTFLoader.js?v=65';
import { MeshoptDecoder } from './jsm/libs/meshopt_decoder.module.js?v=1'; // kucuk/ içindeki modeller meshopt ile sıkıştırıldı

export const LEN = { murat: 4.26, r12: 4.34, broadway: 4.07, vosvos: 4.07, clio: 3.84, i20: 4.04, leon: 4.18, bmw: 4.67, merco: 5.25, audi: 4.94, lambo: 5.02, bugatti: 4.54, mclaren: 4.54, f458: 4.53, g63: 4.87, amggt: 4.55 };
const KP = () => globalThis.GERCEK ? 'attribute vec3 kp;\nvoid main() { vP = kp;' : 'void main() { vP = position;'; // canlı stüdyoda desenler oyuncak ölçüsüne göre oturur
export const FLIP = { r12: 1, leon: 1, audi: 1 }; // burnu arkaya bakanlar
export async function openGlb(url) {
  const key = url.match(/(\w+)\.glb/)[1], gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url), root = new THREE.Group(), js = gltf.parser.json; root.add(gltf.scene);
  // eski "specular glossiness" malzemelerinin rengi ve dokusu
  const done = new Map(), jobs = []; gltf.scene.traverse(o => { if (!o.isMesh) return; const a = gltf.parser.associations.get(o.material), d = a && js.materials[a.materials], s = d && d.extensions && d.extensions.KHR_materials_pbrSpecularGlossiness; if (s && !done.has(o.material)) { done.set(o.material, 1); const m = o.material; jobs.push((async () => { if (s.diffuseFactor) { m.color.setRGB(...s.diffuseFactor.slice(0, 3)); if (d.alphaMode === 'BLEND') m.opacity = s.diffuseFactor[3]; } m.metalness = 0; m.roughness = 1 - (s.glossinessFactor === undefined ? 1 : s.glossinessFactor) * .85; if (s.diffuseTexture) { m.map = await gltf.parser.getDependency('texture', s.diffuseTexture.index); m.map.colorSpace = THREE.SRGBColorSpace; } m.needsUpdate = true; })()); } });
  await Promise.all(jobs);
  if (key === 'amggt') { const z = []; gltf.scene.traverse(o => { if (o.isMesh && o.material.name === 'Material.035') z.push(o); }); z.forEach(o => o.parent.remove(o)); } // modelle gelen zemin
  root.updateMatrixWorld(true); let b = new THREE.Box3().setFromObject(root), s = b.getSize(new THREE.Vector3());
  if (s.x > s.z) gltf.scene.rotation.y += Math.PI / 2; if (FLIP[key]) gltf.scene.rotation.y += Math.PI;
  if (key === 'leon' || key === 'amggt') { // model hafif çarpık duruyor, en dar açıya çevir
    const base = gltf.scene.rotation.y; let best = [1e9, 0]; for (let d = -14; d <= 14; d++) { gltf.scene.rotation.y = base + d * Math.PI / 180; root.updateMatrixWorld(true); const q = new THREE.Box3().setFromObject(root, true).getSize(new THREE.Vector3()), w = Math.min(q.x, q.z); if (w < best[0]) best = [w, d]; }
    gltf.scene.rotation.y = base + (best[1] - (key === 'leon' ? 6 : 0)) * Math.PI / 180; root.updateMatrixWorld(true); s = new THREE.Box3().setFromObject(root, true).getSize(new THREE.Vector3());
  }
  const k = LEN[key] / Math.max(s.x, s.z); root.scale.setScalar(k); root.updateMatrixWorld(true); b = new THREE.Box3().setFromObject(root, true); const c = b.getCenter(new THREE.Vector3()); root.position.set(-c.x, -b.min.y, -c.z);
  const out = new THREE.Group(); out.add(root); out.updateMatrixWorld(true); return { root: out, size: b.getSize(new THREE.Vector3()), key };
}

// len/wid/hei: oyundaki boyut (metre), wheel: teker büyütme, body: boyanan malzeme, tyre: lastik malzemesi ya da [arka z, ön z, yarıçap], cut: sökülecek parçalar
export const CARS = {
  murat:    { body: /material_0/, mode: 'murat', tyre: [-1.03, 1.40, .3], len: 3.3, wid: 1.86, hei: 1.6, roof: 1.3, wheel: 1.22, cut: (b, c) => b.min.y > 1.2 && b.max.z < .35 && b.min.z > -.6 },
  r12:      { body: /^Main$/, mode: 'lum', ref: .62, tyre: [-1.127, 1.286, .305], steer: 30.5, gray: 1, len: 3.35, wid: 1.86, hei: 1.6, wheel: 1.18 },
  broadway: { body: /^Paint$/, mode: 'lum', ref: .86, tyre: /^Tire$/, len: 3.25, wid: 1.88, hei: 1.58, wheel: 1.24 },
  vosvos:   { body: /lambert1/, mode: 'vosvos', tyre: [-1.08, 1.30, .34], len: 3.15, wid: 1.84, hei: (globalThis.ESKI ? 1.72 : 1.66), roof: 1.4, wheel: 1.12, cut: b => b.min.y > 1.28 },
  clio:     { body: /carpaint/, tyre: /tyre/, len: 3.15, wid: 2.02, hei: 1.62, roof: 1.37, wheel: 1.16, cut: b => b.max.y > 1.45 && b.max.x - b.min.x < .12 },
  i20:      { body: /^material_1$/, tyre: /^material_12$/, len: 3.2, wid: 1.98, hei: 1.66, wheel: 1.18, fix: 'i20' },
  leon:     { body: /Bumprearok0011Mtl/, tyre: /Ratas0031Mtl/, len: 3.25, wid: 1.98, hei: 1.62, roof: 1.42, wheel: 1.14, cut: b => b.max.y > 1.5 && b.max.x - b.min.x < .12 },
  bmw:      { body: /ARm4_main/, tyre: /Scene_-_Root/, len: 3.45, wid: 2.06, hei: (globalThis.ESKI ? 1.56 : 1.47), wheel: 1.14 },
  merco:    { body: /^sw222_paint$/, tyre: /Scene_-_Root/, len: 3.65, wid: 2.1, hei: (globalThis.ESKI ? 1.6 : 1.5), wheel: 1.16 },
  audi:     { body: /Metallic/, tyre: /^material_2$/, len: 3.55, wid: 2.08, hei: (globalThis.ESKI ? 1.58 : 1.49), wheel: 1.16 },
  lambo:    { body: /^material_20$/, tyre: /^wheel$/, len: 3.6, wid: 2.16, hei: 1.4, wheel: 1.1 },
  bugatti:  { body: /Meshpart7[01]Mtl/, tyre: /Neumatico/, len: 3.5, wid: 2.12, hei: (globalThis.ESKI ? 1.4 : 1.35), wheel: 1.16 },
  mclaren:  { body: /PaintTNR/, tyre: /TireBlur/, len: 3.5, wid: 2.1, hei: (globalThis.ESKI ? 1.4 : 1.32), wheel: 1.14 },
  f458:     { body: /^Fphong1SG1$/, tyre: /^Fphong15SG1$/, len: 3.5, wid: 2.1, hei: 1.42, wheel: 1.14 },
  g63:      { body: /^bodypaint$/, tyre: /^Scene_-_Root\.002$/, len: 3.45, wid: 2.14, hei: 1.95, wheel: 1.14 },
  amggt:    { body: /^Material\.001$/, tyre: /^Material\.023$/, duz: 1, len: 3.5, wid: 2.12, hei: 1.36, wheel: 1.16 },
};
CARS.disko = Object.assign({}, CARS.vosvos, { file: 'vosvos', clean: true }); // pası ve yazıları silinmiş parti arabası
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Birbirine bağlı üçgen gruplarını bulur (teker, tabela gibi parçaları ayırmak için)
export function pieces(pos, idx) {
  const n = pos.length / 3, key = new Map(), weld = new Int32Array(n), up = []; for (let i = 0; i < n; i++) { const k = Math.round(pos[i * 3] * 2e3) * 73856093 ^ Math.round(pos[i * 3 + 1] * 2e3) * 19349663 ^ Math.round(pos[i * 3 + 2] * 2e3) * 83492791; let v = key.get(k); if (v === undefined) { v = up.length; up.push(v); key.set(k, v); } weld[i] = v; }
  const find = a => { while (up[a] !== a) { up[a] = up[up[a]]; a = up[a]; } return a; }; for (let i = 0; i < idx.length; i += 3) { const a = find(weld[idx[i]]), b = find(weld[idx[i + 1]]); up[b] = a; up[find(weld[idx[i + 2]])] = a; }
  const out = new Map(); for (let i = 0; i < idx.length; i += 3) { const r = find(weld[idx[i]]); let q = out.get(r); if (!q) out.set(r, q = { t: [], b: new THREE.Box3() }); q.t.push(idx[i], idx[i + 1], idx[i + 2]); for (let j = 0; j < 3; j++) { const v = idx[i + j] * 3; q.b.expandByPoint(new THREE.Vector3(pos[v], pos[v + 1], pos[v + 2])); } }
  return [...out.values()];
}
export async function prepCar(key, real) {
  const C = CARS[key], { root } = await openGlb(globalThis.GLB_URL && GLB_URL[C.file || key] ? GLB_URL[C.file || key] + '#' + (C.file || key) + '.glb' : new URL(globalThis.GLB_DIR || './kucuk/', import.meta.url) + (C.file || key) + '.glb'), v = new THREE.Vector3(), nm = new THREE.Matrix3(), raw = [];
  root.traverse(o => { if (!o.isMesh) return; const g = o.geometry, P = g.attributes.position, Q = g.attributes.normal, pos = new Float32Array(P.count * 3), nor = new Float32Array(P.count * 3); nm.getNormalMatrix(o.matrixWorld); const neg = o.matrixWorld.determinant() < 0;
    if (!Q) g.computeVertexNormals(); const N = g.attributes.normal; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld).toArray(pos, i * 3); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize().toArray(nor, i * 3); }
    let idx = g.index ? Array.from(g.index.array) : [...Array(P.count).keys()]; if (neg) for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]]; 
    if (key === 'lambo') for (let i = 0; i < idx.length; i += 3) { // ters dönmüş üçgenler
      const [a, b, c] = [idx[i], idx[i + 1], idx[i + 2]].map(j => new THREE.Vector3().fromArray(pos, j * 3)), f = b.sub(a).cross(c.sub(a)); let d = 0; for (let j = 0; j < 3; j++) d += f.dot(v.fromArray(nor, idx[i + j] * 3)); if (d < 0) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]]; }
    if (key === 'murat' && !globalThis.ESKICAM) { const q = ayna(g, pos, nor, idx); raw.push({ o, g: q.g, pos: q.pos, nor: q.nor, idx: q.idx }); tabela(q.pos, q.nor); sand(q.pos, q.nor, q.idx); return; }
    if (key === 'murat') for (let i = 0; i < pos.length; i += 3) if (pos[i + 1] > 1.28 && Math.abs(pos[i]) < .45 && pos[i + 2] > -.45 && pos[i + 2] < .25) { const t = 1.323 - .03 * Math.max(0, pos[i + 2] + .3) - .03 * pos[i] * pos[i]; if (pos[i + 1] > t - .012) { pos[i + 1] = t; nor[i] = .06 * pos[i]; nor[i + 1] = 1; nor[i + 2] = .03; } } // taksi tabelası
    if (key === 'murat' && !globalThis.ESKI) sand(pos, nor, idx);
    if (C.ayna) { const q = ayna(g, pos, nor, idx); raw.push({ o, g: q.g, pos: q.pos, nor: q.nor, idx: q.idx }); return; } // iki yanı farklı modellenmiş: sol yarı sağa aynalanır
    raw.push({ o, g, pos, nor, idx }); });
  if (!globalThis.ESKI && !/bugatti|mclaren/.test(key)) { const tb = new THREE.Box3(); raw.forEach(m => tb.union(new THREE.Box3().setFromArray(m.pos)));
    raw.forEach(m => { const keep = []; let cut = 0; pieces(m.pos, m.idx).forEach(q => { const b = q.b, w = b.max.x - b.min.x, l = b.max.z - b.min.z; if (w < .16 && l < .4 && Math.abs(b.min.x + b.max.x) < .3 && b.min.y > (C.roof || tb.max.y) * .9 && b.min.z > -1.6 && b.max.z < .3) { cut++; return; } for (const i of q.t) keep.push(i); }); if (cut) { m.idx = keep; (globalThis.KESIK = globalThis.KESIK || {})[key] = (globalThis.KESIK[key] || 0) + cut; } }); }
  let z1, z2, r; if (Array.isArray(C.tyre)) [z1, z2, r] = C.tyre; else { const b = new THREE.Box3(); raw.filter(m => C.tyre.test(m.o.material.name)).forEach(m => pieces(m.pos, m.idx).filter(q => q.b.max.y < 1).forEach(q => b.union(q.b))); r = (b.max.y - b.min.y) / 2; z1 = b.min.z + r; z2 = b.max.z - r; }
  // boyalı gövdenin ölçüsü (aynalar ve antenler hariç genişlik)
  const bb = new THREE.Box3(); raw.forEach(m => { if (globalThis.ESKI) bb.union(new THREE.Box3().setFromArray(m.pos)); else for (const i of m.idx) bb.expandByPoint(v.fromArray(m.pos, i * 3)); }); const xs = []; raw.filter(m => C.body.test(m.o.material.name)).forEach(m => { for (let i = 0; i < m.pos.length; i += 3) if (m.pos[i + 1] < .8 && m.pos[i + 1] > .25) xs.push(Math.abs(m.pos[i])); }); xs.sort((a, b) => a - b); const half = xs[Math.floor(xs.length * .995)], roof = C.roof || bb.max.y;
  const A = bb.min.z - .05, B = bb.max.z + .05, near = z => Math.max(...[z1, z2].map(c => 1 - smooth(r * 1.1, r * 1.1 + .25, Math.abs(z - c)))), NN = 600;
  let k = .7; const rate = z => { const a = near(z), o = z > z1 && z < z2 ? k * .88 : k * 1.12; return o + (1 - o) * a; }, total = () => { let s = 0; for (let i = 0; i < NN; i++) s += rate(A + (B - A) * (i + .5) / NN) * (B - A) / NN; return s; };
  let lo = .05, hi = 1.6; for (let i = 0; i < 30; i++) { k = (lo + hi) / 2; total() > C.len ? hi = k : lo = k; }
  const acc = [0]; for (let i = 0; i < NN; i++) acc.push(acc[i] + rate(A + (B - A) * (i + .5) / NN) * (B - A) / NN); const Z = z => { const f = Math.max(0, Math.min(NN - .001, (z - A) / (B - A) * NN)), i = Math.floor(f); return acc[i] + (acc[i + 1] - acc[i]) * (f - i) - acc[NN] / 2; };
  const flat = z => ((z - A) / (B - A) - .5) * acc[NN], y0 = r * 2.02, y1 = y0 + (C.soft || .3), mixAt = y => globalThis.ESKI ? 0 : smooth(y0, y1, y), ZY = (y, z) => { const k = mixAt(y); return Z(z) * (1 - k) + flat(z) * k; };
  const duz = {}; if (C.duz) { // ön tekerler kırık gelmiş: lastiğin en ince göründüğü açıyı bulup düzelt
    for (const s of [-1, 1]) { const T = []; raw.filter(m => !Array.isArray(C.tyre) && C.tyre.test(m.o.material.name)).forEach(m => { for (let i = 0; i < m.pos.length; i += 3) if (Math.sign(m.pos[i]) === s && Math.abs(m.pos[i + 2] - z2) < r * 1.3 && m.pos[i + 1] < r * 2.1) T.push(m.pos[i], m.pos[i + 2]); }); if (!T.length) continue;
      let x0 = 9, x1 = -9; for (let i = 0; i < T.length; i += 2) { x0 = Math.min(x0, T[i]); x1 = Math.max(x1, T[i]); } const cx = (x0 + x1) / 2; let best = [9, 0];
      for (let d = -40; d <= 40; d += .5) { const a = d * Math.PI / 180, c = Math.cos(a), q = Math.sin(a); let lo = 9, hi = -9; for (let i = 0; i < T.length; i += 2) { const x = cx + (T[i] - cx) * c + (T[i + 1] - z2) * q; lo = Math.min(lo, x); hi = Math.max(hi, x); } if (hi - lo < best[0]) best = [hi - lo, d]; }
      duz[s] = { a: best[1] * Math.PI / 180, cx }; } globalThis.DUZ = duz; }
  const wide = C.wid / 2 / half, tall = C.hei / roof, W = C.wheel, rise = r * W - r * tall, car = new THREE.Group(), tyreMat = m => !Array.isArray(C.tyre) && C.tyre.test(m);
  for (const m of raw) {
    const name = m.o.material.name, ps = pieces(m.pos, m.idx), wheelOf = new Int8Array(m.pos.length / 3), keep = [[], []];
    ps.forEach(q => { const b = q.b, cz = Math.abs((b.min.z + b.max.z) / 2 - z1) < Math.abs((b.min.z + b.max.z) / 2 - z2) ? z1 : z2, R = r * (key === 'murat' ? 1.2 : 1.07), side = Math.min(Math.abs(b.min.x), Math.abs(b.max.x)) > half * .45 && b.min.x * b.max.x > 0, inW = side && b.min.z > cz - R && b.max.z < cz + R && b.max.y < r + R && (b.max.y < r * 2.02 || tyreMat(name));
      if (C.cut && !inW && C.cut(b)) return; if (inW) q.t.forEach(i => { wheelOf[i] = cz === z1 ? 1 : 2; }); if (inW || key !== 'murat') { for (const i of q.t) keep[inW ? 1 : 0].push(i); return; }
      for (let i = 0; i < q.t.length; i += 3) { const t = [q.t[i], q.t[i + 1], q.t[i + 2]], in3 = t.every(j => { const z = m.pos[j * 3 + 2], c = Math.abs(z - z1) < Math.abs(z - z2) ? z1 : z2; return Math.abs(m.pos[j * 3]) > .5 && Math.hypot(m.pos[j * 3 + 1] - r, z - c) < r * 1.04; }); keep[in3 ? 1 : 0].push(...t); } });
    const n = new THREE.Vector3(), place = teker => { const np = new Float32Array(m.pos.length), nn = new Float32Array(m.pos.length);
    for (let i = 0; i < np.length; i += 3) { let x = m.pos[i], y = m.pos[i + 1], z = m.pos[i + 2]; const w = teker ? Math.abs(z - z1) < Math.abs(z - z2) ? 1 : 2 : 0; n.fromArray(m.nor, i);
      const D = w === 2 && duz[Math.sign(x)]; if (D) { const c = Math.cos(D.a), q = Math.sin(D.a), dx = x - D.cx, dz = z - z2; x = D.cx + dx * c + dz * q; z = z2 - dx * q + dz * c; n.set(n.x * c + n.z * q, n.y, -n.x * q + n.z * c); }
      if (w === 2 && C.steer) { const a = C.steer * Math.PI / 180, c = Math.cos(a), q = Math.sin(a), cx = Math.sign(x) * .69, dx = x - cx, dz = z - z2; x = cx + dx * c + dz * q; z = z2 - dx * q + dz * c; n.set(n.x * c + n.z * q, n.y, -n.x * q + n.z * c); }
      if (w) { const c = w === 1 ? z1 : z2, sx = Math.sign(x); v.set(sx * (half * wide - (half - Math.abs(x)) * W), y * W, Z(c) + (z - c) * W); } else { v.set(x * wide, y * tall + rise * .75, ZY(y, z)); const Fz = (ZY(y, z + .004) - ZY(y, z - .004)) / .008 || 1, Fy = (ZY(y + .004, z) - ZY(y - .004, z)) / .008, nz = n.z / Fz; n.set(n.x / wide, (n.y - nz * Fy) / tall, nz).normalize(); }
      v.toArray(np, i); n.toArray(nn, i); } if (!teker && key === 'murat' && !globalThis.ESKICAM) duzle(np, nn); return [np, nn]; };
    let parts = keep.map((t, w) => [t, w, false]); if (key === 'i20' && name === 'material_11') { const f = [], b = []; for (let i = 0; i < keep[0].length; i += 3) (m.pos[keep[0][i] * 3 + 2] < -1 ? b : f).push(...keep[0].slice(i, i + 3)); parts = [[f, 0, false], [b, 0, true], [keep[1], 1, false]]; }
    parts.forEach(([t, w, back]) => { if (!t.length) return; const [np, nn] = place(w); const g = new THREE.BufferGeometry(); for (const a in m.g.attributes) if (/^(uv\d?|color)$/.test(a)) g.setAttribute(a, m.g.attributes[a]); g.setAttribute('position', new THREE.BufferAttribute(np, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nn, 3)); g.setAttribute('ham', new THREE.BufferAttribute(m.pos, 3)); g.setIndex(t);
      const mat = m.o.material.clone(); if (mat.transmission > 0) { mat.transmission = 0; mat.transparent = true; mat.opacity = Math.min(mat.opacity, .4); } const e = new THREE.Mesh(g, mat); e.castShadow = !(mat.transparent && mat.opacity < .95); e.receiveShadow = true; e.userData = { back, w: !!w, k: name, b: C.body.test(name) && (!w || !!C.mode && C.mode !== 'lum') }; car.add(e); });
  }
  if (key === 'murat' && !globalThis.ESKICAM) muratCam(car);
  const bx = new THREE.Box3(); car.children.forEach(e => { const I = e.geometry.index.array, P = e.geometry.attributes.position; for (let i = 0; i < I.length; i += 7) bx.expandByPoint(v.fromBufferAttribute(P, I[i])); }); car.position.y = 0;
  car.userData = { size: bx.getSize(new THREE.Vector3()), front: 1, key, zc: [Z(z1), Z(z2)], r: r * W, k, half: half * wide };
  if (real) { // Z ve ZY'nin tersi ikili aramayla bulunur
    const inv = (f, t) => { let a = A - .3, b = B + .3; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; f(m) > t ? b = m : a = m; } return (a + b) / 2; }, mid = (A + B) / 2, nn = new THREE.Vector3();
    car.children.forEach(e => { const g = e.geometry, P = g.attributes.position, N = g.attributes.normal, np = new Float32Array(P.count * 3); g.setAttribute('kp', P); const yeni = !g.attributes.ham, teker = e.userData.w; g.setAttribute('normal', N.clone()); const Q = g.attributes.normal;
      for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); nn.fromBufferAttribute(N, i);
        if (teker) { const c = Math.abs(z - Z(z1)) < Math.abs(z - Z(z2)) ? z1 : z2, s = Math.sign(x); np.set([s * (half - (half * wide - Math.abs(x)) / W), y / W, c + (z - Z(c)) / W - mid], i * 3); }
        else { const yy = (y - rise * .75) / tall, zz = inv(q => ZY(yy, q), z), Fz = (ZY(yy, zz + .004) - ZY(yy, zz - .004)) / .008 || 1, Fy = (ZY(yy + .004, zz) - ZY(yy - .004, zz)) / .008; np.set([x / wide, yy, zz - mid], i * 3); nn.set(nn.x * wide, nn.y * tall + nn.z * Fy, nn.z * Fz).normalize(); nn.toArray(Q.array, i * 3); } }
      g.setAttribute('position', new THREE.BufferAttribute(np, 3)); if (yeni) g.setAttribute('ham', P); g.boundingBox = g.boundingSphere = null; });
    const rb = new THREE.Box3(); car.children.forEach(e => { e.geometry.computeBoundingBox(); if (!e.userData.w) rb.union(e.geometry.boundingBox); }); Object.assign(car.userData, { size: rb.getSize(new THREE.Vector3()), box: rb, rc: [z1 - mid, z2 - mid], rr: r, half });
  }
  return car;
}
// Murat'ın camları: modelin eğri camları kesilir, yerine düzgün parçalar takılır (yan: z,y  ön/arka: x,y)
const CAM = { arkaYan: [[-.548, 1.496], [-.107, 1.496], [-.089, 1.067], [-.72, 1.067], [-.745, 1.15]], onYan: [[-.011, 1.496], [.335, 1.49], [.39, 1.44], [.50, 1.16], [.50, 1.067], [-.004, 1.067]], on: [[-.585, 1.53], [.585, 1.53], [.735, 1.085], [-.735, 1.085]], arka: [[-.6, 1.52], [.6, 1.52], [.73, 1.165], [-.73, 1.165]] };
const SON = (x, y) => .578 - (y - 1.24) * .64 - .035 * x * x, SARKA = (x, y) => -1.008 + (y - 1.24) * .7875 + .025 * x * x, SYAN = (z, y) => .776 - (y - 1.24) * .3 - .02 * Math.max(0, z) - 1.7 * Math.max(0, z - .24) * Math.max(0, y - 1.34), KAPUT = (x, z) => 1.054 + .06 * (.92 - z) - .05 * x * x;
const kenar = P => { const cx = P.reduce((a, q) => a + q[0], 0) / P.length, cy = P.reduce((a, q) => a + q[1], 0) / P.length; return P.map((a, i) => { const b = P[(i + 1) % P.length]; let nx = b[1] - a[1], ny = a[0] - b[0]; const L = Math.hypot(nx, ny); nx /= L; ny /= L; if ((cx - a[0]) * nx + (cy - a[1]) * ny > 0) { nx = -nx; ny = -ny; } return [a[0], a[1], nx, ny]; }); };
const icte = (P, u, v) => Math.max(...kenar(P).map(([a, b, c, d]) => (u - a) * c + (v - b) * d));
const uzak = (P, v) => kenar(P).map(e => e.map(x => x.toFixed(4))).map(([a, b, c, d]) => `dot(${v} - vec2(${a}, ${b}), vec2(${c}, ${d}))`).reduce((a, b) => `max(${a}, ${b})`);
const MURATCAM = `{ vec2 yz = vec2(vP.z, vP.y), xy = vP.xy; float ax = abs(vP.x), ds = min(${uzak(CAM.arkaYan, 'yz')}, ${uzak(CAM.onYan, 'yz')}), df = vP.z > 0. ? ${uzak(CAM.on, 'xy')} : ${uzak(CAM.arka, 'xy')}, d = 1.;
  if (ax > .6 && ax < .85 - (vP.y - 1.06) * .25 && vP.z < .56 && vP.z > -.84) d = min(d, ds - .005); if (vP.z > .33 && vP.z < 1. || vP.z < -.66 && vP.z > -1.25) d = min(d, df);
  if (vP.z > .5 && vP.y > .985 && vP.y < 1.16) d = min(d, .05 + .08 * smoothstep(.79, .86, ax)); if (vP.z < -1.12 && vP.y > .955 && vP.y < 1.2) d = min(d, .05 + .08 * smoothstep(.79, .88, ax)); 
  if (vP.y > .95) diffuseColor.rgb = mix(diffuseColor.rgb, bT * .95, 1. - smoothstep(.05, .13, d)); }`;
// Cam bölgesindeki eski yüzeyi düzler: şişkinlikler yeni camın ve kaputun altına iner
function duzle(np, nn) {
  for (let i = 0; i < np.length; i += 3) { let x = np[i], y = np[i + 1], z = np[i + 2]; const ax = Math.abs(x);
    if (ax < .79 && z > .3 && z < 1.3 && y > .95) { const a = z - SON(x, y), b = y - KAPUT(x, z); if (a > -.014 && b > -.004) { if (a * .84 < b) { np[i + 2] = z - a - .014; nn.set([.15 * x, .54, .84], i); } else { np[i + 1] = y - b - .004; nn.set([.1 * x, .995, .06], i); } } else if (Math.abs(b) < .02 && z > .7) { np[i + 1] = KAPUT(x, z) - .004; nn.set([.1 * x, .995, .06], i); } }
    if (z < -.6 && z > -1.14 && y > 1.12 && y < 1.56 && icte(CAM.arka, x, y) < .02) { const a = z - SARKA(x, y); if (a < .012) np[i + 2] = z - a + .012; }
    if (ax > .6 && Math.min(icte(CAM.arkaYan, z, y), icte(CAM.onYan, z, y)) < .035) { const s = SYAN(z, y), a = ax - s; if (a > -.01 && a < .05) { np[i] = Math.sign(x) * (s - .01); nn.set([Math.sign(x) * .958, .287, 0], i); } } }
}
const yumusat = (P, r) => P.flatMap((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], to = q => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.min(r, L * .45) / L; return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; }, A = to(a), B = to(b); return [0, .2, .4, .6, .8, 1].map(t => [0, 1].map(j => (1 - t) * (1 - t) * A[j] + 2 * t * (1 - t) * p[j] + t * t * B[j])); });
const genislet = (P, w) => { const E = kenar(P), n = P.length; return P.map((_, i) => { const [a, b, c, d] = E[(i + n - 1) % n], [e, f, g, h] = E[i], p = a * c + b * d + w, q = e * g + f * h + w, D = c * h - d * g; return [(p * h - d * q) / D, (c * q - p * g) / D]; }); };
// Dışbükey bir şekli verilen yüzeye giydirir; at(u, v) uzaydaki noktayı verir
function giydir(P, at, nu = 72, nv = 6) {
  const us = P.map(p => p[0]), lo = Math.min(...us), hi = Math.max(...us), pos = [], idx = [];
  for (let i = 0; i <= nu; i++) { const u = lo + (hi - lo) * Math.min(.9999, Math.max(.0001, .5 - .5 * Math.cos(Math.PI * i / nu))); let a = 9, b = -9; P.forEach((p, j) => { const q = P[(j + 1) % P.length]; if ((p[0] - u) * (q[0] - u) > 0 || p[0] === q[0]) return; const v = p[1] + (q[1] - p[1]) * (u - p[0]) / (q[0] - p[0]); a = Math.min(a, v); b = Math.max(b, v); }); for (let j = 0; j <= nv; j++) pos.push(...at(u, a + (b - a) * j / nv)); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const k = i * (nv + 1) + j; idx.push(k, k + nv + 1, k + 1, k + 1, k + nv + 1, k + nv + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function muratCam(car) {
  const add = (g, m, k) => { const e = new THREE.Mesh(g, m); e.castShadow = false; e.receiveShadow = true; e.userData = { k, w: false, b: false }; car.add(e); return e; }, mat = (color, roughness, o) => new THREE.MeshPhysicalMaterial(Object.assign({ color, roughness, side: 2 }, o)), siyah = mat('#0b0c0f', .9, { specularIntensity: .15 }), krom = mat('#3b4048', .5);
  const cam = yan => { const m = mat('#1a232b', .14, { specularIntensity: yan ? .45 : .22, envMapIntensity: .6 }); m.onBeforeCompile = h => { h.vertexShader = h.vertexShader.replace('void main() {', 'varying vec3 vP;\n' + KP()); h.fragmentShader = h.fragmentShader.replace('void main() {', 'varying vec3 vP;\nvoid main() {').replace('#include <color_fragment>', `#include <color_fragment>
 { float up = smoothstep(1.06, 1.5, vP.y), e = ${yan ? 'vP.z' : 'vP.x * .62'} - (vP.y - 1.3) * .6, p = 0.; for (int i = 0; i < 2; i++) { float q = e - (i == 0 ? ${yan ? '-.34' : '-.2'} : ${yan ? '.17' : '9.'}); p += smoothstep(-.085, -.075, q) * (1. - smoothstep(.015, .025, q)) + .7 * smoothstep(.05, .058, q) * (1. - smoothstep(.078, .086, q)); } diffuseColor.rgb *= 1. + .9 * up; diffuseColor.rgb += vec3(.10, .135, .155) * p * ${yan ? '1.' : '.45'} * (.45 + .55 * up); }`); }; m.customProgramCacheKey = () => 'mcam' + yan; return m; };
  const tak = (P, at, yan, r = .045) => { add(giydir(yumusat(genislet(P, .02), r + .015), at(.002)), siyah, 'fitil'); add(giydir(yumusat(P, r), at(.007)), cam(yan), 'cam'); };
  for (const s of [-1, 1]) { const at = o => (z, y) => [s * (SYAN(z, y) + o), y, z]; tak(CAM.arkaYan, at, true, .035); tak(CAM.onYan, at, true, .035); add(giydir([[-.525, 1.494], [-.511, 1.494], [-.497, 1.069], [-.511, 1.069]], at(.011), 24), siyah, 'fitil'); }
  tak(CAM.on, o => (x, y) => [x, y + o * .54, SON(x, y) + o * .84], false); tak(CAM.arka, o => (x, y) => [x, y + o * .62, SARKA(x, y) - o * .78], false);
  // kaputla cam arası siyah ızgara ve silecekler
  const dip = x => SON(x, 1.06), iz = []; add(giydir([[-.69, 0], [.69, 0], [.66, 1], [-.66, 1]], (x, t) => { const z = dip(x) - .004 + t * .075; return [x, KAPUT(x, z) + .003, z]; }, 40, 3), siyah, 'izgara');
  for (let i = -15; i <= 15; i++) { const x = i * .04, z = dip(x) + .036, e = add(new THREE.BoxGeometry(.016, .004, .042), mat('#2b2f36', .6), 'izgara'); e.geometry.translate(x, KAPUT(x, z) + .005, z); }
  const cubuk = (a, b, w, o, m) => { const P = ([x, y]) => new THREE.Vector3(x, y + o * .54, SON(x, y) + o * .84), A = P(a), B = P(b), g = new THREE.BoxGeometry(w, w, A.distanceTo(B)), q = new THREE.Object3D(); q.position.copy(A).add(B).multiplyScalar(.5); q.lookAt(B); q.updateMatrix(); g.applyMatrix4(q.matrix); add(g, m, 'silecek'); };
  for (const x of [.6, .06]) { cubuk([x, 1.062], [x - .27, 1.128], .013, .016, krom); cubuk([x - .03, 1.104], [x - .52, 1.152], .015, .012, siyah); }
  // arka panel: stoplar, sinyaller ve plaka
  const en = y => { let z = 0; car.children.forEach(e => { if (!e.userData.b || e.userData.w) return; const p = e.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (Math.abs(p.getY(i) - y) < .03 && Math.abs(p.getX(i)) < .7 && p.getZ(i) < -1.2) z = Math.min(z, p.getZ(i) - .05 * p.getX(i) ** 2); }); return z; }, z1 = en(.72), z2 = en(.92), AR = o => (x, y) => [x, y, z1 + (z2 - z1) * (y - .72) / .2 + .05 * x * x + .7 * Math.max(0, Math.abs(x) - .55) ** 2 - o], kutu = (a, b, c, d) => [[a, d], [b, d], [b, c], [a, c]];
  car.children.forEach(e => { if (!e.userData.b || e.userData.w) return; const p = e.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); if (Math.abs(x) > .785 || y < .655 || y > .975 || p.getZ(i) > -1.3) continue; const z = AR(-.008)(x, y)[2]; if (p.getZ(i) < z) p.setZ(i, z); } }); // eski stoplar panelin altına iner
  add(giydir(yumusat(kutu(-.775, .775, .672, .958), .03), AR(.004)), siyah, 'panel');
  const isik = c => mat(c, .18, { clearcoat: 1 }); for (const s of [-1, 1]) { const k = (a, b, m) => add(giydir(yumusat(s < 0 ? kutu(-b, -a, .692, .938) : kutu(a, b, .692, .938), .015), AR(.008), 24), m, 'stop'); k(.615, .755, isik('#b30d16')); k(.505, .607, isik('#d9701a')); k(.375, .497, isik('#b30d16')); }
  add(giydir(yumusat(kutu(-.24, .24, .735, .87), .012), AR(.008)), mat('#e9ecef', .35), 'plaka'); add(giydir(kutu(-.236, -.2, .739, .866), AR(.011), 4), mat('#1f4fb0', .4), 'plaka');
  [-.15, -.105, -.03, .015, .06, .13, .175].forEach(x => add(giydir(kutu(x, x + .03, .765, .84), AR(.011), 4), siyah, 'plaka'));
}
// Boya. Dokulu gövdelerde boyanın rengi değişir; kir, pas, cam ve yazılar dokudan gelir
export function paintCar(car, color) {
  const C = CARS[car.userData.key], col = new THREE.Color(color), U = car.userData.U = { uS: { value: 0 }, uRm: { value: 0 }, uRc: { value: new THREE.Color('#fff') }, uW: { value: new THREE.Vector3(car.userData.r, ...car.userData.zc) }, uFilm: { value: 0 } }; car.userData.col = col;
  car.children.forEach(e => { if (!e.userData.b) return; const old = e.userData.o = e.userData.o || e.material;
    if (!C.mode) { e.material = new THREE.MeshPhysicalMaterial({ color: col, metalness: .35, roughness: .36, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.05, side: old.side, normalMap: null }); e.material.onBeforeCompile = h => { h.uniforms.uT = { value: col }; Object.assign(h.uniforms, U); h.vertexShader = h.vertexShader.replace('void main() {', 'varying vec3 vP;\n' + KP()); h.fragmentShader = h.fragmentShader.replace('void main() {', 'uniform float uS; ' + UYG() + 'varying vec3 vP;\nvoid main() {').replace('#include <color_fragment>', '#include <color_fragment>\n' + STRIPE + (globalThis.GERCEK ? KAPLA() + ' diffuseColor.rgb = bT;' : ' diffuseColor.rgb *= sm;')); }; e.material.customProgramCacheKey = () => 'boya'; return; }
    const m = e.material = new THREE.MeshPhysicalMaterial({ map: old.map, normalMap: C.mode === 'murat' || C.clean ? null : old.normalMap, color: '#fff', metalness: C.mode === 'lum' ? .25 : .1, roughness: C.mode === 'lum' ? .36 : .5, roughnessMap: C.mode !== 'vosvos' || C.clean ? null : old.roughnessMap, clearcoat: C.mode === 'lum' || C.clean ? 1 : .35, clearcoatRoughness: .08, envMapIntensity: 1, side: old.side });
    const f = { lum: `float k = dot(diffuseColor.rgb, vec3(.3,.59,.11)) / ${(C.ref || 1).toFixed(3)}; float mx = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)), mn = min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b)), P = ${C.gray ? 'smoothstep(.15, .35, (mx - mn) / max(mx, .001))' : '1.'}; diffuseColor.rgb = mix(diffuseColor.rgb, bT * min(k * k, 1.15), P);`,
      murat: `float mx = max(diffuseColor.r, diffuseColor.g), s = (mx - diffuseColor.b) / max(mx, .001), P = smoothstep(.55, .8, s) * smoothstep(.12, .3, mx) * smoothstep(.16, .28, diffuseColor.g / max(diffuseColor.r, .001)); float sign = step(1.28, vH.y) * (1. - smoothstep(.3, .44, abs(vH.x))) * smoothstep(-.44, -.3, vH.z) * (1. - smoothstep(.12, .24, vH.z)); float by = .87 - (vH.z + 1.5) * .0333; float band = step(abs(vH.y - by), .058) * step(.66, abs(vH.x)) * step(-1.62, vH.z) * step(vH.z, 1.0); P = max(P, max(band, sign)); float l = mix(min(mx / .85, 1.1), .95, max(band, sign)); l = mix(l, .8, sign); float stop = step(vH.z, -1.98) * step(.42, abs(vH.x)) * step(.54, vH.y) * step(vH.y, .8) * (1. - smoothstep(.2, .6, P)) * smoothstep(.12, .25, mx); diffuseColor.rgb = mix(mix(diffuseColor.rgb, bT * l, P), vec3(.5, .012, .015) * (.6 + mx * .6), stop);`,
      vosvos: `vec3 c = diffuseColor.rgb; float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)), s = (mx - mn) / max(mx, .001); float cool = smoothstep(.02, .12, c.b - c.r), rg = c.r / max(c.g, .004), pink = smoothstep(.75, .98, c.b / max(c.g, .004)) * smoothstep(1.25, 1.6, rg) * (1. - smoothstep(9., 13., rg)) * smoothstep(.06, .16, c.r); float lamp = step(vH.z, -1.5) * step(.45, vH.y) * step(vH.y, .95) * step(.35, abs(vH.x)) * smoothstep(5., 7., rg) * smoothstep(.2, .3, c.r); pink *= 1. - lamp; float P = clamp(max(cool, pink), 0., 1.) * smoothstep(.12, .3, s) * smoothstep(.1, .25, mx); diffuseColor.rgb = mix(c, bT * clamp(mx / mix(.62, .5, pink), .5, 1.1), P); ${C.clean ? `float ax = abs(vH.x), zn = max(max(step(1.21, vH.y), step(.78, vH.z) * step(.7, vH.y) * (1. - smoothstep(.4, .46, ax)) * step(vH.z, 1.9)), max(step(.5, ax) * step(.36, vH.y) * step(vH.y, .86) * step(-.62, vH.z) * step(vH.z, .72), step(vH.z, -1.2) * step(.7, vH.y) * step(ax, .56) * step(vH.y, 1.0))); diffuseColor.rgb = mix(diffuseColor.rgb, bT * .88, zn);` : ''}` }[C.mode];
    m.onBeforeCompile = h => { h.uniforms.uT = { value: col }; Object.assign(h.uniforms, U); h.vertexShader = h.vertexShader.replace('void main() {', 'varying vec3 vP;\n' + KP()); h.vertexShader = h.vertexShader.replace('void main() {', 'attribute vec3 ham; varying vec3 vH;\nvoid main() { vH = ham;'); h.fragmentShader = h.fragmentShader.replace('void main() {', 'uniform vec3 uT, uRc, uW; uniform float uS, uRm; ' + UYG(1) + 'varying vec3 vH, vP;\nvoid main() {').replace('#include <map_fragment>', '#include <map_fragment>\n {' + STRIPE + KAPLA() + f + (C.mode === 'murat' && !e.userData.w && !globalThis.ESKICAM ? MURATCAM : '') + (e.userData.w || C.mode === 'murat' ? RIM : '') + '}'); }; m.customProgramCacheKey = () => C.mode + (C.clean ? 'temiz' : '') + (e.userData.w ? 't' : '') + (e.userData.w || C.mode === 'murat' ? 'w' : '');
  });
  if (C === CARS.broadway) car.children.forEach(e => { if (e.userData.k === 'Window') e.material = new THREE.MeshPhysicalMaterial({ color: '#141a22', roughness: .06, metalness: .1, transparent: true, opacity: .8, side: 2 }); });
  if (C === CARS.amggt) car.children.forEach(e => { if (e.userData.k === 'Material') e.material = new THREE.MeshPhysicalMaterial({ color: '#10151c', roughness: .05, transparent: true, opacity: .78, side: 2 }); });
  if (C === CARS.lambo) car.children.forEach(e => { const o = e.material; if (e.userData.k === 'wheel') e.material = new THREE.MeshPhysicalMaterial({ color: '#17181b', roughness: .75, map: null }); else if (e.userData.k === 'glass') e.material = new THREE.MeshPhysicalMaterial({ color: '#10151c', roughness: .05, transparent: true, opacity: .72, side: 2 }); });
  if (C.fix === 'i20') car.children.forEach(e => { const n = +e.userData.k.split('_')[1], set = (c, r, me, o) => { e.material = new THREE.MeshPhysicalMaterial({ color: c, roughness: r, metalness: me, transparent: o < 1, opacity: o, side: 2 }); }; if (e.userData.b) return; if (n === 11 && e.userData.back) set('#a80c15', .12, .1, 1); else if (n === 6) set('#10151c', .05, .1, .72); else if (n === 7) set('#b9c0c8', .3, .75, 1); else if (n === 12) set('#131418', .8, 0, 1); else if (n === 3 || n === 15 || n === 20) set('#b30d16', .15, 0, 1); else if (n === 11 || n === 5 || n === 10) set('#d9e2ea', .12, .5, 1); else if (n === 8 || n === 21) set('#e9ecef', .3, .2, 1); else set('#17181c', .45, .1, 1); });
}

const UYG = t => globalThis.GERCEK ? (t ? '' : 'uniform vec3 uT; ') + 'uniform vec3 uSC; uniform float uK, uFilm; uniform vec2 uWv; uniform sampler2D uA, uB; ' : '';
// Boyanın son rengi: canlı stüdyoda şerit ve yan kaplamalar da burada işlenir
const KAPLA = () => globalThis.GERCEK ? ` vec3 bT = uK > .5 && uK < 1.5 ? mix(uT, uSC, sm) : uT; if (uK > 1.5) { vec3 fn = normalize(cross(dFdx(vP), dFdy(vP))); vec2 q = vec2(.5 + vP.z * uWv.x, .5 + (vP.y - .5) * uWv.y); vec4 w = vP.x < 0. ? texture2D(uA, q) : texture2D(uB, q); bT = mix(uT, w.rgb, w.a * smoothstep(.2, .5, abs(fn.x)) * step(.3, abs(vP.x))); } ` : ' vec3 bT = uT * sm; ';
const STRIPE = 'float sq = abs(vP.x), sm = mix(1., smoothstep(.064, .076, sq) * (1. - smoothstep(.264, .276, sq)) * step(.5, vP.y), uS);';
const RIM = 'float rd = length(vec2(vP.y - uW.x, min(abs(vP.z - uW.y), abs(vP.z - uW.z)))) / uW.x, rl = dot(diffuseColor.rgb, vec3(.3, .59, .11)); diffuseColor.rgb = mix(diffuseColor.rgb, uRc * smoothstep(.01, .22, rl), uRm * step(.6, abs(vP.x)) * (1. - smoothstep(.6, .67, rd)));';
const RIMS = { f458: /metal_gray/, r12: /Secondary1/, broadway: /Hoodcap/, clio: /Meshrim/, i20: /^material_7$/, leon: /Ratas0011/, bmw: /^ARm4_common_black$/, merco: /^sw222_main_alt_2\.028$/, lambo: /^material_5$/, bugatti: /Rin1|Color1/, mclaren: /TNR_Rim109A/, g63: /^AMG_wheels_color$/, amggt: /^Material\.(00[89]|028)$/ };
// Katman çekimi için: gövde rengi, jant ('asil' kendi jantı, yoksa renk), sadece şerit
export function layerCar(car) {
  const key = car.userData.key, C = CARS[key], U = car.userData.U, wr = new THREE.MeshStandardMaterial({ color: '#fff', metalness: .6, roughness: .3, envMapIntensity: 1.15, side: 2 });
  if (key === 'audi') car.children.forEach(e => { if (!e.userData.w || e.userData.k !== 'material_2') return; const m = e.material; m.onBeforeCompile = h => { Object.assign(h.uniforms, U); h.vertexShader = h.vertexShader.replace('void main() {', 'varying vec3 vP;\n' + KP()); h.fragmentShader = h.fragmentShader.replace('void main() {', 'uniform vec3 uRc, uW; uniform float uRm; varying vec3 vP;\nvoid main() {').replace('#include <map_fragment>', '#include <map_fragment>\n {' + RIM + '}'); }; m.customProgramCacheKey = () => 'audijant'; m.needsUpdate = true; });
  const rims = car.children.filter(e => e.userData.w && RIMS[key] && RIMS[key].test(e.userData.k)); rims.forEach(e => { e.userData.own = e.material; });
  car.userData.rims = rims.length;
  return (body, rim, stripe) => { car.userData.col.set(body); if (!C.mode) car.children.forEach(e => { if (e.userData.b) e.material.color.set(body); }); U.uS.value = stripe ? 1 : 0; U.uRm.value = rim === 'asil' ? 0 : 1; if (rim !== 'asil') { U.uRc.value.set(rim); wr.color.set(rim); } rims.forEach(e => { e.material = rim === 'asil' ? e.userData.own : wr; }); };
}
export function carWing(car) { // modifiye rüzgarlığı, her arabanın kuyruğuna göre oturur
  const v = new THREE.Vector3(), s = car.userData.size; let lo = 9, top = 0; car.children.forEach(e => { if (!e.geometry || e.userData.w) return; const P = e.geometry.attributes.position, I = e.geometry.index.array; for (let i = 0; i < I.length; i += 3) lo = Math.min(lo, P.getZ(I[i])); });
  const z = lo + .3; car.children.forEach(e => { if (!e.geometry || e.userData.w) return; const P = e.geometry.attributes.position, I = e.geometry.index.array; for (let i = 0; i < I.length; i++) { v.fromBufferAttribute(P, I[i]); if (Math.abs(v.z - z) < .2 && Math.abs(v.x) < .6) top = Math.max(top, v.y); } });
  const h = Math.max(.14, Math.min(.36, 1.62 - top)), y = top + h, w = CARS[car.userData.key].wid * .84, m = new THREE.MeshPhysicalMaterial({ color: '#14151a', roughness: .3, clearcoat: 1 }), g = new THREE.Group(), add = (a, b, c, x, yy, zz, rx = 0) => { const q = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), m); q.position.set(x, yy, zz); q.rotation.x = rx; q.castShadow = q.receiveShadow = true; g.add(q); };
  add(w, .035, .32, 0, y, z - .06, -.1); [-1, 1].forEach(k => { add(.03, .15, .38, k * w / 2, y - .02, z - .06); add(.045, h + .12, .15, k * .46, y - h / 2 - .06, z - .02, .12); }); car.add(g); return g;
}

// Sol yarıyı sağa aynalar: araba iki yanda birebir aynı olur
function ayna(g, pos, nor, idx) {
  const n = pos.length / 3, P = new Float32Array(n * 6), N = new Float32Array(n * 6), out = [], G = new THREE.BufferGeometry();
  for (let i = 0; i < idx.length; i += 3) { const t = [idx[i], idx[i + 1], idx[i + 2]]; if (t.every(j => pos[j * 3] >= 0)) continue; out.push(...t, t[1] + n, t[0] + n, t[2] + n); }
  for (let i = 0; i < n; i++) { const x = Math.min(0, pos[i * 3]); for (const [o, k] of [[0, 1], [n, -1]]) { P.set([x * k, pos[i * 3 + 1], pos[i * 3 + 2]], (i + o) * 3); const nx = x ? nor[i * 3] : 0; N.set([nx * k, nor[i * 3 + 1], nor[i * 3 + 2]], (i + o) * 3); } }
  for (const a in g.attributes) if (/^(uv\d?|color)$/.test(a)) { const A = g.attributes[a], z = A.itemSize, v = new Float32Array(n * 2 * z); for (let i = 0; i < n; i++) for (let j = 0; j < z; j++) v[i * z + j] = v[(i + n) * z + j] = A.getComponent(i, j); G.setAttribute(a, new THREE.BufferAttribute(v, z)); }
  return { g: G, pos: P, nor: N, idx: out };
}
function tabela(pos, nor) { for (let i = 0; i < pos.length; i += 3) if (pos[i + 1] > 1.28 && Math.abs(pos[i]) < .45 && pos[i + 2] > -.45 && pos[i + 2] < .25) { const t = 1.323 - .03 * Math.max(0, pos[i + 2] + .3) - .03 * pos[i] * pos[i]; if (pos[i + 1] > t - .012) { pos[i + 1] = t; nor[i] = .06 * pos[i]; nor[i + 1] = 1; nor[i + 2] = .03; } } }
function sand(pos, nor, idx) { // omuz çizgisi ve ön cam dibindeki pürüzler
  const n = pos.length / 3, map = new Map(), id = new Int32Array(n), P = []; for (let i = 0; i < n; i++) { const k = [0, 1, 2].map(j => Math.round(pos[i * 3 + j] * 2e3)).join(); let q = map.get(k); if (q === undefined) { q = P.length / 3; map.set(k, q); P.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); } id[i] = q; }
  const m = P.length / 3, nb = Array.from({ length: m }, () => new Set()); for (let i = 0; i < idx.length; i += 3) { const t = [id[idx[i]], id[idx[i + 1]], id[idx[i + 2]]]; t.forEach((a, j) => { if (a !== t[(j + 1) % 3]) { nb[a].add(t[(j + 1) % 3]); nb[t[(j + 1) % 3]].add(a); } }); }
  const w = new Float32Array(m); for (let i = 0; i < m; i++) { const x = Math.abs(P[i * 3]), y = P[i * 3 + 1], z = P[i * 3 + 2], band = x > .5 && z > -1.75 && z < 1 ? smooth(.74, .8, y) * (1 - smooth(.94, 1, y)) : 0, cam = z > .5 && z < 1.15 && y > .8 ? smooth(.8, .84, y) * (1 - smooth(1.02, 1.1, y)) * (x < .72 ? 1 : 0) : 0; w[i] = cam; }
  for (let it = 0; it < 40; it++) { const N = P.slice(); for (let i = 0; i < m; i++) if (w[i] && nb[i].size) { for (let j = 0; j < 3; j++) { let a = 0; nb[i].forEach(q => { a += P[q * 3 + j]; }); N[i * 3 + j] += (a / nb[i].size - P[i * 3 + j]) * w[i] * .6; } } for (let i = 0; i < P.length; i++) P[i] = N[i]; }
  const F = new Float32Array(m * 3), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(); for (let i = 0; i < idx.length; i += 3) { const t = [id[idx[i]], id[idx[i + 1]], id[idx[i + 2]]]; a.fromArray(P, t[0] * 3); b.fromArray(P, t[1] * 3).sub(a); c.fromArray(P, t[2] * 3).sub(a); b.cross(c); t.forEach(q => { F[q * 3] += b.x; F[q * 3 + 1] += b.y; F[q * 3 + 2] += b.z; }); }
  for (let i = 0; i < n; i++) { const q = id[i]; if (!w[q]) continue; for (let j = 0; j < 3; j++) pos[i * 3 + j] = P[q * 3 + j]; a.fromArray(F, q * 3).normalize(); b.fromArray(nor, i * 3).lerp(a, w[q]).normalize().toArray(nor, i * 3); }
}
