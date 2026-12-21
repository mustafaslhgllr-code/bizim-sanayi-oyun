// c-kural.js — PARK çekirdek kuralları (TASARIM.md 2, 3, 4, 5, 7 ve önderin ekleri): klavye (tekrar, iki tuş, yakalama evresi, oyun bitince etkisiz),
// giriş evresi, saat, duraklama (gizlenme, pagehide, yanMi değişimi; blur ve sıradan yan/resize durdurmaz), kart, sensör ve bip, sürtme cezası,
// olay kuyruğu, hafif kip kuralı, özet ve ipucu yazıları, sonuç penceresi. Gerçek oyunu sürer, oyun dosyalarına dokunmaz.
// Çalıştır: oyun-test.ps1 -Senaryo /model3d/cikti/park/c-kural.js -Ad park-c-kural2      (PC ölçüsü; -Telefon ile de geçmeli)
(async () => {
  const sat = []; let kalan = 0;
  const yuv = v => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v);
  const bak = (ad, deger, beklenen, tol = 1e-9) => { const ok = typeof beklenen === 'number' ? typeof deger === 'number' && Math.abs(deger - beklenen) <= tol : deger === beklenen; if (!ok) kalan++; sat.push(`${ok ? 'GEÇTİ' : 'KALDI'} ${ad}: ${yuv(deger)} (beklenen ${beklenen})`); };
  const tus = (code, asagi = true, ek = {}) => { const ev = new KeyboardEvent(asagi ? 'keydown' : 'keyup', Object.assign({ code, key: code, bubbles: true, cancelable: true }, ek)); document.body.dispatchEvent(ev); return ev; };
  const kare = (n, ms) => T.kare(parkKare, n, ms);
  const surusBekle = () => { for (let k = 0; k < 400 && prk && prk.faz !== 'surus'; k++) kare(1); };
  const idealPoz = d => { const h = d.B.hedef, s = d.sek; return { x: h.x - s.cx * Math.cos(h.th), y: h.y - s.cx * Math.sin(h.th), th: h.th, v: 0 }; };
  const parkEt = (d, poz) => { Object.assign(d, poz); tus('Space'); tus('ArrowUp'); kare(2); tus('ArrowUp', false); tus('Space', false); kare(20); tus('Space'); kare(2); tus('Space', false); };
  const kartGec = () => { const no = prk.bolum; kare(50); tus('Enter'); kare(1); tus('Enter', false); return prk ? prk.bolum !== no : true; };
  try {
    T.rafDurdur();
    let duyan = 0; const dinle = () => duyan++; addEventListener('keydown', dinle);   // kabarcık evresi: oyun açıkken hiçbir tuş buraya inmemeli
    openPanel('Deneme', '<p>deneme</p>');
    parkBaslat(1, PARKCI[1], T.araba('broadway')); const d = prk;
    bak('parkBaslat paneli kapatır', document.getElementById('modal').hidden, true);
    // 1) giriş: araba donuk, basışlar yutulur, 1,2 sn sonra sürüş
    kare(1); const x0 = d.x; tus('ArrowUp'); tus('Space'); kare(30); bak('girişte araba donuk', d.x, x0); bak('girişte el basışı yutuldu', d.faz, 'giris'); tus('Space', false); tus('ArrowUp', false);
    surusBekle(); bak('1,2 sn sonra sürüş', d.faz, 'surus'); bak('girişten sonra bayrak kalmadı', d.bas.el, false);
    // 2) saat ilk gazla başlar
    kare(60); bak('gaza basmadan saat durur', d.t, 0); bak('basladi yok', d.basladi, false);
    // 3) klavye: tekrar sayılmaz, aynı işin iki tuşu, yakalama evresi, varsayılanı engelleme
    let ev = tus('ArrowUp'); bak('ok tuşu: varsayılan engellendi', ev.defaultPrevented, true); bak('tus.ileri', d.tus.ileri, 1);
    kare(1); bak('saat başladı', d.basladi, true);
    tus('KeyW'); tus('ArrowUp', false); bak('W basılıyken ok bırakıldı: ileri sürer', d.tus.ileri, 1); tus('KeyW', false); bak('ikisi de bırakıldı', d.tus.ileri, 0);
    tus('Space'); bak('boşluk: el', d.tus.el, 1); bak('boşluk: basış bayrağı', d.bas.el, true); kare(1); bak('bayrak adımda silindi', d.bas.el, false);
    tus('Space', true, { repeat: true }); bak('tekrar eden tuş bayrak kurmaz', d.bas.el, false); tus('Space', false); bak('boşluk bırakıldı', d.tus.el, 0);
    tus('Enter'); bak('Enter de el freni', d.bas.el, true); tus('Enter', false); kare(1);
    ev = tus('KeyQ'); bak('eşlenmemiş tuş: varsayılan serbest', ev.defaultPrevented, false); tus('KeyQ', false);
    ev = tus('KeyR', true, { ctrlKey: true }); bak('Ctrl kısayolu oyuna girmez', ev.defaultPrevented, false); tus('KeyR', false);
    bak('oyun açıkken tuşlar aşağı inmez', duyan, 0);
    // 4) duraklama: blur durdurmaz ama basılıları bırakır; sıradan yan/resize durdurmaz; gizlenme, pagehide ve yanMi değişimi durdurur
    tus('ArrowUp'); tus('ArrowLeft'); kare(20); bak('sürüyor', d.v > .3, true); dispatchEvent(new Event('blur'));
    bak('blur durdurmaz', d.durdu, false); bak('blur: tuşlar bırakıldı', d.tus.ileri + d.tus.sol, 0); kare(60); bak('blur sonrası araba kendi durur', d.v, 0); tus('ArrowUp', false); tus('ArrowLeft', false);
    const no0 = d.dz.no; dispatchEvent(new Event('yan')); dispatchEvent(new Event('resize')); kare(1); bak('yan/resize durdurmaz', d.durdu, false); bak('yan/resize düzeni yeniler', d.dz.no > no0, true);
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden;
    bak('gizlenince durur', d.durdu, true); bak('motor sustu', typeof eng === 'undefined' || eng === null, true);
    const ft0 = d.ft, t0 = d.t; kare(30); bak('dururken zaman akmaz', `${yuv(d.ft)} ${yuv(d.t)}`, `${yuv(ft0)} ${yuv(t0)}`);
    tus('ArrowUp'); bak('ilk tuş sadece devam ettirir', `${d.durdu} ${d.tus.ileri}`, 'false 0'); tus('ArrowUp', false);
    dispatchEvent(new Event('pagehide')); bak('pagehide durdurur', d.durdu, true);
    T.isaret(d.cv, 'pointerdown', 100, 300, 5); bak('ilk dokunuş sadece devam ettirir', `${d.durdu} ${d.pad.teker.id}`, 'false null'); T.isaret(d.cv, 'pointerup', 100, 300, 5);
    const ym = window.yanMi; window.yanMi = () => !ym(); dispatchEvent(new Event('yan')); bak('telefon çevrilince durur', d.durdu, true); window.yanMi = ym; dispatchEvent(new Event('yan'));
    tus('Space'); bak('devam', d.durdu, false); tus('Space', false); kare(2);
    // 5) sensör, bip ve sürtme: doğu duvarına yavaşça geri geri
    Object.assign(d, { x: 27.5 + d.sek.x0, y: 3.3, th: Math.PI, v: 0, st: 0, kdir: 0 }); kare(1);
    bak('arka orta sensör (m)', d.sens[1], .5, .01); bak('ön sensörler boş', Math.min(d.sens[3], d.sens[4], d.sens[5]), 9);
    d.olayIz.length = 0; d.gir.vites = -1; d.gir.gaz = .3; kare(90); const bip = d.olayIz.filter(a => a === 'bip').length;
    bak('geri vites', d.vites, -1); bak('bip çaldı (1,5 sn)', bip >= 4, true);
    kare(240); bak('sürttü: temas', d.temas, 1); bak('sürtme cezası 5', d.ceza, 5); bak('hiçbir şey itilmez: araba durdu', d.v, 0);
    kare(60); bak('duvara dayalı kalınca ikinci ceza yok', d.temas, 1); d.gir.gaz = 0; kare(10);
    bak('olay kuyruğu: vites, bip, temas', ['vites', 'bip', 'temas'].every(a => d.olayIz.includes(a)), true);
    // 6) kart: kendi kendine ilerlemez; 0,8 sn'den önceki basış yutulur
    Object.assign(d, idealPoz(d), { temas: 0, ceza: 0 }); parkEt(d, idealPoz(d)); kare(1);
    bak('park edildi', `${d.faz} ${d.bitis} ${d.sonuc[0]}`, 'kart park 100'); bak('olay: park', d.olayIz.includes('park'), true);
    kare(600); bak('kart kendi kendine geçmez (10 sn)', d.faz, 'kart'); bak('kart satırları ve toplam olayları', d.olayIz.includes('kartSatir') && d.olayIz.includes('kartToplam'), true);
    // 7) özet ve ipucu: 1. bölüm kusursuz, 2. bölüm 7 cm / 1,5° / 9 cm, 3. bölüm ters
    bak('kart geçildi', kartGec(), true); surusBekle();
    { const h = d.B.hedef, s = d.sek, th = h.th + 1.5 * Math.PI / 180, bx = h.x + .09 * Math.cos(h.th) - .07 * Math.sin(h.th), by = h.y + .09 * Math.sin(h.th) + .07 * Math.cos(h.th); parkEt(d, { x: bx - s.cx * Math.cos(th), y: by - s.cx * Math.sin(th), th, v: 0 }); kare(1); }
    bak('2. bölüm puanı', d.sonuc[1], 84); kartGec(); surusBekle();
    { const p = idealPoz(d); p.x += d.sek.cx * Math.cos(p.th) * 2; p.y += d.sek.cx * Math.sin(p.th) * 2; p.th += Math.PI; parkEt(d, p); kare(1); }
    bak('3. bölüm ters park', `${d.sonuc[2]} ${d.pu.ters}`, '45 15'); bak('kart yazısı BİTİR', d.devb.textContent, 'BİTİR');
    const k = d.kayit.map(prkKayipYazi), sn = prkSonuc(d, [100, 84, 45], 229);
    bak('özet 1', k[0], 'kusursuz'); bak('özet 2', k[1], 'en çok kayıp: 7 cm kaldırıma yakın (−9)'); bak('özet 3', k[2], 'en çok kayıp: ters park (−55)');
    bak('ipucu (en çok kayıp ters)', sn.ipucu, 'Arabanın burnu yola baksın: geri geri gir.');
    bak('ipucu "Az kaldı"', prkSonuc({ kayit: d.kayit, r: { puan: 240 } }, [100, 84, 45], 229).ipucu, 'Az kaldı, 11 puan eksik. Arabanın burnu yola baksın: geri geri gir.');
    bak('özet HTML', sn.ozet, '<div class="prk-ozet"><p><b>1. Geri geri park: 100</b> · kusursuz</p><p><b>2. Paralel park: 84</b> · en çok kayıp: 7 cm kaldırıma yakın (−9)</p><p><b>3. Dar dükkân: 45</b> · en çok kayıp: ters park (−55)</p></div>');
    // 8) bitiş: tek turSonuc, #prk kalkar, motor susar, tuş dinleyicisi etkisiz kalır
    let cagri = 0; const eskiTS = turSonuc; turSonuc = (...a) => { cagri++; eskiTS(...a); };
    kartGec(); kare(5); turSonuc = eskiTS;
    bak('turSonuc bir kez', cagri, 1); bak('prk null', prk, null); bak('#prk yok', document.getElementById('prk'), null); bak('motor sustu (bitiş)', typeof eng === 'undefined' || eng === null, true);
    const pb = document.getElementById('pbody').textContent;
    bak('sonuç penceresi', /Puanın: 229 \(100 \+ 84 \+ 45\), rakip: 210/.test(pb) && /Geri geri park: 100/.test(pb) && /Dar dükkân: 45/.test(pb), true);
    ev = tus('ArrowUp'); bak('oyun bitince tuş serbest (varsayılan)', ev.defaultPrevented, false); bak('oyun bitince tuş aşağı iner', duyan, 1); tus('ArrowUp', false);
    // 9) hafif kip: sadece kare aralığı > 20 ms VE çizim > 7 ms iken; hafifSabit dondurur. Sınama tarayıcısında saat eşzamanlı işte ilerlemez:
    //    çizim süresi sahte saatle verilir (performance.now'a her çizimde cizMs eklenir), kare aralığı T.kare'nin adımıdır.
    const pn = performance.now.bind(performance), eskiCiz = parkCiz; let sahte = 0, yavas = 0;
    performance.now = () => pn() + sahte; parkCiz = now => { eskiCiz(now); sahte += yavas; };
    try {
      const hafifDene = (aralik, cizMs, sabit) => { yavas = cizMs; parkBaslat(0, PARKCI[0], T.araba('broadway')); const p = prk; p.hafifSabit = sabit; kare(75, aralik); tus('ArrowDown'); kare(125, aralik); tus('ArrowDown', false); const h = `${p.hafif} ${p.hq.n}`; parkBitir(true); closePanel(); return h; };
      bak('30 kare/sn + pahalı çizim (8 ms): hafif', hafifDene(1000 / 30, 8, false), 'true 120');
      bak('30 kare/sn + ucuz çizim (2 ms): gece kalır', hafifDene(1000 / 30, 2, false), 'false 120');
      bak('60 kare/sn + pahalı çizim (8 ms): gece kalır', hafifDene(1000 / 60, 8, false), 'false 120');
      bak('hafifSabit dondurur', hafifDene(1000 / 30, 8, true), 'false 0');
    } finally { delete performance.now; parkCiz = eskiCiz; }
    // 10) Esc: ilk basış uyarır, 2,5 sn sonra söner; süresinde ikinci basış bitirir (sonuç [0,0,0])
    parkBaslat(2, PARKCI[2], T.araba('broadway')); const e = prk; kare(10); tus('Escape'); tus('Escape', false); kare(1); bak('ilk Esc: uyarı', e.cik > 2, true);
    kare(160); bak('uyarı söndü', e.cik, 0); tus('Escape'); tus('Escape', false); kare(1); bak('yeniden ilk basış sayılır', !!prk && e.cik > 2, true);
    tus('Escape'); tus('Escape', false); kare(1); bak('ikinci Esc bitirir', prk, null);
    bak('sonuç [0,0,0]', /Puanın: 0 \(0 \+ 0 \+ 0\), rakip: 255/.test(document.getElementById('pbody').textContent), true);
    removeEventListener('keydown', dinle);
    T.bitir({ kalan, ekran: `${innerWidth}x${innerHeight}`, satir: sat });
  } catch (err) { T.bitir({ hata: String(err && err.stack || err), kalan, satir: sat }); }
})();
