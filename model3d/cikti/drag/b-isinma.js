// b-isinma: ortak araba ressamının (drawCarSide) ilk çizim maliyeti ve ısındıktan sonra kare içinde gradyan / tuval üretip üretmediği (baş tasarımcı).
// Oyun dosyalarına dokunmaz; sayaçlar sadece bu test sayfasında geçici olarak takılır ve sonunda geri alınır. TASARIM.md bölüm 6 (ısınma kuralı) ve R12 buradan.
(async () => {
  T.rafDurdur();
  const say = { rad: 0, lin: 0, tuval: 0 };
  const P = CanvasRenderingContext2D.prototype, r0 = P.createRadialGradient, l0 = P.createLinearGradient, c0 = document.createElement;
  P.createRadialGradient = function () { say.rad++; return r0.apply(this, arguments); };
  P.createLinearGradient = function () { say.lin++; return l0.apply(this, arguments); };
  document.createElement = function (ad) { if (String(ad).toLowerCase() === 'canvas') say.tuval++; return c0.apply(this, arguments); };
  const out = {};
  try {
    const cv = c0.call(document, 'canvas'); cv.width = 640; cv.height = 300; const g = cv.getContext('2d');
    const ciz = (look, spin) => { g.save(); g.translate(320, 230); g.scale(105, -105); const t = performance.now(); drawCarSide(g, look, spin); const ms = performance.now() - t; g.restore(); return ms; };
    const olc = look => { const o = {}; let s0 = Object.assign({}, say);
      const fark = () => { const d = `rad ${say.rad - s0.rad} lin ${say.lin - s0.lin} tuval ${say.tuval - s0.tuval}`; s0 = Object.assign({}, say); return d; };
      o.duranIlk = ciz(look, 0).toFixed(2) + ' ms, ' + fark();                    // gövde boyası (photoPaint) ilk kez kurulur
      o.donenIlk = ciz(look, .1).toFixed(2) + ' ms, ' + fark();                   // jant ve çamurluk önbelleği ilk kez kurulur: yarışta bu, KALKIŞ karesine denk gelirdi
      let top = 0, enB = 0; for (let i = 0; i < 120; i++) { const ms = ciz(look, .2 + i * .3); top += ms; enB = Math.max(enB, ms); }
      o.sonra120 = `ort ${(top / 120).toFixed(3)} ms, en buyuk ${enB.toFixed(2)} ms, ` + fark();   // ısındıktan sonra: kare içinde üretim olmamalı
      return o; };
    const benim = S.cars[0], bmw = T.araba('bmw', { tires: 2, nitro: 1 });
    const rakip = rv => ({ m: rv.car, c: rv.c, rim: 1, spoiler: rv.perf > 200 && !rv.duel ? wingAt(rv.car, 2) : 0 });
    out.foto = { A: !!photoOf(benim), B: !!photoOf(bmw), rakipA: !!photoOf(rakip(RIVALS[0])), rakipB: !!photoOf(rakip(RIVALS[7])) };
    out.A = olc(carRunner(benim).look); out.rakipA = olc(rakip(RIVALS[0]));
    out.B = olc(carRunner(bmw).look); out.rakipB = olc(rakip(RIVALS[7]));
    out.neonlu = olc(Object.assign({}, carRunner(T.araba('leon', {})).look, { neon: 1 }));       // sidePool: çağrı başına 2 dairesel gradyan
    out.jant3B = olc(Object.assign({}, carRunner(T.araba('leon', {}, '#2f7fd6')).look, { jant: 1 })); // putJant: teker başına 1 doğrusal gradyan
    out.lookAyni = carRunner(benim).look === benim;                                               // drag, runner.look'u çizer (race.js gibi)
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 640, 300); g.fillStyle = '#252834'; g.fillRect(0, 0, 640, 300); ciz(carRunner(bmw).look, 1.3);
    try { await T.tuval(cv, 'drag-b-isinma-araba'); } catch (e) { out.tuvalHata = String(e && e.message || e); }
  } catch (e) { out.hata = String(e && e.stack || e); }
  P.createRadialGradient = r0; P.createLinearGradient = l0; document.createElement = c0;
  T.bitir(out);
})();
