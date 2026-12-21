// t2: yandan araba resmi farklı ölçeklerde nasıl duruyor (telefon 2x tuval), hd ile ve hd'siz, dönen tekerle; çizim maliyeti.
(async () => {
  const cv = document.createElement('canvas'); cv.width = 1624; cv.height = 750; const g = cv.getContext('2d');
  const c0 = S.cars[0], bmw = T.araba('bmw', { tires: 2 }, '#2f7fd6'), bug = T.araba('bugatti', {}, '#2a2d34');
  // hd resimler ilk istekte yüklenir
  [c0, bmw, bug].forEach(c => { try { hdOf(c); } catch (e) {} });
  await T.bekle(1800);
  g.fillStyle = '#2a2e3a'; g.fillRect(0, 0, cv.width, cv.height);
  const ciz = (look, x, y, P, spin) => { g.save(); g.translate(x, y); g.scale(P * 2, -P * 2); drawCarSide(g, look, spin); g.restore(); g.fillStyle = '#fff'; g.font = '700 22px Arial'; g.fillText(`P=${P}${look.hd ? ' hd' : ''} spin=${spin}`, x - P * 2, y + 30); };
  // zemin çizgileri
  g.fillStyle = '#555'; [230, 480, 730].forEach(y => g.fillRect(0, y, cv.width, 2));
  ciz(c0, 180, 230, 68, .6); ciz(c0, 520, 230, 90, .6); ciz(c0, 940, 230, 110, .6); ciz(Object.assign({}, c0, { hd: 1 }), 1380, 230, 110, 0);
  ciz(bmw, 180, 480, 68, .6); ciz(bmw, 520, 480, 90, .6); ciz(bmw, 940, 480, 110, .6); ciz(Object.assign({}, bmw, { hd: 1 }), 1380, 480, 110, .6);
  ciz(bug, 180, 730, 68, .6); ciz(bug, 520, 730, 90, .6); ciz(bug, 940, 730, 110, .6); ciz(Object.assign({}, bug, { hd: 1 }), 1380, 730, 110, 0);
  // maliyet: 300 çizim
  const sure = (look, spin, P) => { const t = performance.now(); for (let i = 0; i < 300; i++) { g.save(); g.translate(-3000, 0); g.scale(P * 2, -P * 2); drawCarSide(g, look, spin + i * .1); g.restore(); } return +((performance.now() - t) / 300).toFixed(3); };
  const out = { foto: !!photoOf(c0), hd: !!hdOf(c0), msSpin90: sure(bmw, .5, 90), msDuran90: sure(bmw, 0, 90), msSpin110: sure(c0, .5, 110) };
  await T.tuval(cv, 'drag-t2-araba');
  T.bitir(out);
})();
