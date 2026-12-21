// Önizleme: alt menü kutusuz, üst göstergeler ve görev kartları krem, kavanozda +1
(() => {
  const css = document.createElement('style'); css.textContent = `
  /* 1) Alt menü: kutusuz simge + kenarlı yazı */
  .tools button::before, .tools button::after { display: none; }
  .tools button { height: 84px; filter: drop-shadow(0 3px 3px rgba(0,0,0,.35)) !important; }
  .tools button > svg { height: 58px; margin: 0 auto 2px; }
  .tools button b { display: inline-block; color: #fff; font-size: 14px; text-shadow: 0 0 3px #0b0e1b, 0 2px 0 #0b0e1b, 2px 0 0 #0b0e1b, -2px 0 0 #0b0e1b, 0 -1px 0 #0b0e1b; }
  .tools button.on b { color: #1d2440; text-shadow: none; background: linear-gradient(#ffe07a, #f2ae1a); border: 2px solid #1d2440; border-radius: 10px; padding: 0 9px 1px; }

  /* 2) Üst göstergeler: krem */
  .lvbar, .odo { background: linear-gradient(#fffaf0, #f3dfb0); color: #3a2f1e; box-shadow: inset 0 0 0 2px #c89a3c; }
  .lvbar b { color: #b0600a; }
  .seg i { background: #e5cf9e; transition: none; } .seg .f { background: linear-gradient(#ffcf4a, #e8960f); }
  .odo .d { background: linear-gradient(#efe2c2, #fffdf6 48%, #fbf3df 52%, #e6d4a8); box-shadow: inset 0 0 0 1px #d2b277; color: #2b2214; }
  .odo .dot { color: #7d6a4c; } #tokens { color: #b0600a; }

  /* 3) Görev kartları: krem */
  .q { color: #3a2f1e; --face: linear-gradient(#fffdf7 1px, #fff3d6 2px, #f6dfae); --edge: #e0a52a; }
  .q:hover { --face: linear-gradient(#ffffff 1px, #fff7e3 2px, #fae7bd); }
  .q::before { background: linear-gradient(#6b4e22 calc(100% - 6px), var(--edge) calc(100% - 5px)) !important; }
  .q em { color: #b0600a; } .q .meter { background: #e5cf9e; } .q .meter i { background: linear-gradient(90deg, #ffcf4a, #e8960f); }

  /* 5) Kavanozda +1 */
  .kel-arti { position: absolute; z-index: 3; left: 50%; top: 4px; transform: translateX(-10%); font: 900 20px "Segoe UI", Arial; color: #ffd24a; text-shadow: 0 0 3px #0b0e1b, 0 2px 0 #0b0e1b, 2px 0 0 #0b0e1b, -2px 0 0 #0b0e1b; pointer-events: none; }
  .kel-par { position: absolute; z-index: 3; width: 14px; height: 14px; pointer-events: none; background: radial-gradient(circle, #fff 0 18%, transparent 20%), conic-gradient(from 0deg, transparent 0 40deg, #fff6a8 45deg, transparent 50deg 130deg, #fff6a8 135deg, transparent 140deg 220deg, #fff6a8 225deg, transparent 230deg 310deg, #fff6a8 315deg, transparent 320deg); }
  #kelchip > svg { filter: drop-shadow(0 0 8px rgba(255, 230, 120, .95)); }`;
  document.head.appendChild(css);
  const k = document.getElementById('kelchip');
  k.insertAdjacentHTML('beforeend', '<span class="kel-arti">+1 🦋</span><i class="kel-par" style="left:12px;top:20px"></i><i class="kel-par" style="left:70px;top:36px;transform:scale(.7)"></i><i class="kel-par" style="left:22px;top:58px;transform:scale(.55)"></i>');
  document.querySelector('.tools button[data-act="shop"]').classList.add('on');
})();
