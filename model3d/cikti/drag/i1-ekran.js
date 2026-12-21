// i1-ekran: durumlari ekranda birakir (sayfa resmi). -Ek "ekran=isik|patinaj|lamba5|nos|bitis|yaris|durak"
(async () => {
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/model3d/cikti/drag/i1-ortak.js?' + Date.now(); s.onload = ok; s.onerror = no; document.body.appendChild(s); });
  const I = I1, e = T.q.get('ekran') || 'isik', out = { e }; T.rafDurdur(); I.rastgele(I.tohum(5));
  const B = ['patinaj', 'lamba5', 'nos'].includes(e), car = B ? I.B() : I.A(), idx = B ? 7 : 0;
  try { closePanel(); } catch (x) {} S.drgSay = 0; dragBaslat(car, idx, RIVALS[idx]); const d = drg; d.kaliteSabit = true;
  const niy = I.bot(e === 'patinaj' ? 'KOKLE' : 'KUSURSUZ'); let n = 0;
  const dur = {
    isik: d => d.sari === 2 && d.dev > d.bant.lo, patinaj: d => d.me.go && d.tGo >= .3, lamba5: d => d.me.g === 1 && d.lamba === 5,
    nos: d => d.me.nitroOn && d.me.nitroLeft > 0 && d.me.nitroLeft < d.car.up.nitro * .8 - .3, bitis: d => d.faz === 'bitis' && d.bT > .6, yaris: d => d.me.x > 120, durak: d => d.me.x > 60,
  }[e];
  while (drg === d && n < 6000 && !dur(d)) { const q = niy(d); if (e === 'lamba5' && d.me.g === 1) q.vites = false; I.yaz(d, q); T.kare(dragKare, 1); n++; }
  if (e === 'durak') { drgDurakla(); T.kare(dragKare, 2); }
  T.kare(dragKare, 1, 0.001);
  const r = s => { const el = document.querySelector('#drg ' + s); if (!el) return null; const b = (el.querySelector('i') || el).getBoundingClientRect(), z = el.getBoundingClientRect(); return { yuz: [b.left, b.top, b.width, b.height].map(Math.round), alan: [z.left, z.top, z.width, z.height].map(Math.round), gor: getComputedStyle(el).display, cls: el.className }; };
  out.n = n; out.faz = d.faz; out.sari = d.sari; out.lamba = d.lamba; out.dev = d.dev; out.bant = [d.bant.lo, d.bant.hi]; out.W = innerWidth; out.H = innerHeight; out.dz = d.dz && { Yh: d.dz.Yh, Yf: d.dz.Yf, Yb: d.dz.Yb, Yn: d.dz.Yn, Yk: d.dz.Yk, s: d.dz.s, bx: d.dz.bx, bw: d.dz.bw, cx: d.dz.cx, cy: d.dz.cy, my: d.dz.my, nos: d.dz.nos };
  out.btn = { gaz: r('.drg-gaz'), vites: r('.drg-vites'), nitro: r('.drg-nitro'), cik: r('.drg-cik') }; out.soz = d.gz.soz && d.gz.soz.t; out.err = d.cizHata;
  I.rastgele(); T.bitir(out);
})().catch(e => T.bitir({ hata: String(e && e.stack || e) }));
