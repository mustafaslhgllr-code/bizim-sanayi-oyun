// g-ses: oyunun kendi drgSesKur'unu (deneme/js/drag.js) T2'nin ölçümüyle sınar. Oyun dosyası DEĞİL.
// Çalıştırma: oyun-test.ps1 -Senaryo /model3d/cikti/drag/g-ses.js -Ad drag-g-ses -Butce 60000 -Ek "sure=60000"
// 1. OfflineAudioContext'te T2'nin 12 saniyelik örnek yarışı (t2-ses.js ile aynı zaman çizelgesi ve ölçüler): sonuçlar sonuc-drag-t2-ses.json ile karşılaştırılır.
// 2. Kısma: kis(true) ile ana kazanç sıfıra iner (duraklama), kis(false) geri açar. S.sound kapalıyken ses çıkmaz. sus() bütün kaynakları durdurur, ikinci sus() hata atmaz.
// 3. Canlı AudioContext (askıda): kurulur, ayarla / kis / sus hata atmaz. Gerçek bir yarışta (dragBaslat) drg.ses kurulur, dragBitir'de susar.
(async () => {
  const out = {}, SR = 44100, SURE = 12;
  async function gercekBekle(p) { let bitti = false, v, hata; p.then(x => { bitti = true; v = x; }, e => { bitti = true; hata = e; }); for (let i = 0; i < 6000 && !bitti; i++) await fetch('/model3d/cikti/ornek-senaryo.js?' + i, { cache: 'no-store' }).then(r => r.text()).catch(() => 0); if (hata) throw hata; if (!bitti) throw new Error('ses işlenemedi'); return v; }
  function senaryo(t) { // t2-ses.js ile aynı
    if (t < 1) return { d: .14, gaz: 0, kay: 0, hiz: 0 };
    if (t < 3) return { d: .6 + .05 * Math.sin(t * 5), gaz: 1, kay: 0, hiz: 0 };
    if (t < 4.6) { const u = (t - 3) / 1.6; return { d: .35 + .56 * u, gaz: 1, kay: Math.max(0, 1 - u * 1.6), hiz: 12 * u }; }
    if (t < 6.2) { const u = (t - 4.6) / 1.6; return { d: u < .05 ? .6 : .55 + .36 * u, gaz: u < .05 ? 0 : 1, kay: 0, hiz: 12 + 10 * u }; }
    if (t < 8) { const u = (t - 6.2) / 1.8; return { d: u < .04 ? .68 : .6 + .31 * u, gaz: u < .04 ? 0 : 1, kay: 0, hiz: 22 + 10 * u }; }
    if (t < 9) return { d: 1.02, gaz: 1, kay: 0, hiz: 33, kesici: 1 };
    if (t < 11) { const u = (t - 9) / 2; return { d: .7 + .28 * u, gaz: 1, kay: 0, hiz: 34 + 26 * u, nitro: 1 }; }
    return { d: .5, gaz: 0, kay: 0, hiz: 55 };
  }
  function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; } }
    for (let len = 2; len <= n; len <<= 1) { const ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang); for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const ur = re[i + k], ui = im[i + k], vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci, vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr; re[i + k] = ur + vr; im[i + k] = ui + vi; re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi; const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr; } } } }
  function olc(x, t) { const N = 8192, i0 = Math.floor(t * SR), re = new Float64Array(N), im = new Float64Array(N); let tepe = 0, kare = 0; for (let i = 0; i < N; i++) { const v = x[i0 + i]; tepe = Math.max(tepe, Math.abs(v)); kare += v * v; re[i] = v * (.5 - .5 * Math.cos(2 * Math.PI * i / N)); } fft(re, im);
    let top = 0, agir = 0; for (let k = 1; k < N / 2; k++) { const f = k * SR / N, e = re[k] * re[k] + im[k] * im[k]; top += e; agir += e * f; } return { tepe: +tepe.toFixed(3), rms: +Math.sqrt(kare / N).toFixed(3), agirlikHz: Math.round(agir / (top || 1)) }; }
  const ANLAR = { rolanti: .6, isikta: 2, patinaj: 3.3, vites1son: 4.4, vites3: 7.5, kesici: 8.5, nitro: 10.6, bitis: 11.5 };
  // ek: kis ve sus zaman çizelgesi üzerinde (offline: zaman t parametresiyle verilir)
  async function cal(ayar, ek) { const ac = new OfflineAudioContext(1, SR * SURE, SR), ses = drgSesKur(ac, ayar); let sayac = 0;
    for (let t = 0; t < SURE; t += 1 / 60) { const q = senaryo(t); if (ek) ek(ses, t, ac); ses.ayarla(q.d, q.gaz, q.kay, q.hiz, q.nitro, q.kesici, { devir: q.d * .9, yakin: .6 }, t); sayac++; }
    return { x: (await gercekBekle(ac.startRendering())).getChannelData(0), sayac }; }
  const tepeAra = (x, a, b) => { let m = 0; for (let i = Math.floor(a * SR); i < Math.min(x.length, Math.floor(b * SR)); i++) m = Math.max(m, Math.abs(x[i])); return +m.toFixed(4); };
  const s0 = S.sound;
  try {
    S.sound = true;
    for (const [ad, ayar] of [['dort', DRG.KARAKTER.dort], ['kalin', Object.assign({ turbo: 1 }, DRG.KARAKTER.kalin)], ['ciglik', DRG.KARAKTER.ciglik]]) {
      try { const { x } = await cal(ayar); let tepe = 0; for (let i = 0; i < x.length; i++) tepe = Math.max(tepe, Math.abs(x[i])); out[ad] = { tumTepe: +tepe.toFixed(3) }; for (const [a, t] of Object.entries(ANLAR)) out[ad][a] = olc(x, t); } catch (e) { out[ad] = { hata: String(e && e.stack || e) }; } }
    // kısma: 4,0-6,0 sn duraklatılmış (kis), 9,5'te sus
    try { let k1 = false, k2 = false, su = false;
      const { x } = await cal(DRG.KARAKTER.kalin, (ses, t) => { if (!k1 && t >= 4) { k1 = true; ses.kis(true, t); } if (!k2 && t >= 6) { k2 = true; ses.kis(false, t); } if (!su && t >= 9.5) { su = true; ses.sus(t); ses.sus(t); } });
      out.kisma = { once_3_5_4: tepeAra(x, 3.5, 4), kisik_4_5_6: tepeAra(x, 4.5, 6), acik_7_8: tepeAra(x, 7, 8), susunca_10_12: tepeAra(x, 10, 12) };
      out.kisma.gecti = out.kisma.once_3_5_4 > .05 && out.kisma.kisik_4_5_6 < .002 && out.kisma.acik_7_8 > .05 && out.kisma.susunca_10_12 < .002; } catch (e) { out.kisma = { hata: String(e && e.stack || e) }; }
    // ses kapalı (S.sound false): ana kazanç sıfır
    try { S.sound = false; const { x } = await cal(DRG.KARAKTER.dort); S.sound = true; let tepe = 0; for (let i = 0; i < x.length; i++) tepe = Math.max(tepe, Math.abs(x[i])); out.sesKapali = { tepe: +tepe.toFixed(4), gecti: tepe < .002 }; } catch (e) { out.sesKapali = { hata: String(e && e.stack || e) }; }
    // canlı bağlam (test tarayıcısında askıda): kurulur, hata atmaz
    try { const a = audio(); if (a) { const s = drgSesKur(a, Object.assign({ turbo: 1 }, DRG.KARAKTER.kalin)); s.ayarla(.5, 1, .3, 20, 0, 0, { devir: .5, yakin: .5 }); s.kis(true); s.kis(false); s.sus(); s.sus(); s.ayarla(.5, 1, .3, 20, 0, 0, null); s.kis(true); out.canli = { dugum: s.dugum, durum: a.state, hz: a.sampleRate, gecti: true }; } else out.canli = 'AudioContext yok'; } catch (e) { out.canli = { hata: String(e && e.stack || e), gecti: false }; }
    // gerçek yarış: dragBaslat drg.ses kurar; bırakınca dragBitir susturur (sus bir daha çağrılırsa sessiz geçer)
    try { const car = S.cars[0]; dragBaslat(car, 0, RIVALS[0]); const d = drg, var1 = !!(d && d.ses); d.birak = true; dragKare(performance.now()); const s = d.ses; let ikinci = 'yok'; if (s) { try { s.sus(); ikinci = 'hatasız'; } catch (e) { ikinci = 'HATA ' + e.message; } } out.yaris = { sesKuruldu: var1, bitti: drg === null, ikinciSus: ikinci, gecti: var1 && drg === null && ikinci === 'hatasız' }; } catch (e) { out.yaris = { hata: String(e && e.stack || e), gecti: false }; }
  } finally { S.sound = s0; }
  T.bitir(out);
})().catch(e => T.bitir({ hata: String(e && e.stack || e) }));
