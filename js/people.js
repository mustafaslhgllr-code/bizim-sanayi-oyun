'use strict';
// Müşteriler ve galeri ziyaretçileri: her gelen farklı yüz, saç ve kıyafetle gelir.
const LOOK_SKIN = ['#f3c7a5', '#eab88f', '#f7d5b8', '#d9a077', '#c68a5f'];
const LOOK_HAIR = [['#2a1d16', '#4d382a'], ['#4a3020', '#75503a'], ['#1c1d22', '#3e4250'], ['#7a4d2a', '#a87245'], ['#8c3f22', '#b8633f'], ['#caa05a', '#9c7536']];
const LOOK_GREY = [['#b9bcc2', '#8c9098'], ['#8f949d', '#6b7079']];
const LOOK_TOP = ['#c8473d', '#2f6fb3', '#3f8f6b', '#e0a63a', '#6d5aa8', '#4b5568', '#d97a9a', '#f1efe8', '#8a5a3c', '#2c8c94'];
const LOOK_LEG = [['#3b5f94', '#25406b'], ['#2b2f3a', '#14161d'], ['#8d7a5f', '#65563f'], ['#4a5568', '#2d3543'], ['#6a4a3a', '#46301f']];
function makeLook() {
  const woman = Math.random() < .45, old = !woman && Math.random() < .25, [hair, hair2] = pick(old ? LOOK_GREY : LOOK_HAIR), [jeans, jeans2] = pick(LOOK_LEG);
  return { look: true, name: 'x'.repeat(3 + Math.floor(Math.random() * 9)), woman, skin: pick(LOOK_SKIN), hair, hair2, brow: shade(hair, .8), eye: pick(['#5a3a22', '#3f6b4a', '#3b6ea8', '#2e2a28']), style: woman ? pick(['uzun', 'uzun', 'topuz', 'curly']) : old ? pick(['dede', 'kisa']) : pick(['kisa', 'kisa', 'kisa', 'curly']),
    stache: old || (!woman && Math.random() < .25), beard: woman ? 'rgba(0,0,0,0)' : pick(['rgba(60,45,38,.06)', 'rgba(60,45,38,.2)', 'rgba(60,45,38,.36)']), glasses: Math.random() < .2, tee: pick(LOOK_TOP), long: Math.random() < .5, jeans, jeans2, shoe: pick(['#14161d', '#5b3b26', '#e9e7e1', '#39404e']), slim: woman ? .9 : rnd(.96, 1.06), tall: woman ? rnd(.93, .99) : rnd(.97, 1.04) };
}
function softFace(g, c, t) { // kadın yüzü: ince çene, kirpik, sade dudak
  const line = shade(c.skin, .62), sh = g.createLinearGradient(-7, -44, 6, -30); sh.addColorStop(0, shade(c.skin, .95)); sh.addColorStop(.5, c.skin); sh.addColorStop(1, shade(c.skin, .88));
  g.fillStyle = sh; g.beginPath(); g.moveTo(-7.2, -40); g.bezierCurveTo(-7.2, -36, -6, -33.4, -3.6, -31.5); g.quadraticCurveTo(-.4, -29.3, 2, -29.4); g.quadraticCurveTo(4.5, -29.8, 5.9, -33); g.quadraticCurveTo(7.1, -36, 7, -40); g.bezierCurveTo(7, -47.4, -7.2, -47.4, -7.2, -40); g.fill();
  g.fillStyle = 'rgba(232,120,100,.15)'; g.beginPath(); g.ellipse(-2.8, -34.4, 1.8, 1.1, 0, 0, 7); g.fill(); const shut = Math.sin(t * .8 + c.name.length) > .985;
  [[-.9, 1.55], [4.3, 1.35]].forEach(([x, w]) => {
    if (!shut) { g.save(); g.beginPath(); g.moveTo(x - w, -37.4); g.quadraticCurveTo(x - .1, -39.5, x + w, -37.7); g.quadraticCurveTo(x, -36, x - w, -37.4); g.fillStyle = '#f8f9fb'; g.fill(); g.clip(); g.fillStyle = c.eye; g.beginPath(); g.arc(x + .25, -37.6, .95, 0, 7); g.fill(); g.fillStyle = '#10131b'; g.beginPath(); g.arc(x + .25, -37.6, .45, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - .08, -37.95, .24, 0, 7); g.fill(); g.restore(); }
    g.strokeStyle = '#33241d'; g.lineWidth = .5; g.beginPath(); g.moveTo(x - w - .3, -37.7); g.quadraticCurveTo(x - .1, shut ? -36.6 : -39.5, x + w, -37.7); g.stroke();
  });
  g.strokeStyle = c.brow; g.lineWidth = .65; g.beginPath(); g.moveTo(-2.8, -40.2); g.quadraticCurveTo(-1.2, -41.3, .7, -40.6); g.moveTo(3, -40.6); g.quadraticCurveTo(4.6, -41.2, 5.8, -40.2); g.stroke();
  g.strokeStyle = shade(c.skin, .72); g.lineWidth = .45; g.beginPath(); g.moveTo(2.9, -36.2); g.quadraticCurveTo(3.4, -35, 3.2, -34.8); g.quadraticCurveTo(2.7, -34.4, 2, -34.7); g.stroke(); g.strokeStyle = '#b0574d'; g.lineWidth = .8; g.lineCap = 'round'; g.beginPath(); g.moveTo(.3, -32.5); g.quadraticCurveTo(2.2, -31.5, 3.9, -32.7); g.stroke();
}
function lookHead(g, c, t) {
  const st = c.style, top = g.createLinearGradient(0, -50, 0, -38), line = (...q) => { g.beginPath(); q.forEach(([x, y, ...r]) => { g.moveTo(x, y); g.bezierCurveTo(...r); }); g.stroke(); }; top.addColorStop(0, shade(c.hair, 1.1)); top.addColorStop(1, shade(c.hair, .84)); g.lineCap = g.lineJoin = 'round';
  if (st === 'uzun') { g.fillStyle = shade(c.hair, .78); g.beginPath(); g.moveTo(7, -44); g.bezierCurveTo(8.6, -38, 8.2, -31, 6.6, -26.6); g.quadraticCurveTo(0, -24.6, -7.6, -25.4); g.bezierCurveTo(-10.4, -31, -9.6, -38, -9, -44); g.fill(); g.fillStyle = shade(c.skin, .8); g.beginPath(); g.moveTo(-2.6, -32); g.lineTo(-2.4, -27); g.quadraticCurveTo(.6, -24.6, 3.4, -27); g.lineTo(3.4, -31); g.fill(); }
  if (st === 'topuz') { g.fillStyle = top; g.beginPath(); g.arc(-5.4, -49, 3.7, 0, 7); g.fill(); g.strokeStyle = c.hair2; g.lineWidth = .6; g.beginPath(); g.arc(-5.4, -49, 2.2, 1, 5.2); g.stroke(); }
  (c.woman ? softFace : crewFace)(g, c, t);
  if (c.stache) { g.fillStyle = c.hair; g.beginPath(); g.moveTo(2.3, -34.1); g.quadraticCurveTo(-.6, -34.2, -1.2, -32.2); g.quadraticCurveTo(.8, -32.6, 2.3, -33); g.quadraticCurveTo(3.8, -32.7, 5.3, -32.6); g.quadraticCurveTo(4.8, -34.2, 2.3, -34.1); g.fill(); }
  if (st === 'curly') { crewHair(g, c); return; }
  if (st === 'dede' || st === 'kisa') { const f = g.createLinearGradient(0, -44, 0, -35); f.addColorStop(0, c.hair); f.addColorStop(.6, c.hair); f.addColorStop(1, 'rgba(0,0,0,0)'); g.save(); g.globalAlpha = .85; g.fillStyle = f; g.beginPath(); g.moveTo(-7.4, -35.6); if (st === 'dede') { g.quadraticCurveTo(-8.7, -39, -7.3, -41.8); g.quadraticCurveTo(-5.4, -42.2, -4.5, -39.6); } else { g.quadraticCurveTo(-8.6, -41, -6.6, -44.4); g.lineTo(-3.4, -43.8); g.lineTo(-4.4, -40); } g.lineTo(-5.2, -35.6); g.fill(); g.restore(); }
  if (st === 'dede') { g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 1; line([1, -44.2, 2.4, -44.8, 3.8, -44.4, 4.8, -43.4]); return; }
  g.fillStyle = top; g.beginPath(); g.moveTo(7, -42.4); g.bezierCurveTo(8, -46, 5.4, -48.9, 1.6, -49); g.bezierCurveTo(-3.6, -49.4, -7.8, -47.4, -8.7, -43.6); g.bezierCurveTo(-9.2, -41.4, -8.9, -39.6, -8, -38); g.bezierCurveTo(-7.6, -40.4, -6.6, -42, -4.4, -42.8); g.bezierCurveTo(-1.8, -43.4, .4, -44, 1.4, -45); g.bezierCurveTo(2.8, -43.6, 5, -43, 7, -42.4); g.fill();
  g.strokeStyle = c.hair2; g.lineWidth = .6; line([1.4, -45.2, -1.6, -47, -5, -46, -7.6, -42], [1.8, -46.8, -1.6, -48.2, -5, -47.4, -7, -45], [2.4, -45.4, 4, -45.2, 5.6, -44.4, 6.4, -43.4]); g.strokeStyle = shade(c.hair, 1.35); g.lineWidth = .55; line([1.2, -46, -1.4, -47.6, -4.6, -46.8, -6.8, -44.2]);
  if (st === 'uzun') { g.fillStyle = shade(c.hair, .95); g.beginPath(); g.moveTo(-4.6, -43); g.bezierCurveTo(-7, -40, -5.6, -34, -6, -27.4); g.quadraticCurveTo(-8.4, -26.2, -9, -28); g.bezierCurveTo(-9.8, -34, -9.6, -41, -7.6, -45); g.fill(); g.strokeStyle = c.hair2; g.lineWidth = .55; line([-6.2, -42, -8, -38, -7, -33, -7.4, -28.4]); }
}
function drawLook(g, p) { const [x, y] = iso(p.x, p.y); g.save(); g.translate(x, y); drawFigure(g, p, p.look); g.restore(); }
