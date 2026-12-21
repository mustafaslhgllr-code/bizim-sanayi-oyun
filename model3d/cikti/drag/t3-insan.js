// t3 (tasarım): "insan" modeliyle vites zamanlaması. Oyuncu her viteste yeşil bölgenin bir noktasını hedefler, parmağı sigma ms sapar.
// Kanonik fizikle (race.js) süre kaybı ve MÜKEMMEL oranı: hangi arabada 1. vites penceresi ne kadar zor? Oyunu değiştirmez.
(async () => {
  T.rafDurdur();
  const yuv = (x, n = 2) => +(+x).toFixed(n), kopya = r => Object.assign({}, r);
  const MAXUP = Object.fromEntries(Object.keys(UPGRADES).map(k => [k, UPGRADES[k].max]));
  const arabalar = { kayit: S.cars[0], i20: T.araba('i20'), bmw_t2n1: T.araba('bmw', { tires: 2, nitro: 1 }), bugatti: T.araba('bugatti'), bugatti_max: T.araba('bugatti', MAXUP) };
  const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const DT = .002;
  // bu viteste devir "hedef"e kaç saniye sonra varır (vites atmadan)
  const varis = (r, hedef) => { const q = kopya(r); const t0 = q.time; for (let i = 0; i < 20000; i++) { stepRunner(q, DT); q.nitroOn = q.x > 30; if (rpmOf(q) >= hedef) return q.time - t0; if (q.x > RACE_LEN + 300) break; } return 99; };
  // nitro yanarken yeşil pencere kaç ms? (1. ve 2. vites; nitro kalkıştan itibaren açık ve bitmiyor varsayımıyla üst sınır)
  const pencereMs = (c, g, nitro) => { const q = carRunner(c); q.go = true; q.g = g; q.v = g ? topSpeed(q) * GEAR_TOP[g - 1] * .9 : 0; q.nitroLeft = nitro ? 99 : 0; q.nitroOn = nitro; let a = 0, b = 0; for (let i = 0; i < 40000; i++) { stepRunner(q, .0005); const rpm = rpmOf(q); if (!a && rpm >= q.green) a = q.time; if (rpm >= .95) { b = q.time; break; } } return Math.round((b - a) * 1000); };
  function kos(r0, sigma, hedefFn) {
    const r = kopya(r0); r.go = true; const notlar = []; let planT = r.time + varis(r, hedefFn(r)) + gauss() * sigma;
    for (let i = 0; i < 60000 && r.x < RACE_LEN; i++) {
      stepRunner(r, DT); r.nitroOn = r.x > 30;
      if (r.g < 4 && r.cut <= 0 && r.time >= planT) { const n = shiftGear(r); notlar.push(n); if (r.g < 4) planT = r.time + varis(r, hedefFn(r)) + gauss() * sigma; }
    }
    return { t: r.time, notlar };
  }
  const sonuc = {};
  for (const [ad, c] of Object.entries(arabalar)) {
    const r = carRunner(c), ideal = kos(r, 0, () => .9).t, satir = { ideal: yuv(ideal), yesilOrta: yuv(kos(r, 0, q => (q.green + .95) / 2).t - ideal, 3), yesilUst: yuv(kos(r, 0, () => .94).t - ideal, 3) };
    for (const [etiket, sigma] of [['usta_40ms', .04], ['iyi_70ms', .07], ['acemi_110ms', .11], ['dagınık_180ms', .18]]) {
      const N = 300, fark = [], muk = [0, 0, 0, 0], say = [0, 0, 0, 0]; let hepMuk = 0;
      for (let k = 0; k < N; k++) { const s = kos(r, sigma, q => (q.green + .95) / 2); fark.push(s.t - ideal); s.notlar.forEach((n, g) => { say[g]++; if (n && n[0] === 'M') muk[g]++; }); if (s.notlar.every(n => n && n[0] === 'M')) hepMuk++; }
      fark.sort((a, b) => a - b);
      satir[etiket] = { ortFark: yuv(fark.reduce((a, b) => a + b, 0) / N), ortanca: yuv(fark[N >> 1]), p90: yuv(fark[Math.floor(N * .9)]), enKotu: yuv(fark[N - 1]), mukemmelYuzde: muk.map((m, g) => say[g] ? Math.round(100 * m / say[g]) : null), hepsiMukemmelYuzde: Math.round(100 * hepMuk / N) };
    }
    sonuc[ad] = satir;
  }
  // Kalkış bandı: gecikmeli "bas-bırak" denetimi (tepki gecikmesi d). İbre bandın içinde kalma oranı = (min(au,B/2)+min(ad,B/2))/(au+ad)
  const bant = (yuk, ins, B, d) => { const au = yuk * d, ad = ins * d; return Math.round(100 * (Math.min(au, B / 2) + Math.min(ad, B / 2)) / (au + ad)); };
  sonuc.kalkisBandi = { 'hizli(0.75/0.55,B0.16)': { d180: bant(.75, .55, .16, .18), d250: bant(.75, .55, .16, .25) }, 'yavas(0.60/0.45,B0.18)': { d180: bant(.6, .45, .18, .18), d250: bant(.6, .45, .18, .25) }, 'yavas(0.50/0.40,B0.20)': { d180: bant(.5, .4, .2, .18), d250: bant(.5, .4, .2, .25) } };
  sonuc.nitroluPencereMs = Object.fromEntries([['murat', T.araba('murat', { nitro: 1 })], ['i20', T.araba('i20', { nitro: 1 })], ['bmw', T.araba('bmw', { nitro: 1 })], ['bugatti', T.araba('bugatti', { nitro: 1 })]].map(([ad, c]) => [ad, { v1: pencereMs(c, 0, false), v1_nitro: pencereMs(c, 0, true), v2: pencereMs(c, 1, false), v2_nitro: pencereMs(c, 1, true) }]));
  T.bitir(sonuc);
})();
