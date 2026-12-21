// Örnek senaryo: var olan drift oyununu test arabasıyla açar, kareleri elle ilerletir, tuşa basar, sonucu bildirir.
// Çalıştırma:  powershell -File _yedek\araclar\oyun-test.ps1 -Senaryo /model3d/cikti/ornek-senaryo.js -Ad ornek
(async () => {
  const car = T.araba('bmw', { tires: 2 });   // S.cars'a eklenmeyen test arabası
  T.rafDurdur();                               // oyun döngüleri kendi kendine ilerlemesin
  driftBaslat(0, DRIFTCI[0], car);             // oyunu başlat
  T.kare(driftKare, 200);                      // 3,3 saniye: geri sayım biter
  const faz1 = drf.faz;
  T.tus('ArrowUp');                            // gaza bas (basılı kalır)
  T.kare(driftKare, 120);                      // 2 saniye sür
  await T.tuval(drf.cv, 'ornek-drift');        // tuvalin resmi: model3d/cikti/ornek-drift.png
  T.bitir({ faz1, faz: drf.faz, hiz: +drf.hiz.toFixed(2), x: +drf.x.toFixed(2), dokunmatik: matchMedia('(hover: none) and (pointer: coarse)').matches, yan: typeof yanMi === 'function' && yanMi(), en: innerWidth, boy: innerHeight });
})();
