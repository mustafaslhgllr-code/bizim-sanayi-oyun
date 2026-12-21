// d-botlar: bölüm 9'un yedi botu, A ve B arabasında, gerçek dragBaslat + dragKare. -Ek "kip=tek&tohum=3" ya da "kip=oran&n=60"
(async () => {
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/model3d/cikti/drag/d-ortak.js?' + Date.now(); s.onload = ok; s.onerror = no; document.body.appendChild(s); });
  const V = DV, Q = T.q, kip = Q.get('kip') || 'tek', out = { kip }, kalan = []; T.rafDurdur();
  const KAB = {
    A: {
      KUSURSUZ: { sure: [15.38, 15.48], tepki: [0, .02], kalkis: ['super'], vites: 'MMMM', t100: [7.35, 7.55] },
      DUZGUN: { sure: [15.45, 15.57], tepki: [.29, .33], kalkis: ['super', 'iyi'], vites: 'MMMM' },
      KOKLE: { sure: [16.02, 16.22], kalkis: ['hafifPatinaj'], kalkisDev: [.95, 2], vites: 'GGGG', ip: 8 },
      BOGUK: { sure: [17.10, 17.40], kalkis: ['boguldu'], kalkisDev: [0, .16], vites: 'İİİİ', kayip: [.40, .47], ip: 7 },
      ERKEN: { sure: [15.45, 15.57], erken: true, tepki: [.70, .71] },
      UYKUCU: { sure: [0, 0], uyudu: true, tepki: [2.50, 2.51], vites: '', limitor: [8, 99], ip: 1, yesilden: [20, 22] },
      BOS: { sure: [0, 0], uyudu: true, kalkis: ['boguldu'], x: [0, .999], ip: 1, n: [1750, 1900] },
    },
    B: {
      KUSURSUZ: { sure: [8.98, 9.08], nitroM: [10, 20] },
      DUZGUN: { sure: [9.03, 9.14] },
      KOKLE: { sure: [9.70, 9.92], kalkis: ['patinaj'], kayip: [.30, .39] },
      BOGUK: { sure: [10.55, 10.82], nitroM: [0, 0] },
      ERKEN: { sure: [9.03, 9.14], tepki: [.70, .71] },
      UYKUCU: { sure: [0, 0] },
      BOS: { sure: [0, 0] },
    },
  };
  const car = { A: V.A(), B: V.B() }, rk = { A: 0, B: 7 };
  if (kip === 'tek') {
    V.rastgele(V.tohum(+(Q.get('tohum') || 1)));
    for (const a of ['A', 'B']) { out[a] = { ideal: V.r2(runStats(carRunner(V.tazele(car[a]))).t) };
      for (const b of Object.keys(V.BOT)) {
        const k = V.kos(car[a], rk[a], RIVALS[rk[a]], b, { ayar: d => { d.kaliteSabit = true; } }), f = k.fis || {}, sat = [];
        const bak = (ad, v, bek, ok) => { sat.push(`${ok ? 'OK' : 'KALDI'} ${ad}=${v} [${bek}]`); if (!ok) kalan.push(`${a} ${b} ${ad}=${v} [${bek}]`); };
        for (const [ad, bek] of Object.entries(KAB[a][b])) {
          if (ad === 'kalkis') bak(ad, f.kalkis, bek.join('|'), bek.includes(f.kalkis));
          else if (ad === 'vites') bak(ad, (f.vites || []).join('') || '-', bek || '-', (f.vites || []).join('') === bek);
          else if (ad === 'ip') bak(ad, V.ipNo(f.ipucu), bek, V.ipNo(f.ipucu) === bek);
          else if (ad === 'erken' || ad === 'uyudu') bak(ad, f[ad], bek, f[ad] === bek);
          else if (ad === 'x') bak(ad, V.r3(k.d.me.x), bek.join('..'), V.ara(k.d.me.x, bek[0], bek[1]));
          else if (ad === 'n' || ad === 'yesilden') bak(ad, k[ad], bek.join('..'), V.ara(k[ad], bek[0], bek[1]));
          else bak(ad, f[ad], bek.join('..'), V.ara(f[ad], bek[0], bek[1]));
        }
        const r9 = V.r9(k); bak('R9', JSON.stringify(r9), 'ok', r9.ok);
        out[a][b] = { sat: sat.join(' ; '), fis: `sure ${f.sure} tepki ${f.tepki} ${f.kalkis}@${f.kalkisDev} vites ${(f.vites || []).join('')} t100 ${f.t100} kayip ${f.kayip} lim ${f.limitor} gazsiz ${f.gazsiz} nitroM ${f.nitroM} fark ${f.fark} farkM ${f.farkM} ip ${V.ipNo(f.ipucu)} win ${k.r && k.r.win} n ${k.n} bitis ${k.bk}` };
      }
    }
  } else {
    V.rastgele(); const n = +(Q.get('n') || 60); out.oran = {};
    for (const [a, b, lo, hi] of [['A', 'KUSURSUZ', 95, 100], ['A', 'DUZGUN', 90, 100], ['A', 'KOKLE', 0, 30], ['A', 'ERKEN', 45, 85], ['B', 'DUZGUN', 95, 100]]) {
      let w = 0, bir = 0; const s = [];
      for (let i = 0; i < n; i++) { const k = V.kos(car[a], rk[a], RIVALS[rk[a]], b, { ciz: false }); if (k.r && k.r.win) w++; if (V.r9(k).ok) bir++; s.push(k.fis.sure); }
      const y = Math.round(w / n * 1000) / 10, ok = y >= lo && y <= hi && bir === n; s.sort((x, z) => x - z);
      out.oran[a + ' ' + b] = `${ok ? 'OK' : 'KALDI'} %${y} [${lo}..${hi}] R9 ${bir}/${n} sure ${s[0]}..${s[s.length - 1]}`; if (!ok) kalan.push(out.oran[a + ' ' + b]);
    }
  }
  V.rastgele(); out.kalan = kalan; out.drg = drg === null ? 'null' : 'DOLU';
  T.bitir(out);
})().catch(e => T.bitir({ hata: String(e && e.stack || e) }));
