// b-olcum: b-model.js'in (birleşik tasarımın referans modeli) ölçümleri. Kare kare botlar (60 fps, 4 alt adım). TASARIM.md'deki kabul aralıkları buradan çıkar.
// Çalıştırma: oyun-test.ps1 -Senaryo /model3d/cikti/drag/b-olcum.js -Ad drag-b-olcum -Butce 120000 [-Ek "kip=sure|kalkis|sari|led|denge|ozel"]
(async () => {
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/model3d/cikti/drag/b-model.js?' + Date.now(); s.onload = ok; s.onerror = () => no(new Error('b-model yüklenemedi')); document.body.appendChild(s); });
  const M = BDRG, r3 = n => Math.round(n * 1000) / 1000, r2 = n => Math.round(n * 100) / 100, sik = (a, lo, hi) => Math.max(lo, Math.min(hi, a));
  Object.keys(M).forEach(k => { const v = T.q.get(k); if (typeof M[k] === 'number' && v !== null && v !== '' && isFinite(+v)) M[k] = +v; });
  const kip = T.q.get('kip') || 'hepsi';
  let tohum = 4242; const rs = () => { tohum |= 0; tohum = tohum + 0x6D2B79F5 | 0; let t = Math.imul(tohum ^ tohum >>> 15, 1 | tohum); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  Math.random = rs; // rakibin vites hedefi de tohumlu olsun: aynı koşu aynı sonucu verir (sadece bu test sayfasında)
  const gauss = () => { let a = 0; for (let i = 0; i < 6; i++) a += rs(); return (a - 3) / Math.sqrt(.5); };
  const ozet = a => { if (!a.length) return '-'; const s = a.slice().sort((x, y) => x - y); return `ort ${r2(s.reduce((x, y) => x + y, 0) / s.length)} [${r2(s[0])} .. ${r2(s[s.length - 1])}] p10 ${r2(s[Math.floor(s.length * .1)])} p90 ${r2(s[Math.floor(s.length * .9)])}`; };
  const say = (o, k) => { o[k] = (o[k] || 0) + 1; }, kisa = o => JSON.stringify(o).replace(/"/g, '');

  // Bot: her karede girdileri yazar. o: { baslat, gazKip: 'tut' | 'tam' | 'yok' | 'sari', hedefDev, sariNo, basGecik, rt, erken, vit, nitroGecik, gazYaris }
  const botYap = o => {
    let onceki = 0, hedefG = -1, hedef = 0, v2T = -1;
    return d => {
      const me = d.me;
      if (d.faz === 'giris' || d.faz === 'sahne') { d.gaz = o.baslat !== false; return; }           // GAZ'a ilk basış ağacı başlatır
      if (!me.go) {
        if (o.gazKip === 'tut') d.gaz = d.dev < o.hedefDev;                                           // ibreyi hedefte tut (bas-bırak)
        else if (o.gazKip === 'tam') d.gaz = true;                                                    // gazı kökle
        else if (o.gazKip === 'yok') d.gaz = false;                                                   // gaza hiç basma
        else if (o.gazKip === 'sari') d.gaz = d.t >= d.sariT + (o.sariNo - 1) * M.SARI + (o.basGecik || 0); // N. sarıda bas, tut
        if (o.erken !== undefined) { if (d.sari > 0 && d.t >= d.yesilT - o.erken && !d.hatali) d.vitesBas = true; }
        else if (o.rt !== null && o.rt !== undefined && d.faz === 'yesil' && d.t >= d.yesilT + o.rt) d.vitesBas = true;
      } else if (d.faz === 'yaris') {
        d.gaz = o.gazYaris ? o.gazYaris(d) : true; const rpm = rpmOf(me);
        if (me.g < 4 && d.vKilit <= 0 && o.vit) {
          if (o.vit === 'kusursuz') { if (rpm + Math.max(0, rpm - onceki) > .947 && rpm >= me.green) d.vitesBas = true; }
          else { if (hedefG !== me.g) { hedef = o.vit(me.g); hedefG = me.g; } if (rpm >= hedef) d.vitesBas = true; }
        }
        if (o.nitroGecik !== null && o.nitroGecik !== undefined && me.nitroLeft > 0 && !d.nitro && me.g >= 1) { if (v2T < 0) v2T = d.t; if (d.t - v2T >= o.nitroGecik) d.nitroBas = true; }
        onceki = rpm;
      } else d.gaz = false;
    };
  };
  const yaris = (car, rv, o, fps = 60) => { const d = M.baslat(car, rv, rs), bot = botYap(o); let n = 0; while (d.faz !== 'son' && n++ < 60 * 120) { bot(d); M.kare(d, 1 / fps); } d.kareSay = n; return d; };
  const BOT = {
    kusursuz: (b, nit) => ({ gazKip: 'tut', hedefDev: b.c, rt: 0, vit: 'kusursuz', nitroGecik: nit ? 0 : null }),
    duzgun: (b, nit) => ({ gazKip: 'tut', hedefDev: b.c + gauss() * .04, rt: .25 + rs() * .1, vit: () => .873 + rs() * .054, nitroGecik: nit ? .15 + rs() * .25 : null }),
    ozensiz: (b, nit) => ({ gazKip: rs() < .5 ? 'tam' : 'yok', rt: .6, vit: () => rs() < .5 ? .955 + rs() * .045 : .74 + rs() * .09, nitroGecik: nit ? 1.5 + rs() * 2 : null }),
    acemi: (b, nit) => { const z = rs(); return { gazKip: z < .6 ? 'tam' : z < .8 ? 'yok' : 'tut', hedefDev: b.c + (rs() - .5) * .3, rt: .35 + rs() * .25, vit: () => .80 + rs() * .2, nitroGecik: nit ? .5 + rs() * 2 : null }; },
    // ritmi öğrenmiş oyuncu: gaza arabasının sarısında basar (±60 ms), yeşili ritimle karşılar (tepki .05-.20), vitesler yeşilde
    ritim: (b, nit) => ({ gazKip: 'sari', sariNo: M.sureDev(b.c) >= .9 ? 2 : 3, basGecik: (M.sureDev(b.c) < .45 ? .12 : 0) + gauss() * .06, rt: .05 + rs() * .15, vit: () => .873 + rs() * .054, nitroGecik: nit ? .15 + rs() * .25 : null }),
  };
  const kukla = { name: 'kukla', car: 'broadway', c: '#999999', perf: 1, skill: .5, prize: 0 };
  const A = {
    r9: S.cars[0],
    leon: T.araba('leon', { engine: 2, tires: 1 }),
    bmw: T.araba('bmw', {}),
    bmwN: T.araba('bmw', { tires: 2, nitro: 1 }),
    bugatti: T.araba('bugatti', { engine: 5, turbo: 4, tires: 3, nitro: 2, sanz: 2 }),
  };
  const out = {};

  if (kip === 'hepsi' || kip === 'sure') {
    out.sure = {};
    for (const [ad, car] of Object.entries(A)) {
      const b = M.bant(carRunner(car)), rsT = runStats(carRunner(car)), nit = !!car.up.nitro, o = { perf: carPerf(car), runStats: `${r2(rsT.t)} sn, 0-100 ${r2(rsT.t100)}, son hiz ${rsT.top}`, bant: `${r3(b.lo)} - ${r3(b.hi)} (orta ${r3(b.c)})`, sari: M.sariNo(b) };
      const k = yaris(car, kukla, BOT.kusursuz(b, nit)); o.kusursuz = `${r2(k.sure)} (${r3(k.sure - rsT.t)}) tepki ${r3(k.tepki)} kalkis ${k.kalkis}@${r3(k.kalkDev)} vites ${k.vites.join('')} 0-100 ${r2(k.t100)} cikis ${Math.round(k.hiz)} km/s${nit ? ' nitro ' + Math.round(k.nitroM) + ' m' : ''}`;
      for (const tip of ['duzgun', 'ritim', 'ozensiz', 'acemi']) { const f = [], kk = {}, vv = {}, tp = []; for (let i = 0; i < 300; i++) { const d = yaris(car, kukla, BOT[tip](b, nit)); f.push(d.sure - rsT.t); tp.push(d.tepki); say(kk, d.kalkis); d.vites.forEach(s => say(vv, s)); } o[tip] = ozet(f) + ' | kalkis ' + kisa(kk) + ' vites ' + kisa(vv) + (tip === 'ritim' ? ' tepki ' + ozet(tp) : ''); }
      o.fps = [60, 30, 20].map(f => { const d = yaris(car, kukla, BOT.kusursuz(b, nit), f); return `${f}fps ${r3(d.sure - rsT.t)}`; }).join(', ');
      out.sure[ad] = o;
    }
    { const car = T.araba('bugatti', { engine: 5, turbo: 4, ecu: 3, tires: 5, sus: 3, debri: 3, hafif: 3, sanz: 4, nitro: 3 }), b = M.bant(carRunner(car)), rsT = runStats(carRunner(car)), k = yaris(car, kukla, BOT.kusursuz(b, true)); const f = []; for (let i = 0; i < 300; i++) f.push(yaris(car, kukla, BOT.duzgun(b, true)).sure - rsT.t);
      out.sure.tamDrag = `perf ${carPerf(car)} runStats ${r2(rsT.t)} | kusursuz ${r2(k.sure)} (${r3(k.sure - rsT.t)}) vites ${k.vites.join('')} 0-100 ${r2(k.t100)} cikis ${Math.round(k.hiz)} km/s | duzgun ${ozet(f)}`; }
  }

  // serbest koşu: L devrinde kalk, vitesler .9, nitro 30 m (runStats ile aynı sürüş): kalkış devrinin tek başına bedeli
  const tek = (car, L) => { const d = M.baslat(car, kukla, rs); d.t = 0; d.yesilT = 0; d.faz = 'yesil'; d.sari = 3; d.dev = L; d.gaz = true; M.kalk(d); const me = d.me; let n = 0; while (me.x < RACE_LEN && n++ < 200000) { if (me.x >= 30 && me.g >= 1 && me.nitroLeft > 0) d.nitro = true; M.benAdim(d, 1 / 240); if (me.g < 4 && me.cut <= 0 && rpmOf(me) >= .9) shiftGear(me); } return { et: me.time - (me.x - RACE_LEN) / me.v, d }; };
  if (kip === 'hepsi' || kip === 'kalkis') {
    out.kalkis = {};
    for (const [ad, car] of Object.entries(A)) {
      const b = M.bant(carRunner(car)), rsT = runStats(carRunner(car)).t, o = {};
      [['relanti', M.RELANTI], ['orta-.15', b.c - .15], ['alt sinir', b.lo + .002], ['orta', b.c], ['ust sinir', b.hi - .002], ['orta+.15', b.c + .15], ['kesici .955', .955], ['kesici 1.0', 1]].forEach(([n, L]) => { L = sik(L, M.RELANTI, 1); const k = tek(car, L); o[n] = `dev ${r3(L)} ${k.d.kalkis} ${k.et - rsT >= 0 ? '+' : ''}${r3(k.et - rsT)} sn (kayip ${r3(k.d.kayip)})`; });
      out.kalkis[ad] = o;
    }
  }
  if (kip === 'hepsi' || kip === 'sari') {
    // "N. sarıda GAZ'a bas, yeşilde VİTES" tekniği: basış gecikmesi (0 / .15 sn) ve tepki süresine göre kalkış devri ve bedeli
    out.sari = {};
    const AA = Object.assign({}, A, { bugattiStok: T.araba('bugatti', {}), r9yeni: (() => { const c = T.araba('broadway', {}); return c; })() });
    for (const [ad, car] of Object.entries(AA)) {
      const b = M.bant(carRunner(car)), rsT = runStats(carRunner(car)).t, o = { bant: `${r3(b.lo)}-${r3(b.hi)}`, X: r2(M.sureDev(b.c)), oneri: M.sariNo(b) };
      for (const N of [1, 2, 3]) o['sari' + N] = [0, .15].map(gec => `gecikme ${gec}: ` + [0, .1, .2, .3].map(rt => { const sure = 1.5 - (N - 1) * .5 - gec + rt; let dv = M.RELANTI; for (let t = 0; t < sure; t += 1 / 240) dv = M.devAdim(dv, 1 / 240, true); const k = tek(car, dv); return `rt ${rt} dev ${r2(dv)} ${k.d.kalkis} ${k.et - rsT >= 0 ? '+' : ''}${r2(k.et - rsT)}`; }).join(' | ')).join(' || ');
      out.sari[ad] = o;
    }
  }
  if (kip === 'hepsi' || kip === 'led') {
    // vites ışıkları: her viteste ilk sarı ışık yeşil bölgeden kaç ms önce yanıyor, yeşil pencere kaç ms
    out.led = {};
    for (const [ad, car] of Object.entries(Object.assign({}, A, { tamDrag: T.araba('bugatti', { engine: 5, turbo: 4, ecu: 3, tires: 5, sus: 3, debri: 3, hafif: 3, sanz: 4, nitro: 3 }) }))) {
      const d = M.baslat(car, kukla, rs), b = d.bant; d.t = 0; d.yesilT = 0; d.faz = 'yesil'; d.sari = 3; d.dev = b.c; d.gaz = true; M.kalk(d); const me = d.me, p = []; let t1 = 0, t5 = 0, n = 0, nit = false;
      while (me.x < RACE_LEN && me.g < 4 && n++ < 200000) { M.benAdim(d, 1 / 240); if (!nit && me.g >= 1 && me.nitroLeft > 0) { d.nitro = true; nit = true; }
        if (!t1 && d.lamba >= 1 && d.lamba <= 3) t1 = me.time; if (!t5 && d.lamba === 5) t5 = me.time;
        if (rpmOf(me) >= .945 && me.cut <= 0) { p.push(`${me.g + 1}>${me.g + 2}: ilk isik ${t1 ? Math.round((t5 - t1) * 1000) : 0} ms once, yesil ${Math.round((me.time - t5) * 1000)} ms (t=${r2(me.time)})`); shiftGear(me); d.vKilit = M.VITES_KILIT; t1 = t5 = 0; } }
      out.led[ad] = p.join(', ');
    }
    // lambalar bir viteste hiç geri gidiyor mu, kademe atlıyor mu? Kare kare (60 fps) KUSURSUZ, DUZGUN ve patinajlı kalkışta bakılır
    out.lambaSira = {};
    for (const [ad, car] of Object.entries(A)) { const e = [];
      for (const [bn, L, esik] of [['orta .945', null, .945], ['orta .90', null, .9], ['kesiciden .90', 1, .9], ['rolantiden .90', M.RELANTI, .9]]) {
        const d = M.baslat(car, kukla, rs), b = d.bant; d.t = 0; d.yesilT = 0; d.faz = 'yesil'; d.sari = 3; d.dev = L === null ? b.c : L; d.gaz = true; M.kalk(d); const me = d.me; let n = 0, geri = 0, atla = 0, on = 0, dizi = '', g0 = 0, nit = false;
        while (me.x < RACE_LEN && n++ < 60 * 60) { for (let i = 0; i < 4; i++) M.benAdim(d, 1 / 240); if (!nit && me.g >= 1 && me.nitroLeft > 0) { d.nitro = true; nit = true; }
          const l = d.lamba; if (me.g !== g0) { g0 = me.g; on = 0; dizi += '|'; }
          if (l !== on) { if (l < on && l !== 0) geri++; if (l < on && l === 0 && me.cut <= 0 && on < 5) geri++; if (l > on && l <= 5 && on < 3 && l - on > 1 && !(on === 0 && l === 5)) atla++; dizi += l; on = l; }
          if (me.g < 4 && d.vKilit <= 0 && rpmOf(me) >= esik) { const s = shiftGear(me); if (s) d.vKilit = M.VITES_KILIT; } }
        e.push(`${bn}: geri ${geri}, atlama ${atla}, dizi ${dizi}`); }
      out.lambaSira[ad] = e; }
  }
  if (kip === 'hepsi' || kip === 'denge') {
    const esles = [['r9', 0], ['r9', 1], ['leon', 5], ['leon', 6], ['bmw', 7], ['bmwN', 7], ['bmwN', 8], ['bugatti', 9]];
    out.eslesme = {};
    for (const [ad, i] of esles) { const car = A[ad], rv = RIVALS[i], b = M.bant(carRunner(car)), nit = !!car.up.nitro, fark = runStats(makeRunner({}, rv.perf, { tires: 2 })).t - runStats(carRunner(car)).t, e = [`liste farki ${r2(fark)} (${fark > .5 ? 'Kolay' : fark > -.25 ? 'Basa bas' : 'Zor'})`];
      for (const tip of ['kusursuz', 'ritim', 'duzgun', 'acemi', 'ozensiz']) { let w = 0, dnf = 0; const f = []; for (let n = 0; n < 200; n++) { const d = yaris(car, rv, BOT[tip](b, nit)); if (d.win) w++; if (!d.sure) dnf++; else f.push(d.rToplam - d.toplam); } e.push(`${tip} %${Math.round(w / 2)} (ort fark ${f.length ? r2(f.reduce((x, y) => x + y, 0) / f.length) : '-'}${dnf ? ', bitiremeyen ' + dnf : ''})`); }
      out.eslesme[`${ad} - ${rv.name}`] = e.join(' | '); }
    { const e = []; for (const pf of [52, 48, 45]) { const car = A.r9, b = M.bant(carRunner(car)), rv = Object.assign({}, RIVALS[0], { perf: pf }), s = [`Ali perf ${pf}`]; for (const tip of ['duzgun', 'acemi']) { let w = 0; for (let n = 0; n < 300; n++) if (yaris(car, rv, BOT[tip](b, false)).win) w++; s.push(`${tip} %${Math.round(w / 3)}`); } e.push(s.join(' ')); } out.ilkYaris = e; }
    out.duello = {};
    const D = { r9: A.r9, bmwN: A.bmwN, leonLastik: T.araba('leon', { engine: 2, tires: 4, nitro: 2 }), bugatti: A.bugatti };
    for (const [ad, car] of Object.entries(D)) { const rv = duelRival(car), b = M.bant(carRunner(car)), nit = !!car.up.nitro, e = [`baron perf ${rv.perf} runStats ${r2(runStats(makeRunner({}, rv.perf, { tires: 2 })).t)} / ben ${r2(runStats(carRunner(car)).t)}`];
      for (const tip of ['kusursuz', 'ritim', 'duzgun']) { let w = 0; for (let n = 0; n < 100; n++) if (yaris(car, rv, BOT[tip](b, nit)).win) w++; e.push(`${tip} %${w}`); } out.duello[ad] = e.join(' | '); }
  }
  if (kip === 'hepsi' || kip === 'ozel') {
    const o = out.ozel = {}, car = A.r9, b = M.bant(carRunner(car)), rsT = runStats(carRunner(car)).t, fz = d => d.fis && !d.fis.birakti ? `win ${d.win} sure ${r2(d.sure)} tepki ${r3(d.tepki)} kalkis ${d.kalkis} vites ${d.vites.join('')} limitor ${r2(d.limitor)} gazsiz ${r2(d.gazsiz)} bitisT ${r2(d.t)} yesildenSonra ${r2(d.t - d.yesilT)} kare ${d.kareSay} | rakip ${r2(d.rToplam)} | farkM ${d.fis.farkM} | ipucu: ${d.fis.ipucu}` : `birakti t ${r2(d.t)} | ipucu: ${d.fis && d.fis.ipucu}`;
    // erken kalkış: yeşilden 2 kare önce VİTES
    { let w = 0, w0 = 0; const tp = [], kk = {}; let son; for (let n = 0; n < 200; n++) { const q = BOT.duzgun(b, false); if (yaris(car, RIVALS[0], q).win) w0++; const q2 = Object.assign({}, q, { erken: 2 / 60 }); const d = yaris(car, RIVALS[0], q2); if (d.win) w++; tp.push(d.tepki); say(kk, d.kalkis); son = d; } o.erken = `temiz %${w0 / 2} | erken %${w / 2}, tepki ${ozet(tp)}, kalkis ${kisa(kk)} | ornek: ${fz(son)}`; }
    // ilk sarıdan önce VİTES: yok sayılır
    { const d = M.baslat(car, RIVALS[0], rs), bot = botYap(BOT.duzgun(b, false)); let n = 0, bas = 0; while (d.faz !== 'son' && n++ < 7200) { bot(d); if (d.faz === 'isik' && d.sari === 0 && bas < 3) { d.vitesBas = true; bas++; } M.kare(d, 1 / 60); } o.sarisizVites = `hatali ${d.hatali} tepki ${r3(d.tepki)} (${bas} kez basildi)`; }
    o.uykucu = fz(yaris(car, RIVALS[0], { gazKip: 'tam', rt: null, vit: null }));                    // GAZ basılı, VİTES'e hiç basmaz: 2,5 sn sonra kendisi kalkar, 1. viteste kalır
    o.uykucuVitesli = fz(yaris(car, RIVALS[0], { gazKip: 'tam', rt: null, vit: () => .9 }));           // kalkışı kaçırır ama sonra düzgün sürer
    o.bos = fz(yaris(car, RIVALS[0], { baslat: false, gazKip: 'yok', rt: null, vit: null, gazYaris: () => false })); // hiç girdi yok
    { const d = yaris(car, RIVALS[0], { baslat: false, gazKip: 'yok', rt: null, vit: null, gazYaris: () => false }); o.bosZaman = `sariT ${r2(d.sariT)} yesilT ${r2(d.yesilT)} son ${r2(d.t)} x ${r2(d.me.x)}`; }
    // gaz bırakma: 150 m'de 5 kare (83 ms) ve 30 kare (.5 sn)
    { const kos = kare => { let bas = -1; return yaris(car, kukla, Object.assign(BOT.kusursuz(b, false), { gazYaris: d => { if (bas < 0 && d.me.x >= 150) bas = 0; if (bas >= 0 && bas < kare) { bas++; return false; } return true; } })); }; const t0 = kos(0).sure; o.gazBirak = `5 kare: +${r3(kos(5).sure - t0)} sn, 6 kare: +${r3(kos(6).sure - t0)}, 12 kare: +${r3(kos(12).sure - t0)}, 30 kare: +${r3(kos(30).sure - t0)} (gazsiz ${r2(kos(30).gazsiz)})`; }
    // bırakma (✕): yarışın ortasında ve ışıklardan önce
    { const d = M.baslat(car, RIVALS[0], rs), bot = botYap(BOT.duzgun(b, false)); let n = 0; while (d.faz !== 'son' && n++ < 7200) { bot(d); if (d.me.x > 100) d.birak = true; M.kare(d, 1 / 60); } o.birak = fz(d) + ` | win ${d.win} sure ${d.sure}`; }
    // bitiş gösterisini atlama
    { const d = M.baslat(car, kukla, rs), bot = botYap(BOT.kusursuz(b, false)); let n = 0, bitisKare = 0; while (d.faz !== 'son' && n++ < 7200) { bot(d); if (d.faz === 'bitis') { bitisKare++; d.atla = true; } M.kare(d, 1 / 60); } const d2 = yaris(car, kukla, BOT.kusursuz(b, false)); o.atla = `atlayinca bitis ${bitisKare} kare, atlamadan ${d2.kareSay - (n - bitisKare)} kare`; }
    // ipuçları: tipik kayıplar (hepsi Kurye Ece'ye karşı, R9)
    const ip = (ad, q, rv = RIVALS[1], c = car) => { const d = yaris(c, rv, q); o['ipucu_' + ad] = fz(d); };
    ip('temiz', BOT.kusursuz(b, false)); ip('relanti', { gazKip: 'yok', rt: .3, vit: () => .9 }); ip('gecTepki', { gazKip: 'tut', hedefDev: b.c, rt: .9, vit: () => .9 });
    ip('erkenVites', { gazKip: 'tut', hedefDev: b.c, rt: .3, vit: () => .6 }); ip('gecVites', { gazKip: 'tut', hedefDev: b.c, rt: .3, vit: () => 1.0 }); ip('gazBirakan', { gazKip: 'tut', hedefDev: b.c, rt: .3, vit: () => .9, gazYaris: d => !(d.me.x > 100 && d.me.x < 130) });
    { const c = A.bmwN, bb = M.bant(carRunner(c)); ip('bmwKokle', { gazKip: 'tam', rt: .3, vit: () => .9, nitroGecik: .2 }, RIVALS[8], c); ip('bmwNitrosuz', { gazKip: 'tut', hedefDev: bb.c, rt: .3, vit: () => .9, nitroGecik: null }, RIVALS[8], c);
      const d = M.baslat(c, RIVALS[8], rs), bot = botYap({ gazKip: 'tut', hedefDev: bb.c, rt: .3, vit: () => .9, nitroGecik: null }); let n = 0, kilit = 0; while (d.faz !== 'son' && n++ < 7200) { bot(d); if (d.faz === 'yaris' && d.me.g === 0 && d.tGo > .5 && !kilit) { d.nitroBas = true; kilit = 1; } M.kare(d, 1 / 60); if (kilit === 1) { kilit = 2; o.nitroKilit = `1. viteste NİTRO: nitro ${d.nitro} olay ${d.olay.filter(x => /nitro/.test(x)).join()}`; } } }
    // rakip önce bitirince: oyuncunun bitirmesine izin (3 sn) ve fark
    { const d = yaris(car, RIVALS[3], BOT.duzgun(b, false)); o.yavasKalan = fz(d); }
    { const d = yaris(car, RIVALS[9], BOT.duzgun(b, false)); o.cokYavasKalan = fz(d); }
  }
  if (kip === 'hepsi' || kip === 'kabul') {
    // KABUL BOTLARI (TASARIM.md bölüm 9): hepsi kare kare (60 fps), durumdan okuyup girdi yazar; rastgelelik yok (rakip hariç).
    // K: { gazOn(d): kalkıştan önce GAZ, rt: yeşilden kaç kare sonra VİTES (null: hiç), vit(d, rpm, onceki): vites at mı, nitro: 2. vitesten kaç kare sonra (null: hiç), gazYaris(d) }
    const KB = {
      KUSURSUZ: { gazOn: d => d.dev < d.bant.c, rt: 0, vit: (d, rpm, on) => rpm >= d.me.green && rpm + Math.max(0, rpm - on) > .947, nitro: 0 },
      DUZGUN: { gazOn: d => d.dev < d.bant.c, rt: 18, vit: (d, rpm) => rpm >= .9, nitro: 15 },
      KOKLE: { gazOn: () => true, rt: 36, vit: (d, rpm) => rpm >= .99, nitro: 120 },
      BOGUK: { gazOn: () => false, rt: 36, vit: (d, rpm) => rpm >= .78, nitro: null },
      ERKEN: { gazOn: d => d.dev < d.bant.c, erken: true, rt: null, vit: (d, rpm) => rpm >= .9, nitro: 15 },
      UYKUCU: { gazOn: () => true, rt: null, vit: null, nitro: null },
      BOS: { gazOn: () => false, basla: false, rt: null, vit: null, nitro: null, gazYaris: () => false },
    };
    const kos = (car, rv, K, fps = 60) => { const d = M.baslat(car, rv, rs); let n = 0, yk = -1, v2k = -1, on = 0, erkenBasti = false;
      while (d.faz !== 'son' && n++ < 60 * 120) { const me = d.me;
        if (d.faz === 'giris' || d.faz === 'sahne') d.gaz = K.basla !== false;
        else if (!me.go) { d.gaz = K.gazOn(d); if (K.erken && d.sari === 3 && !erkenBasti) { d.vitesBas = true; erkenBasti = true; } if (d.faz === 'yesil') { yk++; if (K.rt !== null && yk >= K.rt) d.vitesBas = true; } }
        else if (d.faz === 'yaris') { d.gaz = K.gazYaris ? K.gazYaris(d) : true; const rpm = rpmOf(me); if (K.vit && me.g < 4 && d.vKilit <= 0 && K.vit(d, rpm, on)) d.vitesBas = true; on = rpm;
          if (K.nitro !== null && me.g >= 1 && me.nitroLeft > 0 && !d.nitro) { v2k++; if (v2k >= K.nitro) d.nitroBas = true; } }
        else d.gaz = false;
        M.kare(d, 1 / fps); }
      d.kareSay = n; return d; };
    const o = out.kabul = {};
    for (const [ad, car, rvi] of [['r9', A.r9, 0], ['bmwN', A.bmwN, 7]]) { const ideal = runStats(carRunner(car)).t; o[ad] = { ideal: r2(ideal), bant: (b => `${r3(b.lo)}-${r3(b.c)}-${r3(b.hi)}`)(M.bant(carRunner(car))) };
      for (const [bn, K] of Object.entries(KB)) { const d = kos(car, RIVALS[rvi], K); let w = 0; const top = []; for (let i = 0; i < 60; i++) { const q = kos(car, RIVALS[rvi], K); if (q.win) w++; if (q.sure) top.push(q.toplam - q.rToplam); }
        o[ad][bn] = `sure ${r3(d.sure)} (${d.sure ? (d.sure - ideal >= 0 ? '+' : '') + r3(d.sure - ideal) : 'bitmedi'}) tepki ${r3(d.tepki)} kalkis ${d.kalkis}@${r3(d.kalkDev)} vites ${d.vites.join('') || '-'} 0-100 ${r2(d.t100)} hiz ${Math.round(d.hiz)} kayip ${r3(d.kayip)} limitor ${r2(d.limitor)} gazsiz ${r2(d.gazsiz)} nitroM ${Math.round(d.nitroM)} | ${RIVALS[rvi].name}: kazanma %${Math.round(w / .6)} (toplam farki ${ozet(top)}) | yesilden sona ${r2(d.t - d.yesilT)} sn, kare ${d.kareSay} | ipucu: ${d.fis.ipucu}`; }
      o[ad].fps = ['KUSURSUZ', 'DUZGUN'].map(bn => bn + ' ' + [30, 20].map(f => `${f}fps ${r3(kos(car, RIVALS[rvi], Object.assign({}, KB[bn], { rt: KB[bn].rt ? Math.round(KB[bn].rt * f / 60) : KB[bn].rt, nitro: KB[bn].nitro ? Math.round(KB[bn].nitro * f / 60) : KB[bn].nitro }), f).sure)}`).join(', ')).join(' | '); }
    // çırak: koçun dediğini yapan yeni oyuncu. GAZ'a önerilen sarıda ±120 ms basar, tepkisi .30-.50, lambalar son kademeye gelince .15 sn + N(30, 70) ms sonra vitese basar
    { const car = A.r9, b = M.bant(carRunner(car)), N = M.sureDev(b.c) >= .9 ? 2 : 3, e = [];
      for (const pf of [52, 48, 45]) { let w = 0; const f = [], kk = {}, vv = {}; for (let i = 0; i < 300; i++) { const rv = Object.assign({}, RIVALS[0], { perf: pf }), d = M.baslat(car, rv, rs), gec = gauss() * .12, rt = .3 + rs() * .2; let n = 0, gG = -1, basT = Infinity;
          while (d.faz !== 'son' && n++ < 7200) { const me = d.me;
            if (d.faz === 'giris' || d.faz === 'sahne') d.gaz = d.faz === 'sahne' && d.t < d.sahneT + .25;                  // hazırım diye gaza bir dokunur
            else if (!me.go) { d.gaz = d.t >= d.sariT + (N - 1) * M.SARI + .2 + gec; if (d.faz === 'yesil' && d.t >= d.yesilT + rt) d.vitesBas = true; }
            else if (d.faz === 'yaris') { d.gaz = true; if (me.g < 4) { if (gG !== me.g && d.lamba >= 3) { gG = me.g; basT = d.t + (d.lamba === 3 ? .15 : 0) + Math.max(-.1, .03 + gauss() * .07); } if (gG === me.g && d.t >= basT && d.vKilit <= 0) { d.vitesBas = true; basT = Infinity; } } }
            else d.gaz = false;
            M.kare(d, 1 / 60); }
          if (d.win) w++; f.push(d.sure - runStats(carRunner(car)).t); say(kk, d.kalkis); d.vites.forEach(s => say(vv, s)); }
        e.push(`Ali perf ${pf}: cirak %${Math.round(w / 3)} | sure farki ${ozet(f)} | kalkis ${kisa(kk)} vites ${kisa(vv)}`); }
      o.cirak = e; }
    // duraklatma: ışıklar yanarken -> ağaç sıfırlanır; yarışta -> olduğu yerde donar
    { const d = M.baslat(A.r9, RIVALS[0], rs); let n = 0; d.gaz = true; while (d.sari < 2 && n++ < 2000) M.kare(d, 1 / 60); const t0 = d.t; M.duraklat(d); const f1 = d.faz; for (let i = 0; i < 120; i++) M.kare(d, 1 / 60); const dondu = d.t === t0; M.devam(d); d.gaz = false; for (let i = 0; i < 30; i++) M.kare(d, 1 / 60); const f2 = d.faz; d.gaz = true; M.kare(d, 1 / 60); const f3 = d.faz;
      o.durakIsik = `2. sarıda durakla: faz ${f1}, sari ${d.sari}, donuk ${dondu}; devamdan .5 sn sonra (gaz yok) faz ${f2}; GAZ'a basınca faz ${f3}, yesilT-t ${r2(d.yesilT - d.t)}`;
      const d2 = M.baslat(A.r9, RIVALS[0], rs), K = KB.DUZGUN; let m = 0, yk = -1; while (d2.me.x < 100 && m++ < 5000) { const me = d2.me; if (!me.go) { d2.gaz = d2.faz === 'sahne' || d2.dev < d2.bant.c; if (d2.faz === 'yesil' && ++yk >= 18) d2.vitesBas = true; } else { d2.gaz = true; if (me.g < 4 && d2.vKilit <= 0 && rpmOf(me) >= .9) d2.vitesBas = true; } M.kare(d2, 1 / 60); }
      const x0 = d2.me.x, tt = d2.t, fx = d2.foe.x; M.duraklat(d2); for (let i = 0; i < 120; i++) M.kare(d2, 1 / 60); o.durakYaris = `100 m'de durakla: faz ${d2.faz}, x ayni ${d2.me.x === x0}, rakip ayni ${d2.foe.x === fx}, t ayni ${d2.t === tt}, gaz ${d2.gaz}`;
      d2.birak = true; M.kare(d2, 1 / 60); o.durakBirak = `duraklamışken bırak: faz ${d2.faz}, fis ${JSON.stringify(d2.fis)}`; }
    // bitiş gösterisi: basılı parmak varken uzar, atlama
    { const say3 = (basili, atla) => { const d = M.baslat(A.r9, kukla, rs); let n = 0, yk = -1, bk = 0; while (d.faz !== 'son' && n++ < 7200) { const me = d.me; if (!me.go) { d.gaz = d.faz === 'sahne' || d.dev < d.bant.c; if (d.faz === 'yesil' && ++yk >= 18) d.vitesBas = true; } else if (d.faz === 'yaris') { d.gaz = true; if (me.g < 4 && d.vKilit <= 0 && rpmOf(me) >= .9) d.vitesBas = true; } else { bk++; d.basili = basili; if (atla && bk > atla) d.atla = true; } M.kare(d, 1 / 60); } return bk; };
      o.bitisKare = `parmak yok ${say3(0, 0)} kare, parmak basili ${say3(1, 0)} kare, 10. karede atla ${say3(0, 10)} kare, 45. karede atla ${say3(0, 45)} kare`; }
  }
  T.bitir(out);
})().catch(e => T.bitir({ hata: String(e && e.stack || e) }));
