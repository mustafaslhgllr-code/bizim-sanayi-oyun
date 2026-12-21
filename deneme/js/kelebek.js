'use strict';
// Dobi'nin kelebek koleksiyonu: renkli kelebekler gelir, Dobi yakaladıkça birikir, yeterince birikince hediye hurda araba gelir.
// Sıra ve gelme ihtimali: turuncu %44, mavi %35, mor %15, kırmızı %5, altın %1 (altın parlar).
const KELEBEK = [
  { k: 'turuncu', ad: 'Turuncu', c: '#ff9a1f', p: 44, hedef: 60, nadir: 'Az nadir', dilim: [.15, .4] },
  { k: 'mavi', ad: 'Mavi', c: '#3f9dff', p: 35, hedef: 40, nadir: 'Nadir', dilim: [.35, .6] },
  { k: 'mor', ad: 'Mor', c: '#9b5cf0', p: 15, hedef: 20, nadir: 'Çok nadir', dilim: [.55, .8] },
  { k: 'kirmizi', ad: 'Kırmızı', c: '#e8343a', p: 5, hedef: 10, nadir: 'Efsane', dilim: [.75, .93] },
  { k: 'altin', ad: 'Altın', c: '#ffd23f', p: 1, hedef: 5, nadir: 'Efsanelerin efsanesi', dilim: [.9, 1] },
];
const KEL_YAKALA = .35; // her sıçrayışta yakalama ihtimali
const kelS = () => S.kelebek || (S.kelebek = { say: {}, top: {} });
function kelebekSec() { let r = Math.random() * 100; for (const b of KELEBEK) { if ((r -= b.p) < 0) return b; } return KELEBEK[0]; }
const kelBul = k => KELEBEK.find(b => b.k === k) || KELEBEK[0];

/* Kelebek sadece oyuncu oyunun başındayken gelir ve yakalanır: sekme açık ve önde, oyun seçili,
   son 3 dakikada dokunmuş ya da tıklamış olmalı. Oyun kapalıyken ya da arkadayken hiç yakalanmaz. */
let kelSon = Date.now();
['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart'].forEach(e => addEventListener(e, () => { kelSon = Date.now(); }, { passive: true }));
const oyunda = () => document.visibilityState === 'visible' && document.hasFocus() && Date.now() - kelSon < 180000;
// Dobi sıçradığında: belki yakalar
function kelebekSicra() { if (oyunda() && fly && fly.phase === 'chase' && !fly.yak && Math.random() < KEL_YAKALA) fly.yak = .4; }
function kelebekTick(dt) { // updateFly içinden: yakalanan kelebek Dobi'nin patilerine iner
  const f = fly; if (!f || !f.yak) return false;
  f.x += (dobi.x - f.x) * Math.min(1, dt * 10); f.y += (dobi.y - f.y) * Math.min(1, dt * 10); f.z += (.5 - f.z) * Math.min(1, dt * 8);
  if ((f.yak -= dt) > 0) return true;
  fly = null; flyT = rnd(120, 240); kelebekTopla(kelBul(f.k)); return true;
}
function kelebekTopla(b) {
  const s = kelS(); s.say[b.k] = (s.say[b.k] || 0) + 1; s.top[b.k] = (s.top[b.k] || 0) + 1; kavanozParla();
  const [a, y] = iso(dobi.x, dobi.y, 1.2); floats.push({ x: a, y, t: `Yakaladı! ${b.ad} kelebek 🦋`, c: b.k === 'altin' ? '#ffe680' : '#fff', life: 2.2 });
  sfx(b.k === 'altin' || b.k === 'kirmizi' ? 'perfect' : 'coin'); hearts(); purr(2); sit(4);
  if (s.say[b.k] >= b.hedef) { s.say[b.k] -= b.hedef; kelebekHediye(b); }
  else toast(`${b.ad} kelebek: ${s.say[b.k]} / ${b.hedef}`);
  save();
}
function kelebekHediye(b) { // hediye hurda: nadirliğe göre fiyat dilimindeki bir model
  const L = Object.entries(MODELS).filter(([, m]) => !m.token && !m.gem).sort(([, x], [, y]) => (x.worth || x.price) - (y.worth || y.price));
  const i0 = Math.floor(b.dilim[0] * (L.length - 1)), i1 = Math.max(i0, Math.ceil(b.dilim[1] * (L.length - 1))), m = L[Math.floor(rnd(i0, i1 + .999))][0];
  const car = newCar(0, m, pick(COLORS)); car.year = Math.round(rnd(...YEARS[m])); car.km = Math.round(rnd(150, 400)) * 1000; rollParts(car, rnd(14, 34)); car.wreck = true;
  addUsed(car, 0);
  pending.push(() => openPanel('Dobi\'den hediye!', `<div class="big kel-hediye"><p class="kel-nadir" style="--k:${b.c}">${b.nadir} hurda</p>${carCanvas(car)}
    <p><b>${b.hedef} ${b.ad.toLocaleLowerCase('tr-TR')} kelebek</b> biriktirdin. Dobi sana bir hurda <b>${MODELS[m].name}</b> getirdi!</p><p>Atölyede ayağa kaldır, ister sür ister sat.</p>
    <button class="go" data-act="kelAtolye" data-id="${car.id}">Atölyeye götür</button> <button data-act="close">Sonra</button></div>`, 'small'));
}

/* ---------- Koleksiyon penceresi ---------- */
function kelebekPanel() {
  const s = kelS();
  openPanel('Kelebek koleksiyonu', `<p class="tip">Dobi dükkâna giren kelebekleri kovalar. Yakaladıkları burada birikir, yeterince birikince sana hediye hurda araba getirir.</p><div class="kel-liste">${KELEBEK.map(b => { const n = s.say[b.k] || 0; return `<div class="kel-sat${b.k === 'altin' ? ' altin' : ''}"><canvas data-kel="${b.k}"></canvas><div><b>${b.ad} kelebek</b><div class="pbar"><i style="width:${n / b.hedef * 100}%;background:${b.c}"></i></div><small>${n} / ${b.hedef} → <b>${b.nadir} hurda araba</b> · şimdiye kadar ${s.top[b.k] || 0}</small></div></div>`; }).join('')}</div>`);
  const t0 = performance.now(), cs = [...document.querySelectorAll('#pbody canvas[data-kel]')];
  const ciz = () => { if (!cs.length || !cs[0].isConnected) return; const t = (performance.now() - t0) / 1000; cs.forEach(c => { const g = c.getContext('2d'); c.width = 120; c.height = 120; g.translate(60, 62); g.scale(4, 4); kelCiz(g, kelBul(c.dataset.kel), t); }); requestAnimationFrame(ciz); }; ciz();
}
function kelCiz(g, b, t) { // altın kelebek parlar
  if (b.k === 'altin') {
    const r = 15 + Math.sin(t * 4) * 2, gr = g.createRadialGradient(0, 0, 1, 0, 0, r); gr.addColorStop(0, 'rgba(255,236,140,.85)'); gr.addColorStop(1, 'rgba(255,220,80,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
    g.fillStyle = '#fff8d0'; for (let i = 0; i < 4; i++) { const a = t * 1.7 + i * 1.57, d = 10 + Math.sin(t * 3 + i) * 2, s = .6 + Math.abs(Math.sin(t * 5 + i)) * .9; g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d); g.rotate(.785); g.fillRect(-s / 2, -s * 1.6, s, s * 3.2); g.fillRect(-s * 1.6, -s / 2, s * 3.2, s); g.restore(); }
  }
  drawFlyAt(g, b.c, t);
}
const KEL_ACT = { kelebek: () => showPanel(kelebekPanel), kelAtolye: d => showPanel(workshopPanel, +d.id) };

// Sağdaki küçük düğme: Dobi sahiplenilince görünür
setInterval(() => {
  const b = $('kelchip'); if (!b) return; b.hidden = !kediSahip() || place !== 'garage';
  if (b.hidden) return; const s = kelS(); $('keltop').textContent = KELEBEK.reduce((n, x) => n + (s.top[x.k] || 0), 0);
  const h = $('hurdachip'), r = (h && !h.hidden ? h : $('mapchip')).getBoundingClientRect(); b.style.top = r.bottom + 8 + 'px';
}, 250);
// Kelebek yakalanınca kavanoz parlar, üstünde +1 ve ışıltılar çıkıp kaybolur
function kavanozParla() {
  const k = $('kelchip'); if (!k || k.hidden) return; k.classList.remove('parla'); void k.offsetWidth; k.classList.add('parla');
  k.querySelectorAll('.kel-arti, .kel-par').forEach(e => e.remove());
  k.insertAdjacentHTML('beforeend', '<span class="kel-arti">+1 🦋</span><i class="kel-par" style="left:12px;top:20px"></i><i class="kel-par" style="left:70px;top:36px;animation-delay:.2s"></i><i class="kel-par" style="left:22px;top:58px;animation-delay:.35s"></i>');
  setTimeout(() => { k.classList.remove('parla'); k.querySelectorAll('.kel-arti, .kel-par').forEach(e => e.remove()); }, 2000);
}
