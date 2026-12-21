// b-park.js — PARK son tasarımın (TASARIM.md) BAŞVURU MODELİ ve kabul botları. Oyun dosyalarına dokunmaz.
// İçinde: son sabitler, B yerleşimi (hedef altta ortada), araç adımı, çarpışma, puanlama ve t1-park.js botları (A yerleşiminde düşünür, B'de sürer).
// Kullanım (-Ek):
//   mod=sinama                         başvuru modelinin sayıları (dokunuş, fren, kılavuz, duvar, puan örnekleri, açıklıklar)
//   mod=olc&m=broadway,bugatti&n=16    başvuru modelinde üç bot (usta, orta, acemi), 16 tohum
//   mod=ciz | mod=kam | mod=sens       yerleşim resmi | kamera kuralı (telefon + PC kareleri) | sensör izi
//   mod=oyun&b=usta,orta,acemi&n=16    GERÇEK OYUNU klavye olaylarıyla aynı botlar sürer (m=bugatti, rakip=0..2, dur=1s|1k|... ekran görüntüsü için,
//                                      adim=1: parkKare yerine doğrudan parkAdim, çizimsiz ve hızlı)
//   mod=kural                          GERÇEK OYUNDA kesin sayılı girdi sınamaları (dokunuş, duvar, park kuralı, süre, çıkış, ışınlama puanları)
//   sahte=1                            oyun ve kural modlarını bu dosyadaki sahte oyunla dener (park.js yazılmadan düzeneği sınamak için)
(async () => {
  const PI = Math.PI, D2R = PI / 180, q = T.q;
  const sayi = (k, v) => (q.get(k) !== null && q.get(k) !== '' ? +q.get(k) : v);
  const wrap = a => { a = (a + PI) % (2 * PI); if (a < 0) a += 2 * PI; return a - PI; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000;

  /* ================= SABİTLER (TASARIM.md bölüm 4 ile aynı) ================= */
  const PRK = {
    K: 2.1, DMAX: sayi('dmax', 35) * D2R,                 // tam kilitte ön teker açısı
    ST_HIZ: sayi('sth', 2.2), ST_GERI: sayi('stg', 3.0),   // klavye: sanal direksiyonun açılma / toplanma hızı (1/sn)
    ST_KOL: sayi('stk', 3.5),                              // tekerin hedefi izleme hızı (1/sn)
    VF: sayi('vf', 3.5), VR: sayi('vr', 2.0), KOL_US: sayi('kolus', 1.6),
    AF: sayi('af', 2.2), CO: sayi('co', 4.5), BR: sayi('br', 7), VBEK: .2, RC: .3,
    DUR_V: .05, DUR_T: .25, IC_MIN: .6, LIMIT: sayi('limit', 90), SILAH: .06,
  };
  const PUAN = { IC: sayi('pic', 60), ORT: sayi('port', 16), ACI: sayi('paci', 10), DER: sayi('pder', 8), SURE: sayi('psure', 6), TEMAS: 5, CARPMA: 10, TERS: 15,
    ORT0: .03, ORT1: .20, ACI0: 1, ACI1: 4, DER0: .05, DER1: .30, SUREK: 2, US: 3 };
  const PAR = [sayi('par1', 20), sayi('par2', 24), sayi('par3', 20)];

  /* ================= ARAÇ ÖLÇÜLERİ ================= */
  function sekOf(mk) {
    const m = MODELS[mk], xs = m.body.map(p => p[0]), ys = m.body.map(p => p[1]), top = Math.max(...ys), cati = m.body.filter(p => p[1] > top * .9).map(p => p[0]);
    const x0 = Math.min(...xs) * PRK.K, x1 = Math.max(...xs) * PRK.K, tek = m.wheels.map(w => w * PRK.K), L = tek[1] - tek[0];
    return { mk, x0, x1, hw: m.W * .72, tek, ca: Math.min(...cati) * PRK.K, cb: Math.max(...cati) * PRK.K, L, hl: (x1 - x0) / 2, cx: (x0 + x1) / 2, R: L / Math.tan(PRK.DMAX), br: tek[0] - x0, lf: x1 - tek[0] };
  }

  /* ================= GEOMETRİ (t1-park.js ile aynı) ================= */
  function icPoly(x, y, a, ix, iy) {
    const c = Math.cos(a), s = Math.sin(a);
    if (ix < 1e-6 && iy < 1e-6) return [[x, y]];
    if (iy < 1e-6) return [[x - c * ix, y - s * ix], [x + c * ix, y + s * ix]];
    if (ix < 1e-6) return [[x + s * iy, y - c * iy], [x - s * iy, y + c * iy]];
    return [[-ix, -iy], [ix, -iy], [ix, iy], [-ix, iy]].map(([u, v]) => [x + c * u - s * v, y + s * u + c * v]);
  }
  function kenarlar(P) { const n = P.length; if (n === 1) return [[P[0], P[0]]]; if (n === 2) return [[P[0], P[1]]]; const E = []; for (let i = 0; i < n; i++) E.push([P[i], P[(i + 1) % n]]); return E; }
  function nokSeg(px, py, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy; let t = l2 > 1e-12 ? ((px - a[0]) * dx + (py - a[1]) * dy) / l2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const cx = a[0] + t * dx, cy = a[1] + t * dy; return [(px - cx) * (px - cx) + (py - cy) * (py - cy), cx, cy]; }
  const yon3 = (p, q2, r) => (q2[0] - p[0]) * (r[1] - p[1]) - (q2[1] - p[1]) * (r[0] - p[0]);
  function kesisir(a, b, c, d) { return yon3(a, b, c) * yon3(a, b, d) < 0 && yon3(c, d, a) * yon3(c, d, b) < 0; }
  function icinde(px, py, P) { if (P.length < 3) return false; let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], c = (b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0]); if (Math.abs(c) < 1e-12) continue; const z = c > 0 ? 1 : -1; if (!s) s = z; else if (z !== s) return false; } return true; }
  function polyMesafe(P, Q, EP, EQ) {
    if (icinde(P[0][0], P[0][1], Q) || icinde(Q[0][0], Q[0][1], P)) return { d: 0, px: P[0][0], py: P[0][1], qx: P[0][0], qy: P[0][1] };
    for (const e of EP) for (const f of EQ) if (kesisir(e[0], e[1], f[0], f[1])) return { d: 0, px: e[0][0], py: e[0][1], qx: e[0][0], qy: e[0][1] };
    let m = Infinity, px = 0, py = 0, qx = 0, qy = 0; // (px,py): P üstündeki en yakın nokta, (qx,qy): Q üstündeki
    for (const p of P) for (const f of EQ) { const r = nokSeg(p[0], p[1], f[0], f[1]); if (r[0] < m) { m = r[0]; px = p[0]; py = p[1]; qx = r[1]; qy = r[2]; } }
    for (const p of Q) for (const e of EP) { const r = nokSeg(p[0], p[1], e[0], e[1]); if (r[0] < m) { m = r[0]; px = r[1]; py = r[2]; qx = p[0]; qy = p[1]; } }
    return { d: Math.sqrt(m), px, py, qx, qy };
  }
  const hazirla = o => { o.poly = icPoly(o.x, o.y, o.a, o.hx - o.r, o.hy - o.r); o.ek = kenarlar(o.poly); o.cap = Math.hypot(o.hx, o.hy); return o; };
  const kutu = (x0, y0, x1, y1, tip) => hazirla({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, a: 0, hx: (x1 - x0) / 2, hy: (y1 - y0) / 2, r: 0, tip });
  const daire = (x, y, r, tip) => hazirla({ x, y, a: 0, hx: r, hy: r, r, tip });
  const parkli = (mk, x, y, a, c) => { const s = sekOf(mk); return hazirla({ x: x + s.cx * Math.cos(a), y: y + s.cx * Math.sin(a), a, hx: s.hl, hy: s.hw, r: PRK.RC, tip: 'araba', mk, c, ox: x, oy: y, sek: s }); };
  const arabaPoly = (s, x, y, th) => icPoly(x + s.cx * Math.cos(th), y + s.cx * Math.sin(th), th, s.hl - PRK.RC, s.hw - PRK.RC);
  function aciklik(s, x, y, th, engel, menzil) {
    const P = arabaPoly(s, x, y, th), EP = kenarlar(P), ccx = x + s.cx * Math.cos(th), ccy = y + s.cx * Math.sin(th), cap = Math.hypot(s.hl, s.hw);
    let m = Infinity, kim = null, px = 0, py = 0;
    for (const o of engel) {
      if (o.r === 0 && o.a === 0) { if (ccx < o.x - o.hx - cap - menzil || ccx > o.x + o.hx + cap + menzil || ccy < o.y - o.hy - cap - menzil || ccy > o.y + o.hy + cap + menzil) continue; }
      else if (Math.hypot(o.x - ccx, o.y - ccy) > o.cap + cap + menzil) continue;
      const r = polyMesafe(P, o.poly, EP, o.ek), d = r.d - PRK.RC - o.r; if (d < m) { m = d; kim = o; px = r.px; py = r.py; }
    }
    return { d: m, kim, px, py };
  }
  // park sensörü: 6 bölge (0 arka sol, 1 arka orta, 2 arka sağ, 3 ön sol, 4 ön orta, 5 ön sağ), bordür sayılmaz.
  // Yönlü: engelin en yakın noktası tampon çizgisinin en az 5 cm ötesinde değilse (yanda duran duvar, komşu araba) sayılmaz. yonlu=false: eski, yönsüz ölçüm.
  function sensor(s, x, y, th, engel, yonlu = true) {
    const co = Math.cos(th), si = Math.sin(th), w = s.hw - PRK.RC, out = [];
    for (const [xb, yon] of [[s.x0 + PRK.RC, -1], [s.x1 - PRK.RC, 1]]) for (let k = 0; k < 3; k++) {
      const ya = -w + k * 2 * w / 3, yb = ya + 2 * w / 3, P = [[x + co * xb - si * ya, y + si * xb + co * ya], [x + co * xb - si * yb, y + si * xb + co * yb]], EP = kenarlar(P); let m = 9;
      for (const o of engel) { if (o.tip === 'bordur') continue; if (Math.hypot(o.x - P[0][0], o.y - P[0][1]) > o.cap + 3) continue;
        const r = polyMesafe(P, o.poly, EP, o.ek), d = r.d - PRK.RC - o.r, ote = (((r.qx - x) * co + (r.qy - y) * si) - xb) * yon;
        if (d < m && (!yonlu || ote > .05 || r.d === 0)) m = d; }
      out.push(Math.max(0, m));
    }
    return out;
  }

  /* ================= BÖLÜMLER, B YERLEŞİMİ (x sağa, y aşağı, hedef x = 14, altta) ================= */
  const yanDuvar = () => [kutu(-1, -2, 0, 13.5, 'duvar'), kutu(28, -2, 29, 13.5, 'duvar')];
  function bolumB(no, rakip) {
    if (no === 1) { // otopark: üstte koridor (y 0..6), altta cepler (y 6..11), arkada duvar
      const E = [kutu(0, -2, 28, 0, 'bordur'), kutu(0, 11.5, 28, 13.5, 'duvar'), ...yanDuvar()], cz = [];
      for (let k = 0; k <= 11; k++) cz.push([.25 + 2.5 * k, 6, .25 + 2.5 * k, 11]);
      [['vosvos', 1.5, 8.6, -91, '#f58a1f'], ['murat', 3.95, 8.45, -89, '#f4efe2'], ['i20', 6.5, 8.5, -90, '#e86a9e'], ['leon', 9.05, 8.55, -91, '#2c3f8f'], ['r12', 11.55, 8.45, -91.5, '#2f7fd6'],
        ['audi', 16.45, 8.55, -89, '#9aa5b1'], ['clio', 19, 8.5, -90, '#ffc629'], ['bmw', 21.5, 8.45, -91, '#2a2d34'], ['broadway', 24, 8.55, -89, '#6cb644'], [rakip.car, 26.5, 8.5, -90, rakip.c]].forEach(([m, x, y, d, c]) => E.push(parkli(m, x, y, d * D2R, c)));
      return { no, ad: 'GERİ GERİ PARK', bas: { x: 3.5, y: 3.3, th: 0 }, hedef: { x: 14, y: 8.5, th: -PI / 2, hl: 2.5, hw: 1.25 }, engel: E, cizgi: cz, par: PAR[0], kam: { x: 14, y: 11.8, hw: 2.55, up: 7.4 } };
    }
    if (no === 2) { // sokak: altta kaldırım (y >= 7.8), boşluk x 10.5..17.5
      const E = [kutu(0, -2, 28, 0, 'bordur'), kutu(0, 7.8, 28, 10, 'bordur'), ...yanDuvar()];
      E.push(parkli('audi', 8.27, 6.5, 0, '#2a2d34'), parkli('murat', 19.58, 6.65, 0, '#f4efe2'), parkli('vosvos', 24.51, 6.6, 1.5 * D2R, '#6cb644'), parkli('i20', 3.17, 6.55, -1 * D2R, '#e4432f'));
      return { no, ad: 'PARALEL PARK', bas: { x: 4.5, y: 3.8, th: 0 }, hedef: { x: 14, y: 6.55, th: 0, hl: 3.25, hw: 1.25 }, engel: E, cizgi: [[10.75, 7.8, 10.75, 5.3], [17.25, 7.8, 17.25, 5.3], [10.75, 5.3, 17.25, 5.3]], par: PAR[1], kam: { x: 14, y: 7.8, hw: 4.15, up: 5.2 } };
    }
    // sanayi sokağı: altta dükkân (kapı x 12.6..15.4, iç y 5.8..11.4), üstte karşı kaldırım
    const E = [kutu(0, -2, 28, 0, 'bordur'), kutu(-1, 5.8, 12.6, 13.5, 'duvar'), kutu(15.4, 5.8, 29, 13.5, 'duvar'), kutu(12.6, 11.4, 15.4, 13.5, 'duvar'), ...yanDuvar()];
    E.push(kutu(1.6, 0, 6, 2, 'kamyonet'), daire(17.6, 5.4, .35, 'lastik'), daire(18.35, 5.42, .35, 'lastik'), daire(10.2, 5.44, .3, 'varil'), daire(21.5, .4, .22, 'koni'), daire(22.2, .38, .22, 'koni'));
    return { no, ad: 'DAR DÜKKÂN', bas: { x: 24.5, y: 3, th: PI }, hedef: { x: 14, y: 8.6, th: -PI / 2, hl: 2.8, hw: 1.4 }, engel: E, cizgi: [], par: PAR[2], kam: { x: 14, y: 11.7, hw: 2.7, up: 7.3 } };
  }

  /* ================= ARAÇ MODELİ: tek adım (TASARIM.md 4.3) ================= */
  function yeniAraba(B) { return { x: B.bas.x, y: B.bas.y, th: B.bas.th, v: 0, st: 0, kdir: 0, vites: 1, bek: 0, silah: true, temas: 0, ceza: 0, t: 0, basladi: false, durT: 0, hazir: false, elOnce: false, bitis: null, minAcik: 9, yol: 0, olay: [], vitesSay: 0,
    tus: { sol: 0, sag: 0, ileri: 0, geri: 0 }, gir: { dir: 0, kol: 0, el: false } }; }
  function adim(c, s, dt, B) {
    if (c.bitis) return;
    const T2 = c.tus, G = c.gir;
    // 1) direksiyon: klavyenin sanal kolu + dokunmatik kol; teker hedefi izler
    const kd = (T2.sag ? 1 : 0) - (T2.sol ? 1 : 0), kh = kd === 0 || c.kdir * kd < 0 ? PRK.ST_GERI : PRK.ST_HIZ;
    c.kdir += clamp(kd - c.kdir, -kh * dt, kh * dt);
    c.st += clamp(clamp(G.dir + c.kdir, -1, 1) - c.st, -PRK.ST_KOL * dt, PRK.ST_KOL * dt);
    // 2) hız
    const kol = clamp(G.kol + (T2.ileri ? 1 : 0) - (T2.geri ? 1 : 0), -1, 1), yon = Math.sign(kol);
    if (yon && !c.basladi) c.basladi = true;
    c.bek = Math.max(0, c.bek - dt);
    const el = !!(G.el || T2.el);
    if (el) c.v -= Math.sign(c.v) * Math.min(Math.abs(c.v), PRK.BR * dt);
    else if (yon) {
      if (c.v * yon < -.02) c.v += yon * Math.min(Math.abs(c.v), PRK.BR * dt);
      else { if (c.vites !== yon) { c.vites = yon; c.bek = PRK.VBEK; c.v = 0; c.vitesSay++; }
        if (c.bek <= 0) { const vh = yon * Math.pow(Math.abs(kol), PRK.KOL_US) * (yon > 0 ? PRK.VF : PRK.VR), iv = Math.abs(c.v) < Math.abs(vh) ? PRK.AF : PRK.CO; c.v += clamp(vh - c.v, -iv * dt, iv * dt); } }
    } else c.v -= Math.sign(c.v) * Math.min(Math.abs(c.v), PRK.CO * dt);
    // 3) hareket ve çarpışma
    if (c.v) {
      const ds = c.v * dt, dth = ds / s.L * Math.tan(c.st * PRK.DMAX), thM = c.th + dth / 2, th = c.th + dth, t0 = s.tek[0];
      const nx = c.x + t0 * Math.cos(c.th) + ds * Math.cos(thM) - t0 * Math.cos(th), ny = c.y + t0 * Math.sin(c.th) + ds * Math.sin(thM) - t0 * Math.sin(th);
      const a = aciklik(s, nx, ny, th, B.engel, 1.5);
      if (a.d < 0) { const hiz = Math.abs(c.v);
        if (hiz >= .1 && c.silah) { c.temas++; c.ceza += hiz < 1 ? PUAN.TEMAS : PUAN.CARPMA; c.silah = false; c.olay.push({ t: r2(c.t), kim: a.kim.tip + (a.kim.mk ? ':' + a.kim.mk : ''), hiz: r2(hiz) }); }
        c.v = 0; }
      else { c.x = nx; c.y = ny; c.th = th; c.yol += Math.abs(ds); if (a.d < c.minAcik) c.minAcik = a.d; if (a.d > PRK.SILAH) c.silah = true; }
    }
    // 4) saat, park hazır mı, park / süre
    if (c.basladi) c.t += dt;
    c.durT = Math.abs(c.v) < PRK.DUR_V ? c.durT + dt : 0;
    c.hazir = c.basladi && c.durT >= PRK.DUR_T && olcum(B, s, c).ic >= PRK.IC_MIN;
    const elBas = el && !c.elOnce; c.elOnce = el;
    if (elBas && c.hazir) c.bitis = 'park'; else if (c.t >= PRK.LIMIT) c.bitis = 'sure';
  }

  /* ================= PUANLAMA (TASARIM.md 5) ================= */
  function kirp(P, hl, hw) { let R = P; for (const [a, b, d] of [[1, 0, hl], [-1, 0, hl], [0, 1, hw], [0, -1, hw]]) { const S2 = []; for (let i = 0; i < R.length; i++) { const p = R[i], n = R[(i + 1) % R.length], fp = a * p[0] + b * p[1] - d, fn = a * n[0] + b * n[1] - d; if (fp <= 0) S2.push(p); if ((fp < 0) !== (fn < 0) && fp !== fn) { const t = fp / (fp - fn); S2.push([p[0] + t * (n[0] - p[0]), p[1] + t * (n[1] - p[1])]); } } R = S2; if (!R.length) break; } return R; }
  const alan = P => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], n = P[(i + 1) % P.length]; a += p[0] * n[1] - n[0] * p[1]; } return Math.abs(a) / 2; };
  function olcum(B, s, c) { // boy: hedef yönünde ileri (+), yan: hedefin sağına (+), da: derece
    const h = B.hedef, co = Math.cos(h.th), si = Math.sin(h.th), cc = Math.cos(c.th), cs = Math.sin(c.th), bx = c.x + s.cx * cc, by = c.y + s.cx * cs;
    const boy = (bx - h.x) * co + (by - h.y) * si, yan = -(bx - h.x) * si + (by - h.y) * co;
    let da = wrap(c.th - h.th), ters = false; if (Math.abs(da) > PI / 2) { ters = true; da = wrap(da + PI); }
    const P = [[-s.hl, -s.hw], [s.hl, -s.hw], [s.hl, s.hw], [-s.hl, s.hw]].map(([u, v]) => { const wx = bx + cc * u - cs * v - h.x, wy = by + cs * u + cc * v - h.y; return [wx * co + wy * si, -wx * si + wy * co]; });
    return { boy, yan, da: da / D2R, ters, ic: alan(kirp(P, h.hl, h.hw)) / (4 * s.hl * s.hw) };
  }
  const egri = (e, serbest, sifir) => Math.pow(clamp(1 - (e - serbest) / (sifir - serbest), 0, 1), PUAN.US);
  function puanHesap(o, t, par, ceza) { // her kalem ayrı yuvarlanır, toplam = kalemlerin toplamı
    const tam = o.ic >= PRK.IC_MIN && !o.ters, p = { ic: Math.round(PUAN.IC * o.ic * o.ic), ort: 0, aci: 0, der: 0, sure: 0 };
    if (tam) { p.ort = Math.round(PUAN.ORT * egri(Math.abs(o.yan), PUAN.ORT0, PUAN.ORT1)); p.aci = Math.round(PUAN.ACI * egri(Math.abs(o.da), PUAN.ACI0, PUAN.ACI1)); p.der = Math.round(PUAN.DER * egri(Math.abs(o.boy), PUAN.DER0, PUAN.DER1)); p.sure = Math.round(PUAN.SURE * egri(t, par, par * PUAN.SUREK)); }
    const ters = o.ters && o.ic >= PRK.IC_MIN ? PUAN.TERS : 0;
    return { puan: clamp(p.ic + p.ort + p.aci + p.der + p.sure - ceza - ters, 0, 100), p, ters, tam };
  }

  /* ================= A YERLEŞİMİ (t1-park.js): botlar bu çerçevede düşünür ================= */
  const kapiYari = 1.4, bosluk = 7.0, koridor = 6.0, sokak3 = 5.8;
  function bolumA(no) {
    if (no === 1) { const E = [kutu(0, 0, 28, .3, 'duvar'), kutu(0, 5.8 + koridor, 28, 14, 'bordur'), kutu(-1, 0, 0, 13, 'duvar'), kutu(28, 0, 29, 13, 'duvar')];
      [['vosvos', 3.0, 3.2, 1], ['murat', 5.45, 3.35, -1], ['i20', 8.0, 3.3, 0], ['leon', 10.55, 3.25, 1], ['r12', 13.05, 3.35, 1.5], ['audi', 17.95, 3.25, -1], ['clio', 20.5, 3.3, 0], ['bmw', 23.0, 3.35, 1], ['broadway', 25.5, 3.25, -1]].forEach(([m, x, y, d]) => E.push(parkli(m, x, y, PI / 2 + d * D2R)));
      return { no: 1, hedef: { x: 15.5, y: 3.3, th: PI / 2, hl: 2.5, hw: 1.25 }, engel: E, bot: { tip: 'geri90', xb: 15.5, dir: 1, Cy: 5.0, yUzak: 5.8 + koridor } }; }
    if (no === 2) { const xT = 14, g2 = bosluk / 2, E = [kutu(0, -1, 28, 1.6, 'bordur'), kutu(0, 9.4, 28, 14, 'bordur'), kutu(-1, 0, 0, 13, 'duvar'), kutu(28, 0, 29, 13, 'duvar')];
      const on = sekOf('murat'), ar = sekOf('audi'), v = sekOf('vosvos'), i2 = sekOf('i20'), xOn = xT - g2 - on.hl, xAr = xT + g2 + ar.hl;
      E.push(parkli('murat', xOn, 2.75, PI), parkli('audi', xAr, 2.9, PI), parkli('vosvos', xOn - on.hl - .9 - v.hl, 2.8, PI + 1.5 * D2R), parkli('i20', xAr + ar.hl + .8 + i2.hl, 2.85, PI - 1 * D2R));
      return { no: 2, hedef: { x: xT, y: 2.85, th: PI, hl: 3.25, hw: 1.25 }, engel: E, bot: { tip: 'paralel', xOn: xT - g2, xArka: xT + g2, ySerit: 3.86 + .75 } }; }
    const xg = 13, yd = 6.4, E = [kutu(-1, -1, xg - kapiYari, yd, 'duvar'), kutu(xg + kapiYari, -1, 29, yd, 'duvar'), kutu(xg - kapiYari, -1, xg + kapiYari, .8, 'duvar'), kutu(0, yd + sokak3, 28, 14, 'bordur'), kutu(-1, 0, 0, 13, 'duvar'), kutu(28, 0, 29, 13, 'duvar')];
    E.push(kutu(.6, yd + sokak3 - 2.0, 5.0, yd + sokak3, 'kamyonet'), daire(16.6, yd + .4, .35, 'lastik'), daire(17.35, yd + .38, .35, 'lastik'), daire(20.5, yd + sokak3 - .4, .3, 'varil'), daire(21.2, yd + sokak3 - .38, .3, 'varil'), daire(9.2, yd + .36, .3, 'varil'));
    return { no: 3, hedef: { x: xg, y: 3.6, th: PI / 2, hl: 2.8, hw: kapiYari }, engel: E, bot: { tip: 'geri90', xb: xg, dir: -1, Cy: yd - .6, yUzak: yd + sokak3 } };
  }
  // B pozunu A çerçevesine çevir. Bölüm 1 ve 3 ayna (sağ-sol değişir), bölüm 2 yarım tur.
  const DONUS = [null, { ayna: true, f: p => ({ x: p.x + 1.5, y: 11.8 - p.y, th: wrap(-p.th) }) }, { ayna: false, f: p => ({ x: 28 - p.x, y: 9.4 - p.y, th: wrap(p.th + PI) }) }, { ayna: true, f: p => ({ x: p.x - 1, y: 12.2 - p.y, th: wrap(-p.th) }) }];

  /* ================= BOTLAR (t1-park.js'ten, değişmedi: yalnız aç/kapa tuş kullanır) ================= */
  function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const BECERI = {
    usta:  { tau: .10, band: .06, d: .8,  vF: 3.5, vR: 2.0, ong: 1,  sDur: .08, sAci: 1, kap: .03, yanB: .015, aciB: .3, yanOlu: .03, aciOlu: .7,  sSon: .05, duzLat: .08, duzAci: 1.8, salla: 2, arkaPay: .4, dusun: .15, pay: .25, gor: 1 },
    orta:  { tau: .22, band: .14, d: 1.1, vF: 2.8, vR: 1.4, ong: .8, sDur: .30, sAci: 3, kap: .10, yanB: .08,  aciB: 1.5, yanOlu: .22, aciOlu: 5,  sSon: .35, duzLat: .35, duzAci: 7,   salla: 3, arkaPay: .5, dusun: 1.0, pay: .15, gor: .9 },
    acemi: { tau: .38, band: .28, d: 1.6, vF: 1.8, vR: .8,  ong: .8, sDur: .45, sAci: 5, kap: .18, yanB: .20,  aciB: 4.5, yanOlu: .40, aciOlu: 9,  sSon: .55, duzLat: .55, duzAci: 12,  salla: 4, arkaPay: .6, dusun: 2.0, pay: .03, gor: .5 },
  };
  function botOrtak(B, s, P, rnd) {
    let tut = 0; const o = {}, gorus = 1 + (rnd() * 2 - 1) * P.kap, t0 = s.tek[0];
    o.engel = (ob, st, yon) => { const v = Math.abs(ob.v), X = ((v * v / (2 * 7) + v * P.tau) * P.gor + P.pay) * gorus, k = Math.tan(st * PRK.DMAX) / s.L; let x = ob.x, y = ob.y, th = ob.th;
      const d0 = aciklik(s, x, y, th, B.engel, .5).d;
      for (let i = 0; i < 3; i++) { const ds = yon * X / 3, th2 = th + ds * k; x += t0 * Math.cos(th) + ds * Math.cos(th) - t0 * Math.cos(th2); y += t0 * Math.sin(th) + ds * Math.sin(th) - t0 * Math.sin(th2); th = th2; const d = aciklik(s, x, y, th, B.engel, .5).d; if (d < 0 || (d < .02 && d < d0 - .002)) return true; }
      return false; };
    let kilit = 0, kYon = 0, kSt = 0;
    o.git = (inp, ob, c, stI, vh, yon) => { o.dir(inp, stI, c.st);
      if (Math.abs(clamp(stI, -1, 1) - c.st) > .45 && Math.abs(c.v) < .05) { kilit = 0; inp.fren = 1; return false; }
      if (kilit > 0 && (yon !== kYon || Math.abs(c.st - kSt) > .3)) kilit = 0;
      if (o.engel(ob, c.st, yon)) { kilit = 1; kYon = yon; kSt = c.st; } else if (kilit > 0) kilit -= 1 / 60;
      const blok = kilit > 0;
      if (blok || !vh) { inp.fren = 1; return blok; }
      o.hiz(inp, ob.v, yon * vh); return false; };
    o.dir = (inp, stI, st) => { stI = clamp(stI, -1, 1);
      if (stI > .97) { inp.sag = 1; tut = 1; return; } if (stI < -.97) { inp.sol = 1; tut = -1; return; }
      if (tut === 1 && st >= stI) tut = 0; else if (tut === -1 && st <= stI) tut = 0;
      if (!tut) { if (stI - st > P.band) tut = 1; else if (st - stI > P.band) tut = -1; }
      if (tut > 0) inp.sag = 1; else if (tut < 0) inp.sol = 1; };
    o.hiz = (inp, v, vh) => { if (vh === 0) { if (Math.abs(v) > .01) inp.fren = 1; return; }
      if (vh > 0) { if (v < vh - .1) inp.gaz = 1; else if (v > vh + .35) inp.fren = 1; } else { if (v > vh + .1) inp.geri = 1; else if (v < vh - .35) inp.fren = 1; } };
    o.dur = (kalan, vmax, v) => { const k = kalan - Math.abs(v) * P.tau * P.ong; if (k <= .02) return 0; return Math.min(vmax, Math.max(.3, Math.sqrt(2 * 2.2 * k))); };
    const dOf = v => P.d + Math.abs(v) * (.45 + P.tau);
    o.ileriSt = (e, psi, v = 0) => { const d = dOf(v); return Math.atan(-s.L * (2 / d * psi + e / (d * d))) / PRK.DMAX; };
    o.geriSt = (e, psi, v = 0) => { const d = dOf(v); return Math.atan(s.L * (2 / d * psi - e / (d * d))) / PRK.DMAX; };
    o.cizgi = (ileri, e, psi, v) => (Math.abs(e) < P.yanOlu && Math.abs(psi) < P.aciOlu * D2R ? 0 : (ileri ? o.ileriSt : o.geriSt)(e, psi, v));
    o.yaySt = (e, psi, v = 0) => (Math.abs(psi) > Math.max(3, P.aciOlu) * D2R && e * psi > 0 && Math.abs(e) > .02 ? Math.atan(s.L * (1 - Math.cos(psi)) / e) / PRK.DMAX : o.cizgi(false, e, psi, v));
    return o;
  }
  function botGeri90(B, s, P, rnd) {
    const b = B.bot, dir = b.dir, th0 = dir > 0 ? 0 : PI, R = s.R, O = botOrtak(B, s, P, rnd), yl = b.Cy + R, u = () => rnd() * 2 - 1;
    const xDur = b.xb + dir * (R + .25) + u() * P.sDur, kap = 1 + u() * P.kap, yanB = u() * P.yanB, aciB = u() * P.aciB * D2R, yrT0 = B.hedef.y - s.cx + s.tek[0], cikMax = b.yUzak - .45 - s.lf;
    let faz = 'ileri', salla = P.salla, kurtar = 3, yrT = yrT0 + u() * P.sSon, takili = 0, cikY = 0;
    const f = (o, c) => {
      const inp = {}, xr = o.x + s.tek[0] * Math.cos(o.th), yr = o.y + s.tek[0] * Math.sin(o.th), e = -(xr - b.xb), psi = wrap(o.th - PI / 2), dur = Math.abs(o.v) < .03 && Math.abs(c.v) < .03;
      takili = Math.abs(c.v) < .01 && !c.dusunuyor && (faz === 'ileri' || faz === 'geri' || faz === 'cik') ? takili + 1 / 60 : 0;
      const cik = () => { faz = 'cik'; cikY = Math.max(yr + 1.2, Math.min(cikMax, yrT0 + 3.4)); takili = 0; };
      if (faz === 'ileri') { const kalan = dir * (xDur - xr), blok = O.git(inp, o, c, O.cizgi(true, dir * (yr - yl), wrap(o.th - th0), o.v), O.dur(kalan, P.vF, o.v), 1); if (((kalan <= .08 || blok) && dur) || takili > 1.5) faz = 'kilit'; }
      else if (faz === 'kilit') { inp.fren = 1; if (dir > 0) inp.sol = 1; else inp.sag = 1; if (Math.abs(c.st) > .97) faz = 'geri'; }
      else if (faz === 'geri') { const kalan = yr - yrT, yay = Math.abs(psi) > 12 * D2R, blok = O.git(inp, o, c, O.yaySt(yay ? e * kap + yanB : e + yanB, psi + aciB, o.v), O.dur(kalan, P.vR, o.v), -1);
        if (kalan <= .08 && dur) faz = 'bak'; else if ((blok && dur) || takili > 1.5) { if (kalan > .8 && kurtar-- > 0) cik(); else faz = 'bak'; } }
      else if (faz === 'bak') { inp.fren = 1; const m = olcum(B, s, c); if (salla > 0 && (Math.abs(m.yan + yanB) > P.duzLat || Math.abs(m.da + aciB / D2R) > P.duzAci || m.ic < .9)) { salla--; cik(); yrT = yrT0 + u() * P.sSon; } else inp.park = 1; }
      else if (faz === 'cik') { const kalan = cikY - yr, blok = O.git(inp, o, c, O.cizgi(true, e + yanB, psi + aciB, o.v), O.dur(kalan, Math.min(P.vF, 2), o.v), 1); if (((kalan <= .1 || blok) && dur) || takili > 1.5) { faz = 'geri'; takili = 0; } }
      f.faz = faz; return inp;
    };
    return f;
  }
  function botParalel(B, s, P, rnd) {
    const b = B.bot, R = s.R, Rp = R * 1.08, O = botOrtak(B, s, P, rnd), yT = B.hedef.y, xT = B.hedef.x, yl = b.ySerit + s.hw, u = () => rnd() * 2 - 1;
    const n0 = yl - yT, a1 = Math.acos(clamp(1 - n0 / (R + Rp), -1, 1)), xe = b.xArka - P.arkaPay - s.br, xDur0 = xe - (R + Rp) * Math.sin(a1);
    const yanB = u() * P.yanB, aciB = u() * P.aciB * D2R, xrT0 = xT + s.cx - s.tek[0];
    let xDur = xDur0 + u() * P.sDur, kap = 1 + u() * P.kap, aSap = u() * P.sAci * D2R;
    let faz = 'ileri', salla = P.salla, yeniden = 2, tekrar = false, ilk = true, sx = 0, sy = 0, sth = 0, xrT = xrT0 + u() * P.sSon, takili = 0, aSw = 0, ortada = false;
    const f = (o, c) => {
      const inp = {}, xr = o.x + s.tek[0] * Math.cos(o.th), yr = o.y + s.tek[0] * Math.sin(o.th), teta = wrap(PI - o.th), psi = wrap(o.th - PI), e = -(yr - yT), dur = Math.abs(o.v) < .03 && Math.abs(c.v) < .03;
      const eG = e + yanB, pG = psi + aciB, m = olcum(B, s, c), yG = Math.abs(m.yan + yanB), aG = Math.abs(m.da + aciB / D2R);
      const kotu = yG > P.duzLat || aG > P.duzAci, duz = yG < Math.max(.05, P.duzLat * .6) && aG < Math.max(1.2, P.duzAci * .6);
      takili = Math.abs(c.v) < .01 && !c.dusunuyor && faz !== 'kilit1' && faz !== 'kilit2' && faz !== 'bak' ? takili + 1 / 60 : 0;
      if (faz === 'ileri') { const kalan = xr - xDur, blok = O.git(inp, o, c, O.cizgi(true, -(yr - yl), psi, o.v), O.dur(kalan, P.vF, o.v), 1); if (((kalan <= .08 || blok) && dur) || takili > 1.5) { faz = tekrar && kalan < -.3 ? 'geriS' : 'kilit1'; takili = 0; } }
      else if (faz === 'cikis') { const eL = -(yr - yl), tamam = (Math.abs(eL) < .5 && Math.abs(psi) < 8 * D2R) || xr < xDur - 2.5, blok = O.git(inp, o, c, O.ileriSt(eL, psi, o.v), tamam ? 0 : Math.min(P.vF, 1.8), 1); if (((tamam || blok) && dur) || takili > 1.5) { faz = 'ileri'; takili = 0; } }
      else if (faz === 'geriS') { const kalan = xDur - xr, blok = O.git(inp, o, c, O.cizgi(false, -(yr - yl), psi, o.v), O.dur(kalan, P.vR, o.v), -1); if (((kalan <= .08 || blok) && dur) || takili > 1.5) { faz = 'kilit1'; takili = 0; } }
      else if (faz === 'kilit1') { inp.fren = 1; inp.sag = 1; if (c.st > .97) { faz = 'yay1'; aSw = Math.acos(clamp(1 - Math.abs(e) * kap / (R + Rp), -1, 1)) + aSap; } }
      else if (faz === 'yay1') { const kalan = (aSw - teta) * R, blok = O.git(inp, o, c, 1, O.dur(kalan, P.vR, o.v), -1); if (((kalan <= .06 || blok) && dur) || takili > 1.5) { faz = 'kilit2'; takili = 0; } }
      else if (faz === 'kilit2') { inp.fren = 1; inp.sol = 1; if (c.st < -.97) faz = 'yay2'; }
      else if (faz === 'yay2') { const kalan = xe - xr, yay = Math.abs(psi) > 12 * D2R, blok = O.git(inp, o, c, O.yaySt(yay ? e * kap + yanB : eG, pG, o.v), duz ? 0 : O.dur(kalan, P.vR, o.v), -1); if (((kalan <= .08 || duz || blok) && dur) || takili > 1.5) { faz = 'bak'; takili = 0; } }
      else if (faz === 'bak') { inp.fren = 1;
        const yerinde = !ilk && Math.hypot(c.x - sx, c.y - sy) < .08 && Math.abs(wrap(c.th - sth)) < 2 * D2R;
        if (kotu && yeniden > 0 && (aG > 28 || m.ic < .4 || yerinde)) { yeniden--; tekrar = true; ilk = true; ortada = false; faz = 'cikis'; xDur = xDur0 + u() * P.sDur * .6; kap = 1 + u() * P.kap * .6; aSap = u() * P.sAci * D2R * .6; }
        else if (kotu && salla > 0) { salla--; ortada = false; ilk = false; sx = c.x; sy = c.y; sth = c.th; faz = 'ileriD'; }
        else if (!ortada) faz = 'orta'; else inp.park = 1; }
      else if (faz === 'ileriD') { const blok = O.git(inp, o, c, O.cizgi(true, eG, pG, o.v), duz ? 0 : Math.min(P.vF, 1.2), 1); if (((blok || duz) && dur) || takili > 1.5) { faz = 'geriD'; takili = 0; } }
      else if (faz === 'geriD') { const kalan = xe - xr, blok = O.git(inp, o, c, O.cizgi(false, eG, pG, o.v), duz ? 0 : O.dur(kalan, Math.min(P.vR, 1.2), o.v), -1); if (((blok || duz || kalan <= .08) && dur) || takili > 1.5) { faz = 'bak'; takili = 0; } }
      else if (faz === 'orta') { const kalan = xr - xrT, yon = kalan < 0 ? -1 : 1, blok = O.git(inp, o, c, O.cizgi(yon > 0, eG * .5, pG, o.v), O.dur(Math.abs(kalan), yon > 0 ? Math.min(P.vF, 1.5) : Math.min(P.vR, 1.2), o.v), yon); if (((Math.abs(kalan) <= .1 || blok) && dur) || takili > 1.5) { faz = 'bak'; ortada = true; takili = 0; } }
      f.faz = faz; return inp;
    };
    return f;
  }
  const BOT = { geri90: botGeri90, paralel: botParalel };

  // Bot sürücüsü: her karede bir kere çağrılır, B çerçevesindeki durumu alır, tuş kümesini verir { sol, sag, ileri, geri, el }.
  function botSurucu(no, s, P, seed) {
    const A = bolumA(no), D = DONUS[no], rnd = mulberry32(seed), rnd2 = mulberry32(seed * 31 + 7), bot = BOT[A.bot.tip](A, s, P, rnd), gecmis = []; let onceki = 'ileri', bekle = 0, parkEl = false;
    const f = durum => { // durum: { x, y, th, v, st } (B çerçevesi)
      gecmis.push({ x: durum.x, y: durum.y, th: durum.th });
      const g0 = gecmis[Math.max(0, gecmis.length - 1 - Math.round(P.tau * 60))], oA = Object.assign(D.f(g0), { v: durum.v }), cA = Object.assign(D.f(durum), { v: durum.v, st: D.ayna ? -durum.st : durum.st, dusunuyor: bekle > 0 });
      const inp = bot(oA, cA);
      if (bot.faz !== onceki) { onceki = bot.faz; bekle = P.dusun * (.6 + .8 * rnd2()); }
      if (bekle > 0) { bekle -= 1 / 60; inp.gaz = inp.geri = 0; inp.fren = 1; inp.park = 0; }
      f.faz = bot.faz;
      if (inp.park) parkEl = !parkEl; // el frenini bırak-bas: basış kenarı parkı bitirir
      return { sol: !!(D.ayna ? inp.sag : inp.sol), sag: !!(D.ayna ? inp.sol : inp.sag), ileri: !!inp.gaz, geri: !!inp.geri, el: inp.park ? parkEl : !!inp.fren };
    };
    return f;
  }

  /* ================= KOŞTUR (başvuru modeli) ================= */
  function kos(no, s, P, seed, rakip, iz, her) {
    const B = bolumB(no, rakip), c = yeniAraba(B), sur = botSurucu(no, s, P, seed), DT = 1 / 60;
    for (let k = 0; k < (PRK.LIMIT + 60) * 60 && !c.bitis; k++) {
      const t = sur(c); c.tus.sol = t.sol; c.tus.sag = t.sag; c.tus.ileri = t.ileri; c.tus.geri = t.geri; c.gir.el = t.el;
      for (let i = 0; i < 4; i++) adim(c, s, DT / 4, B);
      if (iz && k % 3 === 0) iz.push([c.x, c.y, c.th, c.st, sur.faz]);
      if (her) her(c, B, k);
    }
    const o = olcum(B, s, c), h = puanHesap(o, c.t, B.par, c.ceza);
    return { puan: h.puan, p: h.p, o, t: c.t, temas: c.temas, ceza: c.ceza, bitis: c.bitis || 'yok', tam: h.tam, minAcik: c.minAcik, yol: c.yol, olay: c.olay, B };
  }

  /* ================= ÇİZİM (yalnızca denetim için) ================= */
  function ciz(g, B, s, iz, look, ol) {
    g.save(); g.scale(ol, ol); g.translate(1, 2); g.fillStyle = '#3b3f4a'; g.fillRect(-1, -2, 30, 15.5);
    g.strokeStyle = 'rgba(240,240,230,.85)'; g.lineWidth = .12; g.beginPath(); for (const l of B.cizgi) { g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); } g.stroke();
    const h = B.hedef; g.save(); g.translate(h.x, h.y); g.rotate(h.th); g.strokeStyle = '#6fdc7a'; g.lineWidth = .08; g.setLineDash([.3, .2]); g.strokeRect(-h.hl, -h.hw, 2 * h.hl, 2 * h.hw); g.setLineDash([]); g.beginPath(); g.moveTo(h.hl - .9, -.4); g.lineTo(h.hl - .4, 0); g.lineTo(h.hl - .9, .4); g.stroke(); g.restore();
    for (const o of B.engel) { g.save(); if (o.tip === 'araba') { g.translate(o.ox, o.oy); g.rotate(o.a); driftArabaCiz(g, { c: o.c }, o.sek, 0, false); } else { g.translate(o.x, o.y); g.rotate(o.a); g.fillStyle = o.tip === 'duvar' ? '#7a6a58' : o.tip === 'bordur' ? '#9a9ca3' : o.tip === 'kamyonet' ? '#8a5a3a' : o.tip === 'lastik' ? '#17181d' : o.tip === 'koni' ? '#ff8a2a' : '#c23a2a'; g.beginPath(); g.roundRect(-o.hx, -o.hy, 2 * o.hx, 2 * o.hy, o.r); g.fill(); } g.restore(); }
    if (iz && iz.length) { g.strokeStyle = 'rgba(255,210,74,.9)'; g.lineWidth = .06; g.beginPath(); iz.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke();
      g.globalAlpha = .28; for (let i = 0; i < iz.length - 1; i += 30) { const p = iz[i]; g.save(); g.translate(p[0], p[1]); g.rotate(p[2]); driftArabaCiz(g, look, s, p[3], false); g.restore(); } g.globalAlpha = 1;
      const p = iz[iz.length - 1]; g.save(); g.translate(p[0], p[1]); g.rotate(p[2]); driftArabaCiz(g, look, s, p[3], false); g.restore(); }
    else { g.save(); g.translate(B.bas.x, B.bas.y); g.rotate(B.bas.th); driftArabaCiz(g, look, s, 0, false); g.restore(); }
    g.fillStyle = '#ffd24a'; g.beginPath(); g.arc(B.kam.x, B.kam.y, .15, 0, 7); g.fill();
    g.restore();
  }
  // Kamera (TASARIM.md 6.2): hedefe demirli tek ölçek. Döner: { cx, cy, s (hedef ölçek px/m), sMin, sMax }
  function kamera(B, s, c, w, h, dok) {
    const k = B.kam, UST = 54, ALT = dok ? 6 : 16, cy = h - ALT - (B.no === 2 ? (dok ? 107 : 54) : 0), dar = dok && B.no !== 2, colL = dar ? 210 : 16, colR = dar ? w - 190 : w - 16, cx = (colL + colR) / 2;
    const co = Math.cos(c.th), si = Math.sin(c.th); let dx = 0, ust = 1e9;
    for (const [u, v] of [[s.x0, -s.hw], [s.x1, -s.hw], [s.x1, s.hw], [s.x0, s.hw]]) { const X = c.x + co * u - si * v, Y = c.y + si * u + co * v; dx = Math.max(dx, Math.abs(X - k.x)); ust = Math.min(ust, Y); }
    const yari = Math.min(cx, w - cx), sMin = (yari - 4) / 14.6, sMax = Math.min(60 * Math.max(1, h / 700), (colR - colL) / 2 / k.hw, (cy - UST) / k.up);
    return { cx, cy, s: clamp(Math.min((yari - 16) / (dx + .8), (cy - UST) / (k.y - ust + .8)), sMin, sMax), sMin, sMax };
  }
  function dunya(g, B) { // sabit dünya, dünya koordinatında (denetim çizimi)
    g.fillStyle = '#3b3f4a'; g.fillRect(-1.2, -2.2, 30.4, 16.4);
    for (const o of B.engel) if (o.tip !== 'araba') { g.fillStyle = o.tip === 'duvar' ? '#5b4f44' : o.tip === 'bordur' ? '#8a8c93' : o.tip === 'kamyonet' ? '#8a5a3a' : o.tip === 'lastik' ? '#17181d' : o.tip === 'koni' ? '#ff8a2a' : '#c23a2a'; g.beginPath(); g.roundRect(o.x - o.hx, o.y - o.hy, 2 * o.hx, 2 * o.hy, o.r); g.fill(); }
    g.strokeStyle = 'rgba(240,240,230,.85)'; g.lineWidth = .12; g.beginPath(); for (const l of B.cizgi) { g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); } g.stroke();
    for (const o of B.engel) if (o.tip === 'araba') { g.save(); g.translate(o.ox, o.oy); g.rotate(o.a); driftArabaCiz(g, { c: o.c }, o.sek, 0, false); g.restore(); }
    const h = B.hedef; g.save(); g.translate(h.x, h.y); g.rotate(h.th); g.strokeStyle = '#6fdc7a'; g.lineWidth = .07; g.setLineDash([.3, .2]); g.strokeRect(-h.hl, -h.hw, 2 * h.hl, 2 * h.hw); g.setLineDash([]); g.restore();
  }

  /* ================= MODLAR ================= */
  const mod = q.get('mod') || 'olc', rakip = PARKCI[clamp(sayi('rakip', 1), 0, 2)];
  try {
    if (mod === 'sinama') {
      const s = sekOf('broadway'), bosB = { engel: [], hedef: { x: 0, y: 0, th: 0, hl: 1, hw: 1 } }, yeni = () => Object.assign(yeniAraba({ bas: { x: 0, y: 0, th: 0 } }));
      const sur = (c, n, dt, B = bosB) => { for (let i = 0; i < n; i++) adim(c, s, dt, B); };
      // pedal dokunuşları (klavye): kaç cm gider
      const dokun = [.1, .2, .3, .5].map(sn => { const c = yeni(); c.tus.ileri = 1; sur(c, Math.round(sn * 240), 1 / 240); c.tus.ileri = 0; sur(c, 480, 1 / 240); return { basmaSn: sn, yolCm: r2(c.yol * 100) }; });
      const dokunGeri = [.1, .2, .3, .5].map(sn => { const c = yeni(); c.tus.geri = 1; sur(c, Math.round((sn + PRK.VBEK) * 240), 1 / 240); c.tus.geri = 0; sur(c, 480, 1 / 240); return { basmaSn: sn, yolCm: r2(c.yol * 100) }; });
      // kolun yarısı: hedef hız; son hızlar ve süreleri
      const hizlar = {}; { const c = yeni(); c.gir.kol = 1; let k = 0; while (c.v < PRK.VF - 1e-6 && k++ < 2000) sur(c, 1, 1 / 240); hizlar.ileriSon = r2(c.v); hizlar.ileriSonSn = r2(k / 240);
        const d = yeni(); d.gir.kol = -1; k = 0; while (d.v > -PRK.VR + 1e-6 && k++ < 2000) sur(d, 1, 1 / 240); hizlar.geriSon = r2(d.v); hizlar.geriSonSn = r2(k / 240);
        const e = yeni(); e.gir.kol = .5; sur(e, 960, 1 / 240); hizlar.yarimKolIleri = r2(e.v); const f = yeni(); f.gir.kol = -.5; sur(f, 960, 1 / 240); hizlar.yarimKolGeri = r2(f.v); }
      const durma = [[2, 1], [3.5, 1], [-2, -1]].map(([v, yon]) => { const a = yeni(); a.v = v; a.vites = yon; a.basladi = true; sur(a, 960, 1 / 240); const b = yeni(); b.v = v; b.vites = yon; b.gir.el = true; sur(b, 960, 1 / 240); return { hiz: v, birakincaM: r2(a.yol), elFreniM: r2(b.yol) }; });
      // direksiyon: klavyeyle ve kolla tam kilit süresi, bırakınca ortaya dönme
      const dir = {}; { const c = yeni(); c.tus.sag = 1; let k = 0; while (c.st < 1 - 1e-9 && k++ < 2000) sur(c, 1, 1 / 240); dir.klavyeKilitSn = r2(k / 240); c.tus.sag = 0; k = 0; while (c.st > 1e-9 && k++ < 2000) sur(c, 1, 1 / 240); dir.klavyeOrtaSn = r2(k / 240);
        const d = yeni(); d.gir.dir = 1; k = 0; while (d.st < 1 - 1e-9 && k++ < 2000) sur(d, 1, 1 / 240); dir.kolKilitSn = r2(k / 240); }
      // kılavuz çizgisi doğru mu: tam kilitte 4 m geri, arka köşe çizginin ucuna göre kaç cm sapar
      const kilavuz = [1 / 240, .05 / 4].map(dt => { const c = yeni(); c.st = 1; c.kdir = 1; c.tus.sag = 1; c.vites = -1; c.v = -1; c.basladi = true; c.tus.geri = 1; const t0 = s.tek[0], kap = Math.tan(PRK.DMAX) / s.L, ax = t0, ay = 0, yol0 = 0;
        const hedefNokta = d => { const th = kap * d, x = ax + Math.sin(th) / kap, y = ay - (Math.cos(th) - 1) / kap, px = s.x0 - t0, py = s.hw + .1; return [x + Math.cos(th) * px - Math.sin(th) * py, y + Math.sin(th) * px + Math.cos(th) * py]; };
        let k = 0; while (c.yol < 4 && k++ < 20000) adim(c, s, dt, bosB);
        const h = hedefNokta(-c.yol), px = s.x0, py = s.hw + .1, gx = c.x + Math.cos(c.th) * px - Math.sin(c.th) * py, gy = c.y + Math.sin(c.th) * px + Math.cos(c.th) * py;
        return { dt: r3(dt), yol: r3(c.yol), sapmaCm: r2(Math.hypot(gx - h[0], gy - h[1]) * 100), donusDerece: r2(c.th / D2R), beklenenDerece: r2(-c.yol * kap / D2R) }; });
      // duvara son hızla: bölüm 1'de doğuya, x = 28 duvarı
      const carp = [1 / 240, .05 / 4].map(dt => { const B = bolumB(1, rakip), c = yeniAraba(B); c.x = 18; c.tus.ileri = 1; let k = 0; while (c.temas === 0 && k++ < 9000) adim(c, s, dt, B); const bos = 28 - (c.x + s.x1); for (let i = 0; i < Math.round(3 / dt); i++) adim(c, s, dt, B);
        return { dt: r3(dt), kalanBoslukCm: r2(bos * 100), temas: c.temas, ceza: c.ceza, olay: c.olay, ucSaniyeSonraTemas: c.temas }; });
      // yavaş sürtme: 0,5 m/sn ile duvara
      const surt = (() => { const B = bolumB(1, rakip), c = yeniAraba(B); c.x = 28 - s.x1 - .3; c.gir.kol = .33; let k = 0; while (c.temas === 0 && k++ < 9000) adim(c, s, 1 / 240, B); return { hiz: c.olay[0] && c.olay[0].hiz, ceza: c.ceza }; })();
      // puan: belli pozlar (bölüm 1, Renault)
      const B1 = bolumB(1, rakip), poz = (yan, da, boy) => { const h = B1.hedef, th = h.th + da * D2R, bx = h.x + boy * Math.cos(h.th) - yan * Math.sin(h.th), by = h.y + boy * Math.sin(h.th) + yan * Math.cos(h.th); return { x: bx - s.cx * Math.cos(th), y: by - s.cx * Math.sin(th), th }; };
      const puanOrnek = [[0, 0, 0, 20, 0], [.03, 1, .05, 20, 0], [.07, 1.5, .09, 20, 0], [.07, 1.5, .09, 30, 0], [.05, 1.2, .07, 30, 0], [.12, 2.5, .15, 22, 0], [.12, 2.5, .15, 40, 0], [.2, 4, .3, 40, 0], [0, 0, 0, 20, 5], [0, 0, 0, 20, 25], [.1, 180, 0, 20, 0], [.45, 0, 0, 20, 0], [0, 0, 1.5, 20, 0], [0, 0, 3.2, 20, 0], [0, 0, -.3, 20, 0]].map(([yan, da, boy, t, ceza]) => { const o = olcum(B1, s, poz(yan, da, boy)), h = puanHesap(o, t, 20, ceza); return { yanCm: yan * 100, aci: da, boyCm: boy * 100, sure: t, ceza, ic: r3(o.ic), puan: h.puan, p: h.p, ters: h.ters }; });
      // başlangıç ve hedef pozlarında açıklık ve sensör
      const acik = [1, 2, 3].map(no => { const B = bolumB(no, rakip), c = yeniAraba(B), h = B.hedef, hp = { x: h.x - s.cx * Math.cos(h.th), y: h.y - s.cx * Math.sin(h.th), th: h.th }; return { no, baslangicAciklik: r3(aciklik(s, c.x, c.y, c.th, B.engel, 30).d), hedefAciklik: r3(aciklik(s, hp.x, hp.y, hp.th, B.engel, 30).d), hedefSensor: sensor(s, hp.x, hp.y, hp.th, B.engel).map(r2), hedefSensorYonsuz: sensor(s, hp.x, hp.y, hp.th, B.engel, false).map(r2), hedefIc: r3(olcum(B, s, hp).ic) }; });
      const acikBuyuk = ['lambo', 'merco', 'g63'].map(mk => { const sb = sekOf(mk); return { mk, en: r2(sb.hw * 2), boy: r2(sb.hl * 2), hedef: [1, 2, 3].map(no => { const B = bolumB(no, rakip), h = B.hedef, hp = { x: h.x - sb.cx * Math.cos(h.th), y: h.y - sb.cx * Math.sin(h.th), th: h.th }; return r3(aciklik(sb, hp.x, hp.y, hp.th, B.engel, 30).d); }) }; });
      T.bitir({ dokun, dokunGeri, hizlar, durma, dir, kilavuz, carp, surt, puanOrnek, acik, acikBuyuk, R: r3(s.R), L: r3(s.L) }); return;
    }
    if (mod === 'ciz') {
      const m = q.get('m') || 'broadway', bk = q.get('b') || 'usta', seed = sayi('seed', 1), s = sekOf(m), ol = 40, cv = document.createElement('canvas'); cv.width = 30 * ol; cv.height = (15.5 * ol + 10) * 3;
      const g = cv.getContext('2d'), son = [];
      [1, 2, 3].forEach((no, i) => { const iz = [], r = q.get('bos') ? null : kos(no, s, BECERI[bk], seed + i * 101, rakip, iz), B = r ? r.B : bolumB(no, rakip); g.save(); g.translate(0, i * (15.5 * ol + 10)); ciz(g, B, s, iz, { c: '#e4432f' }, ol); g.restore();
        if (r) son.push({ bolum: no, puan: r.puan, t: r2(r.t), yan: r3(r.o.yan), boy: r3(r.o.boy), da: r2(r.o.da), ic: r3(r.o.ic), temas: r.temas, bitis: r.bitis, minAcik: r3(r.minAcik), olay: r.olay, p: r.p }); });
      await T.tuval(cv, q.get('cikis') || `park-b-ciz-${m}-${bk}`);
      T.bitir({ m, bk, son }); return;
    }
    if (mod === 'kam') { // kamera kuralı: usta sürüşü boyunca ölçek ve görünürlük; telefon (812x375) ve PC (1100x700) için kareler
      const s = sekOf(q.get('m') || 'broadway'), bk = q.get('b') || 'usta', rapor = {};
      for (const [ad, w, h, dok] of [['tel', 812, 375, true], ['pc', 1100, 700, false]]) {
        const cv = document.createElement('canvas'); cv.width = w * 3; cv.height = h * 3; const g = cv.getContext('2d'); rapor[ad] = [];
        [1, 2, 3].forEach((no, j) => { const B0 = bolumB(no, rakip), c0 = yeniAraba(B0); let k0 = kamera(B0, s, c0, w, h, dok), sc = k0.sMax, enAz = 1e9, enCok = 0, tasma = -1e9, geriK = -1; const kareler = [];
          for (let i = 0; i < 72; i++) sc += (kamera(B0, s, c0, w, h, dok).s - sc) * (1 - Math.exp(-(1 / 60) / .45));
          const bas = sc; kareler.push({ x: c0.x, y: c0.y, th: c0.th, st: 0, sc, k: k0 });
          const r = kos(no, s, BECERI[bk], 1000 * no + 1, rakip, null, (c, B, k) => { const km = kamera(B, s, c, w, h, dok); sc += (km.s - sc) * (1 - Math.exp(-(1 / 60) / .45)); enAz = Math.min(enAz, sc); enCok = Math.max(enCok, sc);
            const co = Math.cos(c.th), si = Math.sin(c.th); for (const [u, v] of [[s.x0, -s.hw], [s.x1, -s.hw], [s.x1, s.hw], [s.x0, s.hw]]) { const X = km.cx + (c.x + co * u - si * v - B.kam.x) * sc, Y = km.cy + (c.y + si * u + co * v - B.kam.y) * sc; tasma = Math.max(tasma, 8 - X, X - (w - 8), 54 - Y, Y - (h - 2)); }
            if (c.vites < 0 && geriK < 0) geriK = k; if (geriK >= 0 && k === geriK + 110) kareler.push({ x: c.x, y: c.y, th: c.th, st: c.st, sc, k: km });
            kareler.son = { x: c.x, y: c.y, th: c.th, st: c.st, sc, k: km }; });
          kareler.push(kareler.son);
          rapor[ad].push({ bolum: no, sMin: r2(k0.sMin), sMax: r2(k0.sMax), baslangic: r2(bas), enAz: r2(enAz), enCok: r2(enCok), son: r2(sc), enKotuTasmaPx: r2(tasma), puan: r.puan });
          kareler.slice(0, 3).forEach((p, i) => { g.save(); g.translate(i * w, j * h); g.beginPath(); g.rect(0, 0, w, h); g.clip(); g.fillStyle = '#12141b'; g.fillRect(0, 0, w, h);
            g.save(); g.translate(p.k.cx, p.k.cy); g.scale(p.sc, p.sc); g.translate(-B0.kam.x, -B0.kam.y); dunya(g, B0); g.translate(p.x, p.y); g.rotate(p.th); driftArabaCiz(g, { c: '#e4432f' }, s, p.st * PRK.DMAX / .5, false); g.restore();
            g.fillStyle = 'rgba(15,20,40,.55)'; g.fillRect(0, 0, w, 46); g.fillStyle = 'rgba(255,255,255,.22)';
            if (dok) { g.fillRect(22, h - 98, 176, 64); g.fillRect(w - 90, h - 194, 64, 160); g.fillRect(w - 178, h - 106, 72, 72); }
            g.strokeStyle = '#fff'; g.lineWidth = 1; g.strokeRect(.5, .5, w - 1, h - 1); g.fillStyle = '#fff'; g.font = '700 13px Arial'; g.fillText(`${ad} bolum ${no} kare ${i + 1}  olcek ${r2(p.sc)} px/m`, 10, 30); g.restore(); });
        });
        await T.tuval(cv, `park-b-kam-${ad}`);
      }
      T.bitir(rapor); return;
    }
    if (mod === 'sens') { // usta sürüşü boyunca sensör: gidiş yönündeki en yakın mesafe (yönlü / yönsüz), yarım saniyede bir
      const s = sekOf(q.get('m') || 'broadway'), out = {};
      [1, 2, 3].forEach(no => { const sat = []; kos(no, s, BECERI[q.get('b') || 'usta'], 1000 * no + 1, rakip, null, (c, B, k) => { if (k % 30) return; const a = sensor(s, c.x, c.y, c.th, B.engel), b = sensor(s, c.x, c.y, c.th, B.engel, false), g = c.vites < 0 ? 0 : 3; sat.push(`${r2(c.t)}sn v${r2(c.v)} ${c.vites < 0 ? 'R' : 'D'} yonlu[${a.slice(g, g + 3).map(r2).join(' ')}] yonsuz[${b.slice(g, g + 3).map(r2).join(' ')}]`); }); out['bolum' + no] = sat; });
      T.bitir(out); return;
    }
    if (mod === 'oyun' || mod === 'kural') { // GERÇEK OYUN (sahte=1: bu dosyadaki sahte oyun). oyun: botlar klavye olaylarıyla sürer. kural: kesin sayılı girdi sınamaları. prk alanları TASARIM.md'deki adlarla olmalı.
      T.rafDurdur();
      const m = q.get('m') || 'broadway', bks = (q.get('b') || 'usta').split(','), n = sayi('n', 1), s = sekOf(m), idx = clamp(sayi('rakip', 1), 0, 2), sahte = q.get('sahte') === '1';
      let yakala = null, cagri = 0, P = null; const eski = turSonuc; turSonuc = (...a) => { yakala = a; cagri++; };
      // --- sahte oyun: TASARIM.md'deki fazlar + başvuru modeli (gerçek park.js yokken bu sınama düzeneğini dener) ---
      const KOD = { ArrowLeft: 'sol', KeyA: 'sol', ArrowRight: 'sag', KeyD: 'sag', ArrowUp: 'ileri', KeyW: 'ileri', ArrowDown: 'geri', KeyS: 'geri', Space: 'el', Enter: 'el' };
      const sKur = no => { P.bolum = no; P.B = bolumB(no, P.r); Object.assign(P, yeniAraba(P.B)); P.faz = 'giris'; P.ft = 0; };
      const sBitir = () => { const p = P; P = null; while (p.sonuc.length < 3) p.sonuc.push(0); turSonuc('park', p.idx, p.r, p.car, p.sonuc.reduce((a, b) => a + b, 0), p.sonuc, { ozet: '', ipucu: '' }); };
      const sIleri = () => { if (P.bolum < 3) sKur(P.bolum + 1); else sBitir(); };
      const sTus = e => { if (!P) return; const a = e.type === 'keydown'; if (e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); if (a) { if (P.cik > 0) sBitir(); else P.cik = 2.5; } return; }
        const k = KOD[e.code]; if (!k) return; e.preventDefault(); e.stopImmediatePropagation(); if (P.faz === 'kart') { if (a && k === 'el' && P.ft >= .8) sIleri(); return; } P.tus[k] = a ? 1 : 0; };
      const sAdim = dt => { P.ft += dt; P.cik = Math.max(0, (P.cik || 0) - dt); if (P.faz === 'giris') { if (P.ft >= 1.2) { P.faz = 'surus'; P.ft = 0; } } else if (P.faz === 'surus') { adim(P, P.sek, dt, P.B); if (P.bitis) { P.olc = olcum(P.B, P.sek, P); P.pu = puanHesap(P.olc, P.t, P.B.par, P.ceza); P.sonuc.push(P.pu.puan); P.faz = 'kart'; P.ft = 0; } } };
      const sBaslat = (i, r, car) => { P = { idx: i, r, car, sek: sekOf(car.m), sonuc: [], son: 0, durdu: false }; sKur(1); };
      const sKare = now => { if (!P) return; const dt = clamp((now - (P.son || now)) / 1000, 0, .05); P.son = now; for (let i = 0; i < 4 && P; i++) sAdim(dt / 4); };
      if (sahte) { addEventListener('keydown', sTus, true); addEventListener('keyup', sTus, true); }
      // --- düzenek ---
      // adim=1: gerçek oyunda parkKare yerine doğrudan parkAdim(1/240) x 4 çağrılır (çizim yok, çok hızlı; 16 koşuluk istatistik için)
      const adimMod = q.get('adim') === '1', dogrudan = () => { for (let i = 0; i < 4 && prk; i++) parkAdim(1 / 240); };
      const D = () => (sahte ? P : prk), baslat = sahte ? sBaslat : parkBaslat, kareFn = sahte ? sKare : adimMod ? dogrudan : parkKare, enter = () => { T.tus('Enter'); T.tus('Enter', false); };
      const TUS = { sol: 'ArrowLeft', sag: 'ArrowRight', ileri: 'ArrowUp', geri: 'ArrowDown', el: 'Space' }, basili = {}, bas = (k, v) => { if (!!basili[k] !== !!v) { basili[k] = !!v; T.tus(TUS[k], !!v); } };
      const kapat = () => { for (const a in TUS) bas(a, false); turSonuc = eski; if (sahte) { removeEventListener('keydown', sTus, true); removeEventListener('keyup', sTus, true); } };
      const kartGec = () => { const p = D(); if (!p) return; const no = p.bolum; let k = 0; while (D() && D().faz === 'kart' && D().bolum === no && k++ < 600) { if (k > 60 && k % 20 === 0) enter(); T.kare(kareFn, 1); } };
      if (mod === 'kural') { // kesin sayılı girdi sınamaları (Renault 9 için beklenenler TASARIM.md bölüm 9'da)
        const out = {}, kareler = nn => { for (let i = 0; i < nn && D(); i++) T.kare(kareFn, 1); }, surusBekle = () => { let k = 0; while (D() && D().faz !== 'surus' && k++ < 600) { if (D().durdu) enter(); T.kare(kareFn, 1); } };
        const tut = (k, nn) => { bas(k, true); kareler(nn); bas(k, false); }, cm = v => r2(v * 100);
        baslat(idx, PARKCI[idx], T.araba(m)); surusBekle();
        // 1) dokunuşlar: 6, 12, 18, 30 kare ileri; 24 kare geri (ilk 0,2 sn vites beklemesi)
        out.dokunusCm = [6, 12, 18, 30].map(nn => { const x0 = D().x; tut('ileri', nn); kareler(90); return cm(D().x - x0); });
        { const x0 = D().x; tut('geri', 24); kareler(90); out.geriDokunusCm = cm(D().x - x0); out.vites = D().vites; }
        // 2) duvar: gazı bırakma (9 sn)
        bas('ileri', true); kareler(540); { const p = D(); out.duvar = { temas: p.temas, ceza: p.ceza, v: r3(p.v), burunBoslukCm: cm(28 - (p.x + s.x1)) }; } bas('ileri', false); kareler(30);
        // 3) kutunun dışında el freni: park olmaz
        tut('el', 5); kareler(5); out.disaridaPark = { faz: D().faz, hazir: !!D().hazir };
        // 4) dönüş yarıçapı: dururken tam sağa kır, 1 sn geri bas
        { bas('sag', true); kareler(40); const p = D(), t0 = s.tek[0], a0 = [p.x + t0 * Math.cos(p.th), p.y + t0 * Math.sin(p.th)], th0 = p.th; out.stKilit = r3(p.st); bas('geri', true); kareler(60); bas('geri', false); kareler(60);
          const a1 = [p.x + t0 * Math.cos(p.th), p.y + t0 * Math.sin(p.th)], dth = wrap(p.th - th0); out.donus = { derece: r2(dth / D2R), yaricap: r3(Math.hypot(a1[0] - a0[0], a1[1] - a0[1]) / (2 * Math.sin(Math.abs(dth) / 2))), beklenenYaricap: r3(s.R), temas: p.temas }; bas('sag', false); kareler(30); }
        // 5) süre: 90 sn dolunca kart
        { let k = 0; while (D() && D().faz === 'surus' && k++ < 95 * 60) T.kare(kareFn, 1); const p = D(); out.sure = p && { faz: p.faz, bitis: p.bitis, puan: p.sonuc[0], t: r2(p.t) }; }
        // 6) çıkış: Esc iki kez
        kareler(60); T.tus('Escape'); T.tus('Escape', false); kareler(10); out.cikisIlkBasista = D() === null ? 'BİTTİ (olmamalı)' : 'sürüyor'; T.tus('Escape'); T.tus('Escape', false); kareler(10);
        out.cikis = { bitti: D() === null, cagri, puan: yakala && yakala[4], sonuc: yakala && yakala[5] };
        // 7) ışınlama: kesin puanlar, park kuralı, kart akışı, tek turSonuc
        if (D() === null) { yakala = null; cagri = 0; baslat(idx, PARKCI[idx], T.araba(m)); out.isinlama = [];
          const poz = (B, yan, da, boy) => { const h = B.hedef, th = h.th + da * D2R, bx = h.x + boy * Math.cos(h.th) - yan * Math.sin(h.th), by = h.y + boy * Math.sin(h.th) + yan * Math.cos(h.th); return { x: bx - s.cx * Math.cos(th), y: by - s.cx * Math.sin(th), th }; };
          for (const [yan, da, boy] of [[0, 0, 0], [.07, 1.5, .09], [0, 180, 0]]) { surusBekle(); const p = D(); if (!p) break; Object.assign(p, poz(p.B, yan, da, boy), { v: 0 });
            bas('el', true); bas('ileri', true); kareler(2); bas('ileri', false); bas('el', false); kareler(20); const hz = !!p.hazir; tut('el', 3); kareler(2);
            out.isinlama.push({ yan, da, boy, hazir: hz, faz: p.faz, bitis: p.bitis, puan: p.sonuc[p.sonuc.length - 1], p: p.pu && p.pu.p }); kartGec(); }
          out.bitis = { bitti: D() === null, cagri, puan: yakala && yakala[4], sonuc: yakala && yakala[5], ek: yakala && yakala[6] && Object.keys(yakala[6]), prkKaldi: !sahte && !!document.getElementById('prk') }; }
        kapat(); T.bitir({ m, sahte, out }); return;
      }
      const kosular = [], ozetle = {}, dur = q.get('dur') || ''; // dur=1s|2s|3s: o bölümde geri manevranın ortasında dur; dur=1k|2k|3k: o bölümün kartında dur (ekran görüntüsü için, oyun açık kalır)
      for (const bk of bks) { const top = [];
        for (let i = 0; i < n; i++) {
          yakala = null; cagri = 0; baslat(idx, PARKCI[idx], T.araba(m)); const kayit = [];
          for (let no = 1; no <= 3 && D(); no++) {
            const sur = botSurucu(no, s, BECERI[bk], 1000 * no + i * 7 + 1); let k = 0, geriK = -1;
            while (D() && D().faz !== 'surus' && k++ < 600) { if (D().durdu) enter(); T.kare(kareFn, 1); }
            k = 0; while (D() && D().faz === 'surus' && k++ < 100 * 60) { if (D().durdu) { enter(); T.kare(kareFn, 1); continue; } const t = sur(D()); for (const a in TUS) bas(a, t[a]); T.kare(kareFn, 1);
              if (D() && D().vites < 0 && geriK < 0) geriK = k; if (dur === no + 's' && geriK >= 0 && k === geriK + 110) { T.bitir({ dur, bk, faz: D().faz, not: 'oyun açık bırakıldı: ekran görüntüsü sürüş anını gösterir' }); return; } }
            for (const a in TUS) bas(a, false);
            const p = D(); if (!p) break;
            if (dur === no + 'k') { for (let j = 0; j < 55 && D(); j++) T.kare(kareFn, 1); T.bitir({ dur, bk, faz: D() && D().faz, puan: p.sonuc[no - 1], not: 'oyun açık bırakıldı: ekran görüntüsü kartı gösterir' }); return; }
            kayit.push(`${p.sonuc[no - 1]}(${p.olc ? `${r2(p.olc.yan)}m ${r2(p.olc.da)}° ${r2(p.olc.boy)}m ` : ''}${r2(p.t)}sn T${p.temas} ${p.bitis} faz:${p.faz})`);
            kartGec();
          }
          const kaldi = D() !== null; kosular.push(`${bk}#${i}: ${yakala ? yakala[4] : 'turSonuc YOK'} [${yakala ? yakala[5].join('+') : ''}]${kaldi ? ' OYUN BİTMEDİ' : ''}${cagri !== 1 ? ' CAGRI=' + cagri : ''}${!sahte && document.getElementById('prk') ? ' #prk KALDI' : ''} | ${kayit.join(' | ')}`);
          if (yakala) top.push(yakala[4]); if (kaldi) break;
        }
        const sirali = top.slice().sort((a, b) => a - b); ozetle[bk] = { n: top.length, ort: top.length ? r2(top.reduce((a, b) => a + b, 0) / top.length) : null, min: sirali[0], max: sirali[sirali.length - 1], gec150: top.filter(x => x >= 150).length, gec210: top.filter(x => x >= 210).length, gec255: top.filter(x => x >= 255).length };
      }
      kapat();
      T.bitir({ m, sahte, ozet: ozetle, kosular, sonEk: yakala && yakala[6] }); return;
    }
    // olc: her model x beceri x tohum için üç bölüm (başvuru modeli)
    const ms = (q.get('m') || 'broadway').split(','), n = sayi('n', 8), bks = (q.get('b') || 'usta,orta,acemi').split(','), sonuc = {}, ayrinti = q.get('ayrinti');
    for (const m of ms) { const s = sekOf(m); sonuc[m] = {};
      for (const bk of bks) { const top = [], bol = [[], [], []], sure = [[], [], []], tem = [0, 0, 0], yan = [[], [], []], da = [[], [], []], boy = [[], [], []], acik = [9, 9, 9], yarim = [0, 0, 0], zaman = [0, 0, 0], satir = [];
        for (let i = 0; i < n; i++) { let t = 0; const sat = []; [1, 2, 3].forEach((no, j) => { const r = kos(no, s, BECERI[bk], 1000 * (j + 1) + i * 7 + 1, rakip); t += r.puan; bol[j].push(r.puan); sure[j].push(r.t); tem[j] += r.temas; yan[j].push(Math.abs(r.o.yan)); da[j].push(Math.abs(r.o.da)); boy[j].push(Math.abs(r.o.boy)); acik[j] = Math.min(acik[j], r.minAcik); if (!r.tam) yarim[j]++; if (r.bitis !== 'park') zaman[j]++; sat.push(`${r.puan}(${r2(r.o.yan)}m ${r2(r.o.da)}° ${r2(r.o.boy)}m ${r2(r.t)}sn T${r.temas}${r.tam ? '' : ' YARIM'} ${r.bitis})`); }); top.push(t); satir.push(t + ': ' + sat.join(' | ')); }
        const ort = a => r2(a.reduce((x, y) => x + y, 0) / a.length), sirali = top.slice().sort((a, b) => a - b);
        sonuc[m][bk] = { toplamOrt: ort(top), toplamMin: sirali[0], toplamMedyan: sirali[Math.floor(n / 2)], toplamMax: sirali[n - 1], gec150: top.filter(x => x >= 150).length, gec210: top.filter(x => x >= 210).length, gec255: top.filter(x => x >= 255).length, n,
          bolumOrt: bol.map(ort), bolumMin: bol.map(a => Math.min(...a)), sureOrt: sure.map(ort), temasToplam: tem, yanOrt: yan.map(ort), aciOrt: da.map(ort), boyOrt: boy.map(ort), enDarAcik: acik.map(r3), yarim, parksiz: zaman };
        if (ayrinti) sonuc[m][bk].satir = satir;
      } }
    T.bitir({ sonuc });
  } catch (e) { T.bitir({ hata: String(e && e.stack || e) }); }
})();
