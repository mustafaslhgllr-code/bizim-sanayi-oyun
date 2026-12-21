// c-pad.js — PARK kabulü P (TASARIM.md 9): direksiyon simidi, D / R vitesi, gaz ve fren pedalı, EL FRENİ, çok parmak, duraklama, kart sırasında gizlenme.
// Gerçek oyunu sürer (park.js), oyun dosyalarına dokunmaz. Her denetim "GEÇTİ" ya da "KALDI" satırı yazar; kalan = KALDI sayısı.
// Çalıştır (ikisi de geçmeli):
//   oyun-test.ps1 -Senaryo /model3d/cikti/park/c-pad.js -Ad park-c-pad-tel -Telefon
//   oyun-test.ps1 -Senaryo /model3d/cikti/park/c-pad.js -Ad park-c-pad-dik -Dik     (dik telefon: dokunuşlar ekran koordinatıyla [W - y, x] gönderilir)
(async () => {
  const sat = [], kutu = {}; let kalan = 0;
  const yuv = v => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v);
  const bak = (ad, deger, beklenen, tol = .02) => { const ok = typeof beklenen === 'number' ? typeof deger === 'number' && Math.abs(deger - beklenen) <= tol : deger === beklenen; if (!ok) kalan++; sat.push(`${ok ? 'GEÇTİ' : 'KALDI'} ${ad}: ${yuv(deger)} (beklenen ${beklenen})`); };
  const evet = (ad, ok, deger) => { if (!ok) kalan++; sat.push(`${ok ? 'GEÇTİ' : 'KALDI'} ${ad}: ${yuv(deger)}`); };
  try {
    T.rafDurdur();
    parkBaslat(1, PARKCI[1], T.araba('broadway'));
    const kare = n => { for (let i = 0; i < n && prk; i++) T.kare(parkKare, 1); };
    kare(80);                                                                      // giriş biter, sürüş başlar
    const d = prk, el = d.el, cv = d.cv, yan = typeof yanMi === 'function' && yanMi(), GW = document.documentElement.clientWidth, P = PRK;
    const R = el.getBoundingClientRect(), W = R.width, H = R.height;
    const rect = sel => { const r = el.querySelector(sel).getBoundingClientRect(); return { x: yuv(r.left - R.left), y: yuv(r.top - R.top), w: yuv(r.width), h: yuv(r.height) }; };
    for (const [ad, sel] of [['tek', '.prk-tek'], ['vit', '.prk-vit'], ['gaz', '.prk-gaz'], ['fren', '.prk-fren'], ['el', '.prk-el'], ['cik', '.prk-cik']]) kutu[ad] = rect(sel);
    const yaz = k => `${k.x},${k.y} ${k.w}x${k.h}`;
    // oyun koordinatındaki (#prk'ye göre) noktaya dokun: dik telefonda ekran noktası [W - y, x]
    const dokun = (tip, gx, gy, id, hedef = cv) => { const x = R.left + gx, y = R.top + gy; if (yan) T.isaret(hedef, tip, GW - y, x, id); else T.isaret(hedef, tip, x, y, id); };
    const merkez = k => [kutu[k].x + kutu[k].w / 2, kutu[k].y + kutu[k].h / 2];
    const [tx, ty] = merkez('tek'), [gx, gy] = merkez('gaz'), [fx, fy] = merkez('fren'), [ex, ey] = merkez('el'), G = d.gir;
    const vD = [kutu.vit.x + kutu.vit.w / 2, kutu.vit.y + kutu.vit.h / 4], vR = [kutu.vit.x + kutu.vit.w / 2, kutu.vit.y + kutu.vit.h * 3 / 4];
    const aci = (a, r = 60) => [tx + r * Math.cos(a * Math.PI / 180), ty + r * Math.sin(a * Math.PI / 180)];   // simidin merkezine göre açı (derece, 0 doğu, saat yönü artı)
    const simit = (id, a0, a1, adim = 30) => { const n = Math.ceil(Math.abs(a1 - a0) / adim); for (let i = 1; i <= n; i++) { const [x, y] = aci(a0 + (a1 - a0) * i / n); dokun('pointermove', x, y, id); } };
    const dondu = () => parseFloat(String(d.tekI.style.transform).replace(/^[^(]*\(/, ''));          // svg'nin dönüşü (derece)
    const gor = sel => getComputedStyle(el.querySelector(sel)).display;
    // 0) kutular (TASARIM 2) ve görünürlük
    if (W === 812 && H === 375) {
      bak('simit kutusu', yaz(kutu.tek), '14,215 150x150'); bak('vites kutusu', yaz(kutu.vit), '734,137 58x96'); bak('gaz kutusu', yaz(kutu.gaz), '734,245 58x118');
      bak('fren kutusu', yaz(kutu.fren), '638,285 84x78'); bak('EL FRENİ kutusu', yaz(kutu.el), '564,299 62x62'); bak('✕ kutusu', yaz(kutu.cik), '764,1 44x44');
    }
    for (const k of ['tek', 'vit', 'gaz', 'fren']) bak(`düzen kutusu = CSS kutusu (${k})`, yaz(d.dz[k]), yaz(kutu[k]), 0);
    bak('düzen kutusu = CSS kutusu (el)', yaz(d.dz.elk), yaz(kutu.el), 0);
    evet('kumandalar görünür', ['.prk-tek', '.prk-vit', '.prk-gaz', '.prk-fren', '.prk-el'].every(s => gor(s) !== 'none'), ['.prk-tek', '.prk-vit', '.prk-gaz', '.prk-fren', '.prk-el'].map(gor).join(','));
    // 1) simit: tepeden tut, saat yönünde 240° çevir (180°'yi aşan dönüş de sayılır), kilide kadar (330°), 30° geri; svg döner
    let [x, y] = aci(-90); dokun('pointerdown', x, y, 1); bak('simit tutuldu: değer 0', G.dir, 0); bak('simit tutuldu: tut', G.tut, true);
    simit(1, -90, 0); bak('simit 90° sağa', G.dir, 90 / 270);
    simit(1, 0, 150); bak('simit 240° sağa (180°yi aştı)', G.dir, 240 / 270);
    kare(1); bak('svg dönüşü = değer x 270°', dondu(), G.dir * 270, .6); bak('tutulurken simit ortaya dönmez', G.dir, 240 / 270);
    simit(1, 150, 240); bak('kilit: 330° çevrilse de 1', G.dir, 1);
    simit(1, 240, 210); bak('kilitten 30° geri hemen açılır', G.dir, 1 - 30 / 270);
    // merkeze çok yakın parmak açı okumaz; dışarı çıkınca sıçrama yok
    dokun('pointermove', tx + 3, ty + 2, 1); const dMerk = G.dir; [x, y] = aci(30); dokun('pointermove', x, y, 1); bak('merkezden geçince sıçrama yok', G.dir, dMerk, .001);
    simit(1, 30, -300); bak('ters yöne 330°: 0,889 - 330/270', G.dir, 240 / 270 - 330 / 270);
    simit(1, -300, -570); bak('270° daha: tam sol', G.dir, -1);
    simit(1, -570, -450); bak('120° geri: -1 + 120/270', G.dir, -1 + 120 / 270);
    { kare(1); const d0 = G.dir; dokun('pointerup', x, y, 1); bak('bırakınca tut kalkar', G.tut, false);
      kare(1); const d1 = G.dir; evet('bırakınca yavaşça döner (1 karede ne sıfır ne aynı)', d1 > d0 && d1 < 0, `${yuv(d0)} > ${yuv(d1)}`);
      kare(5); evet('döndükçe azalır', G.dir > d1 && G.dir < 0, yuv(G.dir)); kare(40); bak('0,75 sn sonra ortada', G.dir, 0, 1e-9); kare(1); bak('svg de ortada', dondu(), 0, .05); }
    // simidin dışı (boş yer) ve fazladan parmak simidi tutmaz
    dokun('pointerdown', W / 2, H * .6, 2); dokun('pointermove', W / 2 + 40, H * .6 + 40, 2); bak('boş yer: simit tutulmaz', d.pad.teker.id, null); dokun('pointerup', W / 2, H * .6, 2);
    [x, y] = aci(-90); dokun('pointerdown', x, y, 3); dokun('pointerdown', tx + 50, ty, 4); dokun('pointermove', tx, ty + 50, 4); bak('ikinci parmak simidi çevirmez', G.dir, 0, 1e-9);
    dokun('pointerup', tx, ty + 50, 4); bak('ikinci parmak kalkınca simit hâlâ tutulu', G.tut, true); dokun('pointerup', x, y, 3); bak('ilk parmak kalktı', G.tut, false);
    // 2) vites: R'ye dokun (araba duruyor: hemen takılır, ses olayı), D'ye dokun
    d.olayIz.length = 0; dokun('pointerdown', vR[0], vR[1], 5); dokun('pointerup', vR[0], vR[1], 5); bak('R seçildi', G.vites, -1); kare(1);
    bak('duran arabada R hemen takılır', d.vites, -1); evet('vites olayı', d.olayIz.includes('vites'), d.olayIz.join(',')); bak('vites kutusu R görünüşü', d.vitE.classList.contains('r'), true);
    bak('R seçmek saati başlatmaz', d.basladi, false);
    dokun('pointerdown', vD[0], vD[1], 6); dokun('pointerup', vD[0], vD[1], 6); bak('D seçildi', G.vites, 1); kare(1); bak('D takıldı', d.vites, 1); bak('vites kutusu D görünüşü', d.vitE.classList.contains('r'), false);
    kare(20);
    // 3) gaz: D'de duruştan, AF ile hızlanır; basılı pedal görünüşü
    { const x0 = d.x; dokun('pointerdown', gx, gy, 7); bak('gaz basılı', G.gaz, 1); kare(30); bak('30 kare gaz: hız AF·0,5', d.v, P.AF * .5, .06); bak('saat başladı', d.basladi, true);
      bak('gaz pedalı basılı görünür', d.gazE.classList.contains('on'), true); evet('ileri gitti', d.x > x0, yuv(d.x - x0));
      kare(150); bak('uzun gaz: son hız VF', d.v, P.VF, .01);
      // 4) süzülme: bırakınca motor freni (MOTOR), frenden belirgin yavaş
      dokun('pointerup', gx, gy, 7); bak('gaz bırakıldı', G.gaz, 0); bak('pedal bıraktı görünüşü', (kare(1), d.gazE.classList.contains('on')), false);
      const v0 = d.v; kare(30); const a = (v0 - d.v) / .5; bak('süzülme yavaşlaması (m/sn²)', a, P.MOTOR, .05); evet('süzülme frenden en az iki kat yavaş', a * 2 <= P.BR, yuv(a));
      bak('süzülürken fren lambası yanmaz', d.fren, false);
      // 5) fren: güçlü yavaşlama, durunca durur (sürünme yok)
      dokun('pointerdown', fx, fy, 8); bak('fren basılı', G.fren, true); const v1 = d.v; kare(6); bak('fren yavaşlaması BR', (v1 - d.v) / .1, P.BR, .1); bak('frenlerken fren lambası', d.fren, true);
      bak('fren pedalı basılı görünür', d.frenE.classList.contains('on'), true);
      kare(30); bak('frenle durdu', d.v, 0, 1e-9); const xs = d.x, ys = d.y; kare(60); bak('fren basılıyken kıpırdamaz', Math.hypot(d.x - xs, d.y - ys), 0, 1e-9);
      dokun('pointerup', fx, fy, 8); kare(60); bak('fren bırakılınca da durur (sürünme yok)', Math.hypot(d.x - xs, d.y - ys), 0, 1e-9); }
    // 6) gidişin tersine gaz önce frenler: ileri giderken R seç, gaza bas
    { dokun('pointerdown', gx, gy, 9); kare(50); dokun('pointerup', gx, gy, 9); const vIleri = d.v; evet('ileri gidiyor', vIleri > 1, yuv(vIleri));
      dokun('pointerdown', vR[0], vR[1], 10); dokun('pointerup', vR[0], vR[1], 10); kare(1); bak('giderken R seçilir ama takılmaz', `${G.vites} ${d.vites}`, '-1 1');
      dokun('pointerdown', gx, gy, 11); const v0 = d.v; kare(6); bak('ters gaz önce BR ile frenler', (v0 - d.v) / .1, P.BR, .1); evet('hâlâ ileri', d.v > 0 && d.vites === 1, yuv(d.v));
      kare(40); bak('durdu ve R takıldı', d.vites, -1); kare(30); evet('sonra geri gidiyor', d.v < -.3, yuv(d.v)); kare(120); bak('geri son hız VR', d.v, -P.VR, .01);
      dokun('pointerup', gx, gy, 11); dokun('pointerdown', fx, fy, 12); kare(30); dokun('pointerup', fx, fy, 12); bak('frenle durdu', d.v, 0, 1e-9);
      dokun('pointerdown', vD[0], vD[1], 13); dokun('pointerup', vD[0], vD[1], 13); kare(15); }
    // 7) iki parmak: simit + gaz birlikte; fazladan parmaklar yok sayılır; pedaldan pedala kayma
    { Object.assign(d, { x: 6, y: 3.3, th: 0, v: 0, st: 0 }); const th0 = d.th; [x, y] = aci(-90);
      dokun('pointerdown', x, y, 20); simit(20, -90, 45); dokun('pointerdown', gx, gy, 21); bak('iki parmak: simit', G.dir, .5); bak('iki parmak: gaz', G.gaz, 1);
      dokun('pointerdown', gx, gy - 20, 22); dokun('pointerup', gx, gy - 20, 22); bak('gazda ikinci parmak kalktı: gaz sürer', G.gaz, 1);
      dokun('pointerdown', fx, fy, 23); bak('üçüncü parmak frene: fren', G.fren, true); dokun('pointerup', fx, fy, 23); bak('fren kalktı', G.fren, false);
      kare(50); evet('sağa kırık + gaz: araba sağa döner (th artar)', d.th - th0 > .05, yuv(d.th - th0)); bak('simit tutulu kaldı', G.dir, .5);
      dokun('pointermove', fx, fy, 21); bak('gazdan frene kayan parmak: gaz bıraktı', G.gaz, 0); bak('gazdan frene kayan parmak: fren', G.fren, true);
      dokun('pointermove', gx, gy, 21); bak('frenden gaza geri kaydı', `${G.gaz} ${G.fren}`, '1 false');
      dokun('pointermove', W / 2, H / 2, 21); bak('pedaldan boş yere kayınca basılı kalır', G.gaz, 1);
      dokun('pointerup', W / 2, H / 2, 21); dokun('pointerup', x, y, 20); bak('hepsi kalktı', `${G.gaz} ${G.fren} ${G.tut}`, '0 false false'); kare(60); }
    // 8) duraklama: basılı pedallar ve simidin parmağı bırakılır; ilk dokunuş sadece devam ettirir; simit sonra ortaya döner
    { [x, y] = aci(-90); dokun('pointerdown', x, y, 30); simit(30, -90, 0); dokun('pointerdown', gx, gy, 31); dokun('pointerdown', fx, fy, 32);
      prkDurakla(d); bak('duraklama: gaz', G.gaz, 0); bak('duraklama: fren', G.fren, false); bak('duraklama: simit bırakıldı', `${G.tut} ${d.pad.teker.id} ${d.pad.gaz.id} ${d.pad.fren.id}`, 'false null null null');
      [x, y] = aci(-90); dokun('pointerdown', x, y, 33); bak('ilk dokunuş sadece devam ettirir', `${d.durdu} ${d.pad.teker.id}`, 'false null'); dokun('pointerup', x, y, 33);
      dokun('pointermove', gx, gy - 30, 30); bak('duraklamadan kalan parmak simidi çevirmez', G.tut, false);
      for (const id of [30, 31, 32]) dokun('pointerup', gx, gy, id); kare(60); bak('devamdan sonra simit ortada', G.dir, 0, 1e-9); }
    // 9) EL FRENİ: simit + gaz + EL FRENİ birlikte; EL FRENİ'nden kayınca bırakılır, geri kayınca yeniden basılır
    { [x, y] = aci(-90); dokun('pointerdown', x, y, 40); simit(40, -90, -60); dokun('pointerdown', gx, gy, 41); d.bas.el = false; dokun('pointerdown', ex, ey, 42, d.elb);
      bak('üç parmak: simit', G.dir, 30 / 270); bak('üç parmak: gaz', G.gaz, 1); bak('üç parmak: el', G.el, true); bak('EL basışı bayrağı', d.bas.el, true);
      kare(1); bak('basış bayrağı adımda silindi', d.bas.el, false); kare(20); bak('el freni gazdan güçlü: araba durur', Math.abs(d.v) < 1e-9, true);
      dokun('pointerleave', ex + 50, ey, 42, d.elb); bak('EL FRENİ dışına kaydı', G.el, false);
      dokun('pointerenter', ex, ey, 42, d.elb); bak('EL FRENİ üstüne geri kaydı', G.el, true); bak('yeniden basış bayrağı', d.bas.el, true);
      dokun('pointerup', ex, ey, 42, d.elb); bak('EL FRENİ kalktı', G.el, false);
      dokun('pointerdown', 20, 20, 43, d.elb); dokun('pointerdown', ex, ey, 44, d.elb); dokun('pointerup', 20, 20, 43, d.elb); bak('iki parmaktan biri kalktı: el', G.el, true); dokun('pointerup', ex, ey, 44, d.elb); bak('ikisi de kalktı: el', G.el, false);
      dokun('pointerup', gx, gy, 41); dokun('pointerup', x, y, 40); dokun('pointerdown', fx, fy, 45); kare(40); dokun('pointerup', fx, fy, 45); }
    // 10) düğmeye basmak kumandayı tutmaz; fare kumandayı tutmaz
    dokun('pointerdown', kutu.cik.x + 22, kutu.cik.y + 22, 50, d.cikb); bak('✕ basışı kumandaya gitmez', `${d.pad.teker.id} ${d.pad.gaz.id}`, 'null null'); dokun('pointerup', kutu.cik.x + 22, kutu.cik.y + 22, 50, d.cikb);
    cv.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 51, pointerType: 'mouse', buttons: 1, clientX: yan ? GW - (R.top + gy) : R.left + gx, clientY: yan ? R.left + gx : R.top + gy }));
    bak('fare gaza basmaz', d.pad.gaz.id, null);
    // 11) park et: ideal poza ışınla, gaza dokun (saat başlar), dur; EL FRENİ yeşil ve PARK ET; dokununca kart, kumandalar gizli, DEVAM görünür
    kare(10); const h = d.B.hedef, s = d.sek; Object.assign(d, { x: h.x - s.cx * Math.cos(h.th), y: h.y - s.cx * Math.sin(h.th), th: h.th, v: 0, st: 0, kdir: 0, basladi: false, t: 0, temas: 0, ceza: 0 });
    dokun('pointerdown', fx, fy, 60); dokun('pointerdown', gx, gy, 61); kare(2); dokun('pointerup', gx, gy, 61); dokun('pointerup', fx, fy, 60); kare(30);
    bak('fren + gaz: saat başladı ama araba kıpırdamadı', `${d.basladi} ${d.v}`, 'true 0');
    bak('hazır', d.hazir, true); bak('EL FRENİ yeşil', d.elb.classList.contains('hazir'), true); bak('EL FRENİ yazısı', d.elb.textContent, 'PARKET');
    dokun('pointerdown', ex, ey, 62, d.elb); kare(1); dokun('pointerup', ex, ey, 62, d.elb); kare(2);
    bak('kart açıldı', d.faz, 'kart'); bak('puan', d.sonuc[0], 100, 0);
    for (const [ad, sel] of [['simit', '.prk-tek'], ['vites', '.prk-vit'], ['gaz', '.prk-gaz'], ['fren', '.prk-fren'], ['EL FRENİ', '.prk-el']]) bak(`kartta ${ad} gizli`, gor(sel), 'none');
    bak('kartta DEVAM görünür', gor('.prk-devam'), 'block');
    const dv = rect('.prk-devam'); if (W === 812 && H === 375) bak('DEVAM kutusu', yaz(dv), '512,313 276x44');
    d.devb.click(); kare(1); bak('0,8 sn dolmadan DEVAM yutulur', d.faz, 'kart');
    kare(50); bak('DEVAM açıldı', d.devb.classList.contains('acik'), true); d.devb.click(); kare(1);
    bak('DEVAM ile 2. bölüm', `${d.bolum} ${d.faz}`, '2 giris'); bak('kumandalar yeniden görünür', gor('.prk-tek'), 'block'); bak('yeni bölüm D vitesinde', `${G.vites} ${d.vites}`, '1 1');
    // çıkış: ✕ iki kez (sonuç penceresi açılır)
    d.cikb.click(); kare(1); bak('ilk ✕: oyun sürer', !!prk, true); d.cikb.click(); T.kare(parkKare, 1); bak('ikinci ✕: oyun bitti', prk, null); bak('#prk kalktı', document.getElementById('prk'), null);
    const pb = document.getElementById('pbody'); bak('sonuç penceresi', /Puanın: 100 \(100 \+ 0 \+ 0\), rakip: 210/.test(pb ? pb.textContent : ''), true);
    T.bitir({ kalan, yan, ekran: `${W}x${H}`, kutu, satir: sat });
  } catch (e) { T.bitir({ hata: String(e && e.stack || e), kalan, satir: sat }); }
})();
