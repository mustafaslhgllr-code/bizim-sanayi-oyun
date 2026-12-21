// c-ekran.js — PARK ekran görüntüleri (TASARIM.md 9 "Screenshots"): b-park.js'in oyun kipini olduğu gibi çalıştırır, oyun açık kalır ve
// sınayıcı sayfanın resmini çeker. Fark: her yeni oyunda prk.hafifSabit = true (önderin eki 2: resimlerde gece katmanı hep açık).
// Bütün ayarlar -Ek ile b-park.js'e gider. dur: 1s|2s|3s (o bölümde geri manevranın ortası), 1k|2k|3k (o bölümün kartı); yoksa koşu biter, sonuç penceresi görünür.
//   oyun-test.ps1 -Senaryo /model3d/cikti/park/c-ekran.js -Ad park-c-ekran-1s-tel -Telefon -Butce 30000 -Ek "mod=oyun&b=usta&dur=1s"
//   (aynısı -Dik ve -Boyut 1100x700 ile; dur=2s 3s 1k 2k 3k)
(() => {
  const eski = parkBaslat;
  window.parkBaslat = (...a) => { eski(...a); if (prk) prk.hafifSabit = true; };
  const s = document.createElement('script'); s.src = '/model3d/cikti/park/b-park.js?' + Date.now();
  s.onerror = () => T.bitir({ hata: 'b-park.js yüklenemedi' }); document.body.appendChild(s);
})();
