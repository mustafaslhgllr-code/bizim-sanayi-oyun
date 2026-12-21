// Drift fiziğini otomatik sürücüyle dener (yalnızca test sayfasında kullanılır).
window.sim = function (policy, car, sure = 50, ayar = {}) {
  if (drf) { drf.el.remove(); drf = null; }
  const _raf = window.requestAnimationFrame, _s = window.sfx; window.requestAnimationFrame = () => 0; window.sfx = () => {};
  driftBaslat(0, DRIFTCI[0], car || S.cars[0]); const d = drf; Object.assign(d, ayar); d.faz = 'surus';
  const log = []; let t = 0, kayT = 0, crash = 0, spin = 0, vTop = 0; const dt = 1 / 240, st = {};
  const yz = driftYazi; driftYazi = (a) => { if (/Spin/.test(a)) spin++; if (/Çarp/.test(a)) crash++; };
  while (t < sure) { policy(d, t, st); driftAdim(dt); t += dt; if (d.kay) kayT += dt; vTop = Math.max(vTop, d.hiz);
    if (Math.round(t / dt) % 480 === 0) log.push([+t.toFixed(0), +d.hiz.toFixed(0), +(d.aci * 57.3).toFixed(0), d.kay ? 1 : 0, Math.round(d.puan + d.seri), d.carpan, Math.round(d.x), Math.round(d.y)].join('/')); }
  driftBanka(); driftYazi = yz;
  const out = { puan: Math.round(d.puan), kayT: +kayT.toFixed(1), crash, spin, enIyi: d.enIyi, vTop: +vTop.toFixed(1), P: d.P, vmax: d.vmax, k: +d.k.toFixed(2), log: log.join(' ') };
  d.el.remove(); drf = null; window.requestAnimationFrame = _raf; window.sfx = _s; if (typeof engineSound === 'function') engineSound(0); return out;
};
// usta: merkezin etrafında saat yönünde döner, el freniyle kaydırır, açıyı direksiyonla tutar
window.botUsta = (hedefAci = .65, R = 13, M = 50) => (d, t, st) => {
  const fx = Math.cos(d.th), fy = Math.sin(d.th), vf = d.vx * fx + d.vy * fy, vl = -d.vx * fy + d.vy * fx, beta = Math.atan2(vl, Math.abs(vf) + .01);
  const dx = d.x - M, dy = d.y - 35, r = Math.hypot(dx, dy), yon = Math.atan2(dy, dx) + Math.PI / 2 + Math.max(-.7, Math.min(.7, (r - R) * .08)), vyon = Math.atan2(d.vy, d.vx);
  let e = yon - (d.hiz > 2 ? vyon : d.th); e = Math.atan2(Math.sin(e), Math.cos(e));
  const T = { gaz: true };
  if (!d.kay) { T.sag = e > .04; T.sol = e < -.04; if (d.hiz > 12 && Math.abs(e) < .5 && !(st.el > t)) st.el = t + .35; if (st.el > t) { T.el = true; T.sag = true; T.sol = false; } }
  else { const a = -beta; // sağa dönerken pozitif
    const iste = hedefAci + Math.max(-.3, Math.min(.3, e * .8)); T.sag = a < iste - .05; T.sol = a > iste + .08; if (a > 1.2) T.gaz = false; }
  d.tus = T;
};
// acemi: gaz + hep sağ, ara sıra el freni
window.botAcemi = (d, t) => { d.tus = { gaz: true, sag: t % 6 > 2, el: t % 6 > 2 && t % 6 < 2.4 }; };
