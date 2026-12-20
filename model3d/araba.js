// Gerçek 3D modeli Car Town oranlarına getirir ve oyunun izometrik açısından resmini çeker.
import * as THREE from './three.module.js';
import { GLTFLoader } from './jsm/loaders/GLTFLoader.js?v=65';
import { MeshoptDecoder } from './jsm/libs/meshopt_decoder.module.js?v=1';

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Stüdyo: koyu oda, tavanda büyük yumuşak ışıklar (boyadaki parlamalar buradan gelir)
export function studio(renderer) {
  const s = new THREE.Scene(), box = (w, h, d, x, y, z, v, side) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(v, v, v), side: side || THREE.FrontSide })); m.position.set(x, y, z); m.lookAt(0, side ? y : 0, side ? z + 1 : 0); s.add(m); };
  box(30, 20, 30, 0, 6, 0, .42, THREE.BackSide);
  box(40, .2, 40, 0, -3, 0, .16);
  box(9, 5, .2, 0, 13, 0, 5); box(3, 7, .2, -12, 6, 5, 4); box(3, 7, .2, 10, 6, -10, 3); box(8, 2, .2, 4, 5, 13, 2.2); box(8, 1.2, .2, 13, 4, 3, 2);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, .025).texture; p.dispose(); return t;
}

export async function loadCar(url, opt) {
  const gl = new GLTFLoader(); gl.setMeshoptDecoder(MeshoptDecoder);
  const root = (await gl.loadAsync(url)).scene; root.updateMatrixWorld(true);
  const wheels = ['fl', 'fr', 'rl', 'rr'].map(k => { const o = root.getObjectByName('wheel_' + k), b = new THREE.Box3().setFromObject(o); return { o, c: b.getCenter(new THREE.Vector3()), r: (b.max.y - b.min.y) / 2 }; });
  const all = new THREE.Box3().setFromObject(root), r = wheels[0].r, zc = [...new Set(wheels.map(w => +w.c.z.toFixed(1)))].map(z => wheels.find(w => Math.abs(w.c.z - z) < .11).c.z), y0 = wheels[0].c.y - r;
  // boy haritası: teker çevresi aynı kalır, kapı ve uçlar kısalır
  const near = z => Math.max(...zc.map(c => 1 - smooth(r * 1.12, r * 1.12 + .22, Math.abs(z - c)))), lo = Math.min(...zc), hi = Math.max(...zc);
  const rate = z => { const k = near(z), o = z > lo && z < hi ? opt.mid : opt.end; return o + (opt.arch - o) * k; };
  const N = 600, A = all.min.z - .1, B = all.max.z + .1, acc = [0]; for (let i = 0; i < N; i++) acc.push(acc[i] + rate(A + (B - A) * (i + .5) / N) * (B - A) / N);
  const raw = z => { const f = Math.max(0, Math.min(N - .001, (z - A) / (B - A) * N)), i = Math.floor(f); return acc[i] + (acc[i + 1] - acc[i]) * (f - i); }, mid = (raw(all.min.z) + raw(all.max.z)) / 2, Z = z => raw(z) - mid;
  const belt = opt.belt, Y = y => { y -= y0; return (y < belt ? y * opt.low : belt * opt.low + (y - belt) * opt.top) + opt.lift; };
  const car = new THREE.Group(), v = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3();
  root.traverse(o => {
    if (!o.isMesh) return; let w = null; for (let p = o; p; p = p.parent) w = w || wheels.find(q => q.o === p);
    const g = o.geometry.clone(), P = g.attributes.position, Q = g.attributes.normal, np = new Float32Array(P.count * 3), nn = new Float32Array(P.count * 3); nm.getNormalMatrix(o.matrixWorld);
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); n.fromBufferAttribute(Q, i).applyMatrix3(nm).normalize();
      if (w) { const k = opt.wheel; v.set(w.c.x * opt.wide + Math.sign(w.c.x) * opt.out + (v.x - w.c.x) * k, r * k + (v.y - w.c.y) * k, Z(w.c.z) + (v.z - w.c.z) * k); }
      else { n.set(n.x / opt.wide, n.y / (v.y - y0 < belt ? opt.low : opt.top), n.z / rate(v.z)).normalize(); v.set(v.x * opt.wide, Y(v.y), Z(v.z)); }
      np.set([v.x, v.y, v.z], i * 3); nn.set([n.x, n.y, n.z], i * 3);
    }
    g.setAttribute('position', new THREE.BufferAttribute(np, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nn, 3)); g.computeBoundingBox(); g.computeBoundingSphere();
    if (/Glass_Gray/.test(o.material.name) && g.index) { // far camları ayrı: ön cam koyu, far camı saydam
      const I = g.index.array, a = [], b = []; for (let i = 0; i < I.length; i += 3) ((Math.abs((np[I[i] * 3 + 2] + np[I[i + 1] * 3 + 2] + np[I[i + 2] * 3 + 2]) / 3) > opt.lamp) ? b : a).push(I[i], I[i + 1], I[i + 2]);
      const f = i => np[i * 3 + 2] * opt.front > 0, parts = [[], []]; for (let i = 0; i < b.length; i += 3) parts[f(b[i]) ? 0 : 1].push(b[i], b[i + 1], b[i + 2]); const base = g.clone(); g.setIndex(a); parts.forEach((q, j) => { const h = base.clone(); h.setIndex(q); const e = new THREE.Mesh(h, o.material.clone()); e.material.name = j ? 'RearCover' : 'LampCover'; e.name = 'farcami'; car.add(e); });
    }
    const m = new THREE.Mesh(g, o.material); m.name = o.name; m.castShadow = m.receiveShadow = true; m.userData.w = !!w; car.add(m);
  });
  car.userData = { size: new THREE.Box3().setFromObject(car).getSize(new THREE.Vector3()), orig: all.getSize(new THREE.Vector3()), zc, r, front: opt.front };
  return car;
}

export function paint(car, color, rim) { // boya, cam, krom, lastik
  const M = {
    body: new THREE.MeshPhysicalMaterial({ color, metalness: .35, roughness: .38, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.05 }),
    glass: new THREE.MeshPhysicalMaterial({ color: '#0c1016', metalness: .1, roughness: .04, transparent: true, opacity: .88, clearcoat: 1, envMapIntensity: .5 }),
    chrome: new THREE.MeshStandardMaterial({ color: '#dfe4e9', metalness: 1, roughness: .16, envMapIntensity: 1.25 }), tyre: new THREE.MeshStandardMaterial({ color: '#121317', roughness: .78 }), rim: new THREE.MeshStandardMaterial({ color: '#c3c9d0', metalness: .92, roughness: .27, envMapIntensity: 1.2 }), wrim: new THREE.MeshStandardMaterial({ color: '#c3c9d0', metalness: .6, roughness: .3, envMapIntensity: 1.15 }), plastic: new THREE.MeshStandardMaterial({ color: '#17181c', roughness: .55 }), dark: new THREE.MeshStandardMaterial({ color: '#1c1d21', roughness: .75 }), tan: new THREE.MeshStandardMaterial({ color: '#b98a58', roughness: .7 }), brake: new THREE.MeshStandardMaterial({ color: '#6d7278', metalness: .8, roughness: .45 }),
    lens: new THREE.MeshPhysicalMaterial({ color: '#eef5fb', roughness: .05, transparent: true, opacity: .3, clearcoat: 1 }), red: new THREE.MeshPhysicalMaterial({ color: '#c30d17', roughness: .15, emissive: '#7a0008', emissiveIntensity: .7, clearcoat: 1 }),
    stop: new THREE.MeshPhysicalMaterial({ color: '#b00812', roughness: .08, transparent: true, opacity: .84, clearcoat: 1, emissive: '#5a0006', emissiveIntensity: .6 }),
    cover: new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .03, transparent: true, opacity: .13, clearcoat: 1, depthWrite: false }),
    led: new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: .9 }),
  };
  if (rim) M.wrim.color.set(rim);
  if (car.userData.stripe) { M.body.onBeforeCompile = h => { // sadece iki yarış şeridi boyansın (maske için)
    h.vertexShader = h.vertexShader.replace('void main() {', 'varying vec3 vP;\nvoid main() { vP = position;'); h.fragmentShader = h.fragmentShader.replace('void main() {', 'varying vec3 vP;\nvoid main() {').replace('#include <color_fragment>', '#include <color_fragment>\n float q = abs(vP.x), e = .006; diffuseColor.rgb *= smoothstep(.07 - e, .07 + e, q) * (1. - smoothstep(.27 - e, .27 + e, q)) * step(.5, vP.y);'); }; M.body.customProgramCacheKey = () => 'serit'; }
  car.traverse(o => { if (!o.isMesh) return; if (o.userData.k === 'wing') return; const k = o.material.name || ''; if (!o.userData.k) o.userData.k = k; const a = o.userData.k;
    if (/RearCover/.test(a)) o.material = M.stop; else if (/LampCover/.test(a)) o.material = M.cover; else if (/^brake(_\d+)?$/.test(o.name)) o.material = M.brake; else if (o.userData.w && /metal_gray/.test(a)) o.material = M.wrim; else if (/metal_gray/.test(a)) o.material = M.rim; else if (/plastic_gray|Carbon/.test(a)) o.material = M.plastic; else if (/Interior|Carpet/.test(a)) o.material = M.dark; else if (/Leather/.test(a)) o.material = M.tan; else if (/Body_Color|DodgerBlue/.test(a)) o.material = M.body; else if (/Glass_Gray/.test(a)) o.material = M.glass; else if (/chrome/.test(a)) o.material = M.chrome; else if (/Tires/.test(a)) o.material = M.tyre; else if (/Projector/.test(a)) o.material = M.lens; else if (/Taillight/.test(a)) o.material = M.red; else if (/LED/.test(a)) o.material = M.led; });
}

export function wing(car) { // modifiye rüzgarlığı
  const m = new THREE.MeshPhysicalMaterial({ color: '#14151a', roughness: .3, clearcoat: 1 }), g = new THREE.Group(), add = (w, h, d, x, y, z, rx = 0) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.set(x, y, z); q.rotation.x = rx; q.castShadow = q.receiveShadow = true; q.userData.k = 'wing'; g.add(q); };
  add(1.78, .035, .34, 0, 1.46, 1.5, .1); [-1, 1].forEach(s => { add(.03, .16, .4, s * .89, 1.44, 1.5); add(.045, .4, .16, s * .5, 1.27, 1.47, -.12); }); car.add(g); return g;
}

export function makeRig() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(); scene.environment = studio(renderer);
  const sun = new THREE.DirectionalLight('#fff6e8', 2.1); sun.position.set(-2, 10, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 }); sun.shadow.radius = 7; sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; scene.add(sun, new THREE.AmbientLight('#cfdcf0', .35));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: .3 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d'); g.filter = 'blur(13px)'; g.fillStyle = '#000'; g.beginPath(); g.roundRect(44, 34, 168, 188, 34); g.fill();
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, opacity: .72, depthWrite: false, toneMapped: false })); blob.rotation.x = -Math.PI / 2; blob.position.y = .004; scene.add(blob);
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 60), holder = new THREE.Group(); scene.add(holder);
  // dir: 0 +x, 1 +y, 2 -x, 3 -y (oyunla aynı), 'yan' yandan. px: metre başına piksel
  return { renderer, shot(car, dir, w, h, px, up = .5, only) { // only: 'araba' gölgesiz, 'golge' sadece gölge
    holder.clear(); holder.add(car); holder.rotation.y = (dir === 'yan' ? Math.PI / 2 : [Math.PI / 2, 0, -Math.PI / 2, Math.PI][dir]) + (car.userData.front < 0 ? Math.PI : 0);
    const s = car.userData.size; blob.scale.set(s.x * 1.5, s.z * 1.36, 1); blob.rotation.z = holder.rotation.y; floor.visible = blob.visible = dir !== 'yan' && only !== 'araba' && only !== 'parca'; car.traverse(o => { if (o.isMesh) { o.material.colorWrite = only !== 'golge' && (only !== 'parca' || o.userData.k === 'wing'); o.material.depthWrite = only === 'golge' ? false : !/cover/.test(o.material.name); } });
    const e = dir === 'yan' ? [0, 0, 10] : [10, 10 * .8165, 10]; cam.position.set(e[0], e[1] + up, e[2]); cam.lookAt(0, up, 0); cam.left = -w / px / 2; cam.right = w / px / 2; cam.top = h / px / 2; cam.bottom = -h / px / 2; cam.updateProjectionMatrix();
    const S = only ? 4 : 2; renderer.setSize(w * S, h * S, false); renderer.render(scene, cam); const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(renderer.domElement, 0, 0, w, h); return c; } };
}
