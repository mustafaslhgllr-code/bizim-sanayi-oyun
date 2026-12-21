// k-olc: bağımsız denetçi. Her karede rakibin (ve oyuncunun) ekrandaki uçlarını ölçer; rakip -12,5..+14,5 m aralığındayken kenardan taşıyor mu.
// -Ek "is=1" ile ayrıca belirli anlarda resim: g=<fark> (rakip g m geride/önde olduğu ilk kare)
(async () => {
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/model3d/cikti/drag/d-ortak.js?' + Date.now(); s.onload = ok; s.onerror = no; document.body.appendChild(s); });
  const V = DV, out = {}; T.rafDurdur(); V.rastgele(() => .5);
  const kos = (car, ri, bot, etiket) => { V.tazele(car); S.beaten = 0; S.drgSay = 5; dragBaslat(car, ri, RIVALS[ri]); const d = drg; d.kaliteSabit = true;
    const niy = V.bot(bot), fm = MODELS[d.rv.car], mm = MODELS[d.car.m]; let n = 0; const kotu = [], ozet = { kare: 0, enKotuSol: 9e9, enKotuSag: 9e9, enKotuKuyruk: 9e9, zmMin: 9, farkAralik: [99, -99] };
    while (drg === d && n < 5000) { const q = niy(d); V.YOL.dogrudan()(d, q); T.kare(dragKare, 1); n++; if (drg !== d) break;
      const z = d.dz, gz = d.gz, me = d.me, foe = d.foe, ax = z.W * gz.ax, kamX = me.x - gz.kacis, sx = X => ax + (X - kamX) * z.ppm, ek = X => ax + gz.sx * z.s + gz.zm * (sx(X) - ax);
      const pf = z.P * z.KF, rb = sx(foe.x), rTail = ax + gz.sx * z.s + gz.zm * (rb - (frontX(fm) - rearX(fm)) * pf - ax), rNose = ek(foe.x), mTail = ax + gz.sx * z.s + gz.zm * (sx(me.x) - (frontX(mm) - rearX(mm)) * z.P - ax), mNose = ek(me.x);
      const fark = foe.x - me.x; if (!me.go) continue;
      if (fark > -12.5 && fark < 14.5 && me.x < RACE_LEN + 5) { ozet.kare++; ozet.zmMin = Math.min(ozet.zmMin, gz.zm); ozet.farkAralik = [Math.min(ozet.farkAralik[0], fark), Math.max(ozet.farkAralik[1], fark)];
        const sol = Math.min(rTail, mTail), sag = z.W - Math.max(rNose, mNose); ozet.enKotuSol = Math.min(ozet.enKotuSol, sol); ozet.enKotuSag = Math.min(ozet.enKotuSag, sag); ozet.enKotuKuyruk = Math.min(ozet.enKotuKuyruk, rTail);
        if ((sol < 0 || sag < 0) && kotu.length < 12) kotu.push({ n, fark: V.r2(fark), kadraj: gz.kadraj, zm: V.r3(gz.zm), ax: V.r3(gz.ax), rTail: Math.round(rTail), rNose: Math.round(rNose), mTail: Math.round(mTail), W: z.W }); } }
    for (const k in ozet) if (typeof ozet[k] === 'number') ozet[k] = V.r2(ozet[k]); ozet.farkAralik = ozet.farkAralik.map(V.r2);
    out[etiket] = { ozet, kotu }; while (drg === d) { V.YOL.dogrudan()(d, niy(d)); T.kare(dragKare, 1); } };
  kos(V.B(), 7, 'KUSURSUZ', 'B7-KUSURSUZ'); kos(V.B(), 7, 'DUZGUN', 'B7-DUZGUN'); kos(V.B(), 7, 'KOKLE', 'B7-KOKLE'); kos(V.B(), 7, 'BOGUK', 'B7-BOGUK');
  kos(V.A(), 0, 'KUSURSUZ', 'A0-KUSURSUZ'); kos(V.A(), 0, 'BOGUK', 'A0-BOGUK'); kos(V.A(), 0, 'KOKLE', 'A0-KOKLE'); kos(V.B(), 3, 'KUSURSUZ', 'B3-KUSURSUZ'); kos(V.A(), 3, 'KUSURSUZ', 'A3-KUSURSUZ');
  T.bitir(out);
})().catch(e => T.bitir({ hata: String(e && e.stack || e) }));
