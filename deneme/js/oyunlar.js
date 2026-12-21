'use strict';
// Her tamirin kendi mini oyunu. Hepsi tek adım; iş seviyesi yükseldikçe biraz zorlaşır (zor: 0..1)
const zorOf = m => Math.min(1, ((jobById(m.job.id) || {}).lvl || 1) / 22);
const OYUN = {
  yag: adim('yagdok', null, 'Yağı doldur', 'Basılı tutup yağ dök. Huni hemen boşalmaz, çubuktaki seviye MIN ile MAX arasına gelince dökmeyi kes. Huniyi taşırma!'),
  balans: adim('balans', null, 'Balans ağırlığı', 'Teker dönüyor. Kırmızı ağır nokta en alta (sarı oka) gelince tıkla, ağırlık tam karşısına yapışır. 3 tur, her tur daha hızlı.'),
  boya: adim('sprey', null, 'Boya at', 'Basılı tutup tabancayı panelde gezdir. Az boya alttan gösterir, aynı yerde fazla durursan boya akar. Her yer yeşil kalınlıkta olsun.'),
  nitro: adim('boru', null, 'Nitro hattı', 'Boru parçalarına tıklayıp döndür. NOS tüpünden motora kesintisiz bir yol kur.'),
};
// düz yazı: kısa bir etiket
const etiket = (g, t, x, y, px, c, al = 'center') => { g.font = `800 ${px}px "Segoe UI", Arial`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(t, x, y); };

Object.assign(KOS, {
  /* Yağ: huni gecikmeli boşalır, seviyeyi MIN-MAX arasında bırak */
  yagdok(s, m) {
    const { w, h } = m, z = zorOf(m), MIN = .6, MAX = .8 - z * .07; let sev = .08, huni = 0, tasan = 0, bos = 0, son = 0, akis = 0;
    const fx = w * .4, fy = h * .3, gx = w * .8, gy = h * .1, gh = h * .78, gw = 40;
    return {
      tick(dt) { if (son) return; const dok = m.down; akis = dok ? .42 * (.55 + .9 * Math.abs(Math.sin(m.t * 2.4))) * (1 + z * .35) : 0;
        huni += akis * dt; const ak = Math.min(huni, dt * .24); huni -= ak; sev += ak * .78; if (huni > 1) { tasan += huni - 1; huni = 1; if (Math.random() < .5) spark(fx + rnd(-50, 50), fy, '#e0a020', 2); }
        if (!dok && huni < .002 && sev > .3) { bos += dt; if (bos > 1) { son = 1; const p = sev < MIN ? 1 - (MIN - sev) * 4 : sev > MAX ? 1 - (sev - MAX) * 5 : 1 - Math.abs(sev - (MIN + MAX) / 2) / (MAX - MIN) * .3; adimBitti(p - tasan * 1.5); } } else bos = 0; },
      draw(g) {
        // motor ve dolum ağzı
        g.fillStyle = '#59616f'; g.beginPath(); g.roundRect(w * .1, h * .62, w * .55, h * .32, 14); g.fill(); g.strokeStyle = '#14182e'; g.lineWidth = 3; g.stroke();
        for (let i = 0; i < 4; i++) { g.fillStyle = '#4a5160'; g.beginPath(); g.roundRect(w * .14 + i * w * .125, h * .68, w * .1, h * .2, 6); g.fill(); }
        g.fillStyle = '#ffc629'; g.beginPath(); g.roundRect(fx - 14, h * .56, 28, h * .08, 4); g.fill(); g.stroke();
        // huni
        g.fillStyle = '#e4432f'; g.beginPath(); g.moveTo(fx - 60, fy); g.lineTo(fx + 60, fy); g.lineTo(fx + 10, fy + 70); g.lineTo(fx + 10, h * .56); g.lineTo(fx - 10, h * .56); g.lineTo(fx - 10, fy + 70); g.closePath(); g.fill(); g.stroke();
        g.save(); g.beginPath(); g.moveTo(fx - 56, fy + 3); g.lineTo(fx + 56, fy + 3); g.lineTo(fx + 8, fy + 68); g.lineTo(fx - 8, fy + 68); g.closePath(); g.clip(); g.fillStyle = '#c98a16'; g.fillRect(fx - 60, fy + 68 - 65 * huni, 120, 70); g.fillStyle = 'rgba(255,240,180,.35)'; g.fillRect(fx - 60, fy + 68 - 65 * huni, 120, 3); g.restore();
        if (huni > .01) { g.fillStyle = '#c98a16'; g.fillRect(fx - 3, fy + 70, 6, h * .56 - fy - 70); }
        if (huni > .9) etiket(g, 'Taşıyor!', fx, fy - 18, 16, '#ff6b5a');
        // şişe
        const a = m.down ? -1.05 : -.35, bx = fx - 70, by = fy - 50;
        g.save(); g.translate(bx, by); g.rotate(a); g.fillStyle = '#2f7fd6'; g.beginPath(); g.roundRect(-34, -28, 62, 56, 10); g.fill(); g.strokeStyle = '#14182e'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#2f7fd6'; g.fillRect(28, -9, 22, 18); g.strokeRect(28, -9, 22, 18);
        g.fillStyle = '#ffc629'; g.fillRect(-22, -12, 36, 22); etiket(g, '5W30', -4, -1, 11, '#14182e'); g.restore();
        if (akis) { g.strokeStyle = '#c98a16'; g.lineWidth = 3 + akis * 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx + 28, by + 32); g.quadraticCurveTo(bx + 60, by + 30, fx - 5, fy + 6); g.stroke(); }
        // çubuk
        g.fillStyle = '#14182e'; g.beginPath(); g.roundRect(gx, gy, gw, gh, 10); g.fill();
        g.fillStyle = 'rgba(93,255,114,.3)'; g.fillRect(gx, gy + gh * (1 - MAX), gw, gh * (MAX - MIN)); g.strokeStyle = '#5dff72'; g.lineWidth = 2; g.strokeRect(gx, gy + gh * (1 - MAX), gw, gh * (MAX - MIN));
        const lg = g.createLinearGradient(0, gy + gh * (1 - sev), 0, gy + gh); lg.addColorStop(0, '#ffd166'); lg.addColorStop(1, '#a8640c'); g.fillStyle = lg; g.fillRect(gx + 8, gy + gh * (1 - sev), gw - 16, gh * sev);
        etiket(g, 'MAX', gx - 8, gy + gh * (1 - MAX), 13, '#5dff72', 'right'); etiket(g, 'MIN', gx - 8, gy + gh * (1 - MIN), 13, '#5dff72', 'right');
        yaz(g, m.down ? 'Dökülüyor…' : sev < .3 ? 'Basılı tut, dök' : 'Huni boşalıyor, bekle', w * .62, h * .14, 17, '#c5cce2');
        if (tasan > .01) etiket(g, `Dökülen yağ: %${Math.round(tasan * 100)}`, w * .1, h * .97, 13, '#ff9a8a', 'left'); }
    };
  },

  /* Balans: dönen tekerde ağır nokta en alta gelince tıkla */
  balans(s, m) {
    const { w, h } = m, z = zorOf(m), cx = w * .42, cy = h * .52, R = Math.min(w, h) * .38, HIZ = [2.3, 3.1, 4].map(v => v * (1 + z * .35));
    let a = 0, tur = 0, agir = rnd(0, 6.28), dengesiz = 1, sall = 0; const ag = []; let pen = 0, pts = [];
    const fark = x => { let d = (x - Math.PI / 2) % 6.283; if (d < -Math.PI) d += 6.283; if (d > Math.PI) d -= 6.283; return Math.abs(d); };
    return {
      press() { if (tur >= 3) return; const e = fark(a + agir);
        if (e > .55) { pen += .12; sall = .35; sfx('no'); m.yazi.push({ t: 'Kaçırdın', x: cx, y: cy - R - 10, l: .8, c: '#ff6b5a' }); return; }
        const p = 1 - e / .55 * .5; pts.push(p); ag.push(agir + Math.PI); sfx('coin'); spark(cx, cy - R, '#5dff72', 10);
        dengesiz = Math.max(0, dengesiz - p * .34); tur++; agir = rnd(0, 6.28);
        if (tur >= 3) setTimeout(() => adimBitti(pts.reduce((x, y) => x + y, 0) / 3 - pen), 500); },
      tick(dt) { a += dt * (tur < 3 ? HIZ[tur] : 1.5); sall = Math.max(0, sall - dt); },
      draw(g) { const ox = Math.sin(a * 2) * 6 * dengesiz + (sall ? Math.sin(m.t * 70) * 5 : 0), x = cx + ox;
        g.fillStyle = '#2a2f3d'; g.fillRect(cx - 8, cy, 16, h * .5); circle(g, x, cy, R * 1.04, '#1b1d22', '#0b0d12', 4);
        for (let i = 0; i < 30; i++) { const b = a + i / 30 * 6.28; g.strokeStyle = '#2c2f36'; g.lineWidth = 5; g.beginPath(); g.moveTo(x + Math.cos(b) * R * .82, cy + Math.sin(b) * R * .82); g.lineTo(x + Math.cos(b) * R, cy + Math.sin(b) * R); g.stroke(); }
        circle(g, x, cy, R * .66, '#c3c9d2', '#7d8592', 3); for (let i = 0; i < 5; i++) { const b = a + i * 1.2566; g.strokeStyle = '#8d96a3'; g.lineWidth = R * .14; g.beginPath(); g.moveTo(x + Math.cos(b) * R * .16, cy + Math.sin(b) * R * .16); g.lineTo(x + Math.cos(b) * R * .6, cy + Math.sin(b) * R * .6); g.stroke(); }
        circle(g, x, cy, R * .14, '#59616f', '#14182e', 2);
        ag.forEach(b => { const q = a + b; g.save(); g.translate(x + Math.cos(q) * R * .7, cy + Math.sin(q) * R * .7); g.rotate(q + Math.PI / 2); g.fillStyle = '#d5dae0'; g.fillRect(-12, -4, 24, 8); g.strokeStyle = '#14182e'; g.lineWidth = 1.5; g.strokeRect(-12, -4, 24, 8); g.restore(); });
        if (tur < 3) { const q = a + agir; circle(g, x + Math.cos(q) * R * .74, cy + Math.sin(q) * R * .74, 11, '#ff3b2f', '#fff', 2.5); }
        g.fillStyle = '#ffc629'; g.beginPath(); g.moveTo(cx, cy + R * 1.08); g.lineTo(cx - 13, cy + R * 1.08 + 20); g.lineTo(cx + 13, cy + R * 1.08 + 20); g.closePath(); g.fill(); g.strokeStyle = '#14182e'; g.lineWidth = 2; g.stroke();
        // titreşim göstergesi
        const vx = w * .78, vy = h * .16, vh = h * .62; g.fillStyle = '#14182e'; g.beginPath(); g.roundRect(vx, vy, 34, vh, 8); g.fill(); const vv = dengesiz * (.85 + .15 * Math.sin(m.t * 20));
        g.fillStyle = dengesiz > .5 ? '#ff6b5a' : dengesiz > .2 ? '#ffc629' : '#5dff72'; g.fillRect(vx + 6, vy + vh * (1 - vv), 22, vh * vv); etiket(g, 'Titreşim', vx + 17, vy + vh + 16, 13, '#c5cce2');
        yaz(g, `${Math.min(tur + 1, 3)}. tur / 3`, w * .78 + 17, vy - 20, 16, '#ffc629'); }
    };
  },

  /* Boya: tabancayı gezdir, kat eşit olsun, fazlası akar */
  sprey(s, m) {
    const { w, h } = m, z = zorOf(m), x0 = w * .08, y0 = h * .12, bw = w * .72, bh = h * .72, C = 36, Rr = 18, cw = bw / C, ch = bh / Rr, K = new Float32Array(C * Rr), ak = [];
    const LO = .75, HI = 1.45 - z * .1, AKAR = 1.75 - z * .1, renk = elRenk(HEDEF, m); let t = 0, son = 0, sure = 22 - z * 4;
    const ic = (i, j) => { const u = (i + .5) / C, v = (j + .5) / Rr; return !(u > .82 && v < .3 && (u - .82) / .18 > v / .3); }; // kapı: sağ üst köşe pah
    const oc = document.createElement('canvas'); oc.width = C; oc.height = Rr; const px = oc.getContext('2d').createImageData(C, Rr), RGB = (n => [n >> 16, n >> 8 & 255, n & 255])(parseInt(renk.slice(1), 16));
    const hucre = []; for (let j = 0; j < Rr; j++) for (let i = 0; i < C; i++) if (ic(i, j)) hucre.push(j * C + i);
    const bitir = () => { son = 1; const iyi = hucre.filter(k => K[k] >= LO && K[k] <= HI).length / hucre.length; adimBitti(iyi * 1.06 - ak.length * .035); };
    return {
      tick(dt) { if (son) return; t += dt;
        if (m.down) for (const k of hucre) { const i = k % C, j = k / C | 0, d = Math.hypot(x0 + (i + .5) * cw - m.x, y0 + (j + .5) * ch - m.y); if (d < 46) { const o = K[k]; K[k] += dt * 3.3 * (1 - d / 46) ** .6; if (o < AKAR && K[k] >= AKAR && !ak.some(a => Math.hypot(a.x - x0 - (i + .5) * cw, a.y - y0 - (j + .5) * ch) < 26)) ak.push({ x: x0 + (i + .5) * cw, y: y0 + (j + .5) * ch, l: 0 }); } }
        ak.forEach(a => { a.l = Math.min(46, a.l + dt * 30); });
        if (t > sure || hucre.every(k => K[k] >= LO)) bitir(); },
      draw(g) {
        g.save(); g.beginPath(); g.moveTo(x0 + 20, y0); g.lineTo(x0 + bw * .82, y0); g.lineTo(x0 + bw, y0 + bh * .3); g.lineTo(x0 + bw, y0 + bh - 20); g.quadraticCurveTo(x0 + bw, y0 + bh, x0 + bw - 20, y0 + bh); g.lineTo(x0 + 20, y0 + bh); g.quadraticCurveTo(x0, y0 + bh, x0, y0 + bh - 20); g.lineTo(x0, y0 + 20); g.quadraticCurveTo(x0, y0, x0 + 20, y0); g.closePath();
        g.fillStyle = '#b8bcc4'; g.fill(); g.strokeStyle = '#14182e'; g.lineWidth = 3; g.stroke(); g.clip();
        for (const k of hucre) { const v = K[k], o = k * 4, f = v > HI ? .72 : 1; px.data[o] = RGB[0] * f; px.data[o + 1] = RGB[1] * f; px.data[o + 2] = RGB[2] * f; px.data[o + 3] = Math.min(1, v / LO) * 255; } oc.getContext('2d').putImageData(px, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(oc, x0, y0, bw, bh);
        g.globalAlpha = 1; g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x0, y0 + bh * .18, bw, bh * .06);
        ak.forEach(a => { g.fillStyle = shade(renk, .65); g.beginPath(); g.moveTo(a.x - 4, a.y); g.lineTo(a.x + 4, a.y); g.lineTo(a.x + 3, a.y + a.l); g.arc(a.x, a.y + a.l, 3.5, 0, Math.PI); g.closePath(); g.fill(); });
        g.restore();
        if (m.down) { g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(m.x, m.y, 46, 0, 7); g.fill(); }
        g.font = '34px "Segoe UI Emoji", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🎨', m.x + 18, m.y - 18);
        // kalınlık özeti
        const iyi = hucre.filter(k => K[k] >= LO && K[k] <= HI).length / hucre.length, az = hucre.filter(k => K[k] < LO).length / hucre.length, cok = 1 - iyi - az, lx = w * .84, lw = w * .12;
        [['Az', az, '#9aa5b1'], ['İyi', iyi, '#5dff72'], ['Fazla', cok, '#ff9a5a']].forEach(([n, v, c], i) => { etiket(g, n, lx, h * .18 + i * 52, 13, '#c5cce2', 'left'); g.fillStyle = '#14182e'; g.fillRect(lx, h * .18 + i * 52 + 12, lw, 12); g.fillStyle = c; g.fillRect(lx, h * .18 + i * 52 + 12, lw * v, 12); });
        etiket(g, `Akan: ${ak.length}`, lx, h * .18 + 160, 14, ak.length ? '#ff9a8a' : '#c5cce2', 'left'); yaz(g, `${Math.max(0, Math.ceil(sure - t))} sn`, lx + lw / 2, h * .08, 20, '#ffc629'); }
    };
  },

  /* Nitro: boruları döndürüp tüpten motora yol kur */
  boru(s, m) {
    const { w, h } = m, z = zorOf(m), C = 5 + Math.round(z), Rr = 4, cs = Math.min((w - 200) / C, (h - 30) / Rr), ox = (w - cs * C) / 2 + 10, oy = (h - cs * Rr) / 2;
    const rot = k => ((k << 1) | (k >> 3)) & 15, D = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]]; // dx, dy, bu yön, karşı yön
    const r0 = Math.floor(Math.random() * Rr), yol = [[0, r0]]; let [x, y] = [0, r0];
    while (x < C - 1) { const hedef = Math.floor(Math.random() * Rr); while (y !== hedef) { y += Math.sign(hedef - y); yol.push([x, y]); } x++; yol.push([x, y]); }
    const r1 = y, G = []; for (let j = 0; j < Rr; j++) for (let i = 0; i < C; i++) G.push({ k: [5, 3, 3, 7][Math.floor(Math.random() * 4)], a: 0 });
    yol.forEach(([i, j], n) => { let k = 0; const ad = (p, q) => D.forEach(d => { if (p + d[0] === q[0] && j + d[1] === q[1] && p === i) k |= d[2]; });
      if (n === 0) k |= 8; else ad(i, yol[n - 1]); if (n === yol.length - 1) k |= 2; else ad(i, yol[n + 1]); G[j * C + i].k = k; });
    const ilk = G.map(c => c.k);
    G.forEach(c => { const n = Math.floor(Math.random() * 4); for (let q = 0; q < n; q++) c.k = rot(c.k); c.a = 0; });
    let tik = 0, t = 0, son = 0, dolu = new Set();
    const akis = () => { const vis = new Set(), st = []; if (G[r0 * C].k & 8) { st.push([0, r0]); vis.add(r0 * C); }
      while (st.length) { const [i, j] = st.pop(), c = G[j * C + i]; D.forEach(([dx, dy, b, o]) => { const p = i + dx, q = j + dy; if (!(c.k & b) || p < 0 || q < 0 || p >= C || q >= Rr) return; const n = q * C + p; if (!vis.has(n) && G[n].k & o) { vis.add(n); st.push([p, q]); } }); }
      return vis; };
    dolu = akis(); if (dolu.has(r1 * C + C - 1) && G[r1 * C + C - 1].k & 2) { const c = G[yol[1] ? yol[1][1] * C + yol[1][0] : 0]; c.k = rot(c.k); dolu = akis(); }
    const enAz = yol.length * 1.4;
    return {
      _coz() { G.forEach((c, n) => { c.k = ilk[n]; }); dolu = akis(); return dolu.has(r1 * C + C - 1) && !!(G[r1 * C + C - 1].k & 2); }, // test için
      press(px, py) { if (son) return; const i = Math.floor((px - ox) / cs), j = Math.floor((py - oy) / cs); if (i < 0 || j < 0 || i >= C || j >= Rr) return; const c = G[j * C + i]; c.k = rot(c.k); c.a -= Math.PI / 2; tik++; sfx('shift'); dolu = akis();
        if (dolu.has(r1 * C + C - 1) && G[r1 * C + C - 1].k & 2) { son = 1; spark(ox + C * cs + 40, oy + (r1 + .5) * cs, '#38c8ff', 16); setTimeout(() => adimBitti(1 - Math.max(0, tik - enAz) * .025 - Math.max(0, t - 25) * .015), 700); } },
      tick(dt) { if (!son) t += dt; G.forEach(c => { c.a *= Math.pow(.0005, dt); }); },
      draw(g) {
        G.forEach((c, n) => { const i = n % C, j = n / C | 0, x = ox + i * cs, y = oy + j * cs, on = dolu.has(n);
          g.fillStyle = (i + j) % 2 ? '#242c4d' : '#2a3358'; g.fillRect(x, y, cs, cs); g.save(); g.translate(x + cs / 2, y + cs / 2); g.rotate(c.a);
          const yollar = D.filter(d => c.k & d[2]); g.lineCap = 'round';
          [[cs * .3, '#14182e'], [cs * .22, on ? '#38c8ff' : '#8d96a3'], [cs * .07, on ? '#c9f3ff' : '#b8c0cc']].forEach(([lw, col]) => { g.strokeStyle = col; g.lineWidth = lw; yollar.forEach(([dx, dy]) => { g.beginPath(); g.moveTo(0, 0); g.lineTo(dx * cs / 2, dy * cs / 2); g.stroke(); }); });
          circle(g, 0, 0, cs * .13, on ? '#38c8ff' : '#6b7380', '#14182e', 2); g.restore(); });
        g.strokeStyle = '#14182e'; g.lineWidth = 3; g.strokeRect(ox, oy, cs * C, cs * Rr);
        // tüp ve motor
        const ty = oy + (r0 + .5) * cs; g.fillStyle = '#2f7fd6'; g.beginPath(); g.roundRect(ox - 86, ty - 34, 70, 68, 14); g.fill(); g.strokeStyle = '#14182e'; g.lineWidth = 3; g.stroke(); etiket(g, 'NOS', ox - 51, ty, 18, '#fff');
        g.fillStyle = '#8d96a3'; g.fillRect(ox - 16, ty - 8, 16, 16);
        const my = oy + (r1 + .5) * cs; g.fillStyle = '#59616f'; g.beginPath(); g.roundRect(ox + cs * C + 16, my - 40, 80, 80, 12); g.fill(); g.stroke(); etiket(g, 'MOTOR', ox + cs * C + 56, my, 14, '#ffc629');
        g.fillStyle = '#8d96a3'; g.fillRect(ox + cs * C, my - 8, 16, 16);
        yaz(g, `Tık: ${tik}`, w - 60, 20, 15, '#c5cce2'); yaz(g, `${Math.floor(t)} sn`, 60, 20, 15, '#c5cce2'); }
    };
  },
});
