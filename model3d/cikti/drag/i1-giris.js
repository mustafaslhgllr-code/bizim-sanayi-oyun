// i1-giris: gercek giris yolu (ACT.startrace, ACT.duel), gercek sonuc penceresi, odul bir kez, garaj durur / isler. -Ek "ekran=kayip|kazanc|duel"
(async () => {
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/model3d/cikti/drag/i1-ortak.js?' + Date.now(); s.onload = ok; s.onerror = no; document.body.appendChild(s); });
  const I = I1, out = {}; T.rafDurdur(); I.rastgele(() => .5);
  const earn0 = window.earn, tok0 = window.earnToken; let earnN = 0, tokN = 0; window.earn = function () { earnN++; return earn0.apply(this, arguments); }; window.earnToken = function () { tokN++; return tok0.apply(this, arguments); };
  const surus = (bot, ayar) => { const d = drg; if (!d) return { yok: true }; if (ayar) ayar(d); const niy = I.bot(bot); let n = 0, cust = [], g0 = custT;
    while (drg === d && n < 6000) { const qq = niy(d); if (d.faz === 'bitis') qq.gaz = false; I.yaz(d, qq); T.kare(dragKare, 1); if (drg === d) { frame(T.t); cust.push(custT); } n++; }
    return { n, custSabit: cust.every(v => v === g0), custIlk: g0, custSon: cust[cust.length - 1] }; };
  const panel = () => { const m = $('modal'), p = $('panel'), b = $('pbody'); return { acik: !m.hidden, baslik: $('ptitle').textContent, fis: !!b.querySelector('.drg-fis'), metin: b.innerText.replace(/\s+/g, ' ').slice(0, 400), kaydir: b.scrollHeight > b.clientHeight + 1, ph: p.offsetHeight, bh: b.scrollHeight, bch: b.clientHeight, vh: innerHeight }; };
  const mod = T.q.get('ekran') || 'kazanc';
  // 1. ACT.startrace: kazanc (KUSURSUZ, ilk zafer) ya da kayip (BOGUK)
  S.fuel = 5; raceCar = S.cars[0].id; const c0 = S.coins, g0 = S.gems, b0 = S.beaten, f0 = S.fuel, r0 = S.stats.races;
  if (mod !== 'duel') {
    ACT.startrace({ id: '0' }); out.basladi = !!drg; out.benzin = f0 - S.fuel; out.tamOyun = tamOyun();
    const s = surus(mod === 'kayip' ? 'BOGUK' : 'KUSURSUZ', d => { d.kaliteSabit = true; });
    out.surus = s; out.drg = drg; out.cagri = I.iz.cagri; out.olay = I.iz.olay; out.win = I.iz.son && I.iz.son.win;
    out.para = S.coins - c0; out.elmas = S.gems - g0; out.beaten = S.beaten - b0; out.yaris = S.stats.races - r0; out.earnN = earnN; out.prize = RIVALS[0].prize; out.panel = panel();
    // garaj isliyor mu: birkac ana kare
    const ct = custT; for (let i = 0; i < 5; i++) { T.t += 16.7; frame(T.t); } out.garajIsler = custT !== ct;
    // ikinci yaris ayni yerden (yarislara don dugmesi yolu): ACT.race sonra startrace
    if (mod === 'kazanc') { try { ACT.race({}); } catch (e) { out.raceHata = String(e); } ACT.startrace({ id: '0' }); out.ikinci = !!drg; const c1 = S.coins; surus('KUSURSUZ'); out.ikinciPara = S.coins - c1; out.cagri2 = I.iz.cagri; out.panel2 = panel().baslik; }
  } else {
    S.lvl = Math.max(S.lvl, DUEL_LVL); const ds = duelState(); ds.won = false; ds.tries = 0; const tk = S.tokens;
    (ACT.duel || SPECIAL_ACT.duel)(); out.basladi = !!drg; out.idx = drg && drg.idx; out.kanat = drg && drg.foe.look.spoiler; out.tries = ds.tries;
    surus('KUSURSUZ', d => { d.kaliteSabit = true; d.foe.perf = 20; }); out.win = I.iz.son && I.iz.son.win; out.token = S.tokens - tk; out.tokN = tokN; out.won = duelState().won; out.panel = panel(); out.cagri = I.iz.cagri;
  }
  window.earn = earn0; window.earnToken = tok0; I.rastgele(); T.bitir(out);
})().catch(e => T.bitir({ hata: String(e && e.stack || e) }));
