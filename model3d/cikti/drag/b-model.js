// b-model: DRAG birleşik tasarımının REFERANS MANTIK MODELİ (baş tasarımcı). Oyun dosyası DEĞİL; TASARIM.md bölüm 3-5'in çalışan hali.
// race.js'e dokunmaz: carRunner / makeRunner / stepRunner / shiftGear / stepRival / rpmOf / runStats aynen kullanılır.
// Her şey window.BDRG içinde. drag.js'e taşınırken: sabitler DRG.*, durum drg, M.adim -> dragAdim(dt), M.kare -> dragKare'nin mantık kısmı,
// M.bitir -> dragBitir (orada ayrıca drg = null, katman kaldırılır, ses susar, raceSonuc(car, idx, rv, win, sure, fis) çağrılır).
(() => {
  const sik = (a, lo, hi) => Math.max(lo, Math.min(hi, a));
  const M = window.BDRG = {
    ALT: 4,                     // kare başına alt adım
    GIRIS: .8,                  // açılış (sn): kararma açılır, GAZ devri oynatır ama ağaç başlamaz
    SAHNE_MAX: 6,               // ilk GAZ basışı bu kadar beklenir, sonra ağaç kendiliğinden başlar
    BEKLE: [.6, 1.4],           // ilk GAZ basışından ilk sarıya rastgele bekleme (sn)
    SARI: .5,                   // sarı, sarı, sarı, yeşil: sabit ritim
    CEZA: .7,                   // erken kalkış: araba yeşilden bu kadar sonra kendiliğinden kalkar
    UYKU: 2.5,                  // yeşilde VİTES'e hiç basılmazsa araba bu kadar sonra kendiliğinden kalkar
    RELANTI: .14, KESICI_GERI: .955, DEV_CIK: 1.2, DEV_TAVAN: 1.15, DEV_IN: .65,
    BANT_C: .86, BANT_CU: .40, BANT_CG: .30, BANT_W: .075, BANT_WU: .03, BANT_WG: .16, BANT_WL: .12, TAM: .4,
    KAY_OLCEK: .28, BOG_OLCEK: .35, KS: .5, KB: .5, KP: .06,
    TAU_KAY: .55, TAU_KAY_U: 1.2, TAU_BOG: .9, TAU_TAM: .5,
    VOLAN: .2,                  // kalkıştan sonraki ilk .2 sn gaz basılı sayılır
    TOLERANS: .1,               // yarışta gaz bırakılınca .1 sn daha basılı sayılır (başparmak yer değiştirirse ceza yok)
    VITES_KILIT: .3,            // her vites geçişinden (kalkış dahil) sonra VİTES bu kadar süre yok sayılır
    IBRE_TAU: .35, IBRE_TAU_KAY: .5,
    BOS_FREN: .5, BOS_FREN_V: .01,
    LAMBA_ON: .45, LAMBA_ARA: .15, // vites lambaları: yeşil bölgeye .45 / .30 / .15 sn kala kademe kademe yanar
    RAKIP_SONRA: 3,             // rakip bitirdikten bu kadar sonra hâlâ bitiremeyen oyuncu için yarış kesilir
    TAVAN: 45,                  // yeşilden sonra en fazla bu kadar sürer
    BITIS: 1.8, BITIS_EK: 1.5, ATLA: .5, // bitiş gösterisi (sn); parmak/tuş hâlâ basılıysa en çok BITIS_EK kadar uzar; en erken atlama
  };
  const HARF = { 'MÜKEMMEL!': 'M', 'İyi': 'İ', 'Geç kaldın': 'G', 'Çok erken!': 'E' };
  M.bant = me => {
    const u = sik(Math.log(me.perf / 60) / Math.log(30), 0, 1);
    const c = sik(M.BANT_C - M.BANT_CU * u + M.BANT_CG * (me.grip - 1), .42, .88);
    const w = sik(M.BANT_W - M.BANT_WU * u + M.BANT_WG * (me.grip - 1) + M.BANT_WL * (me.launch - 1), .035, .11);
    return { u, c, w, lo: c - w, hi: c + w };
  };
  M.devAdim = (dev, dt, gaz) => { if (gaz) { dev += M.DEV_CIK * (M.DEV_TAVAN - dev) * dt; return dev >= 1 ? M.KESICI_GERI : dev; } return Math.max(M.RELANTI, dev - M.DEV_IN * dev * dt); };
  M.sureDev = dev => Math.log((M.DEV_TAVAN - M.RELANTI) / (M.DEV_TAVAN - dev)) / M.DEV_CIK; // rölantiden basılı tutunca dev'e kaç saniyede çıkar
  M.sariNo = b => { const X = M.sureDev(b.c); return X >= .9 ? '2. sarıda' : X >= .45 ? '3. sarıda' : '3. sarıdan hemen sonra'; };

  M.baslat = (car, rv, rnd = Math.random) => {
    const me = carRunner(car), b = M.bant(me);
    return {
      car, rv, me, bant: b, rnd, foe: makeRunner({ m: rv.car, c: rv.c, rim: 1, spoiler: rv.perf > 200 && !rv.duel ? wingAt(rv.car, 2) : 0 }, rv.perf, { tires: 2 }),
      faz: 'giris', t: 0, durak: false, sahneT: M.GIRIS, sariT: Infinity, yesilT: Infinity, rPlan: .2 + (1 - rv.skill) * .45,
      gaz: false, vitesBas: false, nitroBas: false, atla: false, birak: false, basili: 0,          // girdiler: olay dinleyicileri sadece bunları yazar
      dev: M.RELANTI, sari: 0, lamba: 0, hatali: false, tepki: 0, kalkis: '', kalkDev: 0, tGo: 0, vKilit: 0, kay: 0, kay0: 0, bog: 0, tam: 0, kayip: 0,
      tauKay: M.TAU_KAY * (1 + M.TAU_KAY_U * b.u) / me.grip, tauBog: M.TAU_BOG / (1 + 4 * (me.launch - 1) + 5 * (me.light - 1)),
      nitro: false, nitroM: car.up.nitro ? 0 : -1, vites: [], gazT: 0, gazE: false, gazsiz: 0, kesici: false, limitor: 0, rpm0: 0,
      t100: 0, sure: 0, hiz: 0, toplam: 0, rTepki: 0, rSure: 0, rToplam: 0, rBitT: 0, win: null, farkM: 0, bT: 0, birakti: false, olay: [], fis: null,
    };
  };
  M.kalk = d => {
    const b = d.bant, L = d.dev; d.me.go = true; d.faz = 'yaris'; d.tepki = d.t - d.yesilT; d.kalkDev = L; d.tGo = 0; d.vKilit = M.VITES_KILIT;
    if (L > b.hi) { d.kay = d.kay0 = Math.min(1, (L - b.hi) / M.KAY_OLCEK); d.kalkis = d.kay < .4 ? 'hafifPatinaj' : 'patinaj'; }
    else if (L < b.lo) { d.bog = Math.min(1, (b.lo - L) / M.BOG_OLCEK); d.kalkis = d.bog < .4 ? 'agir' : 'boguldu'; }
    else if (Math.abs(L - b.c) <= b.w * M.TAM) { d.tam = 1; d.kalkis = 'super'; }
    else d.kalkis = 'iyi';
    d.olay.push('kalkis:' + d.kalkis);
  };
  M.benAdim = (d, dt) => {
    const me = d.me, v0 = me.v, x0 = me.x; d.gazT = d.gaz ? 0 : d.gazT + dt;
    const gaz = d.gazE = d.faz === 'yaris' && (d.gaz || d.tGo < M.VOLAN || d.gazT < M.TOLERANS);
    me.nitroOn = d.nitro && gaz;
    stepRunner(me, dt);                                                 // kanonik fizik
    let dv = me.v - v0; const k = (1 - M.KS * d.kay) * (1 - M.KB * d.bog) * (1 + M.KP * d.tam);
    if (!gaz) { dv = -(me.cut > 0 ? 1 : M.BOS_FREN + M.BOS_FREN_V * v0) * dt; if (d.faz === 'yaris') d.gazsiz += dt; }
    else if (dv > 0) { dv *= k; d.kayip += (1 - k) * dt; }
    me.v = Math.max(0, v0 + dv); me.x = x0 + me.v * dt;
    d.kay *= Math.exp(-dt / d.tauKay); if (d.kay < .02) d.kay = 0;
    d.bog *= Math.exp(-dt / d.tauBog); if (d.bog < .02) d.bog = 0;
    d.tam *= Math.exp(-dt / M.TAU_TAM); if (d.tam < .02) d.tam = 0;
    d.tGo += dt; d.vKilit -= dt;
    const rpm = rpmOf(me), hiz = (rpm - d.rpm0) / dt; d.rpm0 = rpm;
    d.dev = Math.max(rpm, d.kalkDev * Math.exp(-d.tGo / (M.IBRE_TAU + M.IBRE_TAU_KAY * d.kay0)));   // ibre: kalkış geçişi, sonra hep kanonik devir
    d.kesici = gaz && me.g < 4 && rpm >= .995; if (d.kesici) d.limitor += dt;
    // vites lambaları: 0-3 sarı kademe (yeşile kalan süreye göre), 5 hepsi yeşil, 6 hepsi kırmızı (geç kaldın). 5. viteste ve bitişte kapalı
    d.lamba = me.g >= 4 || d.faz !== 'yaris' ? 0 : rpm > GREEN[1] ? 6 : rpm >= me.green ? 5 : hiz > .01 ? sik(Math.ceil((M.LAMBA_ON - (me.green - rpm) / hiz) / M.LAMBA_ARA), 0, 3) : 0;
    if (!d.t100 && me.v >= 27.78) d.t100 = me.time;
  };
  M.bitise = d => { d.faz = 'bitis'; d.bT = 0; d.nitro = false; d.lamba = 0; d.kesici = false; d.olay.push(d.win ? 'kazandi' : 'kaybetti'); };
  // Duraklatma (sekme gizlendi, pencere odağı gitti, telefon döndü). Işıklar yanarken duraklarsa ağaç baştan başlar; yeşilden sonra olduğu yerde donar.
  M.duraklat = d => { if (d.durak || d.faz === 'bitis' || d.faz === 'son') return; d.durak = true; d.gaz = d.vitesBas = d.nitroBas = false;
    if (d.faz === 'isik') { d.faz = 'sahne'; d.sahneT = d.t; d.sari = d.lamba = 0; d.hatali = false; d.sariT = d.yesilT = Infinity; d.olay.push('agacSifir'); } };
  M.devam = d => { d.durak = false; };
  // Oyunun tek mantık adımı (dragAdim). Sıra: bırakma -> durak -> girdiler (oyuncunun gördüğü duruma göre) -> zamanlı kalkış ve rakibin çıkışı -> saat ve evreler -> fizik -> bitiş.
  M.adim = (d, dt) => {
    if (d.faz === 'son') return; const me = d.me, foe = d.foe;
    if (d.birak && d.faz !== 'bitis') { d.birakti = true; d.win = false; d.sure = 0; M.bitir(d); return; }
    if (d.durak) return;
    if (d.vitesBas) { d.vitesBas = false;
      if (d.faz === 'isik' && d.sari > 0) { if (!d.hatali) { d.hatali = true; d.olay.push('erken'); } }        // ilk sarıdan yeşile kadar: erken kalkış
      else if (d.faz === 'yesil') { if (!d.hatali) M.kalk(d); }                                                  // kalkış (cezalıysa yok sayılır)
      else if (d.faz === 'yaris' && d.vKilit <= 0) { const s = shiftGear(me); if (s) { d.vites.push(HARF[s]); d.vKilit = M.VITES_KILIT; d.olay.push('vites:' + s); } } }
    if (d.nitroBas) { d.nitroBas = false; if (d.faz === 'yaris' && me.nitroLeft > 0 && !d.nitro) { if (me.g >= 1) { d.nitro = true; d.nitroM = me.x; d.olay.push('nitro'); } else d.olay.push('nitroKilit'); } }
    if (d.faz === 'yesil' && d.t >= d.yesilT + (d.hatali ? M.CEZA : M.UYKU)) M.kalk(d);                         // ceza bitti ya da oyuncu uyudu: araba kendisi kalkar
    if (!foe.go && d.t >= d.yesilT + d.rPlan) { foe.go = true; d.rTepki = d.t - d.yesilT; }
    d.t += dt;
    if (d.faz === 'giris' && d.t >= M.GIRIS) { d.faz = 'sahne'; d.sahneT = d.t; }
    if (d.faz === 'sahne' && (d.gaz || d.t >= d.sahneT + M.SAHNE_MAX)) { d.faz = 'isik'; d.sariT = d.t + M.BEKLE[0] + d.rnd() * (M.BEKLE[1] - M.BEKLE[0]); d.yesilT = d.sariT + 3 * M.SARI; }
    if (d.faz === 'isik') { const n = d.t < d.sariT ? 0 : Math.min(3, Math.floor((d.t - d.sariT) / M.SARI) + 1); if (n > d.sari) { d.sari = n; d.olay.push('sari' + n); } if (d.t >= d.yesilT) { d.faz = 'yesil'; d.olay.push('yesil'); } }
    if (!me.go) { d.dev = M.devAdim(d.dev, dt, d.gaz); d.lamba = d.hatali ? 6 : d.faz === 'yesil' ? 5 : d.faz === 'isik' ? d.sari : 0; } else M.benAdim(d, dt);
    stepRival(foe, dt, d.rv.skill);
    if (d.faz === 'yaris' || d.faz === 'bitis') {
      if (!d.sure && d.faz === 'yaris' && me.x >= RACE_LEN) { d.sure = me.time - (me.x - RACE_LEN) / me.v; d.hiz = me.v * 3.6; d.toplam = d.tepki + d.sure; }
      if (!d.rSure && foe.x >= RACE_LEN) { d.rSure = foe.time - (foe.x - RACE_LEN) / foe.v; d.rToplam = d.rTepki + d.rSure; d.rBitT = d.t; if (!d.sure) d.farkM = me.x - RACE_LEN; }
      if (d.faz === 'yaris') {
        if (d.sure) { d.win = !d.rSure || d.toplam <= d.rToplam; if (!d.rSure) d.farkM = RACE_LEN - foe.x; else if (d.win) d.farkM = (d.rToplam - d.toplam) * me.v; M.bitise(d); }
        else if ((d.rSure && d.t - d.rBitT >= M.RAKIP_SONRA) || d.t - d.yesilT > M.TAVAN) { d.win = false; M.bitise(d); }
      } else { d.bT += dt; if ((d.atla && d.bT >= M.ATLA) || (d.bT >= M.BITIS && (!d.basili || d.bT >= M.BITIS + M.BITIS_EK))) M.bitir(d); }
    }
  };
  M.kare = (d, dtKare) => { const dt = sik(dtKare, 0, .05) / M.ALT; for (let i = 0; i < M.ALT && d.faz !== 'son'; i++) M.adim(d, dt); };
  M.bitir = d => {
    const foe = d.foe;
    if (!d.rSure && !d.birakti) { if (!foe.go) { foe.go = true; d.rTepki = d.rPlan; } let n = 0; while (foe.x < RACE_LEN && n++ < 40000) stepRival(foe, 1 / 240, d.rv.skill); d.rSure = foe.time - (foe.x - RACE_LEN) / foe.v; d.rToplam = d.rTepki + d.rSure; } // fiş için rakibi sona kadar yürüt
    d.fis = M.fisYap(d); d.faz = 'son';
  };
  const r2 = n => Math.round(n * 100) / 100, r3 = n => Math.round(n * 1000) / 1000, v2 = n => n.toFixed(2).replace('.', ',');
  M.fisYap = d => {
    if (d.birakti) return { birakti: true, ipucu: 'Yarışı yarıda bıraktın.' };
    const bitti = d.sure > 0, f = {
      bitti, tepki: r3(d.tepki), erken: d.hatali, uyudu: !d.hatali && d.tepki >= M.UYKU, kalkis: d.kalkis, kalkisDev: r3(d.kalkDev), bant: [r3(d.bant.lo), r3(d.bant.hi)], kayip: r3(d.kayip),
      t100: r2(d.t100), sure: r3(d.sure), hiz: Math.round(d.hiz), toplam: r3(d.toplam), vites: d.vites.slice(), limitor: r2(d.limitor), gazsiz: r2(d.gazsiz), nitroM: Math.round(d.nitroM),
      ideal: r2(runStats(carRunner(d.car)).t), rakip: { ad: d.rv.name, tepki: r3(d.rTepki), sure: r3(d.rSure), toplam: r3(d.rToplam) }, fark: bitti ? r3(d.rToplam - d.toplam) : null, farkM: Math.round(d.farkM),
    };
    f.ipucu = M.ipucu(d, f); return f;
  };
  // Kaybedince tek cümle. Önce kaba hatalar (hiç kalkmadı, hiç vites atmadı); sonra en büyük tahmini kayıp; hepsi .15 sn'den küçükse araba yetmemiştir.
  M.ipucu = (d, f) => {
    if (f.uyudu) return 'Yeşil yandı ama kalkmadın. Araba, yeşilde VİTES\'e basınca kalkar.';
    if (!d.vites.length && d.limitor > 1) return 'Hiç vites atmadın. Lambalar yeşil olunca VİTES\'e bas.';
    const sari = M.sariNo(d.bant), erkenV = d.vites.reduce((a, h) => a + (h === 'İ' ? .25 : h === 'E' ? .75 : 0), 0), gecV = d.vites.filter(h => h === 'G').length * .15 + d.limitor;
    const A = [
      [d.hatali ? .4 : d.tepki - .3, d.hatali ? 'Erken kalkıp 0,7 sn ceza yedin. Yeşili gör, sonra bas.' : `Yeşilde ${v2(d.tepki)} sn uyudun. Işık yanar yanmaz VİTES'e bas.`],
      [d.kay0 ? d.kayip : 0, `Kalkışta teker boşa döndü. İbre yeşil bandı geçmesin: GAZ'a ${sari} bas.`],
      [d.kay0 ? 0 : d.kayip, `Kalkışta motor boğuldu. İbre yeşil banda çıksın: GAZ'a ${sari} bas.`],
      [erkenV >= gecV ? erkenV + gecV : 0, 'Vitesi erken attın. Lambaların hepsi yeşil olunca bas.'],
      [gecV > erkenV ? erkenV + gecV : 0, 'Vitese geç kaldın, motor kesiciye vurdu. Lambalar yeşil olur olmaz bas.'],
      [d.gazsiz, 'Yolda gazı bıraktın. Çizgiye kadar GAZ basılı kalsın.'],
      [d.nitroM === 0 ? .25 : 0, 'NİTRO\'ya basmadın. 2. vitese geçer geçmez bas.'],
    ].sort((a, b) => b[0] - a[0])[0];
    return A[0] >= .15 ? A[1] : 'Temiz sürdün, araba yetmedi. Motoru ve lastiği güçlendir.';
  };
})();
