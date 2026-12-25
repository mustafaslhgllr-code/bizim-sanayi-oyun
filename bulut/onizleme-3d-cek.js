// 3D önizleme resimleri (oyuna dokunmaz): srv.py açıkken  node bulut/onizleme-3d-cek.js  ->  model3d/cikti/ekran-3d-drift.png, ekran-3d-park.png
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const cek = async tur => {
    const cx = await b.newContext({ viewport: { width: 812, height: 375 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }), p = await cx.newPage(); p.on('pageerror', e => console.log(tur, 'HATA', String(e.stack).slice(0, 400)));
    await p.goto('http://localhost:8348/deneme/index.html'); await p.waitForFunction(() => typeof ACT !== 'undefined' && typeof S !== 'undefined');
    console.log(tur, JSON.stringify(await p.evaluate(async tur => {
      const t0 = performance.now(); window.requestAnimationFrame = () => 0; const c = S.cars[0], sek = prkSek(c.m); let o, el;
      const yazi = (el, css, html) => { const q = document.createElement('div'); q.style.cssText = 'position:absolute;color:#fff;font:900 20px "Segoe UI",Arial;text-shadow:0 2px 3px #000;' + css; q.innerHTML = html; el.appendChild(q); }, kap = 'background:rgba(11,14,27,.75);border-radius:12px;padding:6px 12px;';
      if (tur === 'drift') { driftBaslat(0, DRIFTCI[0], c); el = drf.el; drf.tekI.style.transform = 'rotate(-70deg)'; el.querySelector('.drf-gaz').classList.add('on'); const th = -.42;
        o = { x: 41.5, y: 38.2, th, gid: th - .55, sek, m: c.m, c: c.c, kam: { a: th - .22, geri: 6.6, yuk: 2.7, ileri: 4.5, by: .7, fov: 58 } };
        yazi(el, kap + 'left:12px;top:12px;width:170px', '<small style="font-size:11px;color:#9aa3c2">PUAN</small><small style="float:right;font-size:11px;color:#ff9a8a">Kaan: 1.200</small><br>840'); yazi(el, kap + 'left:50%;top:12px;transform:translateX(-50%);font-size:26px', '0:31'); yazi(el, 'left:50%;top:66px;transform:translateX(-50%);font-size:34px;color:#ffd24a', '<small style="font-size:18px;color:#6fdc7a">38°</small> 412 <small style="font-size:20px;color:#fff">x2</small>'); yazi(el, 'right:16px;top:16px;font-size:18px', '52 km/s'); }
      else { parkBaslat(0, PARKCI[0], c); el = prk.el; prk.tekI.style.transform = 'rotate(150deg)'; prk.vitE.classList.add('r'); const th = -.62; const B = prkBolum(1, PARKCI[0]);
        o = { x: 15.9, y: 3.2, th, st: .75, sek, m: c.m, c: c.c, B, geri: true, kam: { a: th - .35, geri: -7.2, yuk: 4.6, ileri: -1.6, by: .2, fov: 56 } };
        yazi(el, kap + 'left:12px;top:12px', 'GERİ GERİ PARK <small style="color:#ffc629">1/3</small>'); yazi(el, kap + 'left:50%;top:12px;transform:translateX(-50%);font-size:24px', '0:14'); }
      el.querySelector('canvas').style.display = 'none'; const cv = document.createElement('canvas'); el.prepend(cv); const m = await import('/model3d/cikti/onizleme-3d.js?' + Date.now()); const r = await m.ciz(cv, 812, 375, tur, o); r.sn = +((performance.now() - t0) / 1000).toFixed(1); return r;
    }, tur)));
    await p.screenshot({ path: `model3d/cikti/ekran-3d-${tur}.png` }); await cx.close();
  };
  for (const t of process.argv[2] ? [process.argv[2]] : ['drift', 'park']) await cek(t).catch(e => console.log(t, e.message.slice(0, 600))); await b.close();
})();
