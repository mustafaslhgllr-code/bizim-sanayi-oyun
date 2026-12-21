// f-gorus.js — PARK düzeltme aşaması: gerçek bir oyunda (b-park.js oyun kipi, parkKare üzerinden) ekran görüntüsü önbelleği kaç karede yeniden çizildi.
// b-park.js'i olduğu gibi çalıştırır; sonucuna { kare, yenidenCizim, oran } ekler. Ayarlar -Ek ile b-park.js'e gider.
//   oyun-test.ps1 -Senaryo /model3d/cikti/park/f-gorus.js -Ad park-f-gorus -Telefon -Butce 90000 -Ek "mod=oyun&b=usta&n=1"
(() => {
  const say = { kare: 0, yeniden: 0, bolum: {} }, g0 = prkGorus;
  prkGorus = (d, z, zm, s) => { const n0 = zm.gor.n, r = g0(d, z, zm, s); say.kare++; if (zm.gor.n !== n0) { say.yeniden++; say.bolum[d.bolum + d.faz] = (say.bolum[d.bolum + d.faz] || 0) + 1; } return r; };
  const b0 = T.bitir; T.bitir = v => b0(Object.assign({ gorus: { kare: say.kare, yenidenCizim: say.yeniden, oran: +(say.yeniden / Math.max(1, say.kare)).toFixed(3), bolum: say.bolum } }, v));
  const s = document.createElement('script'); s.src = '/model3d/cikti/park/b-park.js?' + Date.now();
  s.onerror = () => T.bitir({ hata: 'b-park.js yüklenemedi' }); document.body.appendChild(s);
})();
