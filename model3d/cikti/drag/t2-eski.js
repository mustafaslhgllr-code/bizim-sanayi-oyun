// t2: oyunun şimdiki görünüşü (garaj) ve eski drag ekranı. Sadece bakmak için.
(async () => {
  const out = { dragBaslatVar: typeof dragBaslat === 'function' };
  await T.bekle(400);
  await T.tuval($('game'), 'drag-t2-garaj');
  if (!out.dragBaslatVar) {
    startRace(S.cars[0], 0);
    await T.bekle(1500); await T.tuval($('game'), 'drag-t2-eski-isik');
    await T.bekle(3200); racePress(); await T.bekle(1700); racePress();
    await T.bekle(600); await T.tuval($('game'), 'drag-t2-eski-yaris');
    out.race = race ? { x: +race.me.x.toFixed(1), v: +race.me.v.toFixed(1), g: race.me.g } : null;
  }
  T.bitir(out);
})();
