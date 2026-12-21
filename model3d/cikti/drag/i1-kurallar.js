// i1-kurallar: R1-R13 ve mantik denetimleri (bagimsiz). -Ek "kural=R1,R2" ile daralt.
(async () => {
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/model3d/cikti/drag/i1-ortak.js?' + Date.now(); s.onload = ok; s.onerror = no; document.body.appendChild(s); });
  const I = I1, q = T.q, sec = (q.get('kural') || '').split(',').filter(Boolean), out = {}, kal = []; T.rafDurdur();
  const yap = (ad, fn) => { if (sec.length && !sec.includes(ad)) return; try { const r = fn(); out[ad] = r; if (!r.ok) kal.push(ad); } catch (e) { out[ad] = { ok: false, hata: String(e && e.stack || e).slice(0, 400) }; kal.push(ad); if (drg) { drg.birak = true; T.kare(dragKare, 1); } } };
  const sabit = () => I.rastgele(() => .5), A = I.A, B = I.B, R0 = RIVALS[0], R7 = RIVALS[7];
  const kare = (n = 1, ms) => T.kare(dragKare, n, ms);
  const bas = (car, rv = R0, idx = 0) => { try { closePanel(); } catch (e) {} S.drgSay = 0; dragBaslat(car, idx, rv); const d = drg; d.kaliteSabit = true; return d; };
  const bitir = () => { let n = 0; while (drg && n++ < 4000) { drg.gaz = false; kare(); } };
  const kadar = (d, kos, n = 6000, gaz = true) => { let i = 0; while (drg === d && !kos(d) && i++ < n) { d.gaz = gaz; kare(); } return drg === d && kos(d); };
  // dinleyici sayaci: yaris boyunca eklenen ve kaldirilanlar
  const ET = EventTarget.prototype, ae = ET.addEventListener, re = ET.removeEventListener, acik = new Map();
  const anahtar = (h, t, f, o) => [h === window ? 'W' : h === document ? 'D' : h && h.id ? '#' + h.id : h && h.tagName, t, !!(o === true || (o && o.capture))].join('|');
  let saySay = false; const kimlik = new WeakMap(); let kid = 0; const fid = f => { if (!kimlik.has(f)) kimlik.set(f, ++kid); return kimlik.get(f); };
  ET.addEventListener = function (t, f, o) { if (saySay && f) { const k = anahtar(this, t, f, o) + '|' + fid(f); acik.set(k, (acik.get(k) || 0) + 1); } return ae.call(this, t, f, o); };
  ET.removeEventListener = function (t, f, o) { if (saySay && f) { const k = anahtar(this, t, f, o) + '|' + fid(f); if (acik.has(k)) { const v = acik.get(k) - 1; if (v) acik.set(k, v); else acik.delete(k); } } return re.call(this, t, f, o); };
  // ses: sahte drgSesKur, sus/kis sayilari
  const ses = { kur: 0, sus: 0, kisA: 0, kisK: 0, ayar: 0 }; const sk0 = window.drgSesKur, aud0 = window.audio, snd0 = S.sound;
  const sesSahte = () => { window.drgSesKur = () => { ses.kur++; return { ayarla() { ses.ayar++; }, kis(on) { on ? ses.kisA++ : ses.kisK++; }, sus() { ses.sus++; } }; }; window.audio = () => ({ state: 'running' }); S.sound = true; };
  const sesGeri = () => { window.drgSesKur = sk0; window.audio = aud0; S.sound = snd0; };

  yap('R1', () => { sabit(); const d = bas(A()); kadar(d, d => d.faz === 'isik'); const r = { sari0: d.sari }; d.vitesBas = true; kare(); T.tus('Space'); T.tus('Space', false); kare(); T.tus('ArrowRight'); T.tus('ArrowRight', false); kare(); r.sari = d.sari; r.hatali = d.hatali; bitir(); r.ok = r.sari0 === 0 && r.sari === 0 && r.hatali === false; return r; });
  yap('R2', () => { sabit(); const r = {}; const k = I.kos(B(), 7, R7, d => { const me = d.me, q0 = { gaz: d.faz !== 'bitis', vites: false, nitro: false };
      if (d.faz === 'yesil' && !me.go) q0.vites = true;
      if (d.faz === 'yaris') { if (me.g === 0 && d.tGo > .5 && r.n1 === undefined) { q0.nitro = true; r.n1 = 'bas'; } else if (r.n1 === 'bas') { r.n1 = d.nitro; r.olay = d.gz.soz && d.gz.soz.t; }
        if (me.g === 0 && d.tGo > .8 && rpmOf(me) > .9 && d.vKilit <= 0) q0.vites = true; if (me.g === 1 && r.n2 === undefined) { q0.nitro = true; r.n2 = 'bas'; } else if (r.n2 === 'bas') r.n2 = d.nitro;
        if (me.g > 0 && me.g < 4 && rpmOf(me) > .9 && d.vKilit <= 0) q0.vites = true; }
      return q0; }, { ciz: false });
    r.nitroM = k.fis.nitroM; r.ok = r.n1 === false && r.n2 === true && r.nitroM > 0; return r; });
  yap('R3', () => { const r = {}; let ok = true;
    for (const [ad, c, rv, idx] of [['A', A, R0, 0], ['B', B, R7, 7]]) { sabit(); const seq = [[], [], [], [], []], ilk = [{}, {}, {}, {}, {}]; let isikOk = true, yesilIlk = null, oncekiFaz = '';
      const k = I.kos(c(), idx, rv, 'KUSURSUZ', { ciz: false, sonra: d => { const me = d.me;
        if (d.faz === 'isik' && d.lamba !== d.sari) isikOk = false;
        if (d.faz === 'yesil' && oncekiFaz !== 'yesil' && yesilIlk === null) yesilIlk = d.lamba; oncekiFaz = d.faz;
        if (d.faz === 'yaris' && me.go) { const s = seq[me.g]; if (s[s.length - 1] !== d.lamba) s.push(d.lamba); if (d.lamba >= 1 && ilk[me.g].a === undefined) ilk[me.g].a = me.time; if (d.lamba === 5 && ilk[me.g].y === undefined) ilk[me.g].y = me.time; } } });
      const g = seq.map(s => s.join('')), fark = ilk.slice(0, 4).map(o => I.r3(o.y - o.a));
      const geri = seq.slice(0, 4).some(s => s.some((v, i) => i && v < s[i - 1] && !(v === 0 && i === 0)));
      const sira = seq.slice(0, 4).every(s => /^0?1235$/.test(s.join('')));
      r[ad] = { isikOk, yesilIlk, g, fark, geri, sira, g5: g[4] };
      ok = ok && isikOk && yesilIlk === 5 && sira && !geri && /^0*$/.test(g[4]) && (ad === 'B' || fark.every(x => x >= .38 && x <= .47)); }
    r.ok = ok; return r; });
  yap('R4', () => { sabit(); const t0 = I.kos(A(), 0, R0, 'KUSURSUZ', { ciz: false }).fis.sure, r = { t0 };
    for (const n of [5, 30]) { sabit(); let kal = -1; const f = I.kos(A(), 0, R0, 'KUSURSUZ', { ciz: false, kanca: (d, i, qq) => { if (d.faz === 'yaris' && d.me.x >= 150 && kal < 0) kal = n; if (kal > 0) { qq.gaz = false; kal--; } } }).fis; r['n' + n] = I.r3(f.sure - t0); r['gazsiz' + n] = f.gazsiz; }
    r.ok = r.n5 < .005 && r.n30 >= .10 && r.n30 <= .18; return r; });
  yap('R5', () => { const r = {}; let ok = true;
    for (const b of ['KUSURSUZ', 'DUZGUN']) for (const [ad, c, rv, idx] of [['A', A, R0, 0], ['B', B, R7, 7]]) { const s = {};
      for (const fps of [60, 30, 20]) { sabit(); s[fps] = I.kos(c(), idx, rv, b, { ciz: false, fps }).fis.sure; }
      r[b + ad] = s; ok = ok && Math.abs(s[30] - s[60]) <= .03 && Math.abs(s[20] - s[60]) <= .03; }
    r.ok = ok; return r; });
  yap('R6', () => { sabit(); sesSahte(); const r = {}; let d = bas(A());
    kadar(d, d => d.sari === 2); drgDurakla(); r.faz = d.faz; r.sari = d.sari; r.lamba = d.lamba; const t1 = d.t; kare(120); r.tDondu = d.t === t1; r.kisA = ses.kisA;
    drgDevam(); r.kisK = ses.kisK; const tR = d.t; d.gaz = true; kare(); const dt0 = d.t === tR; kadar(d, d => d.faz === 'yesil'); r.yesilSonra = I.r3(d.t - tR); r.dt0 = dt0;
    d.vitesBas = true; kadar(d, d => d.me.x >= 100); drgDurakla(); const s = [d.me.x, d.foe.x, d.t, d.me.time]; kare(120); r.donuk100 = d.me.x === s[0] && d.foe.x === s[1] && d.t === s[2] && d.me.time === s[3];
    // durakken: baska tus devam ettirmez; oyun tusu (VITES) devam ettirir ve yutulur; ilk kare dt 0
    T.tus('KeyQ'); r.qDurak = d.durak; const g0 = d.me.g; T.tus('Space'); T.tus('Space', false); r.spaceDevam = !d.durak; r.vitesYutuldu = d.vitesBas === false; kare(); r.vitesAtmadi = d.me.g === g0;
    drgDurakla(); const b = I.dugme ? null : document.querySelector('#drg .drg-cik'); T.isaret(b, 'pointerdown'); T.isaret(b, 'pointerup'); r.cik1Durak = d.durak; kare(30); T.isaret(b, 'pointerdown'); T.isaret(b, 'pointerup'); kare(2);
    r.bitti = drg === null; r.birakti = !!(I.iz.son && I.iz.son.fis && I.iz.son.fis.birakti); r.sus = ses.sus; sesGeri();
    r.ok = r.faz === 'sahne' && r.sari === 0 && r.tDondu && r.yesilSonra >= 2.1 && r.donuk100 && r.qDurak && r.spaceDevam && r.vitesAtmadi && r.cik1Durak && r.bitti && r.birakti && r.kisA >= 1 && r.kisK >= 1 && r.sus === 1; return r; });
  yap('R7', () => { const r = {};
    sabit(); r.bos = I.kos(A(), 0, R0, 'KUSURSUZ', { ciz: false }).bk;
    sabit(); let tut = false; r.gaz = I.kos(A(), 0, R0, 'KUSURSUZ', { ciz: false, kanca: (d) => { if (d.faz === 'bitis' && !tut) { tut = true; T.isaret(document.querySelector('#drg .drg-gaz'), 'pointerdown', undefined, undefined, 1); } }, yazici: (d, qq) => { if (d.faz !== 'bitis') I.yaz(d, qq); else { if (qq.vites) d.vitesBas = true; } } }).bk;
    window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1 }));
    sabit(); let b = 0; r.atla = I.kos(A(), 0, R0, 'KUSURSUZ', { ciz: false, kanca: d => { if (d.faz === 'bitis' && ++b === 10) d.atla = true; } }).bk;
    r.ok = Math.abs(r.bos - 108) <= 2 && Math.abs(r.gaz - 198) <= 2 && (r.atla === 30 || r.atla === 31); return r; });
  yap('R8', () => { const r = {}; sabit(); let d = bas(A()); const cik = () => { const b = document.querySelector('#drg .drg-cik'); T.isaret(b, 'pointerdown', undefined, undefined, 5); T.isaret(b, 'pointerup', undefined, undefined, 5); };
    kadar(d, d => d.me.x > 20, 6000, true); if (d.faz === 'yesil') {}
    // kalkis icin
    r.faz0 = d.faz; cik(); kare(130); r.hala = drg === d && d.faz === 'yaris';
    const c0 = I.iz.cagri; cik(); kare(40); cik(); kare(2); r.bitti = drg === null; r.cagri = I.iz.cagri - c0; const a = I.iz.arg; r.arg = [a[3], a[4], JSON.stringify(a[5])]; r.html = dragFisHtml(a[5], I.iz.son);
    d = bas(A()); kare(70); T.tus('Escape'); T.tus('Escape', false); kare(10); T.tus('Escape'); T.tus('Escape', false); kare(2); r.escSahne = drg === null && I.iz.arg[5].birakti === true;
    r.ok = r.hala && r.bitti && r.cagri === 1 && a[3] === false && a[4] === 0 && a[5].birakti === true && r.html === '' && r.escSahne; return r; });
  yap('R8b', () => { // R8 kalkmadan once yaris yolunu kur: botla kalk
    sabit(); const r = {}; let c = 0, n = 0; const k = I.kos(A(), 0, R0, 'DUZGUN', { ciz: false, kanca: (d) => { if (d.faz === 'yaris' && d.me.x > 30 && c === 0) { c = 1; const b = document.querySelector('#drg .drg-cik'); T.isaret(b, 'pointerdown', undefined, undefined, 5); T.isaret(b, 'pointerup', undefined, undefined, 5); } else if (c === 1 && ++n === 130) { r.hala = d.faz === 'yaris'; c = 2; const b = document.querySelector('#drg .drg-cik'); T.isaret(b, 'pointerdown', undefined, undefined, 5); T.isaret(b, 'pointerup', undefined, undefined, 5); } else if (c === 2 && ++n === 160) { const b = document.querySelector('#drg .drg-cik'); T.isaret(b, 'pointerdown', undefined, undefined, 5); T.isaret(b, 'pointerup', undefined, undefined, 5); c = 3; } } });
    r.cagri = k.cagri; r.fis = k.fis; r.win = k.arg[3]; r.sure = k.arg[4]; r.ok = r.hala && k.cagri === 1 && k.fis.birakti === true && k.arg[4] === 0 && k.arg[3] === false; return r; });
  yap('R9', () => { // arka arkaya: bitir-basla, birak-basla, dinleyiciler ve ses dugumleri
    const r = {}; sesSahte(); saySay = true; acik.clear(); const s0 = Object.assign({}, ses);
    sabit(); const a1 = I.kos(A(), 0, R0, 'DUZGUN', { ciz: false }); r.acik1 = [...acik.keys()];
    sabit(); let d = bas(A()); kare(70); d.birak = true; kare(); r.acik2 = [...acik.keys()];
    sabit(); const a3 = I.kos(A(), 0, R0, 'DUZGUN', { ciz: false }); r.acik3 = [...acik.keys()]; saySay = false;
    r.ayni = a1.fis.sure === a3.fis.sure; r.s = [a1.fis.sure, a3.fis.sure]; r.ses = { kur: ses.kur - s0.kur, sus: ses.sus - s0.sus }; sesGeri();
    r.drg = drg; r.katman = !!document.getElementById('drg');
    r.ok = !r.acik1.length && !r.acik2.length && !r.acik3.length && r.ayni && r.ses.kur === 3 && r.ses.sus === 3 && r.drg === null && !r.katman; return r; });
  yap('R10', () => { const r = {}, c = A(), rv = duelRival(c); sabit(); let wing = null; const k = I.kos(c, -1, rv, 'KUSURSUZ', { ciz: true, ayar: d => { wing = d.foe.look.spoiler; } });
    r.wing = wing; r.cagri = k.cagri; r.idx = k.arg[1]; r.sure = k.fis.sure; r.win = k.r.win; r.rv = k.r.rv.name; r.html = dragFisHtml(k.fis, k.r).length;
    r.ok = !wing && k.cagri === 1 && k.arg[1] === -1 && k.fis.sure > 0 && r.html > 100; return r; });
  yap('R11', () => { const r = {};
    sabit(); r.dog = I.kos(A(), 0, R0, 'DUZGUN', { ciz: false }).fis.sure;
    sabit(); let asagi = false; r.tus = I.kos(A(), 0, R0, 'DUZGUN', { ciz: false, yazici: (d, qq) => { if (qq.gaz !== asagi) { T.tus('ArrowUp', qq.gaz); asagi = qq.gaz; } if (qq.vites) { T.tus('Space'); T.tus('Space', false); } } }).fis.sure; if (asagi) T.tus('ArrowUp', false);
    sabit(); let ia = false; const db = k => document.querySelector('#drg .drg-' + k);
    r.isaret = I.kos(B(), 7, R7, 'DUZGUN', { ciz: false, yazici: (d, qq) => { if (qq.gaz !== ia) { T.isaret(db('gaz'), qq.gaz ? 'pointerdown' : 'pointerup', undefined, undefined, 1); ia = qq.gaz; } if (qq.vites) { T.isaret(db('vites'), 'pointerdown', undefined, undefined, 2); T.isaret(db('vites'), 'pointerup', undefined, undefined, 2); if (d.faz === 'yaris' && !d.gaz) r.gazDustu = true; } if (qq.nitro && db('nitro')) { T.isaret(db('nitro'), 'pointerdown', undefined, undefined, 3); T.isaret(db('nitro'), 'pointerup', undefined, undefined, 3); } } }).fis.sure;
    sabit(); r.isaretRef = I.kos(B(), 7, R7, 'DUZGUN', { ciz: false }).fis.sure;
    // birakma: leave / move birakmaz, up birakir; tekrar tusu yok sayilir
    sabit(); const d = bas(A()); const g = db('gaz'); T.isaret(g, 'pointerdown', undefined, undefined, 1); T.isaret(g, 'pointerleave', undefined, undefined, 1); T.isaret(g, 'pointermove', 5, 5, 1); T.isaret(g, 'pointerout', undefined, undefined, 1); r.leave = d.gaz; T.isaret(document.body, 'pointerup', 5, 5, 1); r.up = d.gaz;
    T.isaret(g, 'pointerdown', undefined, undefined, 1); kadar(d, d => d.faz === 'yesil', 6000, true); d.vitesBas = true; kare(); kadar(d, d => rpmOf(d.me) > .92 && d.vKilit <= 0, 3000, true); const g0 = d.me.g;
    document.body.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', repeat: true, bubbles: true, cancelable: true })); kare(); r.tekrar = d.me.g === g0; T.tus('Space', false);
    window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1 })); d.birak = true; kare();
    r.ok = Math.abs(r.tus - r.dog) <= .02 && Math.abs(r.isaret - r.isaretRef) <= .02 && !r.gazDustu && r.leave === true && r.up === false && r.tekrar; return r; });
  yap('R12', () => { const r = {}; const P = CanvasRenderingContext2D.prototype, say = { rad: 0, lin: 0, tuval: 0, golge: 0, filtre: 0 }; let ac = false;
    const r0 = P.createRadialGradient, l0 = P.createLinearGradient, ce = document.createElement, sb = Object.getOwnPropertyDescriptor(P, 'shadowBlur'), fl = Object.getOwnPropertyDescriptor(P, 'filter');
    P.createRadialGradient = function () { if (ac) say.rad++; return r0.apply(this, arguments); }; P.createLinearGradient = function () { if (ac) say.lin++; return l0.apply(this, arguments); };
    document.createElement = function (t) { if (ac && String(t).toLowerCase() === 'canvas') say.tuval++; return ce.apply(document, arguments); };
    Object.defineProperty(P, 'shadowBlur', { configurable: true, get: sb.get, set(v) { if (ac) say.golge++; sb.set.call(this, v); } }); Object.defineProperty(P, 'filter', { configurable: true, get: fl.get, set(v) { if (ac && v && v !== 'none') say.filtre++; fl.set.call(this, v); } });
    try { for (const [ad, c, rv, idx] of [['A', A, R0, 0], ['B', B, R7, 7]]) { sabit(); Object.keys(say).forEach(k => say[k] = 0); const k = I.kos(c(), idx, rv, 'KUSURSUZ', { ayar: d => { d.kaliteSabit = true; }, sonra: (d, n) => { if (n === 2) ac = true; } }); ac = false; r[ad] = Object.assign({ sure: k.fis.sure }, say); } }
    finally { P.createRadialGradient = r0; P.createLinearGradient = l0; delete document.createElement; Object.defineProperty(P, 'shadowBlur', sb); Object.defineProperty(P, 'filter', fl); }
    for (const kq of [1, 0]) { sabit(); r['kal' + kq] = I.kos(A(), 0, R0, 'KUSURSUZ', { ayar: d => { d.kalite = kq; d.kaliteSabit = true; } }).fis.sure; }
    sabit(); let dk = bas(A()); dk.kaliteSabit = true; kare(35, 33); r.sabit33 = dk.kalite; dk.birak = true; kare();
    sabit(); dk = bas(A()); dk.kaliteSabit = false; kare(35, 33); r.serbest33 = dk.kalite; r.cizMs = null; dk.birak = true; kare();
    r.ok = ['A', 'B'].every(a => !r[a].rad && !r[a].lin && !r[a].tuval && !r[a].golge && !r[a].filtre) && r.kal1 === r.A.sure && r.kal0 === r.A.sure && r.sabit33 === 2; return r; });
  yap('R13', () => { const r = {}; sabit(); const t0 = I.kos(A(), 0, R0, 'DUZGUN', { ciz: false }).fis.sure; let no = null, durak = 0, bl = null;
    sabit(); const k = I.kos(A(), 0, R0, 'DUZGUN', { kanca: (d, n) => { if (d.faz === 'yaris' && d.me.x > 50 && no === null) { no = d.dz.no; for (let i = 0; i < 50; i++) { window.dispatchEvent(new Event('yan')); window.dispatchEvent(new Event('resize')); } } if (d.durak) durak++; } });
    r.t0 = t0; r.t1 = k.fis.sure; r.layout = k.d.dz.no - no; r.durak = durak;
    sabit(); const d = bas(A()); kare(10); T.isaret(document.querySelector('#drg .drg-gaz'), 'pointerdown', undefined, undefined, 1); T.tus('ArrowUp'); kare(); const g1 = d.gaz; window.dispatchEvent(new Event('blur')); r.blurGaz = d.gaz; r.blurDurak = d.durak; r.basili = d.basili; kare(5); r.devam = d.t > 0 && !d.durak; T.tus('ArrowUp', false); window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1 })); d.birak = true; kare();
    r.ok = r.t0 === r.t1 && r.layout === 0 && durak === 0 && g1 === true && r.blurGaz === false && r.blurDurak === false && r.basili === 0; return r; });
  yap('GORUN', () => { // visibilitychange / pagehide duraklatir, yan duraklatmaz
    const r = {}; sabit(); const d = bas(A()); kadar(d, d => d.faz === 'yaris' || (d.faz === 'yesil' && (d.vitesBas = true, false)), 6000, true);
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); r.gizli = d.durak; delete document.hidden;
    drgDevam(); window.dispatchEvent(new Event('pagehide')); r.pagehide = d.durak; drgDevam(); d.birak = true; kare(); r.ok = r.gizli && r.pagehide; return r; });
  I.rastgele(); out.kaldi = kal; out.drg = drg; T.bitir(out);
})().catch(e => T.bitir({ hata: String(e && e.stack || e) }));
