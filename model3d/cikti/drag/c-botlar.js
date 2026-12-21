// c-botlar: TASARIM.md bölüm 9'daki yedi kabul botu, GERÇEK oyunda (dragBaslat + dragKare), A ve B arabasıyla.
// Çalıştırma: oyun-test.ps1 -Senaryo /model3d/cikti/drag/c-botlar.js -Ad drag-c-botlar [-Ek "..."]
//   kip=tek (varsayılan): 14 koşu, çizim açık, her ölçü aralığıyla birlikte.   araba=A|B, bot=KUSURSUZ|... ile daraltılır.   tohum=7: rastgelelik tohumu
//   kip=oran: kazanma oranları (60'ar yarış, çizim kapalı; rakip rastgele).    n=60: yarış sayısı
(async () => {
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/model3d/cikti/drag/c-ortak.js?' + Date.now(); s.onload = ok; s.onerror = () => no(new Error('c-ortak yüklenemedi')); document.body.appendChild(s); });
  const C = CDRG, Q = T.q, kip = Q.get('kip') || 'tek', out = { kip }; T.rafDurdur();
  const araba = { A: C.A(), B: C.B() }, rakip = { A: 0, B: 7 }, kalan = [];
  C.rastgele('t', +(Q.get('tohum') || 7));
  if (kip === 'tek') {
    for (const ad of ['A', 'B']) { if (Q.get('araba') && Q.get('araba') !== ad) continue; out[ad] = { ideal: C.r2(runStats(carRunner(C.tazele(araba[ad]))).t) };
      for (const bn of Object.keys(C.KB)) { if (Q.get('bot') && Q.get('bot') !== bn) continue;
        const k = C.kos(araba[ad], rakip[ad], RIVALS[rakip[ad]], C.KB[bn], { ayar: d => { d.kaliteSabit = true; } }), den = C.denetle(k, C.KABUL[ad][bn]);
        out[ad][bn] = { ozet: C.ozet(k), denetim: den, olay: (k.d.olayIz || []).join(' ') }; den.filter(s => s.startsWith('KALDI')).forEach(s => kalan.push(`${ad} ${bn}: ${s}`)); } }
  } else if (kip === 'oran') {
    const n = +(Q.get('n') || 60); out.oran = {};
    for (const [ad, bn, lo, hi] of C.ORAN) { if (Q.get('araba') && Q.get('araba') !== ad) continue; if (Q.get('bot') && Q.get('bot') !== bn) continue;
      let w = 0, tek = 0; const sure = [], fark = [];
      for (let i = 0; i < n; i++) { const k = C.kos(araba[ad], rakip[ad], RIVALS[rakip[ad]], C.KB[bn], { cizme: true }); if (k.r && k.r.win) w++; if (k.cagri === 1 && k.temiz) tek++; if (k.fis && k.fis.sure) { sure.push(k.fis.sure); fark.push(k.fis.fark); } }
      const yuzde = Math.round(w / n * 1000) / 10, ok = yuzde >= lo && yuzde <= hi, s = sure.slice().sort((a, b) => a - b), f = fark.slice().sort((a, b) => a - b);
      out.oran[`${ad} ${bn}`] = `${ok ? 'OK ' : 'KALDI '}kazanma %${yuzde} (${lo}..${hi}) | ${n} yarış, raceSonuc tam bir kez ve temiz: ${tek} | sure ${s[0]} .. ${s[s.length - 1]} | fark ${f[0]} .. ${f[f.length - 1]}`;
      if (!ok || tek !== n) kalan.push(`${ad} ${bn}: ${out.oran[`${ad} ${bn}`]}`); }
  }
  C.rastgele(); out.kalan = kalan; out.drg = drg === null ? 'null' : 'DOLU'; out.katman = !!document.getElementById('drg');
  T.bitir(out);
})().catch(e => T.bitir({ hata: String(e && e.stack || e) }));
