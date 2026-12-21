// t3 (tasarım): yarış fişi taslağı gerçek sonuç penceresine sığıyor mu? Sadece bu test sayfasında geçici dragFisHtml tanımlar, oyun dosyasına dokunmaz.
// -Ek "durum=kayip" (varsayılan) ya da "durum=galip", "uzun=1" iki satırlık ipucu + NİTRO satırı
(async () => {
  T.rafDurdur();
  const st = document.createElement('style');
  st.textContent = `
  .drg-fis { background: #f4efe2; color: #1d2440; border-radius: 6px; padding: 6px 12px 7px; margin: 0 0 6px; text-align: left; font: 700 13px/1.25 "Segoe UI", Arial, sans-serif; font-variant-numeric: tabular-nums; box-shadow: inset 0 0 0 1px #d6ccb6; }
  .drg-fis-iki { display: grid; grid-template-columns: 1.25fr 1fr; gap: 0 16px; }
  .drg-fis table { width: 100%; border-collapse: collapse; }
  .drg-fis th { font-size: 11px; color: #6b5f48; text-align: right; font-weight: 800; padding: 0 0 1px; } .drg-fis th:first-child { text-align: left; color: #1d2440; font-size: 12px; font-weight: 900; letter-spacing: .5px; }
  .drg-fis td { padding: 1px 0; text-align: right; } .drg-fis td:first-child { text-align: left; }
  .drg-fis tr.drg-top td { border-top: 1px solid #b9ad94; font-weight: 900; font-size: 14.5px; }
  .drg-fis .drg-iyi { color: #2f7d36; } .drg-fis .drg-kotu { color: #b5331b; }
  .drg-fis-yan { border-left: 2px dashed #b9ad94; padding-left: 14px; display: grid; grid-template-columns: auto 1fr; gap: 1px 8px; align-content: start; font-size: 12.5px; } .drg-fis-yan b { text-align: right; font-weight: 900; }
  .drg-fis-yan u { text-decoration: none; display: inline-block; min-width: 17px; text-align: center; border-radius: 4px; margin-left: 2px; color: #fff; font-weight: 900; font-size: 11.5px; line-height: 16px; }
  .drg-fis .drg-nm { background: #2f7d36; } .drg-fis .drg-ni { background: #c58a00; } .drg-fis .drg-ng { background: #d2691e; } .drg-fis .drg-ne { background: #b5331b; }
  .drg-fis-son { border-top: 2px dashed #b9ad94; margin-top: 4px; padding-top: 3px; font-size: 12.5px; } .drg-fis-son b { font-weight: 900; }
  `;
  document.head.appendChild(st);
  const v2 = x => x.toFixed(2).replace('.', ','), HARF = { M: 'drg-nm', 'İ': 'drg-ni', G: 'drg-ng', E: 'drg-ne' };
  // Taslak: fis = { reak, erken, kalkis, t100, sure, hiz, vites: ['M','İ','G','E'], nitroM, ideal, rakip: { ad, reak, sure }, fark, farkM, ipucu }
  window.dragFisHtml = (f, r) => {
    const bitti = f.sure > 0, top = f.reak + f.sure, rtop = f.rakip.reak + f.rakip.sure, kisa = f.rakip.ad.split(' ').pop();
    const sat = (ad, a, b) => `<tr><td>${ad}</td><td class="${a === null ? '' : a <= b ? 'drg-iyi' : 'drg-kotu'}">${a === null ? '-' : v2(a)}</td><td>${v2(b)}</td></tr>`;
    return `<div class="drg-fis"><div class="drg-fis-iki">
      <table><tr><th>YARIŞ FİŞİ</th><th>SEN</th><th>${kisa.toLocaleUpperCase('tr-TR')}</th></tr>
      ${sat(f.erken ? 'Reaksiyon (ceza)' : 'Reaksiyon', f.reak, f.rakip.reak)}${sat('400 metre', bitti ? f.sure : null, f.rakip.sure)}
      <tr class="drg-top"><td>Toplam</td><td class="${r.win ? 'drg-iyi' : 'drg-kotu'}">${bitti ? v2(top) : 'bitmedi'}</td><td>${v2(rtop)}</td></tr></table>
      <div class="drg-fis-yan"><span>Kalkış</span><b>${f.kalkis}</b><span>0-100</span><b>${f.t100 ? v2(f.t100) + ' sn' : '-'}</b><span>Bitiş</span><b>${bitti ? Math.round(f.hiz) + ' km/s' : '-'}</b><span>Vites</span><b>${f.vites.map(h => `<u class="${HARF[h]}">${h}</u>`).join('')}</b>${f.nitroM === undefined ? '' : `<span>NİTRO</span><b>${f.nitroM === null ? 'basmadın' : Math.round(f.nitroM) + '. metre'}</b>`}</div></div>
      <div class="drg-fis-son">${bitti ? `Arabanın en iyisi <b>${v2(f.ideal)}</b>, sen <b>${f.sure - f.ideal >= 0 ? '+' : '-'}${v2(Math.abs(f.sure - f.ideal))}</b>. ` : ''}Fark <b>${v2(Math.abs(f.fark))} sn</b> (${Math.round(Math.abs(f.farkM))} m) ${r.win ? 'önde' : 'geride'}.</div></div>`;
  };
  const galip = T.q.get('durum') === 'galip', uzun = T.q.get('uzun') === '1';
  const fis = galip
    ? { reak: .27, erken: false, kalkis: 'süper', t100: 7.41, sure: 15.48, hiz: 152, vites: ['M', 'M', 'İ', 'M'], ideal: 15.54, rakip: { ad: 'Acemi Ali', reak: .54, sure: 15.8 }, fark: .59, farkM: 23, ipucu: '' }
    : { reak: .62, erken: false, kalkis: 'patinaj', t100: 8.35, sure: 16.21, hiz: 151, vites: ['İ', 'M', 'G', 'E'], nitroM: uzun ? 212 : undefined, ideal: 15.54, rakip: { ad: 'Kurye Ece', reak: .47, sure: 15.1 }, fark: -1.26, farkM: 52,
      ipucu: uzun ? 'En çok kalkışta kaybettin: teker boşa döndü. Işıklar yanarken ibreyi yeşil bantta tut.' : 'Vitesi erken attın. Işıkların hepsi yeşil olunca bas.' };
  emit('raceEnd', { win: galip, coins: galip ? 150 : 0, gems: galip ? 2 : 0, first: galip, rv: RIVALS[galip ? 0 : 1], idx: galip ? 0 : 1, time: fis.sure, carId: S.cars[0].id, fis });
  await T.bekle(300);
  const pb = $('pbody'), pn = $('panel'), f = document.querySelector('.drg-fis'), R = e => { const r = e.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; };
  T.bitir({ ekran: [innerWidth, innerHeight], yan: typeof yanMi === 'function' && yanMi(), panel: R(pn), govde: R(pb), fis: R(f), paragraflar: [...pb.querySelectorAll('.big > p')].map(p => R(p).h), dugme: R(pb.querySelector('button')), kaydirmaGerek: pb.scrollHeight - pb.clientHeight, govdeScroll: pb.scrollHeight, govdeClient: pb.clientHeight });
})();
