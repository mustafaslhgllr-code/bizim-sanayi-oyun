// Özel arabaların önizlemesi: oyun sayfası içinde çalıştırılır, oyunun dosyalarını değiştirmez
(async () => {
  const NEW = { altin: ['murat', 'Altın Murat 131', 'Baştan sona altın kaplama'], disko: ['vosvos', 'Disko Vosvos', 'Renk renk yanar, parti nerede o orada'], hayalet: ['bmw', 'Hayalet M4', 'Bir görünür bir kaybolur'], uzay: ['bugatti', 'Uzay Mekiği Chiron', 'Yere değmez, havada süzülür'], ejder: ['lambo', 'Kızıl Ejder Veneno', 'Egzozundan alev püskürtür'] };
  for (const k in NEW) { const b = MODELS[NEW[k][0]]; ['W', 'wheels', 'r', 'img', 'rims', 'body', 'cabin'].forEach(f => { MODELS[k][f] = b[f]; }); }
  // disko: temiz boyalı Vosvos katmanları
  const dp = PHOTOS.disko = {}; for (const l of 'dkrtgs') { const i = new Image(); i.src = 'model3d/cikti/disko-' + l + '.webp'; await i.decode(); dp[l] = i; } dp.left = 0; MODELS.disko.img = 'disko'; MODELS.ejder.spoiler = false;
  // altın: boyanın ışığını altın tonlarına çevir
  const ramp = [[0, 30, 14, 0], [.3, 108, 62, 6], [.52, 190, 126, 20], [.7, 244, 190, 62], [.86, 255, 226, 130], [1, 255, 252, 224]], tone = v => { let i = 1; while (i < ramp.length - 1 && v > ramp[i][0]) i++; const a = ramp[i - 1], b = ramp[i], t = (v - a[0]) / (b[0] - a[0]); return [1, 2, 3].map(j => a[j] + (b[j] - a[j]) * t); }, goldCache = {}, paint0 = photoPaint;
  photoPaint = (look, col) => { if (MODELS[look.m].fx !== 'gold') return paint0(look, col); const id = col + '|' + (look.rim || 0) + (look.spoiler ? 's' : ''); if (goldCache[id]) return goldCache[id];
    const out = layerCanvas(), g = out.getContext('2d'); g.drawImage(paint0(look, col), 0, 0); const row = look.spoiler ? 1 : 0, w = layerCanvas(), q = w.getContext('2d'); q.drawImage(photoOf(look).d, col * PH.w, row * PH.h, PH.w, PH.h, 0, 0, PH.w, PH.h); const D = q.getImageData(0, 0, PH.w, PH.h).data, O = g.getImageData(0, 0, PH.w, PH.h), o = O.data;
    for (let p = 0; p < D.length; p += 4) { const y = (p >> 2) / PH.w, x = (p >> 2) % PH.w, v = (D[p] + D[p + 1] + D[p + 2]) / 765; if (!o[p + 3] || v < .04) continue; const a = Math.min(1, v * 2.2), band = .13 * Math.sin(y * .085 + x * .018) + .06 * Math.sin(y * .21 - x * .03), c = tone(Math.max(0, Math.min(1, (v - .42) * 1.75 + band))); for (let j = 0; j < 3; j++) o[p + j] = o[p + j] * (1 - a) + c[j] * a; }
    g.putImageData(O, 0, 0); return goldCache[id] = out; };
  // hayalet izi, uzay arabasının tekerlerinden çıkan ışık, disko ışıkları
  const car0 = drawCar, side0 = drawCarSide;
  drawCar = (g, x, y, z, dir, look) => { const m = MODELS[look.m], t = performance.now() / 1000, s = dir < 2 ? 1 : -1, P = (l, w, h) => dir % 2 ? iso(x + w, y + s * l, z + h) : iso(x + s * l, y + w, z + h);
    if (m.fx === 'ghost') [.5, .27].forEach((d, i) => { g.save(); g.globalAlpha *= .13 + i * .1; drawCarBase(g, dir % 2 ? x : x - s * d, dir % 2 ? y - s * d : y, z, dir, look); g.restore(); });
    car0(g, x, y, z, dir, look);
    if (m.fx === 'hover') { g.save(); g.globalCompositeOperation = 'lighter'; m.wheels.forEach(l => { const p = P(l, m.W / 2 - .06, .07), r = 15 + 2 * Math.sin(t * 9 + l), q = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], r); q.addColorStop(0, '#d8fbff'); q.addColorStop(.3, '#38e0ffcc'); q.addColorStop(1, '#38e0ff00'); g.fillStyle = q; g.fillRect(p[0] - r, p[1] - r, 2 * r, 2 * r); }); g.restore(); }
    if (m.fx === 'rainbow') for (let i = 0; i < 7; i++) { const a = t * 1.3 + i * .9, p = P(Math.cos(a) * 1.15, Math.sin(a) * .85, .5 + .45 * Math.sin(t * 2 + i * 1.7)); g.fillStyle = hueHex((i * 52 + t * 90) % 360); star(g, p[0], p[1], 3.2 + 2.4 * twinkle(t * 1.5, i)); } };
  drawCarSide = (g, look, spin) => { const m = MODELS[look.m], t = performance.now() / 1000; if (m.fx === 'ghost') [.5, .27].forEach((d, i) => { g.save(); g.globalAlpha *= .13 + i * .1; g.translate(-d, 0); drawCarSideBase(g, look, spin); g.restore(); }); side0(g, look, spin);
    if (m.fx === 'hover') { g.save(); g.globalCompositeOperation = 'lighter'; m.wheels.forEach(l => { const q = g.createRadialGradient(l, .1, 0, l, .1, .3); q.addColorStop(0, '#d8fbff'); q.addColorStop(.3, '#38e0ffcc'); q.addColorStop(1, '#38e0ff00'); g.fillStyle = q; g.fillRect(l - .3, -.2, .6, .6); }); g.restore(); }
    if (m.fx === 'rainbow') for (let i = 0; i < 8; i++) { const a = t * 1.3 + i * .8; g.fillStyle = hueHex((i * 45 + t * 90) % 360); star(g, Math.cos(a) * 1.25, .62 + .55 * Math.sin(a * 1.3 + i), .05 + .035 * twinkle(t * 1.5, i)); } };
  const CW = 1600, RH = 340, c = document.createElement('canvas'); c.width = CW; c.height = RH * 5; const g = c.getContext('2d'), now = performance.now.bind(performance), at = (t, f) => { performance.now = () => t * 1000; try { f(); } finally { performance.now = now; } };
  Object.keys(NEW).forEach((k, i) => {
    const y = i * RH, bg = g.createLinearGradient(0, y, 0, y + RH); bg.addColorStop(0, '#2b3358'); bg.addColorStop(1, '#1a2038'); g.fillStyle = bg; g.fillRect(0, y, CW, RH); g.fillStyle = '#ffffff18'; g.fillRect(0, y + RH - 2, CW, 2);
    const look = specialLook(k), T = { altin: [.9, 2.1, 3.3], disko: [.3, 1.2, 2.1], hayalet: [1, 2.6, 1.6], uzay: [.5, 1.2, .6], ejder: [.1, .35, .6] }[k];
    const iso3 = (x, dir, t, s) => at(t, () => { g.save(); g.translate(x, y + 190); g.scale(s, s); g.translate(0, 18); drawCar(g, 0, 0, 0, dir, Object.assign({}, look)); g.restore(); });
    iso3(250, 1, T[0], 2.3); iso3(700, 2, T[1], 2.3);
    at(T[2], () => { g.save(); g.translate(1230, y + 225); g.scale(190, -190); drawCarSide(g, Object.assign({}, look), 0); g.restore(); });
    g.textAlign = 'left'; g.fillStyle = '#ffc629'; g.font = '800 27px "Segoe UI",Arial'; g.fillText(NEW[k][1], 1010, y + 290); g.fillStyle = '#cfd6ee'; g.font = '600 18px "Segoe UI",Arial'; g.fillText(NEW[k][2] + ', ' + MODELS[k].perf + ' beygir', 1010, y + 316);
  });
  await new Promise(r => c.toBlob(r)).then(b => fetch('/model3d/cikti/ozel-arabalar.png', { method: 'POST', body: b })); window.ozelBitti = 1;
})().catch(e => { window.ozelBitti = String(e.stack || e); });
