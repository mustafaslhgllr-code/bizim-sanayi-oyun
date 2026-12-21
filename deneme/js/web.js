'use strict';
// Ofisteki bilgisayar: "galeriden" 2. el sitesi ve müzayede ekranları.
const SITE = 'www.galeriden.oto';
const condText = v => v >= 90 ? 'Çok temiz' : v >= 70 ? 'İyi' : v >= 50 ? 'Orta' : v >= 30 ? 'Yıpranmış' : 'Hurdaya yakın';
const condBar = v => `<span class="cond"><i style="width:${v}%;background:${v >= 70 ? '#4fa64a' : v >= 45 ? '#e8a21c' : '#d8402f'}"></i></span>`;
const ago = t => { const m = Math.floor((Date.now() - t) / 60e3); return m < 1 ? 'Şimdi' : `${m} dk önce`; };
const title = c => `${c.year} ${MODELS[c.m].name}`;
const signed = n => `<b class="${n >= 0 ? 'up-t' : 'down-t'}">${n >= 0 ? '+' : '−'}${fmt(Math.abs(n))} 🪙</b>`;
const mods = modNames;

let filter = 'all', sort = 'new';
function webPanel(view = 'list', arg) {
  const nav = [['list', 'İlanlar'], ['ads', 'İlanlarım'], ['auction', 'Müzayede']], cur = { detail: 'list', sell: 'ads' }[view] || view, n = offerCount();
  const body = { list: webList, detail: webDetail, ads: webAds, sell: webSell, auction: webAuction }[view](arg);
  openPanel(SITE, `<div class="site"><div class="shead"><strong>galeriden</strong><nav>${nav.map(([k, t]) => `<button data-act="web" data-v="${k}" class="${k === cur ? 'on' : ''}">${t}${k === 'ads' && n ? ` <u>${n}</u>` : ''}</button>`).join('')}</nav><span>🪙 ${fmt(S.coins)}</span></div>${body}</div>`, 'web');
}
function webList() {
  const all = S.market.filter(l => filter === 'all' || l.car.m === filter), models = [...new Set(S.market.map(l => l.car.m))];
  if (sort === 'cheap') all.sort((a, b) => a.ask - b.ask); if (sort === 'cond') all.sort((a, b) => b.claim - a.claim);
  const side = (k, t, c) => `<button data-act="filter" data-id="${k}" class="${filter === k ? 'on' : ''}">${t} <small>(${c})</small></button>`;
  return `<div class="cols"><aside><h4>Vasıta</h4>${side('all', 'Tüm araçlar', S.market.length)}${models.map(m => side(m, MODELS[m].name, S.market.filter(l => l.car.m === m).length)).join('')}
    <h4>Sırala</h4>${[['new', 'En yeni'], ['cheap', 'En ucuz'], ['cond', 'En temiz']].map(([k, t]) => `<button data-act="sort" data-id="${k}" class="${sort === k ? 'on' : ''}">${t}</button>`).join('')}</aside>
    <div class="rows"><div class="row rhead"><span></span><span>İlan</span><span>Km</span><span>Durum</span><span>Fiyat</span><span>İl</span></div>
    ${all.map(l => `<button class="row" data-act="web" data-v="detail" data-id="${l.id}">${carCanvas(l.car)}<span><b>${title(l.car)}</b><small>${l.text}</small></span><span>${fmt(l.car.km)}</span><span>${condText(l.claim)}</span><span class="pr">${fmt(l.ask)} 🪙</span><span>${l.city}<small>${ago(l.at)}</small></span></button>`).join('') || '<p class="empty">Bu modelde ilan yok, birazdan yenileri düşer.</p>'}</div></div>`;
}
function webDetail(id) {
  const l = listingById(id); if (!l) return '<p class="empty">Bu ilan yayından kalkmış.</p>';
  const c = l.car, lie = l.expert && l.claim > c.cond;
  return `<div class="detail"><div>${carCanvas(c)}<p class="say">“${l.text}”<br><small>${l.seller}, ${l.city}</small></p></div><div><h3>${title(c)}</h3><div class="bigp">${fmt(l.ask)} 🪙</div>
    <dl><dt>Kilometre</dt><dd>${fmt(c.km)}</dd><dt>Güç</dt><dd>${MODELS[c.m].perf} beygir</dd><dt>Modifiye</dt><dd>${mods(c)}</dd>
    <dt>Satıcıya göre</dt><dd>${condText(l.claim)} (%${l.claim})</dd><dt>Ekspertiz</dt><dd>${l.expert ? `${condBar(c.cond)} %${c.cond}${lie ? ' <b class="down-t">Satıcı abartmış!</b>' : ' <b class="up-t">Satıcı doğru söylüyor</b>'}` : `<button data-act="expert" data-id="${id}">Baktır, ${price(expertFee(l))}</button>`}</dd>
    ${l.expert ? `<dt>Sorunlu parçalar</dt><dd>${Object.keys(PARTS).filter(k => c.parts[k] < 60).map(k => `${PARTS[k].name} %${c.parts[k]}`).join(', ') || 'Yok'}</dd><dt>Gerçek değeri</dt><dd><b>${fmt(carValue(c))} 🪙</b></dd><dt>Tamir masrafı</dt><dd>${fmt(repairCost(c))} 🪙</dd><dt>Tamirli değeri</dt><dd>${fmt(carValue(c, 100))} 🪙</dd>` : ''}</dl>
    <button class="go wide" data-act="buyused" data-id="${id}">Satın al, ${price(l.ask)}</button>
    ${l.tries > 0 ? `<p>Pazarlık yap (${l.tries} hakkın var):</p><div class="chips">${[5, 10, 15].map(p => `<button data-act="haggle" data-id="${id}" data-p="${p}">${fmt(round10(l.ask * (1 - p / 100)))} 🪙 öner</button>`).join('')}</div>` : `<p>${l.deal ? 'Anlaştınız, bu fiyat sana özel.' : 'Satıcı artık pazarlık yapmıyor.'}</p>`}
    <button data-act="web" data-v="list">İlanlara dön</button></div></div>`;
}
function webAds() {
  const free = S.cars.filter(c => !adOf(c) && !isSpecial(c));
  return `<h3>Yayındaki ilanlarım</h3>${S.ads.map(a => { const c = carById(a.carId); return `<div class="ad">${carCanvas(c)}<div><b>${title(c)}</b><small>İstenen: ${fmt(a.ask)} 🪙, tahmini değer: ${fmt(carValue(c))} 🪙</small>
    ${a.offers.map(o => `<div class="offer"><span><b>${o.name}</b> ${o.amount === a.ask ? 'fiyatına alıyor' : 'teklif verdi'}: <b>${fmt(o.amount)} 🪙</b></span><span><button class="buy" data-act="accept" data-car="${c.id}" data-id="${o.id}">Sat</button>${o.pushed || o.amount === a.ask ? '' : `<button data-act="push" data-car="${c.id}" data-id="${o.id}">Biraz çık</button>`}<button data-act="reject" data-car="${c.id}" data-id="${o.id}">Reddet</button></span></div>`).join('') || '<p class="wait">Alıcı bekleniyor…</p>'}
    </div><button data-act="unad" data-car="${c.id}">Yayından kaldır</button></div>`; }).join('') || '<p class="empty">Yayında ilanın yok. Aşağıdan bir araba seç.</p>'}
    <h3>İlan verebileceğim arabalar</h3><div class="cards">${free.map(c => `<div class="card">${carCanvas(c)}<b>${title(c)}</b><small>Değeri ${fmt(carValue(c))} 🪙, durumu %${c.cond}</small><button class="buy" data-act="web" data-v="sell" data-id="${c.id}">İlan ver</button></div>`).join('') || '<p class="empty">Bütün arabaların yayında.</p>'}</div>`;
}
const askHint = (ask, v) => ask < v * .88 ? 'Kelepir: hemen kapış kapış gider' : ask < v * 1.04 ? 'Piyasa fiyatı: çabuk teklif gelir' : ask < v * 1.2 ? 'Biraz yüksek: alıcı pazarlık eder' : 'Çok yüksek: teklif zor gelir';
function webSell(id) {
  const c = carById(id); if (!c) return '<p class="empty">Bu araba artık sende değil.</p>';
  const v = carValue(c);
  return `<div class="detail"><div>${carCanvas(c)}</div><div><h3>${title(c)}</h3><dl><dt>Tahmini değer</dt><dd><b>${fmt(v)} 🪙</b></dd><dt>Sana maliyeti</dt><dd>${fmt(c.paid)} 🪙</dd><dt>Durum</dt><dd>${condBar(c.cond)} %${c.cond}</dd></dl>
    ${c.cond < 100 ? `<p><button data-act="workshop" data-id="${id}">Önce atölyede tamir et</button> <small>Kusursuz hâlinin değeri ${fmt(carValue(c, 100))}</small></p>` : ''}
    <label for="ask">İstediğin fiyat</label><input type="range" id="ask" min="70" max="150" value="105" data-v="${v}"><div class="bigp"><span id="askv">${fmt(round10(v * 1.05))}</span> 🪙</div><p id="askh">${askHint(v * 1.05, v)}</p>
    <p><small>${spotOf(c) >= 0 ? 'Vitrinde durduğu için alıcılar daha çabuk gelir.' : 'Galerinde sergilersen alıcılar daha çabuk gelir.'}</small></p>
    <button class="go wide" data-act="postad" data-id="${id}">İlanı yayınla</button></div></div>`;
}
function webAuction() {
  const wait = S.hallAt - Date.now(), lot = S.lot;
  return `<h3>Salondaki araç</h3>${lot ? `<div class="ad">${carCanvas(lot)}<div><b>${title(lot)}</b><small>${fmt(lot.km)} km, durumu %${lot.cond}, modifiye: ${mods(lot)}</small><small>Tahmini değer ${fmt(carValue(lot))} 🪙, açılış ${fmt(round10(carValue(lot) * .4))} 🪙</small></div><button class="go" data-act="joinlot">Müzayedeye katıl</button></div>` : `<p class="empty">Sıradaki araç <b data-until="${S.lotAt}"></b> sonra salona giriyor.</p>`}
    <h3>Arabamı açık artırmaya çıkar</h3><p>Salon satıştan %${COMMISSION * 100} komisyon alır. Düşük açılış çok alıcı çeker, yüksek açılış seni korur ama araba satılmayabilir.</p>
    ${wait > 0 ? `<p class="empty">Salon hazırlanıyor, <b data-until="${S.hallAt}"></b> sonra yeni araç çıkarabilirsin.</p>` : `<div class="cards">${S.cars.filter(c => !isSpecial(c)).map(c => { const v = carValue(c); return `<div class="card">${carCanvas(c)}<b>${title(c)}</b><small>Değeri ${fmt(v)} 🪙</small>${[50, 75, 95].map(p => `<button class="${p === 50 ? 'buy' : ''} full" data-act="auction" data-id="${c.id}" data-p="${p}">Açılış ${fmt(round10(v * p / 100))} 🪙</button>`).join('')}</div>`; }).join('')}</div>`}`;
}

/* ---------- Canlı müzayede ---------- */
function livePanel() {
  openPanel(SITE, `<div class="live"><div class="lstage">${carCanvas(auc.car)}<b>${title(auc.car)}</b><small>Tahmini değer ${fmt(auc.val)} 🪙, durumu %${auc.car.cond}</small></div>
    <div class="lside"><div id="lsay"></div><div class="bigp" id="lbid"></div><div id="lwho"></div><div class="ltime"><i id="ltime"></i></div><ol id="llog"></ol><div id="lact"></div></div></div>`, 'web');
  drawLive();
}
function drawLive() {
  const a = auc; if (!a || !$('lbid')) return;
  $('lbid').textContent = `${fmt(a.bid || a.next)} 🪙`;
  $('lwho').innerHTML = a.leader ? `En yüksek teklif: <b>${a.leader}</b>` : 'Açılış fiyatı, ilk teklif bekleniyor';
  $('llog').innerHTML = a.log.map(([n, b]) => `<li class="${n === 'Sen' ? 'me' : ''}"><span>${n}</span><b>${fmt(b)}</b></li>`).join('');
  $('lact').innerHTML = a.done ? { sold: `<p>${a.leader} aldı. Komisyondan sonra eline geçen: <b>${fmt(a.net || 0)} 🪙</b></p><p>Kârın: ${signed(a.profit || 0)}</p>`, unsold: '<p>Kimse açılış fiyatını vermedi, araba sende kaldı.</p>', won: '<p>Hayırlı olsun, araba artık senin!</p>', lost: `<p>${a.leader ? `Araba ${a.leader} adlı alıcıya gitti.` : 'Araba satılmadı.'}</p>` }[a.result] + '<button class="go wide" data-act="endauction">Tamam</button>'
    : a.mode === 'buy' ? `<button class="go wide" data-act="bid" ${a.leader === 'Sen' ? 'disabled' : ''}>${a.leader === 'Sen' ? 'En yüksek teklif sende' : `${fmt(a.next)} 🪙 ver`}</button><button class="wide" data-act="quitauction">Çekil</button>` : '';
  liveTimer();
}
function liveTimer() {
  const a = auc; if (!a || !$('ltime')) return;
  $('ltime').style.width = `${Math.max(0, Math.min(100, a.t / 6 * 100))}%`;
  $('lsay').textContent = a.done ? (a.result === 'sold' || a.result === 'won' || (a.result === 'lost' && a.leader) ? 'SATTIM! 🔨' : 'Satılmadı') : a.t < 1.6 ? 'Satıyoruuum…' : a.t < 3.2 ? 'Satıyorum…' : a.leader ? 'Artıran var mı?' : 'Müzayede başladı!';
}
on('auction', drawLive);
on('market', () => { if (redraw && redraw.fn === webPanel && ['ads', undefined].includes(redraw.a[0])) refreshPanel(); });

/* ---------- Galeri pencereleri ---------- */
function galleryPanel() {
  if (!S.gal.open) {
    const a = S.cars.length >= GALLERY_MIN_CARS, b = S.coins >= GALLERY_FEE, li = (ok, t) => `<li class="${ok ? 'ok' : ''}">${ok ? '✓' : '✕'} ${t}</li>`;
    openPanel('Oto galeri aç', `<div class="big">${carCanvas({ m: 'clio', c: '#2f7fd6', rim: 1 })}<p>Arabalarını vitrine çıkar, ofisindeki bilgisayardan 2. el al sat, müzayedede açık artırmaya gir.</p>
      <ul class="req">${li(a, `En az ${GALLERY_MIN_CARS} araba (sende ${S.cars.length})`)}${li(b, `Açılış ücreti ${price(GALLERY_FEE)}`)}</ul>
      ${a && b ? `<button class="go" data-act="opengallery">Galeriyi aç, ${price(GALLERY_FEE)}</button>` : `<button class="go" data-act="${a ? 'close' : 'cars'}">${a ? 'Biraz daha kazanayım' : 'Araba al'}</button>`}</div>`, 'small');
    return;
  }
  const next = GALLERY_LEVELS[S.gal.lvl + 1];
  openPanel('Galerim', `<div class="big"><p><b>${gallerySpots()}</b> vitrin yerin var.</p><p>Satılan araba: <b>${fmt(S.stats.sold)}</b>, müzayedede: <b>${fmt(S.stats.auctions)}</b></p><p>Al sat kârın: ${signed(S.stats.profit)}</p>
    ${next ? `<button class="go" data-act="growgallery">${next.spots} yere büyüt, ${price(next.price)}</button>` : '<p>Galerin en büyük boyda.</p>'} <button data-act="close">Kapat</button></div>`, 'small');
}
function showCarPanel(id) {
  const c = carById(id), ad = adOf(c);
  openPanel(title(c), `<div class="big">${carCanvas(c)}<p>${isSpecial(c) ? 'Paha biçilemez, satılamaz' : `Değeri <b>${fmt(carValue(c))} 🪙</b>, sana maliyeti ${fmt(c.paid)} 🪙`}</p><p>${condBar(c.cond)} Durumu %${c.cond}, ${fmt(c.km)} km</p>
    <div class="stack">${isSpecial(c) ? '' : ad ? `<button class="go" data-act="web" data-v="ads">İlanda: ${fmt(ad.ask)} 🪙${ad.offers.length ? `, ${ad.offers.length} teklif var` : ''}</button>` : `<button class="go" data-act="web" data-v="sell" data-id="${id}">2. el ilanı ver</button>`}
    ${isSpecial(c) ? '' : '<button data-act="web" data-v="auction">Müzayedeye çıkar</button>'}<button data-act="tune" data-id="${id}">Modifiye</button><button data-act="workshop" data-id="${id}">Atölyede tamir et</button><button data-act="unshow" data-id="${id}">Vitrinden kaldır</button></div></div>`, 'small');
}
function pickCarPanel(i) {
  const free = S.cars.filter(c => spotOf(c) < 0);
  openPanel('Hangi arabayı sergileyelim?', `<div class="cards">${free.map(c => `<div class="card">${carCanvas(c)}<b>${title(c)}</b><small>${whereIs(c)}${isSpecial(c) ? ', özel araba' : `, değeri ${fmt(carValue(c))} 🪙`}</small><button class="buy" data-act="showcar" data-id="${c.id}" data-i="${i}">Vitrine koy</button></div>`).join('') || '<p class="empty">Bütün arabaların zaten vitrinde.</p>'}</div>`);
}
const whereIs = c => spotOf(c) >= 0 ? 'galeride' : parkedAt(c) ? 'garajda' : 'depoda';
function goTo(p) {
  closePanel(); if (ghost) endPlace(); if (editMode) setEdit(false);
  place = p; document.body.classList.toggle('gallery', p === 'gallery'); traffic = []; fitCam(); hud();
}
const offerOf = d => { const ad = S.ads.find(a => a.carId === +d.car); return [ad, ad && ad.offers.find(o => o.id === +d.id)]; };

const WEB_ACT = {
  web: d => { showPanel(webPanel, d.v || 'list', d.id ? +d.id : undefined); },
  filter: d => { filter = d.id; refreshPanel(); }, sort: d => { sort = d.id; refreshPanel(); },
  expert: d => { const l = listingById(+d.id); if (l && pay(expertFee(l))) { l.expert = true; save(); refreshPanel(); } },
  haggle: d => { const l = listingById(+d.id); if (!l) { refreshPanel(); return; } if (haggle(l, +d.p)) { toast('Satıcı kabul etti, hayırlı olsun!'); sfx('coin'); } else { toast(l.tries ? 'Satıcı: “Abi o fiyata olmaz”' : 'Satıcı pazarlığı kapattı'); sfx('no'); } refreshPanel(); },
  buyused: d => { const l = listingById(+d.id); if (!l) { refreshPanel(); return; } if (buyListing(l)) { const i = S.gal.spots.findIndex((s, k) => !s && k < gallerySpots()); if (i >= 0) showInGallery(l.car.id, i); toast(`${title(l.car)} senin! ${i >= 0 ? 'Vitrine kondu.' : 'Depoya kondu.'}`); showPanel(webPanel, 'sell', l.car.id); } },
  postad: d => { const c = carById(+d.id); createAd(c, carValue(c) * $('ask').value / 100); toast('İlanın yayında, teklifler birazdan gelir'); showPanel(webPanel, 'ads'); },
  unad: d => { S.ads = S.ads.filter(a => a.carId !== +d.car); save(); hud(); refreshPanel(); },
  accept: d => { const [ad, o] = offerOf(d); if (!o) return; const r = acceptOffer(ad, o); if (r) { openPanel('Satıldı!', `<div class="big">${carCanvas(r.c)}<p><b>${o.name}</b>, ${title(r.c)} için <b>${fmt(r.amount)} 🪙</b> ödedi.</p><p>Kârın: ${signed(r.profit)}</p><button class="go" data-act="web" data-v="ads">İlanlarıma dön</button> <button data-act="close">Kapat</button></div>`, 'small'); } },
  push: d => { const [ad, o] = offerOf(d); if (o) pushOffer(ad, o); hud(); },
  reject: d => { const [ad, o] = offerOf(d); if (o) { ad.offers = ad.offers.filter(x => x !== o); save(); hud(); refreshPanel(); } },
  auction: d => { const c = carById(+d.id); if (!canSell(c) || S.hallAt > Date.now()) return; startAuction('sell', c, carValue(c) * d.p / 100); livePanel(); },
  joinlot: () => { if (!S.lot) return; startAuction('buy', S.lot, carValue(S.lot) * .4); livePanel(); },
  bid: myBid,
  quitauction: () => { if (auc.leader === 'Sen') { toast('En yüksek teklif sendeyken çekilemezsin'); return; } auc = null; showPanel(webPanel, 'auction'); },
  endauction: () => { auc = null; showPanel(webPanel, 'auction'); },
  gallery: () => S.gal.open ? goTo('gallery') : showPanel(galleryPanel),
  galinfo: () => showPanel(galleryPanel), garage: () => goTo('garage'),
  opengallery: () => { if (openGallery()) { goTo('gallery'); toast('Galerin açıldı! Ofisteki bilgisayara dokun.'); } },
  growgallery: () => { const n = GALLERY_LEVELS[S.gal.lvl + 1]; if (n && pay(n.price)) { S.gal.lvl++; sfx('level'); save(); closePanel(); } },
  showcar: d => { showInGallery(+d.id, +d.i); closePanel(); },
  unshow: d => { unplaceCar(+d.id); save(); closePanel(); },
};
document.addEventListener('input', e => { if (e.target.id !== 'ask') return; const v = +e.target.dataset.v, a = v * e.target.value / 100; $('askv').textContent = fmt(round10(a)); $('askh').textContent = askHint(a, v); });
