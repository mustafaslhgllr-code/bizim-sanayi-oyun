'use strict';
// Modifiye: seçenekler ve fiyatlar, arabanın üstüne çizimi ve modifiye ekranı.
const FINS = [{ name: 'Parlak', price: 0 }, { name: 'Mat', price: 1200 }, { name: 'Metalik', price: 900 }, { name: 'Sedefli', price: 4000 }, { name: 'Krom', price: 8000 }];
const WRAPS = [{ name: 'Çift şerit', price: 250 }, { name: 'Yan çizgi', price: 400 }, { name: 'Alev', price: 1500 }, { name: 'Yarış numarası', price: 900 }, { name: 'Damalı', price: 1100 }];
const JANTS = [{ name: 'Fabrika', price: 0 }, { name: 'Beş kol', price: 1500 }, { name: 'Örgü', price: 2800 }, { name: 'Derin kase', price: 3500 }, { name: 'Türbin', price: 4200 }, { name: 'Çift kol', price: 2200 }];
const FILMS = [{ name: 'Film yok', price: 0 }, { name: 'Füme', price: 600 }, { name: 'Simsiyah', price: 900 }, { name: 'Mavi', price: 1500 }, { name: 'Ayna', price: 2500 }];
const NEON_FX = [{ name: 'Sabit', price: 0 }, { name: 'Nefes alan', price: 1000 }, { name: 'Renk geçişi', price: 2500 }], NEON_PRICE = 1500, WING_PRICE = 800;
const NEON_NAMES = ['Yok', 'Buz mavisi', 'Pembe', 'Yeşil', 'Turuncu', 'Beyaz', 'Mor', 'Kırmızı', 'Lacivert'], STRIPE_NAMES = ['Yok', 'Beyaz', 'Siyah', 'Sarı', 'Kırmızı', 'Mavi', 'Yeşil', 'Pembe'];
const RIM_COL = ['#c9ced6', '#555b66', '#f2f4f6', '#e0a92c', '#1d1f24', '#95623a', '#c5271f', '#2563c9'];
const modValue = c => [[FINS, c.fin], [JANTS, c.jant], [FILMS, c.film], [NEON_FX, c.neon && c.nfx], [RIMS, c.rim]].reduce((a, [L, i]) => a + L[i || 0].price * .4, 0) + (c.neon ? 450 : 0) + (c.spoiler ? 240 : 0) + (c.stripe ? WRAPS[c.wrap || 0].price * .25 : 0);
const modNames = c => [c.up.engine && `Motor ${c.up.engine}. kademe`, c.up.tires && `Lastik ${c.up.tires}. kademe`, c.up.nitro && 'Nitro', c.fin && `${FINS[c.fin].name} boya`, c.jant ? `${JANTS[c.jant].name} jant` : c.rim && `${RIMS[c.rim].name} jant`, c.spoiler && 'Spoiler', c.neon && 'Alt neon', c.stripe && WRAPS[c.wrap || 0].name, c.film && `${FILMS[c.film].name} cam filmi`].filter(Boolean).join(', ') || 'Yok';

/* ---------- Alt aydınlatma ---------- */
// Işık zemine vurur, arabanın altında en parlak, uzaklaştıkça yumuşayarak söner; eteklere de yansır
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
    g.filter = 'blur(3px)'; g.globalAlpha = .75; g.strokeStyle = col; g.lineWidth = .11; r(-.05); g.stroke(); g.filter = 'blur(1.5px)'; g.globalAlpha = .5; g.strokeStyle = '#fff'; g.lineWidth = .04; r(-.06); g.stroke();
    return c;
  });
}
function spillOf(m, dir, col, img, row) { // etek, tampon ve tekerlere vuran ışık
  return keep(['s', m.img, dir, col, row].join(), () => {
    const c = document.createElement('canvas'); c.width = PH.w / 2; c.height = PH.h / 2; const g = c.getContext('2d'), q = PH.q / 2, s = dir < 2 ? 1 : -1, F = frontX(m), R = rearX(m), W = m.W / 2;
    const face = (O, U, a, b, top) => { g.save(); g.transform(U[0], U[1], 0, -ISO_Z, O[0], O[1]); const f = g.createLinearGradient(0, .03, 0, top); f.addColorStop(0, col); f.addColorStop(1, fade(col, 0)); g.fillStyle = f; g.fillRect(a, 0, b - a, top); g.restore(); };
    g.translate(c.width / 2, c.height / 2); g.scale(q, q); g.translate(0, PH.up * ISO_Z);
    face(dir % 2 ? iso(W, 0) : iso(0, W), dir % 2 ? iso(0, s) : iso(s, 0), R, F, .4); const e = s > 0 ? F : -R; face(dir % 2 ? iso(0, e) : iso(e, 0), dir % 2 ? iso(1, 0) : iso(0, 1), -W, W, .36);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; g.drawImage(img, 0, 0, c.width, c.height); return c;
  });
}
function drawPool(g, x, y, dir, look) { const n = neonOf(look); if (!n) return; const c = poolOf(MODELS[look.m], dir % 2, n[0]), [a, b] = iso(x, y); g.save(); g.globalAlpha *= n[1]; g.drawImage(c, a - GLW / 2, b - GLH / 2, GLW, GLH); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= .3; g.drawImage(c, a - GLW / 2, b - GLH / 2, GLW, GLH); g.restore(); }
function drawSpill(g, a, b, w, h, dir, look, img) { const n = neonOf(look); if (!n) return; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= .62 * n[1]; g.drawImage(spillOf(MODELS[look.m], dir, n[0], img, look.spoiler ? 1 : 0), a, b, w, h); g.restore(); }
function sidePool(g, look) { // yandan görünüş, y yukarı
  const n = neonOf(look); if (!n) return; const m = MODELS[look.m], L = (frontX(m) - rearX(m)) / 2; g.save(); g.globalAlpha *= n[1];
  [[L + .6, .24, n[0], .75], [L + .15, .1, n[0], .85], [L - .05, .035, '#ffffff', .6]].forEach(([rx, ry, c, al]) => { g.save(); g.globalAlpha *= al; g.translate(0, .015); g.scale(rx, ry); const f = g.createRadialGradient(0, 0, 0, 0, 0, 1); [[0, 1], [.3, .85], [.55, .5], [.78, .16], [1, 0]].forEach(([u, q]) => f.addColorStop(u, fade(c, q))); g.fillStyle = f; g.fillRect(-1, -1, 2, 2); g.restore(); });
  g.restore();
}

/* ---------- Jant modelleri ---------- */
const discCache = new Map(), DN = 224;
function jantDisc(style, rim) { // 1 birim = jant yarıçapı, resmin kenarı JK
  const id = style + '-' + rim; let c = discCache.get(id); if (c) return c;
  c = document.createElement('canvas'); c.width = c.height = DN; const g = c.getContext('2d'), col = RIM_COL[rim || 0], T = Math.PI * 2, hi = shade(col, 1.45), lo = shade(col, .5), circ = (r, f) => { g.beginPath(); g.arc(0, 0, r, 0, T); g.fillStyle = f; g.fill(); }, ring = (a, b, f) => { g.beginPath(); g.arc(0, 0, b, 0, T); g.arc(0, 0, a, 0, T, true); g.fillStyle = f; g.fill(); }, rad = (a, b, ...s) => { const q = g.createRadialGradient(0, 0, a, 0, 0, b); s.forEach((x, i) => q.addColorStop(i / (s.length - 1), x)); return q; };
  g.translate(DN / 2, DN / 2); g.scale(DN / 2 / JK, DN / 2 / JK); circ(JK, '#0d0e11'); circ(.97, '#17191d');
  ring(.2, .66, rad(.2, .66, '#4b5058', '#7d838c', '#5c6169')); for (let i = 0; i < 24; i++) { const a = i * T / 24, r = .42 + .14 * (i % 2); g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, .018, 0, T); g.fillStyle = '#24272c'; g.fill(); }
  const spoke = (n, path, off = 0) => { for (let i = 0; i < n; i++) { g.save(); g.rotate((i + off) * T / n); g.beginPath(); path(); g.restore(); } }, part = (n, path, w = .03, off = 0) => { g.lineJoin = 'round'; for (const k of [0, 1, 2]) spoke(n, () => { path(k === 2); if (k === 0) { g.strokeStyle = lo; g.lineWidth = w * 2; g.stroke(); } else { g.fillStyle = k === 2 ? hi : col; g.fill(); } }, off); };
  const bar = (a, b, r1, r2) => thin => { const t = thin ? .3 : 1; g.moveTo(r1, -a * t); g.lineTo(r2, -b * t); g.lineTo(r2, b * t); g.lineTo(r1, a * t); g.closePath(); };
  if (style === 1) part(5, bar(.13, .2, .1, .92));
  if (style === 2) { const ln = (w, s) => { g.strokeStyle = s; g.lineWidth = w; spoke(12, () => { [-1, 1].forEach(k => { g.moveTo(.2, 0); g.lineTo(.56, k * .145); g.lineTo(.93, 0); }); g.stroke(); }); }; ln(.095, lo); ln(.062, col); ln(.02, hi); }
  if (style === 3) { ring(.62, .97, rad(.62, .97, shade(col, .45), col, hi, col, hi)); ring(.6, .63, lo); part(5, bar(.12, .15, .08, .62)); for (let i = 0; i < 20; i++) { const a = i * T / 20; g.beginPath(); g.arc(Math.cos(a) * .68, Math.sin(a) * .68, .02, 0, T); g.fillStyle = hi; g.fill(); } }
  if (style === 4) part(11, thin => { const w = thin ? .012 : .07; g.moveTo(.15, -w); g.quadraticCurveTo(.55, .02 - w, .93, .24 - w); g.lineTo(.9, .3 + w); g.quadraticCurveTo(.5, .1 + w, .15, w); g.closePath(); }, .016);
  if (style === 5) [-1, 1].forEach(k => part(5, thin => { const w = thin ? .012 : .048; g.moveTo(.1, k * .05 - w); g.lineTo(.93, k * .2 - w); g.lineTo(.93, k * .2 + w); g.lineTo(.1, k * .05 + w); g.closePath(); }, .02));
  ring(.9, 1, rad(.9, 1, lo, hi, col, lo)); circ(.21, lo); circ(.19, rad(0, .19, hi, col, shade(col, .75))); for (let i = 0; i < 5; i++) { const a = (i + .5) * T / 5; g.beginPath(); g.arc(Math.cos(a) * .13, Math.sin(a) * .13, .026, 0, T); g.fillStyle = '#15171b'; g.fill(); } circ(.07, '#1d2026'); circ(.045, hi);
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
    if (look.wrap === 3) { const y = b + h * .56, r = h * .37; poly(g, [[R, y - .05], [F, y - .05], [F, y + .05], [R, y + .05]], c); g.beginPath(); g.arc(mid, y, r * 1.14, 0, 7); g.fillStyle = look.stripe === 2 ? '#fff' : '#15171c'; g.fill(); g.beginPath(); g.arc(mid, y, r, 0, 7); g.fillStyle = look.stripe === 2 ? '#15171c' : '#fff'; g.fill(); g.save(); g.translate(mid, y); g.scale((flip ? -1 : 1) * .01, -.01); g.fillStyle = look.stripe === 2 ? '#fff' : '#15171c'; g.font = `900 ${r * 118}px "Arial Black", Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('34', 0, r * 8); g.restore(); }
    if (look.wrap === 4) { const d = h / 6.5, n = Math.ceil((F - R) / d); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) { const k = 1 - Math.max(0, i / n - .25) * 1.15; if (k > .12) g.fillRect(R + i * d + d * (1 - k) / 2, b + h * .3 + j * d + d * (1 - k) / 2, d * k, d * k); } }
  });
}
// Camların arabadaki yeri: arkadan öne uzunluk aralığı
const CAMLI = { broadway: [-.68, .42], vosvos: [-.72, .34], murat: [-.73, .46], r12: [-.73, .48], i20: [-.9, .5], leon: [-.9, .48], clio: [-.85, .42], audi: [-.86, .48], bmw: [-.86, .44], merco: [-.88, .48], mclaren: [-.62, .42], lambo: [-.42, .56], bugatti: [-.42, .52], disko: [-.72, .34] }, TAVAN = { i20: [-.78, .16], bmw: [-.46, .12] }, hasGlass = m => !!CAMLI[m.img];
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
function bakeJant(g, look, col, n, row) { // duran arabada takılı jant
  const m = MODELS[look.m], was = layerCanvas(n), k = PH.q * n; was.getContext('2d').drawImage(g.canvas, 0, 0); g.save(); g.globalCompositeOperation = 'source-over'; g.imageSmoothingQuality = 'high'; g.translate(PH.w * n / 2, PH.h * n / 2);
  if (col === 4) { g.scale(PH.u * k, -PH.u * k); g.translate(0, -PH.up); } else { g.scale(k, k); g.translate(0, PH.up * ISO_Z); }
  const s = col < 2 ? 1 : -1, U = col % 2 ? iso(0, s) : iso(s, 0);
  eachWheel(m, col, (l, w, z, ro) => { g.save(); if (col === 4) g.translate(l, z); else { const c = col % 2 ? iso(w, l, z) : iso(l, w, z); g.transform(U[0], U[1], 0, -ISO_Z, c[0], c[1]); } putJant(g, look, jantR(m, ro, look), .3); g.restore(); });
  g.restore(); const a = was.getContext('2d'); const M = layerCanvas(n), q = M.getContext('2d'), am = archMask(look, col, row); for (let d = 0; d < 5; d++) q.drawImage(am, 0, d * n, M.width, M.height); a.globalCompositeOperation = 'destination-in'; a.drawImage(M, 0, 0); // çamurluğun siyah kenarı da önde kalır
  g.save(); g.globalCompositeOperation = 'source-over'; g.drawImage(was, 0, 0); g.restore();
}

/* ---------- Modifiye ekranı ---------- */
// Seçimler önce taslakta birikir, para ancak "Öde ve uygula" deyince çıkar
let draft = null, modTab = 'boya', modDir = 0;
const MOD_TABS = [['guc', '⚙️', 'Performans'], ['boya', '🎨', 'Boya'], ['kap', '🔥', 'Kaplama'], ['jant', '🛞', 'Jant'], ['neon', '💡', 'Neon'], ['cam', '🕶️', 'Cam ve spoiler']];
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
  if ('spoiler' in k) add('spoiler', k.spoiler ? 'Spoiler' : 'Spoileri sök', k.spoiler ? WING_PRICE : 0);
  for (const u in d.up) { let p = 0; for (let l = c.up[u]; l < d.up[u]; l++) p += upgradeCost({ m: c.m, up: { [u]: l } }, u); add(u, `${UPGRADES[u].name} ${d.up[u]}. kademe`, p); }
  return L;
}
function putLook(id, k, v) { const c = carById(id), d = draftOf(id); if ((c[k] || 0) === (v || 0)) delete d.look[k]; else d.look[k] = v; }
function setLook(id, k, v) { putLook(id, k, v); sfx('shift'); refreshPanel(); }
function tunePanel(id) {
  const c = carById(id), m = MODELS[c.m], d = draftOf(id), v = draftCar(c, d), L = draftList(c, d), sum = L.reduce((a, x) => a + x.p, 0), p0 = carPerf(c), p1 = carPerf(v), need = sum - S.coins, at = document.querySelector('.mopts'), top = at && at.dataset.tab === modTab ? at.scrollTop : 0;
  const tag = (cur, now, p) => now ? (cur ? 'Takılı' : 'Seçildi') : p ? price(p) : 'Ücretsiz';
  const card = (act, data, pic, name, sel, own, p) => `<button class="mo ${sel ? 'on' : ''}" data-act="${act}" data-car="${id}" ${data} aria-pressed="${!!sel}">${pic}<b>${name}</b><small>${tag(own, sel, p)}</small></button>`;
  const pic = o => carCanvas(Object.assign({ m: c.m, c: v.c, fin: v.fin, stripe: v.stripe, wrap: v.wrap, jant: v.jant, rim: v.rim, film: v.film, spoiler: v.spoiler, dir: 0 }, o));
  const list = (arr, k, look) => `<div class="mgrid">${arr.map((x, i) => card('look', `data-k="${k}" data-id="${i}"`, look(i), x.name, (v[k] || 0) === i, (c[k] || 0) === i, x.price)).join('')}</div>`;
  const dots = (arr, k, names, from = 0, p = '') => `<div class="mdots">${arr.map((x, i) => i < from ? '' : `<button data-act="look" data-car="${id}" data-k="${k}" data-id="${i}" class="${(k === 'c' ? v.c === x : (v[k] || 0) === i) ? 'on' : ''}" title="${names[i]}" aria-label="${names[i]}" style="--d:${x || 'transparent'}">${x ? '' : '✕'}</button>`).join('')}</div><p class="mnote">${p}</p>`;
  const T = {
    guc: () => `${Object.entries(UPGRADES).map(([k, u]) => `<div class="mup"><div><b>${u.name}</b><small>${u.info}</small><div class="mpips">${'<i class="f"></i>'.repeat(c.up[k])}${'<i class="n"></i>'.repeat(v.up[k] - c.up[k])}${'<i></i>'.repeat(u.max - v.up[k])}</div></div>${v.up[k] >= u.max ? '<span class="mtag">Son kademe</span>' : `<button data-act="upgrade" data-car="${id}" data-k="${k}">${price(upgradeCost(v, k))}</button>`}</div>`).join('')}<div class="mup"><div><b>Arabanın durumu: %${c.cond}</b><small>Yıpranan motor ve şanzıman gücü düşürür</small></div><button data-act="workshop" data-id="${id}">Atölye</button></div>`,
    boya: () => `<h3>Renk</h3>${dots(COLORS, 'c', COLOR_NAMES, 0, `${colorName(v.c)}. Her renk ${price(PAINT())}`)}<h3>Boya cinsi</h3>${list(FINS, 'fin', i => pic({ fin: i }))}`,
    kap: () => `<h3>Desen</h3><div class="mgrid">${card('modwrap', 'data-id="0"', pic({ stripe: 0 }), 'Yok', !v.stripe, !c.stripe, 0)}${WRAPS.map((x, i) => card('modwrap', `data-id="${i + 1}"`, pic({ stripe: v.stripe || 1, wrap: i }), x.name, v.stripe && (v.wrap || 0) === i, c.stripe === v.stripe && (c.wrap || 0) === i, x.price)).join('')}</div>${v.stripe ? `<h3>Desen rengi</h3>${dots(STRIPES, 'stripe', STRIPE_NAMES, 1, 'Renk, desenin fiyatına dahil')}` : ''}`,
    jant: () => `<h3>Model</h3>${list(JANTS, 'jant', i => `<canvas data-jant="${i}"></canvas>`)}<h3>Jant rengi</h3>${dots(RIM_COL, 'rim', RIMS.map(r => r.name), 0, `${RIMS[v.rim || 0].name}${RIMS[v.rim || 0].price ? `, ${price(RIMS[v.rim].price)}` : ''}`)}`,
    neon: () => `<h3>Işık rengi</h3>${dots(NEONS, 'neon', NEON_NAMES, 0, v.neon ? `${NEON_NAMES[v.neon]}. Her renk ${price(NEON_PRICE)}` : `Takılı değil. Her renk ${price(NEON_PRICE)}`)}<h3>Efekt</h3><div class="mgrid">${NEON_FX.map((x, i) => card('modnfx', `data-id="${i}"`, `<span class="nfx n${i}" style="--n:${NEONS[v.neon || 1]}"></span>`, x.name, v.neon && (v.nfx || 0) === i, c.neon && (c.nfx || 0) === i, x.price)).join('')}</div>${isSpecial(c) ? '<p class="mnote">Bu arabanın kendi ışığı var. Neon takarsan onun yerine geçer.</p>' : ''}`,
    cam: () => `<h3>Cam filmi</h3>${hasGlass(m) ? list(FILMS, 'film', i => pic({ film: i })) : '<p class="mnote">Bu arabanın üstü açık, film takılmıyor.</p>'}<h3>Spoiler</h3><div class="mgrid">${[0, 1].map(i => card('modwing', `data-id="${i}"`, pic({ spoiler: !!i, dir: 2 }), i ? 'Yüksek spoiler' : 'Yok', !!v.spoiler === !!i, !!c.spoiler === !!i, i ? WING_PRICE : 0)).join('')}</div>`,
  };
  const bar = (n, a, b, txt) => `<div class="mstat"><span>${n}</span><i><u class="${b > a ? 'n' : ''}" style="width:${b * 100}%"></u><u style="width:${a * 100}%"></u></i><b>${txt}</b></div>`, full = carPerf(Object.assign({}, c, { up: { engine: UPGRADES.engine.max } }));
  openPanel(m.name, `<div class="mgar"><div class="mleft"><div class="mstage"><canvas id="modstage" data-id="${id}"></canvas>${L.length ? '<em>Ön izleme</em>' : ''}<button class="ml" data-act="modturn" data-id="-1" aria-label="Sola döndür">‹</button><button class="mr" data-act="modturn" data-id="1" aria-label="Sağa döndür">›</button></div>
    <div class="mstats">${bar('Motor gücü', p0 / full, p1 / full, p1 !== p0 ? `${p0} → ${p1}` : `${p0} bg`)}${['tires', 'nitro'].map(k => bar(k === 'tires' ? 'Kalkış' : 'Nitro', c.up[k] / UPGRADES[k].max, v.up[k] / UPGRADES[k].max, `${v.up[k]} / ${UPGRADES[k].max}`)).join('')}</div>
    <div class="macts"><button data-act="race" data-id="${id}">🏁 Yarışa çık</button>${parkedAt(c) || spotOf(c) >= 0 ? '' : `<button data-act="display" data-id="${id}">Garajda sergile</button>`}${S.gal.open && !isSpecial(c) ? `<button data-act="web" data-v="${adOf(c) ? 'ads' : 'sell'}" data-id="${id}">${adOf(c) ? 'İlanına bak' : 'Satışa çıkar'}</button>` : ''}<small>${isSpecial(c) ? 'Özel araba, satılamaz' : `Değeri ${fmt(carValue(c))} 🪙`}</small></div></div>
    <div class="mright"><nav class="mtabs">${MOD_TABS.map(([k, i, n]) => `<button data-act="modtab" data-id="${k}" class="${k === modTab ? 'on' : ''}" aria-pressed="${k === modTab}"><i>${i}</i>${n}</button>`).join('')}</nav><div class="mopts" data-tab="${modTab}">${T[modTab]()}</div></div>
    <div class="mcart">${L.length ? `<ul>${L.map(x => `<li>${x.t} <em>${x.p ? fmt(x.p) : 'ücretsiz'}</em><button data-act="modundo" data-car="${id}" data-k="${x.k}" aria-label="${x.t}, vazgeç">✕</button></li>`).join('')}</ul><div class="msum"><small>${need > 0 ? `${fmt(need)} 🪙 eksiğin var` : 'Toplam'}</small><b>${price(sum)}</b></div><button data-act="modreset">Vazgeç</button><button class="go" data-act="modpay" data-id="${id}" ${need > 0 ? 'disabled' : ''}>${sum ? 'Öde ve uygula' : 'Uygula'}</button>` : '<p>Beğendiğini seç, arabanın üstünde gör. Para en son, sen onaylayınca çıkar.</p>'}</div></div>`, 'mod');
  document.querySelectorAll('canvas[data-jant]').forEach(e => { e.width = e.height = 160; const g = e.getContext('2d'), j = +e.dataset.jant, k = 78; g.translate(80, 80); g.fillStyle = '#0b0c0f'; g.beginPath(); g.arc(0, 0, k, 0, 7); g.fill(); g.strokeStyle = '#34383f'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, k - 3, 0, 7); g.stroke(); g.scale(1, -1); putJant(g, { m: c.m, jant: j, rim: v.rim || 0 }, k * .84, .3); });
  document.querySelector('.mopts').scrollTop = top; drawStage();
}
function drawStage() { // karanlık stüdyo: neon burada gerçek halini gösterir
  const e = $('modstage'); if (!e) return; const c = carById(+e.dataset.id); if (!c) return; const r = Math.min(2, window.devicePixelRatio || 1), w = e.clientWidth, h = e.clientHeight; if (!w) return; if (e.width !== Math.round(w * r) || e.height !== Math.round(h * r)) { e.width = Math.round(w * r); e.height = Math.round(h * r); }
  const g = e.getContext('2d'), v = draftCar(c, draftOf(c.id)), hor = h * .42, cy = h * .6, k = Math.min(w / 128, h / 98); g.setTransform(r, 0, 0, r, 0, 0);
  let f = g.createLinearGradient(0, 0, 0, hor); f.addColorStop(0, '#0d1122'); f.addColorStop(1, '#232b49'); g.fillStyle = f; g.fillRect(0, 0, w, hor); g.fillStyle = 'rgba(255,255,255,.035)'; for (let x = (w / 2) % 64 - 64; x < w; x += 64) g.fillRect(x, 0, 2, hor);
  f = g.createLinearGradient(0, hor, 0, h); f.addColorStop(0, '#1a2036'); f.addColorStop(1, '#0c0f1c'); g.fillStyle = f; g.fillRect(0, hor, w, h - hor); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, hor - 2, w, 4);
  [.28, .72].forEach(u => { g.fillStyle = '#eaf2ff'; g.fillRect(w * u - w * .1, 16, w * .2, 5); f = g.createRadialGradient(w * u, 18, 0, w * u, 18, w * .24); f.addColorStop(0, 'rgba(190,215,255,.3)'); f.addColorStop(1, 'rgba(190,215,255,0)'); g.fillStyle = f; g.fillRect(0, 0, w, hor); });
  g.save(); g.translate(w / 2, cy + 10); g.scale(1, .5); const R = Math.min(w * .47, h * .72); f = g.createRadialGradient(0, 0, 0, 0, 0, R); f.addColorStop(0, '#5a6484'); f.addColorStop(.7, '#333b59'); f.addColorStop(1, '#252c46'); g.fillStyle = f; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = '#ffc629'; g.stroke(); g.lineWidth = 1.5; g.strokeStyle = 'rgba(255,255,255,.13)'; g.beginPath(); g.arc(0, 0, R * .86, 0, 7); g.stroke(); g.restore();
  g.save(); if (modDir === 4) { const q = k * 46; g.translate(w / 2, cy + h * .12); g.scale(q, -q); f = g.createRadialGradient(0, 0, 0, 0, 0, 1); f.addColorStop(0, 'rgba(0,0,0,.75)'); f.addColorStop(1, 'transparent'); g.save(); g.scale(1.25, .09); g.fillStyle = f; g.fillRect(-1, -1, 2, 2); g.restore(); drawCarSide(g, Object.assign({}, v, { hd: 1 }), 0); } else { g.translate(w / 2, cy); g.scale(k, k); const o = iso(0, 0, .25); g.translate(-o[0], -o[1]); drawCar(g, 0, 0, 0, modDir, v); } g.restore();
}
const MOD_ACT = {
  tune: d => { draft = null; modDir = 0; showPanel(tunePanel, +d.id); },
  modtab: d => { modTab = d.id; sfx('shift'); refreshPanel(); },
  upgrade: d => { const c = carById(+d.car), f = draftOf(c.id), l = f.up[d.k] || c.up[d.k]; if (l < UPGRADES[d.k].max) { f.up[d.k] = l + 1; sfx('shift'); refreshPanel(); } },
  look: d => setLook(+d.car, d.k, d.k === 'c' ? COLORS[+d.id] : +d.id),
  modwrap: d => { const id = +d.car, v = draftCar(carById(id), draftOf(id)); if (+d.id) { putLook(id, 'wrap', d.id - 1); setLook(id, 'stripe', v.stripe || 1); } else { delete draft.look.wrap; setLook(id, 'stripe', 0); } },
  modnfx: d => { const id = +d.car, v = draftCar(carById(id), draftOf(id)); if (!v.neon) putLook(id, 'neon', 1); setLook(id, 'nfx', +d.id); },
  modwing: d => setLook(+d.car, 'spoiler', !!+d.id),
  modundo: d => { const f = draftOf(+d.car); delete f.look[d.k]; delete f.up[d.k]; if (d.k === 'stripe') delete f.look.wrap; if (d.k === 'neon' && !carById(+d.car).neon) delete f.look.nfx; refreshPanel(); },
  modreset: () => { draft = null; refreshPanel(); },
  modturn: d => { modDir = (modDir + +d.id + 5) % 5; drawStage(); },
  modpay: d => {
    const c = carById(+d.id), f = draftOf(c.id), L = draftList(c, f); if (!L.length || !spendOn(c, L.reduce((a, x) => a + x.p, 0))) return;
    const lv = Object.keys(f.up).reduce((a, k) => a + f.up[k] - c.up[k], 0); Object.assign(c.up, f.up); Object.assign(c, f.look); if (!c.neon) c.nfx = 0; if ('c' in f.look) S.stats.paints++;
    draft = null; if (lv) addXp(5 * lv); sfx('buy'); save(); hud(); toast('Hayırlı olsun, modifiye tamam!'); refreshPanel();
  },
};
