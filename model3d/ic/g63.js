// Mercedes-AMG G63 (W463A): modelin kendi iç döşemesi. Siyah nappa, AMG karbon kaplama, mat alüminyum, geniş ekran; kadran ibreleri modelin kendisinin
let T3 = null; const DK = {}; // çalışma anında çizilen kaplamalar (bir kere)
const dk = (ad, w, h, ciz) => { if (DK[ad]) return DK[ad]; const c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d'), w, h); const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; t.wrapS = t.wrapT = T3.RepeatWrapping; t.anisotropy = 8; return DK[ad] = t; };
const karbon = () => dk('karbon', 64, 64, (g, w) => { const n = 4, s = w / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const d = (x + y) % 4 < 2, q = d ? g.createLinearGradient(0, y * s, 0, y * s + s) : g.createLinearGradient(x * s, 0, x * s + s, 0); q.addColorStop(0, d ? '#1d1e20' : '#0b0c0d'); q.addColorStop(.5, d ? '#34363a' : '#141517'); q.addColorStop(1, d ? '#1d1e20' : '#0b0c0d'); g.fillStyle = q; g.fillRect(x * s, y * s, s, s); } }); // 2x2 dimi dokuma
// Konuma göre iki renk ve/veya kaplama: P = iç ölçü düzenindeki nokta (dönen direksiyonda göbeğe göre)
function mal(e, s, { renk, renk2, kosul, puruz = .6, metal = 0, harita, yer, metal2, puruz2, saydam }) {
  const m = new T3.MeshStandardMaterial({ color: renk, roughness: puruz, metalness: metal, side: 2 }); if (saydam) { m.transparent = true; m.opacity = saydam; } if (!kosul && !harita) return m;
  const U = { uIc: { value: s ? new T3.Matrix4() : e.matrixWorld.clone() }, uR2: { value: new T3.Color(renk2 || renk) }, uDk: { value: harita || null } };
  m.onBeforeCompile = o => { Object.assign(o.uniforms, U); o.vertexShader = 'uniform mat4 uIc; varying vec3 vIc;\n' + o.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvIc = (uIc * vec4(position, 1.)).xyz;');
    o.fragmentShader = 'uniform vec3 uR2; uniform sampler2D uDk; varying vec3 vIc;\n' + o.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\nvec3 P = vIc; float A = abs(P.x), K = 0.; ${kosul ? `K = float(${kosul});` : ''} ${harita ? `diffuseColor.rgb *= texture2D(uDk, ${yer}).rgb;` : ''} diffuseColor.rgb = mix(diffuseColor.rgb, uR2, K);`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\n${metal2 === undefined ? '' : `metalnessFactor = mix(metalnessFactor, ${metal2.toFixed(2)}, K);`}`).replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${puruz2 === undefined ? '' : `roughnessFactor = mix(roughnessFactor, ${puruz2.toFixed(2)}, K);`}`); };
  m.customProgramCacheKey = () => 'g63' + [kosul, yer, metal2, puruz2, !!harita].join(); return m;
}
const YA = '"Segoe UI", "Helvetica Neue", Arial, sans-serif', IBRE = 4.29;
function orta(g, w, h, v) { // iki kadranın arası: hız, vites, turbo basıncı (AMG menüsü)
  g.fillStyle = '#020203'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#c4cad4'; g.font = `500 12px ${YA}`; g.textAlign = 'left'; g.fillText('21:46', 8, 11); g.textAlign = 'right'; g.fillText('19°C', w - 8, 11); g.textAlign = 'center'; g.fillStyle = '#5a606b'; g.fillRect(6, 22, w - 12, 1);
  g.fillStyle = '#fff'; g.font = `300 58px ${YA}`; g.fillText(Math.round(v.kmh), w / 2, 56); g.font = `500 12px ${YA}`; g.fillStyle = '#9aa1ad'; g.fillText('km/h', w / 2, 90);
  g.textAlign = 'left'; g.fillStyle = '#c4cad4'; g.font = `600 11px ${YA}`; g.fillText('BOOST', 12, 112); g.textAlign = 'right'; g.fillText((v.gaz ? .4 + v.devir * .11 : .1).toFixed(1) + ' bar', w - 12, 112); g.fillStyle = '#252932'; g.fillRect(12, 122, w - 24, 7); g.fillStyle = '#e2322a'; g.fillRect(12, 122, (w - 24) * Math.min(1, v.gaz ? .35 + v.devir / 12 : .08), 7);
  g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = `600 22px ${YA}`; g.fillText((v.vites < 0 ? 'R' : 'D' + v.vites), w / 2, 148); }
function komand(g, w, h) { // COMAND: radyo ekranı
  g.fillStyle = '#05070c'; g.fillRect(0, 0, w, h); let q = g.createRadialGradient(w / 2, h * .78, 10, w / 2, h * .78, w * .46); q.addColorStop(0, '#2b6fc4'); q.addColorStop(.45, '#123763'); q.addColorStop(1, 'rgba(5,7,12,0)'); g.save(); g.translate(0, h * .62); g.scale(1, .42); g.translate(0, -h * .62); g.fillStyle = q; g.fillRect(0, -h, w, h * 3); g.restore();
  g.textBaseline = 'middle'; g.fillStyle = '#dfe5ee'; g.font = `600 13px ${YA}`; g.fillText('⌂', 14, 15); g.textAlign = 'right'; g.fillText('21:46', w - 14, 15); g.textAlign = 'center'; for (const [s, x, c] of [['FM', .38, '#8d97a6'], ['Radyo', .5, '#6db4ff'], ['Ses', .62, '#8d97a6']]) { g.fillStyle = c; g.fillText(s, w * x, 15); }
  const kart = (x, y, a, b, r1, r2, yazi, alt) => { const q = g.createLinearGradient(0, y, 0, y + b); q.addColorStop(0, r1); q.addColorStop(1, r2); g.fillStyle = q; g.fillRect(x, y, a, b); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 1; g.strokeRect(x, y, a, b); g.fillStyle = '#fff'; g.font = `700 ${a / 5.2 | 0}px ${YA}`; g.fillText(yazi, x + a / 2, y + b * .42); g.font = `500 ${a / 9 | 0}px ${YA}`; g.fillText(alt, x + a / 2, y + b * .7); };
  kart(70, 52, 74, 60, '#28323f', '#141a22', 'Usta FM', '92.1'); kart(w - 144, 52, 74, 60, '#28323f', '#141a22', 'Gece FM', '101.7'); kart(w / 2 - 62, 36, 124, 92, '#c8322b', '#5c1210', 'Sanayi FM', '98.4 MHz'); g.fillStyle = '#dfe5ee'; g.font = `600 16px ${YA}`; g.fillText('‹', 42, 82); g.fillText('›', w - 42, 82);
  g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, h - 34, w, 34); g.font = `500 12px ${YA}`; ['Navi', 'Radyo', 'Medya', 'Telefon', 'AMG'].forEach((s, i) => { const x = w * (.1 + i * .2); g.fillStyle = i === 1 ? '#fff' : '#9aa3b0'; g.fillText(s, x, h - 18); if (i === 1) { g.fillStyle = '#6db4ff'; g.fillRect(x - 24, h - 5, 48, 3); } }); }

export default {
  goz: [.4, 1.56, -.24], bak: [.24, 1.4, .7], fov: 60,
  sim: { m: [.42, 1.29, .385], n: [0, .28, -.96], r: .22, on: .09, arka: .13 },
  ibre: [{ m: [.5147, 1.3585, .651], n: [0, .27, -.963], r: .046, on: .01, arka: .008, ag: /speedo_(red|black)$/, ac: v => Math.min(1, v.kmh / 300) * IBRE }, { m: [.343, 1.3585, .651], n: [0, .27, -.963], r: .046, on: .01, arka: .008, ag: /speedo_(red|black)$/, ac: v => Math.min(1, v.devir / 8) * IBRE }],
  gizle: (e, ad) => /glass_tint$|^Music$/.test(ad),
  ayna: { dikiz: { ag: /speedo_black$/, m: [.01, 1.76, .46], w: .3, h: .1 }, sol: { ag: /speedo_black$/, m: [1.01, 1.35, .6], w: .3, h: .3 }, sag: { ag: /speedo_black$/, m: [-1.01, 1.35, .6], w: .3, h: .3 } },
  boya(e, ad, THREE, s) {
    T3 = THREE; const M = o => mal(e, s, o); switch (ad) {
      case 'G-class_foglights': return s ? M({ renk: '#aeb1b6', puruz: .36, metal: 1, kosul: 'length(max(abs(vec2(A - .128, P.y - .002)) - vec2(.026, .02), 0.)) < .011', renk2: '#0d0d0f', metal2: 0, puruz2: .3 }) : M({ renk: '#a2a5aa', puruz: .4, metal: 1 });
      case 'carbon_sesto3': return M({ renk: '#fff', puruz: .16, metal: .1, harita: karbon(), yer: 'vec2(P.x + P.z * .5, P.y - P.z * .7) * 92.', kosul: '(A < .046 && P.y > 1.19 && P.y < 1.24 && P.z < .56) || (A < .2 && P.y > 1.06 && P.y < 1.165 && P.z > .45)', renk2: '#a2a5aa', metal2: 1, puruz2: .38 });
      case 'G-class_speedo_black': { if (!s) return; e.geometry.computeBoundingSphere(); return e.geometry.boundingSphere.center.length() > .03 ? M({ renk: '#0b0b0d', puruz: .25 }) : undefined; }
      case 'G900_rocket_urus_27__PAINT_2_1': case 'speakers2_d': return new THREE.MeshStandardMaterial({ map: [].concat(e.material)[0].map, color: '#3a3a3e', roughness: .75, side: 2 });
      case 'door_plastic': return M({ renk: '#17171a', puruz: .62 }); case 'brabus_dash_skin': return M({ renk: '#18181b', puruz: .72 }); case 'leather_wheel': return M({ renk: '#19191b', puruz: .78 }); case 'steeringwheel_plastic': return M({ renk: '#131315', puruz: .6 }); case 'leather_jesko2': return M({ renk: '#1c1c1f', puruz: .8 }); } },
  kur({ THREE, tuval }) { const grup = new THREE.Group(), v0 = { kmh: 0, devir: .8, vites: 1 }, G = tuval(.066, .0585, 180, 160, (g, w, h) => orta(g, w, h, v0), { transparent: false }), K = tuval(.299, .11, 512, 188, komand, { transparent: false });
    G.position.set(.4296, 1.3685, .6525); G.rotation.x = .273; K.position.set(.0295, 1.36, .6495); K.rotation.x = .273; grup.add(G, K); let son = '', an = 0;
    return { grup, guncelle(v) { const k = Math.round(v.kmh) + '|' + Math.round(v.devir * 5) + '|' + v.vites + '|' + !!v.gaz, t = performance.now(); if (k === son || t - an < 45) return; son = k; an = t; G.userData.yenile((g, w, h) => orta(g, w, h, v)); } }; },
};
