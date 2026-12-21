'use strict';
// Altın Bijon: parayla alınamayan, zor kazanılan jeton. Sadece özel arabalara harcanır.
// price: tamir ve modifiye masrafının hesaplandığı değer, token: satış fiyatı (Altın Bijon)
const SPECIALS = { // base: hangi gerçek arabanın gövdesi
  altin:   { base: 'murat', name: 'Altın Murat 131', desc: 'Baştan sona altın kaplama mahalle efsanesi', token: 50, perf: 380, c: '#e8b430', fx: 'gold', glow: '#ffd75a', rim: 3 },
  hayalet: { base: 'bmw', name: 'Hayalet M4', desc: 'Bir görünür bir kaybolur', token: 100, perf: 560, c: '#bfeff5', fx: 'ghost', glow: '#7df3ff', rim: 1 },
  disko:   { base: 'vosvos', img: 'disko', name: 'Disko Vosvos', desc: 'Renk renk yanar, parti nerede o orada', token: 175, perf: 700, c: '#e86a9e', fx: 'rainbow', glow: '#ff4fd0', rim: 3 },
  uzay:    { base: 'bugatti', name: 'Uzay Mekiği Chiron', desc: 'Yere değmez, havada süzülür', token: 300, perf: 950, c: '#e8edf2', fx: 'hover', glow: '#38e0ff', rim: 1 },
  ejder:   { base: 'lambo', name: 'Kızıl Ejder Veneno', desc: 'Egzozundan alev püskürtür, rakibi yoktur', token: 500, perf: 1250, c: '#b3122a', fx: 'flame', glow: '#ff6a1f', rim: 3 },
};
Object.entries(SPECIALS).forEach(([k, m]) => { const { W, wheels, r, img, rims, body, cabin } = MODELS[m.base]; MODELS[k] = Object.assign({ price: 80000, lvl: 99, W, wheels, r, img, rims, body, cabin }, m); });
// Caddeden geçen arabaların binde ikisi özel arabadır, pahalı olan daha da seyrek
const ROAD_SPECIAL = .002;
function roadCar() {
  if (Math.random() >= ROAD_SPECIAL) return { m: pickCar('road'), c: pick(COLORS), rim: Math.floor(Math.random() * 3) };
  const L = Object.keys(SPECIALS), w = k => 1 / SPECIALS[k].token; let roll = Math.random() * L.reduce((a, k) => a + w(k), 0);
  return specialLook(L.find(k => (roll -= w(k)) <= 0) || L[0]);
}
const isSpecial = c => !!MODELS[c.m].token;
const specialLook = k => ({ m: k, c: MODELS[k].c, rim: MODELS[k].rim, spoiler: 0 });
const BOLT = '<svg class="bolt" viewBox="0 0 24 24" aria-label="Altın Bijon"><path d="M6.5 2.5h11L23 12l-5.500 9.500h-11L1 12z" fill="#ffc629" stroke="#8a5a00" stroke-width="2"/><circle cx="12" cy="12" r="4.500" fill="#8a5a00"/></svg>';

/* ---------- Kazanma ---------- */
const DUEL_LVL = 5, DUEL_TRIES = 2, SOLD_STEP = 25, FLAWLESS = 98, RIVAL_TOKENS = { 4: 1, 7: 1, 9: 3 };
function earnToken(n, why) { S.tokens += n; S.tok.total += n; save(); emit('change'); emit('token', { n, why }); }
// Hurdalıktan alınıp ustaya verilmeden kusursuz yapılan her model bir kez kazandırır
function checkRestore(c) {
  if (!c.wreck || c.pro || c.cond < FLAWLESS || S.tok.models.includes(c.m)) return;
  S.tok.models.push(c.m); earnToken(1, `Hurda ${MODELS[c.m].name} senin elinde kusursuz oldu`);
}
function duelState() {
  const d = dayKey(new Date()); if (S.tok.day !== d) Object.assign(S.tok, { day: d, tries: 0, won: false });
  return S.tok;
}
const duelRival = car => ({ name: 'Bijon Baronu', car: 'ejder', c: '#2a2d34', perf: Math.round(carPerf(car) * (1.05 + .012 * ['sanz', 'debri', 'sus', 'hafif'].reduce((a, k) => a + car.up[k], 0)) + 35), skill: .96, prize: 0, duel: true });
function buySpecial(k) {
  const d = MODELS[k]; if (S.cars.some(c => c.m === k)) return null;
  if (S.tokens < d.token) { emit('toast', `${d.token - S.tokens} Altın Bijon daha lazım`); emit('sfx', 'no'); return null; }
  S.tokens -= d.token;
  const c = Object.assign(newCar(S.nextId++, k, d.c), { rim: d.rim, spoiler: 0, paid: 0 });
  S.cars.push(c); const spot = S.items.find(i => i.t === 'park' && !i.car); if (spot) spot.car = c.id;
  addXp(100); save(); emit('change'); emit('sfx', 'level'); return c;
}

/* ---------- Efektler ---------- */
function hueHex(h) { const f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (.56 - .4 * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); }
function fxLook(look, m, t) {
  const o = Object.assign({}, look); if (!o.neon) o.glow = m.glow;
  if (m.fx === 'rainbow') { o.c = hueHex(Math.floor(t * 12) % 36 * 10); o.glow = hueHex((Math.floor(t * 12) + 12) % 36 * 10); }
  return o;
}
function star(g, x, y, r) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? r * .28 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); }
function flame(g, a, b) { const f = k => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], nx = -(b[1] - a[1]) * .22, ny = (b[0] - a[0]) * .22; [['#ff4a1f', 1, 1], ['#ffb52e', .7, .65], ['#fff3b8', .42, .35]].forEach(([c, L, w]) => { const p = f(L); g.fillStyle = c; g.beginPath(); g.moveTo(a[0] + nx * w, a[1] + ny * w); g.quadraticCurveTo(...f(L * .6), ...p); g.quadraticCurveTo(...f(L * .6), a[0] - nx * w, a[1] - ny * w); g.closePath(); g.fill(); }); }
const twinkle = (t, i) => Math.max(0, Math.sin(t * 2.2 + i * 2.1));
function jet(g, x, y, r) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, '#d8fbff'); q.addColorStop(.3, '#38e0ffcc'); q.addColorStop(1, '#38e0ff00'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
function drawCar(g, x, y, z, dir, look) {
  const m = MODELS[look.m]; if (!m.fx) { drawCarBase(g, x, y, z, dir, look); return; }
  const t = performance.now() / 1000, s = dir < 2 ? 1 : -1, at = (l, w, h) => dir % 2 ? iso(x + w, y + s * l, z + h) : iso(x + s * l, y + w, z + h), fire = () => [-.3, .3].forEach((w, i) => flame(g, at(rearX(m) + .04, w, .24), at(rearX(m) - 1 - .18 * Math.sin(t * 21 + i * 2), w, .34)));
  g.save();
  if (m.fx === 'ghost') g.globalAlpha *= .58 + .3 * Math.sin(t * 1.6);
  if (m.fx === 'hover') z += .14 + .05 * Math.sin(t * 2.4);
  if (m.fx === 'flame' && s > 0) fire();
  if (m.fx === 'ghost') [.5, .27].forEach((d, i) => { g.save(); g.globalAlpha *= .13 + i * .1; drawCarBase(g, dir % 2 ? x : x - s * d, dir % 2 ? y - s * d : y, z, dir, look); g.restore(); }); // arkasında kalan iz
  drawCarBase(g, x, y, z, dir, fxLook(look, m, t));
  if (m.fx === 'flame' && s < 0) fire();
  if (m.fx === 'gold') { g.fillStyle = '#fffbe0'; [[-.9, .5, .5], [.8, .3, .5], [-.2, .4, .92], [.2, .54, .4], [-.5, .54, .3]].forEach((p, i) => star(g, ...at(...p), 9 * twinkle(t, i))); }
  if (m.fx === 'hover') { g.globalCompositeOperation = 'lighter'; m.wheels.forEach(l => jet(g, ...at(l, m.W / 2 - .06, -.08), 15 + 2 * Math.sin(t * 9 + l))); }
  if (m.fx === 'rainbow') for (let i = 0; i < 7; i++) { const a = t * 1.3 + i * .9; g.fillStyle = hueHex((i * 52 + t * 90) % 360); star(g, ...at(Math.cos(a) * 1.15, Math.sin(a) * .85, .5 + .45 * Math.sin(t * 2 + i * 1.7)), 3.2 + 2.4 * twinkle(t * 1.5, i)); }
  g.restore();
}
function drawCarSide(g, look, spin) {
  const m = MODELS[look.m]; if (!m.fx) { drawCarSideBase(g, look, spin); return; }
  const t = performance.now() / 1000; g.save();
  if (m.fx === 'ghost') g.globalAlpha *= .58 + .3 * Math.sin(t * 1.6);
  if (m.fx === 'hover') g.translate(0, .1 + .03 * Math.sin(t * 2.4));
  if (m.fx === 'flame') flame(g, [rearX(m), .26], [rearX(m) - .55 - .15 * Math.sin(t * 21), .28]);
  if (m.fx === 'ghost') [.5, .27].forEach((d, i) => { g.save(); g.globalAlpha *= .13 + i * .1; g.translate(-d, 0); drawCarSideBase(g, look, spin); g.restore(); });
  drawCarSideBase(g, fxLook(look, m, t), spin);
  if (m.fx === 'hover') { g.save(); g.globalCompositeOperation = 'lighter'; m.wheels.forEach(l => jet(g, l, 0, .3)); g.restore(); }
  if (m.fx === 'rainbow') for (let i = 0; i < 8; i++) { const a = t * 1.3 + i * .8; g.fillStyle = hueHex((i * 45 + t * 90) % 360); star(g, Math.cos(a) * 1.25, .62 + .55 * Math.sin(a * 1.3 + i), .05 + .035 * twinkle(t * 1.5, i)); }
  if (m.fx === 'gold') { g.fillStyle = '#fffbe0'; [[-.9, .45], [.8, .42], [-.2, .88], [.2, .3]].forEach((p, i) => star(g, ...p, .13 * twinkle(t, i))); }
  g.restore();
}
// Menüde hareketli gösterim
function animateLive() { document.querySelectorAll('#pbody canvas[data-live]').forEach(c => { const r = c.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) thumb(c, 'car', JSON.parse(c.dataset.car)); }); drawStage(); }

/* ---------- Ekranlar ---------- */
const liveCanvas = look => carCanvas(look).replace('<canvas ', '<canvas data-live ');
function specialPanel() {
  const d = duelState(), streak = S.daily.streak % 7, left = Object.keys(MODELS).filter(k => !MODELS[k].gem && !MODELS[k].token).length;
  const way = (t, n, p) => `<li><span>${t}</span><em>${n} ${BOLT}</em><small>${p}</small></li>`;
  openPanel('Arabalarım', `${carTabs('special')}<div class="vault"><div class="bank">${BOLT}<b>${S.tokens}</b><span>Altın Bijon. Parayla satılmaz, ustalıkla kazanılır.</span></div>
    <div class="cards">${Object.keys(SPECIALS).map(k => { const m = MODELS[k], own = S.cars.find(c => c.m === k); return `<div class="card">${liveCanvas(specialLook(k))}<b>${m.name}</b><small>${m.desc}</small><small class="hp">${m.perf} beygir</small>${own ? `<button data-act="tune" data-id="${own.id}" class="full">Senin, garajda gör</button>` : `<button class="gold" data-act="buyspecial" data-id="${k}">${BOLT} ${m.token}</button>`}</div>`; }).join('')}</div>
    <h3>Nasıl kazanılır?</h3><ul class="ways">
    ${way('Bijon Baronu\'nu yen', 1, S.lvl < DUEL_LVL ? `Seviye ${DUEL_LVL}\'te açılır` : d.won ? 'Bugün yendin, yarın yine gel' : `Günde bir kez kazanılır, bugün ${DUEL_TRIES - d.tries} hakkın var`)}
    ${way(`Hurdalıktan aldığın arabayı kendi elinle %${FLAWLESS} ve üstüne çıkar`, 1, `Her modelden bir kez, ${S.tok.models.length} / ${left}. Ustaya yaptırırsan sayılmaz`)}
    ${way('Şahbaz Murat ve Boğa Bekir\'i yen', 1, `İlk yenişte, her biri için. Yendiğin rakip: ${S.beaten} / 10`)}
    ${way('Efsane Usta\'yı yen', 3, 'İlk yenişte')}
    ${way('7 gün üst üste gel', 1, `Bu turda ${streak} / 7 gün`)}
    ${way('5 seviyede bir', 1, `Sıradaki: seviye ${Math.ceil((S.lvl + 1) / 5) * 5}`)}
    ${way(`${SOLD_STEP} araba sat`, 1, `Bu turda ${S.stats.sold % SOLD_STEP} / ${SOLD_STEP}`)}</ul>
    <p><small>Özel arabalar yarışır, modifiye edilir ve sergilenir ama satılamaz.</small></p></div>`);
}
function duelHtml() {
  const d = duelState(), kilit = S.lvl < DUEL_LVL, out = d.won || d.tries >= DUEL_TRIES;
  return `<div class="duel">${liveCanvas({ m: 'ejder', c: '#2a2d34', rim: 3 })}<div><b>Bijon Baronu</b><small>Arabana göre güçlenir, hata affetmez. ${kilit ? '' : d.won ? 'Bugünlük yendin!' : `Bugün ${DUEL_TRIES - d.tries} hakkın var.`}</small></div>${kilit ? lock(DUEL_LVL) : out ? '<span class="lock">Yarın gel</span>' : `<button class="gold" data-act="duel">Meydan oku, 1 ${BOLT}</button>`}</div>`;
}
const SPECIAL_ACT = {
  special: () => showPanel(specialPanel),
  buyspecial: d => { const c = buySpecial(d.id); if (c) openPanel('Efsane artık senin!', `<div class="big show">${liveCanvas(c)}<p><b>${MODELS[c.m].name}</b> garajına katıldı.</p><button class="go" data-act="tune" data-id="${c.id}">İncele</button> <button data-act="race" data-id="${c.id}">Yarışa çık</button></div>`, 'small'); },
  duel: () => {
    const d = duelState(), car = carById(raceCar); if (S.lvl < DUEL_LVL || d.won || d.tries >= DUEL_TRIES) return;
    if (!useFuel()) { toast('Benzin bitti, biraz bekle'); sfx('no'); return; }
    d.tries++; save(); audio(); closePanel(); startRace(car, -1, duelRival(car));
  },
};
