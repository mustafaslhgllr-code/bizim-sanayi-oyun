// k1-kumanda.js — bağımsız denetçi: simit (180°'yi aşan tam tur, bırakınca yumuşak dönüş, görüntü), iki parmak, süzülme / fren / klavye mesafeleri,
// basılı pedal görüntüsü, R seçiliyken gaz (tersine), duran arabada fren. -Telefon / -Dik (dokunmatik) ve PC (sadece klavye kısmı) ile çalıştır.
(() => {
  const sat = [], olc = {}; let kalan = 0;
  const bak = (ad, ok, deger) => { if (!ok) kalan++; sat.push(`${ok ? 'GEÇTİ' : 'KALDI'} ${ad}: ${deger}`); };
  try {
    T.rafDurdur(); parkBaslat(0, PARKCI[0], T.araba('broadway')); const d = prk; const kare = n => { for (let i = 0; i < n && prk; i++) T.kare(parkKare, 1); };
    kare(80); const G = d.gir, dok = !!d.dz.tek;
    // sahneyi boşalt: araba engelsiz düz yolda (çarpışma ölçümü bozmasın)
    d.B.engel = []; Object.assign(d, { x: 2, y: 3, th: 0, v: 0, st: 0 });
    const sifirla = () => { Object.assign(d, { x: 2, y: 3, th: 0, v: 0, st: 0 }); G.dir = 0; d.kdir = 0; kare(15); };
    if (dok) {
      const yan = typeof yanMi === 'function' && yanMi(), GW = document.documentElement.clientWidth, R = d.el.getBoundingClientRect();
      const P = (tip, x, y, id, h = d.cv) => { const cx = R.left + x, cy = R.top + y; if (yan) T.isaret(h, tip, GW - cy, cx, id); else T.isaret(h, tip, cx, cy, id); };
      const c = q => { const b = d.el.querySelector(q).getBoundingClientRect(); return [b.left - R.left + b.width / 2, b.top - R.top + b.height / 2, b.height, b.width]; };
      const [tx, ty, tH, tW] = c('.prk-tek'), [gx, gy] = c('.prk-gaz'), [fx, fy] = c('.prk-fren'), [vx, vy, vh] = c('.prk-vit');
      bak('simit ~150 px', Math.abs(tW - 150) < 2 && Math.abs(tH - 150) < 2, `${tW}x${tH}`);
      const nokta = (a, r = 60) => [tx + r * Math.cos(a * Math.PI / 180), ty + r * Math.sin(a * Math.PI / 180)];
      const cevir = (id, a0, a1, adim = 10) => { const n = Math.ceil(Math.abs(a1 - a0) / adim); for (let i = 1; i <= n; i++) P('pointermove', ...nokta(a0 + (a1 - a0) * i / n), id); };
      const don = () => parseFloat(String(d.tekI.style.transform).replace(/^[^(]*\(/, ''));
      // 1) saat yönünde 135°, sonra 225° (180'yi geçer), saat tersine tam tur (360°) kilide
      P('pointerdown', ...nokta(0), 1); cevir(1, 0, 135); bak('135° sağ', Math.abs(G.dir - 135 / 270) < .01, G.dir.toFixed(3));
      cevir(1, 135, 225); bak('225° sağ (180 aşıldı)', Math.abs(G.dir - 225 / 270) < .01, G.dir.toFixed(3)); kare(1); bak('görüntü 225° döndü', Math.abs(don() - 225) < 1, d.tekI.style.transform);
      cevir(1, 225, -135); bak('360° geri: -135°', Math.abs(G.dir + 135 / 270) < .01, G.dir.toFixed(3)); cevir(1, -135, -400); bak('sol kilit', G.dir === -1, G.dir);
      kare(30); bak('teker kilitte (st -1)', d.st < -.99, d.st.toFixed(3)); kare(1); bak('görüntü -270°', Math.abs(don() + 270) < 1, d.tekI.style.transform);
      // hızlı hareket: 30° adımlar
      cevir(1, -400, -220, 30); bak('kilitten 180° geri (30° adımlar)', Math.abs(G.dir + 90 / 270) < .01, G.dir.toFixed(3));
      // 2) bırakınca yumuşak dönüş
      G.dir = 1; P('pointerup', ...nokta(-220), 1); const egri = []; let k0 = -1; for (let i = 0; i < 60; i++) { kare(1); egri.push(+G.dir.toFixed(3)); if (k0 < 0 && G.dir === 0) k0 = i + 1; }
      olc.donusEgri = egri.slice(0, 30); olc.donusKare = k0;
      bak('bırakınca 1 karede sıfırlanmaz', egri[0] > .8, egri[0]); bak('0,15 sn sonra hâlâ dönüyor', egri[8] > .05 && egri[8] < .8, egri[8]); bak('1 sn içinde tam ortada', k0 > 10 && k0 <= 60, k0 + ' kare');
      bak('görüntü de ortada', Math.abs(don()) < .1, d.tekI.style.transform);
      // 3) mesafeler: D'de tam hız, sonra süzülme / fren
      const hizlan = () => { sifirla(); P('pointerdown', gx, gy, 2); kare(150); const v = d.v; return v; };
      let v = hizlan(); bak('gaz: D son hız 3,5', Math.abs(v - 3.5) < .01, v.toFixed(3)); bak('gaz basılıyken pedal .on', d.gazE.classList.contains('on') && getComputedStyle(d.gazE).transform !== 'none', getComputedStyle(d.gazE).transform);
      let x0 = d.x; P('pointerup', gx, gy, 2); let n = 0; while (d.v > 0 && n++ < 600) kare(1); olc.suzulme = +(d.x - x0).toFixed(3); olc.suzulmeSn = +(n / 60).toFixed(2);
      bak('pedal bırakınca .on yok', !d.gazE.classList.contains('on'), d.gazE.className);
      v = hizlan(); x0 = d.x; P('pointerup', gx, gy, 2); P('pointerdown', fx, fy, 3); n = 0; while (d.v > 0 && n++ < 600) kare(1); olc.fren = +(d.x - x0).toFixed(3); olc.frenSn = +(n / 60).toFixed(2);
      bak('fren basılıyken .on', d.frenE.classList.contains('on'), d.frenE.className);
      { const x1 = d.x; kare(120); bak('frende durdu, sürünmüyor', d.x === x1 && d.v === 0, d.x - x1); P('pointerup', fx, fy, 3); kare(60); bak('fren bırakınca da kıpırdamaz', d.x === x1, d.x - x1); }
      bak('süzülme frenden çok daha uzun (>2x)', olc.suzulme > 2 * olc.fren, `${olc.suzulme} m / ${olc.fren} m`);
      // 4) R seçili, gaz: geri hız -2; D'ye dokun + gaz: önce frenler sonra ileri
      sifirla(); P('pointerdown', vx, vy + vh / 4, 4); P('pointerup', vx, vy + vh / 4, 4); kare(2); bak('R yanar (sınıf r)', d.vitE.classList.contains('r'), d.vitE.className);
      P('pointerdown', gx, gy, 5); kare(120); bak('R + gaz: -2 m/sn', Math.abs(d.v + 2) < .01, d.v.toFixed(3));
      P('pointerdown', vx, vy - vh / 4, 6); P('pointerup', vx, vy - vh / 4, 6); kare(6); bak('gaz basılıyken D: önce frenler (hâlâ geri, vites R)', d.v < 0 && d.v > -2 && d.vites === -1, `${d.v.toFixed(2)} ${d.vites}`);
      kare(90); bak('sonra D takılıp ileri', d.v > .5 && d.vites === 1, `${d.v.toFixed(2)} ${d.vites}`); P('pointerup', gx, gy, 5);
      // 5) iki parmak: simit + gaz aynı anda, simit hareket ederken gaz kalır; 3. parmak simide / gaza basmaz
      sifirla(); P('pointerdown', ...nokta(-90), 7); P('pointerdown', gx, gy, 8); cevir(7, -90, 0); P('pointerdown', ...nokta(90), 9); P('pointermove', ...nokta(150), 9);
      P('pointerdown', fx, fy, 10); // fren de basılı: üçüncü kumanda (izinli) -> bırak
      P('pointerup', fx, fy, 10); kare(60); bak('iki parmak: simit 90° + gaz', Math.abs(G.dir - 1 / 3) < .01 && G.gaz === 1 && d.v > 1 && d.th > .05, `dir ${G.dir.toFixed(3)} gaz ${G.gaz} v ${d.v.toFixed(2)} th ${d.th.toFixed(2)}`);
      P('pointerup', gx, gy, 8); kare(2); bak('gaz kalkınca simit hâlâ tutuluyor', G.tut && Math.abs(G.dir - 1 / 3) < .01, `${G.tut} ${G.dir.toFixed(3)}`);
      P('pointerup', ...nokta(150), 9); P('pointerup', ...nokta(0), 7); kare(60); bak('hepsi bırakıldı, simit ortada', !G.tut && G.dir === 0, `${G.tut} ${G.dir}`);
      // 6) blur: basılılar bırakılır
      P('pointerdown', gx, gy, 11); P('pointerdown', ...nokta(-90), 12); dispatchEvent(new Event('blur')); bak('blur: gaz ve simit bırakıldı', G.gaz === 0 && !G.tut && d.pad.gaz.id === null && d.pad.teker.id === null, `${G.gaz} ${G.tut}`);
      P('pointerup', gx, gy, 11); P('pointerup', ...nokta(-90), 12);
    }
    // 7) klavye: ↑ 150 kare, bırak: CO ile durma mesafesi (eski oyunla aynı: 3,5² / 9 = 1,36 m)
    sifirla(); T.tus('ArrowUp'); kare(150); const vk = d.v; const xk = d.x; T.tus('ArrowUp', false); let n = 0; while (d.v > 0 && n++ < 600) kare(1); olc.klavye = +(d.x - xk).toFixed(3);
    bak('klavye ↑: 3,5 m/sn', Math.abs(vk - 3.5) < .01, vk.toFixed(3)); bak('klavye bırakınca CO ile durur (~1,36 m)', Math.abs(olc.klavye - 3.5 * 3.5 / 9) < .08, olc.klavye);
    T.tus('ArrowDown'); kare(60); bak('klavye ↓: R takılır, geri gider', d.vites === -1 && G.vites === -1 && d.v < -.5, `${d.vites} ${G.vites} ${d.v.toFixed(2)}`); T.tus('ArrowDown', false); kare(60);
    T.tus('ArrowUp'); kare(60); bak('klavye ↑: D, ileri', d.vites === 1 && d.v > .5, `${d.vites} ${d.v.toFixed(2)}`); T.tus('ArrowUp', false); kare(60);
    T.tus('ArrowRight'); kare(40); bak('klavye → simit görüntüsü döner', parseFloat(String(d.tekI.style.transform).replace(/^[^(]*\(/, '')) > 200, d.tekI.style.transform); T.tus('ArrowRight', false); kare(40);
    parkBitir(true);
    T.bitir({ kalan, dok, satir: sat, olc });
  } catch (e) { T.bitir({ hata: String(e && e.stack || e), kalan, satir: sat, olc }); }
})();
