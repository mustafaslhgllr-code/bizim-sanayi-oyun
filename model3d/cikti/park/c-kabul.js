// c-kabul.js — PARK kabul takımı, tek koşu: TASARIM.md bölüm 9'un K ve B sınamalarını (b-park.js, gerçek oyunda) sırayla çalıştırır,
// her aralığı denetler ve "GEÇTİ / KALDI" satırları yazar. kalan = KALDI sayısı (0 olmalı). Ayrıca:
//   - usta n=1 parkKare üstünden (çizimli) koşarken kamera ölçülür: bölüm başına ölçek (px/m) ve arabanın ekran kenarına en kötü taşması
//     (yan 8 px, üst 54 px, alt 2 px pay; eksi = içeride). Başvuru (b-park.js mod=kam): telefon 29>42, 32>40, 29>43, taşma <= -12; PC 41>60.
//   - sahte=1 ile b-park.js'in kendi sahte oyunu da koşar ("must keep passing").
// Çalıştır (telefon ve PC kamera değerleri için ikisi):
//   oyun-test.ps1 -Senaryo /model3d/cikti/park/c-kabul.js -Ad park-c-kabul-tel -Telefon -Butce 200000 -Ek "sure=190000"
//   oyun-test.ps1 -Senaryo /model3d/cikti/park/c-kabul.js -Ad park-c-kabul-pc -Boyut 1100x700 -Butce 200000 -Ek "sure=190000"
// atla=sahte,b,bugatti: o parçaları atla (hızlı deneme için).
(async () => {
  const anaBitir = T.bitir, anaQ = T.q, atla = (anaQ.get('atla') || '').split(','), sat = [], ozet = {}; let kalan = 0;
  const bak = (ad, ok, deger) => { if (!ok) kalan++; sat.push(`${ok ? 'GEÇTİ' : 'KALDI'} ${ad}: ${deger}`); };
  const J = v => JSON.stringify(v), ara = (v, a, b) => typeof v === 'number' && v >= a && v <= b;
  const kos = sorgu => new Promise(coz => {
    T.q = new URLSearchParams(sorgu); T.bitir = veri => { T.bitir = anaBitir; T.q = anaQ; coz(veri || {}); };
    const s = document.createElement('script'); s.src = '/model3d/cikti/park/b-park.js?' + Date.now() + '-' + Math.random().toString(36).slice(2);
    s.onerror = () => { T.bitir = anaBitir; T.q = anaQ; coz({ hata: 'b-park.js yüklenemedi' }); }; document.body.appendChild(s);
  });
  // b-park.js oyun satırı: "usta#0: 300 [100+100+100] | 100(0.03m 0.05° 0.05m 12.4sn T0 park faz:kart) | ..."
  const satirCoz = k => { const m = /^(\w+)#(\d+): (\S+) \[([^\]]*)\]/.exec(k) || [], bol = []; const re = /\| (\d+)\(([-\d.e]+)m ([-\d.e]+)° ([-\d.e]+)m ([-\d.e]+)sn T(\d+) (\w+) faz:(\w+)\)/g; let r;
    while ((r = re.exec(k))) bol.push({ puan: +r[1], yan: +r[2], da: +r[3], boy: +r[4], t: +r[5], temas: +r[6], bitis: r[7], faz: r[8] });
    return { bot: m[1], toplam: +m[3], bol, kotu: /OYUN BİTMEDİ|CAGRI=|#prk KALDI|turSonuc YOK/.test(k) }; };
  const KURAL = { // TASARIM.md 9 B: ortalama, her koşu en az, 150/210/255 geçen sayısı aralıkları
    usta: { ort: [290, 300], min: 280, g150: [16, 16], g210: [16, 16], g255: [16, 16] },
    orta: { ort: [232, 256], min: 205, g150: [16, 16], g210: [15, 16], g255: [1, 9] },
    acemi: { ort: [185, 212], min: 140, g150: [15, 16], g210: [0, 6], g255: [0, 0] } };
  const botDenetle = (ad, r, bots) => {
    if (!r || r.hata || !r.ozet) { bak(ad, false, 'koşu hatası: ' + (r && r.hata)); return; }
    const sat2 = (r.kosular || []).map(satirCoz);
    bak(`${ad}: hiçbir satırda OYUN BİTMEDİ / CAGRI= / #prk KALDI yok`, sat2.length > 0 && !sat2.some(x => x.kotu), sat2.filter(x => x.kotu).length + ' kötü satır');
    for (const bk of bots) { const o = r.ozet[bk], K = KURAL[bk]; if (!o) { bak(`${ad} ${bk}`, false, 'özet yok'); continue; } ozet[`${ad} ${bk}`] = o;
      const n = o.n; bak(`${ad} ${bk}: n`, n === 16 || bots.length === 1 && n >= 1, n);
      bak(`${ad} ${bk}: ortalama ${K.ort.join('-')}`, n < 16 || ara(o.ort, K.ort[0], K.ort[1]), o.ort);
      bak(`${ad} ${bk}: her koşu >= ${K.min}`, o.min >= K.min, o.min);
      if (n === 16) for (const g of ['150', '210', '255']) { const a = K['g' + g]; bak(`${ad} ${bk}: >= ${g} geçen ${a[0]}-${a[1]}`, ara(o['gec' + g], a[0], a[1]), o['gec' + g]); }
      if (bk === 'usta') { const b = sat2.filter(x => x.bot === 'usta').flatMap(x => x.bol);
        bak(`${ad} usta: her bölüm >= 90`, b.length > 0 && b.every(x => x.puan >= 90), Math.min(...b.map(x => x.puan)));
        bak(`${ad} usta: temas yok`, b.every(x => x.temas === 0), b.reduce((a, x) => a + x.temas, 0));
        bak(`${ad} usta: bölüm süresi <= 18 sn`, b.every(x => x.t <= 18), Math.max(...b.map(x => x.t)));
        bak(`${ad} usta: hepsi park ile bitti`, b.every(x => x.bitis === 'park'), b.filter(x => x.bitis !== 'park').length + ' park dışı'); } } };
  try {
    // ---------- K: kural ----------
    const k = await kos('mod=kural'), o = k.out || {};
    if (!k.out) bak('K koşusu', false, k.hata || J(k));
    else {
      const DK = [1.64, 6.55, 14.74, 40.95]; bak('K dokunusCm (±%5)', Array.isArray(o.dokunusCm) && o.dokunusCm.every((v, i) => Math.abs(v - DK[i]) <= DK[i] * .05), J(o.dokunusCm));
      bak('K geriDokunusCm -6,0..-6,9 ve vites -1', ara(o.geriDokunusCm, -6.9, -6) && o.vites === -1, `${o.geriDokunusCm}, ${o.vites}`);
      const dv = o.duvar || {}; bak('K duvar: temas 1, ceza 10, v 0, burun 0-5 cm', dv.temas === 1 && dv.ceza === 10 && dv.v === 0 && ara(dv.burunBoslukCm, 0, 5), J(dv));
      bak('K disaridaPark: surus, hazir false', o.disaridaPark && o.disaridaPark.faz === 'surus' && o.disaridaPark.hazir === false, J(o.disaridaPark));
      const dn = o.donus || {}; bak('K stKilit 1', Math.abs(o.stKilit - 1) < 1e-3, o.stKilit);
      bak('K donus: -17,6±0,6°, yarıçap 3,416±0,02, temas 1', Math.abs(dn.derece + 17.6) <= .6 && Math.abs(dn.yaricap - 3.416) <= .02 && dn.temas === 1, J(dn));
      const su = o.sure || {}; bak('K sure: kart, sure, puan 0, t 90', su.faz === 'kart' && su.bitis === 'sure' && su.puan === 0 && Math.abs(su.t - 90) < .02, J(su));
      bak('K cikis: ilk Esc sürer, ikincisi biter (cagri 1, [0,0,0])', o.cikisIlkBasista === 'sürüyor' && o.cikis && o.cikis.bitti === true && o.cikis.cagri === 1 && J(o.cikis.sonuc) === '[0,0,0]', `${o.cikisIlkBasista} ${J(o.cikis)}`);
      const IP = [[100, [60, 16, 10, 8, 6]], [84, [60, 7, 6, 5, 6]], [45, [60, 0, 0, 0, 0]]], is = o.isinlama || [];
      IP.forEach(([pu, p], i) => { const x = is[i] || {}; bak(`K isinlama ${i + 1}: hazir, puan ${pu}, ${p.join('/')}`, x.hazir === true && x.puan === pu && x.p && J([x.p.ic, x.p.ort, x.p.aci, x.p.der, x.p.sure]) === J(p), x.p ? `${x.hazir} ${x.puan} ${[x.p.ic, x.p.ort, x.p.aci, x.p.der, x.p.sure].join('/')}` : J(x)); });
      const bt = o.bitis || {}; bak('K bitis: bitti, cagri 1, 229, [100,84,45], ozet+ipucu, #prk yok', bt.bitti === true && bt.cagri === 1 && bt.puan === 229 && J(bt.sonuc) === '[100,84,45]' && J(bt.ek) === '["ozet","ipucu"]' && bt.prkKaldi === false, J(bt));
    }
    // ---------- B: botlar ----------
    if (!atla.includes('b')) botDenetle('B', await kos('mod=oyun&b=usta,orta,acemi&n=16&adim=1'), ['usta', 'orta', 'acemi']);
    if (!atla.includes('bugatti')) { const r = await kos('mod=oyun&b=usta&n=16&adim=1&m=bugatti'); botDenetle('B bugatti', r, ['usta']); const u = r.ozet && r.ozet.usta; bak('B bugatti usta: her koşu >= 275', !!u && u.min >= 275, u && u.min); }
    // ---------- usta n=1, parkKare üstünden (çizimli) + kamera ----------
    const kam = {}, eK = parkKare;
    window.parkKare = now => { eK(now); const d = prk; if (!d || d.faz !== 'surus') return; const z = d.dz, K = d.kam, B = d.B, s = d.sek;
      const m = kam[d.bolum] || (kam[d.bolum] = { sMin: K.sMin, sMax: K.sMax, bas: K.s, enAz: 1e9, enCok: 0, son: 0, tasma: -1e9 }), co = Math.cos(d.th), si = Math.sin(d.th);
      m.enAz = Math.min(m.enAz, K.s); m.enCok = Math.max(m.enCok, K.s); m.son = K.s;
      for (const [u, v] of [[s.x0, -s.hw], [s.x1, -s.hw], [s.x1, s.hw], [s.x0, s.hw]]) { const X = K.cx + (d.x + co * u - si * v - B.kam.x) * K.s, Y = K.cy + (d.y + si * u + co * v - B.kam.y) * K.s; m.tasma = Math.max(m.tasma, 8 - X, X - (z.w - 8), 54 - Y, Y - (z.h - 2)); } };
    let rk; try { rk = await kos('mod=oyun&b=usta&n=1'); } finally { window.parkKare = eK; }
    botDenetle('parkKare', rk, ['usta']);
    const r2 = v => Math.round(v * 100) / 100, kamera = {}; for (const no in kam) { const m = kam[no]; kamera[no] = { sMin: r2(m.sMin), sMax: r2(m.sMax), bas: r2(m.bas), enAz: r2(m.enAz), enCok: r2(m.enCok), son: r2(m.son), tasma: r2(m.tasma) }; }
    const W = innerWidth, H = innerHeight, tel = W === 812 && H === 375, pc = W === 1100 && H === 700;
    const REF = tel ? { 1: [27.16, 42.34], 2: [29.06, 43.27], 3: [27.17, 42.97] } : pc ? { 1: [41.31, 60], 2: [44.31, 60], 3: [41.31, 60] } : null;
    for (const no of [1, 2, 3]) { const m = kamera[no]; if (!m) { bak(`kamera ${no}. bölüm`, false, 'ölçü yok'); continue; }
      bak(`kamera ${no}. bölüm: araba ekranın en az 12 px içinde (taşma <= -12)`, m.tasma <= -12, m.tasma);
      if (REF) bak(`kamera ${no}. bölüm: ölçek ${REF[no][0]} > ${REF[no][1]} px/m (±1)`, Math.abs(m.bas - REF[no][0]) <= 1 && Math.abs(m.son - REF[no][1]) <= 1, `${m.bas} > ${m.son}`); }
    // ---------- sahte oyun (b-park.js'in kendi düzeneği) ----------
    if (!atla.includes('sahte')) {
      const sk = await kos('mod=kural&sahte=1'); bak('sahte K: 229 [100,84,45]', !!sk.out && sk.out.bitis && sk.out.bitis.puan === 229, sk.out ? J(sk.out.bitis) : sk.hata);
      botDenetle('sahte B', await kos('mod=oyun&b=usta,orta,acemi&n=16&sahte=1'), ['usta', 'orta', 'acemi']);
    }
    bak('oyun kapandı, #prk yok', prk === null && !document.getElementById('prk'), `${prk} ${!!document.getElementById('prk')}`);
    T.bitir({ kalan, ekran: `${W}x${H}`, satir: sat, ozet, kamera });
  } catch (e) { T.bitir = anaBitir; T.q = anaQ; T.bitir({ hata: String(e && e.stack || e), kalan, satir: sat }); }
})();
