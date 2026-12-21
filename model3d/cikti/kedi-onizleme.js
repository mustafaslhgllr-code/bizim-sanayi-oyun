// Önizleme: Dobi'nin yeni boş zaman hareketleri — gerinme, pati yalama (lastikte uyuma için sadece konum yeter)
(() => {
  window.gerinCiz = function (g, t) {
    const k = .5 + .5 * Math.sin(t * 1.6);
    g.fillStyle = 'rgba(20,22,35,.22)'; g.beginPath(); g.ellipse(-3, 0, 17, 5, 0, 0, 7); g.fill();
    dobiTail(g, [8, -14 - 3 * k, 15, -27 - 4 * k, 11 + Math.sin(t * 3) * 2, -33 - 4 * k]); // kuyruk dimdik
    g.lineCap = 'round'; g.lineWidth = 4.2;
    [[4, FUR.l], [8, FUR.w]].forEach(([x, c]) => { g.strokeStyle = c; g.beginPath(); g.moveTo(x, -14 - 4 * k); g.lineTo(x + 1.5, -1.5); g.stroke(); }); // arka bacaklar dimdik, popo havada
    g.save(); g.translate(-1, -9.5 - 2 * k); g.rotate(-.42 - .12 * k); fluff(g, 0, 0, 12.5, 5.4, FUR.l, 16); fluff(g, 0, -.8, 12, 4.8, FUR.w, 16); fluff(g, 4, -2.6, 7, 3, FUR.g); g.restore();
    [[-9, FUR.l, 0], [-7, FUR.w, .8]].forEach(([x, c, o]) => { g.strokeStyle = c; g.beginPath(); g.moveTo(x, -4.5); g.lineTo(x - 13 - 5 * k, -1.6 + o); g.stroke(); g.fillStyle = FUR.w; g.beginPath(); g.ellipse(x - 13.5 - 5 * k, -1.3 + o, 2.8, 1.7, 0, 0, 7); g.fill(); g.strokeStyle = FUR.l; g.lineWidth = .8; g.stroke(); g.lineWidth = 4.2; }); // ön patiler ileri uzanır
    dobiHead(g, -11, -5.5, k > .55);
    if (k > .55) { g.fillStyle = '#5a1f28'; g.beginPath(); g.ellipse(-11, -.2, 1.6, 1.3 * (k - .4) * 2, 0, 0, 7); g.fill(); } // esner
  };
  window.yalaCiz = function (g, t) {
    const l = (Math.sin(t * 7) + 1) / 2;
    g.fillStyle = 'rgba(20,22,35,.22)'; g.beginPath(); g.ellipse(0, 0, 11, 5, 0, 0, 7); g.fill();
    dobiTail(g, [8, -4, 20, -1, 16 + Math.sin(t * 1.2) * 1.5, -10]);
    fluff(g, 0, -8, 10, 8.6, FUR.l, 15); fluff(g, 0, -9, 9.4, 8.4, FUR.w, 15); fluff(g, 6, -10, 4, 5.5, FUR.g, 9);
    g.fillStyle = FUR.w; g.beginPath(); g.ellipse(2, -1.5, 3, 2.2, 0, 0, 7); g.fill(); g.strokeStyle = FUR.l; g.lineWidth = .8; g.stroke(); // yerdeki pati
    fluff(g, -1, -13, 7.5, 5.5, '#ffffff', 12);
    g.save(); g.translate(-1, -21); g.rotate(-.28); dobiHead(g, 0, 0, true); g.restore();
    g.fillStyle = '#ef8fa4'; g.beginPath(); g.ellipse(-4.6, -15.6 + l * .8, 1.4, 1.1 + l * .5, -.3, 0, 7); g.fill(); // dil
    g.lineCap = 'round'; g.strokeStyle = FUR.l; g.lineWidth = 4.4; g.beginPath(); g.moveTo(-4, -8); g.lineTo(-6.5, -13.5 + l * 1.4); g.stroke(); g.strokeStyle = FUR.w; g.lineWidth = 3.4; g.stroke(); // kalkık pati
    g.fillStyle = '#f3a3b2'; g.beginPath(); g.ellipse(-6.8, -14.2 + l * 1.4, 1.3, 1, 0, 0, 7); g.fill();
  };
  const eski = window.drawDobiAt;
  window.drawDobiAt = drawDobiAt = function (g, mode, t, shut) { if (mode === 'gerin') return gerinCiz(g, t); if (mode === 'yala') return yalaCiz(g, t); return eski(g, mode, t, shut); };
})();
