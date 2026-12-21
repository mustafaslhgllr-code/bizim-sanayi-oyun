'use strict';
// Harita puanı, müşteri yorumları ve süreli reklamlar. Puan ve reklam, müşterinin ne sıklıkta geldiğini belirler.
const ADS_COINS = {
  ilan:  { name: 'El ilanı', icon: '📄', info: 'Çırak mahallede dağıtır', k: 1, mins: 3, flow: 3, bonus: .1, lvl: 1 },
  radyo: { name: 'Yerel radyo', icon: '📻', info: 'Dolmuşların hepsinde çalar', k: 2.5, mins: 8, flow: 4, bonus: .15, lvl: 3 },
  sosyal:{ name: 'Sosyal medya', icon: '📱', info: 'Gençler arabasını kapıp gelir', k: 5, mins: 15, flow: 5, bonus: .2, lvl: 5 },
  pano:  { name: 'Dev pano', icon: '🪧', info: 'Bütün şehir dükkânı duyar', k: 9, mins: 30, flow: 6, bonus: .3, lvl: 8 },
};
const adPrice = k => Math.round(ADS_COINS[k].k * (60 + S.lvl * 25) / 5) * 5;
// Puan 1, 2, 3, 4, 5 iken iki müşteri arasındaki ortalama saniye
const GAP = [240, 150, 100, 60, 40], KEEP = 40;

/* ---------- Puan ---------- */
const rating = () => S.map.list.length ? S.map.list.reduce((a, r) => a + r.s, 0) / S.map.list.length : 4;
const rate1 = v => v.toFixed(1).replace('.', ',');
function ratingGap() { const r = Math.max(1, Math.min(5, rating())), i = Math.min(3, Math.floor(r) - 1), f = r - 1 - i; return GAP[i] + (GAP[i + 1] - GAP[i]) * f; }
const customerGap = () => ratingGap() / (S.promo ? ADS_COINS[S.promo.k].flow : 1);
const queueMax = () => 2 + (rating() >= 4.5 ? 1 : 0) + (S.promo ? 2 : 0); // reklamsız dükkân sakin, reklam kapıyı doldurur

/* ---------- İş kalitesi ve teslim sözü ---------- */
const teamSkill = () => Math.min(1, rnd(.55, .8) + CREW.length * CREW_SKILL + S.staff * .04);
const graceMs = j => Math.max(90, Math.min(1800, j.sec * .5)) * 1000; // iş bittikten sonra müşterinin sabrı
const shiftDue = ms => S.items.forEach(i => { if (i.job && i.job.due) i.job.due += ms; }); // oyun kapalıyken söz süresi işlemez
function verdict(job, now = Date.now()) {
  const j = jobFor(job.id, job.m), q = job.q === undefined ? .7 : job.q, over = job.due ? (now - job.due) / graceMs(j) : 0;
  const cut = { late: over > 1 ? 2 : over > 0 ? 1 : 0, wrong: job.ok === false ? 2 : 0, bad: q < .35 ? 3 : q < .6 ? 2 : q < .85 ? 1 : 0 };
  const s = Math.max(1, 5 - cut.late - cut.wrong - cut.bad), why = Object.keys(cut).sort((a, b) => cut[b] - cut[a])[0];
  return { s, why: s === 5 ? 'top' : cut[why] === 1 && s === 4 ? (why === 'late' ? 'late4' : 'good') : why };
}
const SAY = {
  top: ['Usta iyi de asıl patron Dobi! Kediyi sevmeye bile gelinir.', 'Beklerken Dobi kucağıma çıktı, arabayı unuttum valla.', 'Eline sağlık usta, {a} sıfırdan çıkmış gibi oldu!', 'Derdimi bir cümlede anladı, hemen çözdü. Artık tek adresim.', 'İşçilik tertemiz, teslim zamanında. Gözünüz kapalı gidin.', 'Çayı bile güzel! {j} için gelmiştim, dost kazandım.', 'Kayınpederime de önerdim, o bile beğendi. Daha ne diyeyim.', 'Yıllardır böyle düzgün usta görmedim.', '{a} yağ gibi gidiyor, ellerinize sağlık.'],
  good: ['İyi iş çıkardılar. Ufak tefek pürüz var ama memnunum.', '{j} gayet iyi oldu, yine gelirim.', 'Güler yüzlü dükkân, işçilik de fena değil.', 'Fiyatına göre gayet iyi. Biraz daha özen olsa tam puandı.'],
  late4: ['İş güzel ama biraz beklettiler.', 'Eline sağlık da usta, çayın üçüncüsünü içtim beklerken.'],
  late: ['"Hemen biter" dediler, kapıda kök saldım.', 'Arabayı alana kadar sakalım uzadı. Saat takmıyorlar galiba.', '{j} bu kadar sürer mi? Yürüyerek gitsem daha erken varırdım.', 'Araba hazırmış, bana haber veren yok. Ayıp yani.'],
  wrong: ['Ben ne anlattım, bunlar ne yaptı! {a} aynı dertle duruyor.', 'Derdimi dinlemeden {j} yapmışlar. Kulak doktoru lazım bunlara.', 'Teşhis sıfır. Falcıya gitsem daha iyi bilirdi.', 'Sorun hâlâ duruyor, param durmuyor.'],
  bad: ['Yapmasalar daha iyiydi. {a} şimdi daha beter ses çıkarıyor.', 'İşçilik özensiz. Çırağa bırakıp çay içmeye gitmişler belli ki.', '{j} dedik, yama yaptılar. Usta diye gezmesinler.', 'Eve varmadan aynı yer yine bozuldu. Bir daha asla.'],
};
const WHO = ['Ayşe', 'Mehmet', 'Elif', 'Hasan', 'Zeynep', 'Kemal', 'Fatma', 'Burak', 'Seda', 'Osman', 'Gül', 'Tolga', 'Nuran', 'Emre', 'Hatice', 'Cengiz', 'Derya', 'Yusuf', 'Pınar', 'Rıfat'];
const WHY = { top: 'Kusursuz iş', good: 'Temiz iş', late4: 'Az gecikti', late: 'Geç teslim', wrong: 'Yanlış teşhis', bad: 'Kötü işçilik' };
function addReview(job) {
  const { s, why } = verdict(job), last = S.map.list[0];
  let pool = (SEG_SAY[segKey(job.m)] || SAY)[why]; if (last && last.raw && pool.length > 1) pool = pool.filter(x => x !== last.raw);
  const raw = pick(pool), r = { n: `${pick(WHO)} ${pick([...'ABCDEGHKMNSTY'])}.`, s, why, raw, t: raw.replace('{a}', MODELS[job.m].name).replace('{j}', jobById(job.id).name), at: Date.now() };
  S.map.list.unshift(r); S.map.list.length = Math.min(KEEP, S.map.list.length); S.map.n++;
  return r;
}

/* ---------- Reklam ---------- */
function startPromo(k) {
  const a = ADS_COINS[k]; if (S.promo || S.lvl < a.lvl || !pay(adPrice(k))) return false;
  S.promo = { k, left: a.mins * 60, got: 0 }; S.stats.promos = (S.stats.promos || 0) + 1; custT = Math.min(custT, 2);
  save(); emit('change'); emit('sfx', 'level'); emit('toast', `${a.name} yayında, müşteriler yola çıktı!`); return true;
}
function tickPromo(dt) { // sadece oyun açıkken işler
  if (!S.promo) return; S.promo.left -= dt; if (S.promo.left > 0) return;
  const { k, got } = S.promo; S.promo = null; save(); emit('change'); emit('toast', `${ADS_COINS[k].name} bitti, ${got} müşteri getirdi`);
  if (redraw && redraw.fn === mapPanel) refreshPanel();
}
function tickDue() {
  const now = Date.now();
  S.items.forEach(i => { const b = i.job; if (b && b.due && b.due < now && !b.warned) { b.warned = true; emit('toast', LATE_TALK[segKey(b.m)](MODELS[b.m].name)); emit('sfx', 'no'); } });
}

/* ---------- Müşteri işini elle yapma ---------- */
const PLAY = {
  yikama: ['polish', 'boya', 'Köpüklü süngeri basılı tutup arabanın her yerinde gezdir.', 'Köpük'], patlak: ['bolts', 'lastik'], yag: ['torque', 'motor'], aku: ['wires', 'elektrik'], lastik: ['bolts', 'lastik'],
  balans: ['torque', 'alt'], fren: ['torque', 'fren'], gocuk: ['dent', 'kaporta'], klima: ['torque', 'motor'], boya: ['spray', 'boya'], oncam: ['torque', 'kaporta'], egzoz: ['torque', 'alt'], debriyaj: ['torque', 'sanz'],
  triger: ['torque', 'motor'], cam: ['polish', 'boya', 'Film tutsun diye önce arabayı tertemiz sil. Basılı tutup gezdir.', 'Sıvı'], kaza: ['dent', 'kaporta'], ses: ['wires', 'elektrik'], nitro: ['torque', 'motor'], motor: ['torque', 'motor'],
};
function playJob(bay) {
  const b = bay.job; if (!b || b.hand) return; if (TARIF[b.id]) { openElisi(bay); return; } const [game, k, how, label] = PLAY[b.id];
  openMini(Object.assign(newCar(0, b.m, b.c)), k, 'fix', { name: jobById(b.id).name, game, how, label, quote: b.say && `${MODELS[b.m].name} sahibi: “${b.say}”`, bay: bay.id, to: b.to, skip: 'Ekibe bırak' });
}
function finishPlay(m, q, skipped) {
  const bay = itemById(m.bay), b = bay && bay.job;
  if (skipped || !b) { closePanel(); if (b) toast('İşi ekip tamamlıyor'); return; }
  b.q = q; b.hand = true; S.stats.hand++; addXp(1); save();
  openPanel(q >= .93 ? 'Usta işi!' : q >= .7 ? 'Temiz iş' : q >= .45 ? 'İdare eder' : 'Bu iş olmadı', `<div class="big">${carCanvas({ m: b.m, c: jobColor(b) })}<p>İşçiliğin <b>%${Math.round(q * 100)}</b></p><p>${q >= .85 ? 'Müşteri buna bayılacak.' : q >= .6 ? 'Fena değil, ufak pürüzler kaldı.' : 'Müşteri bunu fark eder, haberin olsun.'} Süre dolunca parayı topla, arabayı bekletme.</p><button class="go" data-act="close">Tamam</button></div>`, 'small');
}

/* ---------- Harita ekranı ---------- */
const starRow = v => `<span class="stars" style="--v:${v / 5 * 100}%" role="img" aria-label="5 üzerinden ${rate1(v)}">★★★★★</span>`;
const SHOPS = [['Parlak Oto', 4.6, .2, .3], ['Hızır Servis', 4.2, .8, .24], ['Çınar Garaj', 3.7, .86, .74], ['Ucuzcu Oto', 2.9, .16, .78]];
const rank = () => 1 + SHOPS.filter(s => s[1] > rating()).length;
const since = t => { const s = (Date.now() - t) / 1000; return s < 60 ? 'az önce' : s < 3600 ? `${Math.floor(s / 60)} dk önce` : s < 86400 ? `${Math.floor(s / 3600)} sa önce` : `${Math.floor(s / 86400)} gün önce`; };
const flowWord = g => g <= 12 ? 'Kapıda kuyruk var' : g <= 22 ? 'İşler açık' : g <= 45 ? 'Normal' : g <= 90 ? 'Durgun' : 'Sinek avlıyoruz';
function drawMap(cv) {
  const w = cv.clientWidth, h = cv.clientHeight, g = cv.getContext('2d'), road = (pts, l, c) => { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x * w, y * h) : g.moveTo(x * w, y * h)); g.stroke(); };
  cv.width = w * 2; cv.height = h * 2; g.scale(2, 2); g.fillStyle = '#ece6d8'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#bfe0ac'; g.beginPath(); g.roundRect(w * .55, h * .56, w * .2, h * .34, 10); g.fill(); g.fillStyle = '#a9d5ea'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w * .3, 0); g.quadraticCurveTo(w * .12, h * .1, 0, h * .24); g.fill();
  g.fillStyle = '#ddd4c0'; [[.06, .42, .12, .1], [.28, .12, .12, .14], [.28, .62, .1, .2], [.62, .1, .1, .16], [.84, .42, .1, .14]].forEach(([x, y, a, b]) => g.fillRect(x * w, y * h, a * w, b * h));
  [[[0, .56], [.45, .5], [1, .34]], [[.48, 0], [.45, .5], [.5, 1]], [[0, .94], [.45, .5]], [[.45, .5], [1, .92]]].forEach((p, i) => { road(p, i < 2 ? 15 : 10, '#cbbfa5'); road(p, i < 2 ? 11 : 7, i < 2 ? '#ffe49a' : '#fff'); });
  const pin = (x, y, r, c, name, v) => { g.fillStyle = c; g.beginPath(); g.arc(x, y - r * 1.7, r, .8 * Math.PI, 2.2 * Math.PI); g.lineTo(x, y); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${r * .82}px Arial`; g.fillText(rate1(v), x, y - r * 1.65); g.font = `700 ${r > 18 ? 14 : 12}px Arial`; g.lineWidth = 4; g.strokeText(name, x, y + 11); g.fillStyle = '#1d2440'; g.fillText(name, x, y + 11); };
  SHOPS.forEach(([n, v, x, y]) => pin(x * w, y * h, 14, '#7b869c', n, v)); pin(w * .46, h * .56, 22, '#d8402f', S.name, rating());
}
function mapPanel() {
  const v = rating(), L = S.map.list, p = S.promo;
  openPanel('Usta Haritalar', `<div class="mapg"><div><canvas id="mapcv"></canvas>
    <div class="score"><b>${rate1(v)}</b><div>${starRow(v)}<small>${fmt(S.map.n)} yorum, mahallede ${rank()}. sıradasın</small></div></div>
    <div class="dist">${[5, 4, 3, 2, 1].map(s => { const n = L.filter(r => r.s === s).length; return `<div><span>${s}</span><i><u style="width:${L.length ? n / L.length * 100 : 0}%"></u></i></div>`; }).join('')}</div>
    <p class="tip"><b>${flowWord(customerGap())}:</b> ortalama ${Math.round(customerGap())} saniyede bir müşteri geliyor. Puan son ${KEEP} yoruma göre hesaplanır.</p></div>
    <div><h3>Reklam ver</h3><p class="tip">Reklamsız ortalama <b>${Math.round(ratingGap())} saniyede</b> bir müşteri gelir. Reklam bunu katlar, kapıda 2 araç daha bekler, ücretin de artar.</p>${p ? `<div class="onair"><i>${ADS_COINS[p.k].icon}</i><div><b>${ADS_COINS[p.k].name} yayında</b><small>Kalan <span data-promo>${fmtTime(p.left)}</span>, şu ana kadar ${p.got} müşteri getirdi</small></div></div>` : `<div class="adlist">${Object.entries(ADS_COINS).map(([k, a]) => `<div class="adrow"><i>${a.icon}</i><div><b>${a.name}, ${a.mins} dk</b><small>${a.info}. <b>${Math.round(ratingGap() / a.flow)} saniyede</b> bir müşteri, ücret +%${Math.round(a.bonus * 100)}</small></div>${S.lvl < a.lvl ? lock(a.lvl) : `<button class="buy" data-act="promo" data-id="${k}">${price(adPrice(k))}</button>`}</div>`).join('')}</div>`}
    <h3>Yorumlar</h3><div class="revs">${L.slice(0, 12).map(r => `<article><div><b>${r.n}</b><small>${since(r.at)}</small></div>${starRow(r.s)}<em class="w${r.s > 3 ? 'g' : r.s === 3 ? 'm' : 'b'}">${WHY[r.why]}</em><p>${r.t}</p></article>`).join('')}</div></div></div>`);
  drawMap($('mapcv'));
}
const MAP_ACT = {
  map: () => showPanel(mapPanel),
  promo: d => { if (startPromo(d.id)) refreshPanel(); },
  hands: () => { S.hands = !S.hands; save(); refreshPanel(); },
  playjob: d => playJob(itemById(+d.id)),
  sendaway: d => { if (!queue.length) return; const [c] = queue.splice(+d.i || 0, 1); toast(`${BYE[segKey(c.m)]}. Puanın etkilenmez`); refreshPanel(); },
};
