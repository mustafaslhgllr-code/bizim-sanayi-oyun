// p-olc.js — cilacı: 2. bölüm park etmiş arabaların ekran yerleri ve ölçüleri
(() => {
  try {
    T.rafDurdur(); parkBaslat(1, PARKCI[1], T.araba('broadway')); const d = prk; d.sonuc = [96]; d.kayit = []; prkKur(d, 2);
    for (let i = 0; i < 80; i++) T.kare(parkKare, 1);
    const K = d.kam, B = d.B, z = d.dz, sx = x => +(K.cx + (x - B.kam.x) * K.s).toFixed(1);
    const ar = B.engel.filter(o => o.tip === 'araba').map(o => ({ mk: o.mk, x0: +(o.x - o.hx).toFixed(2), x1: +(o.x + o.hx).toFixed(2), ekran: [sx(o.x - o.hx), sx(o.x + o.hx)] }));
    T.bitir({ s: K.s, cx: K.cx, tek: z.tek, vit: z.vit, gaz: z.gaz, fren: z.fren, elk: z.elk, ar });
  } catch (e) { T.bitir({ hata: String(e && e.stack || e) }); }
})();
