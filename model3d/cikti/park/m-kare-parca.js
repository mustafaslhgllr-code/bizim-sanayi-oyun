// m-kare-parca.js — c-kare.js'i çizimin bir parçası kapatılmış olarak koşar (kare maliyetinin nereye gittiğini bulmak için; oyun dosyasına dokunmaz).
//   p=temiz : parkCiz'in baştaki tam tuval temizliği atlanır.  p=havuz : arabanın ışık havuzları (color-dodge) çizilmez.  p=isikli : 5. katman çizilmez.
//   Diğer parametreler c-kare.js'e gider (n, flush, sure ...). Kare başına ms = (n=3000 süresi - n=1 süresi) / 2999.
(() => {
  const p = (T.q.get('p') || '').split(',');
  if (p.includes('temiz')) { const src = parkCiz.toString(), yeni = src.replace("g.fillStyle = '#12141b'; g.fillRect(0, 0, z.w, z.h);", ''); if (yeni === src) throw new Error('temiz yaması tutmadı'); parkCiz = (0, eval)('(' + yeni + ')'); }
  if (p.includes('havuz')) prkHavuzCiz = () => {};
  if (p.includes('isikli')) prkIsikliCiz = () => {};
  const s = document.createElement('script'); s.src = '/model3d/cikti/park/c-kare.js?' + Date.now(); document.body.appendChild(s);
})();
