// i1-ipucu: ipucu 2, 4, 5, 6, 9, 10, 11 yollari ve uc durumlar
(async () => {
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/model3d/cikti/drag/i1-ortak.js?' + Date.now(); s.onload = ok; s.onerror = no; document.body.appendChild(s); });
  const I = I1, out = {}; T.rafDurdur(); I.rastgele(() => .5);
  const sur = (car, idx, f) => { const k = I.kos(car, idx, RIVALS[idx], f, { ciz: false }); const x = k.fis; return x.birakti ? x : { ip: x.ipucu, sure: x.sure, tepki: x.tepki, kal: x.kalkis, kayip: x.kayip, v: x.vites.join(''), lim: x.limitor, gazsiz: x.gazsiz, nitroM: x.nitroM, win: k.r.win, farkM: x.farkM, fark: x.fark }; };
  const tus = (o) => { let y = -1, n2 = -1, gz = 0; return d => { const me = d.me, q = { gaz: d.faz !== 'bitis', vites: false, nitro: false };
    if (d.faz === 'isik' || (d.faz === 'yesil' && !me.go)) q.gaz = o.hatGaz ? o.hatGaz(d) : d.dev < d.bant.c;
    if (d.faz === 'yesil' && !me.go) { y++; if (y >= (o.rt || 0)) q.vites = true; }
    if (d.faz === 'yaris') { const r = rpmOf(me); if (o.vites !== false && me.g < 4 && d.vKilit <= 0 && r >= (o.esik || .9)) q.vites = true;
      if (o.nitro && me.g >= 1 && !d.nitro && me.nitroLeft > 0) { n2++; if (n2 >= o.nitro) q.nitro = true; }
      if (o.gazBirak && me.x > 100 && gz < o.gazBirak) { q.gaz = false; gz++; } }
    return q; }; };
  out.t2 = sur(I.A(), 0, tus({ vites: false }));
  out.t4 = sur(I.A(), 0, tus({ rt: 54 }));
  out.t5 = sur(I.A(), 0, tus({ hatGaz: () => true, rt: 0 }));
  out.t6 = sur(I.A(), 0, tus({ hatGaz: () => false, rt: 0 }));
  out.t9 = sur(I.A(), 0, tus({ gazBirak: 60 }));
  out.t10 = sur(I.B(), 7, tus({}));
  out.t11 = sur(I.A(), 9, tus({}));
  // kazanilan yaris ama rakip once bitirdi mi? fark isareti ile metin
  out.html11 = dragFisHtml(I.iz.son.fis, I.iz.son).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  I.rastgele(); T.bitir(out);
})().catch(e => T.bitir({ hata: String(e && e.stack || e) }));
