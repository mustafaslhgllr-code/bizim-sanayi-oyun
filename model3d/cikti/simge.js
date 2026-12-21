// Önizleme: sağdaki hurdalık ve kelebek düğmelerini kutusuz simgeye çevirir (oyuna konmadan önce bakmak için)
(() => {
  const SVG = `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">
  <symbol id="i-hurdayigin" viewBox="0 0 80 72">
    <ellipse cx="40" cy="65" rx="34" ry="5.5" fill="rgba(0,0,0,.32)"/>
    <!-- alttaki ezik araba -->
    <path d="M7 46 L11 37 Q13 34 17 34 L58 33 Q63 33 65 37 L69 45 L69 60 Q69 62 67 62 L9 62 Q7 62 7 60 Z" fill="#b8572d" stroke="#14182e" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M17 38 L29 37.5 L28 43 L15 43.5 Z M33 37.4 L47 37 L48 42.6 L32 43 Z M51 37 L59 37 L62 42.4 L52 42.6 Z" fill="#6f8ea6" stroke="#14182e" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M9 50 L67 49" stroke="#7d3516" stroke-width="2"/>
    <circle cx="22" cy="55" r="2.4" fill="#7d3516"/><circle cx="47" cy="54" r="3" fill="#8f4a22"/><path d="M36 56 q3 -3 6 0" stroke="#7d3516" stroke-width="1.6" fill="none"/>
    <path d="M10 41 Q12 36 17 36" stroke="rgba(255,255,255,.35)" stroke-width="2" fill="none"/>
    <!-- üstteki ezik araba, hafif yamuk -->
    <g transform="rotate(-6 38 26)">
      <path d="M14 30 L18 21 Q20 18 24 18 L55 17 Q60 17 62 21 L65 29 L65 36 Q65 38 63 38 L16 38 Q14 38 14 36 Z" fill="#3a9a8f" stroke="#14182e" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M24 22 L35 21.6 L34 27 L22 27.4 Z M39 21.5 L51 21.2 L53 26.6 L38 27 Z" fill="#9fc3d6" stroke="#14182e" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M44 22 L49 26" stroke="#14182e" stroke-width="1.2"/>
      <circle cx="28" cy="32.5" r="2" fill="#226b63"/><circle cx="52" cy="32" r="2.6" fill="#b8572d"/>
      <path d="M17 25 Q19 20 24 20" stroke="rgba(255,255,255,.4)" stroke-width="2" fill="none"/>
    </g>
    <!-- yaslanmış lastik -->
    <circle cx="68" cy="51" r="10.5" fill="#23262e" stroke="#14182e" stroke-width="2.4"/>
    <circle cx="68" cy="51" r="5" fill="#9aa1ab" stroke="#14182e" stroke-width="1.6"/>
    <circle cx="68" cy="51" r="1.6" fill="#4a505a"/>
    <path d="M60.5 45 A10 10 0 0 1 66 41.2" stroke="rgba(255,255,255,.3)" stroke-width="1.8" fill="none"/>
  </symbol>
  <symbol id="i-kavanoz" viewBox="0 0 64 76">
    <ellipse cx="32" cy="70" rx="22" ry="4.5" fill="rgba(0,0,0,.3)"/>
    <!-- cam kavanoz -->
    <path d="M14 22 Q10 25 10 31 L10 60 Q10 68 18 68 L46 68 Q54 68 54 60 L54 31 Q54 25 50 22 Z" fill="rgba(190,230,255,.55)" stroke="#14182e" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M15 32 L15 59 Q15 63 19 64" stroke="rgba(255,255,255,.85)" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M47 30 L47 38" stroke="rgba(255,255,255,.7)" stroke-width="2.2" stroke-linecap="round"/>
    <!-- kapak -->
    <rect x="12" y="11" width="40" height="12" rx="3.5" fill="#d99a2b" stroke="#14182e" stroke-width="2.6"/>
    <path d="M17 13 L17 21 M23 13 L23 21 M29 13 L29 21 M35 13 L35 21 M41 13 L41 21 M47 13 L47 21" stroke="#a66d12" stroke-width="1.6"/>
    <path d="M14.5 14 L49 14" stroke="rgba(255,255,255,.5)" stroke-width="1.6"/>
    <!-- içerideki kelebek -->
    <g transform="translate(32 44) rotate(-8)">
      <path d="M0 -2 C-6 -16 -21 -17 -20 -6 C-19 1 -9 2 0 0 Z" fill="#ff9a1f" stroke="#14182e" stroke-width="2"/>
      <path d="M0 -2 C6 -16 21 -17 20 -6 C19 1 9 2 0 0 Z" fill="#ff9a1f" stroke="#14182e" stroke-width="2"/>
      <path d="M0 0 C-5 2 -15 4 -13 11 C-11 16 -3 10 0 3 Z" fill="#ffb84d" stroke="#14182e" stroke-width="2"/>
      <path d="M0 0 C5 2 15 4 13 11 C11 16 3 10 0 3 Z" fill="#ffb84d" stroke="#14182e" stroke-width="2"/>
      <circle cx="-12" cy="-8" r="2.6" fill="#fff6d8"/><circle cx="12" cy="-8" r="2.6" fill="#fff6d8"/>
      <circle cx="-16" cy="-5" r="1.4" fill="#14182e"/><circle cx="16" cy="-5" r="1.4" fill="#14182e"/>
      <rect x="-1.8" y="-9" width="3.6" height="17" rx="1.8" fill="#3a2a1a"/>
      <path d="M-1 -9 Q-4 -15 -7 -16 M1 -9 Q4 -15 7 -16" stroke="#3a2a1a" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    </g>
    <!-- parıltı -->
    <path d="M51 6 l1.5 3.5 l3.5 1.5 l-3.5 1.5 l-1.5 3.5 l-1.5 -3.5 l-3.5 -1.5 l3.5 -1.5 Z" fill="#fff3a0" stroke="#14182e" stroke-width="1"/>
  </symbol>
  <symbol id="i-haritam" viewBox="0 0 80 70">
    <ellipse cx="40" cy="64" rx="32" ry="5" fill="rgba(0,0,0,.3)"/>
    <!-- katlanmış kâğıt harita: üç kanat -->
    <path d="M8 22 L28 16 L28 58 L8 63 Z" fill="#f3e6c2" stroke="#14182e" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M28 16 L52 22 L52 64 L28 58 Z" fill="#e6d3a2" stroke="#14182e" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M52 22 L72 16 L72 58 L52 64 Z" fill="#f3e6c2" stroke="#14182e" stroke-width="2.6" stroke-linejoin="round"/>
    <!-- çimen, su, yollar -->
    <path d="M10 46 Q16 42 24 45 L26 57.6 L10 61.6 Z" fill="#9fd38a"/>
    <path d="M54 25 Q62 28 70 24 L70 33 Q62 37 54 34 Z" fill="#8cc8ec"/>
    <path d="M10 34 L27 30 L40 36 L52 33 L71 41" stroke="#fff" stroke-width="5" fill="none" stroke-linejoin="round"/>
    <path d="M10 34 L27 30 L40 36 L52 33 L71 41" stroke="#c9a463" stroke-width="1.2" fill="none" stroke-dasharray="3 3"/>
    <path d="M38 18 L41 62" stroke="#fff" stroke-width="4"/>
    <path d="M60 46 l3 3 m0 -3 l-3 3" stroke="#d8402f" stroke-width="2" stroke-linecap="round"/>
    <path d="M14 26 l2 2 m0 -2 l-2 2" stroke="#d8402f" stroke-width="1.6" stroke-linecap="round"/>
    <!-- kırmızı iğne: bizim dükkân -->
    <path d="M40 41 C40 41 28 28 28 19 A12 12 0 0 1 52 19 C52 28 40 41 40 41 Z" fill="#e4432f" stroke="#14182e" stroke-width="2.6" stroke-linejoin="round"/>
    <circle cx="40" cy="19" r="5" fill="#fff" stroke="#14182e" stroke-width="1.8"/>
    <path d="M32 13 Q35 9 40 8.5" stroke="rgba(255,255,255,.55)" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  </symbol></svg>`;
  document.body.insertAdjacentHTML('afterbegin', SVG);
  const css = document.createElement('style'); css.textContent = `
  /* sağ sütun: hepsi aynı genişlikte ve sağa hizalı */
  #mapchip { min-width: 0; }
  :is(#hurdachip, #kelchip).simge { width: 96px; padding: 0; display: grid; justify-items: center; gap: 1px; filter: drop-shadow(0 3px 3px rgba(0,0,0,.35)) !important; cursor: pointer; }
  :is(#hurdachip, #kelchip).simge::before, :is(#hurdachip, #kelchip).simge::after { display: none; }
  :is(#hurdachip, #kelchip).simge svg { width: 78px; height: 66px; margin: 0; transition: transform .15s; }
  :is(#hurdachip, #kelchip).simge:hover svg { transform: translateY(-3px) scale(1.06); }
  :is(#hurdachip, #kelchip).simge b { font-size: 14px; color: #fff; text-shadow: 0 0 3px #0b0e1b, 0 2px 0 #0b0e1b, 2px 0 0 #0b0e1b, -2px 0 0 #0b0e1b, 0 -1px 0 #0b0e1b; }
  :is(#hurdachip, #kelchip).simge small { background: rgba(11,14,27,.82); color: var(--yellow); border-radius: 9px; padding: 1px 9px; font-weight: 800; font-size: 12.5px; margin-top: 1px; }
  #hurdachip.simge .yeni { top: 0; right: 2px; }
  #kelchip.simge svg { width: 60px; height: 70px; } #kelchip.simge small { display: none; } /* sayı sadece pencerede görünür */
  #mapchip.simge { width: 96px; padding: 0; display: grid; grid-template-columns: auto auto; justify-content: center; align-items: center; column-gap: 4px; filter: drop-shadow(0 3px 3px rgba(0,0,0,.35)) !important; }
  #mapchip.simge::before, #mapchip.simge::after { display: none; }
  #mapchip.simge > svg { grid-column: 1 / -1; justify-self: center; width: 78px; height: 68px; transition: transform .15s; }
  #mapchip.simge:hover > svg { transform: translateY(-3px) scale(1.06); }
  #mapchip.simge #rate { background: rgba(11,14,27,.82); border-radius: 9px 0 0 9px; padding: 1px 2px 1px 9px; font-size: 15px; color: #fff; }
  #mapchip.simge .st { background: rgba(11,14,27,.82); border-radius: 0 9px 9px 0; padding: 1px 9px 1px 2px; margin-left: -4px; font-size: 15px; }
  #mapchip.simge small { grid-column: 1 / -1; text-align: center; color: #fff; text-shadow: 0 0 3px #0b0e1b, 0 1px 0 #0b0e1b; }`;
  document.head.appendChild(css);
  const h = document.getElementById('hurdachip'), k = document.getElementById('kelchip');
  h.classList.add('simge'); h.querySelector('svg').innerHTML = '<use href="#i-hurdayigin"/>'; h.querySelector('svg').setAttribute('viewBox', '0 0 80 72');
  k.classList.add('simge'); k.querySelector('.kel-em').outerHTML = '<svg viewBox="0 0 64 76" aria-hidden="true"><use href="#i-kavanoz"/></svg>';
  const m = document.getElementById('mapchip'); m.classList.add('simge'); [...m.childNodes].forEach(n => { if (n.nodeType === 3) n.remove(); });
  m.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 80 70" aria-hidden="true"><use href="#i-haritam"/></svg>');
  setInterval(() => { const r = m.getBoundingClientRect(); h.style.top = r.bottom + 6 + 'px'; }, 100); // hurdalık haritanın altına
})();
