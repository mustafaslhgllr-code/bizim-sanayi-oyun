// c-dene: geçici deneme senaryosu (çekirdek mühendis)
(async () => {
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/model3d/cikti/drag/c-ortak.js?' + Date.now(); s.onload = ok; s.onerror = () => no(new Error('c-ortak yüklenemedi')); document.body.appendChild(s); });
  const C = CDRG, out = []; T.rafDurdur();
  const B = C.B();
  for (const [tohum, cizme] of [[7, false], [7, true], [8, false], [8, true], [9, true], [10, true], [11, false]]) {
    C.rastgele('t', tohum);
    const iz = []; let g0 = -1;
    const k = C.kos(B, 7, RIVALS[7], C.KB.DUZGUN, { cizme, sonra: (d, n) => { if (d.me.go && d.me.g !== g0) { g0 = d.me.g; iz.push(`g${g0 + 1}@t${d.me.time.toFixed(4)} x${d.me.x.toFixed(2)}`); } } });
    out.push(`tohum ${tohum} cizme ${cizme}: sure ${k.fis.sure} tepki ${k.fis.tepki} kalkisDev ${k.fis.kalkisDev} nitroM ${k.d.nitroM.toFixed(3)} sariT ${k.d.sariT.toFixed(4)} yesilT ${k.d.yesilT.toFixed(4)} | ${iz.join(' ')}`);
  }
  C.rastgele();
  T.bitir(out);
})().catch(e => T.bitir({ hata: String(e && e.stack || e) }));
