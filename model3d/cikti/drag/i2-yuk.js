// i2-yuk: başarım yükü (inceleme). Sanal saatte performance.now donduğu için süre dışarıdan (süreç süresi) ölçülür:
// aynı sayıda kare bir kez çizimle (ciz=1), bir kez çizimsiz (ciz=0) koşulur; farkın kare sayısına bölümü kare başına çizim maliyetidir.
// -Ek "n=1500&ciz=1&flush=1&araba=B"
(async () => {
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/model3d/cikti/drag/c-ortak.js?' + Date.now(); s.onload = ok; s.onerror = () => no(new Error('c-ortak yüklenemedi')); document.body.appendChild(s); });
  const C = CDRG, Q = T.q; T.rafDurdur();
  const N = +(Q.get('n') || 1500), ciz = Q.get('ciz') !== '0', flush = Q.get('flush') === '1', ad = Q.get('araba') || 'B';
  C.rastgele('t', 7);
  let top = 0, yaris = 0;
  // çizimsiz kipte katman bir kez kurulsun diye (iki kip aynı kurulumu ödesin) ilk karede bir kez çizilir
  while (top < N) {
    const car = ad === 'A' ? C.A() : C.B();
    const k = C.kos(car, ad === 'A' ? 0 : 7, RIVALS[ad === 'A' ? 0 : 7], C.KB.KUSURSUZ, { cizme: !ciz, ayar: d => { d.kaliteSabit = true; if (!ciz && !DRG_KAT) { d.katman = drgKatman(d); } },
      sonra: (d, n) => { top++; if (flush && drg === d) d.g.getImageData(0, 0, 1, 1); } });
    yaris++; if (!k.temiz) break;
  }
  T.bitir({ top, yaris, ciz, flush, boyut: innerWidth + 'x' + innerHeight });
})().catch(e => T.bitir({ hata: String(e && e.stack || e) }));
