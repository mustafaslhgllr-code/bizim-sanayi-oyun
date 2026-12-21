// Park tasarımı (t3): kaydırmalı (analog) direksiyon ile düğmeli (aç/kapa) direksiyonu aynı "insan modeli" ile karşılaştırır.
// İnsan modeli: gördüğüne 250 ms geç tepki verir, 10 Hz karar verir, algı ve el gürültüsü vardır. Görev: cebe düz geri girerken 4,5 m içinde yan hatayı ve açıyı sıfırlamak.
// Bu bir modeldir, gerçek oyuncu ölçümü değildir. Oyuna dokunmaz.
(async () => {
  const D = Math.PI / 180, wb = 2.39, DMAX = 35 * D, SR = 3.5, VR = 2.0, EXPO = 1.6, FREN = 4.5, IVME = 2.2, dt = .005;
  let tohum = 12345; const rnd = () => { tohum |= 0; tohum = tohum + 0x6D2B79F5 | 0; let t = Math.imul(tohum ^ tohum >>> 15, 1 | tohum); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const gauss = () => { let a = 0; for (let i = 0; i < 6; i++) a += rnd(); return (a - 3) / Math.sqrt(.5); };
  function kos(tip, kol, gecikme = .25) {
    let x = (rnd() * 2 - 1) * .3, y = 4.5, th = Math.PI / 2 + (rnd() * 2 - 1) * 6 * D, v = 0, st = 0, t = 0, hedef = 0, uSon = 0, karar = 0, tik = 0, bekle = 0, basma = 0, onceki = 0; const gecmis = [];
    const vHedef = -VR * Math.pow(kol, EXPO);
    while (t < 40) {
      gecmis.push([x, th]); const eski = gecmis[Math.max(0, gecmis.length - 1 - Math.round(gecikme / dt))];
      if ((karar -= dt) <= 0) { karar = .1; // insan 10 Hz karar verir
        const eL = eski[0] + 2 * Math.sin(eski[1] - Math.PI / 2) + gauss() * .03, us = Math.max(-1, Math.min(1, 1.5 * eL));
        if (tip === 'analog') hedef = Math.max(-1, Math.min(1, us + gauss() * .06));
        else if (tip === 'dugme') { if (Math.abs(us) > .3) hedef = Math.sign(us); else if (Math.abs(us) < .12) hedef = 0; }
        else { // dugme + kısa tık: büyük hatada basılı tut, küçük hatada 120 ms'lik tıklar
          if (Math.abs(us) > .45) { hedef = Math.sign(us); tik = 0; } else if (tik <= 0 && bekle <= 0 && Math.abs(us) > .1) { hedef = Math.sign(us); tik = .12 + Math.abs(gauss()) * .04; bekle = .35; } else if (tik <= 0) hedef = 0; }
        if (hedef !== onceki && hedef !== 0 && tip !== 'analog') basma++; onceki = hedef; }
      if (tik > 0 && (tik -= dt) <= 0) hedef = 0; bekle -= dt;
      st += Math.max(-SR * dt, Math.min(SR * dt, hedef - st));
      const dur = y + v * Math.abs(v) / (2 * FREN) * -1 <= 0 || y <= 0, hv = dur ? 0 : vHedef, a = Math.abs(hv) < Math.abs(v) ? FREN : IVME; v += Math.max(-a * dt, Math.min(a * dt, hv - v));
      th += v * Math.tan(st * DMAX) / wb * dt; x += v * Math.cos(th) * dt; y += v * Math.sin(th) * dt; t += dt;
      if (dur && v === 0) break;
    }
    return { e: Math.abs(x) * 100, a: Math.abs(th - Math.PI / 2) / D, t, basma };
  }
  const ozet = (tip, kol, gecikme) => { tohum = 777; const R = []; for (let i = 0; i < 400; i++) R.push(kos(tip, kol, gecikme)); const s = k => R.map(r => r[k]).sort((p, q) => p - q), m = (k, q) => s(k)[Math.floor(q * (R.length - 1))];
    return `${tip} kol ${kol} (${(VR * Math.pow(kol, EXPO)).toFixed(2)} m/s): yan hata ort. ${m('e', .5).toFixed(1)} cm, %90 ${m('e', .9).toFixed(1)} cm | açı ort. ${m('a', .5).toFixed(2)}°, %90 ${m('a', .9).toFixed(2)}° | 8 cm ve 1,5° içinde %${Math.round(R.filter(r => r.e <= 8 && r.a <= 1.5).length / 4)} | süre ${m('t', .5).toFixed(1)} sn | basış ${m('basma', .5)}`; };
  const out = []; ['analog', 'dugme', 'dugme+tik'].forEach(tip => [.4, .55, .7, 1].forEach(kol => out.push(ozet(tip, kol))));
  out.push('--- gecikme 350 ms (yavaş oyuncu) ---'); ['analog', 'dugme+tik'].forEach(tip => [.55, .7].forEach(kol => out.push(ozet(tip, kol, .35))));
  T.bitir(out);
})();
