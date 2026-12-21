// g-kare.js — PARK görsel aşaması: kare maliyetinin katman katman dökümü. c-kare.js'i olduğu gibi çalıştırır; önce istenen çizim katmanlarını boş fonksiyonla değiştirir.
// kapa=gece,isikli,pop,hud (virgüllü): 4) gece katmanı, 5) ışıklı olanlar, temas yazısı, 6) gösterge çizilmez. Diğer ayarlar c-kare.js'e gider (n, flush, bolum, yok).
// Süre dışarıdan ölçülür (c-kare.js'teki gibi): aynı ayarla iki n ile koş, duvar saati farkı / n farkı = kare başına ms.
//   oyun-test.ps1 -Senaryo /model3d/cikti/park/g-kare.js -Ad park-g-kare-gecesiz -Telefon -Butce 60000 -Ek "n=2000&flush=1&kapa=gece"
(() => {
  const kapa = (T.q.get('kapa') || '').split(',');
  if (kapa.includes('gece')) prkGeceCiz = () => {};
  if (kapa.includes('isikli')) prkIsikliCiz = () => {};
  if (kapa.includes('pop')) prkPopCiz = () => {};
  if (kapa.includes('hud')) prkHudCiz = () => {};
  const s = document.createElement('script'); s.src = '/model3d/cikti/park/c-kare.js?' + Date.now();
  s.onerror = () => T.bitir({ hata: 'c-kare.js yüklenemedi' }); document.body.appendChild(s);
})();
