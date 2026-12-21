// x-park-direksiyon: preview only. Opens Park stage 1, hides the pad + lever, lays a mockup steering wheel and pedals on top. Changes no game file.
(async () => {
  const out = {};
  try {
    T.rafDurdur();
    turBaslat('park', 0);
    for (let i = 0; i < 40; i++) T.kare(parkKare, 1);
    const P = document.getElementById('prk');
    P.querySelectorAll('.prk-dir,.prk-kol,.prk-el').forEach(e => e.style.setProperty('display', 'none', 'important'));
    const st = document.createElement('style');
    st.textContent = `
    .mk { position:absolute; pointer-events:none; font:900 11px/1 "Segoe UI",Arial,sans-serif; color:#fff; letter-spacing:.4px; text-shadow:0 1px 2px #0b0e1b; }
    .mk-dir { left:14px; bottom:10px; width:150px; height:150px; }
    .mk-dir svg { width:100%; height:100%; transform:rotate(-38deg); filter:drop-shadow(0 4px 0 rgba(0,0,0,.4)); }
    .mk-ok { left:14px; bottom:164px; width:150px; text-align:center; opacity:.8; }
    .mk-ped { bottom:12px; border-radius:12px; box-shadow:inset 0 0 0 2px rgba(255,255,255,.75), 0 4px 0 rgba(0,0,0,.45); display:flex; align-items:flex-end; justify-content:center; padding-bottom:9px; box-sizing:border-box;
      background-image:repeating-linear-gradient(180deg, transparent 0 9px, rgba(0,0,0,.28) 9px 13px); }
    .mk-gaz { right:20px; width:58px; height:118px; background-color:#4a5168; background-image:repeating-linear-gradient(180deg, transparent 0 9px, rgba(0,0,0,.3) 9px 13px), linear-gradient(180deg,#8b93ab,#4a5168); }
    .mk-fren { right:90px; width:84px; height:78px; background-image:repeating-linear-gradient(180deg, transparent 0 9px, rgba(0,0,0,.3) 9px 13px), linear-gradient(180deg,#8b93ab,#4a5168); }
    .mk-vites { right:20px; bottom:142px; width:58px; height:96px; border-radius:14px; background:linear-gradient(180deg, rgba(20,24,44,.75), rgba(11,14,27,.65)); box-shadow:inset 0 0 0 2px rgba(255,255,255,.3), 0 3px 0 rgba(0,0,0,.35); }
    .mk-vites b { position:absolute; left:6px; right:6px; height:38px; border-radius:10px; display:flex; align-items:center; justify-content:center; font-size:20px; }
    .mk-vites .d { top:6px; background:linear-gradient(180deg,#62db80,#2fa84f); box-shadow:inset 0 0 0 2px #fff; }
    .mk-vites .r { bottom:6px; color:#ffb7a6; }
    .mk-el { right:186px; bottom:14px; width:62px; height:62px; border-radius:50%; display:flex; align-items:center; justify-content:center; text-align:center; line-height:1.1;
      background:radial-gradient(circle at 50% 28%, #e8604a, #c0392b 56%, #8f2318); box-shadow:inset 0 0 0 3px rgba(255,255,255,.88), 0 4px 0 rgba(0,0,0,.38); }`;
    document.head.appendChild(st);
    const wheel = `<svg viewBox="-100 -100 200 200">
      <defs><radialGradient id="mkr" cx="50%" cy="35%" r="70%"><stop offset="0" stop-color="#4b5270"/><stop offset="1" stop-color="#151a2c"/></radialGradient>
      <radialGradient id="mkg" cx="50%" cy="30%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#dfe4ee"/><stop offset="1" stop-color="#a9b0c4"/></radialGradient></defs>
      <circle r="92" fill="none" stroke="url(#mkr)" stroke-width="20"/>
      <circle r="92" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="2"/>
      <circle r="82" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="2"/>
      <path d="M-84 6 L-30 14 L-24 -6 L-84 -14 Z" fill="url(#mkg)"/>
      <path d="M84 6 L30 14 L24 -6 L84 -14 Z" fill="url(#mkg)"/>
      <path d="M-12 26 L-16 84 L16 84 L12 26 Z" fill="url(#mkg)"/>
      <circle r="32" fill="url(#mkg)" stroke="#8d95ab" stroke-width="2"/>
      <circle r="13" fill="#ffc629" stroke="#c68f05" stroke-width="2"/>
      <rect x="-5" y="-101" width="10" height="20" rx="3" fill="#ffc629"/>
    </svg>`;
    const kat = document.createElement('div');
    kat.innerHTML = `<div class="mk mk-ok">◀ ÇEVİR ▶</div><div class="mk mk-dir">${wheel}</div>
      <div class="mk mk-vites"><b class="d">D</b><b class="r">R</b></div>
      <div class="mk mk-el">EL<br>FRENİ</div>
      <div class="mk mk-ped mk-fren">FREN</div><div class="mk mk-ped mk-gaz">GAZ</div>`;
    P.appendChild(kat);
    T.kare(parkKare, 1);
    out.tamam = true;
  } catch (e) { out.hata = String(e && e.stack || e); }
  T.bitir(out);
})();
