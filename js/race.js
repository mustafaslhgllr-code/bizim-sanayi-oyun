'use strict';
// 400 metre drag yarışı: ışıkta kalk, ibre yeşildeyken vites at.
const RACE_LEN = 400, GEAR_TOP = [.3, .5, .7, .87, 1.08], GEAR_PULL = [1, .78, .6, .47, .36];
const GREEN = [.84, .95];

const makeRunner = (look, perf, u = {}) => ({ look, perf, grip: 1 + .05 * (u.tires || 0) + .025 * (u.sus || 0), launch: 1 + .05 * (u.debri || 0), light: 1 + .02 * (u.hafif || 0), shift: 1 - .18 * (u.sanz || 0), green: GREEN[0] - .012 * (u.sanz || 0), nitroLeft: (u.nitro || 0) * .8, nitroOn: false, v: 0, x: 0, g: 0, cut: 0, spin: 0, go: false, time: 0 });
const carRunner = c => makeRunner(c, carPerf(c), Object.assign({}, c.up, { tires: c.up.tires - (100 - c.parts.lastik) * .03 }));
function runStats(r) { // kusursuz sürüşle 400 metre: süre, 0-100, son hız
  r.go = true; let t100 = 0; for (let i = 0; i < 6000 && r.x < RACE_LEN; i++) { stepRunner(r, .01); if (!t100 && r.v >= 27.78) t100 = r.time; if (r.x > 30) r.nitroOn = true; if (rpmOf(r) >= .9) shiftGear(r); }
  return { t: r.time, t100, top: Math.round(topSpeed(r) * GEAR_TOP[4] * 3.6) };
}
const topSpeed = r => 34 + r.perf * .085;
const rpmOf = r => r.v / (topSpeed(r) * GEAR_TOP[r.g]);
function stepRunner(r, dt) {
  if (!r.go) return;
  if (r.x < RACE_LEN) r.time += dt;
  const rpm = rpmOf(r), torque = rpm < .8 ? .55 + .56 * rpm : rpm < 1 ? 1 - (rpm - .8) * 1.2 : 0;
  let a = (4.5 + r.perf * .022) * GEAR_PULL[r.g] * torque * (r.g < 2 ? r.grip : 1) * (r.g ? 1 : r.launch) * r.light;
  if (r.cut > 0) { r.cut -= dt; a = -1; }
  if (r.nitroOn && r.nitroLeft > 0) { r.nitroLeft -= dt; a += 5; }
  r.v = Math.max(0, Math.min(r.v + a * dt, topSpeed(r) * GEAR_TOP[r.g] * 1.02));
  r.x += r.v * dt; r.spin -= r.v * dt * 1.4;
}
function shiftGear(r) {
  if (r.g >= GEAR_TOP.length - 1 || r.cut > 0) return null;
  const rpm = rpmOf(r); r.g++;
  if (rpm >= r.green && rpm <= GREEN[1]) { r.cut = .06 * r.shift; r.v *= 1.02; return 'MÜKEMMEL!'; }
  if (rpm >= .7) { r.cut = .22 * r.shift; return rpm > GREEN[1] ? 'Geç kaldın' : 'İyi'; }
  r.cut = .5 * r.shift; return 'Çok erken!';
}
function stepRival(r, dt, skill) {
  stepRunner(r, dt);
  if (r.go && r.aim === undefined) r.aim = .9 + (Math.random() - .5) * (1 - skill) * .5;
  if (r.go && rpmOf(r) >= Math.min(r.aim, .99)) { shiftGear(r); r.aim = undefined; }
}

let race = null;
// Tam ekran oyunlardan biri (drag, drift, park) açık mı? Açıkken garaj bekler.
const tamOyun = () => !!((typeof drg !== 'undefined' && drg) || (typeof drf !== 'undefined' && drf) || (typeof prk !== 'undefined' && prk));
// Yeni drag oyunu (drag.js) bitince sonucu buraya verir: ödül, yıpranma, görevler ve sonuç penceresi eskisi gibi işler.
// sure: 400 metreyi bitirdiyse saniye, bitirmediyse 0. fis: yarış fişi (dragFisHtml ile sonuç penceresinde gösterilir).
function raceSonuc(car, idx, rv, win, sure, fis) { race = { idx, rv, me: { look: car, x: sure ? RACE_LEN : 0, time: sure || 0, fis } }; finishRace(win); }
function startRace(car, idx, rv = RIVALS[idx]) {
  if (typeof dragBaslat === 'function') { dragBaslat(car, idx, rv); return; } // yeni drag oyunu
  const now = performance.now();
  race = {
    idx, rv, skill: rv.skill, me: carRunner(car),
    foe: makeRunner({ m: rv.car, c: rv.c, rim: 1, spoiler: rv.perf > 200 && !rv.duel ? wingAt(rv.car, 2) : 0 }, rv.perf, { tires: 2 }),
    greenAt: now + 3200 + Math.random() * 900, t0: now, msg: '', msgT: 0, foul: 0, done: false, reaction: .2 + (1 - rv.skill) * .45,
  };
  document.getElementById('race').hidden = false;
  document.getElementById('raceNitro').hidden = !car.up.nitro;
  document.getElementById('raceShift').textContent = 'GAZ';
}
function raceSay(t) { race.msg = t; race.msgT = 1; }
function racePress() {
  if (!race || race.done) return;
  const me = race.me, now = performance.now();
  if (!me.go) {
    if (now < race.greenAt) { if (!race.foul) { race.foul = race.greenAt + 700; raceSay('Erken bastın!'); sfx('no'); } return; }
    if (race.foul && now < race.foul) return;
    me.go = true; raceSay(now - race.greenAt < 300 ? 'SÜPER KALKIŞ!' : 'Bas gaza!');
    if (now - race.greenAt < 300) me.v = 3;
    document.getElementById('raceShift').textContent = 'VİTES';
    return;
  }
  const r = shiftGear(me);
  if (r) { raceSay(r); sfx(r[0] === 'M' ? 'perfect' : 'shift'); }
}
function raceNitro() { if (race && race.me.go && race.me.nitroLeft > 0) race.me.nitroOn = true; }

function updateRace(dt) {
  const r = race, now = performance.now();
  if (r.done) return;
  if (now > r.greenAt + r.reaction * 1000) r.foe.go = true;
  if (r.foul && now > r.foul && !r.me.go) { r.me.go = true; document.getElementById('raceShift').textContent = 'VİTES'; }
  for (let i = 0; i < 4; i++) { stepRunner(r.me, dt / 4); stepRival(r.foe, dt / 4, r.skill); }
  r.msgT -= dt * .9;
  engineSound(r.me.go ? rpmOf(r.me) : .25 + Math.sin(now / 200) * .05);
  if (r.me.x >= RACE_LEN || r.foe.x >= RACE_LEN + 60) {
    r.done = true; engineSound(0);
    const win = r.me.x >= r.foe.x;
    setTimeout(() => finishRace(win), 900);
    raceSay(win ? 'KAZANDIN!' : 'KAYBETTİN'); sfx(win ? 'level' : 'no');
  }
}
function drawRace(g) {
  const { w, h, dpr } = view, r = race, now = performance.now();
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const px = Math.max(38, Math.min(100, w / 13, h / 8)), road = h * .5, camX = r.me.x;
  const sky = g.createLinearGradient(0, 0, 0, road); sky.addColorStop(0, '#2b2c63'); sky.addColorStop(.6, '#c85a7a'); sky.addColorStop(1, '#ffb661');
  g.fillStyle = sky; g.fillRect(0, 0, w, road);
  g.fillStyle = '#ffe2a0'; g.beginPath(); g.arc(w * .72, road - 50, 42, 0, 7); g.fill();
  [[.8, '#7b4474', 110, 150], [2.2, '#3f2f58', 70, 105]].forEach(([sp, c, bh, bw], k) => {
    g.fillStyle = c; const off = camX * sp;
    for (let i = Math.floor(off / bw) - 1; i < (off + w) / bw + 1; i++) {
      const H = bh * (.5 + Math.abs(Math.sin(i * 12.9 + k)) * .8), X = i * bw - off;
      g.fillStyle = c; g.fillRect(X, road - H, bw - 12, H);
      if (k) { g.fillStyle = '#ffd67a'; for (let a = 0; a < 3; a++) for (let b = 0; b < H / 24 - 1; b++) if (Math.sin(i * 7 + a * 3 + b * 5) > .1) g.fillRect(X + 12 + a * 26, road - H + 10 + b * 22, 11, 9); }
    }
  });
  g.fillStyle = '#4a505e'; g.fillRect(0, road, w, h - road); g.fillStyle = '#d9d3c4'; g.fillRect(0, road, w, 8);
  const laneH = Math.min(120, h * .17), m2p = px * .42, ox = w * .28;
  g.fillStyle = '#f4efe2'; for (let i = Math.floor((camX - 20) / 6) * 6; i < camX + w / m2p; i += 6) g.fillRect(ox + (i - camX) * m2p, road + laneH + 14, 3 * m2p, 5);
  const fin = ox + (RACE_LEN - camX) * m2p + px;
  for (let a = 0; a < 2; a++) for (let b = 0; b < 12; b++) { g.fillStyle = (a + b) % 2 ? '#fff' : '#111'; g.fillRect(fin + a * 14, road + 8 + b * laneH / 5.6, 14, laneH / 5.6); }
  const car = (run, y) => { g.save(); g.translate(ox + (run.x - camX) * m2p + (run.go && run.v < 12 ? Math.random() * 1.5 : 0), y); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0, 0, px * 1.35, 8, 0, 0, 7); g.fill(); g.scale(px, -px);
    if (run.nitroOn && run.nitroLeft > 0) { const L = .6 + Math.random() * .4; poly(g, [[-1.15, .2], [-1.15 - L, .26], [-1.15, .33]], '#38e0ff'); }
    drawCarSide(g, run.look, run.spin); g.restore(); };
  car(r.foe, road + laneH * .85); car(r.me, road + laneH * 1.85);

  // ilerleme çubuğu
  const bw = Math.min(520, w - 40), bx = (w - bw) / 2;
  g.fillStyle = 'rgba(20,24,46,.8)'; g.beginPath(); g.roundRect(bx - 12, 14, bw + 24, 46, 12); g.fill();
  g.fillStyle = '#6a7396'; g.fillRect(bx, 42, bw, 4);
  [[r.foe, r.rv.name, '#ff9a8a'], [r.me, 'Sen', '#ffc629']].forEach(([q, , c]) => { g.fillStyle = c; g.beginPath(); g.arc(bx + bw * Math.min(1, q.x / RACE_LEN), 44, 8, 0, 7); g.fill(); });
  g.font = '700 13px "Segoe UI", Arial'; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.fillStyle = '#ffc629'; g.fillText('Sen', bx, 31); g.textAlign = 'right'; g.fillStyle = '#ff9a8a'; g.fillText(r.rv.name, bx + bw, 31);

  // ışıklar
  if (now < r.greenAt + 900) {
    const el = (now - r.t0) / 1000, x = w / 2, y = h * .24;
    g.fillStyle = '#14182e'; g.beginPath(); g.roundRect(x - 92, y - 32, 184, 64, 14); g.fill();
    for (let i = 0; i < 4; i++) { const green = i === 3, lit = green ? now >= r.greenAt : el > .8 * (i + 1); g.fillStyle = lit ? (green ? '#5dff72' : '#ffb52e') : '#333a5c'; g.beginPath(); g.arc(x - 63 + i * 42, y, 16, 0, 7); g.fill(); }
    if (!r.me.go) { g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '700 17px "Segoe UI", Arial'; g.fillText(now < r.greenAt ? 'Yeşili bekle…' : 'ŞİMDİ BAS!', x, y + 58); }
  }
  // devir saati
  const R = Math.min(78, h * .13, w * .16), cx = w / 2, cy = h - R - 26, A = k => Math.PI * (.8 + 1.4 * k);
  g.fillStyle = '#14182e'; g.beginPath(); g.arc(cx, cy, R + 12, 0, 7); g.fill();
  const arc = (a, b, c) => { g.strokeStyle = c; g.lineWidth = 11; g.beginPath(); g.arc(cx, cy, R, A(a), A(b)); g.stroke(); };
  g.lineCap = 'butt'; arc(0, .7, '#4a5472'); arc(.7, r.me.green, '#ffb52e'); arc(r.me.green, GREEN[1], '#5dff72'); arc(GREEN[1], 1, '#ff4a3a');
  const rpm = Math.min(1, r.me.go ? rpmOf(r.me) : .2 + Math.sin(now / 160) * .03);
  g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(A(rpm)) * R * .9, cy + Math.sin(A(rpm)) * R * .9); g.stroke();
  g.textAlign = 'center'; g.fillStyle = '#ffc629'; g.font = '900 30px "Arial Black", Arial'; g.fillText(r.me.g + 1, cx, cy + R * .5);
  g.fillStyle = '#fff'; g.font = '700 14px "Segoe UI", Arial'; g.fillText(Math.round(r.me.v * 3.6) + ' km/s', cx, cy + R * .82);
  if (r.msgT > 0 || r.done) { g.globalAlpha = r.done ? 1 : Math.min(1, r.msgT * 2); g.font = `900 ${r.done ? 52 : 32}px "Arial Black", Arial`; g.lineWidth = 8; g.lineJoin = 'round'; g.strokeStyle = '#14182e'; g.strokeText(r.msg, w / 2, h * .42); g.fillStyle = '#ffc629'; g.fillText(r.msg, w / 2, h * .42); g.globalAlpha = 1; }
}
function finishRace(win) {
  const { idx, rv, me } = race, first = win && idx === S.beaten;
  race = null; document.getElementById('race').hidden = true;
  S.stats.races++; wearCar(me.look);
  let coins = 0, gems = 0;
  if (win && rv.duel) { S.stats.wins++; duelState().won = true; earnToken(1, 'Bijon Baronu\'nu yendin'); }
  else if (win) { S.stats.wins++; coins = first ? rv.prize : Math.round(rv.prize * .25); gems = first ? 2 : 0; if (first) { S.beaten++; if (RIVAL_TOKENS[idx]) earnToken(RIVAL_TOKENS[idx], `${rv.name} ilk kez yenildi`); } earn(coins, gems); }
  addXp(win ? (rv.duel ? 60 : 10 + idx * 8) : 4); save();
  emit('raceEnd', { win, coins, gems, first, rv, idx, time: me.x >= RACE_LEN ? me.time : 0, carId: me.look.id, fis: me.fis });
}
