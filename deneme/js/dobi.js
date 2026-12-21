'use strict';
// Dobi: dükkânın beyaz gri, uzun tüylü Scottish Fold kedisi. Gezer, miyavlar, koltukta uyur, kendini sevdirir.
const PET_BONUS = .05; // Dobi'yi seven müşterinin ek ödemesi
const dobi = { x: 2.5, y: 6.5, z: 0, flip: false, mode: 'sit', path: [], wait: 3, meowT: 8, on: 0, jump: null, happy: 0 };
let guest = null, guestT = 30; // dükkâna girip Dobi'yi seven müşteri

/* ---------- Ses ---------- */
const quiet = () => !S.sound || !ac || ac.state !== 'running';
function meow() {
  const [a, b] = iso(dobi.x, dobi.y, dobi.z + .8); floats.push({ x: a, y: b, t: pick(['Miyav!', 'Mırnav', 'Miyaaav']), c: '#fff', life: 1.3, s: 13 });
  if (quiet()) return;
  const t = ac.currentTime, o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(), k = rnd(.92, 1.12);
  o.type = 'sawtooth'; o.frequency.setValueAtTime(480 * k, t); o.frequency.linearRampToValueAtTime(820 * k, t + .16); o.frequency.linearRampToValueAtTime(430 * k, t + .58);
  f.type = 'bandpass'; f.Q.value = 3; f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(2000, t + .2); f.frequency.linearRampToValueAtTime(800, t + .58);
  g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(.16, t + .08); g.gain.linearRampToValueAtTime(.1, t + .35); g.gain.linearRampToValueAtTime(.001, t + .6);
  o.connect(f).connect(g).connect(ac.destination); o.start(t); o.stop(t + .62);
}
function purr(sec = 1.7) {
  if (quiet()) return;
  const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), d = ac.createGain();
  o.type = 'sawtooth'; o.frequency.value = 62; l.frequency.value = 23; d.gain.value = .035; g.gain.setValueAtTime(.045, t); g.gain.setValueAtTime(.045, t + sec - .3); g.gain.linearRampToValueAtTime(0, t + sec);
  l.connect(d).connect(g.gain); o.connect(g).connect(ac.destination); o.start(t); l.start(t); o.stop(t + sec); l.stop(t + sec);
}
function hearts() { // tane tane: önceki kalp solmadan yenisi çıkmaz
  if (floats.some(f => f.t === '♥' && f.life > .35)) return; const [a, b] = iso(dobi.x, dobi.y, dobi.z + .7); floats.push({ x: a + rnd(-16, 16), y: b + rnd(-8, 10), t: '♥', c: pick(['#ff7fa8', '#ff9ac0', '#e4432f']), life: rnd(.9, 1.5) }); }

/* ---------- Davranış ---------- */
const cellOf = p => { const n = gridSize(); return [Math.max(0, Math.min(n - 1, Math.floor(p.x))), Math.max(0, Math.min(n - 1, Math.floor(p.y)))]; };
const freeCell = (x, y) => x >= 0 && y >= 0 && x < gridSize() && y < gridSize() && !itemAt(x, y);
const around = it => { const [w, d] = footprint(it.t, it.r), out = []; for (let i = 0; i < w; i++) out.push([it.x + i, it.y + d], [it.x + i, it.y - 1]); for (let i = 0; i < d; i++) out.push([it.x + w, it.y + i], [it.x - 1, it.y + i]); return out.filter(c => freeCell(...c)); };
const bedOf = it => it.t === 'lastikler' ? [it.x + .55, it.y + .5] : it.r % 2 ? [it.x + .6, it.y + .75] : [it.x + .75, it.y + .62];
const bedZ = it => it.t === 'lastikler' ? .76 : .34; // lastik yığınının tepesi daha yüksek
const yataklar = () => S.items.filter(i => i.t === 'kanepe' || i.t === 'lastikler');
const couches = () => S.items.filter(i => i.t === 'kanepe');
function shortest(from, cells) { return cells.map(c => findPath(from, c)).filter(Boolean).sort((a, b) => a.length - b.length)[0] || null; }
function walkTo(path, then) { Object.assign(dobi, { mode: 'walk', path: freeWalk(dobi, path, .2, .24), then }); }
function hop(x, y, z, then) { dobi.jump = { x0: dobi.x, y0: dobi.y, z0: dobi.z, x, y, z, t: 0, then }; dobi.mode = 'walk'; dobi.flip = x - dobi.x - (y - dobi.y) > 0; }
function sit(s = rnd(4, 9)) { dobi.mode = 'sit'; dobi.wait = s; }
function getDown(then) {
  const it = itemById(dobi.on), c = it && pick(around(it)); dobi.on = 0;
  if (c) hop(c[0] + .5, c[1] + .5, 0, then); else { settle(); then(); }
}
function settle() { // üstüne eşya konduysa ya da koltuğu gittiyse en yakın boş kareye geç
  dobi.on = 0; dobi.z = 0; dobi.jump = null; const n = gridSize(), [cx, cy] = cellOf(dobi); let best = null;
  for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) if (freeCell(x, y)) { const d = Math.hypot(x - cx, y - cy); if (!best || d < best[2]) best = [x, y, d]; }
  if (best && best[2] > 0) { dobi.x = best[0] + .5; dobi.y = best[1] + .5; }
}
function goSleep() {
  const list = yataklar().map(it => ({ it, p: shortest(cellOf(dobi), around(it)) })).filter(o => o.p); if (!list.length) { dobi.mode = 'sleep'; dobi.wait = rnd(15, 30); return; }
  const { it, p } = pick(list);
  walkTo(p, () => { const [x, y] = bedOf(it); if (itemById(it.id) !== it || around(it).length === 0) { sit(); return; } dobi.on = it.id; dobi.home = [it.x, it.y, it.r].join(); hop(x, y, bedZ(it), () => { dobi.mode = 'sleep'; dobi.wait = rnd(20, 40); }); });
}
function wander() { const n = gridSize(); for (let i = 0; i < 12; i++) { const c = [Math.floor(Math.random() * n), Math.floor(Math.random() * n)], p = freeCell(...c) && findPath(cellOf(dobi), c); if (p && p.length && p.length < 12) { walkTo(p, () => sit()); return; } } sit(); }
function decide() {
  if (dobi.on) { meow(); getDown(() => sit(3)); return; }
  if (!freeCell(...cellOf(dobi))) settle();
  const r = Math.random(); if (r < .3) goSleep(); else if (r < .42) oyalan('gerin', 3.2); else if (r < .54) oyalan('yala', rnd(3, 5)); else wander();
}
function oyalan(mode, sure) { Object.assign(dobi, { mode, trick: sure, t0: performance.now() / 1000, path: [] }); } // gerinme, pati yalama
function stepAlong(p, speed, dt) { // true: yol bitti
  const [tx, ty] = p.path[0], dx = tx - p.x, dy = ty - p.y, L = Math.hypot(dx, dy), slow = speed < 2 ? (p.v = Math.min(1, (p.v || .35) + dt * 2.2)) * (p.path.length < 2 ? Math.max(.4, Math.min(1, L / .4)) : 1) : 1, st = speed * slow * dt; if (L > .01) { if (Math.abs(dx - dy) > L * .22) p.flip = p === dobi ? dx - dy > 0 : dx - dy < 0; if (Math.abs(dx + dy) > L * .22) p.back = dx + dy < 0; } p.dist = (p.dist || 0) + Math.min(L, st);
  if (L <= st) { p.x = tx; p.y = ty; p.path.shift(); if (!p.path.length) p.v = 0; return !p.path.length; } p.x += dx / L * st; p.y += dy / L * st; return false;
}
function updateDobi(dt) {
  const d = dobi; d.happy = Math.max(0, d.happy - dt);
  const bed = d.on && itemById(d.on); if (d.on && (!bed || [bed.x, bed.y, bed.r].join() !== d.home)) { settle(); sit(); }
  if (d.jump) { const j = d.jump, k = j.t = Math.min(1, j.t + dt / .45); d.x = j.x0 + (j.x - j.x0) * k; d.y = j.y0 + (j.y - j.y0) * k; d.z = j.z0 + (j.z - j.z0) * k + Math.sin(k * Math.PI) * (j.h || .35); if (k === 1) { d.z = j.z; d.jump = null; sit(1); if (j.then) j.then(); } }
  else if (d.mode === 'belly' || d.mode === 'drowsy') {
    if (d.mode === 'belly' && (d.beat -= dt) <= 0) { d.beat = .7; hearts(); }
    if ((d.trick -= dt) <= 0) { if (d.mode === 'drowsy') { d.mode = 'sleep'; d.wait = d.nap; } else sit(3); }
  } else if (d.mode === 'gerin' || d.mode === 'yala') { if ((d.trick -= dt) <= 0) sit(rnd(2, 5)); }
  else if (fly && fly.phase === 'chase') chase(dt);
  else if (d.mode === 'walk') { if (!d.path.length || stepAlong(d, 1.15, dt)) { const f = d.then; d.then = null; sit(); if (f) f(); } }
  else if (!guest && (d.wait -= dt) <= 0) decide();
  if (d.mode === 'sit' && (d.meowT -= dt) <= 0) { d.meowT = rnd(18, 40); meow(); }
  updateFly(dt); updateGuest(dt);
}
function updateGuest(dt) {
  const n = gridSize();
  if (!guest) {
    if ((guestT -= dt) > 0) return; guestT = 3;
    const car = queue.find(c => !c.pet && c.pos > 0 && !['luks', 's'].includes(segKey(c.m))); if (!car || dobi.jump || dobi.mode === 'walk' || ghost || editMode || fly || crewPeople().some(p => p.task && p.task.k === 'pet')) return;
    const bed = dobi.on && itemById(dobi.on), [cx, cy] = cellOf(dobi), near = bed ? around(bed) : [[cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]].filter(c => freeCell(...c));
    const door = [0, 1, -1, 2, -2, 3, -3].map(o => Math.floor(car.pos) + o).find(x => freeCell(x, n - 1)); if (door === undefined) return;
    const p = shortest([door, n - 1], near.filter(([x, y]) => x < dobi.x - .6 || y < dobi.y - .6)) || shortest([door, n - 1], near); if (!p) return; // Dobi'nin önünü kapatmadan yanına sokulur
    const [ex, ey] = p.length ? p[p.length - 1] : [door + .5, n - .5], eL = Math.hypot(dobi.x - ex, dobi.y - ey) || 1; p.push([ex + (dobi.x - ex) / eL * .4, ey + (dobi.y - ey) / eL * .4]);
    guest = { x: door + .5, y: n + .8, look: makeLook(), car, path: [[door + .5, n - .5], ...freeWalk({ x: door + .5, y: n - .5 }, p, 0)], exit: [[door + .5, n - .5], [door + .5, n + .8]], phase: 'in', wait: 0 }; return;
  }
  const g = guest; g.moving = !!g.path.length; g.act = g.phase === 'pet' ? 'pet' : null;
  if (g.path.length) { if (!stepAlong(g, 1.15, dt)) return; if (g.phase === 'out') { guest = null; guestT = rnd(50, 90); return; } g.phase = 'pet'; g.wait = 4; g.beat = 0; g.flip = dobi.x - g.x - (dobi.y - g.y) < 0; g.back = false; purr(); return; }
  if (g.phase === 'pet') {
    dobi.happy = .5; if ((g.beat -= dt) <= 0) { g.beat = .7; hearts(); }
    if ((g.wait -= dt) <= 0) {
      if (queue.includes(g.car)) g.car.pet = true; const [a, b] = iso(g.x, g.y, 1.5); floats.push({ x: a, y: b, t: pick(['Ay çok tatlı!', 'Canım Dobi!', 'Pamuk gibi!']), c: '#ffd7e4', life: 1.8, s: 13 });
      g.phase = 'out'; const p = findPath(cellOf(g), cellOf({ x: g.exit[0][0], y: g.exit[0][1] })) || []; g.path = [...freeWalk(g, p, 0), ...g.exit];
      if (dobi.mode === 'sit') dobi.wait = Math.max(dobi.wait, 3);
    }
  }
}
const dobiHit = (px, py) => { if (!kediSahip()) return false; const [a, b] = toScreen(dobi.x, dobi.y, dobi.z + .3); return Math.hypot(px - a, py - b) < 20 * Math.max(1, cam.z); };

/* ---------- Oyun: göbek sevdirme, uykulu bakış, kelebek kovalama ---------- */
let fly = null, flyT = rnd(120, 240); // dükkâna giren minik kelebek
const crewPetting = () => people.some(p => p.task && p.task.k === 'pet');
function petDobi() {
  const d = dobi; S.stats.dobi = (S.stats.dobi || 0) + 1;
  if (d.jump || d.mode === 'run') { hearts(); return; }
  if (d.mode === 'sleep' || d.mode === 'drowsy') { if (d.mode === 'sleep') d.nap = Math.max(10, d.wait); d.mode = 'drowsy'; d.trick = 3.4; hearts(); purr(3); return; } // başını kaldırır, uykulu bakar, geri uyur
  if (d.mode !== 'belly') { d.path = []; d.then = null; d.mode = 'belly'; } d.trick = 4.5; d.beat = .6; hearts(); purr(4.2);
}
function cry() { // kovalarken attığı nara
  const long = Math.random() < .5, [a, b] = iso(dobi.x, dobi.y, dobi.z + .9); floats.push({ x: a, y: b, t: long ? pick(['Guuaaaaa!', 'Gıaaaauuv!']) : pick(['Meeeoowww!', 'Mırrraaaovv!']), c: '#ffe08a', life: 1.4, s: 13 });
  if (quiet()) return;
  const t = ac.currentTime, L = long ? 1.05 : .85, o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(), v = ac.createOscillator(), vd = ac.createGain(), k = rnd(.92, 1.1);
  o.type = 'sawtooth'; (long ? [[0, 300], [.3, 560], [.75, 640], [1, 380]] : [[0, 420], [.3, 780], [.6, 700], [1, 330]]).forEach(([p, q], i) => i ? o.frequency.linearRampToValueAtTime(q * k, t + L * p) : o.frequency.setValueAtTime(q * k, t));
  f.type = 'bandpass'; f.Q.value = 2.4; (long ? [[0, 450], [.35, 1300], [1, 900]] : [[0, 1900], [.4, 1300], [1, 520]]).forEach(([p, q], i) => i ? f.frequency.linearRampToValueAtTime(q, t + L * p) : f.frequency.setValueAtTime(q, t));
  v.frequency.value = long ? 17 : 8; vd.gain.value = long ? 34 : 16; g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(.17, t + .1); g.gain.linearRampToValueAtTime(.12, t + L * .7); g.gain.linearRampToValueAtTime(.001, t + L);
  v.connect(vd).connect(o.frequency); o.connect(f).connect(g).connect(ac.destination); o.start(t); v.start(t); o.stop(t + L); v.stop(t + L);
}
function flyAim() { // kelebeğin sıradaki durağı: Dobi'nin yakınında boş bir kare
  const n = gridSize(), cells = []; for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) { const d = Math.hypot(x + .5 - dobi.x, y + .5 - dobi.y); if (d > 1.4 && d < 4.2 && freeCell(x, y)) cells.push([x, y]); }
  const c = cells.length ? pick(cells) : cellOf(dobi); fly.to = [c[0] + .5, c[1] + .5, rnd(.75, 1)];
}
function updateFly(dt) {
  const n = gridSize(), d = dobi;
  if (fly && !fly.yak && !oyunda()) { if (fly.phase === 'chase') fly.left = 0; else if (fly.phase === 'in') { fly.phase = 'out'; fly.to = [n / 2, -3, 6]; } } // oyuncu başında değilse kelebek uçup gider
  if (!fly) {
    if (!oyunda() || (flyT -= dt) > 0) return; flyT = 5; if (guest || d.jump || d.on || (d.mode !== 'sit' && d.mode !== 'walk') || d.then || ghost || editMode || crewPetting()) return;
    fly = { x: rnd(1, n - 1), y: n + 1.5, z: 1.6, phase: 'in' }; const kb = kelebekSec(); fly.k = kb.k; fly.c = kb.c; flyAim(); return;
  }
  if (kelebekTick(dt)) return; // yakalandıysa Dobi'nin patilerine iner
  const f = fly, [x, y, z] = f.to, L = Math.hypot(x - f.x, y - f.y, z - f.z), st = { in: 1.7, chase: 1.9, out: 2.6 }[f.phase] * dt; if (Math.abs(x - f.x - (y - f.y)) > .05) f.flip = x - f.x - (y - f.y) < 0;
  if (L > st) { f.x += (x - f.x) / L * st; f.y += (y - f.y) / L * st; f.z += (z - f.z) / L * st; }
  else if (f.phase === 'out') { fly = null; flyT = rnd(120, 240); return; }
  else { if (f.phase === 'in') { f.phase = 'chase'; f.left = rnd(10, 14); d.path = []; d.then = null; d.leapT = .8; d.cryT = .2; } flyAim(); }
  if (f.phase === 'chase' && (f.left -= dt) <= 0 && !d.jump) { f.phase = 'out'; f.to = [n / 2 + rnd(-2, 2), -3, 6]; d.path = []; sit(3.5); d.flip = f.x - d.x - (f.y - d.y) > 0; meow(); } // kelebek uçar gider, Dobi eski haline döner
}
function chase(dt) {
  const d = dobi, L = Math.hypot(fly.x - d.x, fly.y - d.y), me = cellOf(d), c = cellOf(fly); d.leapT -= dt; if ((d.cryT -= dt) <= 0) { d.cryT = rnd(1.8, 3); cry(); }
  if (L < 1.15 && d.leapT <= 0) { // zıpla! kelebek son anda kaçar
    const ok = freeCell(...c) && Math.abs(c[0] - me[0]) + Math.abs(c[1] - me[1]) <= 1, [x, y] = ok ? [c[0] + .5, c[1] + .5] : [d.x, d.y], fl = fly.x - d.x - (fly.y - d.y) > 0;
    d.path = []; d.leapT = rnd(1, 1.7); hop(x, y, 0, null); d.jump.h = .85; d.flip = fl; flyAim(); fly.to[2] = 1.25; kelebekSicra(); return;
  }
  if (!d.path.length) { const p = freeCell(...c) ? findPath(me, c) : null; if (p && p.length) d.path = freeWalk(d, p.slice(0, 3), .1, .24); else { d.mode = 'sit'; d.wait = 2; if (L > .2) d.flip = fly.x - d.x - (fly.y - d.y) > 0; return; } }
  d.mode = 'run'; stepAlong(d, 2.7, dt);
}
function drawFlyAt(g, c, t) {
  g.save(); g.rotate(Math.sin(t * 3) * .2); const w = .25 + Math.abs(Math.sin(t * 16)) * .75; g.lineWidth = .9; g.strokeStyle = shade(c, .5); g.lineJoin = 'round';
  [-1, 1].forEach(s => { g.save(); g.scale(s * w, 1); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(2, -8, 10, -9, 9, -3); g.quadraticCurveTo(8, 0, 0, .5); g.fill(); g.stroke(); g.fillStyle = shade(c, 1.35); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(7, 0, 8, 5, 4.5, 6.5); g.quadraticCurveTo(1.5, 6, 0, 1); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(6, -4.5, 1.1, 0, 7); g.fill(); g.restore(); });
  g.strokeStyle = '#2a2030'; g.lineCap = 'round'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, -3); g.lineTo(0, 4); g.stroke(); g.lineWidth = .6; g.beginPath(); g.moveTo(0, -3); g.quadraticCurveTo(-1, -6, -2.6, -7); g.moveTo(0, -3); g.quadraticCurveTo(1, -6, 2.6, -7); g.stroke(); g.restore();
}
function drawFly(g) {
  if (!fly) return; const t = performance.now() / 1000, [a, b] = iso(fly.x, fly.y, fly.z), [u, v] = iso(fly.x, fly.y);
  if (fly.phase !== 'out') { g.fillStyle = 'rgba(20,22,35,.2)'; g.beginPath(); g.ellipse(u, v, 4.5, 2.2, 0, 0, 7); g.fill(); } g.save(); g.translate(a + Math.sin(t * 5) * 3, b + Math.sin(t * 7.3) * 4); kelCiz(g, kelBul(fly.k), t); g.restore();
}

/* ---------- Çizim ---------- */
const FUR = { w: '#fbfaf6', g: '#8d96a3', d: '#6f7885', l: '#d9dde2' };
function fluff(g, x, y, rx, ry, c, n = 13) { // kenarları tüylü elips
  g.fillStyle = g.strokeStyle = c; g.lineWidth = 1.6; g.lineJoin = 'round'; g.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, k = i % 2 ? 1.1 : .93; g.lineTo(x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k); } g.closePath(); g.fill(); g.stroke();
}
function dobiTail(g, pts, c = FUR.g) { g.lineCap = 'round'; [[FUR.d, 8.5], [c, 7]].forEach(([s, w]) => { g.strokeStyle = s; g.lineWidth = w; g.beginPath(); g.moveTo(pts[0], pts[1]); g.quadraticCurveTo(...pts.slice(2)); g.stroke(); }); g.fillStyle = FUR.w; g.beginPath(); g.arc(pts[4], pts[5], 3, 0, 7); g.fill(); }
function dobiHead(g, x, y, shut) {
  fluff(g, x, y + 1.5, 10, 8.4, FUR.l, 14); fluff(g, x, y + 1, 9.2, 7.8, FUR.w, 14);
  g.fillStyle = FUR.g; g.beginPath(); g.moveTo(x - 9, y + 1); g.bezierCurveTo(x - 10, y - 10, x - 3, y - 9.500, x - 1.2, y - 3); g.lineTo(x, y - 7.5); g.lineTo(x + 1.2, y - 3); g.bezierCurveTo(x + 3, y - 9.500, x + 10, y - 10, x + 9, y + 1); g.quadraticCurveTo(x + 5, y - 3.5, x, y - 2.5); g.quadraticCurveTo(x - 5, y - 3.5, x - 9, y + 1); g.fill();
  [-1, 1].forEach(s => { g.fillStyle = FUR.d; g.beginPath(); g.ellipse(x + s * 5.6, y - 6, 3.7, 2.1, s * .55, 0, 7); g.fill(); g.fillStyle = FUR.g; g.beginPath(); g.ellipse(x + s * 5.3, y - 6.7, 3.3, 1.5, s * .55, 0, 7); g.fill(); }); // öne katlı kulaklar
  if (shut === true) { g.strokeStyle = '#3a3f4a'; g.lineWidth = 1.2; g.lineCap = 'round'; [-3.8, 3.8].forEach(o => { g.beginPath(); g.arc(x + o, y + .6, 2, .15 * Math.PI, .85 * Math.PI); g.stroke(); }); }
  else [-3.8, 3.8].forEach(o => { g.fillStyle = '#e8a21c'; g.beginPath(); g.arc(x + o, y + 1, 2.5, 0, 7); g.fill(); g.fillStyle = '#1d1f26'; g.beginPath(); g.arc(x + o, y + 1, 1.6, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + o - .7, y + .2, .7, 0, 7); g.fill(); if (shut === .5) { g.fillStyle = FUR.l; g.beginPath(); g.arc(x + o, y + .9, 2.9, Math.PI, 0); g.lineTo(x + o + 2.9, y + 1.5); g.lineTo(x + o - 2.9, y + 1.5); g.fill(); g.strokeStyle = '#3a3f4a'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + o - 2.7, y + 1.6); g.lineTo(x + o + 2.7, y + 1.6); g.stroke(); } });
  g.fillStyle = '#ef8fa4'; g.beginPath(); g.moveTo(x - 1.3, y + 3.6); g.lineTo(x + 1.3, y + 3.6); g.lineTo(x, y + 5); g.fill();
  g.strokeStyle = 'rgba(70,76,90,.5)'; g.lineWidth = .6; g.beginPath(); [-1, 1].forEach(s => [0, 1.8].forEach(o => { g.moveTo(x + s * 4, y + 4 + o); g.lineTo(x + s * 12, y + 3 + o * 1.6); })); g.stroke();
}
function drawDobiAt(g, mode, t, shut) {
  g.fillStyle = 'rgba(20,22,35,.22)'; g.beginPath(); g.ellipse(0, 0, mode === 'sit' ? 11 : 15, 5, 0, 0, 7); g.fill();
  if (mode === 'sleep') {
    const b = 1 + Math.sin(t * 1.8) * .035; g.save(); g.scale(1, b);
    fluff(g, 1, -7, 15, 7.6, FUR.l, 18); fluff(g, 1, -7.500, 14, 7, FUR.w, 18); fluff(g, 5, -9.500, 8.500, 4.500, FUR.g); g.restore();
    dobiTail(g, [13, -5, 9, 1.5, -1, -1.5]); dobiHead(g, -7, -8, true);
    g.fillStyle = '#fff'; g.strokeStyle = '#1d2440'; g.lineWidth = 2.5; g.textAlign = 'center'; [0, 1, 2].forEach(i => { const k = (t * .45 + i / 3) % 1; g.globalAlpha = Math.sin(k * Math.PI); g.font = `900 ${7 + k * 6}px Arial`; g.strokeText('z', -12 - k * 9 + Math.sin(t * 2 + i) * 2, -19 - k * 20); g.fillText('z', -12 - k * 9 + Math.sin(t * 2 + i) * 2, -19 - k * 20); }); g.globalAlpha = 1;
  } else if (mode === 'drowsy') { // uykusundan başını hafifçe kaldırıp süzük süzük bakar
    fluff(g, 1, -7, 15, 7.6, FUR.l, 18); fluff(g, 1, -7.5, 14, 7, FUR.w, 18); fluff(g, 5, -9.5, 8.5, 4.5, FUR.g); dobiTail(g, [13, -5, 9, 1.5, -1, -1.5]);
    fluff(g, -6, -9, 6, 5, FUR.w, 10); g.save(); g.translate(-7, -14.5 + Math.sin(t * 1.3) * .6); g.rotate(-.1 + Math.sin(t * .9) * .05); dobiHead(g, 0, 0, .5); g.restore();
  } else if (mode === 'belly') { // sırt üstü, göbek yukarıda
    const w = Math.sin(t * 3.2) * .05, b = Math.sin(t * 6) * .25; g.save(); g.rotate(w); dobiTail(g, [12, -4, 20, -2, 22 + Math.sin(t * 5) * 2, -9]);
    fluff(g, 2, -7, 14.5, 7.4, FUR.g, 18); fluff(g, 1.5, -9, 12.6, 6.2, FUR.l, 18); fluff(g, 1.5, -9.6 + b, 11.4, 5.6, '#fffdf8', 18); g.fillStyle = 'rgba(244,170,180,.35)'; g.beginPath(); g.ellipse(2.5, -11 + b, 5, 2.4, 0, 0, 7); g.fill();
    g.lineCap = 'round'; [[-6, -13, -7.5, -20, 0], [-1.5, -14, -1, -21.5, 1.6], [7, -13, 8.5, -19.5, 3.1], [11, -10.5, 14.5, -16.5, 4.4]].forEach(([x1, y1, x2, y2, o]) => { const s = Math.sin(t * 4 + o) * 1.3; [[FUR.l, 5.4], [FUR.w, 4.2]].forEach(([k, l]) => { g.strokeStyle = k; g.lineWidth = l; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(x1 - 1, (y1 + y2) / 2, x2 + s, y2); g.stroke(); }); g.fillStyle = '#f3a3b2'; g.beginPath(); g.ellipse(x2 + s, y2 - .6, 1.3, 1, 0, 0, 7); g.fill(); });
    g.save(); g.translate(-13, -8); g.rotate(-1.25 + Math.sin(t * 2.2) * .12); dobiHead(g, 0, 0, true); g.restore(); g.restore();
  } else if (mode === 'leap') { // ön patiler kelebeğe uzanır
    g.save(); g.translate(0, -8); g.rotate(.5); dobiTail(g, [11, -4, 20, 2, 25, -4]); g.lineCap = 'round'; g.lineWidth = 4.4;
    [[8, 0, 17, 4, FUR.l], [9, -1, 18.5, 1, FUR.w], [-9, -6, -21, -11, FUR.l], [-9, -3, -22, -6, FUR.w]].forEach(([a, b, x, y, k]) => { g.strokeStyle = k; g.beginPath(); g.moveTo(a, b); g.lineTo(x, y); g.stroke(); });
    fluff(g, 1, -4, 14, 6, FUR.l, 16); fluff(g, 1, -4.8, 13.4, 5.5, FUR.w, 16); fluff(g, 4, -7, 8.8, 3.4, FUR.g); g.save(); g.translate(-12, -11); g.rotate(-.35); dobiHead(g, 0, 0, false); g.restore(); g.restore();
  } else if (mode === 'gerin') { // popo havada, ön patiler ileri, esner
    const k = Math.sin(Math.PI * Math.min(1, Math.max(0, t / 3.2))); // bir kez gerinip geri gelir
    dobiTail(g, [8, -14 - 3 * k, 15, -27 - 4 * k, 11 + Math.sin(t * 3) * 2, -33 - 4 * k]); // kuyruk dimdik
    g.lineCap = 'round'; g.lineWidth = 4.2;
    [[4, FUR.l], [8, FUR.w]].forEach(([x, c]) => { g.strokeStyle = c; g.beginPath(); g.moveTo(x, -14 - 4 * k); g.lineTo(x + 1.5, -1.5); g.stroke(); }); // arka bacaklar dimdik, popo havada
    g.save(); g.translate(-1, -9.5 - 2 * k); g.rotate(-.42 - .12 * k); fluff(g, 0, 0, 12.5, 5.4, FUR.l, 16); fluff(g, 0, -.8, 12, 4.8, FUR.w, 16); fluff(g, 4, -2.6, 7, 3, FUR.g); g.restore();
    [[-9, FUR.l, 0], [-7, FUR.w, .8]].forEach(([x, c, o]) => { g.strokeStyle = c; g.beginPath(); g.moveTo(x, -4.5); g.lineTo(x - 13 - 5 * k, -1.6 + o); g.stroke(); g.fillStyle = FUR.w; g.beginPath(); g.ellipse(x - 13.5 - 5 * k, -1.3 + o, 2.8, 1.7, 0, 0, 7); g.fill(); g.strokeStyle = FUR.l; g.lineWidth = .8; g.stroke(); g.lineWidth = 4.2; }); // ön patiler ileri uzanır
    dobiHead(g, -11, -5.5, k > .55);
    if (k > .55) { g.fillStyle = '#5a1f28'; g.beginPath(); g.ellipse(-11, -.2, 1.6, 1.3 * (k - .4) * 2, 0, 0, 7); g.fill(); } // esner
  } else if (mode === 'yala') { // oturup patisini yalar
    const l = (Math.sin(t * 7) + 1) / 2;
    dobiTail(g, [8, -4, 20, -1, 16 + Math.sin(t * 1.2) * 1.5, -10]);
    fluff(g, 0, -8, 10, 8.6, FUR.l, 15); fluff(g, 0, -9, 9.4, 8.4, FUR.w, 15); fluff(g, 6, -10, 4, 5.5, FUR.g, 9);
    g.fillStyle = FUR.w; g.beginPath(); g.ellipse(2, -1.5, 3, 2.2, 0, 0, 7); g.fill(); g.strokeStyle = FUR.l; g.lineWidth = .8; g.stroke(); // yerdeki pati
    fluff(g, -1, -13, 7.5, 5.5, '#ffffff', 12);
    g.save(); g.translate(-1, -21); g.rotate(-.28); dobiHead(g, 0, 0, true); g.restore();
    g.fillStyle = '#ef8fa4'; g.beginPath(); g.ellipse(-4.6, -15.6 + l * .8, 1.4, 1.1 + l * .5, -.3, 0, 7); g.fill(); // dil
    g.lineCap = 'round'; g.strokeStyle = FUR.l; g.lineWidth = 4.4; g.beginPath(); g.moveTo(-4, -8); g.lineTo(-6.5, -13.5 + l * 1.4); g.stroke(); g.strokeStyle = FUR.w; g.lineWidth = 3.4; g.stroke(); // kalkık pati
    g.fillStyle = '#f3a3b2'; g.beginPath(); g.ellipse(-6.8, -14.2 + l * 1.4, 1.3, 1, 0, 0, 7); g.fill();
  } else if (mode === 'walk' || mode === 'run') {
    const run = mode === 'run', q = t * (run ? 19 : 11), s = Math.sin(q) * (run ? 6 : 3.2), up = Math.abs(Math.cos(q)) * (run ? 2.6 : .8);
    dobiTail(g, [11, -12, 20, -14, 17 + Math.sin(t * 4) * 2, -25]);
    g.lineCap = 'round'; g.lineWidth = 4; [[-8, s, FUR.l], [8, -s, FUR.l], [-5, -s, FUR.w], [10, s, FUR.w]].forEach(([x, o, c]) => { g.strokeStyle = c; g.beginPath(); g.moveTo(x, -8); g.lineTo(x + o, -1.5); g.stroke(); });
    fluff(g, 1, -10.500 - up, 13, 6.600, FUR.l, 16); fluff(g, 1, -11.500 - up, 12.600, 6, FUR.w, 16); fluff(g, 4, -14 - up, 8.500, 3.600, FUR.g); fluff(g, -8, -12 - up, 5.5, 5.5, FUR.w, 10); dobiHead(g, -12, -18 - up, shut);
  } else {
    dobiTail(g, [8, -4, 20, -1, 16 + Math.sin(t * 1.6) * 2.5, -10]);
    fluff(g, 0, -8, 10, 8.600, FUR.l, 15); fluff(g, 0, -9, 9.4, 8.4, FUR.w, 15); fluff(g, 6, -10, 4, 5.5, FUR.g, 9); g.fillStyle = FUR.w; [-4, 2].forEach(x => { g.beginPath(); g.ellipse(x, -1.5, 3, 2.2, 0, 0, 7); g.fill(); g.strokeStyle = FUR.l; g.lineWidth = .8; g.stroke(); });
    fluff(g, -1, -13, 7.500, 5.500, '#ffffff', 12); dobiHead(g, -1, -22 + Math.sin(t * 1.5) * .4, shut);
  }
}
function drawDobi(g) {
  const t = performance.now() / 1000, [a, b] = iso(dobi.x, dobi.y, dobi.z); g.save(); g.translate(a, b); g.scale(dobi.flip ? -.95 : .95, .95);
  if (dobi.flip && (dobi.mode === 'sleep' || dobi.mode === 'drowsy')) g.scale(-1, 1); // z harfleri ters dönmesin
  drawDobiAt(g, dobi.jump && dobi.jump.h ? 'leap' : dobi.mode, dobi.mode === 'gerin' ? t - dobi.t0 : t, (dobi.happy > 0 && dobi.mode !== 'run') || Math.sin(t * .9) > .985); g.restore();
}

/* ---------- Dükkâna yerleşme ---------- */
function initDobi() {
  if (!S.dobiGift && kediSahip()) { // koltuğu yoksa Dobi kendi koltuğuyla gelir
    const n = gridSize(), cand = []; let spot = null; // önce sol duvarın yola yakın, açık tarafı
    for (let y = n - 3; y >= 0; y--) cand.push({ t: 'kanepe', x: 0, y, r: 1 }); for (let x = n - 3; x >= 0; x--) cand.push({ t: 'kanepe', x, y: 0, r: 0 }); for (let y = 1; y < n; y++) for (let x = 1; x < n; x++) cand.push({ t: 'kanepe', x, y, r: 0 });
    if (!countItems('kanepe')) spot = cand.find(c => canPlace(c.t, c.x, c.y, c.r) && around(c).length > 1) || null;
    if (spot) S.items.push(Object.assign({ id: S.nextId++ }, spot));
    S.dobiGift = true; save();
    pending.push(() => { openPanel('Dükkâna Dobi geldi!', `<div class="big"><canvas id="dobicv"></canvas><p>Beyaz gri, uzun tüylü bir Scottish Fold. ${spot ? 'Koltuğunu da yanında getirdi.' : ''}</p><p>Gezer, miyavlar, koltukta uyur. Onu seven müşteri %${PET_BONUS * 100} fazla öder. Tıklarsan göbeğini sevdirir.</p><button class="go" data-act="close">Hoş geldin Dobi</button></div>`, 'small'); const c = $('dobicv'), g = c.getContext('2d'); c.width = 440; c.height = 300; g.translate(225, 250); g.scale(7, 7); drawDobiAt(g, 'sit', 0, false); });
  }
  const c = couches()[0], cell = c && around(c)[0]; if (cell) { dobi.x = cell[0] + .5; dobi.y = cell[1] + .5; } else settle();
}
