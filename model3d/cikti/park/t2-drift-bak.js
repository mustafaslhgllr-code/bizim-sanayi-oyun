// t2 (park tasarımcısı, görsel mercek): drift oyununun görünüşüne bakar, ölçü ve hız verilerini toplar.
(async () => {
  const ad = T.q.get('cikis') || 'park-t2-drift';
  const car = T.araba('broadway', {}, '#e4432f');
  T.rafDurdur();
  driftBaslat(0, DRIFTCI[0], car);
  T.kare(driftKare, 200);
  T.tus('ArrowUp');
  T.kare(driftKare, 150);
  T.tus('ArrowRight');
  T.kare(driftKare, 40);
  const cv = drf.cv, w = cv.clientWidth, h = cv.clientHeight, s = Math.max(w / 58, h / 36);
  await T.tuval(cv, ad);
  const dug = [...drf.el.querySelectorAll('button')].map(b => { const r = b.getBoundingClientRect(); return { k: b.dataset.k || b.className, x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), gorunur: getComputedStyle(b.parentElement).display !== 'none' }; });
  T.bitir({ w, h, olcek: +s.toFixed(2), dpr: devicePixelRatio, cvW: cv.width, cvH: cv.height, sek: drf.sek, hiz: +drf.hiz.toFixed(2), dug, yan: typeof yanMi === 'function' && yanMi(), en: innerWidth, boy: innerHeight });
})();
