// Park tasarımı (t3: telefon ergonomisi) için KÂĞIT MAKET: önerilen düğme yerleşimi, kamera ölçekleri ve yazılar gerçek ekran ölçüsünde nasıl duruyor?
// Oyun değildir, hiçbir oyun dosyasına dokunmaz; sadece test sayfasında geçici bir katman (#t3mk) çizer.
// -Ek "d=genel|don|yakin|paralel|kart&centik=1"
(async () => {
  T.rafDurdur();
  const q = T.q, durum = q.get('d') || 'genel', centik = q.get('centik') === '1', K = 2.1, D = Math.PI / 180;
  const css = document.createElement('style'); css.textContent = `
#t3mk { position: fixed; inset: 0; z-index: 60; background: #12151f; touch-action: none; user-select: none; -webkit-user-select: none; }
#t3mk canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
#t3mk button { position: static; touch-action: none; border: 0; padding: 0; color: #fff; font: 900 13px/1.1 "Segoe UI", Arial, sans-serif; background: rgba(20,24,46,.62); box-shadow: inset 0 0 0 2px rgba(255,255,255,.35); border-radius: 18px; }
#t3mk button::before, #t3mk button::after { display: none; }
#t3mk .cik { position: absolute; top: calc(10px + var(--st, 0px)); right: calc(12px + var(--sr, 0px)); width: 40px; height: 40px; border-radius: 50%; font-size: 17px; }
#t3mk .dir, #t3mk .gaz { position: absolute; bottom: calc(34px + var(--sb, 0px)); display: none; border-radius: 32px; background: rgba(20,24,46,.62); box-shadow: inset 0 0 0 2px rgba(255,255,255,.35); color: rgba(255,255,255,.75); font: 900 11px/1 "Segoe UI", Arial, sans-serif; }
#t3mk .dir { left: calc(22px + var(--sl, 0px)); width: 176px; height: 64px; }
#t3mk .gaz { right: calc(26px + var(--sr, 0px)); width: 64px; height: 160px; }
#t3mk .dir i, #t3mk .gaz i { position: absolute; left: 50%; top: 50%; width: 56px; height: 56px; margin: -28px; border-radius: 50%; background: rgba(255,255,255,.92); box-shadow: 0 2px 0 rgba(0,0,0,.35); }
#t3mk .dir b, #t3mk .gaz b { position: absolute; font-size: 18px; }
#t3mk .dir b:nth-of-type(1) { left: 12px; top: 23px; } #t3mk .dir b:nth-of-type(2) { right: 12px; top: 23px; }
#t3mk .gaz b:nth-of-type(1) { left: 0; right: 0; top: 9px; text-align: center; font-size: 11px; } #t3mk .gaz b:nth-of-type(2) { left: 0; right: 0; bottom: 9px; text-align: center; font-size: 11px; }
#t3mk .elf { position: absolute; display: none; right: calc(106px + var(--sr, 0px)); bottom: calc(34px + var(--sb, 0px)); width: 72px; height: 72px; background: rgba(192,57,43,.6); }
#t3mk .elf.hazir { background: rgba(43,138,58,.92); box-shadow: inset 0 0 0 3px #fff, 0 0 0 5px rgba(111,220,122,.35); }
#t3mk.kart .dir, #t3mk.kart .gaz, #t3mk.kart .elf { display: none !important; }
@media (hover: none), (pointer: coarse) { #t3mk .dir, #t3mk .gaz, #t3mk .elf { display: block; } }`;
  document.head.appendChild(css);
  const el = document.createElement('div'); el.id = 't3mk';
  el.innerHTML = `<canvas></canvas><button class="cik">✕</button><div class="dir"><b>◀</b><b>▶</b><i></i></div><div class="gaz"><b>İLERİ</b><b>GERİ</b><i></i></div><button class="elf">EL<br>FRENİ</button>`;
  if (centik) { el.style.setProperty('--sl', '47px'); el.style.setProperty('--sr', '34px'); }
  document.body.appendChild(el);
  const cv = el.querySelector('canvas'), dir = el.querySelector('.dir'), gaz = el.querySelector('.gaz'), elf = el.querySelector('.elf');
  if (q.get('dok') === '1') [dir, gaz, elf].forEach(e => { e.style.display = 'block'; }); // dokunmatik olmayan pencerede de düğmeleri göster (küçük ekran denemesi)
  const dok = q.get('dok') === '1' || matchMedia('(hover: none), (pointer: coarse)').matches, sl = centik ? 47 : 0, sr = centik ? 34 : 0;
  const w = cv.clientWidth, h = cv.clientHeight, dpr = 2; cv.width = w * dpr; cv.height = h * dpr;
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const rc = e => { const a = e.getBoundingClientRect(), b = el.getBoundingClientRect(); return { x: Math.round(a.left - b.left), y: Math.round(a.top - b.top), w: Math.round(a.width), h: Math.round(a.height) }; };
  const rDir = rc(dir), rGaz = rc(gaz), rElf = rc(elf);
  if (durum === 'kart') { el.classList.add('kart'); [dir, gaz, elf].forEach(e => { e.style.display = ''; }); }
  // temiz sütun: iki başparmak kümesinin arası (dokunmatik yoksa bütün ekran)
  const cl = dok ? rDir.x + rDir.w + 12 : 8, cr = dok ? rElf.x - 12 : w - 8, UST = 54, ALT = 6;
  // sahne durumları: düğmelerin o anki hali
  const dirU = durum === 'don' ? 1 : durum === 'yakin' ? -.25 : durum === 'paralel' ? -1 : 0, gazU = durum === 'don' ? -.7 : durum === 'yakin' ? -.3 : durum === 'paralel' ? -.5 : 0;
  dir.querySelector('i').style.transform = `translateX(${dirU * 56}px)`; gaz.querySelector('i').style.transform = `translateY(${-gazU * 48}px)`;
  if (gazU < 0) gaz.querySelector('i').style.background = '#f4efe2'; if (gazU > 0) gaz.querySelector('i').style.background = 'rgba(111,220,122,.95)';

  const sekOf = k => { const m = MODELS[k], xs = m.body.map(p => p[0]), ys = m.body.map(p => p[1]), top = Math.max(...ys), cati = m.body.filter(p => p[1] > top * .9).map(p => p[0]); return { x0: Math.min(...xs) * K, x1: Math.max(...xs) * K, hw: m.W * .72, tek: m.wheels.map(v => v * K), ca: Math.min(...cati) * K, cb: Math.max(...cati) * K }; };
  const BEN = MODELS[q.get('ben')] ? q.get('ben') : 'broadway', ben = sekOf(BEN), BW = 2.5, BD = 5.0, KOR = 6.5;
  const araba = (k, c, x, y, th, st = 0, fren = false) => { g.save(); g.translate(x, y); g.rotate(th); driftArabaCiz(g, { c }, sekOf(k), st, fren); g.restore(); };
  const yaz = (t, x, y, px, c, hiza = 'left', kalin = 900) => { g.font = `${kalin} ${px}px "Segoe UI", Arial`; g.textAlign = hiza; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.lineWidth = Math.max(3, px / 6); g.strokeStyle = '#0b0e1b'; g.strokeText(t, x, y); g.fillStyle = c; g.fillText(t, x, y); };
  const kutu = (x, y, bw, bh, r = 10, c = 'rgba(11,14,27,.78)') => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, bw, bh, r); g.fill(); };
  const asfalt = (x, y, bw, bh, c = '#3b3f4a') => { g.fillStyle = c; g.fillRect(x, y, bw, bh); };
  let s, ox, oy, olcu = {}; // ölçek (px/m) ve dünya (0,0) noktasının ekrandaki yeri
  const dunya = fn => { g.save(); g.translate(ox, oy); g.scale(s, s); fn(); g.restore(); };
  const hedefKutu = (x, y, th, renk = '#6fdc7a') => { g.save(); g.translate(x, y); g.rotate(th); g.fillStyle = 'rgba(111,220,122,.2)'; g.strokeStyle = renk; g.lineWidth = 2.5 / s; g.setLineDash([.28, .2]); g.beginPath(); g.roundRect(ben.x0, -ben.hw, ben.x1 - ben.x0, ben.hw * 2, .3); g.fill(); g.stroke(); g.setLineDash([]);
    g.lineWidth = 3 / s; g.beginPath(); g.moveTo(ben.x1 - .75, -.4); g.lineTo(ben.x1 - .35, 0); g.lineTo(ben.x1 - .75, .4); g.stroke(); g.restore(); };
  // geri görüş çizgileri: arka aks (rx, ry), yön th, direksiyon st (sağ +), gidilecek yol m (geri: eksi)
  const kilavuz = (rx, ry, th, st, yol) => { const del = st * 35 * D, kap = Math.tan(del) / (ben.tek[1] - ben.tek[0]), fx = Math.cos(th), fy = Math.sin(th), nx = -fy, ny = fx;
    const nokta = (a, b, d) => { // gövde noktası (arka aksa göre a ileri, b sağ), d kadar yol sonra
      if (Math.abs(kap) < 1e-4) return [rx + fx * (a + d) + nx * b, ry + fy * (a + d) + ny * b];
      const R = 1 / kap, cx = rx + nx * R, cy = ry + ny * R, da = kap * d, px = rx + fx * a + nx * b - cx, py = ry + fy * a + ny * b - cy, co = Math.cos(da), si = Math.sin(da); return [cx + px * co - py * si, cy + px * si + py * co]; };
    const a0 = ben.x0 - ben.tek[0]; g.lineCap = 'round';
    [[0, .5, '#ff5a4a'], [.5, 1.5, '#ffd24a'], [1.5, 3, '#6fdc7a']].forEach(([d0, d1, c]) => { g.strokeStyle = c; g.lineWidth = 3 / s; [-1, 1].forEach(yan => { g.beginPath(); for (let i = 0; i <= 12; i++) { const d = (d0 + (d1 - d0) * i / 12) * Math.sign(yol), p = nokta(a0, yan * ben.hw, d); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke(); });
      const p1 = nokta(a0, -ben.hw, d1 * Math.sign(yol)), p2 = nokta(a0, ben.hw, d1 * Math.sign(yol)); g.globalAlpha = .7; g.beginPath(); g.moveTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.stroke(); g.globalAlpha = 1; }); };
  const sensor = (x, y, th, renkler) => { g.save(); g.translate(x, y); g.rotate(th); renkler.forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 3.5 / s; g.beginPath(); g.arc(ben.x0 + .1, 0, .38 + i * .27, Math.PI - .7, Math.PI + .7); g.stroke(); }); g.restore(); };
  const RENK = ['#9aa5b1', '#2f7fd6', '#f4efe2', '#2a2d34', '#ffc629', '#1f9a8a', '#8450b8', '#e86a9e'], KOMSU = ['murat', 'i20', 'r12', 'leon', 'merco', 'vosvos', 'clio', 'bmw'];

  function sahne1(benPoz, yakin) { // koridor üstte (y<0), cepler altta (y: 0..BD), hedef cep x=0
    const alan = h - UST - ALT;
    s = yakin ? Math.min(alan / (BD + 1.6 + .6), (cr - cl) / (BW + 2 * 1.3)) : alan / (KOR + BD + .25);
    ox = (cl + cr) / 2; oy = yakin ? h - ALT - (BD + .6) * s : UST + (KOR + .12) * s; if (durum === 'kart') ox = sl + (w - sr - 312 - sl) / 2;
    g.fillStyle = '#1f3a2a'; g.fillRect(0, 0, w, h);
    dunya(() => { asfalt(-16, -KOR, 32, KOR + BD); asfalt(-16, -KOR - 3, 32, 3, '#6b6f78'); asfalt(-16, BD, 32, 3, '#6b6f78'); // kaldırımlar
      g.fillStyle = '#c9c4b4'; g.fillRect(-16, -KOR - .14, 32, .14); g.fillRect(-16, BD, 32, .14);
      g.strokeStyle = 'rgba(240,240,230,.85)'; g.lineWidth = .12; g.beginPath(); for (let i = -6; i <= 6; i++) { g.moveTo((i + .5) * BW, .05); g.lineTo((i + .5) * BW, BD - .15); } g.stroke();
      g.fillStyle = 'rgba(111,220,122,.13)'; g.fillRect(-BW / 2 + .06, 0, BW - .12, BD - .15);
      for (let i = -6; i <= 6; i++) if (i && i !== 3 && i !== -4) araba(KOMSU[(i + 8) % 8], RENK[(i + 9) % 8], i * BW + ((i * 7) % 3 - 1) * .08, BD / 2 + .05, i % 2 ? -Math.PI / 2 : Math.PI / 2);
      hedefKutu(0, BD / 2, -Math.PI / 2);
      const p = benPoz, fx = Math.cos(p.th), fy = Math.sin(p.th), bx = p.x - fx * ben.tek[0], by = p.y - fy * ben.tek[0];
      if (p.yol) kilavuz(p.x, p.y, p.th, p.st, p.yol);
      araba(BEN, '#e4432f', bx, by, p.th, p.st, p.fren); if (p.sensor) sensor(bx, by, p.th, p.sensor); });
    olcu = { olcek: +s.toFixed(1), arabaPx: Math.round((ben.x1 - ben.x0) * s) + 'x' + Math.round(ben.hw * 2 * s), on10cmPx: +(s * .1).toFixed(1), cepPx: Math.round(BW * s) + 'x' + Math.round(BD * s), yanBoslukPx: +((BW - ben.hw * 2) / 2 * s).toFixed(1), hedefCepEkranX: [Math.round(ox - BW / 2 * s), Math.round(ox + BW / 2 * s)], komsuDisKenarX: [Math.round(ox - (BW + ben.hw + .1) * s), Math.round(ox + (BW + ben.hw + .1) * s)] };
  }
  function sahne2(benPoz) { // paralel: yol üstte, kaldırım altta (y=0), boşluk x: -G/2..G/2
    // kaldırım çizgisi düğmelerin üstünde kalsın: düğmeler kaldırımda durur (altta en az 112 px kaldırım)
    const G = 6.4, yolEn = 5.2, kaldY = dok ? Math.min(h - ALT - 30, rDir.y - 15) : h - ALT - 44; s = Math.min((kaldY - UST) / yolEn, (cr - cl) / (G + 2 * .9));
    ox = (cl + cr) / 2; oy = kaldY; g.fillStyle = '#1f3a2a'; g.fillRect(0, 0, w, h);
    dunya(() => { asfalt(-20, -9, 40, 9); asfalt(-20, 0, 40, 5, '#6b6f78'); g.fillStyle = '#c9c4b4'; g.fillRect(-20, 0, 40, .16);
      g.strokeStyle = 'rgba(240,240,230,.6)'; g.lineWidth = .1; g.setLineDash([1.2, 1.2]); g.beginPath(); g.moveTo(-20, -4.4); g.lineTo(20, -4.4); g.stroke(); g.setLineDash([]);
      const yK = -.25 - sekOf('murat').hw; araba('murat', '#2f7fd6', -G / 2 - sekOf('murat').x1, yK, 0); araba('i20', '#f4efe2', G / 2 - sekOf('i20').x0, -.25 - sekOf('i20').hw, 0);
      araba('r12', '#ffc629', -G / 2 - 6.4, -.25 - sekOf('r12').hw, 0); araba('leon', '#2a2d34', G / 2 + 6.5, -.25 - sekOf('leon').hw, 0);
      hedefKutu(0, -.25 - ben.hw, 0);
      const p = benPoz, fx = Math.cos(p.th), fy = Math.sin(p.th), bx = p.x - fx * ben.tek[0], by = p.y - fy * ben.tek[0];
      if (p.yol) kilavuz(p.x, p.y, p.th, p.st, p.yol); araba(BEN, '#e4432f', bx, by, p.th, p.st, p.fren); if (p.sensor) sensor(bx, by, p.th, p.sensor); });
    olcu = { olcek: +s.toFixed(1), arabaPx: Math.round((ben.x1 - ben.x0) * s) + 'x' + Math.round(ben.hw * 2 * s), on10cmPx: +(s * .1).toFixed(1), boslukEkranX: [Math.round(ox - G / 2 * s), Math.round(ox + G / 2 * s)] };
  }
  function gosterge(bolum, ad, sure, temas, sen, bitenSure = .45) {
    const x0 = 12 + sl, dar = w < 700; let x = x0; const aW = dar ? 46 : 28 + Math.round((g.font = '900 13px "Segoe UI", Arial', g.measureText(`${bolum}/3  ${ad}`).width));
    kutu(x, 10, aW, 30); yaz(dar ? `${bolum}/3` : `${bolum}/3  ${ad}`, x + 14, 30, 13, '#fff'); x += aW + 8;
    kutu(x, 10, 82, 30); yaz('Temas ' + temas, x + 14, 30, 13, temas ? '#ff8a7a' : '#cfd6ee');
    kutu(w / 2 - 48, 10, 96, 30); yaz(sure, w / 2, 32, 19, '#fff', 'center'); g.fillStyle = '#39405e'; g.fillRect(w / 2 - 36, 35, 72, 3); g.fillStyle = '#6fdc7a'; g.fillRect(w / 2 - 36, 35, 72 * bitenSure, 3);
    const sag = w - sr - 12 - 40 - 10, t = `Sen ${sen}  ·  Veli 210`, tw = (g.font = '900 13px "Segoe UI", Arial', g.measureText(t).width) + 28; kutu(sag - tw, 10, tw, 30); yaz(`Sen ${sen}`, sag - tw + 14, 30, 13, '#ffd24a'); yaz('·  Veli 210', sag - 14, 30, 13, '#ff9a8a', 'right');
    return { solKutuSag: Math.round(x + 82), sureKutu: [w / 2 - 48, w / 2 + 48], sagKutuSol: Math.round(sag - tw) };
  }
  const ipucu = (t, e, ust) => { if (!dok) return; const r = rc(e); kutu(r.x + r.w / 2 - 52, r.y - (ust || 26), 104, 20, 10, 'rgba(255,198,41,.95)'); g.font = '900 11px "Segoe UI", Arial'; g.textAlign = 'center'; g.fillStyle = '#1d2440'; g.fillText(t, r.x + r.w / 2, r.y - (ust || 26) + 14); };

  let hud;
  if (durum === 'genel') { // bölüm 1 açılışı: araba koridorun solunda bekliyor, yazılar ve düğme ipuçları duruyor
    sahne1({ x: -8 + ben.tek[0], y: -3.9, th: 0, st: 0 }, false); hud = gosterge(1, 'GERİ GERİ PARK', '0:00', 0, 0, 1);
    yaz('GERİ GERİ PARK', w / 2, UST + 58, 30, '#ffc629', 'center'); yaz('İki arabanın arasına geri geri gir.', w / 2, UST + 82, 15, '#fff', 'center', 700);
    ipucu('DİREKSİYON', dir); ipucu('İLERİ / GERİ', gaz);
    if (!dok) { kutu(w / 2 - 260, h - 44, 520, 30); yaz('←→ direksiyon   ↑ ileri   ↓ geri   BOŞLUK fren, durunca park et   ESC çık', w / 2, h - 24, 14, '#fff', 'center', 700); }
  } else if (durum === 'don') { // durma noktasında, tam sağa kırmış geri geliyor (genel kamera)
    const R = (ben.tek[1] - ben.tek[0]) / Math.tan(35 * D), a = 28 * D; sahne1({ x: 3.41 - R * Math.sin(a), y: -3.9 + R * (1 - Math.cos(a)), th: -a, st: 1, yol: -3 }, false); hud = gosterge(1, 'GERİ GERİ PARK', '0:08', 0, 0, .8);
    kutu(w / 2 - 175, UST + 6, 350, 24, 12, 'rgba(255,198,41,.95)'); g.font = '800 13px "Segoe UI", Arial'; g.textAlign = 'center'; g.fillStyle = '#1d2440'; g.fillText('Renkli çizgiler arabanın gideceği yolu gösterir', w / 2, UST + 23);
  } else if (durum === 'yakin' || durum === 'kart') { // cebin içinde, 10 cm sağda ve 2 derece eğri (yakın kamera)
    const th = -Math.PI / 2 + 2 * D, cx = .1, cy = BD / 2 + .1; sahne1({ x: cx + Math.cos(th) * ben.tek[0], y: cy + Math.sin(th) * ben.tek[0], th, st: durum === 'kart' ? 0 : -.25, yol: durum === 'kart' ? 0 : -3, fren: durum === 'kart', sensor: durum === 'kart' ? null : ['#ff5a4a', '#ffd24a', 'rgba(255,255,255,.25)'] }, true);
    hud = gosterge(1, 'GERİ GERİ PARK', '0:21', 1, 0, .45);
    if (durum === 'yakin') { elf.classList.add('hazir'); elf.innerHTML = 'PARK<br>ET'; const yx = ox + (BW / 2 + .2) * s; }
    else { // puan kartı
      const kx = w - sr - 312, ky = 8, kw = 300, kh = h - 16; kutu(kx, ky, kw, kh, 14, 'rgba(11,14,27,.93)'); g.strokeStyle = '#ffc629'; g.lineWidth = 2; g.beginPath(); g.roundRect(kx, ky, kw, kh, 14); g.stroke();
      yaz('1/3  GERİ GERİ PARK', kx + 18, ky + 24, 12, '#9aa3c2', 'left', 800); yaz('FENA DEĞİL', kx + 18, ky + 54, 26, '#ffc629');
      [['Ortalama', '10 cm sağda', '24/30', 0], ['Düzgünlük', '2° eğri', '19/25', 1], ['Çizgi', 'içeride', '15/15', 0], ['Süre', '21 sn', '14/15', 0], ['Temas', '1 kez', '−8', 2]].forEach(([a, b, c, kotu], i) => { const y = ky + 84 + i * 26; if (kotu === 1) kutu(kx + 10, y - 17, kw - 20, 24, 6, 'rgba(255,90,74,.22)'); yaz(a, kx + 18, y, 14, '#fff', 'left', 800); yaz(b, kx + 118, y, 14, '#cfd6ee', 'left', 700); yaz(c, kx + kw - 18, y, 14, kotu === 2 ? '#ff8a7a' : '#fff', 'right'); });
      yaz('64', kx + 18, ky + 252, 44, '#fff'); yaz('/ 100', kx + 76, ky + 252, 16, '#9aa3c2', 'left', 800);
      yaz('Toplam 64  ·  Hedef 210', kx + kw - 18, ky + 232, 13, '#ffd24a', 'right', 800); yaz('Kalan 2 parkta 146 puan lazım', kx + kw - 18, ky + 252, 12, '#cfd6ee', 'right', 700);
      kutu(kx + 18, ky + kh - 58, kw - 36, 44, 12, '#ffc629'); g.font = '900 17px "Segoe UI", Arial'; g.textAlign = 'center'; g.fillStyle = '#1d2440'; g.fillText('DEVAM', kx + kw / 2, ky + kh - 30);
      // şerit metre ölçüleri: sol ve sağ boşluk
      dunya(() => { g.strokeStyle = '#ffd24a'; g.lineWidth = 2 / s; const y = BD / 2 + .1; [[-BW / 2, cx - ben.hw], [cx + ben.hw, BW / 2]].forEach(([a, b]) => { g.beginPath(); g.moveTo(a, y); g.lineTo(b, y); g.moveTo(a, y - .15); g.lineTo(a, y + .15); g.moveTo(b, y - .15); g.lineTo(b, y + .15); g.stroke(); }); });
      yaz('48 cm', ox + (-BW / 2 - .25) * s, oy + (BD / 2 + .3) * s, 13, '#ffd24a', 'right'); yaz('28 cm', ox + (BW / 2 + .25) * s, oy + (BD / 2 + .3) * s, 13, '#ffd24a', 'left');
    }
    if (durum === 'yakin') { const t = dok ? 'El frenini çek, park bitsin' : 'BOŞLUK: park et'; kutu(ox - 100, UST + 6, 200, 24, 12, 'rgba(111,220,122,.95)'); g.font = '800 13px "Segoe UI", Arial'; g.textAlign = 'center'; g.fillStyle = '#12301a'; g.fillText(t, ox, UST + 23); }
  } else if (durum === 'paralel') { // paralel park: S'nin ortasında, sola kırmış geri geliyor
    const a = 30 * D; sahne2({ x: 1.2, y: -2.15, th: -a, st: -1, yol: -3, sensor: ['rgba(255,255,255,.25)', '#ffd24a', '#6fdc7a'] }); hud = gosterge(2, 'PARALEL PARK', '0:12', 0, 64, .7);
  }
  // başparmak gölgeleri (tahmini): düğme merkezinden ekran köşesine uzanan 46 px genişliğinde parmak
  if (dok && q.get('parmak') !== '0' && durum !== 'kart') { g.strokeStyle = 'rgba(255,170,140,.28)'; g.lineWidth = 46; g.lineCap = 'round';
    [[rDir.x + rDir.w / 2 + dirU * 56, rDir.y + rDir.h / 2, -30, h + 60], [rGaz.x + rGaz.w / 2, rGaz.y + rGaz.h / 2 - gazU * 48, w + 30, h + 60]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }); }
  T.bitir({ durum, en: w, boy: h, dokunmatik: dok, yan: typeof yanMi === 'function' && yanMi(), centik, dugme: { direksiyon: rDir, gaz: rGaz, elFreni: rElf, cik: rc(el.querySelector('.cik')) }, temizSutun: [cl, cr, cr - cl], olcu, hud });
})();
