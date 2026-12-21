// d-perf.js — kare maliyeti (duvar saati ile, runner dışından ölçülür): b-park.js usta n=1 parkKare üstünden sürer.
// ciz=0: parkCiz boş (taban). ciz=1: gerçek çizim. Kare sayısı ve kamera ölçeği raporlanır. Ayrıca kamera: bölüm başına ölçek ve arabanın ekran kenarına taşması.
(() => {
  const q = T.q, ciz = q.get('ciz') !== '0', anaBitir = T.bitir, anaQ = T.q; let kareN = 0; const kam = {};
  const eB = parkBaslat; window.parkBaslat = (...a) => { eB(...a); if (prk) prk.hafifSabit = true; };
  const eC = parkCiz; window.parkCiz = now => { kareN++; if (ciz) eC(now); };
  const eK = parkKare; window.parkKare = now => { eK(now); const d = prk; if (!d || d.faz !== 'surus' || !d.dz) return; const z = d.dz, K = d.kam, B = d.B, s = d.sek, co = Math.cos(d.th), si = Math.sin(d.th);
    const m = kam[d.bolum] || (kam[d.bolum] = { bas: K.s, son: 0, tasma: -1e9 }); m.son = K.s;
    for (const [u, v] of [[s.x0, -s.hw], [s.x1, -s.hw], [s.x1, s.hw], [s.x0, s.hw]]) { const X = K.cx + (d.x + co * u - si * v - B.kam.x) * K.s, Y = K.cy + (d.y + si * u + co * v - B.kam.y) * K.s; m.tasma = Math.max(m.tasma, 8 - X, X - (z.w - 8), 54 - Y, Y - (z.h - 2)); } };
  T.q = new URLSearchParams('mod=oyun&b=usta&n=1&rakip=1');
  T.bitir = v => { T.bitir = anaBitir; T.q = anaQ; window.parkKare = eK; window.parkCiz = eC; window.parkBaslat = eB;
    for (const k in kam) for (const a in kam[k]) kam[k][a] = Math.round(kam[k][a] * 100) / 100;
    T.bitir({ ciz, kareN, kam, ozet: v && v.ozet, kosu: v && v.kosular }); };
  const s = document.createElement('script'); s.src = '/model3d/cikti/park/b-park.js?' + Date.now(); document.body.appendChild(s);
})();
