'use strict';
// Telefon dik tutulsa da oyun yatay açılır: sayfa 90 derece döndürülür, oyunun kodu ekranı yatay sanır.
// iPhone'da sayfalar ekranı kendisi çeviremediği için çevirmeyi biz yapıyoruz.
(() => {
  const de = document.documentElement, dokunmatik = matchMedia('(hover: none) and (pointer: coarse)').matches;
  const oku = k => { const d = Object.getOwnPropertyDescriptor(window, k) || Object.getOwnPropertyDescriptor(Window.prototype, k); return d && d.get ? () => d.get.call(window) : () => de[k === 'innerWidth' ? 'clientWidth' : 'clientHeight']; };
  const gW = oku('innerWidth'), gH = oku('innerHeight'); // ekranın gerçek ölçüsü
  let yan = false;
  const W = () => gW(), H = () => gH();
  try {
    Object.defineProperty(window, 'innerWidth', { configurable: true, get: () => yan ? H() : W() });
    Object.defineProperty(window, 'innerHeight', { configurable: true, get: () => yan ? W() : H() });
  } catch (e) { /* tarayıcı izin vermezse çevirme kapalı kalır */ }
  // ekran noktasını oyun noktasına çevir: oyunun üstü ekranın sağ kenarında
  const cevir = (x, y) => [y, W() - x];
  const rect0 = Element.prototype.getBoundingClientRect;
  Element.prototype.getBoundingClientRect = function () {
    const r = rect0.call(this); if (!yan) return r;
    return new DOMRect(r.top, W() - r.right, r.height, r.width);
  };
  const OLAY = ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'mousedown', 'mousemove', 'mouseup', 'click', 'wheel', 'contextmenu'];
  OLAY.forEach(t => addEventListener(t, e => {
    if (!yan || e._yan) return; const [x, y] = cevir(e.clientX, e.clientY);
    try { Object.defineProperty(e, 'clientX', { value: x }); Object.defineProperty(e, 'clientY', { value: y }); e._yan = 1; } catch (er) { /* yok say */ }
  }, true));
  function ayarla() {
    const once = yan; yan = dokunmatik && H() > W();
    de.classList.toggle('yan', yan); de.classList.toggle('kisa', (yan ? W() : H()) < 520); // yatay telefon: alçak ekran
    de.style.setProperty('--vw', yan ? H() / 100 + 'px' : '1vw'); de.style.setProperty('--vh', yan ? W() / 100 + 'px' : '1vh');
    const b = document.body; if (b) Object.assign(b.style, yan ? { width: H() + 'px', height: W() + 'px', transform: `translateX(${W()}px) rotate(90deg)` } : { width: '', height: '', transform: '' });
    if (once !== yan || b) dispatchEvent(new Event('yan'));
  }
  window.yanMi = () => yan;
  ayarla(); addEventListener('DOMContentLoaded', ayarla);
  let t; const sonra = () => { ayarla(); clearTimeout(t); t = setTimeout(() => { ayarla(); dispatchEvent(new Event('resize')); }, 350); }; // iPhone dönünce ölçüyü geç verir
  addEventListener('orientationchange', sonra); if (window.visualViewport) visualViewport.addEventListener('resize', () => { const y = yan; ayarla(); if (y !== yan) sonra(); });
  addEventListener('resize', () => { const y = yan; ayarla(); if (y !== yan) sonra(); });
})();
