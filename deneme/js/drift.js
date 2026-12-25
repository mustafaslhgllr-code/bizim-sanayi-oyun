'use strict';
// Drift: sanayinin boş otoparkında gerçek sürüş; araç içinden 3D (açılamazsa kuşbakışı). Direksiyon, gaz, fren, el freni.
// Arabanın arkası gerçekten kayar; ne kadar yan ve hızlı gidersen o kadar puan. Varillere yakın geçiş bonus verir.
const DRF = { W: 110, H: 70, SURE: 50, KENAR: 2.2, TEKER: 270, KAY: 135, YUM: 1.2 };
const DRF_VARIL = [[26, 35], [50, 18], [50, 52], [78, 35], [96, 14], [96, 56], [12, 12], [12, 58]];
const DRF_KONI = [[38, 26], [38, 44], [64, 26], [64, 44], [50, 35], [87, 24], [87, 46], [20, 24], [20, 46], [70, 10], [70, 60], [32, 8], [32, 62]];
let drf = null;

function driftBaslat(idx, r, car) {
  const m = MODELS[car.m], xs = m.body.map(p => p[0]), ys = m.body.map(p => p[1]), top = Math.max(...ys), cati = m.body.filter(p => p[1] > top * .9).map(p => p[0]);
  const perf = carPerf(car), k = tutus(car), K = 2.1;
  const el = document.createElement('div'); el.id = 'drf';
  el.innerHTML = `<canvas></canvas><button class="drf-cik" aria-label="Yarışı bırak">✕</button>
    <div class="drf-tek"><span>◀ ÇEVİR ▶</span>${PRK_SIMIT}</div>
    <div class="drf-sag"><button data-k="el" class="drf-el">EL<br>FRENİ</button><button data-k="fren">FREN</button><button data-k="gaz" class="drf-gaz">GAZ</button></div>`;
  document.body.appendChild(el);
  const iz = document.createElement('canvas'); iz.width = DRF.W * 8; iz.height = DRF.H * 8;
  drf = {
    idx, r, car, el, cv: el.querySelector('canvas'), iz, izg: iz.getContext('2d'), k,
    sek: { x0: Math.min(...xs) * K, x1: Math.max(...xs) * K, hw: m.W * .72, tek: m.wheels.map(w => w * K), ca: Math.min(...cati) * K, cb: Math.max(...cati) * K, cam: Math.min(...m.body.filter(p => p[0] > Math.max(...cati) && p[1] < top * .75 && p[1] > top * .3).map(p => p[0])) * K },
    P: Math.min(14, 8 + perf * .02), vmax: Math.min(36, 22 + perf * .045), G: 14, GK: 1.25, YK: 2.2,
    x: 10, y: 35, th: 0, vx: 0, vy: 0, om: 0, st: 0, kay: false, fren: false,
    tus: {}, sim: { id: null, a: null, dir: 0 }, faz: 'hazir', t: 0, kalan: DRF.SURE, puan: 0, seri: 0, seriT: 0, bos: 0, carpan: 1, klip: 0, enIyi: 0, seriSay: 0,
    varil: DRF_VARIL.map(([x, y]) => ({ x, y, bek: 0 })), koni: DRF_KONI.map(([x, y]) => ({ x, y, vx: 0, vy: 0, a: 0, dev: false })),
    uc: 0, izYeni: [], ham: 0, // uc: 3D görüntü (0 yükleniyor, 1 açık, 2 yok: eski kuşbakışı)
    duman: [], yazi: [], sars: 0, son: performance.now(), ses: null, aci: 0, hiz: 0,
  };
  const bas = (kod, v) => { drf.tus[kod] = v; };
  el.querySelectorAll('[data-k]').forEach(b => { const kk = b.dataset.k; ['pointerdown', 'pointerenter'].forEach(e => b.addEventListener(e, ev => { if (e === 'pointerdown' || ev.buttons) { bas(kk, true); b.classList.add('on'); ev.preventDefault(); } })); ['pointerup', 'pointerleave', 'pointercancel'].forEach(e => b.addEventListener(e, () => { bas(kk, false); b.classList.remove('on'); })); });
  // Direksiyon simidi (park oyunundakinin aynısı): parmağın merkeze göre dönüşü sayılır; TEKER derece = tam kilit; bırakınca adım onu ortaya toplar.
  const tek = el.querySelector('.drf-tek'), sim = drf.sim;
  // Araç içinde arabanın kendi direksiyonu döner: parmak onun üstündeyse yine merkeze göre çevrilir; ekranın solunda başka yere konduysa sağa sola kaydırılır (KAY px = tam kilit).
  const oyna = e => { const q = tek.getBoundingClientRect(), u = el.getBoundingClientRect(), y3 = drf && drf.K && drf.K.sim && drf.simYer; if (y3 && !sim.mer) { sim.a = null; sim.mer = Math.hypot(e.clientX - u.left - y3[0], e.clientY - u.top - y3[1]) < y3[2] * 1.2 ? [...y3] : 'kay'; }
    if (sim.mer === 'kay') { if (sim.a !== null) sim.dir = Math.max(-1, Math.min(1, sim.dir + (e.clientX - sim.a) / DRF.KAY)); sim.a = e.clientX; return; }
    const dx = e.clientX - (sim.mer ? u.left + sim.mer[0] : q.left + q.width / 2), dy = e.clientY - (sim.mer ? u.top + sim.mer[1] : q.top + q.height / 2); if (Math.hypot(dx, dy) < 14) { sim.a = null; return; }
    const a = Math.atan2(dy, dx); if (sim.a !== null) { const f = a - sim.a; sim.dir = Math.max(-1, Math.min(1, sim.dir + Math.atan2(Math.sin(f), Math.cos(f)) * 180 / Math.PI / DRF.TEKER)); } sim.a = a; };
  tek.addEventListener('pointerdown', e => { e.preventDefault(); if (sim.id !== null && !e.isPrimary) return; /* ikinci parmak direksiyonu elden almasın */ sim.id = e.pointerId; sim.a = null; sim.mer = null; oyna(e); try { tek.setPointerCapture(e.pointerId); } catch (er) { /* yakalanamazsa olaylar yine simide gelir */ } });
  tek.addEventListener('pointermove', e => { if (sim.id === e.pointerId) oyna(e); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => tek.addEventListener(t, e => { if (sim.id === e.pointerId) { sim.id = null; sim.a = null; } }));
  // iPhone parmağın kalktığını (pointerup) bazen bildirmiyor: ekrandaki parmaklar ayrıca sayılır; simitte parmak kalmadıysa simit, hiç parmak kalmadıysa düğmeler de bırakılır.
  tek.addEventListener('touchstart', e => e.preventDefault(), { passive: false }); // uzun basınca çıkan yazı seçme / büyüteç simidi elden almasın
  ['touchstart', 'touchend', 'touchcancel'].forEach(t => el.addEventListener(t, e => { if (![...e.touches].some(p => tek.contains(p.target))) { sim.id = null; sim.a = null; }
    if (!e.touches.length && drf) el.querySelectorAll('[data-k].on').forEach(b => { bas(b.dataset.k, false); b.classList.remove('on'); }); }));
  drf.tekI = tek.querySelector('svg');
  el.querySelector('.drf-cik').addEventListener('click', () => { if (drf && drf.faz !== 'bitti') { drf.faz = 'bitti'; drf.t = 0; drf.birak = true; } });
  el.addEventListener('contextmenu', e => e.preventDefault());
  if (typeof closePanel === 'function') closePanel();
  drift3dAc(drf);
  requestAnimationFrame(driftKare);
}
// Araç içi 3D görüntü (model3d/surus3d.js). Yüklenene kadar geri sayım bekler; açılamazsa ya da 15 saniyede gelmezse oyun eski kuşbakışı haliyle oynanır.
let drf3 = null;
async function drift3dAc(d) {
  try {
    const m = await import((location.pathname.includes('/deneme/') ? '../../' : '../') + 'model3d/surus3d.js?v=4'); await m.hazirla(d.car, d.sek);
    if (drf !== d || d.uc) return; // oyun kapandı ya da kuşbakışı başladı
    drf3 = m; m.bagla(d.el); d.kok = document.createElement('canvas'); d.el.insertBefore(d.kok, d.cv); d.el.classList.add('kokpit'); d.aynaHepsi = true; d.uc = 1; d.t = 0; d.son = performance.now();
  } catch (e) { console.warn('3D sürüş açılamadı', e); if (!d.uc) d.uc = 2, d.t = 0; }
}
function drift3dKapat(d, hata) { if (hata) console.warn('3D sürüş durdu', hata); if (drf3) drf3.birak(); if (d.kok) d.kok.remove(); d.el.classList.remove('kokpit', 'icli'); d.el.querySelector('.drf-tek').style.cssText = ''; d.K = null; d.sim.a = d.sim.mer = null; d.uc = 2; d.cv.width = 0; }
const DRF_TUS = { ArrowLeft: 'sol', KeyA: 'sol', ArrowRight: 'sag', KeyD: 'sag', ArrowUp: 'gaz', KeyW: 'gaz', ArrowDown: 'fren', KeyS: 'fren', Space: 'el' };
['keydown', 'keyup'].forEach(tip => addEventListener(tip, e => { if (!drf) return; const k = DRF_TUS[e.code]; if (k) { drf.tus[k] = tip === 'keydown'; e.preventDefault(); } e.stopImmediatePropagation(); }, true));

function driftSes(kayma) { // lastik cızırtısı: filtreli gürültü
  if (typeof quiet === 'function' && quiet()) { if (drf.ses) { drf.ses.g.gain.value = 0; } return; }
  if (!drf.ses) { const n = ac.sampleRate, buf = ac.createBuffer(1, n, n), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = buf; s.loop = true; f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 4; g.gain.value = 0; s.connect(f).connect(g).connect(ac.destination); s.start(); drf.ses = { s, f, g }; }
  drf.ses.g.gain.setTargetAtTime(Math.min(.07, kayma * .012), ac.currentTime, .05); drf.ses.f.frequency.setTargetAtTime(1200 + kayma * 60, ac.currentTime, .1);
}
function driftYazi(t, c, buyuk) { drf.yazi.push({ t, c, y: 0, life: 1.4, buyuk }); }
function driftSeriKir(neden) { const d = drf; if (d.seri > 0 || d.kay) { if (d.seri > 30) driftYazi(neden + ' Seri gitti', '#ff8a7a'); d.seri = 0; d.seriT = 0; d.carpan = 1; d.klip = 0; } d.sars = .35; if (typeof sfx === 'function') sfx('no'); }
function driftBanka() { const d = drf; if (d.seri > 0) { const p = Math.round(d.seri); d.puan += p; d.enIyi = Math.max(d.enIyi, p); d.seriSay++; if (p >= 150) { driftYazi('+' + p, '#6fdc7a', p > 600); if (typeof sfx === 'function') sfx(p > 600 ? 'perfect' : 'coin'); } } d.seri = 0; d.seriT = 0; d.carpan = 1; d.klip = 0; }

function driftAdim(dt) {
  const d = drf, T = d.tus, hedef = Math.max(-1, Math.min(1, (T.sag ? 1 : 0) - (T.sol ? 1 : 0) + Math.sign(d.sim.dir) * Math.abs(d.sim.dir) ** DRF.YUM)); // YUM: küçük çevirmeler daha yumuşak
  d.st += (hedef - d.st) * Math.min(1, dt * 7);
  const fx = Math.cos(d.th), fy = Math.sin(d.th), rx = -fy, ry = fx;
  let vf = d.vx * fx + d.vy * fy, vl = d.vx * rx + d.vy * ry; const hiz = Math.hypot(d.vx, d.vy);
  // motor, fren, sürtünme
  d.fren = false;
  if (T.gaz) vf += d.P * Math.max(0, 1 - (Math.max(0, vf) / d.vmax) ** 2) * (d.kay ? .85 : 1) * dt;
  if (T.fren) { if (vf > .6) { vf -= 15 * dt; d.fren = true; } else vf = Math.max(-7, vf - 5 * dt); }
  vf -= vf * .22 * dt + Math.sign(vf) * Math.min(Math.abs(vf), .5 * dt);
  if (T.el) { vf -= Math.sign(vf) * Math.min(Math.abs(vf), 4.5 * dt); d.fren = true; }
  // yan tutuş: kayarken düşük, gazı bırakınca toparlar
  const kopma = 2.5 + 1.3 * d.k;
  if (T.el && hiz > 4) d.kay = true; else if (Math.abs(vl) > kopma) d.kay = true; else if (d.kay && Math.abs(vl) < .9) d.kay = false;
  const tutus2 = d.kay ? (T.el ? .7 : T.gaz ? d.GK + .5 * d.k : 2.8 + d.k) : d.G;
  const once = Math.hypot(vf, vl); vl -= vl * Math.min(1, tutus2 * dt);
  if (!d.kay && once > .1) { const sonra = Math.hypot(vf, vl), kat = (sonra + (once - sonra) * .8) / (sonra || 1); vf *= kat; vl *= kat; } // tutunurken dönüş hız yemez
  d.vx = fx * vf + rx * vl; d.vy = fy * vf + ry * vl;
  // dönüş: direksiyon + kayarken burnun gidiş yönüne dönme isteği
  const kaySig = Math.atan2(vl, Math.abs(vf) + .5), yawMax = (2.5 + .35 * d.k) / (1 + Math.max(0, hiz - 11) * .035);
  const yawH = d.st * (d.kay ? 1.3 : 1) * yawMax * Math.max(-1, Math.min(1, vf / 5));
  d.om += (yawH - d.om) * Math.min(1, dt * (d.kay ? 4.5 : 10));
  if (d.kay) d.om += kaySig * d.YK * dt;
  d.th += d.om * dt; d.x += d.vx * dt; d.y += d.vy * dt;
  d.aci = Math.abs(Math.atan2(vl, vf)); d.hiz = hiz;
  // duvar (lastik bariyer)
  const B = DRF.KENAR + 1; let carpti = false;
  if (d.x < B) { d.x = B; carpti = d.vx < -1.5; d.vx = Math.abs(d.vx) * .35; } if (d.x > DRF.W - B) { d.x = DRF.W - B; carpti = carpti || d.vx > 1.5; d.vx = -Math.abs(d.vx) * .35; }
  if (d.y < B) { d.y = B; carpti = carpti || d.vy < -1.5; d.vy = Math.abs(d.vy) * .35; } if (d.y > DRF.H - B) { d.y = DRF.H - B; carpti = carpti || d.vy > 1.5; d.vy = -Math.abs(d.vy) * .35; }
  // variller: çarparsa seri gider, yakından kayarak geçerse bonus
  d.varil.forEach(v => { const dx = d.x - v.x, dy = d.y - v.y, L = Math.hypot(dx, dy); v.bek -= dt;
    if (L < 1.55) { const nx = dx / (L || 1), ny = dy / (L || 1), vn = d.vx * nx + d.vy * ny; d.x = v.x + nx * 1.55; d.y = v.y + ny * 1.55; if (vn < -1.5) { carpti = true; d.vx *= .7; d.vy *= .7; } if (vn < 0) { d.vx -= 1.4 * vn * nx; d.vy -= 1.4 * vn * ny; } v.bek = 2; }
    else if (L < 4.6 && v.bek <= 0 && d.kay && hiz > 6 && d.aci > .25) { v.bek = 2.5; d.klip = Math.min(2, d.klip + 1); const b = 120 * d.carpan; d.seri += b; driftYazi('YAKIN GEÇİŞ +' + Math.round(b), '#ffd24a'); if (typeof sfx === 'function') sfx('coin'); } });
  if (carpti) driftSeriKir('Çarptın!');
  // koniler devrilir, ceza yok
  d.koni.forEach(c => { if (!c.dev) { if (Math.hypot(d.x - c.x, d.y - c.y) < 1.4 && hiz > 1) { c.dev = true; c.vx = d.vx * .7 + (Math.random() - .5) * 3; c.vy = d.vy * .7 + (Math.random() - .5) * 3; c.va = (Math.random() - .5) * 14; } } else { c.x += c.vx * dt; c.y += c.vy * dt; c.a += (c.va || 0) * dt; const s = Math.max(0, 1 - 3 * dt); c.vx *= s; c.vy *= s; c.va *= s; } });
  // puan
  const kayiyor = d.kay && hiz > 5 && d.aci > .2 && d.aci < 2;
  if (d.aci > 2.2 && hiz > 4) { driftSeriKir('Spin attın!'); d.kay = false; }
  else if (kayiyor) { d.bos = 0; d.seriT += dt; d.carpan = Math.min(6, Math.min(4, 1 + Math.floor(d.seriT / 3)) + d.klip); d.seri += hiz * (.4 + Math.sin(Math.min(d.aci, 1.05))) * 6 * (.6 + .5 * d.k) * d.carpan * dt; }
  else if (d.seri > 0 && (d.bos += dt) > .9) driftBanka();
  // lastik izi ve duman
  if (d.kay && hiz > 3) { const g = d.izg, s = d.sek; g.strokeStyle = 'rgba(12,12,16,.16)'; g.lineWidth = 2.2; g.lineCap = 'round';
    [-1, 1].forEach(yan => { const wx = d.x + fx * s.tek[0] + rx * yan * s.hw * .85, wy = d.y + fy * s.tek[0] + ry * yan * s.hw * .85, key = 'p' + yan, p = d[key]; if (p && Math.hypot(wx - p[0], wy - p[1]) < 3) { g.beginPath(); g.moveTo(p[0] * 8, p[1] * 8); g.lineTo(wx * 8, wy * 8); g.stroke(); if (d.uc === 1) d.izYeni.push([p[0], p[1], wx, wy]); } d[key] = [wx, wy];
      if (Math.random() < dt * 28) d.duman.push({ x: wx, y: wy, vx: d.vx * .15 + (Math.random() - .5) * 2, vy: d.vy * .15 + (Math.random() - .5) * 2, r: .5 + Math.random() * .5, life: 1 }); });
  } else { d.p1 = d['p-1'] = null; }
}

function driftKare(now) {
  const d = drf; if (!d) return; d.ham = now - d.son; const dt = Math.max(0, Math.min(.05, d.ham / 1000)); d.son = now; d.t += dt;
  if (!d.uc) { d.bekle = (d.bekle || 0) + dt; if (d.faz === 'hazir') d.t = 0; if (d.bekle > 15) d.uc = 2; } // 3D yükleniyor: geri sayım bekler
  if (d.faz === 'hazir' && d.t >= 3.2) { d.faz = 'surus'; d.t = 0; if (typeof sfx === 'function') sfx('start'); }
  else if (d.faz === 'surus') { for (let i = 0; i < 4; i++) driftAdim(dt / 4); if ((d.kalan -= dt) <= 0) { d.kalan = 0; driftBanka(); d.faz = 'bitti'; d.t = 0; if (typeof sfx === 'function') sfx('level'); } }
  else if (d.faz === 'bitti' && d.t > (d.birak ? .1 : 2)) { driftBitir(); return; }
  d.duman.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.r += dt * 2.2; p.life -= dt * .9; }); d.duman = d.duman.filter(p => p.life > 0);
  d.yazi.forEach(y => { y.life -= dt; y.y -= dt * 34; }); d.yazi = d.yazi.filter(y => y.life > 0); d.sars = Math.max(0, d.sars - dt);
  if (typeof engineSound === 'function') engineSound(d.faz === 'bitti' ? 0 : .22 + .75 * Math.min(1, ((d.hiz % 9) / 9) * .5 + d.hiz / d.vmax * .6) + (d.tus.gaz ? .08 : 0));
  if (typeof ac !== 'undefined' && ac) try { driftSes(d.faz === 'surus' && d.kay ? d.hiz * Math.min(1, d.aci) : 0); } catch (e) { /* ses yoksa sessiz */ }
  if (d.sim.id === null && d.sim.dir) { const a = Math.abs(d.sim.dir); d.sim.dir -= Math.sign(d.sim.dir) * Math.min(a, (1 + 9 * a) * dt); } // bırakılan simit hızla ortaya döner
  const don = `rotate(${((d.sim.id === null && !d.sim.dir ? d.st : d.sim.dir) * DRF.TEKER).toFixed(1)}deg)`; if (d.don !== don) d.tekI.style.transform = d.don = don;
  driftCiz(now); requestAnimationFrame(driftKare);
}

function driftArabaCiz(g, look, sek, st, fren, gece) { // kuşbakışı, burun +x
  const { x0, x1, hw, tek, ca, cb } = sek, c = look.c || '#c0392b', L = x1 - x0;
  g.fillStyle = 'rgba(0,0,0,.32)'; g.beginPath(); g.roundRect(x0 + .12, -hw + .14, L, hw * 2, .45); g.fill();
  g.fillStyle = '#15161b'; tek.forEach((wx, i) => [-1, 1].forEach(yan => { g.save(); g.translate(wx, yan * (hw - .08)); if (i) g.rotate(st * .5); g.beginPath(); g.roundRect(-.36, -.14, .72, .28, .08); g.fill(); g.restore(); }));
  const gr = g.createLinearGradient(0, -hw, 0, hw); gr.addColorStop(0, shade(c, .78)); gr.addColorStop(.25, c); gr.addColorStop(.75, c); gr.addColorStop(1, shade(c, .7));
  g.fillStyle = gr; g.strokeStyle = shade(c, .45); g.lineWidth = .07; g.beginPath(); g.roundRect(x0, -hw + .06, L, hw * 2 - .12, [.32, .5, .5, .32]); g.fill(); g.stroke();
  g.fillStyle = shade(c, 1.12); g.beginPath(); g.roundRect(cb + .15, -hw * .62, x1 - cb - .45, hw * 1.24, .18); g.fill(); // kaput parlaması
  const on = cb + .38, arka = ca - .3;
  g.fillStyle = '#1b2433'; g.beginPath(); g.moveTo(on, -hw * .78); g.lineTo(cb - .05, -hw * .66); g.lineTo(cb - .05, hw * .66); g.lineTo(on, hw * .78); g.closePath(); g.fill(); // ön cam
  g.beginPath(); g.moveTo(arka, -hw * .74); g.lineTo(ca + .05, -hw * .64); g.lineTo(ca + .05, hw * .64); g.lineTo(arka, hw * .74); g.closePath(); g.fill(); // arka cam
  g.fillRect(ca, -hw * .8, cb - ca, hw * .13); g.fillRect(ca, hw * .67, cb - ca, hw * .13); // yan camlar
  g.fillStyle = shade(c, .9); g.beginPath(); g.roundRect(ca + .02, -hw * .66, cb - ca - .04, hw * 1.32, .12); g.fill(); // tavan
  g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.roundRect(ca + .15, -hw * .55, (cb - ca) * .5, hw * .3, .08); g.fill();
  g.fillStyle = shade(c, .6); [-1, 1].forEach(yan => { g.beginPath(); g.roundRect(on - .12, yan * (hw + .02) - .07, .22, .14, .04); g.fill(); }); // aynalar
  g.fillStyle = '#fff6c8'; [-1, 1].forEach(yan => { g.beginPath(); g.roundRect(x1 - .16, yan * hw * .62 - .2, .14, .4, .05); g.fill(); });
  g.fillStyle = fren ? '#ff3a2a' : '#a01c14'; [-1, 1].forEach(yan => { g.beginPath(); g.roundRect(x0 + .02, yan * hw * .6 - .22, .12, .44, .04); g.fill(); });
  if (fren) { g.fillStyle = 'rgba(255,60,40,.3)'; [-1, 1].forEach(yan => { g.beginPath(); g.arc(x0, yan * hw * .6, .7, 0, 7); g.fill(); }); }
}

function driftCiz(now) {
  const d = drf, cv = d.cv, dpr = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  if (d.uc === 1) { try { if (drf3.kayipMi()) throw new Error('ekran kartı bağlantısı koptu'); driftIc(d, cv, w, h, dpr); return; } catch (e) { drift3dKapat(d, e); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); } }
  const g = cv.getContext('2d'), s = Math.max(w / 58, h / 36), W = DRF.W, H = DRF.H;
  let cx = d.x + d.vx * .35, cy = d.y + d.vy * .35; const yx = w / s / 2, yy = h / s / 2;
  cx = Math.max(Math.min(yx - 4, W / 2), Math.min(Math.max(W - yx + 4, W / 2), cx)); cy = Math.max(Math.min(yy - 4, H / 2), Math.min(Math.max(H - yy + 4, H / 2), cy));
  d.kx = d.kx === undefined ? cx : d.kx + (cx - d.kx) * .12; d.ky = d.ky === undefined ? cy : d.ky + (cy - d.ky) * .12;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#12151f'; g.fillRect(0, 0, w, h);
  g.save(); g.translate(w / 2 + (d.sars ? (Math.random() - .5) * d.sars * 22 : 0), h / 2 + (d.sars ? (Math.random() - .5) * d.sars * 22 : 0)); g.scale(s, s); g.translate(-d.kx, -d.ky);
  // çevre: çimen ve tel örgü dışı
  g.fillStyle = '#1f3a2a'; g.fillRect(-30, -30, W + 60, H + 60);
  // asfalt
  if (!d.asf) { const a = document.createElement('canvas'); a.width = 220; a.height = 140; const q = a.getContext('2d'); q.fillStyle = '#3b3f4a'; q.fillRect(0, 0, 220, 140); for (let i = 0; i < 2600; i++) { q.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '0,0,0'},${Math.random() * .07})`; q.fillRect(Math.random() * 220, Math.random() * 140, 1.4, 1.4); } for (let i = 0; i < 9; i++) { q.fillStyle = 'rgba(15,15,20,.16)'; q.beginPath(); q.ellipse(Math.random() * 220, Math.random() * 140, 4 + Math.random() * 9, 3 + Math.random() * 5, Math.random() * 3, 0, 7); q.fill(); } d.asf = a; }
  g.imageSmoothingEnabled = true; g.drawImage(d.asf, 0, 0, W, H);
  // park çizgileri ve oklar
  g.strokeStyle = 'rgba(240,240,230,.5)'; g.lineWidth = .14; g.beginPath();
  for (let x = 8; x <= W - 8; x += 2.7) { g.moveTo(x, DRF.KENAR + .3); g.lineTo(x, DRF.KENAR + 5.2); g.moveTo(x, H - DRF.KENAR - .3); g.lineTo(x, H - DRF.KENAR - 5.2); } g.stroke();
  g.strokeStyle = 'rgba(255,204,60,.55)'; g.lineWidth = .2; g.setLineDash([2.4, 1.8]); g.beginPath(); g.ellipse(W / 2, H / 2, 31, 19, 0, 0, 7); g.stroke(); g.setLineDash([]);
  d.varil.forEach(v => { g.strokeStyle = v.bek > 0 ? 'rgba(255,210,74,.75)' : 'rgba(111,220,122,.35)'; g.lineWidth = .16; g.setLineDash([.9, .7]); g.beginPath(); g.arc(v.x, v.y, 4.6, 0, 7); g.stroke(); g.setLineDash([]); });
  g.drawImage(d.iz, 0, 0, W, H); // lastik izleri
  // lastik bariyer
  const K = DRF.KENAR; g.fillStyle = '#17181d'; for (let x = K / 2; x < W; x += 1.5) { [K / 2, H - K / 2].forEach(y => { g.beginPath(); g.arc(x, y, .72, 0, 7); g.fill(); }); } for (let y = K / 2; y < H; y += 1.5) { [K / 2, W - K / 2].forEach(x => { g.beginPath(); g.arc(x, y, .72, 0, 7); g.fill(); }); }
  g.fillStyle = '#3a3c44'; for (let x = K / 2; x < W; x += 1.5) { [K / 2, H - K / 2].forEach(y => { g.beginPath(); g.arc(x, y, .3, 0, 7); g.fill(); }); } for (let y = K / 2; y < H; y += 1.5) { [K / 2, W - K / 2].forEach(x => { g.beginPath(); g.arc(x, y, .3, 0, 7); g.fill(); }); }
  // koniler
  d.koni.forEach(c => { g.save(); g.translate(c.x, c.y); g.rotate(c.a); if (c.dev) { g.fillStyle = '#f2711c'; g.beginPath(); g.moveTo(-.55, -.3); g.lineTo(.6, -.08); g.lineTo(.6, .08); g.lineTo(-.55, .3); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.fillRect(-.05, -.2, .22, .4); } else { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(-.32, -.26, .78, .64); g.fillStyle = '#d95f0e'; g.fillRect(-.38, -.38, .76, .76); g.fillStyle = '#ff8a2a'; g.beginPath(); g.arc(0, 0, .3, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, .19, 0, 7); g.fill(); g.fillStyle = '#ff8a2a'; g.beginPath(); g.arc(0, 0, .1, 0, 7); g.fill(); } g.restore(); });
  // variller
  d.varil.forEach(v => { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(v.x + .18, v.y + .2, .78, 0, 7); g.fill(); g.fillStyle = '#c23a2a'; g.beginPath(); g.arc(v.x, v.y, .75, 0, 7); g.fill(); g.strokeStyle = '#7d1f15'; g.lineWidth = .1; g.stroke(); g.fillStyle = '#e8e2d2'; g.beginPath(); g.arc(v.x, v.y, .52, 0, 7); g.fill(); g.fillStyle = '#c23a2a'; g.beginPath(); g.arc(v.x, v.y, .36, 0, 7); g.fill(); g.fillStyle = '#2a2d34'; g.beginPath(); g.arc(v.x + .3, v.y - .3, .1, 0, 7); g.fill(); });
  // far ışığı
  g.save(); g.translate(d.x, d.y); g.rotate(d.th); const fl = g.createRadialGradient(d.sek.x1, 0, 0, d.sek.x1, 0, 13); fl.addColorStop(0, 'rgba(255,244,190,.28)'); fl.addColorStop(1, 'rgba(255,244,190,0)'); g.fillStyle = fl; g.beginPath(); g.moveTo(d.sek.x1, 0); g.arc(d.sek.x1, 0, 13, -.42, .42); g.closePath(); g.fill();
  driftArabaCiz(g, d.car, d.sek, d.st, d.fren); g.restore();
  // duman
  d.duman.forEach(p => { g.fillStyle = `rgba(225,228,235,${p.life * .3})`; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); });
  // direk ışıkları (gece havası)
  [[W * .25, H * .5], [W * .75, H * .5], [W * .5, 6], [W * .5, H - 6]].forEach(([x, y]) => { const q = g.createRadialGradient(x, y, 0, x, y, 20); q.addColorStop(0, 'rgba(255,214,140,.2)'); q.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = q; g.fillRect(x - 20, y - 20, 40, 40); });
  g.restore();
  const vg = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .35, w / 2, h / 2, Math.max(w, h) * .75); vg.addColorStop(0, 'rgba(6,8,20,0)'); vg.addColorStop(1, 'rgba(6,8,20,.6)'); g.fillStyle = vg; g.fillRect(0, 0, w, h);

  driftHud(d, g, w, h);
}
// Göstergeler: iki görüntüde ortak. K (araç içi yerleşimi) varsa süre ve hız torpidoda durur.
function driftHud(d, g, w, h, K) {
  const yaz = (t, x, y, px, c, hiza = 'left', kalin = 900) => { g.font = `${kalin} ${px}px "Segoe UI", Arial`; g.textAlign = hiza; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.lineWidth = Math.max(3, px / 6); g.strokeStyle = '#0b0e1b'; g.strokeText(t, x, y); g.fillStyle = c; g.fillText(t, x, y); };
  const kutu = (x, y, bw, bh) => { g.fillStyle = 'rgba(11,14,27,.78)'; g.beginPath(); g.roundRect(x, y, bw, bh, 12); g.fill(); };
  const kucuk = w < 620, gp = Math.round(d.puan), hedef = d.r.puan;
  if (K) { const x = K.sl + 12, W = 142; kutu(x, 12, W, 56); yaz('PUAN', x + 10, 29, 10, '#9aa3c2', 'left', 800); yaz(fmt(gp), x + 10, 55, 24, gp >= hedef ? '#6fdc7a' : '#fff'); yaz(`${d.r.name.split(' ').pop()}: ${fmt(hedef)}`, x + W - 8, 29, 10, '#ff9a8a', 'right', 800); g.fillStyle = '#39405e'; g.fillRect(x + 10, 60, W - 20, 3); g.fillStyle = gp >= hedef ? '#6fdc7a' : '#ffc629'; g.fillRect(x + 10, 60, (W - 20) * Math.min(1, gp / hedef), 3); }
  else {
  kutu(12, 12, kucuk ? 170 : 220, 62); yaz('PUAN', 24, 32, 11, '#9aa3c2', 'left', 800); yaz(fmt(gp), 24, 62, 28, gp >= hedef ? '#6fdc7a' : '#fff');
  yaz(`${d.r.name.split(' ').pop()}: ${fmt(hedef)}`, (kucuk ? 170 : 220), 32, 11, '#ff9a8a', 'right', 800);
  g.fillStyle = '#39405e'; g.fillRect(24, 68, (kucuk ? 146 : 196), 3); g.fillStyle = gp >= hedef ? '#6fdc7a' : '#ffc629'; g.fillRect(24, 68, (kucuk ? 146 : 196) * Math.min(1, gp / hedef), 3);
  }
  const sn = Math.ceil(d.kalan); if (!K) { kutu(w / 2 - 56, 12, 112, 46); yaz('0:' + String(sn).padStart(2, '0'), w / 2, 46, 28, sn <= 10 ? '#ff8a7a' : '#fff', 'center'); }
  if (d.seri > 0 && d.faz === 'surus') { const y = K ? 112 : h * .2 + 40; yaz(fmt(Math.round(d.seri)), w / 2, y, 34, '#ffd24a', 'center'); yaz('x' + d.carpan, w / 2 + 90, y - 4, 22, '#fff', 'left'); if (d.bos > 0) { g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(w / 2 - 50, y + 8, 100 * (1 - d.bos / .9), 3); }
    const derece = Math.round(d.aci * 57.3); yaz(derece + '°', w / 2 - 90, y - 4, 20, derece > 35 ? '#6fdc7a' : '#cfd6ee', 'right'); }
  d.yazi.forEach((y, i) => { g.globalAlpha = Math.min(1, y.life * 2); yaz(y.t, w / 2, h * (K ? .5 : .36) + y.y + i * 4, y.buyuk ? 36 : 22, y.c, 'center'); g.globalAlpha = 1; });
  if (!K) yaz(Math.round(d.hiz * 3.6) + ' km/s', w - 16, 36, 18, '#fff', 'right', 800);
  if (d.faz === 'hazir') { const n = 3 - Math.floor(d.t); g.fillStyle = 'rgba(6,8,20,.45)'; g.fillRect(0, 0, w, h); if (!d.uc) { yaz('Araban hazırlanıyor...', w / 2, h * .45, 30, '#ffc629', 'center'); return; } yaz(n > 0 ? String(n) : 'BAS!', w / 2, h * .45, 96, '#ffc629', 'center');
    yaz(K && K.ic && matchMedia('(pointer: coarse)').matches ? 'Direksiyonu çevir ya da sol tarafta parmağını sağa sola kaydır.' : kucuk ? 'Yan yan git, puan topla. Varillere yakın geç.' : 'Yön tuşları: direksiyon, gaz, fren.  Boşluk: el freni.  Yan yan git, varillere yakın geç.', w / 2, h * .45 + 50, kucuk ? 14 : 17, '#fff', 'center', 700); }
  if (d.faz === 'bitti' && !d.birak) { g.fillStyle = 'rgba(6,8,20,.5)'; g.fillRect(0, 0, w, h); yaz('SÜRE BİTTİ', w / 2, h * .42, 56, '#ffc629', 'center'); yaz(fmt(gp) + ' puan', w / 2, h * .42 + 54, 34, gp >= hedef ? '#6fdc7a' : '#fff', 'center'); }
}

/* ---------- Araç içi: ön cam çerçevesi, aynalar, torpido ---------- */
// Yerleşim: simidin (sol alt) ve EL FRENİ düğmesinin gerçek kutularından; göstergeler ikisinin arasına sığar.
function driftIcYer(d, w, h) {
  d.el.classList.remove('icli'); d.el.querySelector('.drf-tek').style.cssText = '';
  const q = d.el.getBoundingClientRect(), t = d.el.querySelector('.drf-tek').getBoundingClientRect(), e = d.el.querySelector('.drf-el').getBoundingClientRect(), x0 = t.left - q.left + t.width + 26, sl = Math.max(0, t.left - q.left - 14), sag = e.width ? e.left - q.left : w - 20, sr = e.width ? Math.max(0, w - (d.el.querySelector('.drf-gaz').getBoundingClientRect().right - q.left) - 18) : 0;
  const u = Math.max(.6, Math.min(1.35, h / 375, (sag - 12 - x0) / 240)), am = Math.min(210, w - 2 * (sl + 170)), ay = Math.min(150, h * .36); // u: gösterge büyüklüğü
  return { w, h, sl, sr, x0, u, ust: h - 169 * u - (u > 1 ? 0 : 20 * (1 - u)), ayna: { dikiz: [(w - am) / 2, 16, am, am * 58 / 210], sol: [sl + 8, ay - 16, 84, 52], sag: [w - sr - 92, ay - 16, 84, 52] } };
}
const drfYol = (g, fn, d, c, lw) => { g.beginPath(); fn(); if (d) { g.fillStyle = d; g.fill(); } if (c) { g.strokeStyle = c; g.lineWidth = lw || 1; g.stroke(); } };
// Durağan kokpit (bir kez çizilir): cam ve ayna yerleri saydam kalır, arkasında 3D sahne görünür
function driftKokpit(g, K) {
  const { w, h, x0, u } = K, lg = (y0, y1, ...r) => { const f = g.createLinearGradient(0, y0, 0, y1); r.forEach(([a, c]) => f.addColorStop(a, c)); return f; }, yol = (...a) => drfYol(g, ...a);
  if (K.ic) return; // arabanın kendi iç döşemesi görünür
  yol(() => { g.moveTo(w * .69, 0); g.lineTo(w * .79, 0); g.lineTo(w * .64, h); g.lineTo(w * .52, h); }, 'rgba(255,255,255,.035)');
  yol(() => { g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, 9); g.quadraticCurveTo(w / 2, 19, 0, 9); g.closePath(); }, '#1b1d25', '#3a3d4b');
  const y1 = h - 125, dir = lg(0, y1, [0, '#2a2c36'], [1, '#17181f']);
  [K.sl, K.sr].forEach((p, i) => { g.save(); if (i) { g.translate(w, 0); g.scale(-1, 1); } yol(() => { g.moveTo(74 + p, 0); g.lineTo(100 + p, 0); g.quadraticCurveTo(56 + p, y1 * .44, 26 + p, y1); g.lineTo(-6 + p, y1); g.quadraticCurveTo(34 + p, y1 * .44, 74 + p, 0); }, dir, 'rgba(255,255,255,.1)'); g.restore(); });
  yol(() => g.roundRect(w / 2 - 7, 0, 14, 18, 3), '#15161c');
  for (const k in K.ayna) { const [x, y, W, H] = K.ayna[k], r = k === 'dikiz' ? 12 : 9; yol(() => g.roundRect(x - 5, y - 5, W + 10, H + 10, r + 4), lg(y - 5, y + H + 5, [0, '#343743'], [1, '#101117']), '#4a4e5e'); g.save(); g.globalCompositeOperation = 'destination-out'; yol(() => g.roundRect(x, y, W, H, r), '#000'); g.restore(); yol(() => g.roundRect(x, y, W, H, r), 'rgba(150,180,230,.07)', 'rgba(0,0,0,.6)', 1.5); }
  // torpido
  const T = K.ust, a = x0 - 14, b = x0 + 250 * u, ku = 30 * u, ust = () => { g.moveTo(0, h); g.lineTo(0, T + ku + 12); g.quadraticCurveTo(a * .5, T + ku, a, T + ku); g.quadraticCurveTo(a + 12, T + 2, a + 48, T); g.lineTo(b - 44, T); g.quadraticCurveTo(b - 8, T + 2, b, T + ku); g.quadraticCurveTo(b + (w - b) * .5, T + ku - 2, w, T + ku + 12); g.lineTo(w, h); g.closePath(); };
  yol(ust, lg(T, h, [0, '#3b3e4c'], [.16, '#262832'], [.55, '#1c1e27'], [1, '#101117']), 'rgba(255,255,255,.16)', 1.5);
  g.save(); g.setLineDash([5, 4]); yol(() => { g.moveTo(b + 8, T + ku + 12); g.quadraticCurveTo(b + (w - b) * .5, T + ku + 10, w, T + ku + 24); }, null, 'rgba(255,198,41,.4)', 1.2); g.restore();
  // saatler, süre ve harita ekranı
  g.save(); g.translate(x0, T); g.scale(u, u); yol(() => g.roundRect(0, 10, 236, 104, 34), lg(10, 114, [0, '#07080c'], [1, '#14161e']), '#454959', 2);
  for (const [x, max, ad, kir, bir] of K.park ? [[54, 60, 10, 1, 'km/s']] : [[54, 240, 40, 1, 'km/s'], [182, 8, 1, .8, 'x1000']]) { const r = 46, y = 62, A = t => (.75 + 1.5 * t) * Math.PI; yol(() => g.arc(x, y, r, 0, 7), '#0b0d14', '#6a7086', 1.5); if (kir < 1) yol(() => g.arc(x, y, r - 4, A(kir), A(1)), null, '#e4432f', 4);
    for (let i = 0; i <= max; i += ad / 2) { const q = A(i / max), n = i % ad === 0, c = Math.cos(q), s = Math.sin(q); yol(() => { g.moveTo(x + c * (r - 3), y + s * (r - 3)); g.lineTo(x + c * (r - (n ? 9 : 6)), y + s * (r - (n ? 9 : 6))); }, null, '#e8ecf8', n ? 1.6 : .8); if (n) { g.font = '900 7px "Segoe UI", Arial'; g.textAlign = 'center'; g.fillStyle = '#cfd6ee'; g.fillText(i, x + c * (r - 15.5), y + s * (r - 15.5) + 2.5); } }
    g.font = '900 6.5px "Segoe UI", Arial'; g.fillStyle = '#9aa3c2'; g.fillText(bir, x, y + 36); }
  yol(() => g.roundRect(36, 119, 78, 42, 7), '#07090f', '#4b5064', 1.5); yol(() => g.roundRect(122, 119, 78, 42, 7), '#10141f', '#4b5064', 1.5); g.font = '900 7px "Segoe UI", Arial'; g.textAlign = 'center'; g.fillStyle = '#7f89ad'; g.fillText('SÜRE', 75, 129);
  if (K.park) { yol(() => g.roundRect(116, 12, 113, 100, 10), '#0b0c11', '#565b6e', 1.5); g.fillStyle = '#7f89ad'; g.fillText('TEMAS', 161, 129); g.restore(); return; } // parkta: devir saati yerine 360 kamera
  g.fillStyle = '#2c3142'; g.fillRect(130, 121.5, 62, 37); g.fillStyle = '#d3513e'; DRF_VARIL.forEach(([x, y]) => { g.beginPath(); g.arc(130 + x / DRF.W * 62, 121.5 + y / DRF.H * 37, 1.7, 0, 7); g.fill(); }); g.restore();
}
function driftIc(d, cv, w, h, dpr) {
  if (!d.K || d.K.w !== w || d.K.h !== h || d.K.dpr !== dpr) { d.K = driftIcYer(d, w, h); d.K.dpr = dpr; d.K.ic = drf3.icVar(); d.kok.width = cv.width; d.kok.height = cv.height; const q = d.kok.getContext('2d'); q.scale(dpr, dpr); driftKokpit(q, d.K); }
  const K = d.K, g = cv.getContext('2d'); d.don3 = (d.sim.id === null && !d.sim.dir ? d.st : d.sim.dir) * DRF.TEKER * Math.PI / 180; drf3.ciz(d, w, h, K.ayna, d.ham); d.aynaHepsi = false;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
  // ibreler: devir vitese göre iner çıkar
  const kmh = d.hiz * 3.6, sin = [0, 28, 52, 80, 112, 400], v = Math.max(1, sin.findIndex(x => kmh < x)), geri = d.vx * Math.cos(d.th) + d.vy * Math.sin(d.th) < -.5, ho = (kmh - sin[v - 1]) / ((v === 5 ? 160 : sin[v]) - sin[v - 1]), devir = Math.min(7.6, .9 + (v === 1 ? 0 : 1.7) + Math.max(0, ho) * (v === 1 ? 5 : 3.4) + (d.tus.gaz ? .8 : 0)); d.devir = (d.devir || .9) + (devir - (d.devir || .9)) * .18;
  d.vitesNo = geri ? 'R' : v;
  if (K.ic) { // direksiyon alanı gerçek direksiyonun üstünde; süre, hız ve harita sol üstte küçük bir şeritte
    if (d.simYer && !K.sim) { K.sim = 1; const [X, Y, R] = d.simYer, us = Math.min(Y - R - 14, 122), sg = Math.max(X + R + 14, w * .5); d.el.classList.add('icli'); d.el.querySelector('.drf-tek').style.cssText = `left:0;top:${us}px;bottom:auto;width:${sg}px;height:${h - us}px;border-radius:0`; }
    const x = K.sl + 12, sn = Math.ceil(d.kalan); g.save(); drfYol(g, () => g.roundRect(x, 74, 142, 40, 12), 'rgba(11,14,27,.78)'); g.textAlign = 'left'; g.font = '900 20px "Segoe UI", Arial'; g.fillStyle = sn <= 10 ? '#ff7a66' : '#7dffb0'; g.fillText('0:' + String(sn).padStart(2, '0'), x + 9, 101); g.fillStyle = '#fff'; g.font = '900 17px "Segoe UI", Arial'; g.textAlign = 'right'; g.fillText(Math.round(kmh), x + 112, 101); g.font = '800 9px "Segoe UI", Arial'; g.fillStyle = '#9aa3c2'; g.fillText('km/s', x + 135, 101); g.restore();
    driftHud(d, g, w, h, K); return; }
  g.save(); g.translate(K.x0, K.ust); g.scale(K.u, K.u); g.textAlign = 'center';
  for (const [x, t, y] of [[54, kmh / 240, Math.round(kmh)], [182, d.devir / 8, geri ? 'R' : v]]) { const a = (.75 + 1.5 * Math.min(1, t)) * Math.PI, c = Math.cos(a), s = Math.sin(a); g.font = '900 14px "Segoe UI", Arial'; g.fillStyle = '#fff'; g.fillText(y, x, 89); drfYol(g, () => { g.moveTo(x - c * 7, 62 - s * 7); g.lineTo(x + c * 37, 62 + s * 37); }, null, '#ff5a3a', 2.4); drfYol(g, () => g.arc(x, 62, 4.5, 0, 7), '#2a2d38', '#777d92'); }
  [['#6fdc7a', d.tus.gaz], ['#ffc629', d.kay], ['#ff4a3a', d.fren]].forEach(([c, on], i) => { g.globalAlpha = on ? 1 : .22; drfYol(g, () => g.arc(118, 42 + i * 20, 4.5, 0, 7), c); }); g.globalAlpha = 1;
  const sn = Math.ceil(d.kalan); g.font = '900 23px "Segoe UI", Arial'; g.fillStyle = sn <= 10 ? '#ff7a66' : '#7dffb0'; g.fillText('0:' + String(sn).padStart(2, '0'), 75, 153);
  g.save(); g.translate(130 + d.x / DRF.W * 62, 121.5 + d.y / DRF.H * 37); g.rotate(d.th); drfYol(g, () => { g.moveTo(5, 0); g.lineTo(-3.5, -3); g.lineTo(-3.5, 3); g.closePath(); }, '#ffd24a'); g.restore(); g.restore();
  driftHud(d, g, w, h, K);
}

function driftBitir() {
  const d = drf; if (!d) return; drf = null;
  if (typeof engineSound === 'function') engineSound(0); if (d.ses) try { d.ses.s.stop(); } catch (e) { /* zaten durmuş */ }
  if (d.uc === 1 && drf3) drf3.birak();
  d.uc = d.uc || 2; d.el.remove();
  dg = { tur: 'drift', idx: d.idx, r: d.r, car: d.car, puan: Math.round(d.puan), sonuc: [`${d.seriSay} seri, en iyisi ${fmt(d.enIyi)}`] };
  turBitti();
}
