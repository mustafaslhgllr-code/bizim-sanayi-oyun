// Renault Clio V6: modelin kendi iç döşemesi. Torpido şeridi ve direksiyon rozeti gerçeğindeki gibi arabanın kendi renginde; saatler canlı.
import { atolye } from './eski.js';
export default {
  goz: [.36, 1.14, -.22], bak: [.2, .97, .8], fov: 58,
  sim: { m: [.345, .84, .255], n: [0, .43, -.9], r: .2, on: .1, arka: .13 },
  ayna: { dikiz: { ag: /^black_glass$/, m: [0, 1.158, .185], w: .3, h: .14 }, sol: { ag: /^black_glass$/, m: [.88, .92, .5], w: .4, h: .3 }, sag: { ag: /^black_glass$/, m: [-.88, .92, .5], w: .4, h: .3 } },
  boya(e, ad, THREE, s, renk) { if (ad !== 'internal') return; const m = [].concat(e.material)[0].clone(), k = new THREE.Color(renk);
    m.onBeforeCompile = h => { h.uniforms.sRenk = { value: k }; h.fragmentShader = h.fragmentShader.replace('void main() {', 'uniform vec3 sRenk;\nvoid main() {').replace('#include <map_fragment>', '#include <map_fragment>\n{ vec3 c = diffuseColor.rgb; float mv = smoothstep(.02, .08, c.b - max(c.r, c.g) * 1.7); diffuseColor.rgb = mix(c * 1.7 + .004, sRenk * min(1.2, c.b * 2.2 + dot(c, vec3(.4))), mv); }'); }; m.customProgramCacheKey = () => 'clio-ic'; return m; },
  kur({ THREE }) {
    const { resim, ibre, silindir, mal } = atolye(THREE), G = new THREE.Group(), A0 = -2.2, A1 = 2.2, gobek = mal('#101114', .5);
    const saat = (x, y, z, n, et, kir, ust, alt) => { const S = new THREE.Group(); S.position.set(x, y, z); S.rotation.set(0, Math.PI, 0); S.rotateX(-.467); G.add(S);
      const e = resim(.093, .093, 256, 256, g => { const f = g.createRadialGradient(128, 128, 20, 128, 128, 127); f.addColorStop(0, '#24272d'); f.addColorStop(1, '#15171b'); g.fillStyle = f; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.strokeStyle = '#c9ccd1'; g.lineWidth = 7; g.beginPath(); g.arc(128, 128, 122, 0, 7); g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle';
        for (let i = 0; i <= n * 2; i++) { const q = A0 + (A1 - A0) * i / n / 2, c = Math.sin(q), s = -Math.cos(q), b = i % 2 === 0; g.strokeStyle = i / 2 >= kir ? '#e23b2e' : '#f1f3f6'; g.lineWidth = b ? 6 : 3; g.beginPath(); g.moveTo(128 + c * 115, 128 + s * 115); g.lineTo(128 + c * (b ? 98 : 105), 128 + s * (b ? 98 : 105)); g.stroke(); if (b) { g.font = '700 21px Arial'; g.fillStyle = i / 2 >= kir ? '#ff6a5a' : '#f1f3f6'; g.fillText(et(i / 2), 128 + c * 79, 128 + s * 79); } }
        g.font = '700 15px Arial'; g.fillStyle = '#aeb3bd'; g.fillText(ust, 128, 90); g.fillStyle = '#dfe3ea'; g.font = 'italic 800 14px Arial'; g.fillText(alt, 128, 182); }, { transparent: true }); S.add(e);
      const i = ibre(.034, .0026, '#ff3b2a', .008); i.position.z = .0025; S.add(i); const o = new THREE.Mesh(silindir(.0075, .0085, .005), gobek); o.position.z = .003; S.add(o); return i; };
    const dev = saat(.4125, .853, .4705, 8, i => i, 7, 'x1000', 'Renault Sport'), hiz = saat(.2525, .853, .4705, 9, i => i * 30, 99, 'km/h', '24 V6');
    return { grup: G, guncelle(v) { dev.rotation.z = -(A0 + (A1 - A0) * Math.min(1, v.devir / 8)); hiz.rotation.z = -(A0 + (A1 - A0) * Math.min(1, v.kmh / 270)); } };
  },
};
