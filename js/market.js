'use strict';
// Galericilik kuralları: araba değeri, 2. el ilanları, teklifler ve müzayede. Ekran çizmez.
const GALLERY_MIN_CARS = 5, GALLERY_FEE = 10000;
const GALLERY_LEVELS = [{ spots: 4 }, { spots: 7, price: 40000 }, { spots: 11, price: 150000 }];
const MARKET_SIZE = 8, LISTING_EVERY = 40e3, LOT_EVERY = 180e3, COMMISSION = .05;
const YEARS = { broadway: [1987, 1997], vosvos: [1963, 1978], murat: [1977, 1988], r12: [1989, 2000], i20: [2021, 2024], leon: [2000, 2005], clio: [2001, 2005], audi: [2019, 2024], bmw: [2014, 2020], merco: [2017, 2020], g63: [2019, 2024], amggt: [2015, 2021], amggtr: [2017, 2021], f458: [2012, 2015], mclaren: [2017, 2022], lambo: [2013, 2014], bugatti: [2016, 2022] };
const PEOPLE = ['Ahmet K.', 'Zeynep A.', 'Murat D.', 'Elif S.', 'Hasan T.', 'Derya Ö.', 'Kemal B.', 'Ayşe Y.', 'Orhan G.', 'Seda P.', 'Volkan E.', 'Nazlı C.', 'İsmail U.', 'Gizem R.', 'Tuncay L.', 'Pelin V.'];
const CITIES = ['İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Adana', 'Konya', 'Antalya', 'Trabzon', 'Gaziantep', 'Eskişehir'];
const AD_TEXT = [
  [80, ['Garaj arabasıdır, kapalı otoparkta durdu.', 'Bakımları zamanında yapıldı, masrafsız.', 'Arayan bilir, temizi zor bulunur.']],
  [50, ['Ufak tefek çizikleri var, yürüyeni sağlam.', 'Aile arabasıydı, ihtiyaçtan satılık.', 'Birkaç masrafı var, fiyata yansıttım.']],
  [0, ['Yürür vaziyette, toplayana hayırlı olsun.', 'Uzun süre yattı, ilgilenecek usta arıyor.', 'Masraflı ama ucuz. Pazarlık araç başında.']],
];
const rnd = (a, b) => a + Math.random() * (b - a);
const round10 = v => Math.max(10, Math.round(v / 10) * 10);

const basePrice = m => MODELS[m].worth || MODELS[m].price;
function carValue(c, cond = c.cond) {
  const b = basePrice(c.m);
  const mods = Object.entries(UPGRADES).reduce((a, [k, u]) => a + Math.max(u.min, b * u.k) * c.up[k] * (c.up[k] + 1) / 2 * .4, 0)
    + modValue(c);
  return round10(b * (.3 + .55 * cond / 100) * (1 - Math.min(.25, c.km / 1.2e6)) + mods);
}
// Hepsini ustaya yaptırmak, elle değiştirmekten %30 pahalı
const repairCost = c => Math.round(Object.keys(PARTS).reduce((a, k) => a + (canOp(c, k, 'swap') ? opCost(c, k, 'swap') : 0), 0) * 1.3);
function spendOn(c, cost) { if (!pay(cost)) return false; c.paid += cost; return true; }
function repairCar(c) {
  if (c.cond >= 100 || !spendOn(c, repairCost(c))) return false;
  c.pro = true;
  Object.keys(PARTS).forEach(k => { c.parts[k] = 100; }); syncCond(c); addXp(5); save(); emit('sfx', 'buy'); return true;
}

/* ---------- Galeri ---------- */
const gallerySpots = () => GALLERY_LEVELS[S.gal.lvl].spots;
const spotOf = c => S.gal.spots.indexOf(c.id);
const adOf = c => S.ads.find(a => a.carId === c.id);
const offerCount = () => S.ads.reduce((n, a) => n + a.offers.length, 0);
function openGallery() {
  if (S.gal.open || S.cars.length < GALLERY_MIN_CARS || !pay(GALLERY_FEE)) return false;
  S.gal.open = true;
  // İlk açılışta boşta olan arabalar vitrine çıkar
  const idle = S.cars.filter(c => !S.items.some(i => i.car === c.id));
  for (let i = 0; i < gallerySpots(); i++) S.gal.spots[i] = idle[i] ? idle[i].id : null;
  addXp(50); tickMarket(); save(); emit('sfx', 'level'); return true;
}
function showInGallery(carId, i) {
  unplaceCar(carId); S.gal.spots[i] = carId; save(); emit('change');
}
function unplaceCar(id) {
  S.items.forEach(i => { if (i.car === id) i.car = null; });
  S.gal.spots = S.gal.spots.map(s => s === id ? null : s);
}
function removeCar(c) {
  unplaceCar(c.id); S.ads = S.ads.filter(a => a.carId !== c.id); S.cars = S.cars.filter(x => x !== c);
}
function canSell(c) {
  if (isSpecial(c)) { emit('toast', 'Özel arabalar satılamaz'); return false; }
  if (S.cars.length > 1) return true;
  emit('toast', 'Son arabanı satamazsın, yaya kalırsın'); return false;
}
function finishSale(c, amount, how) {
  const profit = amount - c.paid;
  removeCar(c); earn(amount); S.stats.sold++; S.stats.profit += profit; if (how === 'auction') S.stats.auctions++;
  if (S.stats.sold % SOLD_STEP === 0) earnToken(1, `${S.stats.sold}. arabanı sattın`);
  addXp(10 + S.lvl * 2); save(); emit('sfx', 'level'); emit('market');
  return profit;
}

/* ---------- 2. el ilanları ---------- */
function rollParts(c, avg) { Object.keys(PARTS).forEach(k => { c.parts[k] = Math.round(Math.max(4, Math.min(100, avg + rnd(-28, 28)))); }); return syncCond(c); }
function usedCar() {
  const pool = Object.keys(MODELS).filter(k => !MODELS[k].token && YEARS[k] && MODELS[k].lvl <= S.lvl + 2 && (!MODELS[k].gem || Math.random() < .15));
  const m = pick(pool), c = newCar(0, m, pick(COLORS));
  rollParts(c, rnd(25, 96)); c.year = Math.round(rnd(...(YEARS[m] || [2010, 2024]))); c.km = Math.round(rnd(20, 320)) * 1000;
  if (Math.random() < .3) c.rim = 1 + Math.floor(Math.random() * 2);
  if (Math.random() < .2) c.up.engine = 1 + Math.floor(Math.random() * 2);
  if (Math.random() < .15) c.spoiler = wingAt(c.m, Math.random() * 2 | 0);
  if (Math.random() < .15) c.stripe = 1 + Math.floor(Math.random() * 4);
  return c;
}
function newListing() {
  const car = usedCar(), shady = Math.random() < .25;
  const claim = shady ? Math.min(98, car.cond + Math.round(rnd(12, 35))) : car.cond; // bazı satıcılar abartır
  const ask = round10(carValue(car, claim) * rnd(.85, 1.25));
  return { id: S.nextId++, car, claim, ask, min: round10(ask * rnd(.8, .97)), seller: pick(PEOPLE), city: pick(CITIES), text: pick(AD_TEXT.find(t => claim >= t[0])[1]), tries: 2, expert: false, at: Date.now(), until: Date.now() + rnd(5, 20) * 60e3 };
}
const listingById = id => S.market.find(l => l.id === id);
function addUsed(car, paid) { car.id = S.nextId++; car.paid = paid; S.cars.push(car); addXp(10); save(); emit('sfx', 'buy'); }
function buyListing(l) {
  if (!pay(l.ask)) return false;
  S.market = S.market.filter(x => x !== l); addUsed(l.car, l.ask); return true;
}
function haggle(l, pct) { // true: kabul, false: hayır
  if (l.tries < 1) return false;
  const offer = round10(l.ask * (1 - pct / 100)); l.tries--;
  const ok = offer >= l.min; if (ok) { l.ask = offer; l.tries = 0; l.deal = true; }
  save(); return ok;
}
const expertFee = l => Math.max(20, round10(basePrice(l.car.m) * .02));

function newOfferTime(ad, c) {
  const ratio = ad.ask / carValue(c);
  return rnd(15, 45) * 1e3 * Math.max(.4, Math.pow(ratio, 2.5)) * (spotOf(c) >= 0 ? .6 : 1);
}
function createAd(c, ask) {
  if (adOf(c) || isSpecial(c)) return; const ad = { carId: c.id, ask: round10(ask), offers: [], next: 0 };
  ad.next = Date.now() + newOfferTime(ad, c); S.ads.push(ad); save(); emit('sfx', 'start'); emit('market');
}
function acceptOffer(ad, o) { const c = carById(ad.carId); if (!canSell(c)) return null; return { c, amount: o.amount, profit: finishSale(c, o.amount, 'ad') }; }
function pushOffer(ad, o) {
  if (o.pushed) return; o.pushed = true;
  if (Math.random() < .6) { o.amount = Math.min(ad.ask, round10(o.amount * 1.06)); emit('toast', `${o.name} teklifini yükseltti`); emit('sfx', 'coin'); }
  else { ad.offers = ad.offers.filter(x => x !== o); emit('toast', `${o.name} vazgeçti`); emit('sfx', 'no'); }
  save(); emit('market');
}
function tickMarket() {
  if (!S.gal.open) return;
  const now = Date.now(); let news = false;
  S.market = S.market.filter(l => l.until > now || l.deal);
  if (S.market.length >= MARKET_SIZE) S.marketAt = now + LISTING_EVERY;
  while (S.market.length < MARKET_SIZE && S.marketAt <= now) { S.market.unshift(newListing()); S.marketAt += LISTING_EVERY; }
  for (const ad of S.ads) {
    const c = carById(ad.carId); if (!c) continue;
    for (let i = 0; i < 20 && ad.next <= now; i++) {
      if (ad.offers.length < 4) {
        const want = carValue(c) * rnd(.75, 1.1);
        if (ad.ask <= want * 1.4) { ad.offers.push({ id: S.nextId++, name: pick(PEOPLE.filter(p => !ad.offers.some(o => o.name === p))), amount: Math.min(ad.ask, round10(want)) }); news = true; }
        ad.next += newOfferTime(ad, c);
      } else ad.next = now + newOfferTime(ad, c);
    }
    if (ad.next <= now) ad.next = now + newOfferTime(ad, c);
  }
  if (!S.lot && S.lotAt <= now) S.lot = usedCar();
  if (news) { save(); emit('change'); emit('market'); emit('sfx', 'coin'); emit('toast', 'İlanına yeni teklif geldi'); }
}

/* ---------- Müzayede ---------- */
let auc = null; // canlı müzayede
function startAuction(mode, car, start) {
  const val = carValue(car), names = PEOPLE.slice().sort(() => Math.random() - .5).slice(0, 5);
  const [lo, hi] = mode === 'sell' ? [.7, 1.25] : [.55, 1.02];
  auc = { mode, car, val, bid: 0, next: round10(start), step: round10(val * .04), leader: null, t: 8, log: [], done: false, result: '', bidders: names.map(name => ({ name, limit: val * rnd(lo, hi) })) };
  if (mode === 'sell') { S.hallAt = Date.now() + LOT_EVERY; S.ads = S.ads.filter(a => a.carId !== car.id); }
  else { S.lot = null; S.lotAt = Date.now() + LOT_EVERY; }
  save(); emit('change');
}
function placeBid(name) {
  auc.bid = auc.next; auc.leader = name; auc.next = auc.bid + auc.step; auc.t = 6;
  auc.log.unshift([name, auc.bid]); auc.log.length = Math.min(6, auc.log.length);
  emit('sfx', name === 'Sen' ? 'start' : 'shift'); emit('auction');
}
function myBid() {
  if (!auc || auc.done || auc.mode !== 'buy' || auc.leader === 'Sen') return;
  if (S.coins < auc.next) { emit('toast', 'Bu teklife paran yetmiyor'); emit('sfx', 'no'); return; }
  placeBid('Sen');
}
function tickAuction(dt) {
  if (!auc || auc.done) return;
  auc.t -= dt;
  const ready = auc.bidders.filter(b => b.name !== auc.leader && b.limit >= auc.next);
  if (ready.length && Math.random() < dt * .9) { placeBid(pick(ready).name); return; }
  if (auc.t > 0) return;
  auc.done = true;
  if (auc.mode === 'sell') {
    if (auc.leader) { const net = Math.round(auc.bid * (1 - COMMISSION)), p = finishSale(auc.car, net, 'auction'); auc.net = net; auc.profit = p; auc.result = 'sold'; }
    else { auc.result = 'unsold'; emit('sfx', 'no'); }
  } else if (auc.leader === 'Sen' && pay(auc.bid)) { addUsed(auc.car, auc.bid); auc.result = 'won'; }
  else { auc.result = 'lost'; emit('sfx', 'no'); }
  emit('auction');
}
