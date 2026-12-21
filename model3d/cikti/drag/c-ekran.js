// c-ekran: TASARIM.md bölüm 9'daki ekran resimleri için yarış durumları (çekirdek mühendis). Yer tutucu çizimle de, son sahneyle de aynen kullanılır.
// Çalıştırma: oyun-test.ps1 -Senaryo /model3d/cikti/drag/c-ekran.js -Ad drag-c-ekran-<durum> [-Telefon | -Dik] -Ek "ekran=<durum>[&tuval=1]"
//   ekran: giris | sahne | isik (resim 1: A, ikinci sarı) | erken | yesil | patinaj (2: B KOKLE, kalkıştan .3 sn sonra) | lamba5 (3: B 2. viteste lamba 5)
//          nos (4: B NOS yanıyor) | yaris (6: B 60 m; PC'de klavye ipuçları) | durak (9: duraklama örtüsü) | bitis (5: KAZANDIN) | kayip (KAYBETTİN)
//          panel (8: B, Gece Kuşu Mira'ya kayıp: sonuç penceresi, fiş ve en uzun ipucu; kaydırma gerekip gerekmediği ölçülür)
//   Sayfa resmi (ekran-<Ad>.png) bu durumu gösterir: dokunmatik düğmeler DOM'da olduğu için sadece sayfa resminde görünür. Yarış açık bırakılır (requestAnimationFrame durdurulmuş).
//   tuval=1: önce bütün durumların tuval resmini de kaydeder: model3d/cikti/drag-c-tuval-<durum>.png (tuval = sadece oyun çizimi, düğmesiz)
//   Her durumda drg.kaliteSabit = true (tam kalite). Çıktı: durumun özeti, düğme sınıfları, gösterge kutuları ile düğmelerin çakışma denetimi.
(async () => {
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/model3d/cikti/drag/c-ortak.js?' + Date.now(); s.onload = ok; s.onerror = () => no(new Error('c-ortak yüklenemedi')); document.body.appendChild(s); });
  const C = CDRG, Q = T.q, out = {}, ekran = Q.get('ekran') || 'isik', r3 = C.r3; T.rafDurdur();
  // pay=sl,sr,st,sb: çentik paylarını dener (iPhone yatay: 59,59,0,21). Değişkenler sayfanın köküne yazılır; oyun onları gizli ölçü kutusundan okur
  if (Q.get('pay')) { const [sl, sr, st, sb] = Q.get('pay').split(',').map(Number), ds = document.documentElement.style; ds.setProperty('--sl', sl + 'px'); ds.setProperty('--sr', sr + 'px'); ds.setProperty('--st', st + 'px'); ds.setProperty('--sb', sb + 'px'); }
  const K = C.KB, KOKLE_DUZ = Object.assign({}, K.DUZGUN, { gazOn: () => true });   // patinajlı kalkış, sonra düzgün vitesler: en büyük kayıp patinaj (ipucu 5)
  const DURUM = {
    giris: { car: 'A', ri: 0, K: K.KUSURSUZ, kosul: d => d.t >= .4 },
    sahne: { car: 'A', ri: 0, K: K.BOS, kosul: d => d.faz === 'sahne' && d.t >= 1.6 },
    isik: { car: 'A', ri: 0, K: K.KUSURSUZ, kosul: d => d.faz === 'isik' && d.sari === 2 && d.t >= d.sariT + .7 },
    erken: { car: 'A', ri: 0, K: K.ERKEN, kosul: d => d.hatali && d.t >= d.yesilT + .15 },
    yesil: { car: 'A', ri: 0, K: K.UYKUCU, kosul: d => d.faz === 'yesil' && d.t >= d.yesilT + .7 },
    patinaj: { car: 'B', ri: 7, K: K.KOKLE, kosul: d => d.me.go && d.tGo >= .3 },
    lamba5: { car: 'B', ri: 7, K: K.KUSURSUZ, kosul: d => d.me.go && d.me.g === 1 && d.lamba === 5 },
    nos: { car: 'B', ri: 7, K: K.KUSURSUZ, kosul: d => d.me.nitroOn && d.me.nitroLeft > 0 && d.me.nitroLeft < .5 },
    yaris: { car: 'B', ri: 7, K: K.DUZGUN, kosul: d => d.me.x >= 60 },
    durak: { car: 'A', ri: 0, K: K.DUZGUN, kosul: d => d.me.x >= 100, sonra: () => { drgDurakla(); T.kare(dragKare, 1); } },
    bitis: { car: 'A', ri: 0, K: K.KUSURSUZ, kosul: d => d.faz === 'bitis' && d.bT >= .45 },
    kayip: { car: 'A', ri: 0, K: K.BOGUK, kosul: d => d.faz === 'bitis' && d.bT >= .45 },
    panel: { car: 'B', ri: 8, K: KOKLE_DUZ, kosul: () => false },
  };
  const araba = { A: C.A(), B: C.B() };
  // Katman içi dikdörtgen (offset ile: dönük ekranda da tuvalle aynı koordinat)
  const Rk = (e, kok) => { let x = 0, y = 0, n = e; while (n && n !== kok) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { x: Math.round(x), y: Math.round(y), w: e.offsetWidth, h: e.offsetHeight }; };
  const kes = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const yuvar = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v).map(([k, v]) => [k, { x: Math.round(v.x), y: Math.round(v.y), w: Math.round(v.w), h: Math.round(v.h) }]));
  function cakisma(d) {
    const z = d.dz, s = z.s, g = d.g; g.font = `700 ${14 * s}px "Segoe UI", Arial`;
    const hapW = Math.max(...[`İbreyi yeşil bantta tut: GAZ'a ${drgSariNo(d.bant)} bas`, 'Bırakmak için ✕\'e bir daha bas', 'Lambalar yeşil olunca VİTES\'e bas'].map(t => g.measureText(t).width)) + 28 * s;
    const hud = { serit: { x: z.bx - 14 * s, y: z.by - 4 * s, w: z.bw + 28 * s, h: 38 * s }, tepki: { x: z.bx - 114 * s, y: z.by - 4 * s, w: 78 * s, h: 38 * s }, fark: { x: z.bx + z.bw + 22 * s, y: z.by - 4 * s, w: 78 * s, h: 38 * s },
      yazi: { x: z.W / 2 - hapW / 2, y: z.my - 12 * s, w: hapW, h: 28 * s }, kadran: { x: z.cx - z.RB, y: z.cy - z.RB, w: 2 * z.RB, h: 2 * z.RB }, nos: d.nos ? z.nos : null };
    const dom = {}; for (const k of ['gaz', 'vites', 'nitro', 'cik']) { const b = d.btn[k]; if (b && b.offsetWidth) { dom[k + 'Alan'] = Rk(b, d.el); dom[k + 'Yuz'] = Rk(b.querySelector('i'), d.el); } }
    const liste = []; for (const [a, ra] of Object.entries(hud)) if (ra) for (const [b, rb] of Object.entries(dom)) if (kes(ra, rb)) liste.push(a + '/' + b);
    const dk = Object.keys(dom); for (let i = 0; i < dk.length; i++) for (let j = i + 1; j < dk.length; j++) { const a = dk[i], b = dk[j]; if (a.replace(/Alan|Yuz/, '') !== b.replace(/Alan|Yuz/, '') && kes(dom[a], dom[b])) liste.push(a + '/' + b); }
    // çentik payına taşan gösterge kutusu ya da düğme yüzü (kadranın alt yarısı tasarım gereği ekranın altından taşar)
    const p = z.pay, ic = { x: p.sl, y: p.st, w: z.W - p.sl - p.sr, h: z.H }; for (const [a, r] of Object.entries(Object.assign({}, hud, { kadran: null }, Object.fromEntries(Object.entries(dom).filter(([k]) => /Yuz/.test(k))))))
      if (r && (r.x < ic.x - .5 || r.x + r.w > ic.x + ic.w + .5 || r.y < ic.y - .5)) liste.push(a + '/pay');
    return { cakisan: liste, hud: yuvar(hud), dugme: dom };
  }
  const sinif = d => Object.fromEntries(Object.entries(d.btn).filter(([, b]) => b).map(([k, b]) => [k, (b.className || '').replace(/^drg-\w+\s*/, '') + (getComputedStyle(b).display === 'none' ? ' (gizli)' : '')]));
  const ozet = d => ({ faz: d.faz, t: r3(d.t), sari: d.sari, lamba: d.lamba, dev: r3(d.dev), bant: [r3(d.bant.lo), r3(d.bant.hi)], hatali: d.hatali, kalkis: d.kalkis, kay: r3(d.kay), vites: (d.me.go ? d.me.g + 1 : 'N'), hiz: Math.round(d.me.v * 3.6),
    x: r3(d.me.x), rakipX: r3(d.foe.x), nitro: d.nitro, nitroLeft: r3(d.me.nitroLeft), soz: d.gz.soz ? d.gz.soz.t : null, durak: d.durak, bT: r3(d.bT), win: d.win, sure: d.sure, kalite: d.kalite, katman: d.dz.no });
  // Durumu kur: botla sür, koşul tutunca dur. Son kare o durumu gösterir.
  function kur(ad) {
    const D = DURUM[ad]; C.rastgele('t', 7);
    const d = C.basla(araba[D.car], D.ri, RIVALS[D.ri], { ayar: q => { q.kaliteSabit = true; } }), niyet = C.niyetYap(D.K), yaz = C.UYGULA.dogrudan(); let n = 0;
    while (drg === d && !D.kosul(d) && n++ < 9000) { yaz(d, niyet(d)); T.kare(dragKare, 1); }
    if (drg === d && D.sonra) D.sonra(d);
    return { d, n };
  }
  const bitir = d => { let n = 0; while (drg === d && n++ < 400) { d.birak = true; d.atla = true; d.gaz = false; T.kare(dragKare, 1); } }; // bitişte bırakma yok sayılır: atlanır
  if (Q.get('tuval') === '1') {
    out.tuval = {};
    for (const ad of Object.keys(DURUM)) { if (ad === 'panel') continue; const { d, n } = kur(ad); if (drg !== d) { out.tuval[ad] = 'yarış erken bitti'; continue; }
      await T.tuval(d.cv, 'drag-c-tuval-' + ad); out.tuval[ad] = Object.assign({ kare: n }, ozet(d)); bitir(d); }
  }
  // Sayfa resmi için son durum
  if (ekran === 'panel') {
    const { d } = kur('panel'); const fis = C.iz.son && C.iz.son.fis, pb = $('pbody'), pn = $('panel'), f = document.querySelector('.drg-fis');
    const R = e => { if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; };
    out.panel = { drg: drg === null ? 'null' : 'DOLU', win: C.iz.son && C.iz.son.win, ipucu: fis && fis.ipucu, sure: fis && fis.sure, rakip: fis && fis.rakip, vites: fis && fis.vites.join(''), kalkis: fis && fis.kalkis, nitroM: fis && fis.nitroM,
      pencere: R(pn), govde: R(pb), fis: R(f), kaydirmaGerek: pb ? pb.scrollHeight - pb.clientHeight : null, metin: pb ? pb.innerText.replace(/\s+/g, ' ').slice(0, 400) : null };
    out.kaydirmaYok = out.panel.kaydirmaGerek !== null && out.panel.kaydirmaGerek <= 0;
  } else {
    const { d, n } = kur(ekran);
    out.ekran = Object.assign({ durum: ekran, kare: n }, drg === d ? ozet(d) : { hata: 'yarış erken bitti' });
    if (drg === d) { out.sinif = sinif(d); const c = cakisma(d); out.cakisan = c.cakisan; out.hud = c.hud; out.dugme = c.dugme; out.dz = { W: d.dz.W, H: d.dz.H, s: r3(d.dz.s), k: d.dz.k, pay: d.dz.pay, satir: [d.dz.Yh, d.dz.Yf, d.dz.Yb, d.dz.Yn, d.dz.Yk].map(Math.round) }; }
  }
  C.rastgele(); out.yer = [innerWidth, innerHeight, matchMedia('(hover: none), (pointer: coarse)').matches ? 'dokunmatik' : 'fare', typeof yanMi === 'function' && yanMi() ? 'dik (dönük)' : 'yatay'].join(' ');
  T.bitir(out);
})().catch(e => T.bitir({ hata: String(e && e.stack || e) }));
