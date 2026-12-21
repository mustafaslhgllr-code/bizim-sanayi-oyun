'use strict';
// Oto galeri mekânı: vitrin yerleri, cam bölmeli ofis, masa ve bilgisayar.
let place = 'garage'; // 'garage' | 'gallery'
const GAL_N = 14, OFFICE = 4;
// Açılış sırasına göre vitrin yerleri (2x3 kare)
const SPOTS = [[1, 5], [4, 5], [8, 5], [11, 5], [5, 0], [8, 0], [11, 0], [1, 10], [4, 10], [8, 10], [11, 10]];
const GAL_FLOOR = { a: '#f1eee6', b: '#e3dfd4' }, GAL_WALL = { c: '#dfe6ee', t: '#1b7f76' };
const sceneSize = () => place === 'gallery' ? GAL_N : gridSize();
const PC_AT = [2, 1.7, 1.95];
const visitors = [];

function updateVisitors(dt) {
  const want = Math.min(6, 1 + S.gal.spots.filter(Boolean).length);
  while (visitors.length < want) visitors.push({ x: Math.floor(rnd(0, GAL_N)) + .5, y: GAL_N - .5, look: makeLook(), path: [], wait: rnd(0, 3) });
  visitors.length = want;
  const rects = [[0, 0, OFFICE, OFFICE], ...SPOTS.map(s => [s[0], s[1], 2, 3])];
  visitors.forEach(p => {
    p.moving = false;
    if (p.path.length) {
      p.moving = true; if (stepAlong(p, 1.05, dt)) p.wait = rnd(2, 7);
    } else if ((p.wait -= dt) <= 0) {
      const shown = SPOTS.filter((s, i) => S.gal.spots[i]), s = shown.length && Math.random() < .8 ? pick(shown) : null;
      const to = s ? pick([[s[0] - 1, s[1] + 1], [s[0] + 2, s[1] + 1], [s[0], s[1] + 3], [s[0] + 1, s[1] + 3]]) : [Math.floor(rnd(0, GAL_N)), Math.floor(rnd(4, GAL_N))];
      p.path = to[0] >= 0 && to[0] < GAL_N && to[1] < GAL_N ? freeWalk(p, findPath([Math.floor(p.x), Math.floor(p.y)], to, GAL_N, rects) || [], .25, .28, rects, GAL_N) : [];
      p.wait = .4;
    }
  });
}

function drawDesk(g) {
  box(g, 1, 1.35, 0, .12, .85, .55, '#6b4527'); box(g, 2.9, 1.35, 0, .12, .85, .55, '#6b4527');
  box(g, .95, 1.3, .55, 2.15, .95, .07, '#a8713f');
  // ekran
  box(g, 1.85, 1.5, .62, .3, .22, .04, '#2b3038'); box(g, 1.96, 1.55, .66, .08, .08, .16, '#2b3038');
  box(g, 1.5, 1.52, .78, 1, .1, .66, '#22262e');
  plane(g, [1.5, 1.62, .78], [1, 0, 0], [0, 0, .66], () => {
    g.fillStyle = '#f7f8fa'; g.fillRect(.05, .07, .9, .86); g.fillStyle = '#1b7f76'; g.fillRect(.05, .75, .9, .18); g.fillStyle = '#ffc629'; g.fillRect(.1, .8, .25, .08);
    for (let i = 0; i < 3; i++) { g.fillStyle = ['#e4432f', '#2f7fd6', '#6cb644'][i]; g.fillRect(.1, .54 - i * .2, .2, .13); g.fillStyle = '#b9c0cc'; g.fillRect(.36, .6 - i * .2, .5, .04); g.fillRect(.36, .54 - i * .2, .32, .04); }
  });
  box(g, 1.65, 1.85, .62, .62, .22, .03, '#d5dae0'); box(g, 2.42, 1.9, .62, .1, .14, .03, '#d5dae0');
  cyl(g, 2.8, 1.65, .62, .06, .12, '#b5331b'); box(g, 1.1, 1.75, .62, .28, .35, .05, '#fff');
}
function drawChair(g) {
  cyl(g, 2, 2.75, 0, .22, .06, '#2b3038'); cyl(g, 2, 2.75, .06, .05, .26, '#7b838d');
  box(g, 1.72, 2.5, .32, .56, .5, .1, '#d8402f'); box(g, 1.72, 2.96, .34, .56, .08, .5, '#d8402f');
}
const glass = (g, x, y, w, d) => { g.save(); g.globalAlpha = .34; box(g, x, y, 0, w, d, 1.15, '#a8dcf2'); g.restore(); ground(g, x, y, x + w, y + d, '#fff', 1.15); };

function renderGallery(g) {
  drawShell(g, GAL_N, GAL_FLOOR, GAL_WALL, 'OTO GALERİ');
  ground(g, 0, 0, OFFICE, OFFICE, '#b98552'); for (let i = 0; i < OFFICE; i += .5) ground(g, i, 0, i + .04, OFFICE, '#a27143');
  ground(g, .6, .9, 3.4, 3.4, '#2c3f6e'); ground(g, .75, 1.05, 3.25, 3.25, '#3a5188');
  const open = gallerySpots(), list = [];
  SPOTS.forEach(([x, y], i) => {
    if (i >= open) { g.save(); g.globalAlpha = .5; ground(g, x + .08, y + .08, x + 1.92, y + 2.92, '#c9c3b4'); ground(g, x + .16, y + .16, x + 1.84, y + 2.84, '#e3dfd4'); g.restore(); return; }
    box(g, x + .04, y + .04, 0, 1.92, 2.92, .1, '#ffc629'); ground(g, x + .14, y + .14, x + 1.86, y + 2.86, '#39466b', .1);
    const c = S.gal.spots[i] && carById(S.gal.spots[i]);
    if (c) list.push({ x1: x, y1: y, x2: x + 2, y2: y + 3, f: () => drawCar(g, x + 1, y + 1.5, .1, 1, c) });
  });
  const put = (x1, y1, x2, y2, f) => list.push({ x1, y1, x2, y2, f });
  put(.95, 1.3, 3.1, 2.25, () => drawDesk(g)); put(1.7, 2.45, 2.3, 3.05, () => drawChair(g));
  put(0, 0, 1, 1, () => DRAW.saksi(g, 0, 0)); put(1.2, .02, 3.2, .5, () => {
    box(g, 1.2, .05, 0, 2, .4, 1.3, '#8a5a34');
    plane(g, [1.2, .45, 0], [2, 0, 0], [0, 0, 1.3], () => { for (let r = 0; r < 3; r++) { g.fillStyle = '#4a2f1a'; g.fillRect(.04, .06 + r * .31, .92, .26); for (let k = 0; k < 9; k++) { g.fillStyle = COLORS[(k * 5 + r * 3) % 10]; g.fillRect(.07 + k * .095, .06 + r * .31, .06, .16 + (k * 7 % 3) * .03); } } });
  });
  put(OFFICE - .04, 0, OFFICE + .04, OFFICE, () => glass(g, OFFICE - .04, 0, .08, OFFICE));
  put(0, OFFICE - .04, 1.4, OFFICE + .04, () => glass(g, 0, OFFICE - .04, 1.4, .08)); put(2.7, OFFICE - .04, 3.95, OFFICE + .04, () => glass(g, 2.7, OFFICE - .04, 1.25, .08));
  visitors.forEach(p => put(p.x - .1, p.y - .1, p.x + .1, p.y + .1, () => drawPerson(g, p)));
  depthSort(list).forEach(o => o.f());
  drawTraffic(g, GAL_N);

  const label = (x, y, text, bg, fg) => {
    g.font = '800 13px "Trebuchet MS", Arial'; const w = g.measureText(text).width + 16;
    g.fillStyle = bg; g.strokeStyle = '#1d2440'; g.lineWidth = 2; g.beginPath(); g.roundRect(x - w / 2, y - 11, w, 22, 6); g.fill(); g.stroke();
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y + 1);
  };
  SPOTS.forEach(([x, y], i) => {
    if (i >= open) return;
    const c = S.gal.spots[i] && carById(S.gal.spots[i]), [a, b] = iso(x + 1, y + 1.5, 1.55);
    if (!c) { const [p, q] = iso(x + 1, y + 1.5, .1); g.fillStyle = 'rgba(255,255,255,.75)'; g.font = '900 34px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('+', p, q); return; }
    const ad = adOf(c);
    if (ad) label(a, b, ad.offers.length ? `${ad.offers.length} teklif` : `${ad.ask.toLocaleString('tr-TR')}`, ad.offers.length ? '#ffc629' : '#fff', '#1d2440');
  });
  const [a, b] = iso(...PC_AT), n = offerCount();
  bubble(g, a, b, '🖥️', n ? '#ffc629' : '#fff', true);
  if (n) { g.fillStyle = '#d8402f'; g.beginPath(); g.arc(a + 15, b - 16, 9, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '800 12px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, a + 15, b - 15.5); }
}

function tapGallery(px, py) {
  const [sx, sy] = toScreen(...PC_AT), hit = (x, y) => SPOTS.findIndex(s => x >= s[0] && x < s[0] + 2 && y >= s[1] && y < s[1] + 3);
  const [x, y] = toWorld(px, py);
  if (Math.hypot(px - sx, py - sy) < 26 * Math.max(1, cam.z) || (x >= 0 && y >= 0 && x < OFFICE && y < OFFICE)) { showPanel(webPanel, 'list'); return; }
  let i = hit(x, y); if (i < 0) i = hit(...toWorld(px, py + 22 * cam.z));
  if (i < 0) return;
  if (i >= gallerySpots()) showPanel(galleryPanel);
  else if (S.gal.spots[i] && carById(S.gal.spots[i])) showPanel(showCarPanel, S.gal.spots[i]);
  else showPanel(pickCarPanel, i);
}
