// d-an.js — tek an ekran resimleri: an=giris (bölüm afişi) | hazir (yeşil kutuda durdu, PARK ET) | temas (çarpma yazısı) | durdu (perde) | ileri (ileri vites, beyaz kılavuz).
// bolum=1..3. Gerçek parkKare ile, T.kare'nin düzenli zamanıyla; prk.hafifSabit = true.
(() => {
  const q = T.q, an = q.get('an') || 'giris', no = +(q.get('bolum') || 1);
  try {
    T.rafDurdur(); parkBaslat(1, PARKCI[1], T.araba('broadway')); const d = prk; d.hafifSabit = true;
    const kare = n => { for (let i = 0; i < n && prk; i++) T.kare(parkKare, 1); };
    if (no > 1) { d.sonuc = [96, 88].slice(0, no - 1); d.kayit = []; prkKur(d, no); }
    if (an === 'giris') { kare(36); T.bitir({ an, faz: d.faz, ft: d.ft }); return; }
    kare(80); const h = d.B.hedef, s = d.sek, poz = (yan, aci, der) => { const th = h.th + aci * Math.PI / 180, bx = h.x + der * Math.cos(h.th) - yan * Math.sin(h.th), by = h.y + der * Math.sin(h.th) + yan * Math.cos(h.th); return { x: bx - s.cx * Math.cos(th), y: by - s.cx * Math.sin(th), th }; };
    d.yol = 30;
    if (an === 'hazir') { Object.assign(d, poz(.05, -.8, .1), { v: 0 }); T.tus('ArrowDown'); kare(2); T.tus('ArrowDown', false); d.t = 11.4; kare(90); T.bitir({ an, hazir: d.hazir }); return; }
    if (an === 'temas') { Object.assign(d, poz(.03, .5, -.55), { v: 0 }); T.tus('ArrowDown'); kare(60); T.tus('ArrowDown', false); kare(12); T.bitir({ an, temas: d.temas, ceza: d.ceza }); return; }
    if (an === 'durdu') { T.tus('ArrowUp'); kare(30); T.tus('ArrowUp', false); dispatchEvent(new Event('pagehide')); kare(5); T.bitir({ an, durdu: d.durdu }); return; }
    if (an === 'ileri') { T.tus('ArrowUp'); T.tus('ArrowRight'); kare(50); T.bitir({ an, v: d.v }); return; }
    T.bitir({ hata: 'an?' });
  } catch (e) { T.bitir({ hata: String(e && e.stack || e) }); }
})();
