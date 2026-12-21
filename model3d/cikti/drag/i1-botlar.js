// i1-botlar: TASARIM 9 botlari, bagimsiz surucu. -Ek "kip=tek" ya da "kip=oran&n=60"
(async () => {
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/model3d/cikti/drag/i1-ortak.js?' + Date.now(); s.onload = ok; s.onerror = no; document.body.appendChild(s); });
  const I = I1, q = T.q, kip = q.get('kip') || 'tek', out = { kip }, kac = []; T.rafDurdur();
  const AR = { A: [I.A, 0], B: [I.B, 7] };
  const tip = t => ['Yeşil yandı', 'Hiç vites', 'Erken kalkıp', 'Yeşilde ', 'Kalkışta teker', 'Kalkışta motor', 'Vitesi erken', 'Vitese geç', 'Yolda gazı', 'NİTRO', 'Temiz sürdün', 'Yarışı yarıda'].findIndex(b => String(t).startsWith(b)) + 1;
  const ara = (v, a, b) => typeof v === 'number' && v >= a && v <= b;
  const K = {
    A: {
      KUSURSUZ: f => [ara(f.sure, 15.38, 15.48), f.tepki <= .02, f.kalkis === 'super', f.vites.join('') === 'MMMM', ara(f.t100, 7.35, 7.55)],
      DUZGUN: f => [ara(f.sure, 15.45, 15.57), ara(f.tepki, .29, .33), ['super', 'iyi'].includes(f.kalkis), f.vites.join('') === 'MMMM'],
      KOKLE: f => [ara(f.sure, 16.02, 16.22), f.kalkis === 'hafifPatinaj', f.kalkisDev >= .95, f.vites.join('') === 'GGGG', tip(f.ipucu) === 8],
      BOGUK: f => [ara(f.sure, 17.10, 17.40), f.kalkis === 'boguldu', f.kalkisDev <= .16, f.vites.join('') === 'İİİİ', ara(f.kayip, .40, .47), tip(f.ipucu) === 7],
      ERKEN: f => [ara(f.sure, 15.45, 15.57), f.erken === true, ara(f.tepki, .70, .71)],
      UYKUCU: (f, k) => [f.sure === 0, f.uyudu === true, ara(f.tepki, 2.5, 2.51), f.vites.length === 0, f.limitor >= 8, tip(f.ipucu) === 1, ara(k.yS, 20, 22)],
      BOS: (f, k) => [f.sure === 0, f.uyudu === true, f.kalkis === 'boguldu', k.d.me.x < 1, tip(f.ipucu) === 1, ara(k.n, 1750, 1900)],
    },
    B: {
      KUSURSUZ: f => [ara(f.sure, 8.98, 9.08), ara(f.nitroM, 10, 20)],
      DUZGUN: f => [ara(f.sure, 9.03, 9.14)],
      KOKLE: f => [ara(f.sure, 9.70, 9.92), f.kalkis === 'patinaj', ara(f.kayip, .30, .39)],
      BOGUK: f => [ara(f.sure, 10.55, 10.82), f.nitroM === 0],
      ERKEN: f => [ara(f.sure, 9.03, 9.14), ara(f.tepki, .70, .71)],
      UYKUCU: f => [f.sure === 0], BOS: f => [f.sure === 0],
    },
  };
  if (kip === 'tek') {
    I.rastgele(I.tohum(+(q.get('tohum') || 3)));
    for (const a of ['A', 'B']) { if (q.get('araba') && q.get('araba') !== a) continue; out[a] = { ideal: runStats(carRunner(AR[a][0]())).t };
      for (const b of Object.keys(K[a])) {
        const k = I.kos(AR[a][0](), AR[a][1], RIVALS[AR[a][1]], b, { ayar: d => { d.kaliteSabit = true; } }), f = k.fis || {};
        const ok = K[a][b](f, k), json = JSON.stringify(f) === JSON.stringify(JSON.parse(JSON.stringify(f)));
        const tum = ok.every(x => x) && k.cagri === 1 && k.olay === 1 && k.temiz && k.tam && I.r3(k.arg[4]) === f.sure;
        out[a][b] = `${tum ? 'OK' : 'KALDI'} [${ok.map(x => x ? 1 : 0).join('')}] sure ${f.sure} tepki ${f.tepki} kalkis ${f.kalkis}@${f.kalkisDev} vites ${(f.vites || []).join('')} t100 ${f.t100} kayip ${f.kayip} lim ${f.limitor} gazsiz ${f.gazsiz} nitroM ${f.nitroM} tip ${tip(f.ipucu)} win ${k.r && k.r.win} fark ${f.fark} farkM ${f.farkM} | kare ${k.n} bitis ${k.bk} yS ${I.r3(k.yS)} x ${I.r3(k.d.me.x)} cagri ${k.cagri} olay ${k.olay} temiz ${k.temiz} tam ${k.tam} json ${json}`;
        if (!tum) kac.push(a + ' ' + b);
      } }
  } else {
    const n = +(q.get('n') || 60); I.rastgele(q.get('tohum') ? I.tohum(+q.get('tohum')) : null);
    for (const [a, b, lo, hi] of [['A', 'KUSURSUZ', 95, 100], ['A', 'DUZGUN', 90, 100], ['A', 'KOKLE', 0, 30], ['A', 'ERKEN', 45, 85], ['B', 'DUZGUN', 95, 100]]) { if (q.get('araba') && q.get('araba') !== a) continue;
      let w = 0, bad = 0;
      for (let i = 0; i < n; i++) { const k = I.kos(AR[a][0](), AR[a][1], RIVALS[AR[a][1]], b, { ciz: false }); if (k.r && k.r.win) w++; if (k.cagri !== 1 || !k.temiz) bad++; }
      const y = Math.round(w / n * 1000) / 10; out[a + ' ' + b] = `${y >= lo && y <= hi && !bad ? 'OK' : 'KALDI'} %${y} (${lo}-${hi}) bad ${bad}`; if (!(y >= lo && y <= hi)) kac.push(a + ' ' + b);
    }
  }
  I.rastgele(); out.kaldi = kac; out.drg = drg; T.bitir(out);
})().catch(e => T.bitir({ hata: String(e && e.stack || e) }));
