// d-ekran.js — bağımsız doğrulayıcının ekran resimleri. b-park.js oyun kipini (usta bot, klavye) gerçek oyunda çalıştırır; prk.hafifSabit = true (tam görünüş).
//   dur=1s|2s|3s : geri manevranın ortası.  dur=1k|2k|3k : kart (40 kare daha beklenir, sayaç dolsun).  sonuc=1 : tam oyun, GERÇEK sonuç penceresi açık kalır.
//   bolumCiz=N : N'den önceki bölümler çizilmez (sadece hız için; mantık aynı).
(() => {
  const q = T.q, gercek = turSonuc, no = +(q.get('bolumCiz') || 1), anaBitir = T.bitir;
  const eB = parkBaslat; window.parkBaslat = (...a) => { eB(...a); if (prk) prk.hafifSabit = true;
    if (q.get('sonuc') === '1') { const bp = turSonuc; if (!bp.__s) { const s2 = (...x) => { bp(...x); gercek(...x); }; s2.__s = 1; turSonuc = s2; } } };
  const eC = parkCiz; window.parkCiz = now => { if (prk && prk.bolum >= no) eC(now); };
  T.bitir = v => { if (v && /k$/.test(v.dur || '') && prk) for (let i = 0; i < 40 && prk; i++) T.kare(parkKare, 1);
    const d = prk; anaBitir(Object.assign({}, v, { kosular: undefined, prk: d ? { faz: d.faz, bolum: d.bolum, hafif: d.hafif, x: +d.x.toFixed(2), y: +d.y.toFixed(2), vites: d.vites, v: +d.v.toFixed(2), sens: d.sens.map(a => +a.toFixed(2)) } : null,
      panel: (document.getElementById('pbody') || {}).textContent || '' })); };
  const s = document.createElement('script'); s.src = '/model3d/cikti/park/b-park.js?' + Date.now(); document.body.appendChild(s);
})();
