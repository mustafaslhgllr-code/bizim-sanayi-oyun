// Üçüncü tur: sadece renk değil, tarz da değişiyor. Yuvarlak, dolgun, parlak oyun butonları (yalnızca önizleme).
(() => {
  const P = 'html[data-tema] #panel:not(.web):not(.mod)';
  const cam = 'linear-gradient(rgba(255,255,255,.5), rgba(255,255,255,.12) 44%, rgba(255,255,255,0) 46%)';
  const kur = o => `
    /* alt menü: eğik değil, yuvarlak ve parlak */
    :is(.tools button, .q)::before, :is(.tools button, .q)::after { transform: none !important; }
    .tools { gap: 10px !important; }
    .tools button::before { border-radius: 20px !important; background: ${o.dis} !important; }
    .tools button::after { inset: calc(var(--top, 0px) + 3px) 3px 7px !important; border-radius: 17px !important; background: ${cam}, linear-gradient(${o.ust}, ${o.orta} 55%, ${o.alt}) !important; box-shadow: inset 0 2px 0 rgba(255,255,255,.55), inset 0 -4px 0 rgba(0,0,0,.16); }
    .tools button, .tools button b { color: #fff !important; font-weight: 900; -webkit-text-stroke: 3.5px ${o.dis}; paint-order: stroke fill; letter-spacing: .2px; }
    .tools button.on::after { background: ${cam}, linear-gradient(#fff3b0, #ffd23e 55%, #f29a0a) !important; }
    .tools button > svg { height: 62px !important; margin-top: -12px !important; }
    /* görev kartları */
    .q::before { border-radius: 14px !important; background: ${o.dis} !important; }
    .q::after { inset: 3px 3px 6px !important; border-radius: 11px !important; background: ${cam}, ${o.kart} !important; box-shadow: inset 0 2px 0 rgba(255,255,255,.7); }
    .q { color: ${o.kartYazi} !important; font-weight: 800; padding-bottom: 12px !important; } .q em { color: ${o.kartVurgu} !important; }
    .q .meter { background: ${o.bos} !important; border-radius: 6px; height: 8px !important; box-shadow: inset 0 1px 2px rgba(0,0,0,.25); } .q .meter i { background: linear-gradient(#9af04f, #46b81f) !important; border-radius: 6px; }
    /* üst göstergeler: kapsül */
    .lvbar, .odo { background: ${cam.replace('.5', '.28').replace('.12', '.06')}, ${o.hap} !important; color: ${o.hapYazi} !important; box-shadow: inset 0 0 0 2.5px ${o.dis}, 0 3px 0 ${o.dis} !important; border-radius: 0 16px 16px 0 !important; }
    .odo { padding-right: 13px !important; gap: 0 !important; } .odo .d { background: none !important; box-shadow: none !important; color: ${o.hapYazi} !important; width: 13px !important; } .odo i { font: 900 21px/28px "Segoe UI", Arial, sans-serif !important; } .odo .dot { color: ${o.hapYazi} !important; }
    .lvbar b, #tokens { color: ${o.hapVurgu} !important; } .seg i { background: ${o.bos} !important; transform: none !important; border-radius: 4px !important; } .seg .f { background: linear-gradient(#ffe36a, #f5a312) !important; }
    /* açılan menü */
    ${P} { border: 4px solid ${o.dis} !important; border-bottom-width: 8px !important; border-radius: 24px !important; }
    ${P} #phead { background: ${cam.replace('.5', '.32').replace('.12', '.05')}, linear-gradient(${o.ust}, ${o.orta} 55%, ${o.alt}) !important; border-bottom: 4px solid ${o.dis} !important; font-weight: 900; }
    ${P} #phead #pwal span { -webkit-text-stroke: 0; background: rgba(255,255,255,.92) !important; color: ${o.kartYazi} !important; border-radius: 12px; box-shadow: 0 2px 0 ${o.dis}; }
    ${P} #phead button { -webkit-text-stroke: 0; border-radius: 12px; }
    ${P} :is(.card, .rme, .duel, .riv) { border-radius: 16px !important; box-shadow: 0 3px 0 var(--t-line); }
    ${P} button { border-radius: 12px; font-weight: 800; }
    ${P} .tabs button { border-radius: 14px 14px 0 0 !important; } ${P} .tabs .on, ${P} .tabs .on:hover { background: ${cam}, linear-gradient(${o.ust}, ${o.orta} 55%, ${o.alt}) !important; color: #fff !important; -webkit-text-stroke: 2.5px ${o.dis}; paint-order: stroke fill; }
    ${P} .tabs { border-bottom-color: ${o.dis} !important; }
    html[data-tema="${o.ad}"] { ${o.tema} --t-sari: #a8600a; --t-good: #2b8a3a; --t-bad: #c0392b; }`;
  const RENK = {
    mavi: kur({ ad: 'mavi', dis: '#0d2c5e', ust: '#7fd8ff', orta: '#2f95f0', alt: '#1b62c9', kart: 'linear-gradient(#ffffff, #dcecff)', kartYazi: '#12264d', kartVurgu: '#1b62c9', bos: '#b7cbe6',
      hap: 'linear-gradient(#ffffff, #dcecff)', hapYazi: '#12264d', hapVurgu: '#c25a00',
      tema: `--t-pan: #eaf4ff; --t-box: #ffffff; --t-line: #b9d5f2; --t-mut: #4f6485; --t-txt: #12264d; --t-trk: #d5e7fa; --t-deep: #0d2c5e; --t-head: #2f95f0; --t-headtxt: #fff; --t-walbg: #fff; --t-h3: #1b62c9;
        --t-card: linear-gradient(#ffffff, #f1f8ff); --t-tab: #cfe2f7; --t-btn: linear-gradient(#ffffff, #d9e9fa); --t-now: linear-gradient(90deg, #e2f1ff, #bfe0ff 60%); --t-spot: radial-gradient(ellipse at 50% 74%, #ffffff, #e3eefa 55%, #c9dcf1);` }),
    turuncu: kur({ ad: 'turuncu', dis: '#5c2e00', ust: '#ffe88a', orta: '#ffb22e', alt: '#f07f0a', kart: 'linear-gradient(#fffdf5, #f8e7bd)', kartYazi: '#4a2600', kartVurgu: '#c25a00', bos: '#dcc594',
      hap: 'linear-gradient(#fffdf5, #f8e7bd)', hapYazi: '#4a2600', hapVurgu: '#c25a00',
      tema: `--t-pan: #fff5df; --t-box: #fffdf6; --t-line: #ecd3a0; --t-mut: #7d6a4c; --t-txt: #3a2408; --t-trk: #f5e4bd; --t-deep: #5c2e00; --t-head: #ffb22e; --t-headtxt: #fff; --t-walbg: #fff; --t-h3: #c25a00;
        --t-card: linear-gradient(#fffdf7, #fff1cf); --t-tab: #f5e4bd; --t-btn: linear-gradient(#fffaf0, #f3dfb0); --t-now: linear-gradient(90deg, #fff3cc, #ffe09a 60%); --t-spot: radial-gradient(ellipse at 50% 74%, #ffffff, #f6ead0 55%, #e8d3a6);` }),
    kirmizi: kur({ ad: 'kirmizi', dis: '#4d0f0a', ust: '#ff9a82', orta: '#ea4a35', alt: '#bd2a1c', kart: 'linear-gradient(#ffffff, #f7e6df)', kartYazi: '#3b1611', kartVurgu: '#bd2a1c', bos: '#e0c4ba',
      hap: 'linear-gradient(#ffffff, #f7e6df)', hapYazi: '#3b1611', hapVurgu: '#bd2a1c',
      tema: `--t-pan: #fcf4ee; --t-box: #ffffff; --t-line: #ecd3c8; --t-mut: #7a5c54; --t-txt: #3b1611; --t-trk: #f3e2da; --t-deep: #4d0f0a; --t-head: #ea4a35; --t-headtxt: #fff; --t-walbg: #fff; --t-h3: #bd2a1c;
        --t-card: linear-gradient(#ffffff, #fdf3ee); --t-tab: #f3e2da; --t-btn: linear-gradient(#ffffff, #f3e0d8); --t-now: linear-gradient(90deg, #fff0ea, #ffd5c8 60%); --t-spot: radial-gradient(ellipse at 50% 74%, #ffffff, #f8ece6 55%, #ecd6cc);` }),
    gece: kur({ ad: 'gece', dis: '#0b1030', ust: '#7c8fe0', orta: '#3c4ea6', alt: '#222e73', kart: 'linear-gradient(#56689f, #333f85)', kartYazi: '#ffffff', kartVurgu: '#ffd24a', bos: '#1a2254',
      hap: 'linear-gradient(#56689f, #2b3778)', hapYazi: '#ffffff', hapVurgu: '#ffd24a',
      tema: `--t-pan: #eef1fb; --t-box: #ffffff; --t-line: #c3cbea; --t-mut: #55608a; --t-txt: #161d44; --t-trk: #dde2f5; --t-deep: #0b1030; --t-head: #3c4ea6; --t-headtxt: #fff; --t-walbg: #fff; --t-h3: #3c4ea6;
        --t-card: linear-gradient(#ffffff, #f2f4fc); --t-tab: #d5dbf2; --t-btn: linear-gradient(#ffffff, #dfe4f6); --t-now: linear-gradient(90deg, #fff6d6, #ffe7a0 60%); --t-spot: radial-gradient(ellipse at 50% 74%, #ffffff, #e6eaf8 55%, #cdd4ee);` }),
  };
  const cs = document.currentScript, v = cs.dataset.v, s = document.createElement('style');
  document.documentElement.dataset.tema = v;
  s.textContent = (RENK[v] || '') + ' *, *::before, *::after { transition: none !important; animation: none !important; } #hud, #quest, .tools, #mapchip, #hurdachip, #kelchip, #gear { opacity: 1 !important; } body::before, body::after { display: none !important; }';
  document.head.appendChild(s); document.body.classList.remove('sinema');
  if (cs.dataset.p) setTimeout(() => { try { racePanel(); } catch (e) { console.error(e); } }, 300);
})();
