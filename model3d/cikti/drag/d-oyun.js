// d-oyun: gerçek giriş yolu. Araç çubuğundaki Yarış düğmesi -> rakip listesindeki Yarış düğmesi (gerçek click) -> klavye ya da dokunma olaylarıyla tam yarış.
// Üç oyun art arda: kazanç, "Yarışlara dön" ile kayıp, sonra ✕ / Esc ile bırakma; sonra Garaj. -Ek "yol=tus|dokun"
(async () => {
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/model3d/cikti/drag/d-ortak.js?' + Date.now(); s.onload = ok; s.onerror = no; document.body.appendChild(s); });
  const V = DV, yol = T.q.get('yol') || 'tus', out = { yol }, kalan = []; T.rafDurdur(); V.rastgele(() => .5);
  const bak = (ad, v, ok) => { out[ad] = (ok ? 'OK ' : 'KALDI ') + (typeof v === 'string' ? v : JSON.stringify(v)); if (!ok) kalan.push(ad); };
  // dinleyici sızıntısı: oyun sırasında pencereye/belgeye eklenen ve kaldırılan dinleyiciler
  const net = { w: 0, d: 0 }; for (const [h, k] of [[window, 'w'], [document, 'd']]) { const a = h.addEventListener, r = h.removeEventListener; h.addEventListener = function () { net[k]++; return a.apply(this, arguments); }; h.removeEventListener = function () { net[k]--; return r.apply(this, arguments); }; }
  const panel = () => { const b = $('pbody'); return { acik: !$('modal').hidden, baslik: $('ptitle').textContent, fis: !!b.querySelector('.drg-fis'), kaydir: b.scrollHeight > b.clientHeight + 1, yazi: b.innerText.replace(/\s+/g, ' ').trim().slice(0, 300) }; };
  const tikla = sel => { const e = document.querySelector(sel); if (!e) throw new Error('yok: ' + sel); e.click(); };
  S.fuel = 5; raceCar = S.cars[0].id; S.drgSay = 0; const yak0 = S.fuel; V.tazele(S.cars[0]);
  const oyna = (botAd, bitis) => { // gerçek olaylarla sür; bitis(d, n): true dönerse o karede ✕/Esc basılır
    const d = drg; if (!d) return { yok: true }; const niy = V.bot(botAd), yaz = V.YOL[yol](); let n = 0, tam = true, c0 = custT;
    while (drg === d && n < 6000) { const q = niy(d); yaz(d, q); if (bitis && bitis(d, n)) { if (yol === 'tus') { T.tus('Escape'); T.tus('Escape', false); } else { T.isaret(V.dug('cik'), 'pointerdown', undefined, undefined, 9); T.isaret(V.dug('cik'), 'pointerup', undefined, undefined, 9); } }
      tam = tam && tamOyun(); T.kare(dragKare, 1); if (drg === d) frame(T.t); n++; }
    if (yol === 'tus') T.tus('ArrowUp', false); else T.isaret(document.body, 'pointerup', 1, 1, 11);
    return { n, tamOyun: tam, garajDurdu: custT === c0, drg: drg === null ? 'null' : 'DOLU', katman: !!document.getElementById('drg') };
  };
  // 1. kazanç
  const c0 = S.coins, g0 = S.gems, b0 = S.beaten, i0 = V.iz.cagri, w0 = net.w, dd0 = net.d;
  tikla('#toolbar [data-act="race"]'); const rp = panel(); tikla('#pbody [data-act="startrace"][data-id="0"]');
  out.panel0 = rp.baslik; const s1 = oyna('KUSURSUZ'); const p1 = panel();
  bak('oyun1', { surus: s1, panel: p1, para: S.coins - c0, elmas: S.gems - g0, beaten: S.beaten - b0, cagri: V.iz.cagri - i0, win: V.iz.son.win, sure: V.iz.son.fis.sure, dinleyici: [net.w - w0, net.d - dd0] },
    s1.tamOyun && s1.garajDurdu && s1.drg === 'null' && !s1.katman && p1.acik && p1.baslik === 'Kazandın!' && p1.fis && !p1.kaydir && S.coins - c0 === RIVALS[0].prize && S.gems - g0 === 2 && V.iz.cagri - i0 === 1 && net.w - w0 === 0 && net.d - dd0 === 0);
  // garaj sonra işliyor mu
  { const ct = custT; for (let i = 0; i < 5; i++) { T.t += 16.7; frame(T.t); } out.garajSonra = custT !== ct ? 'OK işliyor' : 'KALDI durdu'; if (custT === ct) kalan.push('garajSonra'); }
  // 2. "Yarışlara dön" -> Tekrar -> kayıp
  const c1 = S.coins, i1 = V.iz.cagri;
  tikla('#pbody [data-act="race"]'); tikla('#pbody [data-act="startrace"][data-id="0"]'); const s2 = oyna('BOGUK'); const p2 = panel();
  bak('oyun2', { surus: s2, panel: p2, para: S.coins - c1, cagri: V.iz.cagri - i1, win: V.iz.son.win, ipucu: V.iz.son.fis.ipucu, dinleyici: [net.w - w0, net.d - dd0] },
    s2.drg === 'null' && !s2.katman && p2.baslik === 'Bu sefer olmadı' && p2.fis && !p2.kaydir && p2.yazi.includes(V.iz.son.fis.ipucu) && S.coins === c1 && V.iz.cagri - i1 === 1 && net.w - w0 === 0 && net.d - dd0 === 0);
  // 3. bırakma: yarışın 2. saniyesinde ✕/Esc, 20 kare sonra bir daha
  const i2 = V.iz.cagri; tikla('#pbody [data-act="race"]'); tikla('#pbody [data-act="startrace"][data-id="0"]');
  let ilk = -1; const s3 = oyna('DUZGUN', (d, n) => { if (d.faz === 'yaris' && d.tGo > 2 && ilk < 0) { ilk = n; return true; } return ilk >= 0 && n === ilk + 20; }); const p3 = panel();
  bak('oyun3', { surus: s3, panel: p3, cagri: V.iz.cagri - i2, arg: V.iz.arg.slice(3), dinleyici: [net.w - w0, net.d - dd0] },
    s3.drg === 'null' && p3.baslik === 'Bu sefer olmadı' && !p3.fis && p3.yazi.includes('Yarışı yarıda bıraktın.') && V.iz.cagri - i2 === 1 && V.iz.arg[3] === false && V.iz.arg[4] === 0 && V.iz.arg[5].birakti === true && net.w - w0 === 0 && net.d - dd0 === 0);
  bak('benzin', `${yak0 - S.fuel} yakıldı (3 bekleniyor)`, yak0 - S.fuel === 3);
  // Garaj düğmesi; garajın Esc'si yine çalışıyor (drag dinleyicileri gitti)
  tikla('#pbody [data-act="close"]'); const kapali = $('modal').hidden; tikla('#toolbar [data-act="race"]'); T.tus('Escape'); T.tus('Escape', false);
  bak('garaj', { kapali, escKapatti: $('modal').hidden, drg: drg === null }, kapali && $('modal').hidden && drg === null);
  V.rastgele(); out.kalan = kalan; T.bitir(out);
})().catch(e => T.bitir({ hata: String(e && e.stack || e) }));
