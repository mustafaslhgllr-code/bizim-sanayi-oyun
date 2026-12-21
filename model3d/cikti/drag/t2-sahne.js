// t2 (görsel + ses tasarımı): DRAG sahnesinin ÖN ÇİZİMİ. Oyun dosyası değil; tasarım önerisindeki ölçü, renk ve çizim sırasını
// gerçek araba resimleriyle dener, kareleri PNG olarak kaydeder. Mühendis buradaki katman ve çizim kodunu drag.js'e taşıyabilir.
// Çalıştırma: oyun-test.ps1 -Senaryo /model3d/cikti/drag/t2-sahne.js -Ad drag-t2-sahne [-Telefon] -Butce 40000 -Ek "sure=38000&araba=bmw&rakip=7"
// Ek seçenekler: araba, up (JSON), renk (# olmadan), spoiler, neon, rakip (RIVALS sırası), nitroX, anlar (isik:2.3,kalkis:3.5,vites,hiz,nitro,bitis), on (dosya adı öneki)
(async () => {
  const Q = T.q, dpr = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight, etiket = Q.get('etiket') || (w < 900 ? 'tel' : 'pc');
  const cv = document.createElement('canvas'); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); const g = cv.getContext('2d');

  /* ---------- ölçüler ---------- */
  const P = Math.min(.28 * h, w / 7.7), s = P / 105, ppm = P / 2.1;      // P: yakın şeritte 1 araba birimi kaç px; s: tasarım ölçeği (telefonda 1); ppm: metre başına px
  const Yn = h - 94 * s, Yf = Yn - 98 * s, Yh = Yn - 136 * s, Yb = Yn - 60 * s, Yk = Yn + 22 * s, KF = .86; // yakın teker çizgisi, uzak teker çizgisi, bordürün üstü, şerit çizgisi, yakın kenar çizgisi; uzak arabanın ölçeği
  const q = Math.min(2.2, s * dpr);                                       // katman çözünürlüğü: tasarım pikseli başına tuval pikseli (en çok 2.2: hiçbir tuval 3700 pikseli geçmez)
  let tohum = 11; const rs = () => { tohum = (tohum * 16807) % 2147483647; return (tohum - 1) / 2147483646; };
  const kat = (dw, dh, fn, k2 = 1) => { const c = document.createElement('canvas'); c.width = Math.round(dw * q * k2); c.height = Math.round(dh * q * k2); const k = c.getContext('2d'); k.scale(c.width / dw, c.height / dh); fn(k, dw, dh); c.dw = dw; c.dh = dh; return c; };
  const isik = (k, x, y, rx, ry, renk, a) => { k.save(); k.translate(x, y); k.scale(rx, ry); const f = k.createRadialGradient(0, 0, 0, 0, 0, 1); f.addColorStop(0, `rgba(${renk},${a})`); f.addColorStop(.45, `rgba(${renk},${a * .42})`); f.addColorStop(1, `rgba(${renk},0)`); k.fillStyle = f; k.fillRect(-1, -1, 2, 2); k.restore(); };
  // hız bulanıklığı: katmanın yatay sürülmüş kopyası (bir kez hazırlanır, hızlandıkça üstüne bindirilir)
  const bulanik = (src, yay, n = 16) => { const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const k = c.getContext('2d'), ad = yay * src.width / src.dw / n; for (let i = 0; i < n; i++) { k.globalAlpha = 1 / (i + 1); const dx = (i - n / 2) * ad; k.drawImage(src, dx, 0); k.drawImage(src, dx - src.width, 0); k.drawImage(src, dx + src.width, 0); } c.dw = src.dw; c.dh = src.dh; return c; };

  /* ---------- 1. gök (ekran ölçüsünde, sabit) ---------- */
  const gok = document.createElement('canvas'); gok.width = cv.width; gok.height = cv.height;
  { const k = gok.getContext('2d'); k.scale(dpr, dpr); const f = k.createLinearGradient(0, 0, 0, Yh); f.addColorStop(0, '#060919'); f.addColorStop(.3, '#0e1640'); f.addColorStop(.62, '#2b2a66'); f.addColorStop(.86, '#643c78'); f.addColorStop(1, '#a0566f'); k.fillStyle = f; k.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { k.fillStyle = `rgba(255,255,255,${.25 + rs() * .6})`; const r = (.5 + rs() * .8) * Math.max(1, s * .8); k.fillRect(rs() * w, rs() * Yh * .6, r, r); }
    const mx = w * .86, my = Math.max(64 * s, Yh * .3), mr = 13 * s; isik(k, mx, my, mr * 4.2, mr * 4.2, '255,240,200', .2); k.fillStyle = '#fff1c4'; k.beginPath(); k.arc(mx, my, mr, 0, 7); k.fill(); k.fillStyle = '#1a2150'; k.beginPath(); k.arc(mx + mr * .42, my - mr * .16, mr * .86, 0, 7); k.fill(); }

  /* ---------- 2. ufuk: şehir silüeti (çarpan .08) ---------- */
  const ufuk = kat(1200, 150, (k, W, H) => {
    k.fillStyle = '#2a2560'; k.beginPath(); k.moveTo(0, H); for (let x = 0; x <= W; x += 15) k.lineTo(x, H - 34 - 16 * Math.sin(x / W * Math.PI * 4) - 8 * Math.sin(x / W * Math.PI * 10 + 1)); k.lineTo(W, H); k.fill();
    for (let i = 0; i < 46; i++) { k.fillStyle = `rgba(255,214,150,${.3 + rs() * .5})`; const x = rs() * W; k.fillRect(x, H - 24 - rs() * 20 - 12 * Math.sin(x / W * Math.PI * 4), 1.3, 1.3); }
    let x = 6; while (x < W - 40) { const bw = 24 + rs() * 34, bh = 40 + rs() * 66; if (rs() < .8 && !(x > 470 && x < 640)) { k.fillStyle = rs() < .5 ? '#1c1c4e' : '#211f56'; k.fillRect(x, H - bh, bw, bh); k.fillStyle = '#17173f'; k.fillRect(x + bw * .3, H - bh - 5, bw * .25, 5);
        for (let a = 4; a < bw - 5; a += 7) for (let b = 7; b < bh - 8; b += 9) if (rs() < .17) { k.fillStyle = rs() < .8 ? 'rgba(255,214,122,.7)' : 'rgba(150,220,255,.65)'; k.fillRect(x + a, H - bh + b, 3, 4); } } x += bw + 3 + rs() * 12; }
    // cami: kubbe ve iki minare, şerefelerde yeşil ışık
    const cx = 555; k.fillStyle = '#1a1a4a'; k.fillRect(cx - 34, H - 44, 68, 44); k.beginPath(); k.arc(cx, H - 44, 27, Math.PI, 0); k.fill(); k.fillRect(cx - 1, H - 80, 2, 10);
    [-46, 46].forEach(d => { k.fillStyle = '#1a1a4a'; k.fillRect(cx + d - 2.5, H - 112, 5, 112); k.beginPath(); k.moveTo(cx + d - 3.5, H - 112); k.lineTo(cx + d, H - 132); k.lineTo(cx + d + 3.5, H - 112); k.fill(); k.fillRect(cx + d - 4.5, H - 84, 9, 3); k.fillStyle = '#5dffa0'; k.fillRect(cx + d - 4.5, H - 86, 9, 1.6); isik(k, cx + d, H - 85, 12, 8, '93,255,160', .5); });
    // verici kulesi
    k.strokeStyle = '#1c1c4e'; k.lineWidth = 2; k.beginPath(); k.moveTo(980, H); k.lineTo(986, H - 138); k.lineTo(992, H); k.stroke(); k.fillStyle = '#ff5a4a'; k.fillRect(984.5, H - 141, 3, 3); isik(k, 986, H - 140, 9, 9, '255,90,74', .6);
  });

  /* ---------- 3. arka sıra: fabrika, kavaklar, direkler (çarpan .35) ---------- */
  const arka = kat(1100, 124, (k, W, H) => {
    const c1 = '#161a44', c2 = '#11143a';
    k.fillStyle = c2; for (let i = 0; i < 16; i++) { const x = (i * 71 + 30 + rs() * 30) % W, hh = 60 + rs() * 44; k.beginPath(); k.ellipse(x, H - hh / 2 - 6, 6 + rs() * 3, hh / 2, 0, 0, 7); k.fill(); k.fillRect(x - 1, H - 10, 2, 10); } // kavaklar
    k.fillStyle = c1; k.fillRect(70, H - 84, 270, 84); k.beginPath(); for (let i = 0; i < 6; i++) { const x = 70 + i * 45; k.moveTo(x, H - 84); k.lineTo(x + 45, H - 84); k.lineTo(x + 45, H - 106); k.closePath(); } k.fill(); // testere çatılı fabrika
    k.fillStyle = 'rgba(255,214,122,.55)'; for (let i = 0; i < 9; i++) if (i % 3 !== 1) k.fillRect(84 + i * 28, H - 76, 14, 7);
    k.fillStyle = c1; k.fillRect(372, H - 120, 11, 120); k.fillStyle = '#ff5a4a'; k.fillRect(376, H - 123, 3, 3); // baca
    k.fillStyle = c1; k.fillRect(470, H - 78, 180, 78); k.fillRect(520, H - 96, 70, 18); k.fillStyle = 'rgba(255,214,122,.5)'; k.fillRect(484, H - 70, 10, 6); k.fillRect(600, H - 70, 10, 6); k.fillRect(540, H - 90, 8, 5);
    k.fillStyle = c1; k.beginPath(); k.ellipse(720, H - 104, 24, 12, 0, 0, 7); k.fill(); k.fillRect(700, H - 104, 3, 104); k.fillRect(737, H - 104, 3, 104); k.fillRect(718, H - 104, 3, 104); // su deposu
    // reklam panosu
    k.fillStyle = c2; k.fillRect(866, H - 80, 4, 80); k.fillRect(946, H - 80, 4, 80); k.fillStyle = '#ffc629'; k.fillRect(846, H - 122, 124, 42); k.fillStyle = '#14182e'; k.fillRect(849, H - 119, 118, 36); k.fillStyle = '#ffc629'; k.font = '900 13px "Segoe UI", Arial'; k.textAlign = 'center'; k.fillText('USTA HARİTALAR', 908, H - 103); k.font = '700 8px "Segoe UI", Arial'; k.fillStyle = '#fff'; k.fillText('Reklam ver, müşteri gelsin', 908, H - 91); isik(k, 908, H - 100, 100, 46, '255,198,41', .16);
    k.strokeStyle = 'rgba(170,180,230,.3)'; k.lineWidth = .8; k.fillStyle = c2; for (let x = 20; x < W; x += 220) { k.fillRect(x - 1.5, H - 112, 3, 112); k.fillRect(x - 12, H - 108, 24, 2.5); k.beginPath(); k.moveTo(x - 10, H - 107); k.quadraticCurveTo(x + 100, H - 92, x + 210, H - 107); k.moveTo(x + 10, H - 107); k.quadraticCurveTo(x + 120, H - 94, x + 230, H - 107); k.stroke(); }
  });

  /* ---------- 4. sanayi dükkânları (çarpan .82) ---------- */
  // [tabela, genişlik, duvar, tabela rengi, yazı rengi, tip: 0 kepenk kapalı, 1 açık atölye, 2 çay ocağı, çatı: 0 yok, 1 güneş enerjisi, 2 çanak anten]
  const DUKKAN = [['LASTİKÇİ', 190, '#3d4468', '#f58a1f', '#1d2440', 1, 1], ['OTO ELEKTRİK', 170, '#4a4563', '#2f7fd6', '#ffffff', 0, 0], ['EGZOZCU', 160, '#3a4a5e', '#e4432f', '#ffffff', 0, 2], ['ÇAY OCAĞI', 150, '#4d4853', '#1f9a8a', '#ffffff', 2, 0], ['KAPORTA BOYA', 210, '#3f4565', '#ffc629', '#1d2440', 0, 1], ['ROT BALANS', 180, '#48425e', '#6cb644', '#14182e', 1, 0], ['OTO YIKAMA', 190, '#394a60', '#38c8ff', '#0b1030', 0, 2], ['YEDEK PARÇA', 180, '#4a4658', '#8450b8', '#ffffff', 0, 1], ['TORNA TESVİYE', 170, '#434a66', '#e86a9e', '#14182e', 1, 0]];
  const parkli = (k, look, x, y, px) => { const t = document.createElement('canvas'); t.width = Math.ceil(px * 2.6 * q); t.height = Math.ceil(px * 1.5 * q); const a = t.getContext('2d'); a.scale(q, q); a.translate(px * 1.3, px * 1.42); a.scale(px, -px); try { drawCarSide(a, look, 0); } catch (e) { return; } a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'source-atop'; a.fillStyle = 'rgba(16,20,52,.5)'; a.fillRect(0, 0, t.width, t.height); k.fillStyle = 'rgba(0,0,0,.4)'; k.beginPath(); k.ellipse(x, y, px * 1.15, 3, 0, 0, 7); k.fill(); k.drawImage(t, x - px * 1.3, y - px * 1.42, px * 2.6, px * 1.5); };
  const dukkan = kat(1680, 132, (k, W, H) => {
    let x = 4; DUKKAN.forEach(([ad, dw, renk, tb, ty, tip, cati], i) => {
      const hh = 86 + rs() * 18, y0 = H - hh;
      k.fillStyle = renk; k.fillRect(x, y0, dw, hh); const f = k.createLinearGradient(0, y0, 0, H); f.addColorStop(0, 'rgba(8,10,30,.42)'); f.addColorStop(.6, 'rgba(8,10,30,.08)'); f.addColorStop(1, 'rgba(255,190,120,.12)'); k.fillStyle = f; k.fillRect(x, y0, dw, hh);
      k.fillStyle = shade(renk, .62); k.fillRect(x - 2, y0 - 5, dw + 4, 7); k.fillStyle = shade(renk, .8); k.fillRect(x, H - 7, dw, 7);
      if (cati === 1) { k.fillStyle = '#20264a'; k.beginPath(); k.ellipse(x + dw * .7, y0 - 16, 13, 5.5, 0, 0, 7); k.fill(); k.fillRect(x + dw * .7 - 12, y0 - 11, 2, 7); k.fillRect(x + dw * .7 + 10, y0 - 11, 2, 7); k.fillStyle = '#2c3566'; k.beginPath(); k.moveTo(x + dw * .7 - 22, y0 - 5); k.lineTo(x + dw * .7 + 2, y0 - 14); k.lineTo(x + dw * .7 + 6, y0 - 11); k.lineTo(x + dw * .7 - 16, y0 - 5); k.fill(); }
      if (cati === 2) { k.strokeStyle = '#20264a'; k.lineWidth = 2; k.beginPath(); k.arc(x + dw * .3, y0 - 13, 8, .5, 3.3); k.stroke(); k.fillStyle = '#20264a'; k.fillRect(x + dw * .3 - 1, y0 - 12, 2, 8); }
      const kw = dw * .56, kx = x + 14, kh = 50, ky = H - kh - 2;
      if (tip) { const a = k.createLinearGradient(0, ky, 0, H); a.addColorStop(0, tip === 2 ? '#ffe9a8' : '#ffd98a'); a.addColorStop(1, tip === 2 ? '#e8a04a' : '#c97a2e'); k.fillStyle = a; k.fillRect(kx, ky, kw, kh); k.fillStyle = 'rgba(40,24,20,.55)';
        if (tip === 1) { k.fillRect(kx + 8, ky + 8, kw * .3, 3); k.fillRect(kx + 8, ky + 18, kw * .3, 3); k.fillRect(kx + kw * .5, ky + 22, kw * .4, 4); k.fillRect(kx + kw * .58, ky + 26, 3, kh - 26); k.fillRect(kx + kw * .8, ky + 26, 3, kh - 26); }
        else { [.25, .5, .78].forEach(u => { const px = kx + kw * u; k.beginPath(); k.arc(px, ky + 25, 4.5, 0, 7); k.fill(); k.fillRect(px - 5, ky + 29, 10, 21); }); }
        k.fillStyle = shade(renk, .5); k.fillRect(kx, ky, kw, 7); isik(k, kx + kw / 2, H - 2, kw * .8, 12, '255,200,120', .35); }
      else { k.fillStyle = '#272c48'; k.fillRect(kx, ky, kw, kh); k.fillStyle = 'rgba(255,255,255,.055)'; for (let b = ky + 2; b < H - 3; b += 4) k.fillRect(kx, b, kw, 1); k.fillStyle = '#1b1f38'; k.fillRect(kx + kw / 2 - 3, H - 9, 6, 5);
        if (i % 2) { k.strokeStyle = 'rgba(255,95,168,.5)'; k.lineWidth = 2; k.lineCap = 'round'; k.beginPath(); k.moveTo(kx + 12, ky + 30); k.bezierCurveTo(kx + 22, ky + 8, kx + 30, ky + 42, kx + 42, ky + 18); k.bezierCurveTo(kx + 50, ky + 8, kx + 56, ky + 36, kx + 66, ky + 22); k.stroke(); } }
      // tabela
      const tw = dw - 22, tx = x + 11, tyy = y0 + 9; isik(k, tx + tw / 2, tyy + 9, tw * .75, 30, [1, 3, 5].map(j => parseInt(tb.slice(j, j + 2), 16)).join(), .3);
      k.fillStyle = shade(tb, .55); k.beginPath(); k.roundRect(tx - 1.5, tyy - 1.5, tw + 3, 21, 4); k.fill(); k.fillStyle = tb; k.beginPath(); k.roundRect(tx, tyy, tw, 18, 3); k.fill();
      k.fillStyle = ty; k.font = '900 12px "Segoe UI", Arial'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(ad, tx + tw / 2, tyy + 9.5);
      // pencere, klima, lastik yığını, varil
      const px = kx + kw + 12; if (dw - (px - x) > 34) { k.fillStyle = tip ? '#ffd98a' : '#1d2342'; k.fillRect(px, ky + 4, 26, 20); k.fillStyle = shade(renk, .6); k.fillRect(px + 12, ky + 4, 2, 20); k.fillRect(px, ky + 13, 26, 2); k.fillStyle = '#8e95ad'; k.fillRect(px + 4, ky - 12, 18, 10); k.fillStyle = '#5a6078'; k.fillRect(px + 6, ky - 10, 14, 6); }
      if (i % 3 === 0) { k.fillStyle = '#14161f'; for (let t = 0; t < 4; t++) { k.beginPath(); k.ellipse(x + dw - 16, H - 5 - t * 6, 11, 4.2, 0, 0, 7); k.fill(); } k.fillStyle = '#2a2d3b'; for (let t = 0; t < 4; t++) { k.beginPath(); k.ellipse(x + dw - 16, H - 6 - t * 6, 5, 1.6, 0, 0, 7); k.fill(); } }
      if (i % 3 === 1) { k.fillStyle = '#2f6fb8'; k.fillRect(x + dw - 24, H - 22, 14, 22); k.fillStyle = '#1d4a86'; k.fillRect(x + dw - 24, H - 15, 14, 2); k.fillRect(x + dw - 24, H - 8, 14, 2); }
      x += dw + 8;
    });
    // kaldırıma park etmiş arabalar: oyunun kendi arabaları, gece tonunda
    [['murat', '#f4efe2', 250], ['vosvos', '#6cb644', 640], ['r12', '#9aa5b1', 1010], ['broadway', '#2c3f8f', 1420]].forEach(([m, c, px]) => parkli(k, { m, c, rim: 0 }, px, H - 1, 50));
  });
  const dukkanB = bulanik(dukkan, 70);

  /* ---------- 5. yol karosu: 28 metre (çarpan 1). Satırlar: 0-9 bordür, 38 uzak teker çizgisi, 76 şerit çizgisi, 136 yakın teker çizgisi, 155 kenar çizgisi ---------- */
  const YOLB = 28, yolH = 158;
  const yol = kat(YOLB * 50, yolH, (k, W, H) => {
    const f = k.createLinearGradient(0, 9, 0, H); f.addColorStop(0, '#252834'); f.addColorStop(1, '#363b49'); k.fillStyle = f; k.fillRect(0, 0, W, H);
    for (let i = 0; i < 5200; i++) { k.fillStyle = `rgba(${rs() < .5 ? '255,255,255' : '0,0,0'},${rs() * .07})`; k.fillRect(rs() * W, 9 + rs() * (H - 9), 1.3, 1.3); }
    [[130, 44, 210, 28], [560, 100, 150, 30], [930, 16, 120, 40], [1180, 96, 170, 36]].forEach(([x, y, a, b], i) => { k.fillStyle = i % 2 ? 'rgba(0,0,0,.13)' : 'rgba(255,255,255,.035)'; k.fillRect(x, y, a, b); k.strokeStyle = 'rgba(0,0,0,.2)'; k.lineWidth = 1; k.strokeRect(x, y, a, b); }); // yamalar
    k.strokeStyle = 'rgba(0,0,0,.3)'; k.lineWidth = 1; k.beginPath(); k.moveTo(420, 20); k.lineTo(450, 44); k.lineTo(440, 70); k.lineTo(476, 96); k.moveTo(1060, 80); k.lineTo(1090, 92); k.lineTo(1130, 86); k.stroke(); // çatlaklar
    [[340, 58, 30], [820, 118, 38], [1290, 50, 24]].forEach(([x, y, r]) => { k.fillStyle = 'rgba(8,8,14,.22)'; k.beginPath(); k.ellipse(x, y, r, r * .22, 0, 0, 7); k.fill(); }); // yağ lekeleri
    [22, 35, 112, 133].forEach(y => { k.fillStyle = 'rgba(8,8,12,.15)'; k.fillRect(0, y, W, 5); });                        // lastik izleri: her şeritte iki koyu bant
    k.globalCompositeOperation = 'lighter'; isik(k, W / 2, 30, 340, 70, '255,180,100', .24); isik(k, W / 2, 16, 120, 22, '255,200,130', .2); k.globalCompositeOperation = 'source-over'; // sokak lambasının yere vuran ışığı (lamba karonun ortasında)
    k.fillStyle = 'rgba(10,12,24,.5)'; k.beginPath(); k.ellipse(W / 2 + 150, 19, 46, 5, 0, 0, 7); k.fill(); k.fillStyle = 'rgba(255,200,130,.3)'; k.beginPath(); k.ellipse(W / 2 + 140, 19, 12, 3, 0, 0, 7); k.fill(); // su birikintisi
    k.fillStyle = '#1c1e27'; k.beginPath(); k.ellipse(1000, 90, 15, 5, 0, 0, 7); k.fill(); k.strokeStyle = 'rgba(255,255,255,.1)'; k.stroke(); k.fillStyle = '#15161d'; k.fillRect(250, 11, 26, 5); // rögar kapağı, mazgal
    for (let x = 0; x < W; x += 50) { k.fillStyle = (x / 50) % 2 ? '#191b24' : '#b98d17'; k.fillRect(x, 0, 50, 9); } k.fillStyle = 'rgba(255,255,255,.16)'; k.fillRect(0, 0, W, 1.5); k.fillStyle = 'rgba(0,0,0,.4)'; k.fillRect(0, 9, W, 2.5); // sarı siyah bordür
    k.fillStyle = 'rgba(232,226,208,.5)'; k.fillRect(0, H - 3, W, 3); for (let i = 0; i < 40; i++) { k.fillStyle = '#363b49'; k.fillRect(rs() * W, H - 3, 6 + rs() * 22, 3); } // yakın kenar çizgisi (yıpranmış)
  });
  const yolB = bulanik(yol, 110);
  // kalkış bölgesi: yılların lastik izi ve elle çekilmiş çizgi. Çizgi x = 200'de; yarım çözünürlük
  const kalkisIz = kat(1500, 149, (k, W, H) => {
    const x0 = 200; [[12, 7], [25, 7], [102, 8], [123, 8]].forEach(([y, kal]) => { const f = k.createLinearGradient(x0 - 60, 0, W, 0); f.addColorStop(0, 'rgba(6,6,9,0)'); f.addColorStop(.05, 'rgba(6,6,9,.6)'); f.addColorStop(.5, 'rgba(6,6,9,.3)'); f.addColorStop(1, 'rgba(6,6,9,0)'); k.fillStyle = f; k.fillRect(x0 - 60, y - 1, W, kal); });
    k.fillStyle = 'rgba(240,236,224,.85)'; k.fillRect(x0 - 5, 2, 10, H - 4); for (let i = 0; i < 40; i++) { k.fillStyle = 'rgba(44,48,60,.7)'; k.fillRect(x0 - 5 + rs() * 9, 2 + rs() * H, 1 + rs() * 2.5, 1 + rs() * 4); }
  }, .5);
  const bitisBant = kat(60, 149, (k, W, H) => { const a = 12, b = H / 20; for (let i = 0; i < 5; i++) for (let j = 0; j < 20; j++) { k.fillStyle = (i + j) % 2 ? 'rgba(236,231,218,.82)' : 'rgba(18,20,27,.7)'; k.fillRect(i * a, j * b, a, b + .3); } k.fillStyle = 'rgba(44,48,60,.5)'; for (let i = 0; i < 40; i++) k.fillRect(rs() * W, rs() * H, 3 + rs() * 6, 1 + rs() * 3); });

  /* ---------- 6. direk, ışık, seyirci, süs ampulleri, sis topu, far ışığı, vinyet ---------- */
  const direk = kat(70, 176, (k, W, H) => { k.fillStyle = '#2b3048'; k.fillRect(32, 20, 5, H - 20); k.fillStyle = 'rgba(255,200,140,.25)'; k.fillRect(32, 20, 1.5, H - 20); k.fillStyle = '#20243a'; k.fillRect(29, H - 14, 11, 14); k.strokeStyle = '#2b3048'; k.lineWidth = 4; k.lineCap = 'round'; k.beginPath(); k.moveTo(34.5, 22); k.quadraticCurveTo(36, 8, 54, 9); k.stroke(); k.fillStyle = '#3a4060'; k.beginPath(); k.roundRect(46, 5, 22, 7, 3); k.fill(); k.fillStyle = '#ffe9b0'; k.beginPath(); k.roundRect(49, 10, 16, 3.5, 1.5); k.fill(); });
  const direkIsik = kat(260, 200, (k, W, H) => { isik(k, 130, 22, 120, 60, '255,190,110', .5); isik(k, 130, 20, 26, 20, '255,236,190', .9); const f = k.createLinearGradient(0, 24, 0, H); f.addColorStop(0, 'rgba(255,196,120,.2)'); f.addColorStop(1, 'rgba(255,196,120,0)'); k.fillStyle = f; k.beginPath(); k.moveTo(118, 24); k.lineTo(142, 24); k.lineTo(240, H); k.lineTo(20, H); k.fill(); });
  const insan = (k, x, y, boy, renk, kol) => { k.fillStyle = renk; k.beginPath(); k.arc(x, y - boy + 4, 4, 0, 7); k.fill(); k.beginPath(); k.roundRect(x - 4.5, y - boy + 8, 9, boy * .48, 3); k.fill(); k.fillRect(x - 4, y - boy * .46, 3.4, boy * .46); k.fillRect(x + .6, y - boy * .46, 3.4, boy * .46); if (kol) { k.save(); k.translate(x + 3, y - boy + 11); k.rotate(-2.2 * kol); k.fillRect(0, -1.5, 13, 3); k.restore(); } };
  const seyirci = kat(700, 50, (k, W, H) => { for (let i = 0; i < 30; i++) { const x = 12 + i * 23 + rs() * 9, boy = 34 + rs() * 9; if (rs() < .15) continue; insan(k, x, H, boy, ['#1a2044', '#222a52', '#2a2444', '#1d2a4a'][i % 4], rs() < .3 ? (rs() < .5 ? 1 : -.25) : 0); if (rs() < .22) { k.fillStyle = '#dff2ff'; k.fillRect(x + 5, H - boy + 9, 2.5, 4); isik(k, x + 6, H - boy + 11, 9, 9, '200,235,255', .5); } } });
  const AMPUL = ['#ff5a4a', '#ffd24a', '#5dff72', '#38c8ff', '#ff5fa8'];
  const puf = (() => { const c = document.createElement('canvas'); c.width = c.height = 96; const k = c.getContext('2d'); [[48, 50, 40, .5], [34, 40, 26, .4], [62, 42, 24, .4], [44, 62, 24, .35], [60, 60, 22, .3]].forEach(([x, y, r, a]) => { const f = k.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(255,255,255,${a})`); f.addColorStop(.6, `rgba(255,255,255,${a * .5})`); f.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = f; k.fillRect(0, 0, 96, 96); }); return c; })();
  const farIsik = kat(470, 70, (k, W, H) => { const f = k.createLinearGradient(0, 0, W, 0); f.addColorStop(0, 'rgba(255,244,200,.22)'); f.addColorStop(.35, 'rgba(255,244,200,.08)'); f.addColorStop(1, 'rgba(255,244,200,0)'); k.fillStyle = f; k.beginPath(); k.moveTo(0, 21); k.lineTo(W, 6); k.lineTo(W, H - 6); k.lineTo(0, 29); k.fill(); isik(k, 230, H - 9, 230, 9, '255,240,190', .3); isik(k, 4, 25, 18, 13, '255,250,220', .9); });
  const vinyet = (() => { const c = document.createElement('canvas'); c.width = Math.ceil(w / 4); c.height = Math.ceil(h / 4); const k = c.getContext('2d'), f = k.createRadialGradient(c.width / 2, c.height * .55, Math.min(c.width, c.height) * .42, c.width / 2, c.height * .55, Math.max(c.width, c.height) * .78); f.addColorStop(0, 'rgba(6,8,20,0)'); f.addColorStop(1, 'rgba(6,8,20,.62)'); k.fillStyle = f; k.fillRect(0, 0, c.width, c.height); return c; })();

  /* ---------- yarış durumu (fizik race.js'ten; sürücü basit bir bot) ---------- */
  const up = JSON.parse(Q.get('up') || '{}'), car = Q.get('araba') ? T.araba(Q.get('araba'), up, Q.get('renk') ? '#' + Q.get('renk') : '#2f7fd6') : S.cars[0];
  if (Q.get('spoiler')) car.spoiler = +Q.get('spoiler'); if (Q.get('neon')) car.neon = +Q.get('neon');
  const ri = +(Q.get('rakip') || 0), rv = RIVALS[ri], me = carRunner(car), foe = makeRunner({ m: rv.car, c: rv.c, rim: 1, spoiler: rv.perf > 200 ? wingAt(rv.car, 2) : 0 }, rv.perf, { tires: 2 });
  const mm = MODELS[car.m], fm = MODELS[rv.car], YESIL = 3, TEPKI = .16, perf = me.perf;
  const d = { t: 0, kamX: 0, kacis: 0, kadraj: true, z: 1, ax: w * .42, egim: 0, egimV: 0, ivme: 0, sars: 0, kay: 0, spinA: .01, spinO: .01, spinR: .01, duman: [], kiv: [], yazi: [], alev: 0, devir: .12, nitroT: 0, flas: 0, bitis: 0, vitesPop: 0, tepki: 0 };
  const yaziEkle = (t, c, buyuk) => { d.yazi = [{ t, c, life: 1, buyuk }]; }; // tek yazı yeri: yenisi eskisinin yerini alır (şerit ile rakibin tavanı arasında tek satırlık yer var)
  function adim(dt) {
    d.t += dt; const tg = d.t - YESIL;
    if (!me.go && tg >= TEPKI) { me.go = true; d.tepki = TEPKI; d.kay = Math.min(1, .45 + perf / 500); yaziEkle('SÜPER KALKIŞ!', '#ffd24a', true); d.sars = 5; }
    if (!foe.go && tg >= .2 + (1 - rv.skill) * .45) foe.go = true;
    const v0 = me.v; stepRunner(me, dt); stepRival(foe, dt, rv.skill);
    if (me.go && rpmOf(me) >= .885 && me.g < 4 && me.cut <= 0) { const r = shiftGear(me); if (r) { yaziEkle(r, r[0] === 'M' ? '#6fdc7a' : '#fff', r[0] === 'M'); d.alev = .16; d.vitesPop = 1; d.sars = Math.max(d.sars, 1.6); } }
    if (me.go && me.x > +(Q.get('nitroX') || 60) && me.nitroLeft > 0 && !me.nitroOn) { me.nitroOn = true; yaziEkle('NİTROOO!', '#38e0ff', true); d.sars = 4; }
    d.ivme += ((me.v - v0) / dt - d.ivme) * Math.min(1, dt * 12);
    if (!d.bitis && (me.x >= RACE_LEN || foe.x >= RACE_LEN)) { d.bitis = d.t; d.flas = 1; d.kazandi = me.x >= foe.x; }
  }
  function gorsel(dt) { // kamera, gövde, parçacıklar: sadece görüntü
    const nit = me.nitroOn && me.nitroLeft > 0;
    // devir ibresi: ışıkta gaz verilirken bantta dalgalanır
    if (!me.go) { const hedef = d.t > .7 ? .6 + .06 * Math.sin(d.t * 5.3) + .03 * Math.sin(d.t * 13) : .12; d.devir += (hedef - d.devir) * Math.min(1, dt * 6); } else d.devir += (Math.min(1.04, rpmOf(me)) - d.devir) * Math.min(1, dt * 22);
    // gövde eğimi (yay): ivmeyle arkaya yatar, vites kesintisinde öne eğilir; ışıkta gaz verirken titrer
    const eh = (me.go ? .036 * Math.tanh(d.ivme / 6) : 0) + (!me.go && d.t > .7 ? .006 * Math.sin(d.t * 40) * d.devir : 0);
    d.egimV += ((eh - d.egim) * 200 - d.egimV * 13) * dt; d.egim += d.egimV * dt;
    // kamera: ivmede araba öne kaçar (en çok 1,6 m), vites kesintisinde hafif geri düşer
    d.kacis += (1.6 * Math.tanh(d.ivme / 14) - d.kacis) * (1 - Math.exp(-dt / .22)); d.kamX = me.x - d.kacis;
    // rakip kadraja sığıyorsa (11 m geride .. 14 m önde) araba yana kayar ve kamera uzaklaşır; sığmıyorsa normal kadraja döner
    const fark = foe.x - me.x; d.kadraj = d.kadraj ? fark > -11.5 && fark < 14.5 : fark > -10.5 && fark < 13.5;
    const axH = w * (d.kadraj ? Math.max(.28, Math.min(.56, .42 - .012 * fark)) : .42);
    d.ax += (axH - d.ax) * (1 - Math.exp(-dt / .5));
    const hz = Math.min(1, me.v / 45), zGap = !d.kadraj ? 1 : fark >= 0 ? (w - axH) / ((fark + 1.5) * ppm) : axH / ((-fark + 1) * ppm), zHiz = 1 - .14 * hz * hz * (3 - 2 * hz);
    const zH = Math.max(.72, Math.min(1, zGap, zHiz)) * (nit ? .95 : 1); d.z += (zH - d.z) * (1 - Math.exp(-dt / .6)); // .72'den uzağa gitme: araba küçülmesin
    // teker dönüşü: ön teker yuvarlanır, arka teker patinajda daha hızlı (saniyede en çok 30 radyan: jant kolları titremesin)
    d.kay = Math.max(0, d.kay - dt / (.5 + .8 * Math.min(1, perf / 400)));
    d.spinO -= Math.min(me.v / .47, 30) * dt; d.spinA -= (Math.min(me.v / .47, 30) + d.kay * 34) * dt; d.spinR -= Math.min(foe.v / .47, 30) * dt;
    // duman: arka tekerin yere değdiği yerden
    const arkaX = me.x - (frontX(mm) - mm.wheels[0]) * 2.1;
    if (d.kay > .02) for (let n = 0; n < 70 * d.kay * dt + Math.random() * .6; n++) if (d.duman.length < 70) d.duman.push({ x: arkaX - Math.random() * .4, y: .08 + Math.random() * .12, vx: -(1.5 + Math.random() * 3.5) + me.v * .25, vy: .4 + Math.random() * 1.2, r: .16 + Math.random() * .22, life: 1, hiz: .55 + Math.random() * .4, on: Math.random() < .4 });
    // egzoz pufları: ışıkta gaz verirken
    if (!me.go && d.t > .7 && Math.random() < dt * 14) d.duman.push({ x: me.x - (frontX(mm) - rearX(mm)) * 2.1 - .1, y: .42, vx: -1.2 - Math.random(), vy: .25 + Math.random() * .3, r: .1, life: .7, hiz: 1.3, on: false, koyu: true });
    d.duman.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 1.6 * dt; p.r += dt * (p.koyu ? .5 : 1.3); p.life -= dt * p.hiz; }); d.duman = d.duman.filter(p => p.life > 0);
    // kıvılcım: nitroda ve vites alevinde egzozdan
    if ((nit && Math.random() < dt * 40) || (d.alev > .1 && Math.random() < dt * 90)) d.kiv.push({ x: me.x - (frontX(mm) - rearX(mm)) * 2.1, y: .42, vx: me.v - 6 - Math.random() * 8, vy: (Math.random() - .3) * 3, life: .35 + Math.random() * .25, c: nit ? '#9fe8ff' : '#ffc76a' });
    d.kiv.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= 9 * dt; if (p.y < 0) { p.y = 0; p.vy *= -.4; } p.life -= dt; }); d.kiv = d.kiv.filter(p => p.life > 0);
    d.yazi.forEach(y => { y.life -= dt * 1.1; }); d.yazi = d.yazi.filter(y => y.life > 0);
    d.alev = Math.max(0, d.alev - dt); d.sars = Math.max(0, d.sars - dt * 9); d.flas = Math.max(0, d.flas - dt * 3.5); d.vitesPop = Math.max(0, d.vitesPop - dt * 5);
    if (nit) d.nitroT += dt;
  }

  /* ---------- çizim ---------- */
  const yaz = (t, x, y, px, c, hiza = 'left', kalin = 900) => { g.font = `${kalin} ${px}px "Segoe UI", Arial`; g.textAlign = hiza; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.lineWidth = Math.max(3, px / 6); g.strokeStyle = '#0b0e1b'; g.strokeText(t, x, y); g.fillStyle = c; g.fillText(t, x, y); };
  const kutu = (x, y, bw, bh, r = 12) => { g.fillStyle = 'rgba(11,14,27,.78)'; g.beginPath(); g.roundRect(x, y, bw, bh, r); g.fill(); };
  const alevCiz = (a, b, renk) => { const f = k => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], nx = -(b[1] - a[1]) * .22, ny = (b[0] - a[0]) * .22; renk.forEach(([c, L, ww]) => { const p = f(L); g.fillStyle = c; g.beginPath(); g.moveTo(a[0] + nx * ww, a[1] + ny * ww); g.quadraticCurveTo(...f(L * .6), ...p); g.quadraticCurveTo(...f(L * .6), a[0] - nx * ww, a[1] - ny * ww); g.closePath(); g.fill(); }); };
  const ATES = [['#ff4a1f', 1, 1], ['#ffb52e', .7, .65], ['#fff3b8', .42, .35]], NOS = [['#2a6bff', 1, 1], ['#38e0ff', .72, .65], ['#eaffff', .45, .35]];
  function arabaCiz(look, m, burunX, yerY, px, spinO, spinA, egim) { // burun dünyadaki x'te; gövde arka tekerin yere değdiği noktadan eğilir; arka teker ayrı hızda dönebilir
    const ox = burunX - frontX(m) * px, ax = ox + m.wheels[0] * px;
    g.save(); g.translate(ax, yerY); g.rotate(-egim); g.translate(ox - ax, 0);
    g.save(); g.globalAlpha = .14; g.scale(px, px); drawCarSide(g, look, spinO); g.restore();           // ıslak asfaltta yansıma
    g.save(); g.scale(px, -px); drawCarSide(g, look, spinO);
    if (Math.abs(spinA - spinO) > .001) { g.beginPath(); g.rect(m.wheels[0] - m.r * 1.3, -.02, m.r * 2.6, m.r * 2.35); g.clip(); drawCarSide(g, look, spinA); }
    g.restore(); g.restore();
  }
  function ciz() {
    const tg = d.t - YESIL, nit = me.nitroOn && me.nitroLeft > 0, z = d.z, ax = d.ax;
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(gok, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sx = X => ax + (X - d.kamX) * ppm, sol = ax - ax / z - 4, sag = ax + (w - ax) / z + 4; // dünyadaki x → ekran x (yakınlaştırmadan önce); görünen aralık
    const sars = d.sars + (nit ? 1.6 : 0) + .7 * Math.min(1, Math.max(0, (me.v - 30) / 50)), bl = Math.max(0, Math.min(1, (me.v - 14) / 46)); // sarsıntı (px), hız bulanıklığı 0..1
    // uzaklaşma kaldırım çizgisinin (Yh) çevresinde: kamera geri çekilince arabalar yukarı kayar, alttaki göstergenin üstüne binmez
    g.save(); g.translate(ax + (Math.random() - .5) * sars * s, Yh + (Math.random() - .5) * sars * s); g.scale(z, z); g.translate(-ax, -Yh);
    const altDunya = Yh + (h - Yh) / z; // ekranın alt kenarının yakınlaştırma öncesi y'si
    const doseme = (img, carpan, yAlt, alfa = 1) => { const tw = img.dw * s, th = img.dh * s, kay = ((d.kamX * ppm * carpan) % tw + tw) % tw; g.globalAlpha = alfa; for (let x = ax - kay - Math.ceil((ax - sol) / tw) * tw; x < sag; x += tw) g.drawImage(img, x, yAlt - th, tw + .6, th); g.globalAlpha = 1; };
    doseme(ufuk, .08, Yh + 2 * s); doseme(arka, .35, Yh + 2 * s);
    if (bl < .98) doseme(dukkan, .82, Yh + 1 * s); if (bl > .02) doseme(dukkanB, .82, Yh + 1 * s, bl);
    // yol ve omuz
    if (bl < .98) doseme(yol, 1, Yh + yolH * s); if (bl > .02) doseme(yolB, 1, Yh + yolH * s, bl);
    const of = g.createLinearGradient(0, Yk, 0, Yk + 70 * s); of.addColorStop(0, '#262935'); of.addColorStop(1, '#12141b'); g.fillStyle = of; g.fillRect(sol, Yk, sag - sol, altDunya - Yk + 8);
    // şerit çizgisi: hızlandıkça uzayıp solar (hareket bulanıklığı)
    { const kare = me.v * ppm / 60, L = 3 * ppm, per = 7 * ppm, uz = Math.min(per - L, kare * .9), a = .62 * L / (L + uz); g.fillStyle = `rgba(236,230,212,${a})`; const kay = ((d.kamX * ppm) % per + per) % per; for (let x = ax - kay - Math.ceil((ax - sol) / per) * per; x < sag; x += per) g.fillRect(x - uz, Yb - 1.5 * s, L + uz, 3 * s); }
    // kalkış çizgisi ve izleri, bitiş bandı
    { const x = sx(0) - 200 * s; if (x < sag && x + 1500 * s > sol) g.drawImage(kalkisIz, x, Yh + 9 * s, 1500 * s, 149 * s); const bx = sx(RACE_LEN); if (bx - 30 * s < sag && bx + 60 * s > sol) g.drawImage(bitisBant, bx, Yh + 9 * s, 60 * s, 149 * s); }
    // direkler (28 m'de bir, yol karosunun ortasında)
    { const per = YOLB * ppm, kay = ((d.kamX * ppm) % per + per) % per; for (let x = ax - kay - Math.ceil((ax - sol) / per + 1) * per + per / 2; x < sag + 140 * s; x += per) { g.drawImage(direk, x - 34.5 * s, Yh + 4 * s - 176 * s, 70 * s, 176 * s); g.globalCompositeOperation = 'lighter'; g.drawImage(direkIsik, x + 22.5 * s - 130 * s, Yh + 4 * s - 176 * s - 14 * s, 260 * s, 200 * s); g.globalCompositeOperation = 'source-over'; } }
    // kalkışta ve bitişte: süs ampulleri, seyirci, ateş yanan varil
    [[-12, 30], [RACE_LEN - 16, RACE_LEN + 18]].forEach(([a, b], bolge) => { const x0 = sx(a), x1 = sx(b); if (x1 < sol || x0 > sag) return;
      g.drawImage(seyirci, 0, 0, seyirci.width * Math.min(1, (x1 - x0) / (700 * s)), seyirci.height, x0, Yh + 3 * s - 50 * s + Math.sin(d.t * 5 + bolge) * .8 * s, Math.min(700 * s, x1 - x0), 50 * s);
      const n = Math.round((b - a) / 1.5), yy = u => Yh - 104 * s + Math.sin(u * Math.PI * (b - a) / 14) ** 2 * 16 * s; g.strokeStyle = 'rgba(20,24,46,.9)'; g.lineWidth = 1 * s; g.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + (x1 - x0) * u; i ? g.lineTo(x, yy(u)) : g.moveTo(x, yy(u)); } g.stroke();
      for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + (x1 - x0) * u, y = yy(u) + 2.5 * s; g.fillStyle = AMPUL[i % 5]; g.beginPath(); g.arc(x, y, 2.4 * s, 0, 7); g.fill(); g.globalAlpha = .28; g.beginPath(); g.arc(x, y, 6 * s, 0, 7); g.fill(); g.globalAlpha = 1; }
      const vx = sx(bolge ? RACE_LEN + 7 : -9), vy = Yh + 3 * s; g.fillStyle = '#3a2a24'; g.fillRect(vx - 7 * s, vy - 20 * s, 14 * s, 20 * s); g.fillStyle = '#5a3a2a'; g.fillRect(vx - 7 * s, vy - 14 * s, 14 * s, 2 * s); g.fillRect(vx - 7 * s, vy - 7 * s, 14 * s, 2 * s);
      g.globalCompositeOperation = 'lighter'; isik(g, vx, vy - 26 * s, 60 * s, 46 * s, '255,150,60', .3 + .08 * Math.sin(d.t * 17)); g.globalCompositeOperation = 'source-over';
      g.save(); g.translate(vx, vy - 20 * s); g.scale(s, s); alevCiz([0, 0], [1.5 * Math.sin(d.t * 9), -(17 + 4 * Math.sin(d.t * 23))], ATES); g.restore(); });
    // bitiş pankartı: iki direk arasında, yola paralel asılı
    { const bx = sx(RACE_LEN); if (bx - 230 * s < sag && bx + 230 * s > sol) { g.fillStyle = '#2b3048'; g.fillRect(bx - 200 * s, Yh - 126 * s, 4 * s, 130 * s); g.fillRect(bx + 196 * s, Yh - 126 * s, 4 * s, 130 * s); g.strokeStyle = '#2b3048'; g.lineWidth = 1.2 * s; g.beginPath(); g.moveTo(bx - 198 * s, Yh - 122 * s); g.lineTo(bx - 150 * s, Yh - 120 * s); g.moveTo(bx + 198 * s, Yh - 122 * s); g.lineTo(bx + 150 * s, Yh - 120 * s); g.moveTo(bx - 198 * s, Yh - 92 * s); g.lineTo(bx - 150 * s, Yh - 94 * s); g.moveTo(bx + 198 * s, Yh - 92 * s); g.lineTo(bx + 150 * s, Yh - 94 * s); g.stroke();
        g.fillStyle = '#e4432f'; g.beginPath(); g.roundRect(bx - 150 * s, Yh - 124 * s, 300 * s, 34 * s, 4 * s); g.fill(); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#fff' : '#15171f'; g.fillRect(bx - 150 * s + i * 8.5 * s, Yh - 124 * s + j * 8.5 * s, 8.5 * s, 8.5 * s); g.fillRect(bx + 116 * s + i * 8.5 * s, Yh - 124 * s + j * 8.5 * s, 8.5 * s, 8.5 * s); }
        g.fillStyle = '#fff'; g.font = `900 ${24 * s}px "Segoe UI", Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BİTİŞ', bx, Yh - 106 * s); g.textBaseline = 'alphabetic'; } }
    // mesafe tabelaları: bitişe 300, 200, 100 m
    [100, 200, 300].forEach(X => { const x = sx(X); if (x < sol - 40 * s || x > sag + 40 * s) return; g.fillStyle = '#2b3048'; g.fillRect(x - 1.5 * s, Yh - 54 * s, 3 * s, 58 * s); g.fillStyle = '#1b62c9'; g.beginPath(); g.roundRect(x - 24 * s, Yh - 76 * s, 48 * s, 24 * s, 4 * s); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.5 * s; g.stroke(); g.fillStyle = '#fff'; g.font = `900 ${14 * s}px "Segoe UI", Arial`; g.textAlign = 'center'; g.fillText(RACE_LEN - X + ' m', x, Yh - 59 * s); });
    // kalkış ağacı: +5 m'de, iki şeridin arasında. Sıralar: ön hazırlık (beyaz), 3 sarı, yeşil, kırmızı (hatalı çıkış)
    { const x = sx(5), yb = Yb + 2 * s; if (x > sol - 60 * s && x < sag + 300 * s) {
        const yanan = tg >= 0 ? 4 : tg >= -.5 ? 3 : tg >= -1 ? 2 : tg >= -1.5 ? 1 : 0, renk = tg >= 0 ? '93,255,114' : '255,181,46';
        if (yanan && tg < 1.6) { g.globalCompositeOperation = 'lighter'; isik(g, x, yb, 270 * s, 50 * s, renk, (tg >= 0 ? .36 : .1 + .05 * yanan) * (tg >= 0 ? Math.max(0, 1 - tg / 1.6) : 1)); g.globalCompositeOperation = 'source-over'; }
        g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x, yb, 18 * s, 4 * s, 0, 0, 7); g.fill();
        g.strokeStyle = '#20243a'; g.lineWidth = 3 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, yb - 40 * s); g.lineTo(x - 13 * s, yb); g.moveTo(x, yb - 40 * s); g.lineTo(x + 13 * s, yb); g.moveTo(x, yb - 124 * s); g.lineTo(x, yb - 2 * s); g.stroke();
        g.fillStyle = '#14182e'; g.beginPath(); g.roundRect(x - 18 * s, yb - 138 * s, 36 * s, 96 * s, 6 * s); g.fill(); g.strokeStyle = '#4a5478'; g.lineWidth = 1.4 * s; g.stroke();
        for (let kol = 0; kol < 2; kol++) for (let i = 0; i < 6; i++) { const lx = x + (kol ? 8.5 : -8.5) * s, ly = yb - 130 * s + i * 15.5 * s + (i === 0 ? 0 : 2 * s), yesil = i === 4, kirmizi = i === 5, on = i === 0 ? true : kirmizi ? false : yesil ? yanan === 4 : yanan >= i && yanan < 4, c = i === 0 ? '#e8f0ff' : kirmizi ? '#ff4a3a' : yesil ? '#5dff72' : '#ffb52e';
          g.fillStyle = on ? c : (kirmizi ? '#3a1c22' : yesil ? '#1d3a2a' : '#40341f'); g.beginPath(); g.arc(lx, ly, (i === 0 ? 2.6 : 5.6) * s, 0, 7); g.fill(); if (on && i) { g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(lx - 1.5 * s, ly - 1.5 * s, 2 * s, 0, 7); g.fill(); g.globalCompositeOperation = 'lighter'; isik(g, lx, ly, 20 * s, 20 * s, yesil ? '93,255,114' : '255,181,46', .7); g.globalCompositeOperation = 'source-over'; } } } }
    // --- rakip (uzak şerit) ---
    const pf = P * KF, rb = sx(foe.x);
    if (rb > sol - 60 && rb - 2.3 * pf < sag) { g.fillStyle = 'rgba(0,0,0,.34)'; g.beginPath(); g.ellipse(rb - frontX(fm) * pf, Yf + 1 * s, pf * 1.08, 4 * s, 0, 0, 7); g.fill();
      g.globalCompositeOperation = 'lighter'; g.drawImage(farIsik, rb - 6 * s, Yf - .62 * pf, 470 * s * KF, 70 * s * KF); g.globalCompositeOperation = 'source-over';
      arabaCiz(foe.look, fm, rb, Yf, pf, d.spinR, d.spinR, foe.go && foe.v < 30 ? .015 : 0); }
    // --- oyuncunun arabası (yakın şerit) ---
    const nb = sx(me.x), dumanCiz = on => d.duman.forEach(p => { if (p.on !== on) return; const r = p.r * ppm, a = (p.koyu ? .3 : .55) * Math.min(1, p.life * 1.6) * Math.min(1, (1 - p.life) * 8 + .25); g.globalAlpha = a; g.drawImage(puf, sx(p.x) - r, Yn - p.y * ppm - r, r * 2, r * 2); g.globalAlpha = 1; });
    g.fillStyle = 'rgba(0,0,0,.42)'; g.beginPath(); g.ellipse(nb - frontX(mm) * P, Yn + 1 * s, P * 1.12, 5 * s, 0, 0, 7); g.fill();
    g.globalCompositeOperation = 'lighter'; g.drawImage(farIsik, nb - 6 * s, Yn - .62 * P, 470 * s, 70 * s); g.globalCompositeOperation = 'source-over';
    dumanCiz(false);
    // egzoz alevi ve nitro
    { const ex = nb - (frontX(mm) - rearX(mm)) * P, ey = Yn - .2 * P; g.save(); g.translate(ex, ey); g.scale(P, -P);
      if (nit) { const L = 1 + .35 * Math.random(); g.globalCompositeOperation = 'lighter'; isik(g, -.3, 0, 1.1, .5, '56,224,255', .5); isik(g, -.9, -.19, 1.6, .08, '56,224,255', .45); g.globalCompositeOperation = 'source-over'; alevCiz([0, 0], [-L, .02], NOS); }
      else if (d.alev > 0) { const L = (.35 + .3 * Math.random()) * Math.min(1, d.alev / .08); g.globalCompositeOperation = 'lighter'; isik(g, -.15, 0, .5, .3, '255,160,60', .5); g.globalCompositeOperation = 'source-over'; alevCiz([0, 0], [-L, .03], ATES); }
      g.restore(); }
    arabaCiz(car, mm, nb, Yn, P, d.spinO, d.spinA, d.egim);
    g.globalCompositeOperation = 'lighter'; isik(g, nb - (frontX(mm) - rearX(mm)) * P + 3 * s, Yn - .56 * P, 15 * s, 11 * s, '255,50,40', d.bitis ? .9 : .4); g.globalCompositeOperation = 'source-over'; // stop lambası parlaması
    dumanCiz(true);
    d.kiv.forEach(p => { g.globalAlpha = Math.min(1, p.life * 4); g.fillStyle = p.c; g.fillRect(sx(p.x), Yn - p.y * ppm, 5 * s, 1.6 * s); g.globalAlpha = 1; });
    // hız çizgileri: gökte, yolda ve omuzda; arabaların bandında yarı soluk
    { const n = Math.round(30 * Math.min(1, Math.max(0, (me.v - 15) / 45))) + (nit ? 10 : 0); for (let i = 0; i < n; i++) { const hz = Math.sin(i * 12.9898) * 43758.5453, r1 = hz - Math.floor(hz), hz2 = Math.sin(i * 78.233) * 12543.123, r2 = hz2 - Math.floor(hz2), L = (50 + 150 * r2) * s * Math.min(1.6, me.v / 40), per = (sag - sol) + L, x = sag - ((d.t * (me.v * ppm * 1.4 + 300) * (.7 + .6 * r2) + r1 * 4000) % per), bant = i % 3, y = bant === 0 ? Yh * (.1 + .8 * r2) : bant === 1 ? Yk + (altDunya - Yk) * r2 : Yh + (Yk - Yh) * r1;
        g.fillStyle = nit ? `rgba(160,235,255,${bant === 2 ? .09 : .2})` : `rgba(255,255,255,${bant === 2 ? .07 : .17})`; g.fillRect(x, y, L, (bant === 1 ? 2 : 1.3) * s); } }
    g.restore();
    // ekran üstü: vinyet, nitro kenar parlaması, flaş
    g.drawImage(vinyet, 0, 0, w, h);
    if (nit) { const f = g.createLinearGradient(0, 0, w, 0); f.addColorStop(0, 'rgba(56,224,255,.22)'); f.addColorStop(.16, 'rgba(56,224,255,0)'); f.addColorStop(.84, 'rgba(56,224,255,0)'); f.addColorStop(1, 'rgba(56,224,255,.22)'); g.fillStyle = f; g.fillRect(0, 0, w, h); }
    if (d.flas > 0) { g.fillStyle = `rgba(255,255,255,${d.flas * .5})`; g.fillRect(0, 0, w, h); }

    /* ---- gösterge ---- */
    // üst orta: ilerleme şeridi, süre; sağında fark çipi
    const bw = Math.min(420 * s, w * .5), bx = (w - bw) / 2, by = 12 * s;
    kutu(bx - 14 * s, by - 4 * s, bw + 28 * s, 38 * s);
    g.fillStyle = '#39405e'; g.fillRect(bx, by + 22 * s, bw, 4 * s); [.25, .5, .75].forEach(u => { g.fillStyle = '#6a7396'; g.fillRect(bx + bw * u - .5, by + 20 * s, 1.5, 8 * s); });
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { g.fillStyle = (i + j) % 2 ? '#fff' : '#15171f'; g.fillRect(bx + bw - 5 * s + i * 3.4 * s, by + 19 * s + j * 3.4 * s, 3.4 * s, 3.4 * s); }
    [[foe, '#ff9a8a'], [me, '#ffc629']].forEach(([r, c]) => { const x = bx + bw * Math.min(1, r.x / RACE_LEN); g.fillStyle = '#0b0e1b'; g.beginPath(); g.arc(x, by + 24 * s, 7.5 * s, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, by + 24 * s, 5.5 * s, 0, 7); g.fill(); });
    yaz('SEN', bx, by + 13 * s, 11 * s, '#ffc629', 'left', 800); yaz(rv.name, bx + bw, by + 13 * s, 11 * s, '#ff9a8a', 'right', 800);
    yaz((me.go ? me.time : 0).toFixed(2).replace('.', ','), w / 2, by + 14 * s, 14 * s, '#fff', 'center');
    if (me.go) { const f = me.x - foe.x, t = (f >= 0 ? '+' : '−') + Math.abs(f).toFixed(1).replace('.', ',') + ' m'; kutu(bx + bw + 22 * s, by - 4 * s, 78 * s, 38 * s); yaz(f >= 0 ? 'ÖNDESİN' : 'GERİDESİN', bx + bw + 61 * s, by + 10 * s, 9 * s, '#9aa3c2', 'center', 800); yaz(t, bx + bw + 61 * s, by + 28 * s, 15 * s, f >= 0 ? '#6fdc7a' : '#ff8a7a', 'center'); }
    // devir saati: alt orta, 240 derece, yarıçap 50: çerçevesinin üstü h - 89s, yani yakın teker çizgisinin (Yn = h - 94s) 5s altında
    const R = 50 * s, cx = w / 2, cy = h - 6 * s - R * .5, A = k => Math.PI * (5 / 6 + 4 / 3 * Math.min(1.05, Math.max(0, k)) / 1.05), bant = !me.go, y0 = bant ? .52 : me.green, y1 = bant ? .68 : GREEN[1], yesilde = d.devir >= y0 && d.devir <= y1, kirmizi = d.devir > y1;
    if (yesilde) { g.globalCompositeOperation = 'lighter'; isik(g, cx, cy, R * 1.9, R * 1.9, '93,255,114', .3); g.globalCompositeOperation = 'source-over'; }
    g.fillStyle = 'rgba(11,14,27,.88)'; g.beginPath(); g.arc(cx, cy, R + 8 * s, 0, 7); g.fill(); g.strokeStyle = yesilde ? '#5dff72' : kirmizi && Math.floor(d.t * 20) % 2 ? '#ff4a3a' : '#39405e'; g.lineWidth = 2 * s; g.stroke();
    const yay = (a, b, c, kal = 8) => { g.strokeStyle = c; g.lineWidth = kal * s; g.lineCap = 'butt'; g.beginPath(); g.arc(cx, cy, R - 5 * s, A(a), A(b)); g.stroke(); };
    if (bant) { yay(0, y0, '#3d4668'); yay(y0, y1, '#5dff72'); yay(y1, 1.05, '#ff7a3a'); } else { yay(0, .7, '#3d4668'); yay(.7, y0, '#ffb52e'); yay(y0, y1, '#5dff72'); yay(y1, 1.05, '#ff4a3a'); }
    for (let i = 0; i <= 10; i++) { const a = A(i / 10), r1 = R - 12 * s, r2 = R - (i % 2 ? 15 : 18) * s; g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.4 * s; g.beginPath(); g.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2); g.stroke(); if (i % 2 === 0) { g.fillStyle = '#9aa3c2'; g.font = `800 ${8 * s}px "Segoe UI", Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(Math.round(i * .8)), cx + Math.cos(a) * (R - 25 * s), cy + Math.sin(a) * (R - 25 * s)); } }
    g.textBaseline = 'alphabetic';
    const ia = A(d.devir + (kirmizi ? (Math.random() - .5) * .02 : 0)); g.strokeStyle = '#fff'; g.lineWidth = 3 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - Math.cos(ia) * 8 * s, cy - Math.sin(ia) * 8 * s); g.lineTo(cx + Math.cos(ia) * (R - 9 * s), cy + Math.sin(ia) * (R - 9 * s)); g.stroke(); g.strokeStyle = '#ff4a3a'; g.beginPath(); g.moveTo(cx + Math.cos(ia) * (R - 22 * s), cy + Math.sin(ia) * (R - 22 * s)); g.lineTo(cx + Math.cos(ia) * (R - 9 * s), cy + Math.sin(ia) * (R - 9 * s)); g.stroke();
    g.fillStyle = '#14182e'; g.beginPath(); g.arc(cx, cy, 15 * s * (1 + d.vitesPop * .3), 0, 7); g.fill(); g.strokeStyle = '#ffc629'; g.lineWidth = 2 * s; g.stroke();
    yaz(me.go ? String(me.g + 1) : 'N', cx, cy + 8 * s, 22 * s * (1 + d.vitesPop * .3), '#ffc629', 'center');
    yaz(Math.round(me.v * 3.6) + '', cx, cy + R * .5 + 2 * s, 17 * s, '#fff', 'center'); yaz('km/s', cx + 20 * s + (me.v * 3.6 >= 100 ? 6 * s : 0), cy + R * .5 + 2 * s, 9 * s, '#9aa3c2', 'left', 800);
    // vites ışıkları: kadranın çerçevesinde, üstte 7 led. Devir yükseldikçe sırayla yanar; yeşil bölgede hepsi yeşil, kırmızıda hepsi kırmızı yanıp söner
    for (let i = 0; i < 7; i++) { const a = Math.PI * (1.5 + (i - 3) * .085), on = !bant && (yesilde || kirmizi || d.devir > .58 + i * (y0 - .58) / 7), c = kirmizi ? '#ff4a3a' : yesilde ? '#5dff72' : i < 3 ? '#6fdc7a' : i < 5 ? '#ffc629' : '#ff8a3a'; g.fillStyle = on && !(kirmizi && Math.floor(d.t * 20) % 2) ? c : '#2a3050'; g.beginPath(); g.arc(cx + Math.cos(a) * (R + 4 * s), cy + Math.sin(a) * (R + 4 * s), 3.2 * s, 0, 7); g.fill(); }
    // nitro tüpü (araçta NOS varsa): kadranın solunda
    if (car.up.nitro) { const nx = cx - R - 40 * s, ny = h - 12 * s, nh = 50 * s, oran = Math.max(0, me.nitroLeft / (car.up.nitro * .8)); kutu(nx - 8 * s, ny - nh - 20 * s, 34 * s, nh + 26 * s, 9 * s); g.fillStyle = '#232842'; g.beginPath(); g.roundRect(nx + 3 * s, ny - nh, 12 * s, nh, 6 * s); g.fill(); if (oran > 0) { g.fillStyle = nit && Math.floor(d.t * 24) % 2 ? '#eaffff' : '#38e0ff'; g.beginPath(); g.roundRect(nx + 3 * s, ny - nh * oran, 12 * s, nh * oran, Math.min(6 * s, nh * oran / 2)); g.fill(); } yaz('NOS', nx + 9 * s, ny - nh - 6 * s, 9 * s, '#38e0ff', 'center', 800); }
    // tepki süresi: kalkıştan yarışın sonuna kadar, ilerleme şeridinin solunda (sağdaki fark çipinin eşi). Alt köşeler dokunmatik düğmelere kalır
    if (me.go) { kutu(bx - 114 * s, by - 4 * s, 78 * s, 38 * s); yaz('TEPKİ', bx - 75 * s, by + 10 * s, 9 * s, '#9aa3c2', 'center', 800); yaz(d.tepki.toFixed(3).replace('.', ','), bx - 75 * s, by + 28 * s, 15 * s, '#6fdc7a', 'center'); }
    // yazılar
    const my = Math.max(by + 62 * s, Yh * .5);
    d.yazi.forEach(y => { g.globalAlpha = Math.min(1, y.life * 3); const b = y.buyuk ? 34 : 24; yaz(y.t, w / 2, my + 12 * s - (1 - y.life) * 6 * s, b * s * (1 + Math.max(0, y.life - .85) * 2), y.c, 'center'); g.globalAlpha = 1; });
    if (!me.go && tg < 0) { const t = w < 900 ? 'GAZ\'a basılı tut, ibreyi yeşilde tut' : 'Gaza basılı tut, ibreyi yeşil bantta tut. Yeşil yanınca fırla!'; g.font = `700 ${14 * s}px "Segoe UI", Arial`; const tw = g.measureText(t).width; kutu(w / 2 - tw / 2 - 14 * s, my - 12 * s, tw + 28 * s, 28 * s, 14 * s); yaz(t, w / 2, my + 7 * s, 14 * s, '#fff', 'center', 700); }
    if (d.bitis) { yaz(d.kazandi ? 'KAZANDIN!' : 'KAYBETTİN', w / 2, h * .36, 58 * s, d.kazandi ? '#ffc629' : '#ff8a7a', 'center'); yaz(me.time.toFixed(2).replace('.', ',') + ' sn', w / 2, h * .36 + 34 * s, 24 * s, '#fff', 'center'); }
  }

  /* ---------- kareleri oynat, istenen anlarda resmi kaydet ---------- */
  const anlar = (Q.get('anlar') || 'isik:2.3,kalkis:3.5,vites,hiz,nitro,bitis').split(','), cekilen = [], bilgi = {};
  const cek = async ad => { ciz(); await T.tuval(cv, `drag-t2-${etiket}-${Q.get('on') || ''}${ad}`); cekilen.push(ad); bilgi[ad] = { t: +d.t.toFixed(2), x: Math.round(me.x), kmh: Math.round(me.v * 3.6), g: me.g + 1, z: +d.z.toFixed(2), ax: +(d.ax / w).toFixed(2), fark: +(me.x - foe.x).toFixed(1), duman: d.duman.length, egim: +(d.egim * 57.3).toFixed(2), ivme: +d.ivme.toFixed(1), kamGeri: +(me.x - d.kamX).toFixed(2) }; };
  let vitesSay = 0, hizCekildi = false, nitroCekildi = false, kare = 0, enEgim = 0, enKam = 0, enDuman = 0;
  while (kare++ < 60 * 40 && !(d.bitis && d.t - d.bitis > .3)) {
    const g0 = me.g; for (let i = 0; i < 4; i++) adim(1 / 240); gorsel(1 / 60);
    enEgim = Math.max(enEgim, d.egim); enKam = Math.max(enKam, me.x - d.kamX); enDuman = Math.max(enDuman, d.duman.length);
    for (const a of anlar) { const [ad, zaman] = a.split(':'); if (zaman && !cekilen.includes(ad) && d.t >= +zaman) await cek(ad); }
    if (me.g !== g0) vitesSay++;
    if (anlar.includes('vites') && !cekilen.includes('vites') && vitesSay === 2 && d.alev > 0 && d.alev < .12) await cek('vites');
    if (anlar.includes('hiz') && !hizCekildi && me.x > +(Q.get('hizX') || 230)) { hizCekildi = true; await cek('hiz'); }
    if (anlar.includes('nitro') && !nitroCekildi && me.nitroOn && d.nitroT > .25) { nitroCekildi = true; await cek('nitro'); }
    if (anlar.includes('bitis') && !cekilen.includes('bitis') && d.bitis && d.t - d.bitis > .12) await cek('bitis');
  }
  const pk = c => c.width * c.height;
  T.bitir({ w, h, dpr, P: +P.toFixed(1), s: +s.toFixed(2), ppm: +ppm.toFixed(1), q: +q.toFixed(2), Yh: Math.round(Yh), Yf: Math.round(Yf), Yn: Math.round(Yn), gorusM: +(w / ppm).toFixed(1), perf, sure: +me.time.toFixed(2), enEgimDerece: +(enEgim * 57.3).toFixed(2), enKamGeriM: +enKam.toFixed(2), enDuman, bilgi, katmanPx: { ufuk: [ufuk.width, ufuk.height], arka: [arka.width, arka.height], dukkan: [dukkan.width, dukkan.height], yol: [yol.width, yol.height] }, bellekMB: +((pk(ufuk) + pk(arka) + 2 * pk(dukkan) + 2 * pk(yol) + pk(gok) + pk(kalkisIz) + pk(direkIsik) + pk(farIsik) + pk(seyirci)) * 4 / 1048576).toFixed(1) });
})();
