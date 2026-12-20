'use strict';
// Öğretici: yeni başlayana oyunu adım adım gösterir. Menüler seviye geldikçe tek tek açılır ve tanıtılır.
const OG_MENU = [
  { id: 'gorev', el: () => $('quest'), lvl: 1, ad: 'Görevler', yazi: 'Görevlerin burada. Bitirdikçe ekstra para ve yıldız kazanırsın. Dokunursan ayrıntısını görürsün.' },
  { id: 'shop', el: () => document.querySelector('#toolbar [data-act="shop"]'), lvl: 1, ad: 'Mağaza', yazi: 'Yeni istasyon, dekor ve çırak buradan alınır. Para biriktikçe uğra, dükkânını büyüt.' },
  { id: 'cars', el: () => document.querySelector('#toolbar [data-act="cars"]'), lvl: 2, ad: 'Arabalar', yazi: 'Kendi arabaların burada. Dayının Broadway\'ini atölyede tamir eder, modifiye eder, yeni araba alırsın.' },
  { id: 'gems', el: () => $('gems').parentNode, lvl: 2, ad: 'Yıldız', yazi: 'Yıldızlar seviye atlayınca ve görevlerden gelir. Bazı özel şeyler yıldızla alınır, idareli harca.' },
  { id: 'map', el: () => $('mapchip'), lvl: 2, ad: 'Dükkân puanı', yazi: 'Müşteriler işinden memnun kalırsa yüksek puan verir. Puan yükseldikçe dükkâna daha çok müşteri gelir.' },
  { id: 'hurda', el: () => $('hurdachip'), lvl: 2, ad: 'Hurdalık', yazi: 'Ölüsü dirisinden ucuz! Hurda arabayı al, atölyede ayağa kaldır, değerinden sat. Her gece 00:00\'da yeni hurdalar gelir.' },
  { id: 'race', el: () => document.querySelector('#toolbar [data-act="race"]'), lvl: 3, ad: 'Yarış', yazi: 'Gece yarışları! Arabanla rakiplere meydan oku. Kazandıkça para ve yıldız toplarsın.' },
  { id: 'edit', el: () => $('editBtn'), lvl: 4, ad: 'Düzenle', yazi: 'Dükkândaki eşyaların yerini değiştir, döndür ya da kaldır. Dükkânını istediğin gibi diz.' },
  { id: 'sanayi', el: () => document.querySelector('#toolbar [data-act="sanayi"]'), lvl: 5, ad: 'Sanayi', yazi: 'Günün işleri, albüm, yolculuk ve ustalar burada. Her gün yeni işler çıkar.' },
  { id: 'tokens', el: () => $('tokens').parentNode, lvl: 5, ad: 'Altın Bijon', yazi: 'Çok değerli! Her 5 seviyede bir kazanırsın. Özel arabalar bununla alınır.' },
  { id: 'gallery', el: () => document.querySelector('#toolbar [data-act="gallery"]'), lvl: 10, ad: 'Galeri', yazi: 'Artık kendi oto galerini açabilirsin. Arabalarını sergile, ilan ver, müzayedede sat.' },
];
const ogMenu = id => OG_MENU.find(m => m.id === id);
// İlk açılıştaki adımlar
const OG_ADIM = [
  { b: 'İlk müşterin geldi!', y: 'Yoldaki arabaya dokun, lifte alalım.', h: () => ogAraba(), dokun: 1, bitti: () => S.items.some(i => i.job) || S.stats.total > 0 },
  { b: 'Usta işe başladı', y: 'Araba lifte çıktı. İş bitince üstünde para çıkacak, biraz bekle.', h: () => ogLift(), hafif: 1, bitti: () => S.items.some(i => i.job && Date.now() >= i.job.end) || S.stats.total > 0 },
  { b: 'İş bitti!', y: 'Parayı toplamak için lifin üstüne dokun.', h: () => ogLift(), dokun: 1, bitti: () => S.stats.total > 0 },
  { b: 'Seviye', y: 'Her iş XP kazandırır. Saat dolunca seviye atlarsın, yeni şeyler açılır.', el: () => $('lv') },
  { b: 'Paran', y: 'Kazandığın para burada birikir. Yolda müşteri oldukça iş al, kazan.', el: () => $('coins').parentNode },
  { menu: 'gorev' }, { menu: 'shop' },
];
const ogS = () => S.ogr || (S.ogr = S.stats.total > 0 ? { a: OG_ADIM.length, gor: OG_MENU.filter(m => m.lvl <= S.lvl).map(m => m.id) } : { a: 0, gor: [] });
const ogKuyruk = []; let ogAktif = null, ogSon = '';

/* ---------- Hedefler (ekrandaki yer) ---------- */
const ekranda = (a, b) => [(a - cam.x) * cam.z + view.w / 2, (b - cam.y) * cam.z + view.h / 2];
function ogAraba() {
  const i = Math.max(0, queue.findIndex(c => freeSt(c.need))), c = queue[i]; if (!c) return null;
  const [a, b] = c.box ? [(c.box[0] + c.box[2]) / 2, (c.box[1] + c.box[3]) / 2] : iso(c.pos, gridSize() + 1.8, .4), [x, y] = ekranda(a, b), z = Math.max(.7, cam.z);
  return { x: x - 48 * z, y: y - 36 * z, w: 96 * z, h: 72 * z };
}
function ogLift() {
  const it = S.items.find(i => i.job && Date.now() >= i.job.end) || S.items.find(i => i.job); if (!it) return null;
  const [x, y] = ekranda(...bubblePos(it)), z = Math.max(.7, cam.z); return { x: x - 32 * z, y: y - 34 * z, w: 64 * z, h: 64 * z };
}
const kutuRect = e => { if (!e || e.hidden) return null; const r = e.getBoundingClientRect(); return r.width ? { x: r.left, y: r.top, w: r.width, h: r.height } : null; };

/* ---------- Şu anki adım ---------- */
function ogSimdi() {
  const o = ogS();
  while (o.a < OG_ADIM.length) {
    const s = OG_ADIM[o.a];
    if (s.bitti && s.bitti()) { o.a++; save(); continue; }
    if (s.menu) { const m = ogMenu(s.menu); return { k: 'i' + o.a, b: m.ad, y: m.yazi, el: m.el, menu: m.id, tamam: 1, n: o.a }; }
    return Object.assign({ k: 'i' + o.a, n: o.a, tamam: !s.bitti }, s);
  }
  if (!ogAktif) ogAktif = ogKuyruk.shift() || null;
  if (!ogAktif) return null;
  const m = ogMenu(ogAktif); return { k: 'm' + m.id, b: 'Yeni açıldı: ' + m.ad, y: m.yazi, el: m.el, menu: m.id, tamam: 1, yeni: 1 };
}
function ogTamam() {
  const o = ogS(), s = ogSimdi(); if (!s) return;
  if (s.menu && !o.gor.includes(s.menu)) o.gor.push(s.menu);
  if (s.yeni) ogAktif = null; else o.a++;
  if (o.a >= OG_ADIM.length) ogSirala();
  sfx('coin'); save(); ogSon = '';
}
function ogGec() { const o = ogS(); o.a = OG_ADIM.length; OG_MENU.forEach(m => { if (m.lvl <= S.lvl && !o.gor.includes(m.id)) o.gor.push(m.id); }); save(); ogSon = ''; }
function ogSirala() { const o = ogS(); if (o.a < OG_ADIM.length) return; OG_MENU.forEach(m => { if (m.lvl <= S.lvl && !o.gor.includes(m.id) && m.id !== ogAktif && !ogKuyruk.includes(m.id)) ogKuyruk.push(m.id); }); }

/* ---------- Menülerin görünmesi ---------- */
function ogMenuler(s) {
  const o = ogS();
  OG_MENU.forEach(m => {
    const e = m.el(); if (!e) return;
    const acik = o.gor.includes(m.id) || (s && s.menu === m.id) || (m.id === 'gallery' && S.gal.open);
    if (e.hidden === !acik) return;
    e.hidden = !acik;
    if (acik) { e.classList.remove('og-yeni'); void e.offsetWidth; e.classList.add('og-yeni'); setTimeout(() => e.classList.remove('og-yeni'), 900); }
  });
}

/* ---------- Ekrandaki kutu ---------- */
const ogEl = document.createElement('div'); ogEl.id = 'ogr'; ogEl.hidden = true;
ogEl.innerHTML = '<div class="og-delik"></div><div class="og-el" aria-hidden="true">👆</div><div class="og-kutu" role="dialog" aria-live="polite"></div>';
document.body.appendChild(ogEl);
const [ogDelik, ogParmak, ogKutu] = ogEl.children;
ogKutu.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); if (b.dataset.og === 'tamam') ogTamam(); else if (b.dataset.og === 'gec') ogGec(); });

function ogKare() {
  requestAnimationFrame(ogKare);
  const mesgul = kediSinema() || !$('modal').hidden || mg || race || tamOyun() || ghost || editMode || pending.length || place !== 'garage';
  const s = mesgul ? null : ogSimdi();
  ogMenuler(s);
  if (!s) { ogEl.hidden = true; return; }
  ogEl.hidden = false; ogEl.classList.toggle('blok', !!s.tamam); ogEl.classList.toggle('hafif', !!s.hafif);
  if (ogSon !== s.k) { // kutunun içini yeniden yaz
    ogSon = s.k; const intro = !s.yeni, top = OG_ADIM.length;
    ogKutu.innerHTML = `<div class="og-bas"><span class="og-av"><svg viewBox="0 0 64 64" aria-hidden="true"><use href="#i-${s.yeni ? 'store' : 'tools'}"/></svg></span><b>${s.b}</b>${intro ? `<small>${s.n + 1}/${top}</small>` : ''}</div><p>${s.y}</p>
      <div class="og-alt">${intro ? '<button class="og-gec" data-og="gec">Öğreticiyi geç</button>' : '<span></span>'}${s.tamam ? `<button class="go" data-og="tamam">${s.yeni ? 'Anladım' : 'Tamam'}</button>` : ''}</div>`;
    ogKutu.style.animation = 'none'; void ogKutu.offsetWidth; ogKutu.style.animation = '';
  }
  const r = s.h ? s.h() : kutuRect(s.el && s.el()), W = view.w, H = view.h, kw = ogKutu.offsetWidth, kh = ogKutu.offsetHeight;
  ogDelik.hidden = !r; ogParmak.hidden = !(r && s.dokun);
  if (!r) { ogKutu.className = 'og-kutu'; Object.assign(ogKutu.style, { left: (W - kw) / 2 + 'px', top: (H - kh) / 2 + 'px' }); return; }
  const p = 7; Object.assign(ogDelik.style, { left: r.x - p + 'px', top: r.y - p + 'px', width: r.w + p * 2 + 'px', height: r.h + p * 2 + 'px' });
  const cx = r.x + r.w / 2, alta = r.y + r.h / 2 < H * .5;
  let top = alta ? r.y + r.h + p + 18 : r.y - p - 18 - kh;
  if (s.dokun) { Object.assign(ogParmak.style, { left: cx + 'px', top: r.y + r.h * .55 + 'px' }); if (alta) top += 34; }
  top = Math.max(8, Math.min(H - kh - 8, top));
  const left = Math.max(10, Math.min(W - kw - 10, cx - kw / 2));
  ogKutu.className = 'og-kutu ' + (alta ? 'ust' : 'alt'); ogKutu.style.left = left + 'px'; ogKutu.style.top = top + 'px'; ogKutu.style.setProperty('--ax', Math.max(22, Math.min(kw - 22, cx - left)) + 'px');
}

on('level', () => ogSirala());
ogS(); ogSirala(); ogMenuler(null); requestAnimationFrame(ogKare);

/* ---------- Bir kerelik hediye: telefondaki kayıt 5. seviyeye çıkar (bilgisayardaki yerel oyuna dokunmaz) ---------- */
function hediye5() {
  if (S.hediye5) return true;
  if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname) && !window.hediyeTest) return true;
  if (ogS().a < OG_ADIM.length || (typeof tamOyun === 'function' && tamOyun())) return false; // öğretici bitsin, oyun açık olmasın
  S.hediye5 = 1;
  if (S.lvl < 5) { let n = -S.xp; for (let l = S.lvl; l < 5; l++) n += xpNeed(l); addXp(n); toast('Hediye: 5. seviyedesin usta!'); }
  save(); emit('change'); return true;
}
if (!hediye5()) { const t = setInterval(() => { if (hediye5()) clearInterval(t); }, 3000); }

/* ---------- Seviye atlayınca: tebrikler ve yeni açılanlar ---------- */
const OG_IKON = { gorev: 'cal', shop: 'store', cars: 'car', gems: 'star', map: 'chart', hurda: 'scrap', race: 'flag', edit: 'tools', sanayi: 'cal', tokens: 'star', gallery: 'gal' };
function seviyePanel(l) {
  const kart = (resim, ad, tur) => `<div class="sv-kart">${resim}<b>${ad}</b><small>${tur}</small></div>`;
  const yeni = [
    ...OG_MENU.filter(m => m.lvl === l).map(m => kart(`<span class="sv-ik">${m.id === 'tokens' ? BOLT : ic(OG_IKON[m.id] || 'tools', OG_IKON[m.id] === 'star' ? 24 : 64)}</span>`, m.ad, 'Yeni menü')),
    ...Object.entries(MODELS).filter(([, m]) => m.lvl === l && !m.token).map(([k, m]) => kart(carCanvas(Object.assign({ m: k, c: GALLERY[k] }, m.fab)), m.name, 'Yeni araba')),
    ...Object.entries(ITEMS).filter(([, d]) => d.lvl === l && !d.gizli).map(([k, d]) => kart(`<canvas data-item="${k}"></canvas>`, d.name, isSt(k) ? 'Yeni istasyon' : 'Mağazada')),
    ...JOBS.filter(j => j.lvl === l).map(j => kart(`<span class="sv-ik sv-emo">${j.icon}</span>`, j.name, 'Yeni iş')),
    ...FLOORS.filter(d => d.lvl === l).map(d => kart(`<span class="sv-ik" style="background:repeating-conic-gradient(${d.a} 0 25%, ${d.b} 0 50%) 50% / 22px 22px"></span>`, d.name + ' zemin', 'Mağazada')),
    ...WALLS.filter(d => d.lvl === l).map(d => kart(`<span class="sv-ik" style="background:linear-gradient(${d.c} 70%, ${d.t} 70%)"></span>`, d.name + ' duvar', 'Mağazada')),
  ];
  const gorev = QUESTS.filter(q => q.lvl === l).map(q => `<li>${q.t}</li>`).join(''), sonraki = l + 1;
  const ilerde = [...OG_MENU.filter(m => m.lvl === sonraki).map(m => m.ad), ...Object.values(MODELS).filter(m => m.lvl === sonraki && !m.token).map(m => m.name)].slice(0, 4);
  openPanel(`Seviye ${l}!`, `<div class="sv">
    <div class="sv-ust"><div class="sv-rozet"><small>SEVİYE</small><b>${l}</b></div><div><h3>Tebrikler usta!</h3><p>Dükkânın büyüyor, adın sanayide duyulmaya başladı.</p>
      <div class="sv-odul"><span>${price(l * 50)}</span><span>${price(2, true)}</span>${l % 5 === 0 ? `<span>${BOLT} 1</span>` : ''}</div></div></div>
    ${yeni.length ? `<h4>Yeni açılanlar</h4><div class="sv-grid">${yeni.join('')}</div>` : ''}
    ${gorev ? `<h4>Yeni görevler</h4><ul class="sv-gorev">${gorev}</ul>` : ''}
    ${ilerde.length ? `<p class="sv-ilerde">Seviye ${sonraki}'de seni bekleyenler: <b>${ilerde.join(', ')}</b></p>` : ''}
    <button class="go sv-btn" data-act="close">Devam</button></div>`, 'seviye');
}

/* ---------- Hurdalık: sağdaki menü, her gece 00:00'da yenilenir ---------- */
function hurdaPanel() { const h = scrapHtml(); S.hurdaYeni = 0; save(); openPanel('Hurdalık', h); }
ACT.hurda = () => showPanel(hurdaPanel);
const iki = n => String(n).padStart(2, '0');
setInterval(() => {
  const b = $('hurdachip'); if (!b || b.hidden) return;
  if (S.scrapAt <= Date.now()) refreshScrap();
  const s = Math.max(0, Math.floor((S.scrapAt - Date.now()) / 1000)); $('hurdasaat').textContent = `${iki(Math.floor(s / 3600))}:${iki(Math.floor(s % 3600 / 60))}:${iki(s % 60)}`;
  $('hurdayeni').hidden = !S.hurdaYeni;
  const m = $('mapchip').getBoundingClientRect(); b.style.top = (m.height ? m.bottom + 8 : m.top) + 'px'; // puanın hemen altında
}, 250);

// Hikâye penceresi sahiplenmeden kapanmaz
const kapatEski = closePanel;
closePanel = function () { if (kediS().d === 'geldi' && $('panel').classList.contains('zorla') && !$('modal').hidden) { sfx('no'); kediMiyav(); return; } return kapatEski.apply(this, arguments); };

// guncelleme denemesi 2
