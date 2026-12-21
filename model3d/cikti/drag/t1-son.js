// t1-son: t1-ortak.js modelinin son ölçümleri. Kare kare (60 fps, 4 alt adım) botlar; rapor için sayılar.
(async () => {
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/model3d/cikti/drag/t1-ortak.js?' + Date.now(); s.onload = ok; s.onerror = () => no(new Error('t1-ortak yüklenemedi')); document.body.appendChild(s); });
  const M = T1M, r3 = n => Math.round(n * 1000) / 1000, r2 = n => Math.round(n * 100) / 100, sik = (a, lo, hi) => Math.max(lo, Math.min(hi, a));
  Object.keys(M).forEach(k => { const v = T.q.get(k); if (typeof M[k] === 'number' && v !== null && v !== '' && isFinite(+v)) M[k] = +v; });
  const kip = T.q.get('kip') || 'hepsi';
  let tohum = 4242; const rs = () => { tohum |= 0; tohum = tohum + 0x6D2B79F5 | 0; let t = Math.imul(tohum ^ tohum >>> 15, 1 | tohum); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const gauss = () => { let a = 0; for (let i = 0; i < 6; i++) a += rs(); return (a - 3) / Math.sqrt(.5); };
  const ozet = a => { const s = a.slice().sort((x, y) => x - y); return `ort ${r2(s.reduce((x, y) => x + y, 0) / s.length)} [${r2(s[0])} .. ${r2(s[s.length - 1])}] p10 ${r2(s[Math.floor(s.length * .1)])} p90 ${r2(s[Math.floor(s.length * .9)])}`; };
  const say = (o, k) => { o[k] = (o[k] || 0) + 1; };

  const botYap = o => {
    let onceki = 0; const gecmis = []; let v2 = -1, basT = null;
    return d => {
      const me = d.me, tKalk = d.yesilT + o.rt;
      if (!me.go) {
        if (o.gazKip === 'zamanli') { if (basT === null) basT = Math.max(tKalk, d.yesilT) - M.sureDev(sik(o.hedefDev, .2, .99)) + (o.basHata || 0); d.gaz = d.t >= basT; }
        else if (o.gazKip === 'tam') d.gaz = d.t >= d.sariT;
        else if (o.gazKip === 'yok') d.gaz = false;
        else if (o.gazKip === 'pompa') { gecmis.push(d.dev); const gor = gecmis[Math.max(0, gecmis.length - 1 - (o.gecikme || 8))]; if (d.t < d.sariT) d.gaz = false; else if (!d.gaz && gor < o.hedefDev - .01) d.gaz = true; else if (d.gaz && gor > o.hedefDev + .01) d.gaz = false; }
        if (d.faz !== 'giris' && d.t >= tKalk && !d.hatali) d.vitesBas = true;
        if (d.hatali && d.t >= d.yesilT + M.CEZA + (o.cezaRt || .05)) d.vitesBas = true;
      } else {
        d.gaz = true; const rpm = rpmOf(me);
        if (me.g < 4 && d.vKilit <= 0) {
          if (o.vit === 'kusursuz') { if (rpm + Math.max(0, rpm - onceki) > .947 && rpm >= me.green) d.vitesBas = true; }
          else { if (d.hedefG !== me.g) { d.hedef = o.vit(me.g); d.hedefG = me.g; } if (rpm >= d.hedef) d.vitesBas = true; }
        }
        if (o.nitroGecik !== null && o.nitroGecik !== undefined && me.nitroLeft > 0 && !d.nitro && me.g >= 1) { if (v2 < 0) v2 = d.t; if (d.t - v2 >= o.nitroGecik) d.nitroBas = true; }
        onceki = rpm;
      }
    };
  };
  const yaris = (car, rv, o, fps = 60) => { const d = M.baslat(car, rv, rs), bot = botYap(o); let n = 0; while (!d.bitti && n++ < 60 * 90) { bot(d); M.kare(d, 1 / fps); } return d; };
  const BOT = {
    kusursuz: (b, nit) => ({ rt: .02, gazKip: 'zamanli', hedefDev: b.c, vit: 'kusursuz', nitroGecik: nit ? 0 : null }),
    duzgun: (b, nit) => ({ rt: .25 + rs() * .1, gazKip: 'zamanli', hedefDev: b.c + gauss() * .04, vit: () => .873 + rs() * .054, nitroGecik: nit ? .15 + rs() * .25 : null }),
    ozensiz: (b, nit) => ({ rt: .6, gazKip: rs() < .5 ? 'tam' : 'yok', vit: () => rs() < .5 ? .955 + rs() * .045 : .74 + rs() * .09, nitroGecik: nit ? 1.5 + rs() * 2 : null }),
    acemi: (b, nit) => { const z = rs(); return { rt: .35 + rs() * .25, gazKip: z < .4 ? 'yok' : z < .7 ? 'tam' : 'zamanli', hedefDev: b.c + (rs() - .5) * .3, vit: () => .80 + rs() * .2, nitroGecik: nit ? .5 + rs() * 2 : null }; },
    // ekrandaki yönlendirmeyi izleyen acemi: gaza doğru sarıda basar (±.15 sn), yeşilde geç kalkar, vitesler karışık
    acemiKoc: (b, nit) => ({ rt: .35 + rs() * .25, gazKip: 'zamanli', hedefDev: b.c, basHata: gauss() * .15, vit: () => .80 + rs() * .2, nitroGecik: nit ? .5 + rs() * 2 : null }),
  };
  const kukla = { name: 'kukla', car: 'broadway', c: '#999999', perf: 1, skill: .5, prize: 0 };
  const A = {
    r9: S.cars[0],
    leon: T.araba('leon', { engine: 2, tires: 1 }),
    bugatti: T.araba('bugatti', { engine: 5, turbo: 4, tires: 3, nitro: 2, sanz: 2 }),
    bmw: T.araba('bmw', {}),
  };
  const out = {};

  if (kip === 'hepsi' || kip === 'sure') {
    out.sure = {};
    for (const [ad, car] of Object.entries(A)) {
      const b = M.bant(carRunner(car)), rsT = runStats(carRunner(car)), nit = !!car.up.nitro, o = { perf: carPerf(car), runStats: `${r2(rsT.t)} sn, 0-100 ${r2(rsT.t100)}, son hiz ${rsT.top}`, bant: `${r3(b.lo)} - ${r3(b.hi)} (orta ${r3(b.c)})` };
      const k = yaris(car, kukla, BOT.kusursuz(b, nit)); o.kusursuz = `${r2(k.et)} (${r3(k.et - rsT.t)}) tepki ${r3(k.tepki)} kalkis ${k.kalkis}@${r3(k.kalkDev)} vites ${k.vites.map(s => s[0]).join('')} 0-100 ${r2(k.t100)} cikis ${Math.round(k.vson)} km/s`;
      for (const tip of ['duzgun', 'ozensiz', 'acemi']) { const f = [], kk = {}, vv = {}; for (let i = 0; i < 300; i++) { const d = yaris(car, kukla, BOT[tip](b, nit)); f.push(d.et - rsT.t); say(kk, d.kalkis); d.vites.forEach(s => say(vv, s[0])); } o[tip] = ozet(f) + ' | kalkis ' + JSON.stringify(kk).replace(/"/g, '') + ' vites ' + JSON.stringify(vv).replace(/"/g, ''); }
      o.fps = [60, 30, 20].map(f => { const d = yaris(car, kukla, BOT.kusursuz(b, nit), f); return `${f}fps ${r3(d.et - rsT.t)}`; }).join(', ');
      out.sure[ad] = o;
    }
    // üst uç: neredeyse tam donanımlı Bugatti (gösterge / kamera bu hızlara dayanmalı)
    { const car = T.araba('bugatti', { engine: 5, turbo: 4, ecu: 3, tires: 5, sus: 3, debri: 3, hafif: 3, sanz: 4, nitro: 3 }), b = M.bant(carRunner(car)), rsT = runStats(carRunner(car)), k = yaris(car, kukla, BOT.kusursuz(b, true)); const f = []; for (let i = 0; i < 300; i++) f.push(yaris(car, kukla, BOT.duzgun(b, true)).et - rsT.t);
      out.sure.tamDrag = `perf ${carPerf(car)} runStats ${r2(rsT.t)} | kusursuz ${r2(k.et)} (${r3(k.et - rsT.t)}) vites ${k.vites.map(s => s[0]).join('')} 0-100 ${r2(k.t100)} cikis ${Math.round(k.vson)} km/s | duzgun ${ozet(f)}`; }
  }
  if (kip === 'hepsi' || kip === 'kalkis') {
    // kalkış devrinin bedeli (vitesler .9, nitro 30 m: runStats ile aynı sürüş)
    const tek = (car, L) => { const d = M.baslat(car, kukla, rs); d.t = d.yesilT; d.faz = 'hazir'; d.dev = L; d.gaz = true; M.kalk(d); const me = d.me; let n = 0; while (me.x < RACE_LEN && n++ < 200000) { if (me.x >= 30 && me.g >= 1 && me.nitroLeft > 0) d.nitro = true; M.benAdim(d, 1 / 240); if (me.g < 4 && me.cut <= 0 && rpmOf(me) >= .9) shiftGear(me); } return { et: me.time - (me.x - RACE_LEN) / me.v, d }; };
    out.kalkis = {}; out.yesilPencere = {};
    for (const [ad, car] of Object.entries(A)) {
      const b = M.bant(carRunner(car)), rsT = runStats(carRunner(car)).t, o = {};
      [['relanti .14', M.RELANTI], ['orta-.30', b.c - .3], ['orta-.15', b.c - .15], ['alt sinir', b.lo + .002], ['orta', b.c], ['ust sinir', b.hi - .002], ['orta+.10', b.c + .1], ['orta+.15', b.c + .15], ['orta+.30', b.c + .3], ['kesici 1.0', 1]].forEach(([n, L]) => { L = sik(L, M.RELANTI, 1); const k = tek(car, L); o[n] = `dev ${r3(L)} ${k.d.kalkis} ${k.et - rsT >= 0 ? '+' : ''}${r3(k.et - rsT)} sn (kayip ${r3(k.d.kayip)})`; });
      out.kalkis[ad] = o;
      // yeşil bölgede kalma süresi (ms): her viteste devir me.green'den .95'e kaç ms'de çıkıyor
      const r = carRunner(car); r.go = true; const p = []; let gir = 0, n = 0;
      while (r.x < RACE_LEN && r.g < 4 && n++ < 100000) { stepRunner(r, 1 / 480); const rpm = rpmOf(r); if (!gir && rpm >= r.green) gir = r.time; if (rpm >= .95) { p.push(`${r.g + 1}>${r.g + 2}: ${Math.round((r.time - gir) * 1000)} ms (t=${r2(r.time)})`); gir = 0; shiftGear(r); } }
      out.yesilPencere[ad] = p.join(', ');
    }
  }
  if (kip === 'hepsi' || kip === 'parca') {
    // parçalar ve yıpranma kalkış bandında nasıl görünüyor
    const satir = (ad, car) => { const me = carRunner(car), b = M.bant(me); return `${ad}: perf ${carPerf(car)} grip ${r3(me.grip)} bant ${r3(b.lo)}-${r3(b.hi)} (genislik ${r3(b.w * 2)}) patinaj tau ${r2(M.TAU_KAY * (1 + M.TAU_KAY_U * b.u) / me.grip)} bogulma tau ${r2(M.TAU_BOG / (1 + 4 * (me.launch - 1) + 5 * (me.light - 1)))} | basili tutma: alt ${r2(M.sureDev(b.lo))} orta ${r2(M.sureDev(b.c))} ust ${r2(M.sureDev(Math.min(.999, b.hi)))} sn`; };
    const kabak = (m, l) => { const c = T.araba(m, {}); c.parts.lastik = l; return c; };
    out.parca = [
      satir('R9 kayit (lastik 48)', S.cars[0]), satir('R9 lastik 100', kabak('broadway', 100)), satir('R9 lastik 5', kabak('broadway', 5)),
      satir('BMW stok', T.araba('bmw', {})), satir('BMW lastik 2', T.araba('bmw', { tires: 2 })), satir('BMW lastik 5', T.araba('bmw', { tires: 5 })), satir('BMW lastik 5 sus 3', T.araba('bmw', { tires: 5, sus: 3 })), satir('BMW debri 3', T.araba('bmw', { debri: 3 })), satir('BMW hafif 3', T.araba('bmw', { hafif: 3 })), satir('BMW kabak (lastik 5)', kabak('bmw', 5)),
      satir('Bugatti stok', T.araba('bugatti', {})), satir('Bugatti test', A.bugatti), satir('Bugatti tam guc stok lastik', T.araba('bugatti', { engine: 5, turbo: 4, ecu: 3 })), satir('Bugatti tam drag', T.araba('bugatti', { engine: 5, turbo: 4, ecu: 3, tires: 5, sus: 3, debri: 3, hafif: 3, sanz: 4, nitro: 3 })),
    ];
  }
  if (kip === 'hepsi' || kip === 'teknik') {
    out.teknik = {};
    // serbest koşu: L devrinde kalk; sec: { nitro: 'vites2' | 'm30' | 'kalkisKilitsiz' | 'yok', birak: [başla, süre], birakTau }
    const kos = (car, L, sec = {}) => { const d = M.baslat(car, kukla, rs); d.t = d.yesilT; d.faz = 'hazir'; d.dev = L; d.gaz = true; M.kalk(d); const me = d.me; let n = 0; if (sec.nitro === 'kalkisKilitsiz') d.nitro = true;
      while (me.x < RACE_LEN && n++ < 200000) { d.gaz = !(sec.birak && d.tGo >= sec.birak[0] && d.tGo < sec.birak[0] + sec.birak[1]); if (me.nitroLeft > 0 && me.g >= 1 && (sec.nitro === 'vites2' || (sec.nitro === 'm30' && me.x >= 30))) d.nitro = true; M.benAdim(d, 1 / 240); if (!d.gaz && sec.birakTau) d.kay *= Math.exp(-(1 / 240) / sec.birakTau) / Math.exp(-(1 / 240) / d.tauKay); if (me.g < 4 && me.cut <= 0 && rpmOf(me) >= .9) shiftGear(me); }
      return { et: me.time - (me.x - RACE_LEN) / me.v, d }; };
    const TA = Object.assign({}, A, { r9nos: T.araba('broadway', { nitro: 1, tires: 1 }) });
    for (const [ad, car] of Object.entries(TA)) {
      const b = M.bant(carRunner(car)), rsT = runStats(carRunner(car)).t, nit = car.up.nitro ? 'm30' : 'yok', o = {};
      // zamanlı basış: gaza yeşilden X sn önce basıp tutarsan (tepki 0 / .15 / .3) ne olur
      o.zamanli = [[1.5, 'sari1'], [1.0, 'sari2'], [.5, 'sari3'], [r2(M.sureDev(b.c)), 'ideal']].map(([once, n]) => `${n} (-${once} sn): ` + [0, .15, .3].map(rt => { let dv = M.RELANTI; for (let t = 0; t < once + rt; t += 1 / 240) dv = M.devAdim(dv, 1 / 240, true); const k = kos(car, dv, { nitro: nit }); return `tepki ${rt} > dev ${r2(dv)} ${k.d.kalkis} ${k.et - rsT >= 0 ? '+' : ''}${r2(k.et - rsT)}`; }).join(' | '));
      // pompalama: gecikmeli insan denetleyicisi bandı tutabiliyor mu
      o.pompa = [6, 8, 11].map(gk => { let dev = M.RELANTI, gaz = false, ic = 0, tam = 0, n = 0, mn = 9, mx = 0; const gec = []; for (let f = 0; f < 60 * 6; f++) { gec.push(dev); const gor = gec[Math.max(0, gec.length - 1 - gk)]; if (!gaz && gor < b.c - .01) gaz = true; else if (gaz && gor > b.c + .01) gaz = false; for (let i = 0; i < 4; i++) dev = M.devAdim(dev, 1 / 240, gaz); if (f > 120) { n++; if (dev >= b.lo && dev <= b.hi) ic++; if (Math.abs(dev - b.c) <= b.w * M.TAM) tam++; mn = Math.min(mn, dev); mx = Math.max(mx, dev); } } return `gecikme ${Math.round(gk * 16.7)} ms: bantta %${Math.round(ic / n * 100)}, tam %${Math.round(tam / n * 100)}, salinim ${r2(mn)}..${r2(mx)}`; }).join(' | ');
      // kesiciden kalkıp patinajda gazı bırakmak: modelde (aynı tau) ve "bırakınca lastik hemen tutsun" (tau .12) denemesinde
      const p0 = kos(car, 1, { nitro: nit }).et;
      o.birak = `basili +${r2(p0 - rsT)} | model: ` + [.1, .2, .3].map(s => `${s} sn ${r2(kos(car, 1, { nitro: nit, birak: [.25, s] }).et - p0)}`).join(', ') + ' | tau .12 denemesi: ' + [.08, .12, .16, .2, .3].map(s => `${s} sn ${r2(kos(car, 1, { nitro: nit, birak: [.25, s], birakTau: .12 }).et - p0)}`).join(', ');
      if (car.up.nitro) o.nitro = `2. vitese gecince ${r3(kos(car, b.c + b.w * .7, { nitro: 'vites2' }).et - rsT)} | 30 m ${r3(kos(car, b.c + b.w * .7, { nitro: 'm30' }).et - rsT)} | hic ${r3(kos(car, b.c + b.w * .7, { nitro: 'yok' }).et - rsT)} | kilit olmasa kalkista ${r3(kos(car, b.c + b.w * .7, { nitro: 'kalkisKilitsiz' }).et - rsT)}`;
      // eski oyunun SÜPER KALKIŞ'ı (v = 3 ile başlar)
      { const r = carRunner(car); r.go = true; r.v = 3; let n = 0; while (r.x < RACE_LEN && n++ < 100000) { stepRunner(r, 1 / 240); if (r.x > 30) r.nitroOn = true; if (rpmOf(r) >= .9) shiftGear(r); } o.eskiSuperKalkis = r3(r.time - (r.x - RACE_LEN) / r.v - rsT); }
      o.kanonikEslik = r3(kos(car, b.c + b.w * .7, { nitro: nit }).et - rsT);
      out.teknik[ad] = o;
    }
  }
  if (kip === 'hepsi' || kip === 'denge') {
    out.rakip =RIVALS.map((rv, i) => { const t = runStats(makeRunner({}, rv.perf, { tires: 2 })); const e = []; for (let k = 0; k < 200; k++) { const f = makeRunner({}, rv.perf, { tires: 2 }); f.go = true; let n = 0; while (f.x < RACE_LEN && n++ < 100000) stepRival(f, 1 / 240, rv.skill); e.push(f.time - (f.x - RACE_LEN) / f.v); } const ort = e.reduce((a, b) => a + b, 0) / e.length, tp = .2 + (1 - rv.skill) * .45; return `${i} ${rv.name}: perf ${rv.perf} runStats ${r2(t.t)} | gercek sure ort ${r2(ort)} + tepki ${r2(tp)} = ${r2(ort + tp)}`; });
    const esles = [['r9', 0], ['r9', 1], ['leon', 5], ['leon', 6], ['bmw', 7], ['bmw', 8], ['bugatti', 9]];
    out.eslesme = {};
    for (const [ad, i] of esles) { const car = A[ad], rv = RIVALS[i], b = M.bant(carRunner(car)), nit = !!car.up.nitro, fark = runStats(makeRunner({}, rv.perf, { tires: 2 })).t - runStats(carRunner(car)).t, e = [`liste farki ${r2(fark)} (${fark > .5 ? 'Kolay' : fark > -.25 ? 'Basa bas' : 'Zor'})`];
      for (const tip of ['kusursuz', 'duzgun', 'acemi', 'ozensiz']) { let w = 0, dnf = 0; const f = []; for (let n = 0; n < 200; n++) { const d = yaris(car, rv, BOT[tip](b, nit)); if (d.win) w++; if (!d.et) dnf++; else f.push(d.tRakip - d.tBen); } e.push(`${tip} %${Math.round(w / 2)} (ort fark ${f.length ? r2(f.reduce((x, y) => x + y, 0) / f.length) : '-'}${dnf ? ', bitiremeyen ' + dnf : ''})`); }
      out.eslesme[`${ad} - ${rv.name}`] = e.join(' | '); }
    // ilk yarış: yönlendirilen acemi ve (karar için) Acemi Ali'nin gücü düşürülürse
    { const car = A.r9, b = M.bant(carRunner(car)), e = []; for (const pf of [52, 48, 45]) { const rv = Object.assign({}, RIVALS[0], { perf: pf }), s = [`Ali perf ${pf} (runStats ${r2(runStats(makeRunner({}, pf, { tires: 2 })).t)})`]; for (const tip of ['duzgun', 'acemiKoc', 'acemi']) { let w = 0; for (let n = 0; n < 300; n++) if (yaris(car, rv, BOT[tip](b, false)).win) w++; s.push(`${tip} %${Math.round(w / 3)}`); } e.push(s.join(' ')); } out.ilkYaris = e;
      // eski oyun (karşılaştırma): tepki < .3 ise v = 3 ile başlar; vitesler aynı botlar
      const eski = (rtF, vitF) => { let w = 0; for (let n = 0; n < 300; n++) { const rt = rtF(), r = carRunner(car), f = makeRunner({}, 52, { tires: 2 }); r.go = true; if (rt < .3) r.v = 3; let hd = vitF(), k = 0; while (r.x < RACE_LEN && k++ < 100000) { stepRunner(r, 1 / 240); if (r.g < 4 && r.cut <= 0 && rpmOf(r) >= hd) { shiftGear(r); hd = vitF(); } } f.go = true; k = 0; while (f.x < RACE_LEN && k++ < 100000) stepRival(f, 1 / 240, .25); if (rt + r.time <= .5375 + f.time) w++; } return Math.round(w / 3); };
      out.ilkYarisEski = `eski oyun, R9 - Acemi Ali: duzgun %${eski(() => .25 + rs() * .1, () => .873 + rs() * .054)} | acemi %${eski(() => .35 + rs() * .25, () => .80 + rs() * .2)}`; }
    // yükseltme yolu: R9 + motor 1 + yeni lastik, Kurye Ece'ye karşı
    { const car = T.araba('broadway', { engine: 1 }), rv = RIVALS[1], b = M.bant(carRunner(car)), e = [`R9 motor 1, lastik 100: runStats ${r2(runStats(carRunner(car)).t)}`]; for (const tip of ['kusursuz', 'duzgun', 'acemi']) { let w = 0; for (let n = 0; n < 200; n++) if (yaris(car, rv, BOT[tip](b, false)).win) w++; e.push(`${tip} %${Math.round(w / 2)}`); } out.eslesme['r9+ - Kurye Ece'] = e.join(' | '); }
    // günlük düello
    out.duello = {};
    const D = Object.assign({}, A, { leonLastik: T.araba('leon', { engine: 2, tires: 4, nitro: 2 }), bmwLastik: T.araba('bmw', { tires: 5, nitro: 3 }), bmwHer: T.araba('bmw', { tires: 5, sus: 3, debri: 3, hafif: 3, sanz: 4, nitro: 3 }) });
    for (const [ad, car] of Object.entries(D)) { const rv = duelRival(car), b = M.bant(carRunner(car)), nit = !!car.up.nitro, e = [`baron perf ${rv.perf} runStats ${r2(runStats(makeRunner({}, rv.perf, { tires: 2 })).t)} / ben ${r2(runStats(carRunner(car)).t)}`];
      for (const tip of ['kusursuz', 'duzgun']) { let w = 0; for (let n = 0; n < 100; n++) if (yaris(car, rv, BOT[tip](b, nit)).win) w++; e.push(`${tip} %${w}`); } out.duello[ad] = e.join(' | '); }
    // hatalı çıkış: yeşilden 50 ms önce basan düzgün sürücü (R9 - Acemi Ali), 200 yarış
    { const car = A.r9, b = M.bant(carRunner(car)); let w = 0, w0 = 0; const tp = [], kk = {}; for (let n = 0; n < 200; n++) { const o = BOT.duzgun(b, false); const d0 = yaris(car, RIVALS[0], o); if (d0.win) w0++; o.rt = -.05; o.cezaRt = .03 + rs() * .1; const d = yaris(car, RIVALS[0], o); if (d.win) w++; tp.push(d.tepki); say(kk, d.kalkis); } out.hatali = `temiz: %${w0 / 2} | hatali cikis: %${w / 2}, tepki ${ozet(tp)}, kalkis ${JSON.stringify(kk).replace(/"/g, '')}`; }
    { const d = yaris(A.r9, RIVALS[0], { rt: 999, gazKip: 'yok', vit: () => .9, nitroGecik: null }); out.kalkmayan = `bitti ${d.bitti} win ${d.win} et ${d.et} yesilden sonra ${r2(d.t - d.yesilT)} sn`; }
    // eski oyun (karşılaştırma), stok R9 - Kurye Ece: tepki < .3 ise v = 3 ile başlar (SÜPER KALKIŞ); en sonda durur ki önceki sayılar değişmesin
    { const car = A.r9, rv = RIVALS[1], eski2 = (rtF, vitF) => { let w = 0; for (let n = 0; n < 300; n++) { const rt = rtF(), r = carRunner(car), f = makeRunner({}, rv.perf, { tires: 2 }); r.go = true; if (rt < .3) r.v = 3; let hd = vitF(), k = 0; while (r.x < RACE_LEN && k++ < 100000) { stepRunner(r, 1 / 240); if (r.g < 4 && r.cut <= 0 && rpmOf(r) >= hd) { shiftGear(r); hd = vitF(); } } f.go = true; k = 0; while (f.x < RACE_LEN && k++ < 100000) stepRival(f, 1 / 240, rv.skill); if (rt + r.time <= .2 + (1 - rv.skill) * .45 + f.time) w++; } return Math.round(w / 3); };
      out.eceEski = `eski oyun, R9 - Kurye Ece: kusursuz (tepki .03, vites .943) %${eski2(() => .03, () => .943)} | duzgun (tepki .25-.35) %${eski2(() => .25 + rs() * .1, () => .873 + rs() * .054)} | acemi (tepki .35-.6) %${eski2(() => .35 + rs() * .25, () => .80 + rs() * .2)}`; }
  }
  T.bitir(out);
})().catch(e => T.bitir({ hata: String(e && e.stack || e) }));
