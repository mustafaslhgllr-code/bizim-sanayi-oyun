'use strict';
// Kayıt, ekonomi ve kurallar. Çizim ya da arayüz bilmez; olan biteni emit() ile duyurur.
const SAVE_KEY = 'bizim-sanayi-v1';
const listeners = {};
const on = (ev, fn) => (listeners[ev] = listeners[ev] || []).push(fn);
const emit = (ev, data) => (listeners[ev] || []).forEach(fn => fn(data));
const pick = a => a[Math.floor(Math.random() * a.length)];

function newCar(id, m, c) {
  return { id, m, c, rim: 0, stripe: 0, neon: 0, spoiler: 0, egz: 0, kal: 0, fin: 0, wrap: 0, jant: 0, nfx: 0, film: 0, up: zeroUp(),
    parts: Object.fromEntries(Object.keys(PARTS).map(k => [k, 100])), cond: 100, km: 0, year: 2026, paid: MODELS[m].worth || MODELS[m].price };
}
const syncCond = c => { c.cond = Math.round(Object.keys(PARTS).reduce((a, k) => a + c.parts[k] * PARTS[k].w, 0)); return c; };
// Parça sisteminden önceki kayıtlar: genel durumu bütün parçalara yay
const upgradeCar = c => { const n = Object.assign(newCar(c.id, c.m, c.c), c); if (!c.parts) Object.keys(PARTS).forEach(k => { n.parts[k] = n.cond; }); n.up = Object.assign(zeroUp(), c.up); n.spoiler = n.spoiler === true ? 3 : n.spoiler || 0; return n; };
function starterCar() {
  const c = newCar(5, 'broadway', '#e4432f');
  Object.assign(c.parts, { motor: 85, sanz: 85, fren: 60, lastik: 48, alt: 65, elektrik: 55, kaporta: 42, boya: 38 }); c.year = 1994; c.km = 186000;
  return syncCond(c);
}
function newState() {
  return {
    v: 1, name: 'BİZİM SANAYİ', coins: 400, gems: 5, xp: 0, lvl: 1, exp: 0, floor: 0, wall: 0,
    floors: [0], walls: [0], staff: 0, nextId: 10, quest: 0, qdone: [], beaten: 0, fuel: FUEL_MAX, fuelAt: 0,
    items: [
      { id: 1, t: 'yikama', x: 1, y: 2, r: 0 }, { id: 2, t: 'lstand', x: 4, y: 2, r: 0 },
      { id: 3, t: 'park', x: 7, y: 6, r: 0, car: 5 }, { id: 4, t: 'dolap', x: 0, y: 0, r: 0 },
      { id: 6, t: 'lastikler', x: 8, y: 0, r: 0 },
    ],
    cars: [starterCar()],
    stats: { jobs: {}, total: 0, wins: 0, races: 0, paints: 0, earned: 0, sold: 0, profit: 0, auctions: 0, hand: 0, repairs: 0 },
    gal: { open: false, lvl: 0, spots: [] }, market: [], marketAt: 0, ads: [], lot: null, lotAt: 0, hallAt: 0, scrap: [], scrapAt: 0,
    tokens: 0, tok: { total: 0, models: [], day: '', tries: 0, won: false },
    map: { n: 3, list: [ // dayının zamanından kalan yorumlar
      { n: 'Rıza K.', s: 5, why: 'top', t: 'Dayısının yerini yeğeni almış, hayırlı olsun. Bu dükkân bizim çocukluğumuz.', at: Date.now() - 2 * 864e5 },
      { n: 'Sevim A.', s: 4, why: 'good', t: 'Eski usul, dürüst dükkân. Tabela biraz solmuş.', at: Date.now() - 9 * 864e5 },
      { n: 'Turgut B.', s: 3, why: 'late', t: 'İş fena değil ama dayı sohbete dalınca saat unutuluyor.', at: Date.now() - 20 * 864e5 },
    ] },
    promo: null, hands: true, seenAt: 0, st2: 1,
    daily: { day: '', streak: 0 }, sound: true, tut: true,
  };
}
let S = newState();
let queue = []; // bekleyen müşteriler, kaydedilmez
let resetting = false;

function save() {
  if (resetting) return;
  S.seenAt = Date.now();
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* özel sekmede kayıt kapalı olabilir */ }
}
// Eski uydurma arabalar, aynı segmentten gerçek arabalara dönüştü
const OLD_CARS = { bidik: 'broadway', tosbik: 'vosvos', sahbaz: 'murat', katir: 'r12', kombi: 'r12', ruzgar: 'i20', boga: 'leon', dagci: 'leon', samuray: 'clio', simsek: 'merco', panter: 'bugatti' };
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY), (k, v) => k === 'm' && OLD_CARS[v] || v);
    if (d && d.tok && d.tok.models) d.tok.models = [...new Set(d.tok.models.map(m => OLD_CARS[m] || m))];
    if (d && d.v === 1 && Array.isArray(d.items) && Array.isArray(d.cars)) {
      const base = newState();
      S = Object.assign(base, d, { stats: Object.assign(base.stats, d.stats) });
      S.cars = S.cars.map(upgradeCar); S.market.forEach(l => { l.car = upgradeCar(l.car); }); if (S.lot) S.lot = upgradeCar(S.lot); // eski kayıtlara yeni alanlar
      S.items.forEach(i => { if (i.job && i.job.id === 'boya' && !i.job.to) i.job.to = newColor(i.job.c); });
      if (S.seenAt) shiftDue(Math.max(0, Date.now() - S.seenAt));
      if (!S.st2) { S.st2 = 1; setTimeout(() => emit('toast', 'Yeni istasyonlar geldi! Her iş artık kendi yerinde yapılıyor. Mağaza > Dükkân'), 2500); }
      return true;
    }
  } catch (e) { /* bozuk kayıt: yeni oyun */ }
  return false;
}

const gridSize = () => EXPANSIONS[S.exp].size;
const countItems = t => S.items.filter(i => i.t === t).length;
const isSt = t => !!(ITEMS[t] && ITEMS[t].st); // iş yapılan istasyon (yıkama, lift, kabin...)
const jobSt = id => (jobById(id) || {}).st || 'bay';
const fits = (it, need) => it.t === jobSt(need);
const freeSt = need => S.items.find(i => fits(i, need) && !i.job);
const stJobs = t => JOBS.filter(j => j.st === t);
const charm = () => S.items.reduce((a, i) => a + (ITEMS[i.t].charm || 0) + (i.t === 'park' && i.car ? 3 : 0), 0);
const kediSahip = () => !!(S.kedi && S.kedi.d === 'sahip');
const tipRate = () => Math.min(.9, charm() * .005 + (kediSahip() ? .15 : 0));
const itemLvl = t => { const d = ITEMS[t]; return d.lvl + (d.adim || 0) * countItems(t); }; // sıradaki tanesi kaçıncı seviyede açılır
const xpNeed = l => Math.round(20 * Math.pow(l, 1.6));
const itemPrice = t => typeof ITEMS[t].price === 'function' ? ITEMS[t].price(countItems(t)) : ITEMS[t].price;
const footprint = (t, r) => r % 2 ? [ITEMS[t].d, ITEMS[t].w] : [ITEMS[t].w, ITEMS[t].d];
const carById = id => S.cars.find(c => c.id === id);
const itemById = id => S.items.find(i => i.id === id);
const jobSeconds = j => Math.max(5, Math.round(j.sec * (1 - S.staff * STAFF_CUT) * (typeof ustaCut === 'function' ? ustaCut(j) : 1)));
const jobPay = j => Math.round(j.coins * (1 + (j.tip ? tipRate() : 0))); // j: jobFor() sonucu
const extraPay = (j, c) => (c.ad || 0) + (c.pet && j.tip ? PET_BONUS : 0);
const carPerf = c => Math.round(MODELS[c.m].perf * (1 + upPower(c)) * (.85 + .15 * (c.parts.motor * .65 + c.parts.sanz * .35) / 100)) + modHp(c);
const hurryCost = b => Math.max(1, Math.ceil((b.job.end - Date.now()) / 600e3));

function itemAt(x, y) {
  return S.items.find(i => { const [w, d] = footprint(i.t, i.r); return x >= i.x && y >= i.y && x < i.x + w && y < i.y + d; });
}
function canPlace(t, x, y, r, ignoreId) {
  const [w, d] = footprint(t, r), n = gridSize();
  if (x < 0 || y < 0 || x + w > n || y + d > n) return false;
  return !S.items.some(i => {
    if (i.id === ignoreId) return false;
    const [a, b] = footprint(i.t, i.r);
    return x < i.x + a && x + w > i.x && y < i.y + b && y + d > i.y;
  });
}
function pay(amount, gem) {
  const k = gem ? 'gems' : 'coins';
  if (S[k] < amount) { emit('toast', gem ? 'Yeterli yıldızın yok' : 'Paran yetmiyor, biraz daha iş yap'); emit('sfx', 'no'); return false; }
  S[k] -= amount; emit('change'); return true;
}
function earn(coins, gems) { S.coins += coins || 0; S.gems += gems || 0; S.stats.earned += coins || 0; emit('change'); }
function addXp(n) {
  S.xp += n;
  while (S.xp >= xpNeed(S.lvl)) {
    S.xp -= xpNeed(S.lvl); S.lvl++;
    earn(S.lvl * 50, 2);
    emit('level', S.lvl);
    if (S.lvl % 5 === 0) earnToken(1, `${S.lvl}. seviyeye ulaştın`);
  }
  emit('change');
}

// Boya işi: araba kendi rengiyle gelir, boyanınca müşterinin istediği renge döner
const newColor = c => pick(COLORS.filter(x => x !== c));
const jobColor = (j, now = Date.now()) => j.to && (j.hand || now >= j.end) ? j.to : j.c;
function startJob(bay, i = 0) { // müşterinin derdi neyse o yapılır
  if (bay.job || !queue[i] || !fits(bay, queue[i].need)) return false;
  const c = queue.splice(i, 1)[0], j = jobFor(c.need, c.m), now = Date.now();
  bay.job = { id: j.id, start: now, end: now + jobSeconds(j) * 1000, m: c.m, c: c.c, q: teamSkill(), ad: extraPay(j, c), say: c.say, to: c.to };
  bay.job.due = bay.job.end + graceMs(j);
  save(); emit('sfx', 'start'); emit('change');
  return true;
}
function collect(bay) {
  if (!bay.job || Date.now() < bay.job.end) return false;
  const j = jobFor(bay.job.id, bay.job.m), coins = Math.round(jobPay(j) * (1 + CRAFT_BONUS * (bay.job.q === undefined ? .7 : bay.job.q)) * (1 + (bay.job.ad || 0))), review = addReview(bay.job);
  bay.job = null;
  S.stats.jobs[j.id] = (S.stats.jobs[j.id] || 0) + 1; S.stats.total++;
  earn(coins); emit('collect', { bay, coins, xp: j.xp, review }); addXp(j.xp); save();
  return true;
}
function hurry(bay) {
  if (!bay.job || bay.job.end <= Date.now() || !pay(hurryCost(bay), true)) return;
  bay.job.end = Date.now(); save(); emit('change');
}
function assignCar(spot, carId) {
  unplaceCar(carId);
  spot.car = carId; save(); emit('change');
}
function buyCar(m, c) {
  const d = MODELS[m];
  if (S.lvl < d.lvl || !pay(d.price, d.gem)) return null;
  const car = newCar(S.nextId++, m, c);
  if (d.fab) Object.assign(car, d.fab, c && c !== d.fab.c ? { c } : {});
  S.cars.push(car);
  const spot = S.items.find(i => i.t === 'park' && !i.car);
  if (spot) spot.car = car.id;
  addXp(20); save(); emit('sfx', 'buy');
  return { car, parked: !!spot };
}
const upgradeCost = (c, k) => {
  const d = MODELS[c.m], base = d.gem ? 200000 : d.price;
  return Math.round(Math.max(UPGRADES[k].min, base * UPGRADES[k].k) * (c.up[k] + 1) / 10) * 10;
};

function refreshFuel() {
  const now = Date.now();
  if (S.fuel >= FUEL_MAX) return;
  const got = Math.floor((now - S.fuelAt) / FUEL_MS);
  if (got > 0) { S.fuel = Math.min(FUEL_MAX, S.fuel + got); S.fuelAt += got * FUEL_MS; emit('change'); }
}
function useFuel() {
  refreshFuel();
  if (S.fuel < 1) return false;
  if (S.fuel === FUEL_MAX) S.fuelAt = Date.now();
  S.fuel--; save(); emit('change'); return true;
}
// quest: baştan kaç görev bitti, qdone: ondan sonrakilerden sırasız bitenler. Aynı anda 3 görev açıktır.
const questDone = i => i < S.quest || S.qdone.includes(i);
const activeQuests = () => QUESTS.map((q, i) => i).filter(i => !questDone(i) && (QUESTS[i].lvl || 1) <= S.lvl).slice(0, questSlots());
const questNow = q => Math.max(0, Math.min(q.n, q.v(S)));
function claimQuest(i) {
  const q = QUESTS[i];
  if (!activeQuests().includes(i) || q.v(S) < q.n) return;
  S.qdone.push(i); while (S.qdone.includes(S.quest)) S.quest++; S.qdone = S.qdone.filter(k => k >= S.quest); earn(q.coins, q.gems); emit('sfx', 'level');
  emit('toast', `Görev tamam! +${q.coins} 🪙${q.gems ? ` +${q.gems} ⭐` : ''}`); save();
}
const dayKey = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
function claimDaily() {
  const today = new Date(), y = new Date(); y.setDate(y.getDate() - 1);
  if (S.daily.day === dayKey(today)) return null;
  S.daily = { day: dayKey(today), streak: S.daily.day === dayKey(y) ? S.daily.streak + 1 : 1 };
  const k = Math.min(7, S.daily.streak), r = { coins: 100 * k, gems: k === 7 ? 5 : 1, streak: S.daily.streak };
  earn(r.coins, r.gems); save();
  if (S.daily.streak % 7 === 0) earnToken(1, '7 gün üst üste dükkânı açtın');
  return r;
}
const recentNeeds = []; // son gelen dertler, hemen tekrar etmesin
function addCustomer() {
  if (queue.length >= queueMax()) return;
  const ad = S.promo ? ADS_COINS[S.promo.k].bonus : 0; if (ad) S.promo.got++;
  // Rastgele dert: kısa işler daha sık, saatler süren işler daha seyrek gelir
  let open = JOBS.filter(j => j.lvl <= S.lvl && countItems(j.st)); if (!open.length) open = JOBS.filter(j => j.lvl <= S.lvl); // Müşteri istasyonlara göre gelir: boşta duran istasyon daha çok müşteri çeker, her istasyon kendi seviyesinde iş alır
  const bos = t => S.items.filter(i => i.t === t && !i.job).length + .25 * S.items.filter(i => i.t === t && i.job).length - .6 * queue.filter(q => jobSt(q.need) === t).length;
  const f = j => 1 / Math.pow(j.sec + 30, .2), top = t => open.filter(j => j.st === t).reduce((a, j) => a + f(j), 0), w = j => (recentNeeds.includes(j.id) ? 0 : 1) * Math.max(.05, bos(j.st)) * f(j) / top(j.st);
  let roll = Math.random() * open.reduce((a, j) => a + w(j), 0); const need = open.find(j => w(j) && (roll -= w(j)) <= 0) || open[0];
  recentNeeds.unshift(need.id); recentNeeds.length = Math.min(recentNeeds.length, 3, Math.floor(open.length / 2));
  const m = pickCar('w', need.id), c = pick(COLORS); queue.push({ m, c, pos: -14, need: need.id, sabir: 60 + Math.random() * 120, ad, say: talk(need.id, m), to: need.id === 'boya' ? newColor(c) : undefined });
  emit('queue');
}
