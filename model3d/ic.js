// Arabaların gerçek iç döşemesi: şoför gözü, dönen direksiyon, çalışan ayna ve saatler. Her arabanın ayarı model3d/ic/<ad>.js dosyasında.
// Ölçü düzeni (metre): araba ortalı, yer y = 0, burun +z, şoför (sol koltuk) +x. Kendi iç döşemesi olan modeller olduğu gibi kullanılır; olmayanlara kur() ile yapılır.
// Ayar dosyası (default):
//   goz [x,y,z]  şoförün gözü            bak [x,y,z]  baktığı nokta          fov  dikey görüş açısı (derece)
//   ters         iç döşeme sağdan direksiyonlu: x ekseninde aynala (ölçüler aynalanmış hâline göre yazılır)
//   sim { m:[x,y,z] göbek, n:[x,y,z] milin şoföre bakan yönü, r yarıçap, on, arka: mil boyunca şoföre doğru / geriye doğru derinlik }   modelin kendi direksiyonunu ayırır
//   gizle(e, ad) true: bu ağ içeriden bakarken çizilmez (ön cam gibi). Saydam ağlar zaten gizlenir; goster(e, ad) true ise kalır
//   boya(e, ad, THREE, s, renk)  ağın içeriden görünen malzemesini döndürür (yoksa kendi malzemesi)
//   sil [[x0,y0,z0,x1,y1,z1], ...]  bu kutuların içinde kalan üçgenler içeriden çizilmez
//   ayna { dikiz | sol | sag : { m:[x,y,z], w, h, don:[rx,ry,rz] } }  çalışan ayna yüzeyi (don 0,0,0: düzlem şoföre, yani -z yönüne bakar)
//                bir de ag: /ad/ verilirse modelin kendi ayna camı kullanılır: m çevresindeki w x h alanda, malzeme adı uyan üçgenler (biçimi aynen korunur)
//   ibre [{ m, n, r, on, arka, ag:/ad/, ac:v=>radyan }]  modelin kendi ibresini ayırır ve döndürür (+ : şoföre göre saat yönü; 0: modeldeki duruşu)
//   kur(ctx) => { grup, sim, guncelle(v) }  elle yapılan parçalar. ctx: { THREE, key, boy:{x,y,z}, renk, doku(w,h,çiz), kutu, tuval }. sim: kendi direksiyonun (Object3D, yerel z ekseninde döner).
//        guncelle her karede: v = { kmh, devir (0-8), vites (geri: -1), don (direksiyon, radyan), sure (sn), gaz, fren }
import * as THREE from './three.module.js';
const V3 = THREE.Vector3;

// Direksiyon: göbek çevresindeki silindirin içinde kalan bağlı parçalar ayrı ağa alınır, mil ekseninde döner
function simitAyir(a, { m, n, r, on = .1, arka = .06, ag }) {
  const M = new V3(...m), E = new V3(...n).normalize(), G = new THREE.Group(), q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 0, 1), E), ters = new THREE.Matrix4().compose(M, q, new V3(1, 1, 1)).invert(), v = new V3(), T = new THREE.Matrix4(), kok = a.parent ? a.parent.matrixWorld.clone().invert() : new THREE.Matrix4();
  G.position.copy(M); G.quaternion.copy(q);
  a.traverse(e => { if (!e.isMesh || (ag && !ag.test([].concat(e.material)[0].name || String(e.userData.k || '')))) return; const g = e.userData.icG || e.geometry, P = g.attributes.position, I = g.index ? g.index.array : null, n3 = I ? I.length : P.count; T.multiplyMatrices(ters, kok).multiply(e.matrixWorld);
    if (!g.boundingBox) g.computeBoundingBox(); const bx = g.boundingBox.clone().applyMatrix4(T); if (bx.min.x > r || bx.max.x < -r || bx.min.y > r || bx.max.y < -r || bx.min.z > on || bx.max.z < -arka) return;
    const X = new Float32Array(P.count * 3), ic = new Uint8Array(P.count), ata = new Int32Array(P.count).map((_, i) => i), bul = i => { while (ata[i] !== i) i = ata[i] = ata[ata[i]]; return i; }, yer = new Map(), vi = i => I ? I[i] : i;
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(T).toArray(X, i * 3); const d = Math.hypot(v.x, v.y); ic[i] = d < r * 1.03 && v.z < on && v.z > -arka ? 1 : 0; if (d < r * 1.3) { const k = Math.round(v.x * 2000) + ',' + Math.round(v.y * 2000) + ',' + Math.round(v.z * 2000), o = yer.get(k); if (o === undefined) yer.set(k, i); else ata[bul(i)] = bul(o); } }
    for (let i = 0; i < n3; i += 3) { const p = bul(vi(i)); ata[bul(vi(i + 1))] = p; ata[bul(vi(i + 2))] = p; }
    const kotu = new Uint8Array(P.count); for (let i = 0; i < n3; i++) { const j = vi(i); if (!ic[j]) kotu[bul(j)] = 1; } const al = [], kal = []; for (let i = 0; i < n3; i += 3) (kotu[bul(vi(i))] ? kal : al).push(vi(i), vi(i + 1), vi(i + 2)); if (!al.length) return;
    const y = g.clone(); y.setIndex(al); y.clearGroups(); y.applyMatrix4(T); const s = new THREE.Mesh(y, e.material); s.userData = Object.assign({}, e.userData); s.name = e.name; G.add(s); const k = g.clone(); k.setIndex(kal); e.userData.tamG = e.userData.tamG || e.geometry; e.userData.icG = k; });
  return G;
}
export async function icKur(a, key, boy, renk, D) {
  let C; try { C = (await import(`./ic/${key}.js?v=1`)).default; } catch (e) { console.warn('iç döşeme yok', key, e.message); return null; }
  const ekle = new THREE.Group(), degis = [], sak = [], sx = a.position.x, kopya = new Map(), atik = []; ekle.visible = false;
  try {
  if (C.ters) { a.scale.x = -1; a.position.x = -sx; } a.updateMatrixWorld(true);
  const S = C.sim ? simitAyir(a, C.sim) : null; if (S) ekle.add(S); const hep = []; a.traverse(e => { if (e.isMesh) hep.push([e, 0]); }); if (S) S.traverse(e => { if (e.isMesh) hep.push([e, 1]); });
  const ibre = (C.ibre || []).map(q => { const g = simitAyir(a, q); ekle.add(g); g.traverse(e => { if (e.isMesh) hep.push([e, 1]); }); return { g, q0: g.quaternion.clone(), ac: q.ac }; });
  for (const [e, s] of hep) { const mt = [].concat(e.material)[0], ad = mt.name || String(e.userData.k || ''), say = mt.transparent && mt.opacity < .97; if ((C.gizle && C.gizle(e, ad, s)) || (say && !(C.goster && C.goster(e, ad, s)))) { if (s) e.visible = false; else sak.push(e); continue; }
    let cift = C.boya && C.boya(e, ad, THREE, s, renk); if (!cift && !(cift = kopya.get(mt))) { cift = mt.clone(); cift.onBeforeCompile = mt.onBeforeCompile; cift.customProgramCacheKey = mt.customProgramCacheKey; kopya.set(mt, cift); } for (const m of [].concat(cift)) { m.clippingPlanes = null; atik.push(m); } if (s) e.material = cift; else degis.push([e, mt, cift]); }
  if (C.sil) a.traverse(e => { if (!e.isMesh) return; const g = e.userData.icG || e.geometry, P = g.attributes.position, I = g.index ? g.index.array : null, n = I ? I.length : P.count, al = [], v = new V3(); let k = 0; const Mx = a.parent ? a.parent.matrixWorld.clone().invert().multiply(e.matrixWorld) : e.matrixWorld;
    for (let i = 0; i < n; i += 3) { v.set(0, 0, 0); const u = [0, 1, 2].map(j => I ? I[i + j] : i + j); for (const j of u) v.add(new V3().fromBufferAttribute(P, j)); v.multiplyScalar(1 / 3).applyMatrix4(Mx); if (C.sil.some(q => v.x > q[0] && v.y > q[1] && v.z > q[2] && v.x < q[3] && v.y < q[4] && v.z < q[5])) { k++; continue; } al.push(...u); } if (k) { const y = g.clone(); y.setIndex(al); y.clearGroups(); e.userData.tamG = e.userData.tamG || e.geometry; e.userData.icG = y; } });
  arkaKes(a, C.goz[2]);
  const doku = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; if (fn) fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const kutu = (x, y, z, w, h, d, m, r = 0) => { let g = new THREE.BoxGeometry(w, h, d, r ? 4 : 1, r ? 4 : 1, r ? 4 : 1); if (r) { const p = g.attributes.position, v = new V3(), c = new V3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); c.set(Math.max(-w / 2 + r, Math.min(w / 2 - r, v.x)), Math.max(-h / 2 + r, Math.min(h / 2 - r, v.y)), Math.max(-d / 2 + r, Math.min(d / 2 - r, v.z))); v.sub(c); if (v.lengthSq()) v.setLength(r); v.add(c); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); } const e = new THREE.Mesh(g, m); e.position.set(x, y, z); return e; };
  const tuval = (w, h, pw, ph, ciz, ek = {}) => { const t = doku(pw, ph, ciz), e = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateY(Math.PI), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, fog: false, transparent: true, ...ek })); e.userData.g = t.image.getContext('2d'); e.userData.yenile = fn => { fn(e.userData.g, pw, ph); t.needsUpdate = true; }; return e; }; // şoföre (-z) bakan, tuvale çizilen yüzey: saat, ekran, düğme takımı
  const K = C.kur ? C.kur({ THREE, key, boy, renk, doku, kutu, tuval }) : null; if (K && K.grup) ekle.add(K.grup);
  const ayna = {}; for (const k in C.ayna || {}) { const q = C.ayna[k]; let g;
    if (q.ag) { const N = [], M = new V3(...q.m), u = [0, 1, 2].map(() => new V3()); a.traverse(e => { if (!e.isMesh || !q.ag.test([].concat(e.material)[0].name || String(e.userData.k || ''))) return; const P = e.geometry.attributes.position, I = e.geometry.index, n = I ? I.count : P.count, Mx = a.parent ? a.parent.matrixWorld.clone().invert().multiply(e.matrixWorld) : e.matrixWorld;
        for (let i = 0; i < n; i += 3) { u.forEach((v, j) => v.fromBufferAttribute(P, I ? I.getX(i + j) : i + j).applyMatrix4(Mx)); if (u.every(v => Math.abs(v.x - M.x) < q.w / 2 && Math.abs(v.y - M.y) < q.h / 2 && Math.abs(v.z - M.z) < .15)) for (const v of u) N.push(v.x, v.y, v.z - .0015); } }); if (!N.length) { console.warn('ayna camı bulunamadı', key, k); continue; }
      g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(N, 3)); g.computeBoundingBox(); const B = g.boundingBox, w = B.max.x - B.min.x, h = B.max.y - B.min.y, U = []; for (let i = 0; i < N.length; i += 3) U.push((N[i] - B.min.x) / w, (N[i + 1] - B.min.y) / h); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); }
    else { g = new THREE.PlaneGeometry(q.w, q.h).rotateY(Math.PI); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, 1 - u.getX(i)); }
    const e = ayna[k] = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: D.ayna[k].texture, fog: false, side: 2 })); if (!q.ag) { e.position.set(...q.m); e.rotation.set(...(q.don || [0, 0, 0]), 'YXZ'); } ekle.add(e); }
  const simit = (K && K.sim) || S, q0 = simit && simit.quaternion.clone(), qd = new THREE.Quaternion(), Z = new V3(0, 0, 1); if (C.ters) { a.scale.x = 1; a.position.x = sx; }
  const geo = []; a.traverse(e => { if (e.isMesh && e.userData.icG) { geo.push([e, e.userData.tamG || e.geometry, e.userData.icG]); atik.push(e.userData.icG); } });
  return { C, ekle, ayna, simit, r: (C.sim && C.sim.r) || (K && K.r) || .19,
    ac(v) { if (C.ters) { a.scale.x = -1; a.position.x = -sx; } ekle.visible = true; for (const e of sak) e.visible = false; for (const [e, , y] of degis) e.material = y; for (const [e, , y] of geo) e.geometry = y; if (simit) simit.quaternion.copy(q0).multiply(qd.setFromAxisAngle(Z, -v.don)); for (const q of ibre) q.g.quaternion.copy(q.q0).multiply(qd.setFromAxisAngle(Z, -q.ac(v))); if (K && K.guncelle) K.guncelle(v); },
    kapa() { if (C.ters) { a.scale.x = 1; a.position.x = sx; } ekle.visible = false; for (const e of sak) e.visible = true; for (const [e, m] of degis) e.material = m; for (const [e, g] of geo) e.geometry = g; },
    birak() { for (const x of atik) { for (const k in x) if (x[k] && x[k].isTexture && k !== 'envMap') x[k].dispose(); x.dispose(); } } }; // araba değişince: içeriye özel malzeme ve ağlar
  } catch (e) { if (C.ters) { a.scale.x = 1; a.position.x = sx; } throw e; }
}
// Gözün arkasında kalan üçgenler içeriden hiç görünmez: ana çekimde çizilmez (telefon için yarı yarıya az yük). Dışarıdan görünen ağa dokunmaz.
function arkaKes(a, gz) {
  const v = new V3(); a.traverse(e => { if (!e.isMesh) return; const g = e.userData.icG || e.geometry, P = g.attributes.position, I = g.index ? g.index.array : null, n = I ? I.length : P.count, M = a.parent ? a.parent.matrixWorld.clone().invert().multiply(e.matrixWorld) : e.matrixWorld, on = new Uint8Array(P.count);
    for (let i = 0; i < P.count; i++) on[i] = v.fromBufferAttribute(P, i).applyMatrix4(M).z > gz ? 1 : 0;
    const grup = Array.isArray(e.material) || g.groups.length ? g.groups : [], al = [], yeni = [], tara = (b, s) => { for (let i = b; i < s; i += 3) { const x = I ? I[i] : i, y = I ? I[i + 1] : i + 1, z = I ? I[i + 2] : i + 2; if (on[x] || on[y] || on[z]) al.push(x, y, z); } };
    if (grup.length) for (const q of grup) { const b = al.length; tara(q.start, Math.min(n, q.start + q.count)); yeni.push([b, al.length - b, q.materialIndex]); } else tara(0, n);
    if (al.length > n * .97) return; const y = new THREE.BufferGeometry(); for (const k in g.attributes) y.setAttribute(k, g.attributes[k]); y.setIndex(P.count > 65535 ? new THREE.BufferAttribute(new Uint32Array(al), 1) : new THREE.BufferAttribute(new Uint16Array(al), 1)); for (const q of yeni) y.addGroup(...q); y.boundingBox = g.boundingBox; y.boundingSphere = g.boundingSphere;
    e.userData.tamG = e.userData.tamG || e.geometry; e.userData.icG = y; });
}
