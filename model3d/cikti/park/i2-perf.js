// i2-perf.js — PARK inceleme (telefon / girdi / başarım): bütün oyun boyunca kare başına pahalı çağrı sayaçları.
// Sayaçları kurar, sonra b-park.js'i (mod=oyun&b=usta&n=1, parkKare üzerinden, çizimli) yükler; T.bitir'i sarıp sayaçları ekler.
//   oyun-test.ps1 -Senaryo /model3d/cikti/park/i2-perf.js -Ad park-i2-perf-tel -Telefon -Butce 200000 -Ek "mod=oyun&b=usta&n=1&sure=190000"
(() => {
  const C = {}, art = k => { C[k] = (C[k] || 0) + 1; };
  const P2 = CanvasRenderingContext2D.prototype;
  for (const ad of ['createRadialGradient', 'createLinearGradient', 'createPattern', 'getImageData', 'drawImage', 'measureText', 'save', 'fillText', 'strokeText', 'roundRect', 'setLineDash']) {
    const o = P2[ad]; P2[ad] = function (...a) { art(ad); if (ad === 'drawImage' && a[0] && a[0].width * a[0].height > 1e6) art('drawImageBuyuk'); return o.apply(this, a); };
  }
  for (const ad of ['shadowBlur', 'filter', 'font']) { const ds = Object.getOwnPropertyDescriptor(P2, ad); if (!ds) continue; Object.defineProperty(P2, ad, { configurable: true, get() { return ds.get.call(this); }, set(v) { art(ad + '='); ds.set.call(this, v); } }); }
  const ce = document.createElement; document.createElement = function (t, ...a) { if (String(t).toLowerCase() === 'canvas') art('createCanvas'); return ce.call(this, t, ...a); };
  const HC = HTMLCanvasElement.prototype; for (const ad of ['width', 'height']) { const ds = Object.getOwnPropertyDescriptor(HC, ad); Object.defineProperty(HC, ad, { configurable: true, get() { return ds.get.call(this); }, set(v) { art('canvas.' + ad + '='); ds.set.call(this, v); } }); }
  const faz = {}, saatler = { pn: 0, dn: 0, pnIlk: performance.now(), dnIlk: Date.now() };
  let maxPop = 0, maxOlay = 0, maxIz = 0, kareSay = 0, ilk = null;
  const pk = parkKare;
  parkKare = function (now) {
    const d = prk; if (!d) return pk(now);
    const once = Object.assign({}, C), f = d.faz + (d.faz === 'surus' ? '' : '') + d.bolum, p0 = performance.now(), d0 = Date.now();
    pk(now); kareSay++;
    saatler.pn += performance.now() - p0; saatler.dn += Date.now() - d0;
    const F = faz[f] || (faz[f] = { kare: 0, toplam: {}, enCok: {} }); F.kare++;
    for (const k in C) { const fark = C[k] - (once[k] || 0); if (!fark) continue; F.toplam[k] = (F.toplam[k] || 0) + fark; F.enCok[k] = Math.max(F.enCok[k] || 0, fark); }
    if (d === prk || !prk) { maxPop = Math.max(maxPop, d.pop.length); maxOlay = Math.max(maxOlay, d.olay.length); maxIz = Math.max(maxIz, d.olayIz.length); }
    if (!ilk && d.faz === 'surus' && d.zemin) ilk = { zemin: `${d.zemin.cv.width}x${d.zemin.cv.height}`, isik: `${d.zemin.isik.width}x${d.zemin.isik.height}`, tuval: `${d.cv.width}x${d.cv.height}`, gece: d.gece ? `${d.gece.t[0].cv.width}x${d.gece.t[0].cv.height}` : null, hafif: d.hafif };
  };
  const bt = T.bitir;
  T.bitir = veri => {
    const ort = {}; for (const f in faz) { ort[f] = { kare: faz[f].kare, karede: {}, enCok: faz[f].enCok }; for (const k in faz[f].toplam) ort[f].karede[k] = Math.round(faz[f].toplam[k] / faz[f].kare * 100) / 100; }
    saatler.pnSon = performance.now() - saatler.pnIlk; saatler.dnSon = Date.now() - saatler.dnIlk;
    bt({ ekran: `${innerWidth}x${innerHeight}`, dpr: devicePixelRatio, kareSay, saatler, ilk, maxPop, maxOlay, maxIz, faz: ort, bot: veri && veri.ozet, botHata: veri && veri.hata });
  };
  const s = document.createElement('script'); s.src = '/model3d/cikti/park/b-park.js?' + Date.now(); document.body.appendChild(s);
})();
