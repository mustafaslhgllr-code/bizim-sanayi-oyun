// Modifiye parçaları: 3D jantlar ve spoilerler. Hem canlı stüdyo hem de oyun resimlerinin çekimi bunları kullanır.
import * as THREE from './three.module.js';

const T = Math.PI * 2, lerp = (a, b, t) => a + (b - a) * t;
/* ---------- Jantlar ---------- */
// 1 birim = jantın dış yarıçapı, eksen +z dışarı bakar
export const RIM_COUNT = 12;
export function rimMats(color) {
  return {
    paint: new THREE.MeshPhysicalMaterial({ color, metalness: .55, roughness: .3, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: 1.25, side: 2 }),
    shine: new THREE.MeshStandardMaterial({ color: '#eef1f5', metalness: .88, roughness: .2, envMapIntensity: 1.4, side: 2 }),
    dark: new THREE.MeshStandardMaterial({ color: '#15171b', metalness: .3, roughness: .6, side: 2 }),
    disc: new THREE.MeshStandardMaterial({ color: '#8d949d', metalness: .9, roughness: .38, side: 2 }),
    cal: new THREE.MeshPhysicalMaterial({ color: '#d8241c', roughness: .3, clearcoat: 1 }),
  };
}
const lathe = (P, m, n = 96) => { const g = new THREE.LatheGeometry(P.map(([r, z]) => new THREE.Vector2(r, z)), n); g.rotateX(Math.PI / 2); return new THREE.Mesh(g, m); }; // (yarıçap, z)
// Kol: at(t) orta çizgi [x, y, z], w(t) yarı genişlik, h kalınlık. Her yüz ayrı şerit, köşeler keskin kalır
function spoke(at, w, h, M, bev = .025, groove = 0, N = 22) {
  const prof = (W, H) => groove ? [[-W, -H], [-W, -bev], [-W + bev, 0], [-W * groove, 0], [-W * groove * .8, -bev * 1.3], [W * groove * .8, -bev * 1.3], [W * groove, 0], [W - bev, 0], [W, -bev], [W, -H]] : [[-W, -H], [-W, -bev], [-W + bev, 0], [W - bev, 0], [W, -bev], [W, -H]];
  const rows = []; for (let i = 0; i <= N; i++) { const t = i / N, p = at(t), a = at(Math.max(0, t - .01)), b = at(Math.min(1, t + .01)), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L; rows.push(prof(Math.max(bev * 1.2, w(t)), typeof h === 'function' ? h(t) : h).map(([u, v]) => [p[0] + nx * u, p[1] + ny * u, p[2] + v])); }
  const K = rows[0].length, pos = [], idx = [[], []]; for (let k = 0; k < K - 1; k++) { const s = pos.length / 3; rows.forEach(r => pos.push(...r[k], ...r[k + 1])); const top = !groove ? k === 2 : k === 2 || k === 6; for (let i = 0; i < N; i++) { const a = s + i * 2; idx[top ? 1 : 0].push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex([...idx[0], ...idx[1]]); g.addGroup(0, idx[0].length, 0); g.addGroup(idx[0].length, idx[1].length, 1); g.computeVertexNormals(); return new THREE.Mesh(g, M);
}
const pol = (r, a, z) => [r * Math.cos(a), r * Math.sin(a), z];
export function buildRim(style, color, opt = {}) {
  const M = rimMats(color), G = new THREE.Group(), add = (o, kind) => { o.castShadow = o.receiveShadow = true; o.userData.kind = kind; G.add(o); return o; }, P = [M.paint, M.paint], D = [M.paint, M.shine];
  const many = (n, f, off = 0) => { for (let i = 0; i < n; i++) { const o = f(i); o.rotation.z = (i + off) * T / n + Math.PI / 2; add(o); } };
  const deep = style === 3 || style === 2, lipM = deep ? M.shine : M.paint;
  // namlu ve dış kenar
  add(lathe([[.86, -.95], [.86, -.5], [.885, -.3], [.9, -.1]], M.dark));
  add(lathe(deep ? [[.83, -.33], [.875, -.31], [.9, -.24], [.925, -.06], [.95, -.015], [.975, 0], [.995, -.012], [1.005, -.05], [1, -.12]] : [[.885, -.14], [.905, -.05], [.93, -.018], [.965, 0], [.99, -.01], [1.003, -.05], [1, -.12]], lipM));
  // fren
  add(lathe([[.2, -.56], [.66, -.56], [.67, -.58], [.67, -.64], [.2, -.64]], M.disc), 'fren'); add(lathe([[.0, -.5], [.3, -.5], [.32, -.56]], M.dark), 'fren');
  for (let i = 0; i < 30; i++) { const c = new THREE.Mesh(new THREE.CircleGeometry(.017, 10), M.dark); c.position.set(...pol(.42 + .08 * (i % 3), i * T / 30, -.557)); add(c, 'fren'); }
  if (!opt.sade) { const s = new THREE.Shape(); s.absarc(0, 0, .73, -.42, .42, false); s.absarc(0, 0, .46, .42, -.42, true); const c = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .14, bevelSize: .015, bevelThickness: .015, bevelSegments: 2, curveSegments: 16 }), M.cal); c.position.z = -.6; c.rotation.z = Math.PI * .82; add(c, 'kaliper'); }
  add(lathe([[0, -.95], [.87, -.95]], M.dark));
  const cone = (z0, z1, p = 1.5) => r => lerp(z0, z1, Math.pow(Math.max(0, (r - .15) / .78), p)); let hubZ = -.16, hubR = .27, bolt = 5;
  const str = (r0, r1, a, z) => t => { const r = lerp(r0, r1, t); return pol(r, a(t), z(r)); };
  if (style === 1) { const z = cone(-.26, -.03); hubZ = -.2; many(5, () => spoke(str(.14, .93, () => 0, z), t => .125 + .075 * Math.pow(t, 2.2) + .05 * Math.pow(1 - t, 3), .13, P, .03, .42)); }
  if (style === 2) { const z = () => -.3; hubZ = -.24; hubR = .24; for (const s of [-1, 1]) many(12, () => spoke(str(.2, .88, t => s * t * T / 12, r => -.3 + .07 * Math.sin((r - .2) / .68 * 3.1)), () => .027, .09, P, .012)); for (let i = 0; i < 24; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.016, .016, .04, 8), M.shine); b.rotation.x = Math.PI / 2; b.position.set(...pol(.84, (i + .5) * T / 24, -.285)); add(b); } }
  if (style === 3) { hubZ = -.3; many(5, () => spoke(str(.12, .74, () => 0, () => -.33), t => .12 + .06 * t * t, .12, P, .028)); for (let i = 0; i < 30; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .05, 8), M.shine); b.rotation.x = Math.PI / 2; b.position.set(...pol(.79, i * T / 30, -.31)); add(b); } add(lathe([[.68, -.36], [.68, -.325], [.72, -.31], [.84, -.31]], M.paint)); }
  if (style === 4) { const z = cone(-.2, -.03); many(14, () => spoke(str(.16, .93, t => -.62 * Math.pow(t, 1.35), z), t => .032 + .045 * t, .12, P, .014)); }
  if (style === 5) { const z = cone(-.24, -.03); hubZ = -.19; for (const s of [-1, 1]) many(5, () => spoke(t => { const r = lerp(.12, .925, t); return [r, s * (.062 + .13 * t), z(r)]; }, t => .046 + .012 * t, .12, D, .014)); }
  if (style === 6) { const z = cone(-.12, -.04, 1); hubZ = -.1; hubR = .3; many(6, () => spoke(str(.16, .92, () => 0, z), t => .12 - .05 * Math.sin(t * Math.PI) + .035 * t, .16, P, .022)); }
  if (style === 7) { const z = cone(-.27, -.03); hubZ = -.2; many(7, () => spoke(str(.14, .56, () => 0, z), t => .07 - .012 * t, .13, P, .018)); for (const s of [-1, 1]) many(7, () => spoke(str(.5, .93, t => s * .235 * Math.pow(t, .9), z), t => .038 + .012 * t, .12, P, .014)); }
  if (style === 8) { const z = cone(-.36, -.03, 1.25); hubZ = -.29; many(10, () => spoke(str(.14, .93, () => 0, z), t => .05 + .022 * Math.pow(t, 2), .13, D, .016)); }
  if (style === 9) { const z = cone(-.25, -.03); hubZ = -.19; many(5, () => spoke(str(.13, .9, t => -.5 * t * t, z), t => .12 - .035 * t * t, .12, P, .024)); many(5, () => spoke(str(.3, .91, t => .22 - .62 * t * t, z), t => .03 + .015 * t, .11, D, .012)); }
  if (style === 10) { const z = cone(-.28, -.03); hubZ = -.2; for (const s of [-1, 1]) many(5, () => spoke(str(.17, .93, t => s * lerp(.5, .1, Math.pow(t, .8)), z), t => .058, .13, P, .018)); }
  if (style === 11) { hubZ = -.14; hubR = .24; const f = r => -.15 + .075 * Math.exp(-(((r - .62) / .17) ** 2)) + .05 * r; add(lathe(range(.15, .9, 40).map(r => [r, f(r)]), M.paint)); for (let i = 0; i < 10; i++) { const [x, y] = pol(.64, (i + .5) * T / 10), z = f(.64), h = new THREE.Mesh(new THREE.CircleGeometry(.098, 32), M.dark), k = new THREE.Mesh(new THREE.TorusGeometry(.1, .014, 10, 36), M.paint); h.position.set(x, y, z + .006); k.position.set(x, y, z + .002); add(h); add(k); } add(lathe([[.88, -.11], [.905, -.04], [.935, .012], [.98, .014], [1.004, -.03]], M.shine)); }
  if (style === 12) { const z = cone(-.3, -.02, 1.8); hubZ = -.22; many(20, i => spoke(str(.2, .93, () => 0, z), t => .022 + .012 * t, .1, P, .009)); }
  // göbek, bijonlar, kapak
  const hz = hubZ + .015; add(lathe([[hubR * .5, hz - .02], [hubR * .86, hz], [hubR, hz - .03], [hubR * 1.02, hz - .18]], M.paint, 48));
  for (let i = 0; i < bolt; i++) { const [x, y] = pol(hubR * .67, (i + .5) * T / bolt + Math.PI / 2), o = new THREE.Mesh(new THREE.CylinderGeometry(.042, .042, .02, 18), M.dark), b = new THREE.Mesh(new THREE.CylinderGeometry(.024, .026, .045, 6), M.shine); [o, b].forEach((q, k) => { q.rotation.x = Math.PI / 2; q.position.set(x, y, hz - .012 + k * .012); add(q); }); }
  add(lathe([[0, hz + .042], [.06, hz + .038], [.085, hz + .025], [.098, hz], [.1, hz - .04]], M.dark, 40)); add(lathe([[.1, hz - .02], [.104, hz + .018], [.112, hz + .02], [.118, hz - .02]], M.shine, 40));
  G.userData.M = M; return G;
}

/* ---------- Spoilerler ---------- */
// Her araba kendi gövdesine uyanları takar. 1 kuyruk dudağı, 2 sokak, 3 GT, 4 yarış, 5 tavan, 6 ralli, 7 aktif
export const WING_OF = { broadway: [1, 2, 3, 4], murat: [1, 2, 3, 4], r12: [1, 2, 3, 4], audi: [1, 2, 3, 4], bmw: [1, 2, 3, 4], merco: [1, 2, 3, 4], i20: [5, 6, 3, 4], leon: [5, 6, 3, 4], clio: [5, 6, 3, 4], vosvos: [1, 5, 3, 4], f458: [1, 7, 3, 4], mclaren: [1, 7, 3, 4], lambo: [7, 3, 4], bugatti: [1, 7, 3, 4], g63: [], amggt: [1, 7, 3, 4] }; WING_OF.disko = WING_OF.vosvos;
export const WOPT = { i20: { gt: 1 }, leon: { gt: 1 }, clio: { gt: 1 }, vosvos: { yuk: .2, geri: .1, tavan: .46, genis: .7 } }; WOPT.disko = WOPT.vosvos;
// Egzoz yerleri fabrika egzozunun çıktığı yerdir. X: tek, çift, dörtlü için ortadan uzaklık, Y: yükseklik, s: tek egzozun tarafı, cx: gövdenin ortası
const TOPT = { broadway: { X: [.57, .57, .575], Y: .26, s: 1 }, vosvos: { X: [.225, .225, .25], Y: .31 }, clio: { X: [.16, .16, .16], Y: .37, kk: .85 }, i20: { X: [.575, .575, .575], Y: .345 }, leon: { X: [.365, .365, .365], Y: .265, s: 1 }, bmw: { X: [.355, .355, .355], Y: .35 }, audi: { X: [.63, .63, .63], Y: .4 }, merco: { X: [.63, .63, .63], Y: .39 }, lambo: { X: [0, .07, .13], Y: .36, cx: -.095 }, bugatti: { X: [0, .1, .13], Y: .345 }, mclaren: { X: [.3, .3, .3], Y: .75 }, f458: { X: [0, .08, .102], Y: .49, kk: .82 }, g63: { yan: 1, Y: .42 }, amggt: { X: [.525, .525, .525, .525], cx: .075, Y: .37 } }; TOPT.disko = TOPT.vosvos;
let carbonTex = null;
function carbon() { // dokuma karbon
  if (!carbonTex) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const on = (x + y) % 4 < 2, f = g.createLinearGradient(x * 8, y * 8, x * 8 + (on ? 8 : 0), y * 8 + (on ? 0 : 8)); f.addColorStop(0, on ? '#2c3037' : '#101216'); f.addColorStop(.5, on ? '#40454e' : '#1a1d22'); f.addColorStop(1, on ? '#2a2e34' : '#0e1013'); g.fillStyle = f; g.fillRect(x * 8, y * 8, 8, 8); } carbonTex = new THREE.CanvasTexture(c); carbonTex.wrapS = carbonTex.wrapT = THREE.RepeatWrapping; carbonTex.colorSpace = THREE.SRGBColorSpace; carbonTex.anisotropy = 8; carbonTex.generateMipmaps = true; }
  return new THREE.MeshPhysicalMaterial({ map: carbonTex, metalness: .2, roughness: .35, clearcoat: 1, clearcoatRoughness: .05, side: 2 });
}
// Arabanın üstten yükseklik haritası
export function topMap(car, sgn = 1) {
  const NX = 80, NZ = 260, b = new THREE.Box3(); car.children.forEach(e => { if (e.isMesh && !e.userData.w && e.userData.k !== 'wing') { if (!e.geometry.boundingBox) e.geometry.computeBoundingBox(); } });
  let z0 = 9, z1 = -9; const X = 1.1, L = []; car.children.forEach(e => { if (!e.isMesh || e.userData.w || e.userData.k === 'wing') return; const P = e.geometry.attributes.position, I = e.geometry.index ? e.geometry.index.array : null, n = I ? I.length : P.count; for (let i = 0; i < n; i++) { const z = P.getZ(I ? I[i] : i) * sgn; if (z < z0) z0 = z; if (z > z1) z1 = z; } L.push([P, I, n]); });
  const H = new Float32Array(NX * NZ).fill(-1), dz = (z1 - z0) / NZ, dx = X / NX;
  for (const [P, I, n] of L) for (let i = 0; i < n; i += 3) { const q = [0, 1, 2].map(k => { const j = I ? I[i + k] : i + k; return [P.getX(j), P.getY(j), P.getZ(j) * sgn]; }); const [a, b, c] = q, D = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]); if (Math.abs(D) < 1e-10) continue;
    const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]) / dx - .5)), x1 = Math.min(NX - 1, Math.ceil(Math.max(a[0], b[0], c[0]) / dx - .5)), u0 = Math.max(0, Math.floor((Math.min(a[2], b[2], c[2]) - z0) / dz - .5)), u1 = Math.min(NZ - 1, Math.ceil((Math.max(a[2], b[2], c[2]) - z0) / dz - .5));
    for (let u = u0; u <= u1; u++) for (let x = x0; x <= x1; x++) { const px = (x + .5) * dx, pz = z0 + (u + .5) * dz, s = ((b[2] - c[2]) * (px - c[0]) + (c[0] - b[0]) * (pz - c[2])) / D, t = ((c[2] - a[2]) * (px - c[0]) + (a[0] - c[0]) * (pz - c[2])) / D; if (s < -.01 || t < -.01 || s + t > 1.01) continue; const y = a[1] * s + b[1] * t + c[1] * (1 - s - t), k = u * NX + x; if (y > H[k]) H[k] = y; } }
  return { z0, z1, at(x, z) { x = Math.abs(x); const i = Math.min(NX - 1, Math.floor(x / dx)), u = Math.floor((z - z0) / dz); return u < 0 || u >= NZ ? -1 : H[u * NX + i]; } };
}
function fit(S) { // çift fonksiyon: a + b x² + c x⁴, aykırı noktalar atılır
  let Q = S, r = [0, 0, 0]; for (let it = 0; it < 4; it++) { const A = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]; Q.forEach(([x, y]) => { const v = [1, x * x, x ** 4]; for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) A[i][j] += v[i] * v[j]; A[i][3] += v[i] * y; } }); for (let i = 0; i < 3; i++) A[i][i] += 1e-6; for (let i = 0; i < 3; i++) { const p = A[i][i]; for (let j = i; j < 4; j++) A[i][j] /= p; for (let k = 0; k < 3; k++) if (k !== i) { const f = A[k][i]; for (let j = i; j < 4; j++) A[k][j] -= f * A[i][j]; } } r = A.map(q => q[3]); const e = S.map(([x, y]) => Math.abs(y - r[0] - r[1] * x * x - r[2] * x ** 4)), m = [...e].sort((a, b) => a - b)[Math.floor(e.length * .6)] * 2.2 + .004; Q = S.filter((_, i) => e[i] <= m); }
  return x => r[0] + r[1] * x * x + r[2] * x ** 4;
}
const uvBy = (g, k = 7) => { const p = g.attributes.position, n = g.attributes.normal, u = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); if (ax > ay && ax > az) u.set([p.getZ(i) * k, p.getY(i) * k], i * 2); else if (ay >= az) u.set([p.getX(i) * k, p.getZ(i) * k], i * 2); else u.set([p.getX(i) * k, p.getY(i) * k], i * 2); } g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); return g; };
// Kesiti x boyunca gezdirir: sec(x) -> [[y, z]...] kapalı halka
function loft(xs, sec, caps = true) {
  const pos = [], idx = [], R = xs.map(x => sec(x)), K = R[0].length; R.forEach((r, i) => r.forEach(([y, z]) => pos.push(xs[i], y, z))); for (let i = 0; i < xs.length - 1; i++) for (let k = 0; k < K; k++) { const a = i * K + k, b = i * K + (k + 1) % K; idx.push(a, b, a + K, b, b + K, a + K); }
  if (caps) for (const i of [0, xs.length - 1]) { const s = pos.length / 3; R[i].forEach(([y, z]) => pos.push(xs[i], y, z)); for (let k = 1; k < K - 1; k++) i ? idx.push(s, s + k, s + k + 1) : idx.push(s, s + k + 1, s + k); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return uvBy(g);
}
const FOIL = (() => { const U = [], D = [], n = 12; for (let i = 0; i <= n; i++) { const t = .5 - .5 * Math.cos(Math.PI * i / n), th = .6 * (.2969 * Math.sqrt(t) - .126 * t - .3516 * t * t + .2843 * t ** 3 - .1015 * t ** 4), cam = -.28 * t * (1 - t); U.push([cam + th, t]); if (i && i < n) D.unshift([cam - th * 1.1, t]); } return [...U, ...D]; })(); // ters kanat, [y, boy], ön kenar 0
const range = (a, b, n) => [...Array(n + 1)].map((_, i) => lerp(a, b, i / n));
function plate(P, d, bev = .004) { // zy düzleminde kalıp, x yönünde kalınlık
  const s = new THREE.Shape(); P.forEach(([z, y], i) => i ? s.lineTo(z, y) : s.moveTo(z, y)); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelSize: bev, bevelThickness: bev, bevelSegments: 2, curveSegments: 10 }); g.rotateY(-Math.PI / 2); g.translate(d / 2, 0, 0); return uvBy(g); // z -> z, y -> y, kalınlık x
}
const roundP = (P, r) => P.flatMap((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], to = q => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.min(r, L * .45) / L; return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; }, A = to(a), B = to(b); return [0, .25, .5, .75, 1].map(t => [0, 1].map(j => (1 - t) ** 2 * A[j] + 2 * t * (1 - t) * p[j] + t * t * B[j])); });
export function buildWing(type, car, paintMat, opt = {}) {
  const sgn = opt.sgn || 1, G = new THREE.Group(), C = carbon(), kirmizi = new THREE.MeshPhysicalMaterial({ color: '#d8241c', roughness: .3, clearcoat: 1 }), metal = new THREE.MeshStandardMaterial({ color: '#b9c0c9', metalness: 1, roughness: .3 }), add = (g, m) => { const e = new THREE.Mesh(g, m); e.castShadow = e.receiveShadow = true; e.renderOrder = 1; e.userData = { k: 'wing', paint: m === paintMat }; G.add(e); return e; };
  const H = topMap(car, sgn), L = H.z1 - H.z0, sz = L / 4.4, half = opt.half, gt = type === 3 || type === 4, roof = type === 5 || type === 6 || gt && opt.gt;
  // oturacağı kenar: bagaj ucu ya da tavanın arkası
  let top = 0; for (let z = H.z0; z < H.z1; z += .02) top = Math.max(top, H.at(.15, z));
  const ref = roof ? top - .09 : (() => { const a = []; for (const x of [0, .1, .2, .3]) a.push(H.at(x, H.z0 + (opt.in || .3) * sz)); return a.sort((p, q) => p - q)[1]; })(), E = [], Y = [];
  for (let x = 0; x < half * .8; x += .02) { const lim = ref - (roof ? .02 : .05) - .12 * (x / half) ** 2; for (let z = H.z0; z < H.z0 + L * (roof ? .6 : .3); z += L / 260) if (H.at(x, z) > lim && H.at(x, z + L / 130) > lim) { E.push([x, z]); Y.push([x, H.at(x, z + .03 * sz)]); break; } }
  const ez = fit(E), ey = fit(Y), in1 = .22 * sz, Yi = [], Y2 = []; for (let x = 0; x < half * .8; x += .02) { Yi.push([x, H.at(x, ez(x) + in1)]); Y2.push([x, H.at(x, ez(x) + in1 * .5)]); } const yi = fit(Yi), y2 = fit(Y2), deck = (x, u) => u < .5 ? lerp(ey(x), y2(x), u * 2) : lerp(y2(x), yi(x), u * 2 - 1); // u: 0 kenar, 1 içeri
  const flat = opt.deckY === undefined ? Math.max(ey(0), y2(0)) : opt.deckY, z0 = ez(0);
  const foil = (w, y, z, chord, ang, o = {}) => loft(range(-w, w, 48), x => { // ang: arka kenar yukarı
    const q = Math.abs(x) / w, dip = (o.dip || 0) * (1 - Math.cos(Math.min(1, q / .75) * Math.PI)) / 2, c = chord * (1 - (o.taper || 0) * q * q), t = ang - (o.twist || 0) * q * q, ca = Math.cos(t), sa = Math.sin(t);
    return FOIL.map(([h, k]) => { const a = h * chord * .9, b = (.5 - k) * c; return [y - (o.dip || 0) + dip + a * ca - b * sa, z + b * ca + a * sa]; }); });
  const lip = (w, hgt, back, mat, kalk = 1) => add(loft(range(-w, w, 60), x => { const q = Math.abs(x) / w, f = Math.pow(1 - Math.pow(q, 6), .5) * .92 + .08, z = ez(x), h = hgt * f * (1 - .12 * q * q), bk = back * f; const p = (u, up) => [deck(x, u) + up, z + u * in1]; return [p(1 * .85, .001), p(.62, h * .12 + .002), p(.42, h * .32 + .002), p(.24, h * .6), p(.1, h * .86), [ey(x) + h, z - bk * .55], [ey(x) + h * 1.02, z - bk], [ey(x) + h * .9, z - bk * 1.03], [ey(x) + h * .5, z - bk * .45], [ey(x) - .015, z - .004 * kalk], [ey(x) - .03, z + .05 * sz], [deck(x, .85) - .03, z + .85 * in1]]; }), mat);
  const wTop = half * (opt.genis || .78);
  if (type === 1) lip(wTop, .085, .075 * sz, paintMat);
  if (type === 2) { // gövde renginde, iki ayaklı, uçları kıvrık
    const w = wTop, y = flat + .15, z = z0 + .06 * sz, sec = (cx, cy, c, t) => FOIL.map(([h, k]) => [cy + h * c * t, cx + (.5 - k) * c]);
    add(loft(range(-w, w, 64), x => { const q = Math.abs(x) / w, d = Math.max(0, (q - .74) / .26), e = d * d * (3 - 2 * d), down = lerp(y, ey(x) + .035, e); return sec(z + ez(x) - z0 - .02 * e, down, .2 * sz * (1 - .15 * q * q), .95); }), paintMat);
  }
  if (type === 3 || type === 4) {
    const big = type === 4, w = half * (big ? .92 : .88) * (opt.gt ? .94 : 1), y = flat + (big ? .33 : .25) * (opt.gt ? .62 : 1) + (opt.yuk || 0), z = z0 + (opt.geri === undefined ? .02 : opt.geri) * sz, c = (big ? .3 : .27) * sz, sx = Math.min(half * .5, .46);
    add(foil(w, y, z, c, .13, { dip: .018, twist: .1 }), C); if (big) add(foil(w, y + .085, z - c * .5, c * .46, .42), kirmizi);
    const eh = big ? .125 : .1, pl = roundP([[z + c * .58, y + eh * .45], [z + c * .62, y - eh * .55], [z - c * .25, y - eh], [z - c * (big ? .88 : .68), y - eh * .7], [z - c * (big ? .92 : .72), y + eh * (big ? 1.15 : .75)], [z - c * .2, y + eh * (big ? 1.2 : .75)]], .03);
    for (const s of [-1, 1]) { const p = add(plate(pl, .012), big ? paintMat : C); p.position.x = s * w; const yb = ey(sx) - .03, zb = ez(sx) + .07 * sz; // kuğu boynu ayak: kanadı üstten tutar
      const A = plate(roundP([[zb + .09 * sz, yb], [zb + .075 * sz, yb + .09], [z + c * .52, y + .0], [z + c * .4, y + .055], [z + c * .05, y + .055], [z, y + .018], [z + c * .28, y + .006], [zb - .0, yb + .1], [zb - .055 * sz, yb]], .02), .016); const a = add(A, C); a.position.x = s * sx; const b = add(new THREE.BoxGeometry(.05, .012, .17 * sz), C); b.position.set(s * sx, ey(sx) + .006, zb + .015 * sz); b.rotation.x = Math.atan2(deck(sx, .7) - ey(sx), in1 * .7) * -1; uvBy(b.geometry); }
  }
  if (type === 5) { const w = Math.min(half * .66, opt.tavan || .62); add(loft(range(-w, w, 56), x => { const q = Math.abs(x) / w, f = Math.pow(1 - Math.pow(q, 8), .5) * .85 + .15, z = ez(x), y = ey(x), b = .2 * sz * f, t = .035 * f; return [[deck(x, .8) + .002, z + in1 * .8], [deck(x, .45) + t * .5, z + in1 * .45], [y + t, z], [y + t + .004, z - b * .5], [y + t + .02, z - b], [y + t + .01, z - b * 1.04], [y - .012, z - b * .9], [y - .03, z - b * .3], [y - .05, z + .02], [deck(x, .8) - .03, z + in1 * .8]]; }), paintMat); add(loft(range(-w * .8, w * .8, 20), x => { const z = ez(x) - .205 * sz, y = ey(x) + .05; return [[y, z], [y + .012, z - .01], [y + .008, z - .03], [y - .03, z - .012], [y - .03, z]]; }), C); }
  if (type === 6) { const w = Math.min(half * .74, (opt.tavan || .62) * 1.12), y = flat + .13, z = z0 - .06 * sz, c = .3 * sz; add(foil(w, y, z, c, .2), C); add(foil(w, y + .075, z - c * .5, c * .42, .5), C); for (const s of [-1, 1]) { const p = add(plate(roundP([[z + c * .55, y + .05], [z + c * .5, y - .1], [z - c * .4, y - .15], [z - c * .8, y - .1], [z - c * .82, y + .13], [z - c * .3, y + .12]], .03), .014), paintMat); p.position.x = s * w; } for (const x of [-.33, 0, .33]) { const yb = ey(x) - .03, a = add(plate(roundP([[z0 + .17 * sz, yb], [z + c * .2, y], [z - c * .3, y], [z0 - .0 * sz, yb]], .015), .012), C); a.position.x = x * w / .62; } }
  if (type === 7) { const w = wTop * 1.02, y = flat + .17, z = z0 + .12 * sz, c = .3 * sz; add(loft(range(-w, w, 64), x => { const q = Math.abs(x) / w, e = Math.pow(q, 5), k = c * (1 - .28 * q * q); return FOIL.map(([h, t]) => [y - .045 * e + h * c * .75 + (t - .5) * .05, z - .06 * sz * q * q + (.5 - t) * k]); }), paintMat); add(loft(range(-w * .96, w * .96, 48), x => { const q = Math.abs(x) / w, yy = y + .022 - .045 * Math.pow(q, 5), zz = z - .06 * sz * q * q - c * (1 - .28 * q * q) * .5; return [[yy, zz + .03], [yy + .03, zz - .012], [yy + .026, zz - .018], [yy - .012, zz + .008]]; }), C); for (const s of [-1, 1]) { const x = s * half * .36, yb = ey(x) - .04, a = add(plate(roundP([[z + .1 * sz, yb], [z + .06 * sz, y - .0], [z - .06 * sz, y - .0], [z - .04 * sz, yb]], .02), .035, .008), C); a.position.x = x; } }
  if (sgn < 0) { G.children.forEach(e => { e.geometry.rotateY(Math.PI); e.position.x *= -1; e.position.z *= -1; e.rotation.x *= -1; }); }
  return G;
}

/* ---------- Egzoz uçları ---------- */
// 1 tek kalın, 2 iki yanda çift, 3 dörtlü titanyum, 4 dörtlü mat karbon
let KARBON = null;
function karbonMat() { // mat siyah, ince örgülü karbon fiber
  if (KARBON) return KARBON;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#0d0e10'; g.fillRect(0, 0, 64, 64);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const d = (x + y) % 2, gr = g.createLinearGradient(x * 8, y * 8, x * 8 + (d ? 8 : 0), y * 8 + (d ? 0 : 8)); gr.addColorStop(0, '#17191d'); gr.addColorStop(.5, '#2a2d33'); gr.addColorStop(1, '#141619'); g.fillStyle = gr; g.fillRect(x * 8 + .5, y * 8 + .5, 7, 7); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 2); t.colorSpace = THREE.SRGBColorSpace;
  return KARBON = new THREE.MeshStandardMaterial({ map: t, color: '#ffffff', metalness: .25, roughness: .62, envMapIntensity: .6, side: 2 });
}
// Egzoz hattı: uçlardan susturucuya, oradan ortaya dönüp öne giden boru. Motoru arkada olanlarda borular doğrudan gövdeye girer
const HAT = /^(broadway|murat|r12|i20|leon|audi|bmw|merco)$/;
function altY(car, x, z) { let m = 9; car.children.forEach(e => { if (!e.isMesh || e.userData.w || e.userData.k === 'wing') return; const P = e.geometry.attributes.position.array, I = e.geometry.index.array; for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, ax = P[a] - x, az = P[a + 2] - z, bx = P[b] - x, bz = P[b + 2] - z, cx = P[c] - x, cz = P[c + 2] - z, u = bx * cz - bz * cx, v = cx * az - cz * ax, w = ax * bz - az * bx, t = u + v + w; if (!t || u * t < 0 || v * t < 0 || w * t < 0) continue; m = Math.min(m, (P[a + 1] * u + P[b + 1] * v + P[c + 1] * w) / t); } }); return m; }
function hat(G, tips, Y, r, car) {
  const U = car.userData, ax = U.zc[0], mt = new THREE.MeshStandardMaterial({ color: '#b4bac2', metalness: .85, roughness: .36, envMapIntensity: 1.25, side: 2 }), add = g => { const m = new THREE.Mesh(g, mt); m.userData.k = 'wing'; m.castShadow = m.receiveShadow = true; G.add(m); return m; }, V = (...a) => new THREE.Vector3(...a);
  const boru = (pts, q) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), 40, q, 16)), kutu = (px, py, z0, z1, rx, ry) => { const L = z1 - z0, P = [[.3, 0], [.86, .012], [.97, .03], [1, .055], [1, .075], [1.035, .08], [1.035, .095], [1, .1], [1, L - .1], [1.035, L - .095], [1.035, L - .08], [1, L - .075], [1, L - .055], [.97, L - .03], [.86, L - .012], [.3, L]], g = new THREE.LatheGeometry(P.map(([a, b]) => new THREE.Vector2(a, b)), 40); g.rotateX(Math.PI / 2); g.scale(rx, ry, 1); const m = add(g); m.position.set(px, py, z0); return m; };
  const al = Math.min(altY(car, 0, 0), altY(car, 0, ax + .5), altY(car, .1, .4)), yo = Math.max(.15, Math.min(.3, al - .045)), q = Math.max(.026, r * .62), sides = [-1, 1].map(s => tips.filter(t => t.x * s > 0)).filter(a => a.length), birlesim = ax + .62;
  for (const A of sides) { const tx = A.reduce((a, t) => a + t.x, 0) / A.length, s = Math.sign(tx), z = A[0].z, bx = s * Math.min(Math.abs(tx), U.half - .33), by = Math.min(Y, .31), b0 = z + .27, b1 = Math.max(b0 + .24, Math.min(b0 + .36, ax - .06));
    A.forEach(t => boru([V(t.x, Y, z + .06), V(t.x, Y, z + .16), V(bx + (t.x - tx) * .8, by, b0 + .02)], q)); kutu(bx, by, b0, b1, A.length > 1 ? .145 : .115, .082);
    const yy = (X, Z, y) => Math.max(.13, Math.min(y, altY(car, X, Z) - q * 1.1)); boru([V(bx, by, b1 - .02), V(bx * .96, yy(bx * .96, b1 + .07, by), b1 + .07), V(bx * .75, yy(bx * .75, ax + .04, (by + yo) / 2), ax + .04), V(bx * .5, yy(bx * .5, ax + .24, (by + yo) / 2), ax + .24), V(s * (sides.length > 1 ? .07 : .03), yo, birlesim - .1), V(s * (sides.length > 1 ? .05 : 0), yo, birlesim + .03)], q * 1.1); }
  kutu(0, yo, birlesim, birlesim + .42, .12, .062); boru([V(0, yo, birlesim + .4), V(0, yo, .5), V(0, yo + .02, U.zc[1] - .25), V(.06, yo + .12, U.zc[1])], q * 1.15);
}
export function buildTips(type, car, opt = {}) {
  opt = Object.assign({}, TOPT[car.userData.key], opt);
  const sgn = opt.sgn || 1, G = new THREE.Group(), U = car.userData, tips = [], h = U.size.y, sc = (opt.k || 1) * (type === 3 && opt.kk || 1), yb = opt.Y || (opt.y || .235) * h, cx = opt.cx || 0, half = U.half || opt.half; let R = null;
  const back = x => { let z = 9; car.children.forEach(e => { if (!e.isMesh || e.userData.w || e.userData.k === 'wing') return; const P = e.geometry.attributes.position, I = e.geometry.index ? e.geometry.index.array : null, n = I ? I.length : P.count; for (let i = 0; i < n; i += 1) { const j = I ? I[i] : i; if (Math.abs(Math.abs(P.getX(j) - cx) - x) < .13 && Math.abs(P.getY(j) - yb) < .07 * h) z = Math.min(z, P.getZ(j) * sgn); } }); return z === 9 ? -U.size.z / 2 : z; };
  const tit = type === 3, kar = type === 4, r = (type === 1 ? .062 : type === 2 ? .052 : kar ? .05 : .046) * sc, dis = kar ? karbonMat() : new THREE.MeshStandardMaterial({ color: '#e3e7ec', metalness: 1, roughness: .16, envMapIntensity: 1.4, side: 2, vertexColors: tit }), ic = new THREE.MeshStandardMaterial({ color: '#08090b', roughness: .9, side: 2 });
  const tube = (x, z) => { tips.push({ x, z }); const L = opt.hat ? HAT.test(U.key) ? .2 : .5 : .26, P = [[r * .86, -.02], [r * .86, .0], [r * .9, .012], [r, .012], [r * 1.02, 0], ...[.015, .03, .045, .06, .08, .1, .13].map(q => [r * (1 - q * .1), -q]), [r * .97, -L]], g = new THREE.LatheGeometry(P.map(([a, b]) => new THREE.Vector2(a, b)).concat([]), 48); g.rotateX(-Math.PI / 2); // ağzı -z
    const p = g.attributes.position; if (tit) { const C = [], c = new THREE.Color(); for (let i = 0; i < p.count; i++) { const t = Math.max(0, Math.min(1, (p.getZ(i) + .012) / .12)); c.set('#3f66d8').lerp(new THREE.Color('#a05fc0'), Math.min(1, t / .3)).lerp(new THREE.Color('#e0b25e'), Math.max(0, Math.min(1, (t - .3) / .3))).lerp(new THREE.Color('#d7dbe0'), Math.max(0, (t - .6) / .4)); C.push(c.r, c.g, c.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); }
    const a = new THREE.Mesh(g, dis), b = new THREE.Mesh(new THREE.CylinderGeometry(r * .86, r * .86, .2, 40, 1, true), ic), c = new THREE.Mesh(new THREE.CircleGeometry(r * .86, 32), ic); b.rotation.x = Math.PI / 2; b.position.z = .1; c.position.z = .028; const q = new THREE.Group(); q.add(a, b, c); q.position.set(x + cx, yb, z - .035 * sc); q.traverse(e => { e.userData.k = 'wing'; e.castShadow = e.receiveShadow = !!e.isMesh; }); G.add(q); };
  if (opt.yan) { // yandan çıkan egzoz (G63): arka tekerin hemen önünde, basamağın altında, ağzı yana bakar
    const zt = U.zc[0] + U.r * 1.05 + (opt.ileri || .12), n = type === 1 ? 1 : 2, d = r * 2.5; let xe = 0; car.children.forEach(e => { if (!e.isMesh || e.userData.w || e.userData.k === 'wing') return; const P = e.geometry.attributes.position, I = e.geometry.index ? e.geometry.index.array : null, m = I ? I.length : P.count; for (let i = 0; i < m; i++) { const j = I ? I[i] : i; if (Math.abs(P.getY(j) - yb) < .05 && Math.abs(P.getZ(j) - zt) < .1) xe = Math.max(xe, Math.abs(P.getX(j))); } }); xe = (xe || half) * (opt.ic || .97);
    for (const s of [-1, 1]) for (let k = 0; k < n; k++) { tube(0, 0); const q = G.children[G.children.length - 1]; q.rotation.y = -s * Math.PI / 2; q.position.set(s * xe, yb, zt + (k - (n - 1) / 2) * d); }
    G.userData.k = 'wing'; return G; }
  const x0 = opt.X ? opt.X[Math.min(type, 3) - 1] : half * (opt.x || .58), d = r * 2.35; if (type === 1) tube((opt.s || -1) * x0 * sgn, back(x0)); if (type === 2) for (const s of [-1, 1]) tube(s * x0, back(x0)); if (tit || kar) for (const s of [-1, 1]) for (const k of [-.5, .5]) tube(s * x0 + k * d, back(x0));
  if (opt.hat && HAT.test(U.key)) hat(G, tips, yb, r, car);
  if (sgn < 0) G.rotation.y = Math.PI; G.userData.k = 'wing'; return G;
}
