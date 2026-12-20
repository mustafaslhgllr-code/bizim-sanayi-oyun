'use strict';
// Sokak kedisi: 5. seviyeden 5 dakika sonra dükkânın kapısında belirir, titrer, miyavlar.
// Sahiplenilirse bahşiş oranı %15 artar ve üstteki bahşiş göstergesi açılır.
const KEDI_BONUS = .15, KEDI_SURE = 60; // 5. seviyeden 1 dakika sonra Dobi kapıda
const kediS = () => S.kedi || (S.kedi = { d: 'yok', t: 0 });
const kedi = { x: 0, y: 0, miyT: 2, agiz: 0, yerT: 0 };

/* ---------- Ses ---------- */
function kediMiyav() { // uzun, titrek, yalvarır gibi çaresiz bir miyav
  const [a, b] = toIso(); floats.push({ x: a + rnd(-8, 8), y: b, t: pick(['Miyaaav…', 'Mii… mii…', 'Miyaaaav!', 'Miyav… miyav…', 'Mıyaaaavv…']), c: '#ffe9c9', life: 1.7, s: 13 }); kedi.agiz = .9;
  if (quiet()) return;
  const t = ac.currentTime, k = rnd(.95, 1.08), L = rnd(.95, 1.3), o = ac.createOscillator(), f = ac.createBiquadFilter(), f2 = ac.createBiquadFilter(), g = ac.createGain(), v = ac.createOscillator(), vd = ac.createGain();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(560 * k, t); o.frequency.linearRampToValueAtTime(940 * k, t + L * .22); o.frequency.linearRampToValueAtTime(860 * k, t + L * .5); o.frequency.exponentialRampToValueAtTime(380 * k, t + L);
  v.frequency.value = 6.5; vd.gain.value = 22; v.connect(vd).connect(o.frequency); // titreyen ses
  f.type = 'bandpass'; f.Q.value = 3.5; f.frequency.setValueAtTime(1100, t); f.frequency.linearRampToValueAtTime(2400, t + L * .22); f.frequency.linearRampToValueAtTime(1500, t + L * .6); f.frequency.linearRampToValueAtTime(700, t + L);
  f2.type = 'lowpass'; f2.frequency.value = 3800;
  g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(.15, t + .09); g.gain.linearRampToValueAtTime(.12, t + L * .45); g.gain.linearRampToValueAtTime(.06, t + L * .8); g.gain.linearRampToValueAtTime(.001, t + L);
  o.connect(f).connect(f2).connect(g).connect(ac.destination); o.start(t); v.start(t); o.stop(t + L + .02); v.stop(t + L + .02);
}const toIso = () => iso(kedi.x, kedi.y, .75);

/* ---------- Yer ---------- */
// Sokaktan gelen kedi Dobi'dir: sahiplenilene kadar dükkânda Dobi yoktur.
function kediTick(dt) {
  const k = kediS(), n = gridSize();
  if (k.d === 'yok') { if (S.lvl >= 5 && (k.t += dt) >= KEDI_SURE) { k.d = 'geldi'; save(); } return; }
  if (k.d !== 'geldi') return; kedi.agiz = Math.max(0, kedi.agiz - dt);
  kedi.x = n + .5; kedi.y = n + .5; // iki kaldırımın birleştiği köşe
  sinemaTick(dt);
  if ((kedi.miyT -= dt) <= 0) { kedi.miyT = rnd(1.8, 3); kediMiyav(); if (Math.random() < .45) setTimeout(() => { if (kediS().d === 'geldi') kediMiyav(); }, rnd(700, 1000)); } // bazen üst üste, yalvarır gibi
}
const kediHit = (px, py) => { if (kediS().d !== 'geldi') return false; const [a, b] = toScreen(kedi.x, kedi.y, .3); return Math.hypot(px - a, py - b) < 22 * Math.max(1, cam.z); };
function kediTikla() { kediPanel(); }
/* ---------- Geliş sahnesi: kamera kediye yaklaşır, birkaç saniye titreyişini izleriz, sonra hikâye açılır ---------- */
let sinema = null, sinemaGoruldu = false, kameraGeri = null;
const kediSinema = () => !!sinema;
const yumusak = k => k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
function sinemaTick(dt) {
  if (!sinema) {
    if (sinemaGoruldu || !$('modal').hidden || mg || race || ghost || editMode || place !== 'garage' || pending.length) return;
    const [a, b] = iso(kedi.x, kedi.y, .5); sinemaGoruldu = true;
    sinema = { t: 0, from: { x: cam.x, y: cam.y, z: cam.z }, to: { x: a, y: b, z: 2.1 } }; kameraGeri = sinema.from;
    document.body.classList.add('sinema'); kedi.miyT = 1.4; return;
  }
  sinema.t += dt; const k = yumusak(Math.min(1, sinema.t / 1.4)), { from: f, to } = sinema;
  cam.x = f.x + (to.x - f.x) * k; cam.y = f.y + (to.y - f.y) * k; cam.z = f.z + (to.z - f.z) * k;
  if (sinema.t > 5.6) { sinema = null; document.body.classList.remove('sinema'); kediPanel(); }
}
function kameraDonus(hedef) { // sahiplenince kamera yavaşça eski yerine döner
  const f = { x: cam.x, y: cam.y, z: cam.z }, t0 = performance.now(); kameraGeri = null;
  const adim = () => { const k = yumusak(Math.min(1, (performance.now() - t0) / 1200)); cam.x = f.x + (hedef.x - f.x) * k; cam.y = f.y + (hedef.y - f.y) * k; cam.z = f.z + (hedef.z - f.z) * k; if (k < 1) requestAnimationFrame(adim); }; adim();
}
/* ---------- Pencere ---------- */
function kediPanel() {
  openPanel('Kapıda bir kedi var', `<div class="kd"><div class="kd-sahne"><canvas id="kedicv"></canvas></div><div class="kd-yazi">
    <p class="kd-giris">Tüyleri dağılmış, minicik bir kedi… Belli ki evinden kaçmış.</p>
    <p>Sokakta bir köpek peşine takılmış, kaçarken az kalsın bir arabanın altında kalıyormuş. Son anda kendini senin dükkânına atmış, şimdi kapında titriyor.</p>
    <p>Ona bir yuva verirsen belki o da sana şans getirir.</p>
    <div class="kd-bonus"><span class="kd-ik">🐾</span><div><b>+%${KEDI_BONUS * 100} bahşiş</b><small>Müşteriler onu görünce daha cömert olur</small></div></div>
    <button class="go kd-btn" data-act="kediAl">Sahiplen</button></div></div>`, 'kedi zorla'); // çarpı yok: sahiplenmeden kapanmaz
  kediSahneAc(0);
}
function kediSahneAc(mod) { // pencerenin solundaki küçük canlı sahne
  const c = $('kedicv'), g = c.getContext('2d'), W = 520, H = 460; c.width = W; c.height = H;
  const ciz = () => { if (!c.isConnected) return; g.setTransform(W / 260, 0, 0, H / 230, 0, 0); kediSahne(g, performance.now() / 1000, mod); requestAnimationFrame(ciz); }; ciz();
}
const kkHash = i => { const v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v); };
function kalp(g, x, y, r, c) { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + r * .9); g.bezierCurveTo(x - r * 1.5, y - r * .2, x - r * .7, y - r * 1.3, x, y - r * .45); g.bezierCurveTo(x + r * .7, y - r * 1.3, x + r * 1.5, y - r * .2, x, y + r * .9); g.fill(); }
function kediSahne(g, t, mod) {
  if (!mod) { // akşam, yağmur, dükkânın kepenk önü
    let gr = g.createLinearGradient(0, 0, 0, 150); gr.addColorStop(0, '#232a4d'); gr.addColorStop(1, '#363f6b'); g.fillStyle = gr; g.fillRect(0, 0, 260, 150);
    g.fillStyle = '#4f5776'; g.fillRect(48, 16, 164, 134); // kepenk
    for (let y = 20; y < 138; y += 7) { g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(48, y, 164, 3); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(48, y + 3, 164, 1.5); }
    g.fillStyle = '#ffcf7a'; g.fillRect(50, 139, 160, 11); // kepengin altından sızan sıcak ışık
    gr = g.createRadialGradient(130, 150, 4, 130, 150, 120); gr.addColorStop(0, 'rgba(255,200,110,.55)'); gr.addColorStop(1, 'rgba(255,200,110,0)'); g.fillStyle = gr; g.fillRect(0, 60, 260, 170);
    g.strokeStyle = '#151a30'; g.lineWidth = 4; g.strokeRect(48, 16, 164, 134);
    gr = g.createLinearGradient(0, 150, 0, 230); gr.addColorStop(0, '#6a7191'); gr.addColorStop(1, '#474e6c'); g.fillStyle = gr; g.fillRect(0, 150, 260, 80); // kaldırım
    g.strokeStyle = 'rgba(20,24,46,.35)'; g.lineWidth = 1.2; [166, 188, 214].forEach(y => { g.beginPath(); g.moveTo(0, y); g.lineTo(260, y); g.stroke(); });
    for (let x = -160; x <= 420; x += 44) { g.beginPath(); g.moveTo(130 + (x - 130) * .45, 150); g.lineTo(x, 230); g.stroke(); }
    gr = g.createRadialGradient(130, 152, 2, 130, 160, 90); gr.addColorStop(0, 'rgba(255,205,120,.45)'); gr.addColorStop(1, 'rgba(255,205,120,0)'); g.fillStyle = gr; g.fillRect(0, 150, 260, 80);
    g.fillStyle = 'rgba(150,180,230,.3)'; g.beginPath(); g.ellipse(196, 212, 38, 7, 0, 0, 7); g.fill(); // su birikintisi
    g.strokeStyle = 'rgba(210,225,255,.5)'; g.lineWidth = 1; for (let i = 0; i < 2; i++) { const k = (t * .8 + i * .5) % 1; g.globalAlpha = 1 - k; g.beginPath(); g.ellipse(186 + i * 20, 212, 4 + k * 14, 1 + k * 3, 0, 0, 7); g.stroke(); } g.globalAlpha = 1;
    g.save(); g.translate(118, 212); g.scale(5, 5); drawKorkak(g, t, kedi.agiz > 0); g.restore();
    g.strokeStyle = 'rgba(190,210,255,.45)'; g.lineWidth = 1.3; g.lineCap = 'round'; // yağmur
    for (let i = 0; i < 46; i++) { const x = (kkHash(i) * 300 + t * 40) % 300 - 20, y = (kkHash(i + 50) * 260 + t * 330) % 260 - 20; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y + 11); g.stroke(); }
    gr = g.createRadialGradient(130, 115, 90, 130, 115, 190); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(5,8,20,.5)'); g.fillStyle = gr; g.fillRect(0, 0, 260, 230);
    return;
  }
  // dükkânın içi: sıcak ışık, minder, kalpler
  let gr = g.createLinearGradient(0, 0, 0, 150); gr.addColorStop(0, '#ffe3a6'); gr.addColorStop(1, '#f3b765'); g.fillStyle = gr; g.fillRect(0, 0, 260, 150);
  g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(28, 26, 70, 50); g.strokeStyle = '#b97c3a'; g.lineWidth = 3; g.strokeRect(28, 26, 70, 50); g.beginPath(); g.moveTo(63, 26); g.lineTo(63, 76); g.moveTo(28, 51); g.lineTo(98, 51); g.stroke(); // pencere
  g.fillStyle = '#9a6331'; g.fillRect(160, 60, 80, 6); g.fillStyle = '#c94b3d'; g.fillRect(168, 44, 16, 16); g.fillStyle = '#3c7fc4'; g.fillRect(190, 48, 12, 12); g.fillStyle = '#6a7191'; g.fillRect(208, 40, 22, 20); // raf
  gr = g.createLinearGradient(0, 150, 0, 230); gr.addColorStop(0, '#d9cdb8'); gr.addColorStop(1, '#bfb29a'); g.fillStyle = gr; g.fillRect(0, 150, 260, 80);
  g.strokeStyle = 'rgba(120,100,70,.25)'; g.lineWidth = 1; [172, 198].forEach(y => { g.beginPath(); g.moveTo(0, y); g.lineTo(260, y); g.stroke(); });
  gr = g.createRadialGradient(130, 120, 10, 130, 140, 130); gr.addColorStop(0, 'rgba(255,240,200,.6)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, 260, 230);
  g.fillStyle = 'rgba(80,40,20,.25)'; g.beginPath(); g.ellipse(130, 212, 62, 12, 0, 0, 7); g.fill();
  g.fillStyle = '#a8352a'; g.beginPath(); g.ellipse(130, 206, 60, 17, 0, 0, 7); g.fill(); g.fillStyle = '#d14f40'; g.beginPath(); g.ellipse(130, 201, 56, 14, 0, 0, 7); g.fill(); // minder
  g.save(); g.translate(130, 206); g.scale(3.6, 3.6); drawDobiAt(g, 'sit', t, Math.sin(t * 1.3) > .2); g.restore();
  for (let i = 0; i < 5; i++) { const k = (t * .35 + i / 5) % 1, x = 130 + Math.sin(i * 2.1 + t) * 50 + (i - 2) * 18; g.globalAlpha = Math.sin(k * Math.PI) * .9; kalp(g, x, 150 - k * 130, 6 + i % 2 * 2, i % 2 ? '#ff7a9a' : '#ff5577'); } g.globalAlpha = 1;
}
const KEDI_ACT = {
  kediAl: () => {
    const k = kediS(); if (k.d !== 'geldi') return; k.d = 'sahip'; S.dobiGift = true; if (kameraGeri) kameraDonus(kameraGeri); dobi.x = kedi.x; dobi.y = gridSize() - .5; dobi.on = 0; settle(); sit(3); save(); closePanel(); sfx('level'); hud(); purr(2);
    openPanel('Artık senin kedin: Dobi!', `<div class="kd"><div class="kd-sahne"><canvas id="kedicv"></canvas></div><div class="kd-yazi">
      <p class="kd-giris">Adını Dobi koyduk.</p>
      <p>Önce çekine çekine içeri girdi, biraz etrafı kokladı, sonra bir köşeye kıvrılıp mırlamaya başladı. Artık bu dükkân onun da evi. Dokunursan göbeğini sevdirir.</p>
      <div class="kd-bonus"><span class="kd-ik">✓</span><div><b>Bahşiş +%${KEDI_BONUS * 100}</b><small>Bahşiş göstergesi artık üstte</small></div></div>
      <button class="go kd-btn" data-act="close">Hoş geldin Dobi</button></div></div>`, 'kedi');
    kediSahneAc(1);
  },
};
/* ---------- Çizim ---------- */
const KK = { c: FUR.w, k: FUR.l, a: '#ffffff', g: FUR.g, d: FUR.d }; // Dobi'nin renkleri: beyaz gri
const kkHs = (i, s) => { const v = Math.sin(i * 91.7 + s * 47.3) * 43758.5; return v - Math.floor(v); };
function dagnik(g, x, y, rx, ry, c, n, tohum, sert) { // kabarmış, dağınık tüylü elips
  g.fillStyle = c; g.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, k = i % 2 ? 1 + sert * (.4 + kkHs(i, tohum)) : .9; g.lineTo(x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k); }
  g.closePath(); g.fill();
}
function drawKorkak(g, t, agiz) {
  const ti = Math.floor(t * 14), sx = Math.sin(t * 60) * .55; // tir tir titreme
  g.fillStyle = 'rgba(20,22,35,.25)'; g.beginPath(); g.ellipse(0, 0, 14, 4.5, 0, 0, 7); g.fill();
  g.save(); g.translate(sx, 0);
  // gövde: büzülmüş, alçak, tüyleri kabarık ve dağınık
  dagnik(g, 2, -7.5, 12, 7.5, KK.k, 15, ti % 3, .28); dagnik(g, 2, -8, 11, 6.8, KK.c, 15, 7 + ti % 3, .22);
  dagnik(g, 6, -12, 6.5, 3, KK.g, 11, 5 + ti % 2, .18); // sırttaki gri leke
  g.fillStyle = 'rgba(120,105,85,.22)'; [[5, -5, 1.5], [10, -7, 1.1]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); // kir lekeleri
  // ön patiler, sıkıca toplanmış
  g.fillStyle = KK.a; [-7, -3].forEach(x => { g.beginPath(); g.ellipse(x, -1.2, 2.4, 1.6, 0, 0, 7); g.fill(); });
  // kuyruk gövdeye dolanmış
  g.lineCap = 'round'; [[KK.d, 3.8], [KK.g, 2.6]].forEach(([s, w]) => { g.strokeStyle = s; g.lineWidth = w; g.beginPath(); g.moveTo(13, -3); g.bezierCurveTo(14, 1, 4, 1.5, -2, .4); g.stroke(); }); g.fillStyle = KK.c; g.beginPath(); g.arc(-2, .4, 1.5, 0, 7); g.fill();
  // göğüs
  dagnik(g, -6, -8, 5, 5.5, KK.a, 9, 3 + ti % 2, .25);
  // kafa: omuzlara gömülmüş
  const hx = -8, hy = -14.5 + Math.sin(t * 2) * .2;
  [-1, 1].forEach(s => { // geriye yatık kulaklar
    g.fillStyle = KK.d; g.beginPath(); g.moveTo(hx + s * 2.5, hy - 4.5); g.lineTo(hx + s * 10, hy - 4.2); g.lineTo(hx + s * 5.5, hy - 1); g.fill();
    g.fillStyle = '#d98a8a'; g.beginPath(); g.moveTo(hx + s * 3.6, hy - 3.8); g.lineTo(hx + s * 8.2, hy - 3.8); g.lineTo(hx + s * 5.4, hy - 1.8); g.fill();
  });
  dagnik(g, hx, hy, 7, 6, KK.k, 13, 11 + ti % 2, .2); dagnik(g, hx, hy - .3, 6.4, 5.5, KK.c, 13, 13 + ti % 2, .16);
  g.fillStyle = KK.g; g.beginPath(); g.moveTo(hx - 6.4, hy); g.bezierCurveTo(hx - 6.5, hy - 6.5, hx + 6.5, hy - 6.5, hx + 6.4, hy); g.quadraticCurveTo(hx + 3, hy - 2.6, hx, hy - 1.8); g.quadraticCurveTo(hx - 3, hy - 2.6, hx - 6.4, hy); g.fill(); // başın üstü gri
  g.fillStyle = KK.a; g.beginPath(); g.ellipse(hx, hy + 2.6, 3.4, 2.3, 0, 0, 7); g.fill();
  // kocaman, ürkek gözler: göz bebekleri büyümüş
  [-2.6, 2.6].forEach(dx => {
    g.fillStyle = '#e8a21c'; g.beginPath(); g.arc(hx + dx, hy - .6, 2.1, 0, 7); g.fill();
    g.fillStyle = '#111'; g.beginPath(); g.arc(hx + dx, hy - .5, 1.65, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(hx + dx - .6, hy - 1.3, .6, 0, 7); g.fill(); g.beginPath(); g.arc(hx + dx + .5, hy + .1, .25, 0, 7); g.fill();
    g.strokeStyle = KK.d; g.lineWidth = .7; g.beginPath(); g.moveTo(hx + dx - 1.8 * Math.sign(dx), hy - 3.2); g.lineTo(hx + dx + .9 * Math.sign(dx), hy - 3.9); g.stroke(); // endişeli kaş
  });
  g.fillStyle = '#ef8fa4'; g.beginPath(); g.moveTo(hx - .9, hy + 1.6); g.lineTo(hx + .9, hy + 1.6); g.lineTo(hx, hy + 2.6); g.fill();
  if (agiz) { g.fillStyle = '#5a1f28'; g.beginPath(); g.ellipse(hx, hy + 3.8, 1.1, .9, 0, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(70,76,90,.5)'; g.lineWidth = .35; [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([s, k]) => { g.beginPath(); g.moveTo(hx + s * 1.5, hy + 2.6); g.lineTo(hx + s * 7, hy + 3 + k); g.stroke(); });
  g.restore();
  // titreme çizgileri
  if (ti % 2) { g.strokeStyle = 'rgba(40,45,60,.55)'; g.lineWidth = .7; [[-17, -12], [17, -9]].forEach(([x, y]) => { const s = Math.sign(x); [0, 2.2].forEach(o => { g.beginPath(); g.arc(x + s * o, y, 3 + o, s > 0 ? -.6 : Math.PI - .6, s > 0 ? .6 : Math.PI + .6); g.stroke(); }); }); }
}
function kediCiz(list, g) {
  if (kediS().d === 'geldi') list.push({ x1: kedi.x - .1, y1: kedi.y - .1, x2: kedi.x + .1, y2: kedi.y + .1, f: () => { const [a, b] = iso(kedi.x, kedi.y); g.save(); g.translate(a, b); g.scale(.95, .95); drawKorkak(g, performance.now() / 1000, kedi.agiz > 0); g.restore(); } });
}