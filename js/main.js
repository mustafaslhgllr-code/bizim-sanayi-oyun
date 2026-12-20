'use strict';
// Arayüz, dokunma/fare, ses ve oyun döngüsü.
const $ = id => document.getElementById(id);
const canvas = $('game'), ctx = canvas.getContext('2d');
const fmt = n => Math.floor(n).toLocaleString('tr-TR');
const esc = s => String(s).replace(/[&<>"'🪙⭐]/gu, c => `&#${c.codePointAt(0)};`);
const ic = (id, n = 24) => `<svg class="ic" viewBox="0 0 ${n} ${n}" aria-hidden="true"><use href="#i-${id}"/></svg>`, COIN = ic('coin'), STAR = ic('star');
const price = (n, gem) => `${gem ? STAR : COIN} ${fmt(n)}`;

/* ---------- Ses ---------- */
let ac = null, eng = null;
function audio() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } if (ac.state === 'suspended') ac.resume(); return ac; }
function tone(f, t, d, type = 'triangle', v = .12) { const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.001, s + d); o.connect(g).connect(ac.destination); o.start(s); o.stop(s + d); }
const SFX = { coin: [[880, 0, .09], [1320, .07, .18]], start: [[220, 0, .08, 'square', .05], [330, .08, .1, 'square', .05]], buy: [[523, 0, .1], [659, .08, .1], [784, .16, .2]], no: [[180, 0, .18, 'sawtooth', .06]], level: [[523, 0, .12], [659, .1, .12], [784, .2, .12], [1047, .3, .35]], shift: [[140, 0, .1, 'square', .07]], perfect: [[1047, 0, .08], [1568, .06, .15]] };
function sfx(n) { if (S.sound && audio()) { if (OZEL_SES[n]) OZEL_SES[n](); else SFX[n].forEach(a => tone(...a)); } }
let gurBuf = null; // beyaz gürültü (hidrolik tıslama, çekmece takırtısı)
function gurultu(t, d, f, v, tip = 'bandpass', q = 1) { if (!gurBuf) { gurBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const a = gurBuf.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(), b = ac.currentTime + t; s.buffer = gurBuf; s.loop = true; fl.type = tip; fl.frequency.value = f; fl.Q.value = q; g.gain.setValueAtTime(.0001, b); g.gain.exponentialRampToValueAtTime(v, b + Math.min(.03, d / 4)); g.gain.exponentialRampToValueAtTime(.0001, b + d); s.connect(fl).connect(g).connect(ac.destination); s.start(b); s.stop(b + d + .02); }
const OZEL_SES = {
  kasa() { // yazar kasa: çekmece takırtısı, zil, bozuk paralar
    gurultu(0, .07, 900, .25); gurultu(.05, .05, 300, .3, 'lowpass');
    [[2093, .18], [2637, .12], [3136, .08], [4186, .05]].forEach(([f, v]) => tone(f, .1, .6, 'sine', v));
    [[2600, .32], [3100, .39], [2850, .46]].forEach(([f, t]) => { tone(f, t, .09, 'triangle', .06); gurultu(t, .04, 6000, .05, 'highpass'); });
  },
  lift() { // hidrolik lift: motor vınlaması yükselir, sonunda tıslama ve kilit takırtısı
    const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(), b = ac.currentTime, d = 1.3; o.type = 'sawtooth'; o.frequency.setValueAtTime(55, b); o.frequency.linearRampToValueAtTime(95, b + d); f.type = 'lowpass'; f.frequency.value = 420;
    g.gain.setValueAtTime(.0001, b); g.gain.exponentialRampToValueAtTime(.09, b + .12); g.gain.setValueAtTime(.09, b + d - .15); g.gain.exponentialRampToValueAtTime(.0001, b + d); o.connect(f).connect(g).connect(ac.destination); o.start(b); o.stop(b + d + .05);
    gurultu(0, d, 180, .05, 'lowpass'); gurultu(d - .05, .45, 3500, .12, 'highpass'); [d + .02, d + .2].forEach(t => gurultu(t, .05, 500, .3, 'bandpass', 2));
  },
};
function engineSound(k) {
  if (!k || !S.sound) { if (eng) { eng.o.stop(); eng = null; } return; }
  if (!audio()) return;
  if (!eng) { const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(); o.type = 'sawtooth'; f.frequency.value = 700; g.gain.value = .05; o.connect(f).connect(g).connect(ac.destination); o.start(); eng = { o }; }
  eng.o.frequency.setTargetAtTime(45 + k * 150, ac.currentTime, .03);
}

/* ---------- Üst bilgiler ---------- */
function hud() {
  Object.entries({ coins: ['Para', fmt(S.coins)], gems: ['Yıldız', fmt(S.gems)], tokens: ['Altın Bijon', fmt(S.tokens)], charm: ['Bahşiş', `%${Math.round(tipRate() * 100)}`] }).forEach(([k, [n, v]]) => { setOdo(k, v); $(k).parentNode.setAttribute('aria-label', `${n}: ${v}, açıklamayı aç`); });
  $('charm').parentNode.hidden = !kediSahip(); // bahşiş göstergesi Dobi sahiplenilince açılır
  // seviye: devir saati
  const xn = xpNeed(S.lvl), xp = Math.min(1, S.xp / xn); $('lvl').textContent = S.lvl; $('lvl').style.fontSize = S.lvl > 99 ? '17px' : S.lvl > 9 ? '23px' : '27px';
  $('lvneedle').style.transform = `rotate(${270 * xp}deg)`; $('lvarc').style.strokeDasharray = `${100 * xp} 200`; [...$('xpbar').children].forEach((e, i) => e.classList.toggle('f', i < Math.floor(xp * 12 + .001)));
  $('xptext').textContent = `${fmt(S.xp)} / ${fmt(xn)} XP`; $('xpleft').textContent = `${fmt(xn - S.xp)} kaldı`; $('lv').setAttribute('aria-label', `Seviye ${S.lvl}, sonraki seviyeye ${xn - S.xp} XP kaldı`);
  $('rate').textContent = rate1(rating()); $('adleft').hidden = !S.promo;
  document.querySelectorAll('.badge').forEach(b => { b.textContent = offerCount(); b.hidden = !offerCount(); }); $('galLock').hidden = S.gal.open;
  drawQuests(); wallet();
  { const top = innerWidth <= 640 ? $('hud').getBoundingClientRect().bottom + 6 + 'px' : ''; $('quest').style.top = top; $('mapchip').style.top = top && (parseFloat(top) + 30 + 'px'); } // telefonda görevler göstergelerin altına
  if (infoOn) drawInfo();
}
let toastT;
function toast(t, ms = 2600) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), ms); }
on('queue', () => { if (redraw && redraw.fn === jobPanel && queue.length === 1) refreshPanel(); });
on('change', hud); on('toast', toast); on('sfx', sfx);
on('collect', ({ bay, coins, xp, review: r }) => { sfx('kasa'); toast(`${'★'.repeat(r.s)}${'☆'.repeat(5 - r.s)} ${r.n}: ${r.t}`, 4500); const [a, b] = bubblePos(bay); floats.push({ x: a, y: b, t: `+${fmt(coins)}`, c: '#ffc629', life: 1.2 }, { x: a, y: b + 22, t: `+${xp} XP`, c: '#9be8ff', life: 1.2 }); });
on('level', l => {
  sfx('level');
  pending.push(() => seviyePanel(l)); // tebrikler ve yeni açılanların özeti (ogretici.js)
});
on('token', ({ n, why }) => { sfx('perfect'); pending.unshift(() => openPanel('Altın Bijon kazandın!', `<div class="big show"><div class="coin">${BOLT}</div><p><b>+${n} Altın Bijon</b></p><p>${why}.</p><button class="gold" data-act="special">Özel arabalara bak</button> <button data-act="close">Devam</button></div>`, 'small')); });
on('raceEnd', r => {
  const next = r.first && RIVALS[r.idx + 1], fis = r.fis && typeof dragFisHtml === 'function' ? dragFisHtml(r.fis, r) : ''; // yeni drag: yarış fişi
  openPanel(r.win ? 'Kazandın!' : 'Bu sefer olmadı', `<div class="big">${fis || (r.time ? `<p>Süren: <b>${r.time.toFixed(2).replace('.', ',')} sn</b></p>` : '')}
    ${r.win && r.rv.duel ? `<p>Baron\'u dize getirdin: <b>+1</b> ${BOLT}</p>` : r.win ? `<p>Ödül: ${price(r.coins)}${r.gems ? ` ve ${price(r.gems, true)}` : ''}</p>${next ? `<p>Sıradaki rakip: <b>${next.name}</b></p>` : ''}` : `<p>${r.fis && r.fis.ipucu || 'Vitesi ibre yeşildeyken at. Yetmezse motoru güçlendir.'}</p>`}
    <button class="go" data-act="race">Yarışlara dön</button> <button data-act="close">Garaj</button></div>`, 'small');
});
const pending = []; // panel kapanınca sırayla açılacaklar

/* ---------- Paneller ---------- */
let redraw = null, lastFocus = null;
const PICONS = { 'Mağaza': 'store', 'Arabalarım': 'car', 'Gece yarışları': 'flag', 'Ayarlar': 'gear', 'Sıradaki araç': 'car', 'Galerim': 'chart', 'Usta Haritalar': 'chart', 'Hurdalık': 'scrap' };
const wallet = () => { $('pwal').innerHTML = `<span>${COIN}${fmt(S.coins)}</span><span>${STAR}${fmt(S.gems)}</span><span>${BOLT}${fmt(S.tokens)}</span>`; };
function openPanel(title, html, size) {
  closeInfo();
  if ($('modal').hidden) lastFocus = document.activeElement;
  $('modal').hidden = false; $('panel').className = size || ''; $('ptitle').textContent = title; $('pbody').innerHTML = html.replace(/🪙/gu, COIN).replace(/⭐/gu, STAR); redraw = null; wallet();
  $('picon').firstElementChild.setAttribute('href', `#i-${PICONS[title] || (size === 'mod' ? 'car' : 'tools')}`);
  $('pbody').querySelectorAll('canvas[data-car]').forEach(c => thumb(c, 'car', JSON.parse(c.dataset.car)));
  paintCrew();
  $('pbody').querySelectorAll('canvas[data-item]').forEach(c => thumb(c, 'item', c.dataset.item));
}
function showPanel(fn, ...a) { const top = redraw && redraw.fn === fn && redraw.a.join() === a.join() ? $('pbody').scrollTop : 0; fn(...a); redraw = { fn, a }; $('pbody').scrollTop = top; }
function refreshPanel() { if (redraw) showPanel(redraw.fn, ...redraw.a); }
function closePanel() {
  if (mg) { finishMini(.4); return; } // yarım kalan işi çırak tamamlar
  if (auc && !auc.done) { toast(auc.mode === 'buy' ? 'Önce müzayededen çekil' : 'Müzayede sürüyor, sonucu bekle'); return; }
  if (draftDirty() && redraw && redraw.fn === tunePanel) toast('Ön izlemeden çıktın, para ödenmedi'); draft = null;
  auc = null; $('modal').hidden = true; $('pbody').innerHTML = ''; redraw = null; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
const carCanvas = look => `<canvas data-car='${JSON.stringify(look)}'></canvas>`;
const lock = l => S.lvl < l ? `<span class="lock">${ic('lk', 32)}Seviye ${l}</span>` : '';

function jobPanel(bayId, i = 0) {
  const st = itemById(bayId), uy = st ? queue.filter(q => fits(st, q.need)) : queue, c = queue[i] && (!st || fits(st, queue[i].need)) ? queue[i] : uy[0], j = c && jobFor(c.need, c.m), seg = c && segOf(c.m);
  if (!c && queue.length && st) { openPanel(ITEMS[st.t].name, `<div class="big"><p>Kapıdaki müşterilerin derdi bu istasyonluk değil.</p><p><small>${ITEMS[st.t].name} şu işlere bakar: ${stJobs(st.t).map(x => `${x.name}${x.lvl > S.lvl ? ` (${x.lvl}. sv)` : ''}`).join(', ')}</small></p><button class="go" data-act="close">Tamam</button></div>`, 'small'); return; }
  if (!c) { openPanel('Sıradaki araç', `<div class="big"><p>Kapıda kimse yok. ${S.promo ? 'Reklamın yayında, müşteri yolda.' : 'Reklam verirsen müşteri çok daha sık gelir.'}</p><button class="go" data-act="map">${S.promo ? 'Haritayı aç' : 'Reklam ver'}</button></div>`, 'small'); return; }
  const pay = jobPay(j) * (1 + extraPay(j, c));
  openPanel('Sıradaki araç', `<div class="big next">${carCanvas({ m: c.m, c: c.c })}<p><b>${MODELS[c.m].name}</b>, ${seg.name}</p><p class="quote">“${c.say || j.say}”</p>${c.to ? wishHtml(c.to) : ''}
    <div class="need"><i>${j.icon}</i><div><b>${j.name}</b><small>${fmtTime(jobSeconds(j))}, ${j.xp} XP</small></div><em>${fmt(pay)} - ${fmt(pay * (1 + CRAFT_BONUS))} 🪙</em></div>
    <p><small>${seg.note}. İşçiliğin ne kadar iyiyse o kadar çok öder${c.ad ? `. Reklamı görüp gelmiş, ücrete +%${Math.round(c.ad * 100)} eklendi` : ''}${c.pet && j.tip ? `. Dobi\'yi sevdi, +%${PET_BONUS * 100}` : ''}</small></p>
    <label class="handl"><input type="checkbox" data-act="hands" ${S.hands ? 'checked' : ''}> İşi elimle yapacağım <small>Kapalıysa ekip yapar</small></label>
    <button class="go" data-act="job" data-bay="${bayId}" data-i="${queue.indexOf(c)}">İşi al</button> <button data-act="sendaway" data-i="${queue.indexOf(c)}">Başka ustaya yolla</button>
    <p><small>${queue.length > 1 ? `Sırada ${queue.length - 1} araç daha var` : 'Sırada başka araç yok'}${S.staff ? `. Ekibin işleri %${Math.round(S.staff * STAFF_CUT * 100)} kısaltıyor` : ''}</small></p></div>`, 'small');
}
const wishHtml = to => `<p class="wish">İstediği renk: <i style="background:${to}"></i> <b>${colorName(to)}</b></p>`;
const LONG_JOB = 3600; // bu kadar saniyeden uzun işlerde lifte almadan önce sor
function takeCar(i) {
  const bay = freeSt(queue[i].need), j = jobFor(queue[i].need, queue[i].m), name = MODELS[queue[i].m].name;
  if (!bay) { const t = ITEMS[jobSt(j.id)]; toast(countItems(jobSt(j.id)) ? `${t.name} dolu, önce oradaki işi bitir` : `${j.name} için ${t.name} lazım. Mağazadan alabilirsin`); sfx('no'); return; }
  if (j.sec >= LONG_JOB) { showPanel(jobPanel, bay.id, i); return; }
  if (startJob(bay, i)) { sfx('lift'); if (S.hands) liftSonraOyna(bay); else toast(`${name} sahibi: “${bay.job.say || j.say}”`, 5500); }
}
const LIFT_BEKLE = 1600; // araba lifte çıkıp kalkana kadar bekle, sonra tamir oyunu açılsın
function liftSonraOyna(bay) {
  closePanel();
  setTimeout(() => { if (!bay.job || bay.job.hand) return; if ($('modal').hidden && !mg) playJob(bay); else pending.push(() => playJob(bay)); }, LIFT_BEKLE);
}
function busyPanel(id) {
  const b = itemById(id), j = jobFor(b.job.id, b.job.m);
  openPanel(j.name, `<div class="big">${carCanvas({ m: b.job.m, c: jobColor(b.job) })}${b.job.to ? wishHtml(b.job.to) : ''}<p>Bitmesine <b id="left"></b></p>${b.job.due ? `<p><small>Bitince ${fmtTime(graceMs(j) / 1000)} içinde teslim et, yoksa müşteri kızar. ${b.job.hand ? `İşçiliğin %${Math.round(b.job.q * 100)}.` : 'Şu an ekip çalışıyor.'}</small></p>` : ''}${b.job.hand ? '' : `<p><button class="buy" data-act="playjob" data-id="${id}">Elinle yap, puan kazan</button></p>`}<button class="go" data-act="hurry" data-id="${id}">Hemen bitir, ${price(hurryCost(b), true)}</button> <button data-act="close">Bekle</button></div>`, 'small');
  redraw = null; busyId = id;
}
let busyId = null;
const TABS = [['work', 'Dükkân', 'tools'], ['decor', 'Dekor', 'plant'], ['style', 'Zemin ve duvar', 'tile'], ['staff', 'Ekip', 'team']];
const tabBar = (L, on, act) => `<div class="tabs">${L.map(([k, n, i, a = act]) => `<button data-act="${a}" data-id="${k}" class="${k === on ? 'on' : ''}" aria-pressed="${k === on}">${ic(i, i === 'star' ? 24 : 64)}${n}</button>`).join('')}</div>`;
function shopPanel(tab = 'work') {
  let h = `${tabBar(TABS, tab, 'shop')}<div class="cards">`;
  const item = k => { const d = ITEMS[k], p = itemPrice(k), full = d.max && countItems(k) >= d.max, no = !full && S.lvl < itemLvl(k);
    return `<div class="card ${no ? 'locked' : ''}"><canvas data-item="${k}"></canvas>${countItems(k) ? `<span class="own">Sende ${countItems(k)}${d.max ? ` / ${d.max}` : ''}</span>` : ''}<b>${d.name}</b><small>${d.info || `Bahşiş +%${(d.charm * .5).toLocaleString('tr-TR')}`}</small>${no ? lock(itemLvl(k)) : full ? '<span class="lock">Hepsi sende</span>' : `<button class="buy" data-act="place" data-id="${k}">${price(p, d.gem)}</button>`}</div>`; };
  // her grup kendi içinde: sıradaki tanesinin açıldığı seviyeye göre düşükten yükseğe, hepsi alınmışlar en sonda
  const dolu = k => ITEMS[k].max && countItems(k) >= ITEMS[k].max ? 1 : 0;
  const lvlSira = (a, b) => dolu(a) - dolu(b) || itemLvl(a) - itemLvl(b) || itemPrice(a) - itemPrice(b);
  if (tab === 'work') {
    h += Object.keys(ITEMS).filter(k => ITEMS[k].work).sort(lvlSira).map(item).join('');
    const e = EXPANSIONS[S.exp + 1];
    h += `<div class="card"><div class="plot">${gridSize()}×${gridSize()}${e ? `<br>↓<br>${e.size}×${e.size}` : ''}</div><b>Dükkânı büyüt</b><small>Daha çok lift ve dekor</small>${!e ? '<span class="lock">En büyük boy</span>' : S.lvl < e.lvl ? lock(e.lvl) : `<button class="buy" data-act="expand">${price(e.price)}</button>`}</div>`;
  } else if (tab === 'decor') h += Object.keys(ITEMS).filter(k => ITEMS[k].charm && !ITEMS[k].gizli).sort(lvlSira).map(item).join('');
  else if (tab === 'style') {
    // zeminler ve duvarlar tek listede, düşük seviyeden yükseğe (aynı seviyede ucuz önde)
    const zem = d => `<div class="sw" style="background:repeating-conic-gradient(${d.a} 0 25%,${d.b} 0 50%) 0 0/36px 36px"></div>`, duv = d => `<div class="sw" style="background:linear-gradient(${d.c} 70%,${d.t} 70%)"></div>`;
    const L = [...FLOORS.map((d, i) => [d, i, 'floor', 'floors', zem, 'Zemin']), ...WALLS.map((d, i) => [d, i, 'wall', 'walls', duv, 'Duvar'])].sort(([a], [b]) => (a.lvl || 1) - (b.lvl || 1) || a.price - b.price);
    h += L.map(([d, i, key, owned, sw, tur]) => `<div class="card ${S.lvl < (d.lvl || 1) && !S[owned].includes(i) ? 'locked' : ''}">${sw(d)}<b>${d.name}</b><small>${tur}</small>${S[key] === i ? '<span class="lock">Kullanılıyor</span>' : S.lvl < (d.lvl || 1) && !S[owned].includes(i) ? lock(d.lvl) : `<button class="buy" data-act="style" data-k="${key}" data-id="${i}">${S[owned].includes(i) ? 'Kullan' : price(d.price)}</button>`}</div>`).join('');
  } else h += STAFF.map((p, i) => `<div class="card crew"><canvas class="vesika" data-staff="${i}"></canvas><b>${p.name}</b><small>Bütün işler %${STAFF_CUT * 100} kısalır</small>${i < S.staff ? '<span class="lock">Çalışıyor</span>' : S.lvl < p.lvl ? lock(p.lvl) : i > S.staff ? '<span class="lock">Önce öncekini al</span>' : `<button class="buy" data-act="hire">${price(p.price)}</button>`}</div>`).join('');
  openPanel('Mağaza', h + '</div>');
}
const parkedAt = c => S.items.find(i => i.t === 'park' && i.car === c.id);
const CAR_TABS = [['benim', 'Garajım', 'gar'], ['sifir', 'Sıfır arabalar', 'car'], ['special', 'Özel arabalar', 'star', 'special']], carTabs = on => tabBar(CAR_TABS, on, 'cars');
const sbar = (n, v, k, col) => `<div class="sbar"><span>${n}</span><i><u style="width:${Math.max(3, Math.min(100, k))}%;background:${col}"></u></i><b>${v}</b></div>`;
const sec1 = t => `${t.toFixed(1).replace('.', ',')} sn`;
function carsPanel(tab = 'benim') {
  const top = Math.max(...Object.values(MODELS).filter(m => !m.token && m.lvl <= S.lvl + 4).map(m => m.perf), ...S.cars.map(carPerf));
  const T = {
    benim: () => `<div class="gcars">${S.cars.slice().sort((a, b) => carPerf(b) - carPerf(a)).map(c => { const t = runStats(carRunner(c)).t; return `<article class="gcar">${carCanvas(c)}<div><h4>${MODELS[c.m].name}<small>${whereIs(c)}</small></h4>${sbar('Güç', `${carPerf(c)} beygir`, carPerf(c) / top * 100, '#ffc629')}${sbar('Durum', `%${c.cond}`, c.cond, partColor(c.cond))}${sbar('400 metre', sec1(t), 100 - (t - 8) / 16 * 100, '#38c6ee')}</div><div class="gbtn"><button class="go" data-act="tune" data-id="${c.id}">Modifiye et</button><button data-act="workshop" data-id="${c.id}">Atölye</button><button data-act="race" data-id="${c.id}">Yarışa çık</button>${whereIs(c) === 'depoda' ? `<button data-act="display" data-id="${c.id}">Sergile</button>` : ''}</div></article>`; }).join('')}</div>`,
    sifir: () => '<div class="cards wide3">' + Object.entries(MODELS).filter(([, m]) => !m.token).sort(([, a], [, b]) => a.lvl - b.lvl || (a.worth || a.price) - (b.worth || b.price)).map(([k, m]) => { const no = S.lvl < m.lvl; return `<div class="card ${no ? 'locked' : ''}">${carCanvas(Object.assign({ m: k, c: GALLERY[k] }, m.fab))}<b>${m.name}</b><small>${m.desc}</small><span class="hp">${m.perf} beygir</span>${no ? lock(m.lvl) : `<button class="buy" data-act="buycar" data-id="${k}">${price(m.price, m.gem)}</button>`}</div>`; }).join('') + '</div>',
  };
  openPanel('Arabalarım', carTabs(tab) + T[tab]());
}
const GALLERY = { broadway: '#9aa5b1', vosvos: '#2f7fd6', murat: '#f4efe2', r12: '#6cb644', i20: '#e4432f', leon: '#ffc629', clio: '#2f7fd6', audi: '#9aa5b1', bmw: '#2f7fd6', merco: '#2a2d34', g63: '#1d1f24', amggt: '#c8d1da', amggtr: '#64bf2c', f458: '#e4432f', mclaren: '#f58a1f', lambo: '#f58a1f', bugatti: '#2f7fd6' };
const PAINT = () => 100 + S.lvl * 10;
let raceCar = null;
function racePanel() {
  refreshFuel();
  if (!carById(raceCar)) raceCar = S.cars.slice().sort((a, b) => carPerf(b) - carPerf(a))[0].id;
  const wait = S.fuel < FUEL_MAX ? `Yenisi ${fmtTime((S.fuelAt + FUEL_MS - Date.now()) / 1000)} sonra` : 'Depo dolu', me = carById(raceCar), my = runStats(carRunner(me));
  const odds = r => { const d = runStats(makeRunner({}, r.perf, { tires: 2 })).t - my.t; return d > .5 ? ['kolay', 'Kolay'] : d > -.25 ? ['denk', 'Başa baş'] : ['zor', 'Zor']; };
  openPanel('Gece yarışları', `<div class="rgrid"><aside class="rme"><h3>Yarış araban</h3>${carCanvas(me)}<b>${MODELS[me.m].name}</b><p>${carPerf(me)} beygir, 400 metre ${sec1(my.t)}</p>
      ${S.cars.length > 1 ? `<div class="rpick">${S.cars.map(c => `<button data-act="pickcar" data-id="${c.id}" class="${c.id === raceCar ? 'on' : ''}" aria-pressed="${c.id === raceCar}" title="${MODELS[c.m].name}">${carCanvas(c)}</button>`).join('')}</div>` : ''}
      <button class="full" data-act="tune" data-id="${me.id}">Arabayı güçlendir</button>
      <div class="fuel"><span>Benzin</span>${Array.from({ length: FUEL_MAX }, (_, i) => `<i class="${i < S.fuel ? 'f' : ''}"></i>`).join('')}<b>${S.fuel} / ${FUEL_MAX}</b></div><small>${wait}. Her yarış 1 benzin yakar.</small>
      <p class="tip">Gazla ibreyi yeşil bantta tut, yeşil yanınca VİTES düğmesine basıp kalk. Yolda lambalar yeşil olunca vites at. Bilgisayarda: yukarı ok gaz, boşluk vites, N nitro.</p></aside>
    <div class="rlist">${duelHtml()}` + RIVALS.map((r, i) => {
      const no = i > S.beaten, won = i < S.beaten, [k, t] = odds(r);
      return `<article class="riv ${no ? 'locked' : won ? 'won' : 'now'}"><i>${won ? '✓' : i + 1}</i>${carCanvas({ m: r.car, c: r.c, rim: 1 })}<div><b>${r.name}</b><small>${MODELS[r.car].name}, ${r.perf} beygir</small>${no ? '' : `<span class="odd ${k}">${t}</span>`}</div>${no ? `<span class="lock">${ic('lk', 32)}Öncekini yen</span>` : `<button class="${won ? '' : 'go'}" data-act="startrace" data-id="${i}">${won ? 'Tekrar' : 'Yarış'}<br>${price(won ? Math.round(r.prize * .25) : r.prize)}</button>`}</article>`;
    }).join('') + '</div></div>');
}
function settingsPanel() {
  const typed = $('gname') ? $('gname').value : S.name;
  openPanel('Ayarlar', `<div class="sets"><section><h3>Dükkânın tabelası</h3><div class="sign"><span id="gsign">${esc(typed.toLocaleUpperCase('tr-TR'))}</span></div><div class="srow"><input id="gname" maxlength="18" aria-label="Dükkânın adı" value="${esc(typed)}"><button class="go" data-act="rename">Kaydet</button></div><small>Duvardaki tabela ve çırakların tulumu birlikte değişir.</small></section>
    <section class="srow"><div><h3>Ses</h3><small>Motor, para ve düğme sesleri</small></div><button class="sw2 ${S.sound ? 'on' : ''}" role="switch" aria-checked="${S.sound}" aria-label="Ses" data-act="sound"><i></i></button></section>
    <section><h3>Promosyon kodu</h3><div class="srow"><input id="promo" maxlength="20" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Promosyon kodu" placeholder="Kodu yaz"><button class="go" data-act="promokod">Kullan</button></div></section>
    <section><h3>Dükkânın karnesi</h3><div class="tiles"><div><b>${fmt(S.stats.total)}</b><small>biten iş</small></div><div><b>${fmt(S.stats.wins)}</b><small>yarış galibiyeti</small></div><div><b>${fmt(S.stats.earned)}</b><small>toplam kazanç</small></div></div></section>
    <section class="srow"><small>Oyun bu tarayıcıya kendiliğinden kaydedilir.</small><button class="danger" data-act="reset">Baştan başla</button></section></div>`, 'small');
  $('gname').addEventListener('input', e => { $('gsign').textContent = e.target.value.trim().toLocaleUpperCase('tr-TR') || 'BİZİM SANAYİ'; });
}

/* ---------- Yerleştirme ---------- */
function beginPlace(t, item) {
  closePanel(); selectedId = null; $('itembar').hidden = true;
  const n = gridSize(); let pos = item ? [item.x, item.y] : null, r = item ? item.r : 0;
  for (let k = 0; k < 2 && !pos; k++) for (let y = 0; y < n && !pos; y++) for (let x = 0; x < n && !pos; x++) if (canPlace(t, x, y, k)) { pos = [x, y]; r = k; }
  if (!pos) { toast('Boş yer kalmadı. Dükkânı büyüt ya da eşyaları taşı.'); return; }
  ghost = { t, x: pos[0], y: pos[1], r, id: item ? item.id : 0 };
  $('placename').textContent = ITEMS[t].name; $('placebar').hidden = false; $('toolbar').hidden = true; hud();
}
function endPlace() { ghost = null; editBar(); $('placebar').hidden = true; $('toolbar').hidden = false; hud(); }
function confirmPlace() {
  if (!ghost) return;
  const { t, x, y, r, id } = ghost;
  if (!canPlace(t, x, y, r, id)) { toast('Buraya sığmıyor'); sfx('no'); return; }
  if (id) Object.assign(itemById(id), { x, y, r });
  else {
    if (!pay(itemPrice(t), ITEMS[t].gem)) { endPlace(); return; }
    const it = { id: S.nextId++, t, x, y, r };
    if (t === 'park') { const c = S.cars.find(c => !parkedAt(c)); if (c) it.car = c.id; }
    S.items.push(it); addXp(3);
  }
  sfx('buy'); save(); endPlace();
}
function editBar() { // düzenleme açıkken altta duran çubuk
  const el = $('itembar'), it = selectedId && itemById(selectedId); el.hidden = !editMode || !!ghost; if (el.hidden) return;
  el.innerHTML = it ? `<canvas data-item="${it.t}"></canvas><div><b>${ITEMS[it.t].name}</b><small>${ITEMS[it.t].charm ? `Bahşiş +%${(ITEMS[it.t].charm * .5).toLocaleString('tr-TR')}` : ITEMS[it.t].info}</small></div><button class="go" data-act="move" data-id="${it.id}">Taşı</button>${it.job ? '<small>İş sürerken satılmaz</small>' : `<button class="danger" data-act="sell" data-id="${it.id}">${ITEMS[it.t].gem ? 'Kaldır' : `Sat ${price(refund(it))}`}</button>`}<button data-act="unpick">Geri</button>`
    : `${ic('tools', 64)}<div><b>Dükkânı düzenle</b><small>Taşımak ya da satmak istediğin eşyaya tıkla</small></div><button data-act="shop" data-id="decor">Yeni eşya al</button><button class="go" data-act="edit">Bitti</button>`;
  const c = el.querySelector('canvas'); if (c) thumb(c, 'item', it.t);
}
function setEdit(v) { editMode = v; selectedId = null; $('editBtn').classList.toggle('on', v); editBar(); hud(); }
const refund = it => ITEMS[it.t].gem ? 0 : Math.round((typeof ITEMS[it.t].price === 'function' ? ITEMS[it.t].price(countItems(it.t) - 1) : ITEMS[it.t].price) * .5);
function selectItem(it) { selectedId = it.id; editBar(); }

/* ---------- Tıklamalar ---------- */
const ACT = {
  close: closePanel,
  shop: d => showPanel(shopPanel, d.id), cars: d => showPanel(carsPanel, d.id && CAR_TABS.some(t => t[0] === d.id) ? d.id : 'benim'), settings: settingsPanel,
  race: d => { if (d.id) raceCar = +d.id; showPanel(racePanel); },
  edit: () => setEdit(!editMode), unpick: () => { selectedId = null; editBar(); },
  job: d => { const b = itemById(+d.bay); if (!queue.length) { toast('Şu an müşteri yok. Haritadan reklam verirsen daha çok gelir'); return; } if (startJob(b, +d.i || 0)) { sfx('lift'); if (S.hands) liftSonraOyna(b); else closePanel(); } },
  hurry: d => { hurry(itemById(+d.id)); const b = itemById(+d.id); if (b.job && b.job.end <= Date.now()) closePanel(); },
  place: d => { if (S.lvl < itemLvl(d.id)) { toast(`Bu ${itemLvl(d.id)}. seviyede açılır`); return; } const p = itemPrice(d.id), g = ITEMS[d.id].gem; if (S[g ? 'gems' : 'coins'] < p) { pay(p, g); return; } setEdit(false); beginPlace(d.id); },
  expand: () => { const e = EXPANSIONS[S.exp + 1]; if (pay(e.price)) { S.exp++; save(); sfx('level'); closePanel(); fitCam(); hud(); } },
  style: d => { const i = +d.id, own = d.k + 's', arr = d.k === 'floor' ? FLOORS : WALLS; if (!S[own].includes(i)) { if (S.lvl < (arr[i].lvl || 1) || !pay(arr[i].price)) return; S[own].push(i); sfx('buy'); } S[d.k] = i; save(); refreshPanel(); },
  hire: () => { const p = STAFF[S.staff]; if (pay(p.price)) { S.staff++; sfx('buy'); save(); hud(); toast(`${p.name} işe başladı`); refreshPanel(); } },
  buycar: d => { const r = buyCar(d.id, GALLERY[d.id]); if (r) { toast(r.parked ? `${MODELS[d.id].name} garajında!` : `${MODELS[d.id].name} depoda. Sergi yeri alıp gösterebilirsin.`); refreshPanel(); } },
  display: d => { const sp = S.items.filter(i => i.t === 'park'); if (!sp.length) { toast('Önce mağazadan sergi yeri al'); return; } assignCar(sp.find(i => !i.car) || sp[0], +d.id); refreshPanel(); },
  pickcar: d => { raceCar = +d.id; refreshPanel(); },
  startrace: d => { if (!useFuel()) { toast('Benzin bitti, biraz bekle'); sfx('no'); return; } audio(); closePanel(); startRace(carById(raceCar), +d.id); },
  move: d => beginPlace(itemById(+d.id).t, itemById(+d.id)),
  sell: d => { const it = itemById(+d.id); if (isSt(it.t) && S.items.filter(i => isSt(i.t)).length < 2) { toast('Son istasyonu satamazsın'); return; } earn(refund(it)); S.items = S.items.filter(i => i !== it); selectedId = null; editBar(); sfx('coin'); save(); hud(); },
  placeOk: confirmPlace, placeNo: endPlace, rotate: () => { if (ghost) { ghost.r = ghost.r ? 0 : 1; clampGhost(); } },
  rename: () => { S.name = $('gname').value.trim().toLocaleUpperCase('tr-TR') || 'BİZİM SANAYİ'; save(); closePanel(); },
  sound: () => { S.sound = !S.sound; save(); settingsPanel(); },
  promokod: () => { // promosyon kodu: "dobi" yazınca 100. seviye, 1.000.000 para, yıldız ve altın bijon
    const k = ($('promo').value || '').trim().toLocaleLowerCase('tr-TR');
    if (k !== 'dobi') { toast('Bu kod geçerli değil usta'); return; }
    S.lvl = Math.max(S.lvl, 100); S.xp = 0; S.coins = 1000000; S.gems = 1000000; S.tokens = 1000000;
    if (typeof ogGec === 'function') ogGec(); // açılan menülerin tanıtımları tek tek dökülmesin
    sfx('level'); save(); emit('change'); closePanel(); toast('Dobi kodu çalıştı! 100. seviye ve 1.000.000 para, yıldız, altın bijon');
  },
  reset: () => openPanel('Emin misin?', '<div class="big"><p>Bütün paran, arabaların ve garajın silinecek. Geri alınamaz.</p><button class="danger" data-act="resetYes">Evet, her şeyi sil</button> <button data-act="close">Vazgeç</button></div>', 'small'),
  resetYes: () => { resetting = true; try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* yok say */ } location.reload(); },
};
Object.assign(ACT, MOD_ACT, WEB_ACT, REPAIR_ACT, SPECIAL_ACT, MAP_ACT, INFO_ACT, EKSTRA_ACT, ELISI_ACT, KEDI_ACT, KEL_ACT);
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.disabled) ACT[b.dataset.act](b.dataset); else if (e.target === $('modal')) closePanel(); });

function tapWorld(px, py, touch) {
  if (place === 'gallery') { tapGallery(px, py); return; }
  const [wx, wy] = toWorld(px, py), tx = Math.floor(wx), ty = Math.floor(wy);
  if (ghost) { const was = [ghost.x, ghost.y]; aimGhost(px, py); if (!touch || (was[0] === ghost.x && was[1] === ghost.y)) confirmPlace(); return; }
  let it = null;
  if (!editMode) it = S.items.find(i => { if (!isSt(i.t)) return false; const [a, b] = bubblePos(i), sx = (a - cam.x) * cam.z + view.w / 2, sy = (b - cam.y) * cam.z + view.h / 2; return Math.hypot(px - sx, py - sy) < 24 * Math.max(1, cam.z); });
  if (!it && !editMode && kediHit(px, py)) { kediTikla(); return; }
  if (!it && !editMode && dobiHit(px, py)) { petDobi(); return; }
  if (!it && !editMode) { const q = queueAt(px, py); if (q >= 0) { takeCar(q); return; } }
  it = it || itemAt(tx, ty);
  if (!it) { const [a, b] = toWorld(px, py + 22 * cam.z); it = itemAt(Math.floor(a), Math.floor(b)); } // yüksek eşyaların üstü
  if (editMode) { if (it) selectItem(it); else { selectedId = null; editBar(); } return; }
  if (!it) { const n = gridSize(); if (wy > n + 1 && wy < n + 2.6 && wx < n - .2 && queue.length) { /* sadece dükkânın önündeki müşteri şeridi, kavşak ve yaya geçidi değil */ const b = (queue[0] && freeSt(queue[0].need)) || S.items.find(i => isSt(i.t) && !i.job); b ? showPanel(jobPanel, b.id) : toast('Boş istasyon yok, önce bir işi bitir'); } return; }
  if (isSt(it.t)) { if (!it.job) showPanel(jobPanel, it.id); else if (!collect(it)) busyPanel(it.id); }
  else if (it.t === 'park') showPanel(sergiPanel, it.id);
  else if (it.t === 'kedi') { const [a, b] = iso(it.x + .5, it.y + .5, 1.2); floats.push({ x: a, y: b, t: 'Miyav ♥', c: '#ff9ac0', life: 1.2, s: 13 }); }
}
function clampGhost() { const n = gridSize(), [w, d] = footprint(ghost.t, ghost.r); ghost.x = Math.max(0, Math.min(n - w, ghost.x)); ghost.y = Math.max(0, Math.min(n - d, ghost.y)); }
function aimGhost(px, py) { const [x, y] = toWorld(px, py), [w, d] = footprint(ghost.t, ghost.r); ghost.x = Math.round(x - w / 2); ghost.y = Math.round(y - d / 2); clampGhost(); }

const ptrs = new Map(); let moved = 0, pinch = 0;
const zoomAt = (k, px, py) => { const z = Math.max(.35, Math.min(2.2, cam.z * k)), ax = (px - view.w / 2), ay = (py - view.h / 2); cam.x += ax / cam.z - ax / z; cam.y += ay / cam.z - ay / z; cam.z = z; };
canvas.addEventListener('pointerdown', e => { audio(); canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); if (ptrs.size === 1) moved = 0; pinch = 0; });
canvas.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mouseAt = [e.clientX, e.clientY]; });
canvas.addEventListener('pointerleave', () => { mouseAt = null; });
canvas.addEventListener('pointermove', e => {
  const p = ptrs.get(e.pointerId);
  if (!p) { if (ghost && e.pointerType === 'mouse') aimGhost(e.clientX, e.clientY); return; }
  const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoomAt(d / pinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pinch = d; moved = 99; return; }
  if (moved > 7) { const L = (gridSize() + 8) * 32; cam.x = Math.max(-L, Math.min(L, cam.x - dx / cam.z)); cam.y = Math.max(-200, Math.min(L * 1.2, cam.y - dy / cam.z)); }
});
canvas.addEventListener('pointerup', e => { const had = ptrs.delete(e.pointerId); if (had && !ptrs.size && moved <= 7) tapWorld(e.clientX, e.clientY, e.pointerType !== 'mouse'); });
canvas.addEventListener('pointercancel', e => ptrs.delete(e.pointerId));
canvas.addEventListener('wheel', e => { e.preventDefault(); zoomAt(e.deltaY < 0 ? 1.1 : .9, e.clientX, e.clientY); }, { passive: false });
$('raceShift').addEventListener('pointerdown', racePress); $('raceNitro').addEventListener('pointerdown', raceNitro);
document.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  if (race) { if (e.repeat) return; if (e.code === 'Space') { e.preventDefault(); racePress(); } else if (e.code === 'KeyN') raceNitro(); return; }
  if (e.code === 'Escape') { if (infoOn) closeInfo(); else if (ghost) endPlace(); else if (!$('modal').hidden) closePanel(); else if (editMode) setEdit(false); }
  if (ghost && e.code === 'KeyR') ACT.rotate();
});

/* ---------- Döngü ---------- */
function resize() { view = { w: innerWidth, h: innerHeight, dpr: Math.min(2, devicePixelRatio || 1) }; canvas.width = view.w * view.dpr; canvas.height = view.h * view.dpr; }
function fitCam() { const n = sceneSize(), c = iso(n / 2 + .5, n / 2 + .5, .4); cam.x = c[0]; cam.y = c[1]; cam.z = Math.max(.45, Math.min(1.5, Math.min(view.w / (n * 68), (view.h - 170) / (n * 32 + 130)))); }
addEventListener('resize', () => { resize(); fitCam(); hud(); });
let last = performance.now(), custT = 1, slowT = 0, liveT = 0;
function frame(now) {
  const gap = now - last, dt = Math.min(.05, gap / 1000); last = now;
  if (gap > 2000) shiftDue(gap); // sekme arkadayken müşterinin sabrı tükenmesin
  tickPromo(dt);
  if (race) { updateRace(dt); if (race) drawRace(ctx); }
  else if (tamOyun()) { if (gap <= 2000) shiftDue(gap); } // tam ekran yarışta garaj bekler: müşteri sabrı ve söz süreleri işlemez
  else {
    updateScene(dt); renderScene(ctx);
    if ((custT -= dt) <= 0) { addCustomer(); custT = customerGap() * rnd(.7, 1.3); }
  }
  if (auc) { tickAuction(dt); liveTimer(); }
  if (mg) tickMini(dt);
  if (!race && (liveT -= dt) <= 0) { liveT = .05; animateLive(); }
  if ((slowT -= dt) <= 0) {
    slowT = .5; tickDue(); if (S.promo) { const t = fmtTime(S.promo.left); $('adleft').textContent = `${ADS_COINS[S.promo.k].icon} ${t}`; document.querySelectorAll('[data-promo]').forEach(e => { e.textContent = t; }); }
    refreshFuel(); if (!race) tickMarket();
    document.querySelectorAll('[data-until]').forEach(e => { const s = (e.dataset.until - Date.now()) / 1000; if (s <= 0) refreshPanel(); else e.textContent = fmtTime(s); });
    const left = $('left'); if (left) { const b = itemById(busyId); if (!b || !b.job || b.job.end <= Date.now()) closePanel(); else left.textContent = fmtTime((b.job.end - Date.now()) / 1000); }
    if (pending.length && $('modal').hidden && !race && !ghost && !tamOyun()) pending.shift()();
  }
  requestAnimationFrame(frame);
}
const returning = load(), ekSeen = S.seenAt;
resize(); fitCam(); addCustomer(); addCustomer(); queue.forEach((c, i) => c.pos = gridSize() - 1.5 - i * 3); hud();
if (!returning) pending.push(() => openPanel('Hoş geldin usta!', `<div class="big">${carCanvas(S.cars[0])}<p>Dayından kalan bu küçük dükkân artık senin.</p><p>Hadi kepenkleri açalım, sana her şeyi tek tek göstereyim.</p><button class="go" data-act="close">Kepenkleri aç</button></div>`, 'small'));
else { const r = claimDaily(); if (r) pending.push(() => openPanel('Günlük ödül', `<div class="big"><p>${r.streak}. gün üst üste geldin!</p><p>${price(r.coins)} ve ${price(r.gems, true)}</p><button class="go" data-act="close">Eyvallah</button></div>`, 'small')); }
initDobi(); initCrew(); ekstraInit(returning, ekSeen);
save(); setInterval(save, 15000); addEventListener('pagehide', save);
requestAnimationFrame(frame);
