// k2-surus.js — ikinci bağımsız denetçi (k2): gerçek giriş yolu turBaslat('park', 0); dokunmatik kumandalar SADECE işaretçi olaylarıyla:
// simidi 180°'yi aşacak kadar çevir, bırak, yumuşak dönüşü izle; iki parmak (simit + gaz), fazla parmak; süzülme / fren mesafeleri; R + gaz önce frenler;
// sonra 1. bölüm: ileri, dur, R, geri geri cebe gir (simit parmağı her adımda bırakılıp yeniden tutulur), frenle dur, EL FRENİ (PARK ET), puan kartı;
// kartta kumandalar gizli; DEVAM ile 2. bölüm; Esc, Esc; prk null; dinleyici sızıntısı yok. -Telefon ve -Dik ile.
// PC (dokunmatik değil): sadece klavye kısmı (↑ D, ↓ R, bırakınca CO ile durur, klavyeyle 1. bölümü park eder) ve kumandaların gizli olduğu.
// Ek: dur=s -> geri manevranın ortasında bırakır (ekran), dur=k -> kart açık bırakır.
(() => {
  const sat = [], iz = [], olc = {}; let kalan = 0;
  const bak = (ad, ok, deger) => { if (!ok) kalan++; sat.push(`${ok ? 'GEÇTİ' : 'KALDI'} ${ad}: ${deger}`); };
  const kayit = new Map(), hedefAd = t => (t === window ? 'window' : t === document ? 'document' : t === document.body ? 'body' : t === document.documentElement ? 'html' : null);
  const aE = EventTarget.prototype.addEventListener, rE = EventTarget.prototype.removeEventListener; let izle = false;
  EventTarget.prototype.addEventListener = function (tip, fn, o) { const h = hedefAd(this); if (izle && h) { const k = h + ':' + tip; kayit.set(k, (kayit.get(k) || 0) + 1); } return aE.call(this, tip, fn, o); };
  EventTarget.prototype.removeEventListener = function (tip, fn, o) { const h = hedefAd(this); if (izle && h) { const k = h + ':' + tip; kayit.set(k, (kayit.get(k) || 0) - 1); } return rE.call(this, tip, fn, o); };
  const r2 = v => Math.round(v * 100) / 100, ekranDur = T.q.get('dur') || '';
  try {
    T.rafDurdur(); S.fuel = Math.max(S.fuel || 0, 5);
    let sonucArg = null, cagri = 0; const ts = turSonuc; window.turSonuc = (...a) => { sonucArg = a; cagri++; return ts(...a); };
    izle = true; turBaslat('park', 0); const d = prk;
    bak('turBaslat ile açıldı', !!d && !!document.getElementById('prk'), !!d);
    const kare = n => { for (let i = 0; i < n && prk; i++) T.kare(parkKare, 1); };
    kare(80); bak('sürüş evresi', d.faz === 'surus', d.faz);
    const dok = !!(d.dz && d.dz.tek), G = d.gir, s = d.sek;
    const gor = q => getComputedStyle(d.el.querySelector(q)).display !== 'none';
    const yerSifirla = () => { d.x = d.B.bas.x; d.y = d.B.bas.y; d.th = d.B.bas.th; d.v = 0; d.st = 0; G.dir = 0; d.kdir = 0; kare(2); };

    if (!dok) { // ---------- PC: klavye ----------
      bak('PC: simit / vites / pedallar gizli', !gor('.prk-tek') && !gor('.prk-vit') && !gor('.prk-gaz') && !gor('.prk-fren') && !gor('.prk-el'), [gor('.prk-tek'), gor('.prk-vit'), gor('.prk-gaz')].join());
      T.tus('ArrowUp'); kare(60); const v1 = d.v; T.tus('ArrowUp', false); const x0 = d.x; let n = 0; while (d.v > 0 && n++ < 200) kare(1);
      bak('PC ↑ 1 sn: v 2.2', Math.abs(v1 - 2.2) < .05, r2(v1)); bak('PC ↑ bırakınca CO (4.5) ile ~0.54 m de durur', Math.abs((d.x - x0) - v1 * v1 / 9) < .08, r2(d.x - x0));
      T.tus('ArrowDown'); kare(40); bak('PC ↓: R takılır, geri gider', d.vites === -1 && d.v < -.5 && G.vites === -1, `${d.vites} ${r2(d.v)}`); T.tus('ArrowDown', false); kare(60);
      T.tus('ArrowUp'); kare(30); bak('PC ↑ yeniden D', d.vites === 1 && d.v > .3, `${d.vites} ${r2(d.v)}`); T.tus('ArrowUp', false); kare(60);
      T.tus('ArrowRight'); kare(30); bak('PC → direksiyon açılır', d.st > .5, r2(d.st)); T.tus('ArrowRight', false); kare(30); bak('PC → bırakınca toplanır', Math.abs(d.st) < .01, r2(d.st));
      T.tus('Escape'); T.tus('Escape', false); kare(3); T.tus('Escape'); T.tus('Escape', false); kare(2); izle = false;
      bak('PC Esc Esc: prk null', prk === null && !document.getElementById('prk'), prk);
      const art = [...kayit].filter(([, n2]) => n2 !== 0).map(([a, n2]) => a + '=' + n2); bak('dinleyici artışı yok', art.length === 0, art.join(' ') || 'yok');
      T.bitir({ kalan, satir: sat, iz }); return;
    }

    const yan = typeof yanMi === 'function' && yanMi(), GW = document.documentElement.clientWidth, R = d.el.getBoundingClientRect();
    const P = (tip, x, y, id) => { const cx = R.left + x, cy = R.top + y; if (yan) T.isaret(d.cv, tip, GW - cy, cx, id); else T.isaret(d.cv, tip, cx, cy, id); };
    const c = q => { const b = d.el.querySelector(q).getBoundingClientRect(); return [b.left - R.left + b.width / 2, b.top - R.top + b.height / 2, b.width, b.height]; };
    // dik telefonda DOM kutuları döner: düzen kutularından al (park.js'in kendi düzeni; d-pad DOM'u zaten ayrıca denetliyor)
    const kz = k => { const b = d.dz[k]; return [b.x + b.w / 2, b.y + b.h / 2, b.w, b.h]; };
    const [tx, ty, tw] = kz('tek'), [gx, gy] = kz('gaz'), [fx, fy] = kz('fren'), [vx, vy, , vh] = kz('vit');
    const rot = () => { const m = /rotate\((-?[\d.]+)deg\)/.exec(d.tekI.style.transform || ''); return m ? +m[1] : NaN; };
    const nok = (a, r = tw * .38) => [tx + r * Math.cos(a * Math.PI / 180), ty + r * Math.sin(a * Math.PI / 180)];

    // 1) simit: tepeden tut, 15° adımlarla saat yönünde 200°'ye çevir (180°'yi aşar)
    let fa = -90; P('pointerdown', ...nok(fa), 1); kare(1);
    for (let i = 0; i < 200 / 15; i++) { fa += 15; P('pointermove', ...nok(fa), 1); } fa = -90 + 200; P('pointermove', ...nok(fa), 1); kare(1);
    bak('simit 200°: dir 200/270', Math.abs(G.dir - 200 / 270) < .02, r2(G.dir)); bak('svg 200° döndü', Math.abs(rot() - 200) < 2, rot());
    for (let i = 0; i < 8; i++) { fa += 15; P('pointermove', ...nok(fa), 1); } kare(30);
    bak('simit 320°: kilit (dir 1), st 1', G.dir === 1 && d.st > .99, `${r2(G.dir)} ${r2(d.st)}`); bak('svg 270°', Math.abs(rot() - 270) < 1, rot());
    fa -= 45; P('pointermove', ...nok(fa), 1); bak('kilitten 45° geri: hemen açılır', Math.abs(G.dir - (1 - 45 / 270)) < .02, r2(G.dir));
    P('pointerup', ...nok(fa), 1); const dir0 = G.dir; kare(1); const dir1 = G.dir; kare(5); const dir6 = G.dir; kare(54); const dir60 = G.dir;
    bak('bırakınca hemen sıfırlanmaz', dir1 > .7 && dir1 < dir0, `${r2(dir0)} > ${r2(dir1)}`); bak('yumuşak döner (5 karede ara değer)', dir6 > .1 && dir6 < dir1, r2(dir6)); bak('1 sn içinde ortada', dir60 === 0 && Math.abs(rot()) < .1, `${dir60} rot ${rot()}`);
    olc.donus = [r2(dir0), r2(dir1), r2(dir6), dir60];
    // saat yönünün tersine 1,5 tur (göbeğin yakınından değil)
    fa = 0; P('pointerdown', ...nok(fa), 1); for (let i = 0; i < 36; i++) { fa -= 15; P('pointermove', ...nok(fa), 1); } kare(1);
    bak('ters yönde 540°: dir -1', G.dir === -1, r2(G.dir)); P('pointerup', ...nok(fa), 1); kare(70);
    // göbeğe basış (merkezin 5 px yakını) zıplatmaz
    P('pointerdown', tx + 3, ty + 2, 1); P('pointermove', tx - 3, ty + 4, 1); bak('göbeğe basış zıplatmaz', G.dir === 0, r2(G.dir)); P('pointerup', tx - 3, ty + 4, 1); kare(2);

    // 2) iki parmak: simit + gaz; üçüncü parmak gaza basıp kalkınca gaz bırakılmaz; boş ortaya dokunuş bir şey yapmaz
    yerSifirla(); fa = -90; P('pointerdown', ...nok(fa), 1); P('pointerdown', gx, gy, 2); kare(20);
    for (let i = 0; i < 4; i++) { fa += 15; P('pointermove', ...nok(fa), 1); } kare(10);
    bak('iki parmak: gaz basılı ve simit dönüyor', G.gaz === 1 && d.v > .5 && Math.abs(G.dir - 60 / 270) < .02, `gaz ${G.gaz} v ${r2(d.v)} dir ${r2(G.dir)}`);
    bak('basılı gaz görüntüsü (.on, aşağı iner)', d.gazE.classList.contains('on') && getComputedStyle(d.gazE).transform !== 'none', getComputedStyle(d.gazE).transform);
    P('pointerdown', gx, gy + 10, 3); P('pointerup', gx, gy + 10, 3); P('pointerdown', (tx + fx) / 2, 60, 4); P('pointerup', (tx + fx) / 2, 60, 4); kare(1);
    bak('fazla parmaklar bir şey değiştirmez', G.gaz === 1 && G.tut && Math.abs(G.dir - 60 / 270) < .02, `gaz ${G.gaz} tut ${G.tut} dir ${r2(G.dir)}`);
    P('pointerup', gx, gy, 2); P('pointerup', ...nok(fa), 1); kare(2); bak('ikisi de bırakıldı', G.gaz === 0 && !G.tut, `${G.gaz} ${G.tut}`);

    // 3) süzülme ve fren mesafesi (düz yolda, 3.5 m/sn'den)
    const hizlan = () => { yerSifirla(); P('pointerdown', gx, gy, 2); let n = 0; while (d.v < 3.49 && n++ < 400) kare(1); };
    hizlan(); P('pointerup', gx, gy, 2); let x0 = d.x, v0 = d.v, n = 0; kare(60); const v1s = d.v; while (d.v > 0 && n++ < 600) kare(1);
    const suz = d.x - x0; olc.suzulme = { v0: r2(v0), v1s: r2(v1s), m: r2(suz) };
    bak('süzülme: 1 sn sonra ~1.5 m/sn (MOTOR 2)', Math.abs(v1s - 1.5) < .1, r2(v1s));
    hizlan(); P('pointerdown', fx, fy, 3); P('pointerup', gx, gy, 2); x0 = d.x; v0 = d.v; n = 0; while (d.v > 0 && n++ < 600) kare(1); const frn = d.x - x0;
    olc.fren = { v0: r2(v0), m: r2(frn), kare: n };
    bak('fren mesafesi süzülmeden çok kısa', frn < suz / 2.5 && Math.abs(frn - v0 * v0 / 14) < .1, `fren ${r2(frn)} m, süzülme ${r2(suz)} m`);
    const xd = d.x; kare(60); bak('frende duran araba sürünmez', d.v === 0 && d.x === xd, `${d.v} ${d.x - xd}`);
    P('pointerup', fx, fy, 3); kare(60); bak('fren bırakınca da durur', d.v === 0 && d.x === xd, d.v);

    // 4) ileri giderken R'ye dokun + gaz: önce frenler (vites hâlâ D), durunca R ve geri
    hizlan(); P('pointerdown', vx, vy + vh / 4, 9); P('pointerup', vx, vy + vh / 4, 9); kare(1);
    bak('R görüntüsü (.r) yandı', d.vitE.classList.contains('r') && G.vites === -1, d.vitE.className);
    P('pointerdown', gx, gy, 2); kare(10); bak('R + gaz, ileri giderken: önce fren, vites D', d.vites === 1 && d.v > 0 && d.v < 3.4, `${d.vites} ${r2(d.v)}`);
    n = 0; while (d.vites === 1 && n++ < 200) kare(1); kare(60); bak('durunca R takıldı, geri gidiyor', d.vites === -1 && d.v < -1, `${d.vites} ${r2(d.v)}`);
    bak('geri lambası olayı / bip', d.olayIz.includes('vites'), d.olayIz.filter(o => o === 'vites').length);
    P('pointerup', gx, gy, 2); P('pointerdown', fx, fy, 3); kare(40); P('pointerup', fx, fy, 3);
    P('pointerdown', vx, vy - vh / 4, 9); P('pointerup', vx, vy - vh / 4, 9); kare(2); bak('D ye dokun: D', G.vites === 1 && d.vites === 1, `${G.vites} ${d.vites}`);

    // 5) 1. bölümü park et: sadece kumandalarla. Simit her ayarda tutulup bırakılır (gerçek oyuncu gibi), aradaki dönüş gerçek kalır.
    yerSifirla(); d.t = 0; d.basladi = false; d.temas = 0; d.ceza = 0;
    let gaz = false, fren = false; const pedal = (g, f) => { if (g !== gaz) { P(g ? 'pointerdown' : 'pointerup', gx, gy, 2); gaz = g; } if (f !== fren) { P(f ? 'pointerdown' : 'pointerup', fx, fy, 3); fren = f; } };
    let tut = false; fa = -90;
    const simit = hedef => { hedef = Math.max(-1, Math.min(1, hedef)); const fark = (hedef - G.dir) * PRK.TEKER; if (Math.abs(fark) < 3) return;
      if (!tut) { fa = -90; P('pointerdown', ...nok(fa), 1); tut = true; } const k = Math.ceil(Math.abs(fark) / 20); for (let i = 0; i < k; i++) { fa += fark / k; P('pointermove', ...nok(fa), 1); } };
    const birak = () => { if (tut) { P('pointerup', ...nok(fa), 1); tut = false; } };
    const sar = a => Math.atan2(Math.sin(a), Math.cos(a)), t0 = s.tek[0], L = s.L, Rr = s.R, DM = PRK.DMAX, arka = () => [d.x + t0 * Math.cos(d.th), d.y + t0 * Math.sin(d.th)];
    const h = d.B.hedef, yl = 6.8 - Rr, xDur = h.x + Rr + .25, yrT = h.y + s.cx - t0;
    let faz = 'ileri', k = 0;
    while (prk === d && d.faz === 'surus' && k++ < 60 * 40) {
      const [ax, ay] = arka(), v = d.v;
      if (faz === 'ileri') { const dd = .8 + Math.abs(v) * .55, ey = ay - yl, kap = -(2 / dd) * sar(d.th) - ey / (dd * dd); simit(Math.atan(L * kap) / DM); if (k % 20 === 0) birak();
        const kal = xDur - ax; if (kal <= v * v / 14 + v / 30) { pedal(false, true); if (Math.abs(v) < .001) faz = 'R'; } else pedal(v < 2.4, false); }
      else if (faz === 'R') { birak(); P('pointerdown', vx, vy + vh / 4, 9); P('pointerup', vx, vy + vh / 4, 9); simit(1); faz = 'kilit'; }
      else if (faz === 'kilit') { pedal(false, true); simit(1); if (d.vites === -1 && d.st > .97) { faz = 'geri'; pedal(false, false); } }
      else if (faz === 'geri') { const psi = sar(d.th + Math.PI / 2), ex = ax - h.x, kal = yrT - ay;
        if (Math.abs(psi) > 12 * Math.PI / 180) simit(1); else { const dd = .8 + Math.abs(v) * .55; simit(Math.atan(L * (2 * psi / dd - ex / (dd * dd))) / DM); }
        if (kal <= v * v / 14 + Math.abs(v) / 30 + .005) { pedal(false, true); if (Math.abs(v) < .001) faz = 'dur'; } else pedal(Math.abs(v) < (kal < 1.2 ? .8 : 1.6), false);
        if (ekranDur === 's' && Math.abs(psi) < 45 * Math.PI / 180) { T.bitir({ kalan, satir: sat, iz, olc }); return; } }
      else if (faz === 'dur') { pedal(false, true); birak(); if (d.hazir) break; }
      if (k % 30 === 0) iz.push(`${faz} t${d.t.toFixed(1)} x${d.x.toFixed(2)} y${d.y.toFixed(2)} th${(d.th * 57.3).toFixed(1)} v${v.toFixed(2)} st${d.st.toFixed(2)} dir${G.dir.toFixed(2)} tut${tut} vit${d.vites}`);
      kare(1);
    }
    bak('dokunmatikle cepte durdu, PARK ET', d.hazir && d.elb.classList.contains('hazir') && d.elb.textContent.includes('PARK'), `${faz} hazir=${d.hazir} el=${d.elb.textContent}`);
    bak('fren basılıyken stop lambası (basili) ve araba duruyor', G.fren && d.v === 0, `${G.fren} ${d.v}`);
    pedal(false, false);
    const eb = d.elb.getBoundingClientRect(); T.isaret(d.elb, 'pointerdown', eb.left + eb.width / 2, eb.top + eb.height / 2, 5); kare(2); T.isaret(d.elb, 'pointerup', eb.left + eb.width / 2, eb.top + eb.height / 2, 5); kare(2);
    bak('EL FRENİ ile kart', d.faz === 'kart', d.faz);
    const ky = d.kayit[0]; bak('1. bölüm puanı (≥ 70, temas 0)', ky && ky.puan >= 70 && ky.temas === 0, ky && JSON.stringify({ puan: ky.puan, p: ky.p, t: +ky.t.toFixed(1), temas: ky.temas }));
    kare(70);
    bak('kartta simit/vites/pedal/EL FRENİ gizli, DEVAM görünür', !gor('.prk-tek') && !gor('.prk-vit') && !gor('.prk-gaz') && !gor('.prk-fren') && !gor('.prk-el') && gor('.prk-devam'), [gor('.prk-tek'), gor('.prk-gaz'), gor('.prk-devam')].join());
    if (ekranDur === 'k') { T.bitir({ kalan, satir: sat, iz, olc }); return; }
    const db = d.devb.getBoundingClientRect(); T.isaret(d.devb, 'pointerdown', db.left + db.width / 2, db.top + db.height / 2, 6); T.isaret(d.devb, 'pointerup', db.left + db.width / 2, db.top + db.height / 2, 6); d.devb.click(); kare(3);
    bak('DEVAM ile 2. bölüm, D', d.bolum === 2 && G.vites === 1 && d.vites === 1, `${d.bolum} ${G.vites}`);
    kare(90); bak('2. bölümde kumandalar yine görünür', gor('.prk-tek') && gor('.prk-gaz'), gor('.prk-tek'));
    // duraklama: simit + gaz basılıyken pagehide -> hepsi bırakılır; ilk dokunuş sadece devam ettirir
    P('pointerdown', ...nok(-90), 1); P('pointermove', ...nok(-30), 1); P('pointerdown', gx, gy, 2); kare(5);
    dispatchEvent(new Event('pagehide')); kare(2);
    bak('duraklama: gaz ve simit parmağı bırakıldı', d.durdu && G.gaz === 0 && !G.tut && d.pad.teker.id === null, `${d.durdu} ${G.gaz} ${G.tut}`);
    P('pointerdown', gx, gy, 7); kare(2); bak('ilk dokunuş sadece devam', !d.durdu && G.gaz === 0, `${d.durdu} ${G.gaz}`); P('pointerup', gx, gy, 7);
    T.tus('Escape'); T.tus('Escape', false); kare(5); bak('ilk Esc sürüyor', prk === d && d.cik > 0, d.cik);
    T.tus('Escape'); T.tus('Escape', false); kare(2); izle = false;
    bak('ikinci Esc: prk null, #prk yok', prk === null && !document.getElementById('prk'), prk);
    bak('turSonuc bir kez [p1,0,0]', cagri === 1 && sonucArg && sonucArg[5][0] === (ky && ky.puan) && sonucArg[5][1] === 0, sonucArg && JSON.stringify(sonucArg[5]));
    const art = [...kayit].filter(([, n2]) => n2 !== 0).map(([a, n2]) => a + '=' + n2); bak('dinleyici artışı yok', art.length === 0, art.join(' ') || 'yok');
    T.bitir({ kalan, yan, satir: sat, iz, olc });
  } catch (e) { T.bitir({ hata: String(e && e.stack || e), kalan, satir: sat, iz, olc }); }
})();
