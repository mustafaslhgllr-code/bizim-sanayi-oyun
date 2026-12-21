// t3 (tasarım): dokunmatik düzen ve gösterge yerleşimi taslağı. Oyun dosyalarına dokunmaz; sadece bu test sayfasında geçici bir katman çizer.
// -Ek "durum=sahne|yaris"  "kol=1" başparmak erişim yaylarını da çizer  "nitro=0" NOS'suz araba  "sl=47&sr=34" çentik payı dener
(async () => {
  T.rafDurdur();
  const durum = T.q.get('durum') || 'sahne', kol = T.q.get('kol') === '1', nitroVar = T.q.get('nitro') !== '0';
  const SL = +(T.q.get('sl') || 0), SR = +(T.q.get('sr') || 0), SB = +(T.q.get('sb') || 0), ST = +(T.q.get('st') || 0);
  const w = innerWidth, h = innerHeight, k = Math.max(.85, Math.min(1.3, Math.min(w / 812, h / 375)));
  const dok = T.q.get('dok') === '1' || matchMedia('(hover: none), (pointer: coarse)').matches;
  const el = document.createElement('div'); el.id = 't3m';
  el.style.cssText = 'position:fixed;inset:0;z-index:60;background:#0b0e1b;touch-action:none;user-select:none;-webkit-user-select:none;';
  const st = document.createElement('style');
  st.textContent = `#t3m canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
  #t3m button{position:absolute;touch-action:none;border:0;padding:0;margin:0;background:none;box-shadow:none;color:#fff;font:900 ${Math.round(20 * k)}px/1.05 "Segoe UI",Arial,sans-serif;border-radius:0;-webkit-tap-highlight-color:transparent}
  #t3m button::before,#t3m button::after{display:none}
  #t3m .t3-y{position:absolute;display:grid;place-items:center;text-align:center;border-radius:${Math.round(22 * k)}px;box-shadow:inset 0 0 0 2px rgba(255,255,255,.35);pointer-events:none}
  #t3m .t3-cik{font-size:18px}`;
  document.head.appendChild(st);
  // ölçüler (812x375 için; k ile ölçeklenir)
  const P = n => Math.round(n * k), kenar = 20, alt = 16;
  const GAZ = { w: P(128), h: P(148) }, VIT = { w: P(136), h: P(112) }, NIT = { w: P(92), h: P(84) }, ara = P(16);
  const yuz = (z, y, bg, yazi, ekstra = '') => `<button class="t3-z" data-k="${z.k}" style="${z.css}"><span class="t3-y" style="${y};background:${bg};${ekstra}">${yazi}</span></button>`;
  const zG = { k: 'gaz', css: `right:0;bottom:0;width:${GAZ.w + kenar + SR + P(36)}px;height:${GAZ.h + alt + SB + P(40)}px` };
  const zV = { k: 'vites', css: `left:0;bottom:0;width:${kenar + SL + VIT.w + ara / 2}px;height:${VIT.h + alt + SB + P(28)}px` };
  const zN = { k: 'nitro', css: `left:${kenar + SL + VIT.w + ara / 2}px;bottom:0;width:${ara / 2 + NIT.w + P(16)}px;height:${NIT.h + alt + SB + P(24)}px` };
  const yesilHalka = durum === 'yaris' ? 'box-shadow:inset 0 0 0 2px rgba(255,255,255,.35),0 0 0 5px #5dff72;' : '';
  const nabiz = durum === 'sahne' ? 'box-shadow:inset 0 0 0 2px rgba(255,255,255,.35),0 0 0 6px rgba(255,255,255,.55);' : '';
  el.innerHTML = `<canvas></canvas><button class="t3-cik" style="top:${10 + ST}px;right:${12 + SR}px;width:44px;height:44px"><span class="t3-y" style="inset:0;border-radius:50%;background:rgba(20,24,46,.62)">✕</span></button>`
    + (dok ? yuz(zV, `left:${kenar + SL}px;bottom:${alt + SB}px;width:${VIT.w}px;height:${VIT.h}px`, 'rgba(20,24,46,.66)', '<span>▲<br>VİTES</span>', yesilHalka)
      + (nitroVar ? yuz(zN, `left:${ara / 2}px;bottom:${alt + SB}px;width:${NIT.w}px;height:${NIT.h}px`, 'rgba(24,120,160,.6)', `<span style="font-size:${Math.round(16 * k)}px">NİTRO</span>`, 'box-shadow:inset 0 0 0 2px #38e0ff;') : '')
      + yuz(zG, `right:${kenar + SR}px;bottom:${alt + SB}px;width:${GAZ.w}px;height:${GAZ.h}px`, 'rgba(43,138,58,.62)', `<span style="font-size:${Math.round(24 * k)}px">GAZ</span>`, nabiz) : '');
  document.body.appendChild(el);
  const cv = el.querySelector('canvas'), dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const yaz = (t, x, y, px, c, hiza = 'center', kalin = 900) => { g.font = `${kalin} ${px}px "Segoe UI", Arial`; g.textAlign = hiza; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.lineWidth = Math.max(3, px / 6); g.strokeStyle = '#0b0e1b'; g.strokeText(t, x, y); g.fillStyle = c; g.fillText(t, x, y); };
  // sahne taslağı: gökyüzü, iki şerit, çizgi
  const R = Math.max(56, Math.min(96, h * .165)), cx = w / 2, cy = h - SB - alt - R - 4, yakin = Math.round(cy - R - 8 + 3), uzak = yakin - Math.round(h * .145), px = h * .155;
  const sky = g.createLinearGradient(0, 0, 0, uzak); sky.addColorStop(0, '#0b1030'); sky.addColorStop(1, '#2a2350'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1a1d33'; for (let i = 0; i < 12; i++) { const bw = 60 + (i * 37) % 50, bh = 30 + (i * 53) % 50; g.fillRect(i * 78 - 10, uzak - px - bh + 12, bw, bh + px); }
  g.fillStyle = '#2c303c'; g.fillRect(0, uzak - px * .08, w, h); g.fillStyle = '#353a48'; g.fillRect(0, uzak + 6, w, yakin - uzak); g.fillStyle = '#3b4050'; g.fillRect(0, yakin + 6, w, h);
  const ox = w * .27; g.fillStyle = '#f4efe2'; g.fillRect(ox + px * 1.05, uzak - px * .08, 4, h);
  const araba = (look, x, y, s) => { g.save(); g.translate(x, y); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0, 0, s * 1.3, 6, 0, 0, 7); g.fill(); g.scale(s, -s); try { drawCarSide(g, look, 0); } catch (e) { /* çizilemezse boş */ } g.restore(); };
  const rv = RIVALS[0]; araba({ m: rv.car, c: rv.c, rim: 1, spoiler: 0 }, ox + (durum === 'yaris' ? px * 1.9 : 0), uzak, px * .92); araba(S.cars[0], ox, yakin, px);
  // üst şerit
  const bw = Math.min(420, w - 2 * (150 + Math.max(SL, SR))), bx = (w - bw) / 2;
  g.fillStyle = 'rgba(11,14,27,.78)'; g.beginPath(); g.roundRect(bx - 14, 6 + ST, bw + 28, 30, 10); g.fill(); g.fillStyle = '#6a7396'; g.fillRect(bx, 24 + ST, bw, 4);
  const ilerleme = durum === 'yaris' ? .46 : 0; [[ilerleme + (durum === 'yaris' ? .03 : 0), '#ff9a8a'], [ilerleme, '#ffc629']].forEach(([p, c]) => { g.fillStyle = c; g.beginPath(); g.arc(bx + bw * p, 26 + ST, 7, 0, 7); g.fill(); });
  yaz('SEN', bx, 20 + ST, 11, '#ffc629', 'left', 800); yaz(rv.name.split(' ').pop().toLocaleUpperCase('tr-TR'), bx + bw, 20 + ST, 11, '#ff9a8a', 'right', 800); yaz('400 m', w / 2, 20 + ST, 11, '#9aa3c2', 'center', 800);
  yaz(durum === 'yaris' ? '6,84' : '0,00', kenar + SL, 32 + ST, 22, '#fff', 'left');
  if (durum === 'yaris') yaz('-5 m', w / 2, 58 + ST, 18, '#ff8a7a'); else yaz(`${rv.name}: ${MODELS[rv.car].name}, ${rv.perf} beygir`, w / 2, 56 + ST, 13, '#fff', 'center', 700);
  // devir saati
  const A = q => Math.PI * (.8 + 1.4 * q), yay = (a, b, c, lw = 10) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.arc(cx, cy, R - 6, A(a), A(b)); g.stroke(); };
  g.fillStyle = 'rgba(11,14,27,.88)'; g.beginPath(); g.arc(cx, cy, R + 8, 0, 7); g.fill(); g.lineCap = 'butt';
  if (durum === 'sahne') { yay(0, 1, '#39405e'); yay(.55, .73, '#5dff72', 12); yay(.85, 1, '#ff4a3a'); } else { yay(0, .7, '#4a5472'); yay(.7, .84, '#ffb52e'); yay(.84, .95, '#5dff72', 12); yay(.95, 1, '#ff4a3a'); }
  const rpm = durum === 'sahne' ? .63 : .9; g.strokeStyle = '#fff'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(A(rpm)) * (R - 10), cy + Math.sin(A(rpm)) * (R - 10)); g.stroke();
  yaz(durum === 'sahne' ? 'N' : '2', cx, cy + R * .52, Math.round(R * .46), '#ffc629'); yaz(durum === 'sahne' ? '0 km/s' : '58 km/s', cx, cy + R * .82, Math.round(R * .2), '#fff', 'center', 700);
  // ışık sırası (kalkışta 3 sarı + yeşil, yarışta 5 vites ışığı): devir saatinin hemen üstünde, tek bakış noktası
  const ly = cy - R - 8 - 19, n = durum === 'sahne' ? 4 : 5, adim = durum === 'sahne' ? 30 : 24, lr = durum === 'sahne' ? 10 : 8.5;
  g.fillStyle = 'rgba(11,14,27,.88)'; g.beginPath(); g.roundRect(cx - (n - 1) * adim / 2 - lr - 8, ly - lr - 6, (n - 1) * adim + 2 * lr + 16, 2 * lr + 12, lr + 6); g.fill();
  for (let i = 0; i < n; i++) { const yandi = durum === 'sahne' ? i < 2 : true; g.fillStyle = durum === 'sahne' ? (i === 3 ? '#23402a' : yandi ? '#ffb52e' : '#333a5c') : '#5dff72'; g.beginPath(); g.arc(cx - (n - 1) * adim / 2 + i * adim, ly, i === 3 && durum === 'sahne' ? lr + 1.5 : lr, 0, 7); g.fill(); }
  if (durum === 'sahne') yaz('Yeşil yanınca VİTES\'e bas!', cx, ly - lr - 16, Math.round(15 * Math.max(1, k)), '#fff', 'center', 800); else yaz('MÜKEMMEL!', cx, ly - lr - 16, Math.round(26 * Math.max(1, k)), '#6fdc7a');
  // klavye ipuçları (dokunmatik değilse düğmelerin yerinde)
  if (!dok) { const tus = (t, a, x, y, hiza) => { g.font = '800 14px "Segoe UI", Arial'; const tw = g.measureText(t).width + 16; const x0 = hiza === 'right' ? x - tw : x; g.fillStyle = 'rgba(11,14,27,.78)'; g.beginPath(); g.roundRect(x0, y - 20, tw, 28, 6); g.fill(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(t, x0 + 8, y); yaz(a, hiza === 'right' ? x0 - 8 : x0 + tw + 8, y, 14, '#cfd6ee', hiza === 'right' ? 'right' : 'left', 800); };
    tus('BOŞLUK', 'VİTES', 24, h - 60, 'left'); if (nitroVar) tus('N', 'NİTRO', 24, h - 24, 'left'); tus('↑', 'GAZ', w - 24, h - 24, 'right'); }
  if (kol) { g.lineWidth = 2; g.setLineDash([6, 6]); [[-12, h + 12], [w + 12, h + 12]].forEach(([x, y]) => { g.strokeStyle = 'rgba(255,255,255,.5)'; [70, 215].forEach(r => { g.beginPath(); g.arc(x, y, r * (w / 812 > 1 ? 1 : 1), 0, 7); g.stroke(); }); }); g.setLineDash([]); }
  // ölçüm: yüzler, bölgeler, çakışmalar
  const Rk = e => { const r = e.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; };
  const kesisir = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const saat = { x: Math.round(cx - R - 8), y: Math.round(ly - lr - 6), w: Math.round(2 * R + 16), h: Math.round(cy + R + 8 - (ly - lr - 6)) };
  const benim = { x: Math.round(ox - px * 1.05), y: Math.round(yakin - px * 1.05), w: Math.round(px * 2.1), h: Math.round(px * 1.05) };
  const yuzler = {}, bolgeler = {}; el.querySelectorAll('.t3-z').forEach(b => { bolgeler[b.dataset.k] = Rk(b); yuzler[b.dataset.k] = Rk(b.querySelector('.t3-y')); });
  const mm = v => +(v / (w / 143.6)).toFixed(1); // iPhone X/11 Pro: yatayda 143,6 mm
  T.bitir({ ekran: [w, h], k: +k.toFixed(2), dokunmatik: dok, yan: typeof yanMi === 'function' && yanMi(), yuzler, bolgeler, cik: Rk(el.querySelector('.t3-cik')), saatKumesi: saat, benimAraba: benim,
    yuzMm: Object.fromEntries(Object.entries(yuzler).map(([a, r]) => [a, [mm(r.w), mm(r.h)]])),
    cakisma: { saat_vites: !!bolgeler.vites && kesisir(saat, bolgeler.vites), saat_nitroBolge: !!bolgeler.nitro && kesisir(saat, bolgeler.nitro), saat_nitroYuz: !!yuzler.nitro && kesisir(saat, yuzler.nitro), saat_gaz: !!bolgeler.gaz && kesisir(saat, bolgeler.gaz), araba_saat: kesisir(benim, saat), araba_vitesYuz: !!yuzler.vites && kesisir(benim, yuzler.vites), cik_gaz: !!bolgeler.gaz && kesisir(Rk(el.querySelector('.t3-cik')), bolgeler.gaz) },
    bosluk: { nitroYuz_saat: yuzler.nitro ? saat.x - (yuzler.nitro.x + yuzler.nitro.w) : null, saat_gazYuz: yuzler.gaz ? yuzler.gaz.x - (saat.x + saat.w) : null } });
})();
