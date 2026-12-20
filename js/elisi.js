'use strict';
// Elle tamir: müşterinin işi birkaç adımlı gerçek bir iş olur.
// Önce teşhis (derdi bul), sonra her adımda doğru aleti seç ve uygula (sök, boşalt, doldur, sık, sil...).
// Hatasız giden adımlar komboyu büyütür; sonunda yıldız ve bahşiş gelir.
const ALET = {
  k13: ['🔧', "13'lük anahtar"], k17: ['🔧', "17'lik anahtar"], bijon: ['✖️', 'Bijon anahtarı'], kriko: ['🛠️', 'Kriko'], kap: ['🪣', 'Yağ kabı'], filtre: ['⭕', 'Filtre anahtarı'],
  huni: ['🛢️', 'Huni'], bez: ['🧻', 'Bez'], sunger: ['🧽', 'Köpük süngeri'], hortum: ['🚿', 'Su hortumu'], komp: ['🎈', 'Kompresör'], kit: ['🩹', 'Lastik tamir kiti'],
  tork: ['📏', 'Tork anahtarı'], tornavida: ['🪛', 'Tornavida'], pense: ['✂️', 'Pense'], olcer: ['📟', 'Ölçü aleti'], klima: ['❄️', 'Klima makinesi'], vantuz: ['🔨', 'Göçük vantuzu'],
  zimpara: ['🟫', 'Zımpara'], tabanca: ['🎨', 'Boya tabancası'], cila: ['✨', 'Cila makinesi'], macun: ['🧈', 'Macun spatulası'], kazima: ['🔪', 'Kazıma bıçağı'], silikon: ['🧴', 'Yapıştırıcı tabancası'],
  cektirme: ['⛓️', 'Çektirme'], vinc: ['🏗️', 'Motor vinci'], rakle: ['💳', 'Rakle'], fon: ['💨', 'Isı tabancası'], hava: ['🔁', 'Hava alma seti'],
};
// Usta seviyesiyle gelen kolaylıklar
const KOLAY = [[5, 'Teşhis cihazı', 'arızada bütün ölçümleri görürsün'], [8, 'Havalı tabanca', 'cıvatalar tek tıkla çıkar'], [12, 'Dijital tork anahtarı', 'ibreli adımlarda yeşil alan genişler']];
const kolay = i => S.lvl >= KOLAY[i][0];

// Teşhis: ilk ölçüm asıl ipucudur (teşhis cihazı yoksa sadece o görünür)
const TESHIS = {
  aku: [{ veri: ['Akü voltajı: 11,2 V (düşük)', 'Akü yaşı: 6 yıl', 'Kaçak akım: 0,02 A (normal)'], sec: [['🔋', 'Akü ömrünü doldurmuş'], ['💡', 'Bagaj lambası açık kalmış, aküyü sömürüyor'], ['⚙️', 'Marş motoru arızalı']], ok: 0 },
        { veri: ['Kaçak akım: 0,4 A (yüksek)', 'Akü voltajı: 11,6 V (düşük)', 'Şarj dinamosu: 14,1 V (normal)'], sec: [['🔋', 'Akü ömrünü doldurmuş'], ['💡', 'Bagaj lambası açık kalmış, aküyü sömürüyor'], ['⚙️', 'Marş motoru arızalı']], ok: 1 }],
  yag: [{ veri: ['Yağ seviyesi: MIN çizgisinin altında', 'Son değişim: 18.000 km önce', 'Yağ basıncı sensörü: sağlam'], sec: [['🛢️', 'Yağ eskimiş ve azalmış'], ['🔩', 'Yağ pompası bozuk'], ['📟', 'Sensör arızalı']], ok: 0 }],
  balans: [{ veri: ['Ön düzen açısı: +1,8° (bozuk)', 'Sağ ön lastik: 2,2 bar (normal)', 'Fren diski sıcaklığı: normal'], sec: [['🎯', 'Rot ayarı kaçmış'], ['🛞', 'Lastik havası eksik'], ['🛑', 'Fren sarıyor']], ok: 0 }],
  fren: [{ veri: ['Balata kalınlığı: 1,5 mm (bitmiş)', 'Disk yüzeyi: hafif çizik', 'Fren hidroliği: normal'], sec: [['🧱', 'Balata bitmiş'], ['💿', 'Disk çatlak'], ['💧', 'Hidrolik kaçırıyor']], ok: 0 }],
  klima: [{ veri: ['Gaz basıncı: 1,1 bar (düşük)', 'Kompresör: çalışıyor', 'Fan rölesi: sağlam'], sec: [['❄️', 'Gaz azalmış'], ['⚙️', 'Kompresör bozuk'], ['🔌', 'Fan rölesi yanık']], ok: 0 }],
  egzoz: [{ veri: ['Susturucu: pastan delinmiş', 'Manifold contası: sağlam', 'Katalizör: normal'], sec: [['💨', 'Susturucu delinmiş'], ['🔩', 'Manifold contası yanmış'], ['🧪', 'Katalizör tıkanmış']], ok: 0 }],
  debriyaj: [{ veri: ['Debriyaj diski: aşınmış', 'Hidrolik pompa: normal', 'Volan yüzeyi: düzgün'], sec: [['💿', 'Debriyaj diski bitmiş'], ['💧', 'Hidrolik kaçırıyor'], ['⚙️', 'Vites kutusu bozuk']], ok: 0 }],
  motor: [{ veri: ['Kompresyon: 3. silindir düşük', 'Yağ tüketimi: 1 L / 1000 km', 'Turbo mili: boşluksuz'], sec: [['⭕', 'Segmanlar bitmiş'], ['🌀', 'Turbo yağ kaçırıyor'], ['🧩', 'Silindir kapak contası']], ok: 0 }],
};
const adim = (act, tool, ad, how, p = {}) => Object.assign({ act, tool, ad, how }, p);
const tesAdim = id => adim('teshis', null, 'Teşhis', 'Ölçümlere bak, derdin sebebini seç. Doğru bulursan ücret +%25.', { id });
const EL_CAR = 'araba', HEDEF = 'hedef'; // sil adımında arabanın kendi rengi / müşterinin istediği renk
const TARIF = {
  yikama: [adim('sil', 'sunger', 'Köpükle', 'Süngeri basılı tutup arabanın her yerinde gezdir.', { kir: '#8a6a44', c: '#f4f6fb' }),
    adim('sil', 'hortum', 'Durula', 'Köpüğü suyla akıt.', { kir: '#f4f6fb', c: EL_CAR }), adim('sil', 'bez', 'Kurula', 'Su lekesi kalmasın, bezle kurula.', { kir: '#9fd2ee', c: EL_CAR, parla: 1 })],
  cam: [adim('sil', 'bez', 'Camı temizle', 'Film tutsun diye camı tertemiz sil.', { kir: '#b8a27a', c: '#3a4660' }), adim('zaman', 'rakle', 'Filmi hizala', 'İbre yeşildeyken tıkla, film camın kenarına otursun.', { hits: 2 }),
    adim('sil', 'rakle', 'Kabarcıkları al', 'Raklayı gezdir, hava kabarcığı kalmasın.', { kir: '#9cb4d8', c: '#1b2130' }), adim('tut', 'fon', 'Kurut', 'Isı tabancasını basılı tut, yeşil alanda bırak.', { lo: .55, hi: .7, u: [120, ' °C'] })],
  patlak: [adim('tut', 'kriko', 'Arabayı kaldır', 'Basılı tut, teker yerden kesilince (yeşil) bırak.', { lo: .5, hi: .68, u: [30, ' cm'] }),
    adim('tik', 'kit', 'Çiviyi bul', 'Lastikteki çiviyi bul, üstüne tıklayıp sök.', { lay: 'civi' }), adim('tut', 'komp', 'Havayı bas', 'Basınç 2,2 bara gelince bırak.', { lo: .64, hi: .72, u: [3.2, ' bar'] })],
  lastik: [adim('tik', 'bijon', 'Bijonları gevşet', 'Çapraz sırayla gevşet: numaraları takip et.', { lay: 'teker', n: 5, order: 1 }), adim('tut', 'kriko', 'Arabayı kaldır', 'Teker yerden kesilince bırak.', { lo: .5, hi: .66, u: [30, ' cm'] }),
    adim('tik', 'bijon', 'Yeni lastiği tak', 'Bijonları yine çapraz sırayla sık.', { lay: 'teker', n: 5, order: 1 }), adim('tut', 'komp', 'Hava bas', 'Basınç 2,2 bara gelince bırak.', { lo: .64, hi: .71, u: [3.2, ' bar'] })],
  balans: [tesAdim('balans'), adim('zaman', 'olcer', 'Sol rot', 'İbre yeşildeyken tıkla.', { hits: 2, w: .14 }), adim('zaman', 'olcer', 'Sağ rot', 'İbre yeşildeyken tıkla.', { hits: 2, w: .12 }),
    adim('tik', 'pense', 'Balans ağırlığı', 'Jantın işaretli iki yerine ağırlık tak.', { lay: 'teker', n: 2 })],
  yag: [tesAdim('yag'), adim('tik', 'k17', 'Tapayı sök', 'Karterin altındaki tapayı çevirerek sök.', { lay: 'tek', turns: 3 }), adim('tasi', 'kap', 'Yağı boşalt', 'Kabı damlanın altında tut. Yere damlarsa puan düşer.', { dur: 6 }),
    adim('tik', 'filtre', 'Filtreyi değiştir', 'Eski filtreyi çevirerek sök.', { lay: 'tek', turns: 4, renk: '#2f7fd6' }), adim('tut', 'huni', 'Yağı doldur', 'Çubuktaki iki çizginin arasında bırak.', { lo: .62, hi: .74, u: [5, ' L'] }),
    adim('sil', 'bez', 'Kontrol', 'Dökülen yağı sil, motoru temiz teslim et.', { kir: '#3b2a12', c: '#59616f', az: 1 })],
  aku: [tesAdim('aku'), adim('tik', 'k13', 'Kutupları sök', 'Önce eksi (siyah), sonra artı (kırmızı) kutbu sök.', { lay: 'kutup', order: 1 }),
    adim('zaman', 'olcer', 'Yeni aküyü ölç', 'İbre 12,6 V çizgisindeyken tıkla.', { hits: 1, w: .1 }), adim('tik', 'k13', 'Kutupları tak', 'Bu sefer önce artı (kırmızı), sonra eksi (siyah).', { lay: 'kutup', order: 1, ters: 1 })],
  klima: [tesAdim('klima'), adim('tik', 'klima', 'Makineyi bağla', 'Mavi ve kırmızı hortumu valflere tak.', { lay: 'kutup', mavi: 1 }), adim('tut', 'klima', 'Vakumla', 'Basılı tut, ibre yeşile girince bırak.', { lo: .76, hi: .9, u: [100, ' %'] }),
    adim('tut', 'klima', 'Gaz bas', 'Gazı tam ölçüsünde bas.', { lo: .55, hi: .64, u: [800, ' g'] }), adim('zaman', 'olcer', 'Sıcaklık testi', 'Termometre 6 °C çizgisindeyken tıkla.', { hits: 1, w: .1 })],
  ses: [adim('tik', 'tornavida', 'Kapı panelini sök', 'Panel vidalarını sök.', { lay: 'sira', n: 4 }),
    adim('sira', null, 'Kabloları bağla', 'Kablo sırasını aklında tut, sonra aynı sırayla bağla.', { items: [['🔴', 'Kırmızı'], ['⚫', 'Siyah'], ['🔵', 'Mavi'], ['🟡', 'Sarı']] }),
    adim('tik', 'tornavida', 'Hoparlörü vidala', 'Hoparlörün dört vidasını sık.', { lay: 'kare', n: 4 }), adim('zaman', 'olcer', 'Bas ayarı', 'İbre yeşildeyken tıkla, bas tam otursun.', { hits: 2, w: .12 })],
  gocuk: [adim('tik', 'vantuz', 'Göçüğü çek', 'Vantuzu göçüklerin üstüne yapıştırıp çek.', { lay: 'gocuk', n: 4, turns: 2 }), adim('sil', 'zimpara', 'Zımparala', 'Çekilen yeri zımparayla düzle.', { kir: EL_CAR, c: '#b8bcc4' }),
    adim('sil', 'cila', 'Cilala', 'Cila makinesini gezdir, iz kalmasın.', { kir: '#b8bcc4', c: EL_CAR, parla: 1 })],
  boya: [adim('sil', 'zimpara', 'Zımparala', 'Eski boyayı zımparayla al.', { kir: EL_CAR, c: '#b8bcc4' }), adim('sil', 'tabanca', 'Astar at', 'Astarı her yere eşit sık.', { kir: '#b8bcc4', c: '#d9d4c8' }),
    adim('sil', 'tabanca', 'Boyayı at', 'Müşterinin istediği rengi sık.', { kir: '#d9d4c8', c: HEDEF }), adim('zaman', null, 'Fırında kurut', 'Fırın sıcaklığı yeşildeyken tıkla.', { hits: 1, w: .12 }),
    adim('sil', 'cila', 'Cilala', 'Cilayla parlat.', { kir: 'mat', c: HEDEF, parla: 1 })],
  oncam: [adim('tik', 'tornavida', 'Silecekleri sök', 'Silecek kollarının somunlarını sök.', { lay: 'sira', n: 2 }), adim('sil', 'kazima', 'Eski yapıştırıcıyı kazı', 'Kenardaki eski yapıştırıcıyı kazı.', { kir: '#2a2a2a', c: '#b8bcc4' }),
    adim('sil', 'silikon', 'Yapıştırıcı sür', 'Yeni yapıştırıcıyı boşluk kalmadan sür.', { kir: '#b8bcc4', c: '#1d1d1d' }), adim('zaman', 'vantuz', 'Camı oturt', 'İbre ortaya gelince tıkla, cam tam yerine otursun.', { hits: 1, w: .1 })],
  kaza: [adim('tik', 'k13', 'Tamponu sök', 'Tampon cıvatalarını sök.', { lay: 'sira', n: 5 }), adim('tut', 'cektirme', 'Şasiyi çek', 'Çektirmeyi basılı tut, ölçü yeşilde bırak.', { lo: .7, hi: .78, u: [40, ' mm'] }),
    adim('sil', 'macun', 'Macunla', 'Ezik yerleri macunla doldur.', { kir: '#8d96a3', c: '#e6dcc0' }), adim('sil', 'tabanca', 'Boya', 'Boyayı eşit sık.', { kir: '#e6dcc0', c: EL_CAR }),
    adim('tik', 'k13', 'Tamponu tak', 'Cıvataları numara sırasıyla sık.', { lay: 'sira', n: 5, order: 1 })],
  fren: [tesAdim('fren'), adim('tik', 'bijon', 'Tekeri sök', 'Bijonları çapraz sırayla sök.', { lay: 'teker', n: 5, order: 1 }), adim('tik', 'k13', 'Kaliperi sök', 'Kaliperin iki cıvatasını sök.', { lay: 'sira', n: 2 }),
    adim('sira', null, 'Balatayı tak', 'Parçaların sırasını aklında tut, aynı sırayla tak.', { items: [['🧱', 'İç balata'], ['🧱', 'Dış balata'], ['🌀', 'Yay'], ['📍', 'Pim']] }),
    adim('tut', 'hava', 'Havayı al', 'Pedalı pompala, kabarcık bitince (yeşil) bırak.', { lo: .8, hi: .92, u: [100, ' %'] }), adim('zaman', 'tork', 'Bijon torku', 'İbre 110 Nm çizgisindeyken tıkla.', { hits: 3, w: .1 })],
  egzoz: [tesAdim('egzoz'), adim('tik', 'k13', 'Kelepçeleri sök', 'Kelepçe somunlarını sök.', { lay: 'sira', n: 3 }), adim('zaman', 'kriko', 'Susturucuyu hizala', 'Yeni susturucu tam hizadayken tıkla.', { hits: 2, w: .12 }),
    adim('tik', 'k13', 'Kelepçeleri sık', 'Numara sırasıyla sık.', { lay: 'sira', n: 3, order: 1 }), adim('zaman', 'olcer', 'Ses testi', 'Desibel yeşildeyken tıkla.', { hits: 1, w: .1 })],
  debriyaj: [tesAdim('debriyaj'), adim('tik', 'k17', 'Şanzıman cıvataları', 'Şanzımanı tutan cıvataları sök.', { lay: 'sira', n: 6 }), adim('tut', 'kriko', 'Şanzımanı indir', 'Yavaşça indir, yeşilde bırak.', { lo: .5, hi: .62, u: [40, ' cm'] }),
    adim('sira', null, 'Seti diz', 'Parçaların sırasını aklında tut, aynı sırayla tak.', { items: [['💿', 'Disk'], ['⚙️', 'Baskı'], ['🔘', 'Rulman']] }), adim('zaman', 'tork', 'Cıvata torku', 'İbre yeşildeyken tıkla.', { hits: 3, w: .09 })],
  triger: [adim('tik', 'k13', 'Kapağı sök', 'Triger kapağının cıvatalarını sök.', { lay: 'sira', n: 6 }), adim('zaman', 'olcer', 'İşaretleri hizala', 'Kasnak işareti oka gelince tıkla.', { hits: 2, w: .08 }),
    adim('tik', 'pense', 'Kayışı tak', 'Kayışı kasnaklara numara sırasıyla geçir.', { lay: 'kare', n: 4, order: 1 }), adim('tut', 'tork', 'Gerdir', 'Kayış gerginliği yeşilde bırak.', { lo: .6, hi: .68, u: [50, ' Nm'] }),
    adim('zaman', 'olcer', 'Çalıştır', 'Devir yeşildeyken tıkla.', { hits: 1, w: .1 })],
  nitro: [adim('tik', 'k13', 'Tüpü sabitle', 'Tüp kelepçelerini sık.', { lay: 'sira', n: 4 }),
    adim('sira', null, 'Hortumları bağla', 'Hortum sırasını aklında tut, aynı sırayla bağla.', { items: [['🧯', 'Tüp'], ['🔌', 'Selenoid'], ['💧', 'Nozul'], ['🌀', 'Manifold']] }),
    adim('tut', 'komp', 'Basınç ayarı', 'Basınç yeşil alanda bırak.', { lo: .68, hi: .75, u: [1400, ' psi'] }), adim('zaman', 'olcer', 'Test', 'Nitro düğmesine yeşilde bas.', { hits: 2, w: .08 })],
  motor: [tesAdim('motor'), adim('tut', 'vinc', 'Motoru indir', 'Vinci yavaşça indir, yeşilde bırak.', { lo: .55, hi: .64, u: [80, ' cm'] }), adim('tik', 'k13', 'Silindir kapağı', 'Kapak cıvatalarını numara sırasıyla sök.', { lay: 'kare', n: 8, order: 1 }),
    adim('sira', null, 'Parçaları diz', 'Sırayı aklında tut, aynı sırayla diz.', { items: [['🥫', 'Piston'], ['⭕', 'Segman'], ['🦴', 'Biyel'], ['🌗', 'Yatak'], ['🟫', 'Conta']] }),
    adim('zaman', 'tork', 'Kapak torku', 'İbre yeşildeyken tıkla.', { hits: 4, w: .07 }), adim('tut', 'huni', 'Yağ doldur', 'İki çizginin arasında bırak.', { lo: .62, hi: .72, u: [5, ' L'] }), adim('zaman', 'olcer', 'Çalıştır', 'Devir yeşildeyken tıkla.', { hits: 1, w: .08 })],
};

// Şimdilik her işte tek mini oyun: tarifteki şu adım oynanır, alet hazır gelir, ayarlar yumuşatılır
const TEK = { yikama: 0, cam: 2, patlak: 1, lastik: 0, balans: 1, yag: 2, aku: 1, klima: 3, ses: 2, gocuk: 0, boya: 2, oncam: 3, kaza: 1, fren: 4, egzoz: 1, debriyaj: 3, triger: 1, nitro: 2, motor: 2 };
function tekAdim(id) {
  if (typeof OYUN !== 'undefined' && OYUN[id]) return Object.assign({}, OYUN[id]); // kendi oyunu olan işler
  const s = Object.assign({}, TARIF[id][TEK[id] || 0]);
  if (s.act === 'zaman') { s.hits = Math.min(2, s.hits || 1); s.w = Math.max(.16, s.w || .12); }
  if (s.act === 'tut') { s.lo -= .04; s.hi += .04; }
  if (s.act === 'tik') { s.turns = 1; if (s.lay === 'kare' && s.n > 4) s.n = 4; }
  return s;
}
const karistir = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const yildiz = q => q >= .93 ? 4 : q >= .8 ? 3 : q >= .6 ? 2 : 1;

function openElisi(bay) {
  const b = bay.job, j = jobFor(b.id, b.m), steps = [tekAdim(b.id)];
  const lazim = [...new Set(steps.map(s => s.tool).filter(Boolean))], tepsi = karistir([...lazim, ...karistir(Object.keys(ALET).filter(k => !lazim.includes(k))).slice(0, Math.max(2, 7 - lazim.length))]);
  openPanel(j.name, `<div class="el"><div class="el-ust"><span id="elsteps" class="el-steps"></span><span class="el-sure"><b id="elzaman">0:00</b> <i id="elkombo"></i></span></div>
    <p class="el-q" id="elhow"></p><div id="elteshis"></div><canvas id="mini"></canvas>
    <div class="el-tepsi" id="eltepsi">${tepsi.map(k => `<button data-act="eltool" data-id="${k}"><i>${ALET[k][0]}</i>${ALET[k][1]}</button>`).join('')}</div>
    <div class="el-alt"><span>İşçilik <b id="elq">%100</b></span><span class="el-yil" id="elyil">★★★★</span><span id="elbah"></span><button data-act="miniskip">Ekibe bırak</button></div></div>`, 'elisi');
  const cv = $('mini'), w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = w * dpr; cv.height = h * dpr;
  mg = { bay: bay.id, job: b, j, steps, w, h, dpr, g: cv.getContext('2d'), t: 0, down: false, x: w / 2, y: h / 2, marks: [], i: -1, puan: [], kombo: 0, enKombo: 0, alet: steps[0].tool, yazi: [], el: 1,
    tick(dt) { if (this.r && this.r.tick) this.r.tick(dt); this.yazi = this.yazi.filter(y => (y.l -= dt) > 0); const z = $('elzaman'); if (z) { const s = Math.floor(this.t); z.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; } },
    draw(g) { if (this.r) this.r.draw(g); if (this.r && !this.hazir()) { g.fillStyle = 'rgba(11,14,27,.55)'; g.fillRect(0, 0, this.w, this.h); yaz(g, 'Önce aşağıdan doğru aleti seç', this.w / 2, this.h / 2, 22, '#ffc629'); }
      this.yazi.forEach(y => { g.globalAlpha = Math.min(1, y.l * 2); yaz(g, y.t, y.x, y.y - (1.2 - y.l) * 40, 24, y.c); g.globalAlpha = 1; }); },
    hazir() { const s = this.steps[this.i]; return !s || !s.tool || this.alet === s.tool; },
    press(x, y) { if (!this.r) return; if (!this.hazir()) { sfx('no'); return; } if (this.r.press) this.r.press(x, y); },
    drag(x, y) { if (this.r && this.hazir() && this.r.drag) this.r.drag(x, y); },
    release(x, y) { if (this.r && this.hazir() && this.r.release) this.r.release(x, y); },
  };
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * w / r.width, (e.clientY - r.top) * h / r.height]; };
  cv.onpointerdown = e => { if (!mg) return; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* yapay olay */ } [mg.x, mg.y] = at(e); mg.down = true; mg.press(mg.x, mg.y); };
  cv.onpointermove = e => { if (!mg) return; const [x, y] = at(e); if (mg.down) mg.drag(x, y); mg.x = x; mg.y = y; };
  cv.onpointerup = cv.onpointercancel = e => { if (!mg || !mg.down) return; mg.down = false; [mg.x, mg.y] = at(e); mg.release(mg.x, mg.y); };
  cv.onlostpointercapture = () => birak();
  sonraki();
}
// Parmak/fare kalkınca basılı hal her durumda bırakılsın: kanvas dışında, telefon dokunuşu iptal edince, sekme değişince
function birak() { if (!mg || !mg.down) return; mg.down = false; if (mg.release) mg.release(mg.x, mg.y); }
['pointerup', 'pointercancel', 'touchend', 'touchcancel', 'mouseup', 'blur'].forEach(t => window.addEventListener(t, birak));
document.addEventListener('visibilitychange', birak);
function yaz(g, t, x, y, px, c) { g.font = `900 ${px}px "Segoe UI", Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = '#14182e'; g.strokeText(t, x, y); g.fillStyle = c || '#fff'; g.fillText(t, x, y); }
const elRenk = (c, m) => c === EL_CAR ? m.job.c : c === HEDEF ? (m.job.to || m.job.c) : c === 'mat' ? shade(m.job.to || m.job.c, .62) : c;
function elUI() {
  const m = mg; if (!m || !$('elsteps')) return;
  $('elsteps').innerHTML = m.steps.map((s, i) => `<span class="${i < m.i ? 'ok' : i === m.i ? 'now' : ''}">${i + 1} ${s.ad}${i < m.i ? ' ✓' : ''}</span>`).join('');
  const s = m.steps[m.i]; $('elhow').innerHTML = s ? `<b>${s.ad}:</b> ${s.how}` : '';
  $('eltepsi').hidden = true; $('elsteps').style.visibility = m.steps.length > 1 ? '' : 'hidden'; $('eltepsi').querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.dataset.id === m.alet));
  const q = elQ(m); $('elq').textContent = `%${Math.round(q * 100)}`; $('elyil').textContent = '★'.repeat(yildiz(q)) + '☆'.repeat(4 - yildiz(q));
  $('elbah').innerHTML = `Bahşiş +${fmt(Math.round(jobPay(m.j) * CRAFT_BONUS * q))} ${COIN}`; $('elkombo').textContent = m.kombo >= 2 ? `Kombo x${m.kombo}` : '';
}
const elQ = m => { if (!m.puan.length) return 1; const a = m.puan.reduce((x, y) => x + y, 0) / m.puan.length; return Math.max(0, Math.min(1, a + Math.min(.08, m.enKombo * .015))); };
function adimBitti(p) {
  const m = mg; if (!m || m.bitti) return; p = Math.max(0, Math.min(1, p)); m.puan.push(p);
  if (p >= .85) { m.kombo++; m.enKombo = Math.max(m.enKombo, m.kombo); } else m.kombo = 0;
  m.yazi.push({ t: p >= .93 ? (m.kombo >= 2 ? `Usta işi! x${m.kombo}` : 'Usta işi!') : p >= .7 ? 'Temiz!' : p >= .45 ? 'İdare eder' : 'Olmadı', x: m.w / 2, y: m.h * .3, l: 1.2, c: p >= .7 ? '#5dff72' : p >= .45 ? '#ffc629' : '#ff6b5a' });
  sfx(p >= .7 ? 'coin' : 'no'); m.r = null; m.bekle = setTimeout(sonraki, 650);
}
function sonraki() {
  const m = mg; if (!m) return; m.i++; m.down = false;
  if (m.i >= m.steps.length) { m.bitti = true; elUI(); endMini(elQ(m)); return; }
  const s = m.steps[m.i]; m.r = KOS[s.act](s, m); elUI();
  $('elteshis').innerHTML = s.act === 'teshis' ? teshisHtml(m) : '';
}
function teshisHtml(m) {
  const d = m.tes = m.tes || Object.assign({}, pick(TESHIS[m.steps[m.i].id])), sira = d.sira = d.sira || karistir([0, 1, 2]), tam = kolay(0);
  return `<div class="el-obd">${(tam ? d.veri : d.veri.slice(0, 1)).map(v => `&gt; ${v}`).join('<br>')}${tam ? '' : '<br><small>Teşhis cihazın yok, 5. seviyede açılır. Şimdilik tek ölçüm var.</small>'}</div>
    <div class="el-sebep">${sira.map(i => `<button data-act="elcause" data-id="${i}" class="${(d.yanlis || []).includes(i) ? 'yok' : ''}"><i>${d.sec[i][0]}</i>${d.sec[i][1]}</button>`).join('')}</div>`;
}
const ELISI_ACT = {
  eltool: d => { const m = mg; if (!m || !m.steps) return; const s = m.steps[m.i]; m.alet = d.id; if (s && s.tool && d.id !== s.tool) { m.ceza = (m.ceza || 0) + 1; m.yazi.push({ t: 'Bu alet olmaz', x: m.w / 2, y: m.h * .25, l: 1, c: '#ff6b5a' }); sfx('no'); if (m.r) m.r.pen = (m.r.pen || 0) + .08; } else sfx('shift'); elUI(); },
  elcause: d => { const m = mg; if (!m || !m.tes || m.bitti) return; const i = +d.id, t = m.tes; if (i === t.ok) { if (!(t.yanlis || []).length) { m.job.ad = (m.job.ad || 0) + .25; toast('Doğru teşhis! Ücret +%25'); } $('elteshis').innerHTML = ''; adimBitti(1 - (t.yanlis || []).length * .3); }
    else { (t.yanlis = t.yanlis || []).push(i); sfx('no'); $('elteshis').innerHTML = teshisHtml(m); } },
};

// Adım çeşitleri: her biri kendi sahnesini çizer, bitince adimBitti(puan) der
const KOS = {
  teshis(s, m) {
    return { draw(g) { const { w, h } = m; g.fillStyle = '#2c3f8f'; g.beginPath(); g.roundRect(w * .3, h * .18, w * .4, h * .64, 16); g.fill(); g.fillStyle = '#0d1326'; g.fillRect(w * .33, h * .25, w * .34, h * .36);
      g.strokeStyle = '#38e0ff'; g.lineWidth = 2.5; g.beginPath(); for (let i = 0; i <= 40; i++) g.lineTo(w * .34 + i * w * .008, h * .43 + Math.sin(i * .7 + m.t * 4) * h * .1 * (i % 9 < 5 ? 1 : .3)); g.stroke(); yaz(g, 'TEŞHİS', w / 2, h * .72, 18, '#fff'); } };
  },
  tik(s, m) {
    const { w, h } = m, cx = w / 2, cy = h / 2, R = Math.min(w, h) * .4, turns = kolay(1) ? 1 : s.turns || 2, P = [];
    const lay = s.lay;
    if (lay === 'teker' || lay === 'civi') { if (lay === 'civi') { const a = Math.random() * 6.28; P.push([cx + Math.cos(a) * R * .86, cy + Math.sin(a) * R * .86, 9]); } else for (let i = 0; i < s.n; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / s.n; P.push([cx + Math.cos(a) * R * .3, cy + Math.sin(a) * R * .3, 15]); } }
    else if (lay === 'tek') P.push([cx, cy + 10, 34]);
    else if (lay === 'kutup') P.push([cx - w * .12, cy - h * .12, 22], [cx + w * .12, cy - h * .12, 22]);
    else if (lay === 'gocuk') for (let i = 0; i < s.n; i++) P.push([w * (.22 + .56 * (i + .5) / s.n) + rnd(-20, 20), h * rnd(.35, .7), 26]);
    else if (lay === 'kare') { const c = Math.ceil(s.n / 2); for (let i = 0; i < s.n; i++) P.push([cx + ((i % c) - (c - 1) / 2) * 92, cy + (Math.floor(i / c) - .5) * 92, 17]); }
    else for (let i = 0; i < s.n; i++) P.push([cx + (i - (s.n - 1) / 2) * Math.min(96, w * .8 / s.n), cy, 17]);
    let sira = P.map((p, i) => i); // tıklama sırası
    if (s.order) { if (lay === 'teker' && s.n === 5) sira = [0, 2, 4, 1, 3]; else if (lay === 'kutup') sira = s.ters ? [1, 0] : [0, 1]; else if (lay === 'kare') sira = s.n === 8 ? [1, 6, 2, 5, 0, 7, 3, 4] : [0, 3, 1, 2]; else sira = karistir(sira); }
    const B = P.map(([x, y, r], i) => ({ x, y, r, got: 0, no: sira.indexOf(i) + 1, rot: 0 })); let next = 1;
    return { pen: 0,
      press(x, y) { const b = B.find(b => b.got < turns && Math.hypot(x - b.x, y - b.y) < b.r + 14); if (!b) return;
        if (s.order && b.no !== next) { this.pen += .12; sfx('no'); m.yazi.push({ t: 'Sıra yanlış', x: b.x, y: b.y - 40, l: .9, c: '#ff6b5a' }); return; }
        b.got++; b.rot += 1; sfx('shift'); spark(b.x, b.y, '#ffc629', 6); if (b.got >= turns) { next++; spark(b.x, b.y, '#5dff72', 10); }
        if (B.every(b => b.got >= turns)) adimBitti(1 - this.pen); },
      tick(dt) { B.forEach(b => { b.rot = Math.max(0, b.rot - dt * 4); }); },
      draw(g) {
        if (lay === 'teker' || lay === 'civi') { circle(g, cx, cy, R, '#1b1d22', '#0b0d12', 4); for (let i = 0; i < 28; i++) { const a = i / 28 * 6.28; g.strokeStyle = '#2c2f36'; g.lineWidth = 5; g.beginPath(); g.moveTo(cx + Math.cos(a) * R * .8, cy + Math.sin(a) * R * .8); g.lineTo(cx + Math.cos(a) * R * .97, cy + Math.sin(a) * R * .97); g.stroke(); }
          circle(g, cx, cy, R * .62, '#c3c9d2', '#7d8592', 3); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i + .5) * 1.2566; circle(g, cx + Math.cos(a) * R * .5, cy + Math.sin(a) * R * .5, R * .07, '#8d96a3'); } circle(g, cx, cy, R * .12, '#59616f'); }
        else if (lay === 'kutup') { g.fillStyle = '#2a2d34'; g.beginPath(); g.roundRect(cx - w * .2, cy - h * .1, w * .4, h * .45, 14); g.fill(); yaz(g, s.mavi ? 'KLİMA VALFLERİ' : '12V 60Ah', cx, cy + h * .14, 20, '#ffc629'); }
        else if (lay === 'gocuk' || lay === 'sira' || lay === 'kare') { g.fillStyle = lay === 'gocuk' ? elRenk(EL_CAR, m) : '#59616f'; g.beginPath(); g.roundRect(w * .08, h * .16, w * .84, h * .68, 22); g.fill(); g.strokeStyle = '#14182e'; g.lineWidth = 3; g.stroke(); }
        else { g.fillStyle = '#4a5160'; g.beginPath(); g.roundRect(w * .22, h * .14, w * .56, h * .62, 18); g.fill(); g.strokeStyle = '#14182e'; g.lineWidth = 3; g.stroke(); }
        B.forEach(b => { const ok = b.got >= turns;
          if (lay === 'gocuk') { if (!ok) { const gr = g.createRadialGradient(b.x, b.y, 2, b.x, b.y, b.r * 1.6); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(b.x, b.y, b.r * 1.6, 0, 7); g.fill(); } }
          else if (lay === 'kutup') { circle(g, b.x, b.y, b.r, ok ? '#3a3e48' : b.x < cx ? (s.mavi ? '#2f7fd6' : '#1d1d1d') : '#e4432f', '#0b0d12', 3); yaz(g, s.mavi ? (b.x < cx ? 'L' : 'H') : b.x < cx ? '−' : '+', b.x, b.y, 22, '#fff'); }
          else if (lay === 'civi') { if (!ok) { g.strokeStyle = '#d5dae0'; g.lineWidth = 3; g.beginPath(); g.moveTo(b.x - 5, b.y - 5); g.lineTo(b.x + 5, b.y + 5); g.stroke(); circle(g, b.x - 5, b.y - 5, 4, '#e8edf2'); if (Math.sin(m.t * 5) > .6) circle(g, b.x, b.y, 14, null, 'rgba(255,255,255,.35)', 2); } }
          else nut(g, b.x, b.y, b.r, ok ? '#6fdc7a' : s.renk || '#f4f6fb', b.rot);
          if (!ok && turns > 1 && b.got) { g.strokeStyle = '#ffc629'; g.lineWidth = 4; g.beginPath(); g.arc(b.x, b.y, b.r + 8, -Math.PI / 2, -Math.PI / 2 + b.got / turns * 6.28); g.stroke(); }
          if (s.order && !ok && lay !== 'kutup') yaz(g, String(b.no), b.x + b.r + 10, b.y - b.r - 8, 16, b.no === next ? '#ffc629' : '#c5cce2'); });
        if (turns > 1) yaz(g, `Her cıvata ${turns} tık`, w / 2, h - 18, 14, '#c5cce2'); }
    };
  },
  tut(s, m) {
    const { w, h } = m, lo = s.lo, hi = s.hi; let v = 0, hold = 0, bitti = false;
    const gx = w * .72, gy = h * .1, gh = h * .8, gw = 46;
    return {
      press() { if (bitti) return; hold = 0; sfx('shift'); },
      release() { if (bitti) return; if (v >= lo && v <= hi) { bitti = true; adimBitti(1 - Math.abs(v - (lo + hi) / 2) / (hi - lo) * .3); } else if (v > hi) { bitti = true; adimBitti(Math.max(.15, 1 - (v - hi) * 5)); } },
      tick(dt) { if (bitti || !m.down || !m.hazir()) return; hold += dt; v = Math.min(1, v + dt * (.06 + hold * .14)); if (v >= 1) { bitti = true; adimBitti(.15); } },
      draw(g) {
        const [ic] = ALET[s.tool] || ['⏱️']; g.font = '120px "Segoe UI Emoji", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ic, w * .36, h * .48 + (m.down ? Math.sin(m.t * 30) * 3 : 0));
        g.fillStyle = '#14182e'; g.beginPath(); g.roundRect(gx, gy, gw, gh, 10); g.fill();
        g.fillStyle = 'rgba(93,255,114,.35)'; g.fillRect(gx, gy + gh * (1 - hi), gw, gh * (hi - lo)); g.strokeStyle = '#5dff72'; g.lineWidth = 2; g.strokeRect(gx, gy + gh * (1 - hi), gw, gh * (hi - lo));
        g.fillStyle = v > hi ? '#ff6b5a' : '#ffc629'; g.fillRect(gx + 8, gy + gh * (1 - v), gw - 16, gh * v);
        const u = s.u || [100, ' %']; yaz(g, `${(v * u[0]).toLocaleString('tr-TR', { maximumFractionDigits: u[0] < 10 ? 1 : 0 })}${u[1]}`, gx + gw / 2, gy + gh + 16, 18, '#fff');
        yaz(g, m.down ? 'Bırakmayı unutma!' : v > 0 ? 'Az kaldıysa kısa kısa bas' : 'Basılı tut', w * .36, h * .88, 18, '#c5cce2'); }
    };
  },
  zaman(s, m) {
    const { w, h } = m, gen = (s.w || .12) * (kolay(2) ? 1.3 : 1); let p = 0, yon = 1, hit = 0, z = rnd(.15, .85 - gen), sall = 0; const hiz = .55 + (s.hits || 1) * .05 + (s.w ? (.14 - s.w) * 4 : 0);
    return { pen: 0,
      press() { if (p >= z && p <= z + gen) { hit++; sfx('coin'); spark(w * .1 + p * w * .8, h * .5, '#5dff72', 10); if (hit >= (s.hits || 1)) { adimBitti(1 - this.pen); return; } z = rnd(.1, .9 - gen); } else { this.pen += .15; sall = .3; sfx('no'); } },
      tick(dt) { p += yon * dt * hiz; if (p > 1) { p = 1; yon = -1; } if (p < 0) { p = 0; yon = 1; } sall = Math.max(0, sall - dt); },
      draw(g) { const x0 = w * .1 + (sall ? Math.sin(m.t * 80) * 6 : 0), bw = w * .8, y = h * .44;
        g.fillStyle = '#14182e'; g.beginPath(); g.roundRect(x0, y, bw, 40, 12); g.fill(); g.fillStyle = 'rgba(93,255,114,.5)'; g.fillRect(x0 + z * bw, y, gen * bw, 40); g.strokeStyle = '#5dff72'; g.lineWidth = 2; g.strokeRect(x0 + z * bw, y, gen * bw, 40);
        g.fillStyle = '#fff'; g.fillRect(x0 + p * bw - 3, y - 12, 6, 64); yaz(g, `${hit} / ${s.hits || 1}`, w / 2, y - 40, 22, '#ffc629'); yaz(g, 'Yeşildeyken tıkla', w / 2, y + 80, 16, '#c5cce2');
        const [ic] = ALET[s.tool] || ['🔥']; g.font = '54px "Segoe UI Emoji", Arial'; g.fillText(ic, w * .1 + 20, h * .18); }
    };
  },
  tasi(s, m) {
    const { w, h } = m, D = []; let t = 0, gel = 0, tut = 0, kac = 0, son = 0;
    return {
      tick(dt) { if (!m.hazir()) return; t += dt; gel += dt; const sx = w / 2 + Math.sin(t * .9) * w * .28 + Math.sin(t * 2.3) * w * .07;
        if (t < s.dur && gel > .1) { gel = 0; D.push({ x: sx, y: h * .3 }); }
        D.forEach(d => { d.y += dt * 300; }); for (let i = D.length - 1; i >= 0; i--) { const d = D[i]; if (d.y > h * .78) { if (Math.abs(d.x - m.x) < 46) tut++; else { kac++; spark(d.x, h * .9, '#a0701f', 3); } D.splice(i, 1); } }
        if (t >= s.dur && !D.length && !son) { son = 1; adimBitti(tut / Math.max(1, tut + kac) * 1.05); } },
      draw(g) { g.fillStyle = '#2a2f3d'; g.beginPath(); g.roundRect(20, 10, w - 40, h * .26, 18); g.fill(); const sx = w / 2 + Math.sin(t * .9) * w * .28 + Math.sin(t * 2.3) * w * .07;
        g.fillStyle = '#4a5160'; g.beginPath(); g.roundRect(w * .2, h * .12, w * .6, h * .12, 10); g.fill(); circle(g, sx, h * .28, 8, '#d5dae0', '#14182e', 2);
        D.forEach(d => circle(g, d.x, d.y, 5, '#a0701f'));
        const kx = m.x; g.fillStyle = '#2f7fd6'; g.beginPath(); g.moveTo(kx - 48, h * .78); g.lineTo(kx + 48, h * .78); g.lineTo(kx + 38, h * .93); g.lineTo(kx - 38, h * .93); g.closePath(); g.fill(); g.strokeStyle = '#14182e'; g.lineWidth = 3; g.stroke();
        const k = Math.min(1, t / s.dur); g.fillStyle = '#14182e'; g.fillRect(w - 50, h * .35, 24, h * .5); g.fillStyle = '#a0701f'; g.fillRect(w - 47, h * .35 + h * .5 * (1 - k), 18, h * .5 * k);
        yaz(g, `Boşalan %${Math.round(k * 100)}`, w - 70, h * .3, 14, '#fff'); if (kac) yaz(g, `Yere damlayan: ${kac}`, 110, h * .9, 14, '#ff9a8a'); }
    };
  },
  sil(s, m) {
    const { w, h } = m, az = s.az, x0 = w * (az ? .25 : .1), y0 = h * (az ? .25 : .14), bw = w * (az ? .5 : .8), bh = h * (az ? .5 : .72), C = 30, Rw = 16, cw = bw / C, ch = bh / Rw, kir = new Uint8Array(C * Rw).fill(1); let n = C * Rw, t = 0, son = 0;
    const temiz = (x, y) => { for (let j = 0; j < Rw; j++) for (let i = 0; i < C; i++) { const k = j * C + i; if (kir[k] && Math.hypot(x0 + (i + .5) * cw - x, y0 + (j + .5) * ch - y) < 38) { kir[k] = 0; n--; } } if (Math.random() < .3) spark(x, y, elRenk(s.c, m), 2); if (n / (C * Rw) < .07 && !son) { son = 1; adimBitti(1 - Math.max(0, t - (az ? 4 : 7)) * .04); } };
    return { press: temiz, drag: temiz, tick(dt) { if (m.hazir() && !son) t += dt; },
      draw(g) { g.save(); g.beginPath(); g.roundRect(x0, y0, bw, bh, 26); g.clip(); g.fillStyle = elRenk(s.c, m); g.fillRect(x0, y0, bw, bh);
        if (s.parla) { g.fillStyle = 'rgba(255,255,255,.22)'; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x0 + bw * (.15 + i * .3), y0); g.lineTo(x0 + bw * (.25 + i * .3), y0); g.lineTo(x0 + bw * (.12 + i * .3), y0 + bh); g.lineTo(x0 + bw * (.02 + i * .3), y0 + bh); g.fill(); } }
        g.fillStyle = elRenk(s.kir, m); for (let j = 0; j < Rw; j++) for (let i = 0; i < C; i++) if (kir[j * C + i]) g.fillRect(x0 + i * cw - .5, y0 + j * ch - .5, cw + 1, ch + 1); g.restore();
        g.strokeStyle = '#14182e'; g.lineWidth = 3; g.beginPath(); g.roundRect(x0, y0, bw, bh, 26); g.stroke();
        const [ic] = ALET[s.tool] || ['🧽']; g.font = '40px "Segoe UI Emoji", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ic, m.x, m.y);
        yaz(g, `%${Math.round((1 - n / (C * Rw)) * 100)}`, w - 50, 26, 20, '#ffc629'); }
    };
  },
  sira(s, m) {
    const { w, h } = m, L = s.items, kart = karistir(L.map((x, i) => i)), kw = Math.min(130, (w - 40) / L.length - 12); let next = 0, goster = 3.2;
    const kx = i => w / 2 + (i - (L.length - 1) / 2) * (kw + 12);
    return { pen: 0,
      press(x, y) { if (goster > 0) { goster = 0; return; } const i = kart.findIndex((k, j) => k >= next && Math.abs(x - kx(j)) < kw / 2 && y > h * .52 && y < h * .52 + 110); if (i < 0) return;
        if (kart[i] === next) { next++; sfx('shift'); spark(kx(i), h * .6, '#5dff72', 8); if (next >= L.length) adimBitti(1 - this.pen); } else { this.pen += .15; sfx('no'); m.yazi.push({ t: 'Sıra bu değil', x: kx(i), y: h * .5, l: .9, c: '#ff6b5a' }); } },
      tick(dt) { if (m.hazir()) goster -= dt; },
      draw(g) { yaz(g, goster > 0 ? `Sırayı aklında tut (${Math.ceil(goster)})` : 'Aynı sırayla tıkla', w / 2, 24, 18, '#ffc629');
        L.forEach((it, i) => { const x = w / 2 + (i - (L.length - 1) / 2) * (kw + 12); g.fillStyle = i < next ? '#24452f' : '#242c4d'; g.beginPath(); g.roundRect(x - kw / 2, 46, kw, 80, 10); g.fill(); g.strokeStyle = '#38436d'; g.lineWidth = 2; g.stroke();
          yaz(g, String(i + 1), x - kw / 2 + 14, 60, 13, '#c5cce2'); if (goster > 0 || i < next) { g.font = '28px "Segoe UI Emoji", Arial'; g.textAlign = 'center'; g.fillText(it[0], x, 80); yaz(g, it[1], x, 108, 13, '#fff'); } else yaz(g, '?', x, 86, 30, '#59618a'); });
        if (goster <= 0) kart.forEach((k, j) => { if (k < next) return; const x = kx(j); g.fillStyle = '#2c3560'; g.beginPath(); g.roundRect(x - kw / 2, h * .52, kw, 110, 12); g.fill(); g.strokeStyle = '#ffc629'; g.lineWidth = 2; g.stroke();
          g.font = '38px "Segoe UI Emoji", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(L[k][0], x, h * .52 + 42); yaz(g, L[k][1], x, h * .52 + 86, 14, '#fff'); }); }
    };
  },
};
