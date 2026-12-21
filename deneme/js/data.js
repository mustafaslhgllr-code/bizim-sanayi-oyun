'use strict';
// Oyunun bütün ayarları burada: fiyat, süre, seviye değiştirmek için sadece bu dosya yeterli.

// body / cabin: yandan profil, arkadan öne [uzunluk, yükseklik] (1 birim = 1 kare)
const MODELS = {
  broadway: { name: 'Renault 9 Broadway', desc: 'Emektar aile arabası', price: 600, lvl: 1, perf: 60, W: 1.2, wheels: [-0.542, 0.597], r: 0.222, img: 'broadway', rims: true,
    body: [[-0.99,0.16],[-0.99,0.62],[-0.66,0.73],[-0.46,0.99],[0.13,1.01],[0.2,1],[0.4,0.73],[0.93,0.59],[0.99,0.42],[0.99,0.14]], cabin: [[-0.12, 0.97], [-0.1, 0.99], [0.02, 0.99], [0.04, 0.97]] },
  vosvos: { name: 'Volkswagen Vosvos', desc: 'Kaplumbağa, paslı ama keyifli', price: 1500, lvl: 2, perf: 72, W: 1.18, wheels: [-0.49, 0.576], r: 0.244, img: 'vosvos', rims: true,
    body: [[-0.93,0.16],[-0.93,0.62],[-0.8,0.64],[-0.46,1.04],[-0.33,1.11],[-0.07,1.13],[0.2,1.06],[0.33,0.79],[0.6,0.75],[0.73,0.67],[0.86,0.52],[0.93,0.37],[0.93,0.14]], cabin: [[-0.12, 1.09], [-0.1, 1.11], [0.02, 1.11], [0.04, 1.09]] },
  murat: { name: 'Tofaş Murat 131', desc: 'Mahallenin köşeli efsanesi', price: 3500, lvl: 3, perf: 95, W: 1.19, wheels: [-0.468, 0.626], r: 0.234, img: 'murat', rims: true,
    body: [[-0.99,0.16],[-0.99,0.62],[-0.73,0.73],[-0.46,1.03],[0.13,1.03],[0.27,0.96],[0.46,0.69],[0.93,0.64],[0.99,0.42],[0.99,0.14]], cabin: [[-0.12, 1.0], [-0.1, 1.02], [0.02, 1.02], [0.04, 1.0]] },
  r12: { name: 'Renault 12 Toros', desc: 'Köy yolu, şehir yolu fark etmez', price: 7000, lvl: 4, perf: 112, W: 1.19, wheels: [-0.51, 0.578], r: 0.23, img: 'r12', rims: true,
    body: [[-0.99,0.16],[-0.99,0.62],[-0.73,0.71],[-0.53,0.96],[-0.4,1.03],[0.13,1.01],[0.46,0.7],[0.99,0.58],[0.99,0.14]], cabin: [[-0.12, 0.99], [-0.1, 1.01], [0.02, 1.01], [0.04, 0.99]] },
  i20: { name: 'Hyundai i20 N', desc: 'Küçük gövde, sıcak kan', price: 15000, lvl: 6, perf: 170, W: 1.27, wheels: [-0.614, 0.556], r: 0.235, img: 'i20', rims: true,
    body: [[-0.99,0.16],[-0.99,0.62],[-0.93,0.81],[-0.86,0.85],[-0.73,1.01],[-0.07,1.06],[0.2,0.98],[0.46,0.75],[0.73,0.67],[0.93,0.55],[0.99,0.22],[0.99,0.14]], cabin: [[-0.12, 1.02], [-0.1, 1.04], [0.02, 1.04], [0.04, 1.02]] },
  leon: { name: 'Seat Leon Cupra', desc: 'İspanyol ateşi, turbo sesi', price: 28000, lvl: 8, perf: 230, W: 1.27, wheels: [-0.585, 0.541], r: 0.242, img: 'leon', rims: true,
    body: [[-0.99,0.16],[-0.99,0.62],[-0.93,0.84],[-0.66,1.03],[-0.13,1.06],[0.07,1.02],[0.46,0.73],[0.93,0.58],[0.99,0.48],[0.99,0.14]], cabin: [[-0.12, 1.02], [-0.1, 1.04], [0.02, 1.04], [0.04, 1.02]] },
  clio: { name: 'Renault Clio V6', desc: 'Arka koltuğun yerinde motor var', price: 55000, lvl: 11, perf: 310, W: 1.29, wheels: [-0.624, 0.548], r: 0.241, img: 'clio', rims: true,
    body: [[-0.93,0.16],[-0.93,0.62],[-0.86,0.77],[-0.8,0.98],[0,1.03],[0.13,0.99],[0.4,0.75],[0.8,0.6],[0.93,0.47],[0.93,0.14]], cabin: [[-0.12, 0.99], [-0.1, 1.01], [0.02, 1.01], [0.04, 0.99]] },
  audi: { name: 'Audi A6', desc: 'Takım elbiseli yol canavarı', price: 80000, lvl: 12, perf: 360, W: 1.33, wheels: [-0.573, 0.637], r: 0.258, img: 'audi', rims: true,
    body: [[-1.06,0.16],[-1.06,0.62],[-0.86,0.75],[-0.46,0.95],[-0.07,0.98],[0.13,0.93],[0.46,0.69],[0.8,0.64],[1.06,0.53],[1.06,0.14]], cabin: [[-0.12, 0.94], [-0.1, 0.96], [0.02, 0.96], [0.04, 0.94]] },
  bmw: { name: 'BMW M4', desc: 'Arkadan iter, yana kayar', price: 110000, lvl: 13, perf: 430, W: 1.32, wheels: [-0.554, 0.633], r: 0.263, img: 'bmw', rims: true,
    body: [[-1.06,0.16],[-1.06,0.62],[-0.86,0.74],[-0.33,0.95],[0,0.95],[0.13,0.91],[0.4,0.7],[0.73,0.67],[0.93,0.58],[1.06,0.47],[1.06,0.14]], cabin: [[-0.12, 0.92], [-0.1, 0.94], [0.02, 0.94], [0.04, 0.92]] },
  merco: { name: 'Mercedes-AMG S63', desc: 'Patron koltuğu, V8 gürültüsü', price: 150000, lvl: 14, perf: 490, W: 1.34, wheels: [-0.573, 0.663], r: 0.268, img: 'merco', rims: true,
    body: [[-1.13,0.16],[-1.13,0.62],[-1.06,0.72],[-0.86,0.74],[-0.46,0.96],[0,0.98],[0.2,0.9],[0.46,0.69],[1.06,0.56],[1.13,0.33],[1.13,0.14]], cabin: [[-0.12, 0.95], [-0.1, 0.97], [0.02, 0.97], [0.04, 0.95]] },
  g63:     { name: 'Mercedes-AMG G63', desc: 'Kare kasa, yandan egzoz, dağ tepe dinlemez', price: 175000, lvl: 14, perf: 505, W: 1.37, wheels: [-0.559, 0.61], r: 0.313, img: 'g63', rims: true,
    body: [[-1.06,0.16],[-1.06,1.0],[-0.99,1.02],[-0.88,1.26],[-0.2,1.28],[0.2,1.26],[0.3,1.05],[0.4,0.89],[0.46,0.84],[0.99,0.78],[1.06,0.47],[1.06,0.14]], cabin: [[-0.12, 1.25], [-0.1, 1.27], [0.02, 1.27], [0.04, 1.25]] },
  amggt:   { name: 'Mercedes-AMG GT', desc: 'Uzun kaput, kısa popo, V8 homurtusu', price: 215000, lvl: 15, perf: 545, W: 1.36, wheels: [-0.569, 0.626], r: 0.249, img: 'amggt', rims: true,
    body: [[-1.06,0.16],[-1.06,0.57],[-0.93,0.64],[-0.73,0.74],[-0.46,0.87],[-0.27,0.89],[0,0.81],[0.2,0.64],[0.27,0.6],[0.53,0.59],[0.86,0.55],[1.06,0.45],[1.06,0.14]], cabin: [[-0.12, 0.86], [-0.1, 0.88], [0.02, 0.88], [0.04, 0.86]] },
  amggtr:  null, // aşağıda: AMG GT'nin yeşil GT R hali
  f458:    { name: 'Ferrari 458 Spider', desc: 'Üstü açık, V8, kırmızı rüya', price: 250000, lvl: 16, perf: 570, W: 1.34, wheels: [-.663, .523], r: .27, img: 'f458',
    body: [[-1.06,.16],[-1.07,.69],[-.66,.73],[-.2,.84],[-.1,.66],[.02,.66],[.08,.86],[.33,.7],[.8,.57],[1.05,.42],[1.06,.14]], cabin: [[-.12,.64],[-.1,.66],[.02,.66],[.04,.64]] },
  mclaren: { name: 'McLaren 720S', desc: 'Pistten kaçmış, plaka takmış', price: 320000, lvl: 17, perf: 620, W: 1.34, wheels: [-0.641, 0.523], r: 0.256, img: 'mclaren', rims: true,
    body: [[-1.06,0.16],[-1.06,0.62],[-0.99,0.72],[-0.8,0.63],[-0.66,0.64],[-0.13,0.84],[0.07,0.84],[0.2,0.79],[0.33,0.61],[0.8,0.52],[1.06,0.36],[1.06,0.14]], cabin: [[-0.12, 0.81], [-0.1, 0.83], [0.02, 0.83], [0.04, 0.81]] },
  lambo: { name: 'Lamborghini Veneno', desc: 'Dünyada bir avuç var, biri sende', price: 450000, lvl: 18, perf: 680, W: 1.38, wheels: [-0.613, 0.527], r: 0.266, img: 'lambo', rims: true,
    body: [[-1.13,0.16],[-1.13,0.62],[-1.06,0.84],[-0.13,0.88],[0.2,0.8],[0.53,0.61],[0.86,0.52],[1.06,0.32],[1.13,0.1],[1.13,0.14]], cabin: [[-0.12, 0.84], [-0.1, 0.86], [0.02, 0.86], [0.04, 0.84]] },
  bugatti: { name: 'Bugatti Chiron', desc: 'On altı silindir, sınır yok', price: 150, gem: true, worth: 600000, lvl: 25, perf: 720, W: 1.36, wheels: [-0.605, 0.575], r: 0.25, img: 'bugatti', rims: true,
    body: [[-1.06,0.16],[-1.06,0.62],[-0.93,0.64],[-0.4,0.83],[-0.13,0.87],[0.13,0.84],[0.4,0.72],[0.53,0.61],[0.93,0.53],[0.99,0.47],[1.06,0.28],[1.06,0.14]], cabin: [[-0.12, 0.83], [-0.1, 0.85], [0.02, 0.85], [0.04, 0.83]] },
};
const COLORS = ['#e4432f','#f58a1f','#ffc629','#6cb644','#1f9a8a','#2f7fd6','#2c3f8f','#8450b8','#e86a9e','#f4efe2','#9aa5b1','#2a2d34'];
const COLOR_NAMES = ['Kırmızı', 'Turuncu', 'Sarı', 'Yeşil', 'Petrol yeşili', 'Mavi', 'Lacivert', 'Mor', 'Pembe', 'Krem', 'Gri', 'Siyah'], colorName = c => COLOR_NAMES[COLORS.indexOf(c)] || 'Özel renk';
const RIMS = [{ name: 'Fabrika rengi', price: 0 }, { name: 'Füme', price: 400 }, { name: 'Beyaz', price: 700 }, { name: 'Altın', price: 2500 }, { name: 'Siyah', price: 600 }, { name: 'Bronz', price: 900 }, { name: 'Kırmızı', price: 800 }, { name: 'Mavi', price: 800 }];
const STRIPES = [null, '#ffffff', '#1d2230', '#ffc629', '#e4432f', '#2f7fd6', '#6cb644', '#ff5fa8'];
const NEONS = [null, '#18d4ff', '#ff2fc4', '#4dff2a', '#ff9a1a', '#f2f6ff', '#a03cff', '#ff2a2a', '#2f5bff'];

// Motor gücü sekmesindeki parçalar. k: fiyat payı (arabanın fiyatına göre), g: kademe başına yüzde güç, e: güç dışındaki etkisi, lv: kademe adları
const UPGRADES = {
  engine: { name: 'Motor', k: .1, min: 150, g: 12, info: 'Arabanın kalbi. İçini güçlendirdikçe beygir artar.', lv: ['Dövme piston', 'Çelik biyel', 'Spor eksantrik', 'Büyük supap', 'Yarış bloğu'] },
  turbo:  { name: 'Turbo', k: .16, min: 220, g: 8, info: 'Motora zorla hava basar, en çok güç veren parçalardan.', lv: ['Küçük turbo', 'Orta boy turbo', 'Büyük turbo', 'Çift turbo'] },
  nitro:  { name: 'NOS', k: .15, min: 150, e: n => `${(n * .8).toLocaleString('tr-TR')} sn ateşleme`, info: 'Yarışta NİTRO düğmesine basınca araba bir süre fırlar.', lv: ['Tek tüp NOS', 'Çift tüp NOS', 'Direkt enjeksiyon'] },
  ecu:    { name: 'Yazılım', k: .07, min: 120, g: 4, info: 'Motorun beynini yeniden ayarlar, boşta duran gücü açar.', lv: ['Stage 1', 'Stage 2', 'Stage 3 yarış'] },
  hava:   { name: 'Hava emiş', k: .05, min: 80, g: 3, info: 'Motor daha rahat nefes alır.', lv: ['Spor hava filtresi', 'Soğuk hava kiti', 'Karbon emme'] },
  yakit:  { name: 'Yakıt', k: .05, min: 90, g: 3, info: 'Güçlenen motora yetecek kadar benzin gönderir.', lv: ['Güçlü pompa', 'Büyük enjektör', 'Yarış yakıt sistemi'] },
  sogut:  { name: 'Soğutma', k: .04, min: 80, g: 2, info: 'Motor serin kalır, gücünü kaybetmez.', lv: ['Geniş radyatör', 'Intercooler', 'Yağ soğutucu'] },
  mani:   { name: 'Manifold', k: .06, min: 100, g: 3, info: 'Yanmış gazı motordan hızla atar. Egzoz ucundan ayrıdır.', lv: ['Spor manifold', 'Çelik header', 'Titanyum header'] },
  sanz:   { name: 'Şanzıman', k: .1, min: 150, e: n => `Vites %${n * 18} hızlı`, info: 'Vites geçişi kısalır, yarışta yeşil bölge de genişler.', lv: ['Kısa vites kolu', 'Güçlü dişliler', 'Sıralı vites', 'Çift kavrama'] },
  debri:  { name: 'Debriyaj', k: .05, min: 90, e: n => `1. vites +%${n * 5}`, info: 'Gücü tekere kaydırmadan aktarır, ilk kalkış sertleşir.', lv: ['Spor debriyaj', 'Hafif volan', 'Yarış debriyajı'] },
  tires:  { name: 'Lastik', k: .1, min: 150, e: n => `Tutuş +%${n * 5}`, info: 'Yere daha iyi yapışır, kalkışta patinaj yapmaz.', lv: ['Spor lastik', 'Geniş taban', 'Yumuşak hamur', 'Yarı slick', 'Drag lastiği'] },
  sus:    { name: 'Süspansiyon', k: .05, min: 90, e: n => `Tutuş +%${(n * 2.5).toLocaleString('tr-TR')}`, info: 'Araba kalkarken çökmez, lastiğin tutuşunu artırır.', lv: ['Spor yay', 'Coilover', 'Yarış takımı'] },
  hafif:  { name: 'Hafifletme', k: .08, min: 120, e: n => `Hızlanma +%${n * 2}`, info: 'Araba ne kadar hafifse o kadar çabuk hızlanır.', lv: ['Boşaltılmış iç mekân', 'Karbon kaput', 'Karbon gövde'] },
};
Object.values(UPGRADES).forEach(u => { u.max = u.lv.length; });
const UP_GROUPS = [['Beygir artıran parçalar', ['engine', 'turbo', 'ecu', 'hava', 'yakit', 'sogut', 'mani']], ['Hızlandıran parçalar', ['nitro', 'sanz', 'debri', 'tires', 'sus', 'hafif']]];
const zeroUp = () => Object.fromEntries(Object.keys(UPGRADES).map(k => [k, 0]));
const upPower = c => Object.entries(UPGRADES).reduce((a, [k, u]) => a + (u.g || 0) * (c.up[k] || 0), 0) / 100;

// AMG GT R: aynı model, fabrikadan Green Hell Magno yeşili, siyah jant ve karbon egzozla gelir (kanat yok, mağaza resmiyle aynı)
MODELS.amggtr = Object.assign({}, MODELS.amggt, { name: 'Mercedes-AMG GT R', desc: 'Yeşil cehennem. Nürburgring canavarı', price: 340000, lvl: 22, perf: 585, c: '#64bf2c', fab: { c: '#64bf2c', rim: 4, egz: 4 } });
const JOBS = [
  { id: 'yikama', name: 'Yıkama',            icon: '🧽', sec: 10,    coins: 20,   xp: 2,   lvl: 1, st: 'yikama', say: 'Araba çamurdan görünmüyor usta.' },
  { id: 'patlak', name: 'Patlak tamiri',     icon: '🩹', sec: 30,    coins: 38,   xp: 4,   lvl: 1, st: 'lstand', lift: 1, say: 'Sağ arka sürekli hava kaçırıyor.' },
  { id: 'yag',    name: 'Yağ değişimi',      icon: '🛢️', sec: 45,    coins: 55,   xp: 5,   lvl: 3, st: 'bay', lift: 1, say: 'Panelde yağdanlık işareti yandı.' },
  { id: 'aku',    name: 'Akü değişimi',      icon: '🔋', sec: 90,    coins: 80,   xp: 8,   lvl: 6, st: 'elek', say: 'Sabahları marş basmıyor, farlar sönük.' },
  { id: 'lastik', name: 'Lastik değişimi',   icon: '🛞', sec: 180,   coins: 120,  xp: 12,  lvl: 3, st: 'lstand', lift: 1, say: 'Yağmurda kayıyor, dişler bitmiş.' },
  { id: 'balans', name: 'Rot balans ayarı',  icon: '🎯', sec: 300,   coins: 170,  xp: 17,  lvl: 4, st: 'lstand', lift: 1, say: 'Direksiyonu bırakınca sağa çekiyor.' },
  { id: 'fren',   name: 'Fren bakımı',       icon: '🛑', sec: 600,   coins: 260,  xp: 25,  lvl: 5, st: 'bay', lift: 1, say: 'Durmak isteyince ciyak ciyak ötüyor.' },
  { id: 'gocuk',  name: 'Göçük düzeltme',    icon: '🔨', sec: 900,   coins: 340,  xp: 33,  lvl: 9, st: 'kabin', say: 'Otoparkta kapıma vurup kaçmışlar.' },
  { id: 'klima',  name: 'Klima gazı',        icon: '❄️', sec: 1200,  coins: 410,  xp: 40,  lvl: 7, st: 'elek', say: 'Havalandırmadan sıcak üflüyor.' },
  { id: 'boya',   name: 'Boya',              icon: '🎨', sec: 1800,  coins: 520,  xp: 50,  lvl: 10, st: 'kabin', say: 'Bu renkten sıkıldım, yenisini istiyorum.' },
  { id: 'oncam',  name: 'Ön cam değişimi',   icon: '🪟', sec: 2700,  coins: 690,  xp: 66,  lvl: 11, st: 'kabin', say: 'Yolda taş sıçradı, boydan boya çatladı.' },
  { id: 'egzoz',  name: 'Egzoz',             icon: '💨', sec: 3600,  coins: 850,  xp: 80,  lvl: 10, st: 'bay', lift: 1, say: 'Traktör gibi ses çıkarıyor.' },
  { id: 'debriyaj', name: 'Debriyaj değişimi', icon: '🦶', sec: 7200, coins: 1300, xp: 120, lvl: 12, st: 'bay', lift: 1, say: 'Vitese zor geçiyor, yokuşta kaçırıyor.' },
  { id: 'triger', name: 'Triger kayışı',     icon: '⛓️', sec: 10800, coins: 1700, xp: 155, lvl: 14, st: 'tezgah', lift: 1, say: 'Yüz bini devirdi, kayış kopmadan bak.' },
  { id: 'cam',    name: 'Cam filmi',         icon: '🕶️', sec: 14400, coins: 2000, xp: 180, lvl: 13, st: 'kabin', say: 'İçerisi sera gibi, güneş yakıyor.' },
  { id: 'kaza',   name: 'Kaza onarımı',      icon: '🚑', sec: 21600, coins: 2700, xp: 235, lvl: 16, st: 'kabin', say: 'Dün çarptılar, önü komple içeri girdi.' },
  { id: 'ses',    name: 'Ses sistemi',       icon: '🔊', sec: 28800, coins: 3200, xp: 280, lvl: 17, st: 'elek', say: 'Müzik teneke gibi, bas hiç yok.' },
  { id: 'nitro',  name: 'Nitro montajı',     icon: '🚀', sec: 43200, coins: 4200, xp: 360, lvl: 19, st: 'tezgah', lift: 1, say: 'Işıklarda herkesi geride bırakmak istiyorum.' },
  { id: 'motor',  name: 'Motor toplama',     icon: '⚙️', sec: 86400, coins: 6500, xp: 550, lvl: 22, st: 'tezgah', lift: 1, say: 'Arkadan mavi duman atıyor, çekişten düştü.' },
];
const CRAFT_BONUS = .5; // kusursuz işçiliğe verilen ek ücret, işçilik düştükçe azalır

// Arabanın parçaları. w: toplam durumdaki payı, fix: ucuz tamir, swap: yenisiyle değişim
const PARTS = {
  motor:   { name: 'Motor', icon: '⚙️', w: .22, info: 'Arabanın kalbi. Yıpranırsa yarışta gücü düşer.', fix: { name: 'Yağ, filtre, buji', game: 'torque' }, swap: { name: 'Motor yenileme', game: 'torque' } },
  sanz:    { name: 'Şanzıman', icon: '🕹️', w: .12, info: 'Gücü tekerleklere taşır. Bozuksa vites zor geçer.', fix: { name: 'Debriyaj ayarı', game: 'torque' }, swap: { name: 'Debriyaj seti', game: 'torque' } },
  fren:    { name: 'Frenler', icon: '🛑', w: .12, info: 'Balata diski sıkıştırıp durdurur. Ötüyorsa balata bitmiştir.', fix: { name: 'Disk taşlama', game: 'torque' }, swap: { name: 'Balata ve disk', game: 'torque' } },
  lastik:  { name: 'Lastikler', icon: '🛞', w: .1, info: 'Dişi biten lastik kayar, yarışta kalkışı bozar.', fix: { name: 'Yama ve balans', game: 'bolts', cap: 75 }, swap: { name: '4 yeni lastik', game: 'bolts' } },
  alt:     { name: 'Süspansiyon', icon: '🪛', w: .1, info: 'Çukurları yumuşatır. Bozuksa araba yalpalar.', fix: { name: 'Rot ayarı', game: 'torque' }, swap: { name: 'Yeni amortisör', game: 'torque' } },
  elektrik:{ name: 'Elektrik', icon: '🔋', w: .08, info: 'Akü marşa basar, kablolar far ve sinyali çalıştırır.', fix: { name: 'Kablo onarımı', game: 'wires' }, swap: { name: 'Akü ve tesisat', game: 'wires' } },
  kaporta: { name: 'Kaporta', icon: '🔨', w: .14, info: 'Göçük ve pas. Boyadan önce düzeltilmesi gerekir.', fix: { name: 'Göçük düzeltme', game: 'dent' }, swap: { name: 'Kapı, çamurluk', game: 'torque' } },
  boya:    { name: 'Boya', icon: '🎨', w: .12, info: 'Solmuş boya arabayı ucuz gösterir. Pasta cila hafif matlığı alır.', fix: { name: 'Pasta cila', game: 'polish' }, swap: { name: 'Komple boya', game: 'spray' } },
};
const jobById = id => JOBS.find(j => j.id === id);

// price bir sayı ya da (kaç tane var) => fiyat. lvl: ilk tanesinin seviyesi, adim: her yeni tane için kaç seviye daha gerekir
const ITEMS = {
  yikama:  { name: 'Yıkama yeri', w: 2, d: 3, price: n => [150, 900, 3500, 9000][n] || 20000, lvl: 1, adim: 4, max: 4, work: true, st: 1, info: 'Hızlı yıkama, en ucuz iş' },
  lstand:  { name: 'Lastik standı', w: 2, d: 3, price: n => [200, 1200, 4500, 11000][n] || 25000, lvl: 2, adim: 4, max: 4, work: true, st: 1, info: 'Patlak, lastik, rot balans' },
  bay:     { name: 'Servis lifti', w: 2, d: 3, price: n => [400, 1500, 5000, 12000, 25000, 45000, 70000, 100000][n] || 150000, lvl: 3, adim: 3, max: 8, work: true, st: 1, info: 'Yağ, fren, egzoz, debriyaj' },
  elek:    { name: 'Elektrik ve teşhis', w: 2, d: 3, price: n => [900, 4000, 12000, 30000][n] || 60000, lvl: 6, adim: 4, max: 4, work: true, st: 1, info: 'Akü, klima, ses sistemi' },
  kabin:   { name: 'Kaporta ve boya kabini', w: 2, d: 3, price: n => [3000, 12000, 35000, 80000][n] || 150000, lvl: 9, adim: 4, max: 4, work: true, st: 1, info: 'Göçük, boya, ön cam, cam filmi, kaza' },
  tezgah:  { name: 'Motor tezgâhı', w: 2, d: 3, price: n => [15000, 50000, 120000, 250000][n] || 400000, lvl: 14, adim: 4, max: 4, work: true, st: 1, info: 'Triger, nitro, motor toplama' },
  park:    { name: 'Sergi yeri', w: 2, d: 3, price: n => 300 * Math.max(1, n), lvl: 2, adim: 3, max: 10, work: true, info: 'Kendi arabanı sergile' },
  saksi:   { name: 'Saksı', w: 1, d: 1, price: 60, charm: 1, lvl: 1 },
  lastikler:{ name: 'Lastik yığını', w: 1, d: 1, price: 80, charm: 1, lvl: 2 },
  varil:   { name: 'Yağ varili', w: 1, d: 1, price: 90, charm: 1, lvl: 3 },
  dolap:   { name: 'Takım dolabı', w: 1, d: 1, price: 150, charm: 2, lvl: 4 },
  cay:     { name: 'Çay ocağı', w: 1, d: 1, price: 250, charm: 3, lvl: 5 },
  kanepe:  { name: 'Bekleme koltuğu', w: 2, d: 1, price: 300, charm: 3, lvl: 6 },
  kedi:    { name: 'Sanayi kedisi', w: 1, d: 1, price: 8, gem: true, charm: 8, lvl: 2, gizli: true }, // mağazadan kalktı, eski kayıtlarda durur
  otomat:  { name: 'Gazoz otomatı', w: 1, d: 1, price: 500, charm: 4, lvl: 8 },
  masa:    { name: 'Langırt', w: 2, d: 1, price: 800, charm: 5, lvl: 10 },
  neon:    { name: 'Neon tabela', w: 1, d: 1, price: 1200, charm: 7, lvl: 12 },
  atari:   { name: 'Atari makinesi', w: 1, d: 1, price: 1500, charm: 8, lvl: 14 },
  vitrin:  { name: 'Kupa vitrini', w: 1, d: 1, price: 3000, charm: 12, lvl: 16 },
  fiskiye: { name: 'Fıskiye', w: 2, d: 2, price: 6000, charm: 18, lvl: 18 },
  heykel:  { name: 'Altın araba heykeli', w: 2, d: 2, price: 40, gem: true, charm: 30, lvl: 20 },
};

const FLOORS = [
  { name: 'Beton', a: '#c9c6bd', b: '#c1beb4', price: 0 },
  { name: 'Dama', a: '#f2ead8', b: '#3c4660', price: 800, lvl: 3 },
  { name: 'Kırmızı karo', a: '#d9705a', b: '#cd634e', price: 1500, lvl: 6 },
  { name: 'Ahşap', a: '#c9935a', b: '#bd874f', price: 2500, lvl: 9 },
  { name: 'Petrol karo', a: '#57a6a1', b: '#4c9893', price: 4000, lvl: 12 },
];
const WALLS = [
  { name: 'Krem', c: '#f0dfb8', t: '#d8493a', price: 0 },
  { name: 'Mavi', c: '#8fc1e0', t: '#2c3f8f', price: 600, lvl: 2 },
  { name: 'Nane', c: '#a9d9b8', t: '#1f7a6a', price: 1200, lvl: 5 },
  { name: 'Tuğla', c: '#c8694e', t: '#f0dfb8', price: 2500, lvl: 8 },
  { name: 'Gece', c: '#3b4566', t: '#ffc629', price: 4000, lvl: 11 },
];
const EXPANSIONS = [
  { size: 10 }, { size: 12, price: 1500, lvl: 3 }, { size: 14, price: 8000, lvl: 6 },
  { size: 16, price: 30000, lvl: 10 }, { size: 18, price: 100000, lvl: 14 },
];
const STAFF = [
  { name: 'Çırak Can', price: 300, lvl: 1 }, { name: 'Kalfa Selin', price: 1500, lvl: 4 },
  { name: 'Usta Rıza', price: 6000, lvl: 7 }, { name: 'Elektrikçi Nur', price: 20000, lvl: 10 },
  { name: 'Motorcu Hakkı', price: 60000, lvl: 13 },
];
const STAFF_CUT = .08; // her çalışan işleri %8 kısaltır

const RIVALS = [
  { name: 'Acemi Ali', car: 'broadway', c: '#9aa5b1', perf: 52, skill: .25, prize: 150 },
  { name: 'Kurye Ece', car: 'vosvos', c: '#f58a1f', perf: 72, skill: .4, prize: 300 },
  { name: 'Dolmuşçu Cemal', car: 'r12', c: '#2f7fd6', perf: 95, skill: .5, prize: 550 },
  { name: 'Nakliyeci Sabri', car: 'broadway', c: '#6cb644', perf: 125, skill: .55, prize: 900 },
  { name: 'Şahbaz Murat', car: 'murat', c: '#f4efe2', perf: 165, skill: .65, prize: 1600 },
  { name: 'Virajcı Derya', car: 'i20', c: '#e86a9e', perf: 215, skill: .7, prize: 3000 },
  { name: 'Dağ Kartalı', car: 'leon', c: '#2c3f8f', perf: 285, skill: .75, prize: 5500 },
  { name: 'Boğa Bekir', car: 'bmw', c: '#e4432f', perf: 385, skill: .82, prize: 10000 },
  { name: 'Gece Kuşu Mira', car: 'mclaren', c: '#8450b8', perf: 530, skill: .88, prize: 20000 },
  { name: 'Efsane Usta', car: 'bugatti', c: '#2a2d34', perf: 760, skill: .95, prize: 50000 },
];
const FUEL_MAX = 5, FUEL_MS = 4 * 60e3;

// Sırayla verilen görevler. v: ilerleme, n: hedef, how: nasıl yapılır, go: açıklamadaki düğmenin götürdüğü yer
const QUESTS = [
  { t: 'İlk 3 işini bitir', how: 'Yolda bekleyen müşterinin arabasına tıkla, boş lifte alınır. Süre dolunca lifte tıklayıp paranı topla.', go: 'job', n: 3, v: s => s.stats.total, coins: 80 },
  { t: 'Garaja bir saksı koy', how: 'Mağazada Dekor kısmından saksıyı al, sonra garajda boş bir yere tıklayıp koy.', go: 'decor', n: 1, v: s => countItems('saksi'), coins: 100 },
  { t: 'Toplam 8 iş bitir', how: 'Yolda bekleyen müşterinin arabasına tıkla, boş lifte alınır. Süre dolunca lifte tıklayıp paranı topla.', go: 'job', n: 8, v: s => s.stats.total, coins: 150 },
  { t: '3 müşteri işini elinle yap', how: 'Arabayı lifte alınca açılan küçük oyunu kendin oyna. Açılmazsa dolu lifte tıklayıp "Elinle yap" de.', go: 'job', n: 3, v: s => s.stats.hand, coins: 200, gems: 1 },
  { t: 'Atölyede 2 tamir yap', how: 'Arabalar menüsünde arabanın altındaki Atölye düğmesine bas, eskiyen bir parçayı tamir et.', go: 'cars', n: 2, v: s => s.stats.repairs, coins: 250, gems: 1 },
  { t: 'İlk çırağını işe al', how: 'Mağazada Ekip kısmından işe al. Her çalışan bütün işleri kısaltır.', go: 'staff', n: 1, v: s => s.staff, coins: 200 },
  { t: 'Bir yarış kazan', how: 'Gazla ibreyi yeşil bantta tut, yeşil yanınca VİTES düğmesine basıp kalk. Lambalar yeşil olunca vites at. İlk rakip en kolayı.', go: 'race', n: 1, v: s => s.stats.wins, coins: 250, gems: 2 },
  { t: 'Arabanın rengini değiştir', how: 'Arabalar menüsünde Modifiye düğmesine bas, boyadan yeni bir renk seç ve öde.', go: 'cars', n: 1, v: s => s.stats.paints, coins: 200 },
  { t: 'Üçüncü istasyonunu kur', how: 'Mağazada Dükkân kısmından yeni bir istasyon al (servis lifti, lastik standı...). Yer yoksa önce dükkânı büyüt.', go: 'work', n: 3, v: () => S.items.filter(i => ITEMS[i.t].st).length, coins: 300 },
  { t: 'Toplam 20 iş bitir', how: 'Yolda bekleyen müşterinin arabasına tıkla, boş lifte alınır. Süre dolunca lifte tıklayıp paranı topla.', go: 'job', n: 20, v: s => s.stats.total, coins: 500, gems: 2 },
  { t: 'İkinci arabanı al', how: 'Arabalar menüsünden sıfır araba al ya da sağdaki Hurdalık\'tan ucuza hurda al.', go: 'cars', n: 2, v: s => s.cars.length, coins: 500 },
  { t: 'Bir arabayı kusursuz yap (%98)', how: 'Atölyede arabanın bütün parçalarını tamir et ya da yenile. Durumu %98 olunca tamam.', go: 'cars', n: 98, v: s => s.stats.repairs ? Math.max(...s.cars.map(c => c.cond)) : 0, coins: 800, gems: 3 },
  { t: 'Çekiciliği 15 yap', how: 'Dekor al ve araba sergile. Saksı 1, sergilenen her araba 3 çekicilik verir.', go: 'decor', n: 15, v: () => charm(), coins: 600, gems: 2 },
  { t: 'Dükkânı büyüt', how: 'Mağazada Dükkân kısmında "Dükkânı büyüt" kartı var. İlk büyütme 3. seviyede açılır.', go: 'work', n: 1, v: s => s.exp, coins: 800, gems: 3 },
  { t: 'Motoru 3. kademeye çıkar', how: 'Arabalar menüsünde Modifiye düğmesine bas, Motor gücü sekmesinde Motor parçasını 3. kademeye çıkar.', go: 'cars', n: 3, v: s => Math.max(...s.cars.map(c => c.up.engine)), coins: 1000 },
  { t: '5 farklı rakibi yen', how: 'Rakipler sırayla açılır. Zorlanırsan modifiyedeki Motor gücü sekmesinden arabanı güçlendir.', go: 'race', n: 5, v: s => s.beaten, coins: 2000, gems: 5 },
  { t: 'Dükkâna reklam ver', how: 'Haritayı aç, sağdaki listeden bir reklam seç. En ucuzu el ilanı.', go: 'map', n: 1, v: s => s.stats.promos || 0, coins: 400, gems: 2 },
  { t: 'Haritada 4,5 puana ulaş (en az 15 yorumla)', how: 'Derdi doğru bil, işi elinle temiz yap, arabayı vaktinde teslim et.', go: 'job', n: 1, v: s => s.map.n >= 15 && rating() >= 4.5 ? 1 : 0, coins: 2500, gems: 5 },
  { t: 'Toplam 150 iş bitir', how: 'Yolda bekleyen müşterinin arabasına tıkla, boş lifte alınır. Süre dolunca lifte tıklayıp paranı topla.', go: 'job', n: 150, v: s => s.stats.total, coins: 4000, gems: 5 },
  { t: '5 arabalık koleksiyon kur', how: 'Aynı anda 5 araban olsun. Satarsan sayı düşer.', go: 'cars', n: 5, v: s => s.cars.length, coins: 8000, gems: 10 },
  { t: 'Oto galerini aç', how: 'Alttaki Galeri düğmesinden açılır.', go: 'gallery', n: 1, v: s => s.gal.open ? 1 : 0, coins: 3000, gems: 5 },
  { t: '5 araba sat', how: 'Galerindeki bilgisayardan arabana ilan ver, gelen tekliflerden birini kabul et.', go: 'gallery', n: 5, v: s => s.stats.sold, coins: 6000, gems: 5 },
  { t: 'Müzayedede bir araba sat', how: 'Galerindeki bilgisayardan arabanı müzayedeye çıkar.', go: 'gallery', n: 1, v: s => s.stats.auctions, coins: 5000, gems: 5 },
  { t: 'İlk Altın Bijon\'unu kazan', how: 'En kolayı her 5 seviyede bir gelen bijon. Diğer yollar üstteki bijon göstergesinde yazıyor.', go: 'job', n: 1, v: s => s.tok.total, coins: 5000, gems: 5 },
  { t: 'Efsane Usta\'yı yen', how: 'En son rakip. Önce diğerlerini sırayla yenmen lazım, güçlü bir araba hazırla.', go: 'race', n: 10, v: s => s.beaten, coins: 30000, gems: 30 },
];
// her görevin açıldığı seviye: erken seviyede az ve kolay görev, ilerledikçe daha zor ve daha çok ödüllü
[1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 7, 7, 6, 8, 9, 8, 10, 12, 13, 13, 14, 15, 6, 18].forEach((l, i) => { QUESTS[i].lvl = l; });
const questSlots = () => S.lvl < 4 ? 1 : S.lvl < 8 ? 2 : 3; // aynı anda kaç görev açık
