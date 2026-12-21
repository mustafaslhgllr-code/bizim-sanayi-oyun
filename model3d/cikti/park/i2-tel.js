// i2-tel.js — PARK inceleme (telefon, girdi sağlamlığı, yaşam döngüsü). Oyun dosyalarına dokunmaz.
//   oyun-test.ps1 -Senaryo /model3d/cikti/park/i2-tel.js -Ad park-i2-tel -Telefon -Butce 60000 -Ek "sure=50000"
//   ... -Dik ;  -Ek "centik=1" : iPhone çentik payları (--sl/--sr 47, --sb 21) ;  -Ek "ekran=1s|2s|3s|1k" : o anda oyunu açık bırakır (ekran resmi)
(async () => {
  const sat = [], not = {}; let kalan = 0;
  const yuv = v => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v);
  const bak = (ad, deger, beklenen, tol = .02) => { const ok = typeof beklenen === 'number' ? typeof deger === 'number' && Math.abs(deger - beklenen) <= tol : deger === beklenen; if (!ok) kalan++; sat.push(`${ok ? 'GEÇTİ' : 'KALDI'} ${ad}: ${yuv(deger)} (beklenen ${beklenen})`); };
  const bilgi = (ad, v) => sat.push(`BİLGİ ${ad}: ${typeof v === 'object' ? JSON.stringify(v) : yuv(v)}`);
  try {
    T.rafDurdur();
    const centik = T.q.get('centik') === '1', ekran = T.q.get('ekran') || '';
    if (centik) { const s = document.documentElement.style; s.setProperty('--sl', '47px'); s.setProperty('--sr', '47px'); s.setProperty('--st', '0px'); s.setProperty('--sb', '21px'); }
    // sayaçlar: ses ve turSonuc
    const say = { tone: 0, gurultu: 0, sfx: 0, eng0: 0, engK: 0, tur: [] };
    const t0 = tone, g0 = gurultu, s0 = sfx, e0 = engineSound, ts0 = turSonuc;
    tone = (...a) => { say.tone++; return t0(...a); }; gurultu = (...a) => { say.gurultu++; return g0(...a); }; sfx = (...a) => { say.sfx++; return s0(...a); };
    engineSound = k => { if (k) say.engK++; else say.eng0++; return e0(k); };
    turSonuc = (...a) => { say.tur.push([a[4], a[5].join('+'), !!(a[6] && a[6].ozet), prk === null]); return ts0(...a); };
    const yan = typeof yanMi === 'function' && yanMi(), GW = document.documentElement.clientWidth;
    let d, el, R;
    const bas = (idx = 1) => { parkBaslat(idx, PARKCI[idx], T.araba('broadway')); d = prk; el = d.el; R = el.getBoundingClientRect(); };
    const dokun = (tip, gx, gy, id, hedef) => { const x = R.left + gx, y = R.top + gy; hedef = hedef || d.cv; if (yan) T.isaret(hedef, tip, GW - y, x, id); else T.isaret(hedef, tip, x, y, id); };
    const kutu = sel => { const r = el.querySelector(sel).getBoundingClientRect(); return { x: Math.round(r.left - R.left), y: Math.round(r.top - R.top), w: Math.round(r.width), h: Math.round(r.height) }; };
    const ideal = (geri = 0) => { const h = d.B.hedef, s = d.sek; Object.assign(d, { x: h.x - s.cx * Math.cos(h.th) + geri * Math.cos(h.th), y: h.y - s.cx * Math.sin(h.th) + geri * Math.sin(h.th), th: h.th, v: 0 }); };
    // arabanın ekran kutusu (kameranın şimdiki değeriyle, sarsıntısız)
    const ekranKutu = () => { const K = d.kam, s = K.s, B = d.B, sk = d.sek, co = Math.cos(d.th), si = Math.sin(d.th); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const [u, v] of [[sk.x0, -sk.hw], [sk.x1, -sk.hw], [sk.x1, sk.hw], [sk.x0, sk.hw]]) { const X = K.cx + (d.x + co * u - si * v - B.kam.x) * s, Y = K.cy + (d.y + si * u + co * v - B.kam.y) * s; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
      return { x0: Math.round(x0), y0: Math.round(y0), x1: Math.round(x1), y1: Math.round(y1) }; };
    const kesisir = (a, b) => a.x0 < b.x + b.w && a.x1 > b.x && a.y0 < b.y + b.h && a.y1 > b.y;
    const dok = matchMedia('(hover: none), (pointer: coarse)').matches;

    /* ---------- 1) düzen: düğmeler ekranda, çentik payının içinde, yeterince büyük; araba ve hedef pedlerin altında kalmıyor ---------- */
    bas(1); T.kare(parkKare, 80);
    const W = R.width, H = R.height; not.ekran = `${W}x${H}`; not.yan = yan; not.dok = dok; not.pay = d.dz.pay;
    const K = {}; for (const [ad, sel] of [['tek', '.prk-tek'], ['vit', '.prk-vit'], ['gaz', '.prk-gaz'], ['fren', '.prk-fren'], ['el', '.prk-el'], ['cik', '.prk-cik']]) K[ad] = kutu(sel); not.kutu = K;
    const p = d.dz.pay;
    if (dok) for (const ad of ['tek', 'vit', 'gaz', 'fren', 'el', 'cik']) { const k = K[ad]; bak(`${ad} güvenli alanda`, k.x >= p.sl && k.y >= p.st && k.x + k.w <= W - p.sr && k.y + k.h <= H - p.sb, true); bak(`${ad} en az 44 px`, Math.min(k.w, k.h) >= 44, true); }
    for (const s of ['.prk-tek', '.prk-vit', '.prk-gaz', '.prk-fren', '.prk-el']) bak(`${s} ${dok ? 'dokunmatikte görünür' : "PC'de gizli"}`, getComputedStyle(el.querySelector(s)).display === 'none', !dok);
    if (dok) for (const ad of ['tek', 'vit', 'gaz', 'fren']) bak(`düzen kutusu = DOM kutusu (${ad})`, `${Math.round(d.dz[ad].x)},${Math.round(d.dz[ad].y)}`, `${K[ad].x},${K[ad].y}`);
    if (dok) bak('düzen kutusu = DOM kutusu (el)', `${Math.round(d.dz.elk.x)},${Math.round(d.dz.elk.y)}`, `${K.el.x},${K.el.y}`);
    const cs = getComputedStyle(el); bak('#prk touch-action', cs.touchAction, 'none'); bak('#prk user-select', cs.userSelect || cs.webkitUserSelect, 'none');
    bak('#prk tam ekran', `${Math.round(R.width)}x${Math.round(R.height)}`, `${innerWidth}x${innerHeight}`);
    // her bölümde: başlangıç, cebin 3 m ve 1,6 m önü, ideal poz; araba (ve ideal pozda hedef kutu) simit, vites, pedallar ya da EL FRENİ ile kesişiyor mu (kamera oturduktan sonra)
    const hedefKutu = () => { const Kk = d.kam, s = Kk.s, B = d.B, h = B.hedef, co = Math.cos(h.th), si = Math.sin(h.th); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const [u, v] of [[-h.hl, -h.hw], [h.hl, -h.hw], [h.hl, h.hw], [-h.hl, h.hw]]) { const X = Kk.cx + (h.x + co * u - si * v - B.kam.x) * s, Y = Kk.cy + (h.y + si * u + co * v - B.kam.y) * s; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
      return { x0: Math.round(x0), y0: Math.round(y0), x1: Math.round(x1), y1: Math.round(y1) }; };
    const KUM = ['tek', 'vit', 'gaz', 'fren', 'el'];
    const ust = [];
    for (let no = 1; no <= 3; no++) {
      if (no > 1) { prkKur(d, no); T.kare(parkKare, 80); }
      for (const [ad, g] of [['bas', null], ['3m', 3], ['1.6m', 1.6], ['ideal', 0]]) {
        if (g === null) Object.assign(d, { x: d.B.bas.x, y: d.B.bas.y, th: d.B.bas.th, v: 0 }); else ideal(g);
        for (let i = 0; i < 150; i++) parkAdim(1 / 60); // kamera otursun (çizimsiz)
        const k = ekranKutu(); const ort = []; if (dok) for (const b of KUM) if (kesisir(k, K[b])) ort.push(b);
        if (k.x0 < 0 || k.x1 > W || k.y0 < 0 || k.y1 > H) ort.push('ekran dışı');
        ust.push(`${no}/${ad} s=${d.kam.s.toFixed(1)} araba ${k.x0},${k.y0}-${k.x1},${k.y1}${ort.length ? ' ÖRTÜŞME: ' + ort.join(',') : ''}`);
        if (g === 0 || g === 1.6) bak(`${no}. bölüm ${ad}: araba kumandaların altında değil`, ort.filter(o => o !== 'ekran dışı').join(',') || 'yok', 'yok');
        if (g === 0) { const hk = hedefKutu(), ho = dok ? KUM.filter(b => kesisir(hk, K[b])) : []; ust.push(`${no}/hedef ${hk.x0},${hk.y0}-${hk.x1},${hk.y1}`);
          bak(`${no}. bölüm: hedef kutu kumandaların altında değil`, ho.join(',') || 'yok', 'yok'); bak(`${no}. bölüm: hedef kutu ekranda`, hk.x0 >= 0 && hk.x1 <= W && hk.y0 >= 0 && hk.y1 <= H, true); }
      }
    }
    not.arabaEkran = ust;
    if (ekran) { prkKur(d, +ekran[0]); T.kare(parkKare, 80); ideal(ekran[1] === 's' ? 1.6 : 0); d.hafifSabit = true;
      if (ekran[1] === 'k') { d.basladi = true; T.kare(parkKare, 30); T.tus('Space'); T.kare(parkKare, 2); T.tus('Space', false); T.kare(parkKare, 70); }
      else { d.gir.vites = -1; d.gir.gaz = .3; T.kare(parkKare, 8); d.gir.gaz = 0; T.kare(parkKare, 100); }
      T.bitir({ not, satir: sat, kalan, ekran, faz: d.faz }); return; }
    parkBitir(true); closePanel();

    /* ---------- 2) girdi: kaydırıp ekrandan çıkma, iki parmak, düğmeden kaymadan kalkma, ✕ duraklamada ---------- */
    say.tur.length = 0; bas(1); T.kare(parkKare, 80);
    if (dok) {
      const [gx, gy] = [K.gaz.x + K.gaz.w / 2, K.gaz.y + K.gaz.h / 2], [tx, ty] = [K.tek.x + K.tek.w / 2, K.tek.y + K.tek.h / 2], G = d.gir;
      dokun('pointerdown', gx, gy, 1); dokun('pointerdown', tx, ty - 60, 2); dokun('pointermove', tx + 60, ty, 2); T.kare(parkKare, 1);
      bak('iki parmak aynı anda: gaz', G.gaz, 1); bak('iki parmak aynı anda: simit 90°', G.dir, 1 / 3);
      dokun('pointermove', gx, -150, 1); bak('gaz parmağı ekranın üstünden çıktı: gaz basılı kalır', G.gaz, 1);
      dokun('pointermove', tx, ty + 200, 2); bak('simit parmağı alttan ekrandan çıktı: açı izlenir (sağa 90° daha)', G.dir, 2 / 3, .03);
      dokun('pointermove', W * .8, ty, 2); bak('simit parmağı sağ yarıya kaydı: hâlâ simit (açı geri döndü)', G.dir, 1 / 3, .03); bak('gaz bundan etkilenmedi', G.gaz, 1);
      dokun('pointerup', W + 80, -150, 1); bak('gaz parmağı ekran dışında kalktı', G.gaz, 0);
      dokun('pointercancel', W * .8, ty, 2); bak('simit parmağı iptal: bırakıldı', G.tut, false); T.kare(parkKare, 60); bak('simit ortaya döndü', G.dir, 0, 1e-9);
      // EL FRENİ: basılıyken pencere odağı gitti -> bırakılır, oyun durmaz
      dokun('pointerdown', K.el.x + 31, K.el.y + 31, 3, d.elb); bak('EL basılı', G.el, true);
      dokun('pointerdown', gx, gy, 4); dispatchEvent(new Event('blur')); bak('blur: el bırakıldı', G.el, false); bak('blur: gaz bırakıldı', G.gaz, 0); bak('blur: durmadı', d.durdu, false);
      dokun('pointermove', gx, gy - 20, 4); bak('blur sonrası eski parmak gaza basmaz', G.gaz, 0);
      dokun('pointerup', gx, gy - 20, 4); dokun('pointerup', K.el.x + 31, K.el.y + 31, 3, d.elb);
      dokun('pointerdown', gx, gy, 5); bak('blur sonrası yeni parmak gaza basar', G.gaz, 1); dokun('pointerup', gx, gy, 5);
      // düğmeler: ✕ ve DEVAM click ile; simit, yazısı, vites ve pedallar dokunuş almaz (dokunuşu #prk dinler)
      for (const s of ['.prk-tek', '.prk-tek span', '.prk-tek svg', '.prk-vit', '.prk-gaz', '.prk-fren']) bak(`${s} pointer-events`, getComputedStyle(el.querySelector(s)).pointerEvents, 'none');
    }
    // 'yan' ve 'resize' olayı oyunun ortasında: durmamalı
    d.gir.gaz = .6; T.kare(parkKare, 20); dispatchEvent(new Event('yan')); T.kare(parkKare, 1); bak("'yan' olayı durdurmaz", d.durdu, false);
    dispatchEvent(new Event('resize')); T.kare(parkKare, 1); bak("'resize' olayı durdurmaz", d.durdu, false); d.gir.gaz = 0; T.kare(parkKare, 30);
    // yanMi değişti -> durur; dokunuş sadece devam ettirir (kumanda tutmaz)
    const ym = yanMi; yanMi = () => !ym(); dispatchEvent(new Event('yan')); T.kare(parkKare, 1); bak('yanMi değişince durur', d.durdu, true);
    const tDur = d.t, ftDur = d.ft; T.kare(parkKare, 30); bak('duraklamada saat durur', d.t, tDur, 1e-9); bak('duraklamada ft durur', d.ft, ftDur, 1e-9);
    yanMi = ym; dispatchEvent(new Event('yan')); T.kare(parkKare, 1); bak('yanMi geri döndü: hâlâ duruyor (dokunuş bekler)', d.durdu, true);
    if (dok) { dokun('pointerdown', K.gaz.x + 29, K.gaz.y + 40, 6); bak('ilk dokunuş devam ettirir', d.durdu, false); bak('devam dokunuşu gaza basmaz', d.pad.gaz.id, null); dokun('pointerup', K.gaz.x + 29, K.gaz.y + 40, 6); }
    else { T.tus('KeyW'); T.tus('KeyW', false); bak('ilk tuş devam ettirir', d.durdu, false); }
    d.durdu = false;
    // sekme gizlendi / pagehide
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); const e1 = say.eng0; document.dispatchEvent(new Event('visibilitychange'));
    bak('gizli sekme durdurur', d.durdu, true); bak('gizli sekmede motor susar', say.eng0 > e1, true); delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); bak('görünür olunca hâlâ duruyor', d.durdu, true);
    // duraklamadayken ✕'e dokunmak: sadece devam ettirir, çıkışı kurmaz
    T.isaret(d.cikb, 'pointerdown'); d.cikb.click(); T.kare(parkKare, 1); bak('duraklamada ✕ dokunuşu sadece devam', `${d.durdu} ${d.cik}`, 'false 0');
    dispatchEvent(new Event('pagehide')); bak('pagehide durdurur', d.durdu, true); T.tus('Space'); T.tus('Space', false); bak('tuş devam ettirir', d.durdu, false); T.kare(parkKare, 2); bak('devam tuşu el freni basışı sayılmaz', d.uyari, 0);

    /* ---------- 3) çerçeve ölçüsü oyunun ortasında değişir (ebeveyn belgeden) ---------- */
    const fr = parent.document.querySelector('iframe'), ow = fr.style.width, oh = fr.style.height, tW = parseInt(ow), tH = parseInt(oh);
    // çerçeve değişince yan.js döndürmeyi ve oyun düzeni bir iki kare sonra yeniler: sabit bekleme yerine düzen beklenen genişliğe oturana kadar (en çok 3 sn) bekle
    const oturt = async gen => { await T.bekle(400); for (let i = 0; i < 26; i++) { T.kare(parkKare, 3); if (gen === null ? i >= 2 : d.dz.w === gen && d.dz.w === innerWidth) break; await T.bekle(100); } };
    const olc = () => `${innerWidth}x${innerHeight} dz ${d.dz.w}x${d.dz.h} tuval ${d.cv.width}x${d.cv.height} durdu ${d.durdu}`;
    const yeni = yan ? [tW, tH - 100] : [tW - 120, tH]; fr.style.width = yeni[0] + 'px'; fr.style.height = yeni[1] + 'px'; await oturt(yan ? yeni[1] : yeni[0]);
    bilgi('yeniden boyut 1', olc()); bak('boyut değişince durmaz', d.durdu, false); bak('düzen yenilendi', d.dz.w, innerWidth, 0);
    if (dok) { R = el.getBoundingClientRect(); const k2 = kutu('.prk-el'); bak('yeni düzende EL kutusu = DOM', `${Math.round(d.dz.elk.x)},${Math.round(d.dz.elk.y)}`, `${k2.x},${k2.y}`); const k3 = kutu('.prk-gaz'); bak('yeni düzende gaz kutusu = DOM', `${Math.round(d.dz.gaz.x)},${Math.round(d.dz.gaz.y)}`, `${k3.x},${k3.y}`);
      const [kx, ky] = [k3.x + 29, k3.y + 59]; dokun('pointerdown', kx, ky, 7); bak('yeni düzende gaza basış', d.gir.gaz, 1); dokun('pointerup', kx, ky, 7); bak('yeni düzende gaz bırakıldı', d.gir.gaz, 0); }
    // dik çevirme (telefon dik tutuldu): çerçeve dikey olur
    fr.style.width = (yan ? tW : tH) + 'px'; fr.style.height = (yan ? tH : tW) + 'px'; await oturt(null);
    bilgi('çevrildi', olc() + ' yanMi ' + yanMi()); not.cevir = { yanMi: yanMi(), durdu: d.durdu };
    fr.style.width = ow; fr.style.height = oh; await oturt(Math.round(W)); bilgi('geri', olc() + ' yanMi ' + yanMi());
    if (d.durdu) { T.tus('KeyW'); T.tus('KeyW', false); } T.kare(parkKare, 5); R = el.getBoundingClientRect();
    bak('geri dönünce düzen eski ölçüde', `${d.dz.w}x${d.dz.h}`, `${Math.round(W)}x${Math.round(H)}`);
    parkBitir(true); closePanel();

    /* ---------- 4) ses kapalı ve AudioContext yok ---------- */
    const sesDene = (ad) => { bas(1); T.kare(parkKare, 80); ideal(1.2); d.gir.vites = -1; d.gir.gaz = .5; T.kare(parkKare, 150); d.gir.vites = 1; d.gir.gaz = 1; T.kare(parkKare, 30); d.gir.gaz = 0; T.kare(parkKare, 10); ideal(0); d.basladi = true; T.kare(parkKare, 30); T.tus('Space'); T.kare(parkKare, 2); T.tus('Space', false); T.kare(parkKare, 80); const f = d.faz; parkBitir(true); closePanel(); return f; };
    say.tone = say.gurultu = say.sfx = 0; S.sound = false; const fz = sesDene('kapali'); bak('ses kapalı: kart açıldı', fz, 'kart'); bak('ses kapalı: hiç ses çağrısı yok', say.tone + say.gurultu + say.sfx, 0, 0);
    S.sound = true; const AC = window.AudioContext, WAC = window.webkitAudioContext; try { if (ac && ac.close) ac.close(); } catch (e) {} ac = null; window.AudioContext = undefined; window.webkitAudioContext = undefined;
    const fz2 = sesDene('acYok'); bak('AudioContext yok: oyun sürdü', fz2, 'kart'); bak('AudioContext yok: ac hâlâ null', ac, null);
    window.AudioContext = AC; window.webkitAudioContext = WAC;

    /* ---------- 5) her evrede çıkış; iki oyun üst üste ---------- */
    const cikis = (ad, hazirla, yol) => { say.tur.length = 0; bas(1); hazirla(); const once = d.sonuc.slice();
      if (yol === 'tus') { T.tus('Escape'); T.tus('Escape', false); T.kare(parkKare, 1); T.tus('Escape'); T.tus('Escape', false); T.kare(parkKare, 1); }
      else { d.cikb.click(); T.kare(parkKare, 1); d.cikb.click(); T.kare(parkKare, 1); }
      bak(`çıkış ${ad}: oyun bitti`, prk, null); bak(`çıkış ${ad}: turSonuc bir kez`, say.tur.length, 1, 0); bilgi(`çıkış ${ad}`, say.tur[0]); bak(`çıkış ${ad}: #prk yok`, document.getElementById('prk'), null);
      T.kare(parkKare, 5); bak(`çıkış ${ad}: sonra kare çağrısı sessiz`, say.tur.length, 1, 0); closePanel(); };
    cikis('giriş', () => T.kare(parkKare, 10), 'tik');
    cikis('sürüş (Esc)', () => { T.kare(parkKare, 80); d.gir.gaz = .5; T.kare(parkKare, 20); }, 'tus');
    cikis('kart <0,8', () => { T.kare(parkKare, 80); ideal(0); d.basladi = true; T.kare(parkKare, 30); T.tus('Space'); T.kare(parkKare, 1); T.tus('Space', false); T.kare(parkKare, 5); }, 'tik');
    cikis('kart >0,8', () => { T.kare(parkKare, 80); ideal(0); d.basladi = true; T.kare(parkKare, 30); T.tus('Space'); T.kare(parkKare, 1); T.tus('Space', false); T.kare(parkKare, 70); }, 'tik');
    cikis('duraklamada', () => { T.kare(parkKare, 80); dispatchEvent(new Event('pagehide')); T.kare(parkKare, 3); T.tus('KeyW'); T.tus('KeyW', false); }, 'tik');
    // tam oyun: üç park ve BİTİR; hemen ardından ikinci oyun
    for (let oyun = 1; oyun <= 2; oyun++) { say.tur.length = 0; bas(2);
      for (let no = 1; no <= 3; no++) { T.kare(parkKare, 80); ideal(0); d.basladi = true; T.kare(parkKare, 30); T.tus('Enter'); T.kare(parkKare, 1); T.tus('Enter', false); T.kare(parkKare, 60); if (no === 3) bak(`oyun ${oyun}: son düğme BİTİR`, d.devb.textContent, 'BİTİR'); d.devb.click(); T.kare(parkKare, 1); }
      bak(`oyun ${oyun}: bitti`, prk, null); bak(`oyun ${oyun}: turSonuc bir kez`, say.tur.length, 1, 0); bilgi(`oyun ${oyun}`, say.tur[0]);
      const pb = document.getElementById('pbody'); bak(`oyun ${oyun}: sonuç penceresi`, /Puanın: 300 \(100 \+ 100 \+ 100\)/.test(pb ? pb.textContent : ''), true); closePanel(); }
    // ikinci oyunda tuş bir kez işlenir (dinleyici birikmesi yok)
    bas(1); T.kare(parkKare, 80); const v0 = d.olayIz.length; T.tus('ArrowDown'); T.kare(parkKare, 20); T.tus('ArrowDown', false); bak('üçüncü oyunda vites olayı bir kez', d.olayIz.slice(v0).filter(x => x === 'vites').length, 1, 0); parkBitir(true); closePanel();
    T.bitir({ kalan, not, ses: { tone: say.tone, gurultu: say.gurultu, sfx: say.sfx }, satir: sat });
  } catch (e) { T.bitir({ hata: String(e && e.stack || e), kalan, satir: sat, not }); }
})();
