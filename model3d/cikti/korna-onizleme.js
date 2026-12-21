// Önizleme: sabrı azalan müşteri camdan kafasını çıkarıp korna çalar
(() => {
  window.KORNA_AYAR = window.KORNA_AYAR || { dx: .2, dy: .5, z: .78, sabit: false };
  function kafaCiz(g, x, y, t, c) {
    const A = KORNA_AYAR, k = Math.min(1, t * 3); // dışarı çıkma
    g.save(); g.translate(x, y); g.scale(cam.z < .8 ? 1 : 1, 1);
    const sall = Math.sin(Date.now() / 90) * 2.5 * (A.sabit ? 0 : 1);
    // kol: pencereden dışarı, sallıyor
    g.lineCap = 'round'; g.strokeStyle = '#1d2440'; g.lineWidth = 6.5; g.beginPath(); g.moveTo(6, 4); g.lineTo(15, -6 + sall); g.lineTo(19, -15 + sall); g.stroke();
    g.strokeStyle = c.ten || '#f1c27d'; g.lineWidth = 4; g.beginPath(); g.moveTo(6, 4); g.lineTo(15, -6 + sall); g.lineTo(19, -15 + sall); g.stroke();
    g.fillStyle = c.ten || '#f1c27d'; g.strokeStyle = '#1d2440'; g.lineWidth = 1.6; g.beginPath(); g.arc(19.5, -17 + sall, 3.6, 0, 7); g.fill(); g.stroke();
    // kafa
    const hy = -6 * k;
    g.fillStyle = c.ten || '#f1c27d'; g.beginPath(); g.ellipse(0, hy, 8.5, 9, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = c.sac || '#3a2a1a'; g.beginPath(); g.ellipse(0, hy - 4.5, 8.6, 5, 0, Math.PI, 0); g.fill(); g.stroke();
    // kızgın kaşlar, gözler, bağıran ağız
    g.strokeStyle = '#1d2440'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-5, hy - 2.5); g.lineTo(-1.5, hy - 1); g.moveTo(5, hy - 2.5); g.lineTo(1.5, hy - 1); g.stroke();
    g.fillStyle = '#1d2440'; g.beginPath(); g.arc(-3, hy + .8, 1.2, 0, 7); g.arc(3, hy + .8, 1.2, 0, 7); g.fill();
    g.fillStyle = '#8b1e1e'; g.beginPath(); g.ellipse(0, hy + 5, 2.6, 2.2, 0, 0, 7); g.fill();
    g.restore();
  }
  function kornaCiz(g, x, y, f) {
    g.save(); g.translate(x, y); g.globalAlpha = Math.min(1, f * 4, (1 - f) * 4);
    g.strokeStyle = '#ffd24a'; g.lineCap = 'round';
    for (let i = 0; i < 3; i++) { g.lineWidth = 3.2 - i * .6; g.beginPath(); g.arc(0, 0, 9 + i * 7 + f * 4, -0.55, 0.55); g.stroke(); }
    g.font = '900 15px "Segoe UI", Arial'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = '#1d2440';
    const yz = 'BİİİP!', sx = 30 + f * 6, sy = -12 - f * 6; g.strokeText(yz, sx, sy); g.fillStyle = '#ffd24a'; g.fillText(yz, sx, sy);
    g.restore();
  }
  const eski = window.renderScene;
  window.renderScene = renderScene = function (g) {
    eski(g);
    const c = queue[0], n = gridSize(); if (!c || ghost || editMode) return;
    const A = KORNA_AYAR, t = 1; const [hx, hy] = iso(c.pos + A.dx, n + 1.8 + A.dy, A.z); kafaCiz(g, hx, hy, t, c);
    const f = A.sabit ? .5 : (Date.now() % 3000) / 900; if (f < 1) { const [kx, ky] = iso(c.pos + 1.25, n + 1.8, .55); kornaCiz(g, kx, ky, f); }
  };
})();
