// i1-ortak: bagimsiz gozden gecirici surucusu (oyun dosyasi degil). window.I1 kurar.
window.I1 = (() => {
  'use strict';
  const iz = { cagri: 0, arg: null, olay: 0, son: null };
  const rs0 = window.raceSonuc;
  window.raceSonuc = function () { iz.cagri++; iz.arg = [].slice.call(arguments); return rs0.apply(this, arguments); };
  on('raceEnd', r => { iz.olay++; iz.son = r; });
  const rnd0 = Math.random;
  const tohum = t => { let a = t | 0; return () => { a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; };
  const parca = new Map();
  const A = () => { const c = S.cars[0]; if (!parca.has(c)) parca.set(c, JSON.stringify(c.parts)); c.parts = JSON.parse(parca.get(c)); if (typeof syncCond === 'function') syncCond(c); return c; };
  const B = () => T.araba('bmw', { tires: 2, nitro: 1 });
  // Botlar: TASARIM 9. Dondurur: d => {gaz, vites, nitro}
  function bot(ad, fps = 60) {
    const sc = n => Math.round(n * fps / 60);
    const P = {
      KUSURSUZ: { hat: d => d.dev < d.bant.c, rt: 0, sh: (d, r, o) => r >= d.me.green && r + Math.max(0, r - o) > .947, ni: 0 },
      DUZGUN: { hat: d => d.dev < d.bant.c, rt: 18, sh: (d, r) => r >= .9, ni: 15 },
      KOKLE: { hat: () => true, rt: 36, sh: (d, r) => r >= .99, ni: 120 },
      BOGUK: { hat: () => false, rt: 36, sh: (d, r) => r >= .78, ni: null },
      ERKEN: { hat: d => d.dev < d.bant.c, erken: 1, rt: null, sh: (d, r) => r >= .9, ni: 15 },
      UYKUCU: { hat: () => true, rt: null, sh: null, ni: null },
      BOS: null,
    }[ad];
    let yk = -1, n2 = -1, oncek = 0, eb = false;
    return d => {
      const q = { gaz: false, vites: false, nitro: false }; if (!P) return q; const me = d.me;
      if (d.faz === 'giris' || d.faz === 'sahne') q.gaz = true;
      else if (d.faz === 'isik' || (d.faz === 'yesil' && !me.go)) {
        q.gaz = P.hat(d);
        if (P.erken && d.faz === 'isik' && d.sari === 3 && !eb) { eb = true; q.vites = true; }
        if (d.faz === 'yesil') { yk++; if (P.rt !== null && yk >= sc(P.rt)) q.vites = true; }
      } else if (d.faz === 'yaris') {
        q.gaz = true; const r = rpmOf(me);
        if (P.sh && me.g < 4 && d.vKilit <= 0 && P.sh(d, r, oncek)) q.vites = true; oncek = r;
        if (P.ni !== null && me.g >= 1 && me.nitroLeft > 0 && !d.nitro) { n2++; if (n2 >= sc(P.ni)) q.nitro = true; }
      }
      return q;
    };
  }
  const yaz = (d, q) => { d.gaz = q.gaz; if (q.vites) d.vitesBas = true; if (q.nitro) d.nitroBas = true; };
  // kos: tek yaris. o: {fps, ciz(false), kanca(d,n,q), enCok, yazici}
  function kos(car, idx, rv, ad, o = {}) {
    const fps = o.fps || 60, ms = 1000 / fps, niyet = typeof ad === 'function' ? ad : bot(ad, fps), c0 = iz.cagri, e0 = iz.olay;
    let ciz0 = null; if (o.ciz === false) { ciz0 = window.drgCiz; window.drgCiz = () => {}; }
    try { try { closePanel(); } catch (e) {} if (typeof pending !== 'undefined') pending.length = 0;
      if (o.say !== undefined) S.drgSay = o.say;
      dragBaslat(car, idx, rv); const d = drg; if (o.ayar) o.ayar(d);
      let n = 0, bk = 0, tam = true, maxRpmGear = [];
      while (drg === d && n < (o.enCok || 9000)) {
        const q = niyet(d); if (d.faz === 'bitis') { q.gaz = false; bk++; }
        if (o.kanca) o.kanca(d, n, q); if (drg !== d) break;
        (o.yazici || yaz)(d, q); tam = tam && tamOyun();
        T.kare(dragKare, 1, ms); n++; if (o.sonra) o.sonra(d, n);
      }
      return { d, n, bk, tam, cagri: iz.cagri - c0, olay: iz.olay - e0, arg: iz.arg, r: iz.son, fis: iz.son && iz.son.fis, temiz: drg === null && !document.getElementById('drg'), yS: d.t - d.yesilT };
    } finally { if (ciz0) window.drgCiz = ciz0; }
  }
  const r3 = x => Math.round(x * 1000) / 1000;
  return { iz, tohum, rnd0, A, B, bot, kos, yaz, r3, rastgele: f => { Math.random = f || rnd0; } };
})();
