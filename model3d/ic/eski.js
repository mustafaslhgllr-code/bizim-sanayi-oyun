// İç döşemesi modelde olmayan eski arabalar (Murat 131, Renault 12) için ortak kabin parçaları.
// Aynı malzemeli parçalar tek ağda toplanır: telefonda az çizim çağrısı.
export function atolye(THREE) {
  const V3 = THREE.Vector3, V2 = THREE.Vector2;
  const kume = () => { const M = new Map(), G = new THREE.Group(); return { G, ekle(g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { const q = new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new V3(1, 1, 1)); g = g.index ? g.toNonIndexed() : g.clone(); g.applyMatrix4(q); M.has(m) ? M.get(m).push(g) : M.set(m, [g]); },
    bitir() { for (const [m, L] of M) { const g = new THREE.BufferGeometry(); for (const [ad, n] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new Float32Array(L.reduce((t, x) => t + x.attributes.position.count, 0) * n); let i = 0; for (const x of L) { if (x.attributes[ad]) a.set(x.attributes[ad].array, i); i += x.attributes.position.count * n; } g.setAttribute(ad, new THREE.BufferAttribute(a, n)); } G.add(new THREE.Mesh(g, m)); } return G; } }; };
  const koseli = (N, r) => { const s = new THREE.Shape(), n = N.length, P = N.map(p => new V2(...p)); for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], q = Math.min(r, a.distanceTo(b) / 2.01, c.distanceTo(b) / 2.01), u = b.clone().add(a.clone().sub(b).setLength(q)), v = b.clone().add(c.clone().sub(b).setLength(q)); i ? s.lineTo(u.x, u.y) : s.moveTo(u.x, u.y); s.quadraticCurveTo(b.x, b.y, v.x, v.y); } s.closePath(); return s; }; // köşeleri yuvarlatılmış çokgen
  const dort = (w, h, r = .008, x = 0, y = 0) => koseli([[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]], r);
  const levha = (s, d, b = .004, delik) => { if (delik) s.holes.push(...delik); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 5 }); };
  // yandan kesit [z, y] noktaları x0..x1 arasında uzatılır
  const kesit = (N, r, x0, x1, b = 0) => { const g = levha(koseli(N, r), x1 - x0, b); g.applyMatrix4(new THREE.Matrix4().makeBasis(new V3(0, 0, 1), new V3(0, 1, 0), new V3(-1, 0, 0))); g.translate(x1, 0, 0); return g; };
  const cubuk = (a, b, w, h, r = .01) => { const A = new V3(...a), B = new V3(...b), d = B.clone().sub(A), g = levha(dort(w, h, r), d.length(), 0); g.applyMatrix4(new THREE.Matrix4().lookAt(B, A, new V3(0, 1, 0)).setPosition(A)); return g; };
  const boru = (N, r, n = 24) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(N.map(p => new V3(...p))), n, r, 8);
  const top = r => new THREE.SphereGeometry(r, 20, 14), silindir = (r1, r2, h, n = 28) => new THREE.CylinderGeometry(r1, r2, h, n).rotateX(Math.PI / 2); // eksen z
  const mal = (renk, pur = .7, met = 0, ek = {}) => new THREE.MeshStandardMaterial({ color: renk, roughness: pur, metalness: met, envMapIntensity: met ? 1.6 : .7, ...ek });
  const doku = (w, h, fn, tx = 0, ty = 0) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (tx) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(tx, ty); } return t; };
  const vinil = (renk, tx = 14, ty = 14, pur = .72) => mal('#ffffff', pur, 0, { map: doku(128, 128, (g, w, h) => { g.fillStyle = renk; g.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.09)'; g.fillRect(i * 37 % 128, i * 61 % 127 + i % 3, 2, 1.4); } }, tx, ty) });
  const resim = (w, h, pw, ph, fn, ek = {}) => { const t = doku(pw, ph, fn); return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, fog: false, ...ek })); };
  const ibre = (boy, en, renk, geri = .006) => { const s = koseli([[-en / 2, -geri], [en / 2, -geri], [en / 3.2, boy], [-en / 3.2, boy]], .0004); return new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: renk, toneMapped: false, fog: false })); }; // yukarı bakar, -z dönüşü: saat yönü
  return { THREE, V3, kume, koseli, dort, levha, kesit, cubuk, boru, top, silindir, mal, doku, vinil, resim, ibre };
}
// Kabuk: tavan, direkler, kapılar, döşeme, dış aynalar, silecekler. o: { on:[z,y] cam dibi, ust:[z,y] cam üstü, xa, xu yarı genişlikler (cam dibi / üstü), xk kemer, tavan, kemer, kapi, mk (kapı), mt (tavan), ms (siyah), mh (halı) }
export function kabuk(A, K, o) {
  const { levha, koseli, dort, kesit, cubuk, boru, silindir, top } = A, [za, ya] = o.on, [zu, yu] = o.ust, y = o.kemer, kr = o.krom;
  const T = new A.THREE.PlaneGeometry(2, 1.7, 12, 10).rotateX(Math.PI / 2), P = T.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i), k = (P.getZ(i) + .85) / 1.7, z = -1.25 + (zu + 1.25) * k; P.setXYZ(i, u * (o.xu + .012), yu + (o.tavan - yu) * (1 - k ** 5) - (o.tavan - yu + .02) * u * u * (1 - k ** 5) - .012 * u * u, z); } T.computeVertexNormals(); K.ekle(T, o.mt);
  K.ekle(cubuk([-o.xu, yu - .008, zu], [o.xu, yu - .008, zu], .05, .035, .012), o.mt);
  for (const s of [1, -1]) { // direk, tavan kenarı, orta direk, kapı
    K.ekle(cubuk([s * o.xa, ya - .06, za + .02], [s * o.xu, yu, zu], .03, .062, .012), o.md); K.ekle(cubuk([s * (o.xu + .004), yu - .008, zu], [s * (o.xu + .012), yu - .012, -1.25], .034, .044, .01), o.md);
    K.ekle(cubuk([s * (o.xk - .012), y - .03, -.42], [s * (o.xu + .006), yu, -.46], .03, .085, .01), o.md);
    K.ekle(cubuk([s * (o.xk + .012), y + .006, za - .03], [s * (o.xk + .012), y + .006, -1.2], .05, .022, .008), o.ms); // cam altı şeridi
    K.ekle(cubuk([s * (o.xa + .018), y - .02, za - .04], [s * (o.xu + .016), yu - .01, zu - .035], .02, .05, .008), o.ms); // cam çerçevesi
    const g = levha(koseli([[-1.2, .22], [za - .02, .22], [za - .02, y], [-1.2, y]], .02), .03, 0); g.rotateY(-Math.PI / 2); K.ekle(g, o.mk, s > 0 ? o.xk + .055 : -o.xk - .025);
    const x = s * (o.xk + .02); K.ekle(cubuk([x, y - .15, .5], [x, y - .17, -.12], .062, .046, .02), o.ms); // kol dayama
    K.ekle(new A.THREE.BoxGeometry(.004, .006, 1.1), kr, s * (o.xk + .023), y - .07, .25); K.ekle(new A.THREE.BoxGeometry(.004, .006, 1.1), kr, s * (o.xk + .023), y - .3, .25);
    K.ekle(silindir(.022, .024, .014), kr, x, y - .235, .4, 0, s * Math.PI / 2); K.ekle(cubuk([x - s * .012, y - .235, .4], [x - s * .02, y - .3, .47], .009, .014, .004), kr); K.ekle(top(.013), o.ms, x - s * .03, y - .3, .47); // cam kolu
    K.ekle(levha(dort(.1, .034, .012), .006, .002), kr, x, y - .105, .52, 0, -s * Math.PI / 2); K.ekle(cubuk([x - s * .012, y - .105, .55], [x - s * .014, y - .105, .48], .008, .016, .004), kr); // kapı kolu
    const ax = s * o.dis[0], ay = o.dis[1], az = o.dis[2]; /* camın yeri */ const c = levha(dort(.17, .105, .024), .022, .008); K.ekle(c, o.disM, ax + s * .0092, ay, az + .032, 0, Math.PI + s * .28); K.ekle(cubuk([s * (o.xk + .04), ay - .05, az + .06], [ax - s * .05, ay - .035, az + .035], .02, .024, .008), o.disM); // dış ayna
    if (o.guneslik) K.ekle(levha(dort(.4, .13, .03), .012, .004), o.mt, s * .31, yu - .012, zu - .07, 1.32); }
  K.ekle(new A.THREE.BoxGeometry(2 * o.xk + .1, .02, 2.4), o.mh, 0, .23, -.05); K.ekle(new A.THREE.BoxGeometry(2 * o.xk + .1, .7, .02), o.mh, 0, .5, za + .06, .25); K.ekle(kesit([[-1.2, .2], [za, .2], [za, .42], [.45, .36], [-1.2, .34]], .05, -.12, .12), o.mh);
  for (const s of [1, -1]) { K.ekle(levha(dort(.48, .5, .07), .11, .03), o.mo, s * .35, .42, -.42, -Math.PI / 2 + .1); K.ekle(levha(dort(.47, .58, .08), .1, .03), o.mo, s * .35, .78, -.78, -.28); }
  for (const x of [.42, -.22]) { K.ekle(cubuk([x, ya + .012, za + .025], [x - .4, ya + .04, za - .012], .008, .008, .002), o.ms); K.ekle(silindir(.014, .014, .03), o.ms, x, ya + .012, za + .03, -Math.PI / 2 + .3); } // silecekler
}
// İç dikiz aynası gövdesi: camı ic.js'teki ayna.dikiz çizer
export function dikizGovde(A, K, m, w, h, ms, ty) { const g = A.levha(A.dort(w + .016, h + .016, .02), .016, .006); K.ekle(g, ms, m[0], m[1], m[2] + .026, .02, Math.PI - .12); K.ekle(A.cubuk([m[0], m[1] + .01, m[2] + .02], [m[0], ty, m[2] + .05], .012, .012, .005), ms); }
