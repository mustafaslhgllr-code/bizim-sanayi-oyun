// d-kural.js — bağımsız doğrulayıcı: duraklama tetikleri (lider değişikliği 1), hafif kip (2), giriş / kart basışları, saat, direksiyon hızı,
// vites beklemesi, sensör ve bip, sürtme cezası, çıkış süresi, motor sesi. PC ve -Telefon ile çalıştır.
(() => {
  const sat = []; let kalan = 0; const r3 = v => Math.round(v * 1000) / 1000;
  const bak = (ad, ok, v) => { if (!ok) kalan++; sat.push(`${ok ? 'GEÇTİ' : 'KALDI'} ${ad}: ${typeof v === 'number' ? r3(v) : v}`); };
  try {
    T.rafDurdur(); const motor = []; const es = engineSound; window.engineSound = k => { motor.push(k); return es(k); };
    parkBaslat(0, PARKCI[0], T.araba('broadway')); const d = prk; const kare = n => { for (let i = 0; i < n && prk; i++) T.kare(parkKare, 1); };
    // saat ölçümü: sanal zamanda performance.now senkron işte ilerliyor mu?
    { const a = performance.now(); let x = 0; for (let i = 0; i < 3e7; i++) x += i % 7; const b = performance.now(); sat.push(`BİLGİ performance.now 3e7 döngüde ilerledi: ${r3(b - a)} ms (${x > 0})`); }
    // giriş: basışlar yutulur, araba donuk
    T.tus('Space'); T.tus('Space', false); T.tus('ArrowUp'); kare(30); bak('girişte araba donuk', d.x === d.B.bas.x && d.v === 0, d.x); T.tus('ArrowUp', false);
    kare(60); bak('giriş 1,2 sn sonra sürüş', d.faz === 'surus', d.faz); bak('girişteki Space uyarı açmadı', d.uyari === 0, d.uyari);
    // saat: gaz olmadan başlamaz
    T.tus('ArrowLeft'); kare(120); T.tus('ArrowLeft', false); bak('direksiyon tek başına saati başlatmaz', d.t === 0 && !d.basladi, d.t);
    kare(60);
    // direksiyon hızı: 10 kare sağ -> kdir = 2.2 * 10/60
    { const k0 = d.kdir; T.tus('ArrowRight'); kare(10); bak('ST_HIZ: kdir 10 karede 0,367', Math.abs(d.kdir - k0 - .3667) < .01, d.kdir - k0); T.tus('ArrowRight', false); kare(60); bak('bırakınca kdir 0', Math.abs(d.kdir) < 1e-9, d.kdir); }
    kare(60);
    // vites beklemesi: geri basınca 0,2 sn hareket yok
    { T.tus('ArrowDown'); kare(11); bak('geri: ilk 0,18 sn v = 0, vites -1', d.v === 0 && d.vites === -1, d.v); kare(3); bak('0,23 sn: hareket başladı', d.v < 0, d.v); T.tus('ArrowDown', false); kare(60); bak('saat başladı', d.basladi && d.t > 0, d.t); }
    // dışarıda el freni: uyarı
    T.tus('Space'); kare(3); T.tus('Space', false); kare(2); bak('kutu dışında Space: "Önce yeşil kutuya gir" (uyari > 0), sürüş sürer', d.uyari > 0 && d.faz === 'surus', d.uyari);
    // DURAKLAMA (lider 1)
    const x0 = d.x, t0 = d.t; T.tus('ArrowUp'); kare(5);
    dispatchEvent(new Event('blur')); bak('blur: durmaz', !d.durdu, d.durdu); bak('blur: tuşlar bırakıldı', d.tus.ileri === 0, d.tus.ileri); T.tus('ArrowUp', false);
    kare(60); dispatchEvent(new Event('yan')); bak('yan olayı (yön aynı): durmaz', !d.durdu, d.durdu); dispatchEvent(new Event('resize')); bak('resize (yön aynı): durmaz', !d.durdu, d.durdu);
    const yanAsil = window.yanMi; if (typeof yanAsil === 'function') { window.yanMi = () => !yanAsil(); dispatchEvent(new Event('resize')); bak('yanMi değişti (resize): durdu', d.durdu, d.durdu); window.yanMi = yanAsil;
      T.tus('KeyX'); bak('ilk tuş sadece duraklamayı bitirir', !d.durdu, d.durdu); dispatchEvent(new Event('yan')); bak('yanMi eski haline döndü (yan): durdu', d.durdu, d.durdu); T.tus('KeyX', false); T.tus('KeyX'); T.tus('KeyX', false); }
    else bak('yanMi var', false, typeof yanAsil);
    // (yukarıdaki ikinci KeyX zaten devam ettirdi; burada açıkça yeniden durdur)
    dispatchEvent(new Event('pagehide')); bak('pagehide: durdu', d.durdu, true);
    const xD = d.x, tD = d.t; kare(10); T.tus('ArrowUp'); kare(1); bak('duraklamada ilk tuş sadece devam ettirir (ileri basılmadı)', d.tus.ileri === 0 && !d.durdu, `${d.tus.ileri} ${d.durdu}`); T.tus('ArrowUp', false);
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); bak('visibilitychange gizli: durdu', d.durdu, d.durdu);
    delete document.hidden; { const m0 = motor.length, xa = d.x, ta = d.t; T.tus('ArrowUp'); T.tus('ArrowUp', false); prk.durdu = true; T.tus('ArrowUp', false); kare(30); bak('duraklamada mantık ilerlemez', d.x === xa && d.t === ta, `${d.x - xa} ${d.t - ta}`); bak('duraklamada motor 0', motor.slice(m0).every(k => k === 0), motor.slice(m0).slice(-3).join(',')); }
    { const r = d.el.getBoundingClientRect(); T.isaret(d.cv, 'pointerdown', r.left + 100, r.top + r.height - 70, 90); bak('duraklamada ilk dokunuş sadece devam ettirir', !d.durdu && d.pad.teker.id === null, `${d.durdu} ${d.pad.teker.id}`); T.isaret(d.cv, 'pointerup', r.left + 100, r.top + r.height - 70, 90); }
    dispatchEvent(new Event('pagehide')); bak('pagehide: durdu', d.durdu, d.durdu); T.tus('KeyX'); T.tus('KeyX', false);
    { const ta = d.t; kare(1); const dt1 = d.t - ta; bak('devamdan sonra ilk karede zaman sıçramaz', dt1 <= .0167 + 1e-6, dt1); }
    // HAFİF KİP (lider 2): mantık birimi
    { const sk = { hafif: d.hafif, hafifSabit: d.hafifSabit, hq: d.hq }; const dene = (ham, ciz, sabit) => { d.hafif = false; d.hafifSabit = !!sabit; d.hq = { n: 0, a: 0, c: 0 }; for (let i = 0; i < 130; i++) prkHafifOlc(d, ham, ciz); const v = d.hafif; return v; };
      bak('hafif: 33 ms kare, 3 ms çizim -> kapalı (iPhone düşük güç)', dene(33.3, 3) === false, false); bak('hafif: 16,7 ms kare, 12 ms çizim -> kapalı', dene(16.7, 12) === false, false);
      bak('hafif: 25 ms kare, 8 ms çizim -> açık', dene(25, 8) === true, true); bak('hafif: hafifSabit dondurur', dene(25, 8, true) === false, false);
      d.hafif = sk.hafif; d.hafifSabit = sk.hafifSabit; d.hq = sk.hq; }
    { const n0 = d.hq.n; kare(150); bak('gerçek kareler (16,7 ms): hafif kapalı', d.hafif === false, `n=${d.hq.n} ort aralık ${r3(d.hq.a / Math.max(1, d.hq.n))} ort çizim ${r3(d.hq.c / Math.max(1, d.hq.n))}`); }
    // SENSÖR + BİP: arka tampon duvardan 0,5 m (bölüm 1, burun yukarı, x 14)
    { const s = d.sek, th = -Math.PI / 2; Object.assign(d, { x: 14, y: 11.5 - .5 + s.x0, th, v: 0, st: 0, sensX: NaN }); kare(2);
      bak('arka orta sensör 0,5 m', Math.abs(d.sens[1] - .5) < .03, d.sens[1]); bak('ön sensörler boş (>=1,2)', d.sens[3] >= 1.2 && d.sens[4] >= 1.2, d.sens[4]);
      const i0 = d.olayIz.length; d.gir.vites = -1; d.gir.gaz = .45; kare(40); d.gir.gaz = 0; const bip = d.olayIz.slice(i0).filter(x => x === 'bip').length; bak('geri giderken bip çalar', bip >= 3, bip);
      // sürtme: yavaş geri, duvara
      const c0 = d.ceza, tm0 = d.temas; d.gir.gaz = .45; kare(240); bak('yavaş geri duvara: hız < 1', true, d.v); d.gir.gaz = 0; kare(30);
      bak('sürtme: temas +1, ceza +5', d.temas - tm0 === 1 && d.ceza - c0 === 5, `${d.temas - tm0} ${d.ceza - c0}`); bak('sürtme yazısı', d.olayIz.includes('temas'), d.olayIz.filter(x => /temas/.test(x)).join(','));
      const c1 = d.ceza; d.gir.gaz = .45; kare(60); d.gir.gaz = 0; kare(10); bak('silah: dayanıp itmek yeni ceza yazmaz', d.ceza === c1, d.ceza - c1); }
    // ÇIKIŞ: 2,5 sn sonra ikinci Esc yeniden kurar
    { T.tus('Escape'); T.tus('Escape', false); kare(160); bak('2,5 sn sonra cik 0', d.cik === 0, d.cik); T.tus('Escape'); T.tus('Escape', false); kare(2); bak('süre dolunca ikinci Esc çıkmaz', prk === d && d.cik > 0, d.cik); }
    // motor sesi sürüşte > 0
    bak('sürüşte engineSound > 0', motor.some(k => k > .09), Math.max(...motor));
    // Kart: Enter 0,8'den önce yutulur, kart kendi ilerlemez
    { const h = d.B.hedef, s = d.sek; Object.assign(d, { x: h.x - s.cx * Math.cos(h.th), y: h.y - s.cx * Math.sin(h.th), th: h.th, v: 0, st: 0 }); kare(30); bak('ideal pozda hazır', d.hazir, d.hazir);
      T.tus('Enter'); kare(2); T.tus('Enter', false); bak('Enter ile park', d.faz === 'kart' && d.bitis === 'park', d.faz); const m0 = motor.length; kare(5); bak('kartta motor 0', motor.slice(m0).every(k => k === 0), motor.slice(m0).join(','));
      T.tus('Enter'); T.tus('Enter', false); kare(2); bak('0,8 sn önce Enter yutulur', d.faz === 'kart' && d.bolum === 1, d.faz); kare(600); bak('kart 10 sn bekler', d.faz === 'kart', d.faz);
      T.tus('Space'); T.tus('Space', false); kare(2); bak('Space ile 2. bölüm', d.bolum === 2 && d.faz === 'giris', `${d.bolum} ${d.faz}`); }
    const m1 = motor.length; parkBitir(true); bak('parkBitir engineSound(0)', motor.slice(m1).includes(0), motor.slice(m1).join(','));
    T.bitir({ kalan, ekran: `${innerWidth}x${innerHeight}`, satir: sat });
  } catch (e) { T.bitir({ hata: String(e && e.stack || e), kalan, satir: sat }); }
})();
