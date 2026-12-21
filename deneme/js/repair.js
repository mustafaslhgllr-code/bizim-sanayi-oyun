'use strict';
// Atölye: parça parça tamir, hurdalık ve elle yapılan tamir oyunları.

/* ---------- Kurallar ---------- */
const partBase = (c, k) => basePrice(c.m) * PARTS[k].w;
const fixCap = k => PARTS[k].fix.cap || 85;
function opCost(c, k, op) {
  const v = c.parts[k];
  const cost = partBase(c, k) * (op === 'fix' ? .0017 * Math.max(0, fixCap(k) - v) : .0027 * (100 - v) + .012);
  return cost < 100 ? Math.max(2, Math.round(cost)) : round10(cost);
}
const canOp = (c, k, op) => op === 'fix' ? c.parts[k] < fixCap(k) - 2 : c.parts[k] < 99;
// q: 0-1 arası ustalık. Kötü işçilik bile biraz düzeltir.
function applyRepair(c, k, op, q) {
  const old = c.parts[k];
  const now = op === 'fix' ? old + (fixCap(k) - old) * (.5 + .5 * q) : 75 + 25 * q;
  c.parts[k] = Math.round(Math.max(old, Math.min(100, now)));
  syncCond(c); checkRestore(c); S.stats.repairs++; addXp(4 + Math.round(q * 8)); save(); emit('change');
  return [old, c.parts[k]];
}
function wearCar(c) { // her yarış arabayı biraz yıpratır
  [['lastik', 3], ['motor', 1], ['fren', 2], ['sanz', 1]].forEach(([k, n]) => { c.parts[k] = Math.max(5, c.parts[k] - n); });
  syncCond(c);
}
const SCRAP_EVERY = 300e3;
function refreshScrap() {
  if (S.scrapAt > Date.now()) return;
  const pool = Object.keys(MODELS).filter(k => !MODELS[k].gem && !MODELS[k].token && YEARS[k] && MODELS[k].lvl <= S.lvl + 1); // yaşı tanımlı olmayan özel arabalar hurdalığa düşmesin
  S.scrap = [0, 1, 2, 3].map(() => {
    const m = pick(pool), car = newCar(0, m, pick(COLORS));
    car.year = Math.round(rnd(...YEARS[m])); car.km = Math.round(rnd(150, 400)) * 1000; rollParts(car, rnd(14, 34)); car.wreck = true;
    return { id: S.nextId++, car, ask: round10(carValue(car) * rnd(.75, .95)) };
  });
  const gece = new Date(); gece.setHours(24, 0, 0, 0); S.scrapAt = gece.getTime(); S.hurdaYeni = 1; save(); // her gece 00:00'da yenilenir
}

/* ---------- Atölye ekranı ---------- */
const partColor = v => v >= 70 ? '#4fa64a' : v >= 45 ? '#e8a21c' : '#d8402f';
function workshopPanel(id) {
  const c = carById(id), worst = Object.keys(PARTS).filter(k => c.parts[k] < 99).sort((a, b) => c.parts[a] - c.parts[b]);
  const btn = (k, op) => canOp(c, k, op) ? `<button class="${op === 'swap' ? 'buy' : ''}" data-act="fixpart" data-car="${id}" data-k="${k}" data-op="${op}">${PARTS[k][op].name}<br>${price(opCost(c, k, op))}</button>` : '';
  openPanel(`Atölye: ${title(c)}`, `<div class="tune"><div class="stage">${carCanvas(c)}<p>${condBar(c.cond)} <b>%${c.cond}</b></p><small>Değeri ${fmt(carValue(c))} 🪙, tamamı sağlam olsa ${fmt(carValue(c, 100))} 🪙</small>
    <p class="tip">${worst.length ? `<b>Usta diyor ki:</b> önce ${PARTS[worst[0]].name.toLocaleLowerCase('tr-TR')} işini hallet.` : '<b>Usta diyor ki:</b> bunda yapılacak iş kalmamış, bal gibi!'}</p>
    ${c.cond < 100 ? `<button data-act="fixall" data-id="${id}">Hepsini ustaya yaptır, ${price(repairCost(c))}</button><small>Elinle yaparsan daha ucuz</small>` : ''}<button data-act="tune" data-id="${id}">Modifiye</button></div>
    <div class="opts">${Object.entries(PARTS).map(([k, p]) => { const v = c.parts[k], b = btn(k, 'fix') + btn(k, 'swap'); return `<div class="part"><i>${p.icon}</i><div><b>${p.name}</b> <span style="color:${partColor(v)}">%${v}</span><div class="pbar"><i style="width:${v}%;background:${partColor(v)}"></i></div><small>${p.info}</small></div><div class="pops">${b || '<span class="lock">Sağlam</span>'}</div></div>`; }).join('')}</div></div>`);
}
const scrapHtml = () => { refreshScrap(); return `<p class="tip">Ölüsü dirisinden ucuz. Al, atölyede ayağa kaldır. Her gece yenileri gelir, bir sonraki <b data-until="${S.scrapAt}"></b> sonra gelir.</p><div class="cards wide3">${S.scrap.map(l => `<div class="card">${carCanvas(l.car)}<b>${title(l.car)}</b><small>Durumu %${l.car.cond}, tamirli değeri ${fmt(carValue(l.car, 100))} 🪙</small><button class="buy" data-act="buyscrap" data-id="${l.id}">${price(l.ask)}</button></div>`).join('') || '<p>Hepsini topladın, yenilerini bekle.</p>'}</div>`; };

/* ---------- Tamir oyunları ---------- */
let mg = null; // oynanan tamir
const HOW = {
  bolts: 'Bijonları tek tek sök. Takarken sıraya dikkat: komşusuna değil, bir atlayıp çaprazına geç ki jant düz otursun.',
  torque: 'Cıvataya basılı tut, ibre yeşile gelince bırak. Az sıkarsan gevşer, çok sıkarsan yalama olur.',
  dent: 'Çember daralıp göçüğün üstündeki beyaz halkaya oturduğu an çekiçle.',
  spray: 'Basılı tutup arabanın üstünde gezdir. Boya bitmeden her yeri kapla.',
  polish: 'Basılı tutup matlaşan yüzeyi ov. Cila bitmeden her yeri parlat.',
  wires: 'Soldaki her kabloyu sağda aynı renkteki uca bağla.',
};
function startMini(c, k, op) {
  const o = PARTS[k][op];
  if (!canOp(c, k, op)) return;
  if (k === 'boya' && op === 'swap' && c.parts.kaporta < 60) { toast('Göçüğün üstüne boya tutmaz. Önce kaportayı düzelt.'); sfx('no'); return; }
  if (!spendOn(c, opCost(c, k, op))) return;
  save(); openMini(c, k, op, o);
}
// o.bay varsa müşterinin işidir: sonuç parçaya değil müşteri memnuniyetine yazılır
function openMini(c, k, op, o) {
  const colors = !o.bay && o.game === 'spray' ? `<div class="dots">${COLORS.map((v, i) => `<button data-act="minicolor" data-id="${i}" class="${v === c.c ? 'on' : ''}" aria-label="Renk ${i + 1}" style="background:${v}"></button>`).join('')}</div>` : '';
  openPanel(o.name, `${o.quote ? `<p class="how"><b>${o.quote}</b></p>` : ''}${o.to ? wishHtml(o.to) : ''}<p class="how">${o.how || HOW[o.game]}</p>${colors}<canvas id="mini"></canvas><div class="mfoot"><b id="msay">Hazır olunca başla</b><button data-act="miniskip">${o.skip || 'Çırak tamamlasın'}</button></div>`);
  const cv = $('mini'), w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = w * dpr; cv.height = h * dpr;
  mg = Object.assign({ c, k, op, bay: o.bay, label: o.label, w, h, dpr, g: cv.getContext('2d'), t: 0, down: false, x: 0, y: 0, marks: [] }, MINI[o.game](w, h, c, o.game)); if (o.to) mg.color = mg.to = o.to;
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * w / r.width, (e.clientY - r.top) * h / r.height]; };
  cv.onpointerdown = e => { if (!mg) return; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* yapay olaylarda yakalama yok */ } [mg.x, mg.y] = at(e); mg.down = true; if (mg.press) mg.press(mg.x, mg.y); };
  cv.onpointermove = e => { if (!mg) return; const [x, y] = at(e); if (mg.down && mg.drag) mg.drag(x, y); mg.x = x; mg.y = y; };
  cv.onpointerup = cv.onpointercancel = e => { if (!mg || !mg.down) return; mg.down = false; [mg.x, mg.y] = at(e); if (mg.release) mg.release(mg.x, mg.y); };
  cv.onlostpointercapture = () => birak(); // elisi.js: parmak kalkınca basılı kalmasın
}
const msay = t => { if ($('msay')) $('msay').textContent = t; };
const spark = (x, y, c, n = 10) => { for (let i = 0; i < n; i++) mg.marks.push({ x, y, vx: rnd(-120, 120), vy: rnd(-160, 40), l: 1, c }); };
function endMini(q) { if (!mg || mg.over) return; mg.over = true; mg.q = Math.max(0, Math.min(1, q)); mg.wait = .7; sfx('level'); }
function tickMini(dt) {
  if (!mg || !$('mini')) return;
  const m = mg, g = m.g; m.t += dt;
  if (!m.over && m.tick) m.tick(dt);
  g.setTransform(m.dpr, 0, 0, m.dpr, 0, 0);
  const bg = g.createLinearGradient(0, 0, 0, m.h); bg.addColorStop(0, '#39466b'); bg.addColorStop(1, '#232c48'); g.fillStyle = bg; g.fillRect(0, 0, m.w, m.h);
  m.draw(g);
  m.marks = m.marks.filter(p => { p.l -= dt * 2; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt; if (p.l <= 0) return false; g.globalAlpha = p.l; g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, 3, 0, 7); g.fill(); g.globalAlpha = 1; return true; });
  if (m.over && (m.wait -= dt) <= 0) finishMini(m.q);
}
function finishMini(q) {
  const m = mg, { c, k, op, color } = m; mg = null;
  if (m.over) q = m.q;
  if (m.bay) { finishPlay(m, q, !m.over); return; }
  if (color && color !== c.c) { c.c = color; S.stats.paints++; }
  const [a, b] = applyRepair(c, k, op, q), word = q >= .93 ? 'Usta işi!' : q >= .7 ? 'Temiz iş' : q >= .45 ? 'İdare eder' : 'Çırak işi oldu';
  openPanel(word, `<div class="big">${carCanvas(c)}<p><b>${PARTS[k].name}</b>: %${a} → <b class="up-t">%${b}</b></p><p>İşçiliğin %${Math.round(q * 100)}. Arabanın değeri ${fmt(carValue(c))} 🪙 oldu.</p><button class="go" data-act="workshop" data-id="${c.id}">Atölyeye dön</button> <button data-act="close">Kapat</button></div>`, 'small');
}
const circle = (g, x, y, r, f, s, lw) => { g.beginPath(); g.arc(x, y, r, 0, 7); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = lw || 2; g.stroke(); } };
function nut(g, x, y, r, c, rot = 0) { poly(g, [0, 1, 2, 3, 4, 5].map(i => [x + Math.cos(rot + i * Math.PI / 3) * r, y + Math.sin(rot + i * Math.PI / 3) * r]), c, '#14182e', 2); circle(g, x, y, r * .45, shade(c, .7)); }
// Arabayı tezgâhta yandan göster; fn araba birimleriyle çizer
function bench(g, w, h, fn, bare) { const s = Math.min(w / 3.1, h / 1.65); g.save(); g.translate(w / 2, h * .86); if (!bare) { g.fillStyle = '#1a2138'; g.fillRect(-w, 0, w * 2, h); } g.scale(s, -s); fn(s); g.restore(); }
const benchAt = (w, h, l, v) => { const s = Math.min(w / 3.1, h / 1.65); return [w / 2 + l * s, h * .86 - v * s]; };
const plain = c => Object.assign({}, c, { parts: null, wear: null, hd: 1 });

const MINI = {
  bolts(w, h, c) {
    const R = h * .4, cx = w / 2, cy = h / 2, pos = i => [cx + Math.cos(-Math.PI / 2 + i * Math.PI * .4) * R * .36, cy + Math.sin(-Math.PI / 2 + i * Math.PI * .4) * R * .36];
    const out = new Set(), on = []; let phase = 'off', slide = 0, bad = 0;
    return {
      press(x, y) {
        const i = [0, 1, 2, 3, 4].find(i => Math.hypot(x - pos(i)[0], y - pos(i)[1]) < R * .17); if (i === undefined || mg.over) return;
        if (phase === 'off' && !out.has(i)) { out.add(i); sfx('shift'); spark(...pos(i), '#d5dae0', 5); msay(`${out.size} / 5 bijon söküldü`); if (out.size === 5) { phase = 'swap'; slide = 0; } }
        else if (phase === 'on' && !on.includes(i)) {
          const last = on[on.length - 1], d = last === undefined ? 2 : Math.abs(i - last), ok = d === 2 || d === 3;
          on.push(i); if (!ok) { bad++; sfx('no'); msay('Komşusuna geçtin, çapraz git!'); } else { sfx('start'); msay(`${on.length} / 5 bijon sıkıldı`); }
          if (on.length === 5) endMini(1 - bad * .2);
        }
      },
      tick(dt) { if (phase === 'swap') { slide += dt * 1.6; if (slide >= 2) { phase = 'on'; msay('Şimdi çapraz sırayla tak'); } } },
      draw(g) {
        circle(g, cx, cy, R * .5, '#6a7282', '#14182e', 3); circle(g, cx, cy, R * .1, '#3a4152');
        const dx = phase === 'swap' ? (slide < 1 ? -slide : 2 - slide) * w * .7 : 0, fresh = phase === 'on' || slide > 1, x = cx + dx;
        circle(g, x, cy, R, '#15171c'); for (let i = 0; i < 26; i++) { const a = i * Math.PI / 13 + dx / R; g.strokeStyle = fresh ? '#3a3f4a' : '#23262d'; g.lineWidth = fresh ? 6 : 2; g.beginPath(); g.moveTo(x + Math.cos(a) * R * .88, cy + Math.sin(a) * R * .88); g.lineTo(x + Math.cos(a) * R * .99, cy + Math.sin(a) * R * .99); g.stroke(); }
        circle(g, x, cy, R * .68, '#d5dae0', '#7b838d', 3); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i + .5) * Math.PI * .4 + dx / R; circle(g, x + Math.cos(a) * R * .5, cy + Math.sin(a) * R * .5, R * .1, '#5d6573'); } circle(g, x, cy, R * .12, '#aab1bb', '#7b838d', 2);
        if (phase !== 'swap') for (let i = 0; i < 5; i++) { const p = pos(i), has = phase === 'off' ? !out.has(i) : on.includes(i); has ? nut(g, ...p, R * .1, phase === 'on' ? '#ffc629' : '#8d96a3') : circle(g, ...p, R * .07, '#2b3038', phase === 'on' ? '#ffc629' : null, 2); }
      },
    };
  },
  torque(w, h, c) {
    const N = 4, res = []; let v = 0, hold = false, speed = 62; const lo = 68, hi = 84, py = h * .46;
    const at = i => [w * .5 + (i % 2 ? 1 : -1) * Math.min(150, w * .24), py + (i < 2 ? -1 : 1) * h * .2];
    const let_go = () => {
      const s = v > 100 ? 0 : v >= lo && v <= hi ? 1 : v > hi ? .5 : v > lo - 14 ? .65 : .2;
      msay(s === 1 ? 'Tam kıvamında!' : v > hi ? 'Fazla sıktın!' : 'Gevşek kaldı'); sfx(s === 1 ? 'perfect' : 'no'); spark(...at(res.length), s === 1 ? '#5dff72' : '#ff4a3a');
      res.push(s); hold = false; v = 0; speed += 16; if (res.length === N) endMini(res.reduce((a, b) => a + b) / N);
    };
    return {
      press() { if (!mg.over && res.length < N) { hold = true; v = 0; } }, release() { if (hold) let_go(); },
      tick(dt) { if (hold) { v += speed * dt * (1 + v / 130); if (v > 106) let_go(); } },
      draw(g) {
        const k = mg.k, W = Math.min(380, w * .62);
        if (k === 'fren') { circle(g, w / 2, py, h * .33, '#aab1bb', '#5d6573', 5); circle(g, w / 2, py, h * .15, '#5d6573'); for (let i = 0; i < 16; i++) circle(g, w / 2 + Math.cos(i * .393) * h * .25, py + Math.sin(i * .393) * h * .25, 4, '#4a5160'); g.fillStyle = '#d8402f'; g.beginPath(); g.roundRect(w / 2 - 50, py - h * .38, 100, h * .17, 12); g.fill(); }
        else { g.fillStyle = k === 'kaporta' ? c.c : '#7d8694'; g.beginPath(); g.roundRect(w / 2 - W / 2, py - h * .33, W, h * .66, 18); g.fill(); g.strokeStyle = '#14182e'; g.lineWidth = 3; g.stroke(); g.fillStyle = 'rgba(0,0,0,.16)'; for (let i = 0; i < 7; i++) g.fillRect(w / 2 - 56 + i * 17, py - h * .25, 9, h * .5); }
        for (let i = 0; i < N; i++) { const act = i === res.length; if (act) circle(g, ...at(i), 30 + Math.sin(mg.t * 6) * 3, null, '#ffc629', 3); nut(g, ...at(i), 20, res[i] === undefined ? '#d5dae0' : res[i] === 1 ? '#6fdc7a' : '#ff8a5c', act && hold ? v / 20 : 0); }
        const bx = w * .1, bw = w * .8, by = h - 34; g.fillStyle = '#14182e'; g.fillRect(bx - 4, by - 4, bw + 8, 24); g.fillStyle = '#4a5472'; g.fillRect(bx, by, bw, 16); g.fillStyle = '#5dff72'; g.fillRect(bx + bw * lo / 106, by, bw * (hi - lo) / 106, 16); g.fillStyle = '#ff4a3a'; g.fillRect(bx + bw * .95, by, bw * .05, 16);
        g.fillStyle = '#fff'; g.fillRect(bx + bw * Math.min(1, v / 106) - 3, by - 8, 6, 32);
      },
    };
  },
  dent(w, h, c) {
    const m = MODELS[c.m], R = m.wheels[0] + m.r * 1.2, F = m.wheels[1] - m.r * 1.2, y = (m.body[0][1] + m.body[1][1]) / 2 + .02, spots = [.38, .88, .12, .64].map(u => benchAt(w, h, R + (F - R) * u, y)), need = 2, res = []; let ph = -.7; // ilk vuruştan önce hazırlanma payı
    const r0 = Math.max(13, h * .05), ring = () => r0 * (1 + 3.2 * (1 - ph));
    const next = s => { res.push(s); ph = 0; if (res.length === spots.length * need) endMini(res.reduce((a, b) => a + b) / res.length); };
    return {
      press() { if (mg.over || ph < 0) return; const d = Math.abs(ring() - r0) / r0, s = d < .3 ? 1 : d < .65 ? .7 : d < 1.2 ? .35 : .1, p = spots[Math.floor(res.length / need)]; msay(s === 1 ? 'Tam isabet!' : s > .5 ? 'Güzel' : 'Acele ettin'); sfx(s === 1 ? 'perfect' : s > .5 ? 'start' : 'no'); spark(...p, '#ffd76a', 12); next(s); },
      tick(dt) { ph += dt / Math.max(.75, 1.25 - res.length * .06); if (ph > 1.14) { msay('Kaçırdın'); next(.1); } },
      draw(g) {
        bench(g, w, h, () => drawCarSide(g, plain(c), 0));
        spots.forEach(([x, Y], i) => { const left = need - Math.max(0, Math.min(need, res.length - i * need)); if (!left) return; const r = r0 * (.55 + left * .25); g.save(); g.beginPath(); g.ellipse(x, Y, r * 1.2, r, .3, 0, 7); g.fillStyle = shade(c.c, .62); g.fill(); g.beginPath(); g.ellipse(x + 2, Y + 2, r * .8, r * .62, .3, 0, 7); g.fillStyle = shade(c.c, .42); g.fill(); g.restore(); });
        const i = Math.floor(res.length / need); if (spots[i]) { circle(g, ...spots[i], r0, null, '#fff', 3); circle(g, ...spots[i], Math.max(2, ring()), null, Math.abs(ring() - r0) < r0 * .3 ? '#5dff72' : '#ffc629', 4); }
      },
    };
  },
  spray(w, h, c, kind) {
    const m = MODELS[c.m], s = Math.min(w / 3.1, h / 1.65), layer = document.createElement('canvas'), L = layer.getContext('2d'); layer.width = w; layer.height = h;
    const fresh = document.createElement('canvas'), E = fresh.getContext('2d'); const dpr = Math.min(2, devicePixelRatio || 1); fresh.width = w * dpr; fresh.height = h * dpr; E.scale(dpr, dpr); // fotoğraflı arabada boyanmış hali
    const shape = g => { g.beginPath(); [m.body, m.cabin].forEach(p => { p.forEach((q, i) => { const [x, y] = benchAt(w, h, ...q); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); }); };
    shape(L); const pts = []; for (let x = 4; x < w; x += 9) for (let y = 4; y < h; y += 9) if (L.isPointInPath(x, y)) pts.push([x, y, false]);
    const rad = s * .17, polish = kind === 'polish'; let tank = 1, cover = 0;
    const dab = (x, y) => { L.fillStyle = mg.color || c.c; L.beginPath(); L.arc(x, y, rad, 0, 7); L.fill(); pts.forEach(p => { if (!p[2] && Math.hypot(p[0] - x, p[1] - y) < rad) p[2] = true; }); cover = pts.filter(p => p[2]).length / pts.length; };
    const line = (x, y) => { if (tank <= 0 || mg.over) return; const d = Math.hypot(x - mg.x, y - mg.y), n = Math.ceil(d / (rad * .4)) || 1; for (let i = 1; i <= n; i++) dab(mg.x + (x - mg.x) * i / n, mg.y + (y - mg.y) * i / n); };
    return {
      color: c.c, press: (x, y) => line(x, y), drag: line, repaint() { const done = pts.filter(p => p[2]); L.clearRect(0, 0, w, h); done.forEach(p => { L.fillStyle = mg.color; L.beginPath(); L.arc(p[0], p[1], 9, 0, 7); L.fill(); }); },
      tick(dt) { if (mg.down) { tank -= dt / 9; if (Math.random() < .4) mg.marks.push({ x: mg.x, y: mg.y, vx: rnd(-60, 60), vy: rnd(-60, 20), l: .7, c: polish ? '#fff' : mg.color }); } msay(`Kaplanan: %${Math.round(cover * 100)}`); if (cover > .985 || tank <= 0) endMini(cover > .985 ? 1 : cover * .95); },
      draw(g) {
        bench(g, w, h, () => drawCarSide(g, Object.assign(plain(c), { c: polish ? dull(c.c, .55) : mg.to ? c.c : '#b9b4aa', stripe: 0 }), 0));
        if (photoOf(c)) { E.globalCompositeOperation = 'source-over'; E.clearRect(0, 0, w, h); bench(E, w, h, () => drawCarSide(E, Object.assign(plain(c), { c: mg.color || c.c }), 0), true); E.globalCompositeOperation = 'destination-in'; E.drawImage(layer, 0, 0); g.drawImage(fresh, 0, 0, w, h); }
        else {
        g.save(); shape(g); g.clip(); g.globalAlpha = .92; g.drawImage(layer, 0, 0); g.globalAlpha = 1; g.restore();
        // cam, teker ve kapı çizgileri boyanın üstünde kalsın
        bench(g, w, h, () => { const p = m.cabin, cx = p.reduce((a, q) => a + q[0], 0) / p.length, cy = p.reduce((a, q) => a + q[1], 0) / p.length; poly(g, p.map(q => [cx + (q[0] - cx) * .82, cy + (q[1] - cy) * .7]), polish ? GLASS : '#e8d9a8'); poly(g, m.body, null, 'rgba(20,24,46,.55)', .02); m.wheels.forEach(x => { g.fillStyle = '#101218'; g.beginPath(); g.arc(x, m.r, m.r * 1.2, 0, Math.PI); g.fill(); wheel(g, x, m.r, c, 0); }); });
        }
        g.fillStyle = '#14182e'; g.fillRect(14, 14, 154, 20); g.fillStyle = polish ? '#fff' : mg.color; g.fillRect(16, 16, 150 * Math.max(0, tank), 16); g.fillStyle = '#fff'; g.font = '700 13px "Segoe UI", Arial'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(mg.label || (polish ? 'Cila' : 'Boya'), 176, 25);
        if (mg.down) circle(g, mg.x, mg.y, rad, null, 'rgba(255,255,255,.7)', 2);
      },
    };
  },
  polish(w, h, c) { return MINI.spray(w, h, c, 'polish'); },
  wires(w, h) {
    const cols = ['#e4432f', '#2f7fd6', '#ffc629', '#6cb644', '#f4efe2'], mix = cols.map((_, i) => i).sort(() => Math.random() - .5), done = {}; let sel = null, bad = 0;
    const y = i => h * (.14 + i * .18), lx = w * .2, rx = w * .8, near = (x, Y, X) => Math.abs(x - X) < 70 ? cols.findIndex((_, i) => Math.abs(Y - y(i)) < h * .085) : -1;
    const join = (x, Y) => { const j = near(x, Y, rx); if (j < 0 || sel === null || Object.values(done).includes(j)) return; if (mix[j] === sel) { done[sel] = j; sfx('perfect'); spark(rx, y(j), '#5dff72'); msay(`${Object.keys(done).length} / 5 bağlandı`); if (Object.keys(done).length === 5) endMini(1 - bad * .2); } else { bad++; sfx('no'); spark(rx, y(j), '#fff27a', 20); msay('Kısa devre! Yanlış uç'); } sel = null; };
    const cable = (g, x1, y1, x2, y2, c) => { [['#14182e', 13], [c, 8]].forEach(([s, l]) => { g.strokeStyle = s; g.lineWidth = l; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, y1); g.bezierCurveTo(x1 + w * .2, y1, x2 - w * .2, y2, x2, y2); g.stroke(); }); };
    return {
      press(x, Y) { const i = near(x, Y, lx); if (i >= 0 && done[i] === undefined) { sel = i; sfx('shift'); } else join(x, Y); }, release: join,
      draw(g) {
        g.fillStyle = '#14182e'; g.fillRect(0, 0, lx - 16, h); g.fillRect(rx + 16, 0, w, h);
        Object.entries(done).forEach(([i, j]) => cable(g, lx, y(+i), rx, y(j), cols[i])); if (sel !== null) cable(g, lx, y(sel), mg.down ? mg.x : lx + 50, mg.down ? mg.y : y(sel), cols[sel]);
        cols.forEach((c, i) => { circle(g, lx, y(i), 17, c, sel === i ? '#fff' : '#14182e', 4); circle(g, rx, y(i), 17, cols[mix[i]], '#14182e', 4); circle(g, rx, y(i), 6, '#14182e'); });
      },
    };
  },
};

const REPAIR_ACT = {
  workshop: d => showPanel(workshopPanel, +d.id),
  fixpart: d => startMini(carById(+d.car), d.k, d.op),
  miniskip: () => finishMini(.4),
  minicolor: d => { if (!mg || mg.over) return; mg.color = COLORS[+d.id]; mg.repaint(); document.querySelectorAll('[data-act=minicolor]').forEach(b => b.classList.toggle('on', b.dataset.id === d.id)); },
  fixall: d => { if (repairCar(carById(+d.id))) { toast('Araba pırıl pırıl oldu'); refreshPanel(); } },
  buyscrap: d => { const l = S.scrap.find(x => x.id === +d.id); if (!l || !pay(l.ask)) return; S.scrap = S.scrap.filter(x => x !== l); addUsed(l.car, l.ask); toast(`${title(l.car)} senin. Haydi atölyeye!`); showPanel(workshopPanel, l.car.id); },
};
