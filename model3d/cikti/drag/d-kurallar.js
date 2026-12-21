// d-kurallar: R1-R13 (önderin değişiklikleriyle) ve ek denetimler. -Ek "k=R1,R2" ile daraltılır.
(async () => {
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/model3d/cikti/drag/d-ortak.js?' + Date.now(); s.onload = ok; s.onerror = no; document.body.appendChild(s); });
  const V = DV, sec = (T.q.get('k') || '').split(',').filter(Boolean), out = {}, kalan = []; T.rafDurdur();
  const A = V.A(), B = V.B(), sabit = () => V.rastgele(() => .5), r3 = V.r3, cik = () => V.dug('cik');
  const tik = (el, id) => { T.isaret(el, 'pointerdown', undefined, undefined, id); T.isaret(el, 'pointerup', undefined, undefined, id); };
  const kare = (n = 1, ms) => T.kare(dragKare, n, ms);
  const yaz = (ad, bek, olc, ok) => { out[ad] = `${ok ? 'OK' : 'KALDI'} | beklenen: ${bek} | ölçülen: ${olc}`; if (!ok) kalan.push(ad); };
  const KR = {};
  // bir yarışı elle kurup belli bir ana kadar sürmek için
  const kur = (car, idx, rv) => { V.tazele(car); S.beaten = 0; S.drgSay = 5; dragBaslat(car, idx, rv); const d = drg; d.kaliteSabit = true; return d; };
  const surKadar = (d, niy, kosul, max = 4000) => { let n = 0; while (drg === d && !kosul(d) && n < max) { const q = niy(d); V.YOL.dogrudan()(d, q); kare(); n++; } return n; };
  const bitir = d => { let n = 0; const niy = V.bot('KUSURSUZ'); while (drg === d && n < 4000) { const q = niy(d); V.YOL.dogrudan()(d, q); kare(); n++; } };

  KR.R1 = () => { sabit(); const d = kur(A, 0, RIVALS[0]); d.gaz = true; surKadar(d, () => ({ gaz: true }), d => d.faz === 'isik');
    let bas = 0; while (d.faz === 'isik' && d.sari === 0) { d.vitesBas = true; if (bas % 2) { T.tus('Space'); T.tus('Space', false); } bas++; kare(); }
    const h1 = d.hatali, s1 = d.sari; d.birak = true; kare();
    yaz('R1', 'sari 0 iken VİTES (doğrudan ve Space): hatali false', `${bas} basış, sonra sari=${s1} hatali=${h1}`, bas > 3 && h1 === false && s1 >= 1); };

  KR.R2 = () => { sabit(); let bir = null, kilitOlay = false, iki = null; const niy = V.bot('KUSURSUZ');
    const k = V.kos(B, 7, RIVALS[7], d => { const q = niy(d); q.nitro = false;
      if (d.faz === 'yaris' && d.me.g === 0 && d.tGo > .5 && bir === null) { q.nitro = true; bir = 'bekle'; }
      else if (bir === 'bekle') { bir = d.nitro; kilitOlay = (d.olayIz || []).includes('nitroKilit'); }
      if (d.faz === 'yaris' && d.me.g === 1 && iki === null) { q.nitro = true; iki = 'bekle'; } else if (iki === 'bekle') iki = d.nitro;
      return q; }, { ayar: d => { d.kaliteSabit = true; } });
    yaz('R2', '1. viteste nitro false (+nitroKilit olayı); 2. viteste true; fis.nitroM > 0', `1.: ${bir} kilitOlay ${kilitOlay}; 2.: ${iki}; nitroM ${k.fis.nitroM}`, bir === false && kilitOlay && iki === true && k.fis.nitroM > 0); };

  KR.R3 = () => { const sonuc = [], hata = [];
    for (const [ad, car, ri] of [['A', A, 0], ['B', B, 7]]) { sabit(); const iz = []; let ilkYesil = null, isikHata = 0;
      V.kos(car, ri, RIVALS[ri], 'KUSURSUZ', { ayar: d => { d.kaliteSabit = true; }, sonra: d => {
        if (d.faz === 'isik' && d.lamba !== d.sari) isikHata++;
        if (d.faz === 'yesil' && ilkYesil === null) ilkYesil = d.lamba;
        if (d.faz === 'yaris') iz.push([d.me.g, d.lamba, d.t]); } });
      const vites = [];
      for (let g = 0; g < 5; g++) { const s = iz.filter(x => x[0] === g); const seq = []; let geri = false, onceki = -1, t1 = null, t5 = null;
        s.forEach(([, l, t]) => { if (seq[seq.length - 1] !== l) seq.push(l); if (l < onceki) geri = true; onceki = l; if (l >= 1 && t1 === null) t1 = t; if (l === 5 && t5 === null) t5 = t; });
        const once = t1 !== null && t5 !== null ? r3(t5 - t1) : null;
        vites.push(`${g + 1}. vites: ${seq.join('')}${geri ? ' GERİ' : ''}${once !== null ? ' önce ' + once : ''}`);
        if (g < 4) { const nz = seq.filter(l => l); if (nz.join('') !== '1235' || geri) hata.push(`${ad} ${g + 1}. vites dizisi ${seq.join('')}`); if (ad === 'A' && !(once >= .38 && once <= .47)) hata.push(`A ${g + 1}. vites önce ${once}`); }
        else if (seq.some(l => l)) hata.push(`${ad} 5. viteste lamba ${seq.join('')}`); }
      if (isikHata) hata.push(`${ad} isik'ta lamba != sari ${isikHata} kare`); if (ilkYesil !== 5) hata.push(`${ad} ilk yeşil karesinde lamba ${ilkYesil}`);
      sonuc.push(`${ad}: ilk yeşil lamba ${ilkYesil}; ${vites.join('; ')}`); }
    yaz('R3', "isik'ta lamba===sari; ilk yeşil 5; 1-4. viteste 1,2,3,5 geri gitmeden; A'da ilk sarı 5'ten 0,38-0,47 önce; 5. viteste 0", sonuc.join(' || ') + (hata.length ? ' HATA: ' + hata.join(', ') : ''), !hata.length); };

  KR.R4 = () => { const s = {}; for (const n of [0, 5, 30]) { sabit(); let say = 0; const niy = V.bot('KUSURSUZ');
      const k = V.kos(A, 0, RIVALS[0], d => { const q = niy(d); if (d.faz === 'yaris' && d.me.x >= 150 && say < n) { q.gaz = false; say++; } return q; }, { ayar: d => { d.kaliteSabit = true; } });
      s[n] = k.fis.sure; }
    const c5 = r3(s[5] - s[0]), c30 = r3(s[30] - s[0]);
    yaz('R4', '5 kare < 0,005 sn; 30 kare 0,10-0,18 sn', `temel ${s[0]}; 5 kare +${c5}; 30 kare +${c30}`, c5 < .005 && c30 >= .10 && c30 <= .18); };

  KR.R5 = () => { const sat = []; let ok = true;
    for (const [ad, car, ri] of [['A', A, 0], ['B', B, 7]]) for (const b of ['KUSURSUZ', 'DUZGUN']) { const s = {};
      for (const fps of [60, 30, 20]) { sabit(); s[fps] = V.kos(car, ri, RIVALS[ri], b, { fps, ayar: d => { d.kaliteSabit = true; } }).fis.sure; }
      const d30 = r3(s[30] - s[60]), d20 = r3(s[20] - s[60]); if (Math.abs(d30) > .03 || Math.abs(d20) > .03) ok = false; sat.push(`${ad} ${b}: 60=${s[60]} 30=${d30 >= 0 ? '+' : ''}${d30} 20=${d20 >= 0 ? '+' : ''}${d20}`); }
    yaz('R5', '30 ve 20 kare/sn: 60 kare/sn değerinden en çok 0,03 sn', sat.join('; '), ok); };

  KR.R6 = () => { sabit(); const d = kur(A, 0, RIVALS[0]); const niy = V.bot('KUSURSUZ');
    surKadar(d, niy, d => d.sari === 2); const s2 = d.sari; drgDurakla(); const faz = d.faz, sari = d.sari, durak = d.durak; const t0 = d.t;
    kare(120); const t1 = d.t; drgDevam(); const tDevam = d.t; d.gaz = true; surKadar(d, niy, d => d.faz === 'yesil'); const yesilSonra = r3(d.yesilT - tDevam);
    surKadar(d, niy, d => d.me.x >= 100); drgDurakla(); const a = [d.me.x, d.foe.x, d.t]; kare(120); const b = [d.me.x, d.foe.x, d.t];
    // devam: Space devam ettirir ama yutulur; Esc devam ettirmez
    T.tus('Escape'); T.tus('Escape', false); const escSonra = d.durak; d.cikT = -9;
    const v0 = d.vites.length; T.tus('Space'); T.tus('Space', false); kare(); const spaceDevam = !d.durak, spaceYutuldu = d.vites.length === v0;
    drgDurakla(); tik(cik(), 31); kare(5); const birDurak = drg === d && d.durak; tik(cik(), 31); kare(); const fis = V.iz.son && V.iz.son.fis;
    const ok = s2 === 2 && faz === 'sahne' && sari === 0 && durak && t0 === t1 && yesilSonra >= 2.1 && a.join() === b.join() && escSonra === true && spaceDevam && spaceYutuldu && birDurak && drg === null && fis && fis.birakti === true;
    yaz('R6', "sari 2'de durakla: sahne, sari 0; 120 kare t sabit; devamdan sonra yeşil >= 2,1 sn; 100 m'de x, foe.x, t donuk; durakken ✕ iki kez: birakti", `faz ${faz} sari ${sari}; t ${t0}->${t1}; yeşil devamdan ${yesilSonra} sn sonra; 100 m: ${a.map(r3)} -> ${b.map(r3)}; Esc devam ettirmedi: ${escSonra}; Space devam: ${spaceDevam}, yutuldu: ${spaceYutuldu}; ✕ bir kez sonra hâlâ durak: ${birDurak}; ✕ iki: drg ${drg}, birakti ${fis && fis.birakti}`, ok); };

  KR.R7 = () => { const r = {};
    sabit(); r.bos = V.kos(A, 0, RIVALS[0], 'KUSURSUZ', { ayar: d => { d.kaliteSabit = true; } }).bk;
    sabit(); let basti = false; r.gaz = V.kos(A, 0, RIVALS[0], 'KUSURSUZ', { ayar: d => { d.kaliteSabit = true; }, once: d => { if (d.faz === 'bitis' && !basti) { basti = true; T.isaret(V.dug('gaz'), 'pointerdown', undefined, undefined, 41); } } }).bk;
    T.isaret(document.body, 'pointerup', 1, 1, 41);
    sabit(); let bn = 0; r.atla = V.kos(A, 0, RIVALS[0], 'KUSURSUZ', { ayar: d => { d.kaliteSabit = true; }, once: d => { if (d.faz === 'bitis' && ++bn === 10) d.atla = true; } }).bk;
    // tuşla atlama: Space bitişin 40. karesinde basılıp bırakılır
    sabit(); let bt = 0; r.tusAtla = V.kos(A, 0, RIVALS[0], 'KUSURSUZ', { ayar: d => { d.kaliteSabit = true; }, once: (d, n, q) => { if (d.faz === 'bitis' && ++bt === 40) { T.tus('Space'); T.tus('Space', false); } } }).bk;
    yaz('R7', 'bitiş 108±2 kare; GAZ parmağı basılıyken 198±2; 10. karede atla: 30-31 (ek: 40. karede Space: ~41)', JSON.stringify(r), Math.abs(r.bos - 108) <= 2 && Math.abs(r.gaz - 198) <= 2 && (r.atla === 30 || r.atla === 31)); };

  KR.R8 = () => { sabit(); let bas = 0, durum = null; const niy = V.bot('KUSURSUZ');
    const k1 = V.kos(A, 0, RIVALS[0], d => { const q = niy(d); if (d.faz === 'yaris' && d.tGo > 1 && !bas) { tik(cik(), 51); bas = 1; } else if (bas) bas++; if (bas === 131) { durum = d.faz + (drg === d ? ' açık' : ' kapandı') + ' kur=' + cik().classList.contains('kur'); tik(cik(), 51); } return q; }, { ayar: d => { d.kaliteSabit = true; } });
    sabit(); let b2 = 0, htm = null;
    const k2 = V.kos(A, 0, RIVALS[0], d => { const q = niy(d); if (d.faz === 'yaris' && d.tGo > 1) { b2++; if (b2 === 1 || b2 === 60) tik(cik(), 52); } return q; }, { ayar: d => { d.kaliteSabit = true; } });
    htm = k2.fis ? JSON.stringify(dragFisHtml(k2.fis, k2.r)) : 'yok';
    sabit(); let b3 = 0; const k3 = V.kos(A, 0, RIVALS[0], d => { const q = niy(d); if (d.faz === 'yaris' && d.tGo > 1) { b3++; if (b3 === 1 || b3 === 20) { T.tus('Escape'); T.tus('Escape', false); } } return q; }, { ayar: d => { d.kaliteSabit = true; } });
    const ok = durum && durum.startsWith('yaris açık') && k1.fis && !k1.fis.birakti && k1.fis.sure > 0 && k2.arg && k2.arg[3] === false && k2.arg[4] === 0 && k2.fis.birakti === true && htm === '""' && V.r9(k2).cagri === 1 && k3.fis && k3.fis.birakti === true;
    yaz('R8', "✕ bir kez + 130 kare: hâlâ yarış (131. karede ikinci basış da bırakmaz); ✕ 60 kare içinde iki kez: raceSonuc(false, 0, {birakti}); dragFisHtml ''; Esc iki kez de bırakır", `130 kare sonra: ${durum}; ilk yarış sonucu sure ${k1.fis && k1.fis.sure} birakti ${k1.fis && k1.fis.birakti}; iki basış: win ${k2.arg && k2.arg[3]} sure ${k2.arg && k2.arg[4]} fis ${JSON.stringify(k2.fis)} html ${htm} çağrı ${k2.cagri}; Esc: ${k3.fis && JSON.stringify(k3.fis)}`, ok); };

  KR.R10 = () => { sabit(); const rv = duelRival(A); let kanat = null; const k = V.kos(A, -1, rv, 'KUSURSUZ', { ayar: d => { d.kaliteSabit = true; kanat = d.foe.look.spoiler; } });
    yaz('R10', 'düello (idx -1) sona kadar; Baron kanatsız', `kanat ${kanat}; sure ${k.fis.sure} win ${k.r.win} R9 ${V.r9(k).ok} idx ${k.r.idx}`, !kanat && k.fis && V.r9(k).ok && k.r.idx === -1); };

  KR.R11 = () => { const s = {};
    for (const yol of ['dogrudan', 'tus', 'dokun']) { sabit(); s[yol] = V.kos(A, 0, RIVALS[0], 'DUZGUN', { yol, ayar: d => { d.kaliteSabit = true; } }).fis.sure; }
    // GAZ parmağı (id 1) basılı; VİTES id 2 ile; gaz hep true
    sabit(); const d = kur(B, 7, RIVALS[7]); const niy = V.bot('KUSURSUZ'); const gz = V.dug('gaz'), vt = V.dug('vites');
    T.isaret(gz, 'pointerdown', undefined, undefined, 1); let gazHep = true, n = 0, kayma = null;
    while (drg === d && d.faz !== 'bitis' && n < 3000) { const q = niy(d); if (q.vites) { T.isaret(vt, 'pointerdown', undefined, undefined, 2); T.isaret(vt, 'pointerup', undefined, undefined, 2); }
      if (n === 200) { const r = gz.getBoundingClientRect(); T.isaret(gz, 'pointermove', r.left - 80, r.top - 80, 1); T.isaret(gz, 'pointerleave', r.left - 80, r.top - 80, 1); T.isaret(gz, 'pointerout', r.left - 80, r.top - 80, 1); kayma = d.gaz; }
      kare(); n++; if (d.faz === 'yaris' && !d.gaz) gazHep = false; }
    const vit = d.vites.join(''); T.isaret(gz, 'pointerup', undefined, undefined, 1); const sonra = d.gaz;
    // tekrar eden tuş yok sayılır
    let tekrar = null; if (drg === d) { d.birak = true; kare(); }
    sabit(); const d2 = kur(A, 0, RIVALS[0]); surKadar(d2, niy, d => d.faz === 'yaris' && d.tGo > .6 && d.me.g === 0);
    const v0 = d2.vites.length; document.body.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', key: ' ', repeat: true, bubbles: true, cancelable: true })); kare(2); tekrar = d2.vites.length === v0;
    T.tus('Space', false); d2.birak = true; kare();
    const ok = Math.abs(s.tus - s.dogrudan) <= .02 && Math.abs(s.dokun - s.dogrudan) <= .02 && gazHep && kayma === true && vit.length === 4 && sonra === false && tekrar;
    yaz('R11', 'tuşla DUZGUN 0,02 içinde; GAZ id1 basılıyken VİTES id2 vites atar, gaz hep true; pointermove/leave bırakmaz, pointerup bırakır; e.repeat yok sayılır', `doğrudan ${s.dogrudan} tuş ${s.tus} dokunma ${s.dokun}; gaz hep true ${gazHep}; kaydırınca gaz ${kayma}; vitesler ${vit}; pointerup sonrası gaz ${sonra}; repeat yok sayıldı ${tekrar}`, ok); };

  KR.R12 = () => { const sat = []; let ok = true;
    const P = CanvasRenderingContext2D.prototype, say = { rad: 0, lin: 0, tuval: 0, golge: 0 }, r0 = P.createRadialGradient, l0 = P.createLinearGradient, c0 = document.createElement, sb = Object.getOwnPropertyDescriptor(P, 'shadowBlur');
    const tak = () => { P.createRadialGradient = function () { say.rad++; return r0.apply(this, arguments); }; P.createLinearGradient = function () { say.lin++; return l0.apply(this, arguments); };
      document.createElement = function (t) { if (String(t).toLowerCase() === 'canvas') say.tuval++; return c0.apply(this, arguments); };
      Object.defineProperty(P, 'shadowBlur', { configurable: true, get: sb.get, set(v) { say.golge++; sb.set.call(this, v); } }); };
    const sok = () => { P.createRadialGradient = r0; P.createLinearGradient = l0; delete document.createElement; Object.defineProperty(P, 'shadowBlur', sb); };
    for (const [ad, car, ri, b] of [['A', A, 0, 'KUSURSUZ'], ['B', B, 7, 'KUSURSUZ'], ['B', B, 7, 'KOKLE']]) { sabit(); Object.keys(say).forEach(k => { say[k] = 0; }); let takili = false, cizHata = null;
      try { V.kos(car, ri, RIVALS[ri], b, { ayar: d => { d.kaliteSabit = true; }, once: (d, n) => { if (n === 2 && !takili) { tak(); takili = true; } }, sonra: d => { cizHata = d.cizHata; } }); } finally { if (takili) sok(); }
      if (say.rad + say.lin + say.tuval + say.golge) ok = false; sat.push(`${ad} ${b}: ${JSON.stringify(say)} cizHata ${cizHata}`); if (cizHata) ok = false; }
    // elle kalite 1 ve 0: sonuç aynı, hata yok
    const kq = {}; for (const q of [2, 1, 0]) { sabit(); let ch = null; const k = V.kos(B, 7, RIVALS[7], 'KUSURSUZ', { ayar: d => { d.kaliteSabit = true; d.kalite = q; }, sonra: d => { ch = d.cizHata; } }); kq[q] = `${k.fis.sure}/${k.r.win}/${ch}`; }
    if (!(kq[1] === kq[2] && kq[0] === kq[2] && kq[2].endsWith('false'))) ok = false; sat.push('kalite 2/1/0: ' + JSON.stringify(kq));
    // kaliteSabit: 35 kare 33 ms -> değişmez
    const kal = (sabitMi, cizMs) => { sabit(); const d = kur(A, 0, RIVALS[0]); d.kaliteSabit = sabitMi; let ek = 0; const pn = performance.now, ciz0 = window.drgCiz;
      if (cizMs !== null) { performance.now = function () { return pn.call(performance) + ek; }; window.drgCiz = function (x) { ek += cizMs; return ciz0(x); }; }
      try { kare(5); const k0 = d.kalite; kare(35, 33); const k1 = d.kalite; kare(40, 33); const k2 = d.kalite; return `${k0}->${k1}->${k2}`; } finally { performance.now = pn; window.drgCiz = ciz0; if (drg === d) { d.birak = true; kare(); } } };
    const g = { sabit: kal(true, 12), gercekCiz: kal(false, null), ucuz30: kal(false, 3), pahali30: kal(false, 9) };
    if (g.sabit !== '2->2->2' || g.ucuz30 !== '2->2->2' || !g.pahali30.startsWith('2->1')) ok = false;
    sat.push('yönetici (kare5->+35x33ms->+40x33ms): ' + JSON.stringify(g));
    yaz('R12', "3. kareden sona gradyan/tuval/shadowBlur 0; elle kalite 1 ve 0 sonucu değiştirmez; kaliteSabit=true 35x33 ms kaliteyi değiştirmez (ek: ucuz çizimle 30 kare/sn düşürmez, pahalı çizimle bir kademe düşürür)", sat.join('; '), ok); };

  KR.R13 = () => { sabit(); const t0 = V.kos(A, 0, RIVALS[0], 'KUSURSUZ', { ayar: d => { d.kaliteSabit = true; } }).fis.sure; let gozlem = {};
    sabit(); let yapildi = false; const k = V.kos(A, 0, RIVALS[0], 'KUSURSUZ', { ayar: d => { d.kaliteSabit = true; }, once: (d, n, q) => {
      if (!yapildi && d.faz === 'yaris' && d.me.x > 60) { yapildi = true; const no0 = d.dz.no;
        dispatchEvent(new Event('yan')); dispatchEvent(new Event('resize')); kare(); gozlem.yanDurak = d.durak; gozlem.duzenNo = d.dz.no - no0;
        dispatchEvent(new Event('blur')); gozlem.blurGaz = d.gaz; gozlem.blurDurak = d.durak; } } });
    // dokunmatik GAZ basılıyken blur: gaz bırakılır, yarış durmaz
    sabit(); const d = kur(A, 0, RIVALS[0]); const gz = V.dug('gaz'); T.isaret(gz, 'pointerdown', undefined, undefined, 7); kare(3); const g1 = d.gaz;
    dispatchEvent(new Event('blur')); kare(3); const g2 = d.gaz, dur2 = d.durak, bas2 = d.basili; T.isaret(gz, 'pointerup', undefined, undefined, 7);
    // pagehide ve görünmezlik duraklatır
    dispatchEvent(new Event('pagehide')); const ph = d.durak; drgDevam(); kare();
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden; const vh = d.durak; drgDevam(); kare();
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden; const vg = d.durak;
    // kapalı panel: dragBaslat closePanel çağırır
    d.birak = true; kare(); openPanel('Deneme', '<p>x</p>', 'small'); const acik = !$('modal').hidden; const d3 = kur(A, 0, RIVALS[0]); const kapandi = $('modal').hidden; d3.birak = true; kare();
    const hd = 'hd' in A || 'hd' in B;
    const ok = k.fis.sure === t0 && gozlem.yanDurak === false && gozlem.duzenNo === 0 && gozlem.blurGaz === false && gozlem.blurDurak === false && g1 && !g2 && !dur2 && bas2 === 0 && ph && vh && !vg && acik && kapandi && !hd;
    yaz('R13', "yan/resize yarışı durdurmaz, sonucu değiştirmez, ölçü aynıysa düzen kurulmaz; blur GAZ'ı bırakır, durdurmaz; pagehide ve gizlenme durdurur; görünür olunca durmaz; dragBaslat açık paneli kapatır; look.hd yok", `temel ${t0} / olaylı ${k.fis.sure}; ${JSON.stringify(gozlem)}; dokunmatik gaz ${g1}->${g2} durak ${dur2} basili ${bas2}; pagehide ${ph}; hidden ${vh}; visible ${vg}; panel ${acik}->${!kapandi}; hd ${hd}`, ok); };

  for (const ad of Object.keys(KR)) { if (sec.length && !sec.includes(ad)) continue; try { KR[ad](); } catch (e) { yaz(ad, 'hatasız', 'İSTİSNA ' + String(e && e.stack || e).slice(0, 400), false); try { if (drg) { drg.birak = true; kare(); } } catch (x) { /* */ } } }
  V.rastgele(); out.kalan = kalan; out.drg = drg === null ? 'null' : 'DOLU'; out.katman = !!document.getElementById('drg');
  T.bitir(out);
})().catch(e => T.bitir({ hata: String(e && e.stack || e) }));
