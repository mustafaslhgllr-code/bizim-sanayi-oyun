// m-uc.js — dokunmatikte arabayı her bölümde yolun iki ucuna kadar sürer (tam gaz D ile sağa, sonra R ile sola; direksiyon düz) ve her karede
// gövdenin ne kadarının kumandaların (simit dairesi, D/R, GAZ, FREN, EL FRENİ) altında kaldığını ölçer. Botların gitmediği uçlar için (TASARIM 9).
//   oyun-test.ps1 -Senaryo /model3d/cikti/park/m-uc.js -Ad m-uc-tel -Telefon -Butce 60000      (ve -Dik)
// bolum=2 (varsayılan 1,2,3). Sonuç: b<n>: { ileri: {max, ne, x}, geri: {max, ne, x} }, kalan: max > esik (varsayılan 0) olan yön sayısı.
(() => {
  try {
    T.rafDurdur();
    const esik = +(T.q.get('esik') || 0), nolar = (T.q.get('bolum') || '1,2,3').split(',').map(Number), sonuc = {}; let kalan = 0;
    const icinde = (z, X, Y) => { const t = z.tek; if (Math.hypot(X - t.x - t.w / 2, Y - t.y - t.h / 2) <= t.w / 2) return 'tek';
      for (const ad of ['vit', 'gaz', 'fren', 'elk']) { const k = z[ad]; if (ad === 'elk' ? Math.hypot(X - k.x - k.w / 2, Y - k.y - k.h / 2) <= k.w / 2 : X >= k.x && X <= k.x + k.w && Y >= k.y && Y <= k.y + k.h) return ad; } return ''; };
    const orn = d => { const K = d.kam, B = d.B, s = d.sek, z = d.dz, co = Math.cos(d.th), si = Math.sin(d.th), cx = d.x + s.cx * co, cy = d.y + s.cx * si; let n = 0, ic = 0; const kim = {};
      for (let i = 0; i <= 10; i++) for (let j = 0; j <= 4; j++) { const u = -s.hl + 2 * s.hl * i / 10, v = -s.hw + 2 * s.hw * j / 4, X = K.cx + (cx + co * u - si * v - B.kam.x) * K.s, Y = K.cy + (cy + si * u + co * v - B.kam.y) * K.s; n++;
        const a = icinde(z, X, Y); if (a) { ic++; kim[a] = 1; } } return [ic / n, Object.keys(kim).join('+')]; };
    parkBaslat(1, PARKCI[1], T.araba(T.q.get('m') || 'broadway')); const d = prk; d.hafifSabit = true;
    if (!d.dz.tek) { T.bitir({ hata: 'dokunmatik değil (-Telefon ya da -Dik ile koş)' }); return; }
    for (const no of nolar) {
      if (no !== 1) prkKur(d, no);
      T.kare(parkKare, 80);                                                                       // giriş biter
      const o = sonuc['b' + no] = {};
      for (const [yon, v] of [['ileri', 1], ['geri', -1]]) {
        const r = o[yon] = { max: 0, ne: '', x: 0, kare: 0 }; d.gir.vites = v; d.gir.gaz = 1; let dur = 0, xo = d.x;
        for (let i = 0; i < 1500 && prk === d && d.faz === 'surus'; i++) {
          T.kare(parkKare, 1); r.kare++;
          const [f, ne] = orn(d); if (f > r.max) { r.max = +f.toFixed(3); r.ne = ne; r.x = +d.x.toFixed(2); }
          if (Math.abs(d.x - xo) < 1e-3) { if (++dur > 40) break; } else dur = 0; xo = d.x;   // duvara ya da arabaya dayandı
        }
        d.gir.gaz = 0; d.gir.fren = true; T.kare(parkKare, 60); d.gir.fren = false;
        r.son = +d.x.toFixed(2); if (r.max > esik) kalan++;
      }
    }
    T.bitir({ kalan, esik, ekran: `${innerWidth}x${innerHeight}`, sonuc });
  } catch (e) { T.bitir({ hata: String(e && e.stack || e) }); }
})();
