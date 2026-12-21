// t2 (görsel + ses tasarımı): fizik ölçümleri. Sahne temposu, kamera ve ses aralıkları için sayılar.
(async () => {
  const out = {};
  const iz = (ad, mk) => {
    const r = mk(); r.go = true; let t100 = 0, amax = 0, vOnce = 0; const vites = [], ornek = [];
    for (let i = 0; i < 6000 && r.x < RACE_LEN; i++) {
      vOnce = r.v; stepRunner(r, .01); const a = (r.v - vOnce) / .01; if (a > amax) amax = a;
      if (!t100 && r.v >= 27.78) t100 = r.time; if (r.x > 30) r.nitroOn = true;
      if (rpmOf(r) >= .9) { const g0 = r.g; shiftGear(r); if (r.g !== g0) vites.push({ g: r.g + 1, t: +r.time.toFixed(2), x: Math.round(r.x), kmh: Math.round(r.v * 3.6) }); }
      if (i % 100 === 0) ornek.push([+(i / 100).toFixed(0), Math.round(r.x), Math.round(r.v * 3.6), +rpmOf(r).toFixed(2), r.g + 1]);
    }
    out[ad] = { perf: r.perf, t: +r.time.toFixed(2), t100: +t100.toFixed(2), bitisKmh: Math.round(r.v * 3.6), amax: +amax.toFixed(2), a0: +((4.5 + r.perf * .022) * .55 * r.grip * r.launch * r.light).toFixed(2), vites, ornek };
  };
  const c0 = S.cars[0];
  iz('kayitArabasi', () => carRunner(c0));
  iz('bmwDuz', () => carRunner(T.araba('bmw', {})));
  iz('bmwNitro', () => carRunner(T.araba('bmw', { nitro: 3, tires: 3, sanz: 2, debri: 2 })));
  const tam = {}; Object.keys(UPGRADES).forEach(k => tam[k] = UPGRADES[k].max);
  iz('bugattiTam', () => carRunner(T.araba('bugatti', tam)));
  out.rakipler = RIVALS.map(rv => { const s = runStats(makeRunner({}, rv.perf, { tires: 2 })); return { ad: rv.name, perf: rv.perf, t: +s.t.toFixed(2), t100: +s.t100.toFixed(2), top: s.top, tepki: +(.2 + (1 - rv.skill) * .45).toFixed(2) }; });
  out.kayit = { m: c0.m, c: c0.c, up: c0.up, perf: carPerf(c0), rim: c0.rim, jant: c0.jant, spoiler: c0.spoiler, egz: c0.egz, neon: c0.neon, lvl: S.lvl, beaten: S.beaten, sound: S.sound };
  out.ekran = { en: innerWidth, boy: innerHeight, dpr: devicePixelRatio };
  T.bitir(out);
})();
