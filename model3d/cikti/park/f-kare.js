// f-kare.js — PARK düzeltme aşaması: kare maliyeti (c-kare.js ile aynı sürüş), ek olarak görüntü önbelleğinin kaç kez yeniden çizildiği (gor.n) ve parça parça kapatma.
// Süre dışarıdan ölçülür: aynı ayarla n=1 ve n=600 koşulur, duvar saati farkı / 599 = kare başına ms. flush=1: her karede bir piksel okunur (kare gerçekten çizilir).
// yok=gorus,havuz,araba,isikli,hud,temiz (virgüllü): o parça çizilmez. hafif=1: hafif kip. bolum=2|3. surus=gercek: kıpırdama yerine usta botu (b-park) yerine düz geri gelme.
//   oyun-test.ps1 -Senaryo /model3d/cikti/park/f-kare.js -Ad park-f-kare -Telefon -Butce 60000 -Ek "n=600&flush=1"
(async () => {
  try {
    T.rafDurdur();
    const n = +(T.q.get('n') || 1), flush = T.q.get('flush') === '1', no = +(T.q.get('bolum') || 1), yok = (T.q.get('yok') || '').split(',');
    if (T.q.get('kam') === 'sabit') { const k0 = prkKamera; prkKamera = (...a) => { const r = k0(...a); r.s = r.sMin + (r.sMax - r.sMin) * .6; return r; }; } // kamera ölçeği sabit: yeniden çizim yok
    if (yok.includes('havuz')) prkHavuzCiz = () => {};
    if (T.q.get('havuz') === 'dogrudan') prkHavuzCiz = (d, g, z, zm, s, tx, ty) => { // deney: ara tuval olmadan, havuz damgaları doğrudan ana tuvale (maliyet karşılaştırması)
      const sk = d.sek, H = prkDamgalar().gri, co = Math.cos(d.th), si = Math.sin(d.th); g.setTransform(z.dpr * s, 0, 0, z.dpr * s, z.dpr * tx, z.dpr * ty); g.globalCompositeOperation = 'color-dodge';
      for (const [u, r, a] of [[sk.cx, 3.2, .5], [sk.x1 + 3, 4.5, .8]]) { g.globalAlpha = a * .5; g.drawImage(H, d.x + u * co - r, d.y + u * si - r, 2 * r, 2 * r); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
    if (yok.includes('kenar')) { const c = document.createElement('canvas'); c.width = c.height = 1; prkDamgalar().kenar = c; }
    if (yok.includes('isikli')) prkIsikliCiz = () => {};
    if (yok.includes('hud')) prkHudCiz = () => {};
    if (yok.includes('araba')) { const a0 = driftArabaCiz; driftArabaCiz = (g, ...a) => { if (g !== prk.g) a0(g, ...a); }; }
    parkBaslat(1, PARKCI[1], T.araba(T.q.get('m') || 'broadway')); const d = prk; d.hafifSabit = true; if (T.q.get('hafif') === '1') d.hafif = true;
    if (yok.includes('gorus') || yok.includes('temiz')) { const g = d.g, di = g.drawImage.bind(g), fr = g.fillRect.bind(g);
      if (yok.includes('gorus')) g.drawImage = (im, ...a) => { if (!(d.zemin && im === d.zemin.gor.cv)) di(im, ...a); };
      if (yok.includes('temiz')) g.fillRect = (x, y, w, h) => { if (!(x === 0 && y === 0 && w === d.dz.w && h === d.dz.h && g.fillStyle === '#12141b')) fr(x, y, w, h); }; }
    if (T.q.get('karisim')) { const pd = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'globalCompositeOperation'), yerine = T.q.get('karisim'); // deney: color-dodge yerine başka karışım (maliyet karşılaştırması)
      Object.defineProperty(d.g, 'globalCompositeOperation', { get() { return pd.get.call(this); }, set(v) { pd.set.call(this, v === 'color-dodge' ? yerine : v); } }); }
    if (T.q.get('yumusak') === '0') { const pd = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'imageSmoothingEnabled'); // deney: ana tuvalde yumuşatma hep kapalı
      Object.defineProperty(d.g, 'imageSmoothingEnabled', { get() { return pd.get.call(this); }, set(v) { pd.set.call(this, false); } }); }
    if (no > 1) prkKur(d, no);
    T.kare(parkKare, 80);
    const h = d.B.hedef, s = d.sek, geri = 1.6;
    Object.assign(d, { x: h.x - s.cx * Math.cos(h.th) + geri * Math.cos(h.th), y: h.y - s.cx * Math.sin(h.th) + geri * Math.sin(h.th), th: h.th, v: 0 });
    const n0 = d.zemin ? d.zemin.gor.n : 0; let piksel = 0;
    for (let i = 0; i < n && prk === d; i++) {
      const f = i % 160; { const k = f < 70 ? -.45 : f < 80 ? 0 : f < 150 ? .4 : 0; if (k) d.gir.vites = k < 0 ? -1 : 1; d.gir.gaz = Math.abs(k); d.gir.tut = true; } // eski kol: yön = vites, büyüklük = gaz d.gir.dir = Math.sin(i / 50) * .35;
      if (T.q.get('zorla') === '1' && d.zemin) d.zemin.gor.anahtar = '';   // her karede görüntüyü yeniden çizdir (yeniden çizimin maliyeti)
      T.kare(parkKare, 1);
      if (flush) piksel += d.g.getImageData(0, 0, 1, 1).data[0];
      if (d.faz !== 'surus') break;
    }
    T.bitir({ n, flush, bolum: no, yok: yok.filter(Boolean), ekran: `${innerWidth}x${innerHeight}`, tuval: `${d.cv.width}x${d.cv.height}`, gorus: d.zemin && `${d.zemin.gor.cv.width}x${d.zemin.gor.cv.height}`, yenidenCizim: d.zemin && d.zemin.gor.n - n0, s: +d.kam.s.toFixed(3), faz: d.faz, temas: d.temas, hafif: d.hafif, piksel: piksel > -1 });
  } catch (e) { T.bitir({ hata: String(e && e.stack || e) }); }
})();
