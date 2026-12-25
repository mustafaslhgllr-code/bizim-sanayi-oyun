// Araç içi 3D park: üç bölümden resim çeker (başlangıç, geri manevra, puan kartı). srv.py açıkken: node bulut/park3d-test.js [ad] [model] [mod: tel|centik|dik|pc|yok] [bölümler]
const { chromium } = require('playwright');
(async () => {
  const [ad = 'tel', model = 'broadway', mod = 'tel', bol = '1'] = process.argv.slice(2), pc = mod === 'pc', dik = mod === 'dik', W = pc ? 1280 : 812, H = pc ? 720 : 375, hata = [];
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'].concat(mod === 'yok' ? ['--disable-gpu', '--disable-3d-apis'] : []) });
  const p = await (await b.newContext({ viewport: dik ? { width: H, height: W } : { width: W, height: H }, deviceScaleFactor: pc ? 1 : 2, hasTouch: !pc, isMobile: !pc })).newPage();
  p.on('pageerror', e => hata.push(String(e.stack).slice(0, 400))); p.on('console', m => { if (/error|warning/.test(m.type()) && !/ReadPixels/.test(m.text())) hata.push(m.text().slice(0, 400)); });
  await p.goto('http://localhost:8348/deneme/index.html'); await p.waitForFunction(() => typeof ACT !== 'undefined' && typeof $ === 'function'); if (mod === 'centik') await p.addStyleTag({ content: ':root{--sl:44px!important;--sr:44px!important;--sb:21px!important}' });
  const r = await p.evaluate(async model => { const raf = window.requestAnimationFrame; window.requestAnimationFrame = f => (f === parkKare ? 1 : raf(f)); parkBaslat(0, PARKCI[0], newCar(999, model, MODELS[model].c || '#e4432f')); const d = prk, t = performance.now(); while (!d.uc && performance.now() - t < 40000) await new Promise(r => setTimeout(r, 50));
    window.CIZ = parkCiz; window.iler = (n, ciz) => { parkCiz = () => {}; for (let i = 0; i < n; i++) { if (i === n - 1) { parkCiz = CIZ; d.aynaHepsi = true; } parkKare((d.son || 0) + 16.7); } }; return { uc: d.uc, yukleme: Math.round(performance.now() - t) }; }, model);
  const cek = k => p.screenshot({ path: `model3d/cikti/ekran-p3-${ad}-${k}.png` });
  for (const no of bol) {
    await p.evaluate(no => { const d = prk; if (d.bolum !== +no) prkKur(d, +no); iler(40); }, no); if (no === '1') await cek(no + 'a');
    r['s' + no] = await p.evaluate(no => { const d = prk; iler(60); const yer = { 1: [13.2, 4.6, -1.05, -.45], 2: [15.6, 4.3, .32, .6], 3: [13.6, 3.4, -1.25, -.3] }[no]; d.x = yer[0]; d.y = yer[1]; d.th = yer[2]; d.gir.dir = yer[3]; d.gir.tut = true; d.gir.vites = -1; d.gir.gaz = 1; iler(30); const t = performance.now(); iler(1); iler(1); return { faz: d.faz, v: +d.v.toFixed(2), sens: d.sens.map(x => +x.toFixed(1)), ucgen: d.ucgen, kareMs: Math.round((performance.now() - t) / 2), temas: d.temas }; }, no); await cek(no + 'b');
  }
  r.son = await p.evaluate(() => { const d = prk; d.gir.gaz = 0; d.gir.tut = false; const h = d.B.hedef, sk = d.sek; d.x = h.x + .08 - sk.cx * Math.cos(h.th + .04); d.y = h.y - sk.cx * Math.sin(h.th + .04); d.th = h.th + .04; d.v = 0; iler(40); d.bas.el = true; iler(100); return d.faz; }); await cek('kart');
  r.bitti = await p.evaluate(() => { const d = prk; d.bas.cik = true; iler(2); d.bas.cik = true; parkKare(d.son + 16.7); return prk === null && !document.getElementById('prk'); });
  console.log(ad, JSON.stringify(r), 'hatalar', JSON.stringify(hata)); await b.close();
})();
