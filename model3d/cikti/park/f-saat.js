// f-saat.js — PARK düzeltme aşaması: kare maliyetini sayfanın İÇİNDE, gerçek saatle ölçer (sınayıcının sanal saati sayfada eşzamanlı işte durur).
// Gerçek saat: sunucunun Date başlığı (1 sn); her blok bir saniye sınırında başlar ve biter (Worker'ın saati sınayıcıda işlemiyor).
// Makinedeki yük kaymasını dengelemek için ayarlar sırayla ve tur tur ölçülür (kip1 blok, kip2 blok, kip1 blok, ...); her blok n kare.
// Sürüş c-kare.js ile aynı (cebin ağzında ileri-geri kıpırdama; flush: her karede bir piksel okunur, kare gerçekten çizilir). kip: virgüllü:
//   tam (olduğu gibi), sabit (kamera ölçeği sabit), hafif, bos (parkCiz hiç çizmez: taban), dogrudan / dogrudansabit (görüntü önbelleği yok, PRK_GORUS = false),
//   ...q ile biten: çizim ölçeği %1 basamaklı. ol=N: dünya önbelleği çözünürlüğü (deney kancası varsa).
//   oyun-test.ps1 -Senaryo /model3d/cikti/park/f-saat.js -Ad park-f-saat -Telefon -Butce 900000 -Ek "n=150&tur=3&kip=tam,sabit"
(async () => {
  try {
    T.rafDurdur();
    const n = +(T.q.get('n') || 150), tur = +(T.q.get('tur') || 3), kipler = (T.q.get('kip') || 'tam').split(','), no = +(T.q.get('bolum') || 1), sonuc = {};
    const baslik = async () => Date.parse((await fetch('/model3d/cikti/park/f-saat.js?' + Math.random(), { cache: 'no-store' })).headers.get('Date'));
    const saat = async () => { const a = await baslik(); let b, k = 0; do { b = await baslik(); k++; } while (b === a && k < 4000); return b; }; // bir saniye sınırını bekler
    if (T.q.get('ol')) window.PRK_OLX = +T.q.get('ol');
    const k0 = prkKamera, c0 = parkCiz, h0 = await baslik(), w0 = await saat();
    for (let t = 0; t < tur; t++) for (const kip of kipler) {
      prkKamera = kip.startsWith('sabit') || kip.startsWith('dogrudansabit') ? (...a) => { const r = k0(...a); r.s = r.sMin + (r.sMax - r.sMin) * .6; return r; } : k0;
      if (typeof PRK_GORUS !== 'undefined') PRK_GORUS = !kip.startsWith('dogrudan');
      parkCiz = kip === 'bos' ? () => { const g = prk.g; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#12141b'; g.fillRect(0, 0, 9, 9); }
        : kip.endsWith('q') ? now => { const K = prk.kam, s0 = K.s; K.s = Math.exp(Math.round(Math.log(s0) / .01) * .01); c0(now); K.s = s0; } : c0;
      parkBaslat(1, PARKCI[1], T.araba('broadway')); const d = prk; d.hafifSabit = true; if (kip === 'hafif') d.hafif = true;
      if (no > 1) prkKur(d, no);
      T.kare(parkKare, 80);
      const h = d.B.hedef, s = d.sek;
      Object.assign(d, { x: h.x - s.cx * Math.cos(h.th) + 1.6 * Math.cos(h.th), y: h.y - s.cx * Math.sin(h.th) + 1.6 * Math.sin(h.th), th: h.th, v: 0 });
      const n0 = d.zemin && d.zemin.gor ? d.zemin.gor.n : 0, t0 = await saat(); let i = 0;
      for (; i < n && prk === d; i++) {
        const f = (i + t * 37) % 160; { const k = f < 70 ? -.45 : f < 80 ? 0 : f < 150 ? .4 : 0; if (k) d.gir.vites = k < 0 ? -1 : 1; d.gir.gaz = Math.abs(k); d.gir.tut = true; } // eski kol: yön = vites, büyüklük = gaz d.gir.dir = Math.sin(i / 50) * .35;
        T.kare(parkKare, 1); d.g.getImageData(0, 0, 1, 1);
        if (d.faz !== 'surus') break;
      }
      const t1 = await saat(), o = sonuc[kip] || (sonuc[kip] = { kare: 0, ms: 0, bloklar: [], yeniden: 0 });
      o.kare += i; o.ms += t1 - t0; o.bloklar.push(+((t1 - t0) / i).toFixed(1)); o.yeniden += d.zemin && d.zemin.gor ? d.zemin.gor.n - n0 : 0;
      parkBitir(true); if (typeof closePanel === 'function') closePanel();
    }
    for (const k in sonuc) { sonuc[k].ortalama = +(sonuc[k].ms / sonuc[k].kare).toFixed(2); delete sonuc[k].ms; }
    const h1 = await baslik(), w1 = await saat();
    T.bitir({ ekran: `${innerWidth}x${innerHeight}`, dpr: devicePixelRatio, n, tur, kontrol: { isciSn: +((w1 - w0) / 1000).toFixed(1), sunucuSn: (h1 - h0) / 1000 }, sonuc });
  } catch (e) { T.bitir({ hata: String(e && e.stack || e) }); }
})();
