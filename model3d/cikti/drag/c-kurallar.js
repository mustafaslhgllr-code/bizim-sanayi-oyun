// c-kurallar: TASARIM.md bölüm 9'daki R1-R12 kuralları, baş mühendisin eki R13, R6b (duraklama girdileri) ve HATA (adım hatası güvenlik ağı), GERÇEK oyunda (dragBaslat + dragKare).
// Çalıştırma: oyun-test.ps1 -Senaryo /model3d/cikti/drag/c-kurallar.js -Ad drag-c-kurallar [-Telefon | -Dik] [-Ek "kural=R6,R7"]
// Her kural { gecti, ...ölçümler } döndürür; "kalan" geçemeyenlerin listesidir. Rastgelelik sabitlenir (Math.random hep .5: ağaç beklemesi 1,0 sn, rakibin vites hedefi .9).
(async () => {
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/model3d/cikti/drag/c-ortak.js?' + Date.now(); s.onload = ok; s.onerror = () => no(new Error('c-ortak yüklenemedi')); document.body.appendChild(s); });
  const C = CDRG, Q = T.q, sec = (Q.get('kural') || '').split(',').filter(Boolean), out = {}, kalan = []; T.rafDurdur();
  const A = C.A(), B = C.B(), R0 = RIVALS[0], R7 = RIVALS[7], J = JSON.stringify;
  const kur = async (ad, fn) => { if (sec.length && !sec.includes(ad)) return; let s; C.rastgele(.5);
    try { s = await fn(); } catch (e) { s = { gecti: false, hata: String(e && e.stack || e) }; }
    if (drg) { s.acikKaldi = true; s.gecti = false; drg.birak = true; T.kare(dragKare, 1); }
    out[ad] = s; if (!s.gecti) kalan.push(ad); };
  const tik = (el, id = 7) => { T.isaret(el, 'pointerdown', undefined, undefined, id); T.isaret(el, 'pointerup', undefined, undefined, id); };
  const tusTik = kod => { T.tus(kod); T.tus(kod, false); };
  // bir botla kare kare süren el sürücüsü: sur(n) n kare ilerletir (yarış bittiyse durur)
  const surucu = (d, K, girdi = 'dogrudan') => { const niyet = C.niyetYap(K), yaz = C.UYGULA[girdi](); return (n = 1) => { for (let i = 0; i < n && drg === d; i++) { yaz(d, niyet(d)); T.kare(dragKare, 1); } }; };
  const birak = d => { if (drg === d) { d.birak = true; T.kare(dragKare, 1); } };
  const olaylar = d => (d.olayIz || []).join(' ');

  /* R1: ışıklar yanmadan (sari === 0) VİTES'e basmak hata değildir */
  await kur('R1', () => { let bas = 0, tus = 0, hatali = false;
    const k = C.kos(A, 0, R0, C.KB.DUZGUN, { kanca: (d, n, q) => { if (d.faz === 'isik' && d.sari === 0) { if (bas < 3) { q.vites = true; bas++; } else if (tus < 2) { tusTik('Space'); tus++; } } }, sonra: d => { if (d.hatali) hatali = true; } });
    return { gecti: bas === 3 && tus === 2 && !hatali && k.fis.erken === false && C.ara(k.fis.tepki, .29, .33), dogrudanBasis: bas, tusBasis: tus, hataliOldu: hatali, erken: k.fis.erken, tepki: k.fis.tepki }; });

  /* R2: NİTRO 1. viteste açılmaz (sadece söz), 2. viteste açılır */
  await kur('R2', () => { let basti = false, nitro1 = null, kalan1 = null, acildi = false;
    const k = C.kos(B, 7, R7, C.KB.DUZGUN, { kanca: (d, n, q) => { if (d.faz === 'yaris' && d.me.g === 0 && d.tGo > .5 && !basti) { q.nitro = true; basti = true; } },
      sonra: d => { if (basti && nitro1 === null) { nitro1 = d.nitro; kalan1 = d.me.nitroLeft; } if (d.nitro && d.me.g >= 1) acildi = true; } });
    return { gecti: basti && nitro1 === false && kalan1 === .8 && /nitroKilit/.test(olaylar(k.d)) && acildi && k.fis.nitroM > 0, birinciViteste: { basildi: basti, nitro: nitro1, kalan: kalan1 }, ikinciViteste: acildi, nitroM: k.fis.nitroM, olay: olaylar(k.d) }; });

  /* R3: lambalar. Işıkta lamba === sari; ilk yeşil karede 5; her viteste 1, 2, 3, 5 (geri adım yok); A'da ilk sarı 5'ten .38-.47 sn önce; 5. viteste 0 */
  await kur('R3', () => { const o = {}; let hepsi = true;
    for (const [ad, car, ri, bn] of [['A KUSURSUZ', A, 0, 'KUSURSUZ'], ['A DUZGUN', A, 0, 'DUZGUN'], ['B KUSURSUZ', B, 7, 'KUSURSUZ'], ['B DUZGUN', B, 7, 'DUZGUN']]) {
      const dizi = [[], [], [], []], ilk1 = [0, 0, 0, 0], ilk5 = [0, 0, 0, 0]; let isik = true, isikKare = 0, yesil5 = null, besinci = true, besKare = 0;
      const k = C.kos(car, ri, RIVALS[ri], C.KB[bn], { sonra: (d, n) => {
        if (d.faz === 'isik') { isikKare++; if (d.lamba !== d.sari) isik = false; }
        else if (d.faz === 'yesil') { if (yesil5 === null) yesil5 = d.lamba; }
        else if (d.faz === 'yaris') { const g = d.me.g; if (g >= 4) { besKare++; if (d.lamba !== 0) besinci = false; } else { const a = dizi[g]; if (a[a.length - 1] !== d.lamba) a.push(d.lamba); if (!ilk1[g] && d.lamba >= 1) ilk1[g] = n; if (!ilk5[g] && d.lamba === 5) ilk5[g] = n; } } } });
      const sira = dizi.map(a => a.filter((v, i) => !(i === 0 && v === 0)).join('')), once = ilk1.map((v, i) => C.r3((ilk5[i] - v) / 60));
      const ok = isik && isikKare > 100 && yesil5 === 5 && sira.every(s => s === '1235') && besinci && besKare > 50 && (ad[0] !== 'A' || once.every(v => v >= .38 && v <= .47));
      o[ad] = `${ok ? 'OK' : 'KALDI'} isikta lamba=sari ${isik} (${isikKare} kare), ilk yesil karede ${yesil5}, vites dizileri ${sira.join(' | ')}, ilk sari 5'ten ${once.join(' / ')} sn once, 5. viteste hep 0: ${besinci} (${besKare} kare)`; hepsi = hepsi && ok; }
    // ilk yeşil kare, elle: girdi yokken yeşile giren karede lamba 5
    { const d = C.basla(A, 0, R0); let n = 0, once = null; while (drg === d && d.faz !== 'yesil' && n++ < 3000) { d.gaz = d.faz === 'sahne'; once = d.lamba; T.kare(dragKare, 1); } o.ilkYesilKare = { faz: d.faz, lamba: d.lamba, oncekiKare: once }; hepsi = hepsi && d.faz === 'yesil' && d.lamba === 5 && once === 3; birak(d); }
    return Object.assign({ gecti: hepsi }, o); });

  /* R4: 150 metrede GAZ'ı 5 kare bırakmak bedelsiz (.005 sn'den az), 30 kare bırakmak .10-.18 sn */
  await kur('R4', () => { const kos = kare => { let bas = -1; return C.kos(A, 0, R0, C.KB.KUSURSUZ, { sabitSaat: true, cizme: true, kanca: (d, n, q) => { if (d.faz === 'yaris') { if (bas < 0 && d.me.x >= 150) bas = 0; if (bas >= 0 && bas < kare) { bas++; q.gaz = false; } } } }).d; };
    const t0 = kos(0).sure, d5 = kos(5), d30 = kos(30), f5 = d5.sure - t0, f30 = d30.sure - t0;
    return { gecti: Math.abs(f5) < .005 && f30 >= .10 && f30 <= .18, taban: C.r3(t0), bes: `+${f5.toFixed(4)} sn (gazsiz ${d5.gazsiz.toFixed(3)})`, otuz: `+${f30.toFixed(4)} sn (gazsiz ${d30.gazsiz.toFixed(3)})` }; });

  /* R5: 30 ve 20 kare/sn'de süre, 60 kare/sn değerinin .03 sn yakınında */
  await kur('R5', () => { const o = {}; let ok = true;
    for (const [ad, car, ri] of [['A', A, 0], ['B', B, 7]]) for (const bn of ['KUSURSUZ', 'DUZGUN']) {
      const s = [60, 30, 20].map(f => C.kos(car, ri, RIVALS[ri], C.KB[bn], { fps: f, cizme: true }).d.sure), f30 = Math.abs(s[1] - s[0]), f20 = Math.abs(s[2] - s[0]), iyi = s.every(v => v > 0) && f30 <= .03 && f20 <= .03;
      o[`${ad} ${bn}`] = `${iyi ? 'OK' : 'KALDI'} 60: ${s[0].toFixed(3)}, 30: ${s[1].toFixed(3)} (${f30.toFixed(3)}), 20: ${s[2].toFixed(3)} (${f20.toFixed(3)})`; ok = ok && iyi; }
    return Object.assign({ gecti: ok }, o); });

  /* R6: duraklatma. İkinci sarıda: ağaç sıfırlanır, zaman durur; devam + GAZ'dan sonra yeşil en az 2,1 sn sonra. 100 metrede: her şey donar. Duraklamışken iki kez ✕: yarış bırakılır */
  await kur('R6', () => { const o = {}, d = C.basla(A, 0, R0), sur = surucu(d, C.KB.DUZGUN); let n = 0;
    while (drg === d && d.sari < 2 && n++ < 3000) sur();
    drgDurakla(); o.ikinciSarida = { faz: d.faz, sari: d.sari, lamba: d.lamba, hatali: d.hatali, durak: d.durak, gaz: d.gaz, olay: olaylar(d) }; const t0 = d.t;
    T.kare(dragKare, 120); o.yuzYirmiKare = { tAyni: d.t === t0, faz: d.faz, agacSifir: /agacSifir/.test(olaylar(d)) };
    drgDevam(); const tDev = d.t; let m = 0; while (drg === d && d.faz !== 'yesil' && m++ < 3000) sur();
    o.devam = { durak: d.durak, yesileKadar: C.r3(d.yesilT - tDev) + ' sn', kare: m };
    const ok1 = o.ikinciSarida.faz === 'sahne' && o.ikinciSarida.sari === 0 && o.ikinciSarida.durak === true && o.ikinciSarida.gaz === false && o.yuzYirmiKare.tAyni && o.yuzYirmiKare.faz === 'sahne' && d.yesilT - tDev >= 2.1 && m >= 126;
    while (drg === d && d.me.x < 100 && n++ < 9000) sur();
    drgDurakla(); const x0 = d.me.x, f0 = d.foe.x, t1 = d.t; T.kare(dragKare, 120);
    o.yuzMetrede = { faz: d.faz, durak: d.durak, xAyni: d.me.x === x0, rakipAyni: d.foe.x === f0, tAyni: d.t === t1, x: C.r2(x0) };
    const ok2 = d.faz === 'yaris' && d.durak && d.me.x === x0 && d.foe.x === f0 && d.t === t1;
    const cik = C.dugme('cik'); tik(cik, 5); T.kare(dragKare, 1); o.birinciCarpi = { suruyor: drg === d, durak: d.durak, birak: d.birak }; tik(cik, 5); T.kare(dragKare, 1);
    const fis = C.iz.son && C.iz.son.fis; o.ikinciCarpi = { drg: drg === null ? 'null' : 'DOLU', katman: !!document.getElementById('drg'), fis, raceSonuc: C.iz.arg ? [C.iz.arg[3], C.iz.arg[4]] : null };
    const ok3 = o.birinciCarpi.suruyor && o.birinciCarpi.durak && drg === null && !o.ikinciCarpi.katman && fis && fis.birakti === true && C.iz.arg[3] === false && C.iz.arg[4] === 0;
    return Object.assign({ gecti: !!(ok1 && ok2 && ok3) }, o); });

  /* R6b (ek): devam. Esc dışındaki oyun tuşları ve ✕ dışındaki her dokunuş devam ettirir; o basış GAZ değilse yutulur. Bitiş gösterisi duraklamaz */
  await kur('R6b', () => { const o = {}, d = C.basla(B, 7, R7), sur = surucu(d, Object.assign({}, C.KB.DUZGUN, { nitro: null })); let n = 0, ok = true; const bak = (ad, kosul, ek) => { o[ad] = (kosul ? 'OK ' : 'KALDI ') + ek; ok = ok && kosul; }; // nitrosuz sürücü: yutulan KeyN NOS'u açmamalı (3. viteste açılabilirdi)
    while (drg === d && d.me.x < 60 && n++ < 6000) sur();
    drgDurakla(); T.kare(dragKare, 3); tusTik('KeyX'); bak('oyunDisiTus', d.durak === true, 'KeyX: durak ' + d.durak);
    T.tus('Space'); bak('vitesTusu', d.durak === false && d.vitesBas === false, `Space: durak ${d.durak}, vitesBas ${d.vitesBas}`); T.tus('Space', false);
    const tOnce = d.t; T.kare(dragKare, 1); bak('devamIlkKare', d.t === tOnce, 'devamdan sonraki ilk karede dt = 0: ' + (d.t === tOnce)); T.kare(dragKare, 1); bak('ikinciKare', d.t > tOnce, 'sonraki karede zaman ilerler: ' + (d.t > tOnce));
    drgDurakla(); T.tus('KeyN'); bak('nitroTusu', d.durak === false && d.nitroBas === false && d.nitro === false, `KeyN: durak ${d.durak}, nitroBas ${d.nitroBas}`); T.tus('KeyN', false);
    drgDurakla(); T.tus('ArrowUp'); bak('gazTusu', d.durak === false && d.gaz === true, `ArrowUp: durak ${d.durak}, gaz ${d.gaz}`); T.tus('ArrowUp', false);
    drgDurakla(); T.isaret(d.cv, 'pointerdown', 300, 100, 4); bak('bosYer', d.durak === false && !d.gaz && !d.vitesBas, 'tuvale dokunuş: durak ' + d.durak); T.isaret(d.cv, 'pointerup', 300, 100, 4);
    drgDurakla(); T.isaret(C.dugme('vites'), 'pointerdown', undefined, undefined, 2); bak('vitesDugmesi', d.durak === false && d.vitesBas === false, `VİTES düğmesi: durak ${d.durak}, vitesBas ${d.vitesBas}`); T.isaret(C.dugme('vites'), 'pointerup', undefined, undefined, 2);
    drgDurakla(); T.isaret(C.dugme('gaz'), 'pointerdown', undefined, undefined, 1); bak('gazDugmesi', d.durak === false && d.gaz === true, `GAZ düğmesi: durak ${d.durak}, gaz ${d.gaz}`); T.isaret(C.dugme('gaz'), 'pointerup', undefined, undefined, 1);
    sur(130); drgDurakla(); T.tus('Escape'); bak('esc', d.durak === true && d.birak === false, `Esc: durak ${d.durak} (devam ettirmez, bırakmayı kurar)`); T.tus('Escape', false); T.tus('Escape'); T.tus('Escape', false); T.kare(dragKare, 1);
    bak('escIkiKez', drg === null && C.iz.son.fis.birakti === true, 'duraklamışken iki kez Esc: yarış bırakıldı ' + (drg === null));
    // bitiş gösterisi duraklamaz
    let bk = 0, durdu = false; const k = C.kos(A, 0, R0, C.KB.KUSURSUZ, { cizme: true, kanca: d2 => { if (d2.faz === 'bitis' && ++bk === 20) { drgDurakla(); durdu = d2.durak; } } });
    bak('bitisDurmaz', durdu === false && C.ara(k.bitisKare, 106, 110), `bitişte drgDurakla: durak ${durdu}, bitiş ${k.bitisKare} kare`);
    return Object.assign({ gecti: ok }, o); });

  /* R7: bitiş gösterisi 108 ± 2 kare; GAZ parmağı hâlâ basılıyken 198 ± 2; 10. karesinde atla kurulursa 30 ya da 31 */
  await kur('R7', () => { const o = {};
    o.bos = C.kos(A, 0, R0, C.KB.KUSURSUZ).bitisKare;
    let basti = false; const k2 = C.kos(A, 0, R0, C.KB.KUSURSUZ, { kanca: d => { if (!basti && d.faz === 'yaris' && d.me.x > 300) { T.isaret(C.dugme('gaz'), 'pointerdown', undefined, undefined, 9); basti = true; } } }); o.gazParmagi = k2.bitisKare; o.basili = k2.d.basili;
    let b3 = 0; o.atla10 = C.kos(A, 0, R0, C.KB.KUSURSUZ, { kanca: d => { if (d.faz === 'bitis' && ++b3 === 10) d.atla = true; } }).bitisKare;
    // ek: gerçek basışlarla atlama. .5 sn'den sonra başlayan dokunuş bırakılınca atlar; daha erken başlayan atlatmaz; ✕ / Esc her an (en erken .5 sn'de biter)
    let b4 = 0; o.dokunus40 = C.kos(A, 0, R0, C.KB.KUSURSUZ, { kanca: d => { if (d.faz === 'bitis' && ++b4 === 40) tik(d.cv, 4); } }).bitisKare;
    let b5 = 0; o.dokunus10 = C.kos(A, 0, R0, C.KB.KUSURSUZ, { kanca: d => { if (d.faz === 'bitis' && ++b5 === 10) tik(d.cv, 4); } }).bitisKare;
    let b6 = 0; o.esc10 = C.kos(A, 0, R0, C.KB.KUSURSUZ, { kanca: d => { if (d.faz === 'bitis' && ++b6 === 10) tusTik('Escape'); } }).bitisKare;
    let b7 = 0; o.carpi10 = C.kos(A, 0, R0, C.KB.KUSURSUZ, { kanca: d => { if (d.faz === 'bitis' && ++b7 === 10) tik(C.dugme('cik'), 4); } }).bitisKare;
    let b8 = 0; o.tus50 = C.kos(A, 0, R0, C.KB.KUSURSUZ, { kanca: d => { if (d.faz === 'bitis' && ++b8 === 50) tusTik('Space'); } }).bitisKare;
    const ok = C.ara(o.bos, 106, 110) && C.ara(o.gazParmagi, 196, 200) && o.basili === 1 && C.ara(o.atla10, 30, 31) && C.ara(o.dokunus40, 40, 41) && C.ara(o.dokunus10, 106, 110) && C.ara(o.esc10, 30, 31) && C.ara(o.carpi10, 30, 31) && C.ara(o.tus50, 50, 51);
    return Object.assign({ gecti: ok }, o); });

  /* R8: ✕ bir kez, sonra 130 kare: yarış sürer. 60 kare içinde iki kez ✕: raceSonuc(…, false, 0, { birakti: true, … }), dragFisHtml '' döner */
  await kur('R8', () => { const o = {}; let ok = true;
    for (const [ad, bas] of [['carpi', () => tik(C.dugme('cik'), 5)], ['esc', () => tusTik('Escape')]]) {
      const d = C.basla(A, 0, R0), sur = surucu(d, C.KB.DUZGUN), c0 = C.iz.cagri; let n = 0;
      while (drg === d && d.me.x < 50 && n++ < 6000) sur();
      bas(); const kur1 = d.t - d.cikT < 2 && !d.birak; sur(130); const a = { kuruldu: kur1, suruyor: drg === d, faz: d.faz, birak: d.birak, kuruluKaldi: d.t - d.cikT < 2 };
      bas(); sur(59); const hala = drg === d; bas(); sur(1); const arg = C.iz.arg || [];
      const b = { ikinciyeKadarSuruyor: hala, drg: drg === null ? 'null' : 'DOLU', katman: !!document.getElementById('drg'), cagri: C.iz.cagri - c0, win: arg[3], sure: arg[4], fis: arg[5], html: J(dragFisHtml(arg[5], C.iz.son)), pencereIpucu: /Yarışı yarıda bıraktın/.test(document.getElementById('pbody').textContent) };
      o[ad] = { birKez: a, ikiKez: b }; ok = ok && a.kuruldu && a.suruyor && a.faz === 'yaris' && !a.birak && !a.kuruluKaldi && hala && drg === null && !b.katman && b.cagri === 1 && arg[3] === false && arg[4] === 0 && arg[5] && arg[5].birakti === true && dragFisHtml(arg[5], C.iz.son) === '' && b.pencereIpucu; }
    // ışıklardan önce de bırakılabilir
    { const d = C.basla(A, 0, R0); T.kare(dragKare, 70); const faz = d.faz; tik(C.dugme('cik'), 5); T.kare(dragKare, 10); tik(C.dugme('cik'), 5); T.kare(dragKare, 1); o.sahnede = { faz, drg: drg === null ? 'null' : 'DOLU', fis: C.iz.arg[5] }; ok = ok && faz === 'sahne' && drg === null && C.iz.arg[5].birakti === true; }
    return Object.assign({ gecti: ok }, o); });

  /* R10: düello (idx -1, duelRival): yarış sonuna kadar gider; Baron'un kanadı yok */
  await kur('R10', () => { const o = {}; let ok = true;
    for (const [ad, car] of [['A', A], ['B', B]]) { const rv = duelRival(C.tazele(car)), k = C.kos(car, -1, rv, C.KB.DUZGUN), lk = k.d.foe.look;
      o[ad] = { baron: `${rv.car} perf ${rv.perf}`, kanat: lk.spoiler, raceSonuc: k.cagri, idx: k.arg && k.arg[1], bitti: k.fis && k.fis.bitti, sure: k.fis && k.fis.sure, rakip: k.fis && k.fis.rakip.toplam, win: k.r && k.r.win, temiz: k.temiz };
      ok = ok && lk.spoiler === 0 && k.cagri === 1 && k.arg[1] === -1 && k.temiz && k.fis && k.fis.rakip.sure > 0 && k.r.rv.duel === true && (k.fis.bitti || k.fis.farkM < 0); }
    return Object.assign({ gecti: ok }, o); });

  /* R11: klavye ve dokunmatik. Tuşlarla sürülen DUZGUN .02 sn içinde aynı; GAZ parmağı (1) basılıyken VİTES dokunuşları (2) vites atar, gaz düşmez; kayma bırakmaz, pointerup bırakır; e.repeat yok sayılır */
  await kur('R11', () => { const o = {}; let ok = true; const bak = (ad, kosul, ek) => { o[ad] = (kosul ? 'OK ' : 'KALDI ') + ek; ok = ok && !!kosul; };
    for (const [ad, car, ri] of [['A', A, 0], ['B', B, 7]]) {
      const d0 = C.kos(car, ri, RIVALS[ri], C.KB.DUZGUN, { sabitSaat: true }), d1 = C.kos(car, ri, RIVALS[ri], C.KB.DUZGUN, { sabitSaat: true, girdi: 'tus' });
      let dustu = 0, dok = 0, bekle = false; const d2 = C.kos(car, ri, RIVALS[ri], C.KB.DUZGUN, { sabitSaat: true, girdi: 'isaret', kanca: (d, n, q) => { bekle = q.vites && d.faz === 'yaris'; }, sonra: d => { if (bekle) { dok++; if (!d.gaz || d.basili !== 1) dustu++; } } });
      bak(ad + ' tus', Math.abs(d1.d.sure - d0.d.sure) <= .02 && d1.d.sure > 0 && J(d1.fis.vites) === J(d0.fis.vites), `dogrudan ${d0.d.sure.toFixed(3)}, tuslarla ${d1.d.sure.toFixed(3)} (vites ${d1.fis.vites.join('')}, nitroM ${d1.fis.nitroM})`);
      bak(ad + ' parmak', Math.abs(d2.d.sure - d0.d.sure) <= .02 && d2.fis.vites.length === 4 && dok === 4 && dustu === 0, `parmaklarla ${d2.d.sure.toFixed(3)} (vites ${d2.fis.vites.join('')}, nitroM ${d2.fis.nitroM}); GAZ basılıyken ${dok} VİTES dokunuşu, gaz düştü ${dustu} kez`); }
    const d = C.basla(A, 0, R0); T.kare(dragKare, 55); const gz = C.dugme('gaz'), vt = C.dugme('vites');
    T.isaret(gz, 'pointerdown', undefined, undefined, 1); const a1 = d.gaz;
    T.isaret(gz, 'pointermove', 5, 5, 1); T.isaret(gz, 'pointerleave', 5, 5, 1); T.isaret(gz, 'pointerout', 5, 5, 1); T.isaret(d.cv, 'pointermove', 5, 5, 1); T.isaret(d.cv, 'pointerenter', 5, 5, 1); const a2 = d.gaz; T.kare(dragKare, 3);
    bak('kayma', a1 === true && a2 === true && d.gaz === true, `pointerdown gaz ${a1}; pointermove / pointerleave / pointerout sonrası gaz ${a2}`);
    T.isaret(vt, 'pointerdown', undefined, undefined, 2); const v1 = d.vitesBas, b1 = d.basili; T.isaret(vt, 'pointerup', undefined, undefined, 2);
    bak('ikinciParmak', v1 === true && b1 === 2 && d.gaz === true && d.basili === 1, `VİTES (2) indi: vitesBas ${v1}, basili ${b1}; kalktı: gaz ${d.gaz}, basili ${d.basili}`);
    T.isaret(vt, 'pointerup', undefined, undefined, 1 + 100); bak('baskaKimlik', d.gaz === true, 'başka kimlikli pointerup GAZ\'ı bırakmaz: gaz ' + d.gaz);
    T.isaret(document.documentElement, 'pointerup', 5, 5, 1); bak('pointerup', d.gaz === false && d.basili === 0, `pointerup (1, düğmenin dışında, pencereden duyulur): gaz ${d.gaz}, basili ${d.basili}`);
    T.isaret(gz, 'pointerdown', undefined, undefined, 1); T.isaret(gz, 'pointerdown', undefined, undefined, 3); T.isaret(gz, 'pointerup', undefined, undefined, 1); const iki = d.gaz; T.isaret(gz, 'pointercancel', undefined, undefined, 3);
    bak('ikiParmakGaz', iki === true && d.gaz === false, `GAZ'da iki parmak: biri kalkınca gaz ${iki}, öbürü iptal olunca ${d.gaz}`);
    T.kare(dragKare, 2); d.vitesBas = false;
    const tekrar = new KeyboardEvent('keydown', { code: 'Space', key: ' ', bubbles: true, cancelable: true, repeat: true }); document.body.dispatchEvent(tekrar); const r1 = d.vitesBas;
    const gazTekrar = new KeyboardEvent('keydown', { code: 'ArrowUp', key: 'ArrowUp', bubbles: true, cancelable: true, repeat: true }); document.body.dispatchEvent(gazTekrar); const r2 = d.gaz;
    let disari = 0; const dinle = () => { disari++; }; document.addEventListener('keydown', dinle);
    const ilk = new KeyboardEvent('keydown', { code: 'Space', key: ' ', bubbles: true, cancelable: true }); document.body.dispatchEvent(ilk); const r3 = d.vitesBas; T.tus('Space', false);
    bak('tekrar', r1 === false && r2 === false && r3 === true && tekrar.defaultPrevented && ilk.defaultPrevented && disari === 0, `e.repeat Space: vitesBas ${r1}; e.repeat ArrowUp: gaz ${r2}; gerçek basış: vitesBas ${r3}; varsayılan engellendi ${ilk.defaultPrevented}; sayfaya sızan tuş ${disari}`);
    T.kare(dragKare, 2); const kodlar = {}; for (const [kod, alan] of [['KeyW', 'gaz'], ['ArrowRight', 'vitesBas'], ['KeyD', 'vitesBas'], ['KeyE', 'nitroBas'], ['KeyN', 'nitroBas'], ['ArrowUp', 'gaz']]) { T.tus(kod); kodlar[kod] = d[alan] === true; T.tus(kod, false); d.vitesBas = d.nitroBas = false; }
    bak('tusKodlari', Object.values(kodlar).every(Boolean) && d.gaz === false, J(kodlar) + ' bırakınca gaz ' + d.gaz);
    birak(d); const sonra = new KeyboardEvent('keydown', { code: 'Space', key: ' ', bubbles: true, cancelable: true }); document.body.dispatchEvent(sonra); document.removeEventListener('keydown', dinle);
    bak('bitinceSerbest', disari === 1 && !sonra.defaultPrevented, `yarış bitince tuşlar oyuna döner: sayfaya ulaşan ${disari}, engellendi ${sonra.defaultPrevented}`);
    return Object.assign({ gecti: ok }, o); });

  /* R12: 3. kareden yarışın sonuna kadar gradyan, tuval, shadowBlur üretimi sıfır. Kalite elle 1 ve 0: sonuç değişmez. kaliteSabit: 35 kare 33 ms'de kalite oynamaz */
  await kur('R12', () => { const o = {}, sy = C.sayacTak(); let ok = true;
    try { for (const [ad, car, ri, bn] of [['A KUSURSUZ', A, 0, 'KUSURSUZ'], ['B KUSURSUZ', B, 7, 'KUSURSUZ'], ['B KOKLE', B, 7, 'KOKLE'], ['A BOGUK', A, 0, 'BOGUK']]) {
      let an = null, ilkIki = null; C.iz.an = () => { an = sy.kopya(); };
      const k = C.kos(car, ri, RIVALS[ri], C.KB[bn], { kanca: (d, n) => { if (n === 2) { ilkIki = sy.kopya(); sy.sifirla(); } } }); C.iz.an = null;
      const temiz = !!an && !an.rad && !an.lin && !an.konik && !an.tuval && !an.golge && !an.filtre;
      o[ad] = `${temiz ? 'OK' : 'KALDI'} kare 3..${k.kare}: ${J(an)} | ilk iki kare: ${J(ilkIki)}`; ok = ok && temiz; sy.sifirla(); }
    } finally { sy.sok(); C.iz.an = null; }
    const fisOf = kal => J(C.kos(B, 7, R7, C.KB.KUSURSUZ, { sabitSaat: true, ayar: d => { d.kaliteSabit = true; d.kalite = kal; } }).fis), f2 = fisOf(2), f1 = fisOf(1), f0 = fisOf(0);
    o.kaliteElle = `${f1 === f2 && f0 === f2 ? 'OK' : 'KALDI'} kalite 1: sonuç aynı ${f1 === f2}, kalite 0: sonuç aynı ${f0 === f2}`; ok = ok && f1 === f2 && f0 === f2;
    { const d = C.basla(A, 0, R0, { ayar: q => { q.kaliteSabit = true; } }); T.kare(dragKare, 35, 33); o.sabit35 = `${d.kalite === 2 ? 'OK' : 'KALDI'} kaliteSabit, 35 kare 33 ms: kalite ${d.kalite}`; ok = ok && d.kalite === 2; birak(d); }
    // ek: yönetici, sahte çizim süresiyle (çizim ölçümü test tarayıcısında hep 0 olduğu için saat sahtelenir)
    const pn = performance.now.bind(performance), ciz0 = window.drgCiz; let sahte = 0, yavas = 0; performance.now = () => pn() + sahte; window.drgCiz = q => { ciz0(q); sahte += yavas; };
    try { const dene = (ad, cizMs, adim, kare, beklenen) => { yavas = cizMs; const d = C.basla(A, 0, R0), s = []; kare.forEach(n => { T.kare(dragKare, n, adim); s.push(d.kalite); }); const iyi = J(s) === J(beklenen); o[ad] = `${iyi ? 'OK' : 'KALDI'} çizim ${cizMs} ms, kare ${adim} ms: ${kare.join(' + ')} kare sonra kalite ${s.join(', ')} (beklenen ${beklenen.join(', ')})`; ok = ok && iyi; birak(d); };
      dene('yavasCizimYavasKare', 9, 33, [35, 35, 35], [1, 0, 0]);       // ikisi birden: 35 karede tam bir kademe
      dene('ucuzCizimYavasKare', 2, 33, [35, 35], [2, 2]);               // düşük güç kipi: 30 kare/sn ama çizim ucuz
      dene('yavasCizimHizliKare', 9, 1000 / 60, [70], [2]);              // çizim pahalı ama kare hızı tam
      dene('cokUzunAralik', 9, 120, [40], [2]);                          // 100 ms'den uzun aralıklar sayılmaz
      yavas = 9; const d = C.basla(A, 0, R0); T.kare(dragKare, 25, 33); drgDurakla(); T.kare(dragKare, 5, 33); drgDevam(); T.kare(dragKare, 25, 33); const k1 = d.kalite; T.kare(dragKare, 12, 33); const k2 = d.kalite;
      o.devamPenceresi = `${k1 === 2 && k2 === 1 ? 'OK' : 'KALDI'} 25 kare, durakla-devam, 25 kare: kalite ${k1}; 12 kare daha: ${k2}`; ok = ok && k1 === 2 && k2 === 1; birak(d);
    } finally { delete performance.now; window.drgCiz = ciz0; }
    return Object.assign({ gecti: ok }, o); });

  /* R13: yarışın ortasında 'yan' ve 'resize' duraklatmaz, sonucu değiştirmez; 'blur' GAZ'ı bırakır ama duraklatmaz */
  await kur('R13', async () => { const o = {}; let ok = true; const bak = (ad, kosul, ek) => { o[ad] = (kosul ? 'OK ' : 'KALDI ') + ek; ok = ok && !!kosul; };
    const taban = C.kos(A, 0, R0, C.KB.DUZGUN, { sabitSaat: true, girdi: 'tus' }); let olay = 0, durdu = 0, duzen = 0, no0 = null, fazlar = {};
    const k = C.kos(A, 0, R0, C.KB.DUZGUN, { sabitSaat: true, girdi: 'tus', kanca: (d, n) => { if (no0 === null) no0 = d.dz.no; if (n % 25 === 7) { dispatchEvent(new Event('yan')); dispatchEvent(new Event('resize')); dispatchEvent(new Event('yan')); olay++; fazlar[d.faz] = (fazlar[d.faz] || 0) + 1; } }, sonra: d => { if (d.durak) durdu++; if (d.dz.no !== no0) duzen++; } });
    bak('yanResize', olay > 40 && durdu === 0 && duzen === 0 && J(k.fis) === J(taban.fis) && fazlar.isik > 0 && fazlar.yaris > 0, `${olay} kez yan + resize (${J(fazlar)}): duraklama ${durdu}, yeniden düzen ${duzen}, sonuç aynı ${J(k.fis) === J(taban.fis)} (sure ${taban.fis.sure} / ${k.fis.sure}, vites ${k.fis.vites.join('')})`);
    const d = C.basla(A, 0, R0), sur = surucu(d, C.KB.DUZGUN, 'tus'); let n = 0; while (drg === d && d.me.x < 100 && n++ < 6000) sur();
    const once = { gaz: d.gaz, basili: d.basili }; dispatchEvent(new Event('blur')); const son = { gaz: d.gaz, basili: d.basili, durak: d.durak }, t0 = d.t, x0 = d.me.x; T.kare(dragKare, 30);
    bak('blur', once.gaz === true && once.basili === 1 && son.gaz === false && son.basili === 0 && son.durak === false && d.t > t0 + .4 && d.me.x > x0 && d.gazsiz > .3 && !d.durak, `blur öncesi gaz ${once.gaz} basili ${once.basili}; sonrası gaz ${son.gaz} basili ${son.basili} durak ${son.durak}; 30 karede zaman +${(d.t - t0).toFixed(2)} sn, gazsiz ${d.gazsiz.toFixed(2)}`);
    document.body.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp', key: 'ArrowUp', bubbles: true, cancelable: true, repeat: true })); const tk = d.gaz; T.tus('ArrowUp', false); T.tus('ArrowUp'); bak('blurSonrasi', tk === false && d.gaz === true, `blur'dan sonra tuş tekrarı gaz ${tk}; bırakıp yeniden basınca ${d.gaz}`); T.tus('ArrowUp', false);
    T.isaret(C.dugme('gaz'), 'pointerdown', undefined, undefined, 1); dispatchEvent(new Event('blur')); const pg = d.gaz; T.isaret(C.dugme('gaz'), 'pointerup', undefined, undefined, 1); bak('blurParmak', pg === false && d.gaz === false && d.basili === 0, `GAZ parmağı basılıyken blur: gaz ${pg}; sonra pointerup: basili ${d.basili}`);
    // gerçek boyut değişimi: test çerçevesi küçültülür. Düzen bir kez yeniden kurulur, yarış durmaz
    try { const fr = parent.document.querySelector('iframe'), w0 = fr.style.width, h0 = fr.style.height, W0 = innerWidth, H0 = innerHeight, yanMod = typeof yanMi === 'function' && yanMi(), no1 = d.dz.no, tA = d.t;
      fr.style.width = (fr.offsetWidth - (yanMod ? 30 : 140)) + 'px'; fr.style.height = (fr.offsetHeight - (yanMod ? 140 : 30)) + 'px'; void fr.offsetWidth; await T.bekle(60); dispatchEvent(new Event('resize')); dispatchEvent(new Event('yan'));
      T.kare(dragKare, 1); const a = { W: d.dz.W, H: d.dz.H, no: d.dz.no - no1, tuval: [d.cv.width, d.cv.height], dpr: d.dz.dpr, durak: d.durak }; T.kare(dragKare, 5); const no2 = d.dz.no - no1;
      fr.style.width = w0; fr.style.height = h0; void fr.offsetWidth; await T.bekle(60); dispatchEvent(new Event('resize')); T.kare(dragKare, 2);
      bak('boyut', a.W === W0 - 140 && a.H === H0 - 30 && a.no === 1 && no2 === 1 && a.tuval[0] === Math.round(a.W * a.dpr) && a.tuval[1] === Math.round(a.H * a.dpr) && !a.durak && d.dz.W === W0 && d.dz.H === H0 && d.dz.no - no1 === 2 && d.t > tA,
        `${W0}x${H0} -> ${a.W}x${a.H} (düzen ${a.no} kez, 5 kare sonra ${no2}), tuval ${a.tuval.join('x')}, durak ${a.durak}; geri ${d.dz.W}x${d.dz.H}`);
    } catch (e) { bak('boyut', false, 'çerçeve boyutu değiştirilemedi: ' + (e && e.message)); }
    birak(d);
    return Object.assign({ gecti: ok }, o); });

  /* HATA (tasarımda yok, çekirdeğin güvenlik ağı): adımda beklenmedik bir hata ekranı dondurmaz. Yarış bırakılmış sayılır: raceSonuc bir kez (false, 0, birakti),
     katman ve dinleyiciler kalkar, konsola tek satır düşer. Hata, yarışın 50. karesi civarında rakip adımına (stepRival) sokulur; konsol bu sınama boyunca yakalanır */
  await kur('HATA', () => { const asil = window.stepRival, ce = console.error, yakala = []; let n = 0;
    const d = C.basla(A, 0, R0), sur = surucu(d, C.KB.DUZGUN), c0 = C.iz.cagri;
    console.error = (...a) => yakala.push(a.map(String).join(' '));
    window.stepRival = function () { if (drg && drg.faz === 'yaris' && ++n === 200) throw new Error('deneme hatası'); return asil.apply(this, arguments); };
    try { let k = 0; while (drg === d && k++ < 3000) sur(); } finally { window.stepRival = asil; console.error = ce; }
    const arg = C.iz.arg || [], once = drg === null && !document.getElementById('drg');
    return { gecti: once && C.iz.cagri - c0 === 1 && arg[3] === false && arg[4] === 0 && !!arg[5] && arg[5].birakti === true && n === 200 && yakala.length === 1 && /drag adım: .*deneme hatası/.test(yakala[0]),
      drg: drg === null ? 'null' : 'DOLU', katman: !!document.getElementById('drg'), cagri: C.iz.cagri - c0, win: arg[3], sure: arg[4], fis: arg[5], hataAni: n, konsol: yakala.map(s => s.slice(0, 70)) }; });

  /* R9: her yarış raceSonuc'u tam bir kez çağırır; sonra drg === null, #drg yok (konsol temizliği: bu koşunun "hatalar" listesi) */
  C.rastgele();
  out.R9 = { gecti: C.iz.cagri === C.iz.baslat && C.iz.say === C.iz.cagri && drg === null && !document.getElementById('drg'), yaris: C.iz.baslat, raceSonuc: C.iz.cagri, raceEnd: C.iz.say, drg: drg === null ? 'null' : 'DOLU', katman: !!document.getElementById('drg') }; if (!out.R9.gecti) kalan.push('R9');
  out.kalan = kalan; out.ekran = [innerWidth, innerHeight, matchMedia('(hover: none), (pointer: coarse)').matches ? 'dokunmatik' : 'fare', typeof yanMi === 'function' && yanMi() ? 'dik (dönük)' : 'yatay'].join(' ');
  T.bitir(out);
})().catch(e => T.bitir({ hata: String(e && e.stack || e) }));
