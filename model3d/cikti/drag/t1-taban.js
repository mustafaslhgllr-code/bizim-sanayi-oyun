// t1-taban: race.js fiziğinin taban ölçümleri (tasarım için). Oyuna dokunmaz, sadece hesap yapar.
(async () => {
  const r2 = n => Math.round(n * 1000) / 1000;
  const arabalar = {
    r9: S.cars[0],
    leon: T.araba('leon', { engine: 2, tires: 1 }),
    bugatti: T.araba('bugatti', { engine: 5, turbo: 4, tires: 3, nitro: 2, sanz: 2 }),
  };
  const out = { arabalar: {}, rakipler: [] };
  // kendi koşum: dt, vites devri, nitro noktası verilebilir
  const kos = (mk, dt, vit, nitroX) => {
    const r = mk(); r.go = true; let t100 = 0, t18 = 0, g1 = 0, n = 0; const notlar = [];
    while (r.x < RACE_LEN && n++ < 200000) {
      stepRunner(r, dt);
      if (!t100 && r.v >= 27.78) t100 = r.time;
      if (!t18 && r.x >= 18.3) t18 = r.time;
      if (nitroX !== null && r.x > nitroX) r.nitroOn = true;
      if (rpmOf(r) >= vit) { const g = r.g, q = shiftGear(r); if (q) { notlar.push(q[0] + '@' + r2(r.time)); if (g === 0) g1 = r.time; } }
    }
    return { t: r2(r.time - (r.x - RACE_LEN) / r.v), t100: r2(t100), t18: r2(t18), g1: r2(g1), vson: r2(r.v * 3.6), vites: r.g + 1, notlar: notlar.join(' ') };
  };
  for (const [ad, c] of Object.entries(arabalar)) {
    const mk = () => carRunner(c), rs = runStats(mk()), r = mk();
    out.arabalar[ad] = {
      perf: carPerf(c), grip: r2(r.grip), launch: r.launch, light: r.light, shift: r2(r.shift), green: r2(r.green), nitro: r.nitroLeft,
      A: r2(4.5 + r.perf * .022), a0: r2((4.5 + r.perf * .022) * .55 * r.grip * r.launch * r.light), vtop1: r2(topSpeed(r) * GEAR_TOP[0]), vtop: r2(topSpeed(r) * GEAR_TOP[4] * 3.6),
      runStats: { t: r2(rs.t), t100: r2(rs.t100), top: rs.top },
      dt240_90: kos(mk, 1 / 240, .9, 30),
      dt240_95: kos(mk, 1 / 240, .949, 30),
      dt240_84: kos(mk, 1 / 240, r.green + .001, 30),
      dt240_99: kos(mk, 1 / 240, .99, 30),
      dt240_70: kos(mk, 1 / 240, .7, 30),
      dt240_60: kos(mk, 1 / 240, .6, 30),
      nitro0: kos(mk, 1 / 240, .9, 0),
      nitro100: kos(mk, 1 / 240, .9, 100),
      nitro200: kos(mk, 1 / 240, .9, 200),
      nitroYok: kos(mk, 1 / 240, .9, null),
    };
  }
  // rakipler: runStats süresi + stepRival ile 300 koşunun dağılımı (tepki dahil toplam)
  const liste = RIVALS.map((rv, i) => [i, rv]);
  for (const [i, rv] of liste) {
    const mk = () => makeRunner({}, rv.perf, { tires: 2 });
    const rs = runStats(mk()), tepki = .2 + (1 - rv.skill) * .45, et = [];
    for (let k = 0; k < 300; k++) { const f = mk(); f.go = true; let n = 0; while (f.x < RACE_LEN && n++ < 200000) stepRival(f, 1 / 240, rv.skill); et.push(f.time - (f.x - RACE_LEN) / f.v); }
    et.sort((a, b) => a - b);
    out.rakipler.push({ i, ad: rv.name, perf: rv.perf, skill: rv.skill, runStats: r2(rs.t), t100: r2(rs.t100), top: rs.top, tepki: r2(tepki), etMin: r2(et[0]), etOrt: r2(et.reduce((a, b) => a + b, 0) / et.length), etMax: r2(et[et.length - 1]), toplamOrt: r2(et.reduce((a, b) => a + b, 0) / et.length + tepki) });
  }
  T.bitir(out);
})();
