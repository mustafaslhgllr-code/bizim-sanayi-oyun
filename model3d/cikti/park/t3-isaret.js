// Park tasarımı (t3): kaydırmalı düğme (koordinat okuyan) dik telefonda ve testte doğru çalışır mı? Sadece geçici bir kutu ekler.
(async () => {
  const el = document.createElement('div'); el.style.cssText = 'position:fixed;left:100px;top:200px;width:176px;height:64px;z-index:99;background:#f00;touch-action:none'; document.body.appendChild(el);
  const kayit = []; ['pointerdown', 'pointermove', 'pointerup'].forEach(t => el.addEventListener(t, e => kayit.push([t, Math.round(e.clientX), Math.round(e.clientY), e.pointerId].join(' '))));
  const r = el.getBoundingClientRect(), yan = typeof yanMi === 'function' && yanMi(), W = document.documentElement.clientWidth;
  T.isaret(el, 'pointerdown');                                   // 1) koordinatsız: düğmenin ortası (T.isaret kendi hesaplar)
  T.isaret(el, 'pointermove', r.left + 30, r.top + 10, 1);       // 2) oyun koordinatı verilirse
  const ekran = (gx, gy) => yan ? [W - gy, gx] : [gx, gy];       // 3) gerçek ekran koordinatına çevrilirse
  const [sx, sy] = ekran(r.left + 30, r.top + 10); T.isaret(el, 'pointermove', sx, sy, 1);
  let yakala = 'ok'; try { el.setPointerCapture(1); } catch (e) { yakala = e.name; }
  T.isaret(el, 'pointerdown', ...ekran(r.left + 150, r.top + 40), 2); // ikinci parmak
  T.isaret(el, 'pointerup', ...ekran(r.left + 30, r.top + 10), 1);
  T.bitir({ yan, gercekEn: W, innerW: innerWidth, innerH: innerHeight, kutu: [r.left, r.top, r.width, r.height].map(Math.round), beklenen: { orta: [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)], nokta: [Math.round(r.left + 30), Math.round(r.top + 10)] }, kayit, setPointerCapture: yakala, guvenliAlan: ['--sl', '--sr', '--st', '--sb'].map(k => k + '=' + getComputedStyle(document.documentElement).getPropertyValue(k).trim()) });
})();
