'use strict';
// Kalan 15 tamirin oyunları (oyunlar.js'in devamı)
Object.assign(OYUN, {
  yikama: adim('camur', null, 'Arabayı yıka', 'Süngeri basılı tutup arabanın üstünde ileri geri sürt. Teker üstleri ve alt kısım kalın çamurlu, oralar daha çok sürtme ister. Araba pırıl pırıl olana kadar devam.'),
  patlak: adim('kabarcik', null, 'Deliği bul', 'Sürükleyerek suya batmış tekeri çevir. Delik suyun altına gelince kabarcık çıkar, kabarcığın çıktığı yere tıklayıp tıkacı çak.'),
  aku: adim('kablo', null, 'Aküyü bağla', 'Kablo uçlarını sürükleyip doğru kutba bağla. Önce artı (kırmızı), sonra eksi (siyah). Yanlış kutup kıvılcım çıkarır.'),
  lastik: adim('bijon', null, 'Bijonlar', 'Sıra 2 saniye görünüp kaybolur. Bijonları aynı yıldız sırasıyla sök, sonra yeni sırayla tak.'),
  fren: adim('balata', null, 'Balata değişimi', 'Kaliper cıvatalarını sök, eski balatayı sürükleyip çöpe at. Yeni balatayı tıklayıp çevir: koyu yüzü diske baksın, sonra yerine sürükle ve cıvataları sık.'),
  gocuk: adim('vantuz', null, 'Göçük çek', 'Göçüğe basılı tut, güç dolsun; yeşil alanda bırak. Az çekersen göçük kalır, fazla çekersen tümsek olur.'),
  klima: adim('basinc', null, 'Gaz basıncı', 'Basınç kendi kendine yükseliyor, ara sıra fırlıyor. Basılı tutunca vana açılır, basınç düşer. İbreyi yeşilde tut.'),
  oncam: adim('oncam', null, 'Ön cam takımı', 'Cam vinçte sallanıyor; çerçeveyle tam hizalanınca tıkla. Sonra yapıştırıcıyı çerçeve boyunca, yoldan çıkmadan sür.'),
  kaza: adim('sasi', null, 'Şasi çekme', 'Eğik noktaları tutup kesik çizgiye çek. Metal bırakınca biraz geri yaylanır, komşu noktalar da etkilenir.'),
  egzoz: adim('kaynak', null, 'Kaynak', 'Basılı tutup kaynağı dikiş boyunca soldan sağa gezdir. Yavaş gidersen delik açılır, hızlı gidersen boşluk kalır. Sabit hızda git.'),
  debriyaj: adim('merkez', null, 'Debriyajı merkezle', 'Kayan diski sürükleyip halkanın ortasında tut. Oturunca 6 cıvatayı numara sırasıyla, ikişer tıkla sık.'),
  cam: adim('rakle', null, 'Cam filmi', 'Rakleyi basılı tutup sürükle, kabarcıkları camın kenarına it. Çok hızlı sürtersen film yırtılır.'),
  triger: adim('disli', null, 'Triger ayarı', 'Dişlileri tutup çevir. Her ikisinin işareti de sarı oka gelsin. Eksantrik yaylı, bazen bir diş kayar.'),
  ses: adim('tesisat', null, 'Ses tesisatı', 'Aynı renkteki iki ucu, basılı tutup kablo çizerek birleştir. Kablolar birbirini kesemez.'),
  motor: adim('montaj', null, 'Motor montajı', 'Parça sırasını aklında tut. Sırayla doğru parçayı seç, her parçanın cıvatalarını basılı tutup yeşil torkta bırak.'),
});
// Gri pedallı çöp kovası: (x,y) = alt orta, ac = kapak açıklığı 0..1
function copKovasi(g, x, y, ac) {
  const W = 66, H = 78, ust = W / 2, alt = W / 2 - 7, kh = 12;
  g.save();
  g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(x, y + 2, W * .58, 8, 0, 0, 6.29); g.fill();
  // gövde
  const gr = g.createLinearGradient(x - ust, 0, x + ust, 0);
  gr.addColorStop(0, '#7d848f'); gr.addColorStop(.28, '#b9bfc8'); gr.addColorStop(.55, '#9aa1ab'); gr.addColorStop(1, '#5d636d');
  g.fillStyle = gr; g.beginPath(); g.moveTo(x - ust, y - H); g.lineTo(x + ust, y - H); g.lineTo(x + alt, y); g.lineTo(x - alt, y); g.closePath(); g.fill();
  g.strokeStyle = '#14182e'; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke();
  // dikey oluklar
  g.lineWidth = 2;
  for (let i = -2; i <= 2; i++) { const t = i / 2.6; g.strokeStyle = 'rgba(40,44,54,.45)'; g.beginPath(); g.moveTo(x + t * (ust - 8), y - H + 10); g.lineTo(x + t * (alt - 6), y - 8); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.moveTo(x + t * (ust - 8) + 2.5, y - H + 10); g.lineTo(x + t * (alt - 6) + 2.5, y - 8); g.stroke(); }
  // üst kenar bandı
  g.fillStyle = '#6b717c'; g.beginPath(); g.roundRect(x - ust - 3, y - H - 2, W + 6, 7, 3); g.fill(); g.strokeStyle = '#14182e'; g.lineWidth = 2.5; g.stroke();
  // alt bant
  g.fillStyle = '#545a64'; g.beginPath(); g.roundRect(x - alt - 1, y - 7, (alt + 1) * 2, 7, 2); g.fill(); g.stroke();
  // pedal
  g.fillStyle = '#3b4049'; g.beginPath(); g.roundRect(x - 13, y - 5, 26, 7, 3); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x - 10, y - 4, 20, 2);
  // içerideki kağıt (kapak açıkken görünür)
  if (ac > .05) { g.fillStyle = '#1b1e25'; g.beginPath(); g.ellipse(x, y - H + 1, ust - 2, 5, 0, 0, 6.29); g.fill();
    g.fillStyle = '#e8e2d2'; g.beginPath(); g.moveTo(x - 10, y - H + 1); g.lineTo(x - 4, y - H - 6); g.lineTo(x + 3, y - H - 2); g.lineTo(x + 9, y - H - 7); g.lineTo(x + 13, y - H + 1); g.closePath(); g.fill(); g.strokeStyle = '#14182e'; g.lineWidth = 1.5; g.stroke(); }
  // kapak: arka menteşeden açılır
  g.translate(x + ust + 2, y - H - 2); g.rotate(ac * 1.05);
  const kg = g.createLinearGradient(0, -kh, 0, 0); kg.addColorStop(0, '#c4cad2'); kg.addColorStop(1, '#868d98');
  g.fillStyle = kg; g.beginPath(); g.moveTo(-W - 5, 0); g.quadraticCurveTo(-W - 3, -kh, -W / 2 - 2, -kh); g.quadraticCurveTo(-1, -kh, 1, 0); g.closePath(); g.fill();
  g.strokeStyle = '#14182e'; g.lineWidth = 2.5; g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-W + 6, -kh + 4); g.quadraticCurveTo(-W / 2, -kh - 1, -14, -kh + 4); g.stroke();
  // kapak tutamağı
  g.fillStyle = '#4a505a'; g.beginPath(); g.roundRect(-W / 2 - 12, -kh - 5, 20, 6, 3); g.fill(); g.strokeStyle = '#14182e'; g.lineWidth = 2; g.stroke();
  g.restore();
}
// yandan araba silüeti (x, y sol alt köşe)
function yanAraba(g, x, y, W, H, c) {
  g.fillStyle = c; g.strokeStyle = '#14182e'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y - H * .2); g.quadraticCurveTo(x, y - H * .55, x + W * .12, y - H * .58); g.lineTo(x + W * .3, y - H * .6); g.quadraticCurveTo(x + W * .38, y - H, x + W * .5, y - H);
  g.lineTo(x + W * .68, y - H); g.quadraticCurveTo(x + W * .76, y - H * .98, x + W * .84, y - H * .6); g.lineTo(x + W * .96, y - H * .55); g.quadraticCurveTo(x + W, y - H * .5, x + W, y - H * .2); g.lineTo(x + W, y - H * .12); g.lineTo(x, y - H * .12); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#26384f'; g.beginPath(); g.moveTo(x + W * .35, y - H * .6); g.lineTo(x + W * .42, y - H * .9); g.lineTo(x + W * .66, y - H * .9); g.lineTo(x + W * .78, y - H * .6); g.closePath(); g.fill(); g.strokeStyle = '#14182e'; g.lineWidth = 2; g.stroke();
  g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x + W * .05, y - H * .5, W * .9, H * .05);
  [.2, .8].forEach(k => { circle(g, x + W * k, y - H * .12, H * .2, '#1b1d22', '#0b0d12', 3); circle(g, x + W * k, y - H * .12, H * .11, '#c3c9d2', '#7d8592', 2); });
}
const ipucu = (g, m, t) => yaz(g, t, m.w / 2, 18, 16, '#c5cce2');
const yanlis = (m, t, x, y) => { sfx('no'); m.yazi.push({ t, x, y, l: .9, c: '#ff6b5a' }); };
const bitirle = (r, p) => { if (r.son) return; r.son = 1; setTimeout(() => adimBitti(p), 450); };
const sureYaz = (g, m, t) => yaz(g, `${Math.floor(t)} sn`, m.w - 50, 18, 15, '#ffc629');
// iki doğru parçası kesişiyor mu
const kesis = (a, b, c, d) => { const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b); };
// torku basılı tutarak ayarla: v dolar, yeşilde bırak
function torkCiz(g, x, y, hgt, v, lo, hi) {
  g.fillStyle = '#14182e'; g.beginPath(); g.roundRect(x, y, 40, hgt, 9); g.fill(); g.fillStyle = 'rgba(93,255,114,.35)'; g.fillRect(x, y + hgt * (1 - hi), 40, hgt * (hi - lo)); g.strokeStyle = '#5dff72'; g.lineWidth = 2; g.strokeRect(x, y + hgt * (1 - hi), 40, hgt * (hi - lo));
  g.fillStyle = v > hi ? '#ff6b5a' : '#ffc629'; g.fillRect(x + 7, y + hgt * (1 - v), 26, hgt * v); etiket(g, `${Math.round(v * 120)} Nm`, x + 20, y + hgt + 14, 13, '#fff');
}

Object.assign(KOS, {
  /* Yıkama: gerçekçi kir tabakası, süngerle sürterek sil */
  camur(s, m) {
    const { w, h } = m, z = zorOf(m), q = m.dpr || 1, kopuk = [];
    const yeni = () => { const c = document.createElement('canvas'); c.width = w * q; c.height = h * q; const x = c.getContext('2d'); x.scale(q, q); return [c, x]; };
    const [oc, og] = yeni(); let teker = [];
    try { bench(og, w, h, () => drawCarSide(og, plain(m.job), 0), true); const md = MODELS[m.job.m], sc = Math.min(w / 3.1, h / 1.65); teker = md.wheels.map(l => { const p = benchAt(w, h, l, md.r); return [p[0], p[1], md.r * sc]; }); }
    catch (e) { yanAraba(og, w * .1, h * .93, w * .72, h * .66, elRenk(EL_CAR, m)); }
    const opx = og.getImageData(0, 0, oc.width, oc.height).data, dolu = (x, y) => opx[(Math.round(y * q) * oc.width + Math.round(x * q)) * 4 + 3] > 200;
    let x1 = w, x2 = 0, y1 = h, y2 = 0; for (let y = 0; y < h; y += 3) for (let x = 0; x < w; x += 3) if (dolu(x, y)) { x1 = Math.min(x1, x); x2 = Math.max(x2, x); y1 = Math.min(y1, y); y2 = Math.max(y2, y); }
    const H = y2 - y1, W = x2 - x1; if (!teker.length) teker = [[x1 + W * .2, y2 - H * .15, H * .2], [x1 + W * .8, y2 - H * .15, H * .2]];
    const gurultu = (gw, gh, lo) => { const c = document.createElement('canvas'); c.width = gw; c.height = gh; const x = c.getContext('2d'), id = x.createImageData(gw, gh); for (let i = 0; i < gw * gh; i++) id.data[i * 4 + 3] = (lo + (1 - lo) * Math.random()) * 255; x.putImageData(id, 0, 0); return c; };
    const [dc, dg] = yeni(), kat = (fn, ...nz) => { const [c, x] = yeni(); fn(x); x.globalCompositeOperation = 'destination-in'; x.imageSmoothingEnabled = true; nz.forEach(n => x.drawImage(n, 0, 0, w, h)); dg.drawImage(c, 0, 0, w, h); };
    // 1) alt gövdede kir filmi (yukarı doğru incelir), lekeli
    kat(x => { const gr = x.createLinearGradient(0, y1 + H * .25, 0, y2); gr.addColorStop(0, 'rgba(140,118,88,0)'); gr.addColorStop(.4, 'rgba(126,100,70,.5)'); gr.addColorStop(1, 'rgba(84,62,40,.92)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); }, gurultu(18, 8, .25), gurultu(70, 28, .55));
    // 2) her yere ince toz
    kat(x => { x.fillStyle = 'rgba(176,156,124,.22)'; x.fillRect(0, 0, w, h); }, gurultu(30, 12, .1));
    // 3) teker çamurlukları: koyu ıslak çamur + sıçrayan damlalar
    teker.forEach(([wx, wy, wr]) => {
      kat(x => { const rg = x.createRadialGradient(wx, wy, wr * .85, wx, wy, wr * 1.75); rg.addColorStop(0, 'rgba(62,42,24,.85)'); rg.addColorStop(1, 'rgba(62,42,24,0)'); x.fillStyle = rg; x.beginPath(); x.arc(wx, wy, wr * 1.75, 0, 7); x.fill(); }, gurultu(40, 16, .2));
      for (let i = 0; i < 650; i++) { const a = Math.PI * (1.02 + Math.random() * .96), d = wr * (1 + Math.pow(Math.random(), 1.7) * 1.9), x = wx + Math.cos(a) * d, y = wy + Math.sin(a) * d * .85, rr = .4 + Math.random() * Math.random() * 2.6, kuru = Math.random() < .35;
        dg.fillStyle = kuru ? `rgba(${150 + rnd(0, 30) | 0},${128 + rnd(0, 24) | 0},${96 + rnd(0, 20) | 0},${rnd(.3, .7)})` : `rgba(${52 + rnd(0, 36) | 0},${36 + rnd(0, 26) | 0},${20 + rnd(0, 16) | 0},${rnd(.45, .92)})`;
        dg.save(); dg.translate(x, y); dg.rotate(a); dg.beginPath(); dg.ellipse(0, 0, rr * (1 + Math.random() * 1.1), rr, 0, 0, 7); dg.fill(); dg.restore(); }
      // lastiğe yapışmış çamur
      dg.strokeStyle = 'rgba(96,74,50,.55)'; dg.lineWidth = wr * .2; dg.setLineDash([wr * .3, wr * .2, wr * .15, wr * .35]); dg.beginPath(); dg.arc(wx, wy, wr * .88, Math.PI * .1, Math.PI * .9); dg.stroke(); dg.setLineDash([]);
    });
    // 4) yağmur/akıntı izleri (camların altından aşağı)
    for (let i = 0; i < 22; i++) { const x = x1 + W * rnd(.06, .94), ys = y1 + H * rnd(.32, .55), L = H * rnd(.08, .3), lw = rnd(1, 2.6), gr = dg.createLinearGradient(0, ys, 0, ys + L); gr.addColorStop(0, 'rgba(90,70,46,.5)'); gr.addColorStop(1, 'rgba(90,70,46,0)'); dg.strokeStyle = gr; dg.lineWidth = lw; dg.beginPath(); dg.moveTo(x, ys); dg.quadraticCurveTo(x + rnd(-2, 2), ys + L * .5, x + rnd(-3, 3), ys + L); dg.stroke(); }
    // 5) alt kısımda ince benek
    for (let i = 0; i < 1400; i++) { const x = x1 + Math.random() * W, y = y2 - Math.pow(Math.random(), 1.6) * H * .6; dg.fillStyle = Math.random() < .6 ? `rgba(60,42,24,${rnd(.15, .5)})` : `rgba(180,160,130,${rnd(.15, .4)})`; dg.fillRect(x, y, rnd(.6, 1.8), rnd(.6, 1.8)); }
    dg.globalCompositeOperation = 'destination-in'; dg.setTransform(1, 0, 0, 1, 0, 0); dg.drawImage(oc, 0, 0); dg.setTransform(q, 0, 0, q, 0, 0); dg.globalCompositeOperation = 'source-over';
    // temizlik ızgarası: kalınlık kirin yoğunluğundan
    const CS = 5, C = Math.ceil(w / CS), Rr = Math.ceil(h / CS), T = new Float32Array(C * Rr), T0 = new Float32Array(C * Rr), dpx = dg.getImageData(0, 0, dc.width, dc.height).data; let top = 0;
    for (let j = 0; j < Rr; j++) for (let i = 0; i < C; i++) { const a = dpx[(Math.min(dc.height - 1, Math.round((j + .5) * CS * q)) * dc.width + Math.min(dc.width - 1, Math.round((i + .5) * CS * q))) * 4 + 3] / 255; if (a > .06) { T[j * C + i] = T0[j * C + i] = .5 + 2.3 * a * (1 + z * .4); top += T[j * C + i]; } }
    const mk = document.createElement('canvas'); mk.width = C; mk.height = Rr; const mkx = mk.getContext('2d'), mid = mkx.createImageData(C, Rr), [lc, lx] = yeni(); let kirli = true, kalan = top;
    const RAD = 32, oran = .012 / (1 + z * .3);
    let t = 0, px = 0, py = 0;
    return { son: 0, _sil: () => { T.fill(0); kalan = 0; kirli = true; },
      press(x, y) { px = x; py = y; },
      drag(x, y) { if (this.son) return; const d = Math.min(60, Math.hypot(x - px, y - py)); px = x; py = y; let sil = 0;
        for (let j = Math.max(0, Math.floor((y - RAD) / CS)); j <= Math.min(Rr - 1, Math.floor((y + RAD) / CS)); j++) for (let i = Math.max(0, Math.floor((x - RAD) / CS)); i <= Math.min(C - 1, Math.floor((x + RAD) / CS)); i++) {
          const k = j * C + i; if (T[k] <= 0) continue; const r = Math.hypot((i + .5) * CS - x, (j + .5) * CS - y) / RAD; if (r >= 1) continue; const e = Math.min(T[k], d * oran * (1 - r * r)); T[k] -= e; sil += e; }
        if (sil > 0) { kalan -= sil; kirli = true; if (Math.random() < .5) kopuk.push({ x: x + rnd(-22, 22), y: y + rnd(-14, 14), r: rnd(3, 8), l: 1, k: Math.random() < .3 }); }
        if (kalan / top < .05) { sfx('coin'); bitirle(this, 1 - Math.max(0, t - 22) * .02); } },
      tick(dt) { if (!this.son) t += dt; kopuk.forEach(k => { k.l -= dt * .45; k.y += dt * 6; }); for (let i = kopuk.length; i--;) if (kopuk[i].l <= 0) kopuk.splice(i, 1); },
      draw(g) { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse((x1 + x2) / 2, y2 - 2, W * .48, 9, 0, 0, 7); g.fill(); g.drawImage(oc, 0, 0, w, h);
        if (kirli) { for (let k = 0; k < C * Rr; k++) mid.data[k * 4 + 3] = T0[k] ? 255 * Math.pow(T[k] / T0[k], .55) : 0; mkx.putImageData(mid, 0, 0);
          lx.setTransform(1, 0, 0, 1, 0, 0); lx.globalCompositeOperation = 'source-over'; lx.clearRect(0, 0, lc.width, lc.height); lx.drawImage(dc, 0, 0); lx.globalCompositeOperation = 'destination-in'; lx.imageSmoothingEnabled = true; lx.drawImage(mk, 0, 0, C, Rr, 0, 0, C * CS * q, Rr * CS * q); kirli = false; }
        g.drawImage(lc, 0, 0, w, h);
        kopuk.forEach(k => circle(g, k.x, k.y, k.r, k.k ? `rgba(200,190,170,${k.l * .7})` : `rgba(255,255,255,${k.l * .85})`, `rgba(255,255,255,${k.l * .5})`, 1));
        g.font = '38px "Segoe UI Emoji", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🧽', m.x, m.y);
        ipucu(g, m, `Temizlik: %${Math.min(100, Math.round((1 - kalan / top) / .95 * 100))}`); sureYaz(g, m, t); }
    };
  },
  /* Patlak: tekeri çevir, kabarcık çıkan deliğe tıkla */
  kabarcik(s, m) {
    const { w, h } = m, cx = w * .45, cy = h * .45, R = h * .37, su = h * .56; let a = rnd(0, 6.28), del = rnd(0, 6.28), px = 0, bas = null, pen = 0, t = 0; const B = [];
    const delYer = () => [cx + Math.cos(a + del) * R * .9, cy + Math.sin(a + del) * R * .9];
    return { son: 0,
      press(x, y) { px = x; bas = [x, y]; },
      drag(x) { a += (x - px) * .012; px = x; },
      release(x, y) { if (this.son || !bas) return; const kip = Math.hypot(x - bas[0], y - bas[1]) < 8; bas = null; if (!kip) return; const [dx, dy] = delYer();
        if (Math.hypot(x - dx, y - dy) < 22 && dy > su) { sfx('coin'); spark(dx, dy, '#ffc629', 12); this.tikac = 1; bitirle(this, 1 - pen - Math.max(0, t - 15) * .02); } else { pen += .12; yanlis(m, 'Delik orada değil', x, y - 30); } },
      tick(dt) { if (!this.son) t += dt; const [dx, dy] = delYer(); if (dy > su + 4 && Math.random() < dt * 14) B.push({ x: dx + rnd(-3, 3), y: dy, r: rnd(2, 5) });
        B.forEach(b => { b.y -= dt * 75; b.x += Math.sin(b.y * .12) * .5; }); for (let i = B.length; i--;) if (B[i].y < su) { spark(B[i].x, su, '#cfefff', 1); B.splice(i, 1); } },
      draw(g) { g.fillStyle = '#9aa5b1'; g.beginPath(); g.roundRect(w * .12, h * .38, w * .66, h * .58, 16); g.fill(); g.strokeStyle = '#14182e'; g.lineWidth = 3; g.stroke();
        circle(g, cx, cy, R, '#1b1d22', '#0b0d12', 4); for (let i = 0; i < 26; i++) { const b = a + i / 26 * 6.28; g.strokeStyle = '#2c2f36'; g.lineWidth = 6; g.beginPath(); g.moveTo(cx + Math.cos(b) * R * .8, cy + Math.sin(b) * R * .8); g.lineTo(cx + Math.cos(b) * R * .98, cy + Math.sin(b) * R * .98); g.stroke(); }
        circle(g, cx, cy, R * .6, '#c3c9d2', '#7d8592', 3); for (let i = 0; i < 5; i++) { const b = a + i * 1.2566; circle(g, cx + Math.cos(b) * R * .38, cy + Math.sin(b) * R * .38, R * .07, '#8d96a3'); } circle(g, cx, cy, R * .12, '#59616f');
        if (this.tikac) { const [dx, dy] = delYer(); circle(g, dx, dy, 6, '#e4432f', '#14182e', 2); }
        g.fillStyle = 'rgba(70,160,230,.45)'; g.fillRect(w * .13, su, w * .64, h * .95 - su); g.strokeStyle = 'rgba(220,245,255,.8)'; g.lineWidth = 2; g.beginPath(); for (let x = w * .13; x <= w * .77; x += 8) g.lineTo(x, su + Math.sin(x * .05 + m.t * 3) * 2); g.stroke();
        B.forEach(b => circle(g, b.x, b.y, b.r, 'rgba(230,248,255,.5)', 'rgba(255,255,255,.9)', 1.2));
        ipucu(g, m, 'Sürükle: tekeri çevir · Kabarcığın çıktığı yere tıkla'); sureYaz(g, m, t); }
    };
  },

  /* Akü: kabloları doğru kutba, doğru sırayla bağla */
  kablo(s, m) {
    const { w, h } = m, z = zorOf(m), ters = Math.random() < .5, bx = w * .52, by = h * .36, bw = w * .3, bh = h * .52;
    const T = [{ ad: '+', c: '#e4432f', x: bx + bw * (ters ? .78 : .22), y: by }, { ad: '−', c: '#2a2d34', x: bx + bw * (ters ? .22 : .78), y: by }];
    const K = [{ ad: '+', c: '#e4432f', oy: h * .3 }, { ad: '−', c: '#1d1d1d', oy: h * .62 }];
    if (z > .25) { T.push({ ad: 'Şasi', c: '#8d96a3', x: bx - w * .08, y: by + bh * .9 }); K.push({ ad: 'Şasi', c: '#6b4528', oy: h * .86 }); }
    K.forEach(k => Object.assign(k, { ox: w * .06, x: w * .2, y: k.oy, bag: 0 })); let tut = null, pen = 0, sira = 0, t = 0;
    return { son: 0,
      press(x, y) { tut = K.find(k => !k.bag && Math.hypot(x - k.x, y - k.y) < 30) || null; },
      drag(x, y) { if (tut) { tut.x = x; tut.y = y; } },
      release(x, y) { if (!tut) return; const k = tut; tut = null; const u = T.find(u => Math.hypot(x - u.x, y - u.y) < 32); if (!u) return;
        const geri = () => { k.x = w * .2; k.y = k.oy; };
        if (u.ad !== k.ad) { pen += .2; spark(u.x, u.y, '#ffe066', 16); yanlis(m, 'Yanlış kutup! Kıvılcım', u.x, u.y - 40); geri(); return; }
        if (K.indexOf(k) !== sira) { pen += .12; yanlis(m, sira === 0 ? 'Önce artı kutbu bağla' : 'Sırayla bağla', u.x, u.y - 40); geri(); return; }
        k.bag = 1; k.x = u.x; k.y = u.y; sira++; sfx('coin'); spark(u.x, u.y, '#5dff72', 8); if (K.every(k => k.bag)) bitirle(this, 1 - pen - Math.max(0, t - 12) * .02); },
      tick(dt) { if (!this.son) t += dt; },
      draw(g) { g.fillStyle = '#2a2d34'; g.beginPath(); g.roundRect(bx, by, bw, bh, 12); g.fill(); g.strokeStyle = '#14182e'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#3a4050'; g.fillRect(bx, by + bh * .25, bw, bh * .12); yaz(g, '12V 60Ah', bx + bw / 2, by + bh * .65, 18, '#ffc629');
        if (K.length > 2) { g.fillStyle = '#59616f'; g.beginPath(); g.roundRect(bx - w * .16, by + bh * .7, w * .14, bh * .32, 8); g.fill(); g.stroke(); etiket(g, 'Gövde', bx - w * .09, by + bh * .78, 12, '#c5cce2'); }
        T.forEach(u => { circle(g, u.x, u.y, 15, u.c, '#0b0d12', 3); yaz(g, u.ad === 'Şasi' ? '⏚' : u.ad, u.x, u.y - 30, 20, u.ad === '+' ? '#ff8a7a' : '#fff'); });
        K.forEach(k => { g.strokeStyle = k.c; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(k.ox, k.oy); g.bezierCurveTo(k.ox + 120, k.oy + 40, k.x - 90, k.y + 70, k.x, k.y); g.stroke();
          g.fillStyle = k.bag ? '#c9a227' : '#d5a520'; g.beginPath(); g.roundRect(k.x - 13, k.y - 10, 26, 20, 5); g.fill(); g.strokeStyle = '#14182e'; g.lineWidth = 2; g.stroke(); if (!k.bag) etiket(g, k.ad, k.x, k.y - 22, 13, '#fff'); });
        ipucu(g, m, `Sıra: ${K.map(k => k.ad).join(' → ')}`); sureYaz(g, m, t); }
    };
  },

  /* Lastik: yıldız sırasını ezberle, sök ve tak */
  bijon(s, m) {
    const { w, h } = m, z = zorOf(m), cx = w * .42, cy = h * .52, R = h * .42, S = [0, 2, 4, 1, 3]; let faz = 0, bas = 0, i = 0, pen = 0, t = 0; const per = .55 - z * .15; let goster = 5 * per + .7, gtop = goster;
    const P = Array.from({ length: 5 }, (_, k) => { const a = -Math.PI / 2 + k * 1.2566; return [cx + Math.cos(a) * R * .32, cy + Math.sin(a) * R * .32]; }), var_ = [1, 1, 1, 1, 1];
    const seq = () => S.map(k => (k + bas) % 5);
    return { son: 0,
      press(x, y) { if (goster > 0) { goster = 0; return; } const n = P.findIndex(([px, py]) => Math.hypot(x - px, y - py) < 22); if (n < 0) return;
        if (n !== seq()[i]) { pen += .12; yanlis(m, 'Sıra yanlış', x, y - 34); return; }
        var_[n] = faz; i++; sfx('shift'); spark(x, y, '#ffc629', 6);
        if (i >= 5) { if (faz === 0) { faz = 1; i = 0; bas = 1 + Math.floor(Math.random() * 4); goster = gtop = 5 * per + .5; sfx('coin'); } else bitirle(this, 1 - pen - Math.max(0, t - 16) * .015); } },
      tick(dt) { if (!this.son) t += dt; if (goster > 0) goster -= dt; },
      draw(g) { circle(g, cx, cy, R, '#1b1d22', '#0b0d12', 4); circle(g, cx, cy, R * .64, faz ? '#d5dae0' : '#c3c9d2', '#7d8592', 3); circle(g, cx, cy, R * .12, '#59616f');
        const sq = seq(), acik = goster > 0 ? Math.min(5, Math.floor((gtop - goster) / per) + 1) : 0;
        if (acik > 1) { g.strokeStyle = 'rgba(255,198,41,.75)'; g.lineWidth = 3; g.setLineDash([7, 5]); g.beginPath(); sq.slice(0, acik).forEach((n, k) => k ? g.lineTo(...P[n]) : g.moveTo(...P[n])); g.stroke(); g.setLineDash([]); }
        P.forEach(([x, y], n) => { const rk = sq.indexOf(n), simdi = goster > 0 && rk === acik - 1;
          if (simdi) circle(g, x, y, 22 + 4 * Math.sin(m.t * 14), 'rgba(255,198,41,.35)', '#ffc629', 3);
          if (var_[n]) nut(g, x, y, 15, faz && rk < i ? '#6fdc7a' : '#f4f6fb', 0); else circle(g, x, y, 7, '#2a2d34');
          if (goster > 0 && rk < acik) { const a = Math.atan2(y - cy, x - cx), bx = cx + Math.cos(a) * R * .52, by = cy + Math.sin(a) * R * .52; circle(g, bx, by, 13, simdi ? '#ffc629' : '#14182e', '#ffc629', 2.5); etiket(g, String(rk + 1), bx, by + 1, 15, simdi ? '#14182e' : '#ffc629'); } });
        yaz(g, goster > 0 ? 'Sırayı izle, aklında tut' : faz ? `Yeni lastik: tak (${i}/5)` : `Eski lastik: sök (${i}/5)`, w * .78, h * .3, 18, '#ffc629');
        etiket(g, goster > 0 ? 'Tıklarsan geçersin' : 'Sıra artık gizli, aklından', w * .78, h * .42, 13, '#c5cce2'); sureYaz(g, m, t); }
    };
  },

  /* Fren: cıvata, eski balata, yeni balata (doğru yön), cıvata */
  balata(s, m) {
    const { w, h } = m, dx = w * .3, dy = h * .52, DR = h * .42, kx = w * .44, slot = [kx + 10, dy - 50, 26, 100];
    let faz = 0, civ = [2, 2], eski = [slot[0], slot[1]], yeni = [w * .78, dy - 50], yon = Math.random() < .5 ? 1 : -1, tut = null, off = [0, 0], pen = 0, t = 0, bas = null, kapak = 0;
    const C = [[kx + 23, dy - 78], [kx + 23, dy + 78]];
    return { son: 0,
      press(x, y) { bas = [x, y]; if (faz === 0 || faz === 3) { const n = C.findIndex(([a, b]) => Math.hypot(x - a, y - b) < 20); if (n < 0) return; if (faz === 0 ? civ[n] > 0 : civ[n] < 2) { civ[n] += faz === 0 ? -1 : 1; sfx('shift'); spark(x, y, '#ffc629', 5); }
          if (faz === 0 && civ.every(c => c === 0)) faz = 1; if (faz === 3 && civ.every(c => c === 2)) bitirle(this, 1 - pen - Math.max(0, t - 18) * .015); return; }
        const p = faz === 1 ? eski : yeni; if (x > p[0] - 6 && x < p[0] + 32 && y > p[1] - 6 && y < p[1] + 106) { tut = p; off = [x - p[0], y - p[1]]; } },
      drag(x, y) { if (tut) { tut[0] = x - off[0]; tut[1] = y - off[1]; } },
      release(x, y) { const kip = bas && Math.hypot(x - bas[0], y - bas[1]) < 6; if (!tut) return; const p = tut; tut = null;
        if (faz === 1) { if (p[0] > w * .62) { faz = 2; sfx('coin'); } else { p[0] = slot[0]; p[1] = slot[1]; } return; }
        if (faz === 2) { if (kip) { yon = -yon; sfx('shift'); p[0] = w * .78; p[1] = dy - 50; return; }
          if (Math.hypot(p[0] - slot[0], p[1] - slot[1]) < 45) { if (yon !== -1) { pen += .15; yanlis(m, 'Ters takılmaz! Koyu yüz diske baksın', w / 2, h * .2); p[0] = w * .78; p[1] = dy - 50; return; } p[0] = slot[0]; p[1] = slot[1]; faz = 3; sfx('coin'); }
          else { p[0] = w * .78; p[1] = dy - 50; } } },
      tick(dt) { if (!this.son) t += dt; kapak += ((faz === 1 && tut && tut[0] > w * .62 ? 1 : 0) - kapak) * Math.min(1, dt * 12); },
      draw(g) { circle(g, dx, dy, DR, '#8d96a3', '#4a5160', 4); circle(g, dx, dy, DR * .72, '#a7afba'); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; circle(g, dx + Math.cos(a) * DR * .82, dy + Math.sin(a) * DR * .82, 4, '#59616f'); } circle(g, dx, dy, DR * .3, '#59616f', '#14182e', 2);
        g.fillStyle = '#d8402f'; g.beginPath(); g.roundRect(kx, dy - 95, 46, 190, 14); g.fill(); g.strokeStyle = '#14182e'; g.lineWidth = 3; g.stroke();
        const pad = (p, sol) => { g.fillStyle = '#9aa5b1'; g.fillRect(p[0], p[1], 26, 100); g.fillStyle = '#4a3020'; g.fillRect(sol ? p[0] : p[0] + 16, p[1] + 4, 10, 92); g.strokeStyle = '#14182e'; g.lineWidth = 2; g.strokeRect(p[0], p[1], 26, 100); };
        if (faz <= 1) pad(eski, true); if (faz >= 2) pad(yeni, yon === -1);
        C.forEach(([a, b], n) => { if (faz === 0 || faz === 3 || civ[n]) nut(g, a, b, 13, civ[n] === 2 ? (faz === 3 ? '#6fdc7a' : '#f4f6fb') : civ[n] ? '#ffc629' : '#59616f', civ[n]); });
        copKovasi(g, w * .66 + 40, h * .74 + 62, kapak);
        ipucu(g, m, ['1) Kaliper cıvatalarını sök (ikişer tık)', '2) Eski balatayı tutup çöpe sürükle', '3) Yeni balata: tıkla çevir, koyu yüz sola; yerine sürükle', '4) Cıvataları sık'][faz]); sureYaz(g, m, t); }
    };
  },

  /* Göçük: vantuz gücünü yeşilde bırak */
  vantuz(s, m) {
    const { w, h } = m, z = zorOf(m), lo = .6 + z * .03, hi = .8 - z * .04, renk = elRenk(EL_CAR, m), n = 3 + Math.round(z), D = [];
    for (let i = 0; i < n; i++) D.push({ x: w * (.16 + .62 * (i + .5) / n) + rnd(-15, 15), y: h * rnd(.35, .72), d: 1, den: 0, ok: 0 });
    let tut = null, f = 0, t = 0;
    return { son: 0,
      press(x, y) { tut = D.find(d => !d.ok && Math.hypot(x - d.x, y - d.y) < 40) || null; f = 0; if (tut) sfx('shift'); },
      release() { if (!tut) return; const d = tut; tut = null; d.den++;
        if (f < lo) { d.d = Math.max(.15, d.d - f * .7); yanlis(m, 'Az çektin, biraz kaldı', d.x, d.y - 50); }
        else if (f > hi) { d.d = -.6; d.ok = 1; d.q = .4; sfx('no'); m.yazi.push({ t: 'Tümsek oldu', x: d.x, y: d.y - 50, l: .9, c: '#ff9a5a' }); }
        else { d.d = 0; d.ok = 1; d.q = 1 - (d.den - 1) * .12; sfx('coin'); spark(d.x, d.y, '#5dff72', 10); }
        if (D.every(d => d.ok)) bitirle(this, D.reduce((a, d) => a + d.q, 0) / n - Math.max(0, t - 18) * .01); },
      tick(dt) { if (!this.son) t += dt; if (tut && m.down) f = Math.min(1.1, f + dt * (.62 + z * .3)); },
      draw(g) { g.fillStyle = renk; g.beginPath(); g.roundRect(w * .08, h * .14, w * .76, h * .76, 24); g.fill(); g.strokeStyle = '#14182e'; g.lineWidth = 3; g.stroke(); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(w * .08, h * .26, w * .76, h * .05);
        D.forEach(d => { if (d.d > 0) { const gr = g.createRadialGradient(d.x - 6, d.y - 6, 2, d.x, d.y, 42); gr.addColorStop(0, `rgba(0,0,0,${.6 * d.d})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(d.x, d.y, 42, 0, 7); g.fill(); }
          else if (d.d < 0) { const gr = g.createRadialGradient(d.x - 8, d.y - 8, 2, d.x, d.y, 40); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(d.x, d.y, 40, 0, 7); g.fill(); } });
        if (tut) { circle(g, tut.x, tut.y, 30, 'rgba(255,255,255,.35)', '#14182e', 3); torkCiz(g, w * .88, h * .15, h * .66, Math.min(1, f), lo, hi); }
        ipucu(g, m, 'Göçüğe basılı tut, güç yeşildeyken bırak'); sureYaz(g, m, t); }
    };
  },

  /* Klima: basınç ibresini yeşilde tut */
  basinc(s, m) {
    const { w, h } = m, z = zorOf(m), lo = .44 + z * .02, hi = .6 - z * .03, hedef = 8; let p = .2, itme = 0, iyi = 0, t = 0;
    const gx = w * .4, gy = h * .78, GR = h * .58;
    return { son: 0,
      tick(dt) { if (this.son) return; t += dt; if (Math.random() < dt * (.35 + z * .3)) itme = rnd(.25, .5); p += dt * (.1 + itme) - (m.down ? dt * (.42 + z * .1) : 0); itme = Math.max(0, itme - dt * .6); p = Math.max(0, Math.min(1, p));
        if (p >= lo && p <= hi) iyi += dt; if (iyi >= hedef || t > 26) bitirle(this, iyi >= hedef ? 1 - Math.max(0, t - hedef - 3) * .035 : iyi / hedef * .7); },
      draw(g) { g.fillStyle = '#e8edf2'; g.beginPath(); g.arc(gx, gy, GR, Math.PI, 0); g.closePath(); g.fill(); g.strokeStyle = '#14182e'; g.lineWidth = 4; g.stroke();
        g.strokeStyle = '#5dff72'; g.lineWidth = 16; g.beginPath(); g.arc(gx, gy, GR * .82, Math.PI + lo * Math.PI, Math.PI + hi * Math.PI); g.stroke(); g.strokeStyle = '#ff6b5a'; g.beginPath(); g.arc(gx, gy, GR * .82, Math.PI + .85 * Math.PI, 2 * Math.PI); g.stroke();
        for (let i = 0; i <= 10; i++) { const a = Math.PI + i / 10 * Math.PI; g.strokeStyle = '#14182e'; g.lineWidth = 2; g.beginPath(); g.moveTo(gx + Math.cos(a) * GR * .68, gy + Math.sin(a) * GR * .68); g.lineTo(gx + Math.cos(a) * GR * .74, gy + Math.sin(a) * GR * .74); g.stroke(); }
        const a = Math.PI + p * Math.PI; g.strokeStyle = '#e4432f'; g.lineWidth = 4; g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx + Math.cos(a) * GR * .78, gy + Math.sin(a) * GR * .78); g.stroke(); circle(g, gx, gy, 10, '#14182e');
        etiket(g, `${(p * 4).toFixed(1).replace('.', ',')} bar`, gx, gy - GR * .35, 18, '#14182e');
        g.save(); g.translate(w * .8, h * .5); g.rotate(m.down ? m.t * 6 : 0); circle(g, 0, 0, 40, '#2f7fd6', '#14182e', 3); for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.fillStyle = '#14182e'; g.fillRect(-4, -40, 8, 34); } circle(g, 0, 0, 10, '#ffc629'); g.restore();
        etiket(g, m.down ? 'Vana açık' : 'Vana kapalı', w * .8, h * .5 + 60, 14, '#c5cce2');
        g.fillStyle = '#14182e'; g.fillRect(w * .1, h * .9, w * .6, 12); g.fillStyle = '#5dff72'; g.fillRect(w * .1, h * .9, w * .6 * Math.min(1, iyi / hedef), 12);
        ipucu(g, m, `Yeşilde kal: ${Math.min(hedef, iyi).toFixed(1).replace('.', ',')} / ${hedef} sn`); }
    };
  },

  /* Ön cam: sallanan camı hizala, sonra yapıştırıcıyı sür */
  oncam(s, m) {
    const { w, h } = m, z = zorOf(m), cx = w * .45, fy = h * .58, ust = w * .24, alt = w * .36, fh = h * .34; let faz = 0, pen = 0, t = 0, ilerle = 0, kac = 0;
    const ff = [[cx - ust / 2, fy - fh], [cx + ust / 2, fy - fh], [cx + alt / 2, fy], [cx - alt / 2, fy]], yol = [];
    for (let k = 0; k < 4; k++) { const a = ff[k], b = ff[(k + 1) % 4]; for (let i = 0; i < 24; i++) yol.push([a[0] + (b[0] - a[0]) * i / 24, a[1] + (b[1] - a[1]) * i / 24]); }
    yol.push(yol[0].slice()); const om = 1.7 + z * .8;
    const sal = () => Math.sin(m.t * om);
    return { son: 0,
      press(x, y) { if (faz === 0) { const e = Math.abs(sal()); if (e < .18) { faz = 1; this.q1 = 1 - e * 2.5; sfx('coin'); spark(cx, fy - fh / 2, '#5dff72', 12); } else { pen += .1; yanlis(m, 'Hizada değil', cx, h * .2); } }
        else if (faz === 1 && !ilerle && Math.hypot(x - yol[0][0], y - yol[0][1]) > 30) yanlis(m, 'Yeşil noktadan başla', yol[0][0], yol[0][1] - 26); },
      drag(x, y) { if (faz !== 1) return; let ok = false; for (let i = ilerle; i < Math.min(yol.length, ilerle + 6); i++) if (Math.hypot(x - yol[i][0], y - yol[i][1]) < 18) { ilerle = i + 1; ok = true; }
        if (!ok && ilerle > 0 && Math.hypot(x - yol[Math.min(ilerle, yol.length - 1)][0], y - yol[Math.min(ilerle, yol.length - 1)][1]) > 40) { kac += 1; if (kac % 12 === 1) yanlis(m, 'Yoldan çıktın', x, y - 30); }
        if (ilerle >= yol.length) { faz = 2; bitirle(this, (this.q1 + 1) / 2 - pen - Math.min(.3, kac * .006) - Math.max(0, t - 18) * .015); } },
      tick(dt) { if (!this.son) t += dt; },
      draw(g) { g.fillStyle = '#59616f'; g.beginPath(); ff.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill(); g.strokeStyle = '#14182e'; g.lineWidth = 10; g.stroke(); g.strokeStyle = '#2a2d34'; g.lineWidth = 6; g.stroke();
        if (faz >= 1) { g.setLineDash([6, 6]); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2; g.beginPath(); yol.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); g.setLineDash([]);
          g.strokeStyle = '#111'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); yol.slice(0, ilerle).forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); if (!ilerle) circle(g, yol[0][0], yol[0][1], 9, '#5dff72', '#14182e', 2); }
        const sv = faz === 0 ? sal() : 0, gxo = sv * w * .1, ga = sv * .25, ylift = faz === 0 ? -h * .06 : 0;
        g.save(); g.translate(cx + gxo, fy - fh / 2 + ylift); g.rotate(ga); g.globalAlpha = faz ? .55 : .85; g.fillStyle = '#9fd3f0'; g.beginPath(); g.moveTo(-ust / 2 + 4, -fh / 2 + 4); g.lineTo(ust / 2 - 4, -fh / 2 + 4); g.lineTo(alt / 2 - 4, fh / 2 - 4); g.lineTo(-alt / 2 + 4, fh / 2 - 4); g.closePath(); g.fill(); g.globalAlpha = 1; g.strokeStyle = '#e8f6ff'; g.lineWidth = 2; g.stroke();
        if (!faz) { [-ust * .25, ust * .25].forEach(x => circle(g, x, -fh / 2 + 18, 10, '#e4432f', '#14182e', 2)); g.restore(); g.strokeStyle = '#14182e'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx + gxo, 0); g.lineTo(cx + gxo, fy - fh + ylift - 10); g.stroke(); } else g.restore();
        ipucu(g, m, faz === 0 ? 'Cam çerçeveye tam oturduğunda tıkla' : 'Yapıştırıcı: yeşil noktadan başla, çerçeveyi dolaş'); sureYaz(g, m, t); }
    };
  },

  /* Kaza: şasi noktalarını çizgiye çek, metal geri yaylanır */
  sasi(s, m) {
    const { w, h } = m, z = zorOf(m), n = 5, X = Array.from({ length: n }, (_, i) => w * (.12 + .66 * i / (n - 1))), Y0 = h * .52, O = X.map((_, i) => (i === 0 ? 0 : rnd(28, 52) * (Math.random() < .5 ? -1 : 1))), tol = 6 - z * 2;
    let tut = -1, bas = 0, by = 0, t = 0, hamle = 0;
    return { son: 0,
      press(x, y) { tut = X.findIndex((px, i) => i > 0 && Math.hypot(x - px, y - (Y0 + O[i])) < 26); if (tut >= 0) { bas = O[tut]; by = y; sfx('shift'); } },
      drag(x, y) { if (tut < 0) return; const yeni = bas + (y - by), fark = yeni - O[tut]; O[tut] = yeni; [tut - 1, tut + 1].forEach(j => { if (j > 0 && j < n) O[j] += fark * .25; }); },
      release() { if (tut < 0) return; const d = O[tut] - bas; O[tut] -= d * (.22 + z * .08); hamle++; tut = -1; sfx('shift');
        if (O.every(o => Math.abs(o) < tol)) { sfx('coin'); bitirle(this, 1 - Math.max(0, hamle - 8) * .03 - Math.max(0, t - 20) * .015); } },
      tick(dt) { if (!this.son) t += dt; },
      draw(g) { g.setLineDash([10, 8]); g.strokeStyle = '#5dff72'; g.lineWidth = 2; g.beginPath(); g.moveTo(X[0] - 30, Y0); g.lineTo(X[n - 1] + 30, Y0); g.stroke(); g.setLineDash([]);
        g.strokeStyle = '#14182e'; g.lineWidth = 26; g.lineJoin = 'round'; g.beginPath(); X.forEach((x, i) => i ? g.lineTo(x, Y0 + O[i]) : g.moveTo(x - 30, Y0)); g.stroke(); g.strokeStyle = '#7d8592'; g.lineWidth = 20; g.stroke(); g.strokeStyle = '#a7afba'; g.lineWidth = 6; g.beginPath(); X.forEach((x, i) => i ? g.lineTo(x, Y0 + O[i] - 5) : g.moveTo(x - 30, Y0 - 5)); g.stroke();
        X.forEach((x, i) => { if (!i) { g.fillStyle = '#3a3e48'; g.fillRect(x - 46, Y0 - 34, 22, 68); return; } const ok = Math.abs(O[i]) < tol; circle(g, x, Y0 + O[i], 13, ok ? '#5dff72' : '#ffc629', '#14182e', 3); if (!ok) etiket(g, `${Math.round(Math.abs(O[i]) / 3)} mm`, x, Y0 + O[i] + (O[i] > 0 ? 28 : -28), 13, '#fff'); });
        ipucu(g, m, 'Sarı noktaları kesik çizgiye çek (bırakınca biraz geri yaylanır)'); yaz(g, `Hamle: ${hamle}`, 70, 18, 15, '#c5cce2'); sureYaz(g, m, t); }
    };
  },

  /* Egzoz: kaynağı dikiş boyunca sabit hızda gezdir */
  kaynak(s, m) {
    const { w, h } = m, z = zorOf(m), N = 110, x0 = w * .1, x1 = w * .86, yc = h * .52, Q = new Array(N).fill(-1), vmin = 70 + z * 15, vmax = 210 - z * 30;
    const P = Array.from({ length: N }, (_, i) => [x0 + (x1 - x0) * i / (N - 1), yc + Math.sin(i / N * 9) * 16]); let ilerle = 0, son = [0, 0, 0], hiz = 0, t = 0, isik = 0;
    return { son: 0,
      press(x, y) { son = [x, y, m.t]; },
      drag(x, y) { if (this.son) return; const dt = Math.max(.008, m.t - son[2]), v = Math.hypot(x - son[0], y - son[1]) / dt; hiz = hiz * .75 + v * .25; son = [x, y, m.t];
        for (let i = ilerle; i < Math.min(N, ilerle + 5); i++) if (Math.hypot(x - P[i][0], y - P[i][1]) < 20) { for (let k = ilerle; k <= i; k++) Q[k] = hiz < vmin ? 0 : hiz > vmax ? 2 : 1; ilerle = i + 1; isik = .15; }
        if (ilerle >= N) { const iyi = Q.filter(q => q === 1).length / N; bitirle(this, iyi * 1.08); } },
      tick(dt) { if (!this.son) t += dt; isik = Math.max(0, isik - dt); },
      draw(g) { const boru = (a, b) => { const gr = g.createLinearGradient(0, yc - 50, 0, yc + 50); gr.addColorStop(0, '#d5dae0'); gr.addColorStop(.5, '#8d96a3'); gr.addColorStop(1, '#4a5160'); g.fillStyle = gr; g.fillRect(a, yc - 48, b - a, 96); };
        boru(x0 - 30, w * .48); boru(w * .48, x1 + 30); g.strokeStyle = '#14182e'; g.lineWidth = 3; g.strokeRect(x0 - 30, yc - 48, x1 - x0 + 60, 96);
        g.setLineDash([4, 6]); g.strokeStyle = '#2a2d34'; g.lineWidth = 2; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); g.setLineDash([]);
        P.forEach((p, i) => { if (Q[i] < 0) return; circle(g, p[0], p[1], 7, Q[i] === 1 ? '#e8c27a' : Q[i] === 0 ? '#7a1f14' : '#3a3e48', 'rgba(20,24,46,.6)', 1); if (Q[i] === 1) circle(g, p[0] - 2, p[1] - 2, 2.5, '#fff6d8'); });
        if (!ilerle) circle(g, P[0][0], P[0][1], 9, '#5dff72', '#14182e', 2);
        if (m.down && isik) { const gr = g.createRadialGradient(m.x, m.y, 2, m.x, m.y, 40); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.3, 'rgba(120,200,255,.6)'); gr.addColorStop(1, 'rgba(120,200,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(m.x, m.y, 40, 0, 7); g.fill(); if (Math.random() < .6) spark(m.x, m.y, '#ffd27a', 2); }
        const k = Math.max(0, Math.min(1, (hiz - vmin * .4) / (vmax * 1.4))); g.fillStyle = '#14182e'; g.fillRect(w * .3, h * .88, w * .4, 14); g.fillStyle = 'rgba(93,255,114,.4)'; g.fillRect(w * .3 + w * .4 * ((vmin - vmin * .4) / (vmax * 1.4)), h * .88, w * .4 * ((vmax - vmin) / (vmax * 1.4)), 14);
        g.fillStyle = '#fff'; g.fillRect(w * .3 + w * .4 * k - 2, h * .86, 4, 18); etiket(g, 'Yavaş', w * .28, h * .89 + 7, 12, '#c5cce2', 'right'); etiket(g, 'Hızlı', w * .72, h * .89 + 7, 12, '#c5cce2', 'left');
        ipucu(g, m, 'Yeşil noktadan başla, basılı tutup dikişi takip et'); sureYaz(g, m, t); }
    };
  },

  /* Debriyaj: kayan diski ortada tut, sonra cıvataları sırayla sık */
  merkez(s, m) {
    const { w, h } = m, z = zorOf(m), cx = w * .42, cy = h * .52, R = h * .4, gerek = 2 + z * .8, S = [0, 3, 1, 4, 2, 5]; let ox = 30, oy = -20, vx = 0, vy = 0, kal = 0, faz = 0, px = 0, py = 0, i = 0, pen = 0, t = 0; const tik = [0, 0, 0, 0, 0, 0];
    const C = Array.from({ length: 6 }, (_, k) => { const a = -Math.PI / 2 + k * Math.PI / 3; return [cx + Math.cos(a) * R * .82, cy + Math.sin(a) * R * .82]; });
    return { son: 0,
      press(x, y) { px = x; py = y; if (faz !== 1) return; const n = C.findIndex(([a, b]) => Math.hypot(x - a, y - b) < 20); if (n < 0) return; if (S[i] !== n) { pen += .1; yanlis(m, 'Sıra yanlış', x, y - 30); return; }
        tik[n]++; sfx('shift'); spark(x, y, '#ffc629', 5); if (tik[n] >= 2) { i++; if (i >= 6) bitirle(this, 1 - pen - Math.max(0, t - 18) * .015); } },
      drag(x, y) { if (faz) return; ox += x - px; oy += y - py; px = x; py = y; },
      tick(dt) { if (this.son) return; t += dt; if (faz) return; vx += rnd(-1, 1) * (90 + z * 60) * dt; vy += rnd(-1, 1) * (90 + z * 60) * dt; vx *= .98; vy *= .98; ox += vx * dt; oy += vy * dt;
        ox = Math.max(-R * .5, Math.min(R * .5, ox)); oy = Math.max(-R * .5, Math.min(R * .5, oy)); if (Math.hypot(ox, oy) < 9) { kal += dt; if (kal >= gerek) { faz = 1; ox = oy = 0; sfx('coin'); } } else kal = 0; },
      draw(g) { circle(g, cx, cy, R, '#59616f', '#14182e', 4); circle(g, cx, cy, R * .9, '#7d8592');
        circle(g, cx + ox, cy + oy, R * .62, '#3a3e48', '#14182e', 3); circle(g, cx + ox, cy + oy, R * .5, '#8a5a34'); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + m.t * .2 * (faz ? 0 : 1); g.strokeStyle = '#c3c9d2'; g.lineWidth = 6; g.beginPath(); g.moveTo(cx + ox + Math.cos(a) * R * .16, cy + oy + Math.sin(a) * R * .16); g.lineTo(cx + ox + Math.cos(a) * R * .44, cy + oy + Math.sin(a) * R * .44); g.stroke(); }
        circle(g, cx + ox, cy + oy, R * .13, '#14182e'); circle(g, cx, cy, 11, null, faz ? '#5dff72' : '#ffc629', 3);
        if (faz) C.forEach(([a, b], n) => { nut(g, a, b, 14, tik[n] >= 2 ? '#6fdc7a' : tik[n] ? '#ffc629' : '#f4f6fb', tik[n]); yaz(g, String(S.indexOf(n) + 1), a + 22, b - 18, 15, S[i] === n ? '#ffc629' : '#c5cce2'); });
        if (!faz) { g.fillStyle = '#14182e'; g.fillRect(w * .76, h * .3, w * .16, 12); g.fillStyle = '#5dff72'; g.fillRect(w * .76, h * .3, w * .16 * Math.min(1, kal / gerek), 12); etiket(g, 'Merkezde kal', w * .84, h * .24, 14, '#c5cce2'); }
        ipucu(g, m, faz ? 'Cıvataları numara sırasıyla, ikişer tıkla sık' : 'Diski sürükleyerek ortadaki halkada tut'); sureYaz(g, m, t); }
    };
  },

  /* Cam filmi: kabarcıkları kenara it, hızlı sürtersen yırtılır */
  rakle(s, m) {
    const { w, h } = m, z = zorOf(m), x0 = w * .12, y0 = h * .12, bw = w * .64, bh = h * .76, B = []; let px = 0, py = 0, pt = 0, yirtik = [], bekle = 0, t = 0;
    for (let i = 0; i < 10 + Math.round(z * 5); i++) B.push({ x: x0 + bw * rnd(.15, .85), y: y0 + bh * rnd(.15, .85), r: rnd(7, 14) });
    return { son: 0,
      press(x, y) { px = x; py = y; pt = m.t; },
      drag(x, y) { if (this.son) return; const dx = x - px, dy = y - py, v = Math.hypot(dx, dy) / Math.max(.008, m.t - pt); px = x; py = y; pt = m.t;
        if (v > 1600 - z * 300 && x > x0 && x < x0 + bw && y > y0 && y < y0 + bh && bekle <= 0) { yirtik.push([x, y]); bekle = .5; yanlis(m, 'Film yırtıldı! Yavaş', x, y - 30); }
        B.forEach(b => { if (Math.hypot(x - b.x, y - b.y) < 34) { b.x += dx; b.y += dy; } });
        for (let i = B.length; i--;) { const b = B[i]; if (b.x < x0 || b.x > x0 + bw || b.y < y0 || b.y > y0 + bh) { spark(Math.max(x0, Math.min(x0 + bw, b.x)), Math.max(y0, Math.min(y0 + bh, b.y)), '#cfefff', 5); B.splice(i, 1); sfx('shift'); } }
        if (!B.length) bitirle(this, 1 - yirtik.length * .12 - Math.max(0, t - 16) * .02); },
      tick(dt) { if (!this.son) t += dt; bekle -= dt; },
      draw(g) { g.fillStyle = '#26384f'; g.beginPath(); g.roundRect(x0 - 14, y0 - 14, bw + 28, bh + 28, 22); g.fill(); g.fillStyle = '#1b2a3d'; g.beginPath(); g.roundRect(x0, y0, bw, bh, 14); g.fill(); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(x0 + bw * .1, y0, bw * .08, bh);
        B.forEach(b => { circle(g, b.x, b.y, b.r, 'rgba(160,200,230,.35)', 'rgba(230,245,255,.8)', 1.5); circle(g, b.x - b.r * .35, b.y - b.r * .35, b.r * .25, 'rgba(255,255,255,.7)'); });
        yirtik.forEach(([x, y]) => { g.strokeStyle = '#ff6b5a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - 14, y - 6); g.lineTo(x - 4, y + 3); g.lineTo(x + 3, y - 4); g.lineTo(x + 14, y + 6); g.stroke(); });
        g.save(); g.translate(m.x, m.y); g.rotate(-.5); g.fillStyle = '#ffc629'; g.beginPath(); g.roundRect(-30, -9, 60, 18, 5); g.fill(); g.strokeStyle = '#14182e'; g.lineWidth = 2; g.stroke(); g.restore();
        yaz(g, `Kabarcık: ${B.length}`, w * .88, h * .3, 18, '#ffc629'); if (yirtik.length) etiket(g, `Yırtık: ${yirtik.length}`, w * .88, h * .42, 14, '#ff9a8a'); ipucu(g, m, 'Kabarcıkları rakleyle camın kenarına it'); sureYaz(g, m, t); }
    };
  },

  /* Triger: iki dişlinin işaretini oka getir */
  disli(s, m) {
    const { w, h } = m, z = zorOf(m), adim_ = Math.PI * 2 / 36, D = [{ x: w * .3, y: h * .7, r: h * .21, a: rnd(0, 6.28) }, { x: w * .6, y: h * .52, r: h * .26, a: rnd(0, 6.28), yay: 1 }];
    let tut = null, sa = 0, t = 0, bos = 0;
    const hiza = d => { let e = (d.a + Math.PI / 2) % 6.283; if (e < 0) e += 6.283; return Math.min(e, 6.283 - e); }; // işaret -π/2'de (yukarı) olmalı
    return { son: 0,
      press(x, y) { tut = D.find(d => Math.hypot(x - d.x, y - d.y) < d.r + 10) || null; if (tut) sa = Math.atan2(y - tut.y, x - tut.x); },
      drag(x, y) { if (!tut) return; const b = Math.atan2(y - tut.y, x - tut.x); let d = b - sa; if (d > Math.PI) d -= 6.283; if (d < -Math.PI) d += 6.283; tut.a += d; sa = b; },
      release() { if (!tut) return; const d = tut; tut = null; d.a = Math.round(d.a / adim_) * adim_; sfx('shift');
        if (d.yay && hiza(d) < .05 && Math.random() < .25 + z * .25) { d.a += adim_ * (Math.random() < .5 ? 1 : -1); yanlis(m, 'Yay bir diş kaydırdı', d.x, d.y - d.r - 14); } },
      tick(dt) { if (this.son) return; t += dt; if (!tut && D.every(d => hiza(d) < .05)) { bos += dt; if (bos > .6) { sfx('coin'); bitirle(this, 1 - Math.max(0, t - 14) * .025); } } else bos = 0; },
      draw(g) { g.strokeStyle = '#2a2d34'; g.lineWidth = 10; g.beginPath(); g.moveTo(D[0].x - D[0].r, D[0].y); g.lineTo(D[1].x - D[1].r, D[1].y); g.moveTo(D[0].x + D[0].r, D[0].y); g.lineTo(D[1].x + D[1].r, D[1].y); g.stroke();
        D.forEach(d => { g.save(); g.translate(d.x, d.y); g.rotate(d.a); g.fillStyle = '#a7afba'; g.beginPath(); for (let i = 0; i < 72; i++) { const r = i % 2 ? d.r : d.r * .9, a = i / 72 * 6.283; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.strokeStyle = '#14182e'; g.lineWidth = 2; g.stroke();
          circle(g, 0, 0, d.r * .7, '#c3c9d2', '#7d8592', 2); circle(g, 0, 0, d.r * .2, '#59616f', '#14182e', 2); circle(g, d.r * .78, 0, 6, '#e4432f', '#fff', 2); g.restore();
          const ok = hiza(d) < .05; g.fillStyle = ok ? '#5dff72' : '#ffc629'; g.beginPath(); g.moveTo(d.x, d.y - d.r - 4); g.lineTo(d.x - 10, d.y - d.r - 22); g.lineTo(d.x + 10, d.y - d.r - 22); g.closePath(); g.fill(); g.strokeStyle = '#14182e'; g.lineWidth = 2; g.stroke(); });
        etiket(g, 'Krank', D[0].x, D[0].y + D[0].r + 16, 13, '#c5cce2'); etiket(g, 'Eksantrik', D[1].x + D[1].r + 40, D[1].y, 13, '#c5cce2');
        ipucu(g, m, 'Dişliyi tutup çevir: kırmızı işaret sarı oka gelsin'); sureYaz(g, m, t); }
    };
  },

  /* Ses: aynı renk uçları kesiştirmeden kabloyla bağla */
  tesisat(s, m) {
    const { w, h } = m, z = zorOf(m), n = 3 + Math.round(z), x0 = w * .14, y0 = h * .12, bw = w * .62, bh = h * .78, per = 2 * (bw + bh), RENK = ['#e4432f', '#2f7fd6', '#ffc629', '#6cb644', '#a03cff'];
    const yer = u => { u = (u % 1 + 1) % 1 * per; if (u < bw) return [x0 + u, y0]; u -= bw; if (u < bh) return [x0 + bw, y0 + u]; u -= bh; if (u < bw) return [x0 + bw - u, y0 + bh]; return [x0, y0 + bh - (u - bw)]; };
    const us = Array.from({ length: 2 * n }, (_, i) => (i + rnd(.2, .8)) / (2 * n)), J = us.map(u => ({ p: yer(u), c: -1 }));
    { const st = []; let ac = 0, kap = 0, renk = 0; for (let i = 0; i < 2 * n; i++) { const kalan = 2 * n - i; if (st.length === 0 || (ac < n && st.length < kalan - 1 && Math.random() < .5)) { st.push(i); ac++; } else { const a = st.pop(); J[a].c = J[i].c = renk++; kap++; } } }
    const Y = []; let ciz = null, pen = 0, t = 0;
    const kesiyor = yol => Y.some(o => { for (let i = 1; i < yol.length; i++) for (let k = 1; k < o.length; k++) if (kesis(yol[i - 1], yol[i], o[k - 1], o[k])) return true; return false; });
    return { son: 0,
      press(x, y) { const j = J.find(j => !j.bag && Math.hypot(x - j.p[0], y - j.p[1]) < 20); if (j) ciz = { j, yol: [j.p.slice()] }; },
      drag(x, y) { if (!ciz) return; x = Math.max(x0 + 4, Math.min(x0 + bw - 4, x)); y = Math.max(y0 + 4, Math.min(y0 + bh - 4, y)); const l = ciz.yol[ciz.yol.length - 1]; if (Math.hypot(x - l[0], y - l[1]) > 7) ciz.yol.push([x, y]); },
      release(x, y) { if (!ciz) return; const c = ciz; ciz = null; const j = J.find(j => j !== c.j && !j.bag && Math.hypot(x - j.p[0], y - j.p[1]) < 24); if (!j) return;
        if (j.c !== c.j.c) { pen += .1; yanlis(m, 'Renkler aynı olmalı', x, y - 30); return; } c.yol.push(j.p.slice()); const ic = c.yol.slice(1, -1);
        if (kesiyor(c.yol.length > 3 ? [c.yol[0], ...ic.filter((_, i) => i % 1 === 0), c.yol[c.yol.length - 1]] : c.yol)) { pen += .1; yanlis(m, 'Kablolar kesişemez', x, y - 30); return; }
        Y.push(c.yol); Y[Y.length - 1].c = j.c; c.j.bag = j.bag = 1; sfx('coin'); if (J.every(j => j.bag)) bitirle(this, 1 - pen - Math.max(0, t - 20) * .015); },
      tick(dt) { if (!this.son) t += dt; },
      draw(g) { g.fillStyle = '#242c4d'; g.beginPath(); g.roundRect(x0, y0, bw, bh, 10); g.fill(); g.strokeStyle = '#14182e'; g.lineWidth = 3; g.stroke(); for (let i = 1; i < 8; i++) { g.strokeStyle = 'rgba(255,255,255,.04)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y0 + bh * i / 8); g.lineTo(x0 + bw, y0 + bh * i / 8); g.stroke(); }
        const kab = (yol, c) => { g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#14182e'; g.lineWidth = 10; g.beginPath(); yol.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); g.strokeStyle = c; g.lineWidth = 6; g.stroke(); };
        Y.forEach(y => kab(y, RENK[y.c])); if (ciz) kab(ciz.yol.concat([[m.x, m.y]]), RENK[ciz.j.c]);
        J.forEach(j => { circle(g, j.p[0], j.p[1], 13, RENK[j.c], '#14182e', 3); circle(g, j.p[0], j.p[1], 5, j.bag ? '#fff' : '#14182e'); });
        g.font = '44px "Segoe UI Emoji", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🔊', w * .88, h * .45); yaz(g, `${Y.length} / ${n}`, w * .88, h * .62, 18, '#ffc629');
        ipucu(g, m, 'Aynı renkleri bağla, kablolar kesişmesin'); sureYaz(g, m, t); }
    };
  },

  /* Motor: parça sırasını ezberle, her parçayı doğru torkla sık */
  montaj(s, m) {
    const { w, h } = m, z = zorOf(m), HEPSI = [['🧱', 'Blok'], ['⚙️', 'Krank'], ['🔩', 'Piston'], ['⭕', 'Segman'], ['🎩', 'Kapak'], ['⛓️', 'Triger']], L = karistir(HEPSI).slice(0, 4 + Math.round(z * 2));
    const kart = karistir(L.map((_, i) => i)), kw = Math.min(110, (w * .7 - 20) / L.length - 10), kx = i => w * .38 + (i - (L.length - 1) / 2) * (kw + 10);
    let next = 0, goster = 3.2, tork = false, v = 0, pen = 0, t = 0; const lo = .6, hi = .76 - z * .04, puan = [];
    return { son: 0,
      press(x, y) { if (goster > 0) { goster = 0; return; } if (tork) { v = 0; return; } const i = kart.findIndex((k, j) => k >= next && Math.abs(x - kx(j)) < kw / 2 && y > h * .5 && y < h * .5 + 100); if (i < 0) return;
        if (kart[i] !== next) { pen += .12; yanlis(m, 'Sıra bu değil', kx(i), h * .45); return; } tork = true; v = 0; sfx('shift'); },
      release() { if (!tork || v <= 0) return; const p = v >= lo && v <= hi ? 1 : v > hi ? Math.max(.2, 1 - (v - hi) * 5) : Math.max(.2, 1 - (lo - v) * 4); puan.push(p); if (p < .9) yanlis(m, v > hi ? 'Fazla sıktın' : 'Gevşek kaldı', w * .82, h * .2); else { sfx('coin'); spark(w * .82, h * .5, '#5dff72', 8); }
        tork = false; v = 0; next++; if (next >= L.length) bitirle(this, puan.reduce((a, b) => a + b, 0) / L.length - pen - Math.max(0, t - 30) * .01); },
      tick(dt) { if (!this.son) t += dt; if (goster > 0) goster -= dt; if (tork && m.down) v = Math.min(1, v + dt * (.45 + z * .2)); },
      draw(g) { yaz(g, goster > 0 ? 'Sırayı izle, aklında tut' : tork ? `${L[next][1]}: basılı tut, yeşilde bırak` : 'Sıradaki parçayı seç', w * .38, 18, 17, '#ffc629');
        L.forEach((it, i) => { const x = kx(i); g.fillStyle = i < next ? '#24452f' : '#242c4d'; g.beginPath(); g.roundRect(x - kw / 2, 38, kw, 78, 10); g.fill(); g.strokeStyle = i === next && tork ? '#ffc629' : '#38436d'; g.lineWidth = 2; g.stroke();
          etiket(g, String(i + 1), x - kw / 2 + 12, 50, 12, '#c5cce2'); if (goster > 0 || i < next || (tork && i === next)) { g.font = '28px "Segoe UI Emoji", Arial'; g.textAlign = 'center'; g.fillText(it[0], x, 72); etiket(g, it[1], x, 100, 13, '#fff'); } else yaz(g, '?', x, 78, 28, '#59618a'); });
        if (goster <= 0 && !tork) kart.forEach((k, j) => { if (k < next) return; const x = kx(j); g.fillStyle = '#2c3560'; g.beginPath(); g.roundRect(x - kw / 2, h * .5, kw, 100, 12); g.fill(); g.strokeStyle = '#ffc629'; g.lineWidth = 2; g.stroke(); g.font = '34px "Segoe UI Emoji", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(L[k][0], x, h * .5 + 38); etiket(g, L[k][1], x, h * .5 + 78, 13, '#fff'); });
        if (tork) { torkCiz(g, w * .8, h * .14, h * .66, v, lo, hi); g.font = '64px "Segoe UI Emoji", Arial'; g.textAlign = 'center'; g.fillText('🔧', w * .38, h * .66); }
        sureYaz(g, m, t); }
    };
  },
});
