// i1-ses: gercek drgSesKur yolu: kurulur mu, duraklatmada kisilir mi, bitiste susar mi, ust uste yarislarda hata var mi
(async () => {
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/model3d/cikti/drag/i1-ortak.js?' + Date.now(); s.onload = ok; s.onerror = no; document.body.appendChild(s); });
  const I = I1, out = { sound: S.sound }; T.rafDurdur(); I.rastgele(() => .5); S.sound = true;
  const ctx = audio(); out.ac = ctx ? ctx.state : null; out.ac2 = ctx && ctx.state;
  // kaynak sayaci: start / stop
  const AS = AudioScheduledSourceNode.prototype, st0 = AS.start, sp0 = AS.stop; let bas = 0, dur = 0; AS.start = function () { bas++; return st0.apply(this, arguments); }; AS.stop = function () { dur++; return sp0.apply(this, arguments); };
  const sk0 = drgSesKur; let son = null; window.drgSesKur = function () { son = sk0.apply(this, arguments); return son; };
  for (let i = 0; i < 3; i++) { const b0 = bas, d0 = dur; const k = I.kos(i === 1 ? I.B() : I.A(), i === 1 ? 7 : 0, RIVALS[i === 1 ? 7 : 0], i === 2 ? (d => ({ gaz: true, vites: false, nitro: false })) : 'DUZGUN', { ciz: false, enCok: i === 2 ? 200 : 9000,
      kanca: (d, n) => { if (n === 100) { drgDurakla(); out['durak' + i] = d.durak; } if (n === 110) drgDevam(); if (n === 150) S.sound = false; if (n === 160) S.sound = true; } });
    if (i === 2 && drg) { drg.birak = true; T.kare(dragKare, 1); }
    out['y' + i] = { ses: !!(k.d.ses), basla: bas - b0, durdur: dur - d0, cagri: k.cagri, temiz: k.temiz }; }
  AS.start = st0; AS.stop = sp0; window.drgSesKur = sk0; I.rastgele(); T.bitir(out);
})().catch(e => T.bitir({ hata: String(e && e.stack || e) }));
