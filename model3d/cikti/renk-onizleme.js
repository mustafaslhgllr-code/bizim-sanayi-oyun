// Üst gösterge, görev kartı ve alt menü için renk seçenekleri (yalnızca önizleme).
(() => {
  const kur = (yuz, kenar, cerceve, yazi, vurgu, bos, dolu, hane, haneYazi, cizgi) => `
    .tools button, .q { --face: ${yuz} !important; --edge: ${kenar}; color: ${yazi}; }
    .tools button::before, .q::before { background: linear-gradient(${cerceve} calc(100% - 6px), var(--edge) calc(100% - 5px)) !important; }
    .tools button b { color: ${yazi}; } .q em { color: ${vurgu}; } .q .meter { background: ${bos}; } .q .meter i { background: ${dolu}; }
    .lvbar, .odo { background: ${yuz.replace(/ 1px| 2px/g, '')}; color: ${yazi}; box-shadow: inset 0 0 0 2px ${cizgi}; }
    .lvbar b, #tokens { color: ${vurgu}; } .seg i { background: ${bos}; } .seg .f { background: ${dolu}; }
    .odo .d { background: ${hane}; box-shadow: inset 0 0 0 1px ${cizgi}; color: ${haneYazi}; } .odo .dot { color: ${vurgu}; }`;
  const RENK = {
    a: kur('linear-gradient(#ffe9a3 1px, #ffd45a 2px, #f5a623)', '#b86a08', '#5a3a12', '#3a2408', '#8a3d00', '#d99a2b', 'linear-gradient(#ffffff, #ffe9a3)', 'linear-gradient(#fff6d6, #ffffff 48%, #fff1c4 52%, #f3d98a)', '#3a2408', '#a8690f'),
    b: kur('linear-gradient(#f4faff 1px, #dceeff 2px, #a9d0f2)', '#2f5f9e', '#1d3a66', '#16284a', '#1f5fb0', '#8fb6dc', 'linear-gradient(#ffd45a, #f08a12)', 'linear-gradient(#e3effa, #ffffff 48%, #f2f8ff 52%, #c9def2)', '#16284a', '#5f8fc4'),
    c: kur('linear-gradient(#e0a868 1px, #c98f4e 2px, #9a6328)', '#5e3a14', '#3a220a', '#fff6e0', '#ffe08a', '#7a4d1e', 'linear-gradient(#ffe08a, #ffb52e)', 'linear-gradient(#f3e3c6, #fffaf0 48%, #f7ecd6 52%, #dcc49a)', '#3a220a', '#6b4418'),
    d: kur('linear-gradient(#46558f 1px, #33406f 2px, #1f2748)', '#ffc629', '#0f1428', '#ffffff', '#ffd45a', '#141a33', 'linear-gradient(#ffe08a, #ffb52e)', 'linear-gradient(#10152b, #262f57 48%, #1b2344 52%, #0c1022)', '#ffe9a3', '#6f7fb8'),
  };
  const v = document.currentScript.dataset.v, s = document.createElement('style'); s.textContent = (RENK[v] || '') + ' *, *::before, *::after { transition: none !important; animation: none !important; } #hud, #quest, .tools, #mapchip, #hurdachip, #kelchip, #gear { opacity: 1 !important; } body::before, body::after { display: none !important; }'; document.body.classList.remove('sinema'); if (document.currentScript.dataset.p) setTimeout(() => { try { racePanel(); } catch (e) { console.error(e); } }, 300); document.head.appendChild(s);
})();
