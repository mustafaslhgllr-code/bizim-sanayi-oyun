// Park tasarımı (t3): önerilen iki kaydırmalı kumandanın (direksiyon + hız kolu) dokunma mantığı. Geçici bir katmanda sınanır, oyuna dokunmaz.
// Kural: rayın içine basılırsa merkez = rayın ortası (uca basmak = tam kırmak), dışına basılırsa merkez = basılan yer; parmak yolu aşarsa merkez peşinden gelir.
(async () => {
  const el = document.createElement('div'); el.style.cssText = 'position:fixed;inset:0;z-index:99;touch-action:none'; document.body.appendChild(el);
  const DIR = { id: null, ox: 0, oy: 0, u: 0, yol: 56, olu: 5, kutu: { x: 22, y: 277, w: 176, h: 64 }, yatay: true };
  const KOL = { id: null, ox: 0, oy: 0, u: 0, yol: 48, olu: 8, kutu: { x: 722, y: 181, w: 64, h: 160 }, yatay: false };
  const yer = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, r.width]; };
  const oyna = e => [DIR, KOL].forEach(p => { if (p.id !== e.pointerId) return; const [x, y] = yer(e); let d = p.yatay ? x - p.ox : p.oy - y;
    if (Math.abs(d) > p.yol) { const fazla = d - Math.sign(d) * p.yol; if (p.yatay) p.ox += fazla; else p.oy -= fazla; d = Math.sign(d) * p.yol; }
    p.u = Math.abs(d) <= p.olu ? 0 : Math.sign(d) * (Math.abs(d) - p.olu) / (p.yol - p.olu); });
  el.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; const [x, y, w] = yer(e), p = x < w * .42 ? DIR : x > w * .58 ? KOL : null; if (!p || p.id !== null) return;
    const k = p.kutu, icinde = x >= k.x && x <= k.x + k.w && y >= k.y && y <= k.y + k.h; p.id = e.pointerId; p.ox = icinde ? k.x + k.w / 2 : x; p.oy = icinde ? k.y + k.h / 2 : y; oyna(e); try { el.setPointerCapture(e.pointerId); } catch (er) { /* sahte işaretçi yakalanamaz */ } e.preventDefault(); });
  el.addEventListener('pointermove', oyna);
  ['pointerup', 'pointercancel'].forEach(t => el.addEventListener(t, e => [DIR, KOL].forEach(p => { if (p.id === e.pointerId) { p.id = null; p.u = 0; } })));
  const yan = typeof yanMi === 'function' && yanMi(), W = document.documentElement.clientWidth, ekran = (gx, gy) => yan ? [W - gy, gx] : [gx, gy];
  const olay = (tip, gx, gy, id) => T.isaret(el, tip, ...ekran(gx, gy), id), d2 = v => Math.round(v * 100) / 100, log = [], yazdir = ad => log.push(`${ad}: dir ${d2(DIR.u)} kol ${d2(KOL.u)}`);
  olay('pointerdown', 110, 309, 1); yazdir('1 ray ortasına bas');                 // 0
  olay('pointermove', 138, 300, 1); yazdir('1 sağa 28 px');                        // (28-5)/51 = .45
  olay('pointerdown', 754, 200, 2); yazdir('2 kolun üst ucuna bas (İLERİ)');       // ray içi: merkez 261, d=61 -> 1
  olay('pointermove', 754, 290, 2); yazdir('2 aşağı çek (GERİ)');                  // merkez 248'e kaydı (takip), d = 248-290 = -42 -> -(42-8)/40 = -.85
  olay('pointermove', 190, 320, 1); yazdir('1 sağa 80 px (merkez peşinden gelir)');// 1
  olay('pointermove', 134, 320, 1); yazdir('1 geri 56 px: tam orta');              // 0
  olay('pointerdown', 300, 150, 3); yazdir('3 üçüncü parmak sol bölgede: yok sayılır');
  olay('pointerup', 754, 290, 2); yazdir('2 kalktı: kol sıfır, direksiyon kalır');
  olay('pointermove', 100, 320, 1); yazdir('1 sola 34 px');                        // -(34-5)/51 = -.57
  olay('pointerup', 100, 320, 1); yazdir('1 kalktı');
  olay('pointerdown', 40, 309, 4); yazdir('4 rayın sol ucuna bas (◀): tam sol');   // merkez 110, d=-70 -> -1
  olay('pointerup', 40, 309, 4);
  olay('pointerdown', 260, 120, 5); olay('pointermove', 290, 120, 5); yazdir('5 ray dışında bas, 30 px sağa: göreli'); // (30-5)/51=.49
  olay('pointerup', 290, 120, 5);
  olay('pointerdown', 406, 200, 6); yazdir('6 ortadaki ölü şerit: hiçbir şey');
  T.bitir({ yan, log });
})();
