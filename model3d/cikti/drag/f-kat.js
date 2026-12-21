// f-kat (i2-kat kopyası, düzeltici): yarışın ortasında düzen değişince (DRG_KAT silinmeden, sadece anahtar ve q biraz değişir) kurulum maliyeti. Süre dışarıdan ölçülür: n=0 ile n=20 farkı / 20.
// Her kurulumdan sonra katmanlardan biri ana tuvale çizilir ki tarayıcı tembel davranmasın.
(async () => {
  const n = +(T.q.get('n') || 0); T.rafDurdur();
  const car = T.araba('bmw', { tires: 2, nitro: 1 }); dragBaslat(car, 7, RIVALS[7]); const d = drg; T.kare(dragKare, 2);
  for (let i = 0; i < n; i++) { d.dz = Object.assign({}, d.dz, { anahtar: 'f-' + i, q: d.dz.q * (i % 2 ? 1 : .9) }); d.katman = null; T.kare(dragKare, 1); d.g.getImageData(0, 0, 1, 1); }
  const K = DRG_KAT; let px = 0, c = 0; const gez = o => { for (const v of Object.values(o)) { if (v instanceof HTMLCanvasElement) { px += v.width * v.height; c++; } else if (v && typeof v === 'object' && !Array.isArray(v)) gez(v); } }; if (K) gez(K);
  d.birak = true; T.kare(dragKare, 1);
  T.bitir({ n, boyut: innerWidth + 'x' + innerHeight, dpr: devicePixelRatio, katTuval: c, katMB: +(px * 4 / 1048576).toFixed(1) });
})().catch(e => T.bitir({ hata: String(e && e.stack || e) }));
