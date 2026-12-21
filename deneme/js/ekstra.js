'use strict';
// Sanayi hayatı: günün işleri, koleksiyon albümü, sen yokken kasa, hikâyeli müşteriler, samanlık arabası,
// yolculuklar, haftanın etkinlikleri, usta yetiştirme, drift ve park yarışları, gece-gündüz ve hava.
const EK = () => {
  const e = S.ek || (S.ek = {});
  e.gun = e.gun || { day: '', ids: [], base: {}, got: [], chest: false, streak: 0 };
  e.album = e.album || []; e.albumGot = e.albumGot || []; e.trips = e.trips || []; e.hatira = e.hatira || [];
  e.usta = e.usta || []; e.story = e.story || { i: 0, step: 0, wait: 0 }; e.ds = e.ds || { trips: 0, barns: 0, drift: 0, park: 0 };
  e.drift = e.drift || 0; e.park = e.park || 0; e.kasa = e.kasa || 0; e.pembe = e.pembe || false;
  return e;
};
const hashOf = s => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };
const todayKey = () => dayKey(new Date());

/* ---------- 1. Günün işleri ---------- */
// lvl: kaçıncı seviyeden sonra çıkar. n(l): hedef seviyeyle büyür, t(n): yazısı
const bayIsi = s => JOBS.filter(j => j.st === 'bay').reduce((a, j) => a + (s.stats.jobs[j.id] || 0), 0);
const GUNLUK = [
  { id: 'is5', lvl: 1, n: l => 3 + 2 * Math.floor(l / 4), t: n => `Bugün ${n} iş bitir`, v: s => s.stats.total },
  { id: 'el2', lvl: 1, n: l => 1 + Math.floor(l / 6), t: n => `${n} işi elinle yap`, v: s => s.stats.hand },
  { id: 'yikama', lvl: 1, n: l => 2 + Math.floor(l / 5), t: n => `${n} araba yıka`, v: s => s.stats.jobs.yikama || 0 },
  { id: 'lastik', lvl: 2, n: l => 2 + Math.floor(l / 8), t: n => `${n} lastik işi yap`, v: s => (s.stats.jobs.patlak || 0) + (s.stats.jobs.lastik || 0) + (s.stats.jobs.balans || 0) },
  { id: 'tamir', lvl: 3, n: l => 1 + Math.floor(l / 10), t: n => `Atölyede ${n} tamir yap`, v: s => s.stats.repairs },
  { id: 'bay', lvl: 4, n: l => 2 + Math.floor(l / 7), t: n => `Servis liftinde ${n} iş yap`, v: bayIsi },
  { id: 'yaris', lvl: 5, n: l => 1 + Math.floor(l / 12), t: n => n > 1 ? `${n} gece yarışı kazan` : 'Bir gece yarışı kazan', v: s => s.stats.wins },
  { id: 'yol', lvl: 8, n: () => 1, t: () => 'Bir arabanı yolculuğa gönder', v: () => EK().ds.trips },
  { id: 'drift', lvl: 9, n: () => 1, t: () => 'Drift ya da park yarışına katıl', v: () => EK().ds.drift + EK().ds.park },
];
const gunT = id => GUNLUK.find(x => x.id === id), gunN = t => t.n(S.lvl), gunYazi = t => t.t(gunN(t));
function gunTazele() {
  const g = EK().gun, d = todayKey(); if (g.day === d && g.ids.every(gunT)) return g;
  const y = new Date(); y.setDate(y.getDate() - 1); if (g.day !== d && (g.day !== dayKey(y) || !g.chest)) g.streak = 0;
  const pool = GUNLUK.filter(t => t.lvl <= S.lvl), ids = []; let k = 0; while (ids.length < 3 && pool.length) { const i = Math.floor(hashOf(d + k++) * pool.length); ids.push(pool.splice(i, 1)[0].id); }
  Object.assign(g, { day: d, ids, got: [], chest: false, base: Object.fromEntries(ids.map(id => [id, gunT(id).v(S)])) }); save(); return g;
}
const gunNow = id => { const g = EK().gun, t = gunT(id); return Math.max(0, Math.min(gunN(t), t.v(S) - (g.base[id] || 0))); };
const gunPara = () => 60 + S.lvl * 30, sandik = () => { const g = EK().gun; return { coins: 250 + S.lvl * 60, gems: Math.min(5, 1 + g.streak) }; };
function gunHtml() {
  const g = gunTazele(), s = sandik(), all = g.ids.every(id => g.got.includes(id));
  return `<div class="ek-top"><div><h3>Bugünün üç işi</h3><small>Her gün yenisi gelir. Üçünü de bitirirsen sandık açılır, her gün üst üste gelince sandık büyür.</small></div><div class="ek-seri"><b>${g.streak}</b><small>günlük seri</small></div></div>
    <div class="ek-list">${g.ids.map(id => { const t = gunT(id), n = gunNow(id), got = g.got.includes(id), N = gunN(t);
      return `<div class="ek-row ${got ? 'done' : ''}"><i>${got ? '✓' : ''}</i><div><b>${gunYazi(t)}</b><span class="ek-bar"><u style="width:${n / N * 100}%"></u></span></div><em>${n} / ${N}</em>${got ? '<span class="lock">Alındı</span>' : n >= N ? `<button class="buy" data-act="gunal" data-id="${id}">${price(gunPara())}</button>` : `<span class="lock">${price(gunPara())}</span>`}</div>`; }).join('')}</div>
    <div class="ek-sandik ${g.chest ? 'acik' : all ? 'hazir' : ''}"><div class="ek-kutu">${ic('star')}</div><div><b>Günün sandığı</b><small>${price(s.coins)} ve ${price(s.gems, true)}. 7 gün üst üste açarsan bir Altın Bijon da çıkar.</small></div>${g.chest ? '<span class="lock">Açıldı, yarın yenisi</span>' : all ? '<button class="gold" data-act="sandik">Sandığı aç</button>' : `<span class="lock">${g.got.length} / 3 iş</span>`}</div>`;
}

/* ---------- 2. Koleksiyon albümü ---------- */
const SETLER = [
  { id: 'yerli', n: 'Sanayinin efsaneleri', cars: ['broadway', 'murat', 'r12'], coins: 3000, gems: 5 },
  { id: 'hatch', n: 'Sıcak hatchbackler', cars: ['i20', 'leon', 'clio'], coins: 6000, gems: 5 },
  { id: 'alman', n: 'Alman ekolü', cars: ['vosvos', 'audi', 'bmw', 'merco'], coins: 20000, gems: 8, token: 1 },
  { id: 'yildiz', n: 'Yıldızlı aile', cars: ['merco', 'g63', 'amggt'], coins: 40000, gems: 10, token: 1 },
  { id: 'super', n: 'Süper sporlar', cars: ['f458', 'mclaren', 'lambo', 'bugatti'], coins: 100000, gems: 20, token: 2 },
];
function albumGuncelle() { const a = EK().album; let yeni = false; S.cars.forEach(c => { if (MODELS[c.m] && !a.includes(c.m)) { a.push(c.m); yeni = true; } }); return yeni; }
const setTamam = s => s.cars.every(m => EK().album.includes(m));
function albumHtml() {
  albumGuncelle(); const e = EK();
  return `<div class="ek-top"><div><h3>Koleksiyon albümü</h3><small>Bir arabayı bir kere garajına alman yeter, sonra satsan da albümde kalır. Seti tamamlayan büyük ödülü alır.</small></div><div class="ek-seri"><b>${e.album.length}</b><small>/ ${Object.keys(MODELS).length} araba</small></div></div>
    ${SETLER.map(s => { const n = s.cars.filter(m => e.album.includes(m)).length, got = e.albumGot.includes(s.id);
      return `<section class="ek-set ${got ? 'done' : ''}"><header><b>${s.n}</b><small>${n} / ${s.cars.length}</small><span>${price(s.coins)} ${price(s.gems, true)}${s.token ? ` +${s.token} ${BOLT}` : ''}</span>${got ? '<em>Tamamlandı</em>' : n === s.cars.length ? `<button class="gold" data-act="setal" data-id="${s.id}">Ödülü al</button>` : ''}</header>
        <div class="ek-slots">${s.cars.map(m => `<figure class="${e.album.includes(m) ? '' : 'yok'}">${carCanvas({ m, c: GALLERY[m] })}<figcaption>${e.album.includes(m) ? MODELS[m].name : '?'}</figcaption></figure>`).join('')}</div></section>`; }).join('')}`;
}

/* ---------- 3. Sen yokken kasa ---------- */
const kasaSaat = () => (S.staff * 110 + S.lvl * 12);
function kasaHesapla(seen) {
  if (!S.staff || !seen) return 0;
  const h = Math.min(8, (Date.now() - seen) / 36e5); return h < .25 ? 0 : Math.round(h * kasaSaat());
}

/* ---------- 4. Hikâyeli müşteriler ---------- */
const HIKAYE = [
  { kim: 'Emre', m: 'murat', ad: "Dedenin Murat'ı", adim: [
    ['yikama', "Dedemden kalan Murat yıllarca ahırda bekledi. Önce şu tozunu bir alalım usta.", '#9aa5b1'],
    ['aku', 'Yıkayınca ne güzel çıktı! Ama marş basmıyor, akü ölmüş olmalı.', '#9aa5b1'],
    ['lastik', 'Çalıştı! Dedem görse ağlardı. Lastikler taş gibi olmuş ama.', '#9aa5b1'],
    ['boya', 'Dedemin arabası kremdi. Aynısına boyar mısın, hatırası kalsın.', '#9aa5b1', '#f4efe2'],
    ['egzoz', 'Son bir iş kaldı: dedemin zamanındaki gibi gürlesin istiyorum.', '#f4efe2']], coins: 3000, gems: 5, token: 1 },
  { kim: 'Zeynep', m: 'vosvos', ad: 'Düğün arabası', adim: [
    ['yikama', "Gelecek ay düğünüm var, babamın Vosvos'u gelin arabası olacak!", '#2f7fd6'],
    ['patlak', 'Lastiğin biri inmiş, düğün günü yolda kalmayalım.', '#2f7fd6'],
    ['fren', 'Frenler biraz ötüyor, konvoyda mahcup olmayayım.', '#2f7fd6'],
    ['boya', 'Ve en önemlisi: rengi gelinlik gibi açık olsun!', '#2f7fd6', '#f4efe2']], coins: 2500, gems: 4 },
  { kim: 'Taksici Hüsnü', m: 'r12', ad: "Hüsnü'nün son seferi", adim: [
    ['yag', "Otuz yıl bu Toros'la taksicilik yaptım, emekli oluyorum. Son bir bakım yapalım.", '#ffc629'],
    ['balans', 'Direksiyon hâlâ sağa çekiyor, yıllardır böyle gezdim.', '#ffc629'],
    ['klima', 'Müşterilerim hep sıcaktan yakınırdı. Son seferde serin olsun.', '#ffc629'],
    ['motor', "Toros'u torunuma vereceğim. Motoru sıfır gibi olsun.", '#ffc629']], coins: 8000, gems: 6, token: 1 },
];
const hikayeSimdi = () => { const st = EK().story, h = HIKAYE[st.i]; return h && { h, a: h.adim[st.step], st }; };
function hikayeMusteri() { // sıradaki müşteri bazen hikâyenin sahibidir
  const x = hikayeSimdi(); if (!x || Date.now() < x.st.wait || jobById(x.a[0]).lvl > S.lvl) return null;
  if (queue.some(q => q.story) || S.items.some(i => i.job && i.job.story)) return null;
  return { m: x.h.m, c: x.a[2], pos: -14, need: x.a[0], ad: 0, say: `${x.h.kim}: ${x.a[1]}`, to: x.a[3], story: 1, kim: x.h.kim };
}
function hikayeIlerle(j) {
  const x = hikayeSimdi(); if (!x) return; const bonus = Math.round(jobPay(jobFor(j.id, j.m)) * .5); earn(bonus);
  x.st.step++; x.st.wait = Date.now() + 8 * 60e3;
  if (x.st.step >= x.h.adim.length) { x.st.i++; x.st.step = 0; earn(x.h.coins, x.h.gems); if (x.h.token) earnToken(x.h.token, `${x.h.ad} hikâyesini bitirdin`);
    pending.push(() => openPanel('Hikâye bitti!', `<div class="big">${carCanvas({ m: x.h.m, c: x.a[3] || x.a[2] })}<p><b>${x.h.ad}</b></p><p class="quote">“${x.h.kim}: Usta, sen olmasan bu araba yine ahırda çürürdü. Bütün mahalleye seni anlatacağım!”</p><p>Ödül: ${price(x.h.coins)} ve ${price(x.h.gems, true)}</p><button class="go" data-act="close">Eyvallah</button></div>`, 'small'));
  } else toast(`${x.h.kim} çok mutlu: +${fmt(bonus)} hikâye bahşişi. Yakında yine gelecek.`, 4500);
  save();
}
function hikayeHtml() {
  const st = EK().story;
  return `<section class="ek-blok"><h3>Hikâyeli müşteriler</h3><small>Bazı müşteriler dönüp dönüp gelir, arabalarını adım adım toparlarsın. Her adımda yarım ücret bahşiş, sonunda büyük ödül.</small>
    <div class="ek-list">${HIKAYE.map((h, i) => { const done = i < st.i, now = i === st.i, n = done ? h.adim.length : now ? st.step : 0;
      return `<div class="ek-row ${done ? 'done' : ''}"><i>${done ? '✓' : i + 1}</i><div><b>${h.ad}</b><small>${h.kim}, ${MODELS[h.m].name}${now && !done ? `. Sıradaki: ${jobById(h.adim[st.step][0]).name}${jobById(h.adim[st.step][0]).lvl > S.lvl ? ` (${jobById(h.adim[st.step][0]).lvl}. seviyede)` : ''}` : ''}</small><span class="ek-bar"><u style="width:${n / h.adim.length * 100}%"></u></span></div><em>${n} / ${h.adim.length}</em><span class="lock">${done ? 'Bitti' : now ? 'Devam ediyor' : 'Sırada'}</span></div>`; }).join('')}</div></section>`;
}

/* ---------- 5. Samanlıktan çıkan araba ---------- */
const BARN = [['Brandayı aç, tozunu al', .02, 120], ['Pası sök, kaportayı düzelt', .06, 600], ['Motoru topla', .08, 1800], ['Boya ve son dokunuş', .06, 3600]];
const BARN_YER = ['Kayseri', 'Çorum', 'Afyon', 'Tokat', 'Konya', 'Balıkesir', 'Erzincan', 'Kastamonu'];
function barnTeklif() {
  const e = EK(), d = todayKey(); if (e.teklifDay === d) return e.teklif;
  const L = Object.keys(MODELS).filter(k => !MODELS[k].gem && !MODELS[k].token && MODELS[k].lvl <= S.lvl + 2), m = L[Math.floor(hashOf(d + 'saman') * L.length)];
  e.teklifDay = d; e.teklif = { m, yer: BARN_YER[Math.floor(hashOf(d + 'yer') * BARN_YER.length)], price: Math.max(300, Math.round(MODELS[m].price * .3 / 10) * 10) }; save(); return e.teklif;
}
const barnCost = (b, i) => Math.max(80, Math.round(MODELS[b.m].price * BARN[i][1] / 10) * 10);
function barnHtml() {
  const e = EK(), b = e.barn;
  if (S.lvl < 3) return `<div class="big"><p>Köylerden gelen gizemli araba ihbarları <b>3. seviyede</b> başlar.</p></div>`;
  const ipucu = b ? [b.st >= 1 && `Sınıfı: <b>${segOf(b.m).name}</b>`, b.st >= 2 && `Yılları: <b>${YEARS[b.m] ? YEARS[b.m].join(' - ') : 'bilinmiyor'}</b>`, b.st >= 3 && `Gücü: <b>${MODELS[b.m].perf} beygir civarı</b>`].filter(Boolean) : [];
  if (!b) { const t = barnTeklif();
    return `<div class="ek-barn"><div class="branda"><span>?</span></div><div><h3>${t.yer}'de bir ahırda brandalı bir araba var</h3><p>Köylü amca “Rahmetli babamındı, ne olduğunu ben de bilmem” diyor. Brandanın altından ne çıkacağını kimse bilmiyor.</p><p><small>Satın alıp 4 adımda toparlarsın. Her adımda bir ipucu açılır, en sonunda araba senin olur. Her gün yeni bir ihbar gelir.</small></p>${t.taken ? '<span class="lock">Bugünkü ihbarı aldın, yarın yenisi gelir</span>' : `<button class="go" data-act="barnal">Satın al ${price(t.price)}</button>`}</div></div>`; }
  const busy = b.end && Date.now() < b.end, i = b.st;
  return `<div class="ek-barn"><div class="branda ${b.st >= 3 ? 'silu' : ''}">${b.st >= 3 ? carCanvas({ m: b.m, c: '#2b2520' }) : `<span>?</span>`}</div><div><h3>Samanlık arabası</h3>
    <ol class="ek-adim">${BARN.map((s, k) => `<li class="${k < i ? 'ok' : k === i ? 'now' : ''}">${s[0]}${k < i ? ' ✓' : ''}</li>`).join('')}</ol>
    ${ipucu.length ? `<p>${ipucu.join('<br>')}</p>` : '<p><small>Henüz hiçbir ipucu yok. Brandayı açınca ilk ipucu çıkar.</small></p>'}
    ${busy ? `<p>${BARN[i][0]}: <b data-until="${b.end}">${fmtTime((b.end - Date.now()) / 1000)}</b></p><button data-act="close">Bekle</button>` : b.end ? `<button class="gold" data-act="barnbit">${i === BARN.length - 1 ? 'Brandanın altındakini gör!' : 'Adımı bitir, ipucunu gör'}</button>` : `<button class="go" data-act="barnbas">${BARN[i][0]} ${price(barnCost(b, i))}</button><small> ${fmtTime(BARN[i][2])}</small>`}</div></div>`;
}

/* ---------- 6. Yolculuklar ---------- */
const YOLLAR = [
  { id: 'sapanca', n: 'Sapanca gölü', sec: 600, lvl: 1, para: 120, km: 150, hatira: 'Göl kenarı fotoğrafı', ic: '🏞️' },
  { id: 'kapadokya', n: 'Kapadokya', sec: 1800, lvl: 3, para: 420, km: 730, hatira: 'Balon magneti', ic: '🎈' },
  { id: 'karadeniz', n: 'Karadeniz yaylaları', sec: 3600, lvl: 5, para: 850, km: 1100, hatira: 'Rize çayı', ic: '🍃' },
  { id: 'ege', n: 'Ege sahilleri', sec: 7200, lvl: 7, para: 1600, km: 1300, hatira: 'Zeytinyağı tenekesi', ic: '🫒' },
  { id: 'dogu', n: 'Doğu Ekspresi rotası', sec: 21600, lvl: 10, para: 4500, km: 2600, hatira: 'Kars kaşarı', ic: '🚂' },
];
function tripOf(c) { return S.ek && S.ek.trips && S.ek.trips.find(t => t.id === c.id); }
const yolMax = () => 1 + Math.floor(S.lvl / 5);
const yolPara = (c, y) => Math.round(y.para * (1 + carPerf(c) / 400) * (.6 + .4 * c.cond / 100) / 10) * 10;
let yolCar = null;
function yolHtml() {
  const e = EK(), bos = S.cars.filter(c => !tripOf(c)); if (!bos.some(c => c.id === yolCar)) yolCar = bos[0] && bos[0].id; const c = carById(yolCar);
  return `<div class="ek-top"><div><h3>Şehirler arası yolculuk</h3><small>Arabanı yola çıkar, dönünce yol parası ve bir hatıra getirir. Güçlü ve bakımlı araba daha çok kazanır. Aynı anda ${yolMax()} araba yolda olabilir.</small></div><div class="ek-seri"><b>${e.trips.length}</b><small>/ ${yolMax()} yolda</small></div></div>
    ${e.trips.length ? `<div class="ek-list">${e.trips.map(t => { const car = carById(t.id), y = YOLLAR.find(r => r.id === t.to), done = Date.now() >= t.end;
      return `<div class="ek-row"><i>${y.ic}</i><div><b>${car ? MODELS[car.m].name : 'Araba'} → ${y.n}</b><small>${done ? 'Döndü, kapıda bekliyor' : 'Yolda'}</small></div>${done ? `<button class="gold" data-act="yolal" data-id="${t.id}">Karşıla</button>` : `<em data-until="${t.end}">${fmtTime((t.end - Date.now()) / 1000)}</em>`}</div>`; }).join('')}</div>` : ''}
    ${c ? `<div class="ek-yol"><aside>${carCanvas(c)}<b>${MODELS[c.m].name}</b><small>${carPerf(c)} beygir, durumu %${c.cond}</small>${bos.length > 1 ? `<div class="rpick">${bos.map(x => `<button data-act="yolsec" data-id="${x.id}" class="${x.id === yolCar ? 'on' : ''}" title="${MODELS[x.m].name}">${carCanvas(x)}</button>`).join('')}</div>` : ''}</aside>
      <div class="ek-list">${YOLLAR.map(y => `<div class="ek-row ${S.lvl < y.lvl ? 'kilit' : ''}"><i>${y.ic}</i><div><b>${y.n}</b><small>${fmtTime(y.sec)}, ${y.km} km. Hatıra: ${y.hatira}</small></div><em>${price(yolPara(c, y))}</em>${S.lvl < y.lvl ? lock(y.lvl) : e.trips.length >= yolMax() ? '<span class="lock">Yer yok</span>' : `<button class="go" data-act="yolgit" data-id="${y.id}">Yola çık</button>`}</div>`).join('')}</div></div>` : '<p class="big">Bütün arabaların yolda.</p>'}
    <section class="ek-blok"><h3>Hatıra rafı</h3><div class="ek-raf">${YOLLAR.map(y => `<span class="${e.hatira.includes(y.id) ? '' : 'yok'}" title="${y.hatira}">${y.ic}<small>${e.hatira.includes(y.id) ? y.hatira : '?'}</small></span>`).join('')}</div></section>`;
}

/* ---------- 7. Haftanın etkinlikleri ---------- */
const ETK = { 5: { n: 'Cila cuması', t: 'Yıkama, boya ve cam filmi işleri %50 fazla öder.', ic: '✨', jobs: ['yikama', 'boya', 'cam'] }, 6: { n: 'Drift gecesi', t: 'Bütün yarış ödülleri 2 kat.', ic: '🏁' }, 0: { n: 'Klasikler buluşması', t: 'Eski arabaların (Broadway, Vosvos, Murat, Toros) işleri %50 fazla öder.', ic: '🚗' } };
const etkGun = () => (S.ek && S.ek.etkTest !== undefined ? S.ek.etkTest : new Date().getDay());
const etkNow = () => ETK[etkGun()] || null;
function etkHtml() {
  const e = etkNow(), g = etkGun(), sira = [5, 6, 0].find(d => d > g) ?? 5, gunAd = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  return `${e ? `<div class="ek-etk on"><span>${e.ic}</span><div><b>Bugün: ${e.n}</b><p>${e.t}</p></div></div>` : `<div class="ek-etk"><span>📅</span><div><b>Bugün etkinlik yok</b><p>Sıradaki: ${gunAd[sira]} günü ${ETK[sira].n}.</p></div></div>`}
    <div class="ek-list">${[5, 6, 0].map(d => `<div class="ek-row ${d === g ? 'done' : ''}"><i>${ETK[d].ic}</i><div><b>${gunAd[d]}: ${ETK[d].n}</b><small>${ETK[d].t}</small></div></div>`).join('')}</div>
    ${hikayeHtml()}
    <section class="ek-blok"><h3>Hava ve saat</h3><small>Yağmur ve kar gelir gider. Yağmurda çamurlu araba çok gelir, kışın herkes kış lastiği ister.</small><p>${havaYazi()}</p></section>`;
}

/* ---------- 8. Usta yetiştirme ---------- */
const USTA_LV = [0, 40, 120, 300, 700, 1500];
const ustaLvl = xp => USTA_LV.filter(t => xp >= t).length - 1;
const UZMAN = { boyaci: { n: 'Boyacı', jobs: ['boya', 'gocuk', 'cam', 'oncam', 'kaza'] }, motorcu: { n: 'Motorcu', jobs: ['yag', 'motor', 'triger', 'debriyaj', 'nitro', 'egzoz'] }, lastikci: { n: 'Lastikçi', jobs: ['patlak', 'lastik', 'balans', 'fren'] }, elektrikci: { n: 'Elektrikçi', jobs: ['aku', 'klima', 'ses'] } };
const usta = i => { const u = EK().usta; while (u.length <= i) u.push({ xp: 0, spec: '' }); return u[i]; };
function ustaCut(j) { // state.js jobSeconds çağırır: uzman ustalar kendi işlerini daha çabuk bitirir
  if (!S.ek) return 1; let k = 1;
  for (let i = 0; i < S.staff; i++) { const u = usta(i), l = ustaLvl(u.xp); k *= 1 - l * .01; if (u.spec && UZMAN[u.spec].jobs.includes(j.id)) k *= 1 - .1 - l * .03; }
  return Math.max(.5, k);
}
function ustaHtml() {
  if (!S.staff) return `<div class="big"><p>Henüz ekibin yok. Mağazanın <b>Ekip</b> kısmından ilk çırağını al, iş yaptıkça ustalaşsın.</p><button class="go" data-act="shop" data-id="staff">Ekibe bak</button></div>`;
  return `<div class="ek-top"><div><h3>Ustalarını yetiştir</h3><small>Her biten işte ekip tecrübe kazanır. Her seviye bütün işleri %1 kısaltır. 2. seviyede bir dal seçer, o dalın işlerini çok daha çabuk bitirir.</small></div></div>
    <div class="cards">${STAFF.slice(0, S.staff).map((p, i) => { const u = usta(i), l = ustaLvl(u.xp), a = USTA_LV[l], b = USTA_LV[l + 1];
      return `<div class="card crew"><canvas class="vesika" data-staff="${i}"></canvas><b>${p.name}</b><small>${l}. seviye${u.spec ? `, ${UZMAN[u.spec].n}` : ''}</small><span class="ek-bar"><u style="width:${b ? (u.xp - a) / (b - a) * 100 : 100}%"></u></span><small>${b ? `${fmt(u.xp)} / ${fmt(b)} tecrübe` : 'En üst seviye'}</small>
        ${u.spec ? `<small>${UZMAN[u.spec].jobs.map(id => jobById(id).name).join(', ')} %${10 + l * 3} daha kısa</small>` : l >= 2 ? `<div class="ek-uz">${Object.entries(UZMAN).map(([k, z]) => `<button data-act="uzman" data-i="${i}" data-id="${k}">${z.n}</button>`).join('')}</div>` : '<small>2. seviyede dal seçer</small>'}</div>`; }).join('')}</div>`;
}

/* ---------- 9. Drift ve park yarışları ---------- */
const DRIFTCI = [
  { name: 'Kaydırmacı Kaan', car: 'clio', c: '#ffc629', puan: 1200, prize: 400 },
  { name: 'Lastik Yakan Leyla', car: 'leon', c: '#e86a9e', puan: 2500, prize: 1500 },
  { name: 'Dumanlı Doğan', car: 'bmw', c: '#2a2d34', puan: 4500, prize: 5000 },
  { name: 'Drift Kralı Kenan', car: 'amggt', c: '#e4432f', puan: 7000, prize: 12000, pembe: true },
];
const PARKCI = [
  { name: 'Ehliyetsiz Erol', car: 'broadway', c: '#9aa5b1', puan: 150, prize: 300 },
  { name: 'Vale Veli', car: 'merco', c: '#2a2d34', puan: 210, prize: 2000 },
  { name: 'Milim Melek', car: 'i20', c: '#e4432f', puan: 255, prize: 6000 },
];
let rTur = 'drag', dg = null;
const tutus = c => Math.min(1, .62 + (c.up.tires || 0) * .05 + (c.up.sus || 0) * .05 + (c.up.hafif || 0) * .04 + carPerf(c) / 3000);
function turHtml(tur) {
  const L = tur === 'drift' ? DRIFTCI : PARKCI, won = EK()[tur], me = carById(raceCar) || S.cars[0];
  return `<div class="rgrid"><aside class="rme"><h3>${tur === 'drift' ? 'Drift araban' : 'Park araban'}</h3>${carCanvas(me)}<b>${MODELS[me.m].name}</b><p>${tur === 'drift' ? `Tutuş %${Math.round(tutus(me) * 100)}. Lastik, süspansiyon ve hafifletme drifti kolaylaştırır.` : 'Parkta güç değil el ayarı konuşur. Küçük araba daha kolay sığar.'}</p>
      ${S.cars.length > 1 ? `<div class="rpick">${S.cars.map(c => `<button data-act="pickcar" data-id="${c.id}" class="${c.id === me.id ? 'on' : ''}" title="${MODELS[c.m].name}">${carCanvas(c)}</button>`).join('')}</div>` : ''}
      <div class="fuel"><span>Benzin</span>${Array.from({ length: FUEL_MAX }, (_, i) => `<i class="${i < S.fuel ? 'f' : ''}"></i>`).join('')}<b>${S.fuel} / ${FUEL_MAX}</b></div>
      <p class="tip">${tur === 'drift' ? '50 saniyen var. Arabayı yan yan kaydır, puan topla. Varillere yakın geçersen bonus, çarparsan seri gider. Yön tuşları ve boşluk (el freni).' : 'Üç park var: geri geri, paralel ve dar dükkân. Arabayı yeşil kutuya düzgün oturt, durunca el frenini çek. Sürtersen puan gider. Bilgisayarda yön tuşları ve boşluk.'}</p></aside>
    <div class="rlist">${L.map((r, i) => { const no = i > won, w = i < won;
      return `<article class="riv ${no ? 'locked' : w ? 'won' : 'now'}"><i>${w ? '✓' : i + 1}</i>${carCanvas({ m: r.car, c: r.c, rim: 1 })}<div><b>${r.name}</b><small>${MODELS[r.car].name}, ${fmt(r.puan)} puan yapar</small>${r.pembe && !EK().pembe ? '<span class="odd zor">Yenersen arabası senin</span>' : ''}</div>${no ? `<span class="lock">${ic('lk', 32)}Öncekini yen</span>` : `<button class="${w ? '' : 'go'}" data-act="turbas" data-tur="${tur}" data-id="${i}">${w ? 'Tekrar' : 'Yarış'}<br>${price(w ? Math.round(r.prize * .25) : r.prize)}</button>`}</article>`; }).join('')}</div></div>`;
}
function turBaslat(tur, idx) {
  const me = carById(raceCar) || S.cars[0]; if (tripOf(me)) { toast('Bu araba yolda, başka araba seç'); return; }
  if (!useFuel()) { toast('Benzin bitti, biraz bekle'); sfx('no'); return; }
  EK().ds[tur]++; save();
  const r = (tur === 'drift' ? DRIFTCI : PARKCI)[idx];
  if (tur === 'drift') { driftBaslat(idx, r, me); return; }
  if (tur === 'park' && typeof parkBaslat === 'function') { parkBaslat(idx, r, me); return; } // yeni park oyunu (park.js)
  dg = { tur, idx, r, car: me, n: 0, max: tur === 'drift' ? 5 : 3, puan: 0, t: 0, pos: 0, hedef: 0, dur: 0, sonuc: [], k: tur === 'drift' ? tutus(me) : 1, yeni: true };
  turYeniTur();
  openPanel('Gece yarışları', `<div class="ek-oyun"><div class="ek-ust"><b>${tur === 'drift' ? 'Drift' : 'Paralel park'}: ${r.name}</b><span>Rakip ${r.puan} puan</span><span id="dgp">0 puan</span></div><canvas id="dgc" width="760" height="380"></canvas><button class="go big2" id="dgb" data-act="turbas2">Bas!</button><p class="tip">Boşluk tuşu da olur.</p></div>`);
  requestAnimationFrame(turKare);
}
function turYeniTur() { dg.t = 0; dg.dur = 0; dg.hedef = dg.tur === 'drift' ? (hashOf(Date.now() + dg.n) - .5) * 1.1 : .55 + (hashOf(Date.now() + dg.n) - .5) * .5; }
function turBas() {
  if (!dg || dg.dur) return; const err = Math.abs(dg.pos - dg.hedef), acc = Math.max(0, 1 - err / (dg.tur === 'drift' ? .55 : .42)), p = Math.round(100 * acc * dg.k);
  dg.puan += p; dg.sonuc.push(p); dg.dur = 1; dg.son = p; sfx(acc > .85 ? 'perfect' : acc > .5 ? 'coin' : 'no');
  setTimeout(() => { if (!dg) return; dg.n++; if (dg.n >= dg.max) turBitti(); else turYeniTur(); }, 900);
}
function turKare(now) {
  const c = $('dgc'); if (!dg || !c) { dg = null; return; } const g = c.getContext('2d'), W = c.width, H = c.height;
  if (!dg.dur) { dg.t += 1 / 60; dg.pos = dg.tur === 'drift' ? Math.sin(dg.t * (2.2 + dg.n * .45)) : Math.min(1.1, (dg.t * (.42 + dg.n * .06)) ** 1.15); if (dg.tur === 'park' && dg.pos >= 1.1) turBas(); }
  g.fillStyle = '#1b2037'; g.fillRect(0, 0, W, H);
  if (dg.tur === 'drift') {
    g.save(); g.translate(W / 2, H + 120); g.strokeStyle = '#3a4266'; g.lineWidth = 150; g.beginPath(); g.arc(0, 0, 330, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); g.setLineDash([24, 22]); g.strokeStyle = '#f2f2f2'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 330, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); g.restore();
    const ang = dg.pos * .7; g.save(); g.translate(W / 2, H / 2 - 10); g.rotate(ang); g.fillStyle = 'rgba(200,200,210,.25)'; for (let i = 1; i < 6; i++) { g.beginPath(); g.arc(-60 - i * 18, Math.sin(now / 90 + i) * 6, 10 + i * 4, 0, 7); g.fill(); }
    g.fillStyle = dg.car.c; g.strokeStyle = '#0b0e1b'; g.lineWidth = 4; g.beginPath(); g.roundRect(-58, -28, 116, 56, 14); g.fill(); g.stroke(); g.fillStyle = '#1d2440'; g.fillRect(-10, -22, 30, 44); g.restore();
  } else {
    const yx = 140 + .9 * (W - 280); g.fillStyle = '#2b3150'; g.fillRect(0, H * .3, W, H * .45); g.strokeStyle = '#fff'; g.lineWidth = 4; for (const x of [yx - 150, yx + 150]) { g.beginPath(); g.moveTo(x, H * .3); g.lineTo(x, H * .55); g.stroke(); }
    const hx = 140 + dg.hedef / 1.1 * (W - 280); g.strokeStyle = '#6fdc7a'; g.setLineDash([10, 8]); g.beginPath(); g.moveTo(hx, H * .28); g.lineTo(hx, H * .77); g.stroke(); g.setLineDash([]);
    const cx = 140 + dg.pos / 1.1 * (W - 280); g.fillStyle = dg.car.c; g.strokeStyle = '#0b0e1b'; g.lineWidth = 4; g.beginPath(); g.roundRect(cx - 120, H * .4, 120, 60, 14); g.fill(); g.stroke(); g.fillStyle = '#1d2440'; g.fillRect(cx - 80, H * .4 + 8, 34, 44);
  }
  // ibre
  const mx = W / 2, my = H - 24, R = 120; g.lineWidth = 16; g.strokeStyle = '#0f1428'; g.beginPath(); g.arc(mx, my, R, Math.PI, 0); g.stroke();
  const toA = v => Math.PI + (dg.tur === 'drift' ? (v + 1) / 2 : v / 1.1) * Math.PI, z = dg.tur === 'drift' ? .55 : .42; g.strokeStyle = '#ffc629'; g.beginPath(); g.arc(mx, my, R, toA(dg.hedef - z), toA(dg.hedef + z)); g.stroke(); g.strokeStyle = '#6fdc7a'; g.beginPath(); g.arc(mx, my, R, toA(dg.hedef - z * .35), toA(dg.hedef + z * .35)); g.stroke();
  const a = toA(Math.max(dg.tur === 'drift' ? -1 : 0, Math.min(dg.tur === 'drift' ? 1 : 1.1, dg.pos))); g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + Math.cos(a) * (R + 10), my + Math.sin(a) * (R + 10)); g.stroke();
  g.fillStyle = '#eef1fa'; g.font = '800 22px Nunito, Arial'; g.textAlign = 'left'; g.fillText(`${dg.tur === 'drift' ? 'Viraj' : 'Deneme'} ${Math.min(dg.n + 1, dg.max)} / ${dg.max}`, 18, 34);
  if (dg.dur) { g.textAlign = 'center'; g.font = '900 44px Nunito, Arial'; g.fillStyle = dg.son > 80 ? '#6fdc7a' : dg.son > 45 ? '#ffc629' : '#ff8a7a'; g.fillText(`+${dg.son}`, W / 2, 70); }
  const p = $('dgp'); if (p) p.textContent = `${dg.puan} puan`;
  requestAnimationFrame(turKare);
}
// Tam ekran drift/park oyunu bitince sonucu buraya verir. sonuc: bölüm puanları dizisi. ek: { ozet: sonuç penceresine eklenecek HTML, ipucu: kaybedince gösterilecek cümle }.
function turSonuc(tur, idx, r, car, puan, sonuc, ek) { dg = Object.assign({ tur, idx, r, car, puan: Math.round(puan), sonuc: sonuc || [] }, ek); turBitti(); }
function turBitti() {
  const x = dg; dg = null; const e = EK(), win = x.puan >= x.r.puan, first = x.idx === e[x.tur], cumartesi = etkNow() && etkGun() === 6;
  let coins = win ? (first ? x.r.prize : Math.round(x.r.prize * .25)) : 0; if (cumartesi) coins *= 2; let pembe = '';
  if (win) { S.stats.wins++; if (first) e[x.tur]++; earn(coins); addXp(first ? 30 : 8);
    if (x.r.pembe && !e.pembe) { e.pembe = true; const c = newCar(S.nextId++, x.r.car, x.r.c); c.up.tires = 3; c.up.sus = 2; S.cars.push(c); const sp = S.items.find(i => i.t === 'park' && !i.car); if (sp) sp.car = c.id; pembe = `<p><b>${x.r.name}</b> sözünü tuttu: ${MODELS[x.r.car].name} artık senin!</p>${carCanvas(c)}`; } }
  save(); emit('change');
  openPanel(win ? 'Kazandın!' : 'Bu sefer olmadı', `<div class="big"><p>Puanın: <b>${x.puan}</b> (${x.sonuc.join(x.tur === 'drift' ? ', ' : ' + ')}), rakip: <b>${x.r.puan}</b></p>${x.ozet || ''}${win ? `<p>Ödül: ${price(coins)}${cumartesi ? ' (Drift gecesi, 2 kat)' : ''}</p>${pembe}` : `<p>${x.ipucu || (x.tur === 'drift' ? 'Virajda el frenine dokun, sonra gazla kaymayı sürdür. Uzun seri çarpanı büyütür.' : 'Araba yeşil çizgiye gelince bas.')}</p>`}<button class="go" data-act="rtur" data-id="${x.tur}">Yarışlara dön</button> <button data-act="close">Garaj</button></div>`, 'small');
}

/* ---------- 10. Gece, gündüz ve hava ---------- */
const kisMi = () => [11, 0, 1].includes(new Date().getMonth());
function gokyuzu() {
  const d = new Date(), h = d.getHours() + d.getMinutes() / 60, gece = h < 5 || h >= 21 ? 1 : h < 7 ? (7 - h) / 2 : h >= 19 ? (h - 19) / 2 : 0;
  const slot = Math.floor(Date.now() / (20 * 60e3)), yagis = S.ek && S.ek.havaTest !== undefined ? S.ek.havaTest : hashOf('hava' + slot) < .25;
  return { gece: 0, saat: gece, yagis, kar: yagis && kisMi() }; // gece kararması kapalı
}
const havaYazi = () => { const s = gokyuzu(); return `${s.saat > .5 ? '🌙 Gece' : s.saat > 0 ? '🌆 Akşam' : '☀️ Gündüz'}${s.yagis ? (s.kar ? ', ❄️ kar yağıyor' : ', 🌧️ yağmur yağıyor') : ''}`; };
const damla = []; let gokT = 0;
function gokCiz(g) {
  const s = gokyuzu(), W = canvas.width, H = canvas.height; if (!s.gece && !s.yagis) return;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  if (s.gece) { g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(52,66,150,${.75 * s.gece})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(10,14,44,${.3 * s.gece})`; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'lighter'; const r = g.createRadialGradient(W / 2, H * .42, 0, W / 2, H * .42, Math.min(W, H) * .45); r.addColorStop(0, `rgba(255,190,110,${.28 * s.gece})`); r.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = r; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
  if (s.yagis) { const now = performance.now(), dt = Math.min(.05, (now - (gokT || now)) / 1000); gokT = now; const n = s.kar ? 160 : 220, k = view.dpr || 1;
    while (damla.length < n) damla.push({ x: Math.random() * W, y: Math.random() * H, v: (s.kar ? 40 : 700) * (.7 + Math.random() * .6) * k, r: Math.random() });
    g.strokeStyle = 'rgba(200,220,255,.45)'; g.fillStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.3 * k; g.beginPath();
    for (const p of damla) { p.y += p.v * dt; p.x += (s.kar ? Math.sin(now / 900 + p.r * 9) * 18 : -90) * dt * k; if (p.y > H) { p.y = -10; p.x = Math.random() * W; } if (p.x < 0) p.x += W;
      if (s.kar) { g.moveTo(p.x + 2 * k, p.y); g.arc(p.x, p.y, (1.2 + p.r * 1.8) * k, 0, 7); } else { g.moveTo(p.x, p.y); g.lineTo(p.x + 3 * k, p.y - 14 * k); } }
    s.kar ? g.fill() : g.stroke(); }
  g.restore();
}

/* ---------- Sergi yeri: hangi araba duracak, kendin seç ---------- */
function sergiPanel(id) {
  const it = S.items.find(i => i.id === id); if (!it) return closePanel(); const cur = it.car && carById(it.car);
  const yer = c => tripOf(c) ? 'Yolculukta' : c.id === it.car ? 'Burada duruyor' : parkedAt(c) ? 'Başka sergi yerinde' : spotOf(c) >= 0 ? 'Galeride' : 'Depoda';
  openPanel('Sergi yeri', `${cur ? `<div class="ek-serg">${carCanvas(cur)}<div><small>Şu an burada</small><b>${MODELS[cur.m].name}</b><small>${carPerf(cur)} beygir, durumu %${cur.cond}</small></div><button class="go" data-act="sergimod" data-id="${cur.id}">Modifiye</button><button data-act="sergibos" data-id="${it.id}">Boşalt</button></div>` : '<p class="tip">Bu sergi yeri boş. Aşağıdan bir araba seç, burada dursun. Sergilenen her araba dükkâna 3 çekicilik katar.</p>'}
    <h3>Buraya hangi araba dursun?</h3><div class="cards">${S.cars.map(c => { const on = c.id === it.car, gone = tripOf(c);
      return `<div class="card ${on ? 'secili' : ''}">${carCanvas(c)}<b>${MODELS[c.m].name}</b><small>${yer(c)}</small>${on ? '<span class="lock">Burada</span>' : gone ? '<span class="lock">Yolda</span>' : `<button class="buy" data-act="sergikoy" data-spot="${it.id}" data-id="${c.id}">Buraya koy</button>`}</div>`; }).join('')}</div>`);
}

/* ---------- Panel ve düğmeler ---------- */
const EK_TABS = [['gun', 'Günün işleri', 'cal'], ['album', 'Albüm', 'gal'], ['yol', 'Yolculuk', 'flag'], ['usta', 'Ustalar', 'team'], ['etk', 'Etkinlik ve hava', 'chart']];
let ekTab = 'gun';
function sanayiPanel(tab = ekTab) {
  ekTab = tab; const T = { gun: gunHtml, album: albumHtml, yol: yolHtml, saman: barnHtml, usta: ustaHtml, etk: etkHtml };
  openPanel('Sanayi hayatı', tabBar(EK_TABS.map(t => [...t, 'sanayi']), tab) + `<div class="ek">${T[tab]()}</div>`);
}
function ekSay() { // alttaki düğmedeki kırmızı sayı: alınmayı bekleyen ödüller
  if (!S.ek) return 0; const e = EK(), g = e.gun; let n = 0;
  if (g.day === todayKey() && g.ids.every(gunT)) { n += g.ids.filter(id => !g.got.includes(id) && gunNow(id) >= gunN(gunT(id))).length; if (!g.chest && g.ids.every(id => g.got.includes(id))) n++; }
  n += e.trips.filter(t => Date.now() >= t.end).length;
  n += SETLER.filter(s => !e.albumGot.includes(s.id) && setTamam(s)).length + (e.kasa ? 1 : 0);
  return n;
}
const EKSTRA_ACT = {
  sanayi: d => showPanel(sanayiPanel, d.id && EK_TABS.some(t => t[0] === d.id) ? d.id : ekTab),
  gunal: d => { const g = EK().gun; if (g.got.includes(d.id) || gunNow(d.id) < gunN(gunT(d.id))) return; g.got.push(d.id); earn(gunPara()); sfx('coin'); save(); refreshPanel(); },
  sandik: () => { const g = EK().gun; if (g.chest || !g.ids.every(id => g.got.includes(id))) return; const s = sandik(); g.chest = true; g.streak++; earn(s.coins, s.gems); sfx('level'); if (g.streak % 7 === 0) earnToken(1, '7 gün üst üste günün sandığını açtın'); save(); refreshPanel(); toast(`Sandıktan ${fmt(s.coins)} para ve ${s.gems} yıldız çıktı!`); },
  setal: d => { const e = EK(), s = SETLER.find(x => x.id === d.id); if (!s || e.albumGot.includes(s.id) || !setTamam(s)) return; e.albumGot.push(s.id); earn(s.coins, s.gems); if (s.token) earnToken(s.token, `${s.n} setini tamamladın`); sfx('level'); save(); refreshPanel(); },
  kasa: () => { const e = EK(); if (e.kasa) { earn(e.kasa); sfx('coin'); toast(`Kasadan ${fmt(e.kasa)} para çıktı`); e.kasa = 0; save(); } closePanel(); },
  barnal: () => { const e = EK(), t = barnTeklif(); if (e.barn || t.taken || !pay(t.price)) return; e.barn = { m: t.m, st: 0, end: 0 }; t.taken = true; e.ds.barns++; sfx('buy'); save(); refreshPanel(); },
  barnbas: () => { const b = EK().barn; if (!b || b.end) return; if (!pay(barnCost(b, b.st))) return; b.end = Date.now() + BARN[b.st][2] * 1000; sfx('start'); save(); refreshPanel(); },
  barnbit: () => { const e = EK(), b = e.barn; if (!b || !b.end || Date.now() < b.end) return; b.st++; b.end = 0; addXp(10 + b.st * 10);
    if (b.st >= BARN.length) { const c = newCar(S.nextId++, b.m, pick(COLORS)); if (YEARS[b.m]) c.year = YEARS[b.m][0]; c.km = 40000 + Math.round(Math.random() * 150000); S.cars.push(c); const sp = S.items.find(i => i.t === 'park' && !i.car); if (sp) sp.car = c.id; e.barn = null; albumGuncelle(); save(); sfx('level'); emit('change');
      openPanel('Brandanın altından çıktı!', `<div class="big show">${carCanvas(c)}<p><b>${MODELS[c.m].name}</b> (${c.year})</p><p>Yıllarca samanlıkta bekledi, şimdi pırıl pırıl ve senin. Piyasa değeri ${price(MODELS[c.m].price)}.</p><button class="go" data-act="cars">Garajıma bak</button> <button data-act="close">Süper</button></div>`, 'small'); return; }
    sfx('perfect'); save(); refreshPanel(); },
  yolsec: d => { yolCar = +d.id; refreshPanel(); },
  yolgit: d => { const e = EK(), c = carById(yolCar), y = YOLLAR.find(r => r.id === d.id); if (!c || tripOf(c) || S.lvl < y.lvl || e.trips.length >= yolMax()) return; unplaceCar(c.id); e.trips.push({ id: c.id, to: y.id, end: Date.now() + y.sec * 1000, para: yolPara(c, y) }); e.ds.trips++; sfx('start'); save(); emit('change'); toast(`${MODELS[c.m].name} ${y.n} yolunda. İyi yolculuklar!`); refreshPanel(); },
  yolal: d => { const e = EK(), t = e.trips.find(x => x.id === +d.id); if (!t || Date.now() < t.end) return; const y = YOLLAR.find(r => r.id === t.to), c = carById(t.id); e.trips = e.trips.filter(x => x !== t);
    if (c) { c.km += y.km; c.parts.lastik = Math.max(20, c.parts.lastik - Math.round(y.km / 150)); syncCond(c); const sp = S.items.find(i => i.t === 'park' && !i.car); if (sp) sp.car = c.id; }
    const yeni = !e.hatira.includes(y.id); if (yeni) e.hatira.push(y.id); earn(t.para); addXp(Math.round(y.sec / 60)); sfx('coin'); save();
    toast(`${y.n} dönüşü: +${fmt(t.para)} para${yeni ? `, rafına ${y.hatira} geldi` : ''}`, 4500); refreshPanel(); },
  uzman: d => { const u = usta(+d.i); if (u.spec || ustaLvl(u.xp) < 2) return; u.spec = d.id; sfx('level'); save(); refreshPanel(); toast(`${STAFF[+d.i].name} artık ${UZMAN[d.id].n}`); },
  rtur: d => { rTur = d.id || 'drag'; if (rTur === 'drag') showPanel(racePanel); else showPanel(turPanel, rTur); },
  turbas: d => turBaslat(d.tur, +d.id), turbas2: turBas,
  sergikoy: d => { const it = S.items.find(i => i.id === +d.spot), c = carById(+d.id); if (!it || !c || tripOf(c)) return; assignCar(it, c.id); sfx('buy'); toast(`${MODELS[c.m].name} sergiye çıktı`); refreshPanel(); },
  sergibos: d => { const it = S.items.find(i => i.id === +d.id); if (!it) return; it.car = null; save(); emit('change'); refreshPanel(); },
  sergimod: d => showPanel(tunePanel, +d.id),
};
function turPanel(tur) { refreshFuel(); if (!carById(raceCar)) raceCar = S.cars.slice().sort((a, b) => carPerf(b) - carPerf(a))[0].id; openPanel('Gece yarışları', turTabs(tur) + turHtml(tur)); }
const turTabs = on => tabBar([['drag', 'Drag', 'flag'], ['drift', 'Drift', 'car'], ['park', 'Park', 'gar']], on, 'rtur');

/* ---------- Oyuna bağlama ---------- */
function ekstraInit(returning, seen) {
  const e = EK(); albumGuncelle(); gunTazele();
  const k = returning ? kasaHesapla(seen) : 0; if (k) { e.kasa += k;
    pending.push(() => openPanel('Sen yokken', `<div class="big"><p>Sen yokken ekibin dükkânı açık tuttu.</p><div class="ek-kasa">${COIN}<b>${fmt(e.kasa)}</b></div><p><small>Saatte ${fmt(kasaSaat())} para, en çok 8 saat birikir. Ekip büyüdükçe kasa dolar.</small></p><button class="go" data-act="kasa">Kasayı topla</button></div>`, 'small')); }
  // müşteriler: hikâye sahibi, yağmurda çamurlu araba, kışın kış lastiği
  const addC = addCustomer; addCustomer = () => { const n = queue.length; addC(); if (queue.length <= n) return; const q = queue[queue.length - 1], h = Math.random() < .3 && hikayeMusteri();
    if (h && (!h.need || countItems(jobSt(h.need)))) { Object.assign(q, h); emit('queue'); return; }
    const s = gokyuzu(); let need = null;
    if (s.yagis && !s.kar && Math.random() < .12) need = 'yikama'; else if (kisMi() && S.lvl >= 2 && Math.random() < .08) need = 'lastik';
    if (need && !countItems(jobSt(need))) need = null; // o işin istasyonu yoksa hava müşteriyi değiştirmez
    if (need && q.need !== need) { q.need = need; q.to = undefined; q.m = pickCar('w', need); q.say = need === 'lastik' ? `${MODELS[q.m].name} sahibi: Kar bastırmadan kış lastiklerini takalım usta.` : `Yağmurda çamura battık, biraz yıkasan iyi olur usta.`; } };
  const sj = startJob; startJob = (bay, i = 0) => { const q = queue[i], st = q && q.story; const ok = sj(bay, i); if (ok && st) { bay.job.story = 1; save(); } return ok; };
  const co = collect; collect = bay => { const j = bay.job && Object.assign({}, bay.job), ok = co(bay); if (ok && j) isBitti(j); return ok; };
  const rs = renderScene; renderScene = g => { rs(g); gokCiz(g); };
  const rp = racePanel; racePanel = () => { rp(); $('pbody').insertAdjacentHTML('afterbegin', turTabs('drag')); };
  const sr = ACT.startrace; ACT.startrace = d => { const c = carById(raceCar); if (c && tripOf(c)) { toast('Bu araba yolda, başka araba seç'); return; } sr(d); };
  on('raceEnd', r => { if (r.win && r.coins && etkGun() === 6) { earn(r.coins); toast(`Drift gecesi: ödül 2 kat, +${fmt(r.coins)}`); } });
  on('change', () => { if (albumGuncelle()) save(); const b = $('ekBadge'); if (b) { const n = ekSay(); b.textContent = n; b.hidden = !n; } });
  document.addEventListener('keydown', ev => { if (dg && ev.code === 'Space' && !ev.repeat) { ev.preventDefault(); turBas(); } });
  setInterval(() => { const b = $('ekBadge'); if (b) { const n = ekSay(); b.textContent = n; b.hidden = !n; } }, 5000);
  emit('change');
}
function isBitti(j) { // her biten müşteri işinden sonra
  for (let i = 0; i < S.staff; i++) usta(i).xp += Math.max(1, Math.round(jobById(j.id).xp * .6));
  const ev = etkNow(), d = etkGun(), base = jobPay(jobFor(j.id, j.m));
  if (ev && ((d === 5 && ev.jobs.includes(j.id)) || (d === 0 && segKey(j.m) === 'dusuk'))) { const b = Math.round(base * .5); earn(b); toast(`${ev.n}: +${fmt(b)} ek ücret`); }
  if (j.story) hikayeIlerle(j); else save();
}
