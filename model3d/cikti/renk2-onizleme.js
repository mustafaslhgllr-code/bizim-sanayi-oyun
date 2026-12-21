// İkinci tur renk takımları (yalnızca önizleme): gösterge + görev + alt menü + açılan menüler tek aileden.
(() => {
  const P = 'html[data-tema] #panel:not(.web):not(.mod)';
  const hud = o => `
    .tools button, .q { --face: ${o.yuz} !important; --edge: ${o.kenar}; color: ${o.yazi}; }
    .tools button::before, .q::before { background: linear-gradient(${o.cerceve} calc(100% - 6px), var(--edge) calc(100% - 5px)) !important; }
    .tools button b { color: ${o.yazi}; } .q em { color: ${o.vurgu}; } .q .meter { background: ${o.bos}; } .q .meter i { background: ${o.dolu}; }
    .lvbar, .odo { background: ${o.cubuk}; color: ${o.yazi}; box-shadow: inset 0 0 0 2px ${o.cerceve}; }
    .lvbar b, #tokens { color: ${o.vurgu}; } .seg i { background: ${o.bos}; } .seg .f { background: ${o.dolu}; }
    .odo .d { background: ${o.hane}; box-shadow: inset 0 0 0 1px ${o.haneCizgi}; color: ${o.haneYazi}; } .odo .dot { color: ${o.haneNokta}; }
    ${o.ek || ''}`;
  const RENK = {
    // 1) Tabela: garajın lacivert-sarı tabelası, duvarın kırmızı şeridi, fildişi duvar
    tabela: hud({ yuz: 'linear-gradient(#ffffff 1px, #fffaf0 2px, #f1e7cd)', kenar: '#f5b21b', cerceve: '#1d2440', yazi: '#1d2440', vurgu: '#b3261e', bos: '#e4dac0', dolu: 'linear-gradient(#ffd96a, #f0a312)',
      cubuk: 'linear-gradient(#fffdf6, #f1e7cd)', hane: 'linear-gradient(#141a33, #2c3766 48%, #232c55 52%, #10152b)', haneCizgi: '#0b0e1b', haneYazi: '#ffe08a', haneNokta: '#1d2440',
      ek: `html[data-tema="tabela"] { --t-pan: #f8f2e2; --t-box: #fffdf6; --t-line: #dcd0b0; --t-mut: #655d4b; --t-txt: #1d2440; --t-trk: #ebe2ca; --t-deep: #1d2440;
        --t-head: linear-gradient(#2c3766, #1d2440); --t-headtxt: #ffd24a; --t-walbg: rgba(255,255,255,.14); --t-h3: #b3261e;
        --t-card: linear-gradient(#ffffff, #fbf5e4); --t-tab: #ebe2ca; --t-btn: linear-gradient(#ffffff, #efe5c9); --t-sari: #a8600a; --t-good: #2b8a3a; --t-bad: #c0392b; --t-now: linear-gradient(90deg, #fff4cf, #ffe49c 60%);
        --t-spot: radial-gradient(ellipse at 50% 74%, #ffffff, #f3ebd6 55%, #e2d6b6); }
        ${P} #phead { border-bottom: 5px solid #d8412f; } ${P} #phead #pwal span { color: #fff; } ${P} { border-width: 3px; }` }),
    // 2) Tente: mağazanın kırmızı-beyaz tentesi
    tente: hud({ yuz: 'linear-gradient(#ffffff 1px, #fffaf6 2px, #f6e6de)', kenar: '#d8412f', cerceve: '#7c1f15', yazi: '#3b1611', vurgu: '#c23322', bos: '#f0d9d0', dolu: 'linear-gradient(#ff7a62, #d8412f)',
      cubuk: 'linear-gradient(#ffffff, #f6e6de)', hane: 'linear-gradient(#f3e4dd, #ffffff 48%, #fbf3ef 52%, #ecd6cc)', haneCizgi: '#d9b8ac', haneYazi: '#3b1611', haneNokta: '#c23322',
      ek: `html[data-tema="tente"] { --t-pan: #fcf6f1; --t-box: #ffffff; --t-line: #ecd6cc; --t-mut: #7a5c54; --t-txt: #3b1611; --t-trk: #f3e4dd; --t-deep: #a82a1c;
        --t-head: repeating-linear-gradient(90deg, #e04a36 0 46px, #f6efe9 46px 92px); --t-headtxt: #3b1611; --t-walbg: rgba(255,255,255,.85); --t-h3: #c23322;
        --t-card: linear-gradient(#ffffff, #fdf3ee); --t-tab: #f3e4dd; --t-btn: linear-gradient(#ffffff, #f3e0d8); --t-sari: #a8600a; --t-good: #2b8a3a; --t-bad: #c0392b; --t-now: linear-gradient(90deg, #fff0ea, #ffd9cd 60%);
        --t-spot: radial-gradient(ellipse at 50% 74%, #ffffff, #f8ece6 55%, #ecd6cc); }` }),
    // 3) Modern: bembeyaz kartlar, ince gri çerçeve, mavi vurgu
    modern: hud({ yuz: 'linear-gradient(#ffffff 1px, #ffffff 2px, #eef2f8)', kenar: '#2f7df6', cerceve: '#3a4a6b', yazi: '#1c2740', vurgu: '#1f63d8', bos: '#dde4ef', dolu: 'linear-gradient(#5aa2ff, #2f7df6)',
      cubuk: 'linear-gradient(#ffffff, #eef2f8)', hane: 'linear-gradient(#e8edf5, #ffffff 48%, #f5f8fc 52%, #dbe3ee)', haneCizgi: '#b9c6d8', haneYazi: '#1c2740', haneNokta: '#1f63d8',
      ek: `html[data-tema="modern"] { --t-pan: #f3f6fb; --t-box: #ffffff; --t-line: #dbe3ee; --t-mut: #5b6880; --t-txt: #1c2740; --t-trk: #e6ecf5; --t-deep: #3a4a6b;
        --t-head: linear-gradient(#ffffff, #e9eef6); --t-headtxt: #1c2740; --t-walbg: #e6ecf5; --t-h3: #1f63d8;
        --t-card: linear-gradient(#ffffff, #f8fafd); --t-tab: #e6ecf5; --t-btn: linear-gradient(#ffffff, #e6ecf5); --t-sari: #a8600a; --t-good: #2b8a3a; --t-bad: #c0392b; --t-now: linear-gradient(90deg, #eaf2ff, #d3e4ff 60%);
        --t-spot: radial-gradient(ellipse at 50% 74%, #ffffff, #edf2f9 55%, #d9e2ef); }
        ${P} .tabs .on, ${P} .tabs .on:hover { background: linear-gradient(#5aa2ff, #2f7df6); color: #fff; }` }),
    // 4) Usta: koyu yeşil önlük ve pirinç sarısı, eski usul atölye tabelası
    usta: hud({ yuz: 'linear-gradient(#fffdf4 1px, #fbf6e6 2px, #ebe2c6)', kenar: '#c9962a', cerceve: '#1f4034', yazi: '#1b2f27', vurgu: '#9a6a08', bos: '#ddd5b8', dolu: 'linear-gradient(#f3cf63, #c9962a)',
      cubuk: 'linear-gradient(#fffdf4, #ebe2c6)', hane: 'linear-gradient(#17332a, #2b5a49 48%, #24503f 52%, #12281f)', haneCizgi: '#0d1d17', haneYazi: '#f6e3a1', haneNokta: '#1f4034',
      ek: `html[data-tema="usta"] { --t-pan: #f6f1df; --t-box: #fffdf4; --t-line: #d8cfae; --t-mut: #5f6654; --t-txt: #1b2f27; --t-trk: #e8e0c4; --t-deep: #1f4034;
        --t-head: linear-gradient(#2f6451, #1f4034); --t-headtxt: #f6e3a1; --t-walbg: rgba(255,255,255,.14); --t-h3: #2f6451;
        --t-card: linear-gradient(#ffffff, #f9f4e2); --t-tab: #e8e0c4; --t-btn: linear-gradient(#ffffff, #ece3c6); --t-sari: #9a6a08; --t-good: #2b8a3a; --t-bad: #c0392b; --t-now: linear-gradient(90deg, #f7efcf, #f0dc9a 60%);
        --t-spot: radial-gradient(ellipse at 50% 74%, #ffffff, #f1ead3 55%, #dfd5b2); }
        ${P} #phead { border-bottom: 5px solid #c9962a; } ${P} #phead #pwal span { color: #fff; } ${P} { border-width: 3px; }` }),
  };
  const cs = document.currentScript, v = cs.dataset.v, s = document.createElement('style');
  document.documentElement.dataset.tema = v;
  s.textContent = (RENK[v] || '') + ' *, *::before, *::after { transition: none !important; animation: none !important; } #hud, #quest, .tools, #mapchip, #hurdachip, #kelchip, #gear { opacity: 1 !important; } body::before, body::after { display: none !important; }';
  document.head.appendChild(s); document.body.classList.remove('sinema');
  if (cs.dataset.p) setTimeout(() => { try { racePanel(); } catch (e) { console.error(e); } }, 300);
})();
