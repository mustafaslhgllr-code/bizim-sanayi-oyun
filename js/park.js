'use strict';
// Park: gece, kuşbakışı. Kendi arabanla, gerçek direksiyon geometrisiyle, yürüme hızında üç park: iki arabanın arasına geri geri,
// kaldırımın dibine paralel, 2,8 metrelik dükkân kapısından geri geri. Her park 0-100 puan; toplam rakibin puanına ulaşırsa kazanırsın.
// Tasarım: model3d/cikti/park/TASARIM.md (başvuru modeli: b-park.js). parkBaslat(idx, r, car) ile başlar, turSonuc('park', ...) ile tam bir kez biter.
// Sıra: 1 sabitler ve saf model · 2 başlatma, girdi, düzen · 3 adım (bütün oyun mantığı) · 4 kare, olaylar, ses kancaları · 5 bitiş ve sonuç · 6 çizim (sahne, gece, ışıklar, gösterge, kart)
// Kural: oyun mantığı sadece parkAdim(dt) içinde ilerler; dinleyiciler sadece prk.tus, prk.gir, prk.bas alanlarını yazar; çizim sadece okur. Zamanlayıcı ve saat okuma yok.

/* ====================== 1. SABİTLER VE SAF MODEL ====================== */
const PRK = {
  K: 2.1, DMAX: 35 * Math.PI / 180,            // metre / model birimi; tam kilitte ön teker açısı
  ST_HIZ: 2.2, ST_GERI: 3, ST_KOL: 3.5,       // klavye: sanal direksiyonun açılma / toplanma hızı; tekerin hedefi izleme hızı (1/sn)
  VF: 3.5, VR: 2, KOL_US: 1.6,                // ileri / geri son hız (m/sn), gaz üssü (gir.gaz 0-1 ara değerleri için; dokunmatik pedal ve tuşlar hep 1)
  AF: 2.2, CO: 4.5, BR: 7, VBEK: .2,          // çekiş, tuşu bırakınca fren, fren pedalı ve el freni (m/sn²); vites beklemesi (sn)
  MOTOR: 2,                                   // dokunmatikte hiçbir pedal basılı değilken motor freniyle süzülme (m/sn²)
  TEKER: 270, KAY: 135, TEKER_OLU: 14, DON: [.6, 6],    // direksiyon simidi: tam kilit kaç derece; merkezde açının okunmadığı yarıçap (px); bırakınca dönüş hızı a + b·|değer| (1/sn)
  RC: .3,                                     // köşe yarıçapı (kendi araban ve park etmiş arabalar)
  DUR_V: .05, DUR_T: .25, IC_MIN: .6,         // "duruyor" hızı ve süresi; park sayılması için kutunun içinde kalan pay
  LIMIT: 90, SILAH: .06,                      // bölüm süresi (sn); temastan sonra cezanın yeniden kurulması için açıklık (m)
  SENS: [1.2, .6, .3], PAR: [20, 24, 20],     // sensör kademeleri (m); bölümlerin hedef süresi (sn)
  KAM_TAU: .45, KAM_KAY: .1, GIRIS: 1.2, KART_AC: .8, CIK: 2.5, UYARI: 1.5, IPUCU: 3.5, ALT: 4,
  IC: 60, ORT: 16, ACI: 10, DER: 8, SURE: 6, TEMAS: 5, CARPMA: 10, TERS: 15,                    // puan kalemleri ve cezalar
  ORT0: .03, ORT1: .2, ACI0: 1, ACI1: 4, DER0: .05, DER1: .3, SUREK: 2, US: 3,                  // serbest / sıfır eşikleri, eğri üssü
  // dokunmatik kumandalar (px, park.css ile aynı): simit (sol, alt, çap), vites (sağ, alt, en, boy), gaz ve fren pedalı (alt ikisinde aynı), EL FRENİ; dokunma payı
  T_SOL: 14, T_ALT: 10, T_CAP: 150, V_SAG: 20, V_ALT: 142, V_EN: 58, V_BOY: 96, P_ALT: 12, G_SAG: 20, G_EN: 58, G_BOY: 118, F_SAG: 90, F_EN: 84, F_BOY: 78, E_SAG: 186, E_ALT: 14, E_EN: 62, PAY: 6,
};
const PRK_TUS = { ArrowLeft: 'sol', KeyA: 'sol', ArrowRight: 'sag', KeyD: 'sag', ArrowUp: 'ileri', KeyW: 'ileri', ArrowDown: 'geri', KeyS: 'geri', Space: 'el', Enter: 'el', NumpadEnter: 'el', Escape: 'cik' };
const PRK_BOLUM = [null,
  { ad: 'GERİ GERİ PARK', alt: 'İki arabanın arasına geri geri gir.', oz: 'Geri geri park' },
  { ad: 'PARALEL PARK', alt: 'Kaldırımın dibine, iki arabanın arasına yanaş.', oz: 'Paralel park' },
  { ad: 'DAR DÜKKÂN', alt: 'Dükkâna geri geri gir, duvara sürtme.', oz: 'Dar dükkân' }];
const PRK_IPUCU = {
  ic: 'Araba çizgilerin içinde bitmeli. Yeşil kutuya tam otur, sonra park et.',
  ort: 'Girmeden önce arabayı kutunun hizasına getir; kılavuz çizgileri kutunun iki yanına denk gelsin.',
  aci: 'Direksiyonu erken topla. Araba düzelince düz geri gel.',
  der: 'Son yarım metrede gaza azar azar dokun; yeşil kutunun ucunda dur.',
  sure: 'Koridorda hızlı, kutunun önünde yavaş ol.',
  temas: 'Sensör kızarınca dur. Sürtmek 5, çarpmak 10 puan götürür.',
  ters: 'Arabanın burnu yola baksın: geri geri gir.',
  yarida: 'Üç parkı da bitirmeden puan toplanmaz.',
};
// Dokunmatik direksiyon simidi (onaylı maket x-park-direksiyon.js): koyu jant, açık renk üç kollu göbek, sarı merkez ve tepede sarı işaret. park.js onu transform: rotate ile döndürür.
const PRK_SIMIT = '<svg viewBox="-104 -104 208 208" aria-hidden="true"><defs><radialGradient id="prkSr" cx="50%" cy="35%" r="70%"><stop offset="0" stop-color="#4b5270"/><stop offset="1" stop-color="#151a2c"/></radialGradient>'
  + '<radialGradient id="prkSg" cx="50%" cy="30%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#dfe4ee"/><stop offset="1" stop-color="#a9b0c4"/></radialGradient></defs>'
  + '<circle r="92" fill="none" stroke="url(#prkSr)" stroke-width="20"/><circle r="92" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="2"/><circle r="82" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="2"/>'
  + '<path d="M-84 6 L-30 14 L-24 -6 L-84 -14 Z" fill="url(#prkSg)"/><path d="M84 6 L30 14 L24 -6 L84 -14 Z" fill="url(#prkSg)"/><path d="M-12 26 L-16 84 L16 84 L12 26 Z" fill="url(#prkSg)"/>'
  + '<circle r="32" fill="url(#prkSg)" stroke="#8d95ab" stroke-width="2"/><circle r="13" fill="#ffc629" stroke="#c68f05" stroke-width="2"/><rect x="-5" y="-101" width="10" height="20" rx="3" fill="#ffc629"/></svg>';
let prk = null;

const prkSik = (v, a, b) => (v < a ? a : v > b ? b : v);
const prkSar = a => { a = (a + Math.PI) % (2 * Math.PI); if (a < 0) a += 2 * Math.PI; return a - Math.PI; };

// Araç ölçüleri (metre): drift.js'teki sek + dingil arası L, yarı boy hl, gövde merkezi cx, dönüş yarıçapı R
function prkSek(mk) {
  const m = MODELS[mk], xs = m.body.map(p => p[0]), ys = m.body.map(p => p[1]), top = Math.max(...ys), cati = m.body.filter(p => p[1] > top * .9).map(p => p[0]);
  const K = PRK.K, x0 = Math.min(...xs) * K, x1 = Math.max(...xs) * K, tek = m.wheels.map(w => w * K), L = tek[1] - tek[0];
  return { mk, x0, x1, hw: m.W * .72, tek, ca: Math.min(...cati) * K, cb: Math.max(...cati) * K, L, hl: (x1 - x0) / 2, cx: (x0 + x1) / 2, cam: Math.min(...m.body.filter(p => p[0] > Math.max(...cati) && p[1] < top * .75 && p[1] > top * .3).map(p => p[0])) * K, R: L / Math.tan(PRK.DMAX), br: tek[0] - x0, lf: x1 - tek[0] };
}

/* ---- geometri: katı cisimler yuvarlak köşeli kutulardır; iç çokgen = kutunun r kadar küçültülmüşü; mesafe = çokgen mesafesi - rA - rB ---- */
function prkIcPoly(x, y, a, ix, iy) {
  const c = Math.cos(a), s = Math.sin(a);
  if (ix < 1e-6 && iy < 1e-6) return [[x, y]];
  if (iy < 1e-6) return [[x - c * ix, y - s * ix], [x + c * ix, y + s * ix]];
  if (ix < 1e-6) return [[x + s * iy, y - c * iy], [x - s * iy, y + c * iy]];
  return [[-ix, -iy], [ix, -iy], [ix, iy], [-ix, iy]].map(([u, v]) => [x + c * u - s * v, y + s * u + c * v]);
}
function prkKenar(P) { const n = P.length; if (n === 1) return [[P[0], P[0]]]; if (n === 2) return [[P[0], P[1]]]; const E = []; for (let i = 0; i < n; i++) E.push([P[i], P[(i + 1) % n]]); return E; }
function prkNokSeg(px, py, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy; let t = l2 > 1e-12 ? ((px - a[0]) * dx + (py - a[1]) * dy) / l2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const cx = a[0] + t * dx, cy = a[1] + t * dy; return [(px - cx) * (px - cx) + (py - cy) * (py - cy), cx, cy]; }
const prkYon3 = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
function prkKesisir(a, b, c, d) { return prkYon3(a, b, c) * prkYon3(a, b, d) < 0 && prkYon3(c, d, a) * prkYon3(c, d, b) < 0; }
function prkIcinde(px, py, P) { if (P.length < 3) return false; let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], c = (b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0]); if (Math.abs(c) < 1e-12) continue; const z = c > 0 ? 1 : -1; if (!s) s = z; else if (z !== s) return false; } return true; }
function prkPolyMesafe(P, Q, EP, EQ) { // (px,py): P üstündeki en yakın nokta, (qx,qy): Q üstündeki; iç içeyse d = 0
  if (prkIcinde(P[0][0], P[0][1], Q) || prkIcinde(Q[0][0], Q[0][1], P)) return { d: 0, px: P[0][0], py: P[0][1], qx: P[0][0], qy: P[0][1] };
  for (const e of EP) for (const f of EQ) if (prkKesisir(e[0], e[1], f[0], f[1])) return { d: 0, px: e[0][0], py: e[0][1], qx: e[0][0], qy: e[0][1] };
  let m = Infinity, px = 0, py = 0, qx = 0, qy = 0;
  for (const p of P) for (const f of EQ) { const r = prkNokSeg(p[0], p[1], f[0], f[1]); if (r[0] < m) { m = r[0]; px = p[0]; py = p[1]; qx = r[1]; qy = r[2]; } }
  for (const p of Q) for (const e of EP) { const r = prkNokSeg(p[0], p[1], e[0], e[1]); if (r[0] < m) { m = r[0]; px = r[1]; py = r[2]; qx = p[0]; qy = p[1]; } }
  return { d: Math.sqrt(m), px, py, qx, qy };
}
const prkHazirla = o => { o.poly = prkIcPoly(o.x, o.y, o.a, o.hx - o.r, o.hy - o.r); o.ek = prkKenar(o.poly); o.cap = Math.hypot(o.hx, o.hy); return o; };
const prkKutu = (x0, y0, x1, y1, tip) => prkHazirla({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, a: 0, hx: (x1 - x0) / 2, hy: (y1 - y0) / 2, r: 0, tip });
const prkDaire = (x, y, r, tip) => prkHazirla({ x, y, a: 0, hx: r, hy: r, r, tip });
const prkParkli = (mk, x, y, a, c) => { const s = prkSek(mk); return prkHazirla({ x: x + s.cx * Math.cos(a), y: y + s.cx * Math.sin(a), a, hx: s.hl, hy: s.hw, r: PRK.RC, tip: 'araba', mk, c, ox: x, oy: y, sek: s }); };
const prkArabaPoly = (s, x, y, th) => prkIcPoly(x + s.cx * Math.cos(th), y + s.cx * Math.sin(th), th, s.hl - PRK.RC, s.hw - PRK.RC);
// Arabanın (x, y, th) pozunda bütün engellere açıklığı: en küçük mesafe (eksi = iç içe), en yakın engel ve arabadaki en yakın nokta
function prkAciklik(s, x, y, th, engel, menzil) {
  const P = prkArabaPoly(s, x, y, th), EP = prkKenar(P), ccx = x + s.cx * Math.cos(th), ccy = y + s.cx * Math.sin(th), cap = Math.hypot(s.hl, s.hw);
  let m = Infinity, kim = null, px = 0, py = 0;
  for (const o of engel) {
    if (o.r === 0 && o.a === 0) { if (ccx < o.x - o.hx - cap - menzil || ccx > o.x + o.hx + cap + menzil || ccy < o.y - o.hy - cap - menzil || ccy > o.y + o.hy + cap + menzil) continue; }
    else if (Math.hypot(o.x - ccx, o.y - ccy) > o.cap + cap + menzil) continue;
    const r = prkPolyMesafe(P, o.poly, EP, o.ek), d = r.d - PRK.RC - o.r; if (d < m) { m = d; kim = o; px = r.px; py = r.py; }
  }
  return { d: m, kim, px, py };
}
// Park sensörü: 6 bölge (0 arka sol, 1 arka orta, 2 arka sağ, 3 ön sol, 4 ön orta, 5 ön sağ), bordür sayılmaz. Değer: metre; 1,2 m'den uzaksa 9.
// Yönlü: engelin en yakın noktası tampon çizgisinin en az 5 cm ötesinde değilse (yanda duran duvar, komşu araba) sayılmaz; iç içeyse sayılır.
function prkSensor(s, x, y, th, engel) {
  const co = Math.cos(th), si = Math.sin(th), w = s.hw - PRK.RC, yr = w / 3, R = PRK.SENS[0] + PRK.RC + yr, out = [];
  for (const [xb, yon] of [[s.x0 + PRK.RC, -1], [s.x1 - PRK.RC, 1]]) for (let k = 0; k < 3; k++) {
    const ya = -w + k * 2 * w / 3, yb = ya + 2 * w / 3, P = [[x + co * xb - si * ya, y + si * xb + co * ya], [x + co * xb - si * yb, y + si * xb + co * yb]], EP = [[P[0], P[1]]];
    const mx = (P[0][0] + P[1][0]) / 2, my = (P[0][1] + P[1][1]) / 2; let m = 9;
    for (const o of engel) { if (o.tip === 'bordur') continue;
      if (o.r === 0 && o.a === 0) { if (mx < o.x - o.hx - R || mx > o.x + o.hx + R || my < o.y - o.hy - R || my > o.y + o.hy + R) continue; }
      else if (Math.hypot(o.x - mx, o.y - my) > o.cap + o.r + R) continue;
      const r = prkPolyMesafe(P, o.poly, EP, o.ek), d = r.d - PRK.RC - o.r, ote = (((r.qx - x) * co + (r.qy - y) * si) - xb) * yon;
      if (d < m && (ote > .05 || r.d === 0)) m = d; }
    out.push(m < PRK.SENS[0] ? Math.max(0, m) : 9);
  }
  return out;
}
const prkSeviye = m => (m < PRK.SENS[2] ? 3 : m < PRK.SENS[1] ? 2 : m < PRK.SENS[0] ? 1 : 0); // sensör kademesi 0-3

/* ---- bölümler: x sağa, y aşağı, hedef hep x = 14'te ve altta. Kutular [x0, y0, x1, y1]. lamba: [x, y, ışık havuzu yarıçapı] (çizim için) ---- */
function prkBolum(no, r) {
  const D = Math.PI / 180, yan = () => [prkKutu(-1, -2, 0, 13.5, 'duvar'), prkKutu(28, -2, 29, 13.5, 'duvar')], M = PRK_BOLUM[no];
  if (no === 1) { // otopark: üstte koridor (y 0..6), altta cepler (y 6..11), arkada duvar
    const E = [prkKutu(0, -2, 28, 0, 'bordur'), prkKutu(0, 11.5, 28, 13.5, 'duvar'), ...yan()], cz = [];
    for (let k = 0; k <= 11; k++) cz.push([.25 + 2.5 * k, 6, .25 + 2.5 * k, 11]);
    [['vosvos', 1.5, 8.6, -91, '#f58a1f'], ['murat', 3.95, 8.45, -89, '#f4efe2'], ['i20', 6.5, 8.5, -90, '#e86a9e'], ['leon', 9.05, 8.55, -91, '#2c3f8f'], ['r12', 11.55, 8.45, -91.5, '#2f7fd6'],
      ['audi', 16.45, 8.55, -89, '#9aa5b1'], ['clio', 19, 8.5, -90, '#ffc629'], ['bmw', 21.5, 8.45, -91, '#2a2d34'], ['broadway', 24, 8.55, -89, '#6cb644'], [r.car, 26.5, 8.5, -90, r.c]].forEach(([m, x, y, d, c]) => E.push(prkParkli(m, x, y, d * D, c)));
    return { no, ad: M.ad, alt: M.alt, bas: { x: 3.5, y: 3.3, th: 0 }, hedef: { x: 14, y: 8.5, th: -Math.PI / 2, hl: 2.5, hw: 1.25 }, engel: E, cizgi: cz, par: PRK.PAR[0], kam: { x: 14, y: 11.8, hw: 2.55, up: 7.4 }, lamba: [[14, 6, 7.5], [5, 6, 6.5], [23, 6, 6.5]] };
  }
  if (no === 2) { // sokak: altta kaldırım (y >= 7.8), iki arabanın arasında yaklaşık 7 m boşluk
    const E = [prkKutu(0, -2, 28, 0, 'bordur'), prkKutu(0, 7.8, 28, 10, 'bordur'), ...yan()];
    E.push(prkParkli('audi', 8.27, 6.5, 0, '#2a2d34'), prkParkli('murat', 19.58, 6.65, 0, '#f4efe2'), prkParkli('vosvos', 23.86, 6.6, 1.5 * D, '#6cb644'), prkParkli('i20', 3.17, 6.55, -1 * D, '#e4432f'));
    return { no, ad: M.ad, alt: M.alt, bas: { x: 4.5, y: 3.8, th: 0 }, hedef: { x: 14, y: 6.55, th: 0, hl: 3.25, hw: 1.25 }, engel: E, cizgi: [[10.75, 7.8, 10.75, 5.3], [17.25, 7.8, 17.25, 5.3], [10.75, 5.3, 17.25, 5.3]], par: PRK.PAR[1], kam: { x: 14, y: 7.8, hw: 4.15, up: 5.2 }, lamba: [[14, 8.6, 7.5], [5, 8.6, 6.5], [23, 8.6, 6.5]] };
  }
  // sanayi sokağı: altta dükkân (kapı x 12.6..15.4, iç y 5.8..11.4), üstte karşı kaldırım
  const E = [prkKutu(0, -2, 28, 0, 'bordur'), prkKutu(-1, 5.8, 12.6, 13.5, 'duvar'), prkKutu(15.4, 5.8, 29, 13.5, 'duvar'), prkKutu(12.6, 11.4, 15.4, 13.5, 'duvar'), ...yan()];
  E.push(prkKutu(1.6, 0, 6, 2, 'kamyonet'), prkDaire(17.6, 5.4, .35, 'lastik'), prkDaire(18.35, 5.42, .35, 'lastik'), prkDaire(10.2, 5.44, .3, 'varil'), prkDaire(21.5, .4, .22, 'koni'), prkDaire(22.2, .38, .22, 'koni'));
  return { no, ad: M.ad, alt: M.alt, bas: { x: 24.5, y: 3, th: Math.PI }, hedef: { x: 14, y: 8.6, th: -Math.PI / 2, hl: 2.8, hw: 1.4 }, engel: E, cizgi: [], par: PRK.PAR[2], kam: { x: 14, y: 11.7, hw: 2.7, up: 7.3 }, lamba: [[14, 5.8, 7.5], [5, 5.8, 6.5], [23, 5.8, 6.5], [14, 9, 4.5]] };
}

/* ---- ölçüm ve puan ---- */
function prkKirp(P, hl, hw) { let R = P; for (const [a, b, d] of [[1, 0, hl], [-1, 0, hl], [0, 1, hw], [0, -1, hw]]) { const S2 = []; for (let i = 0; i < R.length; i++) { const p = R[i], n = R[(i + 1) % R.length], fp = a * p[0] + b * p[1] - d, fn = a * n[0] + b * n[1] - d; if (fp <= 0) S2.push(p); if ((fp < 0) !== (fn < 0) && fp !== fn) { const t = fp / (fp - fn); S2.push([p[0] + t * (n[0] - p[0]), p[1] + t * (n[1] - p[1])]); } } R = S2; if (!R.length) break; } return R; }
const prkAlan = P => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], n = P[(i + 1) % P.length]; a += p[0] * n[1] - n[0] * p[1]; } return Math.abs(a) / 2; };
// boy: hedefin burun yönünde ileri (+), yan: hedefin sağına (+), da: derece, ters: burun ters yöne bakıyor, ic: gövdenin kutunun içinde kalan payı (0-1)
function prkOlc(B, s, c) {
  const h = B.hedef, co = Math.cos(h.th), si = Math.sin(h.th), cc = Math.cos(c.th), cs = Math.sin(c.th), bx = c.x + s.cx * cc, by = c.y + s.cx * cs;
  const boy = (bx - h.x) * co + (by - h.y) * si, yan = -(bx - h.x) * si + (by - h.y) * co;
  let da = prkSar(c.th - h.th), ters = false; if (Math.abs(da) > Math.PI / 2) { ters = true; da = prkSar(da + Math.PI); }
  const P = [[-s.hl, -s.hw], [s.hl, -s.hw], [s.hl, s.hw], [-s.hl, s.hw]].map(([u, v]) => { const wx = bx + cc * u - cs * v - h.x, wy = by + cs * u + cc * v - h.y; return [wx * co + wy * si, -wx * si + wy * co]; });
  return { boy, yan, da: da * 180 / Math.PI, ters, ic: prkAlan(prkKirp(P, h.hl, h.hw)) / (4 * s.hl * s.hw) };
}
const prkEgri = (e, serbest, sifir) => Math.pow(prkSik(1 - (e - serbest) / (sifir - serbest), 0, 1), PRK.US);
function prkPuan(o, t, par, ceza) { // her kalem ayrı yuvarlanır, toplam = kalemlerin toplamı - cezalar
  const P = PRK, tam = o.ic >= P.IC_MIN && !o.ters, p = { ic: Math.round(P.IC * o.ic * o.ic), ort: 0, aci: 0, der: 0, sure: 0 };
  if (tam) { p.ort = Math.round(P.ORT * prkEgri(Math.abs(o.yan), P.ORT0, P.ORT1)); p.aci = Math.round(P.ACI * prkEgri(Math.abs(o.da), P.ACI0, P.ACI1)); p.der = Math.round(P.DER * prkEgri(Math.abs(o.boy), P.DER0, P.DER1)); p.sure = Math.round(P.SURE * prkEgri(t, par, par * P.SUREK)); }
  const ters = o.ters && o.ic >= P.IC_MIN ? P.TERS : 0;
  return { puan: prkSik(p.ic + p.ort + p.aci + p.der + p.sure - ceza - ters, 0, 100), p, ters, tam };
}

// Kamera: hedefe demirli tek ölçek, dönme yok. z: düzen (prkDuzen). Döner: hedefin ekrandaki yeri (cx, cy), istenen ölçek s (px/m), sınırları.
// Ekran = (cx + (x - B.kam.x) * s, cy + (y - B.kam.y) * s). Dokunmatikte temiz sütun: 1. ve 3. bölümde simit ile EL FRENİ arası (cep en altta, pedalların solunda);
// 2. bölümde simit ile gaz pedalı arası ve kaldırım çizgisi fren pedalının / EL FRENİ'nin üstünde (park etmiş sıra ve boşluk kumandaların üstünde kalır); yol şeridi
// vites kutusunun hizasında olduğundan ileri giden arabanın burnu vites kutusunun solunda kalacak kadar uzaklaşılır (sağ sınır sMin'e de girer).
// Kart açıkken (kumandalar gizli) hedef ve araba kartın solunda kalsın diye çapa gerekirse sola kayar; ölçek aynı kalır. Kaymayı parkAdim yumuşatır.
function prkKamera(B, s, c, z) {
  const k = B.kam, p = z.pay, UST = 54 + p.st, ALT = z.dok ? 6 : 16, dok = z.dok && !!z.tek;
  const cy = B.no === 2 ? (dok ? Math.min(z.fren.y, z.elk.y) - 6 : z.h - p.sb - ALT - 54) : z.h - p.sb - ALT;
  const colL = dok ? z.tek.x + z.tek.w + 12 : 16 + p.sl, colR = dok ? (B.no === 2 ? z.gaz.x : z.elk.x) - 12 : z.w - 16 - p.sr, cx = (colL + colR) / 2;
  const co = Math.cos(c.th), si = Math.sin(c.th); let dx = 0, dxR = 0, ust = 1e9;
  for (const [u, v] of [[s.x0, -s.hw], [s.x1, -s.hw], [s.x1, s.hw], [s.x0, s.hw]]) { const X = c.x + co * u - si * v, Y = c.y + si * u + co * v; dx = Math.max(dx, Math.abs(X - k.x)); dxR = Math.max(dxR, X - k.x); ust = Math.min(ust, Y); }
  const sagY = dok && B.no === 2 ? z.vit.x - 4 - cx : 1e9;                                          // 2. bölüm dokunmatik: hedeften vites kutusuna kalan yer (px)
  const yari = Math.min(cx, z.w - cx), sMin = Math.min(yari - 4, sagY) / 14.6, sMax = Math.max(sMin, Math.min(60 * Math.max(1, z.h / 700), (colR - colL) / 2 / k.hw, (cy - UST) / k.up));
  const sh = prkSik(Math.min((yari - 16) / (dx + .8), sagY / (dxR + .8), (cy - UST) / (k.y - ust + .8)), sMin, sMax);
  // alt sınır: gövdenin en alt noktası (boyuna 0,9 m uzatılmış: stop lambaları ve sensör yayları) ekranın alt kenarının 8 px içinde kalsın.
  // Çapa hedefin dibinde olduğundan çapanın altındaki nokta ölçek küçülse de ekran dışında kalır: gerekirse çapa (cy) yukarı kayar, ölçek değişmez.
  let alt = -1e9; for (const [u, v] of [[s.x0 - .9, -s.hw], [s.x1 + .9, -s.hw], [s.x1 + .9, s.hw], [s.x0 - .9, s.hw]]) alt = Math.max(alt, c.y + si * u + co * v);
  const sR = Math.max(sh, c.kam ? c.kam.s : 0), kay = Math.max(0, Math.ceil(cy + (alt - k.y) * sR - (z.h - p.sb - 8)));
  let cxK = cx;
  if (c.faz === 'kart') { // kartın sol kenarı (prkKartCiz ile aynı); hedefin köşe çizgileri ve arabanın sağ ucu ondan 14 px solda kalsın, hedef ekrandan taşmasın
    const h = B.hedef, hx = Math.abs(Math.cos(h.th)) * h.hl + Math.abs(Math.sin(h.th)) * h.hw + .2, sag = Math.max(h.x + hx - k.x, dxR) * sR;
    cxK = Math.max(Math.min(cx, z.w - p.sr - 12 - (z.dok ? 300 : 340) - 14 - sag), 16 + p.sl + (k.x - h.x + hx) * sR);
  }
  // sUst: ölçeğin bu karedeki kesin üst sınırı. Kamera ölçeği yumuşak izler (KAM_TAU); tam gazla vites kutusuna giden arabada bu gecikme burnu kutunun altına
  // sokmasın diye ölçek o an burnu kutunun solunda tutan değeri aşamaz (sürekli bir sınır: sıçrama yok).
  return { cx: cxK, cy: cy - kay, s: sh, sMin, sMax, sUst: Math.max(sMin, sagY / (dxR + .15)) };
}
// Kılavuz çizgileri: gövdenin iki yan noktası (arka ya da ön köşe, 10 cm dışarıda) şimdiki direksiyon yayı boyunca boy metre süpürülür.
// Döner: [sol, sağ, poz]; sol ve sağ [x, y, yol] noktaları (n + 1 tane), poz o adımdaki arabanın [x, y, th] pozu. geri: arka köşelerden geriye; değilse ön köşelerden ileriye.
function prkKilavuz(s, x, y, th, st, geri, boy, n) {
  const kap = Math.tan(st * PRK.DMAX) / s.L, t0 = s.tek[0], ax = x + t0 * Math.cos(th), ay = y + t0 * Math.sin(th), yon = geri ? -1 : 1, ux = (geri ? s.x0 : s.x1) - t0, out = [[], [], []];
  for (let i = 0; i <= n; i++) {
    const dd = boy * i / n, u = kap * dd / 2, sinc = Math.abs(u) < 1e-6 ? 1 : Math.sin(u) / u, th2 = th + yon * kap * dd, thM = th + yon * u;
    const rx = ax + yon * dd * sinc * Math.cos(thM), ry = ay + yon * dd * sinc * Math.sin(thM), c = Math.cos(th2), si = Math.sin(th2);
    for (let j = 0; j < 2; j++) { const v = (j ? 1 : -1) * (s.hw + .1); out[j].push([rx + c * ux - si * v, ry + si * ux + c * v, dd]); }
    out[2].push([rx - t0 * c, ry - t0 * si, th2]);
  }
  return out;
}

/* ====================== 2. BAŞLATMA, GİRDİ, DÜZEN ====================== */
function parkBaslat(idx, r, car) {
  if (prk) return;
  if (typeof closePanel === 'function') closePanel();
  if (typeof engineSound === 'function') engineSound(0);
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); // arkadaki düğmede odak kalmasın
  const el = document.createElement('div'); el.id = 'prk';
  el.innerHTML = '<canvas></canvas><button class="prk-cik" aria-label="Yarışı bırak">✕</button><div class="prk-tek"><span>◀ ÇEVİR ▶</span>' + PRK_SIMIT + '</div>'
    + '<div class="prk-vit"><b class="d">D</b><b class="r">R</b></div><div class="prk-fren"><b>FREN</b></div><div class="prk-gaz"><b>GAZ</b></div>'
    + '<button class="prk-el">EL<br>FRENİ</button><button class="prk-devam">DEVAM</button>';
  document.body.appendChild(el);
  const sec = q => el.querySelector(q), cv = sec('canvas');
  const d = prk = {
    idx, r, car, sek: prkSek(car.m), el, cv,
    // --- oyun durumu (hepsi düz alan; kareler arasında dışarıdan yazılabilir). Bölüme ait olanları prkKur doldurur ---
    bolum: 0, B: null, faz: 'giris', ft: 0, x: 0, y: 0, th: 0, v: 0, st: 0, kdir: 0, vites: 1, bek: 0,
    tus: { sol: 0, sag: 0, ileri: 0, geri: 0, el: 0 }, gir: { dir: 0, tut: false, gaz: 0, fren: false, vites: 1, el: false }, bas: { el: false, devam: false, cik: false }, // girdiler: dinleyiciler sadece bunları yazar
    klavye: false,                                                                                  // son sürüş girdisi klavyeden mi (bırakınca CO ile durur; dokunmatikte MOTOR ile süzülür)
    basladi: false, t: 0, durT: 0, hazir: false, temas: 0, ceza: 0, silah: true, sens: [9, 9, 9, 9, 9, 9], bitis: null, olc: null, pu: null, sonuc: [], kayit: [],
    durdu: false, cik: 0, kam: { s: 0, cx: 0, cy: 0, sMin: 0, sMax: 0, hedef: 0 },
    yol: 0, fren: false, uyari: 0, ipucuT: 0, geriGordu: false, bipT: 0, sonSn: -1, sars: 0, pop: [], kart: null, kartAcik: 0, kartTop: false, sensX: NaN, sensY: NaN, sensTh: NaN,
    olay: [], olayIz: [],                                                                           // adımın bildirdiği olaylar: parkKare boşaltır (ses, efekt)
    // --- mantık dışı: katman, girdi takibi, kare, düzen, önbellek, kalite ---
    g: cv.getContext('2d', { alpha: false }), elb: sec('.prk-el'), cikb: sec('.prk-cik'), devb: sec('.prk-devam'), tekI: sec('.prk-tek svg'), vitE: sec('.prk-vit'), gazE: sec('.prk-gaz'), frenE: sec('.prk-fren'),
    kod: new Set(), elSet: new Set(), pad: { teker: { id: null, a: null }, gaz: { id: null }, fren: { id: null } }, yut: false,
    yan: typeof yanMi === 'function' && yanMi(), dz: null, duzenKirli: false, zemin: null, son: null, kare: 0,
    hafif: false, uc: 0, bekle: 0, ham: 0, aynaHepsi: false, kil3: null, IK: null, hafifSabit: false, hq: { n: 0, a: 0, c: 0 }, cizHata: false,
  };
  prkDuzen(d); prkKur(d, 1); park3dAc(d);

  // Dinleyiciler katmanın üstünde: oyun bitince katmanla birlikte giderler. (Klavye ve pencere dinleyicileri dosyanın sonunda, oyun yokken etkisizdir.)
  const yer = e => { const q = el.getBoundingClientRect(); return [e.clientX - q.left, e.clientY - q.top, q.width || 1]; };
  const ses = () => { if (typeof audio === 'function' && typeof S !== 'undefined' && S.sound) audio(); };
  el.addEventListener('pointerdown', e => { // yakalama evresi: duraklamışken ilk dokunuş sadece duraklamayı bitirir
    if (prk !== d) return; ses();
    if (d.durdu) { prkDevam(d); d.yut = true; e.stopImmediatePropagation(); e.preventDefault(); } else d.yut = false; // o dokunuşun tıklaması da yutulur (✕, DEVAM)
  }, true);
  el.addEventListener('pointerdown', e => { // dokunmatik kumandalar: simit, vites (D / R), gaz ve fren pedalı. Kutular düzenden (prkDuzen) okunur.
    if (prk !== d || e.pointerType === 'mouse' || (e.target && e.target.closest && e.target.closest('button'))) return;
    e.preventDefault();
    const z = d.dz; if (!z.tek) return;                                                            // dokunmatik değilse kumanda yok
    const [x, y] = yer(e), ad = prkKumanda(z, x, y), p = ad && d.pad[ad];
    if (ad === 'D' || ad === 'R') { d.gir.vites = ad === 'D' ? 1 : -1; return; }                    // vites: dokununca seçilir
    if (!p || p.id !== null) return;                                                               // boş yer ve fazladan parmaklar: hiçbir şey
    p.id = e.pointerId;
    if (ad === 'teker') { p.a = null; p.mer = null; d.gir.tut = true; prkSimitOyna(d, x, y); } else prkPedal(d);
    try { el.setPointerCapture(e.pointerId); } catch (er) { /* sahte işaretçi yakalanamaz: olaylar yine katmana gelir */ }
  });
  el.addEventListener('pointermove', e => {
    if (prk !== d) return; const P = d.pad, id = e.pointerId;
    if (P.teker.id === id) { const [x, y] = yer(e); prkSimitOyna(d, x, y); return; }
    const ad = P.gaz.id === id ? 'gaz' : P.fren.id === id ? 'fren' : ''; if (!ad) return;         // pedaldan ötekine kayan parmak ötekine basar (o boşsa)
    const [x, y] = yer(e), ote = ad === 'gaz' ? 'fren' : 'gaz';
    if (P[ote].id === null && prkKumanda(d.dz, x, y) === ote) { P[ad].id = null; P[ote].id = id; prkPedal(d); }
  });
  ['pointerup', 'pointercancel'].forEach(t => el.addEventListener(t, e => {
    if (prk !== d) return; const P = d.pad;
    if (P.teker.id === e.pointerId) { P.teker.id = null; P.teker.a = null; d.gir.tut = false; }   // simit bırakıldı: adım onu yavaşça ortaya döndürür
    for (const ad of ['gaz', 'fren']) if (P[ad].id === e.pointerId) { P[ad].id = null; prkPedal(d); }
  }));
  // EL FRENİ: drift.js düğme kalıbı (basınca ya da basılı parmak üstüne kayınca basılı; kalkınca, dışına kayınca bırakılır). Her yeni basış bas.el'i kurar.
  const elb = d.elb, elBirak = e => { if (prk !== d || !d.elSet.delete(e.pointerId)) return; d.gir.el = d.elSet.size > 0; if (!d.gir.el) elb.classList.remove('on'); };
  ['pointerdown', 'pointerenter'].forEach(t => elb.addEventListener(t, e => {
    if (prk !== d) return;
    // dokunmatiğin örtük yakalaması her pointerdown'da bırakılır ki dışına kayınca pointerleave gelsin. Gerçek dokunuşta pointerenter (buttons 1) pointerdown'dan
    // önce gelir ve parmağı zaten kaydeder: bırakma o yüzden kayıt denetiminden önce yapılır.
    if (t === 'pointerdown') { e.preventDefault(); try { if (elb.hasPointerCapture(e.pointerId)) elb.releasePointerCapture(e.pointerId); } catch (er) { /* yakalama yoksa sorun değil */ } }
    if ((t === 'pointerenter' && !e.buttons) || d.elSet.has(e.pointerId)) return;
    d.elSet.add(e.pointerId); d.gir.el = true; d.bas.el = true; elb.classList.add('on');
  }));
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => elb.addEventListener(t, elBirak));
  ['pointerup', 'pointercancel'].forEach(t => el.addEventListener(t, elBirak));                    // parmak düğmenin dışında kalksa da el freni bırakılır
  // iPhone parmağın kalktığını (pointerup) bazen bildirmiyor: ekrandaki parmaklar ayrıca sayılır; simitte parmak kalmadıysa simit, hiç parmak kalmadıysa her şey bırakılır.
  const parmak = new Map();                                                                         // dokunuş kimliği → başladığı kumanda
  ['touchstart', 'touchend', 'touchcancel'].forEach(t => el.addEventListener(t, e => {
    if (prk !== d) return;
    if (t === 'touchstart') { if (!(e.target.closest && e.target.closest('button'))) e.preventDefault(); // uzun basma hareketi parmağı elden almasın
      const q = el.getBoundingClientRect(), y = typeof yanMi === 'function' && yanMi();              // dokunuşlar ekran noktasıdır: dik telefonda oyun noktasına çevrilir (yan.js)
      for (const p of e.changedTouches) parmak.set(p.identifier, prkKumanda(d.dz, (y ? p.clientY : p.clientX) - q.left, (y ? innerHeight - p.clientX : p.clientY) - q.top)); }
    const var2 = new Set([...e.touches].map(p => p.identifier)); for (const k of [...parmak.keys()]) if (!var2.has(k)) parmak.delete(k);
    if (![...parmak.values()].includes('teker')) { d.pad.teker.id = null; d.pad.teker.a = null; d.gir.tut = false; }
    if (!e.touches.length) prkPadSil(d);
  }, { passive: false }));
  d.cikb.addEventListener('click', () => { if (prk !== d) return; if (d.yut) { d.yut = false; return; } d.bas.cik = true; });
  d.devb.addEventListener('click', () => { if (prk !== d) return; if (d.yut) { d.yut = false; return; } d.bas.devam = true; });
  el.addEventListener('contextmenu', e => e.preventDefault());
  requestAnimationFrame(parkKare);
}

// Bir noktadaki dokunmatik kumanda: 'teker' (simidin dairesi, çapın %20 fazlası), 'D' / 'R' (vites kutusunun üst / alt yarısı), 'gaz', 'fren' (pedal + PAY), yoksa ''
function prkKumanda(z, x, y) {
  const t = z.tek; if (!t) return '';
  const ic = k => x >= k.x - PRK.PAY && x <= k.x + k.w + PRK.PAY && y >= k.y - PRK.PAY && y <= k.y + k.h + PRK.PAY;
  if (!z.ic3 && Math.hypot(x - t.x - t.w / 2, y - t.y - t.h / 2) <= t.w * .6) return 'teker';
  if (ic(z.vit)) return y < z.vit.y + z.vit.h / 2 ? 'D' : 'R';
  return ic(z.gaz) ? 'gaz' : ic(z.fren) ? 'fren' : z.ic3 && x < z.elk.x - PRK.PAY && y > 60 ? 'teker' : ''; // araç içi: ekranın sol yanı bütünüyle direksiyon
}
// Simit: parmağın simidin merkezine göre açısı izlenir; her hareketteki açı farkı (±180° içine sarılır) değere eklenir, böylece 180°'yi aşan dönüşler de sayılır.
// TEKER derece = tam kilit (değer ±1); kilitte fazlası yok sayılır (geri çevirince hemen açılır). Merkeze çok yakın (TEKER_OLU) parmağın açısı okunmaz.
function prkSimitOyna(d, x, y) {
  const t = d.dz.tek, p = d.pad.teker, G = d.gir, c = d.dz.ic3; if (!t) return;
  if (c && !p.mer) { p.a = null; p.mer = Math.hypot(x - c[0], y - c[1]) < c[2] * 1.2 ? [...c] : 'kay'; }           // arabanın kendi direksiyonu: üstündeyse çevrilir, başka yerdeyse sağa sola kaydırılır
  if (c && p.mer === 'kay') { if (p.a !== null) G.dir = prkSik(G.dir + (x - p.a) / PRK.KAY, -1, 1); p.a = x; return; }
  const m = c && p.mer, dx = x - (m ? m[0] : t.x + t.w / 2), dy = y - (m ? m[1] : t.y + t.h / 2); if (Math.hypot(dx, dy) < PRK.TEKER_OLU) { p.a = null; return; }
  const a = Math.atan2(dy, dx);                                                                    // ekranda y aşağı: saat yönü artı = sağa
  if (p.a !== null) G.dir = prkSik(G.dir + prkSar(a - p.a) * 180 / Math.PI / PRK.TEKER, -1, 1);
  p.a = a;
}
const prkPedal = d => { d.gir.gaz = d.pad.gaz.id !== null ? 1 : 0; d.gir.fren = d.pad.fren.id !== null; };
// Basılı tutulan her şey bırakılır (odak gitti, duraklama): tuşlar, pedallar, simidin parmağı, basış bayrakları, parmak kayıtları. Simit kendi kendine ortaya döner,
// araba süzülerek durur. Seçili vites kalır.
function prkElSil(d) {
  const T = d.tus, G = d.gir, b = d.bas, P = d.pad; T.sol = T.sag = T.ileri = T.geri = T.el = 0; G.gaz = 0; G.fren = G.tut = G.el = false; b.el = b.devam = b.cik = false;
  d.kod.clear(); d.elSet.clear(); P.teker.id = P.gaz.id = P.fren.id = null; P.teker.a = null; d.elb.classList.remove('on');
}
// Dokunmatikte basılı ne varsa bırakılır. Puan kartı açılınca kumandalar gizlenir: "PARK ET"e basan parmağın kalktığı düğmeye bildirilmez, el freni sonraki bölümde çekili kalırdı.
function prkPadSil(d) { const G = d.gir, P = d.pad; G.gaz = 0; G.fren = G.tut = G.el = false; d.elSet.clear(); P.teker.id = P.gaz.id = P.fren.id = null; P.teker.a = null; d.elb.classList.remove('on'); }
function prkDurakla(d) { // sekme gizlendi, sayfa kapanıyor ya da telefon çevrildi
  prkElSil(d); if (d.durdu) return; d.durdu = true;
  if (typeof engineSound === 'function') engineSound(0);                                           // gizli sekmede kare gelmez: motor burada susar
}
function prkDevam(d) { if (d.durdu) { d.durdu = false; prkElSil(d); } }
// Düzen: tuval boyu, çentik payları, kumanda kutuları. Ölçü, dpr ya da çentik gerçekten değiştiyse yeniden kurar; oyun mantığına dokunmaz.
function prkDuzen(d) {
  const cv = d.cv, w = cv.clientWidth || innerWidth, h = cv.clientHeight || innerHeight, dpr = Math.min(2, devicePixelRatio || 1), z0 = d.dz;
  if (z0 && !d.duzenKirli && z0.w === w && z0.h === h && z0.dpr === dpr) return z0;
  d.duzenKirli = false;
  const cs = getComputedStyle(d.el), px = k => parseFloat(cs[k]) || 0, pay = { sl: px('paddingLeft'), sr: px('paddingRight'), st: px('paddingTop'), sb: px('paddingBottom') }; // çentik payları: #prk'nin iç boşluğu (park.css)
  const P = PRK, dok = matchMedia('(hover: none), (pointer: coarse)').matches, alt = h - pay.sb, sag = w - pay.sr, kut = (x, y, kw, kh) => (dok ? { x, y, w: kw, h: kh } : null);
  const cw = Math.round(w * dpr), ch = Math.round(h * dpr); if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
  return d.dz = { w, h, dpr, dok, pay, no: z0 ? z0.no + 1 : 1,                                     // kumanda kutuları (park.css ile aynı; dokunmatik değilse null)
    tek: kut(pay.sl + P.T_SOL, alt - P.T_ALT - P.T_CAP, P.T_CAP, P.T_CAP),                         // simit
    vit: kut(sag - P.V_SAG - P.V_EN, alt - P.V_ALT - P.V_BOY, P.V_EN, P.V_BOY),                    // vites: üst yarı D, alt yarı R
    gaz: kut(sag - P.G_SAG - P.G_EN, alt - P.P_ALT - P.G_BOY, P.G_EN, P.G_BOY),                    // gaz pedalı
    fren: kut(sag - P.F_SAG - P.F_EN, alt - P.P_ALT - P.F_BOY, P.F_EN, P.F_BOY),                   // fren pedalı
    elk: kut(sag - P.E_SAG - P.E_EN, alt - P.E_ALT - P.E_EN, P.E_EN, P.E_EN) };                    // EL FRENİ
}
// Bölümü kur: araba başlangıç pozunda donuk bekler, kamera hedefin dibinden (en büyük ölçek) başlar
function prkKur(d, no) {
  const B = prkBolum(no, d.r);
  Object.assign(d, { bolum: no, B, faz: 'giris', ft: 0, x: B.bas.x, y: B.bas.y, th: B.bas.th, v: 0, st: 0, kdir: 0, vites: 1, bek: 0, basladi: false, t: 0, durT: 0, hazir: false, temas: 0, ceza: 0, silah: true,
    sens: [9, 9, 9, 9, 9, 9], sensX: NaN, sensY: NaN, sensTh: NaN, bitis: null, olc: null, pu: null, kart: null, kartAcik: 0, kartTop: false, yol: 0, fren: false, uyari: 0, ipucuT: 0, bipT: 0, sonSn: -1, sars: 0, pop: [] });
  d.gir.vites = 1;                                                                                  // her bölüm D vitesinde başlar
  const km = prkKamera(B, d.sek, d, d.dz); Object.assign(d.kam, { s: km.sMax, cx: km.cx, cy: km.cy, sMin: km.sMin, sMax: km.sMax, hedef: km.s });
  prkOlayEkle(d, { ad: 'bolum', no });
}
const prkOlayEkle = (d, o) => { if (d.olay.length < 240) d.olay.push(o); };                        // kuyruk parkKare'de boşalır; doğrudan adımlanırsa (sınama) taşmaz

/* ====================== 3. ADIM: BÜTÜN OYUN MANTIĞI ====================== */
// Sıra (TASARIM 4): 0 sayaçlar, kamera, basışlar, giriş / kart · 1 direksiyon · 2 hız · 3 hareket ve çarpışma · 4 saat ve park kuralı · 5 sensörler ve bip
function parkAdim(dt) {
  const d = prk; if (!d || d.durdu) return;
  const P = PRK, s = d.sek, B = d.B, T = d.tus, G = d.gir, b = d.bas, elBas = b.el, devamBas = b.devam, cikBas = b.cik;
  b.el = b.devam = b.cik = false;
  /* 0) sayaçlar, kamera, çıkış, giriş, kart */
  d.ft += dt; d.cik = Math.max(0, d.cik - dt); d.uyari = Math.max(0, d.uyari - dt); d.ipucuT = Math.max(0, d.ipucuT - dt); d.sars = Math.max(0, d.sars - dt);
  if (d.pop.length) { for (const p of d.pop) p.life -= dt; if (d.pop[0].life <= 0) d.pop = d.pop.filter(p => p.life > 0); }
  const km = prkKamera(B, s, d, d.dz), K = d.kam; // kart açılınca çapanın sola kayması yumuşak (yarım piksele gelince oturur: görüntü önbelleği her karede yenilenmesin)
  K.cx = d.faz === 'kart' && Math.abs(km.cx - K.cx) > .5 ? K.cx + (km.cx - K.cx) * (1 - Math.exp(-dt / P.KAM_KAY)) : km.cx; K.cy = km.cy; K.sMin = km.sMin; K.sMax = km.sMax; K.hedef = km.s;
  K.s = prkSik(K.s + (km.s - K.s) * (1 - Math.exp(-dt / P.KAM_TAU)), km.sMin, Math.min(km.sMax, km.sUst));
  if (cikBas) { if (d.cik > 0) { parkBitir(true); return; } d.cik = P.CIK; prkOlayEkle(d, { ad: 'cik' }); }   // ✕ / Esc: ilk basış kurar, süresi dolmadan ikincisi bırakır
  if (d.faz === 'giris') { if (d.ft >= P.GIRIS) { d.faz = 'surus'; d.ft = 0; prkOlayEkle(d, { ad: 'surus', no: d.bolum }); } return; } // basışlar yutulur
  if (d.faz === 'kart') { // sahne donuk; satırlar sırayla açılır; .8 sn'den önceki basışlar yutulur; kendi kendine ilerlemez
    const n = d.kart.satir.length, acik = Math.min(n, Math.max(0, Math.floor((d.ft - .35) / .08) + 1));
    if (acik > d.kartAcik) { d.kartAcik = acik; prkOlayEkle(d, { ad: 'kartSatir', i: acik }); }
    if (!d.kartTop && d.ft >= .35 + .08 * n + .4) { d.kartTop = true; prkOlayEkle(d, { ad: 'kartToplam', puan: d.pu.puan }); }
    if (d.ft >= P.KART_AC && (elBas || devamBas)) { if (d.bolum < 3) prkKur(d, d.bolum + 1); else parkBitir(false); }
    return;
  }
  /* 1) direksiyon: klavyenin sanal direksiyonu + simit (bırakılınca yavaşça ortaya döner); teker hedefi izler */
  const kd = (T.sag ? 1 : 0) - (T.sol ? 1 : 0), kh = kd === 0 || d.kdir * kd < 0 ? P.ST_GERI : P.ST_HIZ;
  d.kdir += prkSik(kd - d.kdir, -kh * dt, kh * dt);
  if (!G.tut && G.dir) { const a = Math.abs(G.dir); G.dir -= Math.sign(G.dir) * Math.min(a, (P.DON[0] + P.DON[1] * a) * dt); }
  d.st += prkSik(prkSik(G.dir + d.kdir, -1, 1) - d.st, -P.ST_KOL * dt, P.ST_KOL * dt);
  /* 2) hız: el freni ve fren pedalı > gidişin tersine gaz önce frenler > vites ve çekiş > bırakınca durur (tuşla CO, dokunmatikte motor freni MOTOR)
     Tuşlar tam gazdır ve vitesi kendileri seçer (↑ D, ↓ R); dokunmatikte gaz seçili vitesin yönüne gider. Seçili vites araba dururken hemen takılır. */
  const kk = (T.ileri ? 1 : 0) - (T.geri ? 1 : 0), sec = G.vites < 0 ? -1 : 1, gaz = kk ? 1 : prkSik(+G.gaz || 0, 0, 1), yon = kk || (gaz > 0 ? sec : 0);
  const el = !!(G.el || T.el), fren = !kk && !!G.fren, v0 = Math.abs(d.v), dur = a => { d.v -= Math.sign(d.v) * Math.min(Math.abs(d.v), a * dt); };
  if (kk) d.klavye = true; else if (gaz || fren) d.klavye = false;
  if (yon && !d.basladi) d.basladi = true;                                                         // saat ilk gazla başlar
  d.bek = Math.max(0, d.bek - dt);
  if (!kk && sec !== d.vites && v0 < P.DUR_V) prkVitesTak(d, sec);
  if (el || fren) dur(P.BR);                                                                        // durunca durur: sürünme yok
  else if (yon) {
    if (d.v * yon < -.02) dur(P.BR);
    else {
      if (d.vites !== yon) { prkVitesTak(d, yon); G.vites = yon; }
      if (d.bek <= 0) { const vh = yon * Math.pow(gaz, P.KOL_US) * (yon > 0 ? P.VF : P.VR), iv = Math.abs(d.v) < Math.abs(vh) ? P.AF : P.CO; d.v += prkSik(vh - d.v, -iv * dt, iv * dt); }
    }
  } else dur(d.klavye ? P.CO : P.MOTOR);
  { const v1 = Math.abs(d.v), suzul = !el && !fren && !yon && !d.klavye; d.fren = v1 > P.DUR_V && (el || fren || (v1 < v0 && !suzul)); } // fren lambası: frenlerken (duran arabada, süzülürken yanmaz)
  /* 3) hareket ve çarpışma: dokunan araba olduğu yerde durur, hiçbir şey itilmez */
  if (d.v) {
    const ds = d.v * dt, dth = ds / s.L * Math.tan(d.st * P.DMAX), thM = d.th + dth / 2, th = d.th + dth, t0 = s.tek[0];
    const nx = d.x + t0 * Math.cos(d.th) + ds * Math.cos(thM) - t0 * Math.cos(th), ny = d.y + t0 * Math.sin(d.th) + ds * Math.sin(thM) - t0 * Math.sin(th);
    const a = prkAciklik(s, nx, ny, th, B.engel, 1.5);
    if (a.d < 0) { const hiz = Math.abs(d.v);
      if (hiz >= .1 && d.silah) { const carpma = hiz >= 1, n = prkTemasYer(s, d, a.kim); d.temas++; d.ceza += carpma ? P.CARPMA : P.TEMAS; d.silah = false; if (carpma) d.sars = .15;
        d.pop.push({ x: n[0], y: n[1], yazi: carpma ? 'Çarptın! −10' : 'Sürttün! −5', life: .9 }); prkOlayEkle(d, { ad: 'temas', carpma, hiz, x: n[0], y: n[1], kim: a.kim.tip }); }
      d.v = 0; }
    else { d.x = nx; d.y = ny; d.th = th; d.yol += Math.abs(ds); if (a.d > P.SILAH) d.silah = true; }
  }
  /* 4) saat, park hazır mı, park / süre */
  if (d.basladi) d.t += dt;
  d.durT = Math.abs(d.v) < P.DUR_V ? d.durT + dt : 0;
  const olc = d.olc = prkOlc(B, s, d), hazir = d.basladi && d.durT >= P.DUR_T && olc.ic >= P.IC_MIN;
  if (hazir && !d.hazir) prkOlayEkle(d, { ad: 'hazir' });
  d.hazir = hazir;
  if (elBas) { if (hazir) { prkBolumBitir(d, 'park'); return; } if (Math.abs(d.v) < P.DUR_V && olc.ic < P.IC_MIN) { d.uyari = P.UYARI; prkOlayEkle(d, { ad: 'uyari' }); } }
  if (d.t >= P.LIMIT) { prkBolumBitir(d, 'sure'); return; }
  if (d.t >= P.LIMIT - 10) { const kalan = Math.ceil(P.LIMIT - d.t); if (kalan !== d.sonSn) { d.sonSn = kalan; prkOlayEkle(d, { ad: 'sonSn', kalan }); } }
  /* 5) sensörler ve bip (poz değişmediyse sensör yeniden ölçülmez) */
  if (d.sensX !== d.x || d.sensY !== d.y || d.sensTh !== d.th) { d.sens = prkSensor(s, d.x, d.y, d.th, B.engel); d.sensX = d.x; d.sensY = d.y; d.sensTh = d.th; }
  const i0 = d.vites < 0 ? 0 : 3, yakin = Math.min(d.sens[i0], d.sens[i0 + 1], d.sens[i0 + 2]);
  if (!d.basladi || yakin >= P.SENS[0] || d.durT > 1) d.bipT = 0;
  else if ((d.bipT -= dt) <= 0) { d.bipT = yakin < P.SENS[2] ? .075 : .1 + .4 * (yakin - .3) / .9; prkOlayEkle(d, { ad: 'bip', d: yakin, geri: d.vites < 0 }); }
}
// Vitesi tak: araba durur, VBEK kadar çekiş yok, vites sesi; 1. bölümde geri ilk kez takılınca kılavuz çizgilerinin sözü
function prkVitesTak(d, yon) {
  d.vites = yon; d.bek = PRK.VBEK; d.v = 0; prkOlayEkle(d, { ad: 'vites', yon });
  if (yon < 0 && d.bolum === 1 && !d.geriGordu) { d.geriGordu = true; d.ipucuT = PRK.IPUCU; }
}
// Dokunma noktası (yaklaşık): arabanın o engele en yakın yeri, köşe yarıçapı kadar dışarıda. Sadece yazı ve kıvılcım yeri için.
function prkTemasYer(s, c, o) {
  const P = prkArabaPoly(s, c.x, c.y, c.th), r = prkPolyMesafe(P, o.poly, prkKenar(P), o.ek), dx = r.qx - r.px, dy = r.qy - r.py, L = Math.hypot(dx, dy);
  return L > 1e-6 ? [r.px + dx / L * PRK.RC, r.py + dy / L * PRK.RC] : [r.px, r.py];
}
// Bölüm bitti (park edildi ya da süre doldu): ölç, puanla, karta geç
function prkBolumBitir(d, neden) {
  const B = d.B; d.bitis = neden; d.olc = prkOlc(B, d.sek, d); d.pu = prkPuan(d.olc, d.t, B.par, d.ceza); d.sonuc.push(d.pu.puan);
  d.kayit.push({ no: d.bolum, puan: d.pu.puan, p: d.pu.p, ters: d.pu.ters, tam: d.pu.tam, olc: d.olc, t: d.t, temas: d.temas, ceza: d.ceza, bitis: neden });
  prkPadSil(d);
  d.kart = prkKartYap(d); d.kartAcik = 0; d.kartTop = false;
  d.v = 0; d.fren = false; d.faz = 'kart'; d.ft = 0; d.uyari = d.ipucuT = d.bipT = 0;             // park edildi: el freni çekili, ayak frende değil (fren lambası söner)
  prkOlayEkle(d, { ad: neden, puan: d.pu.puan });
}

/* ---- yazılar: kart satırları ve sonuç özeti aynı cümleleri kullanır ---- */
const prkSaat = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const prkIcYazi = o => (o.ic >= .995 ? 'tamamı çizgide' : `%${Math.round(o.ic * 100)} içeride`);
const prkOrtYazi = (o, no) => { const n = Math.round(Math.abs(o.yan) * 100); return Math.abs(o.yan) <= PRK.ORT0 ? 'tam ortada' : no === 2 ? `${n} cm ${o.yan > 0 ? 'kaldırıma yakın' : 'kaldırımdan uzak'}` : `${n} cm ${o.yan > 0 ? 'sağda' : 'solda'}`; };
const prkAciYazi = o => (Math.abs(o.da) <= PRK.ACI0 ? 'dümdüz' : `${Math.abs(o.da).toFixed(1).replace('.', ',')}° eğri`);
const prkDerYazi = o => (Math.abs(o.boy) <= PRK.DER0 ? 'tam yerinde' : `${Math.round(Math.abs(o.boy) * 100)} cm ${o.boy > 0 ? 'önde' : 'geride'}`);
const prkNot = (puan, bitis) => (bitis === 'sure' ? ['SÜRE DOLDU', '#ff8a7a'] : puan >= 95 ? ['KUSURSUZ!', '#6fdc7a'] : puan >= 85 ? ['USTA İŞİ', '#6fdc7a'] : puan >= 70 ? ['FENA DEĞİL', '#ffc629'] : puan >= 50 ? ['İDARE EDER', '#ffc629'] : puan >= 25 ? ['YAMUK OLDU', '#ff8a7a'] : ['PARK EDEMEDİN', '#ff8a7a']);
// Puan kartının içeriği (bölüm bitince bir kez kurulur; çizim sadece okur). satir: [ad, ölçülen, puan, en çok]
function prkKartYap(d) {
  const P = PRK, o = d.olc, pu = d.pu, p = pu.p, no = d.bolum, tam = pu.tam, hedef = d.r.puan, toplam = d.sonuc.reduce((a, c) => a + c, 0), [not, renk] = prkNot(pu.puan, d.bitis);
  const satir = [['İçeride', prkIcYazi(o), p.ic, P.IC], ['Ortalama', tam ? prkOrtYazi(o, no) : '—', p.ort, P.ORT], ['Açı', tam ? prkAciYazi(o) : '—', p.aci, P.ACI], ['Derinlik', tam ? prkDerYazi(o) : '—', p.der, P.DER], ['Süre', tam ? prkSaat(d.t) : '—', p.sure, P.SURE]];
  if (d.temas) satir.push(['Temas', `${d.temas} temas`, -d.ceza, 0]);
  if (pu.ters) satir.push(['Ters park', '', -pu.ters, 0]);
  const alt = no < 3 ? (toplam >= hedef ? 'Hedefi geçtin, gerisi şov!' : `Kalan ${3 - no} parkta ${hedef - toplam} puan lazım`) : toplam >= hedef ? 'Hedefi geçtin!' : `${hedef - toplam} puan eksik kaldı`;
  return { baslik: `${d.B.ad}  ${no}/3`, not, renk, satir, puan: pu.puan, toplam: `Toplam ${toplam} · Hedef ${hedef}`, alt, gecti: toplam >= hedef };
}
// Bir bölümün kayıpları, kalem kalem. Tam değilse ince puanlar (ortalama, açı, derinlik, süre) "içeride"ye, ters parkta "ters"e yazılır.
function prkKayip(k) {
  const P = PRK, p = k.p, ince = P.ORT + P.ACI + P.DER + P.SURE, L = { ic: P.IC - p.ic, ters: 0, temas: k.ceza, ort: 0, aci: 0, der: 0, sure: 0 };
  if (k.ters) L.ters = k.ters + ince; else if (!k.tam) L.ic += ince;
  else { L.ort = P.ORT - p.ort; L.aci = P.ACI - p.aci; L.der = P.DER - p.der; L.sure = P.SURE - p.sure; }
  return L;
}
function prkKayipYazi(k) { // "en çok kayıp: 7 cm sağda (−9)"
  const L = prkKayip(k), on = k.bitis === 'sure' ? 'süre doldu, ' : ''; let en = k.ters ? 'ters' : !k.tam ? 'ic' : '';
  if (!en) for (const a in L) if (L[a] > 0 && (!en || L[a] > L[en])) en = a;
  if (!en) return on + 'kusursuz';
  const metin = { ic: 'çizgiden taştın', ters: 'ters park', temas: `${k.temas} temas`, ort: prkOrtYazi(k.olc, k.no), aci: prkAciYazi(k.olc), der: prkDerYazi(k.olc), sure: 'yavaş kaldın' }[en];
  return `${on}en çok kayıp: ${metin} (−${L[en]})`;
}

/* ====================== 4. KARE, OLAYLAR, SES KANCALARI ====================== */
function parkKare(now) {
  const d = prk; if (!d) return;
  const ham = d.son === null ? 0 : now - d.son, dt = ham > 0 ? Math.min(.05, ham / 1000) : 0; d.son = now; d.kare++;
  d.ham = ham; if (!d.uc) { d.bekle += dt; if (d.faz === 'giris') d.ft = 0; if (d.bekle > 15) d.uc = 2; } // 3D yükleniyor: giriş afişi bekler; gelmezse eski kuşbakışı
  if (!d.durdu) for (let i = 0; i < PRK.ALT && prk === d; i++) parkAdim(dt / PRK.ALT);
  if (prk !== d) return;                                                                          // oyun bu karede bitti: katman kalktı
  if (d.olay.length) for (const o of d.olay.splice(0)) { if (d.olayIz.length < 600) d.olayIz.push(o.ad + (o.carpma ? ':carpma' : '')); prkOlay(d, o); }
  if (typeof engineSound === 'function') engineSound(d.durdu || d.faz === 'kart' ? 0 : .1 + .45 * Math.abs(d.v) / 3.5);
  prkDugmeler(d);
  const c0 = performance.now();                                                                   // sadece hafif kip ölçümü için (oyun mantığı saate bakmaz)
  try { parkCiz(now); } catch (e) { if (!d.cizHata) { d.cizHata = true; console.error('park çizim: ' + (e && e.stack || e)); } }
  prkHafifOlc(d, ham, performance.now() - c0);
  requestAnimationFrame(parkKare);
}
// Tek ses kapısı: ses açıksa ve ses bağlamı varsa çalar, hata yutulur
function prkSes(fn) { if (typeof S !== 'undefined' && S.sound && typeof audio === 'function' && audio()) try { fn(); } catch (e) { /* ses yoksa sessiz */ } }
// Adımın bildirdiği olaylar: tek seferlik sesler (TASARIM 7). Efektler (kıvılcım, parlama) da buraya bağlanır; o.x, o.y dünya koordinatıdır.
// Olaylar: bolum, surus, vites { yon }, temas { carpma, hiz, x, y, kim }, hazir, uyari, cik, sonSn { kalan }, bip { d, geri }, park / sure { puan }, kartSatir { i }, kartToplam { puan }
function prkOlay(d, o) {
  switch (o.ad) {
    case 'bip': prkSes(() => tone(o.geri ? 1480 : 1100, 0, .05, 'square', .04)); break;
    case 'vites': prkSes(() => { gurultu(0, .06, 220, .2, 'lowpass'); tone(90, 0, .05, 'sine', .1); }); break;
    case 'temas': prkSes(() => { if (o.carpma) { gurultu(0, .3, 180, .5, 'lowpass'); tone(70, 0, .2, 'sine', .25); } else gurultu(0, .18, 900, .25); }); break;
    case 'hazir': prkSes(() => { tone(880, 0, .07); tone(1320, .07, .1); }); break;
    case 'park': prkSes(() => { for (let i = 0; i < 5; i++) gurultu(i * .035, .02, 2400, .18); }); break;
    case 'sure': prkSes(() => sfx('no')); break;
    case 'sonSn': prkSes(() => tone(990, 0, .04, 'square', .05)); break;
    case 'kartSatir': prkSes(() => tone(520, 0, .03, 'square', .03)); break;
    case 'kartToplam': prkSes(() => sfx(o.puan >= 85 ? 'perfect' : o.puan >= 50 ? 'coin' : 'no')); break;
  }
}
// Dokunmatik kumandaların ve düğmelerin görünüşü: sınıflar, yazılar, simidin dönüşü sadece değişince yazılır
function prkDugmeler(d) {
  const koy = (e, ad, v) => { if (e['_' + ad] !== v) { e['_' + ad] = v; e.classList.toggle(ad, v); } }, yaz = (e, t) => { if (e._yazi !== t) { e._yazi = t; e.innerHTML = t; } };
  const kart = d.faz === 'kart', hz = d.faz === 'surus' && d.hazir, tasi = (e, t) => { if (e._tr !== t) { e._tr = t; e.style.transform = t; } };
  koy(d.el, 'kart', kart); koy(d.elb, 'hazir', hz); koy(d.cikb, 'kur', d.cik > 0); koy(d.devb, 'acik', kart && d.ft >= PRK.KART_AC);
  yaz(d.elb, hz ? 'PARK<br>ET' : 'EL<br>FRENİ'); yaz(d.devb, d.bolum >= 3 ? 'BİTİR' : 'DEVAM');
  tasi(d.tekI, `rotate(${(prkSik(d.gir.dir + d.kdir, -1, 1) * PRK.TEKER).toFixed(1)}deg)`);
  koy(d.vitE, 'r', d.gir.vites < 0); koy(d.gazE, 'on', d.gir.gaz > 0); koy(d.frenE, 'on', !!d.gir.fren);
}
// Hafif kip: ilk 120 sürüş karesinde HEM kare aralığı ortalaması 20 ms'den uzun HEM de çizim süresi ortalaması 7 ms'den uzunsa gece katmanı atlanır.
// Düşük güç kipindeki 30 kare/sn (çizim ucuzken) hafif kipe geçirmez. 100 ms'den uzun aralıklar sayılmaz. prk.hafifSabit dondurur.
function prkHafifOlc(d, ham, ciz) {
  const q = d.hq; if (d.hafifSabit || d.hafif || q.n >= 120 || d.faz !== 'surus' || d.durdu || !(ham > 0) || ham > 100) return;
  q.a += ham; q.c += ciz; if (++q.n === 120 && q.a / 120 > 20 && q.c / 120 > 7) d.hafif = true;
}

// Klavye: tek dinleyici, yakalama evresinde, dosya yüklenince kaydolur; oyun yokken hiçbir şey yapmaz. Basılı tutma tekrarı yok sayılır.
function prkTus(e) {
  const d = prk; if (!d) return;
  e.stopImmediatePropagation();
  const k = PRK_TUS[e.code];
  if (e.type === 'keyup') { if (k) e.preventDefault(); if (k && d.kod.delete(e.code) && k !== 'cik') { let var2 = 0; d.kod.forEach(c => { if (PRK_TUS[c] === k) var2 = 1; }); d.tus[k] = var2; } return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return;                                                 // tarayıcı kısayolları oyuna girdi sayılmaz
  if (k || e.code === 'Tab') e.preventDefault();
  if (e.repeat) return;
  if (typeof audio === 'function' && typeof S !== 'undefined' && S.sound) audio();
  if (d.durdu) { prkDevam(d); return; }                                                           // duraklamışken ilk tuş sadece duraklamayı bitirir
  if (!k || d.kod.has(e.code)) return;
  d.kod.add(e.code);
  if (k === 'cik') d.bas.cik = true; else { d.tus[k] = 1; if (k === 'el') d.bas.el = true; }
}
addEventListener('keydown', prkTus, true); addEventListener('keyup', prkTus, true);
document.addEventListener('visibilitychange', () => { if (prk && document.hidden) prkDurakla(prk); });
addEventListener('pagehide', () => { if (prk) prkDurakla(prk); });
addEventListener('blur', () => { if (prk) prkElSil(prk); });                                       // odak gitti: basılı ne varsa bırakılır, oyun durmaz
['yan', 'resize'].forEach(t => addEventListener(t, () => { // ölçü değişti: düzen bir sonraki karede yenilenir; telefon dik / yan çevrildiyse oyun durur
  const d = prk; if (!d) return; d.duzenKirli = true;
  const y = typeof yanMi === 'function' && yanMi(); if (y !== d.yan) { d.yan = y; prkDurakla(d); }
}));

/* ====================== 5. BİTİŞ VE SONUÇ ====================== */
// Oyunu bitirir (üçüncü kart onaylandı ya da ✕ ile bırakıldı). Biten bölümlerin puanı kalır, oynanmayanlar 0 sayılır.
function parkBitir(yarida) {
  const d = prk; if (!d) return;
  prk = null;
  if (typeof engineSound === 'function') engineSound(0);
  if (d.uc === 1 && prk3) prk3.birak(); d.uc = d.uc || 2;
  d.el.remove();
  const sonuc = d.sonuc.slice(0, 3); while (sonuc.length < 3) sonuc.push(0);
  const toplam = sonuc[0] + sonuc[1] + sonuc[2];
  turSonuc('park', d.idx, d.r, d.car, toplam, sonuc, prkSonuc(d, sonuc, toplam));
}
// Sonuç penceresi için: ozet (üç satır) ve ipucu (kaybedince gösterilen tek cümle: koşu boyunca en çok puan götüren kalem)
function prkSonuc(d, sonuc, toplam) {
  const top = { ic: 0, ters: 0, temas: 0, ort: 0, aci: 0, der: 0, sure: 0 }; let satir = '';
  for (let no = 1; no <= 3; no++) { const k = d.kayit[no - 1];
    if (k) { const L = prkKayip(k); for (const a in L) top[a] += L[a]; }
    satir += `<p><b>${no}. ${PRK_BOLUM[no].oz}: ${sonuc[no - 1]}</b> · ${k ? prkKayipYazi(k) : 'yarıda bıraktın'}</p>`; }
  let en = 'ic'; for (const a in top) if (top[a] > top[en]) en = a;
  const eksik = d.r.puan - toplam;
  return { ozet: `<div class="prk-ozet">${satir}</div>`, ipucu: (eksik > 0 && eksik <= 15 ? `Az kaldı, ${eksik} puan eksik. ` : '') + PRK_IPUCU[d.kayit.length < 3 ? 'yarida' : en] };
}

/* ====================== 6. ÇİZİM ======================
   Her şey sadece okur: d (durum), d.dz (düzen, prkDuzen), d.kam (kamera: s, cx, cy). Oyun mantığına hiçbir şey yazmaz.
   Rastgelelik tohumludur (prkRas); zamanla değişen her şey `now`dan ya da durumun sayaçlarından (ft, sars, pop.life) gelir: aynı durum aynı resmi verir.
   Katmanlar (TASARIM 6): 1 temizle (görüş önbelleğin dışına taşarsa) · 2 zemin (bölüm başına önbellek: asfalt, çizgiler, kaldırımlar, dükkânlar, park etmiş arabalar, lambalar)
   · 3 kendi araban (driftArabaCiz) · 4 gece (çeyrek çözünürlüklü karanlık; ışık haritası ve arabanın ışık havuzları onu siler; d.hafif ise hiç çizilmez)
   · 5 ışıklı olanlar (lamba parlamaları, far huzmesi, yeşil kutu, köşeler, kılavuz, sensör yayları, arabanın lambaları, kıvılcım, park halkası) · 6 gösterge, söz, afiş, kart, perde.
   Önbellekler: zemin (dünya x -1,2..29,2, y -7,4..13,7; en çok 4,5 MP), ışık haritası (8 px/m), doku karoları ve parlama damgaları (sayfa başına bir kez), gece tuvali (oyun başına bir kez).
   Karede gradyan, shadowBlur, filtre ve tuval yaratma yok (driftArabaCiz'in kendi gövde gradyanı hariç). */
const PRK_Z = { x: -1.2, y: -7.4, w: 30.4, h: 21.1, ik: 8 };                                  // önbellek dünyası (m) ve ışık haritası ölçeği (px/m)
const PRK_DUKKAN = { // karşı sıradaki dükkânlar: [x0, x1, ad, tabela, yazı, ışık (0: kapalı), tente]
  1: [[-1.2, 6.6, 'AKÜCÜ', '#c0392b', '#fff', 1, 1], [6.6, 14.4, 'OTO YIKAMA', '#2f7fd6', '#fff', .8, 0], [14.4, 21.6, 'EKSPERTİZ', '#1f9a8a', '#fff', 0, 1], [21.6, 29.2, 'YEDEK PARÇA', '#e6b422', '#1d1f26', 1, 1]],
  2: [[-1.2, 6.8, 'OTO LASTİK', '#e6b422', '#1d1f26', 1, 1], [6.8, 14.2, 'ÇAY OCAĞI', '#c0392b', '#fff', 1, 1], [14.2, 21.8, 'OTO ELEKTRİK', '#2f7fd6', '#fff', .7, 1], [21.8, 29.2, 'KÖFTECİ', '#2b8a3a', '#fff', 1, 1]],
  3: [[-1.2, 7, 'TORNACI', '#8450b8', '#fff', 0, 0], [7, 14.6, 'BOYA KAPORTA', '#c0392b', '#fff', .7, 1], [14.6, 21.6, 'OTO CAM', '#2f7fd6', '#fff', 0, 0], [21.6, 29.2, 'MOTOR REKTİFİYE', '#f58a1f', '#1d1f26', .6, 1]],
};
let PRK_KARO = null, PRK_DAMGA = null, PRK_GORUS = true; // PRK_GORUS false: ekran görüntüsü önbelleği yerine dünya önbelleği her karede çizilir (eski yol; ölçüm karşılaştırması için)
const prkRas = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* ---- çizim yardımcıları (dünya biriminde, metre) ---- */
const prkDolu = (q, c, x, y, w, h, r) => { q.fillStyle = c; if (r) { q.beginPath(); q.roundRect(x, y, w, h, r); q.fill(); } else q.fillRect(x, y, w, h); };
const prkYuvar = (q, c, x, y, r) => { q.fillStyle = c; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); };
const prkHat = (q, c, lw, P, kesik) => { q.strokeStyle = c; q.lineWidth = lw; q.lineCap = 'round'; q.lineJoin = 'round'; q.setLineDash(kesik || []); q.beginPath(); P.forEach((p, i) => (i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1]))); q.stroke(); q.setLineDash([]); };
const prkLevha = (q, t, x, y, boy, c, a = 0, kalin = 900) => { q.save(); q.translate(x, y); q.rotate(a); q.scale(boy / 100, boy / 100); q.font = `${kalin} 100px "Segoe UI", Arial`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = c; q.fillText(t, 0, 0); q.restore(); };
const prkLevhaEn = (q, t, boy, kalin = 900) => { q.font = `${kalin} 100px "Segoe UI", Arial`; return q.measureText(t).width * boy / 100; };
const prkHale = (q, x, y, r, c0, c1) => { const gr = q.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, c0); gr.addColorStop(1, c1); q.fillStyle = gr; q.fillRect(x - r, y - r, 2 * r, 2 * r); };
const prkBant = (q, x0, x1, y, yari, a, c = '10,11,16') => { const gr = q.createLinearGradient(0, y - yari, 0, y + yari); gr.addColorStop(0, `rgba(${c},0)`); gr.addColorStop(.5, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`); q.fillStyle = gr; q.fillRect(x0, y - yari, x1 - x0, 2 * yari); };
const prkGolge = (q, x0, y0, x1, y1, yon, a) => { const gr = yon === 'y' ? q.createLinearGradient(0, y0, 0, y1) : q.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, `rgba(6,7,12,${a})`); gr.addColorStop(1, 'rgba(6,7,12,0)'); q.fillStyle = gr; q.fillRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0)); };

/* ---- doku karoları ve parlama damgaları: sayfa başına bir kez ---- */
function prkKarolar() {
  if (PRK_KARO) return PRK_KARO;
  const yap = (taban, km, n, tohum, ek) => { const c = document.createElement('canvas'); c.width = c.height = 256; const q = c.getContext('2d'), ras = prkRas(tohum); q.fillStyle = taban; q.fillRect(0, 0, 256, 256); if (ek) ek(q, ras);
    for (let i = 0; i < n; i++) { const s = 1 + ras() * 1.8; q.fillStyle = `rgba(${ras() < .5 ? '255,255,255' : '0,0,0'},${(ras() * .085).toFixed(3)})`; q.fillRect(ras() * 256, ras() * 256, s, s); } return { c, km }; };
  const tas = (q, ras, n, r0, r1, a) => { for (let i = 0; i < n; i++) { q.fillStyle = `rgba(${ras() < .45 ? '205,210,222' : '6,7,10'},${(a * (.5 + ras() * .5)).toFixed(3)})`; q.beginPath(); q.arc(ras() * 256, ras() * 256, r0 + ras() * (r1 - r0), 0, 7); q.fill(); } };
  const tugla = (q, ras, nx, ny, kay, cizgi, ton) => { const bw = 256 / nx, bh = 256 / ny;
    for (let j = 0; j < ny; j++) for (let i = 0; i <= nx; i++) { q.fillStyle = `rgba(${ras() < .5 ? '255,255,255' : '0,0,0'},${(ras() * ton).toFixed(3)})`; q.fillRect(i * bw - (j % 2) * kay * bw, j * bh, bw, bh); }
    q.strokeStyle = cizgi; q.lineWidth = 1.6; q.beginPath(); for (let j = 0; j <= ny; j++) { q.moveTo(0, j * bh); q.lineTo(256, j * bh); }
    for (let j = 0; j < ny; j++) for (let i = 0; i <= nx; i++) { const x = i * bw - (j % 2) * kay * bw; q.moveTo(x, j * bh); q.lineTo(x, (j + 1) * bh); } q.stroke(); };
  return (PRK_KARO = {
    asfalt: yap('#2b2f3a', 3.6, 4200, 11, (q, ras) => tas(q, ras, 170, .7, 2, .08)),
    kaldirim: yap('#6d7079', 3.5, 1500, 23, (q, ras) => tugla(q, ras, 7, 7, 0, 'rgba(28,30,38,.55)', .09)),
    parke: yap('#383c46', 3.2, 2200, 31, (q, ras) => tugla(q, ras, 16, 32, .5, 'rgba(12,13,18,.55)', .07)),
    beton: yap('#3a3d47', 3.2, 2400, 41, (q, ras) => tas(q, ras, 70, .5, 1.4, .05)),
  });
}
function prkDamgalar() { // havuz: gece katmanını silen yumuşak ışık; diğerleri toplamalı parlama; huzme: far ışığı konisi
  if (PRK_DAMGA) return PRK_DAMGA;
  const yap = (renk, D) => { const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); D.forEach(([o, a]) => gr.addColorStop(o, `rgba(${renk},${a})`)); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); return c; };
  const HV = [[0, 1], [.45, .82], [.75, .36], [1, 0]], PR = [[0, 1], [.22, .55], [.6, .15], [1, 0]];
  const huzme = document.createElement('canvas'), kk = document.createElement('canvas'); huzme.width = 128; huzme.height = 96; kk.width = 32; kk.height = 24;
  { const q = kk.getContext('2d'), gr = q.createRadialGradient(0, 12, 0, 0, 12, 32); gr.addColorStop(0, 'rgba(255,238,200,1)'); gr.addColorStop(.5, 'rgba(255,238,200,.42)'); gr.addColorStop(1, 'rgba(255,238,200,0)'); q.fillStyle = gr; q.beginPath(); q.moveTo(0, 9.5); q.lineTo(32, 1.5); q.lineTo(32, 22.5); q.lineTo(0, 14.5); q.closePath(); q.fill(); }
  { const q = huzme.getContext('2d'); q.imageSmoothingEnabled = true; q.drawImage(kk, 0, 0, 128, 96); }
  const kenar = document.createElement('canvas'); kenar.width = kenar.height = 64; // ekran kenarlarını koyulaştıran yumuşak çerçeve (gece katmanına, tuvale yayılarak)
  { const q = kenar.getContext('2d'), gr = q.createRadialGradient(32, 32, 18, 32, 32, 46); gr.addColorStop(0, 'rgba(4,6,16,0)'); gr.addColorStop(1, 'rgba(4,6,16,1)'); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); }
  return (PRK_DAMGA = { havuz: yap('255,255,255', HV), gri: yap('158,158,158', HV), beyaz: yap('235,242,255', PR), sicak: yap('255,204,128', PR), kirmizi: yap('255,52,36', PR), yesil: yap('111,220,122', PR), huzme, kenar });
}
const prkDose = (q, k, x0, y0, x1, y1) => { const km = k.km; q.save(); q.beginPath(); q.rect(x0, y0, x1 - x0, y1 - y0); q.clip(); for (let x = Math.floor(x0 / km) * km; x < x1; x += km) for (let y = Math.floor(y0 / km) * km; y < y1; y += km) q.drawImage(k.c, x, y, km + .01, km + .01); q.restore(); };

/* ---- zemin parçaları ---- */
const prkBenek = (q, ras, x0, y0, x1, y1, n) => { for (let i = 0; i < n; i++) { const x = x0 + ras() * (x1 - x0), y = y0 + ras() * (y1 - y0), r = 1.6 + ras() * 4, koyu = ras() < .62; prkHale(q, x, y, r, koyu ? 'rgba(10,12,18,.16)' : 'rgba(255,255,255,.045)', koyu ? 'rgba(10,12,18,0)' : 'rgba(255,255,255,0)'); } };
const prkYama = (q, x, y, w, h, a = 0) => { q.save(); q.translate(x, y); q.rotate(a); prkDolu(q, 'rgba(18,20,27,.15)', 0, 0, w, h, .06); q.strokeStyle = 'rgba(8,9,13,.2)'; q.lineWidth = .035; q.beginPath(); q.roundRect(0, 0, w, h, .06); q.stroke(); q.restore(); };
const prkYag = (q, ras, x, y, r) => { for (let i = 0; i < 4; i++) { q.fillStyle = `rgba(8,8,12,${(.1 + ras() * .13).toFixed(2)})`; q.beginPath(); q.ellipse(x + (ras() - .5) * r, y + (ras() - .5) * r, r * (.5 + ras() * .6), r * (.35 + ras() * .4), ras() * 3, 0, 7); q.fill(); } q.fillStyle = 'rgba(130,96,170,.07)'; q.beginPath(); q.ellipse(x, y, r * .55, r * .3, ras() * 3, 0, 7); q.fill(); };
const prkBirikinti = (q, x, y, rx, ry, a) => { // düzensiz ıslak leke: üst üste binen yarı saydam lekeler, lambanın ince yansıması
  const ras = prkRas(Math.round(x * 97 + y * 13)); q.save(); q.translate(x, y); q.rotate(a);
  for (let i = 0; i < 5; i++) { q.fillStyle = 'rgba(14,18,32,.17)'; q.beginPath(); q.ellipse((ras() - .5) * rx * .9, (ras() - .5) * ry * .7, rx * (.35 + ras() * .4), ry * (.45 + ras() * .45), (ras() - .5) * .6, 0, 7); q.fill(); }
  q.strokeStyle = 'rgba(255,226,170,.13)'; q.lineWidth = .06; q.lineCap = 'round'; q.beginPath(); q.moveTo(-rx * .3, -ry * .05); q.lineTo(rx * .2, -ry * .18); q.stroke(); q.restore(); };
const prkCatlak = (q, ras, x, y, n) => { const p = [[x, y]]; let a = ras() * 6.3; for (let i = 0; i < n; i++) { a += (ras() - .5) * 1.4; p.push([p[i][0] + Math.cos(a) * (.3 + ras() * .5), p[i][1] + Math.sin(a) * (.3 + ras() * .5)]); } prkHat(q, 'rgba(6,7,10,.38)', .035, p); };
const prkRogar = (q, x, y) => { prkYuvar(q, '#1e2127', x, y, .4); prkYuvar(q, '#30343e', x, y, .34); q.strokeStyle = 'rgba(0,0,0,.42)'; q.lineWidth = .03; q.beginPath(); for (let i = -2; i <= 2; i++) { const a = i * .13, b = Math.sqrt(.34 * .34 - a * a); q.moveTo(x + a, y - b); q.lineTo(x + a, y + b); q.moveTo(x - b, y + a); q.lineTo(x + b, y + a); } q.stroke(); };
const prkIzgara = (q, x, y, w, h) => { prkDolu(q, '#15171c', x, y, w, h, .03); q.strokeStyle = 'rgba(126,132,146,.5)'; q.lineWidth = .03; q.beginPath(); if (w >= h) for (let i = x + .06; i < x + w - .02; i += .1) { q.moveTo(i, y + .04); q.lineTo(i, y + h - .04); } else for (let i = y + .06; i < y + h - .02; i += .1) { q.moveTo(x + .04, i); q.lineTo(x + w - .04, i); } q.stroke(); };
const prkTakoz = (q, x, y, bw = 1.5, bh = .2) => { prkDolu(q, 'rgba(0,0,0,.35)', x - bw / 2 + .05, y - bh / 2 + .07, bw, bh, .05); prkDolu(q, '#d9a81e', x - bw / 2, y - bh / 2, bw, bh, .05); q.save(); q.beginPath(); q.roundRect(x - bw / 2, y - bh / 2, bw, bh, .05); q.clip(); q.fillStyle = '#1d1f26'; for (let i = -bw / 2 - .1; i < bw / 2; i += .42) { q.beginPath(); q.moveTo(x + i, y + bh / 2); q.lineTo(x + i + .15, y + bh / 2); q.lineTo(x + i + .35, y - bh / 2); q.lineTo(x + i + .2, y - bh / 2); q.closePath(); q.fill(); } q.restore(); };
const prkOk = (q, x, y, c) => { q.fillStyle = c; q.beginPath(); q.moveTo(x - 1.3, y - .14); q.lineTo(x + .4, y - .14); q.lineTo(x + .4, y - .46); q.lineTo(x + 1.3, y); q.lineTo(x + .4, y + .46); q.lineTo(x + .4, y + .14); q.lineTo(x - 1.3, y + .14); q.closePath(); q.fill(); };
const prkLastik = (q, x, y, r = .34) => { prkYuvar(q, 'rgba(0,0,0,.35)', x + .07, y + .09, r + .01); prkYuvar(q, '#15161b', x, y, r); prkYuvar(q, '#2d3039', x, y, r * .78); prkYuvar(q, '#15161b', x, y, r * .62); prkYuvar(q, '#0c0d11', x, y, r * .38); };
const prkVaril = (q, x, y, r, c) => { prkYuvar(q, 'rgba(0,0,0,.35)', x + .07, y + .09, r + .01); prkYuvar(q, shade(c, .6), x, y, r); prkYuvar(q, c, x, y, r * .87); prkYuvar(q, shade(c, 1.25), x, y, r * .65); prkYuvar(q, c, x, y, r * .48); prkYuvar(q, '#1c1e25', x + r * .4, y - r * .4, r * .13); };
const prkKoni = (q, x, y, r) => { prkDolu(q, 'rgba(0,0,0,.3)', x - r * .7, y - r * .55, r * 1.8, r * 1.7); prkDolu(q, '#d95f0e', x - r, y - r, 2 * r, 2 * r, r * .25); prkYuvar(q, '#ff8a2a', x, y, r * .72); prkYuvar(q, '#fff', x, y, r * .48); prkYuvar(q, '#ff8a2a', x, y, r * .26); };
const prkBaba = (q, x, y) => { prkYuvar(q, 'rgba(0,0,0,.35)', x + .05, y + .06, .11); prkYuvar(q, '#1e2027', x, y, .1); prkYuvar(q, '#8a8f9b', x, y, .055); };
const prkAgac = (q, x, y, r) => { prkDolu(q, '#2a231c', x - .6, y - .6, 1.2, 1.2, .05); q.strokeStyle = '#4a4f5c'; q.lineWidth = .06; q.strokeRect(x - .57, y - .57, 1.14, 1.14); prkYuvar(q, 'rgba(0,0,0,.38)', x + .35, y + .42, r);
  [[0, 0, 1, '#1b3628'], [-.35, -.3, .62, '#244a35'], [.32, .2, .66, '#27503a'], [-.2, .42, .5, '#2d5a40'], [.4, -.42, .45, '#2a5540']].forEach(([dx, dy, k, c]) => prkYuvar(q, c, x + dx * r, y + dy * r, r * k * (k < 1 ? .9 : 1)));
  [[-.42, -.4, .26], [.3, .02, .3], [-.05, .5, .22]].forEach(([dx, dy, k]) => prkYuvar(q, '#3a7052', x + dx * r, y + dy * r, r * k)); };
const prkBank = (q, x, y) => { prkDolu(q, 'rgba(0,0,0,.35)', x - .78, y - .16, 1.6, .5); prkDolu(q, '#3a3d45', x - .72, y - .26, .1, .52); prkDolu(q, '#3a3d45', x + .62, y - .26, .1, .52); for (let i = 0; i < 3; i++) prkDolu(q, i % 2 ? '#7a5c3c' : '#8a6a45', x - .8, y - .22 + i * .15, 1.6, .12, .02); };
const prkMasa = (q, x, y) => { prkYuvar(q, 'rgba(0,0,0,.35)', x + .05, y + .07, .3); prkYuvar(q, '#5b4a3a', x, y, .3); prkYuvar(q, '#6e5a47', x, y, .24); [[-.12, -.05], [.1, .08]].forEach(([dx, dy]) => { prkYuvar(q, '#f0e6d8', x + dx, y + dy, .055); prkYuvar(q, '#b9531e', x + dx, y + dy, .035); }); [[-.5, .05], [.5, -.05]].forEach(([dx, dy]) => { prkYuvar(q, 'rgba(0,0,0,.3)', x + dx + .03, y + dy + .05, .14); prkYuvar(q, '#2f6fb0', x + dx, y + dy, .14); prkYuvar(q, '#3f84c6', x + dx, y + dy, .09); }); };

function prkDuvar(q, x0, y0, x1, y1, kenar) { // üstten duvar: gövde #5b4f44, blok derzleri, sürülebilir yana bakan 0,3 m açık kenar #7a6a58 (TASARIM 6) ve dibinde gölge
  prkDolu(q, '#5b4f44', x0, y0, x1 - x0, y1 - y0); q.save(); q.beginPath(); q.rect(x0, y0, x1 - x0, y1 - y0); q.clip();
  q.strokeStyle = 'rgba(24,19,14,.3)'; q.lineWidth = .03; q.beginPath(); const yatay = x1 - x0 >= y1 - y0;
  if (yatay) for (let y = y0, j = 0; y < y1; y += .4, j++) { q.moveTo(x0, y); q.lineTo(x1, y); for (let x = x0 + (j % 2) * .4; x < x1; x += .8) { q.moveTo(x, y); q.lineTo(x, y + .4); } }
  else for (let x = x0, j = 0; x < x1; x += .4, j++) { q.moveTo(x, y0); q.lineTo(x, y1); for (let y = y0 + (j % 2) * .4; y < y1; y += .8) { q.moveTo(x, y); q.lineTo(x + .4, y); } }
  q.stroke(); q.restore();
  for (const k of kenar) { const b = .3, [bx, by, bw, bh] = k === 'u' ? [x0, y0, x1 - x0, b] : k === 'a' ? [x0, y1 - b, x1 - x0, b] : k === 'l' ? [x0, y0, b, y1 - y0] : [x1 - b, y0, b, y1 - y0];
    prkDolu(q, '#7a6a58', bx, by, bw, bh); const [hx, hy, hw, hh] = k === 'u' ? [x0, y0, x1 - x0, .05] : k === 'a' ? [x0, y1 - .05, x1 - x0, .05] : k === 'l' ? [x0, y0, .05, y1 - y0] : [x1 - .05, y0, .05, y1 - y0]; prkDolu(q, '#958169', hx, hy, hw, hh);
    if (k === 'u') prkGolge(q, x0, y0, x1, y0 - .5, 'y', .45); else if (k === 'a') prkGolge(q, x0, y1, x1, y1 + .5, 'y', .45); else if (k === 'l') prkGolge(q, x0, y0, x0 - .5, y1, 'x', .45); else prkGolge(q, x1, y0, x1 + .5, y1, 'x', .45); }
}
function prkKaldirim(q, ras, K, y0, y1, yolUstte) { // y0..y1 kaldırım karoları; bordür taşı (0,25 m #9a9ca3) yol tarafında; yola düşen ince gölge
  prkDose(q, K.kaldirim, -1.2, y0, 29.2, y1); const by = yolUstte ? y0 : y1 - .25;
  prkDolu(q, '#9a9ca3', -1.2, by, 30.4, .25); prkDolu(q, '#b6b9c0', -1.2, yolUstte ? by : by + .19, 30.4, .06);
  q.strokeStyle = 'rgba(0,0,0,.32)'; q.lineWidth = .025; q.beginPath(); for (let x = -1; x < 29.2; x += 1) { q.moveTo(x, by); q.lineTo(x, by + .25); } q.stroke();
  if (yolUstte) prkGolge(q, -1.2, y0, 29.2, y0 - .18, 'y', .5); // karşı kaldırımın gölgesi yol çizilince prkBordurGolge ile
  for (let i = 0; i < 24; i++) { const x = -1 + ras() * 30, y = y0 + .4 + ras() * (y1 - y0 - .8); prkDolu(q, `rgba(0,0,0,${(.05 + ras() * .08).toFixed(2)})`, Math.floor(x * 2) / 2, Math.floor(y * 2) / 2, .5, .5); }
}
const prkBordurGolge = q => prkGolge(q, -1.2, 0, 29.2, .2, 'y', .5); // karşı kaldırımın bordür gölgesi (yol çizildikten sonra)
function prkCatiSusu(q, ras, x0, x1, y0, y1) { // çatı üstü: klima, su deposu, güneş paneli, baca
  if (x1 - x0 < 2 || y1 - y0 < 1.2) return; const n = 2 + Math.floor(ras() * 3);
  for (let i = 0; i < n; i++) { const x = x0 + ras() * (x1 - x0 - 1.6), y = y0 + ras() * (y1 - y0 - 1.2), t = ras();
    if (t < .3) { prkDolu(q, 'rgba(0,0,0,.35)', x + .1, y + .12, 1.1, .75, .05); prkDolu(q, '#7d828e', x, y, 1.1, .75, .05); prkYuvar(q, '#454b58', x + .55, y + .37, .27); prkYuvar(q, '#2a2e38', x + .55, y + .37, .08); }
    else if (t < .55) { prkYuvar(q, 'rgba(0,0,0,.35)', x + .75, y + .7, .6); prkYuvar(q, '#a9adb6', x + .65, y + .6, .58); prkYuvar(q, '#c4c8d0', x + .6, y + .55, .42); prkYuvar(q, '#8d919b', x + .65, y + .6, .14); }
    else if (t < .8) { prkDolu(q, 'rgba(0,0,0,.35)', x + .1, y + .12, 1.5, 1, .04); prkDolu(q, '#1d3560', x, y, 1.5, 1, .04); q.strokeStyle = 'rgba(160,190,240,.3)'; q.lineWidth = .03; q.beginPath(); for (let k = 1; k < 5; k++) { q.moveTo(x + k * .3, y + .05); q.lineTo(x + k * .3, y + .95); } q.stroke(); prkDolu(q, '#b9bdc6', x, y - .34, 1.5, .28, .12); }
    else { prkYuvar(q, '#3d4354', x + .3, y + .3, .2); prkYuvar(q, '#16181e', x + .3, y + .3, .1); } }
}
function prkCati(q, ras, x0, x1, y0, y1, c) { // oluklu sac çatı (x boyunca oluklar), komşu duvar, çatı süsü
  prkDolu(q, c, x0, y0, x1 - x0, y1 - y0); q.strokeStyle = 'rgba(255,255,255,.04)'; q.lineWidth = .05; q.beginPath(); for (let x = x0 + .45; x < x1 - .1; x += .45) { q.moveTo(x, y0); q.lineTo(x, y1); } q.stroke();
  q.strokeStyle = 'rgba(0,0,0,.18)'; q.beginPath(); for (let x = x0 + .67; x < x1 - .1; x += .45) { q.moveTo(x, y0); q.lineTo(x, y1); } q.stroke();
  for (let i = 0; i < 3; i++) prkDolu(q, `rgba(120,64,30,${(.08 + ras() * .1).toFixed(2)})`, x0 + ras() * (x1 - x0 - 1.4), y0 + ras() * (y1 - y0 - 1), .6 + ras(), .4 + ras() * .5, .2); // pas lekesi
  prkDolu(q, '#14161c', x0, y0, .14, y1 - y0); prkCatiSusu(q, ras, x0 + .4, x1 - .4, y0 + .5, y1 - .5);
}
function prkTabela(q, x0, x1, y, ad, c, yc, isik) { // çatının ön kenarında okunur tabela (y: tabelanın üst kenarı)
  const xm = (x0 + x1) / 2, boy = Math.min(.44, (x1 - x0 - 1.6) / Math.max(1, prkLevhaEn(q, ad, 1))), tw = prkLevhaEn(q, ad, boy) + .9;
  prkDolu(q, 'rgba(0,0,0,.45)', xm - tw / 2 + .08, y + .08, tw, .78, .06); prkDolu(q, isik ? c : shade(c, .5), xm - tw / 2, y, tw, .78, .06); prkDolu(q, 'rgba(255,255,255,.16)', xm - tw / 2, y, tw, .1, .05);
  prkLevha(q, ad, xm, y + .41, boy, isik ? yc : 'rgba(255,255,255,.4)'); return tw;
}
function prkKarsiSira(q, ras, liste) { // y < -2: karşı sıradaki dükkânların çatıları, tabelaları, tenteleri (cephe çizgisi y = -2)
  const Z = PRK_Z, yO = -2;
  for (const [x0, x1, ad, c, yc, isik, tente] of liste) {
    prkCati(q, ras, x0, x1, Z.y, yO - .4, ['#22262f', '#262a35', '#1f232c', '#292d39'][Math.floor(ras() * 4)]);
    prkDolu(q, '#3b4150', x0, yO - .4, x1 - x0, .4); prkDolu(q, '#4d5466', x0, yO - .4, x1 - x0, .07); prkDolu(q, '#14161c', x0, yO - .4, .14, .4);
    prkTabela(q, x0, x1, yO - 1.4, ad, c, yc, isik);
    if (tente) { const t0 = x0 + .5, t1 = x1 - .5; prkDolu(q, 'rgba(0,0,0,.42)', t0 + .1, yO + .12, t1 - t0, .95);
      q.save(); q.beginPath(); q.rect(t0, yO, t1 - t0, .85); q.clip(); prkDolu(q, isik ? c : shade(c, .6), t0, yO, t1 - t0, .85); q.fillStyle = isik ? 'rgba(255,255,255,.72)' : 'rgba(200,200,210,.4)'; for (let x = t0; x < t1; x += .7) q.fillRect(x, yO, .35, .85); prkDolu(q, 'rgba(0,0,0,.18)', t0, yO, t1 - t0, .12); q.restore();
      q.fillStyle = shade(c, isik ? .75 : .45); q.beginPath(); for (let x = t0; x < t1 - .01; x += .35) { q.moveTo(x, yO + .85); q.arc(x + .175, yO + .85, .175, Math.PI, 0, true); } q.fill(); }
  }
}
function prkKamyonet(q, x0, y0, x1, y1) { // kamyonet (katı kutu [x0, y0, x1, y1]): burnu batıda, kasasında lastik ve sandık
  const L = x1 - x0, W = y1 - y0, ym = (y0 + y1) / 2, c = '#3b6fa3';
  prkDolu(q, 'rgba(0,0,0,.36)', x0 + .12, y0 + .16, L, W, .25);
  for (const x of [x0 + .75, x1 - .85]) for (const s of [-1, 1]) prkDolu(q, '#111216', x - .36, ym + s * (W / 2 - .1) - .14, .72, .28, .06);
  prkDolu(q, shade(c, .7), x0 + 1.75, y0 + .06, L - 1.8, W - .12, .1); prkDolu(q, '#24262d', x0 + 1.9, y0 + .2, L - 2.1, W - .4, .05);
  prkLastik(q, x0 + 2.5, ym - .36, .36); prkLastik(q, x0 + 2.5, ym + .4, .36); prkLastik(q, x0 + 3.28, ym + .02, .36);
  prkDolu(q, 'rgba(0,0,0,.3)', x1 - 1.02, y0 + .42, .8, .7, .04); prkDolu(q, '#8a6a45', x1 - 1.1, y0 + .34, .8, .7, .04); prkDolu(q, '#6e5335', x1 - 1.1, y0 + .34, .8, .1); prkDolu(q, '#6e5335', x1 - .74, y0 + .34, .08, .7);
  prkDolu(q, c, x0, y0 + .06, 1.85, W - .12, [.38, .1, .1, .38]); prkDolu(q, shade(c, 1.14), x0 + .1, y0 + .3, .55, W - .6, .12);
  prkDolu(q, '#1b2433', x0 + .62, y0 + .2, .3, W - .4, .05); prkDolu(q, shade(c, .9), x0 + .95, y0 + .16, .82, W - .32, .08); prkDolu(q, 'rgba(255,255,255,.16)', x0 + 1.05, y0 + .3, .4, .25, .05);
  prkDolu(q, '#fff6c8', x0 + .02, y0 + .28, .08, .3, .03); prkDolu(q, '#fff6c8', x0 + .02, y1 - .58, .08, .3, .03); prkDolu(q, '#a01c14', x1 - .1, y0 + .2, .08, .3); prkDolu(q, '#a01c14', x1 - .1, y1 - .5, .08, .3);
  prkDolu(q, shade(c, .6), x0 + .7, y0 - .06, .16, .12); prkDolu(q, shade(c, .6), x0 + .7, y1 - .06, .16, .12);
}
function prkCizgiler(q, ras, cz) { // boya çizgileri (#e8e6da, 0,12 m) ve aşınmış yerleri
  q.strokeStyle = '#e8e6da'; q.lineWidth = .12; q.lineCap = 'butt'; q.beginPath(); for (const l of cz) { q.moveTo(l[0], l[1]); q.lineTo(l[2], l[3]); } q.stroke();
  for (const l of cz) { const n = Math.round(Math.hypot(l[2] - l[0], l[3] - l[1]) * 5); for (let k = 0; k < n; k++) { const t = ras(), x = l[0] + (l[2] - l[0]) * t, y = l[1] + (l[3] - l[1]) * t, s = .03 + ras() * .07; prkDolu(q, 'rgba(43,47,58,.75)', x - s / 2 + (ras() - .5) * .08, y - s / 2 + (ras() - .5) * .08, s, s); } }
}
// 1) sanayi otoparkı: üstte koridor, altta cepler, arkada duvar; karşı kaldırımda projektör direkleri
function prkOtopark(q, ras, K, B) {
  prkDose(q, K.asfalt, 0, 0, 28, 11.5); prkBenek(q, ras, 0, 0, 28, 11.5, 22); prkBordurGolge(q);
  prkBant(q, 0, 28, 2.15, .6, .15); prkBant(q, 0, 28, 4.45, .6, .13); prkBant(q, 0, 28, 7.2, .8, .1);
  prkYama(q, 6.4, .7, 3.2, 1.6, .03); prkYama(q, 19.2, 3.2, 2.3, 2, -.02); prkRogar(q, 21.4, 2.2); prkIzgara(q, 11.2, .3, 1.4, .32);
  prkBirikinti(q, 9.7, 4.75, 1.5, .55, .2); prkBirikinti(q, 25.6, 1.25, 1.1, .42, -.25);
  prkCatlak(q, ras, 3.2, 5.3, 6); prkCatlak(q, ras, 16.6, 1, 7); prkCatlak(q, ras, 26.6, 4.6, 5); prkCatlak(q, ras, 8.4, 10.7, 4);
  for (let k = 0; k < 11; k++) { const x = 1.5 + 2.5 * k; prkYag(q, ras, x + (ras() - .5) * .3, 7.25 + ras() * .4, .36); if (k === 5 || ras() < .5) prkYag(q, ras, x + (ras() - .5) * .4, 9.5 + ras() * .6, .28); }
  prkOk(q, 7.4, 3.3, 'rgba(232,230,218,.22)'); prkOk(q, 20.6, 3.3, 'rgba(232,230,218,.22)');
  for (let k = 0; k < 11; k++) prkLevha(q, String(21 + k), 1.5 + 2.5 * k, 5.5, .46, 'rgba(232,230,218,.3)');
  prkCizgiler(q, ras, B.cizgi);
  for (let k = 0; k < 11; k++) prkTakoz(q, 1.5 + 2.5 * k, 11.12);
  prkDuvar(q, 0, 11.5, 28, 13.5, 'u'); prkDolu(q, '#191b21', -1.2, 13.5, 30.4, .2);
  // karşı kaldırım: lastik yığını, varil, babalar, saksılar
  prkLastik(q, .9, -1.25, .34); prkLastik(q, 1.5, -1.1, .34); prkLastik(q, 1.2, -.6, .34); prkVaril(q, 26.9, -1.2, .3, '#c23a2a'); prkVaril(q, 27.5, -.75, .3, '#2f6fb0');
  for (let x = 2.4; x < 27; x += 2.4) if (Math.abs(x - 5) > .8 && Math.abs(x - 14) > .8 && Math.abs(x - 23) > .8) prkBaba(q, x, -.5);
  // projektör direkleri (TASARIM 6: lambalar şeridin cep tarafına bakar; direkler karşı kaldırımda, kafaları otoparka döner)
  for (const [x] of B.lamba) { prkDolu(q, 'rgba(0,0,0,.35)', x - .09, -1.27, .3, .3, .05); prkDolu(q, '#2a2d35', x - .15, -1.35, .3, .3, .05); prkDolu(q, '#4a4f5c', x - .09, -1.29, .18, .18, .03); // ayak
    prkDolu(q, '#3a3e48', x - .045, -1.2, .09, .62); prkDolu(q, 'rgba(0,0,0,.35)', x - .36, -.54, .84, .3, .06); prkDolu(q, '#2f333d', x - .42, -.62, .84, .3, .06); prkDolu(q, '#fff3cf', x - .36, -.42, .72, .08, .03); } // kol ve projektör kafası
}
// 2) çarşı caddesi: üstte karşı kaldırım ve dükkânlar, ortada yol, altta park şeridi ve kaldırım
function prkCadde(q, ras, K, B) {
  prkDose(q, K.asfalt, 0, 0, 28, 7.8); prkBenek(q, ras, 0, 0, 28, 7.8, 18); prkBordurGolge(q);
  prkBant(q, 0, 28, 1.6, .5, .13); prkBant(q, 0, 28, 3.75, .55, .15); prkBant(q, 0, 28, 6.55, .9, .08);
  prkYama(q, 9.2, .5, 2.8, 1.4, .03); prkYama(q, 22.6, 2.8, 1.8, 2.1, -.02); prkRogar(q, 6.1, 1.4); prkRogar(q, 25.8, 4.2);
  prkBirikinti(q, 2.6, 4.75, 1.3, .38, .05); prkBirikinti(q, 15.6, .9, 1.2, .4, -.1);
  prkCatlak(q, ras, 4.8, 3, 7); prkCatlak(q, ras, 18.6, 1.6, 6); prkCatlak(q, ras, 27, 5, 5);
  for (const x of [3.2, 8.3, 19.6, 24.5]) prkYag(q, ras, x + 1.1, 6.55, .3); prkYag(q, ras, 13.4, 6.6, .32); prkYag(q, ras, 15.1, 6.3, .2);
  prkHat(q, 'rgba(232,230,218,.5)', .12, [[0, 2.65], [28, 2.65]], [1.5, 2]);
  prkHat(q, 'rgba(232,230,218,.4)', .1, [[0, 5.3], [10.75, 5.3]], [.8, .55]); prkHat(q, 'rgba(232,230,218,.4)', .1, [[17.25, 5.3], [28, 5.3]], [.8, .55]);
  prkCizgiler(q, ras, B.cizgi);
  prkKaldirim(q, ras, K, 7.8, 12.6, true);
  for (let x = 1.2; x < 27.5; x += 1.6) if (Math.abs(x - 5) > .7 && Math.abs(x - 14) > .7 && Math.abs(x - 23) > .7) prkBaba(q, x, 8.32);
  prkAgac(q, 9.4, 9.95, 1.35); prkAgac(q, 18.6, 9.95, 1.35); prkBank(q, 12.1, 10.1); prkBank(q, 25.6, 10.1);
  prkYuvar(q, 'rgba(0,0,0,.3)', 2.46, 8.84, .17); prkYuvar(q, '#b5281c', 2.4, 8.78, .16); prkYuvar(q, '#d8402f', 2.4, 8.78, .09); prkYuvar(q, 'rgba(0,0,0,.3)', 27.06, 8.86, .26); prkYuvar(q, '#2b5a3a', 27, 8.8, .25); prkYuvar(q, '#173322', 27, 8.8, .17);
  prkDolu(q, '#1a1c23', -1.2, 12.6, 30.4, 1.1); for (let x = .4; x < 28; x += 3.4) { prkDolu(q, '#3b3420', x, 12.62, 2.4, .18); prkDolu(q, '#f1d27a', x + .1, 12.64, 2.2, .1); } // yakın sıranın vitrinleri
  // karşı kaldırım: çay ocağının masaları, lastikçinin lastikleri
  prkMasa(q, 9.2, -.75); prkMasa(q, 11.6, -.75); prkLastik(q, 1.2, -.7, .34); prkLastik(q, 1.95, -.72, .34); prkLastik(q, 4.6, -.68, .34);
  for (let x = 15.2; x < 27; x += 2.2) prkBaba(q, x, -.45);
  // sokak lambaları: kaldırımda direk, tepesinde fener (parlaması karede çizilir)
  for (const [x, y] of B.lamba) { prkYuvar(q, 'rgba(0,0,0,.35)', x + .1, y + .12, .3); prkYuvar(q, '#23262e', x, y, .26); prkYuvar(q, '#cfd3db', x, y, .2); prkYuvar(q, '#fff8e0', x, y, .12); }
}
// 3) sanayi sokağı: parke taşı, üstte kamyonet ve koniler, altta komşu dükkânların çatıları ve bizim dükkânın açık kesiti
function prkSokak(q, ras, K, B) {
  prkDose(q, K.parke, 0, 0, 28, 5.8); prkBenek(q, ras, 0, 0, 28, 5.8, 14); prkBordurGolge(q);
  prkBant(q, 0, 28, 2.1, .6, .12); prkBant(q, 0, 28, 3.95, .6, .12);
  prkDolu(q, 'rgba(10,11,16,.38)', 0, 5.5, 28, .3); for (let x = 1.6; x < 28; x += 4.2) prkIzgara(q, x, 5.52, .9, .26);
  prkBirikinti(q, 8.3, 4.45, 1.4, .5, .12); prkBirikinti(q, 24.4, 3.1, 1, .38, -.2); prkRogar(q, 19.8, 1.6);
  prkYag(q, ras, 12, 4.6, .5); prkYag(q, ras, 19.6, 3.6, .45); prkYag(q, ras, 14.1, 4.9, .4); prkYag(q, ras, 7.2, 2.6, .35);
  prkCatlak(q, ras, 5, 2.3, 6); prkCatlak(q, ras, 27, 1.7, 6); prkCatlak(q, ras, 21.4, 4.6, 5);
  prkKamyonet(q, 1.6, 0, 6, 2);
  // bizim dükkânın içi: beton zemin, teker izleri, yağ, ızgara, eşik şeridi, yerde dükkânın adı
  prkDose(q, K.beton, 12.6, 5.8, 15.4, 11.4); prkGolge(q, 12.6, 5.8, 13.2, 11.4, 'x', .3); prkGolge(q, 15.4, 5.8, 14.8, 11.4, 'x', .3); prkGolge(q, 12.6, 11.4, 15.4, 10.6, 'y', .3);
  for (const x of [13.28, 14.72]) prkDolu(q, 'rgba(10,11,16,.16)', x - .12, 6.0, .24, 5.2, .1);
  prkYag(q, ras, 14, 6.9, .42); prkYag(q, ras, 13.6, 9.6, .25); prkIzgara(q, 13.75, 10.0, .5, .3);
  q.save(); q.beginPath(); q.rect(12.6, 5.8, 2.8, .14); q.clip(); prkDolu(q, '#e6b422', 12.6, 5.8, 2.8, .14); q.fillStyle = '#1d1f26'; for (let x = 12.4; x < 15.4; x += .3) { q.beginPath(); q.moveTo(x, 5.94); q.lineTo(x + .12, 5.94); q.lineTo(x + .26, 5.8); q.lineTo(x + .14, 5.8); q.closePath(); q.fill(); } q.restore();
  { const ad = String((typeof S !== 'undefined' && S.name) || 'BİZİM SANAYİ').toLocaleUpperCase('tr-TR').slice(0, 22), boy = Math.min(.36, 2.4 / Math.max(.1, prkLevhaEn(q, ad, 1))); prkLevha(q, ad, 14, 11.08, boy, 'rgba(255,198,41,.4)'); }
  // komşu dükkânlar (katı duvarlar): çatılar, tabelalar; cephe ve kapı pervazları 0,3 m açık kenar
  for (const [x0, x1, ad, c, yc, isik] of [[-1.2, 5, 'KAPORTA BOYA', '#8450b8', '#fff', 0], [5, 12.3, 'EGZOZCU', '#1f9a8a', '#fff', .8], [15.7, 21.8, 'ROT BALANS', '#f58a1f', '#1d1f26', 1], [21.8, 29.2, 'OTO DÖŞEME', '#2f7fd6', '#fff', 0]]) {
    prkCati(q, ras, x0, x1, 6.1, 13.7, ['#232733', '#262a36', '#20242e', '#2a2e3b'][Math.floor(ras() * 4)]); prkTabela(q, x0, x1, 6.25, ad, c, yc, isik); }
  prkDolu(q, '#191b21', 12.3, 11.7, 3.4, 2); prkCatiSusu(q, ras, 12.5, 15.5, 12, 13.6);
  prkDuvar(q, -1.2, 5.8, 12.6, 6.1, 'u'); prkDuvar(q, 15.4, 5.8, 29.2, 6.1, 'u'); prkDuvar(q, 12.3, 5.8, 12.6, 11.7, 'r'); prkDuvar(q, 15.4, 5.8, 15.7, 11.7, 'l'); prkDuvar(q, 12.6, 11.4, 15.4, 11.7, 'u');
  for (const [x, y0] of [[12.45, 7], [12.45, 9.3], [15.55, 7], [15.55, 9.3]]) { prkDolu(q, '#3a3e48', x - .07, y0 - .05, .14, 1.4, .05); prkDolu(q, '#eef4ff', x - .04, y0, .08, 1.3, .03); } // floresanlar
  // sokak süsü: lastikler, varil, koniler (katılar); duvar lambaları
  for (const o of B.engel) { if (o.tip === 'lastik') prkLastik(q, o.x, o.y, o.r); else if (o.tip === 'varil') prkVaril(q, o.x, o.y, o.r, '#2f6fb0'); else if (o.tip === 'koni') prkKoni(q, o.x, o.y, o.r); }
  for (const [x, y] of B.lamba) if (y < 6 && x !== 14) { prkDolu(q, 'rgba(0,0,0,.35)', x - .19, y - .2, .46, .26, .04); prkDolu(q, '#3a3e48', x - .23, y - .24, .46, .24, .05); prkDolu(q, '#fff3cf', x - .17, y - .19, .34, .09, .03); } // duvar lambaları (kapınınki kapının üstünde: sadece ışığı görünür)
}
// Bölümün sabit sahnesi (önbelleğe bir kez): ortak parçalar, bölümün kendisi, yan duvarlar, park etmiş arabalar, lamba renkleri
function prkZeminCiz(q, B) {
  const Z = PRK_Z, ras = prkRas(101 * B.no + 7), K = prkKarolar();
  prkDolu(q, '#12141b', Z.x, Z.y, Z.w, Z.h);
  prkKaldirim(q, ras, K, -2, 0, false); prkKarsiSira(q, ras, PRK_DUKKAN[B.no]); // tenteler kaldırımın üstüne düşer
  if (B.no === 1) prkOtopark(q, ras, K, B); else if (B.no === 2) prkCadde(q, ras, K, B); else prkSokak(q, ras, K, B);
  prkDuvar(q, -1, -2, 0, 13.5, 'r'); prkDuvar(q, 28, -2, 29, 13.5, 'l');
  for (const o of B.engel) if (o.tip === 'araba') { q.save(); q.translate(o.ox, o.oy); q.rotate(o.a); driftArabaCiz(q, { m: o.mk, c: o.c }, o.sek, 0, false); q.restore(); }
  // lamba renkleri: sarı sokak ışığı (dükkânın içinde soğuk floresan), açık dükkânların vitrin ışığı
  q.globalCompositeOperation = 'overlay';
  for (const [x, y, r] of B.lamba) prkHale(q, x, y, r * .8, r < 5 ? 'rgba(200,225,255,.42)' : 'rgba(255,176,90,.5)', r < 5 ? 'rgba(200,225,255,0)' : 'rgba(255,176,90,0)');
  for (const [x0, x1, , , , isik] of PRK_DUKKAN[B.no]) if (isik) prkHale(q, (x0 + x1) / 2, -1.6, 2.6, `rgba(255,200,120,${(.4 * isik).toFixed(2)})`, 'rgba(255,200,120,0)');
  q.globalCompositeOperation = 'source-over';
}
// Işık haritası (8 px/m, saydam tuval): alfa = o noktada karanlığın ne kadarı silinir. Lamba havuzları, yanan tabelalar ve vitrinler, lamba kafaları, dükkânın içi.
function prkIsikCiz(q, B) {
  const hav = (x, y, r, a) => { const gr = q.createRadialGradient(x, y, 0, x, y, r); [[0, 1], [.35, .78], [.7, .3], [1, 0]].forEach(([o, k]) => gr.addColorStop(o, `rgba(0,0,0,${(a * k).toFixed(3)})`)); q.fillStyle = gr; q.fillRect(x - r, y - r, 2 * r, 2 * r); };
  const kutu = (x, y, w, h, a) => { q.fillStyle = `rgba(0,0,0,${a})`; q.fillRect(x, y, w, h); };
  for (const [x, y, r] of B.lamba) hav(x, y, r, r >= 7.5 ? .93 : r < 5 ? .97 : .6); // hedefin lambası en parlak, yandakiler daha sönük: cep aydınlık, gerisi loş
  for (const [x0, x1, , , , isik] of PRK_DUKKAN[B.no]) if (isik) { const xm = (x0 + x1) / 2; kutu(xm - 2.9, -3.5, 5.8, 1.05, .85 * isik); hav(xm, -1.5, 2.8, .5 * isik); }
  if (B.no === 1) for (const [x] of B.lamba) hav(x, -.3, 1, 1);
  if (B.no === 2) { for (const [x, y] of B.lamba) hav(x, y, .8, 1); for (let x = .4; x < 28; x += 3.4) kutu(x, 12.55, 2.4, .3, .9); }
  if (B.no === 3) {
    for (const [x, y] of B.lamba) if (y < 6) hav(x, y - .14, .8, 1);
    kutu(12.6, 5.8, 2.8, 5.6, .9); for (const [x0, x1, isik] of [[5, 12.3, .8], [15.7, 21.8, 1]]) kutu((x0 + x1) / 2 - 2.6, 6.2, 5.2, 1, .8 * isik);
    q.save(); q.beginPath(); q.moveTo(12.6, 5.8); q.lineTo(15.4, 5.8); q.lineTo(17.6, 1.6); q.lineTo(10.4, 1.6); q.closePath(); q.clip(); const gr = q.createLinearGradient(0, 5.8, 0, 1.6); gr.addColorStop(0, 'rgba(0,0,0,.8)'); gr.addColorStop(.5, 'rgba(0,0,0,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gr; q.fillRect(10, 1.6, 8, 4.2); q.restore();
  }
}
// Lamba parlamaları (karede, karanlığın üstüne toplamalı): [x, y, yarıçap, saydamlık, damga]
function prkParlakListe(B) {
  if (B.no === 1) return B.lamba.map(([x]) => [x, -.3, x === 14 ? 1.8 : 1.6, .65, 'sicak']);
  if (B.no === 2) return B.lamba.map(([x, y]) => [x, y, x === 14 ? 1.8 : 1.6, .7, 'sicak']);
  return [...B.lamba.filter(l => l[1] < 6).map(([x, y]) => [x, y - .14, x === 14 ? 1.5 : 1.3, x === 14 ? .45 : .62, 'sicak']), ...[[12.45, 7.65], [12.45, 9.95], [15.55, 7.65], [15.55, 9.95]].map(([x, y]) => [x, y, 1, .42, 'beyaz'])];
}
// Önbellekler. Tuvaller oyun başına bir kez yaratılır.
//  · isik (8 px/m, bölüm başına): ışık haritası. kar: ondan çıkan sabit karanlık (alfa a = ,62·(1 - ışık)). A: a değerleri dizide
//    (arabanın ışık havuzlarının gücü ve kendi arabanın kararması için, bkz. prkHavuzCiz).
//  · cv (dünya, bölüm ve ölçek değişince): sahne + gece açıksa sabit karanlık pişmiş hâlde.
//  · gor (ekran boyu, kenarda 12 px pay): cv'nin şimdiki ölçekte ekrana çizilmişi + kenar karartması. Kamera dönmez ve hep hedefe demirlidir, görüntü sadece
//    kam.s'e bağlı: ölçek %0,6'dan çok değişince ya da kamera durunca yeniden çizilir; arada her kare tek bir (neredeyse 1:1) kopya.
function prkZemin(d, z) {
  const Z = PRK_Z, gece = !d.hafif, ol = Math.min(Math.ceil(z.dpr * d.kam.sMax / 2) * 2, Math.sqrt(4.5e6 / (Z.w * Z.h))), anahtar = d.bolum + ':' + ol.toFixed(2) + (gece ? ':gece' : '');
  const yeni = () => document.createElement('canvas');
  const zm = d.zemin || (d.zemin = { cv: yeni(), isik: yeni(), kar: yeni(), A: null, aw: 0, ah: 0, anahtar: '', ib: 0, parlak: [], x: Z.x, y: Z.y, w: Z.w, h: Z.h, gor: { cv: yeni(), anahtar: '', s: 0, sOnce: 0, n: 0 } });
  if (zm.ib !== d.bolum) { zm.ib = d.bolum; const k = Z.ik, W = Math.ceil(Z.w * k), H = Math.ceil(Z.h * k);
    for (const c of [zm.isik, zm.kar]) { c.width = W; c.height = H; }
    const q = zm.isik.getContext('2d'); q.setTransform(k, 0, 0, k, -Z.x * k, -Z.y * k); prkIsikCiz(q, d.B); zm.parlak = prkParlakListe(d.B);
    const r = zm.kar.getContext('2d'); r.fillStyle = 'rgba(6,8,20,.62)'; r.fillRect(0, 0, W, H); r.globalCompositeOperation = 'destination-out'; r.drawImage(zm.isik, 0, 0); r.globalCompositeOperation = 'source-over';
    const ka = r.getImageData(0, 0, W, H).data, A = new Float32Array(W * H); for (let i = 0; i < W * H; i++) A[i] = ka[i * 4 + 3] / 255;
    zm.A = A; zm.aw = W; zm.ah = H; }
  if (zm.anahtar !== anahtar) { zm.anahtar = anahtar; zm.cv.width = Math.ceil(Z.w * ol); zm.cv.height = Math.ceil(Z.h * ol); const q = zm.cv.getContext('2d'); q.setTransform(ol, 0, 0, ol, -Z.x * ol, -Z.y * ol); prkZeminCiz(q, d.B);
    if (gece) { q.imageSmoothingEnabled = true; q.drawImage(zm.kar, Z.x, Z.y, Z.w, Z.h); } }  // 4a) sabit karanlık: lambaların aydınlattığı yerler açık kalır
  return zm;
}
// Ekran boyu görüntü (bkz. prkZemin). Döner: görüntünün bu karedeki ölçek oranı (s / çizildiği ölçek).
function prkGorus(d, z, zm, s) {
  const G = zm.gor, K = d.kam, B = d.B, M = 12, dpr = z.dpr, W = Math.ceil((z.w + 2 * M) * dpr), H = Math.ceil((z.h + 2 * M) * dpr), anahtar = `${zm.anahtar}|${W}x${H}|${K.cx},${K.cy}|${dpr}`;
  const r = s / G.s, dur = Math.abs(s - G.sOnce) <= s * 1e-5; G.sOnce = s;
  if (G.anahtar === anahtar && Math.abs(r - 1) <= .006 && (Math.abs(r - 1) <= 2e-4 || !dur)) return r; // 2e-4: ekranın kenarında 0,1 px'ten az
  if (G.cv.width !== W || G.cv.height !== H) { G.cv.width = W; G.cv.height = H; }
  const q = G.cv.getContext('2d', { alpha: false }); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.fillStyle = '#12141b'; q.fillRect(0, 0, W, H);
  q.setTransform(dpr * s, 0, 0, dpr * s, dpr * (M + K.cx - B.kam.x * s), dpr * (M + K.cy - B.kam.y * s)); q.imageSmoothingEnabled = true; q.drawImage(zm.cv, zm.x, zm.y, zm.w, zm.h);
  const D = prkDamgalar();
  if (!d.hafif) { q.setTransform(dpr, 0, 0, dpr, dpr * M, dpr * M); q.globalAlpha = .5; q.drawImage(D.kenar, -z.w * .08, -z.h * .12, z.w * 1.16, z.h * 1.24); q.globalAlpha = 1; } // 4b) kenarlar biraz daha karanlık
  q.setTransform(dpr * s, 0, 0, dpr * s, dpr * (M + K.cx - B.kam.x * s), dpr * (M + K.cy - B.kam.y * s)); q.globalCompositeOperation = 'lighter'; // 5a) lamba parlamaları (sabit, karanlığın üstüne toplamalı)
  for (const [x, y, rr, a, ad] of zm.parlak) { q.globalAlpha = a; q.drawImage(D[ad], x - rr, y - rr, 2 * rr, 2 * rr); }
  q.globalAlpha = 1; q.globalCompositeOperation = 'source-over';
  G.anahtar = anahtar; G.s = s; G.n++;
  return 1;
}

/* ---- kare ---- */
function parkCiz(now) {
  if (!prk) return; if (prk.uc === 1) { try { if (prk3.kayipMi()) throw new Error('ekran kartı bağlantısı koptu'); prkIc(prk, now); return; } catch (e) { park3dKapat(prk, e); } }
  const d = prk, z = prkDuzen(d), g = d.g, K = d.kam, B = d.B, s = K.s, dpr = z.dpr;
  const sars = d.sars > 0 ? d.sars / .15 * 4 : 0, ox = sars ? Math.sin(d.sars * 157) * sars : 0, oy = sars ? Math.cos(d.sars * 211) * sars : 0; // çarpma sarsıntısı: 4 px, 0,15 sn, rastgele değil
  const tx = K.cx + ox - B.kam.x * s, ty = K.cy + oy - B.kam.y * s, dunya = () => g.setTransform(dpr * s, 0, 0, dpr * s, dpr * tx, dpr * ty);  // ekran = (tx + x*s, ty + y*s)
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  const zm = prkZemin(d, z);
  g.fillStyle = '#12141b'; g.fillRect(0, 0, z.w, z.h);  // 1) temizle: her karede tam tuval (tarayıcı da önceki karenin çizim kuyruğunu bırakabilsin)
  if (PRK_GORUS) { const r = prkGorus(d, z, zm, s), M = 12; g.setTransform(r, 0, 0, r, dpr * (K.cx + ox - (M + K.cx) * r), dpr * (K.cy + oy - (M + K.cy) * r)); g.imageSmoothingEnabled = false; g.drawImage(zm.gor.cv, 0, 0); } // 2) zemin ve sabit gece (tek kopya; oran %0,6 içinde, yumuşatmasız: ölçeği değişen yumuşatmalı kopya sınayıcıda pahalı)
  else { dunya(); g.imageSmoothingEnabled = true; g.drawImage(zm.cv, zm.x, zm.y, zm.w, zm.h); }
  if (!d.hafif) prkHavuzCiz(d, g, z, zm, s, tx, ty);                                                                                                           // 4c) arabanın ışık havuzları
  dunya(); g.save(); g.translate(d.x, d.y); g.rotate(d.th); driftArabaCiz(g, d.car, d.sek, d.st * PRK.DMAX / .5, d.fren);                                      // 3) kendi araban
  if (!d.hafif) { const sk = d.sek, ix = Math.floor((d.x + sk.cx * Math.cos(d.th) - zm.x) * PRK_Z.ik), iy = Math.floor((d.y + sk.cx * Math.sin(d.th) - zm.y) * PRK_Z.ik), // gece arabayı da karartır (gövde havuzu yarısını siler)
    a = ix >= 0 && iy >= 0 && ix < zm.aw && iy < zm.ah ? zm.A[iy * zm.aw + ix] : .62; if (a > .01) { g.fillStyle = `rgba(6,8,20,${(a * .5).toFixed(3)})`; g.beginPath(); g.roundRect(sk.x0 - .02, -sk.hw - .02, sk.x1 - sk.x0 + .2, 2 * sk.hw + .2, [.34, .52, .52, .34]); g.fill(); } }
  g.restore();
  dunya(); prkIsikliCiz(d, g, zm, now);                                                                                                                         // 5) ışıklı olanlar
  g.setTransform(dpr, 0, 0, dpr, 0, 0); prkPopCiz(d, g, z, s, tx, ty);                                                                                         // 6) temas yazısı, gösterge
  prkHudCiz(d, g, z, now);
}
// 4c) Arabanın ışık havuzları (gövde 3,2 m; far 4,5 m, burnun 3 m önünde; geri viteste 2,6 m, kuyruğun 1,5 m arkasında). Karanlık zemine pişmiş olduğundan
// havuz onu silemez; onun yerine gri ,62 yumuşak damga color-dodge ile doğrudan ana tuvale basılır: sonuç = karanlık · (1 + 1,63·α), tam karanlıkta (a = ,62)
// α = 1 iken karanlık tamamen geri alınır. α = havuzun gücü × o yerdeki karanlığın payı (,613·a/(1 - a); havuzun ortası ve dört yanından ortalama):
// lambanın zaten aydınlattığı yerde ~0, aşırı parlamaz. Ara tuval yok (her karede değişen bir ara tuval sınayıcıda ~4,5 ms tutuyordu).
function prkHavuzCiz(d, g, z, zm, s, tx, ty) {
  const sk = d.sek, H = prkDamgalar().gri, co = Math.cos(d.th), si = Math.sin(d.th), k = PRK_Z.ik, L = [[sk.cx, 3.2, .5], [sk.x1 + 3, 4.5, .8]];
  if (d.faz === 'surus' && d.vites < 0) L.push([sk.x0 - 1.5, 2.6, .75]);
  const kar = (x, y) => { const ix = Math.floor((x - zm.x) * k), iy = Math.floor((y - zm.y) * k); return ix >= 0 && iy >= 0 && ix < zm.aw && iy < zm.ah ? zm.A[iy * zm.aw + ix] : .62; };
  g.setTransform(z.dpr * s, 0, 0, z.dpr * s, z.dpr * tx, z.dpr * ty); g.imageSmoothingEnabled = true; g.globalCompositeOperation = 'color-dodge';
  for (const [u, r, p] of L) { const x = d.x + u * co, y = d.y + u * si, h = r / 2; let a = 0; for (const [ex, ey] of [[0, 0], [h, 0], [-h, 0], [0, h], [0, -h]]) a += kar(x + ex, y + ey) / 5;
    const al = p * Math.min(1, .613 * a / Math.max(.05, 1 - a)); if (al > .01) { g.globalAlpha = al; g.drawImage(H, x - r, y - r, 2 * r, 2 * r); } }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
// 5) Karanlığın üstünde: lamba parlamaları, far huzmesi, yeşil kutu ve köşeler, kılavuz çizgileri, sensör yayları, arabanın lambaları, kıvılcım ve park halkası
function prkIsikliCiz(d, g, zm, now) {
  const D = prkDamgalar(), sk = d.sek, surus = d.faz === 'surus', geri = surus && d.vites < 0;
  g.globalCompositeOperation = 'lighter';
  if (!PRK_GORUS) for (const [x, y, r, a, ad] of zm.parlak) { g.globalAlpha = a; g.drawImage(D[ad], x - r, y - r, 2 * r, 2 * r); } // görüntü önbelleğinde pişmiş (prkGorus)
  if (!d.hafif) { g.save(); g.translate(d.x, d.y); g.rotate(d.th); g.globalAlpha = .2; g.drawImage(D.huzme, sk.x1 - .15, -2.6, 7.6, 5.2); if (geri) { g.globalAlpha = .2; g.drawImage(D.beyaz, sk.x0 - 2.9, -1.7, 3.4, 3.4); } g.restore(); }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  prkHedefCiz(g, d, now);
  if (surus && d.basladi) prkKilavuzCiz(g, d);
  if (surus) prkSensorCiz(g, d);
  prkArabaIsikCiz(g, d, D, geri);
  prkEfektCiz(g, d, D, now);
}
// Yeşil kutu (TASARIM: arabanın ideal pozdaki izi, kesik #6fdc7a 0,06 m, burnunda ok) ve hedefin dört köşesi (0,6 m; beyaz, hazırken yeşil ve nabız gibi)
function prkHedefCiz(g, d, now) {
  const h = d.B.hedef, sk = d.sek, hz = d.faz === 'surus' && d.hazir, nb = hz ? .5 + .5 * Math.sin(now / 140) : 0;
  g.save(); g.translate(h.x, h.y); g.rotate(h.th); g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.roundRect(-sk.hl, -sk.hw, 2 * sk.hl, 2 * sk.hw, .3);
  g.fillStyle = `rgba(111,220,122,${(hz ? .07 + .07 * nb : .05).toFixed(3)})`; g.fill();
  g.strokeStyle = `rgba(111,220,122,${hz ? .38 : .2})`; g.lineWidth = .18; g.stroke();
  g.strokeStyle = '#6fdc7a'; g.lineWidth = .06; g.setLineDash([.32, .2]); g.stroke(); g.setLineDash([]);
  g.lineWidth = .08; g.beginPath(); for (const o of [0, .36]) { g.moveTo(sk.hl - 1.05 + o, -.4); g.lineTo(sk.hl - .65 + o, 0); g.lineTo(sk.hl - 1.05 + o, .4); } g.stroke();
  const kose = () => { g.beginPath(); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.moveTo(a * h.hl - a * .6, b * h.hw); g.lineTo(a * h.hl, b * h.hw); g.lineTo(a * h.hl, b * h.hw - b * .6); } g.stroke(); };
  g.strokeStyle = 'rgba(6,8,20,.55)'; g.lineWidth = hz ? .24 : .18; kose();
  g.strokeStyle = hz ? '#6fdc7a' : '#fff'; g.globalAlpha = hz ? .55 + .45 * nb : 1; g.lineWidth = hz ? .12 : .08; kose(); g.globalAlpha = 1;
  g.restore();
}
// Kılavuz çizgileri: geri viteste arka köşelerden 4 m (0,5 m'ye kadar kırmızı, 1,5 m'ye kadar sarı, sonra yeşil; 0,5 ve 1,5 m'de içe çentik); ileride ön köşelerden 2,5 m, %25 beyaz
// Yol, arabanın o yayda ilk değeceği yerde biter (duvarın, arabanın içinden geçmez); orada kısa kırmızı çubuk. Engel yoksa ucunda soluk beyaz çubuk: yeşil kutu tek kalsın.
// Araba hazırken (kutuda durmuş) çizilmez.
function prkKilHesap(d) {
  if (d.hazir) return null;
  const sk = d.sek, geri = d.vites < 0, boy = geri ? 4 : 2.5, n = geri ? 16 : 10, [L, R, Z] = prkKilavuz(sk, d.x, d.y, d.th, d.st, geri, boy, n), E = d.B.engel;
  let m = n, a0 = prkAciklik(sk, Z[0][0], Z[0][1], Z[0][2], E, .5).d;                             // m: yolun bittiği adım (kesirli)
  if (a0 < 0) m = 0; else for (let i = 1; i <= n; i++) { const a = prkAciklik(sk, Z[i][0], Z[i][1], Z[i][2], E, .5).d; if (a < 0) { m = i - 1 + (Number.isFinite(a0) ? a0 / (a0 - a) : 1); break; } a0 = a; }
  return m < .05 ? null : { L, R, m, n, boy, geri };
}
function prkKilavuzCiz(g, d, q = prkKilHesap(d)) {
  if (!q) return; const { L, R, m, n, boy, geri } = q;
  const kes = m < n, ad = boy / n, at = (P, t) => { const i = Math.min(n - 1, Math.floor(t)), f = t - i; return [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f]; };
  const yol = (P, t0, t1) => { let p = at(P, t0); g.moveTo(p[0], p[1]); for (let i = Math.floor(t0) + 1; i < t1; i++) g.lineTo(P[i][0], P[i][1]); p = at(P, t1); g.lineTo(p[0], p[1]); };
  const uc = [at(L, m), at(R, m)];
  g.fillStyle = 'rgba(235,245,255,.04)'; g.beginPath(); yol(L, 0, m); for (let t = m; t > 0; t = Math.ceil(t) - 1) { const p = at(R, t); g.lineTo(p[0], p[1]); } g.lineTo(R[0][0], R[0][1]); g.closePath(); g.fill();
  g.lineCap = 'round'; g.lineJoin = 'round';
  const cubuk = (c, lw) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(uc[0][0], uc[0][1]); g.lineTo(uc[1][0], uc[1][1]); g.stroke(); };
  if (!geri) { g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = .07; g.beginPath(); yol(L, 0, m); yol(R, 0, m); g.stroke(); return; } // ileride sadece %25 beyaz: kırmızı kesme çubuğu geri vitese ait
  g.strokeStyle = 'rgba(6,8,20,.5)'; g.lineWidth = .15; g.beginPath(); yol(L, 0, m); yol(R, 0, m); g.stroke();
  for (const [a, b, c] of [[0, .5, '#ff5a4a'], [.5, 1.5, '#ffc629'], [1.5, boy, '#6fdc7a']]) {
    const t0 = a / ad, t1 = Math.min(m, b / ad); if (t1 <= t0) break;
    g.strokeStyle = c; g.lineWidth = .07; g.beginPath(); yol(L, t0, t1); yol(R, t0, t1);
    if (b < boy && t1 >= b / ad) for (const [P, Q] of [[L, R], [R, L]]) { const p = at(P, t1), o = at(Q, t1), dx = o[0] - p[0], dy = o[1] - p[1], l = Math.hypot(dx, dy) || 1; g.moveTo(p[0], p[1]); g.lineTo(p[0] + dx / l * .3, p[1] + dy / l * .3); }
    g.stroke(); }
  if (kes) cubuk('#ff5a4a', .09); else cubuk('rgba(255,255,255,.4)', .05);
}
// Sensör yayları: kademesi kadar yay (0,85 / 0,6 / 0,35 m; 50°; 0,09 m), bölgenin ortasından dışarı (köşe bölgeleri biraz yana döner); 1 yeşil, 2 sarı, 3 kırmızı
function prkSensorCiz(g, d) {
  const sk = d.sek, w = sk.hw - PRK.RC, R = [.85, .6, .35], RK = ['#6fdc7a', '#ffc629', '#ff5a4a'];
  g.save(); g.translate(d.x, d.y); g.rotate(d.th); g.lineCap = 'round';
  for (let gec = 0; gec < 2; gec++) for (let i = 0; i < 6; i++) { const sv = prkSeviye(d.sens[i]); if (!sv) continue; const arka = i < 3, j = i % 3, cx = arka ? sk.x0 : sk.x1, cy = -w + (j + .5) * 2 * w / 3, a0 = (arka ? Math.PI : 0) + (j - 1) * (arka ? -.3 : .3);
    g.strokeStyle = gec ? RK[sv - 1] : 'rgba(6,8,20,.55)'; g.lineWidth = gec ? .09 : .17;
    for (let k = 0; k < sv; k++) { g.beginPath(); g.arc(cx, cy, R[k], a0 - .436, a0 + .436); g.stroke(); } }
  g.restore();
}
// Arabanın lambaları (driftArabaCiz'in üstüne ayrı katman): farlar, stoplar (frende parlak), geri vites lambaları (beyaz)
function prkArabaIsikCiz(g, d, D, geri) {
  const sk = d.sek, ys = [-1, 1], basili = d.faz === 'surus' && (d.gir.el || d.tus.el || d.gir.fren); // duran arabada fren pedalı / el freni basılıysa stoplar sadece küçük ve parlak yanar (driftArabaCiz'e fren gitmez)
  g.save(); g.translate(d.x, d.y); g.rotate(d.th); g.globalCompositeOperation = 'lighter';
  for (const yn of ys) { const hy = yn * sk.hw * .62, ty = yn * sk.hw * .6, tr = d.fren ? .56 : basili ? .5 : .45; // frende driftArabaCiz zaten kırmızı halka çiziyor: buradaki parıltı küçük kalır
    g.globalAlpha = .75; g.drawImage(D.sicak, sk.x1 - .79, hy - .7, 1.4, 1.4);
    g.globalAlpha = d.fren || basili ? .34 : .28; g.drawImage(D.kirmizi, sk.x0 + .06 - tr, ty - tr, 2 * tr, 2 * tr);
    if (geri) { g.globalAlpha = .75; g.drawImage(D.beyaz, sk.x0 - .65, yn * sk.hw * .32 - .7, 1.4, 1.4); } }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  for (const yn of ys) { prkYuvar(g, '#fffbe6', sk.x1 - .09, yn * sk.hw * .62, .085); if (d.fren || basili) prkYuvar(g, '#ff7a64', sk.x0 + .08, yn * sk.hw * .6, .075);
    if (geri) { g.fillStyle = '#f4f8ff'; g.beginPath(); g.roundRect(sk.x0 + .02, yn * sk.hw * .32 - .1, .1, .2, .03); g.fill(); } }
  g.restore();
}
// Temas kıvılcımı (0,3 sn, altı kıvılcım), park halkası (park edince hedefin çevresinde genişleyen çerçeve; 85'ten yukarıda yıldızlar), hazırken hedefte yeşil parıltı
function prkEfektCiz(g, d, D, now) {
  for (const p of d.pop) { const yas = .9 - p.life; if (yas >= .3) continue; const k = yas / .3, a0 = (p.x * 7.13 + p.y * 3.71) % 1 * 6.283;
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = .9 * (1 - k); g.drawImage(D.sicak, p.x - 1, p.y - 1, 2, 2); g.globalCompositeOperation = 'source-over';
    g.strokeStyle = '#ffe29a'; g.lineWidth = .05; g.lineCap = 'round'; g.globalAlpha = 1 - k; g.beginPath();
    for (let i = 0; i < 6; i++) { const a = a0 + i * 1.047 + (i % 2) * .3, r0 = .12 + k * 1.1, r1 = .3 + k * (1.7 + (i % 3) * .35); g.moveTo(p.x + Math.cos(a) * r0, p.y + Math.sin(a) * r0); g.lineTo(p.x + Math.cos(a) * r1, p.y + Math.sin(a) * r1); }
    g.stroke(); g.globalAlpha = 1; }
  const h = d.B.hedef;
  if (d.faz === 'surus' && d.hazir) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .07 + .05 * Math.sin(now / 140); g.drawImage(D.yesil, h.x - 3.6, h.y - 3.6, 7.2, 7.2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  if (d.faz === 'kart' && d.bitis === 'park' && d.pu) { const ft = d.ft, renk = prkNot(d.pu.puan, d.bitis)[1];
    g.save(); g.translate(h.x, h.y); g.rotate(h.th);
    if (ft < .9) { const e = ft / .9, m = e * 1.5; g.strokeStyle = renk; g.globalAlpha = .9 * (1 - e) * (1 - e); g.lineWidth = .14 * (1 - e) + .03; g.beginPath(); g.roundRect(-h.hl - m, -h.hw - m, 2 * (h.hl + m), 2 * (h.hw + m), .3 + m * .5); g.stroke(); }
    if (d.pu.puan >= 85 && ft < 1.4) for (let i = 0; i < 10; i++) { const t = prkSik((ft - i * .045) / .8, 0, 1), sc = Math.sin(t * Math.PI) * .3; if (sc <= 0) continue; const a = i * .628 + .3, x = Math.cos(a) * (h.hl + .7), y = Math.sin(a) * (h.hw + .7);
      g.globalAlpha = 1; g.fillStyle = '#fff6c8'; g.beginPath(); g.moveTo(x, y - sc); g.lineTo(x + sc * .28, y - sc * .28); g.lineTo(x + sc, y); g.lineTo(x + sc * .28, y + sc * .28); g.lineTo(x, y + sc); g.lineTo(x - sc * .28, y + sc * .28); g.lineTo(x - sc, y); g.lineTo(x - sc * .28, y - sc * .28); g.closePath(); g.fill(); }
    g.globalAlpha = 1; g.restore(); }
}
// Temas yazısı: değdiği yerde, 0,9 sn'de 1 m yükselir; koyu hap içinde
function prkPopCiz(d, g, z, s, tx, ty) {
  const px = z.dok ? 15 : 17;
  for (const p of d.pop) { const yas = .9 - p.life, X = tx + p.x * s, Y = ty + (p.y - yas / .9) * s - 16, carp = p.yazi.indexOf('Çarp') === 0; g.font = `900 ${px}px "Segoe UI", Arial`; const tw = g.measureText(p.yazi).width + 22;
    g.globalAlpha = Math.min(1, p.life * 3); prkCip(g, X - tw / 2, Y - px - 5, tw, px + 12, (px + 12) / 2, carp ? 'rgba(120,20,16,.9)' : 'rgba(11,14,27,.88)', carp ? 'rgba(255,190,170,.7)' : 'rgba(255,138,122,.65)');
    prkYazi(g, p.yazi, X, Y, px, carp ? '#fff' : '#ff8a7a', 'center'); }
  g.globalAlpha = 1;
}

/* ---- gösterge ---- */
function prkYaz(g, t, x, y, px, c, hiza = 'left', kalin = 900) { g.font = `${kalin} ${px}px "Segoe UI", Arial`; g.textAlign = hiza; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.lineWidth = Math.max(3, px / 6); g.strokeStyle = '#0b0e1b'; g.strokeText(t, x, y); g.fillStyle = c; g.fillText(t, x, y); }
function prkYazi(g, t, x, y, px, c, hiza = 'left', kalin = 900) { g.font = `${kalin} ${px}px "Segoe UI", Arial`; g.textAlign = hiza; g.textBaseline = 'alphabetic'; g.fillStyle = c; g.fillText(t, x, y); }
function prkCip(g, x, y, w, h, r, ic = 'rgba(11,14,27,.8)', kenar = 'rgba(255,255,255,.12)') { g.fillStyle = ic; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); if (kenar) { g.strokeStyle = kenar; g.lineWidth = 1; g.beginPath(); g.roundRect(x + .5, y + .5, w - 1, h - 1, Math.max(0, r - .5)); g.stroke(); } }
function prkNoktalar(g, d, x, y, r, ara) { // üç bölümün durumu: bitti (puan rengi), şimdiki (sarı halka), sırada (soluk)
  for (let i = 0; i < 3; i++) { const p = d.sonuc[i], cx = x + i * ara; g.beginPath(); g.arc(cx, y, r, 0, 7);
    if (p !== undefined) { g.fillStyle = p >= 85 ? '#6fdc7a' : p >= 50 ? '#ffc629' : '#ff8a7a'; g.fill(); }
    else if (i === d.bolum - 1) { g.fillStyle = 'rgba(255,198,41,.25)'; g.fill(); g.strokeStyle = '#ffc629'; g.lineWidth = 1.6; g.stroke(); }
    else { g.fillStyle = 'rgba(255,255,255,.16)'; g.fill(); } }
}
// Söz hapının yatay yeri: ortada; araba (gövde, 6 px pay) hapın altına giriyorsa en az örten yana (sol ya da sağ kenara yaslı) kayar. tw: hap eni, py: yazının taban çizgisi.
function prkSozX(d, z, tw, py) {
  const { w, pay } = z, K = d.kam, B = d.B, s = K.s, sk = d.sek, co = Math.cos(d.th), si = Math.sin(d.th), my = py - 19 + 13.5, M = 6;
  const P = [[sk.x0, -sk.hw], [sk.x1, -sk.hw], [sk.x1, sk.hw], [sk.x0, sk.hw]].map(([u, v]) => [K.cx + (d.x + co * u - si * v - B.kam.x) * s, K.cy + (d.y + si * u + co * v - B.kam.y) * s]);
  const ort = x => prkAlan(prkKirp(P.map(([X, Y]) => [X - x, Y - my]), tw / 2 + M, 13.5 + M));  // hap (M kadar büyütülmüş) ile gövdenin ortak alanı
  const orta = w / 2, o0 = ort(orta); if (o0 <= 0 || tw + 24 > w - pay.sl - pay.sr) return orta;
  const sol = pay.sl + 12 + tw / 2, sag = w - pay.sr - 12 - tw / 2, o1 = ort(sol), o2 = ort(sag), ax = P.reduce((a, p) => a + p[0], 0) / 4;
  const yan = o1 < o2 || (o1 === o2 && ax > orta) ? [sol, o1] : [sag, o2];
  return yan[1] < o0 ? yan[0] : orta;
}
function prkHudCiz(d, g, z, now, IK) { // IK: araç içi yerleşimi (süre ve temas torpidoda durur)
  const { w, h, dok, pay } = z, pc = !dok, P = PRK, B = d.B, ch = pc ? 34 : 30, fp = pc ? 15 : 13, y0 = 8 + pay.st, ty = Math.round(y0 + ch / 2 + fp * .36), hedef = d.r.puan, toplam = d.sonuc.reduce((a, c) => a + c, 0), r = 12;
  const olc = (t, px, k = 900) => { g.font = `${k} ${px}px "Segoe UI", Arial`; return g.measureText(t).width; };
  if (d.faz === 'giris' && d.ft < .3) { g.fillStyle = `rgba(0,0,0,${(1 - d.ft / .3).toFixed(3)})`; g.fillRect(0, 0, w, h); }  // karanlıktan açılış
  if (d.faz === 'kart' && d.bitis === 'sure' && d.ft < .6) { g.fillStyle = `rgba(255,60,40,${(.22 * (1 - d.ft / .6)).toFixed(3)})`; g.fillRect(0, 0, w, h); } // süre doldu: kırmızı parlama
  // A: bölüm (sarı) ve adı; solda sarı şerit
  const xA = 8 + pay.sl, tN = `${d.bolum}/3`, tAd = w < 640 ? '' : B.ad, wN = olc(tN, fp), ara = olc('  ', fp), wA = Math.ceil(12 + wN + (tAd ? ara + olc(tAd, fp) : 0) + 12);
  prkCip(g, xA, y0, wA, ch, r); g.fillStyle = '#ffc629'; g.beginPath(); g.roundRect(xA + 4, y0 + 7, 3, ch - 14, 1.5); g.fill();
  prkYazi(g, tN, xA + 12, ty, fp, '#ffc629'); if (tAd) prkYazi(g, tAd, xA + 12 + wN + ara, ty, fp, '#fff');
  // B: temas (değdiği an kızarır)
  if (!IK) {
  const tB = `Temas ${d.temas}`, wB = Math.ceil(olc(tB, fp) + 24), xB = xA + wA + 6, taze = d.pop.length > 0 && d.pop[d.pop.length - 1].life > .5;
  prkCip(g, xB, y0, wB, ch, r, taze ? 'rgba(150,26,20,.88)' : 'rgba(11,14,27,.8)', d.temas ? 'rgba(255,138,122,.5)' : 'rgba(255,255,255,.12)'); prkYazi(g, tB, xB + 12, ty, fp, taze ? '#fff' : d.temas ? '#ff8a7a' : '#cfd6ee');
  // C: saat ve çubuğu (par'a kadar yeşil, 2 par'a kadar sarı, sonra gri); son 10 sn kırmızı. Saat ilk gaza kadar soluk.
  const cw = pc ? 84 : 76, cx = w / 2, by = y0 + ch - 7, par = B.par, son = d.t >= P.LIMIT - 10, bw = cw - 18, bx = Math.round(cx - bw / 2), yar = bw / 2;
  prkCip(g, cx - cw / 2, y0, cw, ch, r, son ? 'rgba(110,18,14,.88)' : 'rgba(11,14,27,.8)', son ? 'rgba(255,138,122,.55)' : 'rgba(255,255,255,.12)');
  prkYazi(g, prkSaat(d.t), cx, by - (pc ? 5 : 4), pc ? 22 : 20, son ? '#ff8a7a' : d.basladi ? '#fff' : '#9aa3c2', 'center');
  if (d.t < par * 2) { g.fillStyle = 'rgba(111,220,122,.2)'; g.fillRect(bx, by, yar, 3); g.fillStyle = 'rgba(255,198,41,.2)'; g.fillRect(bx + yar, by, yar, 3); g.fillStyle = '#6fdc7a'; g.fillRect(bx, by, yar * Math.min(1, d.t / par), 3); if (d.t > par) { g.fillStyle = '#ffc629'; g.fillRect(bx + yar, by, yar * (d.t / par - 1), 3); } }
  else { g.fillStyle = '#39405e'; g.fillRect(bx, by, bw, 3); }
  }
  const by = y0 + ch - 7;
  // D: puan ve hedef; altında üç bölümün şeridi
  const tD = `Sen ${toplam} · ${String(d.r.name).split(' ').pop()} ${hedef}`, wD = Math.ceil(olc(tD, fp) + 24), xD = w - pay.sr - 58 - wD, gec = toplam >= hedef, sw = (wD - 24 - 8) / 3;
  prkCip(g, xD, y0, wD, ch, r, 'rgba(11,14,27,.8)', gec ? 'rgba(111,220,122,.55)' : 'rgba(255,255,255,.12)'); prkYazi(g, tD, xD + 12, ty - 2, fp, gec ? '#6fdc7a' : '#fff');
  for (let i = 0; i < 3; i++) { const sx = xD + 12 + i * (sw + 4), p = d.sonuc[i]; g.fillStyle = p === undefined && i === d.bolum - 1 ? 'rgba(255,255,255,.3)' : '#2c3354'; g.fillRect(sx, by, sw, 3); if (p !== undefined) { g.fillStyle = p >= 85 ? '#6fdc7a' : p >= 50 ? '#ffc629' : '#ff8a7a'; g.fillRect(sx, by, sw * Math.max(.04, p / 100), 3); } }
  // söz satırı (öncelik sırasıyla), koyu hap içinde
  const soz = d.cik > 0 ? ['Çıkmak için bir daha bas', '#ff8a7a', 0] : d.faz !== 'surus' ? null : d.uyari > 0 ? ['Önce yeşil kutuya gir', '#ffc629', 0] : d.hazir ? [pc ? 'Oldu mu? Boşluk\'a bas' : 'Oldu mu? PARK ET\'e bas', '#6fdc7a', 1] : d.ipucuT > 0 ? ['Renkli çizgiler arabanın gideceği yolu gösterir', '#fff', 0] : null;
  if (soz) { const py = (IK ? 120 : 74) + pay.st, tw = Math.ceil(olc(soz[0], 15, 800) + 30), nb = soz[2] ? .5 + .5 * Math.sin(now / 140) : 0, px = d.faz === 'kart' ? Math.min(w / 2, Math.round((w - pay.sr - 12 - (pc ? 340 : 300)) / 2)) : IK ? w / 2 : prkSozX(d, z, tw, py); // kart açıkken kartın solunda ortalanır
    prkCip(g, Math.round(px - tw / 2), py - 19, tw, 27, 13.5, 'rgba(11,14,27,.84)', soz[2] ? `rgba(111,220,122,${(.45 + .5 * nb).toFixed(2)})` : d.cik > 0 ? 'rgba(255,138,122,.5)' : 'rgba(255,255,255,.14)'); prkYazi(g, soz[0], px, py, 15, soz[1], 'center', 800); }
  if (d.faz === 'giris') prkAfisCiz(d, g, z, IK);
  if (!d.uc) { g.fillStyle = 'rgba(6,8,20,.6)'; g.fillRect(0, 0, w, h); prkYaz(g, 'Araban hazırlanıyor...', w / 2, h * .45, 30, '#ffc629', 'center'); }
  if (pc && d.bolum === 1 && d.faz !== 'kart' && d.yol < 3) prkLejantCiz(g, z, IK);
  if (d.faz === 'kart') prkKartCiz(d, g, z, now);
  if (d.durdu) { g.fillStyle = 'rgba(6,8,20,.6)'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.92)'; for (const x of [-13, 4]) { g.beginPath(); g.roundRect(w / 2 + x, h / 2 - 58, 9, 32, 3); g.fill(); }
    prkYaz(g, pc ? 'Durdu. Devam etmek için bir tuşa bas.' : 'Durdu. Devam etmek için dokun.', w / 2, h / 2, 18, '#fff', 'center', 800); }
}
// Giriş afişi: bölümün adı (30 px, PC 40, sarı) h*0,30'da, altında söz; yarı saydam şerit, içeri kayarak gelir, sonda söner
function prkAfisCiz(d, g, z, IK) {
  const { w, h, dok } = z, pc = !dok, ft = d.ft, B = d.B, a = Math.min(1, ft / .15, (PRK.GIRIS - ft) / .2); if (a <= 0) return;
  const e = 1 - Math.pow(1 - Math.min(1, ft / .3), 3), p1 = pc ? 40 : 30, p2 = pc ? 18 : 15, ust = pc ? 66 : 50, alt = pc ? 44 : 34, dx = (1 - e) * 60;
  // Pano: yazı kadar geniş, ortada; dokunmatikte simit ile EL FRENİ arasındaki temiz sütunda (kumandaların altına girmez).
  // Yeri h*0,30'dan başlayarak aranır: üst göstergelerin altında, kendi arabana ve hedef kutuya (köşeleriyle) değmeyen ilk yükseklik.
  // Bölüm başına bir kez seçilir (kamera afiş boyunca yakınlaşır: hem şimdiki hem hedef ölçekte değmesin), pano zıplamaz.
  if (!d.afis || d.afis.no !== d.bolum || d.afis.h !== h || d.afis.w !== w) {
    const K = d.kam, sk = d.sek, hd = B.hedef, z0 = dok && z.tek && z.elk ? [z.tek.x + z.tek.w + 12, z.elk.x - 12] : [16 + z.pay.sl, w - 16 - z.pay.sr];
    g.font = `900 ${p1}px "Segoe UI", Arial`; let pw = g.measureText(B.ad).width; g.font = `700 ${p2}px "Segoe UI", Arial`; pw = Math.min(z0[1] - z0[0], Math.ceil(Math.max(pw, g.measureText(B.alt).width) + (pc ? 96 : 44)));
    const xm = (z0[0] + z0[1]) / 2, x0 = xm - pw / 2, x1 = xm + pw / 2, ch = (pc ? 34 : 30) + 8 + z.pay.st, kutu = [];
    const ekle = (x, y, th, hl, hw, m) => { const co = Math.cos(th), si = Math.sin(th); for (const s of [K.s, K.hedef]) { const r = [1e9, 1e9, -1e9, -1e9];
      for (const [u, v] of [[-hl, -hw], [hl, -hw], [hl, hw], [-hl, hw]]) { const X = K.cx + (x + co * u - si * v - B.kam.x) * s, Y = K.cy + (y + si * u + co * v - B.kam.y) * s; r[0] = Math.min(r[0], X - m); r[1] = Math.min(r[1], Y - m); r[2] = Math.max(r[2], X + m); r[3] = Math.max(r[3], Y + m); }
      kutu.push(r); } };
    ekle(d.x + sk.cx * Math.cos(d.th), d.y + sk.cx * Math.sin(d.th), d.th, sk.hl, sk.hw, 6); ekle(hd.x, hd.y, hd.th, hd.hl, hd.hw, 4);
    const bos = k => { const y0 = h * k - ust, y1 = h * k + alt; return y0 >= ch + 6 && y1 <= h - 8 && kutu.every(r => x1 < r[0] || x0 > r[2] || y1 < r[1] || y0 > r[3]); };
    const k = [.3, .27, .33, .24, .36, .21, .39, .42, .45, .48, .51, .54, .57, .6, .63, .66, .69, .72, .75].find(IK ? (q => q === .42) : bos);
    d.afis = { no: d.bolum, h, w, y: Math.round(h * (k || .3)), x0, pw, xm }; }
  const { y, x0, pw, xm } = d.afis;
  g.globalAlpha = a; g.fillStyle = 'rgba(8,10,22,.8)'; g.beginPath(); g.roundRect(x0, y - ust, pw, ust + alt, 14); g.fill();
  g.strokeStyle = 'rgba(255,198,41,.9)'; g.lineWidth = 2; g.beginPath(); g.roundRect(x0 + 1, y - ust + 1, pw - 2, ust + alt - 2, 13); g.stroke();
  const nr = pc ? 5 : 4, na = pc ? 18 : 15; prkNoktalar(g, d, xm - na - dx, Math.round(y - p1 * .74 - (pc ? 22 : 17)), nr, na); // üç bölümün noktaları
  g.save(); g.beginPath(); g.rect(x0, y - ust, pw, ust + alt); g.clip();
  prkYaz(g, B.ad, xm - dx, y, p1, '#ffc629', 'center'); prkYaz(g, B.alt, xm + dx, y + (pc ? 30 : 23), p2, '#fff', 'center', 700); g.restore();
  g.globalAlpha = 1;
}
// PC tuş rehberi: tuş adları küçük tuş kapaklarında
function prkLejantCiz(g, z, IK) {
  const { w, h, pay } = z, parca = [['←', '→'], ' direksiyon · ', ['↑'], ' ileri · ', ['↓'], ' geri · ', ['Boşluk'], ' el freni, durunca park · ', ['Esc'], ' çık'], y = IK ? IK.ust - 24 : h - pay.sb - 25;
  const en = p => { if (typeof p === 'string') { g.font = '700 13px "Segoe UI", Arial'; return g.measureText(p).width; } g.font = '800 12px "Segoe UI", Arial'; return p.reduce((a, k) => a + Math.max(18, g.measureText(k).width + 10) + 3, -3); };
  const top = parca.reduce((a, p) => a + en(p), 0); let x = Math.round(w / 2 - top / 2);
  prkCip(g, x - 14, y - 15, top + 28, 30, 11, 'rgba(11,14,27,.8)');
  for (const p of parca) { if (typeof p === 'string') { prkYazi(g, p, x, y + 5, 13, '#dfe5f7', 'left', 700); x += en(p); continue; }
    for (const k of p) { g.font = '800 12px "Segoe UI", Arial'; const kw = Math.max(18, g.measureText(k).width + 10); g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.roundRect(x, y - 10, kw, 20, 5); g.fill(); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1; g.beginPath(); g.roundRect(x + .5, y - 9.5, kw - 1, 19, 4.5); g.stroke(); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 2, y + 8, kw - 4, 2);
      prkYazi(g, k, x + kw / 2, y + 4.5, 12, '#fff', 'center', 800); x += kw + 3; } x -= 3; }
}
// Puan kartı: sağda, DEVAM'ın hemen üstünde biter (telefonda y 54'ten başlar); satırlar 0,35 sn'den sonra 0,08 sn arayla gelir, "Bu park" 0,4 sn'de sayarak dolar
function prkKartCiz(d, g, z, now) {
  const k = d.kart; if (!k) return; const { w, h, dok, pay } = z, pc = !dok, kw = pc ? 340 : 300, ft = d.ft, n = k.satir.length, fs = pc ? 14 : 13;
  const alt = h - pay.sb - 18 - 44 - 6, ust = 54 + pay.st, T = pc ? 66 : 56, F = pc ? 100 : 80; let rh = pc ? 24 : 20; if (T + n * rh + F > alt - ust) rh = Math.max(15, Math.floor((alt - ust - T - F) / n));
  const kh = Math.min(alt - ust, T + n * rh + F), giris = 1 - Math.pow(1 - prkSik(ft / .25, 0, 1), 3), kx = w - pay.sr - 12 - kw + Math.round((1 - giris) * 60), ky = alt - kh, sx = kx + kw - 16, mx = kx + (pc ? 108 : 96);
  const acik = Math.min(n, Math.max(0, Math.floor((ft - .35) / .08) + 1)), tT = .35 + .08 * n, oran = prkSik((ft - tT) / .4, 0, 1);
  g.globalAlpha = prkSik(ft / .18, 0, 1);
  g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.roundRect(kx + 3, ky + 5, kw, kh, 14); g.fill();
  prkCip(g, kx, ky, kw, kh, 14, 'rgba(11,14,27,.97)', null); g.save(); g.beginPath(); g.roundRect(kx, ky, kw, kh, 14); g.clip(); g.fillStyle = k.renk; g.globalAlpha *= .16; g.fillRect(kx, ky, kw, T - 8); g.restore();
  g.strokeStyle = '#ffc629'; g.lineWidth = 2; g.beginPath(); g.roundRect(kx + 1, ky + 1, kw - 2, kh - 2, 13); g.stroke();
  prkYazi(g, k.baslik, kx + 16, ky + (pc ? 22 : 20), pc ? 13 : 12, '#9aa3c2', 'left', 800);
  prkNoktalar(g, d, sx - 2 * (pc ? 15 : 13) - 4, ky + (pc ? 17 : 15), 4, pc ? 15 : 13);
  { const sc = 1 + .35 * (1 - prkSik(ft / .22, 0, 1)); g.save(); g.translate(kx + 16, ky + (pc ? 50 : 44)); g.scale(sc, sc); prkYazi(g, k.not, 0, 0, pc ? 24 : 20, k.renk); g.restore(); }
  for (let i = 0; i < acik; i++) { const [ad, metin, puan, en] = k.satir[i], y = ky + T + (i + 1) * rh - (rh - fs) / 2 - 2, ga = prkSik((ft - .35 - i * .08) / .12 + .35, 0, 1), dx = Math.round((1 - ga) * 10);
    g.globalAlpha = ga * prkSik(ft / .18, 0, 1); if (i % 2 === 0) { g.fillStyle = 'rgba(255,255,255,.035)'; g.fillRect(kx + 8, y - fs - 2, kw - 16, rh); }
    prkYazi(g, ad, kx + 16 + dx, y, fs, '#fff', 'left', 800); if (metin) prkYazi(g, metin, mx + dx, y, fs, '#aab2cc', 'left', 700);
    prkYazi(g, String(puan).replace('-', '−'), sx, y, fs, puan < 0 ? '#ff8a7a' : !en || puan === 0 ? '#6b7596' : puan >= en ? '#6fdc7a' : '#ffd24a', 'right'); }
  g.globalAlpha = prkSik(ft / .18, 0, 1);
  if (ft >= tT) { const y = ky + T + n * rh + (pc ? 34 : 28), pop = oran >= 1 ? 1 + .3 * Math.max(0, 1 - (ft - tT - .4) / .2) : 1;
    g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(kx + 14, y - (pc ? 26 : 22), kw - 28, 1);
    prkYazi(g, 'Bu park', kx + 16, y, pc ? 16 : 14, '#fff', 'left', 800);
    g.save(); g.translate(sx, y + 2); g.scale(pop, pop); prkYazi(g, String(Math.round(k.puan * oran)), 0, 0, pc ? 30 : 24, k.renk, 'right'); g.restore();
    if (oran >= 1) { prkYazi(g, k.toplam, kx + 16, y + (pc ? 26 : 21), pc ? 14 : 13, '#ffd24a', 'left', 800); prkYazi(g, k.alt, kx + 16, y + (pc ? 47 : 39), pc ? 13 : 12, k.gecti ? '#6fdc7a' : '#cfd6ee', 'left', 700); } }
  g.globalAlpha = 1;
}

/* ====================== 7. ARAÇ İÇİ 3D GÖRÜNTÜ ====================== */
// Sahne: model3d/surus3d.js + park3d.js. Torpido ve aynalar drift.js'teki driftKokpit ile çizilir. Oyun mantığı aynıdır; 3D açılamazsa ya da 15 saniyede gelmezse kuşbakışı oynanır.
// Tuvaller alttan üste: cv (eski kuşbakışı, beklerken), 3D, kokpit (ileri / geri vites: geridekinde kamera ekranı açık), göstergeler.
let prk3 = null;
async function park3dAc(d) {
  if (window.PRK_KUS) { d.uc = 2; return; }                                                        // sınamalar kuşbakışını ister
  try {
    const m = await import((location.pathname.includes('/deneme/') ? '../../' : '../') + 'model3d/surus3d.js?v=4'); await m.hazirla(d.car, d.sek, 'park', d);
    if (prk !== d || d.uc) return;
    prk3 = m; m.bagla(d.el, 'park'); const son = d.el.querySelector('.prk-cik'); d.ick = [0, 1, 2].map(() => { const c = document.createElement('canvas'); d.el.insertBefore(c, son); return c; });
    d.el.classList.add('kokpit'); d.aynaHepsi = true; d.uc = 1; d.ft = 0; d.son = null;
  } catch (e) { console.warn('3D park açılamadı', e); if (!d.uc) d.uc = 2; }
}
function park3dKapat(d, hata) { console.warn('3D park durdu', hata); if (prk3) prk3.birak(); if (d.ick) d.ick.forEach(c => c.remove()); d.el.classList.remove('kokpit', 'icli'); if (d.dz) d.dz.ic3 = null; d.pad.teker.a = d.pad.teker.mer = null; d.uc = 2; }
function prkIcYer(z) {
  const { w, h, pay } = z, x0 = pay.sl + PRK.T_SOL + PRK.T_CAP + 26, sag = z.dok ? z.elk.x : w - 20, u = Math.max(.6, Math.min(1.7, h / 375, (sag - 12 - x0) / 240)), ust = h - 169 * u - (u > 1 ? 0 : 20 * (1 - u)), am = Math.min(210, w - 2 * (pay.sl + 170)), ay = Math.min(150, h * .36);
  const ax = x0 + 248 * u, aw = Math.min(190 * u, (z.dok ? z.vit.x : w) - 14 - ax);                 // geri kamera: göstergelerin sağında, vites kutusunun solunda
  return { park: 1, no: z.no, w, h, sl: pay.sl, sr: pay.sr, x0, u, ust, arka: [ax, z.dok ? Math.min(ust - 44 * u, (ax + aw + 8 > z.fren.x ? z.fren.y : ax + aw + 8 > z.elk.x ? z.elk.y : h) - 14 - aw * .595) : ust + 22 * u, aw, aw * .595], kus: [x0 + 119 * u, ust + 15 * u, 107 * u, 94 * u], ayna: { dikiz: [(w - am) / 2, 16, am, am * 58 / 210], sol: [pay.sl + 8, ay - 16, 84, 52], sag: [w - pay.sr - 92, z.dok ? Math.min(ay - 16, z.vit.y - 64) : ay - 16, 84, 52] } };
}
// Arabanın kendi iç döşemesi görünürken: 360 ekranı sol altta (süre ve temas üstünde), geri kamera dikiz aynasının altında
function prkIcli(K, z) {
  const { w, h, pay } = z, b = Math.max(1, Math.min(1.6, h / 375)), kw = 128 * b, kh = 118 * b; K.kus = [pay.sl + 12, h - pay.sb - 12 - kh, kw, kh]; K.sure = [pay.sl + 12, h - pay.sb - 12 - kh - 40 * b, kw, 34 * b, b];
  const aw = 196 * b, ah = aw * .595, sag = z.dok ? z.vit.x - 14 : w - pay.sr - 24; K.arka = [sag - aw, z.dok ? Math.min(z.elk.y, z.fren.y) - 14 - ah : h - pay.sb - 24 - ah, aw, ah];
}
function prkIcGoster(g, d, K) {
  const [x, y, W, H, b] = K.sure, son = d.t >= PRK.LIMIT - 10, taze = d.pop.length > 0 && d.pop[d.pop.length - 1].life > .5, [X, Y, KW, KH] = K.kus;
  prkCip(g, x, y, W, H, 9, taze ? 'rgba(150,26,20,.9)' : 'rgba(11,14,27,.84)', 'rgba(255,255,255,.14)'); prkYazi(g, prkSaat(d.t), x + 9 * b, y + 24 * b, 20 * b, son ? '#ff7a66' : !d.basladi ? '#9aa3c2' : d.t <= d.B.par ? '#7dffb0' : '#ffd24a');
  prkYazi(g, 'TEMAS', x + W - 9 * b, y + 13 * b, 8 * b, '#9aa3c2', 'right'); prkYazi(g, String(d.temas), x + W - 9 * b, y + 28 * b, 15 * b, d.temas ? '#ff9a8a' : '#cfd6ee', 'right'); prkCip(g, X - 4, Y - 4, KW + 8, KH + 8, 11, '#0b0c11', '#565b6e');
}
// Kuşbakışı ekran (360 kamera): eski görüntünün küçüğü. burun: arabanın burnu hep yukarı bakar; değilse sahne düz durur, ortada hedef.
function prkKus(g, d, [X, Y, W, H], metre, burun, now) {
  const Z = PRK_Z, B = d.B; if (!d.kusT || d.kusT.no !== B.no) { const c = d.kusT ? d.kusT.cv : document.createElement('canvas'), k = 28; c.width = Z.w * k; c.height = Z.h * k; const q = c.getContext('2d'); q.setTransform(k, 0, 0, k, -Z.x * k, -Z.y * k); prkZeminCiz(q, B); d.kusT = { no: B.no, cv: c }; }
  const s = W / metre, sk = d.sek, cx = burun ? d.x + sk.cx * Math.cos(d.th) : B.hedef.x, cy = burun ? d.y + sk.cx * Math.sin(d.th) : B.hedef.y - .6;
  g.save(); g.beginPath(); g.roundRect(X, Y, W, H, 8); g.clip(); g.fillStyle = '#12141b'; g.fillRect(X, Y, W, H); g.translate(X + W / 2, Y + H / 2); g.scale(s, s); if (burun) g.rotate(-d.th - Math.PI / 2); g.translate(-cx, -cy);
  g.drawImage(d.kusT.cv, Z.x, Z.y, Z.w, Z.h); prkHedefCiz(g, d, now); if (burun) prkKilavuzCiz(g, d, d.kil3);
  g.save(); g.translate(d.x, d.y); g.rotate(d.th); driftArabaCiz(g, d.car, sk, d.st * PRK.DMAX / .5, d.fren); g.restore(); if (burun) prkSensorCiz(g, d); g.restore();
}
function prkIc(d, now) {
  const z = prkDuzen(d), { w, h, dpr } = z, [k0, k1, cv] = d.ick, W = Math.round(w * dpr), H = Math.round(h * dpr);
  if (!d.IK || d.IK.no !== z.no) { const K = d.IK = prkIcYer(z); K.ic = prk3.icVar(); if (K.ic) prkIcli(K, z); const [x, y, aw, ah] = K.arka; for (const c of [k0, k1]) { c.width = W; c.height = H; const q = c.getContext('2d'); q.scale(dpr, dpr); driftKokpit(q, K); }
    const q = k1.getContext('2d'); drfYol(q, () => q.roundRect(x - 6, y - 6, aw + 12, ah + 12, 11), '#0b0c11', '#565b6e', 2); q.save(); q.globalCompositeOperation = 'destination-out'; drfYol(q, () => q.roundRect(x, y, aw, ah, 6), '#000'); q.restore();
    drfYol(q, () => q.roundRect(x + 5, y + 5, 82, 15, 4), 'rgba(0,0,0,.6)'); prkYazi(q, '● GERİ KAMERA', x + 46, y + 16, 9, '#ff8a7a', 'center'); cv.width = W; cv.height = H; }
  const K = d.IK, geri = d.vites < 0 && d.faz !== 'kart', g = cv.getContext('2d'), goster = geri ? 'block' : 'none'; if (k1.style.display !== goster) { k1.style.display = goster; k0.style.display = geri ? 'none' : 'block'; }
  if (K.ic) { const kmh = Math.abs(d.v) * 3.6, dv = .9 + Math.min(3.2, kmh / 9) + (d.gir.gaz || d.tus.ileri || d.tus.geri ? .7 : 0); d.kmh3 = kmh; d.devir = (d.devir || .9) + (dv - (d.devir || .9)) * .15; d.vitesNo = d.vites < 0 ? 'R' : 1; d.don3 = prkSik(d.gir.dir + d.kdir, -1, 1) * PRK.TEKER * Math.PI / 180; }
  d.kil3 = d.faz === 'surus' ? prkKilHesap(d) : null; prk3.ciz(d, w, h, geri ? Object.assign({ arka: K.arka }, K.ayna) : K.ayna, d.ham); d.aynaHepsi = false;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, w, h);
  if (K.ic) { z.ic3 = z.dok && d.simYer ? d.simYer : null; d.el.classList.toggle('icli', !!d.simYer); if (d.faz !== 'kart') prkIcGoster(g, d, K); }
  else { g.save(); g.translate(K.x0, K.ust); g.scale(K.u, K.u); const kmh = Math.abs(d.v) * 3.6, a = (.75 + 1.5 * kmh / 60) * Math.PI, c = Math.cos(a), s = Math.sin(a); // hız saati ve lambalar
  prkYazi(g, String(Math.round(kmh)), 54, 89, 14, '#fff', 'center'); drfYol(g, () => { g.moveTo(54 - c * 7, 62 - s * 7); g.lineTo(54 + c * 37, 62 + s * 37); }, null, '#ff5a3a', 2.4); drfYol(g, () => g.arc(54, 62, 4.5, 0, 7), '#2a2d38', '#777d92');
  const son = d.t >= PRK.LIMIT - 10, taze = d.pop.length > 0 && d.pop[d.pop.length - 1].life > .5;
  prkYazi(g, prkSaat(d.t), 75, 153, 23, son ? '#ff7a66' : !d.basladi ? '#6f7aa0' : d.t <= d.B.par ? '#7dffb0' : '#ffd24a', 'center'); prkYazi(g, String(d.temas), 161, 153, 23, taze ? '#ff5a4a' : d.temas ? '#ff9a8a' : '#cfd6ee', 'center'); g.restore(); }
  if (d.faz !== 'kart') prkKus(g, d, K.kus, 8.6, true, now);
  else { const x = z.pay.sl + 14, W2 = w - z.pay.sr - 12 - (z.dok ? 300 : 340) - 14 - x, y = 84 + z.pay.st, H2 = h - z.pay.sb - 16 - y; g.globalAlpha = Math.min(1, d.ft / .25); prkCip(g, x - 4, y - 4, W2 + 8, H2 + 8, 12, '#0b0c11', '#565b6e'); prkKus(g, d, [x, y, W2, H2], Math.max(9, 7.4 * W2 / H2), false, now); g.globalAlpha = 1; } // park bitti: nasıl park ettiğin yukarıdan görünür
  for (const p of d.pop) { g.globalAlpha = Math.min(1, p.life * 3); prkYaz(g, p.yazi, w / 2, h * .46 - (.9 - p.life) * 30, 24, '#ff8a7a', 'center'); } g.globalAlpha = 1;
  prkHudCiz(d, g, z, now, K);
}
