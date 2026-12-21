// i2-perf: inceleme (telefon / girdi / başarım merceği). Oyun dosyası DEĞİL.
// Bütün bir yarış boyunca kare başına gradyan, tuval, shadowBlur sayar; T.kare'nin gerçek süresini ölçer (performance.now ve Date.now);
// isteğe bağlı olarak her karede tuvali boşaltır (getImageData 1x1: bekleyen çizimi zorla piksele dök) ve o süreyi ayrıca ölçer.
// -Ek "araba=A|B&bot=KUSURSUZ&flush=1&kalite=2"
(async () => {
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/model3d/cikti/drag/c-ortak.js?' + Date.now(); s.onload = ok; s.onerror = () => no(new Error('c-ortak yüklenemedi')); document.body.appendChild(s); });
  const C = CDRG, Q = T.q, out = {}; T.rafDurdur();
  const ad = Q.get('araba') || 'B', car = ad === 'A' ? C.A() : C.B(), rv = RIVALS[ad === 'A' ? 0 : 7], bot = Q.get('bot') || 'KUSURSUZ', flush = Q.get('flush') === '1', kal = Q.get('kalite');
  C.rastgele('t', 7);
  // 1. katman kurulumu: ilk karenin süresi (DRG_KAT boşken) ve önbelleğin bellek boyu
  DRG_KAT = null;
  const say = C.sayacTak(); const P = performance, kareMs = [], cizMs = [], flushMs = [], frameCnt = [], maxD = { duman: 0, kiv: 0, olayIz: 0 };
  const ciz0 = drgCiz; let cizSure = 0; window.drgCiz = function (d) { const a = P.now(); ciz0(d); cizSure = P.now() - a; };
  let ilkKare = null, dNow0 = Date.now();
  const k = C.kos(car, ad === 'A' ? 0 : 7, rv, C.KB[bot], {
    ayar: d => { d.kaliteSabit = true; if (kal !== null) d.kalite = +kal; },
    kanca: (d, n) => { say.sifirla(); d.__a = P.now(); },
    sonra: (d, n) => { const dt = P.now() - d.__a; if (n === 1) ilkKare = dt; else { kareMs.push(dt); cizMs.push(cizSure); }
      if (flush && drg === d) { const a = P.now(); d.g.getImageData(0, 0, 1, 1); flushMs.push(P.now() - a); }
      const s = say.kopya(); if (n >= 3) frameCnt.push(s.rad + s.lin + s.tuval + s.golge + s.filtre + s.konik);
      if (n >= 3 && (s.rad + s.lin + s.tuval + s.golge + s.filtre + s.konik) > 0 && !out.ilkSayac) out.ilkSayac = { n, faz: d.faz, s };
      if (d.gz) { maxD.duman = Math.max(maxD.duman, d.gz.duman.length); maxD.kiv = Math.max(maxD.kiv, d.gz.kiv.length); } maxD.olayIz = Math.max(maxD.olayIz, (d.olayIz || []).length); } });
  window.drgCiz = ciz0; say.sok();
  const st = a => { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y), m = a.reduce((x, y) => x + y, 0) / a.length; return { n: a.length, ort: +m.toFixed(3), p50: +s[a.length >> 1].toFixed(3), p95: +s[Math.floor(a.length * .95)].toFixed(3), max: +s[a.length - 1].toFixed(3) }; };
  out.boyut = innerWidth + 'x' + innerHeight + ' dpr ' + devicePixelRatio;
  out.sonuc = C.ozet(k);
  out.ilkKareMs = ilkKare && +ilkKare.toFixed(1);
  out.kareMs = st(kareMs); out.cizMs = st(cizMs); out.flushMs = st(flushMs);
  out.sayacToplam = frameCnt.reduce((a, b) => a + b, 0); out.sayacKare = frameCnt.length;
  out.maks = maxD; out.wallMs = Date.now() - dNow0;
  // önbelleğin bellek boyu (bayt, 4 bayt/piksel)
  if (DRG_KAT) { let px = 0, n = 0; const gez = o => { for (const v of Object.values(o)) { if (v instanceof HTMLCanvasElement) { px += v.width * v.height; n++; } else if (v && typeof v === 'object' && !Array.isArray(v)) gez(v); } }; gez(DRG_KAT); out.katman = { tuval: n, MB: +(px * 4 / 1048576).toFixed(1) }; }
  // 2. katman yeniden kurma süresi (düzen değişince bir karede olur)
  { const a = P.now(); const sahte = { dz: Object.assign({}, k.d.dz, { anahtar: 'x' + Math.random() }) }; DRG_KAT = null; drgKatman(sahte); out.katmanKurMs = +(P.now() - a).toFixed(1); }
  T.bitir(out);
})().catch(e => T.bitir({ hata: String(e && e.stack || e) }));
