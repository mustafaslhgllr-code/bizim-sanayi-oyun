// i2-tel: inceleme (telefon / girdi / yaşam döngüsü merceği). Oyun dosyası DEĞİL. -Telefon ya da -Dik ile koş.
// -Ek "kis=geo,girdi,cik,durak,boyut,ses,ikili" (varsayılan hepsi)
(async () => {
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/model3d/cikti/drag/c-ortak.js?' + Date.now(); s.onload = ok; s.onerror = () => no(new Error('c-ortak yüklenemedi')); document.body.appendChild(s); });
  const C = CDRG, Q = T.q, out = {}, kis = (Q.get('kis') || 'geo,girdi,cik,durak,boyut,ses,ikili').split(','); T.rafDurdur();
  const r1 = n => Math.round(n * 10) / 10, J = JSON.stringify;
  const B = () => C.B(), A = () => C.A(), R0 = RIVALS[0], R7 = RIVALS[7];
  const dug = k => document.querySelector('#drg .drg-' + k), yuz = k => dug(k) && dug(k).querySelector('i');
  const rect = el => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: r1(r.left), y: r1(r.top), w: r1(r.width), h: r1(r.height) }; };
  const kes = (a, b) => a && b && a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const yanMod = typeof yanMi === 'function' && yanMi();
  // oyun noktası -> gerçek ekran noktası (yan.js: oyun = [ys, Wgercek - xs])
  const ekran = (gx, gy) => yanMod ? [document.documentElement.clientWidth - gy, gx] : [gx, gy];
  const vurus = (gx, gy) => { const [x, y] = ekran(gx, gy), e = document.elementFromPoint(x, y); if (!e) return 'yok'; const b = e.closest && e.closest('button'); return b ? b.dataset.k : e.tagName.toLowerCase(); };
  // gerçek isabet: dokunuşu o noktadaki öğeye gönder (yan.js'in koordinat çevirisi gibi)
  const dokun = (gx, gy, tip, id) => { const [x, y] = ekran(gx, gy), e = document.elementFromPoint(x, y); if (!e) return null; e.dispatchEvent(new PointerEvent(tip, { bubbles: true, cancelable: true, pointerId: id, pointerType: 'touch', isPrimary: id === 1, buttons: /up|cancel/.test(tip) ? 0 : 1, clientX: x, clientY: y })); return e; };
  const kare = (n = 1) => T.kare(dragKare, n);
  const kadar = (d, f, enCok = 2000) => { let n = 0; while (drg === d && !f(d) && n++ < enCok) { kare(); } return n; };
  const sur = d => { // DUZGUN benzeri basit sürüş: gaz, yeşilde vites, yarışta .9'da vites
    if (d.faz === 'yesil' && !d.me.go) d.vitesBas = true; if (d.faz === 'yaris' && d.me.g < 4 && d.vKilit <= 0 && rpmOf(d.me) >= .9) d.vitesBas = true; };
  const bitir = () => { if (drg) { drg.birak = true; kare(); } };

  /* ---- 1. GEOMETRİ: düğmeler tasarım tablosundaki yerde mi, güvenli alanda mı, gösterge ve arabayla çakışıyor mu, isabet doğru öğeye mi ---- */
  if (kis.includes('geo')) {
    const o = out.geo = {};
    const olc = (etiket, pay) => {
      const ds = document.documentElement.style; if (pay) { ['sl', 'sr', 'st', 'sb'].forEach((a, i) => ds.setProperty('--' + a, pay[i] + 'px')); }
      const d = C.basla(B(), 7, R7, { ayar: d => { d.kaliteSabit = true; } }); d.gaz = true; kare(70); // sahne -> ışık
      const z = d.dz, p = z.pay, k = z.k, W = z.W, H = z.H, r = {};
      ['gaz', 'vites', 'nitro', 'cik'].forEach(a => { r[a] = rect(dug(a)); r[a + 'Yuz'] = rect(yuz(a)); });
      // tasarım: 812x375'te yüzler ve alanlar (k ve paylarla)
      const bek = { gazYuz: { x: W - 20 - p.sr - 128 * k, y: H - 16 - p.sb - 136 * k, w: 128 * k, h: 136 * k }, vitesYuz: { x: 20 + p.sl, y: H - 16 - p.sb - 82 * k, w: 136 * k, h: 82 * k },
        nitroYuz: { x: 20 + p.sl + 152 * k, y: H - 16 - p.sb - 76 * k, w: 92 * k, h: 76 * k }, cikYuz: { x: W - 56 - p.sr, y: 10 + p.st, w: 44, h: 44 } };
      const sap = {}; for (const [a, b] of Object.entries(bek)) { const g = r[a]; if (!g) { sap[a] = 'yok'; continue; } const m = Math.max(Math.abs(g.x - b.x), Math.abs(g.y - b.y), Math.abs(g.w - b.w), Math.abs(g.h - b.h)); if (m > 1.5) sap[a] = { olan: g, bek: { x: r1(b.x), y: r1(b.y), w: r1(b.w), h: r1(b.h) } }; }
      // güvenli alan: yüzler paylardan içeride mi
      const guv = []; for (const a of ['gazYuz', 'vitesYuz', 'nitroYuz', 'cikYuz']) { const g = r[a]; if (g && (g.x < p.sl - .5 || g.y < p.st - .5 || g.x + g.w > W - p.sr + .5 || g.y + g.h > H - p.sb + .5)) guv.push(a); }
      // gösterge kutuları
      const hud = { kadran: { x: z.cx - z.RB, y: z.cy - z.RB, w: 2 * z.RB, h: 2 * z.RB }, nos: z.nos, serit: { x: z.bx - 14 * z.s, y: z.by - 4 * z.s, w: z.bw + 28 * z.s, h: 38 * z.s },
        cipSol: { x: z.bx - 114 * z.s, y: z.by - 4 * z.s, w: 78 * z.s, h: 38 * z.s }, cipSag: { x: z.bx + z.bw + 22 * z.s, y: z.by - 4 * z.s, w: 78 * z.s, h: 38 * z.s } };
      // oyuncunun arabası (kalkıştan önce, uzaklaşma 1): burun ax'ta, boyu frontX-rearX, yüksekliği gövdenin en yükseği
      const m = MODELS[d.car.m], P = z.P, ust = Math.max(...m.body.map(q => q[1])), nb = W * d.gz.ax + d.gz.kacis * z.ppm, araba = { x: nb - (frontX(m) - rearX(m)) * P, y: z.Yn - ust * P, w: (frontX(m) - rearX(m)) * P, h: ust * P };
      const cak = []; for (const a of ['gazYuz', 'vitesYuz', 'nitroYuz', 'cikYuz']) { for (const [h, b] of Object.entries(Object.assign({}, hud, { araba }))) if (kes(r[a], b)) cak.push(a + '~' + h); }
      // isabet: yüzün ortası ve alanın kenara yakın köşesi doğru düğmeye mi düşüyor (tuval üstte değil mi)
      const isabet = {}; for (const a of ['gaz', 'vites', 'nitro', 'cik']) { const g = r[a + 'Yuz']; if (!g) continue; isabet[a] = vurus(g.x + g.w / 2, g.y + g.h / 2); }
      isabet.vitesKose = vurus(3 + p.sl * 0, H - 3); isabet.gazKose = vurus(W - 3, H - 3); isabet.orta = vurus(W / 2, H / 2);
      const boy = {}; for (const a of ['gaz', 'vites', 'nitro', 'cik']) if (r[a + 'Yuz']) boy[a] = Math.min(r[a + 'Yuz'].w, r[a + 'Yuz'].h);
      o[etiket] = { W, H, k: +k.toFixed(3), pay: p, sapma: sap, guvenliDisi: guv, cakisma: cak, isabet, enKisaKenar: boy, araba: { x: r1(araba.x), y: r1(araba.y), w: r1(araba.w), h: r1(araba.h) },
        kadran: { x: r1(hud.kadran.x), y: r1(hud.kadran.y), w: r1(hud.kadran.w) } };
      bitir(); if (pay) ['sl', 'sr', 'st', 'sb'].forEach(a => ds.removeProperty('--' + a));
    };
    olc('duz');
    olc('centik', yanMod ? [47, 34, 0, 21] : [47, 47, 0, 21]);
    // ölçü: farklı telefonlar (çerçeve boyu değişir)
    const fr = parent.document.querySelector('iframe'), w0 = fr.style.width, h0 = fr.style.height;
    for (const [w, h] of yanMod ? [[375, 667], [430, 932]] : [[667, 375], [932, 430]]) { fr.style.width = w + 'px'; fr.style.height = h + 'px'; void fr.offsetWidth; await T.bekle(80); dispatchEvent(new Event('resize')); await T.bekle(20); olc(w + 'x' + h); }
    fr.style.width = w0; fr.style.height = h0; void fr.offsetWidth; await T.bekle(80); dispatchEvent(new Event('resize')); await T.bekle(20);
    // seçilebilir / kaydırılabilir mi
    { const d = C.basla(B(), 7, R7); kare(2); const cs = getComputedStyle(d.el), bc = getComputedStyle(dug('gaz'));
      const se = document.scrollingElement; se.scrollTop = 200; window.scrollTo(0, 300); const kay = { scrollY: scrollY, scrollTop: se.scrollTop, elScroll: d.el.scrollHeight - d.el.clientHeight };
      o.secim = { userSelect: cs.userSelect || cs.webkitUserSelect, touchAction: cs.touchAction, dugmeTouch: bc.touchAction, callout: cs.webkitTouchCallout, kay };
      // context menu engelli mi
      const cm = new MouseEvent('contextmenu', { bubbles: true, cancelable: true }); dug('gaz').dispatchEvent(cm); o.secim.contextmenuEngel = cm.defaultPrevented;
      bitir(); }
  }

  /* ---- 2. GİRDİ: GAZ kayınca bırakmıyor mu, iki-üç parmak, pointerdown'da anında tepki, yüzün basılı görünümü, gerçek isabetle dokunuş ---- */
  if (kis.includes('girdi')) {
    const o = out.girdi = {};
    const d = C.basla(B(), 7, R7, { ayar: d => { d.kaliteSabit = true; } });
    const g = rect(yuz('gaz')), v = rect(yuz('vites')), n = rect(yuz('nitro'));
    // GAZ: gerçek isabetle yüzün ortasına parmak 1
    const hedef = dokun(g.x + g.w / 2, g.y + g.h / 2, 'pointerdown', 1); o.gazInis = { hedef: hedef && (hedef.closest('button') || hedef).className, gaz: d.gaz, basili: d.basili };
    // parmak kayıyor: düğmeden çıkış olayları ve ekranın öbür ucunda hareket
    for (const t of ['pointermove', 'pointerout', 'pointerleave']) dug('gaz').dispatchEvent(new PointerEvent(t, { bubbles: t !== 'pointerleave', pointerId: 1, pointerType: 'touch', clientX: 10, clientY: 10, buttons: 1 }));
    dokun(100, 100, 'pointermove', 1); kare(3); o.kaydi = { gaz: d.gaz, sinif: dug('gaz').className };
    // sahne -> ışık -> yeşil, GAZ basılı. VİTES parmak 2 ile (gerçek isabet), anında
    kadar(d, d => d.faz === 'yesil'); const vh = dokun(v.x + v.w / 2, v.y + v.h / 2, 'pointerdown', 2); o.vitesAnında = { hedef: vh && (vh.closest('button') || vh).className, vitesBas: d.vitesBas, gaz: d.gaz, onSinif: dug('vites').classList.contains('on') };
    dokun(v.x + v.w / 2, v.y + v.h / 2, 'pointerup', 2); o.vitesBirak = { onSinif: dug('vites').classList.contains('on'), gaz: d.gaz }; kare(); o.kalkti = { go: d.me.go, faz: d.faz };
    // alanın köşesine (yüzün dışına) dokunuş da VİTES sayılır mı
    kare(30); const kose = dokun(4, d.dz.H - 4, 'pointerdown', 5); o.vitesKose = { hedef: kose && (kose.closest('button') || kose).className, vitesBas: d.vitesBas }; dokun(4, d.dz.H - 4, 'pointerup', 5); d.vitesBas = false;
    // 2. vitese kadar sür; NİTRO parmak 3, GAZ hâlâ parmak 1
    kadar(d, d => { sur(d); return d.me.g >= 1 && d.vKilit <= 0; }); const nh = dokun(n.x + n.w / 2, n.y + n.h / 2, 'pointerdown', 3); o.nitroAnında = { hedef: nh && (nh.closest('button') || nh).className, nitroBas: d.nitroBas };
    kare(); dokun(n.x + n.w / 2, n.y + n.h / 2, 'pointerup', 3); o.nitro = { nitro: d.nitro, gaz: d.gaz, basili: d.basili };
    // ikinci parmak GAZ'da (4); biri kalkınca gaz sürer
    dokun(g.x + 10, g.y + 10, 'pointerdown', 4); dokun(g.x + 10, g.y + 10, 'pointerup', 4); o.ikiGaz = { gaz: d.gaz, basili: d.basili };
    // parmak 1 başka yerde kalkar (yakalama yoksa pencereden duyulur)
    document.body.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 1, pointerType: 'touch', clientX: 400, clientY: 50 })); o.gazBirak = { gaz: d.gaz, basili: d.basili };
    kare(); o.gazSinif = dug('gaz').className;
    // pointercancel da bırakır
    dokun(g.x + 20, g.y + 20, 'pointerdown', 6); kare(); const once = d.gaz; document.body.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId: 6, pointerType: 'touch' })); o.cancel = { once, sonra: d.gaz };
    // ekranın boş yerine basılı tutulan parmak: bitişte uzatmayı tetikler mi (basili) — kayıt
    bitir();
  }

  /* ---- 3. ✕ her evrede: bir basış kurar, ikinci basış bırakır; bitişte bir basış atlar; ✕ diğer hiçbir durumu değiştirmez ---- */
  if (kis.includes('cik')) {
    const o = out.cik = {};
    const evre = { giris: d => d.faz === 'giris', sahne: d => d.faz === 'sahne', isik: d => d.faz === 'isik' && d.sari === 2, yesil: d => d.faz === 'yesil', yaris: d => d.faz === 'yaris' && d.me.x > 50, bitis: d => d.faz === 'bitis' && d.bT > .2, durak: d => d.faz === 'yaris' && d.me.x > 80 };
    for (const [ad, f] of Object.entries(evre)) {
      const d = C.basla(A(), 0, R0, { ayar: d => { d.kaliteSabit = true; } }); const n0 = C.iz.cagri;
      const surme = ad === 'yesil' ? d => { d.gaz = true; } : d => { d.gaz = d.faz !== 'bitis'; sur(d); };
      if (ad !== 'giris') kadar(d, d => { surme(d); return f(d); }, 3000);
      if (ad === 'durak') drgDurakla();
      const once = { faz: d.faz, sari: d.sari, hatali: d.hatali, x: +d.me.x.toFixed(2), durak: d.durak };
      if (drg !== d) { o[ad] = { erkenBitti: once, fis: C.iz.arg && C.iz.arg[5] }; continue; }
      const cik = rect(yuz('cik')); const h = dokun(cik.x + cik.w / 2, cik.y + cik.h / 2, 'pointerdown', 9); dokun(cik.x + cik.w / 2, cik.y + cik.h / 2, 'pointerup', 9);
      const r = { hedef: h && (h.closest('button') || h).dataset.k, once };
      if (ad === 'bitis') { const k0 = kadar(d, () => false, 200); r.bitti = drg !== d; r.kareSonra = k0; r.birakti = C.iz.arg && C.iz.arg[5] && C.iz.arg[5].birakti; o[ad] = r; continue; }
      if (ad === 'yesil') d.gaz = true;
      kare(); r.bir = { faz: d.faz, sari: d.sari, hatali: d.hatali, durak: d.durak, cikT: +d.cikT.toFixed(2), kurSinif: dug('cik') && dug('cik').classList.contains('kur'), acik: drg === d };
      kare(20); r.yirmiSonra = { acik: drg === d, faz: d.faz, durak: d.durak, cagri: C.iz.cagri - n0, fis: drg === d ? null : C.iz.arg && C.iz.arg[5] }; if (drg !== d) { o[ad] = r; continue; } const cik2 = rect(yuz('cik')); dokun(cik2.x + cik2.w / 2, cik2.y + cik2.h / 2, 'pointerdown', 9); dokun(cik2.x + cik2.w / 2, cik2.y + cik2.h / 2, 'pointerup', 9); kare();
      r.iki = { bitti: drg !== d, cagri: C.iz.cagri - n0, win: C.iz.arg && C.iz.arg[3], sure: C.iz.arg && C.iz.arg[4], birakti: C.iz.arg && C.iz.arg[5] && C.iz.arg[5].birakti, html: C.iz.arg && dragFisHtml(C.iz.arg[5], {}) };
      o[ad] = r; bitir();
    }
    // tek basış sonra 2,1 sn: bırakmaz, yeniden kurar
    { const d = C.basla(A(), 0, R0); kadar(d, d => { d.gaz = true; sur(d); return d.faz === 'yaris' && d.me.x > 30; }); T.tus('Escape'); T.tus('Escape', false); kadar(d, () => false, 130); const ac = drg === d; T.tus('Escape'); T.tus('Escape', false); kare(); o.escAra = { birinciSonra130Kare: ac, ikinciSonra: drg === d, cikT: d.cikT.toFixed(2) }; bitir(); }
  }

  /* ---- 4. DURAKLAMA: görünmezlik ve pagehide duraklatır; yan, resize, blur duraklatmaz; dönüşte dokunuşla devam; ses kapalı ---- */
  if (kis.includes('durak')) {
    const o = out.durak = {};
    const gizle = v => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => v ? 'hidden' : 'visible' }); document.dispatchEvent(new Event('visibilitychange')); };
    // ışıkta sari 2: gizlenince sahneye döner
    let d = C.basla(A(), 0, R0, { ayar: d => { d.kaliteSabit = true; } }); const g = rect(yuz('gaz'));
    dokun(g.x + 30, g.y + 30, 'pointerdown', 1); kadar(d, d => d.faz === 'isik' && d.sari === 2);
    gizle(true); o.gizli = { durak: d.durak, faz: d.faz, sari: d.sari, gaz: d.gaz, basili: d.basili }; const t0 = d.t; kare(120); o.gizli.tDondu = d.t === t0;
    gizle(false); kare(5); o.gorunur = { durak: d.durak };
    // GAZ parmağı ekranda kalmış olabilir (pointerup gelmedi): yeni dokunuş canvas'a -> devam ve yutulur
    const tv = dokun(d.dz.W / 2, d.dz.H / 2, 'pointerdown', 7); o.tuvalDokun = { hedef: tv && tv.tagName, durak: d.durak, gaz: d.gaz, faz: d.faz }; dokun(d.dz.W / 2, d.dz.H / 2, 'pointerup', 7);
    // eski parmak 1'in pointerup'ı sonradan gelirse sorun çıkmasın
    document.body.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 1, pointerType: 'touch' })); o.eskiParmak = { basili: d.basili, gaz: d.gaz };
    dokun(g.x + 30, g.y + 30, 'pointerdown', 1); kadar(d, d => { sur(d); return d.faz === 'yaris' && d.me.x > 60; }); dispatchEvent(new Event('pagehide')); const x0 = d.me.x, fx0 = d.foe.x, tt = d.t, gs = d.gazsiz; kare(90);
    o.pagehide = { durak: d.durak, xDondu: d.me.x === x0, foeDondu: d.foe.x === fx0, tDondu: d.t === tt, gaz: d.gaz };
    // duraklamışken VİTES'e basmak: devam eder, vites atmaz
    const v = rect(yuz('vites')), g0 = d.me.g, vl = d.vites.length; dokun(v.x + 20, v.y + 20, 'pointerdown', 2); dokun(v.x + 20, v.y + 20, 'pointerup', 2); kare(3);
    o.vitesIleDevam = { durak: d.durak, vitesDegisti: d.me.g !== g0 || d.vites.length !== vl, gaz: d.gaz, gazsizArtti: +(d.gazsiz - gs).toFixed(3) };
    dokun(g.x + 30, g.y + 30, 'pointerdown', 1); kare(3); o.gazGeri = d.gaz;
    // yan / resize / blur
    for (let i = 0; i < 5; i++) { dispatchEvent(new Event('yan')); dispatchEvent(new Event('resize')); kare(); }
    o.yanResize = { durak: d.durak, gaz: d.gaz };
    dispatchEvent(new Event('blur')); o.blur = { durak: d.durak, gaz: d.gaz, basili: d.basili }; kare(10); o.blurSonra = { gaz: d.gaz, x: d.me.x > x0 };
    // blur sonrası parmak hâlâ GAZ'da: yeni dokunuş gerekir; pointerup gelince sayaç negatif olmasın
    document.body.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 1, pointerType: 'touch' })); o.blurSonraUp = { basili: d.basili };
    bitir();
    // bitişte duraklama: bitiş durmaz
    d = C.basla(A(), 0, R0); kadar(d, d => { d.gaz = d.faz !== 'bitis'; sur(d); return d.faz === 'bitis'; }, 3000); gizle(true); const b0 = d.bT; kare(10); o.bitisDurmaz = { durak: d.durak, bTArtti: d.bT > b0 }; gizle(false); kadar(d, () => false, 300); o.bitisBitti = drg === null;
  }

  /* ---- 5. BOYUT: yarışın ortasında çerçeve boyu değişir (döndürme dahil) ---- */
  if (kis.includes('boyut')) {
    const o = out.yenidenBoyut = {};
    const fr = parent.document.querySelector('iframe'), w0 = fr.style.width, h0 = fr.style.height;
    const d = C.basla(B(), 7, R7, { ayar: d => { d.kaliteSabit = true; } });
    kadar(d, d => { d.gaz = true; sur(d); return d.faz === 'yaris' && d.me.x > 40; });
    const adim = [];
    const dene = async (w, h) => { fr.style.width = w + 'px'; fr.style.height = h + 'px'; void fr.offsetWidth; await T.bekle(40); dispatchEvent(new Event('resize')); await T.bekle(420); const no = d.dz.no; d.gaz = true; sur(d); kare(); sur(d); kare(2);
      const g = rect(yuz('gaz')), c = rect(yuz('cik'));
      adim.push({ cerceve: w + 'x' + h, yan: typeof yanMi === 'function' && yanMi(), oyun: innerWidth + 'x' + innerHeight, dz: d.dz.W + 'x' + d.dz.H, yeniDuzen: d.dz.no - no, tuval: d.cv.width + 'x' + d.cv.height, k: d.dz.k.toFixed(3), durak: d.durak, faz: d.faz,
        gazYuz: g, cikYuz: c, gazEkranIcinde: g && g.x + g.w <= innerWidth + .5 && g.y + g.h <= innerHeight + .5, cikIcinde: c && c.x + c.w <= innerWidth + .5 }); };
    const liste = (yanMod ? [[812, 375], [375, 812], [390, 844]] : [[667, 375], [375, 812], [812, 375]]).slice(0, +(Q.get('dur') || 3));
    for (const [w, h] of liste) { try { await dene(w, h); } catch (e) { adim.push({ hata: String(e && e.stack || e) }); } }
    o.adim = adim; if (Q.get('erken')) { fr.style.width = w0; fr.style.height = h0; T.bitir(out); return; } kadar(d, d => { d.gaz = d.faz !== 'bitis'; sur(d); return false; }, 3000); o.bitti = drg === null && C.iz.arg && C.iz.arg[5] && C.iz.arg[5].sure;
    fr.style.width = w0; fr.style.height = h0; void fr.offsetWidth; await T.bekle(80); dispatchEvent(new Event('resize'));
  }

  /* ---- 6. SES: S.sound kapalı; AudioContext yok (ac = null) ---- */
  if (kis.includes('ses')) {
    const o = out.ses = {}; const h0 = (window.__hata || []).length;
    const kos = (ad) => { const k = C.kos(B(), 7, R7, C.KB.DUZGUN, { girdi: 'isaret', ayar: d => { d.kaliteSabit = true; } }); o[ad] = { sure: k.fis && k.fis.sure, temiz: k.temiz, cagri: k.cagri, ses: !!k.d.ses }; };
    const s0 = S.sound; S.sound = false; kos('sesKapali'); S.sound = s0;
    const AC = window.AudioContext, WAC = window.webkitAudioContext, ac0 = ac; ac = null; window.AudioContext = undefined; window.webkitAudioContext = undefined; S.sound = true;
    kos('acYok'); o.acYokSonra = { ac: ac === null };
    // yarış sırasında duraklat / devam (kis çağrısı) ac yokken
    { const d = C.basla(B(), 7, R7); kadar(d, d => { d.gaz = true; sur(d); return d.faz === 'yaris'; }); drgDurakla(); drgDevam(); kare(5); bitir(); }
    window.AudioContext = AC; window.webkitAudioContext = WAC; ac = ac0; S.sound = s0;
    // yarışın ortasında ses kapatılıp açılır
    { const d = C.basla(B(), 7, R7); kadar(d, d => { d.gaz = true; sur(d); return d.faz === 'yaris'; }); S.sound = false; kare(30); S.sound = true; kare(30); o.ortadaKapat = { ses: !!d.ses, acik: drg === d }; bitir(); S.sound = s0; }
    o.yeniHata = (window.__hata || []).slice(h0);
  }

  /* ---- 7. ARKA ARKAYA İKİ YARIŞ: dinleyici sızıntısı, katman yeniden kullanımı, tuşlar yarıştan sonra serbest ---- */
  if (kis.includes('ikili')) {
    const o = out.ikili = {};
    const say = new Map(), ekle0 = EventTarget.prototype.addEventListener, sil0 = EventTarget.prototype.removeEventListener;
    EventTarget.prototype.addEventListener = function (t, f, op) { if (this === window || this === document || (this.id === 'drg')) say.set(t, (say.get(t) || 0) + 1); return ekle0.call(this, t, f, op); };
    EventTarget.prototype.removeEventListener = function (t, f, op) { if (this === window || this === document || (this.id === 'drg')) say.set(t, (say.get(t) || 0) - 1); return sil0.call(this, t, f, op); };
    const k1 = C.kos(B(), 7, R7, C.KB.DUZGUN, { girdi: 'isaret' }); const kat1 = DRG_KAT;
    const k2 = C.kos(B(), 7, R7, C.KB.DUZGUN, { girdi: 'isaret' }); const kat2 = DRG_KAT;
    EventTarget.prototype.addEventListener = ekle0; EventTarget.prototype.removeEventListener = sil0;
    o.sonuc = [k1.fis && k1.fis.sure, k2.fis && k2.fis.sure]; o.temiz = [k1.temiz, k2.temiz]; o.cagri = [k1.cagri, k2.cagri]; o.katmanAyni = kat1 === kat2;
    o.dinleyiciNet = Object.fromEntries([...say].filter(([, v]) => v !== 0));
    // yarıştan sonra bir tuş: oyun yutuyor mu
    let duydu = 0; const f = () => duydu++; addEventListener('keydown', f); T.tus('Space'); T.tus('ArrowUp'); removeEventListener('keydown', f); o.tusSerbest = duydu;
    // sonuç paneli açık mı, yüksekliği
    const p = document.querySelector('#panel, .panel, .modal'); o.panel = p ? { sinif: p.className, h: Math.round(p.getBoundingClientRect().height), sh: p.scrollHeight, ch: p.clientHeight } : null;
  }

  T.bitir(Object.assign(out, { yanMod, ekranBoyu: innerWidth + 'x' + innerHeight, drg: drg === null ? 'null' : 'DOLU' }));
})().catch(e => T.bitir({ hata: String(e && e.stack || e) }));
