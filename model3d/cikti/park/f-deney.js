// f-deney.js — PARK düzeltme aşaması: ekran görüntüsü önbelleğini yeniden çizmenin maliyeti, farklı yollarla (gerçek saat: f-saat.js'teki gibi Date başlığı).
// Her yolda kamera sabit, her karede görüntü yeniden çizilir (zorla). yol: virgüllü A..F. Sadece ölçüm içindir; oyun dosyasına dokunmaz (prkGorus'u geçici değiştirir).
//   oyun-test.ps1 -Senaryo /model3d/cikti/park/f-deney.js -Ad park-f-deney -Telefon -Butce 900000 -Ek "n=60&yol=A,B,C"
(async () => {
  try {
    T.rafDurdur();
    const n = +(T.q.get('n') || 60), yollar = (T.q.get('yol') || 'A').split(','), sonuc = {};
    const saat = async () => { const r = await fetch('/model3d/cikti/park/f-deney.js?' + Math.random(), { cache: 'no-store' }); return Date.parse(r.headers.get('Date')); };
    const sinir = async () => { const a = await saat(); let b; let k = 0; do { b = await saat(); k++; } while (b === a && k < 4000); return b; };
    const k0 = prkKamera, g0 = prkGorus;
    prkKamera = (...a) => { const r = k0(...a); r.s = r.sMin + (r.sMax - r.sMin) * .6; return r; };
    // yol: A şimdiki · B kenar karartması yok · C iki tuval sırayla · D alfa'lı tuval · E yumuşatmasız · F zm.cv yerine önce yarım ölçekli ara kopya
    const yap = yol => (d, z, zm, s) => {
      const G = zm.gor, K = d.kam, B = d.B, M = 12, dpr = z.dpr, W = Math.ceil((z.w + 2 * M) * dpr), H = Math.ceil((z.h + 2 * M) * dpr);
      if (yol === 'C') { G.cift = G.cift || [G.cv, document.createElement('canvas')]; G.i = 1 - (G.i || 0); G.cv = G.cift[G.i]; }
      if (G.cv.width !== W || G.cv.height !== H) { G.cv.width = W; G.cv.height = H; }
      const q = G.cv.getContext('2d', yol === 'D' ? {} : { alpha: false }); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.fillStyle = '#12141b'; q.fillRect(0, 0, W, H);
      q.setTransform(dpr * s, 0, 0, dpr * s, dpr * (M + K.cx - B.kam.x * s), dpr * (M + K.cy - B.kam.y * s)); q.imageSmoothingEnabled = yol !== 'E'; q.drawImage(zm.cv, zm.x, zm.y, zm.w, zm.h);
      if (yol !== 'B') { q.setTransform(dpr, 0, 0, dpr, dpr * M, dpr * M); q.globalAlpha = .5; q.drawImage(prkDamgalar().kenar, -z.w * .08, -z.h * .12, z.w * 1.16, z.h * 1.24); q.globalAlpha = 1; }
      G.s = s; G.n++; return 1;
    };
    for (const yol of yollar) {
      prkGorus = yol === 'X' ? g0 : yap(yol);
      parkBaslat(1, PARKCI[1], T.araba('broadway')); const d = prk; d.hafifSabit = true;
      T.kare(parkKare, 80);
      const t0 = await sinir(); let i = 0;
      for (; i < n && prk === d; i++) { const f = i % 160; { const k = f < 70 ? -.45 : f < 80 ? 0 : f < 150 ? .4 : 0; if (k) d.gir.vites = k < 0 ? -1 : 1; d.gir.gaz = Math.abs(k); d.gir.tut = true; } // eski kol: yön = vites, büyüklük = gaz T.kare(parkKare, 1); d.g.getImageData(0, 0, 1, 1); }
      const t1 = await sinir();
      sonuc[yol] = { kare: i, ms: +((t1 - t0) / i).toFixed(1) };
      parkBitir(true); if (typeof closePanel === 'function') closePanel();
    }
    prkGorus = g0; prkKamera = k0;
    T.bitir({ ekran: `${innerWidth}x${innerHeight}`, n, sonuc });
  } catch (e) { T.bitir({ hata: String(e && e.stack || e) }); }
})();
