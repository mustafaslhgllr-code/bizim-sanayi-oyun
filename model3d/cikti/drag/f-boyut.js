// f-boyut (düzeltici): yarışın ortasında gerçek boy değişimi. Dünya katmanları (DRG_KAT) aynı kalmalı, sadece ekran parçaları yeniden kurulmalı;
// boy değişiminden sonraki ilk karenin süresi ölçülür (eskiden ~0,5-0,9 sn). Ayrıca: sol yüzlerin üstü teker çizgisinin (Yn) 4s üstünden yukarı çıkmamalı;
// bitişte üst şeritteki süre donmalı (sureG). Oyun dosyası DEĞİL.
(async () => {
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/model3d/cikti/drag/c-ortak.js?' + Date.now(); s.onload = ok; s.onerror = () => no(new Error('c-ortak yüklenemedi')); document.body.appendChild(s); });
  const C = CDRG, Q = T.q, out = {}, P = performance; T.rafDurdur(); C.rastgele('t', 3);
  const yuzR = (d, k) => { const b = d.btn[k]; if (!b || !b.offsetWidth) return null; const i = b.querySelector('i'); let x = 0, y = 0, n = i; while (n && n !== d.el) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { y: Math.round(y), h: i.offsetHeight }; };
  const geo = d => { const v = yuzR(d, 'vites'), n = yuzR(d, 'nitro'), z = d.dz; return { boy: z.W + 'x' + z.H, k: +z.k.toFixed(3), s: +z.s.toFixed(3), Yn: +z.Yn.toFixed(1), vites: v, nitro: n, vitesUstYnFark: v ? +(z.Yn - v.y).toFixed(1) : null, nitroUstYnFark: n ? +(z.Yn - n.y).toFixed(1) : null, izin: +(4 * z.s).toFixed(1) }; };
  // 1. boy değişimi
  const fr = parent.document.querySelector('iframe'), w0 = fr.style.width, h0 = fr.style.height;
  const d = C.basla(C.B(), 7, RIVALS[7], { ayar: q => { q.kaliteSabit = true; } }), niyet = C.niyetYap(C.KB.KUSURSUZ), yaz = C.UYGULA.dogrudan();
  let n = 0; while (drg === d && !(d.me.x > 40) && n++ < 5000) { yaz(d, niyet(d)); T.kare(dragKare, 1); }
  out.basGeo = geo(d); const adim = [];
  const liste = Q.get('liste') ? Q.get('liste').split(',').map(a => a.split('x').map(Number)) : [[667, 375], [375, 812], [812, 375], [760, 375]];
  for (const [w, h] of liste) {
    const K0 = DRG_KAT, e0 = K0 && K0.ekran; fr.style.width = w + 'px'; fr.style.height = h + 'px'; void fr.offsetWidth; await T.bekle(40); dispatchEvent(new Event('resize')); await T.bekle(300);
    yaz(d, niyet(d)); const a = P.now(); T.kare(dragKare, 1); const ms = P.now() - a; d.g.getImageData(0, 0, 1, 1); const ms2 = P.now() - a;
    yaz(d, niyet(d)); const b = P.now(); T.kare(dragKare, 1); d.g.getImageData(0, 0, 1, 1); const ms3 = P.now() - b;
    adim.push({ cerceve: w + 'x' + h, oyun: innerWidth + 'x' + innerHeight, faz: d.faz, durak: d.durak, dunyaAyni: DRG_KAT === K0, q: [K0 && +K0.q.toFixed(2), +d.dz.q.toFixed(2)], ekranYeni: DRG_KAT.ekran !== e0, ilkKareMs: +ms.toFixed(1), ilkKareCizimliMs: +ms2.toFixed(1), sonrakiKareMs: +ms3.toFixed(1), geo: geo(d) });
  }
  out.adim = adim;
  out.sonKonum = { faz: d.faz, x: d.me.x, n };
  while (drg === d && n++ < 20000) { if (d.faz === 'bitis') { if (!out.bitisSure) out.bitisSure = d.sureG; d.atla = true; d.gaz = false; } else yaz(d, niyet(d)); T.kare(dragKare, 1); }
  out.yarisSonuc = C.iz.arg ? [C.iz.arg[3], C.iz.arg[4] && +C.iz.arg[4].toFixed(3)] : null;
  fr.style.width = w0; fr.style.height = h0; void fr.offsetWidth; await T.bekle(80); dispatchEvent(new Event('resize')); await T.bekle(100);
  if (drg) { out.acik = { faz: drg.faz, durak: drg.durak, x: drg.me.x, t: drg.t, bT: drg.bT, basili: drg.basili, birak: drg.birak, atla: drg.atla, yesilT: drg.yesilT }; T.bitir(out); return; }
  // 2. bitiremeyen oyuncu: bitişte süre donar
  { C.rastgele('t', 3); const d2 = C.basla(C.A(), 9, RIVALS[9], { ayar: q => { q.kaliteSabit = true; } }), ni = C.niyetYap(C.KB.UYKUCU); let m = 0, ilk = null, son = null, zaman = [];
    while (drg === d2 && m++ < 20000) { yaz(d2, ni(d2)); T.kare(dragKare, 1); if (drg === d2 && d2.faz === 'bitis') { if (ilk === null) ilk = d2.sureG; son = d2.sureG; zaman.push(d2.me.time); } }
    out.bitiremeyen = { sure: d2.sure, ilkSureG: ilk && +ilk.toFixed(3), sonSureG: son && +son.toFixed(3), meTimeIlk: zaman[0] && +zaman[0].toFixed(3), meTimeSon: zaman.length && +zaman[zaman.length - 1].toFixed(3), bitisKare: zaman.length, dondu: ilk !== null && ilk === son }; }
  C.rastgele(); T.bitir(out);
})().catch(e => T.bitir({ hata: String(e && e.stack || e) }));
