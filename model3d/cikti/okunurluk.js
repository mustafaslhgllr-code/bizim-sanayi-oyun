// Test yardımcısı: açık penceredeki yazıların zeminle kontrastını ölçer, okunmayanları listeler.
(() => {
  const parse = c => { const m = c && c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(',').map(Number); return { r: p[0], g: p[1], b: p[2], a: p[3] === undefined ? 1 : p[3] }; };
  const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c.r) + .7152 * f(c.g) + .0722 * f(c.b); };
  const oran = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const zemin = el => { for (let e = el; e; e = e.parentElement) { const cs = getComputedStyle(e);
      const im = cs.backgroundImage; if (im && im !== 'none') { const cs2 = [...im.matchAll(/rgba?\([^)]+\)/g)].map(m => parse(m[0])).filter(c => c.a > .5); if (cs2.length) { const o = cs2.reduce((s, c) => ({ r: s.r + c.r / cs2.length, g: s.g + c.g / cs2.length, b: s.b + c.b / cs2.length }), { r: 0, g: 0, b: 0 }); return o; } }
      const c = parse(cs.backgroundColor); if (c && c.a > .5) return c; } return { r: 255, g: 255, b: 255 }; };
  window.tara = (ad, kok = document.getElementById('panel')) => {
    const out = []; if (!kok) return out;
    kok.querySelectorAll('*').forEach(el => {
      if (!el.offsetParent && getComputedStyle(el).position !== 'fixed') return; if (el.closest('canvas,svg')) return;
      const yazi = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(' ').trim(); if (!yazi) return;
      const cs = getComputedStyle(el), c = parse(cs.color); if (!c || c.a < .2 || cs.visibility === 'hidden' || +cs.opacity < .2) return;
      const z = zemin(el), r = oran(c, z); if (r < 3) out.push({ ad, r: +r.toFixed(2), yazi: yazi.slice(0, 40), sinif: (el.tagName + '.' + [...el.classList].join('.')), renk: cs.color, zemin: `rgb(${z.r | 0},${z.g | 0},${z.b | 0})`, ata: (el.parentElement && el.parentElement.className || '').toString().slice(0, 30) });
    });
    return out;
  };
})();
