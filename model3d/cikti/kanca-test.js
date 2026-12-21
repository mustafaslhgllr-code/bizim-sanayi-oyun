// Kanca testi: yeni oyunların bağlanacağı yerler (raceSonuc, turSonuc, tamOyun, sonuç pencereleri) hatasız çalışıyor mu?
(async () => {
  const sonuc = {}, car = S.cars[0], metin = () => $('modal').hidden ? '(kapalı)' : $('ptitle').textContent + ' | ' + $('pbody').textContent.replace(/\s+/g, ' ').trim().slice(0, 260);
  sonuc.fonk = { tamOyun: typeof tamOyun, raceSonuc: typeof raceSonuc, turSonuc: typeof turSonuc, dragBaslat: typeof dragBaslat, parkBaslat: typeof parkBaslat };
  sonuc.tamOyunBos = tamOyun();
  // drag sonucu: kazanma (ilk kez), fiş HTML'i tanımlıysa görünmeli
  const para0 = S.coins, yenilen0 = S.beaten;
  window.dragFisHtml = (fis, r) => `<div class="drg-fis">FİŞ ${fis.sure} ${r.win ? 'kazandı' : 'kaybetti'}</div>`;
  raceSonuc(car, 0, RIVALS[0], true, 18.42, { sure: '18,42', ipucu: 'Kalkışta devri yeşilde tut.' });
  sonuc.dragKazan = { pencere: metin(), para: S.coins - para0, yenilen: S.beaten - yenilen0, race: race === null };
  closePanel();
  raceSonuc(car, 1, RIVALS[1], false, 0, { sure: '-', ipucu: 'Kalkışta devri yeşilde tut.' });
  sonuc.dragKaybet = { pencere: metin(), race: race === null };
  closePanel();
  // park sonucu
  const p0 = S.coins;
  turSonuc('park', 0, PARKCI[0], car, 187.6, [70, 62, 56], { ozet: '<p class="prk-ozet">ÖZET BURADA</p>', ipucu: 'Geri geri girerken direksiyonu erken topla.' });
  sonuc.parkKazan = { pencere: metin(), para: S.coins - p0, dg: dg === null };
  closePanel();
  turSonuc('park', 2, PARKCI[2], car, 120, [50, 40, 30], { ozet: '', ipucu: 'Geri geri girerken direksiyonu erken topla.' });
  sonuc.parkKaybet = { pencere: metin() };
  closePanel();
  // tam ekran oyun açıkken garaj bekliyor mu: drift aç, ana döngüyü elle çevir, müşteri sabrı ve kuyruk değişmemeli
  T.rafDurdur();
  if (queue[0]) queue[0].sabir = 50;
  driftBaslat(0, DRIFTCI[0], car);
  sonuc.tamOyunDrift = tamOyun();
  const s0 = queue[0] && queue[0].sabir, n0 = queue.length;
  T.kare(frame, 180);
  sonuc.garajBekledi = { sabirAyni: !queue[0] || queue[0].sabir === s0, kuyrukAyni: queue.length === n0 };
  drf.faz = 'bitti'; drf.birak = true; drf.t = 1; T.kare(driftKare, 2);
  sonuc.driftBitti = { drf: drf === null, pencere: metin(), tamOyun: tamOyun() };
  T.bitir(sonuc);
})();
