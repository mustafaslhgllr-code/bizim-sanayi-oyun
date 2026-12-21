// t2-proto.js: Park oyununun GÖRSEL prototipi (tasarım kanıtı, oyun kodu değil). Tek sahne çizer, resmini kaydeder, çizim süresini ölçer.
// Ek parametreler: sahne=1|2|3, mod=giris|ileri|surus|temas|park|kart, araba=<model>, cikis=<png adı>, sade=1 (karanlık katmanı kapalı)
(async () => {
  T.rafDurdur();
  const Q = (k, v) => T.q.get(k) || v;
  const NO = +Q('sahne', 1), MOD = Q('mod', 'surus'), MODEL = Q('araba', 'broadway'), CIKIS = Q('cikis', `park-t2-s${NO}-${MOD}`), SADE = Q('sade', '') === '1';
  const w = innerWidth, h = innerHeight, dpr = Math.min(2, devicePixelRatio || 1), dokun = matchMedia('(hover: none), (pointer: coarse)').matches;
  const K = 2.1, PI = Math.PI, DMAX = .611; // en çok direksiyon açısı (35 derece)
  const rasUret = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const SEK = {}, sek = k => SEK[k] || (SEK[k] = (() => { const m = MODELS[k], xs = m.body.map(p => p[0]), ys = m.body.map(p => p[1]), top = Math.max(...ys), cati = m.body.filter(p => p[1] > top * .9).map(p => p[0]); return { x0: Math.min(...xs) * K, x1: Math.max(...xs) * K, hw: m.W * .72, tek: m.wheels.map(v => v * K), ca: Math.min(...cati) * K, cb: Math.max(...cati) * K }; })());
  const RNK = { yesil: '#5fe07a', sari: '#ffd24a', kirmizi: '#ff4d3d', cizgi: 'rgba(238,238,228,.82)' };

  /* ---------- çizim yardımcıları (hepsi metre biriminde) ---------- */
  const dolu = (q, c, x, y, bw, bh, r) => { q.fillStyle = c; if (r) { q.beginPath(); q.roundRect(x, y, bw, bh, r); q.fill(); } else q.fillRect(x, y, bw, bh); };
  const cember = (q, c, x, y, r) => { q.fillStyle = c; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); };
  const cizgi = (q, c, lw, pts, kesik) => { q.strokeStyle = c; q.lineWidth = lw; q.lineCap = 'round'; q.lineJoin = 'round'; q.setLineDash(kesik || []); q.beginPath(); pts.forEach((p, i) => i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1])); q.stroke(); q.setLineDash([]); };
  const yazi = (q, t, x, y, boy, c, aci = 0, hiza = 'center', kalin = 900) => { q.save(); q.translate(x, y); q.rotate(aci); q.scale(boy / 100, boy / 100); q.font = `${kalin} 100px "Segoe UI", Arial`; q.textAlign = hiza; q.textBaseline = 'middle'; q.fillStyle = c; q.fillText(t, 0, 0); q.restore(); };
  const isikHale = (q, x, y, r, c0, c1 = 'rgba(0,0,0,0)') => { const gr = q.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, c0); gr.addColorStop(1, c1); q.fillStyle = gr; q.fillRect(x - r, y - r, 2 * r, 2 * r); };
  const arabaCiz = (q, x, y, th, key, c, st = 0, fren = false) => { q.save(); q.translate(x, y); q.rotate(th); driftArabaCiz(q, { c }, sek(key), st, fren); q.restore(); };
  const lastikYigin = (q, x, y) => { [[0, 0], [.52, .1], [.24, .46]].forEach(([dx, dy]) => { cember(q, 'rgba(0,0,0,.35)', x + dx + .07, y + dy + .09, .34); cember(q, '#15161b', x + dx, y + dy, .33); cember(q, '#2d3039', x + dx, y + dy, .26); cember(q, '#15161b', x + dx, y + dy, .21); cember(q, '#0c0d11', x + dx, y + dy, .13); }); };
  const varil = (q, x, y, c = '#2f6fb0') => { cember(q, 'rgba(0,0,0,.35)', x + .07, y + .09, .31); cember(q, shade(c, .6), x, y, .31); cember(q, c, x, y, .27); cember(q, shade(c, 1.25), x, y, .2); cember(q, c, x, y, .15); cember(q, '#1c1e25', x + .12, y - .12, .04); };
  const koni = (q, x, y) => { dolu(q, 'rgba(0,0,0,.3)', x - .15, y - .12, .4, .38); dolu(q, '#d95f0e', x - .2, y - .2, .4, .4, .05); cember(q, '#ff8a2a', x, y, .15); cember(q, '#fff', x, y, .1); cember(q, '#ff8a2a', x, y, .055); };
  const rogar = (q, x, y) => { cember(q, '#23262e', x, y, .38); cember(q, '#30343e', x, y, .33); q.strokeStyle = 'rgba(0,0,0,.4)'; q.lineWidth = .03; q.beginPath(); for (let i = -2; i <= 2; i++) { const a = i * .13, b = Math.sqrt(.33 * .33 - a * a); q.moveTo(x + a, y - b); q.lineTo(x + a, y + b); q.moveTo(x - b, y + a); q.lineTo(x + b, y + a); } q.stroke(); };
  const yama = (q, x, y, bw, bh, a = 0) => { q.save(); q.translate(x, y); q.rotate(a); dolu(q, 'rgba(22,24,31,.30)', 0, 0, bw, bh, .08); q.strokeStyle = 'rgba(8,9,13,.35)'; q.lineWidth = .05; q.beginPath(); q.roundRect(0, 0, bw, bh, .08); q.stroke(); q.restore(); };
  const yagLekesi = (q, ras, x, y, r) => { for (let i = 0; i < 4; i++) { q.fillStyle = `rgba(9,9,13,${(.1 + ras() * .12).toFixed(2)})`; q.beginPath(); q.ellipse(x + (ras() - .5) * r, y + (ras() - .5) * r, r * (.5 + ras() * .6), r * (.35 + ras() * .4), ras() * 3, 0, 7); q.fill(); } };
  const birikinti = (q, x, y, rx, ry, a) => { q.save(); q.translate(x, y); q.rotate(a); q.fillStyle = 'rgba(12,14,24,.35)'; q.beginPath(); q.ellipse(0, 0, rx, ry, 0, 0, 7); q.fill(); q.fillStyle = 'rgba(150,178,225,.13)'; q.beginPath(); q.ellipse(-rx * .1, -ry * .1, rx * .82, ry * .78, 0, 0, 7); q.fill(); q.fillStyle = 'rgba(255,226,170,.16)'; q.beginPath(); q.ellipse(rx * .2, -ry * .15, rx * .3, ry * .28, 0, 0, 7); q.fill(); q.restore(); };
  const catlak = (q, ras, x, y, n) => { const p = [[x, y]]; let a = ras() * 6.3; for (let i = 0; i < n; i++) { a += (ras() - .5) * 1.4; p.push([p[i][0] + Math.cos(a) * (.3 + ras() * .5), p[i][1] + Math.sin(a) * (.3 + ras() * .5)]); } cizgi(q, 'rgba(6,7,10,.34)', .035, p); };
  const takoz = (q, x, y, bw = 1.7, bh = .2) => { dolu(q, 'rgba(0,0,0,.35)', x - bw / 2 + .05, y - bh / 2 + .07, bw, bh, .05); dolu(q, '#d9a81e', x - bw / 2, y - bh / 2, bw, bh, .05); q.save(); q.beginPath(); q.roundRect(x - bw / 2, y - bh / 2, bw, bh, .05); q.clip(); q.fillStyle = '#1d1f26'; for (let i = -bw / 2 - .1; i < bw / 2; i += .42) { q.beginPath(); q.moveTo(x + i, y + bh / 2); q.lineTo(x + i + .15, y + bh / 2); q.lineTo(x + i + .35, y - bh / 2); q.lineTo(x + i + .2, y - bh / 2); q.closePath(); q.fill(); } q.restore(); };
  const direk = (q, x, y, ax, ay) => { cizgi(q, 'rgba(0,0,0,.3)', .12, [[x + .1, y + .12], [ax + .1, ay + .12]]); cizgi(q, '#4a4f5c', .1, [[x, y], [ax, ay]]); cember(q, '#23262e', x, y, .17); cember(q, '#5b6170', x, y, .09); q.save(); q.translate(ax, ay); q.rotate(Math.atan2(ay - y, ax - x)); dolu(q, '#aeb4c0', -.22, -.17, .78, .34, .13); q.restore(); };
  const karo = (taban, n, seed, ek) => { const c = document.createElement('canvas'); c.width = c.height = 256; const q = c.getContext('2d'), ras = rasUret(seed); q.fillStyle = taban; q.fillRect(0, 0, 256, 256); if (ek) ek(q, ras); for (let i = 0; i < n; i++) { q.fillStyle = `rgba(${ras() < .5 ? '255,255,255' : '0,0,0'},${(ras() * .085).toFixed(3)})`; const s = 1 + ras() * 1.8; q.fillRect(ras() * 256, ras() * 256, s, s); } return c; };
  const KM = 256 / 70; // doku karosunun metre ölçüsü: 3,66 m
  const doseme = (q, tile, x0, y0, x1, y1) => { q.save(); q.beginPath(); q.rect(x0, y0, x1 - x0, y1 - y0); q.clip(); for (let x = Math.floor(x0 / KM) * KM; x < x1; x += KM) for (let y = Math.floor(y0 / KM) * KM; y < y1; y += KM) q.drawImage(tile, x, y, KM + .02, KM + .02); q.restore(); };
  const benek = (q, ras, x0, y0, x1, y1, n) => { for (let i = 0; i < n; i++) { const x = x0 + ras() * (x1 - x0), y = y0 + ras() * (y1 - y0), r = 2 + ras() * 4.5, koyu = ras() < .62; isikHale(q, x, y, r, koyu ? 'rgba(10,12,18,.17)' : 'rgba(255,255,255,.05)', koyu ? 'rgba(10,12,18,0)' : 'rgba(255,255,255,0)'); } };
  const cizgiYipranma = (q, ras, x0, y0, x1, y1, n, c) => { for (let k = 0; k < n; k++) { const t = ras(), x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; dolu(q, c, x - .07 + ras() * .06, y - .07 + ras() * .06, .04 + ras() * .12, .04 + ras() * .14); } };

  /* ---------- sahneler ---------- */
  const rakip = PARKCI[1]; // Vale Veli: siyah Mercedes
  const SAHNE = {};
  // 1) Sanayi otoparkı: duvar dibindeki sıraya, iki arabanın arasına geri geri
  SAHNE[1] = (() => {
    const BX = -.65, BW = 2.6, BD = 5, A = [-2.5, -7.5, 38, 19.5], P = [0, -3, 32.5, 12];
    return {
      ad: 'OTOPARK', baslik: 'GERİ GERİ PARK', alt: 'İki arabanın arasına geri geri gir.', A, P, kar: .6, taban: '#3a3e49',
      bay: { x: BX + 6.5 * BW, y: BD / 2, w: BW, l: BD, th: PI / 2 },
      basla: { x: 9, y: 8.6, th: 0 },
      isik: [[16.9, 4.4, 10.5, .96], [6.5, 3.4, 7, .62], [27.3, 3.4, 7, .62], [10.5, 12.6, 7, .6], [24, 12.6, 7, .6]],
      lamba: [[BX + 7 * BW, 1.25, PI / 2], [BX + 3 * BW, 1.25, PI / 2], [BX + 11 * BW, 1.25, PI / 2]],
      zemin(q, ras) {
        dolu(q, '#141721', A[0], A[1], A[2] - A[0], -.3 - A[1]);
        [[-1.5, -7.2, 11, 5.6, '#262b38'], [11, -6.6, 11.5, 4.9, '#212632'], [24, -7.3, 10, 5.8, '#293040']].forEach(([x, y, bw, bh, c]) => { dolu(q, 'rgba(0,0,0,.4)', x + .5, y + .6, bw, bh); dolu(q, c, x, y, bw, bh); q.strokeStyle = 'rgba(255,255,255,.045)'; q.lineWidth = .05; q.beginPath(); for (let i = .5; i < bw; i += .5) { q.moveTo(x + i, y); q.lineTo(x + i, y + bh); } q.stroke(); cizgi(q, 'rgba(0,0,0,.4)', .14, [[x, y + bh / 2], [x + bw, y + bh / 2]]); });
        doseme(q, this.karo, A[0], -.3, A[2], A[3]); benek(q, ras, A[0], 0, A[2], A[3], 18);
        [7.7, 9.8].forEach(y => { const gr = q.createLinearGradient(0, y - .8, 0, y + .8); gr.addColorStop(0, 'rgba(14,15,22,0)'); gr.addColorStop(.5, 'rgba(14,15,22,.15)'); gr.addColorStop(1, 'rgba(14,15,22,0)'); q.fillStyle = gr; q.fillRect(A[0], y - .8, A[2] - A[0], 1.6); });
        yama(q, 8.2, 6.4, 3.4, 1.7, .04); yama(q, 21.2, 9.4, 2.2, 2.6, -.03); rogar(q, 13.1, 8.9); birikinti(q, 24.6, 7.2, 1.5, .62, .25); birikinti(q, 4.2, 10.6, 1.1, .5, -.3);
        catlak(q, ras, 10.5, 10.2, 7); catlak(q, ras, 26, 6.1, 6); catlak(q, ras, 18.5, 11, 5);
        for (let i = 0; i < 14; i++) { yagLekesi(q, ras, BX + (i + .5) * BW + (ras() - .5) * .3, 1.6 + ras() * .5, .32); yagLekesi(q, ras, BX + (i + .5) * BW + (ras() - .5) * .3, 15.2 + ras() * .5, .32); }
        // park çizgileri, numaralar, oklar
        q.strokeStyle = RNK.cizgi; q.lineWidth = .12; q.lineCap = 'round'; q.beginPath(); for (let i = 0; i <= 14; i++) { const x = BX + i * BW; q.moveTo(x, .25); q.lineTo(x, BD); q.moveTo(x, 12); q.lineTo(x, 16.8); } q.stroke();
        for (let i = 0; i <= 14; i++) { const x = BX + i * BW; cizgiYipranma(q, ras, x, .25, x, BD, 22, 'rgba(58,62,73,.75)'); cizgiYipranma(q, ras, x, 12, x, 16.8, 22, 'rgba(58,62,73,.75)'); }
        for (let i = 0; i < 14; i++) { yazi(q, String(i + 11), BX + (i + .5) * BW, BD + .45, .42, 'rgba(238,238,228,.36)'); takoz(q, BX + (i + .5) * BW, .62); }
        [[6.2, 8.7], [26.4, 8.7]].forEach(([x, y]) => { q.fillStyle = 'rgba(238,238,228,.3)'; q.beginPath(); q.moveTo(x, y - .14); q.lineTo(x + 1.7, y - .14); q.lineTo(x + 1.7, y - .48); q.lineTo(x + 2.6, y); q.lineTo(x + 1.7, y + .48); q.lineTo(x + 1.7, y + .14); q.lineTo(x, y + .14); q.closePath(); q.fill(); });
        // duvar ve gölgesi
        { const gr = q.createLinearGradient(0, 0, 0, 1.1); gr.addColorStop(0, 'rgba(0,0,0,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gr; q.fillRect(A[0], 0, A[2] - A[0], 1.1); }
        dolu(q, '#5c5f69', A[0], -.32, A[2] - A[0], .32); dolu(q, '#7c808b', A[0], -.32, A[2] - A[0], .09); q.strokeStyle = 'rgba(0,0,0,.28)'; q.lineWidth = .025; q.beginPath(); for (let x = A[0]; x < A[2]; x += .4) { q.moveTo(x, -.23); q.lineTo(x, 0); } q.stroke();
        // sıcak lamba rengi (ışık havuzları)
        this.isik.forEach(([x, y, r, a]) => isikHale(q, x, y, r, `rgba(255,186,104,${(.2 * a).toFixed(3)})`, 'rgba(255,186,104,0)'));
        // direkler
        this.lamba.forEach(([x, y]) => direk(q, x, -.16, x, y));
        // süs: lastik yığını, varil, koni
        lastikYigin(q, 31.1, .9); varil(q, 30.2, .75, '#c23a2a'); varil(q, 2.75, .8); koni(q, 12.2, 5.55);
        // park etmiş arabalar: hikâye müşterilerinin arabaları + rakibin kusursuz parkı
        const park = [[0, 'broadway', '#f4efe2', -1, .05, .02], [1, 'r12', '#ffc629', 1, -.04, -.015], [3, 'leon', '#6cb644', -1, .06, .01], [5, 'vosvos', '#2f7fd6', 1, -.07, .02], [7, 'murat', '#9aa5b1', -1, .08, -.025], [9, rakip.car, rakip.c, 1, 0, 0], [10, 'i20', '#e86a9e', -1, -.05, .03], [12, 'clio', '#8450b8', 1, .03, -.01]];
        park.forEach(([i, m, c, yon, dx, da]) => arabaCiz(q, BX + (i + .5) * BW + dx, BD / 2 + .05 * yon, yon * PI / 2 + da, m, c));
        [[2, 'audi', '#2c3f8f', 1], [4, 'murat', '#e4432f', -1], [7, 'bmw', '#f4efe2', 1], [8, 'r12', '#1f9a8a', -1], [11, 'vosvos', '#f58a1f', 1]].forEach(([i, m, c, yon]) => arabaCiz(q, BX + (i + .5) * BW, 14.5, yon * PI / 2, m, c));
      },
      parlak(g) { /* direk lambaları karanlığın üstünde */ this.lamba.forEach(([x, y]) => lambaBasi(g, x, y, PI / 2)); },
      poz: { surus: f => geriYay({ x: 16.25 + yaricap() - sek(MODEL).tek[0], y: 8.6, th: 0 }, -DMAX, f * yaricap() * PI / 2), park: { x: 16.31, y: 2.47, th: PI / 2 + .02 } },
      sens: [1.1, 1.3, .62, 9, 9, 9], // sol arka, orta arka, sağ arka, sol ön, orta ön, sağ ön (m)
      ornek: { asfaltAydinlik: [15.6, 6.6, 4], asfaltKaranlik: [31.6, 10.6, 4], asfaltYariAydinlik: [26.5, 9.6, 4], cizgiAydinlik: [14.95, 3, 1], cizgiLoş: [BX + 12 * BW, 4.6, 1], cizgiKaranlik: [BX + 1 * BW, 4.7, 1] },
    };
  })();
  // 2) Çarşı caddesi: kaldırım dibine paralel park
  SAHNE[2] = (() => {
    const A = [-2.5, -7.5, 38, 19.5], P = [0, -3, 32.5, 12], KY = 2.4, BORD = .22, SER = 2.38, YOL = KY + BORD + SER;
    const dukkan = [[0, 8.1, 'OTO LASTİK', '#e6b422', '#1d1f26', 0], [8.1, 16.2, 'ÇAY OCAĞI', '#c0392b', '#fff', 1], [16.2, 24.3, 'OTO ELEKTRİK', '#2f7fd6', '#fff', .55], [24.3, 32.6, 'KÖFTECİ', '#2b8a3a', '#fff', 1]];
    return {
      ad: 'ÇARŞI', baslik: 'PARALEL PARK', alt: 'Kaldırımın dibine, iki arabanın arasına yanaş.', A, P, kar: .62, taban: '#3d4049',
      bay: { x: 16.25, y: KY + BORD + .28 + sek(MODEL).hw, w: SER, l: 6.2, th: 0, yCizgi: KY + BORD + SER / 2 },
      basla: { x: 23.5, y: 6.7, th: PI },
      isik: [[12.2, 2.6, 6.2, .9], [28.4, 2.6, 6.2, .9], [20.2, 2.8, 4.2, .6], [19.6, 4.6, 8.5, .9], [4, 2.4, 3.6, .35], [8, 12.6, 7, .6], [25, 12.6, 7, .6]],
      lamba: [[19.6, 3.35, PI / 2], [4.1, 3.35, PI / 2]],
      zemin(q, ras) {
        doseme(q, this.karo, A[0], 0, A[2], A[3]); benek(q, ras, A[0], YOL, A[2], 11.6, 16);
        [6.65, 9.95].forEach(y => { const gr = q.createLinearGradient(0, y - .9, 0, y + .9); gr.addColorStop(0, 'rgba(14,15,22,0)'); gr.addColorStop(.5, 'rgba(14,15,22,.16)'); gr.addColorStop(1, 'rgba(14,15,22,0)'); q.fillStyle = gr; q.fillRect(A[0], y - .9, A[2] - A[0], 1.8); });
        yama(q, 9.4, 7.3, 2.8, 1.5, .03); yama(q, 23.5, 5.6, 1.8, 2.9, -.02); rogar(q, 15.2, 9.9); rogar(q, 27.2, 6.4); birikinti(q, 11.6, YOL - .25, 1.7, .36, 0); birikinti(q, 22.9, 10.9, 1.3, .45, .1);
        catlak(q, ras, 5, 9, 7); catlak(q, ras, 19, 7.6, 6); catlak(q, ras, 29, 9.6, 6);
        // yol çizgileri: orta kesik çizgi, park şeridi kenarı, cep uçları
        cizgi(q, 'rgba(238,238,228,.6)', .13, [[A[0], 8.3], [A[2], 8.3]], [1.6, 2.2]);
        cizgi(q, RNK.cizgi, .1, [[A[0], YOL], [A[2], YOL]], [.9, .6]);
        [1.2, 7.5, 13.15, 19.35, 25.4, 31.6].forEach(x => { cizgi(q, RNK.cizgi, .1, [[x, KY + BORD + .08], [x, YOL]]); cizgiYipranma(q, ras, x, KY + BORD, x, YOL, 10, 'rgba(61,64,73,.75)'); });
        cizgiYipranma(q, ras, A[0], YOL, A[2], YOL, 90, 'rgba(61,64,73,.75)'); cizgiYipranma(q, ras, A[0], 8.3, A[2], 8.3, 60, 'rgba(61,64,73,.75)');
        // kaldırımlar: karo taş, bordür
        [[0, KY], [11.6 + BORD, A[3]]].forEach(([y0, y1]) => { dolu(q, '#7d818c', A[0], y0, A[2] - A[0], y1 - y0); q.strokeStyle = 'rgba(30,32,40,.32)'; q.lineWidth = .03; q.beginPath(); for (let x = A[0]; x < A[2]; x += .5) { q.moveTo(x, y0); q.lineTo(x, y1); } for (let y = y0; y <= y1; y += .5) { q.moveTo(A[0], y); q.lineTo(A[2], y); } q.stroke(); for (let i = 0; i < 260; i++) dolu(q, `rgba(${ras() < .5 ? '255,255,255' : '0,0,0'},${(ras() * .07).toFixed(3)})`, A[0] + Math.floor(ras() * 73) * .5, y0 + Math.floor(ras() * ((y1 - y0) / .5)) * .5, .5, .5); });
        [[KY, 1], [11.6, -1]].forEach(([y, yon]) => { dolu(q, 'rgba(0,0,0,.4)', A[0], yon > 0 ? y + BORD : y - .14, A[2] - A[0], .14); dolu(q, '#a9adb7', A[0], y, A[2] - A[0], BORD); dolu(q, '#c9cdd6', A[0], yon > 0 ? y : y + BORD - .07, A[2] - A[0], .07); q.strokeStyle = 'rgba(0,0,0,.3)'; q.lineWidth = .025; q.beginPath(); for (let x = A[0]; x < A[2]; x += 1) { q.moveTo(x, y); q.lineTo(x, y + BORD); } q.stroke(); });
        // dükkânlar: çatı, tabela, tente, vitrin ışığı
        dukkan.forEach(([x0, x1, ad, c, yc, acik], i) => {
          dolu(q, 'rgba(0,0,0,.45)', x0 + .1, A[1], x1 - x0 - .2, -A[1] + .55); dolu(q, ['#262b38', '#2a2f3d', '#232834', '#2c3140'][i], x0 + .1, A[1], x1 - x0 - .2, -A[1]);
          q.strokeStyle = '#3d4354'; q.lineWidth = .22; q.strokeRect(x0 + .21, A[1], x1 - x0 - .42, -A[1] - .11);
          dolu(q, '#454b5c', x0 + 1.2, -4.6, 1.3, .9, .08); cember(q, '#2a2e3a', x0 + 1.85, -4.15, .32); cember(q, '#596072', x0 + 1.85, -4.15, .08); cember(q, '#6f7786', x1 - 1.9, -5.2, .7); cember(q, '#8d95a4', x1 - 1.9, -5.2, .55);
          if (acik) isikHale(q, (x0 + x1) / 2, .9, 5.4, `rgba(255,${i === 2 ? '236,246' : '206,130'},${(.3 * acik).toFixed(2)})`, i === 2 ? 'rgba(255,236,246,0)' : 'rgba(255,206,130,0)');
          dolu(q, 'rgba(0,0,0,.4)', x0 + .5, .1, x1 - x0 - 1, 1.2); // tentenin gölgesi
          q.save(); q.beginPath(); q.rect(x0 + .45, -.15, x1 - x0 - .9, 1.15); q.clip(); dolu(q, c, x0, -.2, x1 - x0, 1.3); q.fillStyle = 'rgba(255,255,255,.2)'; for (let x = x0; x < x1; x += .8) q.fillRect(x, .42, .4, .7); q.restore();
          dolu(q, shade(c, .6), x0 + .45, .93, x1 - x0 - .9, .07); yazi(q, ad, (x0 + x1) / 2, .17, .46, yc);
        });
        // kaldırım süsleri
        [[9.9, 1.75], [11.6, 1.9]].forEach(([x, y]) => { cember(q, 'rgba(0,0,0,.3)', x + .06, y + .08, .36); cember(q, '#7a5a3a', x, y, .34); cember(q, '#93703f', x, y, .27); [[-.5, -.1], [.45, .25], [0, .55]].forEach(([dx, dy]) => { cember(q, 'rgba(0,0,0,.3)', x + dx + .04, y + dy + .05, .17); cember(q, '#b8402f', x + dx, y + dy, .16); }); cember(q, '#e8e2d2', x + .08, y - .05, .07); cember(q, '#8a2f1f', x + .08, y - .05, .045); });
        lastikYigin(q, 1.6, 1.5); lastikYigin(q, 3.3, 1.7); cember(q, '#15161b', 5.6, 1.55, .33); cember(q, '#3a3d47', 5.6, 1.55, .2); cember(q, '#15161b', 5.6, 1.55, .13);
        dolu(q, 'rgba(0,0,0,.3)', 27.0, 1.35, 1.3, .6); dolu(q, '#2a2d34', 26.9, 1.25, 1.3, .6, .05); dolu(q, '#15161b', 27.0, 1.33, 1.1, .44); // mangal
        [[7.6, 1.25], [24.8, 1.25]].forEach(([x, y]) => { dolu(q, '#4a3a2c', x - .6, y - .6, 1.2, 1.2, .08); dolu(q, '#2c2219', x - .48, y - .48, .96, .96, .06); cember(q, 'rgba(0,0,0,.35)', x + .15, y + .2, 1.05); cember(q, '#1c3a2a', x, y, 1.05); [[-.35, -.3, .5], [.3, .2, .55], [-.2, .4, .4], [.4, -.4, .38]].forEach(([dx, dy, r]) => cember(q, '#27503a', x + dx, y + dy, r)); [[-.3, -.35, .22], [.35, .1, .25]].forEach(([dx, dy, r]) => cember(q, '#33664a', x + dx, y + dy, r)); });
        // sıcak ışık havuzları ve direkler
        isikHale(q, 19.6, 4.6, 8.5, 'rgba(255,186,104,.2)', 'rgba(255,186,104,0)'); isikHale(q, 4.1, 4.6, 7, 'rgba(255,186,104,.12)', 'rgba(255,186,104,0)');
        this.lamba.forEach(([x, y]) => direk(q, x, 2.05, x, y));
        // park etmiş arabalar
        const y = this.bay.yCizgi - .12;
        [[10.72, 'r12', '#ffc629', PI, .02], [21.78, 'i20', '#e86a9e', PI, -.015], [28.3, 'broadway', '#9aa5b1', PI, .01], [4.2, rakip.car, rakip.c, PI, 0]].forEach(([x, m, c, th, da]) => arabaCiz(q, x, y + (m === rakip.car ? -.06 : 0), th + da, m, c));
        [[6.5, 'murat', '#f4efe2'], [13.5, 'leon', '#2c3f8f'], [24.2, 'vosvos', '#6cb644']].forEach(([x, m, c]) => arabaCiz(q, x, 10.55, 0, m, c));
      },
      parlak(g) { this.lamba.forEach(([x, y]) => lambaBasi(g, x, y, PI / 2)); neon(g, 16.9, -.18, 6.7, '#7fe9ff'); [[27.2, 1.5], [27.5, 1.6], [27.8, 1.48], [27.35, 1.62]].forEach(([x, y], i) => cember(g, i % 2 ? '#ffb347' : '#ff6a2a', x, y, .07)); },
      poz: { surus: () => ({ x: 14.9, y: 4.9, th: PI - .52, st: -DMAX }), park: { x: 16.2, y: KY + BORD + .31 + sek(MODEL).hw, th: PI + .015 } },
      sens: [1.4, .9, .5, 9, 9, .6],
    };
  })();
  // 3) Dar dükkân: sanayi sokağından kendi dükkânına geri geri
  SAHNE[3] = (() => {
    const A = [-2.5, -7.5, 38, 19.5], P = [0, -3, 32.5, 12], DY = 5.5, IX0 = 14.45, IX1 = 18.05, IY0 = -.5, KX0 = 14.8, KX1 = 17.7, SY1 = 11.9, KANAL = 8.6;
    return {
      ad: 'DÜKKÂN', baslik: 'DAR DÜKKÂN', alt: 'Arabayı dükkâna geri geri sok, duvara sürtme.', A, P, kar: .66, taban: '#444852',
      bay: { x: 16.25, y: 2.5, w: 2.5, l: 5, th: PI / 2 },
      basla: { x: 23.5, y: 8.5, th: PI },
      isik: [[16.25, 11.3, 7.5, .62], [4.5, 11.3, 6, .5], [28.5, 11.3, 6, .5]],
      lamba: [[16.25, 10.95, -PI / 2], [4.5, 10.95, -PI / 2], [28.5, 10.95, -PI / 2]],
      zemin(q, ras) {
        doseme(q, this.karo, A[0], DY, A[2], SY1); benek(q, ras, A[0], DY, A[2], SY1, 14);
        // sokak ortası ızgara kanalı, yama, leke
        dolu(q, '#22252d', A[0], KANAL, A[2] - A[0], .2); q.strokeStyle = 'rgba(120,126,140,.45)'; q.lineWidth = .03; q.beginPath(); for (let x = A[0]; x < A[2]; x += .12) { q.moveTo(x, KANAL + .02); q.lineTo(x, KANAL + .18); } q.stroke();
        yama(q, 21.5, 6.3, 2.6, 1.6, .02); birikinti(q, 10.3, 10, 1.5, .55, .15); birikinti(q, 23.8, 9.6, 1, .4, -.2); yagLekesi(q, ras, 12.5, 6.9, .5); yagLekesi(q, ras, 19.8, 10.2, .45); catlak(q, ras, 5, 7.3, 6); catlak(q, ras, 28, 7.7, 6);
        // karşı sıra: kapalı dükkânlar (çatı) ve duvarı
        dolu(q, '#1b1e28', A[0], SY1, A[2] - A[0], A[3] - SY1); [[-2, 9.6, '#262b38'], [7.8, 9.2, '#222733'], [17.2, 8.4, '#293040'], [25.8, 9, '#252a37']].forEach(([x, bw, c]) => { dolu(q, c, x + .1, SY1 + .3, bw - .2, 8); q.strokeStyle = '#3d4354'; q.lineWidth = .2; q.strokeRect(x + .2, SY1 + .4, bw - .4, 8); dolu(q, '#8d929e', x + 2.4, SY1 + .02, bw - 4.8, .2); });
        dolu(q, '#6a6e79', A[0], SY1, A[2] - A[0], .3); { const gr = q.createLinearGradient(0, SY1 - .9, 0, SY1); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.4)'); q.fillStyle = gr; q.fillRect(A[0], SY1 - .9, A[2] - A[0], .9); }
        // bizim sıra: komşu dükkânların çatıları, tabelaları, kepenk rayları
        dolu(q, '#1b1e28', A[0], A[1], A[2] - A[0], DY - A[1]);
        [[-2, 7.6, 'KAPORTA BOYA', '#8450b8'], [5.9, 8.3, 'EGZOZCU', '#1f9a8a'], [18.3, 8.2, 'ROT BALANS', '#f58a1f'], [26.8, 8, 'OTO DÖŞEME', '#2f7fd6']].forEach(([x, bw, ad, c], i) => { dolu(q, ['#262b38', '#222733', '#293040', '#252a37'][i], x + .1, A[1], bw - .2, DY - A[1] - .25); q.strokeStyle = '#3d4354'; q.lineWidth = .2; q.strokeRect(x + .2, A[1], bw - .4, DY - A[1] - .35); q.strokeStyle = 'rgba(255,255,255,.04)'; q.lineWidth = .05; q.beginPath(); for (let k = .6; k < bw - .3; k += .6) { q.moveTo(x + k, A[1]); q.lineTo(x + k, DY - .5); } q.stroke(); dolu(q, shade(c, .62), x + 1.2, DY - 1.05, bw - 2.4, .72, .06); yazi(q, ad, x + bw / 2, DY - .68, .4, 'rgba(255,255,255,.7)'); dolu(q, '#8d929e', x + 2, DY - .22, bw - 4, .2); });
        dolu(q, '#6a6e79', A[0], DY - .25, IX0 - .25 - A[0], .25); dolu(q, '#6a6e79', IX1 + .25, DY - .25, A[2] - IX1, .25);
        { const gr = q.createLinearGradient(0, DY, 0, DY + .9); gr.addColorStop(0, 'rgba(0,0,0,.4)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gr; q.fillRect(A[0], DY, KX0 - A[0], .9); q.fillRect(KX1, DY, A[2] - KX1, .9); }
        // bizim dükkân: çatısı açık kesit. Epoksi zemin, sarı siyah emniyet şeridi, tezgâh, lastik rafı, kompresör
        dolu(q, '#7b818d', IX0, IY0, IX1 - IX0, DY - IY0); for (let i = 0; i < 700; i++) dolu(q, `rgba(${ras() < .5 ? '255,255,255' : '0,0,0'},${(ras() * .05).toFixed(3)})`, IX0 + ras() * (IX1 - IX0), IY0 + ras() * (DY - IY0), .05, .05);
        { const gr = q.createLinearGradient(IX0, 0, IX1, 0); gr.addColorStop(0, 'rgba(0,0,0,.25)'); gr.addColorStop(.16, 'rgba(0,0,0,0)'); gr.addColorStop(.84, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.25)'); q.fillStyle = gr; q.fillRect(IX0, IY0, IX1 - IX0, DY - IY0); }
        yagLekesi(q, ras, 16.2, 2, .4); dolu(q, 'rgba(40,44,54,.28)', 15.55, .3, .32, DY - .5, .1); dolu(q, 'rgba(40,44,54,.28)', 16.65, .3, .32, DY - .5, .1); // teker izleri
        { const b = this.bay, x0 = b.x - b.w / 2, y0 = b.y - b.l / 2; q.save(); q.beginPath(); q.rect(x0, y0, b.w, b.l); q.rect(x0 + .12, y0 + .12, b.w - .24, b.l - .24); q.clip('evenodd'); dolu(q, '#e6b422', x0, y0, b.w, b.l); q.fillStyle = '#1d1f26'; for (let k = -6; k < 8; k += .44) { q.beginPath(); q.moveTo(x0 + k, y0 + b.l); q.lineTo(x0 + k + .22, y0 + b.l); q.lineTo(x0 + k + .22 + b.l, y0); q.lineTo(x0 + k + b.l, y0); q.closePath(); q.fill(); } q.restore(); }
        // duvarlar (üstten kesit): açık gri üst yüz, koyu kenar
        const duvar = (x, y, bw, bh) => { dolu(q, '#30333c', x - .04, y - .04, bw + .08, bh + .08); dolu(q, '#9a9faa', x, y, bw, bh); dolu(q, '#b9bec8', x, y, bw, Math.min(bh, .07)); };
        duvar(IX0 - .25, IY0 - .25, .25, DY - IY0 + .25); duvar(IX1, IY0 - .25, .25, DY - IY0 + .25); duvar(IX0 - .25, IY0 - .25, IX1 - IX0 + .5, .25); duvar(IX0, DY - .25, KX0 - IX0, .25); duvar(KX1, DY - .25, IX1 - KX1, .25);
        dolu(q, '#8d929e', KX0, DY - .2, KX1 - KX0, .15); q.strokeStyle = 'rgba(0,0,0,.35)'; q.lineWidth = .025; q.beginPath(); for (let x = KX0; x < KX1; x += .16) { q.moveTo(x, DY - .2); q.lineTo(x, DY - .05); } q.stroke(); // kepenk rayı
        dolu(q, 'rgba(0,0,0,.35)', IX0 + .06, -.31, .55, 2.1); dolu(q, '#8a6a45', IX0, -.4, .55, 2.1, .04); dolu(q, '#6e5335', IX0, -.4, .55, .08); dolu(q, '#c0392b', IX0 + .06, -.28, .42, .7, .04); dolu(q, '#8f2a1f', IX0 + .06, .05, .42, .04); dolu(q, '#59606e', IX0 + .12, .95, .3, .42, .03); cember(q, '#9aa3b4', IX0 + .27, 1.35, .09); // tezgâh, takım sandığı, mengene
        [-.12, .56, 1.24].forEach(y => { cember(q, 'rgba(0,0,0,.35)', IX1 - .3, y + .07, .31); cember(q, '#15161b', IX1 - .34, y, .3); cember(q, '#2d3039', IX1 - .34, y, .23); cember(q, '#0c0d11', IX1 - .34, y, .12); }); // lastik rafı
        dolu(q, '#2f6fb0', 15.25, IY0 + .04, .9, .36, .18); cember(q, '#1c1e25', 15.4, IY0 + .22, .07); [[16.5, '#e6b422'], [16.78, '#c0392b'], [17.06, '#2b8a3a']].forEach(([x, c]) => cember(q, c, x, IY0 + .2, .1)); // kompresör, yağ kutuları
        // tabela: dükkânın kendi adı
        dolu(q, 'rgba(0,0,0,.4)', IX0 - .1, DY + .05, IX1 - IX0 + .2, .5); dolu(q, '#c0392b', IX0 - .2, DY - .32, IX1 - IX0 + .4, .62, .08); dolu(q, '#e4432f', IX0 - .2, DY - .32, IX1 - IX0 + .4, .1, .05); yazi(q, S.name || 'BİZİM SANAYİ', (IX0 + IX1) / 2, DY, .38, '#fff');
        // sokak süsü, ışık renkleri, direkler ve park etmiş arabalar
        lastikYigin(q, 13.3, DY + .55); varil(q, 18.8, DY + .52, '#c23a2a'); varil(q, 19.5, DY + .65); isikHale(q, 16.25, DY + 1.2, 6, 'rgba(214,232,255,.2)', 'rgba(214,232,255,0)');
        this.isik.forEach(([x, y, r, a]) => isikHale(q, x, y, r, `rgba(255,186,104,${(.2 * a).toFixed(3)})`, 'rgba(255,186,104,0)'));
        this.lamba.forEach(([x, y]) => direk(q, x, SY1 + .12, x, y));
        [[4.3, 10.6, 'broadway', '#f4efe2', PI + .02], [25.4, 10.62, 'g63', '#2a2d34', PI - .015], [9.4, 6.55, 'murat', '#9aa5b1', .01], [29.6, 6.6, rakip.car, rakip.c, 0]].forEach(([x, y, m, c, th]) => arabaCiz(q, x, y, th, m, c));
      },
      // karanlıkta açılan özel delikler: dükkânın içi ve kapıdan sokağa düşen ışık
      delik(q) { q.fillStyle = 'rgba(0,0,0,.97)'; q.fillRect(IX0, IY0, IX1 - IX0, DY - IY0); const gr = q.createLinearGradient(0, DY, 0, DY + 6.2); gr.addColorStop(0, 'rgba(0,0,0,.95)'); gr.addColorStop(.5, 'rgba(0,0,0,.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gr; q.beginPath(); q.moveTo(KX0, DY - .05); q.lineTo(KX1, DY - .05); q.lineTo(KX1 + 3.4, DY + 6.2); q.lineTo(KX0 - 3.4, DY + 6.2); q.closePath(); q.fill(); },
      parlak(g) { this.lamba.forEach(([x, y, a]) => lambaBasi(g, x, y, a)); [[14.62, 1], [17.88, 1], [14.62, 4.1], [17.88, 4.1]].forEach(([x, y]) => { dolu(g, 'rgba(232,242,255,.2)', x - .12, y - .78, .24, 1.56, .1); dolu(g, '#f2f7ff', x - .05, y - .7, .1, 1.4, .04); }); },
      poz: { surus: f => geriYay({ x: 16.25 - yaricap() + sek(MODEL).tek[0], y: 8.4, th: PI }, DMAX, f * yaricap() * PI / 2), park: { x: 16.3, y: 2.54, th: PI / 2 - .018 } },
      sens: [.38, 1.4, .5, 9, 9, 9],
      koni: [[14.42, DY + .52], [18.1, DY + .52]],
    };
  })();
  function yaricap() { const s = sek(MODEL); return (s.tek[1] - s.tek[0]) / Math.tan(DMAX); }

  // direksiyon sabitken geri gidiş (kinematik bisiklet modeli, tam çözüm): s metre geri
  function geriYay(p, delta, s) { const sk = sek(MODEL), L = sk.tek[1] - sk.tek[0], kap = Math.tan(delta) / L, ax = p.x + Math.cos(p.th) * sk.tek[0], ay = p.y + Math.sin(p.th) * sk.tek[0], th = p.th - kap * s, nx = ax + (Math.sin(th) - Math.sin(p.th)) / kap, ny = ay - (Math.cos(th) - Math.cos(p.th)) / kap; return { x: nx - Math.cos(th) * sk.tek[0], y: ny - Math.sin(th) * sk.tek[0], th, st: delta }; }

  /* ---------- karanlığın üstünde parlayan şeyler ---------- */
  // parlama damgası: bir kere çizilen yumuşak ışık lekesi, her parlama tek drawImage
  const damga = renk => { const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${renk},1)`); gr.addColorStop(.3, `rgba(${renk},.5)`); gr.addColorStop(.65, `rgba(${renk},.14)`); gr.addColorStop(1, `rgba(${renk},0)`); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); return c; };
  const HALE = { sicak: damga('255,214,140'), beyaz: damga('235,242,255'), kirmizi: damga('255,60,40') };
  const hale = (g, d, x, y, r, a = 1) => { g.globalAlpha = a; g.drawImage(d, x - r, y - r, 2 * r, 2 * r); g.globalAlpha = 1; };
  function lambaBasi(g, x, y, a) { hale(g, HALE.sicak, x, y + .18, 1.7, .5); g.save(); g.translate(x, y); g.rotate(a); dolu(g, '#fff3cf', -.1, -.1, .56, .2, .08); g.restore(); }
  function neon(g, x, y, bw, c) { g.globalAlpha = .16; dolu(g, c, x - .16, y - .22, bw + .32, .44, .22); g.globalAlpha = .3; dolu(g, c, x - .06, y - .11, bw + .12, .22, .11); g.globalAlpha = 1; dolu(g, c, x, y - .035, bw, .07, .03); }

  /* ---------- kurulum: katman, tuval, önbellekler ---------- */
  const el = document.createElement('div'); el.id = 'prk';
  el.innerHTML = `<canvas></canvas><button class="prk-cik" aria-label="Parkı bırak">✕</button>
    <div class="prk-sol"><button data-k="sol" aria-label="Sola">◀</button><button data-k="sag" aria-label="Sağa">▶</button></div>
    <button class="prk-park" data-k="park"><b>P</b> PARK ET <i>86</i></button>
    <div class="prk-sag"><button data-k="fren" class="prk-fren">FREN</button><button data-k="geri" class="prk-geri">GERİ</button><button data-k="gaz" class="prk-gaz">İLERİ</button></div>`;
  const css = document.createElement('style');
  css.textContent = `#prk { position: fixed; inset: 0; z-index: 60; background: #0b0e1b; touch-action: none; user-select: none; -webkit-user-select: none; }
    #prk canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
    #prk button { position: static; touch-action: none; border: 0; padding: 0; color: #fff; font: 900 15px/1.1 "Segoe UI", Arial, sans-serif; background: rgba(20,24,46,.62); box-shadow: inset 0 0 0 2px rgba(255,255,255,.35); border-radius: 18px; -webkit-tap-highlight-color: transparent; }
    #prk button::before, #prk button::after { display: none; }
    #prk button.on { background: rgba(255,198,41,.85); color: #1d2440; }
    #prk .prk-cik { position: absolute; top: calc(12px + var(--st, 0px)); right: calc(12px + var(--sr, 0px)); width: 42px; height: 42px; border-radius: 50%; font-size: 18px; }
    #prk .prk-sol, #prk .prk-sag { position: absolute; bottom: calc(18px + var(--sb, 0px)); display: none; gap: 12px; align-items: flex-end; }
    #prk .prk-sol { left: calc(18px + var(--sl, 0px)); } #prk .prk-sag { right: calc(18px + var(--sr, 0px)); }
    #prk .prk-sol button { width: 84px; height: 84px; font-size: 30px; }
    #prk .prk-sag button { width: 78px; height: 70px; } #prk .prk-sag .prk-gaz { height: 104px; background: rgba(43,138,58,.6); } #prk .prk-sag .prk-geri { height: 86px; background: rgba(214,224,245,.3); } #prk .prk-sag .prk-fren { background: rgba(192,57,43,.6); }
    #prk .prk-sag button.on { background: rgba(255,198,41,.85); }
    #prk .prk-park { position: absolute; left: calc(50% - 39px + (var(--sl, 0px) - var(--sr, 0px)) / 2); bottom: calc(18px + var(--sb, 0px)); width: 140px; height: 50px; margin-left: -70px; display: none; font-size: 16px; background: rgba(43,138,58,.9); box-shadow: inset 0 0 0 2px rgba(255,255,255,.6); }
    #prk .prk-park { width: 168px; margin-left: -84px; }
    #prk .prk-park b { display: inline-block; width: 24px; height: 24px; line-height: 24px; margin-right: 6px; border-radius: 6px; background: #fff; color: #1f6a2c; }
    #prk .prk-park i { display: inline-block; min-width: 30px; margin-left: 6px; padding: 3px 5px; border-radius: 8px; background: rgba(11,14,27,.55); font-style: normal; font-size: 17px; }
    @media (hover: none), (pointer: coarse) { #prk .prk-sol, #prk .prk-sag { display: flex; } #prk .prk-park.hazir { display: block; } }`;
  document.head.appendChild(css); document.body.appendChild(el);
  // çizim çağrılarını sayan sarmalayıcı (sanal zamanda süre ölçülemediği için maliyet ölçüsü çağrı sayısıdır)
  const say = { on: false, n: {} };
  const sayan = ctx => new Proxy(ctx, { get(t, k) { const v = t[k]; if (typeof v !== 'function') return v; return (...a) => { if (say.on) say.n[k] = (say.n[k] || 0) + 1; return v.apply(t, a); }; }, set(t, k, v) { t[k] = v; return true; } });
  const cv = el.querySelector('canvas'); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); const g = sayan(cv.getContext('2d'));
  const Sx = SAHNE[NO], A = Sx.A, P = Sx.P, AW = A[2] - A[0], AH = A[3] - A[1], PW = P[2] - P[0], PH = P[3] - P[1], sk = sek(MODEL);
  const s0 = Math.max(Math.min(w / PW, h / PH), w / AW, h / AH), sMax = s0 * 1.4;
  const cs = Math.min(72, sMax * dpr, Math.sqrt(4.5e6 / (AW * AH)));
  const t0 = performance.now();
  Sx.karo = NO === 3 ? karo(Sx.taban, 2600, 31, (q, ras) => { q.strokeStyle = 'rgba(12,13,18,.5)'; q.lineWidth = 1; for (let y = 0; y < 256; y += 8) { q.beginPath(); q.moveTo(0, y + .5); q.lineTo(256, y + .5); q.stroke(); for (let x = (y / 8 % 2) * 8; x < 256; x += 16) { q.beginPath(); q.moveTo(x + .5, y); q.lineTo(x + .5, y + 8); q.stroke(); } } for (let i = 0; i < 380; i++) { q.fillStyle = `rgba(${ras() < .5 ? '255,255,255' : '0,0,0'},${(ras() * .06).toFixed(3)})`; q.fillRect(Math.floor(ras() * 16) * 16 + (Math.floor(ras() * 32) % 2) * 8, Math.floor(ras() * 32) * 8, 16, 8); } }) : karo(Sx.taban, 4200, 7 + NO);
  const zemin = document.createElement('canvas'); zemin.width = Math.round(AW * cs); zemin.height = Math.round(AH * cs);
  { const q = zemin.getContext('2d'); q.setTransform(cs, 0, 0, cs, -A[0] * cs, -A[1] * cs); q.fillStyle = '#141721'; q.fillRect(A[0], A[1], AW, AH); Sx.zemin(q, rasUret(100 + NO)); }
  const DS = 4, delik = document.createElement('canvas'); delik.width = Math.round(AW * DS); delik.height = Math.round(AH * DS);
  { const q = delik.getContext('2d'); q.setTransform(DS, 0, 0, DS, -A[0] * DS, -A[1] * DS); Sx.isik.forEach(([x, y, r, a]) => { const gr = q.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(.45, `rgba(0,0,0,${a * .82})`); gr.addColorStop(.75, `rgba(0,0,0,${a * .36})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gr; q.fillRect(x - r, y - r, 2 * r, 2 * r); }); if (Sx.delik) Sx.delik(q); }
  const kurulumMs = performance.now() - t0;
  const KO = 4, kw = Math.ceil(w / KO), kh = Math.ceil(h / KO), kar = document.createElement('canvas'); kar.width = kw; kar.height = kh; const kq = sayan(kar.getContext('2d'));

  /* ---------- oyun durumu (sahte) ---------- */
  const car = MOD === 'park' || MOD === 'kart' ? Object.assign({ st: 0 }, Sx.poz.park) : MOD === 'giris' || MOD === 'ileri' ? Object.assign({ st: MOD === 'ileri' ? (Sx.basla.th ? .3 : -.3) : 0 }, Sx.basla) : Sx.poz.surus(.56);
  const durum = { vites: MOD === 'surus' || MOD === 'temas' ? 'R' : MOD === 'giris' || MOD === 'ileri' ? 'D' : 'P', fren: !['surus', 'ileri'].includes(MOD), sure: MOD === 'giris' ? 0 : 18.2, temas: MOD === 'kart' || MOD === 'temas' ? 1 : 0, toplam: NO === 1 ? 0 : NO === 2 ? 86 : 164, onceki: [86, 78].slice(0, NO - 1), sens: MOD === 'surus' ? Sx.sens : MOD === 'temas' ? [1.1, .9, .05, 9, 9, 9] : [9, 9, 9, 9, 9, 9], renk: '#e4432f', olcu: ['park', 'kart'].includes(MOD) ? { orta: 6, aci: 1, puan: 86 } : null, nabiz: .5 };
  const b = Sx.bay;
  // kamera: park yeri + araba kadraja sığar; yaklaştıkça 1,4 kata kadar yakınlaşır
  const UST = 74, ALT = dokun ? 126 : 96; // ekranın üstünde göstergelere, altında park asistanına ayrılan şeritler (px)
  // başparmak kümelerinin kapattığı köşeler: araba hiçbir zaman bunların altında kalmaz (kümeler DOM'dan ölçülür)
  const kumeKutu = sinif => { const r = el.querySelector(sinif).getBoundingClientRect(); return r.width ? r : null; }, solK = kumeKutu('.prk-sol'), sagK = kumeKutu('.prk-sag');
  const GL = solK ? solK.right + 8 : 40, GR = sagK ? w - sagK.left + 8 : 40;
  // arabayı saran eksenlere paralel kutu (15 cm payla): araba park yerine oturunca kutu park kutusunun içinde kalır, kamera kıpırdamaz
  const sarKutu = () => { const c = Math.abs(Math.cos(car.th)), sn = Math.abs(Math.sin(car.th)), mx = (sk.x0 + sk.x1) / 2, ox = car.x + Math.cos(car.th) * mx, oy = car.y + Math.sin(car.th) * mx, yl = (sk.x1 - sk.x0) / 2; return { x: ox, y: oy, rx: yl * c + sk.hw * sn + .15, ry: yl * sn + sk.hw * c + .15 }; };
  const kamera = () => { const m1 = .4, c = Math.abs(Math.cos(b.th)), sn = Math.abs(Math.sin(b.th)), by = b.yCizgi || b.y, bw = (b.l * c + b.w * sn) / 2 + m1, bh = (b.l * sn + b.w * c) / 2 + m1;
    const k = sarKutu(), x0 = Math.min(b.x - bw, k.x - k.rx), x1 = Math.max(b.x + bw, k.x + k.rx), y0 = Math.min(by - bh, k.y - k.ry), y1 = Math.max(by + bh, k.y + k.ry);
    const s = Math.max(s0, Math.min(sMax, (w - GL - GR) / (x1 - x0), (h - UST - ALT) / (y1 - y0))), yx = w / s / 2, yy = h / s / 2;
    // tercih: park yeri serbest sütunun ortasında; kısıt: arabayı saran çember serbest sütunun içinde
    let cx = b.x + (w / 2 - (GL + w - GR) / 2) / s, cy = (y0 + y1) / 2 + (ALT - UST) / 2 / s;
    cx = Math.max(k.x + k.rx - (w / 2 - GR) / s, Math.min(k.x - k.rx + (w / 2 - GL) / s, cx)); if (MOD === 'kart') cx += (dokun ? 150 : 170) / s;
    cx = Math.max(Math.min(A[0] + yx, (A[0] + A[2]) / 2), Math.min(Math.max(A[2] - yx, (A[0] + A[2]) / 2), cx)); cy = Math.max(Math.min(A[1] + yy, (A[1] + A[3]) / 2), Math.min(Math.max(A[3] - yy, (A[1] + A[3]) / 2), cy));
    if (yy * 2 <= PH + .01) cy = Math.max(P[1] + yy, Math.min(P[3] - yy, cy));
    return { x: cx, y: cy, s, k }; };
  const cam = kamera();

  /* ---------- kılavuz çizgileri: direksiyonla bükülen geri görüş çizgileri ---------- */
  function kilavuz(delta, yon) {
    const L = sk.tek[1] - sk.tek[0], kap = Math.tan(delta) / L, ax = car.x + Math.cos(car.th) * sk.tek[0], ay = car.y + Math.sin(car.th) * sk.tek[0];
    const poz = s => { const th = car.th + kap * s; return Math.abs(kap) < 1e-4 ? [ax + Math.cos(car.th) * s, ay + Math.sin(car.th) * s, th] : [ax + (Math.sin(th) - Math.sin(car.th)) / kap, ay - (Math.cos(th) - Math.cos(car.th)) / kap, th]; };
    const px = (yon < 0 ? sk.x0 : sk.x1) - sk.tek[0], yan = sk.hw + .1;
    const nokta = (d, py) => { const [x, y, th] = poz(yon * d); return [x + Math.cos(th) * px - Math.sin(th) * py, y + Math.sin(th) * px + Math.cos(th) * py]; };
    const D = yon < 0 ? 4 : 2.5, serit = (d0, d1, py) => { const p = []; for (let d = d0; d < d1 - 1e-6; d += .25) p.push(nokta(d, py)); p.push(nokta(d1, py)); return p; };
    g.fillStyle = yon < 0 ? 'rgba(95,224,122,.08)' : 'rgba(235,245,255,.05)'; g.beginPath(); serit(0, D, -yan).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); serit(0, D, yan).reverse().forEach(p => g.lineTo(p[0], p[1])); g.closePath(); g.fill();
    const bant = yon < 0 ? [[0, .5, RNK.kirmizi], [.5, 1.5, RNK.sari], [1.5, D, RNK.yesil]] : [[0, D, 'rgba(235,245,255,.6)']];
    const lw = Math.max(.08, 2 / cam.s);
    [-yan, yan].forEach(py => cizgi(g, 'rgba(6,8,20,.5)', lw + .07, serit(0, D, py)));
    bant.forEach(([d0, d1, c], i) => { [-yan, yan].forEach(py => { cizgi(g, c, lw, serit(d0, d1, py)); if (i < bant.length - 1) cizgi(g, c, lw, [nokta(d1, py), nokta(d1, py - Math.sign(py) * .3)]); }); });
    cizgi(g, bant[bant.length - 1][2], lw * .8, [nokta(D, -yan), nokta(D, yan)]);
  }
  /* ---------- sensör yayları ---------- */
  function sensor(sens) {
    const I = .3, kose = [[sk.x0 + I, -(sk.hw - I), PI * 1.25], [sk.x0 + I, 0, PI], [sk.x0 + I, sk.hw - I, PI * .75], [sk.x1 - I, -(sk.hw - I), -PI * .25], [sk.x1 - I, 0, 0], [sk.x1 - I, sk.hw - I, PI * .25]];
    g.save(); g.translate(car.x, car.y); g.rotate(car.th); g.lineCap = 'round';
    [['rgba(6,8,20,.55)', .16], [null, .09]].forEach(([golge, lw]) => kose.forEach(([x, y, a], i) => { const d = sens[i]; if (d >= 1.5) return; const orta = i % 3 === 1, n = d < .35 ? 3 : d < .8 ? 2 : 1;
      for (let k = 0; k < n; k++) { const r = (orta ? I : I * 1.414) + [.62, .42, .22][k], yar = orta ? [.3, .36, .46][k] : [.4, .44, .5][k];
        g.strokeStyle = golge || [RNK.yesil, RNK.sari, RNK.kirmizi][k]; g.lineWidth = lw; g.beginPath(); g.arc(x, y, r, a - yar, a + yar); g.stroke(); } }));
    g.restore();
  }
  /* ---------- hedef park yeri ---------- */
  function hedef() {
    const kalite = durum.olcu ? (durum.olcu.orta <= 8 && durum.olcu.aci <= 2 ? RNK.yesil : RNK.sari) : '#eef3ff';
    g.save(); g.translate(b.x, b.yCizgi || b.y); g.rotate(b.th);
    g.fillStyle = `rgba(95,224,122,${(.07 + .06 * durum.nabiz).toFixed(3)})`; g.fillRect(-b.l / 2, -b.w / 2, b.l, b.w);
    g.strokeStyle = kalite; g.lineWidth = .14; g.lineCap = 'butt'; g.lineJoin = 'miter'; g.beginPath();
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy]) => { const x = sx * b.l / 2, y = sy * b.w / 2; g.moveTo(x - sx * .95, y); g.lineTo(x, y); g.lineTo(x, y - sy * .7); }); g.stroke();
    g.restore();
    // hayalet araba: tam ortada, dümdüz duran arabanın kesik çizgili gölgesi
    g.save(); g.translate(b.x, b.y); g.rotate(b.th); g.translate(-(sk.x0 + sk.x1) / 2, 0); g.strokeStyle = 'rgba(238,243,255,.5)'; g.lineWidth = Math.max(.05, 1.4 / cam.s); g.setLineDash([.26, .2]); g.beginPath(); g.roundRect(sk.x0, -sk.hw + .06, sk.x1 - sk.x0, sk.hw * 2 - .12, [.32, .5, .5, .32]); g.stroke(); g.setLineDash([]);
    g.strokeStyle = 'rgba(238,243,255,.4)'; g.lineWidth = Math.max(.04, 1 / cam.s); g.beginPath(); const mx = (sk.x0 + sk.x1) / 2; g.moveTo(mx - .3, 0); g.lineTo(mx + .3, 0); g.moveTo(mx, -.3); g.lineTo(mx, .3); g.stroke(); g.restore();
  }

  /* ---------- bir kare ---------- */
  const yaz = (t, x, y, px, c, hiza = 'left', kalin = 900) => { g.font = `${kalin} ${px}px "Segoe UI", Arial`; g.textAlign = hiza; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.lineWidth = Math.max(3, px / 6); g.strokeStyle = '#0b0e1b'; g.strokeText(t, x, y); g.fillStyle = c; g.fillText(t, x, y); };
  const kutu = (x, y, bw, bh, r = 12, c = 'rgba(11,14,27,.78)') => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, bw, bh, r); g.fill(); };
  const dunya = q => q.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (w / 2 - cam.x * cam.s), dpr * (h / 2 - cam.y * cam.s));
  function ciz(hudsuz) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#0b0e1b'; g.fillRect(0, 0, w, h);
    dunya(g); g.imageSmoothingEnabled = true; g.drawImage(zemin, A[0], A[1], AW, AH);
    (Sx.koni || []).forEach(([x, y]) => koni(g, x, y));
    // araba
    g.save(); g.translate(car.x, car.y); g.rotate(car.th); driftArabaCiz(g, { c: durum.renk }, sk, car.st / .5, durum.fren);
    if (durum.vites === 'R') { g.fillStyle = '#f4f8ff'; [-1, 1].forEach(yan => { g.beginPath(); g.roundRect(sk.x0 + .02, yan * sk.hw * .3 - .11, .11, .22, .03); g.fill(); }); }
    g.restore();
    // karanlık: küçük tuvalde lacivert örtü, ışıkların olduğu yerler silinir
    if (!SADE) {
      kq.setTransform(1, 0, 0, 1, 0, 0); kq.globalCompositeOperation = 'source-over'; kq.clearRect(0, 0, kw, kh); kq.fillStyle = `rgba(5,8,22,${Sx.kar})`; kq.fillRect(0, 0, kw, kh);
      kq.globalCompositeOperation = 'destination-out'; kq.setTransform(cam.s / KO, 0, 0, cam.s / KO, (w / 2 - cam.x * cam.s) / KO, (h / 2 - cam.y * cam.s) / KO);
      kq.drawImage(delik, A[0], A[1], AW, AH);
      kq.translate(car.x, car.y); kq.rotate(car.th);
      { const gr = kq.createRadialGradient(0, 0, 0, 0, 0, 3.4); gr.addColorStop(0, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); kq.fillStyle = gr; kq.fillRect(-3.4, -3.4, 6.8, 6.8); }
      { const gr = kq.createRadialGradient(sk.x1, 0, 0, sk.x1, 0, 9); gr.addColorStop(0, 'rgba(0,0,0,.9)'); gr.addColorStop(.55, 'rgba(0,0,0,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); kq.fillStyle = gr; kq.beginPath(); kq.moveTo(sk.x1 - .3, 0); kq.arc(sk.x1 - .3, 0, 9, -.5, .5); kq.closePath(); kq.fill(); }
      if (durum.vites === 'R') { const gr = kq.createRadialGradient(sk.x0, 0, 0, sk.x0, 0, 5.5); gr.addColorStop(0, 'rgba(0,0,0,.7)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); kq.fillStyle = gr; kq.beginPath(); kq.moveTo(sk.x0 + .3, 0); kq.arc(sk.x0 + .3, 0, 5.5, PI - .8, PI + .8); kq.closePath(); kq.fill(); }
      kq.globalCompositeOperation = 'source-over';
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.drawImage(kar, 0, 0, kw * KO, kh * KO);
    }
    // karanlığın üstünde parlayanlar
    dunya(g); Sx.parlak(g);
    g.save(); g.translate(car.x, car.y); g.rotate(car.th);
    g.fillStyle = 'rgba(255,244,200,.06)'; g.beginPath(); g.moveTo(sk.x1 - .3, 0); g.arc(sk.x1 - .3, 0, 8, -.42, .42); g.closePath(); g.fill();
    [-1, 1].forEach(yan => { hale(g, HALE.sicak, sk.x1 - .02, yan * sk.hw * .62, .8, .7); cember(g, '#fffbe6', sk.x1 - .08, yan * sk.hw * .62, .1); });
    if (durum.fren) [-1, 1].forEach(yan => { hale(g, HALE.kirmizi, sk.x0 + .05, yan * sk.hw * .6, .7, .6); cember(g, '#ff8a76', sk.x0 + .08, yan * sk.hw * .6, .09); });
    if (durum.vites === 'R') [-1, 1].forEach(yan => { hale(g, HALE.beyaz, sk.x0, yan * sk.hw * .3, .9, .6); cember(g, '#ffffff', sk.x0 + .07, yan * sk.hw * .3, .08); });
    g.restore();
    if (MOD !== 'kart') hedef();
    if (MOD === 'surus' || MOD === 'temas') { kilavuz(car.st, -1); sensor(durum.sens); } if (MOD === 'ileri') kilavuz(car.st, 1);
    if (hudsuz) return;
    // kenar karartması
    g.setTransform(dpr, 0, 0, dpr, 0, 0); const vg = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .45, w / 2, h / 2, Math.max(w, h) * .75); vg.addColorStop(0, 'rgba(6,8,20,0)'); vg.addColorStop(1, 'rgba(6,8,20,.5)'); g.fillStyle = vg; g.fillRect(0, 0, w, h);
    if (MOD === 'temas') temasEfekt();
    gosterge();
  }
  function gosterge() {
    const kucuk = w < 620, r = rakip, tp = durum.toplam, bw = kucuk ? 176 : 212;
    kutu(12, 12, bw, 62); yaz(`PARK ${NO}/3 · ${Sx.ad}`, 24, 32, 11, '#9aa3c2', 'left', 800); yaz(`${r.name.split(' ').pop()}: ${r.puan}`, bw, 32, 11, '#ff9a8a', 'right', 800);
    yaz(fmt(tp), 24, 62, 28, '#fff'); const sw = (bw - 24 - 6) / 3;
    for (let i = 0; i < 3; i++) { g.fillStyle = '#39405e'; g.fillRect(24 + i * (sw + 3), 68, sw, 3); const p = durum.onceki[i]; if (p !== undefined) { g.fillStyle = p >= 85 ? '#6fdc7a' : p >= 50 ? '#ffc629' : '#ff8a7a'; g.fillRect(24 + i * (sw + 3), 68, sw * p / 100, 3); } }
    yaz('puan', 24 + g.measureText(fmt(tp)).width + 8, 62, 11, '#9aa3c2', 'left', 800);
    const sn = Math.floor(durum.sure); kutu(w / 2 - 56, 12, 112, 46); yaz(Math.floor(sn / 60) + ':' + String(sn % 60).padStart(2, '0'), w / 2, 46, 28, '#fff', 'center'); g.fillStyle = '#39405e'; g.fillRect(w / 2 - 44, 52, 88, 3); g.fillStyle = '#6fdc7a'; g.fillRect(w / 2 - 44, 52, 88 * Math.max(0, 1 - durum.sure / 45), 3);
    kutu(w / 2 + 64, 12, 84, 46); yaz('TEMAS', w / 2 + 76, 30, 10, '#9aa3c2', 'left', 800); yaz(String(durum.temas), w / 2 + 76, 51, 20, durum.temas ? '#ff8a7a' : '#fff');
    // direksiyon ve vites
    const dr = dokun ? 24 : 30, dx = dokun ? 108 : 58, dy = dokun ? h - 18 - 84 - 16 - dr : h - 58, aci = car.st / DMAX * PI * .75;
    g.save(); g.translate(dx, dy); g.rotate(aci); g.lineCap = 'round';
    [['#0b0e1b', 10], ['#e8ecf8', 5.5]].forEach(([c, lw]) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.arc(0, 0, dr, 0, 7); g.moveTo(-dr, 0); g.lineTo(dr, 0); g.moveTo(0, 0); g.lineTo(0, dr); g.stroke(); });
    cember(g, '#e8ecf8', 0, 0, dr * .3); cember(g, '#0b0e1b', 0, 0, dr * .14); g.strokeStyle = '#ffc629'; g.lineWidth = 5.5; g.beginPath(); g.arc(0, 0, dr, -PI / 2 - .2, -PI / 2 + .2); g.stroke(); g.restore();
    yaz(durum.vites, dx + dr + 14, dy + 11, 30, durum.vites === 'R' ? '#ffb07a' : durum.vites === 'P' ? '#6fdc7a' : '#fff');
    // park asistanı: araba park yerinin içindeyken ortalama ve açı
    if (durum.olcu && MOD !== 'kart') { const ox = dokun ? w / 2 - 39 : w / 2, ax = ox - 84, ay = dokun ? h - 18 - 50 - 8 - 42 : h - 18 - 42 - 22, c1 = durum.olcu.orta <= 8 ? '#6fdc7a' : durum.olcu.orta <= 20 ? '#ffd24a' : '#ff8a7a', c2 = durum.olcu.aci <= 2 ? '#6fdc7a' : durum.olcu.aci <= 5 ? '#ffd24a' : '#ff8a7a';
      kutu(ax, ay, 168, 42); yaz('ORTA', ax + 14, ay + 16, 10, '#9aa3c2', 'left', 800); yaz(durum.olcu.orta + ' cm', ax + 14, ay + 35, 18, c1); yaz('AÇI', ax + 100, ay + 16, 10, '#9aa3c2', 'left', 800); yaz(durum.olcu.aci + '°', ax + 100, ay + 35, 18, c2);
      if (!dokun) yaz(`Enter: park et  (şimdi ${durum.olcu.puan} puan)`, ox, ay + 62, 13, '#6fdc7a', 'center', 800); }
    if (MOD === 'giris') girisKart(); if (MOD === 'kart') puanKart();
  }
  // temas anı: kırmızı kenar parlaması, değme noktasında yıldız, yükselen ceza yazısı
  function temasEfekt() {
    const kx = car.x + Math.cos(car.th) * sk.x0 - Math.sin(car.th) * sk.hw, ky = car.y + Math.sin(car.th) * sk.x0 + Math.cos(car.th) * sk.hw, px = w / 2 + (kx - cam.x) * cam.s, py = h / 2 + (ky - cam.y) * cam.s;
    const vg = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .3, w / 2, h / 2, Math.max(w, h) * .62); vg.addColorStop(0, 'rgba(255,60,40,0)'); vg.addColorStop(1, 'rgba(255,60,40,.3)'); g.fillStyle = vg; g.fillRect(0, 0, w, h);
    g.save(); g.translate(px, py); g.rotate(.3); g.fillStyle = '#fff3c4'; g.strokeStyle = '#0b0e1b'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * PI / 8, r = i % 2 ? 6 : 17; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); g.restore();
    yaz('TEMAS  -8', px, py - 26, 22, '#ff8a7a', 'center');
  }
  function girisKart() {
    g.fillStyle = 'rgba(6,8,20,.5)'; g.fillRect(0, 0, w, h); const kw2 = Math.min(440, w - 40), kx = w / 2 - kw2 / 2, ky = h / 2 - 78;
    kutu(kx, ky, kw2, 156, 16, 'rgba(11,14,27,.9)'); g.fillStyle = '#ffc629'; g.beginPath(); g.roundRect(kx + 20, ky + 18, 54, 24, 8); g.fill(); g.font = '900 14px "Segoe UI", Arial'; g.textAlign = 'center'; g.fillStyle = '#1d2440'; g.fillText(`${NO} / 3`, kx + 47, ky + 35);
    yaz(Sx.ad, kx + 86, ky + 36, 13, '#9aa3c2', 'left', 800); yaz(Sx.baslik, kx + 20, ky + 86, 36, '#fff'); yaz(Sx.alt, kx + 20, ky + 114, 15, '#dfe5f7', 'left', 700);
    yaz(dokun ? 'Hazır olunca gaza bas.' : 'Yön tuşları: sür · Boşluk: fren · Enter: park et', kx + 20, ky + 138, 12, '#9aa3c2', 'left', 700);
  }
  function puanKart() {
    const kw2 = 300, kh2 = 236, kx = w - kw2 - (dokun ? 16 : 40), ky = Math.max(64, h / 2 - kh2 / 2), puan = 86, satir = [['Ortalama', '6 cm', 34, 40], ['Düzgünlük', '1°', 27, 30], ['Süre', '18,2 sn', 15, 20], ['Çizgi', 'içinde', 10, 10]];
    kutu(kx, ky, kw2, kh2, 16, 'rgba(11,14,27,.9)'); yaz(`PARK ${NO}/3 · ${Sx.ad}`, kx + 18, ky + 26, 11, '#9aa3c2', 'left', 800);
    yaz(String(puan), kx + 18, ky + 76, 50, '#6fdc7a'); yaz('USTA İŞİ', kx + 96, ky + 60, 20, '#6fdc7a'); yaz('100 üzerinden', kx + 96, ky + 78, 11, '#9aa3c2', 'left', 800);
    satir.forEach(([ad, deger, p, max], i) => { const y = ky + 106 + i * 24; yaz(ad, kx + 18, y, 13, '#dfe5f7', 'left', 700); yaz(deger, kx + 150, y, 13, '#fff', 'right', 800); g.fillStyle = '#39405e'; g.fillRect(kx + 162, y - 9, 80, 6); g.fillStyle = p / max >= .85 ? '#6fdc7a' : p / max >= .5 ? '#ffc629' : '#ff8a7a'; g.fillRect(kx + 162, y - 9, 80 * p / max, 6); yaz(`${p}/${max}`, kx + kw2 - 16, y, 12, '#9aa3c2', 'right', 800); });
    const y = ky + 106 + 4 * 24; yaz('Temas', kx + 18, y, 13, '#ff8a7a', 'left', 700); yaz('1 kez', kx + 150, y, 13, '#ff8a7a', 'right', 800); yaz('-8', kx + kw2 - 16, y, 13, '#ff8a7a', 'right', 900);
    yaz(dokun ? 'Devam için dokun' : 'Devam için bir tuşa bas', kx + kw2 / 2, ky + kh2 - 12, 11, '#9aa3c2', 'center', 700);
  }

  if (MOD === 'park' || MOD === 'kart') el.querySelector('.prk-park').classList.toggle('hazir', MOD === 'park');
  if (MOD === 'kart') el.querySelectorAll('.prk-sol, .prk-sag').forEach(e => { e.style.display = 'none'; }); // puan kartında tuşlar gizli; giriş kartında açık (gaza basınca başlar)
  if (MOD === 'surus') { el.querySelector('.prk-geri').classList.add('on'); el.querySelector('[data-k="sol"]').classList.add('on'); }
  if (MOD === 'temas') { car.x += .32; car.y -= .1; }
  // renk örnekleri: göstergesiz karede dünya noktalarının ortalama rengi ve bağıl parlaklığı
  const ornek = {}; if (Sx.ornek) { ciz(true); const ham = cv.getContext('2d'), lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
    Object.entries(Sx.ornek).forEach(([ad, [x, y, n]]) => { const px = Math.round(dpr * (w / 2 + (x - cam.x) * cam.s)), py = Math.round(dpr * (h / 2 + (y - cam.y) * cam.s)), k = n || 2, d = ham.getImageData(px - k, py - k, 2 * k + 1, 2 * k + 1).data, c = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) { c[0] += d[i]; c[1] += d[i + 1]; c[2] += d[i + 2]; } const m = c.map(v => Math.round(v / (d.length / 4))); ornek[ad] = { rgb: m, L: +lum(m).toFixed(4), ekranda: [Math.round(px / dpr), Math.round(py / dpr)] }; }); }
  ciz(); say.on = true; ciz(); say.on = false;
  const cagri = say.n, ciziCagri = ['fill', 'stroke', 'fillRect', 'strokeRect', 'drawImage', 'fillText', 'strokeText'].reduce((a, k) => a + (cagri[k] || 0), 0), kareMs = 0;
  await T.tuval(cv, CIKIS);
  const dug = [...el.querySelectorAll('button')].map(bt => { const r = bt.getBoundingClientRect(); return [bt.dataset.k || bt.className, Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; });
  T.bitir({ w, h, dpr, dokun, s0: +s0.toFixed(2), sMax: +sMax.toFixed(2), kamera: { x: +cam.x.toFixed(2), y: +cam.y.toFixed(2), s: +cam.s.toFixed(2), GL: Math.round(GL), GR: Math.round(GR), arabaEkranX: [Math.round(w / 2 + (cam.k.x - cam.k.rx - cam.x) * cam.s), Math.round(w / 2 + (cam.k.x + cam.k.rx - cam.x) * cam.s)], arabaEkranY: [Math.round(h / 2 + (cam.k.y - cam.k.ry - cam.y) * cam.s), Math.round(h / 2 + (cam.k.y + cam.k.ry - cam.y) * cam.s)], parkEkranX: Math.round(w / 2 + (b.x - cam.x) * cam.s) }, onbellek: { cs: +cs.toFixed(1), en: zemin.width, boy: zemin.height, MP: +(zemin.width * zemin.height / 1e6).toFixed(2) }, karanlik: [kw, kh], ornek, ciziCagri, cagri, arabaPx: [Math.round((sk.x1 - sk.x0) * cam.s), Math.round(sk.hw * 2 * cam.s)], car: { x: +car.x.toFixed(2), y: +car.y.toFixed(2), th: +car.th.toFixed(3) }, dug });
})();
