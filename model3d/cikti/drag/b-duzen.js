// b-duzen: birleşik tasarımın YERLEŞİM TASLAĞI (baş tasarımcı). T2'nin sahne ölçüleri + T3'ün dokunmatik düğmeleri + kadranın çerçevesindeki 5 lamba.
// Oyun dosyalarına dokunmaz; sadece bu test sayfasında geçici bir katman çizer ve dikdörtgenlerin çakışıp çakışmadığını ölçer. TASARIM.md bölüm 2 ve 6'daki sayılar buradan.
// -Ek "durum=sahne|isik|geride|onde|bitis|durak"  "nitro=0"  "sl=59&sr=34&sb=21&st=0" (çentik payı dener)  "dok=1" (PC'de de düğmeleri göster)
(async () => {
  T.rafDurdur();
  const Q = T.q, durum = Q.get('durum') || 'sahne', nitroVar = Q.get('nitro') !== '0';
  const W = innerWidth, H = innerHeight, dok = Q.get('dok') === '1' || matchMedia('(hover: none), (pointer: coarse)').matches;
  const el = document.createElement('div'); el.id = 'bdz';
  el.style.cssText = `position:fixed;inset:0;z-index:60;background:#0b0e1b;touch-action:none;user-select:none;-webkit-user-select:none` + ['sl', 'sr', 'sb', 'st'].map(a => Q.get(a) ? `;--${a}:${+Q.get(a)}px` : '').join('');
  const st = document.createElement('style');
  st.textContent = `#bdz canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
  #bdz .b-olc{position:absolute;left:var(--sl,0px);right:var(--sr,0px);top:var(--st,0px);bottom:var(--sb,0px);visibility:hidden;pointer-events:none}
  #bdz button{position:absolute;touch-action:none;border:0;padding:0;margin:0;background:none;box-shadow:none;color:#fff;font:900 calc(20px * var(--drg-k))/1.05 "Segoe UI",Arial,sans-serif;border-radius:0;-webkit-tap-highlight-color:transparent}
  #bdz button::before,#bdz button::after{display:none}
  #bdz button i{position:absolute;display:grid;place-items:center;text-align:center;font-style:normal;border-radius:calc(20px * var(--drg-k));box-shadow:inset 0 0 0 2px rgba(255,255,255,.35);pointer-events:none}
  #bdz .b-gaz{right:0;bottom:0;width:calc(20px + var(--sr,0px) + 164px * var(--drg-k));height:calc(16px + var(--sb,0px) + 176px * var(--drg-k))}
  #bdz .b-gaz i{right:calc(20px + var(--sr,0px));bottom:calc(16px + var(--sb,0px));width:calc(128px * var(--drg-k));height:calc(136px * var(--drg-k));background:rgba(43,138,58,.62);font-size:calc(24px * var(--drg-k))}
  #bdz .b-vites{left:0;bottom:0;width:calc(20px + var(--sl,0px) + 144px * var(--drg-k));height:calc(16px + var(--sb,0px) + 134px * var(--drg-k))}
  #bdz .b-vites i{left:calc(20px + var(--sl,0px));bottom:calc(16px + var(--sb,0px));width:calc(136px * var(--drg-k));height:calc(82px * var(--drg-k));background:rgba(20,24,46,.66)}
  #bdz .b-vites.yesil i{box-shadow:inset 0 0 0 2px rgba(255,255,255,.35),0 0 0 5px #5dff72}
  #bdz .b-nitro{left:calc(20px + var(--sl,0px) + 144px * var(--drg-k));bottom:0;width:calc(112px * var(--drg-k));height:calc(16px + var(--sb,0px) + 116px * var(--drg-k))}
  #bdz .b-nitro i{left:calc(8px * var(--drg-k));bottom:calc(16px + var(--sb,0px));width:calc(92px * var(--drg-k));height:calc(76px * var(--drg-k));background:rgba(24,120,160,.6);box-shadow:inset 0 0 0 2px #38e0ff;font-size:calc(16px * var(--drg-k))}
  #bdz .b-nitro.kilit i{opacity:.45}
  #bdz .b-cik{top:calc(10px + var(--st,0px));right:calc(12px + var(--sr,0px));width:44px;height:44px;font-size:18px}
  #bdz .b-cik i{inset:0;border-radius:50%;background:rgba(20,24,46,.62)}`;
  document.head.appendChild(st);
  const yesilde = durum === 'geride' || durum === 'onde', kalkmadi = durum === 'sahne' || durum === 'isik';
  el.innerHTML = `<canvas></canvas><b class="b-olc"></b><button class="b-cik"><i>✕</i></button>` + (dok ? `<button class="b-vites${yesilde ? ' yesil' : ''}" data-k="vites"><i><span>▲<br>VİTES</span></i></button>${nitroVar ? `<button class="b-nitro${kalkmadi ? ' kilit' : ''}" data-k="nitro"><i>NİTRO</i></button>` : ''}<button class="b-gaz" data-k="gaz"><i>GAZ</i></button>` : '');
  document.body.appendChild(el);
  // çentik payları: gizli ölçü kutusunun offset değerlerinden (dönük ekranda da doğru: offset* dönüşümden etkilenmez)
  const olc = el.querySelector('.b-olc'), pay = { sl: olc.offsetLeft, st: olc.offsetTop, sr: el.clientWidth - olc.offsetLeft - olc.offsetWidth, sb: el.clientHeight - olc.offsetTop - olc.offsetHeight };
  const hb = H - pay.sb, k = Math.max(.85, Math.min(1.3, Math.min(W / 812, hb / 375))); el.style.setProperty('--drg-k', k);
  const cv = el.querySelector('canvas'), dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const yaz = (t, x, y, px, c, hiza = 'center', kalin = 900) => { g.font = `${kalin} ${px}px "Segoe UI", Arial`; g.textAlign = hiza; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.lineWidth = Math.max(3, px / 6); g.strokeStyle = '#0b0e1b'; g.strokeText(t, x, y); g.fillStyle = c; g.fillText(t, x, y); };
  const kutu = (x, y, bw, bh, r = 12) => { g.fillStyle = 'rgba(11,14,27,.78)'; g.beginPath(); g.roundRect(x, y, bw, bh, r); g.fill(); };
  /* sahne ölçüleri (T2; alt çentik payı kadar yukarı alınmış) */
  const P = Math.min(.28 * hb, W / 7.7), s = P / 105, ppm = P / 2.1, Yn = hb - 94 * s, Yf = Yn - 98 * s, Yh = Yn - 136 * s, Yb = Yn - 60 * s, Yk = Yn + 22 * s, KF = .86;
  const fark = durum === 'onde' ? -8 : durum === 'geride' ? 10 : durum === 'bitis' ? -6 : 0;                 // rakip - ben (m)
  const kadraj = fark > -11 && fark < 14, ax = W * (kadraj ? Math.max(.30, Math.min(.56, .44 - .012 * fark)) : .44);
  const zGap = !kadraj || !fark ? 1 : fark >= 0 ? (W - ax) / ((fark + 1.5) * ppm) : ax / ((1 - fark) * ppm), z = Math.max(.72, Math.min(1, zGap));
  const sky = g.createLinearGradient(0, 0, 0, Yh); sky.addColorStop(0, '#060919'); sky.addColorStop(.6, '#2b2a66'); sky.addColorStop(1, '#a0566f'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  g.save(); g.translate(ax, Yh); g.scale(z, z); g.translate(-ax, -Yh);
  g.fillStyle = '#1c1c4e'; for (let i = -2; i < 14; i++) g.fillRect(i * 190 * s, Yh - (86 + (i * 37 % 18)) * s, 182 * s, 110 * s);
  g.fillStyle = '#b98d17'; g.fillRect(-W, Yh, 3 * W, 9 * s); g.fillStyle = '#2b2f3c'; g.fillRect(-W, Yh + 9 * s, 3 * W, 149 * s); g.fillStyle = '#15171f'; g.fillRect(-W, Yk, 3 * W, H);
  g.fillStyle = 'rgba(236,230,212,.6)'; for (let x = -W; x < 2 * W; x += 7 * ppm) g.fillRect(x, Yb - 1.5 * s, 3 * ppm, 3 * s); g.fillRect(-W, Yk - 3 * s, 3 * W, 3 * s);
  if (kalkmadi) { g.fillStyle = 'rgba(240,236,224,.85)'; g.fillRect(ax - 5 * s, Yh + 11 * s, 10 * s, 145 * s); }
  const rv = RIVALS[kalkmadi ? 0 : 7], benim = kalkmadi ? S.cars[0] : T.araba('bmw', { nitro: 1 }, '#2f7fd6'), mm = MODELS[benim.m], fm = MODELS[rv.car];
  const tavan = m => m.body.reduce((a, p) => Math.max(a, p[1]), 0) + .22;
  const araba = (look, m, burunX, yerY, px) => { g.save(); g.translate(burunX - frontX(m) * px, yerY); g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(0, 1 * s, px * 1.1, 5 * s, 0, 0, 7); g.fill(); g.scale(px, -px); try { drawCarSide(g, look, .01); } catch (e) { /* çizilemezse boş */ } g.restore(); };
  const rb = ax + fark * ppm; araba({ m: rv.car, c: rv.c, rim: 1, spoiler: 0 }, fm, rb, Yf, P * KF); araba(benim, mm, ax, Yn, P);
  if (kalkmadi) { // araba etiketleri (kuyruğun solunda) ve dünya ağacı (+5 m)
    const et = (t, c, x, y) => { yaz(t, x - 12 * s, y + 4 * s, 12 * s, c, 'right'); g.fillStyle = c; g.beginPath(); g.moveTo(x - 8 * s, y - 5 * s); g.lineTo(x - 1 * s, y); g.lineTo(x - 8 * s, y + 5 * s); g.fill(); };
    et('SEN', '#ffc629', ax - (frontX(mm) - rearX(mm)) * P - 4 * s, Yn - .45 * P); et(rv.name, '#ff9a8a', rb - (frontX(fm) - rearX(fm)) * P * KF - 4 * s, Yf - .45 * P * KF);
    const x = ax + 5 * ppm, yb = Yb + 2 * s, yanan = durum === 'isik' ? 2 : 0; g.strokeStyle = '#20243a'; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(x, yb - 124 * s); g.lineTo(x, yb); g.stroke(); g.fillStyle = '#14182e'; g.beginPath(); g.roundRect(x - 18 * s, yb - 138 * s, 36 * s, 96 * s, 6 * s); g.fill();
    for (let i = 1; i < 5; i++) for (const q of [-8.5, 8.5]) { g.fillStyle = i <= yanan ? '#ffb52e' : i < 4 ? '#40341f' : '#1d3a2a'; g.beginPath(); g.arc(x + q * s, yb - 128 * s + i * 15.5 * s, 5.6 * s, 0, 7); g.fill(); } }
  g.restore();
  /* üst gösterge */
  const bw = Math.min(420 * s, W - 2 * Math.max(pay.sl, pay.sr) - 2 * (100 * s + 64)), bx = (W - bw) / 2, by = 12 * s + pay.st;
  kutu(bx - 14 * s, by - 4 * s, bw + 28 * s, 38 * s); g.fillStyle = '#39405e'; g.fillRect(bx, by + 22 * s, bw, 4 * s);
  yaz('SEN', bx, by + 13 * s, 11 * s, '#ffc629', 'left', 800); yaz(rv.name, bx + bw, by + 13 * s, 11 * s, '#ff9a8a', 'right', 800); yaz(kalkmadi ? '0,00' : '4,38', W / 2, by + 14 * s, 14 * s, '#fff');
  const cipSag = { x: bx + bw + 22 * s, y: by - 4 * s, w: 78 * s, h: 38 * s }, cipSol = { x: bx - 114 * s, y: by - 4 * s, w: 78 * s, h: 38 * s };
  if (!kalkmadi) { kutu(cipSag.x, cipSag.y, cipSag.w, cipSag.h); yaz(fark > 0 ? 'GERİDESİN' : 'ÖNDESİN', cipSag.x + 39 * s, by + 10 * s, 9 * s, '#9aa3c2', 'center', 800); yaz((fark > 0 ? '−' : '+') + Math.abs(fark).toFixed(1).replace('.', ',') + ' m', cipSag.x + 39 * s, by + 28 * s, 15 * s, fark > 0 ? '#ff8a7a' : '#6fdc7a');
    kutu(cipSol.x, cipSol.y, cipSol.w, cipSol.h); yaz('TEPKİ', cipSol.x + 39 * s, by + 10 * s, 9 * s, '#9aa3c2', 'center', 800); yaz('0,160', cipSol.x + 39 * s, by + 28 * s, 15 * s, '#6fdc7a'); }
  const my = Math.max(by + 62 * s, Yh * .5), hap = t => { g.font = `700 ${14 * s}px "Segoe UI", Arial`; const tw = g.measureText(t).width; kutu(W / 2 - tw / 2 - 14 * s, my - 12 * s, tw + 28 * s, 28 * s, 14 * s); yaz(t, W / 2, my + 7 * s, 14 * s, '#fff', 'center', 700); return Math.round(tw + 28 * s); };
  let hapW = 0;
  if (durum === 'sahne') hapW = hap(dok ? 'Hazır olunca GAZ\'a bas' : 'Hazır olunca ↑ tuşuna bas');
  else if (durum === 'isik') hapW = hap('İbreyi yeşil bantta tut: GAZ\'a 3. sarıdan hemen sonra bas');
  else if (yesilde) yaz('MÜKEMMEL!', W / 2, my + 12 * s, 34 * s, '#6fdc7a');
  if (durum === 'bitis') { yaz('KAZANDIN!', W / 2, H * .36, 58 * s, '#ffc629'); yaz('15,43 sn', W / 2, H * .36 + 34 * s, 24 * s, '#fff'); }
  const soz = { x: Math.round(W / 2 - 150 * s), y: Math.round(my - 18 * s), w: Math.round(300 * s), h: Math.round(36 * s) };
  /* kadran: 240 derece, R = 46s, çerçeve R + 15s, çerçevenin üst yayında 5 lamba (dıştan içe çift çift yanar) */
  const R = 46 * s, cx = W / 2, cy = hb - 6 * s - R / 2, RB = R + 15 * s, A = q => Math.PI * (5 / 6 + 4 / 3 * Math.min(1.05, Math.max(0, q)) / 1.05);
  const lam = durum === 'isik' ? 2 : yesilde ? 5 : 0, halka = lam === 5 ? '#5dff72' : '#39405e';
  const yay = (a, b, c, kal = 8) => { g.strokeStyle = c; g.lineWidth = kal * s; g.lineCap = 'butt'; g.beginPath(); g.arc(cx, cy, R - 5 * s, A(a), A(b)); g.stroke(); };
  g.fillStyle = 'rgba(11,14,27,.9)'; g.beginPath(); g.arc(cx, cy, RB, 0, 7); g.fill(); g.strokeStyle = halka; g.lineWidth = (lam === 5 ? 4 : 2) * s; g.beginPath(); g.arc(cx, cy, RB - (lam === 5 ? 2 : 1) * s, 0, 7); g.stroke();
  if (kalkmadi) { yay(0, .774, '#3d4668'); yay(.774, .899, '#5dff72'); yay(.812, .862, '#d8ffdc', 3); yay(.899, 1, '#ff7a3a'); yay(1, 1.05, '#ff4a3a'); } else { yay(0, .7, '#3d4668'); yay(.7, .84, '#ffb52e'); yay(.84, .95, '#5dff72'); yay(.95, 1.05, '#ff4a3a'); }
  for (let i = 0; i <= 10; i++) { const a = A(i / 10), r1 = R - 12 * s, r2 = R - (i % 2 ? 15 : 18) * s; g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.4 * s; g.beginPath(); g.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2); g.stroke(); }
  const dev = durum === 'sahne' ? .14 : durum === 'isik' ? .83 : .9, ia = A(dev); g.strokeStyle = '#fff'; g.lineWidth = 3 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - Math.cos(ia) * 8 * s, cy - Math.sin(ia) * 8 * s); g.lineTo(cx + Math.cos(ia) * (R - 9 * s), cy + Math.sin(ia) * (R - 9 * s)); g.stroke();
  g.fillStyle = '#14182e'; g.beginPath(); g.arc(cx, cy, 14 * s, 0, 7); g.fill(); g.strokeStyle = '#ffc629'; g.lineWidth = 2 * s; g.stroke(); yaz(kalkmadi ? 'N' : '2', cx, cy + 7.5 * s, 21 * s, '#ffc629'); yaz(kalkmadi ? '0' : '96', cx, cy + R * .5 - 1 * s, 15 * s, '#fff');
  const lambalar = []; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 17 * Math.PI / 180, lx = cx + Math.cos(a) * (R + 7.5 * s), ly = cy + Math.sin(a) * (R + 7.5 * s), yanik = lam === 5 || Math.min(i, 4 - i) < lam; g.fillStyle = !yanik ? '#2a3050' : lam === 5 ? '#5dff72' : '#ffb52e'; g.beginPath(); g.arc(lx, ly, 5 * s, 0, 7); g.fill(); lambalar.push([Math.round(lx), Math.round(ly)]); }
  const saat = { x: Math.round(cx - RB), y: Math.round(cy - RB), w: Math.round(2 * RB), h: Math.round(H - (cy - RB)) };
  /* NOS tüpü: kadranın SAĞINDA (solda NİTRO düğmesi var) */
  const nos = { x: Math.round(cx + RB + 8 * s), y: Math.round(hb - 88 * s), w: Math.round(34 * s), h: Math.round(82 * s) };
  if (nitroVar) { kutu(nos.x, nos.y, nos.w, nos.h, 9 * s); g.fillStyle = '#232842'; g.beginPath(); g.roundRect(nos.x + 11 * s, nos.y + 20 * s, 12 * s, 54 * s, 6 * s); g.fill(); g.fillStyle = '#38e0ff'; g.beginPath(); g.roundRect(nos.x + 11 * s, nos.y + 34 * s, 12 * s, 40 * s, 6 * s); g.fill(); yaz('NOS', nos.x + 17 * s, nos.y + 14 * s, 9 * s, '#38e0ff', 'center', 800); }
  /* klavye ipuçları (dokunmatik değilse) */
  if (!dok) { const tus = (t, a, x, y, hiza) => { g.font = `800 13px "Segoe UI", Arial`; const tw = g.measureText(t).width + 16; const x0 = hiza === 'right' ? x - tw : x; g.fillStyle = 'rgba(11,14,27,.78)'; g.beginPath(); g.roundRect(x0, y - 20, tw, 28, 6); g.fill(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(t, x0 + 8, y); yaz(a, hiza === 'right' ? x0 - 8 : x0 + tw + 8, y, 14, '#cfd6ee', hiza === 'right' ? 'right' : 'left', 800); };
    tus('BOŞLUK', 'VİTES', 24, H - 60, 'left'); if (nitroVar) tus('N', 'NİTRO', 24, H - 24, 'left'); tus('↑', 'GAZ', W - 24, H - 24, 'right'); }
  if (durum === 'durak') { g.fillStyle = 'rgba(11,14,27,.6)'; g.fillRect(0, 0, W, H); yaz('DURAKLADI', W / 2, H * .42, 40 * s, '#fff'); yaz(dok ? 'Devam etmek için dokun' : 'Devam etmek için bir tuşa bas', W / 2, H * .42 + 30 * s, 16 * s, '#cfd6ee', 'center', 700); }
  /* ölçüm: düğmeler offset* ile (katman içi koordinat; dönük ekranda da geçerli), tuval çizimleriyle aynı koordinat sistemi */
  const Rk = e => { let x = 0, y = 0, n = e; while (n && n !== el) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { x, y, w: e.offsetWidth, h: e.offsetHeight }; };
  const kesisir = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const zx = X => ax + (X - ax) * z, zy = Y => Yh + (Y - Yh) * z;
  const benimK = { x: Math.round(zx(ax - (frontX(mm) - rearX(mm)) * P)), y: Math.round(zy(Yn - tavan(mm) * P)), w: Math.round((frontX(mm) - rearX(mm)) * P * z), h: Math.round(tavan(mm) * P * z) };
  const rakipK = { x: Math.round(zx(rb - (frontX(fm) - rearX(fm)) * P * KF)), y: Math.round(zy(Yf - tavan(fm) * P * KF)), w: Math.round((frontX(fm) - rearX(fm)) * P * KF * z), h: Math.round(tavan(fm) * P * KF * z) };
  const yuz = {}, bolge = {}; el.querySelectorAll('[data-k]').forEach(b => { bolge[b.dataset.k] = Rk(b); yuz[b.dataset.k] = Rk(b.querySelector('i')); });
  const cik = Rk(el.querySelector('.b-cik')), C = {}, serit = { x: Math.round(bx - 14 * s), y: Math.round(by - 4 * s), w: Math.round(bw + 28 * s), h: Math.round(38 * s) };
  const cift = (a, an, b, bn) => { if (a && b) C[an + '_' + bn] = kesisir(a, b); };
  cift(benimK, 'araba', saat, 'saat'); cift(benimK, 'araba', yuz.vites, 'vitesYuz'); cift(benimK, 'araba', yuz.nitro, 'nitroYuz'); cift(benimK, 'araba', yuz.gaz, 'gazYuz'); cift(rakipK, 'rakip', yuz.gaz, 'gazYuz'); cift(rakipK, 'rakip', serit, 'serit');
  cift(saat, 'saat', yuz.vites, 'vitesYuz'); cift(saat, 'saat', yuz.nitro, 'nitroYuz'); cift(saat, 'saat', bolge.nitro, 'nitroBolge'); cift(saat, 'saat', bolge.gaz, 'gazBolge'); if (nitroVar) { cift(nos, 'nos', bolge.gaz, 'gazBolge'); cift(nos, 'nos', yuz.nitro, 'nitroYuz'); }
  cift(cik, 'cik', cipSag, 'cipSag'); cift(cik, 'cik', bolge.gaz, 'gazBolge'); cift(bolge.vites, 'vitesBolge', bolge.nitro, 'nitroBolge'); cift(cipSol, 'cipSol', { x: 0, y: 0, w: pay.sl, h: H }, 'solPay'); cift(soz, 'soz', cik, 'cik'); cift(soz, 'soz', serit, 'serit');
  const mm2 = v => +(v / (812 / 143.6)).toFixed(1);                                                             // 812 px = 143,6 mm (iPhone 12-15) varsayımıyla
  T.bitir({ ekran: [W, H], hb, k: +k.toFixed(3), s: +s.toFixed(3), P: +P.toFixed(1), dokunmatik: dok, yan: typeof yanMi === 'function' && yanMi(), pay, satirlar: { Yh: Math.round(Yh), Yf: Math.round(Yf), Yb: Math.round(Yb), Yn: Math.round(Yn), Yk: Math.round(Yk) }, kamera: { ax: Math.round(ax), z: +z.toFixed(2), fark },
    benimAraba: benimK, rakipAraba: rakipK, serit, saat, lambalar, nos: nitroVar ? nos : null, cipSol, cipSag, soz, hapW, cik, yuz, bolge, yuzMm: Object.fromEntries(Object.entries(yuz).map(([a, r]) => [a, [mm2(r.w), mm2(r.h)]])), cakisma: C,
    bosluk: { vitesYuzUst_tekerCizgisi: yuz.vites ? Math.round(yuz.vites.y - Yn) : null, nitroYuz_saat: yuz.nitro ? saat.x - (yuz.nitro.x + yuz.nitro.w) : null, nos_gazBolge: bolge.gaz && nitroVar ? bolge.gaz.x - (nos.x + nos.w) : null, saatUst_tekerCizgisi: Math.round(cy - RB - Yn), cipSag_cik: Math.round(cik.x - (cipSag.x + cipSag.w)), rakipTavan_seritAlt: Math.round(rakipK.y - (serit.y + serit.h)) } });
})().catch(e => T.bitir({ hata: String(e && e.stack || e) }));
