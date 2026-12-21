// d-pad.js — bağımsız doğrulayıcı, TASARIM 9 P ve 2 (kumanda kutuları): simit, D / R, gaz, fren, EL FRENİ. -Telefon ve -Dik ile çalıştır. Dik telefonda dokunuş ekran noktası [W - y, x].
// Kumandaları kendi ölçtüğü DOM kutularından bulur (park.js'in düzenine bakmaz); sonuçları oyunun durumundan (prk.gir, prk.v, prk.vites) okur.
(() => {
  const sat = []; let kalan = 0;
  const bak = (ad, v, b, tol = .02) => { const ok = typeof b === 'number' ? typeof v === 'number' && Math.abs(v - b) <= tol : v === b; if (!ok) kalan++; sat.push(`${ok ? 'GEÇTİ' : 'KALDI'} ${ad}: ${typeof v === 'number' ? Math.round(v * 1000) / 1000 : v} (beklenen ${b})`); };
  try {
    T.rafDurdur(); parkBaslat(0, PARKCI[0], T.araba('broadway')); const d = prk; for (let i = 0; i < 80; i++) T.kare(parkKare, 1);
    const kare = n => { for (let i = 0; i < n && prk; i++) T.kare(parkKare, 1); };
    const yan = typeof yanMi === 'function' && yanMi(), GW = document.documentElement.clientWidth, R = d.el.getBoundingClientRect(), W = R.width, H = R.height, G = d.gir;
    const kut = s => { const b = d.el.querySelector(s).getBoundingClientRect(); return [Math.round(b.left - R.left), Math.round(b.top - R.top), Math.round(b.width), Math.round(b.height)].join(','); };
    if (W === 812 && H === 375) { bak('.prk-tek kutu', kut('.prk-tek'), '14,215,150,150'); bak('.prk-vit kutu', kut('.prk-vit'), '734,137,58,96'); bak('.prk-gaz kutu', kut('.prk-gaz'), '734,245,58,118');
      bak('.prk-fren kutu', kut('.prk-fren'), '638,285,84,78'); bak('.prk-el kutu', kut('.prk-el'), '564,299,62,62'); bak('.prk-cik kutu', kut('.prk-cik'), '764,1,44,44'); }
    // kumandalar birbirine binmez, ekranın içinde
    { const k = ['.prk-tek', '.prk-vit', '.prk-gaz', '.prk-fren', '.prk-el', '.prk-cik'].map(s => kut(s).split(',').map(Number)); let bin = 0, dis = 0;
      for (let i = 0; i < k.length; i++) { const [x, y, w, h] = k[i]; if (x < 0 || y < 0 || x + w > W || y + h > H) dis++; for (let j = i + 1; j < k.length; j++) { const [a, b, c, e] = k[j]; if (x < a + c && a < x + w && y < b + e && b < y + h) bin++; } }
      bak('kumandalar üst üste binmez', bin, 0, 0); bak('kumandalar ekranın içinde', dis, 0, 0); }
    const P = (tip, x, y, id, h = d.cv) => { const cx = R.left + x, cy = R.top + y; if (yan) T.isaret(h, tip, GW - cy, cx, id); else T.isaret(h, tip, cx, cy, id); };
    const c = s => { const b = d.el.querySelector(s).getBoundingClientRect(); return [b.left - R.left + b.width / 2, b.top - R.top + b.height / 2, b.height]; };
    const [tx, ty] = c('.prk-tek'), [gx, gy] = c('.prk-gaz'), [fx, fy] = c('.prk-fren'), [ex, ey] = c('.prk-el'), [vx, vy, vh] = c('.prk-vit');
    const nokta = (a, r = 55) => [tx + r * Math.cos(a * Math.PI / 180), ty + r * Math.sin(a * Math.PI / 180)];
    const cevir = (id, a0, a1) => { const n = Math.ceil(Math.abs(a1 - a0) / 20); for (let i = 1; i <= n; i++) { const [x, y] = nokta(a0 + (a1 - a0) * i / n); P('pointermove', x, y, id); } };
    // SİMİT: tepeden tut; 200° sağ (180°yi aşan dönüş), 500° sağ (kilit), 100° sol; bırak: yavaşça ortaya
    let [x, y] = nokta(-90); P('pointerdown', x, y, 1); bak('simit tutuldu', `${G.tut} ${G.dir}`, 'true 0');
    cevir(1, -90, 110); bak('200° sağ', G.dir, 200 / 270);
    cevir(1, 110, 410); bak('500° sağ: tam kilit', G.dir, 1);
    cevir(1, 410, 310); bak('kilitten 100° geri', G.dir, 1 - 100 / 270);
    kare(30); bak('tutulurken sabit', G.dir, 1 - 100 / 270); { const t = parseFloat(String(d.tekI.style.transform).replace(/^[^(]*\(/, '')); bak('simit görüntüsü döndü (derece)', t, 170, .6); }
    bak('teker simidi izler (st)', d.st, 1 - 100 / 270, .01);
    P('pointerup', x, y, 1); const iz = []; for (let i = 0; i < 6; i++) { kare(3); iz.push(G.dir); }
    bak('bırakınca anında sıfırlanmaz', iz[0] > .3, true); bak('her adımda ortaya yaklaşır', iz.every((v, i) => i === 0 || v < iz[i - 1] || v === 0), true); kare(40); bak('sonunda ortada', G.dir, 0, 1e-9);
    // VİTES: R'nin ortasına, sonra D'nin ortasına dokun
    P('pointerdown', vx, vy + vh / 4, 2); P('pointerup', vx, vy + vh / 4, 2); kare(1); bak('R seçildi ve takıldı', `${G.vites} ${d.vites}`, '-1 -1');
    P('pointerdown', vx, vy - vh / 4, 3); P('pointerup', vx, vy - vh / 4, 3); kare(1); bak('D seçildi ve takıldı', `${G.vites} ${d.vites}`, '1 1'); kare(20);
    // GAZ: D'de ileri hızlanır; uzun basınca VF'de kalır
    { const x0 = d.x; P('pointerdown', gx, gy, 4); kare(60); bak('1 sn gaz: 2,2 m/sn', d.v, 2.2, .05); kare(60); bak('2 sn gaz: VF 3,5', d.v, 3.5, .01); bak('ileri gitti', d.x > x0, true); }
    // SÜZÜLME: bırak; 1 sn'de 2 m/sn düşer (motor freni), durmaz
    P('pointerup', gx, gy, 4); kare(60); bak('1 sn süzülme: 1,5 m/sn', d.v, 1.5, .05);
    // FREN: 7 m/sn² ile durur; durunca kıpırdamaz, bırakınca da
    P('pointerdown', fx, fy, 5); kare(6); bak('0,1 sn fren', d.v, .8, .05); kare(20); bak('durdu', d.v, 0, 1e-9); { const x1 = d.x; kare(60); bak('frende sürünme yok', d.x, x1, 1e-9); P('pointerup', fx, fy, 5); kare(60); bak('bırakınca da sürünme yok', d.x, x1, 1e-9); }
    // TERSİNE GAZ: ileri giderken R + gaz: önce frenler (vites D kalır), durunca R takılır, geri gider
    P('pointerdown', gx, gy, 6); kare(40); P('pointerup', gx, gy, 6); const vI = d.v; P('pointerdown', vx, vy + vh / 4, 7); P('pointerup', vx, vy + vh / 4, 7);
    P('pointerdown', gx, gy, 8); kare(3); bak('ters gaz: 3 karede 0,35 m/sn fren', vI - d.v, .35 + 1 / 60 * 2 * 0, .04); bak('ters gaz: vites hâlâ D', d.vites, 1);
    kare(60); bak('ters gaz: R takıldı, geri gidiyor', d.vites === -1 && d.v < 0, true); P('pointerup', gx, gy, 8); P('pointerdown', fx, fy, 9); kare(30); P('pointerup', fx, fy, 9);
    P('pointerdown', vx, vy - vh / 4, 10); P('pointerup', vx, vy - vh / 4, 10); kare(20);
    // İKİ PARMAK: simit + gaz; üçüncü parmak simide / gaza; boş yere dokunuş
    { const th0 = d.th; [x, y] = nokta(-90); P('pointerdown', x, y, 11); cevir(11, -90, 0); P('pointerdown', gx, gy, 12); P('pointerdown', tx + 40, ty + 40, 13); P('pointermove', tx - 40, ty + 40, 13);
      P('pointerdown', gx, gy + 20, 14); P('pointerup', gx, gy + 20, 14); P('pointerdown', W / 2, H / 2, 15); P('pointermove', W / 2 + 50, H / 2 + 50, 15);
      bak('iki parmak: simit 90°', G.dir, 1 / 3); bak('iki parmak: gaz basılı (fazla parmak kalktı)', G.gaz, 1); kare(40); bak('sağa dönerek ileri (th artar)', d.th - th0 > .03, true);
      [13, 15].forEach(i => P('pointerup', W / 2, H / 2, i)); bak('fazla parmaklar kalktı: simit', G.dir, 1 / 3); P('pointerup', gx, gy, 12); P('pointerup', x, y, 11); bak('hepsi kalktı', `${G.gaz} ${G.tut}`, '0 false'); }
    // DURAKLAMA: basılılar bırakılır
    P('pointerdown', gx, gy, 20); P('pointerdown', fx, fy, 21); [x, y] = nokta(-90); P('pointerdown', x, y, 22); dispatchEvent(new Event('pagehide'));
    bak('duraklama: hepsi bırakıldı', `${d.durdu} ${G.gaz} ${G.fren} ${G.tut}`, 'true 0 false false'); P('pointerdown', gx, gy, 23); bak('ilk dokunuş sadece devam ettirir', `${d.durdu} ${G.gaz}`, 'false 0');
    [20, 21, 22, 23].forEach(i => P('pointerup', gx, gy, i)); P('pointerdown', fx, fy, 24); kare(60); P('pointerup', fx, fy, 24);
    // EL FRENİ ile üç parmak; kaydırma; basılı olmayan pointerenter frenlemez
    [x, y] = nokta(-90); P('pointerdown', x, y, 30); P('pointerdown', gx, gy, 31); P('pointerdown', ex, ey, 32, d.elb); bak('3 parmak: simit, gaz, el', `${G.tut} ${G.gaz} ${G.el}`, 'true 1 true');
    P('pointerleave', ex + 60, ey, 32, d.elb); bak('EL FRENİ dışına kaydı', G.el, false); P('pointerenter', ex, ey, 32, d.elb); bak('geri kaydı', G.el, true); P('pointerup', ex, ey, 32, d.elb); bak('EL kalktı', G.el, false);
    d.elb.dispatchEvent(new PointerEvent('pointerenter', { bubbles: false, pointerId: 40, pointerType: 'touch', buttons: 0, clientX: 0, clientY: 0 })); bak('basılısız pointerenter', G.el, false);
    P('pointerup', x, y, 30); P('pointerup', gx, gy, 31); P('pointerdown', fx, fy, 33); kare(60); P('pointerup', fx, fy, 33);
    // fare kumanda tutmaz
    d.cv.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 50, pointerType: 'mouse', buttons: 1, clientX: yan ? GW - (R.top + gy) : R.left + gx, clientY: yan ? R.left + gx : R.top + gy })); bak('fare gaza basmaz', G.gaz, 0);
    // kartta kumandalar gizli
    { const h = d.B.hedef, s = d.sek; Object.assign(d, { x: h.x - s.cx * Math.cos(h.th), y: h.y - s.cx * Math.sin(h.th), th: h.th, v: 0, st: 0, basladi: true, temas: 0, ceza: 0 }); kare(30); }
    P('pointerdown', ex, ey, 70, d.elb); kare(2); P('pointerup', ex, ey, 70, d.elb); kare(2);
    const gor = s2 => getComputedStyle(d.el.querySelector(s2)).display; bak('kart', d.faz, 'kart');
    for (const s2 of ['.prk-tek', '.prk-vit', '.prk-gaz', '.prk-fren', '.prk-el']) bak(`kartta ${s2} gizli`, gor(s2), 'none'); bak('kartta DEVAM görünür', gor('.prk-devam') !== 'none', true);
    const dv = d.devb.getBoundingClientRect(); bak('DEVAM ekranda', dv.left >= R.left && dv.right <= R.right && dv.top >= R.top && dv.bottom <= R.bottom, true);
    parkBitir(true);
    T.bitir({ kalan, yan, ekran: `${W}x${H}`, satir: sat });
  } catch (e) { T.bitir({ hata: String(e && e.stack || e), kalan, satir: sat }); }
})();
