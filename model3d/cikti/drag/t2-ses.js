// t2 (görsel + ses tasarımı): motor sesi ÖN DENEMESİ. Önerilen WebAudio grafiğini OfflineAudioContext ile çalar,
// tepe seviyesini, RMS'i ve enerjinin hangi frekans bandında olduğunu ölçer; oyunun eski tek testere dişi sesiyle karşılaştırır.
// drgSesKur(ac, ayar) hem gerçek AudioContext hem Offline ile çalışır: mühendis aynen drag.js'e taşıyabilir.
(async () => {
  // ayar: { f0, fk, alt, ust, sur, turbo }   f = f0 + fk * devir;  alt: yarı frekanslı kare dalga payı;  ust: 2 kat frekanslı testere payı;  sur: bozma (drive)
  // dort: dört silindir (model gücü 200'den az), kalin: V6/V8 homurtusu (200-560), ciglik: süper araba çığlığı (560'tan çok)
  const KARAKTER = { dort: { f0: 36, fk: 165, alt: .22, ust: .16, sur: 1.6 }, kalin: { f0: 32, fk: 140, alt: .42, ust: .12, sur: 2.4 }, ciglik: { f0: 42, fk: 215, alt: .18, ust: .3, sur: 2 } };
  function drgSesKur(ac, ayar) {
    const t0 = ac.currentTime, G = v => { const n = ac.createGain(); n.gain.value = v; return n; }, O = (tip, f) => { const o = ac.createOscillator(); o.type = tip; o.frequency.value = f; o.start(); return o; };
    const F = (tip, f, q) => { const b = ac.createBiquadFilter(); b.type = tip; b.frequency.value = f; b.Q.value = q; return b; };
    const n = ac.sampleRate, buf = ac.createBuffer(1, n, n), bd = buf.getChannelData(0); let tohum = 1; for (let i = 0; i < n; i++) { tohum = (tohum * 16807) % 2147483647; bd[i] = tohum / 1073741823.5 - 1; }
    const gur = ac.createBufferSource(); gur.buffer = buf; gur.loop = true; gur.start();
    const kom = ac.createDynamicsCompressor(); kom.threshold.value = -20; kom.knee.value = 10; kom.ratio.value = 6; kom.attack.value = .003; kom.release.value = .12;
    const ana = G(0); kom.connect(ana).connect(ac.destination);
    // motor: üç osilatör → bozucu → alçak geçiren → gaz kazancı (rölantide titreşim, devir kesicide kesinti)
    const o1 = O('sawtooth', 40), o2 = O('square', 20), o3 = O('sawtooth', 80), kar = G(1), ws = ac.createWaveShaper(), lp = F('lowpass', 400, 1.2), gz = G(.2), kes = G(1);
    const egri = new Float32Array(257), k = ayar.sur; for (let i = 0; i < 257; i++) { const x = i / 128 - 1; egri[i] = Math.tanh(x * k) / Math.tanh(k); } ws.curve = egri;
    const yg = F('highpass', 85, .7); // telefon hoparlörünün çalamadığı dip sesi at: boşuna yer kaplamasın
    o1.connect(G(.5)).connect(kar); o2.connect(G(ayar.alt)).connect(kar); o3.connect(G(ayar.ust)).connect(kar); kar.connect(ws).connect(yg).connect(lp).connect(gz).connect(kes).connect(kom);
    const lfo = O('sine', 12), lfoG = G(0); lfo.connect(lfoG).connect(gz.gain);            // rölanti titreşimi
    const kesO = O('square', 13), kesG = G(0); kesO.connect(kesG).connect(kes.gain);       // devir kesici: 13 Hz
    // gürültü katmanları: emme/egzoz hışırtısı, lastik, rüzgâr, nitro
    const eb = F('bandpass', 500, .8), eg = G(0), lb = F('bandpass', 1400, 5), lg = G(0), rb = F('lowpass', 500, .5), rg = G(0), nb = F('highpass', 3000, .7), ng = G(0);
    gur.connect(eb).connect(eg).connect(kom); gur.connect(lb).connect(lg).connect(kom); gur.connect(rb).connect(rg).connect(kom); gur.connect(nb).connect(ng).connect(kom);
    const lo = O('triangle', 1050), log = G(0); lo.connect(log).connect(kom);              // lastik çığlığı
    let to = null, tg = null; if (ayar.turbo) { to = O('sine', 2000); tg = G(0); to.connect(tg).connect(kom); }
    const ro = O('sawtooth', 60), rlp = F('lowpass', 600, .7), rgz = G(0); ro.connect(rlp).connect(rgz).connect(kom); // rakibin motoru
    ana.gain.setTargetAtTime(.4, t0, .05);
    const S = (p, v, t, tau) => p.setTargetAtTime(v, t, tau);
    return {
      dugum: 32 + (ayar.turbo ? 2 : 0),
      // d: devir 0..1.05, gaz 0..1, kay: patinaj 0..1, hiz m/sn, nitro 0/1, kesici 0/1, rakip: { devir, yakin 0..1 }
      ayarla(d, gaz, kay, hiz, nitro, kesici, rakip, t = ac.currentTime) {
        const f = ayar.f0 + ayar.fk * d * (nitro ? 1.05 : 1); S(o1.frequency, f, t, .035); S(o2.frequency, f / 2, t, .035); S(o3.frequency, f * 2.01, t, .035); S(lfo.frequency, Math.max(6, f / 4), t, .05);
        S(lp.frequency, 260 + 2600 * Math.pow(d, 1.3) * (.35 + .65 * gaz), t, .04);
        S(gz.gain, (.3 + .7 * gaz) * (.5 + .5 * d) * .34, t, .03); S(lfoG.gain, .1 * Math.max(0, 1 - d * 1.6), t, .05); S(kesG.gain, kesici ? .4 : 0, t, .01); S(kes.gain, kesici ? .6 : 1, t, .01);
        S(eb.frequency, 320 + 1900 * d, t, .05); S(eg.gain, .05 * gaz * d, t, .05);
        S(lg.gain, .07 * kay, t, .05); S(lb.frequency, 1150 + 500 * kay, t, .1); S(log.gain, .018 * kay, t, .06); S(lo.frequency, 950 + 260 * kay + 40 * Math.sin(t * 31), t, .03);
        S(rg.gain, .06 * Math.min(1, hiz / 60) ** 2, t, .2); S(ng.gain, nitro ? .05 : 0, t, .04);
        if (to) { S(to.frequency, 1800 + 5200 * gaz * d, t, .25); S(tg.gain, .012 * gaz * d, t, .2); }
        if (rakip) { S(ro.frequency, 40 + 150 * rakip.devir, t, .04); S(rgz.gain, .035 * rakip.yakin, t, .1); }
      },
      sus(t = ac.currentTime) { ana.gain.cancelScheduledValues(t); ana.gain.setTargetAtTime(0, t, .02); [o1, o2, o3, lfo, kesO, lo, ro, gur].concat(to ? [to] : []).forEach(x => x.stop(t + .2)); },
    };
  }

  // 12 saniyelik örnek yarış: ışıkta gaz, kalkış (patinaj), dört vites, devir kesici, nitro
  const SR = 44100, SURE = 12;
  async function cal(ayar, eski) {
    const ac = new OfflineAudioContext(1, SR * SURE, SR);
    if (eski) { const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(); o.type = 'sawtooth'; f.frequency.value = 700; g.gain.value = .05; o.connect(f).connect(g).connect(ac.destination); o.start(); for (let t = 0; t < SURE; t += 1 / 60) o.frequency.setTargetAtTime(45 + senaryo(t).d * 150, t, .03); }
    else { const ses = drgSesKur(ac, ayar); for (let t = 0; t < SURE; t += 1 / 60) { const q = senaryo(t); ses.ayarla(q.d, q.gaz, q.kay, q.hiz, q.nitro, q.kesici, { devir: q.d * .9, yakin: .6 }, t); } }
    return (await gercekBekle(ac.startRendering())).getChannelData(0);
  }
  // Test tarayıcısında saat sanal: ses başka iş parçacığında işlenirken sanal saat ileri kaçıp zaman aşımına düşmesin diye
  // yerel test sunucusundan küçük bir dosya isteyerek bekleriz (istek sürerken sanal saat durur).
  async function gercekBekle(p) { let bitti = false, v, hata; p.then(x => { bitti = true; v = x; }, e => { bitti = true; hata = e; }); for (let i = 0; i < 6000 && !bitti; i++) await fetch('/model3d/cikti/ornek-senaryo.js?' + i, { cache: 'no-store' }).then(r => r.text()).catch(() => 0); if (hata) throw hata; if (!bitti) throw new Error('ses işlenemedi'); return v; }
  function senaryo(t) { // devir ve gaz zaman çizelgesi
    if (t < 1) return { d: .14, gaz: 0, kay: 0, hiz: 0 };                                   // rölanti
    if (t < 3) return { d: .6 + .05 * Math.sin(t * 5), gaz: 1, kay: 0, hiz: 0 };            // ışıkta bantta tut
    if (t < 4.6) { const u = (t - 3) / 1.6; return { d: .35 + .56 * u, gaz: 1, kay: Math.max(0, 1 - u * 1.6), hiz: 12 * u }; }           // 1. vites, patinaj
    if (t < 6.2) { const u = (t - 4.6) / 1.6; return { d: u < .05 ? .6 : .55 + .36 * u, gaz: u < .05 ? 0 : 1, kay: 0, hiz: 12 + 10 * u }; } // 2.
    if (t < 8) { const u = (t - 6.2) / 1.8; return { d: u < .04 ? .68 : .6 + .31 * u, gaz: u < .04 ? 0 : 1, kay: 0, hiz: 22 + 10 * u }; }    // 3.
    if (t < 9) return { d: 1.02, gaz: 1, kay: 0, hiz: 33, kesici: 1 };                       // devir kesicide bekledi
    if (t < 11) { const u = (t - 9) / 2; return { d: .7 + .28 * u, gaz: 1, kay: 0, hiz: 34 + 26 * u, nitro: 1 }; }                          // 4. vites + nitro
    return { d: .5, gaz: 0, kay: 0, hiz: 55 };                                             // bitiş, gaz kesik
  }
  // ölçüm
  function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; } }
    for (let len = 2; len <= n; len <<= 1) { const ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang); for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const ur = re[i + k], ui = im[i + k], vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci, vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr; re[i + k] = ur + vr; im[i + k] = ui + vi; re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi; const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr; } } } }
  function olc(x, t) { const N = 8192, i0 = Math.floor(t * SR), re = new Float64Array(N), im = new Float64Array(N); let tepe = 0, kare = 0; for (let i = 0; i < N; i++) { const v = x[i0 + i]; tepe = Math.max(tepe, Math.abs(v)); kare += v * v; re[i] = v * (.5 - .5 * Math.cos(2 * Math.PI * i / N)); } fft(re, im);
    const b = [0, 0, 0, 0]; let top = 0, agir = 0; for (let k = 1; k < N / 2; k++) { const f = k * SR / N, e = re[k] * re[k] + im[k] * im[k]; b[f < 150 ? 0 : f < 800 ? 1 : f < 3000 ? 2 : 3] += e; top += e; agir += e * f; }
    return { tepe: +tepe.toFixed(3), rms: +Math.sqrt(kare / N).toFixed(3), alt150: Math.round(b[0] / top * 100), b150_800: Math.round(b[1] / top * 100), b800_3k: Math.round(b[2] / top * 100), ust3k: Math.round(b[3] / top * 100), agirlikHz: Math.round(agir / top) }; }
  const ANLAR = { rolanti: .6, isikta: 2, patinaj: 3.3, vites1son: 4.4, vites3: 7.5, kesici: 8.5, nitro: 10.6, bitis: 11.5 }, out = {};
  for (const [ad, ayar, eski] of [['eski', null, true], ['dort', KARAKTER.dort], ['kalin', Object.assign({ turbo: 1 }, KARAKTER.kalin)], ['ciglik', KARAKTER.ciglik]]) {
    try { const x = await cal(ayar, eski); let tepe = 0; for (let i = 0; i < x.length; i++) tepe = Math.max(tepe, Math.abs(x[i])); out[ad] = { tumTepe: +tepe.toFixed(3) }; for (const [a, t] of Object.entries(ANLAR)) out[ad][a] = olc(x, t); } catch (e) { out[ad] = { hata: String(e && e.message || e) }; }
  }
  // gerçek AudioContext'te kurulabiliyor mu (sessiz tarayıcıda da olsa düğümler oluşmalı)
  try { const a = audio(); if (a) { const s = drgSesKur(a, Object.assign({ turbo: 1 }, KARAKTER.kalin)); s.ayarla(.5, 1, .3, 20, 0, 0, { devir: .5, yakin: .5 }); out.canli = { dugum: s.dugum, durum: a.state, hz: a.sampleRate }; s.sus(); } else out.canli = 'AudioContext yok'; } catch (e) { out.canli = { hata: String(e && e.message || e) }; }
  T.bitir(out);
})();
