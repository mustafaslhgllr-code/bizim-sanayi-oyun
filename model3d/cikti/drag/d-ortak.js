// d-ortak: bağımsız doğrulayıcının (aşama 5) ortak parçaları. Oyun dosyası değil; window.DV kurar.
// Botlar TASARIM.md bölüm 9'dan yeniden yazıldı (önceki aşamaların c-/i1- dosyalarına bakılmadan kullanılmaz).
window.DV = (() => {
  const r2 = n => Math.round(n * 100) / 100, r3 = n => Math.round(n * 1000) / 1000;
  const ara = (v, a, b) => typeof v === 'number' && v >= a && v <= b;
  // raceSonuc ve raceEnd izleme
  const iz = { cagri: 0, arg: null, son: null, olay: 0, drgCagrida: 'yok' };
  on('raceEnd', r => { iz.son = r; iz.olay++; });
  const rs0 = window.raceSonuc;
  window.raceSonuc = function () { iz.cagri++; iz.arg = [].slice.call(arguments); iz.drgCagrida = drg === null ? 'null' : 'DOLU'; return rs0.apply(this, arguments); };
  // rastgelelik
  const rnd0 = Math.random;
  const tohum = t => { let a = t >>> 0; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; };
  const rastgele = v => { Math.random = v === undefined ? rnd0 : typeof v === 'function' ? v : () => v; };
  // arabalar: yarış arabayı yıpratır, her yarıştan önce ilk haline döner
  const ilk = new Map();
  const tazele = c => { if (!ilk.has(c)) ilk.set(c, JSON.stringify(c.parts)); c.parts = JSON.parse(ilk.get(c)); if (typeof syncCond === 'function') syncCond(c); return c; };
  const B0 = S.beaten;
  let _B = null;
  const A = () => tazele(S.cars[0]), B = () => tazele(_B || (_B = T.araba('bmw', { tires: 2, nitro: 1 })));
  // botlar (bölüm 9)
  const BOT = {
    KUSURSUZ: { gaz: d => d.dev < d.bant.c, rt: 0, vit: (d, rpm, on) => rpm >= d.me.green && rpm + Math.max(0, rpm - on) > .947, nit: 0 },
    DUZGUN: { gaz: d => d.dev < d.bant.c, rt: 18, vit: (d, rpm) => rpm >= .90, nit: 15 },
    KOKLE: { gaz: () => true, rt: 36, vit: (d, rpm) => rpm >= .99, nit: 120 },
    BOGUK: { gaz: () => false, rt: 36, vit: (d, rpm) => rpm >= .78, nit: null },
    ERKEN: { gaz: d => d.dev < d.bant.c, rt: null, erken: true, vit: (d, rpm) => rpm >= .90, nit: 15 },
    UYKUCU: { gaz: () => true, rt: null, vit: null, nit: null },
    BOS: null,
  };
  function bot(ad, fps = 60) {
    const K = BOT[ad], f = n => n === null ? null : Math.round(n * fps / 60);
    let yk = -1, n2 = -1, onc = null, erken = false;
    return d => {
      const q = { gaz: false, vites: false, nitro: false }, me = d.me;
      if (!K) return q;
      if (d.faz === 'giris' || d.faz === 'sahne') q.gaz = true;
      else if (!me.go && (d.faz === 'isik' || d.faz === 'yesil')) {
        q.gaz = K.gaz(d);
        if (K.erken && d.sari === 3 && !erken) { q.vites = true; erken = true; }
        if (d.faz === 'yesil') { yk++; if (K.rt !== null && yk >= f(K.rt) && yk === f(K.rt)) q.vites = true; }
      } else if (d.faz === 'yaris') {
        q.gaz = true; const rpm = rpmOf(me);
        if (K.vit && me.g < 4 && d.vKilit <= 0 && K.vit(d, rpm, onc === null ? rpm : onc)) q.vites = true;
        onc = rpm;
        if (K.nit !== null && me.g >= 1 && me.nitroLeft > 0 && !d.nitro) { n2++; if (n2 >= f(K.nit)) q.nitro = true; }
      }
      return q;
    };
  }
  // girdiyi yazma yolları
  const dug = k => document.querySelector('#drg .drg-' + k);
  const YOL = {
    dogrudan: () => (d, q) => { d.gaz = q.gaz; if (q.vites) d.vitesBas = true; if (q.nitro) d.nitroBas = true; },
    tus: () => { let g = false; return (d, q) => { if (q.gaz !== g) { T.tus('ArrowUp', q.gaz); g = q.gaz; } if (q.vites) { T.tus('Space'); T.tus('Space', false); } if (q.nitro) { T.tus('KeyN'); T.tus('KeyN', false); } }; },
    dokun: () => { let g = false; return (d, q) => {
      if (q.gaz !== g) { T.isaret(dug('gaz'), q.gaz ? 'pointerdown' : 'pointerup', undefined, undefined, 11); g = q.gaz; }
      if (q.vites) { T.isaret(dug('vites'), 'pointerdown', undefined, undefined, 12); T.isaret(dug('vites'), 'pointerup', undefined, undefined, 12); }
      if (q.nitro && dug('nitro')) { T.isaret(dug('nitro'), 'pointerdown', undefined, undefined, 13); T.isaret(dug('nitro'), 'pointerup', undefined, undefined, 13); } }; },
  };
  // yarış: o = { fps, yol, ayar(d), once(d, n, q), sonra(d, n), max, ciz (false: çizimi kapat), say }
  function kos(car, idx, rv, b, o = {}) {
    const fps = o.fps || 60, ms = 1000 / fps, niy = typeof b === 'function' ? b : bot(b, fps), yaz = YOL[o.yol || 'dogrudan']();
    tazele(car); S.beaten = B0; S.drgSay = o.say === undefined ? 5 : o.say; if (typeof pending !== 'undefined') pending.length = 0;
    let ciz0 = null; if (o.ciz === false) { ciz0 = window.drgCiz; window.drgCiz = () => {}; }
    const c0 = iz.cagri, e0 = iz.olay;
    try {
      dragBaslat(car, idx, rv); const d = drg; if (!d) throw new Error('dragBaslat drg kurmadı');
      if (o.ayar) o.ayar(d);
      let n = 0, bk = 0, tam = true;
      while (drg === d && n < (o.max || 9000)) {
        const q = niy(d); if (o.once) o.once(d, n, q); if (drg !== d) break; yaz(d, q);
        if (d.faz === 'bitis') bk++;
        tam = tam && tamOyun();
        T.kare(dragKare, 1, ms); n++;
        if (o.sonra) o.sonra(d, n);
      }
      const acik = drg === d;
      const r = iz.olay > e0 ? iz.son : null;
      return { d, r, fis: r ? r.fis : null, n, bk, acik, cagri: iz.cagri - c0, arg: iz.cagri > c0 ? iz.arg : null, temiz: drg === null && !document.getElementById('drg'), drgCagrida: iz.drgCagrida, tam, yesilden: r2(d.t - d.yesilT) };
    } finally { if (ciz0) window.drgCiz = ciz0; }
  }
  const IPUCU = ['Yeşil yandı ama kalkmadın', 'Hiç vites atmadın', 'Erken kalkıp', 'Yeşilde ', 'Kalkışta teker boşa döndü', 'Kalkışta motor boğuldu', 'Vitesi erken attın', 'Vitese geç kaldın', 'Yolda gazı bıraktın', "NİTRO'ya basmadın", 'Temiz sürdün', 'Yarışı yarıda bıraktın'];
  const ipNo = t => IPUCU.findIndex(b => String(t || '').startsWith(b)) + 1;
  // R9: her yarışta
  const r9 = k => ({ cagri: k.cagri, temiz: k.temiz, drgCagrida: k.drgCagrida, tamOyun: k.tam, argSure: k.arg ? r3(k.arg[4]) : null, argWin: k.arg ? k.arg[3] : null, ok: k.cagri === 1 && k.temiz && k.drgCagrida === 'null' && k.tam && !!k.arg && r3(k.arg[4]) === (k.fis.sure || 0) && k.arg[3] === k.r.win });
  return { r2, r3, ara, iz, rastgele, tohum, tazele, A, B, BOT, bot, YOL, dug, kos, ipNo, r9 };
})();
