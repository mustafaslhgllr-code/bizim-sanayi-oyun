// x-elfreni: "PARK ET"e basan parmak puan kartı açılınca (düğme gizlenir) dışarıda kalkar; sonraki bölümde gaz çalışmalı.
(async () => {
  const out = {};
  try {
    T.rafDurdur(); turBaslat('park', 0);
    const d = prk, orta = k => [k.x + k.w / 2, k.y + k.h / 2], GW = document.documentElement.clientWidth;
    const bas = (el, tip, x, y, id) => (yanMi() ? T.isaret(el, tip, GW - y, x, id) : T.isaret(el, tip, x, y, id)); // dik telefonda ekran noktası
    T.kare(parkKare, 90);
    let no = 10;
    for (const b of [1, 2, 3]) {
      const x0 = d.x, z = d.dz, [gx, gy] = orta(z.gaz), id = no++;
      bas(d.el, 'pointerdown', gx, gy, id); T.kare(parkKare, 40);
      out['bolum' + d.bolum] = { hiz: +d.v.toFixed(2), yol: +Math.abs(d.x - x0).toFixed(2), el: d.gir.el };
      bas(d.el, 'pointerup', gx, gy, id);
      if (b === 3) break;
      const h = d.B.hedef; d.x = h.x - d.sek.cx * Math.cos(h.th); d.y = h.y - d.sek.cx * Math.sin(h.th); d.th = h.th; d.v = 0; T.kare(parkKare, 30);
      const [ex, ey] = orta(z.elk), e = no++;
      bas(d.elb, 'pointerdown', ex, ey, e); T.kare(parkKare, 10); out['kart' + b] = d.faz;
      // telefonda: düğme artık görünmüyor, parmağın kalkışı altındaki tuvale gelir (ya da T.q kayip=1 ise hiç gelmez)
      if (T.q.get('kayip') !== '1') bas(d.cv, 'pointerup', ex, ey, e);
      T.kare(parkKare, 90); d.devb.click(); T.kare(parkKare, 90);
    }
  } catch (e) { out.hata = String(e && e.stack || e); }
  T.bitir(out);
})();
