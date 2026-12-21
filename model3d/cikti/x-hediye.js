// x-hediye: one-time level 5 gift check (run with -Ek "hediye5=1")
(async () => {
  const out = {};
  try {
    window.hediyeTest = 1;
    ogGec(); delete S.hediye5; S.lvl = 2; S.xp = 10; const c0 = S.coins, t0 = S.tokens;
    out.ilk = hediye5(); out.lvl = S.lvl; out.xp = S.xp; out.para = S.coins - c0; out.bayrak = S.hediye5;
    S.lvl = 2; out.ikinci = hediye5(); out.lvl2 = S.lvl; // must not apply twice
    S.lvl = 5; S.xp = 0;
    const k = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}'); out.kayitBayrak = k.hediye5;
    // a save already above 5 keeps its level
    delete S.hediye5; S.lvl = 9; hediye5(); out.yuksek = S.lvl;
  } catch (e) { out.hata = String(e && e.stack || e); }
  T.bitir(out);
})();
