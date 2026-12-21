// t1-ortak: DRAG sürüş modeli, tasarım referansı (T1 tasarımcısı). Oyun dosyası DEĞİL; senaryolar bunu yükleyip ölçer.
// race.js'e dokunmaz: stepRunner / shiftGear / carRunner / stepRival aynen kullanılır, model onların ÜSTÜNE oturur.
// Her şey window.T1M içinde (oyunun DRG / drg adlarıyla çakışmasın diye). Oyunda adlar DRG.* / drag* olur.
(() => {
  const sik = (a, lo, hi) => Math.max(lo, Math.min(hi, a));
  const M = window.T1M = {
    ALT: 4,                    // kare başına alt adım (dt / 4)
    GIRIS: 1.2,                // çizgiye yanaşma (sn): VİTES yok sayılır, gaz sadece ses / devir
    BEKLE: [.6, 1.4],          // çizgide rastgele bekleme (sn)
    SARI: .5,                  // sarı, sarı, sarı, yeşil: hepsi .5 sn arayla (sabit ritim)
    CEZA: .7,                  // hatalı çıkış: yeşilden sonra bu kadar süre kalkamazsın
    // boşta motor devri (ibre 0..1)
    RELANTI: .14, KESICI_GERI: .955, DEV_CIK: 1.2, DEV_TAVAN: 1.15, DEV_IN: .65,
    // kalkış bandı
    BANT_C: .86, BANT_CU: .40, BANT_CG: .30, BANT_W: .075, BANT_WU: .03, BANT_WG: .16, BANT_WL: .12, TAM: .4,
    // kalkış sonucu: çekiş çarpanı k = (1 - KS*kay) * (1 - KB*bog) * (1 + KP*tam)
    KAY_OLCEK: .28, BOG_OLCEK: .35, KS: .5, KB: .5, KP: .06,
    TAU_KAY: .55, TAU_KAY_U: 1.2, TAU_BOG: .9, TAU_TAM: .5,
    VOLAN: .2,                 // kalkıştan sonraki ilk .2 sn gaz basılı sayılır
    VITES_KILIT: .3,           // her vites geçişinden (kalkış dahil) sonra VİTES bu kadar süre yok sayılır
    IBRE_TAU: .35, IBRE_TAU_KAY: .5, // kalkışta ibrenin kalkış devrinden kanonik devre inme süresi (sadece gösterge + ses)
    BOS_FREN: .5, BOS_FREN_V: .01, // gaz bırakılınca yavaşlama: .5 + .01 * v (m/sn2)
    KALKMADI: 8,               // yeşilden sonra bu kadar süre kalkmayan yarışı kaybeder
    DURDU: 2,                  // rakip bitirdikten sonra bu kadar süre duran (v < 1 m/sn) oyuncu bırakmış sayılır
    TAVAN: 45,                 // yeşilden sonra en fazla bu kadar sürer
  };
  // Kalkış bandı: güç arttıkça aşağı iner ve daralır; lastik + süspansiyon (grip) ve debriyaj (launch) genişletir.
  M.bant = me => {
    const u = sik(Math.log(me.perf / 60) / Math.log(30), 0, 1);
    const c = sik(M.BANT_C - M.BANT_CU * u + M.BANT_CG * (me.grip - 1), .42, .88);
    const w = sik(M.BANT_W - M.BANT_WU * u + M.BANT_WG * (me.grip - 1) + M.BANT_WL * (me.launch - 1), .035, .11);
    return { u, c, w, lo: c - w, hi: c + w };
  };
  // Boşta devir: gaz basılıyken tavana doğru çıkar (kesicide geri seker), bırakınca düşer.
  M.devAdim = (dev, dt, gaz) => { if (gaz) { dev += M.DEV_CIK * (M.DEV_TAVAN - dev) * dt; return dev >= 1 ? M.KESICI_GERI : dev; } return Math.max(M.RELANTI, dev - M.DEV_IN * dev * dt); };
  // Relantiden basılı tutunca dev değerine kaç saniyede çıkar (zamanlı basış tekniği)
  M.sureDev = dev => Math.log((M.DEV_TAVAN - M.RELANTI) / (M.DEV_TAVAN - dev)) / M.DEV_CIK;

  M.baslat = (car, rv, rnd = Math.random) => {
    const me = carRunner(car), b = M.bant(me), bekle = M.BEKLE[0] + rnd() * (M.BEKLE[1] - M.BEKLE[0]);
    return {
      car, rv, me, b, foe: makeRunner({ m: rv.car, c: rv.c, rim: 1, spoiler: 0 }, rv.perf, { tires: 2 }),
      faz: 'giris', t: 0, sariT: M.GIRIS + bekle, yesilT: M.GIRIS + bekle + 3 * M.SARI, rakipTepki: .2 + (1 - rv.skill) * .45,
      gaz: false, vitesBas: false, nitroBas: false,                  // girdiler (olay dinleyicileri sadece bunları yazar)
      dev: M.RELANTI, hatali: false, tGo: 0, kalkDev: 0, kalkis: '', kay: 0, kay0: 0, bog: 0, tam: 0, nitro: false, vKilit: 0,
      tauKay: M.TAU_KAY * (1 + M.TAU_KAY_U * b.u) / me.grip, tauBog: M.TAU_BOG / (1 + 4 * (me.launch - 1) + 5 * (me.light - 1)),
      tepki: 0, vites: [], kayip: 0, bos: 0, t18: 0, t100: 0, et: 0, tBen: 0, vson: 0, etRakip: 0, tRakip: 0, rakipCikis: 0, bitti: false, win: false, olay: [],
    };
  };
  M.kalk = d => {
    const b = d.b, L = d.dev; d.me.go = true; d.tepki = d.t - d.yesilT; d.kalkDev = L; d.tGo = 0; d.vKilit = M.VITES_KILIT;
    if (L > b.hi) { d.kay = d.kay0 = Math.min(1, (L - b.hi) / M.KAY_OLCEK); d.kalkis = d.kay < .4 ? 'hafifPatinaj' : 'patinaj'; }
    else if (L < b.lo) { d.bog = Math.min(1, (b.lo - L) / M.BOG_OLCEK); d.kalkis = d.bog < .4 ? 'agir' : 'boguldu'; }
    else if (Math.abs(L - b.c) <= b.w * M.TAM) { d.tam = 1; d.kalkis = 'tam'; }
    else d.kalkis = 'iyi';
    d.olay.push('kalkis:' + d.kalkis);
  };
  M.benAdim = (d, dt) => {
    const me = d.me, v0 = me.v, x0 = me.x, gaz = d.gaz || d.tGo < M.VOLAN;
    me.nitroOn = d.nitro && gaz;
    stepRunner(me, dt);                                               // kanonik fizik
    let dv = me.v - v0; const k = (1 - M.KS * d.kay) * (1 - M.KB * d.bog) * (1 + M.KP * d.tam);
    if (!gaz) { dv = -(me.cut > 0 ? 1 : M.BOS_FREN + M.BOS_FREN_V * v0) * dt; d.bos += dt; }
    else if (dv > 0) { dv *= k; d.kayip += (1 - k) * dt; }
    me.v = Math.max(0, v0 + dv); me.x = x0 + me.v * dt;
    me.spin -= d.kay * 40 * dt;                                       // patinajda teker fazladan döner (sadece görsel)
    d.kay *= Math.exp(-dt / d.tauKay); if (d.kay < .02) d.kay = 0;
    d.bog *= Math.exp(-dt / d.tauBog); if (d.bog < .02) d.bog = 0;
    d.tam *= Math.exp(-dt / M.TAU_TAM); if (d.tam < .02) d.tam = 0;
    d.tGo += dt; d.vKilit -= dt;
    d.dev = Math.max(rpmOf(me), d.kalkDev * Math.exp(-d.tGo / (M.IBRE_TAU + M.IBRE_TAU_KAY * d.kay0))); // ibre: kalkış geçişi, sonra hep kanonik devir
    if (!d.t18 && me.x >= 18.3) d.t18 = me.time; if (!d.t100 && me.v >= 27.78) d.t100 = me.time;
  };
  // Oyunun tek mantık adımı (dragAdim). Girdiler önce işlenir: oyuncu bir önceki karede gördüğüne göre basmıştır.
  M.adim = (d, dt) => {
    if (d.bitti) return; const me = d.me, foe = d.foe;
    if (d.vitesBas) { d.vitesBas = false;
      if (!me.go) {
        if (d.faz === 'giris') { /* yanaşırken yok say */ }
        else if (d.t < d.yesilT) { if (!d.hatali) { d.hatali = true; d.olay.push('hatali'); } } // erken: ceza
        else if (d.hatali && d.t < d.yesilT + M.CEZA) { /* ceza süresi: yok say */ }
        else M.kalk(d);
      } else if (d.vKilit <= 0) { const s = shiftGear(me); if (s) { d.vites.push(s); d.vKilit = M.VITES_KILIT; d.olay.push('vites:' + s); } }
    }
    if (d.nitroBas) { d.nitroBas = false; if (me.go && me.g >= 1 && me.nitroLeft > 0 && !d.nitro) { d.nitro = true; d.olay.push('nitro'); } } // 1. viteste NOS kilitli
    d.t += dt; if (d.faz === 'giris' && d.t >= M.GIRIS) d.faz = 'hazir';
    if (!me.go) d.dev = M.devAdim(d.dev, dt, d.gaz); else M.benAdim(d, dt);
    if (!foe.go && d.t >= d.yesilT + d.rakipTepki) { foe.go = true; d.rakipCikis = d.t; }
    stepRival(foe, dt, d.rv.skill);
    if (!d.et && me.x >= RACE_LEN) { d.et = me.time - (me.x - RACE_LEN) / me.v; d.tBen = d.tepki + d.et; d.vson = me.v * 3.6; }
    if (!d.etRakip && foe.x >= RACE_LEN) { d.etRakip = foe.time - (foe.x - RACE_LEN) / foe.v; d.tRakip = d.rakipCikis - d.yesilT + d.etRakip; }
    if (d.et) { d.bitti = true; d.win = !d.etRakip || d.tBen <= d.tRakip; }
    else if (!me.go && d.t - d.yesilT > M.KALKMADI) { d.bitti = true; d.win = false; }
    else if (d.t - d.yesilT > M.TAVAN) { d.bitti = true; d.win = false; }
    else if (me.go && d.etRakip) { d.durT = me.v < 1 ? (d.durT || 0) + dt : 0; if (d.durT > M.DURDU) { d.bitti = true; d.win = false; } } // rakip bitirdi, oyuncu duruyor: bırakmış
    if (d.bitti && !d.etRakip) { let n = 0; if (!foe.go) { foe.go = true; d.rakipCikis = d.yesilT + d.rakipTepki; } while (foe.x < RACE_LEN && n++ < 40000) stepRival(foe, 1 / 240, d.rv.skill); d.etRakip = foe.time - (foe.x - RACE_LEN) / foe.v; d.tRakip = d.rakipCikis - d.yesilT + d.etRakip; } // fiş için rakibi sona kadar yürüt
  };
  // Bir kare (dragKare'nin mantık kısmı): dt sıkıştırılır, 4 alt adım
  M.kare = (d, dtKare) => { const dt = sik(dtKare, 0, .05) / M.ALT; for (let i = 0; i < M.ALT; i++) M.adim(d, dt); };
})();
