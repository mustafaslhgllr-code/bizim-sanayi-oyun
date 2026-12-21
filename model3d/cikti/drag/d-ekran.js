// d-ekran: sahibine gösterilecek ekranlar. Oyun istenen anda donar, sayfa resmi o anı (düğmeler dahil) çeker. -Ek "an=isik|patinaj|lamba5|nos|hiz|bitis|durak|panelKayip|panelKazanc"
(async () => {
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/model3d/cikti/drag/d-ortak.js?' + Date.now(); s.onload = ok; s.onerror = no; document.body.appendChild(s); });
  const V = DV, an = T.q.get('an') || 'isik', out = { an }; T.rafDurdur(); V.rastgele(() => .5);
  const A = V.A(), B = V.B();
  const kur = (car, ri, say = 5) => { V.tazele(car); S.beaten = 0; S.drgSay = say; dragBaslat(car, ri, RIVALS[ri]); const d = drg; d.kaliteSabit = true; return d; };
  const sur = (d, bot, kosul, max = 5000) => { const niy = V.bot(bot); let n = 0; while (drg === d && !kosul(d) && n < max) { const q = niy(d); V.YOL.dogrudan()(d, q); T.kare(dragKare, 1); n++; } return n; };
  let d = null;
  if (an === 'isik') { d = kur(A, 0, 0); sur(d, 'KUSURSUZ', d => d.sari === 2); sur(d, 'KUSURSUZ', () => false, 12); }
  else if (an === 'patinaj') { d = kur(B, 7); sur(d, 'KOKLE', d => d.faz === 'yaris'); sur(d, 'KOKLE', () => false, 18); }
  else if (an === 'lamba5') { d = kur(B, 7); const niy = V.bot('KUSURSUZ'); let n = 0; while (drg === d && !(d.me.g === 1 && d.lamba === 5) && n < 3000) { const q = niy(d); if (d.me.g >= 1) q.vites = false; V.YOL.dogrudan()(d, q); T.kare(dragKare, 1); n++; } }
  else if (an === 'nos') { d = kur(B, 7); sur(d, 'KUSURSUZ', d => d.nitro); sur(d, 'KUSURSUZ', () => false, 30); }
  else if (an === 'hiz') { d = kur(B, 7); sur(d, 'DUZGUN', d => d.me.x >= 250); }
  else if (an === 'bitis') { d = kur(B, 7); sur(d, 'KUSURSUZ', d => d.faz === 'bitis'); sur(d, 'KUSURSUZ', () => false, 24); }
  else if (an === 'cizgi') { d = kur(A, 0); sur(d, 'KUSURSUZ', d => d.me.x >= 397); }
  else if (an === 'durak') { d = kur(A, 0); sur(d, 'KUSURSUZ', d => d.me.x >= 60); drgDurakla(); T.kare(dragKare, 3); }
  else if (an === 'panelKayip' || an === 'panelKazanc') { const k = V.kos(A, 0, RIVALS[0], an === 'panelKayip' ? 'BOGUK' : 'KUSURSUZ', { ayar: d => { d.kaliteSabit = true; } });
    const b = $('pbody'); out.panel = { baslik: $('ptitle').textContent, kaydir: b.scrollHeight > b.clientHeight + 1, sh: b.scrollHeight, ch: b.clientHeight, vh: innerHeight, ph: $('panel').getBoundingClientRect().height }; }
  if (d && drg === d) { out.durum = { faz: d.faz, sari: d.sari, lamba: d.lamba, g: d.me.g + 1, x: V.r2(d.me.x), v: V.r2(d.me.v * 3.6), kay: V.r2(d.kay), nitro: d.nitro, kalite: d.kalite, durak: d.durak, cizHata: d.cizHata, W: innerWidth, H: innerHeight, k: d.el.style.getPropertyValue('--drg-k') };
    // düğme yüzleri ve tuval üzerindeki örtüşme için dikdörtgenler
    out.dugme = [...d.el.querySelectorAll('button')].map(b => { const i = b.querySelector('i') || b, r = i.getBoundingClientRect(); return `${b.className}: ${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)} ${getComputedStyle(b).display}`; });
    await T.tuval(d.cv, 'drag-d-t-' + an + '-' + (T.q.get('m') || 'pc')); }
  T.bitir(out);
})().catch(e => T.bitir({ hata: String(e && e.stack || e) }));
