'use strict';
// Modifiye: seçenekler ve fiyatlar, arabanın üstüne çizimi ve modifiye ekranı.
// g: parçanın araca kattığı güç (yüzde)
const FINS = [{ name: 'Parlak', price: 0 }, { name: 'Mat', price: 1200, g: 2 }, { name: 'Metalik', price: 900, g: 1 }, { name: 'Sedefli', price: 4000, g: 3 }, { name: 'Krom', price: 8000, g: 4 }];
const WRAPS = [{ name: 'Çift şerit', price: 250, g: 1 }, { name: 'Yan çizgi', price: 400, g: 2 }, { name: 'Alev', price: 1500, g: 3 }, { name: 'Yarış numarası', price: 900, g: 3 }, { name: 'Damalı', price: 1100, g: 3 }];
const JANTS = [{ name: 'Fabrika', price: 0 }, { name: 'Beş kol', price: 1500, g: 3 }, { name: 'Örgü', price: 2800, g: 5 }, { name: 'Derin kase', price: 3500, g: 6 }, { name: 'Türbin', price: 4200, g: 7 }, { name: 'Çift kol', price: 2200, g: 4 },
  { name: 'Altı kol', price: 3800, g: 6 }, { name: 'Çatal kol', price: 3200, g: 5 }, { name: 'Elmas on kol', price: 4800, g: 7 }, { name: 'Girdap', price: 6500, g: 9 }, { name: 'Yonca', price: 4500, g: 7 }, { name: 'Retro delikli', price: 1200, g: 3 }, { name: 'Jilet', price: 5500, g: 8 }];
const FILMS = [{ name: 'Film yok', price: 0 }, { name: 'Füme', price: 600, g: 1 }, { name: 'Simsiyah', price: 900, g: 1 }, { name: 'Mavi', price: 1500, g: 2 }, { name: 'Ayna', price: 2500, g: 2 }];
const NEON_FX = [{ name: 'Sabit', price: 0 }, { name: 'Nefes alan', price: 1000, g: 1 }, { name: 'Renk geçişi', price: 2500, g: 2 }], NEON_PRICE = 1500, NEON_G = 2;
const WINGS = [{ name: 'Yok', price: 0 }, { name: 'Kuyruk dudağı', price: 800, g: 3 }, { name: 'Sokak spoileri', price: 2200, g: 5 }, { name: 'Karbon GT kanat', price: 5500, g: 8 }, { name: 'Çift katlı yarış kanadı', price: 9000, g: 11 }, { name: 'Tavan spoileri', price: 1200, g: 4 }, { name: 'Ralli kanadı', price: 4000, g: 7 }, { name: 'Süper kanat', price: 3500, g: 6 }];
const TIPS = [{ name: 'Fabrika', price: 0 }, { name: 'Tek sport', price: 1500, g: 5 }, { name: 'Çift çıkış', price: 3500, g: 8 }, { name: 'Dörtlü titanyum', price: 8000, g: 12 }, { name: 'Mat karbon', price: 12000, g: 14 }];
const KALS = ['#d8241c', '#f2c21a', '#2468d8', '#58b840', '#e9ebee', '#15171b'], KAL_NAMES = ['Kırmızı', 'Sarı', 'Mavi', 'Yeşil', 'Beyaz', 'Siyah'], KAL_PRICE = 500;
// Her arabaya gövdesine uyan spoilerler takılır; sıra, resim dosyasındaki sıradır
const WING_OF = { broadway: [1, 2, 3, 4], murat: [1, 2, 3, 4], r12: [1, 2, 3, 4], audi: [1, 2, 3, 4], bmw: [1, 2, 3, 4], merco: [1, 2, 3, 4], i20: [5, 6, 3, 4], leon: [5, 6, 3, 4], clio: [5, 6, 3, 4], vosvos: [1, 5, 3, 4], disko: [1, 5, 3, 4], f458: [1, 7, 3, 4], mclaren: [1, 7, 3, 4], lambo: [7, 3, 4], bugatti: [1, 7, 3, 4], g63: [], amggt: [1, 7, 3, 4] };
const wingAt = (m, i) => WING_OF[MODELS[m].img][i];
const partHp = (c, x) => x && x.g ? Math.max(1, Math.round(MODELS[c.m].perf * x.g / 100)) : 0;
const modHp = c => [FINS[c.fin || 0], c.stripe && WRAPS[c.wrap || 0], JANTS[c.jant || 0], FILMS[c.film || 0], c.neon && { g: NEON_G }, c.neon && NEON_FX[c.nfx || 0], WINGS[c.spoiler || 0], TIPS[c.egz || 0]].reduce((a, x) => a + partHp(c, x), 0);
const NEON_NAMES = ['Yok', 'Buz mavisi', 'Pembe', 'Yeşil', 'Turuncu', 'Beyaz', 'Mor', 'Kırmızı', 'Lacivert'], STRIPE_NAMES = ['Yok', 'Beyaz', 'Siyah', 'Sarı', 'Kırmızı', 'Mavi', 'Yeşil', 'Pembe'];
const RIM_COL = ['#c9ced6', '#555b66', '#f2f4f6', '#e0a92c', '#1d1f24', '#95623a', '#c5271f', '#2563c9'];
const modValue = c => [[FINS, c.fin], [JANTS, c.jant], [FILMS, c.film], [NEON_FX, c.neon && c.nfx], [RIMS, c.rim], [WINGS, c.spoiler], [TIPS, c.egz]].reduce((a, [L, i]) => a + L[i || 0].price * .4, 0) + (c.neon ? 450 : 0) + (c.stripe ? WRAPS[c.wrap || 0].price * .25 : 0);
const modNames = c => [...Object.entries(UPGRADES).map(([k, u]) => c.up[k] && `${u.name} ${c.up[k]}. kademe`), c.fin && `${FINS[c.fin].name} boya`, c.jant ? `${JANTS[c.jant].name} jant` : c.rim && `${RIMS[c.rim].name} jant`, c.spoiler && WINGS[c.spoiler].name, c.egz && `${TIPS[c.egz].name} egzoz`, c.neon && 'Alt neon', c.stripe && WRAPS[c.wrap || 0].name, c.film && `${FILMS[c.film].name} cam filmi`].filter(Boolean).join(', ') || 'Yok';

/* ---------- Alt aydınlatma ---------- */
// Işık zemine vurur, arabanın altında en parlak, uzaklaştıkça yumuşayarak söner
const glowCache = new Map(), GLW = 250, GLH = 160, GLQ = 1.5;
function keep(id, make) { let c = glowCache.get(id); if (c) { glowCache.delete(id); } else c = make(); glowCache.set(id, c); if (glowCache.size > 140) glowCache.delete(glowCache.keys().next().value); return c; }
const fade = (c, a) => c[0] === '#' ? c + Math.round(a * 255).toString(16).padStart(2, '0') : c.replace(')', `,${a})`);
function neonOf(look) { // [renk, parlaklık]
  if (look.glow) return [look.glow, .8]; if (!look.neon) return null; const t = performance.now() / 1000;
  return [look.nfx === 2 ? `hsl(${Math.floor(t * 4) % 30 * 12},100%,58%)` : NEONS[look.neon], look.nfx === 1 ? .35 + .65 * (.5 + .5 * Math.sin(t * 2.1)) : 1];
}
function poolOf(m, odd, col) {
  return keep(['p', m.img, odd, col].join(), () => {
    const c = document.createElement('canvas'); c.width = GLW * GLQ; c.height = GLH * GLQ; const g = c.getContext('2d'), L = frontX(m) - rearX(m), W = m.W, o = (frontX(m) + rearX(m)) / 2;
    g.translate(c.width / 2, c.height / 2); g.scale(GLQ, GLQ); g.transform(ISO_X, ISO_Y, -ISO_X, ISO_Y, 0, 0);
    const r = (e, x = L, y = W) => { g.beginPath(); odd ? g.roundRect(-y / 2 - e, o - x / 2 - e, y + 2 * e, x + 2 * e, .2 + e) : g.roundRect(o - x / 2 - e, -y / 2 - e, x + 2 * e, y + 2 * e, .2 + e); };
    g.fillStyle = col; g.filter = 'blur(17px)'; g.globalAlpha = .62; r(.2); g.fill(); g.filter = 'blur(8px)'; g.globalAlpha = .7; r(.04); g.fill();
    return c;
  });
}
function drawPool(g, x, y, dir, look) { const n = neonOf(look); if (!n) return; const c = poolOf(MODELS[look.m], dir % 2, n[0]), [a, b] = iso(x, y); g.save(); g.globalAlpha *= n[1]; g.drawImage(c, a - GLW / 2, b - GLH / 2, GLW, GLH); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= .3; g.drawImage(c, a - GLW / 2, b - GLH / 2, GLW, GLH); g.restore(); }
function sidePool(g, look) { // yandan görünüş, y yukarı
  const n = neonOf(look); if (!n) return; const m = MODELS[look.m], L = (frontX(m) - rearX(m)) / 2; g.save(); g.globalAlpha *= n[1];
  [[L + .6, .24, n[0], .75], [L + .15, .1, n[0], .85]].forEach(([rx, ry, c, al]) => { g.save(); g.globalAlpha *= al; g.translate(0, .015); g.scale(rx, ry); const f = g.createRadialGradient(0, 0, 0, 0, 0, 1); [[0, 1], [.3, .85], [.55, .5], [.78, .16], [1, 0]].forEach(([u, q]) => f.addColorStop(u, fade(c, q))); g.fillStyle = f; g.fillRect(-1, -1, 2, 2); g.restore(); });
  g.restore();
}

/* ---------- Jant modelleri ---------- */
const discCache = new Map(), DN = 256, JSHEET = new Image(); JSHEET.onload = () => { if (typeof photoCache === 'undefined') return; photoCache.clear(); hdCache.clear(); refreshThumbs(); }; JSHEET.src = 'img/jantlar.webp?v=65';
function jantDisc(style, rim) { // 3D jantın resmi: üst sıra boya ışığı, alt sıra sabit parçalar. Resmin kenarı jantın JK katı
  const id = style + '-' + rim; let c = discCache.get(id); if (c) return c; c = document.createElement('canvas'); c.width = c.height = DN; const g = c.getContext('2d'); if (!JSHEET.naturalWidth) return c;
  const put = (q, r) => q.drawImage(JSHEET, (style - 1) * DN, r * DN, DN, DN, 0, 0, DN, DN); g.translate(0, DN); g.scale(1, -1); g.fillStyle = RIM_COL[rim || 0]; g.fillRect(0, 0, DN, DN); g.globalCompositeOperation = 'multiply'; put(g, 0); g.globalCompositeOperation = 'lighter'; put(g, 1); g.globalCompositeOperation = 'destination-in'; put(g, 1); // y yukarı bakan çizim için ters durur
  discCache.set(id, c); return c;
}
const jantR = (m, ro, look) => (look.jant ? Math.max(ro, m.r * .76) : ro) * JK;
function putJant(g, look, q, ang) { // merkez 0,0. Işık sabit kalır, jant döner
  g.save(); g.rotate(ang % (Math.PI * 2)); g.drawImage(look.jant ? jantDisc(look.jant, look.rim || 0) : jantOf(look), -q, -q, 2 * q, 2 * q); g.restore();
  if (look.jant) { const f = g.createLinearGradient(-q * .5, q, q * .5, -q); f.addColorStop(0, 'rgba(255,255,255,.2)'); f.addColorStop(.5, 'rgba(0,0,0,.05)'); f.addColorStop(1, 'rgba(0,0,0,.42)'); g.fillStyle = f; g.beginPath(); g.arc(0, 0, q, 0, 7); g.fill(); }
}
function eachWheel(m, dir, fn) { // fn(l, w, z, jant yarıçapı)
  const s = dir < 2 ? 1 : -1, other = dir === 1 || dir === 2; m.wheels.forEach((l, i) => { const [d0, dz, ro, w0, d1 = d0, w1 = w0] = JANT[m.img].t[i]; dir === 4 ? fn(l + d0, 0, m.r + dz, ro) : fn(s * (l + (other ? d1 : d0)), other ? w1 : w0, m.r + dz, ro); });
}

/* ---------- Kaplama, boya cinsi, cam filmi ---------- */
function sidePlane(g, m, col, fn) { // arabanın görünen yanına düz çizim: x uzunluk, y yukarı
  const s = col < 2 ? 1 : -1, W = m.W / 2; g.save(); g.translate(PH.w / 2, PH.h / 2); let flip = false;
  if (col === 4) { const k = PH.u * PH.q; g.scale(k, -k); g.translate(0, -PH.up); }
  else { g.scale(PH.q, PH.q); g.translate(0, PH.up * ISO_Z); const O = col % 2 ? iso(W, 0) : iso(0, W), U = col % 2 ? iso(0, s) : iso(s, 0); flip = U[0] < 0; g.transform(U[0], U[1], 0, -ISO_Z, O[0], O[1]); }
  fn(flip); g.restore();
}
function drawWrap(g, m, look, col) {
  const c = STRIPES[look.stripe], F = frontX(m), R = rearX(m), [w1, w2] = m.wheels, b = m.body[0][1], t = m.body[1][1], h = t - b, mid = (w1 + w2) / 2 + (m.img === 'clio' ? .13 : 0);
  sidePlane(g, m, col, flip => {
    g.fillStyle = c;
    if (look.wrap === 1) { const a = w1 + m.r * 1.25, e = w2 - m.r * 1.25; g.fillRect(a, b + .07, e - a, .05); g.fillRect(a, b + .145, e - a, .02); poly(g, [[R, b + h * .78], [F, b + h * .62], [F, b + h * .68], [R, b + h * .9]], c); }
    if (look.wrap === 2) [['', 1], [look.stripe === 3 ? '#ff7a1f' : '#ffd23e', .55]].forEach(([q, k]) => {
      g.fillStyle = q || c; const y = b + h * .5, H = h * .42 * k, x0 = F + .05, L = (F - R) * (.4 + .42 * k), N = 5; g.beginPath(); g.moveTo(x0, y - H);
      for (let i = 0; i < N; i++) { const v = y - H + 2 * H * (i + .5) / N, len = L * [.62, .95, .72, 1, .55][i], d = 2 * H / N; g.bezierCurveTo(x0 - len * .4, v - d * .75, x0 - len * .7, v + d * .25, x0 - len, v + d * .1); g.bezierCurveTo(x0 - len * .7, v + d * .75, x0 - len * .45, v + d * .5, x0 - len * .36, v + d * .5); }
      g.lineTo(x0, y + H); g.closePath(); g.fill(); });
    if (look.wrap === 3) { const y = b + h * .56, r = h * .37; poly(g, [[R, y - .05], [F, y - .05], [F, y + .05], [R, y + .05]], c); g.beginPath(); g.arc(mid, y, r * 1.14, 0, 7); g.fillStyle = look.stripe === 2 ? '#fff' : '#15171c'; g.fill(); g.beginPath(); g.arc(mid, y, r, 0, 7); g.fillStyle = look.stripe === 2 ? '#15171c' : '#fff'; g.fill(); g.save(); g.translate(mid, y); g.scale((flip || look.ters ? -1 : 1) * .01, -.01); g.fillStyle = look.stripe === 2 ? '#fff' : '#15171c'; g.font = `900 ${r * 118}px "Arial Black", Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('34', 0, r * 8); g.restore(); }
    if (look.wrap === 4) { const d = h / 6.5, n = Math.ceil((F - R) / d); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) { const k = 1 - Math.max(0, i / n - .25) * 1.15; if (k > .12) g.fillRect(R + i * d + d * (1 - k) / 2, b + h * .3 + j * d + d * (1 - k) / 2, d * k, d * k); } }
  });
}
// Camların arabadaki yeri: arkadan öne uzunluk aralığı
const CAMLI = { broadway: [-.68, .42], vosvos: [-.72, .34], murat: [-.73, .46], r12: [-.73, .48], i20: [-.9, .5], leon: [-.9, .48], clio: [-.85, .42], audi: [-.86, .48], bmw: [-.86, .44], merco: [-.88, .48], mclaren: [-.62, .42], lambo: [-.42, .56], bugatti: [-.42, .52], g63: [-.92, .34], amggt: [-.7, .3], disko: [-.72, .34] }, TAVAN = { i20: [-.78, .16], bmw: [-.46, .12] }, hasGlass = m => !!CAMLI[m.img];
function hull(P) { P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const half = L => { const o = []; for (const p of L) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (p[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (p[0] - o[o.length - 2][0]) <= 0) o.pop(); o.push(p); } o.pop(); return o; }; return [...half(P), ...half(P.reverse())]; }
function glassMask(m, col, n) {
  const c = layerCanvas(n), g = c.getContext('2d'), [a, b] = CAMLI[m.img], H = Math.max(...m.body.map(p => p[1])) + .03, z = H * .69, s = col < 2 ? 1 : -1, W = m.W / 2, P = [];
  for (const [l, h, w] of [[a, z, W], [b, z, W], [a + .12, H, W * .8], [b - .25, H, W * .8]]) for (const k of [-1, 1]) if (col === 4) P.push([PH.w / 2 + l * PH.u * PH.q, PH.h / 2 - (h - PH.up) * PH.u * PH.q]); else { const q = col % 2 ? iso(w * k, s * l, h) : iso(s * l, w * k, h); P.push([PH.w / 2 + q[0] * PH.q, PH.h / 2 + (q[1] + PH.up * ISO_Z) * PH.q]); }
  g.scale(n, n); poly(g, hull(P), '#fff');
  const T = TAVAN[m.img]; if (T) { const h = H - .05; g.globalCompositeOperation = 'destination-out'; poly(g, (col === 4 ? [[T[0], h - .02], [T[1], h - .02], [T[1], h + .2], [T[0], h + .2]].map(([l, z]) => [PH.w / 2 + l * PH.u * PH.q, PH.h / 2 - (z - PH.up) * PH.u * PH.q]) : hull([[T[0], -1], [T[0], 1], [T[1], -1], [T[1], 1]].map(([l, k]) => { const q = col % 2 ? iso(k * W * .74, s * l, h) : iso(s * l, k * W * .74, h); return [PH.w / 2 + q[0] * PH.q, PH.h / 2 + (q[1] + PH.up * ISO_Z) * PH.q]; }))), '#fff'); }
  return g.getImageData(0, 0, c.width, c.height).data;
}
const hash = i => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); }, ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const KROM = [[0, 14], [.25, 46], [.42, 120], [.54, 250], [.61, 130], [.78, 190], [1, 255]], kromAt = v => { let i = 1; while (i < KROM.length - 1 && v > KROM[i][0]) i++; const [a, x] = KROM[i - 1], [b, y] = KROM[i]; return x + (y - x) * (v - a) / (b - a); };
function hueTurn([r, g, b], deg) { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a) * .57735, k = (1 - c) / 3; return [r * (c + k) + g * (k - s) + b * (k + s), r * (k + s) + g * (c + k) + b * (k - s), r * (k - s) + g * (k + s) + b * (c + k)]; }
function modPass(g, D, K, C, look, col, n) { // D boya ışığı, K sabit katman, C düz renkler (kaplama dahil)
  const m = MODELS[look.m], W = PH.w * n, H = PH.h * n, O = g.getImageData(0, 0, W, H), o = O.data, M = look.film && hasGlass(m) ? glassMask(m, col, n) : null, fin = look.fin || 0;
  for (let i = 0; i < o.length; i += 4) { if (!o[i + 3]) continue;
    const v = (D[i] + D[i + 1] + D[i + 2]) / 765, a = Math.min(1, v * 3), px = i >> 2, y = Math.floor(px / W) / n, x = px % W / n;
    if (fin && a > .05) { let q = [C[i], C[i + 1], C[i + 2]]; const k = (K[i] + K[i + 1] + K[i + 2]) / 3;
      if (fin === 1) { const l = .1 + .78 * Math.pow(v, .75); q = q.map(u => (u * .9 + 16) * l + k * .16); }
      if (fin === 2) { const l = .5 * v + .5 * v * v, f = (hash(Math.floor(y * 1.5) * 977 + Math.floor(x * 1.5)) - .5) * 9 * v; q = q.map((u, j) => u * l + 30 * v * v * v + K[i + j] * 1.15 + f); }
      if (fin === 3) { const w = Math.sin(y * .034 + x * .012 + v * 2.6), mx = Math.max(...q), gri = 1 - ss(.15, .5, (mx - Math.min(...q)) / (mx + 1)), e = gri ? hueTurn([70, 24, 150], 95 * w) : q; q = hueTurn(q, 46 * w).map((u, j) => u * (1 - gri * .45) + e[j] * gri * .62).map((u, j) => Math.max(0, u) * v * 1.12 + 34 * v * v + K[i + j] * 1.1); }
      if (fin === 4) { const l = kromAt(Math.max(0, Math.min(1, .46 + (v - .6) * .75 + .2 * Math.sin(y * .068 + x * .015) + .04 * Math.sin(y * .2 - x * .03)))) / 255, hi = ss(.7, 1, l) * .6; q = q.map((u, j) => (Math.min(255, u * .95 + 30) * (1 - hi) + 255 * hi) * l + K[i + j] * .3); }
      for (let j = 0; j < 3; j++) o[i + j] = o[i + j] * (1 - a) + Math.max(0, Math.min(255, q[j])) * a; }
    if (M && M[i + 3]) { const L = (o[i] + o[i + 1] + o[i + 2]) / 3, w = M[i + 3] / 255 * (1 - Math.min(1, v * 5)) * (1 - .8 * ss(165, 225, L)) * (m.img === 'vosvos' ? (1 - ss(70, 105, L)) * (1 - ss(6, 18, o[i] - o[i + 2])) : 1); if (w < .02) continue;
      const t = look.film, p = t === 4 ? .5 + .5 * Math.sin(y * .075 + x * .02) : 0, q = [0, 1, 2].map(j => t === 1 ? o[i + j] * .42 : t === 2 ? o[i + j] * .1 + 5 : t === 3 ? o[i + j] * .3 + [4, 34, 92][j] : o[i + j] * .22 + [70, 92, 116][j] + [120, 118, 110][j] * p * p);
      for (let j = 0; j < 3; j++) o[i + j] = o[i + j] * (1 - w) + q[j] * w; } }
  g.putImageData(O, 0, 0);
}
function bakeJant(g, look, col, n) { // duran arabada takılı jant
  const m = MODELS[look.m], was = layerCanvas(n), k = PH.q * n; was.getContext('2d').drawImage(g.canvas, 0, 0); g.save(); g.globalCompositeOperation = 'source-over'; g.imageSmoothingQuality = 'high'; g.translate(PH.w * n / 2, PH.h * n / 2);
  if (col === 4) { g.scale(PH.u * k, -PH.u * k); g.translate(0, -PH.up); } else { g.scale(k, k); g.translate(0, PH.up * ISO_Z); }
  const s = col < 2 ? 1 : -1, U = col % 2 ? iso(0, s) : iso(s, 0);
  eachWheel(m, col, (l, w, z, ro) => { g.save(); if (col === 4) g.translate(l, z); else { const c = col % 2 ? iso(w, l, z) : iso(l, w, z); g.transform(U[0], U[1], 0, -ISO_Z, c[0], c[1]); } putJant(g, look, jantR(m, ro, look), .3); g.restore(); });
  g.restore(); const a = was.getContext('2d'); const M = layerCanvas(n), q = M.getContext('2d'), am = archMask(look, col); for (let d = 0; d < 4; d++) q.drawImage(am, 0, d * n, M.width, M.height); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#0b0c0f'; q.fillRect(0, 0, M.width, M.height); a.globalCompositeOperation = 'destination-in'; a.drawImage(am, 0, 0, M.width, M.height); // çamurluğun altında ince gölge kalır
  g.save(); g.globalCompositeOperation = 'source-over'; g.drawImage(M, 0, 0); g.drawImage(was, 0, 0); g.restore();
}

/* ---------- Modifiye ekranı ---------- */
// Seçimler önce taslakta birikir, para ancak "Öde ve uygula" deyince çıkar
let draft = null, modTab = 'guc', modDir = 0, engPart = 'engine', modDetay = false;
// Sade menü: 4 büyük kategori, içlerinde en fazla 3 alt sekme (alt sekme kimlikleri eski sekmelerle aynı)
const MOD_CATS = [
  ['gor', 'Görünüm', [['boya', 'Renk'], ['kap', 'Kaplama']], '<rect x="10" y="16" width="18" height="28" rx="4" fill="#ff5fa8" stroke="#14182e" stroke-width="2.5"/><rect x="10" y="24" width="18" height="10" fill="#ffc629" stroke="#14182e" stroke-width="2"/><path d="M13 9h12l3 7H10z" fill="#d5dae0" stroke="#14182e" stroke-width="2.5" stroke-linejoin="round"/><rect x="16" y="3" width="7" height="6" rx="1.5" fill="#3a3e48" stroke="#14182e" stroke-width="2.2"/><path d="M13 19v20" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".6"/><circle cx="31" cy="5" r="2.2" fill="#38c8ff"/><circle cx="37" cy="9" r="2.8" fill="#38c8ff"/><circle cx="33" cy="12" r="1.8" fill="#6fdc7a"/><circle cx="42" cy="5" r="2" fill="#ff5fa8"/><circle cx="41" cy="14" r="2.4" fill="#ffc629"/>'],
  ['jk', 'Jant ve kanat', [['jant', 'Jant'], ['spoiler', 'Kanat']], '<circle cx="24" cy="24" r="20" fill="#22252c" stroke="#14182e" stroke-width="2.5"/><circle cx="24" cy="24" r="14" fill="#c3c9d2" stroke="#14182e" stroke-width="2"/><g fill="#5d6573"><path d="M24 12l3 9h-6z"/><path d="M35.4 20.3l-7.7 5.6-1.9-5.7z"/><path d="M31 33.7l-7-5.4 4.8-3.6z"/><path d="M17 33.7l2.2-9 4.8 3.6z"/><path d="M12.6 20.3l9.6-.1-1.9 5.7z"/></g><circle cx="24" cy="24" r="4" fill="#e4432f" stroke="#14182e" stroke-width="2"/><path d="M11 13a17 17 0 0 1 9-6" stroke="#fff" stroke-width="2.5" stroke-linecap="round" fill="none" opacity=".5"/>'],
  ['per', 'Performans', [['guc', 'Motor'], ['egzoz', 'Egzoz']], '<circle cx="21" cy="25" r="16" fill="#8d96a3" stroke="#14182e" stroke-width="2.5"/><circle cx="21" cy="25" r="10" fill="#3a3e48" stroke="#14182e" stroke-width="2"/><g stroke="#c3c9d2" stroke-width="2.6" stroke-linecap="round"><path d="M21 25l0-8"/><path d="M21 25l7.6-2.5"/><path d="M21 25l4.7 6.5"/><path d="M21 25l-4.7 6.5"/><path d="M21 25l-7.6-2.5"/></g><circle cx="21" cy="25" r="2.6" fill="#ffc629"/><path d="M33 3l-7 13h6l-4 11 12-15h-7l5-9z" fill="#ffc629" stroke="#14182e" stroke-width="2.2" stroke-linejoin="round"/>'],
  ['isik', 'Işık ve cam', [['neon', 'Neon'], ['cam', 'Cam filmi']], '<path d="M4 30h40" stroke="#a03cff" stroke-width="5" stroke-linecap="round" opacity=".55"/><path d="M6 30h36" stroke="#e9b8ff" stroke-width="2" stroke-linecap="round"/><path d="M8 22c0-8 6-13 13-13h4v24h-4c-7 0-13-4-13-11z" fill="#e8edf2" stroke="#14182e" stroke-width="2.5" stroke-linejoin="round"/><rect x="25" y="12" width="7" height="18" rx="2" fill="#5d6573" stroke="#14182e" stroke-width="2.2"/><g stroke="#ffe27a" stroke-width="3" stroke-linecap="round"><path d="M36 13l7-3"/><path d="M36 21h8"/><path d="M36 29l7 3"/></g><path d="M12 18a8 8 0 0 1 6-5" stroke="#fff" stroke-width="2.5" stroke-linecap="round" fill="none"/>'],
];
const catOf = t => MOD_CATS.find(c => c[2].some(s => s[0] === t)) || MOD_CATS[0];
// Performans grupları: 13 parça yerine 5 grup, her grup tek düğmeyle bir üst seviyeye çıkar
const GRUPLAR = [['Motor', 'Motor, beyin, yakıt, soğutma', ['engine', 'ecu', 'yakit', 'sogut'], 'engine'], ['Turbo ve hava', 'Turbo, hava filtresi, manifold', ['turbo', 'hava', 'mani'], 'turbo'],
  ['Nitro', 'Kalkışta ani güç', ['nitro'], 'nitro'], ['Şanzıman', 'Şanzıman, debriyaj', ['sanz', 'debri'], 'sanz'], ['Yol tutuş', 'Lastik, süspansiyon, hafifletme', ['tires', 'sus', 'hafif'], 'tires']];
const grupMax = L => Math.max(...L.map(k => UPGRADES[k].max));
const grupSv = (up, L) => Math.min(...L.map(k => Math.min(up[k] || 0, grupMax(L)) + (UPGRADES[k].max < grupMax(L) && (up[k] || 0) >= UPGRADES[k].max ? grupMax(L) - UPGRADES[k].max : 0)));
const MOD_TABS = [
  ['guc', '<path d="M9 13h3v-3h-2V7h9v3h-2v3h4l3 3v2h2v-3h2.5v9H26v-3h-2v2l-3 3h-9l-3-3V13z"/><path d="M2.5 15v7H5v-2.3h4v-2.4H5V15z"/><path class="a" d="m17 14.5-4.5 5h3l-1.5 4 4.7-5.2h-3z"/>', 'Motor gücü'],
  ['boya', '<path d="M8 14.5c0-2 1.5-3 3-3.5h6c1.5.5 3 1.5 3 3.5V27a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2z"/><path d="M11 5.5A1.5 1.5 0 0 1 12.5 4h3A1.5 1.5 0 0 1 17 5.5V9.5h-6z"/><path class="a" d="M8 17h12v6H8z"/><g class="a"><circle cx="21" cy="6.5" r="1.4"/><circle cx="25" cy="4" r="1.5"/><circle cx="25" cy="9" r="1.5"/><circle cx="29" cy="6.5" r="1.5"/></g>', 'Boya'],
  ['kap', '<path d="M1.5 20.5c0-3 1-4.5 4-5l3.5-.7 3.8-4.3c.6-.7 1.3-1 2.2-1h5.5c.9 0 1.7.3 2.3 1l3.7 4.3 2 .6c1.4.4 2 1.4 2 2.8v2.3c0 1-.6 1.5-1.5 1.5H3c-1 0-1.5-.5-1.5-1.5z"/><path class="d" d="m11.3 14.5 2.8-3.1c.3-.3.6-.4 1-.4h1.7v3.5zM18.3 11h2.1c.5 0 .9.2 1.2.5l2.5 3h-5.8z"/><path class="a" d="M2 19.5c6-2.8 10-2.6 14-1.6 5 1.2 9 1 14-.9v1.8c-5 2-9 2.3-14 1.4-4-.8-8-.8-14 1.3z"/><circle class="w" cx="8.5" cy="22" r="3.6"/><circle class="w" cx="24" cy="22" r="3.6"/>', 'Kaplama'],
  ['jant', '<path fill-rule="evenodd" d="M16 2.5a13.5 13.5 0 1 0 0 27 13.5 13.5 0 0 0 0-27zm0 3.6a9.9 9.9 0 1 1 0 19.8 9.9 9.9 0 0 1 0-19.8z"/><g><path d="M14.2 6.2h3.6l-.8 8h-2z" transform="rotate(0 16 16)"/><path d="M14.2 6.2h3.6l-.8 8h-2z" transform="rotate(72 16 16)"/><path d="M14.2 6.2h3.6l-.8 8h-2z" transform="rotate(144 16 16)"/><path d="M14.2 6.2h3.6l-.8 8h-2z" transform="rotate(216 16 16)"/><path d="M14.2 6.2h3.6l-.8 8h-2z" transform="rotate(288 16 16)"/></g><circle class="a" cx="16" cy="16" r="3.4"/>', 'Jant'],
  ['spoiler', '<path class="a" d="M4.5 9.5c7.5 1.8 15.5 1.8 23 0v4c-7.5 1.8-15.5 1.8-23 0z"/><path d="M1.5 6.5h3v10h-3zM27.5 6.5h3v10h-3zM9 15.2h3V22H9zM20 15.2h3V22h-3z"/><path d="M4 22.5C8 21 12 20.7 16 20.7s8 .3 12 1.8l1.5 4.5h-27z"/>', 'Spoiler'],
  ['egzoz', '<rect x="1.5" y="11" width="15" height="12" rx="4.5"/><path d="M16 15h4.5l3.5-2v8l-3.5-2H16z"/><path class="d" d="M5 14.2h8v1.6H5zM5 18.2h8v1.6H5z"/><g class="a"><circle cx="27.5" cy="17" r="2"/><circle cx="28.3" cy="11.5" r="2.7"/><circle cx="23.5" cy="6.5" r="3.5"/></g>', 'Egzoz'],
  ['neon', '<path d="M8.3 6.8C8.7 5.6 9.5 5 10.8 5h10.4c1.3 0 2.1.6 2.5 1.8l1.7 4.7c1.7.6 2.6 1.8 2.6 3.5v6c0 .8-.5 1.3-1.3 1.3H5.3C4.5 22.3 4 21.8 4 21v-6c0-1.7.9-2.9 2.6-3.5z"/><path class="d" d="M10.6 7.7h10.8l1.3 3.6H9.3z"/><circle class="d" cx="8.3" cy="16" r="1.7"/><circle class="d" cx="23.7" cy="16" r="1.7"/><path class="a" d="M3 25h26a1.5 1.5 0 0 1 0 3H3a1.5 1.5 0 0 1 0-3z"/>', 'Neon'],
  ['cam', '<path fill-rule="evenodd" d="M2 25 9 9.3C9.7 7.8 10.7 7 12.4 7H27a3 3 0 0 1 3 3v13a2 2 0 0 1-2 2zm4.5-3H27V10H12.6c-.5 0-.8.2-1 .6z"/><path class="a" d="M8 21l4.5-10H26v10z"/><path class="d" d="m15 21 5-10h2.5l-5 10zM20 21l5-10h1v2.5L22.2 21z"/>', 'Cam'],
];
const MOD_IC = {
  engine: '<path d="M9 13h3v-3h-2V7h9v3h-2v3h4l3 3v2h2v-3h2.5v9H26v-3h-2v2l-3 3h-9l-3-3V13z"/><path d="M2.5 15v7H5v-2.3h4v-2.4H5V15z"/><circle class="a" cx="16" cy="18.5" r="3.4"/>',
  turbo: '<path fill-rule="evenodd" d="M15 5a11 11 0 1 0 11 11V10h4V3.5H15zm0 5.5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11z"/><path class="a" d="M15 11.5l1.5 3 3.3.5-2.3 2.2.6 3.3-3.1-1.6-3 1.6.6-3.3L10.2 15l3.3-.5z"/>',
  ecu: '<path d="M10 3h2.2v5H10zM15 3h2.2v5H15zM20 3h2.2v5H20zM10 24h2.2v5H10zM15 24h2.2v5H15zM20 24h2.2v5H20zM3 10h5v2.2H3zM3 15h5v2.2H3zM3 20h5v2.2H3zM24 10h5v2.2h-5zM24 15h5v2.2h-5zM24 20h5v2.2h-5z"/><rect x="7" y="7" width="18" height="18" rx="2.5"/><path class="a" d="m17.5 10-5.5 7h3.5l-1.3 5.5 5.8-7.5h-3.5z"/>',
  hava: '<path class="a" d="M2.5 10h7v12h-7z"/><path d="M9.5 6.5H25l4.5 3v13l-4.5 3H9.5z"/><path class="d" d="M13 9.5h1.9v13H13zM17.5 9.5h1.9v13h-1.9zM22 9.5h1.9v13H22z"/>',
  yakit: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h10A2.5 2.5 0 0 1 19 5.5V26h1.5v3h-18v-3H4z"/><path class="d" d="M7 6.5h9v6H7z"/><path class="a" d="M22 7.5l6 5V24a3.3 3.3 0 0 1-6.5 0v-4H19v-2.5h5V24a.8.8 0 0 0 1.5 0V15l-3.5-3z"/>',
  sogut: '<path d="M3 7.5h26v17H3zM6 4h6v3H6zM20 25h6v3h-6z"/><path class="d" d="M6.5 10.5h1.8v11H6.5zM10.5 10.5h1.8v11h-1.8zM14.5 10.5h1.8v11h-1.8zM18.5 10.5h1.8v11h-1.8zM22.5 10.5h1.8v11h-1.8z"/><path class="a" d="M3 15h26v2H3z"/>',
  mani: '<path class="s" d="M4 6h7c6 0 6 10 11 10M4 12.7h6c4 0 6 3.3 10 3.3M4 19.3h6c4 0 6-3.3 10-3.3M4 26h7c6 0 6-10 11-10"/><path class="a" d="M20 12h10v8H20z"/><path d="M2 3h3v26H2z"/>',
  sanz: '<path class="s" d="M7 8v17M16 8v17M25 8v9M7 16.5h18"/><circle class="a" cx="16" cy="7" r="4.5"/><circle cx="7" cy="26" r="2.8"/><circle cx="16" cy="26" r="2.8"/>',
  debri: '<path fill-rule="evenodd" d="M16 2.5a13.5 13.5 0 1 0 0 27 13.5 13.5 0 0 0 0-27zM16 8a8 8 0 1 1 0 16 8 8 0 0 1 0-16z"/><path d="M14.5 7h3v5h-3zM14.5 20h3v5h-3zM7 14.5h5v3H7zM20 14.5h5v3h-5z"/><circle class="a" cx="16" cy="16" r="4.2"/><path class="d" d="M15 14.5h2v3h-2z"/>',
  sus: '<path class="s" d="M8 7h16M9 11l14 3M9 16l14 3M9 21l14 3M8 27h16"/><path class="a" d="M14.3 1.5h3.4V7h-3.4zM14.3 27h3.4v4h-3.4z"/>',
  hafif: '<path fill-rule="evenodd" d="M10.8 10a5.5 5.5 0 1 1 10.4 0H25l4 18.5H3L7 10zM14 9.5h4a2.2 2.2 0 1 0-4 0z"/><path class="a" d="M14.3 13h3.4v6h3.6L16 25l-5.3-6h3.6z"/>',
  tires: '<path fill-rule="evenodd" d="M16 2a14 14 0 1 0 0 28 14 14 0 0 0 0-28zm0 6.5a7.5 7.5 0 1 1 0 15 7.5 7.5 0 0 1 0-15z"/><circle class="a" cx="16" cy="16" r="4.5"/><path class="d" d="M15.2 2h1.6v4h-1.6zM15.2 26h1.6v4h-1.6zM2 15.2h4v1.6H2zM26 15.2h4v1.6h-4z"/>',
  nitro: '<path d="M10 13c0-2.5 2-4 4-4.5h4c2 .5 4 2 4 4.5v14.5a2.5 2.5 0 0 1-2.5 2.5h-7a2.5 2.5 0 0 1-2.5-2.5zM13.5 4.5h5v3h-5zM10.5 1.5h11v2.2h-11z"/><path class="a" d="m17.5 13-5 7.5h3l-1.2 6 5.2-8h-3.2z"/>',
};
const draftOf = id => draft && draft.id === id ? draft : (draft = { id, look: {}, up: {} });
const draftCar = (c, d) => Object.assign({}, c, d.look, { up: Object.assign({}, c.up, d.up) });
const draftDirty = () => !!draft && (Object.keys(draft.look).length || Object.keys(draft.up).length) > 0;
function draftList(c, d) {
  const L = [], k = d.look, v = draftCar(c, d), add = (key, t, p) => L.push({ k: key, t, p });
  if ('c' in k) add('c', `${colorName(k.c)} boya`, PAINT());
  if ('fin' in k) add('fin', k.fin ? `${FINS[k.fin].name} boya cinsi` : 'Parlak boyaya dön', FINS[k.fin].price);
  if ('stripe' in k || 'wrap' in k) add('stripe', v.stripe ? `${WRAPS[v.wrap || 0].name}, ${STRIPE_NAMES[v.stripe].toLocaleLowerCase('tr-TR')}` : 'Kaplamayı sök', v.stripe ? WRAPS[v.wrap || 0].price : 0);
  if ('jant' in k) add('jant', k.jant ? `${JANTS[k.jant].name} jant` : 'Fabrika jantı', JANTS[k.jant].price);
  if ('rim' in k) add('rim', `Jant rengi: ${RIMS[k.rim].name.toLocaleLowerCase('tr-TR')}`, RIMS[k.rim].price);
  if ('neon' in k) add('neon', k.neon ? `Neon: ${NEON_NAMES[k.neon].toLocaleLowerCase('tr-TR')}` : 'Neonu sök', k.neon ? NEON_PRICE : 0);
  if ('nfx' in k && v.neon) add('nfx', `Neon efekti: ${NEON_FX[k.nfx].name.toLocaleLowerCase('tr-TR')}`, NEON_FX[k.nfx].price);
  if ('film' in k) add('film', k.film ? `${FILMS[k.film].name} cam filmi` : 'Cam filmini sök', FILMS[k.film].price);
  if ('spoiler' in k) add('spoiler', k.spoiler ? WINGS[k.spoiler].name : 'Spoileri sök', WINGS[k.spoiler].price);
  if ('egz' in k) add('egz', k.egz ? `${TIPS[k.egz].name} egzoz` : 'Fabrika egzozu', TIPS[k.egz].price);
  if ('kal' in k && v.jant) add('kal', `Kaliper: ${KAL_NAMES[k.kal].toLocaleLowerCase('tr-TR')}`, k.kal ? KAL_PRICE : 0);
  for (const u in d.up) { let p = 0; for (let l = c.up[u]; l < d.up[u]; l++) p += upgradeCost({ m: c.m, up: { [u]: l } }, u); add(u, `${UPGRADES[u].name}: ${UPGRADES[u].lv[d.up[u] - 1]}`, p); }
  return L;
}
function putLook(id, k, v) { const c = carById(id), d = draftOf(id); if ((c[k] || 0) === (v || 0)) delete d.look[k]; else d.look[k] = v; }
function setLook(id, k, v) { putLook(id, k, v); sfx('shift'); refreshPanel(); }
function tunePanel(id) {
  const c = carById(id), m = MODELS[c.m], d = draftOf(id), v = draftCar(c, d), L = draftList(c, d), sum = L.reduce((a, x) => a + x.p, 0), p0 = carPerf(c), p1 = carPerf(v), need = sum - S.coins, at = document.querySelector('.mopts'), top = at && at.dataset.tab === modTab + engPart ? at.scrollTop : 0;
  const tag = (cur, now, p) => now ? (cur ? 'Takılı' : 'Seçildi') : p ? price(p) : 'Ücretsiz';
  const card = (act, data, pic, name, sel, own, p, x) => `<button class="mo ${sel ? 'on' : ''}" data-act="${act}" data-car="${id}" ${data} aria-pressed="${!!sel}">${pic}${x && x.g ? `<em>+${partHp(c, x)} bg</em>` : ''}<b>${name}</b><small>${tag(own, sel, p)}</small></button>`;
  const pic = (o, view = 'boya') => carCanvas(Object.assign(lookOf(v), { dir: 0 }, o)).replace('<canvas', `<canvas data-view="${view}"`);
  const list = (arr, k, look) => `<div class="mgrid">${arr.map((x, i) => card('look', `data-k="${k}" data-id="${i}"`, look(i), x.name, (v[k] || 0) === i, (c[k] || 0) === i, x.price, x)).join('')}</div>`;
  const dots = (arr, k, names, from = 0, p = '') => `<div class="mdots">${arr.map((x, i) => i < from ? '' : `<button data-act="look" data-car="${id}" data-k="${k}" data-id="${i}" class="${(k === 'c' ? v.c === x : (v[k] || 0) === i) ? 'on' : ''}" title="${names[i]}" aria-label="${names[i]}" style="--d:${x || 'transparent'}">${x ? '' : '✕'}</button>`).join('')}</div><p class="mnote">${p}</p>`;
  const T = {
    guc: () => {
      if (!modDetay) {
        const satir = ([n, info, L, ic], gi) => { const s0 = grupSv(c.up, L), s1 = grupSv(v.up, L), mx = grupMax(L), hedef = s1 + 1, son = s1 >= mx;
          const yeni = Object.assign({}, v, { up: Object.assign({}, v.up) }); let p = 0; if (!son) L.forEach(k => { for (let l = v.up[k] || 0; l < Math.min(hedef, UPGRADES[k].max); l++) { p += upgradeCost({ m: c.m, up: { [k]: l } }, k); yeni.up[k] = l + 1; } });
          const etki = son ? '' : (() => { const d = carPerf(yeni) - carPerf(v); if (d > 0) return `+${d} bg`; const a = runStats(carRunner(v)).t100, b = runStats(carRunner(yeni)).t100; return a - b >= .05 ? `−${(a - b).toFixed(1).replace('.', ',')} sn` : 'Daha çevik'; })();
          return `<div class="grp"><svg viewBox="0 0 32 32" aria-hidden="true">${MOD_IC[ic]}</svg><div><b>${n}</b><small>${info}</small><span class="dashes">${Array.from({ length: mx }, (_, i) => `<i class="${i < s0 ? 'f' : i < s1 ? 'n' : ''}"></i>`).join('')}</span></div>
            ${son ? `<em>${s0 >= mx ? 'En üstte' : 'Seçildi'}</em>` : `<span class="ge">${etki}</span>`}${s1 > s0 ? `<button data-act="grupgeri" data-car="${id}" data-id="${gi}" aria-label="${n}, vazgeç">✕</button>` : ''}${son ? '' : `<button class="buy" data-act="grupal" data-car="${id}" data-id="${gi}">${price(p)}</button>`}</div>`; };
        return `<h3>Motor ve güç</h3><div class="grps">${GRUPLAR.map(satir).join('')}</div><p class="mnote">Her düğme o gruptaki bütün parçaları bir seviye yükseltir. Sarı çizgi takılı olanlar, yeşil çizgi seçtiklerin.${c.cond < 100 ? ` Arabanın durumu %${c.cond}, yıpranan motor gücü düşürür.` : ''}</p><button data-act="moddetay">Parça parça ayarla</button>${c.cond < 100 ? ` <button data-act="workshop" data-id="${id}">Atölyede tamir et</button>` : ''}`;
      }
      const u = UPGRADES[engPart], has = c.up[engPart], sel = v.up[engPart], eff = n => u.g ? `+${Math.round(m.perf * (.85 + .15 * (c.parts.motor * .65 + c.parts.sanz * .35) / 100) * u.g / 100)} bg` : u.e(n);
      return UP_GROUPS.map(([t, L]) => `<h3>${t}</h3><div class="pts">${L.map(k => `<button class="pt ${k === engPart ? 'on' : ''}" data-act="engpart" data-id="${k}" aria-pressed="${k === engPart}"><svg viewBox="0 0 32 32" aria-hidden="true">${MOD_IC[k]}</svg><b>${UPGRADES[k].name}</b><span class="dashes">${UPGRADES[k].lv.map((q, i) => `<i class="${i < c.up[k] ? 'f' : i < v.up[k] ? 'n' : ''}"></i>`).join('')}</span></button>`).join('')}</div>${L.includes(engPart) ? `<section class="ptd"><p><b>${u.name}</b>${u.info}</p><ol>${u.lv.map((n, i) => { const on = i < has, pick = !on && i < sel; return `<li class="${on ? 'on' : pick ? 'pick' : ''}"><i>${i + 1}</i><span><b>${n}</b><small>${eff(i + 1)}</small></span>${on ? '<em>Takılı</em>' : `<button data-act="upgrade" data-car="${id}" data-k="${engPart}" data-l="${pick ? i : i + 1}" class="${pick ? 'go' : ''}">${pick ? 'Seçildi' : price(upgradeCost({ m: c.m, up: { [engPart]: i } }, engPart))}</button>`}</li>`; }).join('')}</ol></section>` : ''}`).join('') + `<button data-act="moddetay">‹ Gruplara dön</button><p class="mnote">Kademeler sırayla takılır, üsttekini seçince alttakiler de sepete girer.${c.cond < 100 ? ` Arabanın durumu %${c.cond}, yıpranan motor gücü düşürür.` : ''}</p>${c.cond < 100 ? `<button data-act="workshop" data-id="${id}">Atölyede tamir et</button>` : ''}`;
    },
    boya: () => `<h3>Renk</h3>${dots(COLORS, 'c', COLOR_NAMES, 0, `${colorName(v.c)}. Her renk ${price(PAINT())}`)}<h3>Boya cinsi</h3>${list(FINS, 'fin', i => pic({ fin: i }))}`,
    kap: () => `<h3>Desen</h3><div class="mgrid">${card('modwrap', 'data-id="0"', pic({ stripe: 0 }, 'kap'), 'Yok', !v.stripe, !c.stripe, 0)}${WRAPS.map((x, i) => card('modwrap', `data-id="${i + 1}"`, pic({ stripe: v.stripe || 1, wrap: i }, 'kap'), x.name, v.stripe && (v.wrap || 0) === i, c.stripe === v.stripe && (c.wrap || 0) === i, x.price, x)).join('')}</div>${v.stripe ? `<h3>Desen rengi</h3>${dots(STRIPES, 'stripe', STRIPE_NAMES, 1, 'Renk, desenin fiyatına dahil')}` : ''}`,
    jant: () => `<h3>Model</h3>${list(JANTS, 'jant', i => `<canvas data-jant="${i}"></canvas>`).replace('mgrid', 'mgrid j4')}<h3>Jant rengi</h3>${dots(RIM_COL, 'rim', RIMS.map(r => r.name), 0, `${RIMS[v.rim || 0].name}${RIMS[v.rim || 0].price ? `, ${price(RIMS[v.rim].price)}` : ''}`)}${v.jant ? `<h3>Fren kaliperi</h3>${dots(KALS, 'kal', KAL_NAMES, 0, `${KAL_NAMES[v.kal || 0]}${v.kal ? `, ${price(KAL_PRICE)}` : ''}`)}` : ''}`,
    spoiler: () => `<h3>Spoiler</h3><div class="mgrid">${[0, ...WING_OF[m.img]].map(i => card('look', `data-k="spoiler" data-id="${i}"`, pic({ spoiler: i, dir: 2 }, 'spoiler'), WINGS[i].name, (v.spoiler || 0) === i, (c.spoiler || 0) === i, WINGS[i].price, WINGS[i])).join('')}</div>`,
    egzoz: () => `<h3>Egzoz</h3>${list(TIPS, 'egz', i => pic({ egz: i, dir: 2 }, 'egzoz'))}`,
    neon: () => `<h3>Işık rengi</h3>${dots(NEONS, 'neon', NEON_NAMES, 0, v.neon ? `${NEON_NAMES[v.neon]}. Her renk ${price(NEON_PRICE)}, +${partHp(c, { g: NEON_G })} bg` : `Takılı değil. Her renk ${price(NEON_PRICE)}, +${partHp(c, { g: NEON_G })} bg`)}<h3>Efekt</h3><div class="mgrid">${NEON_FX.map((x, i) => card('modnfx', `data-id="${i}"`, `<span class="nfx n${i}" style="--n:${NEONS[v.neon || 1]}"></span>`, x.name, v.neon && (v.nfx || 0) === i, c.neon && (c.nfx || 0) === i, x.price, x)).join('')}</div>${isSpecial(c) ? '<p class="mnote">Bu arabanın kendi ışığı var. Neon takarsan onun yerine geçer.</p>' : ''}`,
    cam: () => `<h3>Cam filmi</h3>${hasGlass(m) ? list(FILMS, 'film', i => pic({ film: i }, 'cam')) : '<p class="mnote">Bu arabanın üstü açık, film takılmıyor.</p>'}`,
  };
  const full = Math.max(m.perf * 2, p1 * 1.08), own = carPerf(Object.assign({}, c, { up: zeroUp() })) - modHp(c), h0 = p0 - own, s0 = runStats(carRunner(c)), s1 = runStats(carRunner(v)), fark = p1 - p0, eni = n => `style="width:${Math.max(0, Math.min(100, n / full * 100))}%"`;
  const dec = n => n.toFixed(1).replace('.', ','), stat = (n, a, b, unit, up) => { const d = b - a; return `<div><small>${n}</small><b>${unit === 'sn' ? dec(b) : b}<em>${unit}</em>${Math.abs(d) >= (unit === 'sn' ? .05 : 1) ? `<u class="${d > 0 === up ? '' : 'eksi'}">${d > 0 ? '+' : '−'}${unit === 'sn' ? dec(Math.abs(d)) : Math.abs(d)}</u>` : ''}</b></div>`; };
  const acts = `${parkedAt(c) || spotOf(c) >= 0 ? '' : `<button data-act="display" data-id="${id}">Garajda sergile</button>`}${S.gal.open && !isSpecial(c) ? `<button data-act="web" data-v="${adOf(c) ? 'ads' : 'sell'}" data-id="${id}">${adOf(c) ? 'İlanına bak' : 'Satışa çıkar'}</button>` : ''}`;
  openPanel(m.name, `<div class="mgar"><div class="mleft"><div class="mstage"><canvas id="modstage" data-id="${id}"></canvas>${L.length ? '<em>Ön izleme</em>' : ''}<small class="mhint">Fareyle çevir, tekerlekle yaklaş</small><button class="ml" data-act="modturn" data-id="-1" aria-label="Sola döndür">‹</button><button class="mr" data-act="modturn" data-id="1" aria-label="Sağa döndür">›</button></div>
    <div class="mstats">
      <div class="mpow"><div><small>Motor gücü</small><b>${p1}<em>beygir</em>${fark ? `<u class="${fark > 0 ? '' : 'eksi'}">${fark > 0 ? '+' : '−'}${Math.abs(fark)}</u>` : ''}</b></div><div><small>${isSpecial(c) ? 'Özel araba' : 'Arabanın değeri'}</small><b>${isSpecial(c) ? '<em>Satılamaz</em>' : `${fmt(carValue(c))} 🪙`}</b></div></div>
      <div class="mbar"><i class="o" ${eni(own)}></i><i class="p" ${eni(fark < 0 ? Math.max(0, p1 - own) : h0)}></i><i class="n" ${eni(Math.max(0, fark))}></i></div>
      <div class="mleg"><span class="o">Kendi gücü ${own}</span><span class="p">Parçalardan +${h0}</span>${fark > 0 ? `<span class="n">Seçtiklerinden +${fark}</span>` : ''}</div>
      <div class="mrun">${stat('400 metre', s0.t, s1.t, 'sn', false)}${stat('0-100', s0.t100, s1.t100, 'sn', false)}${stat('Son hız', s0.top, s1.top, 'km/s', true)}</div>
      ${acts ? `<div class="macts">${acts}</div>` : ''}
    </div></div>
    <div class="mright"><nav class="mcats">${MOD_CATS.map(([k, n, subs, ic]) => { const on = catOf(modTab)[0] === k; return `<button data-act="modtab" data-id="${on ? modTab : subs[0][0]}" class="${on ? 'on' : ''}" aria-pressed="${on}"><svg viewBox="0 0 48 48" aria-hidden="true">${ic}</svg>${n}</button>`; }).join('')}</nav><div class="msub">${catOf(modTab)[2].map(([k, n]) => `<button data-act="modtab" data-id="${k}" class="${k === modTab ? 'on' : ''}" aria-pressed="${k === modTab}">${n}</button>`).join('')}</div><div class="mopts" data-tab="${modTab + engPart}">${T[modTab]()}</div></div>
    <div class="mcart">${L.length ? `<ul>${L.map(x => `<li>${x.t} <em>${x.p ? fmt(x.p) : 'ücretsiz'}</em><button data-act="modundo" data-car="${id}" data-k="${x.k}" aria-label="${x.t}, vazgeç">✕</button></li>`).join('')}</ul><div class="msum"><small>${need > 0 ? `${fmt(need)} 🪙 eksiğin var` : 'Toplam'}</small><b>${price(sum)}</b></div><button data-act="modreset">Vazgeç</button><button class="go" data-act="modpay" data-id="${id}" ${need > 0 ? 'disabled' : ''}>${sum ? 'Öde ve uygula' : 'Uygula'}</button>` : '<p>Beğendiğini seç, arabanın üstünde gör. Para en son, sen onaylayınca çıkar.</p>'}</div></div>`, 'mod');
  document.querySelectorAll('canvas[data-jant]').forEach(e => { e.width = e.height = 160; const g = e.getContext('2d'), j = +e.dataset.jant, k = 78; g.translate(80, 80); g.fillStyle = '#0b0c0f'; g.beginPath(); g.arc(0, 0, k, 0, 7); g.fill(); g.strokeStyle = '#34383f'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, k - 3, 0, 7); g.stroke(); g.scale(1, -1); putJant(g, { m: c.m, jant: j, rim: v.rim || 0 }, k * .84, .3); });
  document.querySelector('.mopts').scrollTop = top; drawStage(); sahne(v);
}
// Canlı 3D sahne. Açılamazsa (eski ekran kartı) alttaki çizimli sahne kalır
let ST = null, stState = 0;
const lookOf = v => ({ m: v.m, c: v.c, fin: v.fin || 0, stripe: v.stripe || 0, wrap: v.wrap || 0, jant: v.jant || 0, rim: v.rim || 0, film: v.film || 0, spoiler: v.spoiler || 0, egz: v.egz || 0, kal: v.kal || 0, neon: v.neon || 0, nfx: v.nfx || 0 });
function sahne(v) {
  if (!stState) { stState = 1; import((location.pathname.includes('/deneme/') ? '../../' : '../') + 'model3d/studyo.js?v=85').then(m => {
    ST = m.kur({ oyun: 2, deep, rim: RIM_COL, tint: RIM_TINT, stripe: STRIPES, model: k => MODELS[k].img, fx: k => MODELS[k].fx, own: k => MODELS[k].c, neon: q => q.neon ? neonOf(q) : MODELS[q.m].glow ? [MODELS[q.m].glow, .7] : null,
      wrap: (q, ters) => { const c = layerCanvas(3), g = c.getContext('2d'); g.scale(3, 3); drawWrap(g, MODELS[q.m], Object.assign({}, q, { ters }), 4); return c; } });
    if ($('modstage')) { const c = carById(+$('modstage').dataset.id); if (c) sahne(draftCar(c, draftOf(c.id))); }
  }).catch(e => { stState = 2; console.warn('3D sahne açılamadı', e); drawStage(); }); }
  if (!ST) return; const box = document.querySelector('.mstage'), look = lookOf(v), cards = [...document.querySelectorAll('.mopts canvas[data-view]')].map(c => { const o = JSON.parse(c.dataset.car); delete o.dir; return { c, v: Object.assign(o, { neon: 0, nfx: 0 }), view: c.dataset.view }; });
  document.querySelectorAll('.mopts canvas[data-jant]').forEach(c => cards.push(+c.dataset.jant ? { c, v: look, rim: +c.dataset.jant } : { c, v: Object.assign({}, look, { jant: 0, neon: 0, spoiler: 0, egz: 0 }), view: 'kartjant' }));
  ST.goster(box, look, modTab, cards).catch(e => { ST = null; stState = 2; console.warn('3D sahne açılamadı', e); const q = document.querySelector('.st3d'); if (q) q.remove(); drawStage(); });
}
function drawStage() { // karanlık stüdyo: neon burada gerçek halini gösterir
  const e = $('modstage'); if (!e || ST && ST.hazir) return; const c = carById(+e.dataset.id); if (!c) return; const r = Math.min(2, window.devicePixelRatio || 1), w = e.clientWidth, h = e.clientHeight; if (!w) return; if (e.width !== Math.round(w * r) || e.height !== Math.round(h * r)) { e.width = Math.round(w * r); e.height = Math.round(h * r); }
  const g = e.getContext('2d'), v = draftCar(c, draftOf(c.id)), hor = h * .42, cy = h * .6, k = Math.min(w / 128, h / 98); g.setTransform(r, 0, 0, r, 0, 0);
  let f = g.createLinearGradient(0, 0, 0, hor); f.addColorStop(0, '#0d1122'); f.addColorStop(1, '#232b49'); g.fillStyle = f; g.fillRect(0, 0, w, hor); g.fillStyle = 'rgba(255,255,255,.035)'; for (let x = (w / 2) % 64 - 64; x < w; x += 64) g.fillRect(x, 0, 2, hor);
  f = g.createLinearGradient(0, hor, 0, h); f.addColorStop(0, '#1a2036'); f.addColorStop(1, '#0c0f1c'); g.fillStyle = f; g.fillRect(0, hor, w, h - hor); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, hor - 2, w, 4);
  [.28, .72].forEach(u => { g.fillStyle = '#eaf2ff'; g.fillRect(w * u - w * .1, 16, w * .2, 5); f = g.createRadialGradient(w * u, 18, 0, w * u, 18, w * .24); f.addColorStop(0, 'rgba(190,215,255,.3)'); f.addColorStop(1, 'rgba(190,215,255,0)'); g.fillStyle = f; g.fillRect(0, 0, w, hor); });
  g.save(); g.translate(w / 2, cy + 10); g.scale(1, .5); const R = Math.min(w * .47, h * .72); f = g.createRadialGradient(0, 0, 0, 0, 0, R); f.addColorStop(0, '#5a6484'); f.addColorStop(.7, '#333b59'); f.addColorStop(1, '#252c46'); g.fillStyle = f; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = '#ffc629'; g.stroke(); g.lineWidth = 1.5; g.strokeStyle = 'rgba(255,255,255,.13)'; g.beginPath(); g.arc(0, 0, R * .86, 0, 7); g.stroke(); g.restore();
  if (stState < 2) { g.fillStyle = '#c5cce2'; g.font = '700 16px "Trebuchet MS", sans-serif'; g.textAlign = 'center'; g.fillText('Araba sahneye çıkıyor...', w / 2, cy + 6); return; }
  g.save(); if (modDir === 4) { const q = k * 46; g.translate(w / 2, cy + h * .12); g.scale(q, -q); f = g.createRadialGradient(0, 0, 0, 0, 0, 1); f.addColorStop(0, 'rgba(0,0,0,.75)'); f.addColorStop(1, 'transparent'); g.save(); g.scale(1.25, .09); g.fillStyle = f; g.fillRect(-1, -1, 2, 2); g.restore(); drawCarSide(g, Object.assign({}, v, { hd: 1 }), 0); } else { g.translate(w / 2, cy); g.scale(k, k); const o = iso(0, 0, .25); g.translate(-o[0], -o[1]); drawCar(g, 0, 0, 0, modDir, v); } g.restore();
}
const MOD_ACT = {
  tune: d => { draft = null; modDir = 0; showPanel(tunePanel, +d.id); },
  modtab: d => { modTab = d.id; sfx('shift'); refreshPanel(); },
  engpart: d => { engPart = d.id; sfx('shift'); refreshPanel(); },
  moddetay: () => { modDetay = !modDetay; sfx('shift'); refreshPanel(); },
  grupal: d => { const c = carById(+d.car), f = draftOf(c.id), L = GRUPLAR[+d.id][2], v = draftCar(c, f), hedef = grupSv(v.up, L) + 1; L.forEach(k => { const l = Math.min(hedef, UPGRADES[k].max); if (l > (v.up[k] || 0)) f.up[k] = l; }); sfx('shift'); refreshPanel(); },
  grupgeri: d => { const f = draftOf(+d.car); GRUPLAR[+d.id][2].forEach(k => { delete f.up[k]; }); sfx('shift'); refreshPanel(); },
  upgrade: d => { const c = carById(+d.car), f = draftOf(c.id), l = Math.min(UPGRADES[d.k].max, +d.l); if (l > c.up[d.k]) f.up[d.k] = l; else delete f.up[d.k]; sfx('shift'); refreshPanel(); },
  look: d => setLook(+d.car, d.k, d.k === 'c' ? COLORS[+d.id] : +d.id),
  modwrap: d => { const id = +d.car, v = draftCar(carById(id), draftOf(id)); if (+d.id) { putLook(id, 'wrap', d.id - 1); setLook(id, 'stripe', v.stripe || 1); } else { delete draft.look.wrap; setLook(id, 'stripe', 0); } },
  modnfx: d => { const id = +d.car, v = draftCar(carById(id), draftOf(id)); if (!v.neon) putLook(id, 'neon', 1); setLook(id, 'nfx', +d.id); },
  modundo: d => { const f = draftOf(+d.car); delete f.look[d.k]; delete f.up[d.k]; if (d.k === 'stripe') delete f.look.wrap; if (d.k === 'neon' && !carById(+d.car).neon) delete f.look.nfx; refreshPanel(); },
  modreset: () => { draft = null; refreshPanel(); },
  modturn: d => { if (ST && ST.hazir) { ST.cevir(+d.id); return; } modDir = (modDir + +d.id + 5) % 5; drawStage(); },
  modpay: d => {
    const c = carById(+d.id), f = draftOf(c.id), L = draftList(c, f); if (!L.length || !spendOn(c, L.reduce((a, x) => a + x.p, 0))) return;
    const lv = Object.keys(f.up).reduce((a, k) => a + f.up[k] - c.up[k], 0); Object.assign(c.up, f.up); Object.assign(c, f.look); if (!c.neon) c.nfx = 0; if ('c' in f.look) S.stats.paints++;
    draft = null; if (lv) addXp(5 * lv); sfx('buy'); save(); hud(); toast('Hayırlı olsun, modifiye tamam!'); refreshPanel();
  },
};
