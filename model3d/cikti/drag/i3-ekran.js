// i3-ekran (g-ekran kopyası, inceleyici 3): görsel ve ses aşamasının ekran resimleri (TASARIM.md bölüm 9 ve fazlası). Oyun dosyası DEĞİL. c-ortak.js'in botlarıyla GERÇEK oyunu sürer, istenen anda durur.
// Çalıştırma: oyun-test.ps1 -Senaryo /model3d/cikti/drag/g-ekran.js -Ad drag-g-<etiket>-<durum> [-Telefon | -Dik] -Butce 60000 -Ek "sure=60000&ekran=<durum>[&tuval=1&etiket=tel]"
//   ekran: giris | sahne | isik (1) | erken | yesil | patinaj (2) | bogul | lamba5 (3) | lamba6 | vites | nos (4) | yaris (6, 7) | hiz | durak (9) | bitis (5) | kayip | panel (8)
//   tuval=1: önce istenen durumların (liste=a,b,c; yoksa hepsi) tuval resmini kaydeder: model3d/cikti/drag-g-<etiket>-t-<durum>.png (sadece oyun çizimi, düğmesiz).
//   Sayfa resmi (ekran-<Ad>.png) ekran=<durum>'u düğmeleriyle gösterir (yarış açık kalır, requestAnimationFrame durdurulmuş).
// Donmuş ve belirli: Math.random her durumda tohumlu (C.rastgele('t', 7)); görsel rastgelelik oyunun kendi görsel tohumundan; kalite 2'de sabit (drg.kaliteSabit).
(async () => {
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/model3d/cikti/drag/c-ortak.js?' + Date.now(); s.onload = ok; s.onerror = () => no(new Error('c-ortak yüklenemedi')); document.body.appendChild(s); });
  const C = CDRG, Q = T.q, out = {}, ekran = Q.get('ekran') || 'isik', etiket = Q.get('etiket') || 'x', r3 = C.r3; T.rafDurdur();
  const K = C.KB, KOKLE_DUZ = Object.assign({}, K.DUZGUN, { gazOn: () => true }), GEC = Object.assign({}, K.DUZGUN, { vit: (d, rpm) => rpm >= 1, nitro: null });
  let vitesSay = 0;
  const DURUM = {
    giris: { car: 'A', ri: 0, K: K.KUSURSUZ, kosul: d => d.t >= .4 },
    sahne: { car: 'A', ri: 0, K: K.BOS, kosul: d => d.faz === 'sahne' && d.t >= 1.6 },
    isik: { car: 'A', ri: 0, K: K.KUSURSUZ, kosul: d => d.faz === 'isik' && d.sari === 2 && d.t >= d.sariT + .7 },
    erken: { car: 'A', ri: 0, K: K.ERKEN, kosul: d => d.hatali && d.t >= d.yesilT + .15 },
    yesil: { car: 'A', ri: 0, K: K.UYKUCU, kosul: d => d.faz === 'yesil' && d.t >= d.yesilT + .7 },
    patinaj: { car: 'B', ri: 7, K: K.KOKLE, kosul: d => d.me.go && d.tGo >= .3 },
    bogul: { car: 'A', ri: 0, K: K.BOGUK, kosul: d => d.me.go && d.tGo >= .45 },
    lamba5: { car: 'B', ri: 7, K: K.KUSURSUZ, kosul: d => d.me.go && d.me.g === 1 && d.lamba === 5 },
    lamba6: { car: 'A', ri: 0, K: GEC, kosul: d => d.me.go && d.me.g === 1 && d.lamba === 6 && Math.floor(d.gz.t * 20) % 2 === 0 },
    vites: { car: 'B', ri: 7, K: K.DUZGUN, kosul: d => d.me.go && d.me.g === 2 && d.gz.alev > 0 && d.gz.alev < .1 },
    nos: { car: 'B', ri: 7, K: K.KUSURSUZ, kosul: d => d.me.nitroOn && d.me.nitroLeft > 0 && d.me.nitroLeft < .5 },
    yaris: { car: 'B', ri: 7, K: K.DUZGUN, kosul: d => d.me.x >= 60 },
    hiz: { car: 'B', ri: 7, K: K.KUSURSUZ, kosul: d => d.me.x >= 260 },
    durak: { car: 'A', ri: 0, K: K.DUZGUN, kosul: d => d.me.x >= 100, sonra: () => { drgDurakla(); T.kare(dragKare, 1); } },
    bitis: { car: 'A', ri: 0, K: K.KUSURSUZ, kosul: d => d.faz === 'bitis' && d.bT >= .45 },
    kayip: { car: 'A', ri: 0, K: K.BOGUK, kosul: d => d.faz === 'bitis' && d.bT >= .45 },
    panel: { car: 'B', ri: 8, K: KOKLE_DUZ, kosul: () => false },
    panelKaz: { car: 'A', ri: 0, K: K.KUSURSUZ, kosul: () => false }, panelUyku: { car: 'A', ri: 0, K: K.UYKUCU, kosul: () => false }, panelErken: { car: 'B', ri: 7, K: K.ERKEN, kosul: () => false },
    cizgiA: { car: 'A', ri: 0, K: K.KUSURSUZ, kosul: d => d.me.x >= 399 }, cizgiB: { car: 'B', ri: 7, K: K.KUSURSUZ, kosul: d => d.me.x >= 398 }, cik: { car: 'A', ri: 0, K: K.DUZGUN, kosul: d => d.me.x >= 30, sonra: d => { d.cikT = d.t; T.kare(dragKare, 1); } },
  };
  const araba = { A: C.A(), B: C.B() };
  // Katman içi dikdörtgen (offset ile: dönük ekranda da tuvalle aynı koordinat); gösterge kutuları ile düğmelerin çakışması (c-ekran'ın denetiminin aynısı)
  const Rk = (e, kok) => { let x = 0, y = 0, n = e; while (n && n !== kok) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { x: Math.round(x), y: Math.round(y), w: e.offsetWidth, h: e.offsetHeight }; };
  const kes = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  function cakisma(d) {
    const z = d.dz, s = z.s, g = d.g; g.font = `700 ${14 * s}px "Segoe UI", Arial`;
    const hapW = Math.max(...[`İbreyi yeşil bantta tut: GAZ'a ${drgSariNo(d.bant)} bas`, 'Bırakmak için ✕\'e bir daha bas', 'Lambalar yeşil olunca VİTES\'e bas'].map(t => g.measureText(t).width)) + 28 * s;
    const hud = { serit: { x: z.bx - 14 * s, y: z.by - 4 * s, w: z.bw + 28 * s, h: 38 * s }, tepki: { x: z.bx - 114 * s, y: z.by - 4 * s, w: 78 * s, h: 38 * s }, fark: { x: z.bx + z.bw + 22 * s, y: z.by - 4 * s, w: 78 * s, h: 38 * s },
      yazi: { x: z.W / 2 - hapW / 2, y: z.my - 12 * s, w: hapW, h: 28 * s }, kadran: { x: z.cx - z.RB, y: z.cy - z.RB, w: 2 * z.RB, h: 2 * z.RB }, nos: d.nos ? z.nos : null };
    const dom = {}; for (const k of ['gaz', 'vites', 'nitro', 'cik']) { const b = d.btn[k]; if (b && b.offsetWidth) { dom[k + 'Alan'] = Rk(b, d.el); dom[k + 'Yuz'] = Rk(b.querySelector('i'), d.el); } }
    const liste = []; for (const [a, ra] of Object.entries(hud)) if (ra) for (const [b, rb] of Object.entries(dom)) if (kes(ra, rb)) liste.push(a + '/' + b);
    return liste;
  }
  const ozet = d => ({ faz: d.faz, t: r3(d.t), sari: d.sari, lamba: d.lamba, dev: r3(d.dev), kalkis: d.kalkis, kay: r3(d.kay), bog: r3(d.bog), vites: (d.me.go ? d.me.g + 1 : 'N'), hiz: Math.round(d.me.v * 3.6), x: r3(d.me.x), rakipX: r3(d.foe.x),
    nitroLeft: r3(d.me.nitroLeft), soz: d.gz.soz ? d.gz.soz.t : null, durak: d.durak, bT: r3(d.bT), win: d.win, sure: d.sure, kalite: d.kalite,
    kamera: { ax: r3(d.gz.ax), zm: r3(d.gz.zm), kacis: r3(d.gz.kacis), egimDerece: r3(d.gz.egim * 57.3), sars: r3(d.gz.sars) }, duman: d.gz.duman.length, kivilcim: d.gz.kiv.length, ses: d.ses ? 'var, bağlam ' + (typeof ac !== 'undefined' && ac ? ac.state : '?') : 'yok' });
  function kur(ad) {
    const D = DURUM[ad]; C.rastgele('t', 7); vitesSay = 0;
    const d = C.basla(araba[D.car], D.ri, RIVALS[D.ri], { ayar: q => { q.kaliteSabit = true; } }), niyet = C.niyetYap(D.K), yaz = C.UYGULA.dogrudan(); let n = 0;
    while (drg === d && !D.kosul(d) && n++ < 9000) { yaz(d, niyet(d)); T.kare(dragKare, 1); }
    if (drg === d && D.sonra) D.sonra(d);
    return { d, n };
  }
  const bitir = d => { let n = 0; while (drg === d && n++ < 400) { d.birak = true; d.atla = true; d.gaz = false; T.kare(dragKare, 1); } };
  if (Q.get('tuval') === '1') {
    out.tuval = {}; const liste = Q.get('liste') ? Q.get('liste').split(',') : Object.keys(DURUM);
    for (const ad of liste) { if (ad.startsWith('panel') || !DURUM[ad]) continue; const { d, n } = kur(ad); if (drg !== d) { out.tuval[ad] = 'yarış erken bitti'; continue; }
      await T.tuval(d.cv, `drag-i3-${etiket}-t-${ad}`); out.tuval[ad] = Object.assign({ kare: n, cakisan: cakisma(d) }, ozet(d)); bitir(d); }
  }
  if (Q.get('fotoDene') === '1') { // park edenlerin fotoğrafı yüklenmeden kurulmuş sayılan katman: yarışın ortasında yeniden kurulmaz, bir sonraki yarışın başında kurulur
    const a = kur('sahne'), K1 = a.d.katman, f1 = !!(K1 && K1.foto); if (K1) K1.foto = false; T.kare(dragKare, 1); const ayni = a.d.katman === K1; bitir(a.d);
    const b = kur('sahne'); out.fotoDene = { ilkFoto: f1, yarisOrtasindaAyni: ayni, sonrakiYeni: b.d.katman !== K1, sonrakiFoto: !!(b.d.katman && b.d.katman.foto) }; bitir(b.d);
    const c = kur('sahne'); out.fotoDene.ucuncuAyni = c.d.katman === b.d.katman; bitir(c.d);
    out.fotoDene.gecti = f1 && ayni && out.fotoDene.sonrakiYeni && out.fotoDene.sonrakiFoto && out.fotoDene.ucuncuAyni;
  }
  if (ekran.startsWith('panel')) {
    const { d } = kur(ekran); const fis = C.iz.son && C.iz.son.fis, pb = $('pbody'), pn = $('panel'), f = document.querySelector('.drg-fis');
    const R = e => { if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; };
    out.panel = { drg: drg === null ? 'null' : 'DOLU', win: C.iz.son && C.iz.son.win, ipucu: fis && fis.ipucu, sure: fis && fis.sure, pencere: R(pn), govde: R(pb), fis: R(f), kaydirmaGerek: pb ? pb.scrollHeight - pb.clientHeight : null, metin: pb ? pb.innerText.replace(/\s+/g, ' ').slice(0, 300) : null };
    out.kaydirmaYok = out.panel.kaydirmaGerek !== null && out.panel.kaydirmaGerek <= 0;
  } else if (ekran !== 'yok') {
    const { d, n } = kur(ekran);
    out.ekran = Object.assign({ durum: ekran, kare: n }, drg === d ? ozet(d) : { hata: 'yarış erken bitti' });
    if (drg === d) { out.cakisan = cakisma(d); out.sinif = Object.fromEntries(Object.entries(d.btn).filter(([, b]) => b).map(([k, b]) => [k, (b.className || '').replace(/^drg-\w+\s*/, '') + (getComputedStyle(b).display === 'none' ? ' (gizli)' : '')]));
      const K2 = d.katman; if (K2) { let px = 0, n2 = 0; const say = c => { if (c && c.width) { px += c.width * c.height; n2++; } }; Object.values(K2).forEach(v => { if (v && v.getContext) say(v); }); Object.values(K2.isik || {}).forEach(say); out.katman = { tuval: n2, MB: +(px * 4 / 1048576).toFixed(1) }; } }
  }
  C.rastgele(); out.yer = [innerWidth, innerHeight, matchMedia('(hover: none), (pointer: coarse)').matches ? 'dokunmatik' : 'fare', typeof yanMi === 'function' && yanMi() ? 'dik (dönük)' : 'yatay'].join(' ');
  T.bitir(out);
})().catch(e => T.bitir({ hata: String(e && e.stack || e) }));
