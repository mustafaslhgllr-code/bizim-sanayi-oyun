// k1-dokun.js — bağımsız denetçi: gerçek giriş yolu (turBaslat('park', 0)), 1. bölüm SADECE dokunmatik kumandalarla (simit parmağı hep basılı,
// gaz / fren pedalı, R'ye dokunma, EL FRENİ) geri geri park edilir; puan kartı; DEVAM ile 2. bölüm; Esc, Esc ile çıkış; dinleyici sızıntısı.
// -Telefon ve -Dik ile çalıştır. Ek: dur=1 -> park edip kart açıkken bırakır (ekran resmi), dur=s -> geri manevranın ortasında bırakır.
(() => {
  const sat = [], iz = []; let kalan = 0;
  const bak = (ad, ok, deger) => { if (!ok) kalan++; sat.push(`${ok ? 'GEÇTİ' : 'KALDI'} ${ad}: ${deger}`); };
  // dinleyici sayımı: oyun boyunca window / document / body'ye eklenen ve çıkarılanlar
  const kayit = new Map(), hedefAd = t => (t === window ? 'window' : t === document ? 'document' : t === document.body ? 'body' : t === document.documentElement ? 'html' : null);
  const aE = EventTarget.prototype.addEventListener, rE = EventTarget.prototype.removeEventListener; let izle = false;
  EventTarget.prototype.addEventListener = function (tip, fn, o) { const h = hedefAd(this); if (izle && h) { const k = h + ':' + tip; kayit.set(k, (kayit.get(k) || 0) + 1); } return aE.call(this, tip, fn, o); };
  EventTarget.prototype.removeEventListener = function (tip, fn, o) { const h = hedefAd(this); if (izle && h) { const k = h + ':' + tip; kayit.set(k, (kayit.get(k) || 0) - 1); } return rE.call(this, tip, fn, o); };
  try {
    T.rafDurdur(); S.fuel = Math.max(S.fuel || 0, 5);
    let sonucArg = null; const ts = turSonuc; window.turSonuc = (...a) => { sonucArg = a; return ts(...a); };
    izle = true; turBaslat('park', 0); const d = prk;
    bak('turBaslat ile oyun açıldı', !!d && !!document.getElementById('prk'), !!d);
    const kare = n => { for (let i = 0; i < n && prk; i++) T.kare(parkKare, 1); };
    kare(80); bak('sürüş evresi', d.faz === 'surus', d.faz);
    const yan = typeof yanMi === 'function' && yanMi(), GW = document.documentElement.clientWidth, R = d.el.getBoundingClientRect(), G = d.gir, s = d.sek;
    const P = (tip, x, y, id, h = d.cv) => { const cx = R.left + x, cy = R.top + y; if (yan) T.isaret(h, tip, GW - cy, cx, id); else T.isaret(h, tip, cx, cy, id); };
    const c = q => { const b = d.el.querySelector(q).getBoundingClientRect(); return [b.left - R.left + b.width / 2, b.top - R.top + b.height / 2, b.height]; };
    const [tx, ty] = c('.prk-tek'), [gx, gy] = c('.prk-gaz'), [fx, fy] = c('.prk-fren'), [vx, vy, vh] = c('.prk-vit');
    // simit parmağı: tepeden tutulur, hep basılı kalır; açısı fa (derece)
    let fa = -90; const nokta = a => [tx + 58 * Math.cos(a * Math.PI / 180), ty + 58 * Math.sin(a * Math.PI / 180)];
    P('pointerdown', ...nokta(fa), 1);
    const simit = hedef => { hedef = Math.max(-1, Math.min(1, hedef)); let fark = (hedef - G.dir) * PRK.TEKER; if (Math.abs(fark) < 2) return;
      const n = Math.ceil(Math.abs(fark) / 15); for (let i = 0; i < n; i++) { fa += fark / n; P('pointermove', ...nokta(fa), 1); } };
    let gaz = false, fren = false;
    const pedal = (g, f) => { if (g !== gaz) { P(g ? 'pointerdown' : 'pointerup', gx, gy, 2); gaz = g; } if (f !== fren) { P(f ? 'pointerdown' : 'pointerup', fx, fy, 3); fren = f; } };
    const vites = r => { const y = r ? vy + vh / 4 : vy - vh / 4; P('pointerdown', vx, y, 9); P('pointerup', vx, y, 9); };
    const sar = a => Math.atan2(Math.sin(a), Math.cos(a)), t0 = s.tek[0], L = s.L, Rr = s.R, DM = PRK.DMAX;
    const arka = () => [d.x + t0 * Math.cos(d.th), d.y + t0 * Math.sin(d.th)];
    const h = d.B.hedef, yl = 6.8 - Rr, xDur = h.x + Rr + .25, yrT = h.y + s.cx - t0;
    let faz = 'ileri', k = 0, adimSay = 0, ekranDur = T.q.get('dur') || '';
    const dmax = (d.st);
    while (prk === d && d.faz === 'surus' && k++ < 60 * 40) {
      const [ax, ay] = arka(), v = d.v;
      if (faz === 'ileri') { const dd = .8 + Math.abs(v) * .55, ey = ay - yl, kap = -(2 / dd) * sar(d.th) - ey / (dd * dd); simit(Math.atan(L * kap) / DM);
        const kal = xDur - ax; if (kal <= v * v / 14 + v / 30) { pedal(false, true); if (Math.abs(v) < .001) { faz = 'R'; iz.push(`ileri bitti: arka ${ax.toFixed(2)},${ay.toFixed(2)} th ${(d.th * 180 / Math.PI).toFixed(1)} hedef x ${xDur.toFixed(2)}`); } }
        else pedal(v < 2.4, false); }
      else if (faz === 'R') { vites(true); simit(1); faz = 'kilit'; }
      else if (faz === 'kilit') { pedal(false, true); simit(1); if (d.vites === -1 && d.st > .97) { faz = 'geri'; pedal(false, false); } }
      else if (faz === 'geri') { const psi = sar(d.th + Math.PI / 2), ex = ax - h.x, kal = yrT - ay;
        if (Math.abs(psi) > 12 * Math.PI / 180) simit(1); else { const dd = .8 + Math.abs(v) * .55; simit(Math.atan(L * (2 * psi / dd - ex / (dd * dd))) / DM); }
        if (kal <= v * v / 14 + Math.abs(v) / 30 + .005) { pedal(false, true); if (Math.abs(v) < .001) { faz = 'dur'; iz.push(`geri bitti: arka ${ax.toFixed(2)},${ay.toFixed(2)} psi ${(psi * 180 / Math.PI).toFixed(2)} kal ${kal.toFixed(3)}`); } }
        else pedal(Math.abs(v) < (kal < 1.2 ? .8 : 1.6), false);
        if (ekranDur === 's' && Math.abs(psi) < 45 * Math.PI / 180) { iz.push('ekran için bırakıldı'); T.bitir({ kalan, satir: sat, iz }); return; } }
      else if (faz === 'dur') { pedal(false, true); simit(0); if (d.hazir) { faz = 'el'; } }
      else if (faz === 'el') { break; }
      if (adimSay++ % 30 === 0) iz.push(`${faz} t${d.t.toFixed(1)} x${d.x.toFixed(2)} y${d.y.toFixed(2)} th${(d.th * 180 / Math.PI).toFixed(1)} v${v.toFixed(2)} st${d.st.toFixed(2)} dir${G.dir.toFixed(2)} vit${d.vites} temas${d.temas}`);
      kare(1);
    }
    bak('dokunmatikle hedefte durdu ve hazır (PARK ET)', d.hazir && d.elb.classList.contains('hazir'), `${faz} hazir=${d.hazir} temas=${d.temas}`);
    bak('geri viteste kaldı', d.vites === -1 && G.vites === -1, `${d.vites} ${G.vites}`);
    bak('geri lambası / bip olayları', d.olayIz.includes('bip') && d.olayIz.includes('vites'), d.olayIz.filter(o => o === 'bip').length + ' bip');
    pedal(false, false); P('pointerup', ...nokta(fa), 1);
    const eb = d.elb.getBoundingClientRect(); T.isaret(d.elb, 'pointerdown', eb.left + eb.width / 2, eb.top + eb.height / 2, 5); kare(2); T.isaret(d.elb, 'pointerup', eb.left + eb.width / 2, eb.top + eb.height / 2, 5); kare(2);
    bak('EL FRENİ (PARK ET) ile kart', d.faz === 'kart', d.faz);
    const ky = d.kayit[0]; bak('1. bölüm puanı', ky && ky.puan >= 70 && ky.temas === 0, ky && JSON.stringify({ puan: ky.puan, p: ky.p, t: +ky.t.toFixed(2), temas: ky.temas, yan: +ky.olc.yan.toFixed(3), da: +ky.olc.da.toFixed(2), boy: +ky.olc.boy.toFixed(3) }));
    kare(70);
    if (ekranDur === '1') { T.bitir({ kalan, satir: sat, iz }); return; }
    const db = d.devb.getBoundingClientRect(); T.isaret(d.devb, 'pointerdown', db.left + db.width / 2, db.top + db.height / 2, 6); T.isaret(d.devb, 'pointerup', db.left + db.width / 2, db.top + db.height / 2, 6); d.devb.click(); kare(3);
    bak('DEVAM ile 2. bölüm', d.bolum === 2 && d.faz === 'giris', `${d.bolum} ${d.faz}`); bak('2. bölüm D vitesinde', G.vites === 1 && d.vites === 1, `${G.vites} ${d.vites}`);
    kare(90);
    T.tus('Escape'); T.tus('Escape', false); kare(5); bak('ilk Esc: sürüyor', prk === d && d.cik > 0, d.cik);
    T.tus('Escape'); T.tus('Escape', false); kare(2);
    izle = false;
    bak('ikinci Esc: prk null, #prk yok', prk === null && !document.getElementById('prk'), prk);
    bak('turSonuc bir kez, sonuç [p1, 0, 0]', !!sonucArg && sonucArg[5][0] === (ky && ky.puan) && sonucArg[5][1] === 0, sonucArg && JSON.stringify(sonucArg[5]));
    const art = [...kayit].filter(([, n]) => n !== 0).map(([a, n]) => a + '=' + n);
    bak('oyun boyunca window/document/body dinleyici artışı yok', art.length === 0, art.join(' ') || 'yok');
    let geldi = 0; const dn = () => geldi++; addEventListener('keydown', dn); T.tus('ArrowUp'); T.tus('ArrowUp', false); removeEventListener('keydown', dn); bak('oyun yokken tuşlar garaja gider', geldi === 1, geldi);
    // ikinci kez giriş ve ✕ ✕: hâlâ çalışıyor mu (eski oyunun dinleyicileri karışmıyor mu)
    turBaslat('park', 0); const d2 = prk; kare(80); bak('ikinci oyun açıldı', !!d2 && d2 !== d, !!d2);
    if (d2) { const g2 = d2.dz.gaz, R2 = d2.el.getBoundingClientRect(); const cx = R2.left + g2.x + g2.w / 2, cy = R2.top + g2.y + g2.h / 2; if (yan) T.isaret(d2.cv, 'pointerdown', GW - cy, cx, 40); else T.isaret(d2.cv, 'pointerdown', cx, cy, 40);
      kare(30); bak('ikinci oyunda gaz çalışır', d2.v > .3 && d.gir.gaz === 0, `${d2.v.toFixed(2)} eski gaz ${d.gir.gaz}`); if (yan) T.isaret(d2.cv, 'pointerup', GW - cy, cx, 40); else T.isaret(d2.cv, 'pointerup', cx, cy, 40);
      T.tus('Escape'); T.tus('Escape', false); kare(3); T.tus('Escape'); T.tus('Escape', false); kare(2); bak('ikinci oyun Esc Esc ile kapandı', prk === null && !document.getElementById('prk'), prk); }
    T.bitir({ kalan, yan, satir: sat, iz });
  } catch (e) { T.bitir({ hata: String(e && e.stack || e), kalan, satir: sat, iz }); }
})();
