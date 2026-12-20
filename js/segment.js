'use strict';
// Müşteri segmentleri: kim ne sıklıkta gelir, ne öder, iş ne kadar sürer, nasıl konuşur. Ayar için bu tabloyu değiştirmek yeterli.
// w: geliş sıklığı, road: trafikteki sıklık, pay: ücret, time: süre, xp: tecrübe katı, tip: bahşiş verir mi
const SEGMENTS = {
  dusuk: { name: 'Düşük segment', w: 68, road: 50, pay: .8, time: .7, xp: 1, tip: false, note: 'Bahşiş bırakamaz ama duası bol' },
  orta:  { name: 'Orta segment', w: 25, road: 30, pay: 1.3, time: 1, xp: 1.2, tip: true, note: 'Hakkını öder, bahşişini de bırakır' },
  luks:  { name: 'Lüks segment', w: 5.5, road: 13, pay: 3.2, time: 2.2, xp: 2, tip: true, note: 'Burnu havada ama cüzdanı kalın' },
  s:     { name: 'S segment', w: 1.5, road: 7, pay: 6, time: 3, xp: 3, tip: true, note: 'Kaprisi de parası da sınırsız' },
};
const SEG_CARS = { dusuk: ['broadway', 'vosvos', 'murat', 'r12'], orta: ['i20', 'leon', 'clio'], luks: ['audi', 'bmw', 'merco', 'g63'], s: ['amggt', 'f458', 'mclaren', 'lambo', 'bugatti'] };
const segKey = m => Object.keys(SEG_CARS).find(k => SEG_CARS[k].includes(m)) || 'orta';
const segOf = m => SEGMENTS[segKey(m)];
function jobFor(id, m) { const j = jobById(id), s = segOf(m); return Object.assign({}, j, { sec: Math.round(j.sec * s.time), coins: Math.round(j.coins * s.pay), xp: Math.round(j.xp * s.xp), tip: s.tip }); }
// Her istasyon en çok hangi segmente bakar: ucuz istasyona ucuz araba, pahalısına pahalı araba gelir
const ST_SEG = { yikama: 'dusuk', lstand: 'dusuk', bay: 'orta', elek: 'orta', kabin: 'luks', tezgah: 's' };
function pickCar(k, need) { // k: 'w' müşteri, 'road' trafik; need: müşterinin derdi
  if (k === 'w') { // müşteri arabası: seviyende açılmış ve o işin istasyonuna uygun olmalı
    const segs = Object.keys(SEGMENTS), ust = segs.indexOf(ST_SEG[need && jobSt(need)] || 's');
    const uygun = s => SEG_CARS[s].filter(m => MODELS[m] && MODELS[m].lvl <= S.lvl);
    const L = segs.filter((s, i) => i <= ust && uygun(s).length); if (!L.length) return 'broadway';
    let roll = Math.random() * L.reduce((a, s) => a + SEGMENTS[s].w, 0);
    return pick(uygun(L.find(s => (roll -= SEGMENTS[s].w) <= 0) || L[0]));
  }
  const L = Object.keys(SEGMENTS); let roll = Math.random() * L.reduce((a, s) => a + SEGMENTS[s][k], 0);
  return pick(SEG_CARS[L.find(s => (roll -= SEGMENTS[s][k]) <= 0) || L[0]]);
}

const TALK = {
  dusuk: [['Kolay gelsin ustam, rahatsız ediyorum.', 'Elinden ne gelirse, Allah razı olsun.'], ['Hayırlı işler canım ustam.', 'Acelesi yok, sen çayını iç önce.'], ['Selamünaleyküm ustacığım.', 'Sana zahmet olacak, hakkını helal et.'], ['Ustam kurban olayım bir bak.', 'Bu araba evin ekmek teknesi.'], ['Yeğenim kolay gelsin.', 'Hanım börek yaptı, size de getirdim.']],
  orta: [['Merhaba usta.', 'Bir bakabilir misin?'], ['Kolay gelsin, müsait misiniz?', 'Yapınca haber verirsen sevinirim.'], ['Selam usta, tavsiye üzerine geldim.', 'Fiyatta da anlaşırız herhalde.'], ['İyi günler.', 'İş çıkışı alabilirsem süper olur.']],
  luks: [['Bakar mısın, sana diyorum.', 'Dokunmadan önce ellerini yıka.'], ['Normalde yetkili servise giderim.', 'Bakalım sen becerebilecek misin.'], ['Vaktim çok değerli, kısa keseceğim.', 'Koltuğa yağlı tulumla oturan olmasın.'], ['Bu mahallede başka yer bulamadım.', 'Çizersen dükkânını satsan ödeyemezsin.']],
  s: [['Bu arabaya bakmak bile senin için şereftir.', 'Parası mühim değil, sen hata yapma yeter.'], ['Benim kim olduğumu biliyor musun?', 'Ustabaşını çağır, çırakla konuşmam.'], ['Umarım daha önce böyle araba görmüşsündür.', 'O kediyi de arabamdan uzak tut.'], ['Özel şoförüm hasta, mecburen kendim geldim.', 'Tek çizik görürsem avukatım arar.']],
};
const talk = (id, m) => { const [a, b] = pick(TALK[segKey(m)]); return `${a} ${jobById(id).say} ${b}`; };
const LATE_TALK = {
  dusuk: a => `${a} sahibi mahcup mahcup soruyor: "Ustam araba hazır mıydı acaba?"`, orta: a => `${a} sahibi kapıda bekliyor, arabasını teslim et!`,
  luks: a => `${a} sahibi saatine bakıp söyleniyor: "Benim vaktim senin dükkânından pahalı!"`, s: a => `${a} sahibi bağırıyor: "Beni bekletmek ne haddine!"`,
};
const BYE = { dusuk: '"Canın sağ olsun ustam, hayırlı işler" deyip gitti', orta: '"Peki, başka sefere" deyip gitti', luks: '"Zaten buraya gelmek hataydı" deyip gitti', s: '"Ayağıma gelen fırsatı teptin" deyip gaza bastı' };
// Orta segment, reviews.js içindeki genel yorumları kullanır
const SEG_SAY = {
  dusuk: {
    top: ['Allah ne muradı varsa versin, {a} yağ gibi oldu.', 'Cebimi düşündü, işini de eksik etmedi. Adam gibi adam.', 'Ustam eline sağlık, akşam duamızda sen de varsın.', 'Bu zamanda böyle usta kalmamış. Anneme de anlattım.', 'Çay da ikram etti, para bile az aldı. Hakkını ödeyemem.', 'Dobi\'nin başını okşadım, arabam da düzeldi. Mis gibi gün.'],
    good: ['Gayet güzel oldu, kusur varsa da canı sağ olsun.', 'Ustamız elinden geleni yapmış, razıyım.', '{j} tamam, ufak bir ses var ama bizim araba zaten konuşkan.'],
    late4: ['Biraz bekledim ama çay sohbet derken geçti, sorun değil.', 'Azıcık uzadı, yoğunluk belli. Kolay gelsin ustama.'],
    late: ['Çok bekledim, kızamadım da. İşe geç kaldım ama neyse.', 'Ustam unuttu herhalde bizi. Canı sağ olsun ama üzüldüm.'],
    wrong: ['Derdimi anlatamadım herhalde, kabahat bende. Ama sorun duruyor.', 'Başka yerini yapmışlar ustam, bir daha baksan sevinirim.'],
    bad: ['Üzüldüm ustam, araba yine aynı. Param da kalmadı.', 'Emeğe saygım var ama {a} eskisinden beter oldu.'],
  },
  luks: {
    top: ['Şaşırdım. Yetkili servisten iyi yaptılar, kimseye söylemeyin.', 'Kusur aradım, bulamadım. Canım sıkıldı.', 'Fena değil. Benim standartlarıma yaklaşmışlar.', '{a} tam istediğim gibi. Ortam için aynısını diyemem.'],
    good: ['İdare eder. Kahve makineleri bile yok.', '{j} olmuş sayılır. Daha iyilerini gördüm.', 'Paramın karşılığını neredeyse aldım.'],
    late4: ['Beni beklettiler. Beni!', 'Toplantıma geç kaldım, faturayı onlara kesmeliydim.'],
    late: ['Vaktimin dakikası bu dükkândan pahalı. Rezalet.', 'Asistanım üç kere aradı, açan yok. Skandal.'],
    wrong: ['Ne dediğimi anlamamışlar. Seviye farkı olunca böyle oluyor.', 'Teşhisi yanlış, tavrı yanlış, dükkânı yanlış.'],
    bad: ['{a} bunların elinde kaldığı için ondan özür diledim.', 'Bunlar ancak el arabası tamir etsin.'],
  },
  s: {
    top: ['Arabama dokunma şerefini hak ettiler.', 'Monako\'daki ustam duymasın ama bunlar daha iyi.', '{a} kusursuz. Dükkânı satın almayı düşünüyorum.'],
    good: ['Kabul edilebilir. Benden bunu duymak büyük iltifattır.', 'Olmuş. Kırmızı halı yoktu, bir puan kırdım.'],
    late4: ['Helikopterim benden önce vardı. Kabul edilemez.'],
    late: ['Beni beklettiler! Yatım iki saat limanda kaldı.', 'Ben beklemem, beklenirim. Öğrenecekler.'],
    wrong: ['Araba benim, dert belli. Yine de becerememişler.', 'Avukatım yakında kendileriyle tanışacak.'],
    bad: ['Bu arabaya el sürenin diploması var mı acaba?', '{a} ağladı, ben ağlamadım. Çünkü zenginler ağlamaz.'],
  },
};
