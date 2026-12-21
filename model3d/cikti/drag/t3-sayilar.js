// t3 (tasarım, telefon ergonomisi): kanonik fizikten (race.js) sayılar.
// Vites pencereleri (ms), vites anları, hata maliyetleri, rakip süreleri, ekran ölçüleri. Oyunu değiştirmez.
(async () => {
  T.rafDurdur();
  const yuv = (x, n = 3) => +(+x).toFixed(n);
  const kopya = r => Object.assign({}, r);
  const MAXUP = Object.fromEntries(Object.keys(UPGRADES).map(k => [k, UPGRADES[k].max]));
  const arabalar = {
    kayit: S.cars[0],
    broadway: T.araba('broadway'),
    murat: T.araba('murat'),
    i20: T.araba('i20'),
    leon: T.araba('leon'),
    bmw_t2n1: T.araba('bmw', { tires: 2, nitro: 1 }),
    bugatti: T.araba('bugatti'),
    bugatti_max: T.araba('bugatti', MAXUP),
    ejder_max: T.araba('ejder', MAXUP),
  };
  // pol.sh(g): bu viteste hangi devirde vites atılır (1'den büyükse: limitörde (değer - 1) sn bekle). pol.nitroX: nitro kaç metrede. pol.v0: kalkış hızı.
  function kos(r0, pol = {}, dt = .001) {
    const r = kopya(r0); r.go = true; if (pol.v0) r.v = pol.v0; const olay = []; let t100 = 0, lim = 0;
    for (let i = 0; i < 90000 && r.x < RACE_LEN; i++) {
      stepRunner(r, dt);
      if (!t100 && r.v >= 27.78) t100 = r.time;
      r.nitroOn = !pol.nitroYok && r.x > (pol.nitroX === undefined ? 30 : pol.nitroX);
      const rpm = rpmOf(r), hedef = pol.sh ? pol.sh(r.g) : .9;
      if (r.g < 4 && r.cut <= 0) {
        if (hedef <= 1) { if (rpm >= hedef) { const not = shiftGear(r); olay.push({ g: r.g + 1, t: yuv(r.time), x: yuv(r.x, 1), kmh: yuv(r.v * 3.6, 0), not }); } }
        else { if (rpm >= .999) lim += dt; if (lim >= hedef - 1) { lim = 0; const not = shiftGear(r); olay.push({ g: r.g + 1, t: yuv(r.time), x: yuv(r.x, 1), kmh: yuv(r.v * 3.6, 0), not }); } }
      }
    }
    return { t: yuv(r.time), t100: yuv(t100, 2), vson: yuv(r.v * 3.6, 0), gson: r.g + 1, bitti: r.x >= RACE_LEN, olay };
  }
  // Her viteste, vites atılmazsa devir eşiklerine kaç saniyede varılır (vitese girişten itibaren): pencere süreleri
  function pencere(r0, dt = .0005) {
    const r = kopya(r0); r.go = true; const cikti = [];
    const dal = (rr, g) => { const q = kopya(rr), t0 = q.time, es = { e60: 0, e70: 0, yesil: 0, e95: 0, e100: 0 }; q.nitroOn = false;
      for (let i = 0; i < 40000; i++) { stepRunner(q, dt); const rpm = rpmOf(q), t = q.time - t0;
        if (!es.e60 && rpm >= .6) es.e60 = t; if (!es.e70 && rpm >= .7) es.e70 = t; if (!es.yesil && rpm >= q.green) es.yesil = t; if (!es.e95 && rpm >= .95) es.e95 = t; if (!es.e100 && rpm >= .999) { es.e100 = t; break; } if (q.x >= RACE_LEN + 400) break; }
      return { vites: g + 1, girisT: yuv(t0, 2), girisRpm: yuv(rpmOf(rr), 2), sn60: yuv(es.e60, 2), sn70: yuv(es.e70, 2), snYesil: yuv(es.yesil, 2), sn95: yuv(es.e95, 2), sn100: yuv(es.e100, 2), yesilMs: Math.round((es.e95 - es.yesil) * 1000), onMs_70_yesil: Math.round((es.yesil - es.e70) * 1000), onMs_60_yesil: Math.round((es.yesil - es.e60) * 1000), gecMs_95_100: Math.round((es.e100 - es.e95) * 1000) }; };
    cikti.push(dal(r, 0));
    for (let i = 0; i < 90000 && r.x < RACE_LEN; i++) {
      stepRunner(r, dt); r.nitroOn = false;
      if (r.g < 4 && r.cut <= 0 && rpmOf(r) >= .9) { shiftGear(r); if (r.g < 4) cikti.push(dal(r, r.g)); }
    }
    return cikti;
  }
  const sonuc = { ekran: {}, araba: {}, rakip: [], duello: {} };
  for (const [ad, c] of Object.entries(arabalar)) {
    const r = carRunner(c), rs = runStats(carRunner(c)), b = kos(r), sh = f => ({ sh: f });
    const fark = pol => { const k = kos(r, pol); return k.bitti ? yuv(k.t - b.t, 2) : 'bitmedi(' + k.t + ')'; };
    sonuc.araba[ad] = {
      perf: carPerf(c), grip: yuv(r.grip), launch: r.launch, light: r.light, shift: yuv(r.shift, 2), green: yuv(r.green), nitroSn: r.nitroLeft, topKmh: yuv(topSpeed(r) * GEAR_TOP[4] * 3.6, 0),
      runStats: { t: yuv(rs.t, 2), t100: yuv(rs.t100, 2), top: rs.top }, ince: { t: b.t, t100: b.t100, vson: b.vson, gson: b.gson }, vitesAnlari: b.olay.map(o => `${o.g}@${o.t}s/${o.x}m/${o.kmh}kmh`),
      sonVitestenBitise: yuv(b.t - (b.olay.length ? b.olay[b.olay.length - 1].t : 0), 2),
      pencere: pencere(r),
      hata: {
        hepIyi_78: fark(sh(() => .78)), hepGec_97: fark(sh(() => .97)), hepLimitor_03: fark(sh(() => 1.3)), hepErken_60: fark(sh(() => .6)),
        tek1_iyi78: fark(sh(g => g ? .9 : .78)), tek1_gec97: fark(sh(g => g ? .9 : .97)), tek1_lim05: fark(sh(g => g ? .9 : 1.5)), tek1_erken60: fark(sh(g => g ? .9 : .6)),
        tek3_iyi78: fark(sh(g => g === 2 ? .78 : .9)), tek3_lim05: fark(sh(g => g === 2 ? 1.5 : .9)), tek3_erken60: fark(sh(g => g === 2 ? .6 : .9)),
        yesilBasi: fark(sh(() => r.green + .001)), yesilSonu_949: fark(sh(() => .949)),
        hicVites: (() => { const k = kos(r, sh(() => 99)); return { t: k.t, bitti: k.bitti, kmh: k.vson }; })(),
        v0_1: fark({ v0: 1 }), v0_2: fark({ v0: 2 }), v0_3: fark({ v0: 3 }),
        nitro0: fark({ nitroX: 0 }), nitro100: fark({ nitroX: 100 }), nitro200: fark({ nitroX: 200 }), nitroYok: fark({ nitroYok: true }),
      },
    };
  }
  // Rakipler: stepRival ile (oyundaki gibi 1/240 sn adım), reaksiyon dahil
  const benim = runStats(carRunner(S.cars[0])).t;
  const rk = (rv, n = 150) => { const ts = []; let v = 0; for (let k = 0; k < n; k++) { const f = makeRunner({}, rv.perf, { tires: 2 }); f.go = true; let i = 0; while (f.x < RACE_LEN && i++ < 30000) stepRival(f, 1 / 240, rv.skill); ts.push(f.time); v += f.v; } ts.sort((a, b) => a - b);
    const oto = runStats(makeRunner({}, rv.perf, { tires: 2 })).t, reak = .2 + (1 - rv.skill) * .45;
    return { ad: rv.name, perf: rv.perf, skill: rv.skill, reaksiyon: yuv(reak), otoT: yuv(oto, 2), enIyi: yuv(ts[0], 2), ortanca: yuv(ts[n >> 1], 2), enKotu: yuv(ts[n - 1], 2), bitisKmh: yuv(v / n * 3.6, 0), cizgiyeToplamOrtanca: yuv(ts[n >> 1] + reak, 2) }; };
  RIVALS.forEach(rv => { const q = rk(rv), d = q.otoT - benim; q.kayitArabasinaGore = d > .5 ? 'kolay' : d > -.25 ? 'basa bas' : 'zor'; sonuc.rakip.push(q); });
  for (const ad of ['kayit', 'bmw_t2n1', 'bugatti', 'bugatti_max']) { const c = arabalar[ad], rv = duelRival(c), q = rk(rv, 60); sonuc.duello[ad] = { benimPerf: carPerf(c), benimT: yuv(runStats(carRunner(c)).t, 2), baronPerf: rv.perf, baronOrtanca: q.ortanca, baronReak: q.reaksiyon, acik: yuv(q.ortanca + q.reaksiyon - runStats(carRunner(c)).t, 2) }; }
  const cs = getComputedStyle(document.documentElement);
  sonuc.ekran = { en: innerWidth, boy: innerHeight, dpr: devicePixelRatio, dokunmatik: matchMedia('(hover: none), (pointer: coarse)').matches, yan: typeof yanMi === 'function' && yanMi(), kisa: document.documentElement.classList.contains('kisa'), sl: cs.getPropertyValue('--sl'), sr: cs.getPropertyValue('--sr'), st: cs.getPropertyValue('--st'), sb: cs.getPropertyValue('--sb'), kayitSeviye: S.lvl, yenilen: S.beaten, yaris: S.stats.races, lastikParca: S.cars[0].parts.lastik };
  T.bitir(sonuc);
})();
