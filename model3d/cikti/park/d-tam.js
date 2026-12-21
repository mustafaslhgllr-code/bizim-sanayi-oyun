// d-tam.js — bağımsız doğrulayıcı: GERÇEK GİRİŞ YOLUNDAN tam oyunlar (Gece yarışları > Park > Yarış düğmesi > turBaslat > parkBaslat).
// yol=klavye : b-park.js'in usta botu klavye olaylarıyla n oyun sürer (rakip 0), her oyun panel düğmesine tıklanarak başlar; turSonuc GERÇEK sonuç penceresini açar.
//              Ardından bir oyun daha başlatılır ve Esc, Esc ile bırakılır.
// yol=dokun  : -Telefon / -Dik. Kumandalarla sürülür (gaz + simit, R + gaz, fren), sonra araba hedefe yakın bir poza konur, PARK ET'e dokunulur,
//              kartlar DEVAM / BİTİR ile geçilir. Sonra ikinci oyun ✕, ✕ ile bırakılır.
(async () => {
  const q = T.q, yol = q.get('yol') || 'klavye', sat = [], oyunlar = []; let kalan = 0;
  const bak = (ad, ok, deger) => { if (!ok) kalan++; sat.push(`${ok ? 'GEÇTİ' : 'KALDI'} ${ad}: ${deger}`); };
  const gercekTS = turSonuc, asil = parkBaslat; let kapat = 0, motor0 = 0; const es = engineSound; window.engineSound = k => { if (k === 0) motor0++; return es(k); };
  const cp = closePanel; window.closePanel = (...a) => { kapat++; return cp(...a); };
  const panel = () => { const m = document.getElementById('pbody') || document.getElementById('modal'); return m ? m.textContent.replace(/\s+/g, ' ').trim() : ''; };
  const sonucKayit = a => { const p = document.getElementById('pbody'); oyunlar.push({ puan: a[4], sonuc: a[5], ozetVar: !!(a[6] && a[6].ozet), ipucu: a[6] && a[6].ipucu, prkNull: prk === null, prkDom: !!document.getElementById('prk'),
    panel: panel().slice(0, 400), ozetSatir: p ? p.querySelectorAll('.prk-ozet p').length : -1, para: S.coins }); };
  const girisYolu = idx => { // panelden gerçek düğmeye tıkla
    S.fuel = Math.max(S.fuel || 0, 5); const k0 = kapat; ACT.rtur({ id: 'park' });
    const b = document.querySelector(`#pbody [data-act="turbas"][data-tur="park"][data-id="${idx}"], [data-act="turbas"][data-tur="park"][data-id="${idx}"]`);
    if (!b) { bak('panelde Yarış düğmesi', false, 'yok'); return false; }
    b.click(); bak(`giriş: closePanel çağrıldı`, kapat > k0, kapat - k0); bak('giriş: #prk açıldı', !!prk && !!document.getElementById('prk'), !!prk); if (prk) prk.hafifSabit = true; return !!prk; };
  try {
    if (yol === 'klavye') {
      const n = +(q.get('n') || 2); let para0 = S.coins;
      window.parkBaslat = (i, r, car) => {
        const bp = turSonuc; if (!bp.__sar) { const s2 = (...a) => { bp(...a); gercekTS(...a); sonucKayit(a); }; s2.__sar = 1; turSonuc = s2; }
        window.parkBaslat = asil; try { girisYolu(i); } finally { window.parkBaslat = sarici; } };
      const sarici = window.parkBaslat;
      const anaBitir = T.bitir, anaQ = T.q; T.q = new URLSearchParams(`mod=oyun&b=usta&n=${n}&rakip=0`);
      const bot = await new Promise(coz => { T.bitir = v => { T.bitir = anaBitir; T.q = anaQ; coz(v); }; const s = document.createElement('script'); s.src = '/model3d/cikti/park/b-park.js?' + Date.now(); document.body.appendChild(s); });
      window.parkBaslat = asil;
      bak('bot koşusu bitti', !!bot && !!bot.ozet, JSON.stringify(bot && bot.ozet));
      bak(`${n} oyun turSonuc ile bitti`, oyunlar.length === n, oyunlar.length);
      oyunlar.forEach((o, i) => { bak(`oyun ${i + 1}: prk null, #prk yok`, o.prkNull && !o.prkDom, `${o.prkNull} ${o.prkDom}`);
        bak(`oyun ${i + 1}: panel "Puanın: … (a + b + c), rakip: 150"`, new RegExp(`Puanın: ${o.puan} \\(${o.sonuc.join(' \\+ ')}\\), rakip: 150`).test(o.panel), o.panel.slice(0, 90));
        bak(`oyun ${i + 1}: üç özet satırı`, o.ozetSatir === 3, o.ozetSatir); bak(`oyun ${i + 1}: Kazandın + ödül`, /Ödül/.test(o.panel), o.panel.slice(0, 200)); });
      if (oyunlar.length >= 2) { bak('1. oyun ödülü 300 (ilk galibiyet)', oyunlar[0].para - para0 === 300, oyunlar[0].para - para0); bak('2. oyun ödülü 75 (tekrar)', oyunlar[1].para - oyunlar[0].para === 75, oyunlar[1].para - oyunlar[0].para); }
      // üçüncü oyun: Esc ile bırak
      T.rafDurdur(); window.turSonuc = (...a) => { gercekTS(...a); sonucKayit(a); };
      if (girisYolu(0)) { T.kare(parkKare, 90); T.tus('ArrowUp'); T.kare(parkKare, 30); T.tus('ArrowUp', false); T.kare(parkKare, 30);
        const m0 = motor0; T.tus('Escape'); T.tus('Escape', false); T.kare(parkKare, 5); bak('ilk Esc: sürüyor + uyarı', !!prk && prk.cik > 0, prk && prk.cik);
        T.tus('Escape'); T.tus('Escape', false); T.kare(parkKare, 2); const o = oyunlar[oyunlar.length - 1];
        bak('ikinci Esc: bitti', prk === null && !document.getElementById('prk'), prk); bak('bırakılan oyun 0 (0 + 0 + 0)', o && /Puanın: 0 \(0 \+ 0 \+ 0\), rakip: 150/.test(o.panel), o && o.panel.slice(0, 120));
        bak('bırakınca ipucu', o && /Üç parkı da bitirmeden/.test(o.panel), o && o.ipucu); bak('parkBitir engineSound(0)', motor0 > m0, motor0 - m0); }
      // tuşlar oyun bittikten sonra garaja serbest
      let geldi = 0; const dn = () => geldi++; addEventListener('keydown', dn); T.tus('ArrowUp'); T.tus('ArrowUp', false); removeEventListener('keydown', dn); bak('oyun yokken tuşlar yutulmaz', geldi === 1, geldi);
      T.bitir({ kalan, yol, satir: sat, oyunlar, bot: bot && bot.kosular });
      return;
    }
    // ---------------- dokunmatik ----------------
    T.rafDurdur(); window.turSonuc = (...a) => { gercekTS(...a); sonucKayit(a); };
    const yan = typeof yanMi === 'function' && yanMi(), GW = document.documentElement.clientWidth, para0 = S.coins;
    const kare = n => { for (let i = 0; i < n && prk; i++) T.kare(parkKare, 1); };
    if (!girisYolu(0)) throw new Error('oyun açılamadı');
    let d = prk; const R = () => d.el.getBoundingClientRect();
    const dokun = (tip, gx, gy, id, hedef) => { const r = R(), x = r.left + gx, y = r.top + gy; hedef = hedef || d.cv; if (yan) T.isaret(hedef, tip, GW - y, x, id); else T.isaret(hedef, tip, x, y, id); };
    const kutu = sel => { const r = R(), b = d.el.querySelector(sel).getBoundingClientRect(); return yan ? null : { x: b.left - r.left + b.width / 2, y: b.top - r.top + b.height / 2 }; };
    const merk = ad => { const k = d.dz[ad]; return { x: k.x + k.w / 2, y: k.y + k.h / 2 }; };
    const dugme = (b, id) => { const r = b.getBoundingClientRect(); T.isaret(b, 'pointerdown', r.left + r.width / 2, r.top + r.height / 2, id); T.isaret(b, 'pointerup', r.left + r.width / 2, r.top + r.height / 2, id); b.click(); };
    for (let no = 1; no <= 3; no++) {
      d = prk; let k = 0; while (prk && prk.faz !== 'surus' && k++ < 200) kare(1);
      const Tm = merk('tek'), Gm = merk('gaz'), Fm = merk('fren'), V = d.dz.vit, R0 = { x: V.x + V.w / 2, y: V.y + V.h * .75 };
      // gerçekten sür: gaz + simit 90° sola, sonra R ve gaz (önce frenler, sonra geri gider), sonra fren
      const x0 = d.x, y0 = d.y; dokun('pointerdown', Gm.x, Gm.y, 21); dokun('pointerdown', Tm.x, Tm.y - 60, 22); dokun('pointermove', Tm.x - 60, Tm.y, 22); kare(45);
      bak(`bölüm ${no}: simit sola`, d.gir.dir < -.3 && d.st < -.3, `${d.gir.dir.toFixed(2)} ${d.st.toFixed(2)}`); dokun('pointerup', Gm.x, Gm.y, 21); dokun('pointerup', Tm.x - 60, Tm.y, 22); kare(40);
      const yol1 = Math.hypot(d.x - x0, d.y - y0); bak(`bölüm ${no}: kumandayla ileri gitti`, yol1 > .3, yol1.toFixed(2) + ' m');
      dokun('pointerdown', R0.x, R0.y, 23); dokun('pointerup', R0.x, R0.y, 23); dokun('pointerdown', Gm.x, Gm.y, 24); kare(40); bak(`bölüm ${no}: geri vites`, d.vites === -1 && d.v < 0, `${d.vites} ${d.v.toFixed(2)}`); dokun('pointerup', Gm.x, Gm.y, 24);
      dokun('pointerdown', Fm.x, Fm.y, 25); kare(40); bak(`bölüm ${no}: frenle durdu`, d.v === 0, d.v.toFixed(2)); dokun('pointerup', Fm.x, Fm.y, 25);
      // hedefe koy (yan 4 cm, açı 0.8°, derinlik 6 cm), dur
      const h = d.B.hedef, s = d.sek, th = h.th + .8 * Math.PI / 180, bx = h.x + .06 * Math.cos(h.th) - .04 * Math.sin(h.th), by = h.y + .06 * Math.sin(h.th) + .04 * Math.cos(h.th);
      Object.assign(d, { x: bx - s.cx * Math.cos(th), y: by - s.cx * Math.sin(th), th, v: 0, st: 0 }); kare(40);
      bak(`bölüm ${no}: hazır, EL FRENİ yeşil PARK ET`, d.hazir && d.elb.classList.contains('hazir') && /PARK/.test(d.elb.textContent), `${d.hazir} ${d.elb.textContent}`);
      dugme(d.elb, 24); kare(2); bak(`bölüm ${no}: kart`, d.faz === 'kart', d.faz);
      const dv = d.devb; dugme(dv, 25); kare(1); bak(`bölüm ${no}: 0,8 sn'den önce DEVAM yutulur`, d.faz === 'kart', d.faz);
      kare(70); bak(`bölüm ${no}: kart kendi ilerlemez`, d.faz === 'kart' && d.bolum === no, `${d.faz} ${d.bolum}`); bak(`bölüm ${no}: düğme yazısı`, dv.textContent === (no < 3 ? 'DEVAM' : 'BİTİR'), dv.textContent);
      dugme(dv, 26); kare(1);
    }
    const o1 = oyunlar[0];
    bak('dokunmatik oyun bitti', prk === null && !document.getElementById('prk') && !!o1, prk);
    if (o1) { bak('panel metni', new RegExp(`Puanın: ${o1.puan} \\(${o1.sonuc.join(' \\+ ')}\\), rakip: 150`).test(o1.panel), o1.panel.slice(0, 120)); bak('üç özet satırı', o1.ozetSatir === 3, o1.ozetSatir); bak('ödül', o1.para - para0 === (o1.puan >= 150 ? 300 : 0), o1.para - para0); }
    // ikinci oyun: ✕ iki kez
    if (girisYolu(0)) { d = prk; kare(100); dugme(d.cikb, 30); kare(3); bak('ilk ✕: sürüyor, uyarı', !!prk && prk.cik > 0, prk && prk.cik); dugme(d.cikb, 31); kare(2);
      const o2 = oyunlar[oyunlar.length - 1]; bak('ikinci ✕: bitti', prk === null && !document.getElementById('prk'), prk); bak('bırakılan oyun paneli', o2 && /Puanın: 0 \(0 \+ 0 \+ 0\), rakip: 150/.test(o2.panel), o2 && o2.panel.slice(0, 100)); }
    T.bitir({ kalan, yol, yan, satir: sat, oyunlar });
  } catch (e) { T.bitir({ hata: String(e && e.stack || e), kalan, satir: sat, oyunlar }); }
})();
