// x-giris: lead's own end-to-end check through the real entry paths (race list button, park list), result panels, rewards, two games in a row.
(async () => {
  const out = {}; T.rafDurdur();
  const panelYazi = () => { const p = document.querySelector('#panel, .panel, #pnl'); return (p ? p.innerText : document.body.innerText).replace(/\s+/g, ' ').slice(0, 260); };
  let biten = 0; on('raceEnd', () => biten++);
  const tus = (code, down) => document.body.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, key: code, bubbles: true, cancelable: true }));
  try {
    S.fuel = 5; raceCar = S.cars[0].id;
    // 1) Drag through the race list button, keyboard bot
    const c0 = S.coins; ACT.startrace({ id: 0 });
    out.dragAcildi = !!drg && !!document.getElementById('drg'); out.tamOyun1 = tamOyun();
    tus('ArrowUp', true); let n = 0, vitesYesil = false;
    while (drg && n < 4000) {
      if (drg.faz === 'yesil' && !vitesYesil) { tus('Space', true); tus('Space', false); vitesYesil = true; }
      if (drg.faz === 'yaris' && drg.lamba === 5 && drg.vKilit <= 0) { tus('Space', true); tus('Space', false); }
      if (drg.faz === 'bitis') tus('ArrowUp', false);
      T.kare(dragKare, 1); n++;
    }
    tus('ArrowUp', false);
    out.drag1 = { kare: n, drgNull: drg === null, overlayYok: !document.getElementById('drg'), biten, para: S.coins - c0, panel: panelYazi(), tamOyun: tamOyun() };
    // 2) Drag again, quit with Esc twice
    closePanel && closePanel(); ACT.startrace({ id: 0 });
    for (let i = 0; i < 60; i++) T.kare(dragKare, 1);
    tus('Escape', true); tus('Escape', false); T.kare(dragKare, 5); tus('Escape', true); tus('Escape', false);
    for (let i = 0; i < 10 && drg; i++) T.kare(dragKare, 1);
    out.drag2 = { drgNull: drg === null, biten, panel: panelYazi() };
    // 3) Park through turBaslat, quit with Esc twice
    closePanel && closePanel(); const c1 = S.coins; turBaslat('park', 0);
    out.parkAcildi = !!prk && !!document.getElementById('prk'); out.tamOyun3 = tamOyun();
    for (let i = 0; i < 120; i++) T.kare(parkKare, 1);
    tus('ArrowDown', true); for (let i = 0; i < 40; i++) T.kare(parkKare, 1); tus('ArrowDown', false);
    tus('Escape', true); tus('Escape', false); T.kare(parkKare, 5); tus('Escape', true); tus('Escape', false);
    for (let i = 0; i < 10 && prk; i++) T.kare(parkKare, 1);
    out.park = { prkNull: prk === null, overlayYok: !document.getElementById('prk'), para: S.coins - c1, panel: panelYazi(), tamOyun: tamOyun() };
    // 4) Park again, then leave it open for the screenshot
    closePanel && closePanel(); turBaslat('park', 1); for (let i = 0; i < 90; i++) T.kare(parkKare, 1);
    out.park2Acildi = !!prk;
  } catch (e) { out.hata = String(e && e.stack || e); }
  T.bitir(out);
})();
