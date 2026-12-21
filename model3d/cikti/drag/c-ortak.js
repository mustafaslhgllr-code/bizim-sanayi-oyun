// c-ortak: DRAG kabul testlerinin ortak parçaları (çekirdek mühendis). Oyun dosyası DEĞİL; test sayfasında window.CDRG'yi kurar.
// Her c- senaryosu başta bunu yükler (c-botlar.js'in ilk satırlarına bak). Botlar TASARIM.md bölüm 9'daki tablonun aynısıdır ve GERÇEK oyunu sürer:
// dragBaslat(car, idx, rv), sonra her kare "girdileri yaz, T.kare(dragKare, 1)". Sonuç on('raceEnd') ile gelir.
// Oyundan beklediği adlar: drg (durum), dragBaslat, dragKare, drgCiz (tek çizim girişi; "cizme" seçeneği bunu boşa alır), #drg .drg-gaz / .drg-vites / .drg-nitro / .drg-cik.
window.CDRG = (() => {
  'use strict';
  const r2 = n => Math.round(n * 100) / 100, r3 = n => Math.round(n * 1000) / 1000;
  const ara = (v, lo, hi) => typeof v === 'number' && v >= lo && v <= hi;

  /* ---- sonuç izleme: raceSonuc kaç kez, hangi değerlerle çağrıldı; raceEnd ne getirdi ---- */
  const iz = { son: null, say: 0, cagri: 0, arg: null, an: null, baslat: 0 };
  on('raceEnd', r => { iz.son = r; iz.say++; });
  const rs0 = raceSonuc;
  window.raceSonuc = function () { iz.cagri++; iz.arg = [].slice.call(arguments); if (iz.an) iz.an(); return rs0.apply(this, arguments); };

  /* ---- rastgelelik: sabit (her çağrı aynı sayı), tohumlu ya da gerçek ---- */
  const rnd0 = Math.random;
  const tohumlu = t => { let a = t | 0; return () => { a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; };
  // rastgele(.5): Math.random hep .5 (ağaç beklemesi 1,0 sn, rakibin vites hedefi .9: iki koşu birebir karşılaştırılabilir). rastgele('t', 7): tohumlu. rastgele(): gerçek.
  const rastgele = (v, t) => { Math.random = v === undefined || v === null ? rnd0 : v === 't' ? tohumlu(t || 1) : typeof v === 'function' ? v : () => v; };

  /* ---- arabalar: A = kayıttaki Renault 9, B = BMW (lastik 2, nitro 1). Her yarış arabayı yıpratır: yarıştan önce ilk haline döndürülür ---- */
  const ilk = new Map(), BEATEN0 = S.beaten;
  const tazele = car => { if (!ilk.has(car)) ilk.set(car, JSON.stringify(car.parts)); car.parts = JSON.parse(ilk.get(car)); syncCond(car); return car; };
  const A = () => tazele(S.cars[0]), B = () => T.araba('bmw', { tires: 2, nitro: 1 });

  /* ---- botlar (TASARIM.md bölüm 9) ---- */
  const KB = {
    KUSURSUZ: { gazOn: d => d.dev < d.bant.c, rt: 0, vit: (d, rpm, on) => rpm >= d.me.green && rpm + Math.max(0, rpm - on) > .947, nitro: 0 },
    DUZGUN: { gazOn: d => d.dev < d.bant.c, rt: 18, vit: (d, rpm) => rpm >= .9, nitro: 15 },
    KOKLE: { gazOn: () => true, rt: 36, vit: (d, rpm) => rpm >= .99, nitro: 120 },
    BOGUK: { gazOn: () => false, rt: 36, vit: (d, rpm) => rpm >= .78, nitro: null },
    ERKEN: { gazOn: d => d.dev < d.bant.c, erken: true, rt: null, vit: (d, rpm) => rpm >= .9, nitro: 15 },
    UYKUCU: { gazOn: () => true, rt: null, vit: null, nitro: null },
    BOS: { gazOn: () => false, basla: false, rt: null, vit: null, nitro: null, gazYaris: () => false },
  };
  // Niyet: bot bu karede ne yapmak istiyor? { gaz, vites, nitro }. fps 30 / 20 ise kare sayıları ölçeklenir.
  function niyetYap(K, fps = 60) {
    const olc = n => n === null || n === undefined ? null : Math.round(n * fps / 60), rt = olc(K.rt), nit = olc(K.nitro);
    let yk = -1, v2k = -1, on = 0, erkenBasti = false;
    return d => {
      const me = d.me, q = { gaz: false, vites: false, nitro: false };
      if (d.faz === 'giris' || d.faz === 'sahne') q.gaz = K.basla !== false;
      else if (!me.go) { q.gaz = K.gazOn(d); if (K.erken && d.sari === 3 && !erkenBasti) { q.vites = true; erkenBasti = true; } if (d.faz === 'yesil') { yk++; if (rt !== null && yk >= rt) q.vites = true; } }
      else if (d.faz === 'yaris') {
        q.gaz = K.gazYaris ? K.gazYaris(d) : true; const rpm = rpmOf(me);
        if (K.vit && me.g < 4 && d.vKilit <= 0 && K.vit(d, rpm, on)) q.vites = true; on = rpm;
        if (nit !== null && me.g >= 1 && me.nitroLeft > 0 && !d.nitro) { v2k++; if (v2k >= nit) q.nitro = true; }
      }
      return q;
    };
  }
  // Niyeti oyuna yazmanın üç yolu: doğrudan durum alanları (botların yolu), klavye olayları, dokunmatik düğmelere işaretçi olayları
  const dugme = k => document.querySelector('#drg .drg-' + k);
  const UYGULA = {
    dogrudan: () => (d, q) => { d.gaz = q.gaz; if (q.vites) d.vitesBas = true; if (q.nitro) d.nitroBas = true; },
    tus: () => { let asagi = false; return (d, q) => { if (q.gaz !== asagi) { T.tus('ArrowUp', q.gaz); asagi = q.gaz; } if (q.vites) { T.tus('Space'); T.tus('Space', false); } if (q.nitro) { T.tus('KeyN'); T.tus('KeyN', false); } }; },
    isaret: () => { let asagi = false; return (d, q) => {
      if (q.gaz !== asagi) { T.isaret(dugme('gaz'), q.gaz ? 'pointerdown' : 'pointerup', undefined, undefined, 1); asagi = q.gaz; }
      if (q.vites) { T.isaret(dugme('vites'), 'pointerdown', undefined, undefined, 2); T.isaret(dugme('vites'), 'pointerup', undefined, undefined, 2); }
      if (q.nitro && dugme('nitro')) { T.isaret(dugme('nitro'), 'pointerdown', undefined, undefined, 3); T.isaret(dugme('nitro'), 'pointerup', undefined, undefined, 3); } }; },
  };

  /* ---- yarış sürücüsü ----
     kos(car, idx, rv, K, o): K = KB'den bir bot ya da d => { gaz, vites, nitro } işlevi.
     o: { fps (60), girdi ('dogrudan' | 'tus' | 'isaret'), cizme (çizimi atla: hız için), say (S.drgSay; varsayılan 0 = koç hapları açık),
          ayar(d) başlar başlamaz, kanca(d, n, q) her kareden önce (q'yu değiştirebilir), sonra(d, n) her kareden sonra, enCok (kare sınırı) }
     Döner: { d (durum nesnesi; yarış bitince de okunur), r (raceEnd verisi), fis, kare, bitisKare, cagri (raceSonuc çağrı sayısı), arg, temiz, tamOyun, katman, yesildenSonra } */
  // Yarışı kurar (araba ilk haline döner, açık pencere kapanır, S.drgSay ayarlanır) ve durum nesnesini döndürür. Kareleri kendin ilerleteceksen bunu kullan.
  // o.sabitSaat: sahte saat her yarışta aynı yerden başlar; iki koşunun kare süreleri bit bit aynı olur (kayan nokta sınırındaki bir alt adımlık oynamalar kalkar).
  function basla(car, idx, rv, o = {}) {
    tazele(car); try { closePanel(); } catch (e) { /* açık değil */ }
    if (typeof pending !== 'undefined') pending.length = 0;
    S.drgSay = o.say === undefined ? 0 : o.say; S.beaten = BEATEN0;
    if (o.sabitSaat) T.t = 5e6;
    if (drg) throw new Error('önceki yarış hâlâ açık');
    dragBaslat(car, idx, rv); const d = drg; if (!d) throw new Error('dragBaslat durumu kurmadı'); iz.baslat++;
    if (o.ayar) o.ayar(d);
    return d;
  }
  function kos(car, idx, rv, K, o = {}) {
    const fps = o.fps || 60, adim = 1000 / fps, niyet = typeof K === 'function' ? K : niyetYap(K, fps), uygula = UYGULA[o.girdi || 'dogrudan']();
    const c0 = iz.cagri, e0 = iz.say; let ciz0 = null;
    if (o.cizme && typeof drgCiz === 'function') { ciz0 = drgCiz; window.drgCiz = () => {}; }
    try {
      const d = basla(car, idx, rv, o);
      let n = 0, bitisKare = 0, tam = true, katman = true;
      while (drg === d && n < (o.enCok || 9000)) {
        const q = niyet(d); if (o.kanca) o.kanca(d, n, q); if (drg !== d) break; uygula(d, q);
        if (d.faz === 'bitis') bitisKare++;
        tam = tam && tamOyun(); katman = katman && !!document.getElementById('drg');
        T.kare(dragKare, 1, adim); n++;
        if (o.sonra) o.sonra(d, n);
      }
      const bitmedi = drg === d; if (bitmedi) { d.birak = true; T.kare(dragKare, 1, adim); }
      const r = iz.say > e0 ? iz.son : null;
      return { d, r, fis: r ? r.fis : null, kare: n, bitisKare, bitmedi, cagri: iz.cagri - c0, arg: iz.cagri > c0 ? iz.arg : null, temiz: drg === null && !document.getElementById('drg'), tamOyun: tam, katman, yesildenSonra: r2(d.t - d.yesilT) };
    } finally { if (ciz0) window.drgCiz = ciz0; }
  }

  /* ---- özet ve kabul denetimi ---- */
  const IPUCU = ['Yeşil yandı ama kalkmadın', 'Hiç vites atmadın', 'Erken kalkıp', 'Yeşilde ', 'Kalkışta teker boşa döndü', 'Kalkışta motor boğuldu', 'Vitesi erken attın', 'Vitese geç kaldın', 'Yolda gazı bıraktın', 'NİTRO\'ya basmadın', 'Temiz sürdün', 'Yarışı yarıda bıraktın'];
  const ipucuNo = t => IPUCU.findIndex(b => String(t || '').startsWith(b)) + 1;
  const ozet = k => { const f = k.fis; if (!f) return 'fis yok'; if (f.birakti) return 'birakti | ipucu ' + ipucuNo(f.ipucu);
    return `sure ${f.sure} (ideal ${f.ideal}${f.sure ? ', ' + (f.sure - f.ideal >= 0 ? '+' : '') + r3(f.sure - f.ideal) : ''}) tepki ${f.tepki}${f.erken ? ' erken' : ''}${f.uyudu ? ' uyudu' : ''} kalkis ${f.kalkis}@${f.kalkisDev} bant ${f.bant.join('-')} vites ${f.vites.join('') || '-'} 0-100 ${f.t100} hiz ${f.hiz} kayip ${f.kayip} limitor ${f.limitor} gazsiz ${f.gazsiz} nitroM ${f.nitroM}`
      + ` | rakip ${f.rakip.toplam} (tepki ${f.rakip.tepki}) fark ${f.fark} farkM ${f.farkM} win ${k.r.win} | kare ${k.kare}, bitis ${k.bitisKare}, yesilden sona ${k.yesildenSonra} sn, x ${r2(k.d.me.x)} | ipucu ${ipucuNo(f.ipucu)}`; };
  // Kabul tablosu (TASARIM.md bölüm 9). Her satır: [ölçü adı, değer, beklenen (yazı), geçti mi]
  const KABUL = {
    A: {
      KUSURSUZ: { sure: [15.38, 15.48], tepki: [0, .02], kalkis: ['super'], vites: 'MMMM', t100: [7.35, 7.55] },
      DUZGUN: { sure: [15.45, 15.57], tepki: [.29, .33], kalkis: ['super', 'iyi'], vites: 'MMMM' },
      KOKLE: { sure: [16.02, 16.22], kalkis: ['hafifPatinaj'], kalkisDev: [.95, 9], vites: 'GGGG', ipucu: 8 },
      BOGUK: { sure: [17.10, 17.40], kalkis: ['boguldu'], kalkisDev: [0, .16], vites: 'İİİİ', kayip: [.40, .47], ipucu: 7 },
      ERKEN: { sure: [15.45, 15.57], erken: true, tepki: [.70, .71] },
      UYKUCU: { sure: [0, 0], uyudu: true, tepki: [2.50, 2.51], vites: '', limitor: [8, 99], ipucu: 1, yesildenSonra: [20, 22] },
      BOS: { sure: [0, 0], uyudu: true, kalkis: ['boguldu'], x: [0, 1], ipucu: 1, kare: [1750, 1900] },
    },
    B: {
      KUSURSUZ: { sure: [8.98, 9.08], nitroM: [10, 20] },
      DUZGUN: { sure: [9.03, 9.14] },
      KOKLE: { sure: [9.70, 9.92], kalkis: ['patinaj'], kayip: [.30, .39] },
      BOGUK: { sure: [10.55, 10.82], nitroM: [0, 0] },
      ERKEN: { sure: [9.03, 9.14], tepki: [.70, .71] },
      UYKUCU: { sure: [0, 0] },
      BOS: { sure: [0, 0] },
    },
  };
  const ORAN = [['A', 'KUSURSUZ', 95, 100], ['A', 'DUZGUN', 90, 100], ['A', 'KOKLE', 0, 30], ['A', 'ERKEN', 45, 85], ['B', 'DUZGUN', 95, 100]];
  function denetle(k, kural) {
    const f = k.fis || {}, s = [];
    const ekle = (ad, v, bek, ok) => s.push(`${ok ? 'OK ' : 'KALDI '}${ad} ${Array.isArray(v) ? v.join('') : v} (${bek})`);
    for (const [ad, b] of Object.entries(kural)) {
      if (ad === 'kalkis') ekle(ad, f.kalkis, b.join(' | '), b.includes(f.kalkis));
      else if (ad === 'vites') ekle(ad, (f.vites || []).join('') || '-', b || '-', (f.vites || []).join('') === b);
      else if (ad === 'ipucu') ekle(ad, ipucuNo(f.ipucu), b, ipucuNo(f.ipucu) === b);
      else if (ad === 'erken' || ad === 'uyudu') ekle(ad, f[ad], b, f[ad] === b);
      else if (ad === 'x') ekle('x', r3(k.d.me.x), b.join('..'), ara(k.d.me.x, b[0], b[1]));
      else if (ad === 'kare' || ad === 'yesildenSonra') ekle(ad, k[ad], b.join('..'), ara(k[ad], b[0], b[1]));
      else ekle(ad, f[ad], b.join('..'), ara(f[ad], b[0], b[1]));
    }
    // R9 her yarışta: raceSonuc tam bir kez, sonra drg === null ve #drg yok, yarış boyunca tamOyun() doğru; raceSonuc'a giden süre fişteki süreyle aynı
    ekle('raceSonuc', k.cagri, 1, k.cagri === 1); ekle('temiz', k.temiz, true, k.temiz === true); ekle('tamOyun', k.tamOyun, true, k.tamOyun === true);
    if (k.arg) ekle('sure=arg', r3(k.arg[4]), f.sure, r3(k.arg[4]) === (f.sure || 0) && k.arg[3] === k.r.win && r3(k.r.time) === (f.sure || 0));
    return s;
  }

  /* ---- R12 sayaçları: kare içinde gradyan, tuval, gölge bulanıklığı, filtre üretimi ---- */
  function sayacTak() {
    const P = CanvasRenderingContext2D.prototype, say = { rad: 0, lin: 0, konik: 0, tuval: 0, golge: 0, golgeDolu: 0, filtre: 0 };
    const r0 = P.createRadialGradient, l0 = P.createLinearGradient, k0 = P.createConicGradient, c0 = document.createElement;
    const sb = Object.getOwnPropertyDescriptor(P, 'shadowBlur'), fl = Object.getOwnPropertyDescriptor(P, 'filter');
    P.createRadialGradient = function () { say.rad++; return r0.apply(this, arguments); };
    P.createLinearGradient = function () { say.lin++; return l0.apply(this, arguments); };
    if (k0) P.createConicGradient = function () { say.konik++; return k0.apply(this, arguments); };
    document.createElement = function (ad) { if (String(ad).toLowerCase() === 'canvas') say.tuval++; return c0.apply(this, arguments); };
    if (sb && sb.set) Object.defineProperty(P, 'shadowBlur', { configurable: true, enumerable: sb.enumerable, get: sb.get, set(v) { say.golge++; if (v) say.golgeDolu++; sb.set.call(this, v); } });
    if (fl && fl.set) Object.defineProperty(P, 'filter', { configurable: true, enumerable: fl.enumerable, get: fl.get, set(v) { if (v && v !== 'none') say.filtre++; fl.set.call(this, v); } });
    return { say, sifirla() { Object.keys(say).forEach(a => { say[a] = 0; }); }, kopya: () => Object.assign({}, say),
      sok() { P.createRadialGradient = r0; P.createLinearGradient = l0; if (k0) P.createConicGradient = k0; delete document.createElement; if (sb) Object.defineProperty(P, 'shadowBlur', sb); if (fl) Object.defineProperty(P, 'filter', fl); } };
  }

  return { r2, r3, ara, iz, rastgele, tohumlu, tazele, A, B, KB, niyetYap, UYGULA, dugme, basla, kos, ozet, ipucuNo, KABUL, ORAN, denetle, sayacTak };
})();
