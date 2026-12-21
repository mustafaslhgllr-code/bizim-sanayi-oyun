// k1-ortu.js — denetçi: b-park.js usta (ve istenirse orta / acemi) botu gerçek oyunda sürerken HER KAREDE kendi arabanın ve hedef kutunun ekrandaki
// gövdesinin ne kadarı dokunmatik kumandaların (simit dairesi, D/R, GAZ, FREN, EL FRENİ) altında kalıyor. -Telefon / -Dik ile.
//   -Ek "b=usta&n=1&sure=..."
(() => {
  const q = T.q, anaBitir = T.bitir, ist = {}; let kare = 0;
  const icinde = (z, X, Y) => { const t = z.tek; if (Math.hypot(X - t.x - t.w / 2, Y - t.y - t.h / 2) <= t.w / 2) return 'tek';
    for (const ad of ['vit', 'gaz', 'fren', 'elk']) { const k = z[ad]; if (ad === 'elk' ? Math.hypot(X - k.x - k.w / 2, Y - k.y - k.h / 2) <= k.w / 2 : X >= k.x && X <= k.x + k.w && Y >= k.y && Y <= k.y + k.h) return ad; } return ''; };
  const orn = (cx, cy, th, hl, hw, K, B, z) => { let n = 0, ic = 0; const kim = {}; const co = Math.cos(th), si = Math.sin(th);
    for (let i = 0; i <= 8; i++) for (let j = 0; j <= 4; j++) { const u = -hl + 2 * hl * i / 8, v = -hw + 2 * hw * j / 4, X = K.cx + (cx + co * u - si * v - B.kam.x) * K.s, Y = K.cy + (cy + si * u + co * v - B.kam.y) * K.s; n++;
      const a = icinde(z, X, Y); if (a) { ic++; kim[a] = 1; } } return [ic / n, Object.keys(kim).join('+')]; };
  const eC = parkCiz; window.parkCiz = now => { eC(now); const d = prk; if (!d || d.faz !== 'surus' || !d.dz || !d.dz.tek) return; kare++;
    const K = d.kam, B = d.B, s = d.sek, z = d.dz, k = 'b' + d.bolum, o = ist[k] || (ist[k] = { kare: 0, arabaKare: 0, arabaMax: 0, arabaNe: '', arabaPoz: '', hedefKare: 0, hedefMax: 0, hedefNe: '' }); o.kare++;
    const [fa, na] = orn(d.x + s.cx * Math.cos(d.th), d.y + s.cx * Math.sin(d.th), d.th, s.hl, s.hw, K, B, z);
    if (fa > 0) { o.arabaKare++; if (fa > o.arabaMax) { o.arabaMax = +fa.toFixed(3); o.arabaNe = na; o.arabaPoz = `x${d.x.toFixed(2)} y${d.y.toFixed(2)} th${(d.th * 57.3).toFixed(0)} s${K.s.toFixed(1)} t${d.t.toFixed(1)}`; } }
    const h = B.hedef, [fh, nh] = orn(h.x, h.y, h.th, h.hl, h.hw, K, B, z);
    if (fh > 0) { o.hedefKare++; if (fh > o.hedefMax) { o.hedefMax = +fh.toFixed(3); o.hedefNe = nh + ` t${d.t.toFixed(1)}`; } } };
  T.bitir = v => anaBitir({ ozet: v && v.ozet, kosu: v && v.kosular, ortu: ist, kare });
  const s = document.createElement('script'); s.src = '/model3d/cikti/park/b-park.js?' + Date.now(); document.body.appendChild(s);
})();
