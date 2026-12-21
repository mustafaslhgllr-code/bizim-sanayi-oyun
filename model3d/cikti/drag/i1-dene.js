// i1-dene: tohumlara gore bot suresi dagilimi ve vites ayrintisi. -Ek "bot=ERKEN&araba=B&n=20"
(async () => {
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/model3d/cikti/drag/i1-ortak.js?' + Date.now(); s.onload = ok; s.onerror = no; document.body.appendChild(s); });
  const I = I1, q = T.q, out = {}; T.rafDurdur();
  const bots = (q.get('bot') || 'ERKEN,DUZGUN,KUSURSUZ').split(','), ar = q.get('araba') || 'B', n = +(q.get('n') || 20);
  const car = ar === 'A' ? I.A : I.B, idx = ar === 'A' ? 0 : 7;
  for (const b of bots) { const s = []; let det = null;
    for (let i = 1; i <= n; i++) { I.rastgele(I.tohum(i)); const log = [];
      const k = I.kos(car(), idx, RIVALS[idx], b, { ciz: false, sonra: (d, m) => { if (d.olay.length) {} } , kanca: (d, m, qq) => { if (qq.vites && d.faz === 'yaris') log.push(`g${d.me.g + 1}@${rpmOf(d.me).toFixed(3)} t${d.me.time.toFixed(3)}`); } });
      s.push(k.fis.sure); if (i <= 3) out[b + i] = `sure ${k.fis.sure} tepki ${k.fis.tepki} kal ${k.fis.kalkis}@${k.fis.kalkisDev} v ${k.fis.vites.join('')} nitroM ${k.fis.nitroM} t100 ${k.fis.t100} | ${log.join(' ')}`; }
    s.sort((a, c) => a - c); out[b] = `min ${s[0]} med ${s[n >> 1]} max ${s[n - 1]} | ${s.join(' ')}`; }
  I.rastgele(); T.bitir(out);
})().catch(e => T.bitir({ hata: String(e && e.stack || e) }));
