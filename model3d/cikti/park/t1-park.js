// t1-park.js — PARK tasarım prototipi (T1 merceği: araç modeli, çarpışma, bölümler, puanlama). Oyun dosyalarına dokunmaz.
// Kendi küçük benzetimini kurar, botlarla manevraları gerçekten yaptırır ve puanları ölçer.
// Kullanım (-Ek):  mod=geo | mod=sinama | mod=ciz&m=broadway&b=usta&seed=1 | mod=olc&m=broadway,bugatti&n=10
(async () => {
  const PI = Math.PI, D2R = PI / 180, q = T.q;
  const sayi = (k, v) => (q.get(k) !== null && q.get(k) !== '' ? +q.get(k) : v);
  const wrap = a => { a = (a + PI) % (2 * PI); if (a < 0) a += 2 * PI; return a - PI; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000;

  /* ================= SABİTLER (tasarımın önerdiği değerler) ================= */
  const PRK = {
    K: 2.1, DMAX: sayi('dmax', 35) * D2R,            // ön teker en çok kaç derece döner
    ST_HIZ: sayi('sth', 2.2), ST_GERI: sayi('stg', 3.0), // direksiyon: saniyede ne kadar açılır / toplanır (1 = tam kilit)
    VF: sayi('vf', 3.5), VR: sayi('vr', 2.0),         // en yüksek hız ileri / geri (m/sn)
    AF: sayi('af', 2.2), AR: sayi('ar', 2.2),         // ivme ileri / geri
    BR: 7, CO: sayi('co', 3.0), VBEK: .2, RC: .3,     // fren, pedalı bırakınca yavaşlama, vites değiştirme beklemesi, köşe yuvarlaklığı
  };
  const PUAN = { IC: sayi('pic', 60), ORT: sayi('port', 14), ACI: sayi('paci', 10), DER: sayi('pder', 6), SURE: sayi('psure', 10), TEMAS: sayi('ptemas', 5), CARPMA: sayi('pcarp', 10), TERS: sayi('pters', 15),
    ORT0: sayi('ort0', .03), ORT1: sayi('ort1', .20), ACI0: sayi('aci0', 1), ACI1: sayi('aci1', 4), DER0: sayi('der0', .05), DER1: sayi('der1', .30), SUREK: sayi('surek', 2), US: sayi('us', 3), LIMIT: sayi('limit', 90) };

  /* ================= ARAÇ ÖLÇÜLERİ ================= */
  function sekOf(mk) {
    const m = MODELS[mk], xs = m.body.map(p => p[0]), ys = m.body.map(p => p[1]), top = Math.max(...ys), cati = m.body.filter(p => p[1] > top * .9).map(p => p[0]);
    const x0 = Math.min(...xs) * PRK.K, x1 = Math.max(...xs) * PRK.K, tek = m.wheels.map(w => w * PRK.K), L = tek[1] - tek[0];
    return { mk, x0, x1, hw: m.W * .72, tek, ca: Math.min(...cati) * PRK.K, cb: Math.max(...cati) * PRK.K, L, hl: (x1 - x0) / 2, cx: (x0 + x1) / 2, R: L / Math.tan(PRK.DMAX), br: tek[0] - x0, lf: x1 - tek[0] };
  }

  /* ================= GEOMETRİ: yuvarlak köşeli kutular arası uzaklık ================= */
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
  function polyMesafe(P, Q, EP, EQ) { // d: iki dışbükey şeklin uzaklığı (iç içeyse 0), px/py: P üstündeki en yakın nokta
    if (icinde(P[0][0], P[0][1], Q) || icinde(Q[0][0], Q[0][1], P)) return { d: 0, px: P[0][0], py: P[0][1] };
    for (const e of EP) for (const f of EQ) if (kesisir(e[0], e[1], f[0], f[1])) return { d: 0, px: e[0][0], py: e[0][1] };
    let m = Infinity, px = 0, py = 0;
    for (const p of P) for (const f of EQ) { const r = nokSeg(p[0], p[1], f[0], f[1]); if (r[0] < m) { m = r[0]; px = p[0]; py = p[1]; } }
    for (const p of Q) for (const e of EP) { const r = nokSeg(p[0], p[1], e[0], e[1]); if (r[0] < m) { m = r[0]; px = r[1]; py = r[2]; } }
    return { d: Math.sqrt(m), px, py };
  }
  const hazirla = o => { o.poly = icPoly(o.x, o.y, o.a, o.hx - o.r, o.hy - o.r); o.ek = kenarlar(o.poly); o.cap = Math.hypot(o.hx, o.hy); return o; };
  const kutu = (x0, y0, x1, y1, tip) => hazirla({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, a: 0, hx: (x1 - x0) / 2, hy: (y1 - y0) / 2, r: 0, tip });
  const daire = (x, y, r, tip) => hazirla({ x, y, a: 0, hx: r, hy: r, r, tip });
  const parkli = (mk, x, y, a, c) => { const s = sekOf(mk); return hazirla({ x: x + s.cx * Math.cos(a), y: y + s.cx * Math.sin(a), a, hx: s.hl, hy: s.hw, r: PRK.RC, tip: 'araba', mk, c, ox: x, oy: y, sek: s }); };
  const arabaPoly = (s, x, y, th) => icPoly(x + s.cx * Math.cos(th), y + s.cx * Math.sin(th), th, s.hl - PRK.RC, s.hw - PRK.RC);
  function aciklik(s, x, y, th, engel, menzil) { // en yakın katı engele uzaklık (eksi: iç içe)
    const P = arabaPoly(s, x, y, th), EP = kenarlar(P), ccx = x + s.cx * Math.cos(th), ccy = y + s.cx * Math.sin(th), cap = Math.hypot(s.hl, s.hw);
    let m = Infinity, kim = null, px = 0, py = 0;
    for (const o of engel) {
      if (o.r === 0 && o.a === 0) { if (ccx < o.x - o.hx - cap - menzil || ccx > o.x + o.hx + cap + menzil || ccy < o.y - o.hy - cap - menzil || ccy > o.y + o.hy + cap + menzil) continue; }
      else if (Math.hypot(o.x - ccx, o.y - ccy) > o.cap + cap + menzil) continue;
      const r = polyMesafe(P, o.poly, EP, o.ek), d = r.d - PRK.RC - o.r; if (d < m) { m = d; kim = o; px = r.px; py = r.py; }
    }
    return { d: m, kim, px, py };
  }

  /* ================= ARAÇ MODELİ: tek adım ================= */
  function yeniAraba(B) { return { x: B.bas.x, y: B.bas.y, th: B.bas.th, v: 0, st: 0, vites: 1, bek: 0, tBek: 0, silah: true, temas: 0, ceza: 0, t: 0, minAcik: 9, yol: 0, olay: [], vitesSay: 0 }; }
  function adim(c, s, inp, dt, B) {
    const hedef = (inp.sag ? 1 : 0) - (inp.sol ? 1 : 0), hz = hedef === 0 || c.st * hedef < 0 ? PRK.ST_GERI : PRK.ST_HIZ;
    c.st += clamp(hedef - c.st, -hz * dt, hz * dt);
    c.bek = Math.max(0, c.bek - dt); c.tBek = Math.max(0, c.tBek - dt);
    const yon = inp.fren ? 0 : (inp.gaz ? 1 : 0) - (inp.geri ? 1 : 0);
    if (inp.fren) c.v -= Math.sign(c.v) * Math.min(Math.abs(c.v), PRK.BR * dt);
    else if (yon) {
      if (c.v * yon < -.02) c.v += yon * Math.min(Math.abs(c.v), PRK.BR * dt);             // ters pedal önce fren yapar
      else { if (c.vites !== yon) { c.vites = yon; c.bek = PRK.VBEK; c.v = 0; c.vitesSay++; }  // vites değişir, kısa bekleme
        if (c.bek <= 0) c.v = yon > 0 ? Math.min(PRK.VF, c.v + PRK.AF * dt) : Math.max(-PRK.VR, c.v - PRK.AR * dt); }
    } else c.v -= Math.sign(c.v) * Math.min(Math.abs(c.v), PRK.CO * dt);
    if (!c.v) return;
    const co = Math.cos(c.th), si = Math.sin(c.th), ds = c.v * dt, t0 = s.tek[0];
    const th = c.th + ds / s.L * Math.tan(c.st * PRK.DMAX), nx = c.x + t0 * co + ds * co - t0 * Math.cos(th), ny = c.y + t0 * si + ds * si - t0 * Math.sin(th);
    const a = aciklik(s, nx, ny, th, B.engel, 1.5);
    if (a.d < 0) { // temas: adım atılmaz, araba durur. Ceza bir kere yazılır; araba 6 cm uzaklaşmadan aynı yere yaslanmak yeniden ceza yazmaz
      const hiz = Math.abs(c.v);
      if (hiz >= .1 && c.silah) { c.temas++; c.ceza += hiz < 1 ? PUAN.TEMAS : PUAN.CARPMA; c.silah = false; c.olay.push({ t: r2(c.t), kim: a.kim.tip + (a.kim.mk ? ':' + a.kim.mk : ''), hiz: r2(hiz) }); }
      c.v = 0; return;
    }
    c.x = nx; c.y = ny; c.th = th; c.yol += Math.abs(ds); if (a.d < c.minAcik) c.minAcik = a.d; if (a.d > .06) c.silah = true;
  }

  /* ================= PUANLAMA ================= */
  function kirp(P, hl, hw) { let R = P; for (const [a, b, d] of [[1, 0, hl], [-1, 0, hl], [0, 1, hw], [0, -1, hw]]) { const S = []; for (let i = 0; i < R.length; i++) { const p = R[i], n = R[(i + 1) % R.length], fp = a * p[0] + b * p[1] - d, fn = a * n[0] + b * n[1] - d; if (fp <= 0) S.push(p); if ((fp < 0) !== (fn < 0) && fp !== fn) { const t = fp / (fp - fn); S.push([p[0] + t * (n[0] - p[0]), p[1] + t * (n[1] - p[1])]); } } R = S; if (!R.length) break; } return R; }
  const alan = P => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], n = P[(i + 1) % P.length]; a += p[0] * n[1] - n[0] * p[1]; } return Math.abs(a) / 2; };
  function olcum(B, s, c) {
    const h = B.hedef, co = Math.cos(h.th), si = Math.sin(h.th), cc = Math.cos(c.th), cs = Math.sin(c.th), bx = c.x + s.cx * cc, by = c.y + s.cx * cs;
    const boy = (bx - h.x) * co + (by - h.y) * si, yan = -(bx - h.x) * si + (by - h.y) * co;
    let da = wrap(c.th - h.th), ters = false; if (Math.abs(da) > PI / 2) { ters = true; da = wrap(da + PI); }
    const P = [[-s.hl, -s.hw], [s.hl, -s.hw], [s.hl, s.hw], [-s.hl, s.hw]].map(([u, v]) => { const wx = bx + cc * u - cs * v - h.x, wy = by + cs * u + cc * v - h.y; return [wx * co + wy * si, -wx * si + wy * co]; });
    const ic = alan(kirp(P, h.hl, h.hw)) / (4 * s.hl * s.hw), tasma = Math.max(0, ...P.map(p => Math.max(Math.abs(p[0]) - h.hl, Math.abs(p[1]) - h.hw)));
    return { boy, yan, da: da / D2R, ters, ic, tasma };
  }
  const egri = (e, serbest, sifir) => Math.pow(clamp(1 - (e - serbest) / (sifir - serbest), 0, 1), PUAN.US);
  function puanHesap(B, o, t, ceza, durdu) { // o: olcum sonucu
    const ters = !!(B.hedef.ters && o.ters), gecerli = o.ic >= .6 && durdu && !ters, p = { ic: PUAN.IC * o.ic * o.ic, ort: 0, aci: 0, der: 0, sure: 0 };   // içeride: alan oranının karesi (çizgiye taşmak acıtsın). Ters park: yalnız "içeride" puanı, üstüne ceza
    if (gecerli) { p.ort = PUAN.ORT * egri(Math.abs(o.yan), PUAN.ORT0, PUAN.ORT1); p.aci = PUAN.ACI * egri(Math.abs(o.da), PUAN.ACI0, PUAN.ACI1); p.der = PUAN.DER * egri(Math.abs(o.boy), PUAN.DER0, PUAN.DER1); p.sure = PUAN.SURE * egri(t, B.par, B.par * PUAN.SUREK); }
    return { puan: clamp(Math.round(p.ic + p.ort + p.aci + p.der + p.sure - ceza - (ters && o.ic >= .6 ? PUAN.TERS : 0)), 0, 100), p, gecerli };
  }
  function puanla(B, s, c, bitis) {
    const o = olcum(B, s, c), h = puanHesap(B, o, c.t, c.ceza, bitis === 'sure' || Math.abs(c.v) < .3);   // süre biterse araba olduğu yerde sayılır
    return { puan: h.puan, p: h.p, o, t: c.t, temas: c.temas, ceza: c.ceza, bitis, gecerli: h.gecerli, minAcik: c.minAcik, yol: c.yol, olay: c.olay, vitesSay: c.vitesSay };
  }

  /* ================= BÖLÜMLER (saha 28 x 13 metre, x sağa, y aşağı) ================= */
  const SAHA = { W: 28, H: 13 };
  const kapiYari = sayi('kapi', 2.8) / 2, bosluk = sayi('bosluk', 7.0), koridor = sayi('koridor', 6.0), sokak3 = sayi('sokak3', 5.8);
  function bolum1() { // otopark: iki araba arasına geri geri dik park
    const E = [kutu(0, 0, 28, .3, 'duvar'), kutu(0, 5.8 + koridor, 28, 14, 'bordur'), kutu(-1, 0, 0, 13, 'duvar'), kutu(28, 0, 29, 13, 'duvar')], cz = [];
    for (let k = 0; k <= 10; k++) cz.push([1.75 + 2.5 * k, .8, 1.75 + 2.5 * k, 5.8]);
    [['vosvos', 3.0, 3.2, 1, '#f58a1f'], ['murat', 5.45, 3.35, -1, '#f4efe2'], ['i20', 8.0, 3.3, 0, '#e86a9e'], ['leon', 10.55, 3.25, 1, '#2c3f8f'], ['r12', 13.05, 3.35, 1.5, '#2f7fd6'],
      ['audi', 17.95, 3.25, -1, '#9aa5b1'], ['clio', 20.5, 3.3, 0, '#ffc629'], ['bmw', 23.0, 3.35, 1, '#2a2d34'], ['broadway', 25.5, 3.25, -1, '#6cb644']].forEach(([m, x, y, d, c]) => E.push(parkli(m, x, y, PI / 2 + d * D2R, c)));
    return { no: 1, ad: 'Otopark: geri geri gir', bas: { x: 5.0, y: 8.5, th: 0 }, hedef: { x: 15.5, y: 3.3, th: PI / 2, hl: 2.5, hw: 1.25, ters: true }, engel: E, cizgi: cz, par: sayi('par1', 15), bot: { tip: 'geri90', xb: 15.5, dir: 1, Cy: sayi('cy1', 5.0), yUzak: 5.8 + koridor } };
  }
  function bolum2() { // sokak: kaldırım kenarına paralel park (araba batıya gider, kaldırım sağında)
    const xT = 14, g2 = bosluk / 2, E = [kutu(0, -1, 28, 1.6, 'bordur'), kutu(0, 9.4, 28, 14, 'bordur'), kutu(-1, 0, 0, 13, 'duvar'), kutu(28, 0, 29, 13, 'duvar')];
    const on = sekOf('murat'), ar = sekOf('audi'), v = sekOf('vosvos'), i2 = sekOf('i20');
    const xOn = xT - g2 - on.hl, xAr = xT + g2 + ar.hl;
    E.push(parkli('murat', xOn, 2.75, PI, '#f4efe2'), parkli('audi', xAr, 2.9, PI, '#2a2d34'), parkli('vosvos', xOn - on.hl - .9 - v.hl, 2.8, PI + 1.5 * D2R, '#6cb644'), parkli('i20', xAr + ar.hl + .8 + i2.hl, 2.85, PI - 1 * D2R, '#e4432f'));
    return { no: 2, ad: 'Sokak: paralel park', bas: { x: 23.5, y: 5.6, th: PI }, hedef: { x: xT, y: 2.85, th: PI, hl: 3.25, hw: 1.25, ters: true }, engel: E, cizgi: [[xT - 3.25, 1.6, xT - 3.25, 4.1], [xT + 3.25, 1.6, xT + 3.25, 4.1], [xT - 3.25, 4.1, xT + 3.25, 4.1]], par: sayi('par2', 18),
      bot: { tip: 'paralel', xOn: xT - g2, xArka: xT + g2, ySerit: 3.86 + sayi('yanpay', .75) } };
  }
  function bolum3() { // sanayi sokağı: dar dükkâna sok (araba batıya gider, dükkân sağında)
    const xg = 13, yd = 6.4, E = [kutu(-1, -1, xg - kapiYari, yd, 'duvar'), kutu(xg + kapiYari, -1, 29, yd, 'duvar'), kutu(xg - kapiYari, -1, xg + kapiYari, .8, 'duvar'), kutu(0, yd + sokak3, 28, 14, 'bordur'), kutu(-1, 0, 0, 13, 'duvar'), kutu(28, 0, 29, 13, 'duvar')];
    E.push(kutu(.6, yd + sokak3 - 2.0, 5.0, yd + sokak3, 'kamyonet'), daire(16.6, yd + .4, .35, 'lastik'), daire(17.35, yd + .38, .35, 'lastik'), daire(20.5, yd + sokak3 - .4, .3, 'varil'), daire(21.2, yd + sokak3 - .38, .3, 'varil'), daire(9.2, yd + .36, .3, 'varil'));
    return { no: 3, ad: 'Sanayi: dükkâna sok', bas: { x: 23.5, y: 9.2, th: PI }, hedef: { x: xg, y: 3.6, th: PI / 2, hl: 2.8, hw: kapiYari, ters: false }, engel: E, cizgi: [], par: sayi('par3', 15), bot: { tip: 'geri90', xb: xg, dir: -1, Cy: yd - sayi('cy3', .6), yUzak: yd + sokak3 } };
  }
  const BOLUM = [bolum1, bolum2, bolum3];

  /* ================= BOTLAR (yalnız aç/kapa düğme kullanır: en zor kumanda) ================= */
  function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  // tau: tepki gecikmesi (sn), band: direksiyonda kaba davranma, d: çizgiye oturma mesafesi (m), vF/vR: seçtiği hız, ong: durmayı öngörme payı, sDur: manevraya başlama noktası hatası (±m),
  // sAci: kilit değiştirme açısı hatası (±derece), kap: mesafeyi yanlış kestirme (±oran), yanB/aciB: göz kararı kayması (±m / ±derece), yanOlu/aciOlu: bundan küçük hatayı görmez, düzeltmez (m / derece),
  // sSon: son durma hatası (±m), duzLat/duzAci: gözüne bu kadar bozuk görünürse çıkıp düzeltir, salla: en çok kaç düzeltme hamlesi, arkaPay: arkadaki arabaya bıraktığı pay, dusun: her hamle arasında duraksama (sn)
  const BECERI = {
    usta:  { tau: .10, band: .06, d: .8,  vF: 3.5, vR: 2.0, ong: 1,  sDur: .08, sAci: 1, kap: .03, yanB: .015, aciB: .3, yanOlu: .03, aciOlu: .7,  sSon: .05, duzLat: .08, duzAci: 1.8, salla: 2, arkaPay: .4, dusun: .15, pay: .25, gor: 1 },
    orta:  { tau: .22, band: .14, d: 1.1, vF: 2.8, vR: 1.4, ong: .8, sDur: .30, sAci: 3, kap: .10, yanB: .08,  aciB: 1.5, yanOlu: .22, aciOlu: 5,  sSon: .35, duzLat: .35, duzAci: 7,   salla: 3, arkaPay: .5, dusun: 1.0, pay: .15, gor: .9 },
    acemi: { tau: .38, band: .28, d: 1.6, vF: 1.8, vR: .8,  ong: .8, sDur: .45, sAci: 5, kap: .18, yanB: .20,  aciB: 4.5, yanOlu: .40, aciOlu: 9,  sSon: .55, duzLat: .55, duzAci: 12,  salla: 4, arkaPay: .6, dusun: 2.0, pay: .03, gor: .5 },
  };
  for (const k of Object.keys(BECERI)) for (const a of Object.keys(BECERI[k])) BECERI[k][a] = sayi(k + '_' + a, BECERI[k][a]);
  function botOrtak(B, s, P, rnd) {
    let tut = 0; const o = {}, gorus = 1 + (rnd() * 2 - 1) * P.kap, t0 = s.tek[0];
    o.engel = (ob, st, yon) => { // gidiş yönünde, eldeki direksiyonla az sonra bir şeye değecek mi (göz + park sensörü); gecikmeli gördüğü yerden bakar; pay: ne kadar erken durur
      const v = Math.abs(ob.v), X = ((v * v / (2 * PRK.BR) + v * P.tau) * P.gor + P.pay) * gorus, k = Math.tan(st * PRK.DMAX) / s.L; let x = ob.x, y = ob.y, th = ob.th;   // gor < 1: duruş yolunu eksik kestirir, ara sıra değer
      const d0 = aciklik(s, x, y, th, B.engel, .5).d;                                          // şimdiki açıklık: bir şeyin dibindeyken ondan uzaklaşmak "kapalı" sayılmaz
      for (let i = 0; i < 3; i++) { const ds = yon * X / 3, th2 = th + ds * k; x += t0 * Math.cos(th) + ds * Math.cos(th) - t0 * Math.cos(th2); y += t0 * Math.sin(th) + ds * Math.sin(th) - t0 * Math.sin(th2); th = th2; const d = aciklik(s, x, y, th, B.engel, .5).d; if (d < 0 || (d < .02 && d < d0 - .002)) return true; }
      return false; };
    let kilit = 0, kYon = 0, kSt = 0;                                                         // engeli görünce 1 sn "kapalı" sayar (dur-kalk titremesin)
    o.git = (inp, ob, c, stI, vh, yon) => { // direksiyonu ver; yol kapalıysa dur; önce direksiyon sonra pedal
      o.dir(inp, stI, c.st);
      if (Math.abs(clamp(stI, -1, 1) - c.st) > .45 && Math.abs(c.v) < .05) { kilit = 0; inp.fren = 1; return false; }   // direksiyon yerine gelene kadar bekler (engele de o zaman bakar: kuyruk savrulması direksiyona bağlı)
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
    const dOf = v => P.d + Math.abs(v) * (.45 + P.tau);                                      // hız arttıkça daha ileriye bakar
    o.ileriSt = (e, psi, v = 0) => { const d = dOf(v); return Math.atan(-s.L * (2 / d * psi + e / (d * d))) / PRK.DMAX; };   // çizgide ileri giderken istenen direksiyon
    o.geriSt = (e, psi, v = 0) => { const d = dOf(v); return Math.atan(s.L * (2 / d * psi - e / (d * d))) / PRK.DMAX; };     // çizgide geri giderken
    o.cizgi = (ileri, e, psi, v) => (Math.abs(e) < P.yanOlu && Math.abs(psi) < P.aciOlu * D2R ? 0 : (ileri ? o.ileriSt : o.geriSt)(e, psi, v)); // gözüne düz görünüyorsa elini çeker
    o.yaySt = (e, psi, v = 0) => (Math.abs(psi) > Math.max(3, P.aciOlu) * D2R && e * psi > 0 && Math.abs(e) > .02 ? Math.atan(s.L * (1 - Math.cos(psi)) / e) / PRK.DMAX : o.cizgi(false, e, psi, v)); // geri giderken çizgiye teğet varacak yay
    return o;
  }
  function botGeri90(B, s, P, rnd) { // dik yere geri geri: ileri sür, dur, kilitle, geri gel, ortala; takılırsa ya da gözüne bozuk görünürse çıkıp bir daha gir
    const b = B.bot, dir = b.dir, th0 = dir > 0 ? 0 : PI, R = s.R, O = botOrtak(B, s, P, rnd), yl = b.Cy + R, u = () => rnd() * 2 - 1;
    const xDur = b.xb + dir * (R + .25) + u() * P.sDur, kap = 1 + u() * P.kap, yanB = u() * P.yanB, aciB = u() * P.aciB * D2R, yrT0 = B.hedef.y - s.cx + s.tek[0], cikMax = b.yUzak - .45 - s.lf;
    let faz = 'ileri', salla = P.salla, kurtar = 3, yrT = yrT0 + u() * P.sSon, takili = 0, cikY = 0;
    const f = (o, c) => {
      const inp = {}, xr = o.x + s.tek[0] * Math.cos(o.th), yr = o.y + s.tek[0] * Math.sin(o.th), e = -(xr - b.xb), psi = wrap(o.th - PI / 2), dur = Math.abs(o.v) < .03 && Math.abs(c.v) < .03;
      takili = Math.abs(c.v) < .01 && !c.dusunuyor && (faz === 'ileri' || faz === 'geri' || faz === 'cik') ? takili + 1 / 60 : 0;
      const cik = () => { faz = 'cik'; cikY = Math.max(yr + 1.2, Math.min(cikMax, yrT0 + 3.4)); takili = 0; };   // en az 1,2 m ileri çık (karşı bordüre varırsa sensör durdurur)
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
  function botParalel(B, s, P, rnd) { // paralel park: öndeki arabanın yanına çık, sağa kilitle geri, dur, sola kilitle geri; bozuksa ileri geri sallayarak düzelt, sonra ortala
    const b = B.bot, R = s.R, Rp = R * 1.08, O = botOrtak(B, s, P, rnd), yT = B.hedef.y, xT = B.hedef.x, yl = b.ySerit + s.hw, u = () => rnd() * 2 - 1;
    const n0 = yl - yT, a1 = Math.acos(clamp(1 - n0 / (R + Rp), -1, 1)), xe = b.xArka - P.arkaPay - s.br, xDur0 = xe - (R + Rp) * Math.sin(a1);
    const yanB = u() * P.yanB, aciB = u() * P.aciB * D2R, xrT0 = xT + s.cx - s.tek[0];
    let xDur = xDur0 + u() * P.sDur, kap = 1 + u() * P.kap, aSap = u() * P.sAci * D2R;
    let faz = 'ileri', salla = P.salla, yeniden = 2, tekrar = false, ilk = true, sx = 0, sy = 0, sth = 0, xrT = xrT0 + u() * P.sSon, takili = 0, aSw = 0, ortada = false;
    const f = (o, c) => {
      const inp = {}, xr = o.x + s.tek[0] * Math.cos(o.th), yr = o.y + s.tek[0] * Math.sin(o.th), teta = wrap(PI - o.th), psi = wrap(o.th - PI), e = -(yr - yT), dur = Math.abs(o.v) < .03 && Math.abs(c.v) < .03;
      const eG = e + yanB, pG = psi + aciB, m = olcum(B, s, c), yG = Math.abs(m.yan + yanB), aG = Math.abs(m.da + aciB / D2R);                  // gözüne göre hata
      const kotu = yG > P.duzLat || aG > P.duzAci, duz = yG < Math.max(.05, P.duzLat * .6) && aG < Math.max(1.2, P.duzAci * .6);                   // kotu: düzeltmeye değer; duz: ona göre yerinde
      takili = Math.abs(c.v) < .01 && !c.dusunuyor && faz !== 'kilit1' && faz !== 'kilit2' && faz !== 'bak' ? takili + 1 / 60 : 0;
      if (faz === 'ileri') { const kalan = xr - xDur, blok = O.git(inp, o, c, O.cizgi(true, -(yr - yl), psi, o.v), O.dur(kalan, P.vF, o.v), 1); if (((kalan <= .08 || blok) && dur) || takili > 1.5) { faz = tekrar && kalan < -.3 ? 'geriS' : 'kilit1'; takili = 0; } }
      else if (faz === 'cikis') { const eL = -(yr - yl), tamam = (Math.abs(eL) < .5 && Math.abs(psi) < 8 * D2R) || xr < xDur - 2.5, blok = O.git(inp, o, c, O.ileriSt(eL, psi, o.v), tamam ? 0 : Math.min(P.vF, 1.8), 1); if (((tamam || blok) && dur) || takili > 1.5) { faz = 'ileri'; takili = 0; } }   // boşluktan çık, şeride dön, baştan dene
      else if (faz === 'geriS') { const kalan = xDur - xr, blok = O.git(inp, o, c, O.cizgi(false, -(yr - yl), psi, o.v), O.dur(kalan, P.vR, o.v), -1); if (((kalan <= .08 || blok) && dur) || takili > 1.5) { faz = 'kilit1'; takili = 0; } }   // şeritte geri gelip başlama noktasına dön
      else if (faz === 'kilit1') { inp.fren = 1; inp.sag = 1; if (c.st > .97) { faz = 'yay1'; aSw = Math.acos(clamp(1 - Math.abs(e) * kap / (R + Rp), -1, 1)) + aSap; } }
      else if (faz === 'yay1') { const kalan = (aSw - teta) * R, blok = O.git(inp, o, c, 1, O.dur(kalan, P.vR, o.v), -1); if (((kalan <= .06 || blok) && dur) || takili > 1.5) { faz = 'kilit2'; takili = 0; } }
      else if (faz === 'kilit2') { inp.fren = 1; inp.sol = 1; if (c.st < -.97) faz = 'yay2'; }
      else if (faz === 'yay2') { const kalan = xe - xr, yay = Math.abs(psi) > 12 * D2R, blok = O.git(inp, o, c, O.yaySt(yay ? e * kap + yanB : eG, pG, o.v), duz ? 0 : O.dur(kalan, P.vR, o.v), -1); if (((kalan <= .08 || duz || blok) && dur) || takili > 1.5) { faz = 'bak'; takili = 0; } }
      else if (faz === 'bak') { inp.fren = 1;
        const yerinde = !ilk && Math.hypot(c.x - sx, c.y - sy) < .08 && Math.abs(wrap(c.th - sth)) < 2 * D2R;
        if (kotu && yeniden > 0 && (aG > 28 || m.ic < .4 || yerinde)) { yeniden--; tekrar = true; ilk = true; ortada = false; faz = 'cikis'; xDur = xDur0 + u() * P.sDur * .6; kap = 1 + u() * P.kap * .6; aSap = u() * P.sAci * D2R * .6; }   // çok bozuk ya da sıkıştı: çık, baştan gir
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

  /* ================= KOŞTUR ================= */
  function kos(B, s, P, seed, iz) {
    const rnd = mulberry32(seed), rnd2 = mulberry32(seed * 31 + 7), c = yeniAraba(B), bot = BOT[B.bot.tip](B, s, P, rnd), gecmis = [], DT = 1 / 60; let bitis = 'sure', onceki = 'ileri', bekle = 0;
    for (let k = 0; k < PUAN.LIMIT * 60; k++) {
      gecmis.push({ x: c.x, y: c.y, th: c.th, v: c.v }); c.dusunuyor = bekle > 0;
      const g0 = gecmis[Math.max(0, gecmis.length - 1 - Math.round(P.tau * 60))], inp = bot({ x: g0.x, y: g0.y, th: g0.th, v: c.v }, c);   // yeri ve açıyı gecikmeli görür; kendi hızını (pedalını) anında bilir
      if (bot.faz !== onceki) { onceki = bot.faz; bekle = P.dusun * (.6 + .8 * rnd2()); }
      if (bekle > 0) { bekle -= DT; inp.gaz = inp.geri = 0; inp.fren = 1; inp.park = 0; }   // duraksar: direksiyonu tutar, pedala basmaz
      if (inp.park && Math.abs(c.v) < .3) { bitis = 'park'; break; }
      for (let i = 0; i < 4; i++) adim(c, s, inp, DT / 4, B);
      c.t += DT; if (iz && k % 3 === 0) iz.push([c.x, c.y, c.th, c.st, bot.faz]);
    }
    return puanla(B, s, c, bitis);
  }

  /* ================= ÇİZİM (yalnızca denetim için) ================= */
  function ciz(g, B, s, iz, look, ol) {
    g.save(); g.scale(ol, ol); g.fillStyle = '#3b3f4a'; g.fillRect(0, 0, SAHA.W, SAHA.H);
    g.strokeStyle = 'rgba(240,240,230,.85)'; g.lineWidth = .12; g.beginPath(); for (const l of B.cizgi) { g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); } g.stroke();
    const h = B.hedef; g.save(); g.translate(h.x, h.y); g.rotate(h.th); g.strokeStyle = '#6fdc7a'; g.lineWidth = .08; g.setLineDash([.3, .2]); g.strokeRect(-h.hl, -h.hw, 2 * h.hl, 2 * h.hw); g.setLineDash([]); g.restore();
    for (const o of B.engel) { g.save(); if (o.tip === 'araba') { g.translate(o.ox, o.oy); g.rotate(o.a); driftArabaCiz(g, { c: o.c }, o.sek, 0, false); } else { g.translate(o.x, o.y); g.rotate(o.a); g.fillStyle = o.tip === 'duvar' ? '#7a6a58' : o.tip === 'bordur' ? '#9a9ca3' : o.tip === 'kamyonet' ? '#d8d8d0' : o.tip === 'lastik' ? '#17181d' : '#c23a2a'; g.beginPath(); g.roundRect(-o.hx, -o.hy, 2 * o.hx, 2 * o.hy, o.r); g.fill(); } g.restore(); }
    if (iz && iz.length) { g.strokeStyle = 'rgba(255,210,74,.9)'; g.lineWidth = .06; g.beginPath(); iz.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke();
      g.globalAlpha = .28; for (let i = 0; i < iz.length - 1; i += 30) { const p = iz[i]; g.save(); g.translate(p[0], p[1]); g.rotate(p[2]); driftArabaCiz(g, look, s, p[3], false); g.restore(); } g.globalAlpha = 1;
      const p = iz[iz.length - 1]; g.save(); g.translate(p[0], p[1]); g.rotate(p[2]); driftArabaCiz(g, look, s, p[3], false); g.restore(); }
    else { g.save(); g.translate(B.bas.x, B.bas.y); g.rotate(B.bas.th); driftArabaCiz(g, look, s, 0, false); g.restore(); }
    g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = .03; g.beginPath(); for (let x = 0; x <= 28; x++) { g.moveTo(x, 12.8); g.lineTo(x, x % 5 ? 12.9 : 13); } g.stroke();
    g.restore();
  }

  /* ================= MODLAR ================= */
  const mod = q.get('mod') || 'olc';
  try {
    if (mod === 'geo') {
      const tablo = Object.keys(MODELS).filter(k => MODELS[k]).map(k => { const s = sekOf(k); return { m: k, boy: r2(2 * s.hl), en: r2(2 * s.hw), dingil: r2(s.L), arkaCikinti: r2(s.br), onCikinti: r2(s.x1 - s.tek[1]), Rarka: r2(s.R), Rdis: r2(Math.hypot(s.R + s.hw, s.lf)), paralelMin: r2(s.br + Math.sqrt(4 * s.R * s.hw + s.lf * s.lf)) }; });
      T.bitir({ PRK: { ...PRK, DMAX: r2(PRK.DMAX / D2R) }, tablo }); return;
    }
    if (mod === 'sinama') { // uzaklık fonksiyonunu kaba kuvvetle karşılaştır + duvara son hızla çarpma denemesi
      const rnd = mulberry32(7), ornek = (o, n) => { const P = o.poly, pts = []; if (P.length === 1) return [P[0]]; const E = kenarlar(P); for (const e of E) for (let i = 0; i < n; i++) { const t = i / n; pts.push([e[0][0] + t * (e[1][0] - e[0][0]), e[0][1] + t * (e[1][1] - e[0][1])]); } return pts; };
      let enFark = 0, yanlis = 0, say = 0;
      for (let k = 0; k < 400; k++) {
        const yap = () => { const tip = Math.floor(rnd() * 3), hx = .3 + rnd() * 2.5, hy = tip === 0 ? hx : .2 + rnd() * 1.2, r = tip === 0 ? hx : tip === 1 ? 0 : Math.min(hx, hy) * rnd() * .9; return hazirla({ x: rnd() * 8, y: rnd() * 8, a: rnd() * 6.28, hx, hy, r }); };
        const A = yap(), Bq = yap(), an = polyMesafe(A.poly, Bq.poly, A.ek, Bq.ek).d, pa = ornek(A, 150), pb = ornek(Bq, 150);
        let m = Infinity; for (const p of pa) for (const p2 of pb) { const d = Math.hypot(p[0] - p2[0], p[1] - p2[1]); if (d < m) m = d; }
        const icIce = pa.some(p => icinde(p[0], p[1], Bq.poly)) || pb.some(p => icinde(p[0], p[1], A.poly)) || m < .02;
        if (an === 0) { if (!icIce) yanlis++; } else { say++; enFark = Math.max(enFark, Math.abs(an - m)); if (icIce && an > .05) yanlis++; }
      }
      const carp = [];
      for (const [vAd, dtAd] of [['son hız, 60 kare/sn', 1 / 240], ['son hız, en kötü kare (dt .05)', .05 / 4]]) { const B = bolum1(), s = sekOf('bugatti'), c = yeniAraba(B); c.x = 20; c.y = 8.7; c.th = 0; let k = 0; while (c.temas === 0 && k++ < 5000) adim(c, s, { gaz: 1 }, dtAd, B); carp.push({ deneme: vAd, burunX: r3(c.x + s.x1), duvarX: 28, kalanBosluk: r3(28 - (c.x + s.x1)), temas: c.temas, ceza: c.ceza, olay: c.olay }); }
      // dokunuşla ilerleme: pedala kısa basınca araba kaç cm gider
      const dokun = [.1, .2, .3, .5].map(sn => { const B = bolum1(), s = sekOf('broadway'), c = yeniAraba(B); let k = 0; for (; k < Math.round(sn * 240); k++) adim(c, s, { gaz: 1 }, 1 / 240, B); while (c.v > 0) adim(c, s, {}, 1 / 240, B); return { basmaSn: sn, yolCm: Math.round(c.yol * 100) }; });
      const durma = [1, 2, 3.5].map(v => ({ hiz: v, birakincaM: r2(v * v / (2 * PRK.CO)), frenleM: r2(v * v / (2 * PRK.BR)) }));
      T.bitir({ uzaklik: { denenen: 400, ayrik: say, enBuyukFark: r3(enFark), yanlisKarar: yanlis }, carp, dokun, durma }); return;
    }
    if (mod === 'ciz') {
      const m = q.get('m') || 'broadway', bk = q.get('b') || 'usta', seed = sayi('seed', 1), s = sekOf(m), ol = 40, cv = document.createElement('canvas'); cv.width = SAHA.W * ol; cv.height = SAHA.H * ol * 3 + 20;
      const g = cv.getContext('2d'), son = [];
      BOLUM.forEach((bf, i) => { const B = bf(), iz = [], r = q.get('bos') ? null : kos(B, s, BECERI[bk], seed + i * 101, iz); g.save(); g.translate(0, i * (SAHA.H * ol + 10)); ciz(g, B, s, iz, { c: '#e4432f' }, ol); g.restore();
        const gecis = []; iz.forEach((p, k) => { if (!k || p[4] !== iz[k - 1][4]) gecis.push(`${p[4]} t=${r2(k * 3 / 60)} x=${r2(p[0])} y=${r2(p[1])} th=${r2(p[2] / D2R)} st=${r2(p[3])}`); });
        if (r) son.push({ bolum: B.no, puan: r.puan, t: r2(r.t), yan: r3(r.o.yan), boy: r3(r.o.boy), da: r2(r.o.da), ic: r3(r.o.ic), temas: r.temas, bitis: r.bitis, minAcik: r3(r.minAcik), olay: r.olay, p: Object.fromEntries(Object.entries(r.p).map(([k, v]) => [k, r2(v)])), gecis: q.get('gecis') ? gecis : undefined, kuyruk: q.get('kuyruk') ? iz.slice(-8).map(p => `${r3(p[0])} ${r3(p[1])} ${r2(p[2] / D2R)} st=${r2(p[3])}`) : undefined }); });
      await T.tuval(cv, q.get('cikis') || `park-t1-ciz-${m}-${bk}`);
      T.bitir({ m, bk, son }); return;
    }
    // olc: her model x beceri x tohum için üç bölüm
    const ms = (q.get('m') || 'broadway').split(','), n = sayi('n', 8), bks = (q.get('b') || 'usta,orta,acemi').split(','), sonuc = {}, ayrinti = q.get('ayrinti');
    for (const m of ms) { const s = sekOf(m); sonuc[m] = {};
      for (const bk of bks) { const top = [], bol = [[], [], []], sure = [[], [], []], tem = [0, 0, 0], yan = [[], [], []], da = [[], [], []], boy = [[], [], []], acik = [9, 9, 9], gecersiz = [0, 0, 0], zaman = [0, 0, 0], satir = [];
        for (let i = 0; i < n; i++) { let t = 0; const sat = []; BOLUM.forEach((bf, j) => { const B = bf(), r = kos(B, s, BECERI[bk], 1000 * (j + 1) + i * 7 + 1); t += r.puan; bol[j].push(r.puan); sure[j].push(r.t); tem[j] += r.temas; yan[j].push(Math.abs(r.o.yan)); da[j].push(Math.abs(r.o.da)); boy[j].push(Math.abs(r.o.boy)); acik[j] = Math.min(acik[j], r.minAcik); if (!r.gecerli) gecersiz[j]++; if (r.bitis === 'sure') zaman[j]++; sat.push(`${r.puan}(${r2(r.o.yan)}m ${r2(r.o.da)}° ${r2(r.o.boy)}m ${r2(r.t)}sn T${r.temas}${r.gecerli ? '' : ' GEÇERSİZ'})`); }); top.push(t); satir.push(t + ': ' + sat.join(' | ')); }
        const ort = a => r2(a.reduce((x, y) => x + y, 0) / a.length), sirali = top.slice().sort((a, b) => a - b);
        sonuc[m][bk] = { toplamOrt: ort(top), toplamMin: sirali[0], toplamMedyan: sirali[Math.floor(n / 2)], toplamMax: sirali[n - 1], gec150: top.filter(x => x >= 150).length, gec210: top.filter(x => x >= 210).length, gec255: top.filter(x => x >= 255).length, n,
          bolumOrt: bol.map(ort), bolumMin: bol.map(a => Math.min(...a)), sureOrt: sure.map(ort), temasToplam: tem, yanOrt: yan.map(ort), aciOrt: da.map(ort), boyOrt: boy.map(ort), enDarAcik: acik.map(r3), gecersiz, sureBitti: zaman };
        if (ayrinti) sonuc[m][bk].satir = satir;
      } }
    T.bitir({ sonuc });
  } catch (e) { T.bitir({ hata: String(e && e.stack || e) }); }
})();
