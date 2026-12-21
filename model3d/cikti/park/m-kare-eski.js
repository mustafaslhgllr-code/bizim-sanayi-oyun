// m-kare-eski.js: c-kare.js ile aynı, ayrıca eski kolu (gir.kol) da yazar: değişiklikten önceki park.js ile taban ölçümü için (geçici dosya takası).
// c-kare.js — PARK kare maliyeti (TASARIM.md 9: dört parkAdim + parkCiz, 812x375'te ortalama 8 ms altı).
// Sınama tarayıcısında performance.now() eşzamanlı iş sırasında ilerlemez (sanal zaman), o yüzden süre dışarıdan ölçülür:
// aynı ayarla n=1 ve n=3000 koşulur, duvar saati farkı / 2999 = kare başına ms. Sürüş: bölümün cebinin ağzında ileri-geri kıpırdama
// (sensörler ve kılavuz çizgileri çalışır, gece katmanı açık: hafifSabit). flush=1: her karede tuvalden bir piksel okunur; yoksa Chrome tam ekranı örten
// ilk fillRect'te önceki karenin komutlarını atar ve hiçbir şey gerçekten çizilmez (o zaman ölçülen sadece JS + komut kaydıdır).
// Parça parça: yok=hud,zemin,araba (o parça çizilmez; zemin = önbellek yerine 1x1 tuval), ciz=bos (parkCiz hiç çizmez: okuma tabanı). bolum=2|3.
//   oyun-test.ps1 -Senaryo /model3d/cikti/park/c-kare.js -Ad park-c-kare1 -Telefon -Ek "n=1&flush=1"
//   oyun-test.ps1 -Senaryo /model3d/cikti/park/c-kare.js -Ad park-c-kare3000 -Telefon -Ek "n=3000&flush=1" -Butce 60000
(async () => {
  try {
    T.rafDurdur();
    const n = +(T.q.get('n') || 1), flush = T.q.get('flush') === '1', no = +(T.q.get('bolum') || 1);
    if (T.q.get('ciz') === 'bos') parkCiz = () => { const g = prk.g; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#12141b'; g.fillRect(0, 0, 9, 9); }; // taban: okuma maliyeti (çizim yok)
    const yok = (T.q.get('yok') || '').split(','), bos1 = document.createElement('canvas'); bos1.width = bos1.height = 1;   // parça parça maliyet: hud, zemin, araba kapatılabilir
    if (yok.includes('hud')) prkHudCiz = () => {};
    if (yok.includes('zemin')) { const z0 = prkZemin; prkZemin = (d, z) => { const r = z0(d, z); return Object.assign({}, r, { cv: bos1 }); }; }
    if (yok.includes('araba')) { const a0 = driftArabaCiz; driftArabaCiz = (g, ...a) => { if (g !== prk.g) a0(g, ...a); }; }
    parkBaslat(1, PARKCI[1], T.araba(T.q.get('m') || 'broadway')); const d = prk; d.hafifSabit = true;
    if (no > 1) prkKur(d, no);
    T.kare(parkKare, 80);
    const h = d.B.hedef, s = d.sek, geri = 1.6; // cebin ağzı: ideal pozdan 1,6 m burun yönünde
    Object.assign(d, { x: h.x - s.cx * Math.cos(h.th) + geri * Math.cos(h.th), y: h.y - s.cx * Math.sin(h.th) + geri * Math.sin(h.th), th: h.th, v: 0 });
    let piksel = 0;
    for (let i = 0; i < n && prk === d; i++) {
      const f = i % 160; { const k = f < 70 ? -.45 : f < 80 ? 0 : f < 150 ? .4 : 0; if (k) d.gir.vites = k < 0 ? -1 : 1; d.gir.gaz = Math.abs(k); d.gir.tut = true; d.gir.kol = k; } // eski kol: yön = vites, büyüklük = gaz d.gir.dir = Math.sin(i / 50) * .35;
      T.kare(parkKare, 1);
      if (flush) piksel += d.g.getImageData(0, 0, 1, 1).data[0];
      if (d.faz !== 'surus') break;
    }
    T.bitir({ n, flush, bolum: no, ekran: `${innerWidth}x${innerHeight}`, dpr: devicePixelRatio, tuval: `${d.cv.width}x${d.cv.height}`, zemin: d.zemin ? `${d.zemin.cv.width}x${d.zemin.cv.height}` : null, faz: d.faz, temas: d.temas, yol: +d.yol.toFixed(2), hafif: d.hafif, piksel: piksel > -1 });
  } catch (e) { T.bitir({ hata: String(e && e.stack || e) }); }
})();
