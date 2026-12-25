// Gerçek (tarayıcının kendi ürettiği) çoklu dokunmayla drift ve park direksiyonu. Kullanım: srv.py açıkken  node bulut/dokunma-test.js
// "kayip" denemesi: iPhone'un parmak kalkışını (pointerup / pointercancel) oyuna bildirmemesini canlandırır.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), hatalar = [], tablo = [];
  const dene = async (oyun, dik, kayip) => { let r3;
    const cx = await b.newContext({ viewport: dik ? { width: 375, height: 812 } : { width: 812, height: 375 }, hasTouch: true, isMobile: true });
    const p = await cx.newPage(); p.on('pageerror', e => hatalar.push(oyun + ': ' + (e.stack || e.message).slice(0, 300)));
    await p.goto('http://localhost:8348/deneme/index.html'); await p.waitForTimeout(1200);
    await p.evaluate(([o, k]) => { if (k) for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) addEventListener(t, e => e.stopImmediatePropagation(), true); S.lvl = 20; const c = S.cars[0]; (o === 'drift' ? driftBaslat : parkBaslat)(0, (o === 'drift' ? DRIFTCI : PARKCI)[0], c); }, [oyun, kayip]);
    await p.waitForFunction(o => (o === 'drift' ? drf : prk).uc, oyun, { timeout: 40000 }); r3 = await p.evaluate(async o => { const d = o === 'drift' ? drf : prk, t = performance.now(); while (d.uc === 1 && !d.simYer && performance.now() - t < 20000) await new Promise(r => setTimeout(r, 60)); await new Promise(r => setTimeout(r, 300)); if (o === 'drift') driftCiz = () => {}; else parkCiz = () => {}; return d.uc; }, oyun); // 3D gelince çizimi durdur: burada yalnız kumanda sınanır
    await p.waitForTimeout(oyun === 'drift' ? 3400 : 1500);
    const c = await cx.newCDPSession(p), kut = await p.evaluate(o => { const m = s => { const q = document.querySelector(s).getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; }; const sy = (o === 'drift' ? drf : prk).simYer, t = sy ? [sy[0], sy[1]] : m(o === 'drift' ? '.drf-tek' : '.prk-tek'); return { t, g: m(o === 'drift' ? '.drf-gaz' : '.prk-gaz') }; }, oyun);
    const ek = ([x, y]) => (dik ? [375 - y, x] : [x, y]), nok = (a, id = 1) => { const [x, y] = ek([kut.t[0] + 60 * Math.cos(a), kut.t[1] + 60 * Math.sin(a)]); return { x, y, id }; }, g = (() => { const [x, y] = ek(kut.g); return { x, y, id: 0 }; })();
    const yolla = (type, touchPoints) => c.send('Input.dispatchTouchEvent', { type, touchPoints });
    const oku = () => p.evaluate(o => (o === 'drift' ? { dir: +drf.sim.dir.toFixed(2), tut: drf.sim.id !== null, gaz: !!drf.tus.gaz } : { dir: +prk.gir.dir.toFixed(2), tut: prk.gir.tut, gaz: !!prk.gir.gaz }), oyun);
    const cevir = async (gaz, a0, a1) => { const e = gaz ? [g] : []; await yolla('touchStart', [...e, nok(a0)]); for (let i = 1; i <= 8; i++) await yolla('touchMove', [...e, nok(a0 + (a1 - a0) * i / 8)]); };
    const r = { oyun, dik, kayip, uc: r3 };
    await cevir(false, -1.57, 0); r.cevirdi = await oku(); await yolla('touchEnd', []); await p.waitForTimeout(1300); r.birakti = await oku();
    await yolla('touchStart', [g]); await cevir(true, -1.57, 0); r.gazla = await oku(); await yolla('touchEnd', [nok(0)]); await p.waitForTimeout(1300); r.gazBasili = await oku();
    await yolla('touchEnd', []); await p.waitForTimeout(200); r.hepsi = await oku();
    await cevir(false, -1.57, -3); r.tekrar = await oku(); await yolla('touchEnd', []); await p.waitForTimeout(1300); r.son = await oku();
    { const kay = x => { const [a, b] = ek([x, 200]); return { x: a, y: b, id: 1 }; }; await yolla('touchStart', [kay(40)]); for (let i = 1; i <= 6; i++) await yolla('touchMove', [kay(40 + 12 * i)]); r.kaydir = await oku(); await yolla('touchEnd', []); await p.waitForTimeout(1300); r.kaydirSon = await oku(); } // simidin dışında: sağa sola kaydırma
    tablo.push(r); await cx.close();
  };
  await Promise.all([['drift', false, false], ['drift', true, false], ['drift', true, true], ['park', true, false], ['park', true, true]].map(a => dene(...a).catch(e => hatalar.push(a + ': ' + e.message))));
  for (const r of tablo) console.log(JSON.stringify(r)); console.log('hatalar', JSON.stringify(hatalar)); await b.close();
})();
