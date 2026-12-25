// Araç içi 3D drift: gerçek dokunmayla birkaç saniye sürer, resim çeker. srv.py açıkken: node bulut/drift3d-test.js [ad] [en] [boy] [model]
const { chromium } = require('playwright');
(async () => {
  const [ad = 'tel', en = 812, boy = 375, model = 'broadway', mod = ''] = process.argv.slice(2), W = +en, H = +boy, dik = mod === 'dik', pc = mod === 'pc', hata = [];
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'].concat(mod === 'yok' ? ['--disable-gpu', '--disable-3d-apis'] : []) });
  const cx = await b.newContext({ viewport: dik ? { width: H, height: W } : { width: W, height: H }, deviceScaleFactor: pc ? 1 : 2, hasTouch: !pc, isMobile: !pc }), p = await cx.newPage();
  p.on('pageerror', e => hata.push(String(e.stack).slice(0, 300))); p.on('console', m => { if (/error|warning/.test(m.type())) hata.push(m.text().slice(0, 300)); });
  await p.goto('http://localhost:8348/deneme/index.html'); await p.waitForFunction(() => typeof ACT !== 'undefined' && typeof $ === 'function');
  if (mod === 'centik') await p.addStyleTag({ content: ':root{--sl:44px!important;--sr:44px!important;--sb:21px!important}' });
  const r = await p.evaluate(async model => {
    const out = {}, raf = window.requestAnimationFrame; let kare = null; window.requestAnimationFrame = f => { if (f === driftKare) kare = f; else return raf(f); return 1; };
    const c = Object.assign(newCar(999, model, MODELS[model].c || '#e4432f')); driftBaslat(0, DRIFTCI[0], c); const d = drf, t0 = performance.now(); d.el.querySelectorAll('canvas').length;
    const iler = n => { for (let i = 0; i < n; i++) { window.__t = (window.__t || d.son) + 16.7; if (window.__t < d.son) window.__t = d.son + 16.7; driftKare(window.__t); } };
    iler(1); while (!d.uc && performance.now() - t0 < 30000) await new Promise(r => setTimeout(r, 50)); out.uc = d.uc; out.yukleme = Math.round(performance.now() - t0);
    if (drf !== d) return out; const ciz0 = driftCiz; driftCiz = () => {}; window.__t = d.son; iler(205); out.faz = d.faz; d.tus.gaz = true; iler(75); d.sim.id = 1; d.sim.dir = -.75; d.tus.el = true; iler(28); d.tus.el = false; iler(50); d.sim.dir = .1; iler(12);
    out.kay = d.kay; out.aci = +d.aci.toFixed(2); out.hiz = +d.hiz.toFixed(1); out.x = +d.x.toFixed(1); out.y = +d.y.toFixed(1); driftCiz = ciz0; d.aynaHepsi = true; d.el.querySelector('.drf-gaz').classList.add('on'); const t1 = performance.now(); iler(1); d.aynaHepsi = true; iler(4); out.kareMs = Math.round((performance.now() - t1) / 5); out.K = d.K && { x0: d.K.x0, u: +d.K.u.toFixed(2) }; return out;
  }, model);
  r.kutu = await p.evaluate(() => { const e = drf.el, q = e.getBoundingClientRect(), c = getComputedStyle(e); return [q.x, q.y, q.width, q.height, c.position, c.inset, c.transform, e.parentNode.tagName, innerWidth, innerHeight].join(); });
  await p.screenshot({ path: `model3d/cikti/ekran-d3-${ad}.png` });
  r.bitti = await p.evaluate(() => { const d = drf; if (!d) return 'yok'; d.kalan = .01; for (let i = 0; i < 200 && drf; i++) driftKare(d.son + 16.7); return drf === null && !document.getElementById('drf'); });
  console.log(ad, JSON.stringify(r), 'hatalar', JSON.stringify(hata)); await b.close();
})();
