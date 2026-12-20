// Fabrika egzozları: yeni egzoz takılınca sökülecek parçalar. Her kutu: |x| en az, en çok, y en az, en çok, arkadan en ileri z
import * as THREE from './three.module.js';
import { pieces } from './modeller.js?v=85';
export const ESKI = {
  broadway: [[.4, .67, .2, .38, -1.2]], vosvos: [[.17, .27, .27, .36, -1.15]], clio: [[.1, .22, .31, .43, -1.44]],
  i20: [[.49, .67, .3, .39, -1.32]], leon: [[.24, .49, .17, .35, -1.45]], audi: [[.44, .82, .35, .45, -1.6]],
  bmw: [[.23, .5, .29, .46, -1.47]], merco: [[.4, .81, .33, .48, -1.35]], lambo: [[-.2, .2, .24, .49, -1.49]],
  bugatti: [[0, .27, .25, .48, -1.37], [.19, .43, .27, .48, -1.37]], mclaren: [[.24, .36, .65, .82, -1.17]], f458: [[0, .26, .4, .58, -1.6]],
  g63: [[.5, 1.4, .05, 1, 3]], amggt: [[.2, .75, .15, .55, -1.3]],
}; ESKI.disko = ESKI.vosvos;
const ESKI_MAT = { g63: /^exhausts_silver$/ }; // yan egzoz: sadece bu malzemedeki parçalar sökülür
const KARA = { audi: 1, merco: 1 }; // çerçevesi tampona gömülü olanlar: sökülünce delik kalmasın diye siyah plastiğe döner
const TAPA = { clio: [.16, .37, -1.542, .064] }; // boş kalan delik kaporta renginde kapakla kapanır
// [{ e, dolu, bos }]: parçanın eski egzozlu ve egzozsuz üçgenleri. sgn: arka -z ise 1
export function fabrika(car, sgn = 1) {
  const B = ESKI[car.userData.key], out = []; if (!B) return out;
  const inside = (x, X, y, Y, z) => B.some(([a, b, c, d, e]) => y >= c && Y <= d && z <= e && (a <= 0 ? x >= -b && X <= b : x >= a && X <= b || X <= -a && x >= -b));
  const MM = ESKI_MAT[car.userData.key]; car.children.forEach(e => { if (!e.isMesh || e.userData.w || e.userData.k === 'wing' || MM && !MM.test(e.userData.k)) return; const g = e.geometry, P = g.attributes.position.array; if (!g.index) g.setIndex([...Array(P.length / 3).keys()]); const I = g.index.array; let var_ = false;
    for (let i = 0; i < I.length && !var_; i += 3) { const a = I[i] * 3; var_ = inside(P[a], P[a], P[a + 1], P[a + 1], P[a + 2] * sgn); } if (!var_) return;
    const bos = [], at = []; let n = 0; for (const c of pieces(P, I)) { const b = c.b; if (inside(b.min.x, b.max.x, b.min.y, b.max.y, sgn > 0 ? b.max.z : -b.min.z)) { n++; for (const t of c.t) at.push(t); } else for (const t of c.t) bos.push(t); }
    if (n) { const dolu = g.index; g.setIndex(bos); out.push({ e, dolu, bos: g.index }); g.setIndex(dolu);
      if (KARA[car.userData.key]) { const k = new THREE.BufferGeometry(); for (const a in g.attributes) k.setAttribute(a, g.attributes[a]); k.setIndex(at); const m = new THREE.Mesh(k, new THREE.MeshStandardMaterial({ color: '#0b0c0e', roughness: .75, side: 2 })); m.userData = { k: 'eski' }; out.push({ ek: m }); } } });
  const t = TAPA[car.userData.key], body = t && car.children.find(e => e.isMesh && e.userData.b && !e.userData.w);
  if (body) for (const s of [-1, 1]) { const k = new THREE.CircleGeometry(t[3], 32); k.rotateY(Math.PI); k.translate(s * t[0], t[1], t[2]); for (const a in body.geometry.attributes) if (!k.attributes[a]) k.setAttribute(a, k.attributes.position); const m = new THREE.Mesh(k, body.material); m.userData = { k: 'eski' }; out.push({ ek: m }); }
  out.forEach(o => { if (o.ek) { o.ek.visible = false; o.ek.receiveShadow = true; car.add(o.ek); } });
  return out;
}
export const sok = (L, yeni) => L.forEach(({ e, dolu, bos, ek }) => { if (ek) ek.visible = !!yeni; else e.geometry.setIndex(yeni ? bos : dolu); });
