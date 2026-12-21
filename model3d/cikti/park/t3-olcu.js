// Park tasarımı (t3: telefon ergonomisi ve akış) için ölçüler. Oyun dosyalarına dokunmaz, sadece hesap yapar.
// 1) Model boyutları (metre) ve dönüş yarıçapları  2) Önerilen yazıların genişlikleri  3) Bisiklet modeliyle manevra süreleri ve yer ihtiyacı.
(async () => {
  const K = 2.1, D = Math.PI / 180, r2 = v => Math.round(v * 100) / 100, r1 = v => Math.round(v * 10) / 10;
  // Önerilen kumanda sabitleri: direksiyon ±1 (tam kilit DMAX), hız kolu ±1
  const P = { DMAX: +(T.q.get('dmax') || 35) * D, SR: 3.5, VF: 3.0, VR: 2.0, EXPO: 1.6, IVME: 2.2, FREN: 4.5 };
  const sekil = k => { const m = MODELS[k], xs = m.body.map(p => p[0]), x0 = Math.min(...xs) * K, x1 = Math.max(...xs) * K, hw = m.W * .72, t0 = m.wheels[0] * K, t1 = m.wheels[1] * K; return { k, x0, x1, hw, t0, t1, L: x1 - x0, B: 2 * hw, wb: t1 - t0, arka: t0 - x0, on: x1 - t1 }; };
  const out = { sabit: { dmax: P.DMAX / D, SR: P.SR, VF: P.VF, VR: P.VR }, model: {}, yazi: {}, s1: {}, s2: {}, duyar: {} };

  /* ---- 1) modeller ---- */
  Object.keys(MODELS).forEach(k => { const m = MODELS[k]; if (!m || !m.body) return; const s = sekil(k), R = s.wb / Math.tan(P.DMAX);
    out.model[k] = [r2(s.L), r2(s.B), r2(s.wb), r2(s.arka), r2(s.on), r2(R), r2(Math.hypot(R + s.hw, s.wb + s.on)), Math.round(s.L * 26) + 'x' + Math.round(s.B * 26), Math.round(s.L * 42) + 'x' + Math.round(s.B * 42)].join(' | '); });
  out.modelBaslik = 'boy | en | dingil | arka çıkıntı | ön çıkıntı | R arka aks | R dış ön köşe | px@26 | px@42';

  /* ---- 2) yazı genişlikleri (px) ---- */
  const g = document.createElement('canvas').getContext('2d');
  const olc = (t, px, kalin = 900, font = 'Arial') => { g.font = `${kalin} ${px}px ${font}`; return Math.round(g.measureText(t).width); };
  [['1/3  GERİ GERİ PARK', 13], ['2/3  PARALEL PARK', 13], ['3/3  DAR GARAJ', 13], ['Temas 2', 13], ['Sen 148  ·  Veli 210', 13], ['0:24', 20],
   ['GERİ GERİ PARK', 30], ['PARALEL PARK', 30], ['DAR GARAJ', 30],
   ['İki arabanın arasına geri geri gir.', 15, 700], ['Kaldırıma yanaş, iki arabanın arasına gir.', 15, 700], ['Dar garaja geri geri gir, duvara değme.', 15, 700],
   ['DİREKSİYON', 11], ['İLERİ', 11], ['GERİ', 11], ['EL FRENİ', 13], ['PARK ET', 13],
   ['El frenini çek, park bitsin', 13, 800], ['BOŞLUK: park et', 13, 800], ['Önce yeşil kutuya gir', 13, 800], ['Renkli çizgiler arabanın gideceği yolu gösterir', 13, 800],
   ['Durdu. Devam etmek için dokun.', 18], ['←→ direksiyon   ↑ ileri   ↓ geri   BOŞLUK fren, durunca park et   ESC çık', 14, 700],
   ['Ortalama', 14, 800], ['8 cm sağda', 14, 700], ['Düzgünlük', 14, 800], ['Kalan 2 parkta 136 puan lazım', 13, 800], ['KUSURSUZ!', 26], ['YAMUK OLDU', 26], ['PARK EDEMEDİN', 26]]
    .forEach(([t, px, kalin]) => { out.yazi[t] = `${px}px: Arial ${olc(t, px, kalin)} / Segoe ${olc(t, px, kalin, '"Segoe UI"')}`; });

  /* ---- 3) bisiklet modeli (arka aks merkezi, y yukarı, st>0 sola) ---- */
  const yeni = (s, x, y, th) => ({ s, x, y, th, v: 0, st: 0, t: 0 });
  const adim = (c, u, kol, dt) => {
    c.st += Math.max(-P.SR * dt, Math.min(P.SR * dt, u - c.st));
    const hv = kol >= 0 ? P.VF * Math.pow(kol, P.EXPO) : -P.VR * Math.pow(-kol, P.EXPO);
    const fren = Math.abs(hv) < Math.abs(c.v) - 1e-9 || hv * c.v < 0, a = fren ? P.FREN : P.IVME;
    c.v += Math.max(-a * dt, Math.min(a * dt, hv - c.v));
    c.th += c.v * Math.tan(c.st * P.DMAX) / c.s.wb * dt; c.x += c.v * Math.cos(c.th) * dt; c.y += c.v * Math.sin(c.th) * dt; c.t += dt;
  };
  const koseler = c => { const { x0, x1, hw, t0 } = c.s, co = Math.cos(c.th), si = Math.sin(c.th); return [[x0, -hw], [x1, -hw], [x1, hw], [x0, hw]].map(([a, b]) => { a -= t0; return [c.x + a * co - b * si, c.y + a * si + b * co]; }); };
  const kutu = (xa, ya, xb, yb) => [[xa, ya], [xb, ya], [xb, yb], [xa, yb]];
  const ayrik = (A, B) => { // SAT: en büyük ayırma payı (>0 ise değmiyor)
    let en = -1e9; [[A, B], [B, A]].forEach(([p, q]) => { for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], nx = b[1] - a[1], ny = a[0] - b[0], n = Math.hypot(nx, ny), ux = nx / n, uy = ny / n; const pmax = Math.max(...p.map(v => v[0] * ux + v[1] * uy)), qmin = Math.min(...q.map(v => v[0] * ux + v[1] * uy)); en = Math.max(en, qmin - pmax); } }); return en; };
  const dt = .005;

  // Bölüm 1: koridorda doğuya giderken dur, tam sağa kır, geri gel, 90 derecede topla, düz geri gir.
  const BW = 2.5, BD = 5.0;
  function geriDon(s, kol, thBirak, x = 0, y = 0, iz) { const c = yeni(s, x, y, 0); c.st = -1; let n = 0;
    while (c.th < thBirak && n++ < 6000) { adim(c, -1, -kol, dt); if (iz) iz(c); }
    while (Math.abs(c.st) > 1e-6 && n++ < 9000) { adim(c, 0, -kol, dt); if (iz) iz(c); }
    return c; }
  function bolum1(k, kol, komsu = 'broadway') {
    const s = sekil(k); let a = 60 * D, b = 90 * D; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (geriDon(s, kol, m).th < Math.PI / 2) a = m; else b = m; }
    const thB = (a + b) / 2, c0 = geriDon(s, kol, thB), xs = -c0.x, yGiris = .3, d = yGiris - c0.y; // yay bitince arka aks ağızdan 30 cm dışarıda
    const ks = sekil(komsu), K1 = kutu(-BW - ks.hw, -.4 - ks.L, -BW + ks.hw, -.4), K2 = kutu(BW - ks.hw, -.4 - ks.L, BW + ks.hw, -.4);
    let maxY = -9, minBos = 9; const iz = c => { const p = koseler(c); p.forEach(q => { maxY = Math.max(maxY, q[1]); }); minBos = Math.min(minBos, ayrik(p, K1), ayrik(p, K2)); };
    // ileri: başlangıç (gövde ortası x=-8) -> durma noktası
    const c = yeni(s, -8 + s.t0, d, 0); let n = 0; const frenYol = v => v * v / (2 * P.FREN);
    while (n++ < 9000 && (c.v > 0 || c.x < xs - .5)) { adim(c, 0, c.x + frenYol(c.v) + c.v * dt < xs ? 1 : 0, dt); iz(c); if (c.v === 0 && c.x >= xs - .02) break; }
    const tIleri = c.t, xDur = c.x; c.x = xs; // kalan santimi yok say
    for (let i = 0; i < Math.round(.29 / dt); i++) adim(c, -1, 0, dt); // dururken direksiyonu kır
    n = 0; while (c.th < thB && n++ < 6000) { adim(c, -1, -kol, dt); iz(c); } while (Math.abs(c.st) > 1e-6 && n++ < 9000) { adim(c, 0, -kol, dt); iz(c); }
    const tYay = c.t, yHedef = -BD / 2 + s.t0 - (s.x0 + s.x1) / 2; n = 0;
    while (n++ < 9000 && (c.v < 0 || c.y > yHedef + .01)) { adim(c, 0, c.y - frenYol(c.v) > yHedef ? -kol : 0, dt); iz(c); if (c.v === 0) break; }
    return { araba: k, kol, durX: r2(xs), seritY: r2(d), koridorIhtiyaci: r2(maxY), enDarBosluk: r2(minBos), tIleri: r1(tIleri), tYay: r1(tYay - tIleri), tToplam: r1(c.t), sonX: r2(c.x), sonAci: r2(c.th / D - 90), sonY: r2(c.y - yHedef), birakAci: r1(thB / D) };
  }
  out.s1.liste = [['broadway', 1], ['broadway', .7], ['broadway', .5], ['merco', 1], ['merco', .7], ['bugatti', .7], ['g63', .7], ['i20', .7]].map(([k, kol]) => bolum1(k, kol));

  // Duyarlılık: toplamayı geç/erken bırakma ve durma noktası hatası sonucu ne kadar bozar?
  { const s = sekil('broadway'); const bul = kol => { let a = 60 * D, b = 90 * D; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (geriDon(s, kol, m).th < Math.PI / 2) a = m; else b = m; } return (a + b) / 2; };
    out.duyar.gecBirakma = [.5, .7, 1].map(kol => { const thB = bul(kol), v = P.VR * Math.pow(kol, P.EXPO), w = v * Math.tan(P.DMAX) / s.wb; return { kol, hiz: r2(v), donusHizi: r1(w / D) + ' derece/sn', '100ms gecikme': r2(w * .1 / D) + ' derece', '250ms gecikme': r2(w * .25 / D) + ' derece' }; });
    // 1 px başparmak = kaç derece teker, 3 m geride kaç cm yan kayma (56 px tam kilit)
    const d1 = P.DMAX / 56, kap = Math.tan(d1) / s.wb; out.duyar.piksel = { tekerDerecePerPx: r2(d1 / D), yanKaymaCm3m: r1(kap * 9 / 2 * 100), yanKaymaCm3m_2px: r1(Math.tan(2 * d1) / s.wb * 9 / 2 * 100) };
    // yan hatayı düz geri giderken S ile düzeltmek için gereken yol (tam kilit, dururken çevirme yok: direksiyon hızı dahil)
    out.duyar.sDuzeltme = [.15, .3, .5].map(e => { let a = 1 * D, b = 40 * D, yol = 0; for (let i = 0; i < 40; i++) { const m = (a + b) / 2, c = yeni(s, 0, 0, Math.PI / 2); let n = 0; while (c.th < Math.PI / 2 + m && n++ < 9000) adim(c, -1, -.6, dt); while (c.th > Math.PI / 2 + 1e-4 && n++ < 9000) adim(c, 1, -.6, dt); c.st = 0; yol = -c.y; if (Math.abs(c.x) < e) a = m; else b = m; } return { yanHataM: e, gerekenYolM: r2(yol) }; });
  }

  // Bölüm 2: paralel park. Kaldırım y=0, park etmiş arabalar kaldırımdan 25 cm, boşluk G. Tek hamlede S (dururken direksiyon çevirerek) en küçük boşluk.
  function bolum2(k, kol, bosluk = .6, komsu = 'broadway') {
    const s = sekil(k), ks = sekil(komsu), yK = .25 + ks.B, ySerit = yK + bosluk + s.hw, yHedef = .25 + s.hw;
    const sur = (alfa, x, iz) => { const c = yeni(s, x, ySerit, 0); c.st = -1; let n = 0;
      while (c.th < alfa && n++ < 9000) { adim(c, -1, -kol, dt); if (iz) iz(c); }
      c.v = 0; for (let i = 0; i < Math.round(.58 / dt); i++) adim(c, 1, 0, dt); c.t += .0; // dur, direksiyonu öbür yana çevir
      while (c.th > 1e-4 && n++ < 18000) { adim(c, 1, -kol, dt); if (iz) iz(c); if (c.th <= 0) break; }
      c.v = 0; return c; };
    let a = 10 * D, b = 70 * D; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (sur(m, 0).y > yHedef) a = m; else b = m; }
    const alfa = (a + b) / 2, c0 = sur(alfa, 0), dx = c0.x; // arka aksın geriye gittiği yol
    let enKucuk = null;
    for (let G = s.L + .4; G <= s.L + 4 && enKucuk === null; G += .05) {
      const arka = kutu(-G / 2 - ks.L, .25, -G / 2, yK), on = kutu(G / 2, .25, G / 2 + ks.L, yK);
      for (let x = -G / 2; x <= G / 2 + 6 && enKucuk === null; x += .05) { let bos = 9, kald = 9; sur(alfa, x, c => { const p = koseler(c); bos = Math.min(bos, ayrik(p, arka), ayrik(p, on)); p.forEach(q => { kald = Math.min(kald, q[1]); }); }); if (bos > .08 && kald > .08) enKucuk = { G: r2(G), durXarkaAks: r2(x), onArabaninArkasinaGore: r2(x - s.t0 + s.x1 - G / 2) }; }
    }
    return { araba: k, boy: r2(s.L), alfa: r1(alfa / D), yanKayma: r2(ySerit - yHedef), geriYol: r2(-dx), sure: r1(c0.t), enKucukBosluk: enKucuk };
  }
  out.s2.liste = [['broadway', .7], ['i20', .7], ['merco', .7], ['bugatti', .7], ['g63', .7]].map(([k, kol]) => bolum2(k, kol));

  T.bitir(out);
})();
