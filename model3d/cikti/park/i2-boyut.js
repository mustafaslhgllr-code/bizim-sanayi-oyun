// i2-boyut.js — PARK inceleme: çerçeve ölçüsü oyunun ortasında birkaç kez değişir; her adımda olay sayıları, gövde / katman / tuval ölçüsü ve oyunun düzeni.
//   oyun-test.ps1 -Senaryo /model3d/cikti/park/i2-boyut.js -Ad park-i2-boyut-dik -Dik -Butce 30000 -Ek "sure=25000"   (ya da -Telefon)
(async () => {
  const log = [], say = { resize: 0, yan: 0 };
  addEventListener('resize', () => say.resize++); addEventListener('yan', () => say.yan++);
  try {
    T.rafDurdur();
    parkBaslat(1, PARKCI[1], T.araba('broadway')); const d = prk; T.kare(parkKare, 80);
    const fr = parent.document.querySelector('iframe'), ow = parseInt(fr.style.width), oh = parseInt(fr.style.height);
    const yaz = ad => { T.kare(parkKare, 2); log.push(`${ad}: olay r${say.resize} y${say.yan} | inner ${innerWidth}x${innerHeight} yanMi ${yanMi()} | body ${document.body.style.width || '-'}x${document.body.style.height || '-'} | #prk ${d.el.clientWidth}x${d.el.clientHeight} | cv ${d.cv.clientWidth}x${d.cv.clientHeight} | dz ${d.dz.w}x${d.dz.h} tuval ${d.cv.width}x${d.cv.height} | kirli ${d.duzenKirli} durdu ${d.durdu} | kam.s ${d.kam.s.toFixed(1)} cx ${d.kam.cx.toFixed(0)} cy ${d.kam.cy.toFixed(0)}`); };
    yaz('başta');
    const adimlar = (T.q.get('adim') || `${ow}x${oh - 100},${ow}x${oh},${ow - 60}x${oh},${ow}x${oh}`).split(',');
    for (const a of adimlar) { const [w, h] = a.split('x').map(Number); fr.style.width = w + 'px'; fr.style.height = h + 'px'; for (const t of [50, 400, 800]) { await T.bekle(t === 50 ? 50 : t - (t === 400 ? 50 : 400)); yaz(`${a} +${t}ms`); } }
    T.bitir({ log, hatalar: d.cizHata });
  } catch (e) { T.bitir({ hata: String(e && e.stack || e), log }); }
})();
