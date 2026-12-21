// g-ekran.js — PARK görsel aşaması: ekran resimleri. Oyun gerçek parkKare ile, T.kare'nin sabit ve düzenli zamanıyla ilerler; son kare ekranda kalır, sınayıcı resmini çeker.
// Resim için dondurulanlar: zaman (T.kare adımı 1/60 sn, nabız ve parıltılar bu zamandan), prk.hafifSabit = true (gece katmanı açık; hafif=1 hariç). Oyunda rastgele bir şey yok.
// İki yol:
//   bot=1  : b-park.js'in oyun kipini olduğu gibi çalıştırır (mod=oyun&b=usta&dur=1s|2s|3s|1k|2k|3k ile); sadece `bolum`dan önceki bölümler çizilmez (hız için; mantık aynı).
//   an=... : arabayı doğrudan yerine koyar, sonra kareleri gerçek oyunla ilerletir:
//     giris (ft sn), ileri (ileri vites, kılavuz beyaz; PC'de tuş rehberi), hazir (yeşil kutuda durdu), kart (ft sn; sapma=yanCm,açıDerece,derinlikCm),
//     temas (hiz m/sn: <1 sürtme, >=1 çarpma; ft sn sonra), sure (süre doldu kartı, ft), son10 (son 10 saniye), durdu (perde), cik (çıkış sözü), sonuc (üç park, sonuç penceresi).
//   bolum=1..3, hafif=1 (gece katmanı kapalı), pad=1 (dokunmatikte simit çevrili ve gaz pedalı basılı: sadece -Telefon).
//   oyun-test.ps1 -Senaryo /model3d/cikti/park/g-ekran.js -Ad park-g-hazir1-tel -Telefon -Butce 20000 -Ek "an=hazir&bolum=1"
//   oyun-test.ps1 -Senaryo /model3d/cikti/park/g-ekran.js -Ad park-g-3s-tel -Telefon -Butce 60000 -Ek "bot=1&bolum=3&mod=oyun&b=usta&dur=3s"
(() => {
  const q = T.q, no = +(q.get('bolum') || 1), hafif = q.get('hafif') === '1';
  const eskiB = parkBaslat; window.parkBaslat = (...a) => { eskiB(...a); if (prk) { prk.hafifSabit = true; if (hafif) prk.hafif = true; } };
  if (q.get('bot') === '1') { // b-park.js oyun kipi; hedef bölümden önceki bölümler çizilmez
    const eskiC = parkCiz; window.parkCiz = now => { if (prk && prk.bolum >= no) eskiC(now); };
    // dur=Nk: b-park.js kartın 55. karesinde (0,92 sn) bırakır; o an "Bu park" sayacı daha dolmamıştır (çekirdekte kartToplam 1,15 sn'de). yerles=1 ile 40 kare daha (1,58 sn): kart tamam görünür.
    if (q.get('yerles') === '1') { const eskiBitir = T.bitir; T.bitir = v => { if (v && /k$/.test(v.dur || '') && prk) for (let i = 0; i < 40 && prk; i++) T.kare(parkKare, 1); eskiBitir(v); }; }
    const s = document.createElement('script'); s.src = '/model3d/cikti/park/b-park.js?' + Date.now(); s.onerror = () => T.bitir({ hata: 'b-park.js yüklenemedi' }); document.body.appendChild(s);
    return;
  }
  try {
    T.rafDurdur();
    const an = q.get('an') || 'hazir', ft = +(q.get('ft') || 0), kare = n => { for (let i = 0; i < n && prk; i++) T.kare(parkKare, 1); };
    parkBaslat(1, PARKCI[1], T.araba(q.get('m') || 'broadway'));
    const d = prk; if (no > 1) { prkKur(d, no); d.sonuc = [92, 84].slice(0, no - 1); } // doğrudan atlanan bölümlerin puanı: gösterge ve kart gerçek bir koşudaki gibi görünsün
    const s = d.sek, H = () => d.B.hedef, ideal = (yan = 0, aci = 0, der = 0) => { const h = H(), th = h.th + aci * Math.PI / 180, ux = Math.cos(h.th), uy = Math.sin(h.th); // hedef çerçevesinde: der ileri (+), yan sağa (+)
      const bx = h.x + ux * der - uy * yan, by = h.y + uy * der + ux * yan; return { x: bx - s.cx * Math.cos(th), y: by - s.cx * Math.sin(th), th }; };
    // yol: 30 = araba yerine konmadan önce sürülmüş gibi (PC tuş rehberi 3 m'den sonra kalkar; resimde gerçek oyundaki gibi görünmesin diye)
    const koy = (p, ek) => { Object.assign(d, p, { v: 0, durT: 0, sensX: NaN }, ek || {}); d.gir.vites = d.vites; }; // seçili vites = takılı vites (yoksa duran araba seçili vitese geçer)
    const surus = () => { let k = 0; while (prk && prk.faz !== 'surus' && k++ < 200) kare(1); };
    const sap = (q.get('sapma') || '0,0,0').split(',').map(Number);
    const not = {};
    if (an === 'giris') { kare(Math.round(60 * (ft || .6))); }
    else if (an === 'ileri') {
      surus(); d.gir.gaz = .55; d.gir.dir = .35; d.gir.tut = true;
      if (q.get('pad') === '1' && d.dz.tek) { const a = d.dz.tek, b = d.dz.gaz, ax = a.x + a.w / 2, ay = a.y + a.h / 2; d.gir.dir = 0; T.isaret(d.el, 'pointerdown', ax, ay - 60, 11); T.isaret(d.el, 'pointermove', ax + 42, ay - 42, 11); T.isaret(d.el, 'pointermove', ax + 60, ay, 11); T.isaret(d.el, 'pointerdown', b.x + b.w / 2, b.y + b.h / 2, 12); }
      kare(Math.round(60 * (ft || .7)));
    }
    else if (an === 'hazir' || an === 'kart') {
      surus(); koy(ideal(sap[0] / 100, sap[1], sap[2] / 100), { basladi: true, t: +(q.get('t') || 15.4), vites: -1, yol: 30 }); kare(30);
      not.hazir = d.hazir;
      if (an === 'kart') { d.bas.el = true; kare(Math.round(60 * (ft || 1.7))); }
    }
    else if (an === 'temas') { // geri geri, arkadaki duvara / engele doğru; aradaki boşluk 4 cm
      surus(); const hiz = +(q.get('hiz') || 1.4), p0 = ideal(); let lo = 0, hi = 3;
      for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, p = { x: p0.x - Math.cos(p0.th) * m, y: p0.y - Math.sin(p0.th) * m }; if (prkAciklik(s, p.x, p.y, p0.th, d.B.engel, 1.5).d > .04) lo = m; else hi = m; }
      koy({ x: p0.x - Math.cos(p0.th) * lo, y: p0.y - Math.sin(p0.th) * lo, th: p0.th }, { basladi: true, t: 21.7, vites: -1, yol: 30 }); d.v = -hiz; d.gir.gaz = .6; kare(1); d.gir.gaz = 0;
      kare(Math.round(60 * (ft || .12))); not.temas = d.temas; not.pop = d.pop.map(p => p.yazi);
    }
    else if (an === 'sure') { surus(); koy({ x: d.x + 2.5, y: d.y + .4, th: d.th + .15 }, { basladi: true, t: 89.6, vites: 1, yol: 30 }); kare(30 + Math.round(60 * (ft || .15))); not.bitis = d.bitis; }
    else if (an === 'son10') { surus(); koy({ x: d.x + 3.2, y: d.y + .2, th: d.th + .1 }, { basladi: true, t: 83.3, vites: 1, yol: 30 }); d.gir.gaz = .3; kare(20); }
    else if (an === 'durdu') { surus(); d.gir.gaz = .5; kare(40); d.gir.gaz = 0; prkDurakla(d); kare(2); }
    else if (an === 'cik') { surus(); d.gir.gaz = .5; kare(30); d.gir.gaz = 0; T.tus('Escape'); T.tus('Escape', false); kare(12); }
    else if (an === 'sonuc') { // üç park arka arkaya (küçük sapmalarla), sonra sonuç penceresi
      const SAP = [[2, .4, 3], [9, 1.6, -11], [4, -.8, 6]];
      for (let b = 1; b <= 3 && prk; b++) { surus(); const [y0, a0, d0] = SAP[b - 1]; koy(ideal(y0 / 100, a0, d0 / 100), { basladi: true, t: 13 + 3 * b, vites: -1 }); kare(30); d.bas.el = true; kare(60); d.bas.el = true; kare(3); }
      not.prkKaldi = !!prk; not.panel = !!document.querySelector('.prk-ozet');
    }
    if (prk) Object.assign(not, { faz: prk.faz, bolum: prk.bolum, hazir: prk.hazir, temas: prk.temas, puan: prk.pu && prk.pu.puan, hafif: prk.hafif, s: +prk.kam.s.toFixed(2) });
    T.bitir(Object.assign({ an, bolum: no }, not));
  } catch (e) { T.bitir({ hata: String(e && e.stack || e) }); }
})();
