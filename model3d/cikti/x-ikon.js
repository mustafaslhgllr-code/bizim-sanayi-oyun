// x-ikon: iPhone uygulama simgesi taslağı (1024x1024). Oyunun kendi araba ressamıyla çizilir. Oyun dosyalarını değiştirmez.
(async () => {
  const out = {};
  try {
    T.rafDurdur && T.rafDurdur();
    const N = 1024, c = document.createElement('canvas'); c.width = N; c.height = N;
    Object.assign(c.style, { position: 'fixed', left: 0, top: 0, width: N + 'px', height: N + 'px', zIndex: 99999 });
    const g = c.getContext('2d');
    // arka plan: gece mavisi
    let f = g.createLinearGradient(0, 0, 0, N); f.addColorStop(0, '#2b3566'); f.addColorStop(1, '#10142a'); g.fillStyle = f; g.fillRect(0, 0, N, N);
    // dükkân kepengi (yarı açık)
    const kx = 120, kw = N - 240, ky = 230, kh = 330;
    g.fillStyle = '#1a1f38'; g.fillRect(kx - 26, ky - 30, kw + 52, kh + 330);
    for (let i = 0; i < 11; i++) { const y = ky + i * 30; f = g.createLinearGradient(0, y, 0, y + 30); f.addColorStop(0, '#9aa3bf'); f.addColorStop(.55, '#6d7696'); f.addColorStop(1, '#4b5274'); g.fillStyle = f; g.fillRect(kx, y, kw, 28); }
    g.fillStyle = '#3a4160'; g.fillRect(kx, ky + kh, kw, 14);
    // içeriden gelen sarı ışık
    f = g.createLinearGradient(0, ky + kh, 0, N); f.addColorStop(0, '#ffcf4a'); f.addColorStop(1, '#c07a10'); g.fillStyle = f; g.fillRect(kx, ky + kh + 14, kw, N - (ky + kh + 14));
    // tabela
    g.fillStyle = '#ffc629'; g.beginPath(); g.roundRect(150, 70, N - 300, 130, 26); g.fill();
    g.fillStyle = '#14182e'; g.beginPath(); g.roundRect(166, 86, N - 332, 98, 18); g.fill();
    g.fillStyle = '#ffc629'; g.font = '900 78px "Segoe UI", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SANAYİ', N / 2, 138);
    // zemin
    g.fillStyle = '#20253f'; g.fillRect(0, 880, N, N - 880);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(N / 2, 884, 390, 34, 0, 0, 7); g.fill();
    // araba: oyunun kendi ressamı
    const look = { m: T.q.get('m') || 'murat', c: T.q.get('c') || '#d6302a' }, m = MODELS[look.m];
    out.model = look.m; out.var = !!m;
    const px = +(T.q.get('px') || 250), L = frontX(m);
    g.save(); g.translate(N / 2 - ((L + rearX(m)) / 2) * px + (+(T.q.get('dx') || 0)), 880); g.scale(px, -px); drawCarSide(g, look, 0); g.restore();
    // anahtar rozeti
    g.save(); g.translate(842, 300); g.fillStyle = '#ffc629'; g.beginPath(); g.arc(0, 0, 92, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 10; g.stroke();
    g.rotate(-.8); g.fillStyle = '#14182e'; g.fillRect(-14, -50, 28, 100); g.beginPath(); g.arc(0, -56, 34, 0, 7); g.fill(); g.fillStyle = '#ffc629'; g.fillRect(-12, -96, 24, 44); g.restore();
    document.body.appendChild(c);
    out.png = c.toDataURL('image/png').length;
    window.IKON = c.toDataURL('image/png');
  } catch (e) { out.hata = String(e && e.stack || e); }
  T.bitir(out);
})();
