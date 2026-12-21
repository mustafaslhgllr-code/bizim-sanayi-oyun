// k-2s.js — denetçi: 2. bölüm, afiş kalktıktan sonra (yaklaşık 3 sn sürüş) ekran; park etmiş arabaların ekran yerleri.
(() => {
  try {
    T.rafDurdur(); parkBaslat(1, PARKCI[1], T.araba('broadway')); const d = prk; d.hafifSabit = true; d.sonuc = [96]; d.kayit = []; prkKur(d, 2);
    T.tus('ArrowUp'); for (let i = 0; i < 150 && prk; i++) T.kare(parkKare, 1); T.tus('ArrowUp', false); for (let i = 0; i < 60 && prk; i++) T.kare(parkKare, 1);
    const K = d.kam, B = d.B, sx = x => +(K.cx + (x - B.kam.x) * K.s).toFixed(1);
    T.bitir({ faz: d.faz, x: +d.x.toFixed(2), s: +K.s.toFixed(2), kumanda: d.dz && { tek: d.dz.tek, vit: d.dz.vit, gaz: d.dz.gaz, fren: d.dz.fren, elk: d.dz.elk }, ar: B.engel.filter(o => o.tip === 'araba').map(o => ({ mk: o.mk, x0: +(o.x - o.hx).toFixed(2), x1: +(o.x + o.hx).toFixed(2), ekran: [sx(o.x - o.hx), sx(o.x + o.hx)] })) });
  } catch (e) { T.bitir({ hata: String(e && e.stack || e) }); }
})();
