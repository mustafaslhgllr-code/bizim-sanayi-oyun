// t2: hd resim dönen tekerle doğru çiziliyor mu? foto.js archOf hd resmi (3 kat büyük) küçültmeden 450x330 tuvale basıyor:
// çamurluk parçası yanlış yerden kesiliyor, teker çamurluğun önünde kalıyor. Burada üç hali yan yana çizer:
// 1) normal resim  2) hd, şimdiki archOf  3) hd, archOf içinde tek satırlık düzeltme (yalnız bu test sayfasında, dosyaya dokunmadan).
(async () => {
  const cv = document.createElement('canvas'); cv.width = 2400; cv.height = 620; const g = cv.getContext('2d');
  const bmw = T.araba('bmw', {}, '#2f7fd6'), hd = Object.assign({}, bmw, { hd: 1 }); try { hdOf(bmw); } catch (e) {} await T.bekle(1800);
  g.fillStyle = '#3a3f4e'; g.fillRect(0, 0, 2400, 620);
  const ciz = (look, x, spin) => { g.save(); g.translate(x, 560); g.scale(360, -360); drawCarSide(g, look, spin); g.restore(); };
  ciz(bmw, 400, .6); ciz(hd, 1200, .6);
  // düzeltme denemesi: hd resmi çamurluk tuvaline sığdırarak çiz
  let yama = 'denenmedi';
  try {
    window.archOf = function (look, dir, img) { const M = archMask(look, dir); if (img.arch) return img.arch; const c = layerCanvas(), k = c.getContext('2d'); k.drawImage(img, 0, 0, c.width, c.height); k.globalCompositeOperation = 'destination-in'; k.drawImage(M, 0, 0); return img.arch = c; };
    const resim = photoPaint(hd, 4); yama = { hdResim: [resim.width, resim.height], onbellekVardi: !!resim.arch }; delete resim.arch; ciz(hd, 2000, .6); yama.yeniArch = [resim.arch.width, resim.arch.height];
  } catch (e) { yama = 'hata: ' + String(e && e.message || e); }
  g.fillStyle = '#fff'; g.font = '700 26px Arial'; g.fillText('normal resim, spin .6 (2,65 kat büyütülmüş)', 60, 40); g.fillText('hd: 1, spin .6 (şimdiki archOf)', 900, 40); g.fillText('hd: 1, spin .6 (archOf düzeltilmiş)', 1700, 40);
  await T.tuval(cv, 'drag-t2-hd');
  T.bitir({ hd: !!hdOf(bmw), yama });
})();
