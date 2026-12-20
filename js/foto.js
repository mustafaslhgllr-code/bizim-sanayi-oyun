'use strict';
const IMG_V = { amggt: 82 }; // resmi yeniden çekilen arabalar: tarayıcı eskisini göstermesin
// Gerçek 3D modelden çekilmiş katmanlı resimlerle çizilen arabalar (MODELS içinde img alanı olanlar).
// Katmanlar: d boya, k sabit parçalar, r jant, t şerit, g gölge, s arabanın kendi jantı (rims). Sütun: yön 0-3 ve 4 yan görünüm, satır: rüzgarlıksız / rüzgarlıklı
const PH = { w: 450, h: 330, q: 3, up: .32, u: 45.25 }, PHOTOS = {};
const RIM_TINT = ['#cfd5db', '#4a505b', '#ffffff', '#f0b92e', '#22252b', '#a06a3c', '#d42a20', '#2a6be0'];
Object.values(MODELS).filter((m, i, A) => m.img && A.findIndex(q => q.img === m.img) === i).forEach(m => {
  const L = m.rims ? 'dkrtgs' : 'dkrtg', p = PHOTOS[m.img] = { left: L.length };
  [...L].forEach(k => { p[k] = new Image(); p[k].onload = () => { if (!--p.left) setTimeout(refreshThumbs, 0); }; p[k].src = `img/${m.img}-${k}.webp?v=${IMG_V[m.img] || 45}`; });
});
const photoOf = look => { const p = PHOTOS[MODELS[look.m].img]; return p && !p.left ? p : null; };
// Tamir ve yıkama ekranında yakından bakılan araba: yan görünümün 3 kat büyük hali, ilk gerektiğinde yüklenir
const HD = 3, HDS = {};
function hdOf(look) {
  const m = MODELS[look.m]; if (!m.img) return null; let p = HDS[m.img];
  if (!p) { const L = m.rims ? 'dkrts' : 'dkrt'; p = HDS[m.img] = { left: L.length }; [...L].forEach(k => { p[k] = new Image(); p[k].onload = () => { p.left--; }; p[k].src = `img/${m.img}-hd-${k}.webp?v=${IMG_V[m.img] || 45}`; }); }
  if (look.spoiler) partOf(m, 'w', 1); if (look.egz) partOf(m, 'e', 1);
  return p.left ? null : p;
}
// Spoiler (w) ve egzoz (e) katmanları: ilk gerektiğinde yüklenir. w'de her tür iki satır: sabit, boya.
// e'de ilk üç satır yeni egzozlar, sonra fabrika egzozunun yeri: silinecek alan, altından çıkan sabit, altından çıkan boya
const PARTI = {};
function partOf(m, k, hd) {
  const n = `${m.img}-${hd ? 'hd-' : ''}${k}`; let i = PARTI[n]; if (!i) { i = PARTI[n] = new Image(); i.onload = () => { i.ok = 1; setTimeout(refreshThumbs, 0); }; i.src = `img/${n}.webp?v=${k === 'e' ? 82 : IMG_V[m.img] || 65}`; } return i.ok ? i : null;
}
function withParts(p, look, m, col, n, big) { // takılı parçaları arabanın katmanlarına yerleştirir, tek karelik katman takımı döner
  const W = PH.w * n, H = PH.h * n, wi = look.spoiler ? WING_OF[m.img].indexOf(look.spoiler) : -1, w = wi >= 0 && partOf(m, 'w', big), e = look.egz && partOf(m, 'e', big); if (!w && !e) return null;
  const cut = (img, row) => { const c = layerCanvas(n); c.getContext('2d').drawImage(img, col * W, row * H, W, H, 0, 0, W, H); return c; }, P = [w && [cut(w, wi * 2), cut(w, wi * 2 + 1)], e && [cut(e, look.egz === 4 ? 6 : look.egz - 1), null]].filter(Boolean), sil = e && cut(e, 3), o = {};
  for (const l of 'dkrts') { if (!p[l]) continue; const c = o[l] = layerCanvas(n), g = c.getContext('2d'); g.drawImage(p[l], col * W, 0, W, H, 0, 0, W, H); if (sil && (l === 'k' || l === 'd')) { g.globalCompositeOperation = 'destination-out'; g.drawImage(sil, 0, 0); g.globalCompositeOperation = 'source-over'; g.drawImage(cut(e, l === 'k' ? 4 : 5), 0, 0); }
    for (const [k, d] of P) { if (l === 'k') g.drawImage(k, 0, 0); else if (l === 't') { g.globalCompositeOperation = 'destination-out'; g.drawImage(k, 0, 0); } else { const s = layerCanvas(n), q = s.getContext('2d'); q.drawImage(k, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#000'; q.fillRect(0, 0, W, H); g.drawImage(s, 0, 0); if (l === 'd' && d) g.drawImage(d, 0, 0); } } }
  return o;
}
function refreshThumbs() { document.querySelectorAll('#pbody canvas[data-car]').forEach(c => { if (c.classList.contains('hazir')) return; const d = JSON.parse(c.dataset.car); if (MODELS[d.m].img) thumb(c, 'car', d); }); }

const photoCache = new Map(), hdCache = new Map();
const deep = hex => '#' + [1, 3, 5].map(i => Math.round(255 * Math.pow(parseInt(hex.slice(i, i + 2), 16) / 255, 1.4)).toString(16).padStart(2, '0')).join(''); // parlak boyada renk daha derin durur
const layerCanvas = (k = 1) => { const c = document.createElement('canvas'); c.width = PH.w * k; c.height = PH.h * k; return c; };
// Altın kaplama: boyanın ışığını altın tonlarına çevirir
const GOLD = [[0, 30, 14, 0], [.3, 108, 62, 6], [.52, 190, 126, 20], [.7, 244, 190, 62], [.86, 255, 226, 130], [1, 255, 252, 224]];
function goldTone(v) { let i = 1; while (i < GOLD.length - 1 && v > GOLD[i][0]) i++; const a = GOLD[i - 1], b = GOLD[i], t = (v - a[0]) / (b[0] - a[0]); return [1, 2, 3].map(j => a[j] + (b[j] - a[j]) * t); }
function goldPlate(g, p, col, row, stripe, n) {
  const W = PH.w * n, H = PH.h * n;
  const w = layerCanvas(n), q = w.getContext('2d'); q.drawImage(p.d, col * W, row * H, W, H, 0, 0, W, H);
  const D = q.getImageData(0, 0, W, H).data; let T = null; if (stripe) { q.clearRect(0, 0, W, H); q.drawImage(p.t, col * W, row * H, W, H, 0, 0, W, H); T = q.getImageData(0, 0, W, H).data; }
  const O = g.getImageData(0, 0, W, H), o = O.data;
  for (let i = 0; i < D.length; i += 4) {
    const y = (i >> 2) / W / n, x = (i >> 2) % W / n, v = (D[i] + D[i + 1] + D[i + 2]) / 765; if (!o[i + 3] || v < .04) continue;
    const a = Math.min(1, v * 2.2) * (T ? 1 - T[i + 3] / 255 : 1), band = .13 * Math.sin(y * .085 + x * .018) + .06 * Math.sin(y * .21 - x * .03), c = goldTone(Math.max(0, Math.min(1, (v - .42) * 1.75 + band)));
    for (let j = 0; j < 3; j++) o[i + j] = o[i + j] * (1 - a) + c[j] * a;
  }
  g.putImageData(O, 0, 0);
}
function photoPaint(look, col) { // boyanmış, hazır resim
  const big = look.hd && col === 4 && hdOf(look), n = big ? HD : 1, W = PH.w * n, H = PH.h * n, cache = big ? hdCache : photoCache; const m = MODELS[look.m], V = col; if (big) col = 0;
  let p = big || photoOf(look); const pid = [look.spoiler && partOf(m, 'w', big) ? look.spoiler : 0, look.egz && partOf(m, 'e', big) ? look.egz : 0].join('-'), row = 0, rim = look.rim || 0, wear = look.wear || 0, id = [look.m, look.c, rim, look.stripe || 0, pid, wear, col, look.fin || 0, look.stripe ? look.wrap || 0 : 0, look.jant || 0, look.film || 0].join();
  let out = cache.get(id); if (out) { cache.delete(id); cache.set(id, out); return out; }
  if (pid !== '0-0') { const q = withParts(p, look, m, col, n, big); if (q) { p = q; col = 0; } }
  const put = (g, img) => g.drawImage(img, col * W, row * H, W, H, 0, 0, W, H);
  const tinted = (img, fn) => { const c = layerCanvas(n), g = c.getContext('2d'); fn(g); g.globalCompositeOperation = 'multiply'; put(g, img); return c; };
  const fill = (g, c) => { g.fillStyle = c; g.fillRect(0, 0, W, H); };
  out = layerCanvas(n); const g = out.getContext('2d');
  const mod = look.fin || look.film, px = img => { const c = layerCanvas(n), q = c.getContext('2d'); img.tagName === 'CANVAS' ? q.drawImage(img, 0, 0) : put(q, img); return q.getImageData(0, 0, W, H).data; }; let flat = null;
  g.drawImage(tinted(p.d, g => {
    fill(g, deep(look.c));
    if (look.stripe && look.wrap) { g.save(); g.scale(n, n); drawWrap(g, m, look, V); g.restore(); }
    else if (look.stripe) { const s = layerCanvas(n), q = s.getContext('2d'); put(q, p.t); q.globalCompositeOperation = 'source-in'; fill(q, STRIPES[look.stripe]); g.drawImage(s, 0, 0); }
    if (wear) { g.save(); g.scale(n, n); photoWear(g, m, deep(look.c), wear, V); g.restore(); }
    if (mod) flat = px(g.canvas);
  }), 0, 0);
  g.globalCompositeOperation = 'lighter'; if (p.s && !rim && m.img !== 'bugatti') put(g, p.s); else g.drawImage(tinted(p.r, g => fill(g, !rim && m.img === 'bugatti' ? '#9db9d8' : RIM_TINT[rim])), 0, 0); put(g, p.k);
  g.globalCompositeOperation = 'destination-in'; put(g, p.k);
  if (mod) modPass(g, px(p.d), px(p.k), flat, look, V, n);
  if (look.jant) bakeJant(g, look, V, n);
  if (m.fx === 'gold' && look.c === m.c && !look.fin) goldPlate(g, p, col, row, look.stripe, n); // başka renge boyanırsa altın gider
  cache.set(id, out); if (cache.size > (big ? 6 : 90)) cache.delete(cache.keys().next().value);
  return out;
}
// Göçük ve pas sadece boyalı yüzeye işler
function photoWear(g, m, c, n, col) {
  const R = rearX(m), F = frontX(m), b = m.body[0][1], top = m.body[1][1], s = col < 2 ? 1 : -1, W = m.W / 2;
  g.save(); g.translate(PH.w / 2, PH.h / 2);
  if (col === 4) { const k = PH.u * PH.q; g.scale(k, -k); g.translate(0, -PH.up); }
  else { g.scale(PH.q, PH.q); g.translate(0, PH.up * ISO_Z); const O = col % 2 ? iso(W, 0) : iso(0, W), U = col % 2 ? iso(0, s) : iso(s, 0); g.transform(U[0], U[1], 0, -ISO_Z, O[0], O[1]); }
  for (let i = 0; i < n; i++) {
    const [u, v] = WEAR_AT[i], x = R + (F - R) * u, y = b + (top - b) * v, r = .075 + (i % 3) * .018;
    g.fillStyle = shade(c, .55); g.beginPath(); g.ellipse(x, y, r * 1.5, r, .3, 0, 7); g.fill();
    g.fillStyle = i % 2 ? shade(c, .4) : '#8a4b24'; g.beginPath(); g.ellipse(x + .015, y - .01, r, r * .6, .3, 0, 7); g.fill();
  }
  g.restore();
}
// Dönen jant. Ölçüler tek tek resimlerden çıkarıldı, sıra: arka ve ön teker. Her biri [ileri kayma, yukarı kayma, jant yarıçapı, arabanın ortasından uzaklık, öbür yanda ileri kayma, öbür yanda uzaklık]
// kol: jantın kaç kolu var. Resim o kadar kez döndürülüp ortancası alınır; jant tam simetrik olur, duran fren parçaları kaybolur
const JANT = {
  broadway: { kol: 22, t: [[0, .001, .159, .552], [-.002, .002, .159, .552]] }, vosvos: { kol: 36, t: [[.003, .003, .139, .568], [0, .003, .139, .568]] },
  murat: { kol: 36, t: [[0, -.002, .149, .548], [0, -.002, .149, .548]] }, r12: { kol: 10, t: [[-.004, .001, .144, .556, .006, .572], [-.005, .002, .144, .589, .012]] },
  i20: { kol: 5, t: [[-.002, .001, .179, .63], [-.002, .001, .179, .63]] }, leon: { kol: 5, t: [[-.001, .001, .186, .632], [-.001, .001, .186, .632]] },
  clio: { kol: 16, t: [[-.009, .006, .181, .603, -.005], [.004, -.003, .181, .617, .011]] }, audi: { kol: 5, t: [[-.001, .002, .17, .653], [.001, .002, .17, .653]] },
  bmw: { kol: 10, t: [[.001, .002, .216, .642], [.001, .002, .216, .642]] }, merco: { kol: 7, t: [[-.001, .001, .217, .663], [-.001, .001, .217, .663]] },
  f458: { kol: 5, t: [[-.002, .001, .213, .657], [-.002, .001, .213, .657]] }, mclaren: { kol: 10, t: [[-.013, .013, .203, .641, -.007], [.004, .001, .203, .636, .011]] },
  g63: { kol: 5, t: [[-.001, 0, .255, .676], [-.002, 0, .255, .676]] }, amggt: { kol: 5, t: [[-.003, 0, .2, .671], [-.039, -.007, .2, .671]] },
  lambo: { kol: 10, t: [[.038, .007, .207, .69, .006, .59], [.026, -.023, .187, .62, -.012, .65]] }, bugatti: { kol: 6, t: [[-.001, .002, .198, .656], [.012, -.011, .188, .656]] },
};
JANT.disko = JANT.vosvos;
const jantCache = new Map(), archCache = new Map(), JN = 112, JK = 1.05; // resmin kenarı jantın 1.05 katı
function jantOf(look) {
  const id = look.m + (look.rim || 0); let c = jantCache.get(id); if (c) return c;
  const m = MODELS[look.m], J = JANT[m.img], [dx, dz, ro] = J.t[1], k = PH.u * PH.q, N = JN, H = N / 2, src = photoPaint({ m: look.m, c: '#888888', rim: look.rim || 0 }, 4), q = ro * JK * k;
  c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high';
  g.drawImage(src, PH.w / 2 + (m.wheels[1] + dx) * k - q, PH.h / 2 - (m.r + dz - PH.up) * k - q, 2 * q, 2 * q, 0, 0, N, N);
  const A = g.getImageData(0, 0, N, N).data, _red = A.forEach((_, i) => { if (i % 4 === 0 && A[i] > 26 && A[i] > A[i + 1] * 1.3 && A[i + 2] >= A[i + 1] * .55) A[i] = A[i + 1] = A[i + 2] = 22; }), O = g.createImageData(N, N), o = O.data, cs = [...Array(J.kol)].map((_, i) => [Math.cos(i / J.kol * 2 * Math.PI), Math.sin(i / J.kol * 2 * Math.PI)]);
  const at = (X, Y, j) => { X = Math.max(0, Math.min(N - 1.001, X)); Y = Math.max(0, Math.min(N - 1.001, Y)); const a = Math.floor(X), b = Math.floor(Y), u = X - a, v = Y - b, i = (b * N + a) * 4 + j; return (A[i] * (1 - u) + A[i + 4] * u) * (1 - v) + (A[i + N * 4] * (1 - u) + A[i + N * 4 + 4] * u) * v; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x + .5 - H, v = y + .5 - H, r = Math.hypot(u, v) / H * JK, i = (y * N + x) * 4; if (r > JK) continue;
    const S = cs.map(([a, b]) => { const X = H + u * a - v * b - .5, Y = H + u * b + v * a - .5; return [0, 1, 2].map(j => at(X, Y, j)); }).sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]), n = S.length, lo = Math.floor(n * .3), hi = Math.max(lo + 1, Math.ceil(n * .7));
    for (let j = 0; j < 3; j++) { let t = 0; for (let f = lo; f < hi; f++) t += S[f][j]; o[i + j] = t / (hi - lo); }
    o[i + 3] = 255 * Math.max(0, Math.min(1, (JK - r) / .04));
  }
  g.putImageData(O, 0, 0); jantCache.set(id, c); return c;
}
function archMask(look, dir) { // tekerlerin önüne gelen boyalı gövde
  const id = [MODELS[look.m].img, dir].join(); let M = archCache.get(id);
  if (!M) {
    M = layerCanvas(); const g = M.getContext('2d', { willReadFrequently: true }); g.drawImage(photoOf(look).d, dir * PH.w, 0, PH.w, PH.h, 0, 0, PH.w, PH.h);
    const I = g.getImageData(0, 0, PH.w, PH.h), D = I.data; for (let i = 0; i < D.length; i += 4) D[i + 3] = Math.max(0, Math.min(255, (D[i] + D[i + 1] + D[i + 2] - 60) * 3)); g.putImageData(I, 0, 0);
    const m = MODELS[look.m], s = dir < 2 ? 1 : -1, U = dir === 4 ? [PH.u, 0] : dir % 2 ? iso(0, s) : iso(s, 0), V = dir === 4 ? PH.u : ISO_Z, Z = layerCanvas(), q = Z.getContext('2d'); q.translate(PH.w / 2, PH.h / 2); q.scale(PH.q, PH.q); q.translate(0, PH.up * V); // sadece teker çevresi
    m.wheels.forEach(l => { const c = dir === 4 ? [l * PH.u, -m.r * V] : dir % 2 ? iso(m.W / 2, s * l, m.r) : iso(s * l, m.W / 2, m.r); q.save(); q.transform(U[0], U[1], 0, -V, c[0], c[1]); q.beginPath(); q.arc(0, 0, m.r * 1.05, 0, 7); q.fill(); q.restore(); });
    g.globalCompositeOperation = 'destination-in'; g.drawImage(Z, 0, 0); archCache.set(id, M);
  }
  return M;
}
function archOf(look, dir, img) {
  const M = archMask(look, dir); if (img.arch) return img.arch; const c = layerCanvas(), g = c.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'destination-in'; g.drawImage(M, 0, 0); return img.arch = c;
}
function photoCar(g, x, y, z, dir, look) {
  const p = photoOf(look), m = MODELS[look.m], img = photoPaint(look, dir), w = PH.w / PH.q, h = PH.h / PH.q, at = h => { const [a, b] = iso(x, y, h + PH.up); return [a - w / 2, b - PH.h / PH.q / 2]; }, [a, b] = at(z), [ga, gb] = at(0);
  g.save(); g.imageSmoothingQuality = 'medium';
  g.drawImage(p.g, dir * PH.w, 0, PH.w, PH.h, ga, gb, w, h); drawPool(g, x, y, dir, look);
  g.drawImage(img, a, b, w, h);
  if (look.spin !== undefined) { // yoldaki arabalar: görünen taraftaki jantlar kendi göbeğinde döner
    const s = dir < 2 ? 1 : -1, U = dir % 2 ? iso(0, s) : iso(s, 0);
    eachWheel(m, dir, (L, W, h, ro) => { const c = dir % 2 ? iso(x + W, y + L, z + h) : iso(x + L, y + W, z + h); g.save(); g.transform(U[0], U[1], 0, -ISO_Z, c[0], c[1]); putJant(g, look, jantR(m, ro, look), look.spin); g.restore(); });
    g.drawImage(archOf(look, dir, img), a, b, w, h); // çamurluk tekerin önünde kalır
  }
  g.restore();
}
function photoSide(g, look, spin) { // uzunluk / yükseklik birimlerinde, y yukarı
  const m = MODELS[look.m], img = photoPaint(look, 4), k = PH.u * PH.q, w = PH.w / k, h = PH.h / k;
  const draw = (x, y) => { g.scale(1, -1); g.drawImage(img, x - w / 2, -y - PH.up - h / 2, w, h); };
  g.save(); g.imageSmoothingQuality = look.hd ? 'high' : 'medium'; g.save(); draw(0, 0); g.restore();
  if (spin) { eachWheel(m, 4, (l, _, h, ro) => { g.save(); g.translate(l, h); putJant(g, look, jantR(m, ro, look), spin); g.restore(); }); g.scale(1, -1); g.drawImage(archOf(look, 4, img), -w / 2, -PH.up - h / 2, w, h); }
  g.restore();
}
