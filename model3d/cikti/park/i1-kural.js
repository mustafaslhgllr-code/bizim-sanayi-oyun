// i1-kural.js — inceleme (doğruluk ve tasarıma uygunluk): yaşam döngüsü, gerçek giriş yolu (turBaslat), ödül, duraklama kuralları, hafif kip, art arda oyunlar.
(async () => {
  const sat = [], J = v => JSON.stringify(v); let kalan = 0;
  const bak = (ad, ok, v) => { if (!ok) kalan++; sat.push(`${ok ? 'GEÇTİ' : 'KALDI'} ${ad}: ${typeof v === 'string' ? v : J(v)}`); };
  try {
    T.rafDurdur();
    const kare = n => { for (let i = 0; i < n && prk; i++) T.kare(parkKare, 1); };
    const es = [], eES = engineSound; window.engineSound = k => { es.push(k); try { eES(k); } catch (e) { } };
    let cp = 0; const eCP = closePanel; window.closePanel = (...a) => { cp++; return eCP(...a); };
    let ts = 0, sonTs = null; const eTS = turSonuc; window.turSonuc = (...a) => { ts++; sonTs = a; return eTS(...a); };
    const surusBekle = () => { let k = 0; while (prk && prk.faz !== 'surus' && k++ < 300) kare(1); };
    const parkEt = () => { const d = prk, h = d.B.hedef, s = d.sek; Object.assign(d, { x: h.x - s.cx * Math.cos(h.th), y: h.y - s.cx * Math.sin(h.th), th: h.th, v: 0 });
      T.tus('Space'); T.tus('ArrowUp'); kare(2); T.tus('ArrowUp', false); T.tus('Space', false); kare(20); T.tus('Space'); kare(1); T.tus('Space', false); kare(2); };
    const kartGec = () => { kare(60); T.tus('Enter'); kare(1); T.tus('Enter', false); kare(1); };
    const taze = (ad) => { const d = prk; bak(ad + ': taze durum', !!d && d.bolum === 1 && d.faz === 'giris' && d.sonuc.length === 0 && d.kayit.length === 0 && d.temas === 0 && d.ceza === 0 && !d.durdu && d.cik === 0 && !d.hafif && d.hq.n === 0 && d.t === 0 && !d.basladi,
      d && { bolum: d.bolum, faz: d.faz, sonuc: d.sonuc, kayit: d.kayit.length, temas: d.temas, durdu: d.durdu, cik: d.cik, hafif: d.hafif, hq: d.hq.n, t: d.t }); };
    const modalMetin = () => { const m = document.getElementById('modal'); return m && !m.hidden ? m.textContent.replace(/\s+/g, ' ') : ''; };

    // ---- 1) gerçek giriş yolu: yarış listesi paneli, "Yarış" düğmesi ----
    S.fuel = FUEL_MAX; const f0 = S.fuel, c0 = S.coins, ek0 = EK().park, w0 = S.stats.wins;
    openPanel('Gece yarışları', turHtml('park'));
    const dg = document.querySelector('[data-act="turbas"][data-tur="park"][data-id="0"]'); bak('liste düğmesi var', !!dg, !!dg);
    dg.click();
    bak('turbas ile oyun açıldı', !!prk && !!document.getElementById('prk'), !!prk);
    bak('closePanel çağrıldı, panel kapalı', cp >= 1 && document.getElementById('modal').hidden, `cp=${cp} hidden=${document.getElementById('modal').hidden}`);
    bak('benzin 1 düştü', S.fuel === f0 - 1, `${f0} > ${S.fuel}`);
    bak('garaj duruyor (tamOyun)', tamOyun() === true, tamOyun());
    taze('1. oyun');
    for (let no = 1; no <= 3; no++) { surusBekle(); parkEt(); bak(`${no}. bölüm kart`, prk && prk.faz === 'kart' && prk.sonuc[no - 1] === 100, prk && `${prk.faz} ${prk.sonuc}`); kartGec(); }
    bak('bitti: prk null, #prk yok, tamOyun false', prk === null && !document.getElementById('prk') && tamOyun() === false, `${prk} ${!!document.getElementById('prk')} ${tamOyun()}`);
    bak('turSonuc 1 kez', ts === 1, ts);
    bak('turSonuc argümanları', sonTs && sonTs[0] === 'park' && sonTs[1] === 0 && sonTs[4] === 300 && J(sonTs[5]) === '[100,100,100]', sonTs && J(sonTs.slice(0, 2).concat(sonTs.slice(4, 6))));
    const ekJ = sonTs && J(sonTs[6]); bak('ek JSON-güvenli, alanlar ozet+ipucu', !!ekJ && J(JSON.parse(ekJ)) === ekJ && J(Object.keys(sonTs[6])) === '["ozet","ipucu"]', ekJ);
    bak('son engineSound 0', es[es.length - 1] === 0, es.slice(-3));
    const mt = modalMetin(); bak('sonuç paneli metni', /Puanın: 300 \(100 \+ 100 \+ 100\), rakip: 150/.test(mt) && (mt.match(/Geri geri park|Paralel park|Dar dükkân/g) || []).length === 3, mt.slice(0, 220));
    const prize = PARKCI[0].prize, dc = S.coins - c0; bak('ödül bir kez', dc === prize || dc === 2 * prize, `${dc} (prize ${prize})`);
    bak('EK().park +1, wins +1', EK().park === ek0 + 1 && S.stats.wins === w0 + 1, `${EK().park} ${S.stats.wins}`);
    parkBitir(false); bak('ikinci parkBitir etkisiz', ts === 1 && S.coins - c0 === dc, ts);
    let ulasti = 0; const dinle = () => ulasti++; addEventListener('keydown', dinle); document.body.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp', key: 'ArrowUp', bubbles: true })); removeEventListener('keydown', dinle);
    bak('oyun bitince tuşlar garaja gider', ulasti === 1, ulasti);
    document.dispatchEvent(new Event('visibilitychange')); dispatchEvent(new Event('yan')); dispatchEvent(new Event('blur')); dispatchEvent(new Event('pagehide')); bak('oyun yokken olaylar zararsız', prk === null, prk);

    // ---- 2) yeniden başla, Esc Esc ile bırak ----
    const c1 = S.coins; ts = 0; closePanel(); turBaslat('park', 0); taze('2. oyun (bitir sonrası)');
    surusBekle(); T.tus('Escape'); T.tus('Escape', false); kare(10); bak('ilk Esc sürer', !!prk, !!prk); T.tus('Escape'); T.tus('Escape', false); kare(2);
    bak('Esc Esc: tek turSonuc [0,0,0]', prk === null && ts === 1 && J(sonTs[5]) === '[0,0,0]', `${ts} ${sonTs && J(sonTs[5])}`);
    bak('bırakınca ipucu yarıda', sonTs && sonTs[6].ipucu === 'Üç parkı da bitirmeden puan toplanmaz.' && (sonTs[6].ozet.match(/yarıda bıraktın/g) || []).length === 3, sonTs && J(sonTs[6]));
    bak('kaybedince ödül yok', S.coins === c1, S.coins - c1);

    // ---- 3) üçüncü oyun: ilk bölümü bitir, sonra 2. bölümde ✕ ----
    ts = 0; closePanel(); parkBaslat(0, PARKCI[0], S.cars[0]); taze('3. oyun (bırak sonrası)');
    surusBekle(); parkEt(); kartGec(); surusBekle(); prk.cikb.click(); kare(1); prk && prk.cikb.click(); kare(1);
    bak('✕✕ 2. bölümde: [100,0,0], 1 çağrı', prk === null && ts === 1 && J(sonTs[5]) === '[100,0,0]', `${ts} ${sonTs && J(sonTs[5])}`);
    bak('kısmi ozet', sonTs && /1\. Geri geri park: 100/.test(sonTs[6].ozet) && (sonTs[6].ozet.match(/yarıda bıraktın/g) || []).length === 2, sonTs && sonTs[6].ozet);

    // ---- 4) duraklama kuralları (önderin eki 1) ----
    ts = 0; closePanel(); parkBaslat(1, PARKCI[1], S.cars[0]); surusBekle(); const d = prk;
    T.tus('ArrowUp'); kare(5); bak('ileri basılı', d.tus.ileri === 1 && d.v > 0, d.tus.ileri);
    dispatchEvent(new Event('blur')); bak('blur: durmaz ama girdi silinir', !d.durdu && d.tus.ileri === 0 && d.kod.size === 0, { durdu: d.durdu, ileri: d.tus.ileri });
    T.tus('ArrowUp', false); kare(30); bak('blur sonrası araba kendi frenler', Math.abs(d.v) < .01, d.v);
    dispatchEvent(new Event('yan')); dispatchEvent(new Event('resize')); kare(1); bak('yan / resize (yön aynı): durmaz', !d.durdu, d.durdu);
    const hd = Object.getOwnPropertyDescriptor(Document.prototype, 'hidden'); Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    document.dispatchEvent(new Event('visibilitychange')); delete document.hidden; bak('visibilitychange gizli: durur', d.durdu === true && es[es.length - 1] === 0, d.durdu);
    const ft0 = d.ft, t0 = d.t; kare(30); bak('duraklamışken zaman akmaz', d.ft === ft0 && d.t === t0, `${d.ft - ft0}`);
    T.tus('ArrowUp'); kare(3); bak('ilk tuş sadece duraklamayı bitirir', !d.durdu && d.tus.ileri === 0, { durdu: d.durdu, ileri: d.tus.ileri }); T.tus('ArrowUp', false);
    dispatchEvent(new Event('pagehide')); bak('pagehide: durur', d.durdu === true, d.durdu);
    d.el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 40, pointerType: 'touch', clientX: 400, clientY: 200 })); d.el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 40, pointerType: 'touch', clientX: 400, clientY: 200 }));
    bak('ilk dokunuş duraklamayı bitirir', !d.durdu, d.durdu);
    const eYan = window.yanMi; const y0 = typeof eYan === 'function' && eYan(); window.yanMi = () => !y0; dispatchEvent(new Event('yan'));
    bak('yanMi değişince durur', d.durdu === true, d.durdu); window.yanMi = eYan; dispatchEvent(new Event('resize')); T.tus('KeyX'); T.tus('KeyX', false); kare(1);

    // ---- 5) hafif kip kuralı (önderin eki 2), sahte ölçülerle ----
    const hk = (ham, ciz) => { Object.assign(d, { hafif: false, hafifSabit: false, hq: { n: 0, a: 0, c: 0 } }); for (let i = 0; i < 120; i++) prkHafifOlc(d, ham, ciz); return d.hafif; };
    bak('hafif: 33 ms + ucuz çizim (2 ms) -> kapalı', hk(33, 2) === false, d.hafif);
    bak('hafif: 33 ms + pahalı çizim (8 ms) -> açık', hk(33, 8) === true, d.hafif);
    bak('hafif: 16 ms + pahalı çizim -> kapalı', hk(16.7, 10) === false, d.hafif);
    Object.assign(d, { hafif: false, hafifSabit: true, hq: { n: 0, a: 0, c: 0 } }); for (let i = 0; i < 120; i++) prkHafifOlc(d, 33, 8); bak('hafifSabit dondurur', d.hafif === false, d.hafif);
    bak('hafifSabit varsayılanı false', (() => { const x = prk; parkBitir(true); ts = 0; closePanel(); parkBaslat(1, PARKCI[1], S.cars[0]); const v = prk.hafifSabit === false; return v; })(), prk && prk.hafifSabit);

    // ---- 6) hiç kıpırdamayan araba: NaN yok, oyun takılmaz ----
    surusBekle(); kare(60 * 95); const e = prk; bak('kıpırdamayan araba: sayılar sonlu', [e.x, e.y, e.th, e.v, e.kam.s, e.t].every(Number.isFinite), [e.x, e.y, e.kam.s, e.t]);
    bak('kıpırdamayan araba: saat başlamaz, faz sürüş (✕ ile çıkılabilir)', e.faz === 'surus' && e.t === 0, `${e.faz} ${e.t}`);
    parkBitir(true); closePanel();
    bak('son: prk null, #prk yok', prk === null && !document.getElementById('prk'), prk);
    T.bitir({ kalan, satir: sat });
  } catch (e) { T.bitir({ hata: String(e && e.stack || e), kalan, satir: sat }); }
})();
