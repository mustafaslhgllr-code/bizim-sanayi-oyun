// i2-ekran: küçük telefonda (667x375) kalkıştan .3 sn sonra (B, KÖKLE: patinaj dumanı) sayfa görüntüsü. Yarış açık bırakılır; ekran resmi sayfanın son hâlidir.
// -Ek "en=667&boy=375&an=.3"
(async () => {
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/model3d/cikti/drag/c-ortak.js?' + Date.now(); s.onload = ok; s.onerror = () => no(new Error('c-ortak yüklenemedi')); document.body.appendChild(s); });
  const C = CDRG, Q = T.q; T.rafDurdur();
  const fr = parent.document.querySelector('iframe'), en = +(Q.get('genis') || 667), boy = +(Q.get('yuk') || 375), an = +(Q.get('an') || .3);
  fr.style.width = en + 'px'; fr.style.height = boy + 'px'; void fr.offsetWidth; for (let i = 0; i < 40 && innerWidth !== en; i++) { await T.bekle(50); dispatchEvent(new Event('resize')); } await T.bekle(420);
  C.rastgele('t', 7);
  const d = C.basla(C.B(), 7, RIVALS[7], { ayar: d => { d.kaliteSabit = true; } }); const nb = C.niyetYap(C.KB[Q.get('bot') || 'KOKLE']);
  let n = 0; while (drg === d && n++ < 2000) { const q = nb(d); d.gaz = q.gaz; if (q.vites) d.vitesBas = true; T.kare(dragKare, 1); if (d.me.go && d.tGo >= an) break; }
  // GAZ ve VİTES basılı görünsün (gerçek oyunda parmaklar orada)
  T.isaret(document.querySelector('#drg .drg-gaz'), 'pointerdown', undefined, undefined, 1); T.kare(dragKare, 1);
  const r = el => { const b = el.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; };
  T.bitir({ boyut: innerWidth + 'x' + innerHeight, dz: d.dz.W + 'x' + d.dz.H, Yn: Math.round(d.dz.Yn), kay: d.kay.toFixed(2), duman: d.gz.duman.length, vitesYuz: r(document.querySelector('#drg .drg-vites i')), nitroYuz: r(document.querySelector('#drg .drg-nitro i')) });
})().catch(e => T.bitir({ hata: String(e && e.stack || e) }));
