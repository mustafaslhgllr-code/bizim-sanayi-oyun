'use strict';
// Drag (400 metre): gece, sanayinin ana caddesi, yandan görünüş. Sarılar yanarken GAZ'ı pompalayıp ibreyi arabanın yeşil bandında tut,
// yeşilde VİTES'e basıp kalk, kadrandaki beş lamba yeşil olunca VİTES at, 2. vitesten sonra bir kez NİTRO. Çizgiyi ilk geçen kazanır.
// Tasarım: model3d/cikti/drag/TASARIM.md. Fizik race.js'ten değişmeden gelir (carRunner, makeRunner, stepRunner, shiftGear, stepRival, rpmOf, runStats).
// Sıra: 1 sabitler ve model · 2 başlatma, girdi, düzen · 3 adım (bütün oyun mantığı) · 4 kare, olaylar, görsel sayaçlar · 5 bitiş ve fiş · 6 çizim (sahne, gösterge) · 7 motor sesi
// Kural: oyun mantığı sadece dragAdim(dt) içinde ilerler; dinleyiciler sadece girdi alanlarını yazar; çizim sadece okur. Zamanlayıcı ve saat okuma yok.

/* ====================== 1. SABİTLER VE MODEL ====================== */
const DRG = {
  ALT: 4,                       // kare başına alt adım
  GIRIS: .8,                    // açılış (sn): kararma açılır, GAZ devri oynatır ama ağaç başlamaz
  SAHNE_MAX: 6,                 // ilk GAZ basışı bu kadar beklenir, sonra ağaç kendiliğinden başlar
  BEKLE: [.6, 1.4],             // ilk GAZ basışından ilk sarıya rastgele bekleme (sn)
  SARI: .5,                     // sarı, sarı, sarı, yeşil: sabit ritim
  CEZA: .7,                     // erken kalkış: araba yeşilden bu kadar sonra kendiliğinden kalkar
  UYKU: 2.5,                    // yeşilde VİTES'e hiç basılmazsa araba bu kadar sonra kendiliğinden kalkar
  RELANTI: .14, KESICI_GERI: .955, DEV_CIK: 1.2, DEV_TAVAN: 1.15, DEV_IN: .65,
  BANT_C: .86, BANT_CU: .40, BANT_CG: .30, BANT_W: .075, BANT_WU: .03, BANT_WG: .16, BANT_WL: .12, TAM: .4,
  KAY_OLCEK: .28, BOG_OLCEK: .35, KS: .5, KB: .5, KP: .06,
  TAU_KAY: .55, TAU_KAY_U: 1.2, TAU_BOG: .9, TAU_TAM: .5,
  VOLAN: .2,                    // kalkıştan sonraki ilk .2 sn gaz basılı sayılır
  TOLERANS: .1,                 // yarışta gaz bırakılınca .1 sn daha basılı sayılır (başparmak yer değiştirirse ceza yok)
  VITES_KILIT: .3,              // her vites geçişinden (kalkış dahil) sonra VİTES bu kadar süre yok sayılır
  IBRE_TAU: .35, IBRE_TAU_KAY: .5,
  BOS_FREN: .5, BOS_FREN_V: .01,
  LAMBA_ON: .45, LAMBA_ARA: .15, // vites lambaları: yeşil bölgeye .45 / .30 / .15 sn kala kademe kademe yanar
  RAKIP_SONRA: 3,               // rakip bitirdikten bu kadar sonra hâlâ bitiremeyen oyuncu için yarış kesilir
  TAVAN: 45,                    // yeşilden sonra en fazla bu kadar sürer
  BITIS: 1.8, BITIS_EK: 1.5, ATLA: .5, // bitiş gösterisi (sn); parmak/tuş hâlâ basılıysa en çok BITIS_EK kadar uzar; en erken atlama
  CIK: 2,                       // ✕: ilk basış bu kadar süre kurar (drg.cikT = drg.t), bu süre içindeki ikinci basış bırakır
  KALITE_N: 30, KALITE_ARA: 22, KALITE_CIZ: 7, KALITE_UZUN: 100, // kalite yöneticisi: son 30 karede ortalama aralık > 22 ms VE ortalama çizim > 7 ms ise bir kademe düşer; 100 ms'den uzun aralık sayılmaz
  // motor sesi karakteri (drgSesKur için): dört silindir (model gücü 200'den az), V6/V8 homurtusu (200-560), süper araba çığlığı (560'tan çok)
  KARAKTER: { dort: { f0: 36, fk: 165, alt: .22, ust: .16, sur: 1.6 }, kalin: { f0: 32, fk: 140, alt: .42, ust: .12, sur: 2.4 }, ciglik: { f0: 42, fk: 215, alt: .18, ust: .3, sur: 2 } },
};
const DRG_HARF = { 'MÜKEMMEL!': 'M', 'İyi': 'İ', 'Geç kaldın': 'G', 'Çok erken!': 'E' };
const DRG_TUS = { ArrowUp: 'gaz', KeyW: 'gaz', Space: 'vites', ArrowRight: 'vites', KeyD: 'vites', KeyN: 'nitro', KeyE: 'nitro', Escape: 'cik' };
let drg = null;

const drgSik = (a, lo, hi) => Math.max(lo, Math.min(hi, a));
function drgBant(me) { // kalkış bandı: arabaya göre, yarış boyunca sabit. Çekirdek: |dev - c| <= .4w
  const u = drgSik(Math.log(me.perf / 60) / Math.log(30), 0, 1);
  const c = drgSik(DRG.BANT_C - DRG.BANT_CU * u + DRG.BANT_CG * (me.grip - 1), .42, .88);
  const w = drgSik(DRG.BANT_W - DRG.BANT_WU * u + DRG.BANT_WG * (me.grip - 1) + DRG.BANT_WL * (me.launch - 1), .035, .11);
  return { u, c, w, lo: c - w, hi: c + w };
}
function drgDevAdim(dev, dt, gaz) { // kalkıştan önce ibre: gazla tavana tırmanır (1'e varınca kesici .955'e atar), bırakınca rölantiye iner
  if (gaz) { dev += DRG.DEV_CIK * (DRG.DEV_TAVAN - dev) * dt; return dev >= 1 ? DRG.KESICI_GERI : dev; }
  return Math.max(DRG.RELANTI, dev - DRG.DEV_IN * dev * dt);
}
const drgSureDev = dev => Math.log((DRG.DEV_TAVAN - DRG.RELANTI) / (DRG.DEV_TAVAN - dev)) / DRG.DEV_CIK; // rölantiden basılı tutunca dev'e kaç saniyede çıkar
const drgSariNo = b => { const X = drgSureDev(b.c); return X >= .9 ? '2. sarıda' : X >= .45 ? '3. sarıda' : '3. sarıdan hemen sonra'; };

/* ====================== 2. BAŞLATMA, GİRDİ, DÜZEN ====================== */
function dragBaslat(car, idx, rv) {
  if (drg) return;
  if (typeof closePanel === 'function') closePanel();
  if (typeof engineSound === 'function') engineSound(0); // eski tek sesli motor sussun
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); // arkadaki düğmede odak kalmasın
  const me = carRunner(car), b = drgBant(me), nos = car.up.nitro > 0, el = document.createElement('div'); el.id = 'drg';
  el.innerHTML = `<canvas></canvas><b class="drg-olc"></b><button class="drg-cik" data-k="cik" aria-label="Yarışı bırak"><i>✕</i></button>`
    + `<button class="drg-vites" data-k="vites" aria-label="Vites"><i><span>▲<br>VİTES</span></i></button>${nos ? '<button class="drg-nitro kilit" data-k="nitro" aria-label="Nitro"><i>NİTRO</i></button>' : ''}<button class="drg-gaz" data-k="gaz" aria-label="Gaz"><i>GAZ</i></button>`;
  document.body.appendChild(el);
  const cv = el.querySelector('canvas'), sec = q => el.querySelector(q);
  const d = drg = {
    car, idx, rv, me, bant: b,
    foe: makeRunner({ m: rv.car, c: rv.c, rim: 1, spoiler: rv.perf > 200 && !rv.duel ? wingAt(rv.car, 2) : 0 }, rv.perf, { tires: 2 }),
    faz: 'giris', t: 0, durak: false, sahneT: DRG.GIRIS, sariT: Infinity, yesilT: Infinity, rPlan: .2 + (1 - rv.skill) * .45,
    gaz: false, vitesBas: false, nitroBas: false, atla: false, birak: false, basili: 0,            // girdiler: dinleyiciler sadece bunları yazar
    dev: DRG.RELANTI, sari: 0, lamba: 0, hatali: false, tepki: 0, kalkis: '', kalkDev: 0, tGo: 0, vKilit: 0, kay: 0, kay0: 0, bog: 0, tam: 0, kayip: 0,
    tauKay: DRG.TAU_KAY * (1 + DRG.TAU_KAY_U * b.u) / me.grip, tauBog: DRG.TAU_BOG / (1 + 4 * (me.launch - 1) + 5 * (me.light - 1)),
    nitro: false, nitroM: nos ? 0 : -1, vites: [], gazT: 0, gazE: false, gazsiz: 0, kesici: false, limitor: 0, rpm0: 0,
    t100: 0, sure: 0, hiz: 0, toplam: 0, rTepki: 0, rSure: 0, rToplam: 0, rBitT: 0, win: null, farkM: 0, bT: 0, birakti: false, cikT: -9, olay: [], olayIz: [], fis: null,
    // mantık dışı: katman, girdi takibi, kare, düzen, görsel sayaçlar, kalite, ses
    el, cv, g: cv.getContext('2d', { alpha: false }), olcEl: sec('.drg-olc'), btn: { gaz: sec('.drg-gaz'), vites: sec('.drg-vites'), nitro: sec('.drg-nitro'), cik: sec('.drg-cik') },
    bas: new Set(), gazSet: new Set(), atlaSet: new Set(), yuz: new Map(), dinle: [],
    son: null, kare: 0, dz: null, duzenKirli: false, katman: null, dok: matchMedia('(hover: none), (pointer: coarse)').matches, sayN: S.drgSay || 0, nos,
    gz: { t: 0, soz: null, kesT: 0, pop: 0, halkaT: 0, halkaC: '#39405e', alev: 0, flas: 0, spinO: .01, spinA: .01, spinR: .01,          // görsel sayaçlar (drgGorsel): söz, vites patlaması, teker dönüşü
      ax: null, zm: 1, kacis: 0, kadraj: true, ivme: 0, v0: 0, egim: 0, egimV: 0, sars: 0, sx: 0, sy: 0, tit: .5, hizFaz: 0, nitroT: 0, // kamera, gövde eğimi, sarsıntı, alev titremesi, hız çizgisi evresi
      patla: 0, popT: -1, dev0: DRG.RELANTI, gaz0: false, duman: [], kiv: [], rnd: drgRnd(7) },                                                  // egzoz patlaması, duman, kıvılcım; görsel tohum (Math.random'a dokunmaz)
    kalite: 2, kaliteSabit: false, kq: { a: new Array(DRG.KALITE_N).fill(0), c: new Array(DRG.KALITE_N).fill(0), i: 0, n: 0, sa: 0, sc: 0, atla: 2 }, ses: null, cizHata: false,
  };
  // ısınma: ortak araba ressamı jant ve çamurluk resimlerini ilk "dönen" çizimde kurar (araba başına altı tuval). Kalkış karesine kalmasın diye şimdi, küçük bir tuvale birer kez çizdirilir
  try { const ic = document.createElement('canvas'); ic.width = 64; ic.height = 32; const ig = ic.getContext('2d'); [me.look, d.foe.look].forEach(l => { ig.save(); ig.translate(32, 26); ig.scale(20, -20); drawCarSide(ig, l, .1); ig.restore(); }); } catch (e) { /* çizilemezse yarış yine de başlar */ }
  // dinleyiciler: oyun bitince hepsi kaldırılır (dragBitir)
  const ekle = (h, tip, fn, opt) => { h.addEventListener(tip, fn, opt); d.dinle.push([h, tip, fn, opt]); };
  ekle(el, 'pointerdown', e => { if (drg !== d) return; const bt = e.target && e.target.closest ? e.target.closest('button') : null, k = bt ? bt.dataset.k : ''; e.preventDefault();
    if (k === 'gaz') try { bt.setPointerCapture(e.pointerId); } catch (er) { /* yakalanamasa da olur: bırakma pencereden de dinleniyor */ }
    if (bt && k !== 'cik' && k !== 'gaz') { d.yuz.set(e.pointerId, bt); bt.classList.add('on'); }
    drgBas(d, k, e.pointerId); });
  const kalk = e => { if (drg !== d) return; const bt = d.yuz.get(e.pointerId); if (bt) { d.yuz.delete(e.pointerId); if (![...d.yuz.values()].includes(bt)) bt.classList.remove('on'); } drgBirak(d, e.pointerId); };
  ekle(window, 'pointerup', kalk, true); ekle(window, 'pointercancel', kalk, true);
  ekle(el, 'contextmenu', e => e.preventDefault());
  ekle(window, 'keydown', e => { if (drg !== d) return; const k = DRG_TUS[e.code]; e.stopImmediatePropagation(); if (e.code === 'Enter' || e.code === 'Tab') e.preventDefault();
    if (!k || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); if (!e.repeat) drgBas(d, k, 'k' + e.code); }, true);
  ekle(window, 'keyup', e => { if (drg !== d) return; e.stopImmediatePropagation(); if (DRG_TUS[e.code]) { e.preventDefault(); drgBirak(d, 'k' + e.code); } }, true);
  ekle(document, 'visibilitychange', () => { if (document.hidden) drgDurakla(); });
  ekle(window, 'pagehide', () => drgDurakla());
  ekle(window, 'blur', () => { if (drg === d) drgElSil(d); });                                   // odak gitti: basılı ne varsa bırakılır, yarış durmaz
  const kirli = () => { d.duzenKirli = true; }; ekle(window, 'resize', kirli); ekle(window, 'yan', kirli); // sadece düzen: bir sonraki karede, ölçü gerçekten değiştiyse
  drgDuzen(d);
  // sürekli motor sesi: drgSesKur (ses aşaması ekler) varsa kurulur; yoksa oyun sadece tek seferlik seslerle (drgOlay) çalışır
  try { if (typeof drgSesKur === 'function' && S.sound && audio()) { const p = MODELS[car.m].perf; d.ses = drgSesKur(audio(), Object.assign({ turbo: car.up.turbo > 0 }, DRG.KARAKTER[p < 200 ? 'dort' : p <= 560 ? 'kalin' : 'ciglik'])); } } catch (e) { d.ses = null; }
  requestAnimationFrame(dragKare);
}

// Basış: bir tuş ya da parmak indi. k: 'gaz' | 'vites' | 'nitro' | 'cik' | '' (boş yer). id: pointerId ya da 'k' + tuş kodu
function drgBas(d, k, id) {
  drgSesUyandir();
  d.bas.add(id); d.basili = d.bas.size;
  if (d.faz === 'bitis') { if (d.bT >= DRG.ATLA || k === 'cik') d.atlaSet.add(id); return; }     // bitişte: bu basış bırakılınca gösteri atlanır (✕ / Esc her an, diğerleri .5 sn'den sonra)
  if (k === 'cik') { if (d.t - d.cikT < DRG.CIK) d.birak = true; else d.cikT = d.t; return; }     // ✕: ilk basış kurar, 2 sn içindeki ikinci basış bırakır (duraklamışken de)
  if (d.durak) { drgDevam(); if (k !== 'gaz') return; }                                           // duraklamışken: devam; GAZ dışındaki basış yutulur
  if (k === 'gaz') { d.gazSet.add(id); d.gaz = true; } else if (k === 'vites') d.vitesBas = true; else if (k === 'nitro') d.nitroBas = true;
}
function drgSesUyandir() { if (S.sound && typeof audio === 'function') try { audio(); } catch (e) { /* ses yoksa sessiz */ } } // her basış ve bırakış sesi uyandırır (iPhone sesi ancak dokunuşla açar)
function drgBirak(d, id) {
  drgSesUyandir();
  d.bas.delete(id); d.basili = d.bas.size;
  if (d.gazSet.delete(id)) d.gaz = d.gazSet.size > 0;
  if (d.atlaSet.delete(id)) d.atla = true;
}
function drgElSil(d) { d.gaz = false; d.gazSet.clear(); d.bas.clear(); d.atlaSet.clear(); d.basili = 0; d.yuz.forEach(bt => bt.classList.remove('on')); d.yuz.clear(); } // basılı tutulan her şey bırakılır
// Duraklatma (sekme gizlendi, sayfa kapanıyor). Işıklar yanarken duraklarsa ağaç baştan başlar; yeşilden sonra her şey olduğu yerde donar; bitiş gösterisi durmaz.
function drgDurakla() {
  const d = drg; if (!d) return; drgElSil(d); if (d.durak || d.faz === 'bitis') return;
  d.durak = true; d.vitesBas = d.nitroBas = false;
  if (d.faz === 'isik') { d.faz = 'sahne'; d.sahneT = d.t; d.sari = d.lamba = 0; d.hatali = false; d.sariT = d.yesilT = Infinity; d.olay.push('agacSifir'); }
  if (d.ses && d.ses.kis) try { d.ses.kis(true); } catch (e) { /* ses yoksa sessiz */ }
}
function drgDevam() {
  const d = drg; if (!d || !d.durak) return; d.durak = false; d.son = null; drgKaliteSifir(d);    // devamdan sonraki ilk kare dt = 0 alır; kalite penceresi baştan başlar
  if (d.ses && d.ses.kis) try { d.ses.kis(false); } catch (e) { /* ses yoksa sessiz */ }
}
// Düzen (TASARIM 2 ve 6): ölçüler, tuval boyu, --drg-k. Genişlik, yükseklik, dpr ya da çentik payı gerçekten değiştiyse yeniden kurar; oyun mantığına dokunmaz.
function drgDuzen(d) {
  const el = d.el, o = d.olcEl, W = innerWidth, H = innerHeight, dpr = Math.min(2, devicePixelRatio || 1);
  const pay = { sl: o.offsetLeft, st: o.offsetTop, sr: Math.max(0, el.clientWidth - o.offsetLeft - o.offsetWidth), sb: Math.max(0, el.clientHeight - o.offsetTop - o.offsetHeight) }; // çentik payları: gizli ölçü kutusundan (dönük ekranda da doğru)
  const anahtar = [W, H, dpr, pay.sl, pay.st, pay.sr, pay.sb].join();
  if (d.dz && d.dz.anahtar === anahtar) return false;
  const hb = H - pay.sb, k = drgSik(Math.min(W / 812, hb / 375), .85, 1.3), P = Math.min(.28 * hb, W / 7.7), s = P / 105, Yn = hb - 94 * s, Yh = Yn - 136 * s;
  const bw = Math.max(120, Math.min(420 * s, W - 2 * Math.max(pay.sl, pay.sr) - 2 * (100 * s + 64))), by = pay.st + 12 * s, R = 46 * s, RB = R + 15 * s;
  el.style.setProperty('--drg-k', k.toFixed(4));
  el.style.setProperty('--drg-ust', Math.max(40, hb - 16 - (Yn - 4 * s)).toFixed(1) + 'px');         // sol yüzlerin en çok boyu: üstleri teker çizgisinin 4s üstünden yukarı çıkmaz (667x375'te k .85'te kalır, sahne .825'e iner)
  const cw = Math.round(W * dpr), ch = Math.round(H * dpr); if (d.cv.width !== cw || d.cv.height !== ch) { d.cv.width = cw; d.cv.height = ch; }
  d.dz = { anahtar, no: (d.dz ? d.dz.no : 0) + 1, W, H, dpr, pay, hb, k, P, s, ppm: P / 2.1, q: Math.min(2.2, s * dpr), KF: .86,
    Yn, Yf: Yn - 98 * s, Yh, Yb: Yn - 60 * s, Yk: Yn + 22 * s,                                    // yakın teker çizgisi, uzak teker çizgisi, bordürün üstü, şerit çizgisi, kenar çizgisi
    bw, bx: (W - bw) / 2, by, my: Math.max(by + 62 * s, Yh / 2),                                  // üst şerit, yazı yeri
    R, RB, cx: W / 2, cy: hb - 18 * s - R / 2, nos: { x: W / 2 + RB + 8 * s, y: hb - 98 * s, w: 34 * s, h: 82 * s } }; // kadran (yay, vites ve hız ekranın içinde; çerçevenin altı kenardan taşabilir), NOS tüpü
  d.katman = null;                                                                                // önbellekli katmanlar bir sonraki karede yeniden kurulur
  return true;
}

/* ====================== 3. ADIM: BÜTÜN OYUN MANTIĞI ====================== */
function drgKalk(d) { // debriyaj bırakıldı: kalkış devrine göre not
  const b = d.bant, L = d.dev; d.me.go = true; d.faz = 'yaris'; d.tepki = d.t - d.yesilT; d.kalkDev = L; d.tGo = 0; d.vKilit = DRG.VITES_KILIT;
  if (L > b.hi) { d.kay = d.kay0 = Math.min(1, (L - b.hi) / DRG.KAY_OLCEK); d.kalkis = d.kay < .4 ? 'hafifPatinaj' : 'patinaj'; }
  else if (L < b.lo) { d.bog = Math.min(1, (b.lo - L) / DRG.BOG_OLCEK); d.kalkis = d.bog < .4 ? 'agir' : 'boguldu'; }
  else if (Math.abs(L - b.c) <= b.w * DRG.TAM) { d.tam = 1; d.kalkis = 'super'; }
  else d.kalkis = 'iyi';
  d.olay.push('kalkis:' + d.kalkis);
}
function drgBenAdim(d, dt) { // oyuncunun arabası: stepRunner'ın çevresinde çekiş katmanı
  const me = d.me, v0 = me.v, x0 = me.x; d.gazT = d.gaz ? 0 : d.gazT + dt;
  const gaz = d.gazE = d.faz === 'yaris' && (d.gaz || d.tGo < DRG.VOLAN || d.gazT < DRG.TOLERANS);
  me.nitroOn = d.nitro && gaz;
  stepRunner(me, dt);                                                                             // kanonik fizik
  let dv = me.v - v0; const k = (1 - DRG.KS * d.kay) * (1 - DRG.KB * d.bog) * (1 + DRG.KP * d.tam);
  if (!gaz) { dv = -(me.cut > 0 ? 1 : DRG.BOS_FREN + DRG.BOS_FREN_V * v0) * dt; if (d.faz === 'yaris') d.gazsiz += dt; }
  else if (dv > 0) { dv *= k; d.kayip += (1 - k) * dt; }
  me.v = Math.max(0, v0 + dv); me.x = x0 + me.v * dt;
  d.kay *= Math.exp(-dt / d.tauKay); if (d.kay < .02) d.kay = 0;
  d.bog *= Math.exp(-dt / d.tauBog); if (d.bog < .02) d.bog = 0;
  d.tam *= Math.exp(-dt / DRG.TAU_TAM); if (d.tam < .02) d.tam = 0;
  d.tGo += dt; d.vKilit -= dt;
  const rpm = rpmOf(me), hiz = (rpm - d.rpm0) / dt; d.rpm0 = rpm;
  d.dev = Math.max(rpm, d.kalkDev * Math.exp(-d.tGo / (DRG.IBRE_TAU + DRG.IBRE_TAU_KAY * d.kay0))); // ibre: kalkış geçişi, sonra hep kanonik devir
  d.kesici = gaz && me.g < 4 && rpm >= .995; if (d.kesici) d.limitor += dt;
  // vites lambaları: 0-3 sarı kademe (yeşile kalan süreye göre), 5 hepsi yeşil, 6 hepsi kırmızı (geç kaldın). 5. viteste ve bitişte kapalı
  d.lamba = me.g >= 4 || d.faz !== 'yaris' ? 0 : rpm > GREEN[1] ? 6 : rpm >= me.green ? 5 : hiz > .01 ? drgSik(Math.ceil((DRG.LAMBA_ON - (me.green - rpm) / hiz) / DRG.LAMBA_ARA), 0, 3) : 0;
  if (!d.t100 && me.v >= 27.78) d.t100 = me.time;
}
// bitiş gösterisine geçiş. sureG: üst şeritteki süre burada donar (bitiremeyenin saati gösteri boyunca saymaya devam etmesin)
function drgBitise(d) { d.faz = 'bitis'; d.bT = 0; d.sureG = d.sure || d.me.time; d.nitro = false; d.lamba = 0; d.kesici = false; d.olay.push(d.win ? 'kazandi' : 'kaybetti'); }
// Oyunun tek mantık adımı. Sıra: bırakma -> durak -> girdiler (oyuncunun gördüğü duruma göre) -> zamanlı kalkış ve rakibin çıkışı -> saat ve evreler -> fizik -> bitiş.
function dragAdim(dt) {
  const d = drg; if (!d) return; const me = d.me, foe = d.foe;
  if (d.birak && d.faz !== 'bitis') { d.birakti = true; d.win = false; d.sure = 0; dragBitir(); return; } // bırakma en başta: duraklamışken de işler
  if (d.durak) return;
  if (d.vitesBas) { d.vitesBas = false;
    if (d.faz === 'isik' && d.sari > 0) { if (!d.hatali) { d.hatali = true; d.olay.push('erken'); } }      // ilk sarıdan yeşile kadar: erken kalkış
    else if (d.faz === 'yesil') { if (!d.hatali) drgKalk(d); }                                              // kalkış (cezalıysa yok sayılır)
    else if (d.faz === 'yaris' && d.vKilit <= 0) { const s = shiftGear(me); if (s) { d.vites.push(DRG_HARF[s]); d.vKilit = DRG.VITES_KILIT; d.olay.push('vites:' + s); } } }
  if (d.nitroBas) { d.nitroBas = false; if (d.faz === 'yaris' && me.nitroLeft > 0 && !d.nitro) { if (me.g >= 1) { d.nitro = true; d.nitroM = me.x; d.olay.push('nitro'); } else d.olay.push('nitroKilit'); } }
  if (d.faz === 'yesil' && d.t >= d.yesilT + (d.hatali ? DRG.CEZA : DRG.UYKU)) drgKalk(d);                  // ceza bitti ya da oyuncu uyudu: araba kendisi kalkar
  if (!foe.go && d.t >= d.yesilT + d.rPlan) { foe.go = true; d.rTepki = d.t - d.yesilT; }
  if (!(dt > 0)) return;                                                                          // süre geçmediyse (ilk kare) gerisi boş
  d.t += dt;
  if (d.faz === 'giris' && d.t >= DRG.GIRIS) { d.faz = 'sahne'; d.sahneT = d.t; }
  if (d.faz === 'sahne' && (d.gaz || d.t >= d.sahneT + DRG.SAHNE_MAX)) { d.faz = 'isik'; d.sariT = d.t + DRG.BEKLE[0] + Math.random() * (DRG.BEKLE[1] - DRG.BEKLE[0]); d.yesilT = d.sariT + 3 * DRG.SARI; }
  if (d.faz === 'isik') { const n = d.t < d.sariT ? 0 : Math.min(3, Math.floor((d.t - d.sariT) / DRG.SARI) + 1); if (n > d.sari) { d.sari = n; d.olay.push('sari' + n); } if (d.t >= d.yesilT) { d.faz = 'yesil'; d.olay.push('yesil'); } }
  if (!me.go) { d.dev = drgDevAdim(d.dev, dt, d.gaz); d.lamba = d.hatali ? 6 : d.faz === 'yesil' ? 5 : d.faz === 'isik' ? d.sari : 0; } else drgBenAdim(d, dt);
  stepRival(foe, dt, d.rv.skill);
  if (d.faz === 'yaris' || d.faz === 'bitis') {
    if (!d.sure && d.faz === 'yaris' && me.x >= RACE_LEN) { d.sure = me.time - (me.x - RACE_LEN) / me.v; d.hiz = me.v * 3.6; d.toplam = d.tepki + d.sure; }
    if (!d.rSure && foe.x >= RACE_LEN) { d.rSure = foe.time - (foe.x - RACE_LEN) / foe.v; d.rToplam = d.rTepki + d.rSure; d.rBitT = d.t; if (!d.sure) d.farkM = me.x - RACE_LEN; }
    if (d.faz === 'yaris') {
      if (d.sure) { d.win = !d.rSure || d.toplam <= d.rToplam; if (!d.rSure) d.farkM = RACE_LEN - foe.x; else if (d.win) d.farkM = (d.rToplam - d.toplam) * me.v; drgBitise(d); }
      else if ((d.rSure && d.t - d.rBitT >= DRG.RAKIP_SONRA) || d.t - d.yesilT > DRG.TAVAN) { d.win = false; drgBitise(d); }
    } else { d.bT += dt; if ((d.atla && d.bT >= DRG.ATLA) || (d.bT >= DRG.BITIS && (!d.basili || d.bT >= DRG.BITIS + DRG.BITIS_EK))) dragBitir(); }
  }
}

/* ====================== 4. KARE, OLAYLAR, SES KANCALARI ====================== */
function dragKare(now) {
  const d = drg; if (!d) return;
  const ham = d.son === null ? 0 : now - d.son, dt = ham > 0 ? Math.min(.05, ham / 1000) : 0; d.son = now; d.kare++;
  if (d.duzenKirli) { d.duzenKirli = false; if (drgDuzen(d)) drgKaliteSifir(d); }                 // resize / yan: karede en çok bir kez, ölçü gerçekten değiştiyse
  try { for (let i = 0; i < DRG.ALT && drg === d; i++) dragAdim(dt / DRG.ALT); }
  catch (e) { console.error('drag adım: ' + (e && e.stack || e)); if (drg === d) { d.birakti = true; d.win = false; d.sure = 0; dragBitir(); } return; } // beklenmedik hata: ekran donup kalmasın, yarış bırakılmış sayılır
  if (drg !== d) return;                                                                          // yarış bu karede bitti: katman kalktı
  if (d.olay.length) for (const o of d.olay.splice(0)) { if (d.olayIz.length < 400) d.olayIz.push(o); drgOlay(d, o); }
  drgGorsel(d, dt); drgSesAyar(d); drgDugmeler(d);
  const c0 = performance.now();                                                                   // sadece kalite ölçümü için (oyun mantığı saate bakmaz)
  try { drgCiz(d); } catch (e) { if (!d.cizHata) { d.cizHata = true; console.error('drag çizim: ' + (e && e.stack || e)); } }
  drgKaliteOlc(d, ham, performance.now() - c0);
  requestAnimationFrame(dragKare);
}
// Adımın bildirdiği olaylar: tek seferlik sesler ve yazı yerindeki sözler. Efektler (sarsıntı, alev, duman patlaması) da buraya bağlanır.
function drgOlay(d, o) {
  const z = d.gz, i = o.indexOf(':'), ad = i < 0 ? o : o.slice(0, i), ek = i < 0 ? '' : o.slice(i + 1), soz = (t, c, buyuk) => { z.soz = { t, c, buyuk: !!buyuk, life: 1 }; };
  const ses = fn => { if (S.sound && typeof audio === 'function' && audio()) try { fn(); } catch (e) { /* ses yoksa sessiz */ } };
  if (ad === 'sari1' || ad === 'sari2' || ad === 'sari3') ses(() => tone(440, 0, .12, 'square', .06));
  else if (ad === 'yesil') ses(() => tone(880, 0, .35, 'square', .07));
  else if (ad === 'erken') { soz('ERKEN KALKTIN!', '#ff5a4a', 1); ses(() => sfx('no')); }
  else if (ad === 'kalkis') { const K = { super: ['SÜPER KALKIŞ!', '#ffd24a', 1], iyi: ['İyi kalkış', '#fff', 0], hafifPatinaj: ['Hafif patinaj', '#ffb52e', 0], patinaj: ['PATİNAJ!', '#ff7a3a', 1], agir: ['Ağır kalktı', '#b4bcd6', 0], boguldu: ['MOTOR BOĞULDU!', '#ff5a4a', 1] }[ek];
    if (K) soz(K[0], K[1], K[2]); z.sars = 5; ses(() => { gurultu(0, .25, 300, .2, 'lowpass'); if (ek === 'super') sfx('perfect'); }); }
  else if (ad === 'vites') { soz(ek, ek === 'MÜKEMMEL!' ? '#6fdc7a' : ek === 'Geç kaldın' ? '#ff7a3a' : ek === 'Çok erken!' ? '#ff5a4a' : '#fff', ek === 'MÜKEMMEL!');
    z.pop = 1; z.alev = .16; z.halkaT = .25; z.halkaC = ek === 'MÜKEMMEL!' ? '#6fdc7a' : ek === 'İyi' ? '#ffb52e' : ek === 'Geç kaldın' ? '#ff7a3a' : '#ff4a3a'; z.sars = Math.max(z.sars, 1.6);
    ses(() => { sfx('shift'); if (ek === 'MÜKEMMEL!') sfx('perfect'); else if (ek !== 'İyi') tone(180, 0, .12, 'sawtooth', .05); }); }
  else if (ad === 'nitro') { soz('NİTROOO!', '#38e0ff', 1); z.sars = Math.max(z.sars, 4); ses(() => gurultu(0, .5, 3000, .12, 'highpass')); }
  else if (ad === 'nitroKilit') { soz('Nitro 2. viteste açılır', '#9fe8ff', 0); ses(() => sfx('no')); }
  else if (ad === 'kazandi') { z.flas = 1; ses(() => sfx('level')); }
  else if (ad === 'kaybetti') { z.flas = 1; ses(() => tone(196, 0, .4, 'sawtooth', .05)); }
}
// Sürekli motor sesi: drgSesKur varsa (ses aşaması ekler) her kare ayarlanır. Gaz: kalkıştan önce d.gaz, sonra d.gazE, bitişte 0.
function drgSesAyar(d) {
  const s = d.ses; if (!s) return; const me = d.me, foe = d.foe;
  try { s.ayarla(d.dev, d.faz === 'bitis' ? 0 : me.go ? +d.gazE : +d.gaz, d.kay, me.v, me.nitroOn && me.nitroLeft > 0 ? 1 : 0, d.kesici || (!me.go && d.gaz && d.dev >= .95) ? 1 : 0, { devir: rpmOf(foe), yakin: drgSik(1 - Math.abs(foe.x - me.x) / 40, 0, 1) }); } catch (e) { /* ses yoksa sessiz */ }
}
// Görsel sayaçlar: sadece görüntüye ait (söz ömrü, kamera, gövde eğimi, sarsıntı, teker dönüşü, duman ve kıvılcım). Oyun mantığını değiştirmez, mantık bunları okumaz.
// Rastgelelik görsel tohumdan (z.rnd) gelir: Math.random'a dokunulmaz, yoksa testlerin sabitlediği yarış sonucu kayardı.
function drgGorsel(d, dt) {
  const z = d.gz, me = d.me, foe = d.foe, W = d.dz.W, ppm = d.dz.ppm, R = z.rnd, nit = me.nitroOn && me.nitroLeft > 0; z.t += dt;
  if (z.soz && (z.soz.life -= dt * 1.1) <= 0) z.soz = null;
  z.pop = Math.max(0, z.pop - dt * 5); z.halkaT = Math.max(0, z.halkaT - dt); z.alev = Math.max(0, z.alev - dt); z.flas = Math.max(0, z.flas - dt * 3.5);
  // kamera (T2): burun .42W'de. Rakip 12,5 m geride ile 14,5 m önde arasındaysa araba yana kayar, görüntü ikisini bütünüyle sığdırmak için uzaklaşır (.6'dan uzağa gitmez):
  // rakip gerideyse kuyruğu (boyu + .5 m) sol kenarın içinde, öndeyse burnu (+1,5 m far) sağ kenarın içinde, oyuncunun kuyruğu da hep içeride kalır; hız ve nitro da biraz uzaklaştırır
  const fark = foe.x - me.x, kad0 = z.kadraj; z.kadraj = kad0 ? fark > -12.5 && fark < 14.5 : fark > -11.5 && fark < 13.5;
  const axF = z.kadraj ? drgSik(.42 - (fark < 0 ? .016 : .012) * fark, .28, .62) : .42, hz = Math.min(1, me.v / 45), kc = z.kacis, pay = 8 * d.dz.s;
  const Lf = (frontX(MODELS[d.rv.car]) - rearX(MODELS[d.rv.car])) * 2.1 * d.dz.KF + .5, Lm = (frontX(MODELS[d.car.m]) - rearX(MODELS[d.car.m])) * 2.1 + .5;
  const lim = (px, m) => m > .05 ? Math.max(0, px) / (m * ppm) : 9, sig = a => Math.min(lim(W * a - pay, Lm - kc), fark >= 0 ? lim(W * (1 - a) - pay, fark + 1.5 + kc) : lim(W * a - pay, Lf - fark - kc)); // a'da en çok bu kadar yakın
  const zHiz = (1 - .14 * hz * hz * (3 - 2 * hz)) * (nit ? .95 : 1), zH = z.kadraj ? Math.max(.6, Math.min(zHiz, sig(axF))) : Math.max(.72, zHiz);
  if (z.ax === null) { z.ax = axF; z.zm = zH; z.v0 = me.v; }
  if (d.durak) { z.sx = z.sy = 0; return; }                                                       // duraklamışken sahne olduğu yerde donar
  z.kesT = d.kesici ? z.kesT + dt : 0; if (!(dt > 0)) return;
  z.ax += (axF - z.ax) * (1 - Math.exp(-dt / .35)); z.zm += (zH - z.zm) * (1 - Math.exp(-dt / (zH < z.zm ? .25 : .6))); // uzaklaşma çabuk, yakınlaşma yavaş
  if (z.kadraj && kad0) z.zm = Math.max(.6, Math.min(z.zm, sig(z.ax)));                          // kadrajdayken gecikme yok: rakip hiç yarım kalmaz
  // gövde (yay): ivmeyle arkaya çöker, vites kesintisinde ve boğulunca burnu düşer, ışıkta gaz verirken titrer. Kamera ivmede arabanın önüne kaçar (en çok 1,6 m)
  z.ivme += ((me.v - z.v0) / dt - z.ivme) * Math.min(1, dt * 12); z.v0 = me.v;
  const hatta = !me.go && d.faz !== 'giris', eh = me.go ? .036 * Math.tanh(z.ivme / 6) * (1 - d.bog) - .025 * d.bog : hatta && d.gaz ? .006 * Math.sin(z.t * 40) * d.dev : 0;
  z.egimV += ((eh - z.egim) * 200 - z.egimV * 13) * dt; z.egim += z.egimV * dt;
  z.kacis += (1.6 * Math.tanh(z.ivme / 14) - z.kacis) * (1 - Math.exp(-dt / .22));
  // sarsıntı (tasarım pikseli): kalkışta 5, viteste 1,6, nitroda 4 (drgOlay kurar); nitro yanarken ve çok hızlıyken hafif titreme sürer
  z.sars = Math.max(0, z.sars - dt * 9); const sr = z.sars + (nit ? 1.6 : 0) + .7 * drgSik((me.v - 30) / 50, 0, 1); z.sx = (R() - .5) * sr; z.sy = (R() - .5) * sr; z.tit = R();
  // teker: ön teker yolda yuvarlanır; arka teker patinajda daha hızlı döner (saniyede en çok 30 radyan: jant kolları titremesin), patinaj bitince öne eşlenir
  const w = Math.min(me.v / .47, 30); z.spinO -= w * dt; z.spinA = d.kay > 0 ? z.spinA - (w + d.kay * 34) * dt : z.spinO; z.spinR -= Math.min(foe.v / .47, 30) * dt;
  // duman (dünya metresi): patinajda arka tekerden; boğulunca, ışıkta gaz verirken ve egzoz patlamasında egzozdan koyu puf. Sınır kaliteye göre 70 / 35 / 16
  const m = MODELS[d.car.m], D = z.duman, sinir = d.kalite >= 2 ? 70 : d.kalite ? 35 : 16, kuyruk = me.x - (frontX(m) - rearX(m)) * 2.1, arka = me.x - (frontX(m) - m.wheels[0]) * 2.1;
  const puf = p => { if (D.length < sinir) D.push(p); }, koyu = (vx, r, life) => puf({ x: kuyruk - .1, y: .42, vx, vy: .25 + R() * .35, r, life, hiz: 1.2, on: false, koyu: true });
  const kiv = p => { if (z.kiv.length < 40) z.kiv.push(p); }, kivEgz = c => kiv({ x: kuyruk, y: .42, vx: me.v - 6 - R() * 8, vy: (R() - .3) * 3, life: .35 + R() * .25, c });
  if (d.kay > .02) for (let n = Math.floor(70 * d.kay * dt + R()); n > 0; n--) puf({ x: arka - R() * .4, y: .08 + R() * .12, vx: -(1.5 + R() * 3.5) + me.v * .25, vy: .4 + R() * 1.2, r: .16 + R() * .22, life: 1, hiz: .55 + R() * .4, on: R() < .4, koyu: false });
  if (d.bog > 0 && R() < dt * 26 * d.bog) koyu(-1.4 - R() + me.v * .2, .12, .9);
  if (hatta && d.gaz && R() < dt * 14 * d.dev) koyu(-1.2 - R(), .1, .7);
  if (hatta && z.t - z.popT > .4 && ((z.gaz0 && !d.gaz && z.dev0 > .55) || (z.gaz0 && d.gaz && d.dev < z.dev0 - .01))) { z.popT = z.t; z.patla = .09; koyu(-1.6 - R(), .13, .8); for (let i = 0; i < 3; i++) kivEgz('#ffc76a'); } // egzoz patlaması: yüksek devirden gaz bırakılınca ya da kesiciye vurunca (en sık .4 sn'de bir)
  z.gaz0 = d.gaz; z.dev0 = d.dev; z.patla = Math.max(0, z.patla - dt);
  let j = 0; for (const p of D) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 1.6 * dt; p.r += dt * (p.koyu ? .5 : 1.3); p.life -= dt * p.hiz; if (p.life > 0) D[j++] = p; } D.length = j;
  // kıvılcım: nitro yanarken ve vites alevinde egzozdan (en çok 40)
  if ((nit && R() < dt * 40) || (z.alev > .1 && R() < dt * 90)) kivEgz(nit ? '#9fe8ff' : '#ffc76a');
  j = 0; for (const p of z.kiv) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= 9 * dt; if (p.y < 0) { p.y = 0; p.vy *= -.4; } p.life -= dt; if (p.life > 0) z.kiv[j++] = p; } z.kiv.length = j;
  z.hizFaz += (me.v * ppm * 1.4 + 300) * dt; if (nit) z.nitroT += dt;
}
// Dokunmatik düğmelerin durumu: sınıflar sadece değişince yazılır
function drgDugmeler(d) {
  const b = d.btn, me = d.me, koy = (el, ad, v) => { if (el && el['_' + ad] !== v) { el['_' + ad] = v; el.classList.toggle(ad, v); } };
  koy(b.gaz, 'on', !!d.gaz);
  koy(b.vites, 'yesil', d.lamba === 5); koy(b.vites, 'kirmizi', d.lamba === 6 && Math.floor(d.gz.t * 20) % 2 === 0);
  if (b.nitro) { koy(b.nitro, 'bos', me.nitroLeft <= 0); koy(b.nitro, 'kilit', !(d.faz === 'yaris' && me.g >= 1)); koy(b.nitro, 'yaniyor', me.nitroOn && me.nitroLeft > 0); }
  koy(b.cik, 'kur', d.faz !== 'bitis' && d.t - d.cikT < DRG.CIK);
  koy(d.el, 'drg-durak', !!d.durak);                                                              // duraklamışken düğme yüzleri de örtünün altında söner (drag.css)
}
// Kalite yöneticisi (d.kalite 2, 1, 0): son 30 karede HEM gerçek kare aralığının ortalaması 22 ms'den uzun HEM de çizim süresinin ortalaması 7 ms'den uzunsa
// kalite bir kademe düşer (yarış boyunca geri çıkmaz) ve pencere baştan başlar. Düşük güç kipindeki sabit 30 kare/sn, çizim ucuzken kaliteyi düşürmez.
// 100 ms'den uzun aralıklar sayılmaz; duraklamışken ölçülmez, devamdan ve düzen değişiminden sonra pencere baştan başlar. d.kaliteSabit yöneticiyi dondurur.
// ham: bu kare ile önceki arasındaki gerçek süre (ms, kırpılmamış). ciz: çizim işlevinin ölçülen süresi (ms).
function drgKaliteOlc(d, ham, ciz) {
  const q = d.kq, N = DRG.KALITE_N; if (d.kaliteSabit || d.kalite <= 0 || d.durak || !(ham > 0) || ham > DRG.KALITE_UZUN) return;
  if (q.atla > 0) { q.atla--; return; }                                                           // katmanların kurulduğu ilk kareler sayılmaz
  q.sa += ham - q.a[q.i]; q.sc += ciz - q.c[q.i]; q.a[q.i] = ham; q.c[q.i] = ciz; q.i = (q.i + 1) % N; if (q.n < N) q.n++;
  if (q.n === N && q.sa > DRG.KALITE_ARA * N && q.sc > DRG.KALITE_CIZ * N) { d.kalite--; drgKaliteSifir(d); }
}
function drgKaliteSifir(d) { const q = d.kq; q.a.fill(0); q.c.fill(0); q.i = q.n = q.sa = q.sc = 0; q.atla = 2; }

/* ====================== 5. BİTİŞ VE FİŞ ====================== */
function dragBitir() {
  const d = drg; if (!d) return; const foe = d.foe;
  if (!d.rSure && !d.birakti) { if (!foe.go) { foe.go = true; d.rTepki = d.rPlan; } let n = 0; while (foe.x < RACE_LEN && n++ < 40000) stepRival(foe, 1 / 240, d.rv.skill); d.rSure = foe.time - (foe.x - RACE_LEN) / foe.v; d.rToplam = d.rTepki + d.rSure; } // fiş için rakibi sona kadar yürüt
  d.fis = drgFisYap(d);
  d.dinle.forEach(([h, tip, fn, opt]) => h.removeEventListener(tip, fn, opt)); d.dinle.length = 0; d.el.remove();
  if (d.ses) try { d.ses.sus(); } catch (e) { /* zaten susmuş */ }
  S.drgSay = (S.drgSay || 0) + 1;
  drg = null;
  raceSonuc(d.car, d.idx, d.rv, !!d.win, d.sure, d.fis);
}
function drgFisYap(d) { // yarış fişi: JSON'a çevrilebilir sade nesne
  if (d.birakti) return { birakti: true, ipucu: 'Yarışı yarıda bıraktın.' };
  const r2 = n => Math.round(n * 100) / 100, r3 = n => Math.round(n * 1000) / 1000, bitti = d.sure > 0, f = {
    bitti, tepki: r3(d.tepki), erken: d.hatali, uyudu: !d.hatali && d.tepki >= DRG.UYKU, kalkis: d.kalkis, kalkisDev: r3(d.kalkDev), bant: [r3(d.bant.lo), r3(d.bant.hi)], kayip: r3(d.kayip),
    t100: r2(d.t100), sure: r3(d.sure), hiz: Math.round(d.hiz), toplam: r3(d.toplam), vites: d.vites.slice(), limitor: r2(d.limitor), gazsiz: r2(d.gazsiz), nitroM: Math.round(d.nitroM),
    ideal: r2(runStats(carRunner(d.car)).t), rakip: { ad: d.rv.name, tepki: r3(d.rTepki), sure: r3(d.rSure), toplam: r3(d.rToplam) }, fark: bitti ? r3(d.rToplam - d.toplam) : null, farkM: Math.round(d.farkM),
  };
  f.ipucu = drgIpucu(d, f); return f;
}
// Kaybedince tek cümle. Önce kaba hatalar (hiç kalkmadı, hiç vites atmadı); sonra en büyük tahmini kayıp; hepsi .15 sn'den küçükse araba yetmemiştir.
function drgIpucu(d, f) {
  if (f.uyudu) return 'Yeşil yandı ama kalkmadın. Araba, yeşilde VİTES\'e basınca kalkar.';
  if (!d.vites.length && d.limitor > 1) return 'Hiç vites atmadın. Lambalar yeşil olunca VİTES\'e bas.';
  const sari = drgSariNo(d.bant), v2 = n => n.toFixed(2).replace('.', ','), erkenV = d.vites.reduce((a, h) => a + (h === 'İ' ? .25 : h === 'E' ? .75 : 0), 0), gecV = d.vites.filter(h => h === 'G').length * .15 + d.limitor;
  const A = [
    [d.hatali ? .4 : d.tepki - .3, d.hatali ? 'Erken kalkıp 0,7 sn ceza yedin. Yeşili gör, sonra bas.' : `Yeşilde ${v2(d.tepki)} sn uyudun. Işık yanar yanmaz VİTES'e bas.`],
    [d.kay0 ? d.kayip : 0, `Kalkışta teker boşa döndü. İbre yeşil bandı geçmesin: GAZ'a ${sari} bas.`],
    [d.kay0 ? 0 : d.kayip, `Kalkışta motor boğuldu. İbre yeşil banda çıksın: GAZ'a ${sari} bas.`],
    [erkenV >= gecV ? erkenV + gecV : 0, 'Vitesi erken attın. Lambaların hepsi yeşil olunca bas.'],
    [gecV > erkenV ? erkenV + gecV : 0, 'Vitese geç kaldın, motor kesiciye vurdu. Lambalar yeşil olur olmaz bas.'],
    [d.gazsiz, 'Yolda gazı bıraktın. Çizgiye kadar GAZ basılı kalsın.'],
    [d.nitroM === 0 ? .25 : 0, 'NİTRO\'ya basmadın. 2. vitese geçer geçmez bas.'],
  ].sort((a, b) => b[0] - a[0])[0];
  return A[0] >= .15 ? A[1] : 'Temiz sürdün, araba yetmedi. Motoru ve lastiği güçlendir.';
}
// Sonuç penceresinin üstündeki yarış fişi. r: raceEnd olayının verisi ({ win, ... })
function dragFisHtml(fis, r) {
  if (!fis || fis.birakti) return '';
  const v2 = x => (+x || 0).toFixed(2).replace('.', ','), bitti = fis.sure > 0, rk = fis.rakip, win = r ? !!r.win : fis.fark >= 0, iyi = ' class="drg-iyi"';
  const kisa = String(rk.ad).split(' ').pop().toLocaleUpperCase('tr-TR').replace(/[&<>"]/g, '');
  const sat = (ad, a, b, top) => `<tr${top ? ' class="drg-top"' : ''}><td>${ad}</td><td${a !== null && a <= b ? iyi : ''}>${a === null ? (top ? 'bitmedi' : '-') : v2(a)}</td><td${a === null || b < a ? iyi : ''}>${v2(b)}</td></tr>`;
  const KALKIS = { super: 'Süper', iyi: 'İyi', hafifPatinaj: 'Hafif patinaj', patinaj: 'Patinaj', agir: 'Ağır', boguldu: 'Boğuldu' }, ROZET = { M: 'drg-nm', 'İ': 'drg-ni', G: 'drg-ng', E: 'drg-ne' };
  return `<div class="drg-fis"><div class="drg-fis-iki"><table><tr><th>YARIŞ FİŞİ</th><th>SEN</th><th>${kisa}</th></tr>`
    + sat(fis.erken ? 'Tepki (ceza)' : 'Tepki', fis.tepki, rk.tepki) + sat('400 metre', bitti ? fis.sure : null, rk.sure) + sat('Toplam', bitti ? fis.toplam : null, rk.toplam, 1) + '</table>'
    + `<div class="drg-fis-yan"><span>Kalkış</span><b>${KALKIS[fis.kalkis] || '-'}</b><span>0-100</span><b>${fis.t100 ? v2(fis.t100) + ' sn' : '-'}</b><span>Bitiş</span><b>${bitti ? Math.round(fis.hiz) + ' km/s' : '-'}</b>`
    + `<span>Vites</span><b>${fis.vites && fis.vites.length ? fis.vites.map(h => `<u class="${ROZET[h] || 'drg-ni'}">${h}</u>`).join('') : '-'}</b>${fis.nitroM >= 0 ? `<span>NİTRO</span><b>${fis.nitroM ? Math.round(fis.nitroM) + '. metre' : 'basmadın'}</b>` : ''}</div></div>`
    + `<div class="drg-fis-son">${bitti ? `Arabanın hakkı <b>${v2(fis.ideal)}</b>, ${fis.sure - fis.ideal >= 0 ? `sen <b class="drg-kotu">${v2(fis.sure - fis.ideal)} sn</b> geç kaldın` : `sen <b class="drg-iyi">${v2(fis.ideal - fis.sure)} sn</b> daha hızlı gittin`}. <b>${v2(Math.abs(fis.fark))} sn</b> (${Math.abs(fis.farkM)} m) ${win ? 'önde bitirdin' : 'geride kaldın'}.`
      : `Arabanın hakkı <b>${v2(fis.ideal)}</b>.${fis.farkM < 0 ? ` Rakip bitirdiğinde <b>${Math.abs(fis.farkM)} m</b> gerideydin.` : ''}`}</div></div>`;
}

/* ====================== 6. ÇİZİM ======================
   Buradaki her şey sadece okur: d (durum), d.dz (ölçüler, drgDuzen), d.gz (görsel sayaçlar, drgGorsel), d.katman (önbellekli resimler). Oyun mantığına hiçbir şey yazmaz.
   Sahne T2'den (model3d/cikti/drag/t2-sahne.js): gece, sanayinin ana caddesi, farklı hızda kayan katmanlar. Bütün katmanlar, bulanık kopyalar, ışık parlamaları,
   duman, far, vinyet ve kenar ışığı düzen başına bir kez kurulur (drgKatman, ilk karede); kare içinde gradyan, yeni tuval, gölge bulanıklığı ve süzgeç yoktur.
   Kalite (drg.kalite) 1: yansıma ve hız bulanıklığı yok, en çok 35 duman; 0: hız çizgisi, far ve lamba ışığı da yok, en çok 16 duman. */
const DRG_ATES = [['#ff4a1f', 1, 1], ['#ffb52e', .7, .65], ['#fff3b8', .42, .35]], DRG_NOSA = [['#2a6bff', 1, 1], ['#38e0ff', .72, .65], ['#eaffff', .45, .35]]; // alev katmanları: renk, boy, en
const DRG_AMPUL = ['#ff5a4a', '#ffd24a', '#5dff72', '#38c8ff', '#ff5fa8'];
const DRG_ISIK = ['255,150,60', '255,181,46', '93,255,114', '255,74,58', '56,224,255', '255,160,60', '255,50,40', '255,210,74', '255,122,58', '255,255,255', '255,90,74', '111,220,122', '159,232,255', '180,188,214', '255,198,41', '255,138,122']; // önceden çizilen parlama renkleri
// sanayi dükkânları: [tabela, genişlik, duvar, tabela rengi, yazı rengi, tip: 0 kepenk kapalı, 1 açık atölye, 2 çay ocağı, çatı: 0 yok, 1 güneş paneli, 2 çanak anten]
const DRG_DUKKAN = [['LASTİKÇİ', 190, '#3d4468', '#f58a1f', '#1d2440', 1, 1], ['OTO ELEKTRİK', 170, '#4a4563', '#2f7fd6', '#ffffff', 0, 0], ['EGZOZCU', 160, '#3a4a5e', '#e4432f', '#ffffff', 0, 2], ['ÇAY OCAĞI', 150, '#4d4853', '#1f9a8a', '#ffffff', 2, 0], ['KAPORTA BOYA', 210, '#3f4565', '#ffc629', '#1d2440', 0, 1], ['ROT BALANS', 180, '#48425e', '#6cb644', '#14182e', 1, 0], ['OTO YIKAMA', 190, '#394a60', '#38c8ff', '#0b1030', 0, 2], ['YEDEK PARÇA', 180, '#4a4658', '#8450b8', '#ffffff', 0, 1], ['TORNA TESVİYE', 170, '#434a66', '#e86a9e', '#14182e', 1, 0]];
const DRG_RGB = {}, drgRgb = c => DRG_RGB[c] || (DRG_RGB[c] = (c.length === 4 ? [1, 2, 3].map(i => parseInt(c[i] + c[i], 16)) : [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))).join()); // '#ffd24a' -> '255,210,74'
function drgRnd(t) { let a = t | 0; return () => { a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; } // görsel tohum
let DRG_KAT = null; // önbellekli sahne: düzen anahtarı aynı kaldıkça yarıştan yarışa kullanılır, düzen değişince yeniden kurulur
const DRG_PARK = [['murat', '#f4efe2', 250], ['vosvos', '#6cb644', 640], ['r12', '#9aa5b1', 1010], ['broadway', '#2c3f8f', 1420]]; // dükkân önlerinde park etmiş arabalar (model, renk, katmandaki yeri)
// park edenlerin fotoğrafları yüklendi mi: yüklenmeden kurulan katman bir sonraki yarışın başında yeniden kurulur (yoksa çizgi yedek resim oturumun sonuna kadar kalır)
const drgParkFoto = () => typeof photoOf !== 'function' || DRG_PARK.every(([m]) => !MODELS[m] || !MODELS[m].img || !!photoOf({ m }));
function drgYaz(g, t, x, y, px, c, hiza = 'center', kalin = 900) { g.font = `${kalin} ${px}px "Segoe UI", Arial`; g.textAlign = hiza; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.lineWidth = Math.max(3, px / 6); g.strokeStyle = '#0b0e1b'; g.strokeText(t, x, y); g.fillStyle = c; g.fillText(t, x, y); }
function drgKutu(g, x, y, w, h, r = 12) { g.fillStyle = 'rgba(11,14,27,.78)'; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }
function drgParla(g, K, renk, x, y, rx, ry, a) { const c = K.isik[renk]; if (!c || !(a > .004)) return; const a0 = g.globalAlpha; g.globalAlpha = a0 * Math.min(1, a); g.drawImage(c, x - rx, y - ry, 2 * rx, 2 * ry); g.globalAlpha = a0; } // önceden çizilmiş ışık (T2'nin isik'i)
function drgAlev(g, a, b, renk) { const f = k => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], nx = -(b[1] - a[1]) * .22, ny = (b[0] - a[0]) * .22; // a'dan b'ye üç katmanlı alev
  for (const [c, L, ww] of renk) { const p = f(L), m = f(L * .6); g.fillStyle = c; g.beginPath(); g.moveTo(a[0] + nx * ww, a[1] + ny * ww); g.quadraticCurveTo(m[0], m[1], p[0], p[1]); g.quadraticCurveTo(m[0], m[1], a[0] - nx * ww, a[1] - ny * ww); g.closePath(); g.fill(); } }
function drgJet(g, L, hw, renk, elmas) { // egzozdan geriye (-x) jet alevi: ağızda dar, üçte birde en kalın, ucu sivri. elmas: nitro alevindeki parlak düğümler
  for (const [c, Lk, wk] of renk) { const u = -L * Lk, w = hw * wk; g.fillStyle = c; g.beginPath(); g.moveTo(0, w * .45); g.quadraticCurveTo(u * .3, w * 1.5, u, 0); g.quadraticCurveTo(u * .3, -w * 1.5, 0, -w * .45); g.closePath(); g.fill(); }
  if (elmas) { g.fillStyle = '#ffffff'; [[.22, .5, .9], [.45, .38, .7], [.66, .26, .5]].forEach(([k, r, a]) => { g.globalAlpha = a; g.beginPath(); g.ellipse(-L * k, 0, hw * r * 1.4, hw * r, 0, 0, 7); g.fill(); }); g.globalAlpha = 1; } }
const drgTemiz = look => !look.neon && !look.glow && !look.jant && !MODELS[look.m].fx; // neon, 3D jant ve özel arabalar gradyan kurar: yansıma yok
function drgCiz(d) {
  const g = d.g, z = d.dz; if (!d.katman) d.katman = drgKatman(d);
  // kare tuvalin tamamını örten opak bir dolguyla başlar: tarayıcı önceki karenin bekleyen çizim komutlarını atabilir (üst üste çizim eniyilemesi)
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#12141b'; g.fillRect(0, 0, d.cv.width, d.cv.height);
  g.setTransform(z.dpr, 0, 0, z.dpr, 0, 0);
  drgSahneCiz(d, g, z, d.katman); drgHudCiz(d, g, z, d.katman);
}
// Önbellekli katmanlar (T2'nin katmanları): tasarım pikselinde çizilir, q çözünürlükte saklanır. Her parlama, gradyan ve tuval burada, karenin dışında kurulur.
// İki parça: dünya katmanları (tasarım biriminde çizilir, ekranda s ile ölçeklenir; sadece q'ya bağlı, kurulması pahalı: ~0,5-0,9 sn) ve ekran parçaları
// (gök, vinyet, kadran gövdesi: W, H, dpr, s'ye bağlı, ucuz). Düzen değişince sadece ekran parçaları yeniden kurulur. Dünya katmanları yarışın başında q değiştiyse
// ya da park edenlerin fotoğrafları sonradan yüklendiyse kurulur; yarışın ortasında (telefon döndü, Safari çubuğu oynadı) eskileri yeni s ile ölçeklenip kullanılır,
// sadece çok bulanık kalacaklarsa (yeni q eskisinin 4/3'ünden büyükse) kurulur. Böylece yarışın ortasında yarım saniyelik donma olmaz.
function drgKatman(d) {
  const z = d.dz, ilk = !d.katmanVar; d.katmanVar = true; let K = DRG_KAT;
  if (!K || (ilk ? K.q !== z.q || (!K.foto && drgParkFoto()) : K.q < z.q * .75)) K = drgDunya(z.q);
  if (K.ekran !== z.anahtar) drgEkranKat(K, z);
  return DRG_KAT = K;
}
const drgTuval = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
function drgIsikCiz(k, x, y, rx, ry, renk, a) { k.save(); k.translate(x, y); k.scale(rx, ry); const f = k.createRadialGradient(0, 0, 0, 0, 0, 1); f.addColorStop(0, `rgba(${renk},${a})`); f.addColorStop(.45, `rgba(${renk},${a * .42})`); f.addColorStop(1, `rgba(${renk},0)`); k.fillStyle = f; k.fillRect(-1, -1, 2, 2); k.restore(); }
function drgEkranKat(K, z) { // ekran ölçüsündeki parçalar: gök, vinyet, kadran gövdesi
  const { W, H, dpr, s, Yh, R, RB } = z, yeni = drgTuval, isik = drgIsikCiz; let tohum = 5; const rs = () => { tohum = (tohum * 16807) % 2147483647; return (tohum - 1) / 2147483646; };
  K.ekran = z.anahtar;
  /* 1. gök: ekran ölçüsünde, kaymaz. Yıldızlar, hilal */
  { const gh = Math.min(H, Yh + 40 * s), c = K.gok = yeni(W * dpr, gh * dpr), k = c.getContext('2d'); k.scale(dpr, dpr);
    const f = k.createLinearGradient(0, 0, 0, Yh); [[0, '#060919'], [.3, '#0e1640'], [.62, '#2b2a66'], [.86, '#643c78'], [1, '#a0566f']].forEach(([u, r]) => f.addColorStop(u, r)); k.fillStyle = f; k.fillRect(0, 0, W, gh);
    for (let i = 0; i < 90; i++) { k.fillStyle = `rgba(255,255,255,${(.25 + rs() * .6).toFixed(2)})`; const r = (.5 + rs() * .8) * Math.max(1, s * .8); k.fillRect(rs() * W, rs() * Yh * .6, r, r); }
    const mx = W * .86, my = Math.max(64 * s, Yh * .3), mr = 13 * s; isik(k, mx, my, mr * 4.2, mr * 4.2, '255,240,200', .2); k.fillStyle = '#fff1c4'; k.beginPath(); k.arc(mx, my, mr, 0, 7); k.fill(); k.fillStyle = '#1a2150'; k.beginPath(); k.arc(mx + mr * .42, my - mr * .16, mr * .86, 0, 7); k.fill(); }
  { const c = K.vinyet = yeni(W / 4, H / 4), k = c.getContext('2d'), f = k.createRadialGradient(c.width / 2, c.height * .55, Math.min(c.width, c.height) * .42, c.width / 2, c.height * .55, Math.max(c.width, c.height) * .78); f.addColorStop(0, 'rgba(6,8,20,0)'); f.addColorStop(1, 'rgba(6,8,20,.62)'); k.fillStyle = f; k.fillRect(0, 0, c.width, c.height); }
  // kadran gövdesi (ekran çözünürlüğünde): koyu disk, metal çerçeve, çentikler, 0-8 rakamları (1,0 kesici çizgisi). Kare içinde bantlar, lambalar, ibre ve yazılar çizilir
  { const kr = Math.ceil(RB + 2 * s), c = K.kadran = yeni(2 * kr * dpr, 2 * kr * dpr), k = c.getContext('2d'), A = u => Math.PI * (5 / 6 + 4 / 3 * u / 1.05); K.kadranR = kr; k.scale(dpr, dpr); k.translate(kr, kr);
    let f = k.createRadialGradient(0, -R * .35, R * .1, 0, 0, RB); f.addColorStop(0, 'rgba(32,38,74,.95)'); f.addColorStop(1, 'rgba(9,11,24,.93)'); k.fillStyle = f; k.beginPath(); k.arc(0, 0, RB, 0, 7); k.fill();
    f = k.createLinearGradient(0, -RB, 0, RB); f.addColorStop(0, '#7d88b0'); f.addColorStop(.45, '#323a5e'); f.addColorStop(1, '#121628'); k.strokeStyle = f; k.lineWidth = 2.4 * s; k.beginPath(); k.arc(0, 0, RB - 1.2 * s, 0, 7); k.stroke();
    k.strokeStyle = 'rgba(255,255,255,.08)'; k.lineWidth = 1 * s; k.beginPath(); k.arc(0, 0, R + .5 * s, 0, 7); k.stroke(); k.lineCap = 'round';
    for (let i = 0; i <= 16; i++) { const a = A(i / 16), r1 = R - 11 * s, r2 = R - (i % 2 ? 14 : 17.5) * s; k.strokeStyle = i % 2 ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.72)'; k.lineWidth = (i % 2 ? 1.1 : 1.6) * s; k.beginPath(); k.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); k.lineTo(Math.cos(a) * r2, Math.sin(a) * r2); k.stroke(); }
    k.fillStyle = '#a3abcb'; k.font = `800 ${9.5 * s}px "Segoe UI", Arial`; k.textAlign = 'center'; k.textBaseline = 'middle'; for (let i = 0; i <= 8; i++) { const a = A(i / 8); k.fillText(String(i), Math.cos(a) * (R - 25 * s), Math.sin(a) * (R - 25 * s)); } }
}
function drgDunya(q) { // dünya katmanları: tasarım pikselinde çizilir, q çözünürlükte saklanır
  const K = { q, isik: {}, foto: drgParkFoto(), ekran: null };
  let tohum = 11; const rs = () => { tohum = (tohum * 16807) % 2147483647; return (tohum - 1) / 2147483646; };
  const yeni = drgTuval, isik = drgIsikCiz;
  const kat = (dw, dh, fn, k2 = 1) => { const c = yeni(dw * q * k2, dh * q * k2), k = c.getContext('2d'); k.scale(c.width / dw, c.height / dh); fn(k, dw, dh); c.dw = dw; c.dh = dh; return c; };
  const bulanik = (src, yay, n = 16) => { const c = yeni(src.width, src.height), k = c.getContext('2d'), ad = yay * src.width / src.dw / n; for (let i = 0; i < n; i++) { k.globalAlpha = 1 / (i + 1); const dx = (i - n / 2) * ad; k.drawImage(src, dx, 0); k.drawImage(src, dx - src.width, 0); k.drawImage(src, dx + src.width, 0); } c.dw = src.dw; c.dh = src.dh; return c; }; // hız bulanıklığı: yatay sürülmüş kopya
  const dikey = (stops, w = 4, h = 64) => { const c = yeni(w, h), k = c.getContext('2d'), f = k.createLinearGradient(0, 0, w > h ? w : 0, w > h ? 0 : h); stops.forEach(([u, r]) => f.addColorStop(u, r)); k.fillStyle = f; k.fillRect(0, 0, w, h); return c; };
  DRG_ISIK.forEach(renk => { const c = yeni(64, 64); isik(c.getContext('2d'), 32, 32, 32, 32, renk, 1); K.isik[renk] = c; }); // birim parlama: çizerken boyu ve saydamlığı verilir
  /* 2. ufuk: şehir silüeti, cami, verici kulesi (çarpan .08) */
  K.ufuk = kat(1200, 150, (k, W, H) => {
    k.fillStyle = '#2a2560'; k.beginPath(); k.moveTo(0, H); for (let x = 0; x <= W; x += 15) k.lineTo(x, H - 34 - 16 * Math.sin(x / W * Math.PI * 4) - 8 * Math.sin(x / W * Math.PI * 10 + 1)); k.lineTo(W, H); k.fill();
    for (let i = 0; i < 46; i++) { k.fillStyle = `rgba(255,214,150,${(.3 + rs() * .5).toFixed(2)})`; const x = rs() * W; k.fillRect(x, H - 24 - rs() * 20 - 12 * Math.sin(x / W * Math.PI * 4), 1.3, 1.3); }
    let x = 6; while (x < W - 40) { const bw = 24 + rs() * 34, bh = 40 + rs() * 66; if (rs() < .8 && !(x > 470 && x < 640)) { k.fillStyle = rs() < .5 ? '#1c1c4e' : '#211f56'; k.fillRect(x, H - bh, bw, bh); k.fillStyle = '#17173f'; k.fillRect(x + bw * .3, H - bh - 5, bw * .25, 5);
        for (let a = 4; a < bw - 5; a += 7) for (let b = 7; b < bh - 8; b += 9) if (rs() < .17) { k.fillStyle = rs() < .8 ? 'rgba(255,214,122,.7)' : 'rgba(150,220,255,.65)'; k.fillRect(x + a, H - bh + b, 3, 4); } } x += bw + 3 + rs() * 12; }
    const cx = 555; k.fillStyle = '#1a1a4a'; k.fillRect(cx - 34, H - 44, 68, 44); k.beginPath(); k.arc(cx, H - 44, 27, Math.PI, 0); k.fill(); k.fillRect(cx - 1, H - 80, 2, 10); // cami: kubbe, iki minare, şerefelerde yeşil ışık
    [-46, 46].forEach(e => { k.fillStyle = '#1a1a4a'; k.fillRect(cx + e - 2.5, H - 112, 5, 112); k.beginPath(); k.moveTo(cx + e - 3.5, H - 112); k.lineTo(cx + e, H - 132); k.lineTo(cx + e + 3.5, H - 112); k.fill(); k.fillRect(cx + e - 4.5, H - 84, 9, 3); k.fillStyle = '#5dffa0'; k.fillRect(cx + e - 4.5, H - 86, 9, 1.6); isik(k, cx + e, H - 85, 12, 8, '93,255,160', .5); });
    k.strokeStyle = '#1c1c4e'; k.lineWidth = 2; k.beginPath(); k.moveTo(980, H); k.lineTo(986, H - 138); k.lineTo(992, H); k.stroke(); k.fillStyle = '#ff5a4a'; k.fillRect(984.5, H - 141, 3, 3); isik(k, 986, H - 140, 9, 9, '255,90,74', .6); });
  /* 3. arka sıra: kavaklar, testere çatılı fabrika, baca, su deposu, reklam panosu, elektrik telleri (çarpan .35) */
  K.arka = kat(1100, 124, (k, W, H) => { const c1 = '#161a44', c2 = '#11143a';
    k.fillStyle = c2; for (let i = 0; i < 16; i++) { const x = (i * 71 + 30 + rs() * 30) % W, hh = 60 + rs() * 44; k.beginPath(); k.ellipse(x, H - hh / 2 - 6, 6 + rs() * 3, hh / 2, 0, 0, 7); k.fill(); k.fillRect(x - 1, H - 10, 2, 10); }
    k.fillStyle = c1; k.fillRect(70, H - 84, 270, 84); k.beginPath(); for (let i = 0; i < 6; i++) { const x = 70 + i * 45; k.moveTo(x, H - 84); k.lineTo(x + 45, H - 84); k.lineTo(x + 45, H - 106); k.closePath(); } k.fill();
    k.fillStyle = 'rgba(255,214,122,.55)'; for (let i = 0; i < 9; i++) if (i % 3 !== 1) k.fillRect(84 + i * 28, H - 76, 14, 7);
    k.fillStyle = c1; k.fillRect(372, H - 120, 11, 120); k.fillStyle = '#ff5a4a'; k.fillRect(376, H - 123, 3, 3);
    k.fillStyle = c1; k.fillRect(470, H - 78, 180, 78); k.fillRect(520, H - 96, 70, 18); k.fillStyle = 'rgba(255,214,122,.5)'; k.fillRect(484, H - 70, 10, 6); k.fillRect(600, H - 70, 10, 6); k.fillRect(540, H - 90, 8, 5);
    k.fillStyle = c1; k.beginPath(); k.ellipse(720, H - 104, 24, 12, 0, 0, 7); k.fill(); k.fillRect(700, H - 104, 3, 104); k.fillRect(737, H - 104, 3, 104); k.fillRect(718, H - 104, 3, 104);
    k.strokeStyle = 'rgba(170,180,230,.3)'; k.lineWidth = .8; k.fillStyle = c2; for (let x = 20; x < W; x += 220) { k.fillRect(x - 1.5, H - 112, 3, 112); k.fillRect(x - 12, H - 108, 24, 2.5); k.beginPath(); k.moveTo(x - 10, H - 107); k.quadraticCurveTo(x + 100, H - 92, x + 210, H - 107); k.moveTo(x + 10, H - 107); k.quadraticCurveTo(x + 120, H - 94, x + 230, H - 107); k.stroke(); } });
  // reklam panosu: fabrika sırasıyla aynı yerde ve hızda (katmanın x 808'inden), ayrı küçük katman; telefonda üst şeridin altına girecekse çizilmez (drgSahneCiz). Elektrik direği arkasında kalır
  K.pano = kat(200, 150, (k, W, H) => { k.fillStyle = '#11143a'; k.fillRect(58, H - 80, 4, 80); k.fillRect(138, H - 80, 4, 80); isik(k, 100, H - 100, 100, 46, '255,198,41', .16);
    k.fillStyle = '#ffc629'; k.fillRect(38, H - 122, 124, 42); k.fillStyle = '#14182e'; k.fillRect(41, H - 119, 118, 36); k.fillStyle = '#ffc629'; k.font = '900 13px "Segoe UI", Arial'; k.textAlign = 'center'; k.fillText('USTA HARİTALAR', 100, H - 103); k.font = '700 8px "Segoe UI", Arial'; k.fillStyle = '#fff'; k.fillText('Reklam ver, müşteri gelsin', 100, H - 91); });
  /* 4. sanayi dükkânları ve kaldırıma park etmiş arabalar (oyunun kendi arabaları, gece tonunda), çarpan .82; hızda bindirilen bulanık kopya */
  const parkli = (k, look, x, y, px) => { const t = yeni(px * 2.6 * q, px * 1.5 * q), a = t.getContext('2d'); a.scale(q, q); a.translate(px * 1.3, px * 1.42); a.scale(px, -px); try { drawCarSide(a, look, 0); } catch (e) { return; } a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'source-atop'; a.fillStyle = 'rgba(16,20,52,.5)'; a.fillRect(0, 0, t.width, t.height); k.fillStyle = 'rgba(0,0,0,.4)'; k.beginPath(); k.ellipse(x, y, px * 1.15, 3, 0, 0, 7); k.fill(); k.drawImage(t, x - px * 1.3, y - px * 1.42, px * 2.6, px * 1.5); };
  K.dukkan = kat(1680, 132, (k, W, H) => {
    let x = 4; DRG_DUKKAN.forEach(([ad, dw, renk, tb, ty, tip, cati], i) => {
      const hh = 86 + rs() * 18, y0 = H - hh;
      k.fillStyle = renk; k.fillRect(x, y0, dw, hh); const f = k.createLinearGradient(0, y0, 0, H); f.addColorStop(0, 'rgba(8,10,30,.42)'); f.addColorStop(.6, 'rgba(8,10,30,.08)'); f.addColorStop(1, 'rgba(255,190,120,.12)'); k.fillStyle = f; k.fillRect(x, y0, dw, hh);
      k.fillStyle = shade(renk, .62); k.fillRect(x - 2, y0 - 5, dw + 4, 7); k.fillStyle = shade(renk, .8); k.fillRect(x, H - 7, dw, 7);
      if (cati === 1) { k.fillStyle = '#20264a'; k.beginPath(); k.ellipse(x + dw * .7, y0 - 16, 13, 5.5, 0, 0, 7); k.fill(); k.fillRect(x + dw * .7 - 12, y0 - 11, 2, 7); k.fillRect(x + dw * .7 + 10, y0 - 11, 2, 7); k.fillStyle = '#2c3566'; k.beginPath(); k.moveTo(x + dw * .7 - 22, y0 - 5); k.lineTo(x + dw * .7 + 2, y0 - 14); k.lineTo(x + dw * .7 + 6, y0 - 11); k.lineTo(x + dw * .7 - 16, y0 - 5); k.fill(); }
      if (cati === 2) { k.strokeStyle = '#20264a'; k.lineWidth = 2; k.beginPath(); k.arc(x + dw * .3, y0 - 13, 8, .5, 3.3); k.stroke(); k.fillStyle = '#20264a'; k.fillRect(x + dw * .3 - 1, y0 - 12, 2, 8); }
      const kw = dw * .56, kx = x + 14, kh = 50, ky = H - kh - 2;
      if (tip) { const a = k.createLinearGradient(0, ky, 0, H); a.addColorStop(0, tip === 2 ? '#ffe9a8' : '#ffd98a'); a.addColorStop(1, tip === 2 ? '#e8a04a' : '#c97a2e'); k.fillStyle = a; k.fillRect(kx, ky, kw, kh); k.fillStyle = 'rgba(40,24,20,.55)';
        if (tip === 1) { k.fillRect(kx + 8, ky + 8, kw * .3, 3); k.fillRect(kx + 8, ky + 18, kw * .3, 3); k.fillRect(kx + kw * .5, ky + 22, kw * .4, 4); k.fillRect(kx + kw * .58, ky + 26, 3, kh - 26); k.fillRect(kx + kw * .8, ky + 26, 3, kh - 26); }
        else [.25, .5, .78].forEach(u => { const px = kx + kw * u; k.beginPath(); k.arc(px, ky + 25, 4.5, 0, 7); k.fill(); k.fillRect(px - 5, ky + 29, 10, 21); });
        k.fillStyle = shade(renk, .5); k.fillRect(kx, ky, kw, 7); isik(k, kx + kw / 2, H - 2, kw * .8, 12, '255,200,120', .35); }
      else { k.fillStyle = '#272c48'; k.fillRect(kx, ky, kw, kh); k.fillStyle = 'rgba(255,255,255,.055)'; for (let b = ky + 2; b < H - 3; b += 4) k.fillRect(kx, b, kw, 1); k.fillStyle = '#1b1f38'; k.fillRect(kx + kw / 2 - 3, H - 9, 6, 5);
        if (i % 2) { k.strokeStyle = 'rgba(255,95,168,.5)'; k.lineWidth = 2; k.lineCap = 'round'; k.beginPath(); k.moveTo(kx + 12, ky + 30); k.bezierCurveTo(kx + 22, ky + 8, kx + 30, ky + 42, kx + 42, ky + 18); k.bezierCurveTo(kx + 50, ky + 8, kx + 56, ky + 36, kx + 66, ky + 22); k.stroke(); } }
      const tw = dw - 22, tx = x + 11, tyy = y0 + 9; isik(k, tx + tw / 2, tyy + 9, tw * .75, 30, drgRgb(tb), .3); // tabela, ışığı duvara vurur
      k.fillStyle = shade(tb, .55); k.beginPath(); k.roundRect(tx - 1.5, tyy - 1.5, tw + 3, 21, 4); k.fill(); k.fillStyle = tb; k.beginPath(); k.roundRect(tx, tyy, tw, 18, 3); k.fill();
      k.fillStyle = ty; k.font = '900 12px "Segoe UI", Arial'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(ad, tx + tw / 2, tyy + 9.5);
      const px = kx + kw + 12; if (dw - (px - x) > 34) { k.fillStyle = tip ? '#ffd98a' : '#1d2342'; k.fillRect(px, ky + 4, 26, 20); k.fillStyle = shade(renk, .6); k.fillRect(px + 12, ky + 4, 2, 20); k.fillRect(px, ky + 13, 26, 2); k.fillStyle = '#8e95ad'; k.fillRect(px + 4, ky - 12, 18, 10); k.fillStyle = '#5a6078'; k.fillRect(px + 6, ky - 10, 14, 6); } // pencere, klima
      if (i % 3 === 0) { k.fillStyle = '#14161f'; for (let t = 0; t < 4; t++) { k.beginPath(); k.ellipse(x + dw - 16, H - 5 - t * 6, 11, 4.2, 0, 0, 7); k.fill(); } k.fillStyle = '#2a2d3b'; for (let t = 0; t < 4; t++) { k.beginPath(); k.ellipse(x + dw - 16, H - 6 - t * 6, 5, 1.6, 0, 0, 7); k.fill(); } } // lastik yığını
      if (i % 3 === 1) { k.fillStyle = '#2f6fb8'; k.fillRect(x + dw - 24, H - 22, 14, 22); k.fillStyle = '#1d4a86'; k.fillRect(x + dw - 24, H - 15, 14, 2); k.fillRect(x + dw - 24, H - 8, 14, 2); } // varil
      x += dw + 8; });
    DRG_PARK.forEach(([m, c, px]) => { if (MODELS[m]) parkli(k, { m, c, rim: 0 }, px, H - 1, 50); }); });
  K.dukkanB = bulanik(K.dukkan, 70);
  /* 5. yol karosu, 28 m (çarpan 1), altında omuz. Satırlar: 0-9 bordür, 38 uzak teker çizgisi, 76 şerit çizgisi, 136 yakın teker çizgisi, 155 kenar çizgisi, 158-228 omuz */
  K.yol = kat(28 * 50, 228, (k, W, H) => { const YH = 158;
    const f = k.createLinearGradient(0, 9, 0, YH); f.addColorStop(0, '#252834'); f.addColorStop(1, '#363b49'); k.fillStyle = f; k.fillRect(0, 0, W, YH);
    for (let i = 0; i < 5200; i++) { k.fillStyle = `rgba(${rs() < .5 ? '255,255,255' : '0,0,0'},${(rs() * .07).toFixed(3)})`; k.fillRect(rs() * W, 9 + rs() * (YH - 9), 1.3, 1.3); }
    [[130, 44, 210, 28], [560, 100, 150, 30], [930, 16, 120, 40], [1180, 96, 170, 36]].forEach(([x, y, a, b], i) => { k.fillStyle = i % 2 ? 'rgba(0,0,0,.13)' : 'rgba(255,255,255,.035)'; k.fillRect(x, y, a, b); k.strokeStyle = 'rgba(0,0,0,.2)'; k.lineWidth = 1; k.strokeRect(x, y, a, b); }); // yamalar
    k.strokeStyle = 'rgba(0,0,0,.3)'; k.lineWidth = 1; k.beginPath(); k.moveTo(420, 20); k.lineTo(450, 44); k.lineTo(440, 70); k.lineTo(476, 96); k.moveTo(1060, 80); k.lineTo(1090, 92); k.lineTo(1130, 86); k.stroke(); // çatlaklar
    [[340, 58, 30], [820, 118, 38], [1290, 50, 24]].forEach(([x, y, r]) => { k.fillStyle = 'rgba(8,8,14,.22)'; k.beginPath(); k.ellipse(x, y, r, r * .22, 0, 0, 7); k.fill(); }); // yağ lekeleri
    [22, 35, 112, 133].forEach(y => { k.fillStyle = 'rgba(8,8,12,.15)'; k.fillRect(0, y, W, 5); }); // her şeritte iki koyu lastik bandı
    k.globalCompositeOperation = 'lighter'; isik(k, W / 2, 30, 340, 70, '255,180,100', .24); isik(k, W / 2, 16, 120, 22, '255,200,130', .2); k.globalCompositeOperation = 'source-over'; // sokak lambasının yere vuran ışığı (lamba karonun ortasında)
    k.fillStyle = 'rgba(10,12,24,.5)'; k.beginPath(); k.ellipse(W / 2 + 150, 19, 46, 5, 0, 0, 7); k.fill(); k.fillStyle = 'rgba(255,200,130,.3)'; k.beginPath(); k.ellipse(W / 2 + 140, 19, 12, 3, 0, 0, 7); k.fill(); // su birikintisi
    k.fillStyle = '#1c1e27'; k.beginPath(); k.ellipse(1000, 90, 15, 5, 0, 0, 7); k.fill(); k.strokeStyle = 'rgba(255,255,255,.1)'; k.stroke(); k.fillStyle = '#15161d'; k.fillRect(250, 11, 26, 5); // rögar kapağı, mazgal
    for (let x = 0; x < W; x += 50) { k.fillStyle = (x / 50) % 2 ? '#191b24' : '#b98d17'; k.fillRect(x, 0, 50, 9); } k.fillStyle = 'rgba(255,255,255,.16)'; k.fillRect(0, 0, W, 1.5); k.fillStyle = 'rgba(0,0,0,.4)'; k.fillRect(0, 9, W, 2.5); // sarı siyah bordür
    const o = k.createLinearGradient(0, YH, 0, H); o.addColorStop(0, '#262935'); o.addColorStop(1, '#12141b'); k.fillStyle = o; k.fillRect(0, YH, W, H - YH); // omuz
    k.fillStyle = 'rgba(232,226,208,.5)'; k.fillRect(0, YH - 3, W, 3); for (let i = 0; i < 40; i++) { k.fillStyle = '#363b49'; k.fillRect(rs() * W, YH - 3, 6 + rs() * 22, 3); } }); // yıpranmış kenar çizgisi
  K.yolB = bulanik(K.yol, 110);
  // kalkış bölgesi: yılların lastik izi ve elle çekilmiş çizgi (çizgi x = 200'de, yarım çözünürlük); bitiş bandı
  K.kalkisIz = kat(1500, 149, (k, W, H) => { const x0 = 200; [[12, 7], [25, 7], [102, 8], [123, 8]].forEach(([y, kal]) => { const f = k.createLinearGradient(x0 - 60, 0, W, 0); f.addColorStop(0, 'rgba(6,6,9,0)'); f.addColorStop(.05, 'rgba(6,6,9,.6)'); f.addColorStop(.5, 'rgba(6,6,9,.3)'); f.addColorStop(1, 'rgba(6,6,9,0)'); k.fillStyle = f; k.fillRect(x0 - 60, y - 1, W, kal); });
    k.fillStyle = 'rgba(240,236,224,.6)'; k.fillRect(x0 - 5, 2, 10, H - 4); for (let i = 0; i < 40; i++) { k.fillStyle = 'rgba(44,48,60,.7)'; k.fillRect(x0 - 5 + rs() * 9, 2 + rs() * H, 1 + rs() * 2.5, 1 + rs() * 4); } }, .5);
  K.bitisBant = kat(60, 149, (k, W, H) => { const a = 12, b = H / 20; for (let i = 0; i < 5; i++) for (let j = 0; j < 20; j++) { k.fillStyle = (i + j) % 2 ? 'rgba(236,231,218,.82)' : 'rgba(18,20,27,.7)'; k.fillRect(i * a, j * b, a, b + .3); } k.fillStyle = 'rgba(44,48,60,.5)'; for (let i = 0; i < 40; i++) k.fillRect(rs() * W, rs() * H, 3 + rs() * 6, 1 + rs() * 3); });
  /* 6. lamba direği ve ışık konisi, seyirci, duman topları, far ışığı, vinyet, nitro kenar ışığı, bitiş bandı, kadran gövdesi */
  K.direk = kat(70, 176, k => { k.fillStyle = '#2b3048'; k.fillRect(32, 20, 5, 156); k.fillStyle = 'rgba(255,200,140,.25)'; k.fillRect(32, 20, 1.5, 156); k.fillStyle = '#20243a'; k.fillRect(29, 162, 11, 14); k.strokeStyle = '#2b3048'; k.lineWidth = 4; k.lineCap = 'round'; k.beginPath(); k.moveTo(34.5, 22); k.quadraticCurveTo(36, 8, 54, 9); k.stroke(); k.fillStyle = '#3a4060'; k.beginPath(); k.roundRect(46, 5, 22, 7, 3); k.fill(); k.fillStyle = '#ffe9b0'; k.beginPath(); k.roundRect(49, 10, 16, 3.5, 1.5); k.fill(); });
  K.direkIsik = kat(260, 240, (k, W, H) => { isik(k, 130, 62, 120, 60, '255,190,110', .5); isik(k, 130, 60, 26, 20, '255,236,190', .9); const f = k.createLinearGradient(0, 64, 0, H); f.addColorStop(0, 'rgba(255,196,120,.2)'); f.addColorStop(1, 'rgba(255,196,120,0)'); k.fillStyle = f; k.beginPath(); k.moveTo(118, 64); k.lineTo(142, 64); k.lineTo(240, H); k.lineTo(20, H); k.fill(); }); // hale tuvalin içinde kalsın diye üstte 40 birim pay (yoksa gökte düz bir kenar görünür)
  const insan = (k, x, y, boy, renk, kol) => { k.fillStyle = renk; k.beginPath(); k.arc(x, y - boy + 4, 4, 0, 7); k.fill(); k.beginPath(); k.roundRect(x - 4.5, y - boy + 8, 9, boy * .48, 3); k.fill(); k.fillRect(x - 4, y - boy * .46, 3.4, boy * .46); k.fillRect(x + .6, y - boy * .46, 3.4, boy * .46); if (kol) { k.save(); k.translate(x + 3, y - boy + 11); k.rotate(-2.2 * kol); k.fillRect(0, -1.5, 13, 3); k.restore(); } };
  K.seyirci = kat(700, 50, (k, W, H) => { for (let i = 0; i < 30; i++) { const x = 12 + i * 23 + rs() * 9, boy = 34 + rs() * 9; if (rs() < .15) continue; insan(k, x, H, boy, ['#1a2044', '#222a52', '#2a2444', '#1d2a4a'][i % 4], rs() < .3 ? (rs() < .5 ? 1 : -.25) : 0); if (rs() < .22) { k.fillStyle = '#dff2ff'; k.fillRect(x + 5, H - boy + 9, 2.5, 4); isik(k, x + 6, H - boy + 11, 9, 9, '200,235,255', .5); } } });
  const pufYap = renk => { const c = yeni(96, 96), k = c.getContext('2d'); [[48, 50, 40, .5], [34, 40, 26, .4], [62, 42, 24, .4], [44, 62, 24, .35], [60, 60, 22, .3]].forEach(([x, y, r, a]) => { const f = k.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(${renk},${a})`); f.addColorStop(.6, `rgba(${renk},${a * .5})`); f.addColorStop(1, `rgba(${renk},0)`); k.fillStyle = f; k.fillRect(0, 0, 96, 96); }); return c; };
  K.puf = pufYap('255,255,255'); K.pufK = pufYap('92,96,110');                                        // lastik dumanı (beyaz), egzoz pufu (kurşuni: koyu asfaltta da seçilsin)
  K.far = kat(470, 70, (k, W, H) => { const f = k.createLinearGradient(0, 0, W, 0); f.addColorStop(0, 'rgba(255,244,200,.22)'); f.addColorStop(.35, 'rgba(255,244,200,.08)'); f.addColorStop(1, 'rgba(255,244,200,0)'); k.fillStyle = f; k.beginPath(); k.moveTo(0, 21); k.lineTo(W, 6); k.lineTo(W, H - 6); k.lineTo(0, 29); k.fill(); isik(k, 230, H - 9, 230, 9, '255,240,190', .3); isik(k, 4, 25, 18, 13, '255,250,220', .9); });
  K.kenar = dikey([[0, 'rgba(56,224,255,.26)'], [.16, 'rgba(56,224,255,0)'], [.84, 'rgba(56,224,255,0)'], [1, 'rgba(56,224,255,.26)']], 256, 4); // nitro: ekranın iki kenarı camgöbeği
  K.bant = dikey([[0, 'rgba(6,8,20,0)'], [.3, 'rgba(6,8,20,.66)'], [.7, 'rgba(6,8,20,.66)'], [1, 'rgba(6,8,20,0)']]);  // bitiş yazısının arkasındaki koyu bant
  { const c = K.plaka = yeni(256, 64), k = c.getContext('2d'); let f = k.createLinearGradient(0, 0, 0, 64); // yazı yerindeki sözün arkasında yumuşak kenarlı koyu plaka (tabelalar seçilmesin): dikeyde ve yanlarda solar
    [[0, 'rgba(8,10,24,0)'], [.18, 'rgba(8,10,24,.7)'], [.32, 'rgba(8,10,24,.93)'], [.68, 'rgba(8,10,24,.93)'], [.82, 'rgba(8,10,24,.7)'], [1, 'rgba(8,10,24,0)']].forEach(([u, r]) => f.addColorStop(u, r)); k.fillStyle = f; k.fillRect(0, 0, 256, 64);
    f = k.createLinearGradient(0, 0, 256, 0); [[0, 'rgba(0,0,0,0)'], [.16, '#000'], [.84, '#000'], [1, 'rgba(0,0,0,0)']].forEach(([u, r]) => f.addColorStop(u, r)); k.globalCompositeOperation = 'destination-in'; k.fillStyle = f; k.fillRect(0, 0, 256, 64); }
  return K;
}
// Araba: burun dünyadaki x'te, tekerler yerY çizgisinde. Gövde arka tekerin yere değdiği yerden eğilir (egim > 0 burun yukarı); ıslak asfaltta soluk yansıma;
// arka teker patinajda kendi hızında döner (arka teker çevresi ikinci kez, kendi açısıyla çizilir)
function drgArabaCiz(g, look, m, burunX, yerY, px, spinO, spinA, egim, yansi, arkaOk) {
  const ox = burunX - frontX(m) * px, ax = ox + m.wheels[0] * px;
  g.save(); g.translate(ax, yerY); if (egim) g.rotate(-egim); g.translate(ox - ax, 0);
  if (yansi) { g.save(); g.globalAlpha = .12; g.scale(px, px * .6); drawCarSide(g, look, spinO); g.restore(); } // ıslak asfaltta basık, soluk ayna
  g.save(); g.scale(px, -px); drawCarSide(g, look, spinO);
  if (arkaOk && spinA !== spinO) { g.beginPath(); g.rect(m.wheels[0] - m.r * 1.3, -.02, m.r * 2.6, m.r * 2.35); g.clip(); drawCarSide(g, look, spinA); }
  g.restore(); g.restore();
}
function drgDuman(g, K, D, on, sx, Yn, ppm) { // on: arabanın önünde mi (yoksa arkasında)
  for (const p of D) { if (p.on !== on) continue; const r = p.r * ppm; g.globalAlpha = (p.koyu ? .62 : .55) * Math.min(1, p.life * 1.6) * Math.min(1, (1 - p.life) * 8 + .25); g.drawImage(p.koyu ? K.pufK : K.puf, sx(p.x) - r, Yn - p.y * ppm - r, r * 2, r * 2); }
  g.globalAlpha = 1;
}
// Sahne, TASARIM 6'daki sırayla: gök, silüet, fabrika sırası, dükkânlar, yol ve omuz, şerit ve çizgiler, lambalar, kalkış ve bitiş süsleri, ağaç, rakip, oyuncu, hız çizgileri, ekran üstü
function drgSahneCiz(d, g, z, K) {
  const { W, H, s, P, ppm, Yn, Yf, Yh, Yb, Yk, KF, dpr } = z, me = d.me, foe = d.foe, gz = d.gz, mm = MODELS[d.car.m], fm = MODELS[d.rv.car], kal = d.kalite, nit = me.nitroOn && me.nitroLeft > 0;
  const zm = gz.zm, ax = W * gz.ax, kamX = me.x - gz.kacis, sx = X => ax + (X - kamX) * ppm, sol = ax - ax / zm - 4, sag = ax + (W - ax) / zm + 4, alt = Yh + (H - Yh) / zm + 8; // dünya x (m) -> ekran x; görünen aralık
  const bl = kal >= 2 ? drgSik((me.v - 14) / 46, 0, 1) : 0, lt = () => { g.globalCompositeOperation = 'lighter'; }, so = () => { g.globalCompositeOperation = 'source-over'; };
  // 1. gök: ekran ölçüsünde, kaymaz
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(K.gok, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  // dünya: sarsıntı ve uzaklaşma kaldırımın (Yh) çevresinde; kamera geri çekilince arabalar yukarı kayar, alttaki göstergenin üstüne binmez
  g.save(); g.translate(ax + gz.sx * s, Yh + gz.sy * s); g.scale(zm, zm); g.translate(-ax, -Yh);
  const dose = (img, carpan, yAlt, alfa = 1, faz = 0) => { const tw = img.dw * s, th = img.dh * s, kay = ((kamX * ppm * carpan + faz * s) % tw + tw) % tw; g.globalAlpha = alfa; for (let x = ax - kay - Math.ceil((ax - sol) / tw) * tw; x < sag; x += tw) g.drawImage(img, x, yAlt - th, tw + .6, th); g.globalAlpha = 1; };
  // 2-4. silüet (.08), fabrika sırası (.35; pano kalkışta göstergenin arkasına düşmesin diye kaydırılmış), dükkânlar (.82) ve hızlandıkça bulanık kopyası.
  // Gökte yer varsa (geniş ekran) silüet ve fabrika sırası dükkân çatılarının üstünden görünsün diye yukarı kalkar; o zaman dükkânların arası karanlık ara sokaktır
  const ust = drgSik((Yh - z.by - 137 * s) / (80 * s), 0, 1);
  const yA = Yh + 2 * s - 28 * s * ust; dose(K.ufuk, .08, Yh + 2 * s - 60 * s * ust); dose(K.arka, .35, yA, 1, 300);
  // reklam panosu: ışığıyla birlikte (katmanın üstünden 4 birim aşağısı) üst şeridin altındaysa görünür (yakınlaşmaya göre yumuşakça); bitiş pankartına yaklaşan kopya söner
  { const tw = 1100 * s, kay = ((kamX * ppm * .35 + 300 * s) % tw + tw) % tw, a = drgSik((Yh + (yA - 146 * s - Yh) * zm + gz.sy * s - (z.by + 40 * s)) / (12 * s), 0, 1), bm = sx(RACE_LEN) + 30 * s;
    if (a > .02) { for (let x = ax - kay - Math.ceil((ax - sol) / tw) * tw; x < sag; x += tw) { const px = x + 808 * s, ab = a * drgSik((Math.max(bm - 215 * s - px - 200 * s, px - bm - 215 * s)) / (90 * s), 0, 1);
        if (ab > .02 && px < sag && px + 200 * s > sol) { g.globalAlpha = ab; g.drawImage(K.pano, px, yA - 150 * s, 200 * s, 150 * s); } } g.globalAlpha = 1; } }
  if (ust > 0) { g.fillStyle = '#11143a'; g.fillRect(sol, Yh - 30 * s * ust, sag - sol, (2 + 30 * ust) * s); }
  if (bl < .98) dose(K.dukkan, .82, Yh + 1 * s); if (bl > .02) dose(K.dukkanB, .82, Yh + 1 * s, bl);
  // 5. yol karosu (28 m, omuzla birlikte) ve bulanık kopyası; omzun altı düz koyu
  if (bl < .98) dose(K.yol, 1, Yh + 228 * s); if (bl > .02) dose(K.yolB, 1, Yh + 228 * s, bl);
  if (alt > Yh + 227 * s) { g.fillStyle = '#12141b'; g.fillRect(sol, Yh + 227 * s, sag - sol, alt - Yh - 227 * s); }
  // 6. şerit çizgisi: hızlandıkça uzayıp solar; kalkış çizgisi ve yılların lastik izi; damalı bitiş bandı
  { const L = 3 * ppm, per = 7 * ppm, uz = Math.min(per - L, me.v * ppm / 60 * .9), kay = ((kamX * ppm) % per + per) % per; g.fillStyle = `rgba(236,230,212,${(.62 * L / (L + uz)).toFixed(3)})`;
    for (let x = ax - kay - Math.ceil((ax - sol) / per) * per; x < sag; x += per) g.fillRect(x - uz, Yb - 1.5 * s, L + uz, 3 * s); }
  { const x = sx(0) - 200 * s; if (x < sag && x + 1500 * s > sol) g.drawImage(K.kalkisIz, x, Yh + 9 * s, 1500 * s, 149 * s); const bx = sx(RACE_LEN); if (bx < sag && bx + 60 * s > sol) g.drawImage(K.bitisBant, bx, Yh + 9 * s, 60 * s, 149 * s); }
  // 7. sokak lambaları: 28 m'de bir, yol karosundaki ışık havuzunun üstünde; ışık konisi toplanarak (kalite 0'da yok)
  { const per = 28 * ppm, kay = ((kamX * ppm) % per + per) % per;
    for (let x = ax - kay - Math.ceil((ax - sol) / per + 1) * per + per / 2; x < sag + 140 * s; x += per) { if (x + 140 * s < sol) continue; g.drawImage(K.direk, x - 34.5 * s, Yh - 172 * s, 70 * s, 176 * s); if (kal > 0) { lt(); g.drawImage(K.direkIsik, x - 107.5 * s, Yh - 226 * s, 260 * s, 240 * s); so(); } } }
  // 8. kalkışta ve bitişte: seyirci, süs ampulleri, ateş yanan varil
  [[-12, 30, 7.5], [RACE_LEN - 16, RACE_LEN + 18, RACE_LEN + 7]].forEach(([a, b, v], bolge) => { const x0 = sx(a), x1 = sx(b); if (x1 < sol || x0 > sag) return;
    const sw = Math.min(700 * s, x1 - x0); g.drawImage(K.seyirci, 0, 0, K.seyirci.width * sw / (700 * s), K.seyirci.height, x0, Yh - 47 * s + Math.sin(gz.t * 5 + bolge) * .8 * s, sw, 50 * s);
    const n = Math.round((b - a) / 1.5), yy = u => Yh - 104 * s + Math.sin(u * Math.PI * (b - a) / 14) ** 2 * 16 * s; g.strokeStyle = 'rgba(20,24,46,.9)'; g.lineWidth = 1 * s; g.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + (x1 - x0) * u; i ? g.lineTo(x, yy(u)) : g.moveTo(x, yy(u)); } g.stroke();
    const kos = Math.floor(gz.t * 4); // ampuller üçerli gruplar hâlinde sırayla parlar (kayan ışık)
    for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + (x1 - x0) * u, y = yy(u) + 2.5 * s; if (x < sol - 8 || x > sag + 8) continue; g.fillStyle = DRG_AMPUL[i % 5]; g.beginPath(); g.arc(x, y, 2.4 * s, 0, 7); g.fill(); g.globalAlpha = (i + kos) % 3 ? .14 : .4; g.beginPath(); g.arc(x, y, 6 * s, 0, 7); g.fill(); g.globalAlpha = 1; }
    const vx = sx(v), vy = Yh + 3 * s; if (vx < sol - 60 * s || vx > sag + 60 * s) return;
    g.fillStyle = '#3a2a24'; g.fillRect(vx - 7 * s, vy - 20 * s, 14 * s, 20 * s); g.fillStyle = '#5a3a2a'; g.fillRect(vx - 7 * s, vy - 14 * s, 14 * s, 2 * s); g.fillRect(vx - 7 * s, vy - 7 * s, 14 * s, 2 * s);
    lt(); drgParla(g, K, '255,150,60', vx, vy - 26 * s, 60 * s, 46 * s, .3 + .08 * Math.sin(gz.t * 17)); so();
    g.save(); g.translate(vx, vy - 20 * s); g.scale(s, s); drgAlev(g, [0, 0], [1.5 * Math.sin(gz.t * 9), -(17 + 4 * Math.sin(gz.t * 23))], DRG_ATES); g.restore(); });
  // bitiş pankartı: iki direk arasında, yola paralel asılı; mesafe tabelaları: bitişe 300, 200, 100 m
  // Pankart damalı bandın ortasında (bm); üstü en yüksek Yh-124s, ama dar ekranda üst şeridin (by+34s) altına iner: dünya y'si = Yh + (ekran y - Yh) / zm. Direkler pankartın üstünden başlar
  { const bm = sx(RACE_LEN) + 30 * s; if (bm - 230 * s < sag && bm + 230 * s > sol) { const u = Math.max(Yh - 124 * s, Yh + (z.by + 40 * s - Yh) / zm);
      g.fillStyle = '#2b3048'; g.fillRect(bm - 200 * s, u - 2 * s, 4 * s, Yh + 4 * s - u + 2 * s); g.fillRect(bm + 196 * s, u - 2 * s, 4 * s, Yh + 4 * s - u + 2 * s);
      g.strokeStyle = '#2b3048'; g.lineWidth = 1.2 * s; g.beginPath(); g.moveTo(bm - 198 * s, u + 2 * s); g.lineTo(bm - 150 * s, u + 4 * s); g.moveTo(bm + 198 * s, u + 2 * s); g.lineTo(bm + 150 * s, u + 4 * s); g.moveTo(bm - 198 * s, u + 32 * s); g.lineTo(bm - 150 * s, u + 30 * s); g.moveTo(bm + 198 * s, u + 32 * s); g.lineTo(bm + 150 * s, u + 30 * s); g.stroke();
      g.fillStyle = '#e4432f'; g.beginPath(); g.roundRect(bm - 150 * s, u, 300 * s, 34 * s, 4 * s); g.fill(); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#fff' : '#15171f'; g.fillRect(bm - 150 * s + i * 8.5 * s, u + j * 8.5 * s, 8.5 * s, 8.5 * s); g.fillRect(bm + 116 * s + i * 8.5 * s, u + j * 8.5 * s, 8.5 * s, 8.5 * s); }
      g.fillStyle = '#fff'; g.font = `900 ${24 * s}px "Segoe UI", Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BİTİŞ', bm, u + 19 * s); g.textBaseline = 'alphabetic'; } }
  // mesafe tabelaları: pist tabelası gibi bordür boyunda, sarı çerçeveli (dükkân tabelalarına karışmasın)
  [100, 200, 300].forEach(X => { const x = sx(X); if (x < sol - 40 * s || x > sag + 40 * s) return; g.fillStyle = '#2b3048'; g.fillRect(x - 1.5 * s, Yh - 36 * s, 3 * s, 40 * s); g.fillStyle = '#1b62c9'; g.beginPath(); g.roundRect(x - 25 * s, Yh - 60 * s, 50 * s, 25 * s, 4 * s); g.fill(); g.strokeStyle = '#ffc629'; g.lineWidth = 2.5 * s; g.stroke();
    g.fillStyle = '#fff'; g.font = `900 ${14 * s}px "Segoe UI", Arial`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(RACE_LEN - X + ' m', x, Yh - 42.5 * s); });
  // 9. kalkış ağacı: +5 m'de, iki şeridin arasında; dört lamba çifti: üç sarı sari kadar birikerek yanar, dördüncü yeşilden sonra yeşil, erken kalkıştan sonra kırmızı
  { const x = sx(5), yb = Yb + 2 * s; if (x > sol - 140 * s && x < sag + 140 * s) {
      const yesil = d.t >= d.yesilT, kir = d.hatali, n = d.sari, tg = d.t - d.yesilT;
      if (kal > 0) { const [r, a] = kir ? ['255,74,58', .3] : yesil ? ['93,255,114', .36 * Math.max(0, 1 - tg / 1.6)] : ['255,181,46', n ? .1 + .05 * n : 0]; lt(); drgParla(g, K, r, x, yb, 270 * s, 50 * s, a); so(); } // yere vuran ışık
      g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x, yb, 18 * s, 4 * s, 0, 0, 7); g.fill();
      g.strokeStyle = '#20243a'; g.lineWidth = 3 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, yb - 40 * s); g.lineTo(x - 13 * s, yb); g.moveTo(x, yb - 40 * s); g.lineTo(x + 13 * s, yb); g.moveTo(x, yb - 124 * s); g.lineTo(x, yb - 2 * s); g.stroke();
      g.fillStyle = '#14182e'; g.beginPath(); g.roundRect(x - 18 * s, yb - 126 * s, 36 * s, 72 * s, 6 * s); g.fill(); g.strokeStyle = '#4a5478'; g.lineWidth = 1.4 * s; g.stroke();
      for (let i = 1; i <= 4; i++) { const ly = yb - 128 * s + i * 15.5 * s, son = i === 4, on = son ? kir || yesil : i <= n, c = son ? (kir ? '#ff4a3a' : '#5dff72') : '#ffb52e', k0 = son ? (kir ? '#3a1c22' : '#1d3a2a') : '#40341f', pr = son ? (kir ? '255,74,58' : '93,255,114') : '255,181,46';
        for (const q of [-8.5, 8.5]) { const lx = x + q * s; g.fillStyle = on ? c : k0; g.beginPath(); g.arc(lx, ly, 5.6 * s, 0, 7); g.fill(); g.strokeStyle = '#0b0e1b'; g.lineWidth = 1.6 * s; g.beginPath(); g.arc(lx, ly, 6.6 * s, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); // lamba ve siperliği
          if (on) { g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(lx - 1.5 * s, ly - 1.5 * s, 2 * s, 0, 7); g.fill(); lt(); drgParla(g, K, pr, lx, ly, 20 * s, 20 * s, .7); so(); } } } } }
  // 10. rakip (uzak şerit): gölge, far ışığı, araba
  const pf = P * KF, rb = sx(foe.x), yans = kal >= 2;
  if (rb > sol - 60 && rb - 2.4 * pf < sag) { g.fillStyle = 'rgba(0,0,0,.34)'; g.beginPath(); g.ellipse(rb - frontX(fm) * pf, Yf + 1 * s, pf * 1.08, 4 * s, 0, 0, 7); g.fill();
    if (kal > 0) { lt(); g.drawImage(K.far, rb - 6 * s, Yf - .62 * pf, 470 * s * KF, 70 * s * KF); so(); }
    drgArabaCiz(g, foe.look, fm, rb, Yf, pf, gz.spinR, gz.spinR, foe.go ? .015 * drgSik(1 - foe.v / 40, 0, 1) : 0, yans && drgTemiz(foe.look), false); } // rakip kalkışta çöker, hızlandıkça düzelir
  // 11. oyuncu (yakın şerit): gölge, far, arkadaki duman, egzoz ya da nitro alevi, araba, stop lambası, öndeki duman, kıvılcım
  const nb = sx(me.x), kuyruk = nb - (frontX(mm) - rearX(mm)) * P, tem = drgTemiz(me.look);
  g.fillStyle = 'rgba(0,0,0,.42)'; g.beginPath(); g.ellipse(nb - frontX(mm) * P, Yn + 1 * s, P * 1.12, 5 * s, 0, 0, 7); g.fill();
  if (kal > 0) { lt(); g.drawImage(K.far, nb - 6 * s, Yn - .62 * P, 470 * s, 70 * s); so(); }
  drgDuman(g, K, gz.duman, false, sx, Yn, ppm);
  { g.save(); g.translate(kuyruk, Yn - .2 * P); g.scale(P, -P);
    if (nit) { const L = .95 + .3 * gz.tit; lt(); drgParla(g, K, '56,224,255', -.4, 0, .95, .34, .6); drgParla(g, K, '56,224,255', -.75, -.19, 1.3, .06, .5); so(); g.globalAlpha = .92; drgJet(g, L, .075, DRG_NOSA, true); g.globalAlpha = 1; }
    else if (gz.alev > 0 || gz.patla > 0) { const L = gz.alev > 0 ? (.42 + .25 * gz.tit) * Math.min(1, gz.alev / .08) : .26 * Math.min(1, gz.patla / .05) * (.7 + .3 * gz.tit); lt(); drgParla(g, K, '255,160,60', -.15, 0, .45, .26, .55); so(); drgJet(g, L, .06, DRG_ATES, false); }
    g.restore(); }
  drgArabaCiz(g, me.look, mm, nb, Yn, P, gz.spinO, gz.spinA, gz.egim, yans && tem, tem);
  lt(); drgParla(g, K, '255,50,40', kuyruk + 3 * s, Yn - .56 * P, 15 * s, 11 * s, d.faz === 'bitis' ? .9 : .4); so(); // stop lambası
  drgDuman(g, K, gz.duman, true, sx, Yn, ppm);
  for (const p of gz.kiv) { g.globalAlpha = Math.min(1, p.life * 4); g.fillStyle = p.c; g.fillRect(sx(p.x), Yn - p.y * ppm, 5 * s, 1.6 * s); } g.globalAlpha = 1;
  if (!me.go && d.faz !== 'giris') { // kalkışa kadar etiketler arabaların kuyruğunu gösterir
    const et = (t, c, x, y) => { g.font = `900 ${12 * s}px "Segoe UI", Arial`; const tw = g.measureText(t).width; drgKutu(g, x - tw - 23 * s, y - 10 * s, tw + 15 * s, 20 * s, 6 * s); g.fillStyle = c; g.beginPath(); g.moveTo(x - 8 * s, y - 6 * s); g.lineTo(x, y); g.lineTo(x - 8 * s, y + 6 * s); g.fill(); g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillText(t, x - 15 * s, y + .5 * s); g.textBaseline = 'alphabetic'; };
    et('SEN', '#ffc629', kuyruk - 6 * s, Yn - .45 * P); et(d.rv.name, '#ff9a8a', rb - (frontX(fm) - rearX(fm)) * pf - 6 * s, Yf - .45 * pf); }
  // 12. hız çizgileri: gökte, yolda ve omuzda; arabaların bandında yarı soluk (kalite 0'da yok)
  if (kal > 0) { const n = Math.round(30 * drgSik((me.v - 15) / 45, 0, 1)) + (nit ? 10 : 0);
    for (let i = 0; i < n; i++) { const h1 = Math.sin(i * 12.9898) * 43758.5453, r1 = h1 - Math.floor(h1), h2 = Math.sin(i * 78.233) * 12543.123, r2 = h2 - Math.floor(h2), L = (50 + 150 * r2) * s * Math.min(1.6, me.v / 40), per = (sag - sol) + L;
      const x = sag - ((gz.hizFaz * (.7 + .6 * r2) + r1 * 4000) % per), bant = i % 3, y = bant === 0 ? Yh * (.1 + .8 * r2) : bant === 1 ? Yk + (alt - Yk) * r2 : Yh + (Yk - Yh) * r1;
      g.fillStyle = nit ? (bant === 2 ? 'rgba(160,235,255,.09)' : 'rgba(160,235,255,.2)') : (bant === 2 ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.17)'); g.fillRect(x, y, L, (bant === 1 ? 2 : 1.3) * s); } }
  g.restore();
  // 13. ekran üstü: vinyet, nitro yanarken kenarlarda camgöbeği ışık, bitiş flaşı
  g.drawImage(K.vinyet, 0, 0, W, H);
  if (nit) { g.globalAlpha = .85 + .15 * Math.sin(gz.t * 14); g.drawImage(K.kenar, 0, 1, 256, 2, 0, 0, W, H); g.globalAlpha = 1; }
  if (gz.flas > 0) { g.fillStyle = `rgba(255,255,255,${(gz.flas * .5).toFixed(3)})`; g.fillRect(0, 0, W, H); }
}
// Gösterge (TASARIM 6): üst şerit, çipler, yazı yeri, kadran ve lambaları, NOS tüpü, klavye ipuçları, bitiş yazısı, açılış ve duraklama örtüsü. Ölçüler d.dz'den.
function drgHudCiz(d, g, z, K) {
  const { W, H, s, bw, bx, by, my, cx, cy, R, RB } = z, me = d.me, foe = d.foe, gz = d.gz, f = d.faz, vir = (n, k) => n.toFixed(k).replace('.', ','), yanip = Math.floor(gz.t * 20) % 2 === 0;
  const lt = () => { g.globalCompositeOperation = 'lighter'; }, so = () => { g.globalCompositeOperation = 'source-over'; };
  if (f === 'bitis' && d.win) for (let i = 0; i < 64; i++) { // kazanınca konfeti: yukarıdan döne döne düşer, göstergenin altında kalır
    const h1 = Math.sin(i * 91.7) * 43758.5453, r1 = h1 - Math.floor(h1), h2 = Math.sin(i * 37.1) * 12543.1, r2 = h2 - Math.floor(h2), yy = (d.bT * (120 + 160 * r2) - r1 * 120) * s; if (yy < -10 || yy > H) continue;
    const xx = W * ((r1 * 7.3) % 1) + Math.sin(d.bT * (3 + 4 * r2) + i) * 14 * s, w = (2.5 + 7 * Math.abs(Math.sin(d.bT * (6 + 5 * r1) + i))) * s; g.fillStyle = DRG_AMPUL[i % 5]; g.fillRect(xx - w / 2, yy, w, 5 * s); }
  // üst şerit: SEN, süre, rakip; ilerleme çizgisi (gidilen yol altın, çeyrek çentikleri, sonda damalı bayrak) ve iki nokta
  drgKutu(g, bx - 14 * s, by - 4 * s, bw + 28 * s, 38 * s); g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 1; g.stroke();
  const ty = by + 22 * s, px = bx + bw * drgSik(me.x / RACE_LEN, 0, 1), rx = bx + bw * drgSik(foe.x / RACE_LEN, 0, 1);
  g.fillStyle = '#39405e'; g.fillRect(bx, ty, bw, 4 * s); g.fillStyle = 'rgba(255,198,41,.7)'; g.fillRect(bx, ty, px - bx, 4 * s);
  g.fillStyle = '#6a7396'; [.25, .5, .75].forEach(u => g.fillRect(bx + bw * u - .75 * s, ty - 2 * s, 1.5 * s, 8 * s));
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { g.fillStyle = (i + j) % 2 ? '#fff' : '#15171f'; g.fillRect(bx + bw - 5 * s + i * 3.4 * s, ty - 3 * s + j * 3.4 * s, 3.4 * s, 3.4 * s); }
  [[rx, '#ff9a8a'], [px, '#ffc629']].forEach(([x, c]) => { g.fillStyle = '#0b0e1b'; g.beginPath(); g.arc(x, ty + 2 * s, 7.5 * s, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, ty + 2 * s, 5.5 * s, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(x - 1.6 * s, ty + .4 * s, 1.8 * s, 0, 7); g.fill(); });
  drgYaz(g, 'SEN', bx, by + 13 * s, 11 * s, '#ffc629', 'left', 800); drgYaz(g, d.rv.name, bx + bw, by + 13 * s, 11 * s, '#ff9a8a', 'right', 800);
  drgYaz(g, vir(f === 'bitis' ? d.sureG || 0 : d.sure || (me.go ? me.time : 0), 2), W / 2, by + 14 * s, 14 * s, '#fff');
  if (me.go) { // çipler (kalkıştan sonra): solda tepki (erken kalkışta ceza), sağda fark; üst kenarlarında değerin renginde şerit
    const fm = me.x - foe.x, cip = (x, ust, deger, renk) => { drgKutu(g, x, by - 4 * s, 78 * s, 38 * s); g.fillStyle = renk; g.fillRect(x + 16 * s, by - 4 * s, 46 * s, 2.5 * s); drgYaz(g, ust, x + 39 * s, by + 10.5 * s, 10.5 * s, '#9aa3c2', 'center', 800); drgYaz(g, deger, x + 39 * s, by + 28 * s, 15 * s, renk); };
    // tepki rengi ipucuyla aynı ölçüde: ,35 sn'ye kadar iyi (yeşil), ,45'ten sonra ipucu "uyudun" der (kırmızı), arası sarı; erken kalkış kırmızı
    cip(bx - 114 * s, d.hatali ? 'CEZA' : 'TEPKİ', vir(d.tepki, 3), d.hatali || d.tepki >= .45 ? '#ff8a7a' : d.tepki >= .35 ? '#ffb52e' : '#6fdc7a');
    cip(bx + bw + 22 * s, fm >= 0 ? 'ÖNDESİN' : 'GERİDESİN', (fm >= 0 ? '+' : '−') + vir(Math.abs(fm), 1) + ' m', fm >= 0 ? '#6fdc7a' : '#ff8a7a'); }
  // yazı yeri: aynı anda tek söz ya da tek hap. Büyük sözler kendi renginde parlar ve büyükten oturur
  const plaka = (x, y, w, h, a = 1) => { if (K.plaka && a > .02) { g.globalAlpha = a; g.drawImage(K.plaka, x - w / 2, y - h / 2, w, h); g.globalAlpha = 1; } }; // sözün arkasındaki yumuşak koyu plaka (önbellekte)
  const hap = (t, c = '#fff') => { g.font = `700 ${14 * s}px "Segoe UI", Arial`; const tw = g.measureText(t).width; plaka(W / 2, my + 2 * s, tw + 170 * s, 70 * s); drgKutu(g, W / 2 - tw / 2 - 14 * s, my - 12 * s, tw + 28 * s, 28 * s, 14 * s); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1; g.stroke(); drgYaz(g, t, W / 2, my + 7 * s, 14 * s, c, 'center', 700); };
  const koc = d.sayN < 3;
  if (d.durak) { /* duraklamışken yazı yeri örtünün üstünde çizilir (aşağıda) */ }
  else if (d.t - d.cikT < DRG.CIK && f !== 'bitis') hap('Bırakmak için ✕\'e bir daha bas', '#ffb3a8');
  else if (gz.soz && f !== 'bitis') { const y = gz.soz, ps = (y.buyuk ? 34 : 24) * s * (1 + Math.max(0, y.life - .85) * 2), yy = my + 12 * s - (1 - y.life) * 6 * s, a = Math.min(1, y.life * 3);
    g.font = `900 ${ps}px "Segoe UI", Arial`; const tw = g.measureText(y.t).width;
    if (y.buyuk) { lt(); drgParla(g, K, drgRgb(y.c), W / 2, yy - ps * .35, ps * 4, ps * 1.1, .3 * a); so(); }
    plaka(W / 2, yy - ps * .36, tw + ps * 2.4, ps * 2.2, a);                                       // parıltının üstünde: tabela yazıları sözün çevresinde seçilmesin
    g.globalAlpha = a; drgYaz(g, y.t, W / 2, yy, ps, y.c); g.globalAlpha = 1; }
  else if (f === 'sahne') hap('Hazır olunca GAZ\'a bas');
  else if (f === 'isik') { if (koc) hap(`İbreyi yeşil bantta tut: GAZ'a ${drgSariNo(d.bant)} bas`); }
  else if (f === 'yesil') { if (!d.hatali && d.t - d.yesilT >= .6) hap('YEŞİL! VİTES\'E BAS!', '#5dff72'); }
  else if (f === 'yaris') {
    if (!d.gaz && d.gazT >= .4) hap('GAZA BAS!', '#ffd24a'); else if (gz.kesT >= .5) hap('VİTES AT!', '#ffb52e');
    else if (koc && me.g === 0) hap('Lambalar yeşil olunca VİTES\'e bas'); else if (koc && d.nos && me.g >= 1 && !d.nitro && me.nitroLeft > 0) hap('NİTRO\'ya bas!', '#9fe8ff'); }
  // kadran: 240 derece, 150 dereceden başlar (dev 0..1,05). Gövde önbellekte; bantlar, çerçeve halkası, ibre (d.dev, yumuşatılmaz), vites, hız ve 5 lamba her kare
  const A = q => Math.PI * (5 / 6 + 4 / 3 * drgSik(q, 0, 1.05) / 1.05), yay = (a, b, c, kal = 8) => { if (!(b > a)) return; g.strokeStyle = c; g.lineWidth = kal * s; g.lineCap = 'butt'; g.beginPath(); g.arc(cx, cy, R - 5 * s, A(a), A(b)); g.stroke(); };
  const lam = d.lamba, halka = gz.halkaT > 0 ? gz.halkaC : lam === 5 ? '#5dff72' : lam === 6 && yanip ? '#ff4a3a' : null;
  if (halka) { lt(); drgParla(g, K, drgRgb(halka), cx, cy, RB * 1.75, RB * 1.75, gz.halkaT > 0 ? .55 * gz.halkaT / .25 : .34); so(); }
  g.drawImage(K.kadran, cx - K.kadranR, cy - K.kadranR, 2 * K.kadranR, 2 * K.kadranR);
  if (halka) { g.strokeStyle = halka; g.lineWidth = 4 * s; g.beginPath(); g.arc(cx, cy, RB - 2 * s, 0, 7); g.stroke(); }
  const gec = me.go ? drgSik(d.tGo / .3, 0, 1) : 0, b = d.bant; // kalkıştan sonra .3 sn'de kalkış bandından vites bandına geçer
  if (gec < 1) { g.globalAlpha = 1 - gec; yay(0, b.lo, '#3d4668'); yay(b.lo, b.hi, '#5dff72'); yay(b.c - b.w * DRG.TAM, b.c + b.w * DRG.TAM, '#d8ffdc', 3); yay(b.hi, 1, '#ff7a3a'); yay(1, 1.05, '#ff4a3a'); }
  if (gec > 0) { g.globalAlpha = gec; yay(0, .7, '#3d4668'); yay(.7, me.green, '#ffb52e'); yay(me.green, GREEN[1], '#5dff72'); yay(GREEN[1], 1.05, '#ff4a3a'); }
  g.globalAlpha = 1;
  const ia = A(d.dev + (d.kesici ? .01 * Math.sin(gz.t * 90) : 0)), ca = Math.cos(ia), sa = Math.sin(ia), ib = (r, dx = 0, dy = 0) => { g.beginPath(); g.moveTo(cx - ca * 8 * s + dx, cy - sa * 8 * s + dy); g.lineTo(cx + ca * r + dx, cy + sa * r + dy); g.stroke(); };
  g.lineCap = 'round'; g.lineWidth = 3 * s; g.strokeStyle = 'rgba(0,0,0,.45)'; ib(R - 9 * s, 1.2 * s, 1.8 * s); g.strokeStyle = '#fff'; ib(R - 9 * s);
  g.strokeStyle = '#ff4a3a'; g.beginPath(); g.moveTo(cx + ca * (R - 21 * s), cy + sa * (R - 21 * s)); g.lineTo(cx + ca * (R - 9 * s), cy + sa * (R - 9 * s)); g.stroke();
  const pop = 1 + gz.pop * .3; g.fillStyle = '#14182e'; g.beginPath(); g.arc(cx, cy, 14 * s * pop, 0, 7); g.fill(); g.strokeStyle = '#ffc629'; g.lineWidth = 2 * s; g.stroke();
  drgYaz(g, me.go ? String(me.g + 1) : 'N', cx, cy + 7.5 * s * pop, 21 * s * pop, '#ffc629'); drgYaz(g, String(Math.round(me.v * 3.6)), cx, cy + 26.5 * s, 15 * s, '#fff'); drgYaz(g, 'km/s', cx, cy + 35 * s, 8.5 * s, '#aab2cf', 'center', 800); // hız ve birimi vitesin altında, yay uçlarının arasında
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 17 * Math.PI / 180, lx = cx + Math.cos(a) * (R + 7.5 * s), ly = cy + Math.sin(a) * (R + 7.5 * s), c = lam === 5 ? '#5dff72' : lam === 6 ? '#ff4a3a' : '#ffb52e';
    const yanik = lam === 5 || (lam === 6 && yanip) || (lam < 5 && Math.min(i, 4 - i) < lam); g.fillStyle = yanik ? c : '#232842'; g.beginPath(); g.arc(lx, ly, 5 * s, 0, 7); g.fill();
    if (yanik) { g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(lx - 1.4 * s, ly - 1.4 * s, 1.7 * s, 0, 7); g.fill(); lt(); drgParla(g, K, drgRgb(c), lx, ly, 13 * s, 13 * s, .65); so(); }
    else { g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 1 * s; g.stroke(); } }
  if (d.nos) { const n = z.nos, oran = drgSik(me.nitroLeft / (d.car.up.nitro * .8), 0, 1), th = 54 * s, tx = n.x + 11 * s, tt = n.y + 20 * s, yan = me.nitroOn && me.nitroLeft > 0; // NOS tüpü: kadranın sağında, yanarken parlar
    if (yan) { lt(); drgParla(g, K, '56,224,255', n.x + n.w / 2, n.y + n.h / 2, n.w * 1.5, n.h * .95, .42 + .14 * Math.sin(gz.t * 30)); so(); }
    drgKutu(g, n.x, n.y, n.w, n.h, 9 * s); g.fillStyle = '#232842'; g.beginPath(); g.roundRect(tx, tt, 12 * s, th, 6 * s); g.fill();
    if (oran >= .04) { g.save(); g.beginPath(); g.roundRect(tx, tt, 12 * s, th, 6 * s); g.clip(); g.fillStyle = yan && yanip ? '#eaffff' : '#38e0ff'; g.fillRect(tx, tt + th * (1 - oran), 12 * s, th * oran); // dolum tüpün içine kırpılır, üstü düz seviye
      g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(tx, tt + th * (1 - oran), 12 * s, 1.2 * s); g.restore(); }
    g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(tx + 2.5 * s, tt + 5 * s, 2 * s, th - 10 * s); drgYaz(g, 'NOS', n.x + 17 * s, n.y + 15 * s, 10.5 * s, '#38e0ff', 'center', 800); }
  if (!d.dok) { // klavye ipuçları (dokunmatik değilse). Tuş kapağı, dokunmatik düğmenin durumunu gösterir: VİTES lambalar yeşilken yeşil, kırmızıda yanıp söner; GAZ basılıyken yeşil; NİTRO kilitliyken soluk, yanarken camgöbeği
    const tus = (t, a, x, y, sag, du) => { g.font = '800 13px "Segoe UI", Arial'; const tw = g.measureText(t).width + 16, x0 = sag ? x - tw : x; g.globalAlpha = du < 0 ? .45 : 1;
      g.fillStyle = du === 1 ? 'rgba(30,96,46,.88)' : du === 3 ? 'rgba(20,96,124,.88)' : 'rgba(11,14,27,.78)'; g.beginPath(); g.roundRect(x0, y - 20, tw, 28, 6); g.fill(); g.strokeStyle = du === 1 ? '#5dff72' : du === 2 ? '#ff4a3a' : du === 3 ? '#38e0ff' : 'rgba(255,255,255,.5)'; g.lineWidth = du > 0 ? 2.5 : 1.5; g.stroke();
      g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x0 + 5, y + 3, tw - 10, 2); g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText(t, x0 + 8, y); drgYaz(g, a, sag ? x0 - 8 : x0 + tw + 8, y, 14, '#cfd6ee', sag ? 'right' : 'left', 800); g.globalAlpha = 1; };
    tus('BOŞLUK', 'VİTES', 24, H - 60, 0, lam === 5 ? 1 : lam === 6 && yanip ? 2 : 0);
    if (d.nos) tus('N', 'NİTRO', 24, H - 24, 0, me.nitroOn && me.nitroLeft > 0 ? 3 : me.nitroLeft <= 0 || !(f === 'yaris' && me.g >= 1) ? -1 : 0);
    tus('↑', 'GAZ', W - 24, H - 24, 1, d.gaz ? 1 : 0); }
  if (f === 'bitis') { // bitiş: koyu bant, renkli parıltı, büyükten oturan yazı ve süre; kazanınca konfeti
    const y0 = H * .36, c = d.win ? '#ffc629' : '#ff8a7a', a = Math.min(1, d.bT * 5), k = 1 + Math.max(0, .25 - d.bT) * 1.6;
    g.globalAlpha = .9 * a; g.drawImage(K.bant, 1, 0, 2, 64, 0, y0 - 76 * s, W, 124 * s); g.globalAlpha = 1;
    lt(); drgParla(g, K, drgRgb(c), W / 2, y0 - 20 * s, 250 * s, 58 * s, .34 * a); so();
    drgYaz(g, d.win ? 'KAZANDIN!' : 'KAYBETTİN', W / 2, y0, 58 * s * k, c); drgYaz(g, d.sure ? vir(d.sure, 2) + ' sn' : 'Bitiremedin', W / 2, y0 + 34 * s, 24 * s, '#fff'); }
  if (f === 'giris') { g.fillStyle = `rgba(0,0,0,${drgSik(1 - d.t / DRG.GIRIS, 0, 1).toFixed(3)})`; g.fillRect(0, 0, W, H); } // açılış: karanlıktan açılır
  if (d.durak) { const y0 = H * .42; g.fillStyle = 'rgba(11,14,27,.66)'; g.fillRect(0, 0, W, H); // duraklama: koyu örtü, duraklama simgesi (ya da ✕ onayı istenmişse onun hapı), yazı
    if (d.t - d.cikT < DRG.CIK) hap('Bırakmak için ✕\'e bir daha bas', '#ffb3a8');
    else { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(W / 2 - 15 * s, y0 - 86 * s, 10 * s, 34 * s, 3 * s); g.roundRect(W / 2 + 5 * s, y0 - 86 * s, 10 * s, 34 * s, 3 * s); g.fill(); }
    drgYaz(g, 'DURAKLADI', W / 2, y0, 40 * s, '#fff'); drgYaz(g, d.dok ? 'Devam etmek için dokun' : 'Devam etmek için bir tuşa bas', W / 2, y0 + 30 * s, 16 * s, '#cfd6ee', 'center', 700); }
}

/* ====================== 7. SES ======================
   Sürekli motor sesi (T2, model3d/cikti/drag/t2-ses.js; tek ek kis): üç osilatör, bozucu ve süzgeçler; gürültüden emme, lastik, rüzgâr ve nitro hışırtısı; lastik çığlığı,
   turbo ıslığı, rakibin motoru. dragBaslat kurar (S.sound açıksa), drgSesAyar her kare ayarlar, drgDurakla / drgDevam kis(true / false) ile kısar ve açar,
   dragBitir sus() ile bütün kaynakları durdurur (ana kazanç da ayrılır). Ses kapatılırsa (S.sound) ana kazanç sıfıra iner. Hata atmaz: her çağrı drag.js'te try içinde. */
let DRG_GUR = null; // beyaz gürültü tamponu (1 sn): ses bağlamı başına bir kez
function drgSesKur(ac, ayar) {
  const t0 = ac.currentTime, G = v => { const n = ac.createGain(); n.gain.value = v; return n; }, O = (tip, f) => { const o = ac.createOscillator(); o.type = tip; o.frequency.value = f; o.start(); return o; };
  const F = (tip, f, q) => { const b = ac.createBiquadFilter(); b.type = tip; b.frequency.value = f; b.Q.value = q; return b; };
  if (!DRG_GUR || DRG_GUR.ac !== ac) { const n = ac.sampleRate, buf = ac.createBuffer(1, n, n), bd = buf.getChannelData(0); let tohum = 1; for (let i = 0; i < n; i++) { tohum = (tohum * 16807) % 2147483647; bd[i] = tohum / 1073741823.5 - 1; } DRG_GUR = { ac, buf }; }
  const gur = ac.createBufferSource(); gur.buffer = DRG_GUR.buf; gur.loop = true; gur.start();
  const kom = ac.createDynamicsCompressor(); kom.threshold.value = -20; kom.knee.value = 10; kom.ratio.value = 6; kom.attack.value = .003; kom.release.value = .12;
  const ana = G(0); kom.connect(ana).connect(ac.destination);
  // motor: üç osilatör -> bozucu -> dip kesici -> alçak geçiren -> gaz kazancı (rölantide titreşim, devir kesicide kesinti)
  const o1 = O('sawtooth', 40), o2 = O('square', 20), o3 = O('sawtooth', 80), kar = G(1), ws = ac.createWaveShaper(), lp = F('lowpass', 400, 1.2), gz = G(.2), kes = G(1);
  const egri = new Float32Array(257), k = ayar.sur; for (let i = 0; i < 257; i++) { const x = i / 128 - 1; egri[i] = Math.tanh(x * k) / Math.tanh(k); } ws.curve = egri;
  const yg = F('highpass', 85, .7); // telefon hoparlörünün çalamadığı dip sesi at
  o1.connect(G(.5)).connect(kar); o2.connect(G(ayar.alt)).connect(kar); o3.connect(G(ayar.ust)).connect(kar); kar.connect(ws).connect(yg).connect(lp).connect(gz).connect(kes).connect(kom);
  const lfo = O('sine', 12), lfoG = G(0); lfo.connect(lfoG).connect(gz.gain);            // rölanti titreşimi
  const kesO = O('square', 13), kesG = G(0); kesO.connect(kesG).connect(kes.gain);       // devir kesici: 13 Hz
  // gürültü katmanları: emme/egzoz hışırtısı, lastik, rüzgâr, nitro
  const eb = F('bandpass', 500, .8), eg = G(0), lb = F('bandpass', 1400, 5), lg = G(0), rb = F('lowpass', 500, .5), rg = G(0), nb = F('highpass', 3000, .7), ng = G(0);
  gur.connect(eb).connect(eg).connect(kom); gur.connect(lb).connect(lg).connect(kom); gur.connect(rb).connect(rg).connect(kom); gur.connect(nb).connect(ng).connect(kom);
  const lo = O('triangle', 1050), log = G(0); lo.connect(log).connect(kom);              // lastik çığlığı
  let to = null, tg = null; if (ayar.turbo) { to = O('sine', 2000); tg = G(0); to.connect(tg).connect(kom); }
  const ro = O('sawtooth', 60), rlp = F('lowpass', 600, .7), rgz = G(0); ro.connect(rlp).connect(rgz).connect(kom); // rakibin motoru
  const H = (p, v, t, tau) => { const e = p._h; if (e !== undefined && Math.abs(v - e) <= Math.abs(e) * .002 + 1e-5) return; p._h = v; p.setTargetAtTime(v, t, tau); }; // aynı hedef yeniden yazılmaz
  let kisik = false, bitti = false, hedef = -1; const anaAyar = t => { const h = kisik || !S.sound ? 0 : .4; if (h !== hedef) { hedef = h; ana.gain.setTargetAtTime(h, t, .05); } }; // duraklayınca ya da ses kapanınca sıfır
  anaAyar(t0);
  return {
    dugum: 32 + (ayar.turbo ? 2 : 0),
    // d: devir 0..1,05, gaz 0..1, kay: patinaj 0..1, hiz m/sn, nitro 0/1, kesici 0/1, rakip: { devir, yakin 0..1 }. Canlı bağlam askıdayken (ilk dokunuştan önce) bir şey yazılmaz
    ayarla(d, gaz, kay, hiz, nitro, kesici, rakip, t = ac.currentTime) { if (bitti) return; anaAyar(t); if (ac.state !== 'running' && !ac.startRendering) return;
      const f = ayar.f0 + ayar.fk * d * (nitro ? 1.05 : 1); H(o1.frequency, f, t, .035); H(o2.frequency, f / 2, t, .035); H(o3.frequency, f * 2.01, t, .035); H(lfo.frequency, Math.max(6, f / 4), t, .05);
      H(lp.frequency, 260 + 2600 * Math.pow(d, 1.3) * (.35 + .65 * gaz), t, .04);
      H(gz.gain, (.3 + .7 * gaz) * (.5 + .5 * d) * .34, t, .03); H(lfoG.gain, .1 * Math.max(0, 1 - d * 1.6), t, .05); H(kesG.gain, kesici ? .4 : 0, t, .01); H(kes.gain, kesici ? .6 : 1, t, .01);
      H(eb.frequency, 320 + 1900 * d, t, .05); H(eg.gain, .05 * gaz * d, t, .05);
      H(lg.gain, .07 * kay, t, .05); H(lb.frequency, 1150 + 500 * kay, t, .1); H(log.gain, .018 * kay, t, .06); if (kay > .005) H(lo.frequency, 950 + 260 * kay + 40 * Math.sin(t * 31), t, .03);
      H(rg.gain, .06 * Math.min(1, hiz / 60) ** 2, t, .2); H(ng.gain, nitro ? .05 : 0, t, .04);
      if (to) { H(to.frequency, 1800 + 5200 * gaz * d, t, .25); H(tg.gain, .012 * gaz * d, t, .2); }
      if (rakip) { H(ro.frequency, 40 + 150 * rakip.devir, t, .04); H(rgz.gain, .035 * rakip.yakin, t, .1); } },
    kis(on, t = ac.currentTime) { if (bitti) return; kisik = !!on; anaAyar(t); },
    sus(t = ac.currentTime) { if (bitti) return; bitti = true; ana.gain.cancelScheduledValues(t); ana.gain.setTargetAtTime(0, t, .02);
      o1.onended = () => { try { ana.disconnect(); } catch (e) { /* zaten ayrık */ } };
      [o1, o2, o3, lfo, kesO, lo, ro, gur].concat(to ? [to] : []).forEach(x => { try { x.stop(t + .2); } catch (e) { /* zaten durmuş */ } }); },
  };
}
