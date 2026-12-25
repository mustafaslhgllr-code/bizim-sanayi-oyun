// x-drift-simit: drift oyunundaki direksiyon simidi; sağa / sola çevirme, gazla birlikte kullanma, bırakınca toplanma, klavye.
(async () => {
  const out = {};
  try {
    T.rafDurdur(); turBaslat('drift', 0);
    const d = drf, tek = d.el.querySelector('.drf-tek'), gaz = d.el.querySelector('.drf-gaz'), GW = document.documentElement.clientWidth, y = yanMi(), kare = n => T.kare(driftKare, n);
    const nok = (tip, aci, id, el = tek) => { const q = tek.getBoundingClientRect(), a = aci * Math.PI / 180, X = q.left + q.width / 2 + 62 * Math.cos(a), Y = q.top + q.height / 2 + 62 * Math.sin(a); y ? T.isaret(el, tip, GW - Y, X, id) : T.isaret(el, tip, X, Y, id); };
    const cevir = async (a0, a1, id) => { nok('pointerdown', a0, id); for (let i = 1; i <= 10; i++) { nok('pointermove', a0 + (a1 - a0) * i / 10, id); kare(1); } };
    out.dik = y; for (let i = 0; i < 300 && !d.uc; i++) { d.son = performance.now(); await new Promise(r => setTimeout(r, 50)); } out.uc = d.uc; const ciz = driftCiz; driftCiz = () => {}; kare(200); // ara kareler çizilmez: ekran kartsız makinede 3D yavaş out.faz = d.faz;
    T.isaret(gaz, 'pointerdown', undefined, undefined, 1); kare(60);
    out.duz = { th: +d.th.toFixed(3), hiz: +d.hiz.toFixed(1) };
    await cevir(-90, 0, 2); out.sag = { dir: +d.sim.dir.toFixed(2), svg: d.tekI.style.transform }; kare(25); out.sag.th = +d.th.toFixed(2); out.sag.gaz = d.tus.gaz;
    driftCiz = ciz; kare(1); driftCiz = () => {};
    await T.tuval(d.cv, 'drift-simit-kare');
    if (T.q.get('dur') === '1') { T.bitir(out); return; }
    nok('pointerup', 0, 2); kare(40); out.biraktim = { dir: d.sim.dir, svg: d.tekI.style.transform, st: +d.st.toFixed(2) };
    const t0 = d.th; await cevir(-90, -260, 3); kare(20); out.sol = { dir: +d.sim.dir.toFixed(2), dth: +(d.th - t0).toFixed(2) }; nok('pointercancel', -260, 3); T.isaret(gaz, 'pointerup', undefined, undefined, 1); kare(60);
    T.tus('ArrowRight'); kare(20); out.klavye = { st: +d.st.toFixed(2), svg: d.tekI.style.transform }; T.tus('ArrowRight', false); kare(60); out.son = +d.st.toFixed(2);
    d.kalan = .01; kare(200); out.bitti = drf === null && !document.getElementById('drf');
  } catch (e) { out.hata = String(e && e.stack || e); }
  T.bitir(out);
})();
